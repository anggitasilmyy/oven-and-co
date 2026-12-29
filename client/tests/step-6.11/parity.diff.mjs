// Uji CR-05 · Step 6.11 CP1 · AC-NF "mode mock = API" · FR-48 · FR-49 · IT-39 · IT-40 — GET /api/admin/reports/sales lewat
// lapisan services/ client di mode mock dan mode API, lalu KONTRAK dibandingkan: key respons, daftar metode (semua
// payment_methods termasuk ovo), bentuk persentase, invarian (Σ metode = pickup + delivery = KPI = baris transaksi), sifat
// "filter hanya mengubah bestSellers", productFilter, kontrak error 400 filter, dan IT-29 (omzet Operasional = AD-08) per mode.
// Angka TIDAK dibandingkan antar-mode (data seed mock & database berbeda).
// GET-ONLY: di mode API fetch dibungkus — selain POST /auth/login (autentikasi, hanya membaca users) semua method non-GET
// ditolak sebelum dikirim. Tidak ada endpoint tulis yang dipanggil.
// Jalankan (dari client/):
//   node --import ./tests/unit/register.mjs tests/step-6.11/parity.diff.mjs mock > mock.json
//   node --import ./tests/unit/register.mjs tests/step-6.11/parity.diff.mjs api > api.json   (http://localhost:4000/api)
//   node tests/step-6.11/parity.diff.mjs compare mock.json api.json   → exit 0 bila semua langkah identik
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
const { getCategories } = await import('../../src/services/productService.js');
const { login } = await import('../../src/services/authService.js');
const { default: useAuthStore } = await import('../../src/stores/useAuthStore.js');

const as = async (email) => {
  useAuthStore.setState({ user: null, token: null });
  if (!email) return;
  const r = await login(email, 'demo1234');
  useAuthStore.setState({ user: r.user, token: r.token });
};

const out = [];
const shape = (r, base) => {
  const n = r.kpi.transactions;
  const { bestSellers, productFilter, ...rest } = r;
  const sorted = [...bestSellers].every((b, i, a) => i === 0 || a[i - 1].quantity >= b.quantity);
  return {
    keys: Object.keys(r).sort(),
    methodCodes: r.paymentMethodShares.map((m) => m.method_code).sort(),
    shareKeys: [...new Set(r.paymentMethodShares.map((m) => Object.keys(m).join()))],
    fulfillmentKeys: Object.keys(r.fulfillmentShares),
    ovoShown: r.paymentMethodShares.some((m) => m.method_code === 'ovo'),
    sumMethodsEqKpi: r.paymentMethodShares.reduce((s, m) => s + m.transactions, 0) === n,
    pickupPlusDeliveryEqKpi: r.fulfillmentShares.pickup.transactions + r.fulfillmentShares.delivery.transactions === n,
    tableRowsEqKpi: r.transactions.length === n,
    sharesNullIffEmpty: r.paymentMethodShares.every((m) => (n === 0) === (m.transaction_share === null)),
    bestSellersAtMost5Sorted: bestSellers.length <= 5 && sorted,
    productFilter,
    othersEqualUnfiltered: base ? JSON.stringify(rest) === JSON.stringify(base) : null,
  };
};
async function step(name, fn) {
  try {
    out.push({ step: name, ok: true, data: await fn() });
  } catch (e) {
    out.push({ step: name, ok: false, status: e.status ?? null, message: e.message });
  }
}
const strip = (r) => { const { bestSellers: _b, productFilter: _f, ...rest } = r; return rest; };

await as('owner@demo.com');
const PERIOD = { period: 'bulanan' };
const base = await REP.getSalesReport(PERIOD);
await step('bulanan tanpa filter', async () => shape(base, null));
const categories = await getCategories();
await step('daftar kategori (dropdown)', async () => categories.map((c) => c.name));
for (const c of categories) {
  await step(`kategori ${c.name}`, async () => shape(await REP.getSalesReport({ ...PERIOD, category_id: String(c.category_id) }), strip(base)));
}
await step('ketik "  CAKE "', async () => shape(await REP.getSalesReport({ ...PERIOD, q: '  CAKE ' }), strip(base)));
await step('kategori Roti + ketik "roti"', async () => {
  const roti = categories.find((c) => c.name === 'Roti');
  const both = await REP.getSalesReport({ ...PERIOD, category_id: String(roti.category_id), q: 'roti' });
  const only = await REP.getSalesReport({ ...PERIOD, category_id: String(roti.category_id) });
  return { ...shape(both, strip(base)), sameAsCategoryOnly: JSON.stringify(both.bestSellers) === JSON.stringify(only.bestSellers) };
});
await step('ketik teks tanpa hasil', async () => {
  const r = await REP.getSalesReport({ ...PERIOD, q: 'zzz-tidak-ada' });
  return { ...shape(r, strip(base)), bestSellers: r.bestSellers };
});
await step('kosong = tanpa filter', async () => shape(await REP.getSalesReport({ ...PERIOD, q: '   ', category_id: '' }), strip(base)));
await step('periode tanpa transaksi', async () => shape(await REP.getSalesReport({ period: 'rentang', from: '2020-01-01', to: '2020-01-02' }), null));
for (const [label, extra] of [
  ['kategori bukan angka', { category_id: 'abc' }], ['kategori 0', { category_id: '0' }], ['kategori > INT', { category_id: '2147483648' }],
  ['kata kunci 51 karakter', { q: 'a'.repeat(51) }], ['kategori tidak ada', { category_id: '2147483647' }],
]) {
  await step(`400 ${label}`, () => REP.getSalesReport({ ...PERIOD, ...extra }));
}
await step('IT-29 omzet Operasional = AD-08 (per mode)', async () => {
  const [ops, sales] = [await REP.getOperationsReport({ period: 'harian' }), await REP.getSalesReport({ period: 'harian' })];
  return { equal: ops.revenue.revenue === sales.kpi.revenue && ops.revenue.transactions === sales.kpi.transactions };
});
// Auth: hanya dibandingkan "ditolak". Kontrak error peran mock laporan penjualan (Step 5.8) tanpa status — temuan lama,
// rinciannya ke stderr (tidak dibandingkan).
for (const [label, email] of [['Staf ditolak', 'staf@demo.com'], ['tanpa sesi ditolak', null]]) {
  await as(email);
  await step(label, async () => {
    try { await REP.getSalesReport({ ...PERIOD, category_id: '1' }); return { rejected: false }; } catch (e) {
      console.error(`[info] ${MODE} ${label}: status=${e.status ?? '-'} message=${e.message}`);
      return { rejected: true };
    }
  });
}

console.log(JSON.stringify(out, null, 1));
