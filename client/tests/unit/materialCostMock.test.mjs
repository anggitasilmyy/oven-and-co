// Uji CR-05 mode mock · Step 6.11 CP3 · FR-50 · BR-39 · AC-50.1 – AC-50.4 · K3-01 – K3-05 — services/reportService
// .getMaterialCostReport di mode mock = kontrak API: hanya Owner (401/403), validasi tanggal (400, pesan FR-40), WO non-batal
// tanggal D, snapshot vs resep saat ini, produk tanpa resep, harga PO valid terakhir (Draft & Dibatalkan tidak dipakai),
// bahan tanpa harga, pembulatan sekali per bahan, laporan tidak menulis apa pun. Data dibuat lewat service mock yang ada
// (AD-06/AD-07/AD-12/AD-13), tanpa data contoh baru. Tanpa fetch.

import test from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';

register('./mock-env-loader.mjs', import.meta.url);

const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k),
  clear: () => store.clear(), key: (i) => [...store.keys()][i] ?? null, get length() { return store.size; },
};
globalThis.sessionStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
globalThis.fetch = async () => { throw new Error('mode mock tidak boleh memanggil fetch'); };

const R = await import('../../src/services/reportService.js');
const P = await import('../../src/services/purchasingService.js');
const S = await import('../../src/services/stockService.js');
const W = await import('../../src/services/workOrderService.js');
const RC = await import('../../src/services/recipeService.js');
const { getAdminProducts } = await import('../../src/services/adminProductService.js');
const { getMockTodayKey } = await import('../../src/services/mock/mockClock.js');
const { default: useAuthStore } = await import('../../src/stores/useAuthStore.js');

