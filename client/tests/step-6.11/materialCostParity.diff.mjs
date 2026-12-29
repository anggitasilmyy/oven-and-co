// Uji CR-05 · Step 6.11 CP3 · AC-NF "mode mock = API" · FR-50 · AC-50.4 · IT-42 — GET /api/admin/reports/material-costs lewat
// lapisan services/ client di mode mock dan mode API, lalu KONTRAK K3-02 dibandingkan: urutan key, tipe & nullability tiap
// field, nilai enum, urutan baris, invarian (total = Σ biaya; complete ⇔ tanpa bahan belum dihitung; null bersamaan),
// respons tanggal tanpa WO (K3-04), kontrak error 400 (K3-01), dan hak akses (Owner; Staf 403; tanpa sesi 401).
// Angka TIDAK dibandingkan antar-mode (data mock & database berbeda; angka dibuktikan unit test & uji silang Vitest).
// GET-ONLY: di mode API fetch dibungkus — selain POST /auth/login (hanya membaca users) semua method non-GET ditolak.
// Jalankan (dari client/):
//   node --import ./tests/unit/register.mjs tests/step-6.11/materialCostParity.diff.mjs mock > mock.json
//   node --import ./tests/unit/register.mjs tests/step-6.11/materialCostParity.diff.mjs api > api.json   (http://localhost:4000/api)
//   node tests/step-6.11/materialCostParity.diff.mjs compare mock.json api.json   → exit 0 bila semua langkah identik
import { readFileSync } from 'node:fs';
import { register } from 'node:module';

const MODE = process.argv[2];
if (MODE === 'compare') {
  const [a, b] = [process.argv[3], process.argv[4]].map((f) => JSON.parse(readFileSync(f, 'utf8')));
  let diffs = 0;
  for (let i = 0; i < Math.max(a.length, b.length); i += 1) {
    const [x, y] = [JSON.stringify(a[i]), JSON.stringify(b[i])];
    if (x !== y) { diffs += 1; console.log(`✗ ${a[i]?.step ?? b[i]?.step}\n  mock: ${x}\n  api : ${y}`); }
  }
  console.log(`\n${a.length - diffs}/${a.length} langkah identik (mock ${a.length}, api ${b.length})`);
  process.exit(diffs || a.length !== b.length ? 1 : 0);
}
if (MODE !== 'mock' && MODE !== 'api') { console.error('mode: mock | api | compare'); process.exit(2); }

const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k),
  clear: () => store.clear(), key: (i) => [...store.keys()][i] ?? null, get length() { return store.size; },
};
globalThis.sessionStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
if (MODE === 'mock') {
  register('../unit/mock-env-loader.mjs', import.meta.url);
  globalThis.fetch = async () => { throw new Error('mode mock tidak boleh memanggil fetch'); };
} else {
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url, init = {}) => {
    const method = String(init.method ?? 'GET').toUpperCase();
    const isLogin = method === 'POST' && new URL(String(url)).pathname.endsWith('/api/auth/login');
    if (method !== 'GET' && !isLogin) throw new Error(`GET-only: ${method} ${url} ditolak`);
    return realFetch(url, init);
  };
}

const REP = await import('../../src/services/reportService.js');
const { login } = await import('../../src/services/authService.js');
const { default: useAuthStore } = await import('../../src/stores/useAuthStore.js');

const as = async (email) => {
  useAuthStore.setState({ user: null, token: null });
  if (!email) return;
  const r = await login(email, 'demo1234');
  useAuthStore.setState({ user: r.user, token: r.token });
};

const KEYS = ['date', 'todayKey', 'workOrders', 'materials', 'total_cost', 'complete', 'materialsWithoutPrice', 'productsWithoutRecipe'];
const WO_KEYS = ['wo_id', 'wo_number', 'product_id', 'product_name', 'status', 'qty_planned', 'recipe_source', 'has_recipe'];
const MAT_KEYS = ['material_id', 'name', 'unit', 'quantity', 'unit_price', 'price_source', 'cost', 'cost_status'];
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
const ID = /^[1-9]\d*$/;
const sorted = (list, key) => list.every((x, i) => i === 0 || BigInt(list[i - 1][key]) < BigInt(x[key]));
const cents = (n) => Math.round(n * 100);