const as = (role) => useAuthStore.setState({ user: { user_id: role === 'owner' ? 4 : 3, role }, token: `mock_token_${role}` });
const failOf = async (promise) => promise.then(() => assert.fail('harus gagal'), (err) => err);
let seq = 0;
const rid = () => `7e7e7e7e-0000-4000-8000-${String((seq += 1)).padStart(12, '0')}`;
const T = () => getMockTodayKey();
const addDays = (key, n) => { const d = new Date(`${key}T00:00:00.000Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const KEYS = ['date', 'todayKey', 'workOrders', 'materials', 'total_cost', 'complete', 'materialsWithoutPrice', 'productsWithoutRecipe'];

test.beforeEach(() => { store.clear(); as('owner'); });

test('AC-50.4: hanya Owner — tanpa sesi 401, Staf & pelanggan 403 (pesan = middleware server)', async () => {
  useAuthStore.setState({ user: null, token: null });
  assert.equal((await failOf(R.getMaterialCostReport())).status, 401);
  as('staf');
  const staf = await failOf(R.getMaterialCostReport());
  assert.deepEqual([staf.status, staf.message], [403, 'Anda tidak memiliki izin untuk mengakses resource ini.']);
  as('customer');
  assert.equal((await failOf(R.getMaterialCostReport())).status, 403);
});

test('K3-01: kosong = hari ini; lampau tanpa batas bawah; hari ini + 29 boleh; + 30 & tanggal tidak valid → 400', async () => {
  const r = await R.getMaterialCostReport();
  assert.deepEqual([r.date, r.todayKey], [T(), T()]);
  assert.equal((await R.getMaterialCostReport({ date: '2001-01-01' })).date, '2001-01-01');
  assert.equal((await R.getMaterialCostReport({ date: addDays(T(), 29) })).date, addDays(T(), 29));
  const far = await failOf(R.getMaterialCostReport({ date: addDays(T(), 30) }));
  assert.deepEqual([far.status, far.message], [400, 'Tanggal di luar rentang.']);
  for (const date of ['2026-02-30', '18-12-2026', 'abc', ['2026-12-18']]) {
    const bad = await failOf(R.getMaterialCostReport({ date }));
    assert.deepEqual([bad.status, bad.message], [400, 'Tanggal tidak valid.'], String(date));
  }
});

test('K3-04: tanggal tanpa WO → respons kosong lengkap, urutan key kontrak', async () => {
  const r = await R.getMaterialCostReport({ date: '2001-01-01' });
  assert.deepEqual(Object.keys(r), KEYS);
  assert.deepEqual({ ...r, todayKey: null }, {
    date: '2001-01-01', todayKey: null, workOrders: [], materials: [], total_cost: 0, complete: true, materialsWithoutPrice: [], productsWithoutRecipe: [],
  });
});

test('AC-50.1 – AC-50.3: WO non-batal × snapshot/resep saat ini × harga PO valid terakhir; tanpa harga; laporan tidak menulis', async () => {
  as('staf');
  const m1 = await S.saveMaterial(null, { name: 'Tepung Biaya', unit: 'kg', stock: '10', min_stock: '1' }, rid());
  const m2 = await S.saveMaterial(null, { name: 'Cokelat Biaya', unit: 'kg', stock: '10', min_stock: '1' }, rid());
  const sup = await P.saveSupplier(null, { name: 'Sup Biaya', phone: '+6281234567890', address: 'Jl. 1', email: 'a@b.id', contact_person: 'S', material_ids: [m1.material_id] }, rid());
  const order = async (price, to) => {
    const po = await P.savePurchaseOrder(null, { supplier_id: sup.supplier_id, items: [{ material_id: m1.material_id, qty_ordered: '5', unit_price: price }] }, rid());
    if (to) await P.changePurchaseOrderStatus(po.po_id, { from: 'draft', to: 'dipesan' }, rid());
    return po;
  };
  await order('1000.00', true);
  const latest = await order('1234.57', true);
  await order('99.00', false); // Draft: tidak dipakai
  const cancelled = await order('5000.00', true); // dibatalkan: tidak dipakai walau po_id terbesar
  await P.changePurchaseOrderStatus(cancelled.po_id, { from: 'dipesan', to: 'dibatalkan' }, rid());

  const { rows } = await getAdminProducts();
  const croissant = rows.find((p) => p.name === 'Classic Butter Croissant');
  const cinnamon = rows.find((p) => p.name === 'Signature Cinnamon Roll');
  await RC.saveProductRecipe(croissant.product_id, [{ material_id: String(m1.material_id), qty_per_unit: '0.015' }]);
  const started = await W.saveWorkOrder(null, { product_id: String(croissant.product_id), production_date: T(), qty_planned: 9 }, rid());
  await W.changeWorkOrderStatus(started.wo_id, { from: 'draft', to: 'diproses' }, rid()); // snapshot 0,015
  await RC.saveProductRecipe(croissant.product_id, [
    { material_id: String(m1.material_id), qty_per_unit: '0.020' }, { material_id: String(m2.material_id), qty_per_unit: '0.200' },
  ]);
  const draft = await W.saveWorkOrder(null, { product_id: String(croissant.product_id), production_date: T(), qty_planned: 10 }, rid());
  const batal = await W.saveWorkOrder(null, { product_id: String(croissant.product_id), production_date: T(), qty_planned: 400 }, rid());
  await W.changeWorkOrderStatus(batal.wo_id, { from: 'draft', to: 'dibatalkan' }, rid());
  await W.saveWorkOrder(null, { product_id: String(croissant.product_id), production_date: addDays(T(), 1), qty_planned: 50 }, rid());
  await RC.saveProductRecipe(cinnamon.product_id, []);
  const noRecipe = await W.saveWorkOrder(null, { product_id: String(cinnamon.product_id), production_date: T(), qty_planned: 3 }, rid());

  as('owner');
  const before = JSON.stringify([...store.entries()]);
  const r = await R.getMaterialCostReport({ date: T() });
  assert.equal(JSON.stringify([...store.entries()]), before, 'laporan tidak menulis apa pun');
  assert.deepEqual(Object.keys(r), KEYS);
  assert.deepEqual(r.workOrders.map((w) => [w.wo_id, w.status, w.qty_planned, w.recipe_source, w.has_recipe]), [
    [String(started.wo_id), 'diproses', 9, 'snapshot', true], [String(draft.wo_id), 'draft', 10, 'current', true],
    [String(noRecipe.wo_id), 'draft', 3, 'current', false],
  ], 'WO Dibatalkan & WO tanggal lain tidak dihitung');
  const m1Row = r.materials.find((x) => x.material_id === String(m1.material_id));
  // 9 × 0,015 (snapshot) + 10 × 0,020 (resep saat ini) = 0,335; × 1.234,57 = 413,58095 → 413,58 (sekali per bahan)
  assert.deepEqual([m1Row.quantity, m1Row.unit_price, m1Row.cost, m1Row.cost_status], [0.335, 1234.57, 413.58, 'dihitung']);
  assert.deepEqual([m1Row.price_source.po_id, m1Row.price_source.po_number], [String(latest.po_id), latest.po_number]);
  assert.match(m1Row.price_source.ordered_at, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
  const m2Row = r.materials.find((x) => x.material_id === String(m2.material_id));
  assert.deepEqual(m2Row, { material_id: String(m2.material_id), name: 'Cokelat Biaya', unit: 'kg', quantity: 2, unit_price: null, price_source: null, cost: null, cost_status: 'belum_dapat_dihitung' });
  assert.deepEqual([r.total_cost, r.complete], [413.58, false]);
  assert.deepEqual(r.materialsWithoutPrice, [{ material_id: String(m2.material_id), name: 'Cokelat Biaya', unit: 'kg' }]);
  assert.deepEqual(r.productsWithoutRecipe, [{ product_id: String(cinnamon.product_id), product_name: 'Signature Cinnamon Roll', wo_numbers: [noRecipe.wo_number] }]);

  const yesterday = await R.getMaterialCostReport({ date: addDays(T(), -1) });
  assert.deepEqual(yesterday.workOrders, [], 'tanggal lain tidak memuat WO hari ini');
});