/** Kontrak K3-02 tanpa angka: semua cek bernilai boolean agar identik antar-mode bila kontrak sama */
function contract(r) {
  const priced = r.materials.filter((m) => m.cost !== null);
  return {
    keys: Object.keys(r).join(),
    dates: DATE.test(r.date) && DATE.test(r.todayKey),
    arrays: [r.workOrders, r.materials, r.materialsWithoutPrice, r.productsWithoutRecipe].every(Array.isArray),
    workOrders: r.workOrders.every((w) => Object.keys(w).join() === WO_KEYS.join() && ID.test(w.wo_id) && ID.test(w.product_id)
      && typeof w.wo_number === 'string' && typeof w.product_name === 'string' && ['draft', 'diproses', 'selesai'].includes(w.status)
      && Number.isInteger(w.qty_planned) && ['snapshot', 'current'].includes(w.recipe_source) && typeof w.has_recipe === 'boolean'),
    workOrdersSorted: sorted(r.workOrders, 'wo_id'),
    materials: r.materials.every((m) => Object.keys(m).join() === MAT_KEYS.join() && ID.test(m.material_id) && typeof m.name === 'string'
      && typeof m.unit === 'string' && typeof m.quantity === 'number' && m.quantity > 0
      && ['dihitung', 'belum_dapat_dihitung'].includes(m.cost_status)
      && ((m.cost_status === 'dihitung') === (m.unit_price !== null)) && ((m.unit_price === null) === (m.price_source === null))
      && ((m.price_source === null) === (m.cost === null))
      && (m.price_source === null || (Object.keys(m.price_source).join() === 'po_id,po_number,ordered_at' && ID.test(m.price_source.po_id)
        && typeof m.price_source.po_number === 'string' && ISO.test(m.price_source.ordered_at)))),
    materialsSorted: sorted(r.materials, 'material_id'),
    totalIsSumOfCosts: typeof r.total_cost === 'number' && cents(r.total_cost) === priced.reduce((s, m) => s + cents(m.cost), 0),
    completeIffNoUnpriced: typeof r.complete === 'boolean' && r.complete === (r.materialsWithoutPrice.length === 0),
    withoutPriceMatches: JSON.stringify(r.materialsWithoutPrice) === JSON.stringify(r.materials.filter((m) => m.cost === null)
      .map(({ material_id, name, unit }) => ({ material_id, name, unit }))),
    withoutRecipe: r.productsWithoutRecipe.every((p) => Object.keys(p).join() === 'product_id,product_name,wo_numbers' && ID.test(p.product_id)
      && Array.isArray(p.wo_numbers) && p.wo_numbers.length > 0
      && p.wo_numbers.every((n) => r.workOrders.some((w) => w.wo_number === n && !w.has_recipe && w.product_id === p.product_id))),
    withoutRecipeSorted: sorted(r.productsWithoutRecipe, 'product_id'),
  };
}

const out = [];
async function step(name, fn) {
  try {
    out.push({ step: name, ok: true, data: await fn() });
  } catch (e) {
    out.push({ step: name, ok: false, status: e.status ?? null, code: e.code ?? null, message: e.message });
  }
}

await as('owner@demo.com');
const today = await REP.getMaterialCostReport();
const addDays = (key, n) => { const d = new Date(`${key}T00:00:00.000Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
await step('tanpa date = hari ini', async () => ({ ...contract(today), dateIsToday: today.date === today.todayKey }));
await step('date = hari ini eksplisit (sama dengan tanpa date)', async () => {
  const r = await REP.getMaterialCostReport({ date: today.todayKey });
  return { ...contract(r), sameAsDefault: JSON.stringify(r) === JSON.stringify(today) };
});
for (const n of [-1, -7, 1, 29]) {
  await step(`hari ini ${n > 0 ? '+' : ''}${n}`, async () => {
    const r = await REP.getMaterialCostReport({ date: addDays(today.todayKey, n) });
    return { ...contract(r), date: r.date === addDays(today.todayKey, n) };
  });
}
await step('K3-04 tanggal lampau tanpa WO (2001-01-01)', async () => {
  const { todayKey: _t, ...rest } = await REP.getMaterialCostReport({ date: '2001-01-01' });
  return rest;
});
for (const [label, date] of [
  ['tanggal kalender tidak ada', '2026-02-30'], ['format DD-MM-YYYY', '18-12-2026'], ['teks', 'abc'], ['dengan jam', '2026-12-18T00:00'],
]) {
  await step(`400 ${label}`, () => REP.getMaterialCostReport({ date }));
}
await step('400 hari ini + 30', () => REP.getMaterialCostReport({ date: addDays(today.todayKey, 30) }));
await as('staf@demo.com');
await step('Staf 403', () => REP.getMaterialCostReport());
await as(null);
await step('tanpa sesi 401', async () => {
  try { await REP.getMaterialCostReport(); return { rejected: false }; } catch (e) { return { rejected: true, status: e.status }; }
});

console.error(`[info] ${MODE}: hari ini ${today.todayKey}; WO ${today.workOrders.length}, bahan ${today.materials.length}, `
  + `tanpa harga ${today.materialsWithoutPrice.length}, tanpa resep ${today.productsWithoutRecipe.length}`);
console.log(JSON.stringify(out, null, 1));
