// Uji CR-05 mode mock · Step 6.11 CP1 · FR-48 · FR-49 · BR-37 · BR-38 · AC-48.1 – AC-48.3 · AC-49.1 · AC-49.2 —
// services/reportService.getSalesReport di mode mock = kontrak API (server tests/adminReportRoute.test.js): hanya Owner,
// validasi filter 400 dengan pesan sama, filter jenis cake hanya mengubah bestSellers, filter sebelum batas 5, semua metode
// termasuk OVO 0, Σ metode = Σ pickup/delivery = KPI, tanpa filter respons lama identik (+ field baru). Tanpa fetch.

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
const { getTables, updateTable } = await import('../../src/services/mock/db.js');
const { getMockTodayKey } = await import('../../src/services/mock/mockClock.js');
const { buildSalesReport } = await import('../../src/utils/businessRules.js');
const { getMockUsers } = await import('../../src/services/mock/users.js');
const { default: useAuthStore } = await import('../../src/stores/useAuthStore.js');

const as = (role) => useAuthStore.setState({ user: { user_id: role === 'owner' ? 4 : 3, role }, token: `mock_token_${role}` });
const failOf = async (promise) => promise.then(() => assert.fail('harus gagal'), (err) => err);
const range92 = () => {
  const to = getMockTodayKey();
  const d = new Date(`${to}T00:00:00Z`); d.setUTCDate(d.getUTCDate() - 91);
  return { period: 'rentang', from: d.toISOString().slice(0, 10), to };
};
const withoutFilterFields = (r) => { const { bestSellers: _b, productFilter: _f, ...rest } = r; return rest; };

test.beforeEach(() => { store.clear(); as('owner'); });

test('hanya Owner: tanpa sesi & Staf ditolak (perilaku mock lama), filter tidak melewati pemeriksaan peran', async () => {
  useAuthStore.setState({ user: null, token: null });
  await failOf(R.getSalesReport({ period: 'mingguan', category_id: '2' }));
  as('staf');
  await failOf(R.getSalesReport({ period: 'mingguan', q: 'cake' }));
});

test('tanpa filter: field lama identik dengan buildSalesReport apa adanya + field baru; productFilter null', async () => {
  const filter = range92();
  const r = await R.getSalesReport(filter);
  const t = getTables('orders', 'order_items', 'payments', 'payment_methods', 'products');
  const legacy = buildSalesReport({ ...t, users: getMockUsers() }, { from: filter.from, to: filter.to, bestSellerLimit: 5 });
  for (const key of ['kpi', 'daily', 'bestSellers', 'paymentMethods', 'transactions']) assert.deepEqual(r[key], legacy[key], key);
  assert.equal(r.productFilter, null);
  assert.ok(r.kpi.transactions > 0, 'data seed mock punya transaksi pada 92 hari terakhir');
});

test('Σ metode = pickup + delivery = KPI = panjang tabel; semua metode payment_methods tampil (OVO selalu ada)', async () => {
  const codes = getTables('payment_methods').payment_methods.map((m) => m.method_code).sort();
  for (const filter of [range92(), { period: 'harian' }, { period: 'mingguan', category_id: '2' }, { period: 'bulanan', q: 'roti' }]) {
    const r = await R.getSalesReport(filter);
    const n = r.kpi.transactions;
    assert.equal(r.transactions.length, n);
    assert.equal(r.paymentMethodShares.reduce((s, m) => s + m.transactions, 0), n);
    assert.equal(r.fulfillmentShares.pickup.transactions + r.fulfillmentShares.delivery.transactions, n);
    assert.deepEqual(r.paymentMethodShares.map((m) => m.method_code).sort(), codes);
    assert.ok(r.paymentMethodShares.every((m) => Object.keys(m).join() === 'method_code,name,transactions,transaction_share'));
  }
});

test('OVO 0 transaksi tetap tampil dengan 0 %; data kosong → persentase null', async () => {
  updateTable('payments', (rows) => rows.map((p) => (p.method_code === 'ovo' ? { ...p, method_code: 'qris' } : p)));
  const r = await R.getSalesReport(range92());
  assert.deepEqual(r.paymentMethodShares.find((m) => m.method_code === 'ovo'), { method_code: 'ovo', name: 'OVO', transactions: 0, transaction_share: 0 });
  const empty = await R.getSalesReport({ period: 'rentang', from: '2020-01-01', to: '2020-01-02' });
  assert.equal(empty.kpi.transactions, 0);
  assert.ok(empty.paymentMethodShares.every((m) => m.transactions === 0 && m.transaction_share === null));
  assert.deepEqual(empty.fulfillmentShares, { pickup: { transactions: 0, transaction_share: null }, delivery: { transactions: 0, transaction_share: null } });
});

test('filter hanya mengubah bestSellers; kategori (dropdown) = ketik nama kategori; AND; tanpa beda huruf', async () => {
  const filter = range92();
  const base = await R.getSalesReport(filter);
  const cats = getTables('categories').categories;
  for (const cat of cats) {
    const byId = await R.getSalesReport({ ...filter, category_id: String(cat.category_id) });
    assert.deepEqual(withoutFilterFields(byId), withoutFilterFields(base), cat.name);
    assert.deepEqual(byId.productFilter, { category_id: cat.category_id, category_name: cat.name, q: null });
    const products = getTables('products').products;
    const inCat = new Set(products.filter((p) => p.category_id === cat.category_id).map((p) => p.product_id));
    assert.ok(byId.bestSellers.every((b) => inCat.has(b.product_id)), cat.name);
  }
  // "Custom Cake" mengandung "Cake": ketik "CAKE" mencakup kategori Cake & Custom Cake (nama kategori/produk)
  const typed = await R.getSalesReport({ ...filter, q: '  CAKE ' });
  assert.deepEqual(withoutFilterFields(typed), withoutFilterFields(base));
  assert.deepEqual(typed.productFilter, { category_id: null, category_name: null, q: 'CAKE' });
  const roti = await R.getSalesReport({ ...filter, category_id: '1' });
  const rotiTyped = await R.getSalesReport({ ...filter, category_id: '1', q: 'roti' });
  assert.deepEqual(rotiTyped.bestSellers, roti.bestSellers, 'AND dengan kriteria setara = hasil sama');
  assert.deepEqual((await R.getSalesReport({ ...filter, category_id: '1', q: 'zzz-tidak-ada' })).bestSellers, []);
});

test('filter diterapkan sebelum batas 5: produk cocok di luar 5 besar keseluruhan tetap tampil', async () => {
  const today = getMockTodayKey();
  const { products } = getTables('products');
  const target = products.find((p) => p.category_id === 4); // Cookies
  const others = products.filter((p) => p.category_id !== 4).slice(0, 6);
  updateTable('orders', (rows) => [...rows, {
    ...rows[0], order_id: 99001, order_number: 'OVC-TEST-001', created_at: `${today}T03:00:00.000Z`,
    payment_status: 'paid', order_status: 'selesai', fulfillment_type: 'pickup', payment_option: 'online',
  }]);
  updateTable('order_items', (rows) => [...rows,
    ...others.map((p, i) => ({ order_item_id: 99100 + i, order_id: 99001, product_id: p.product_id, quantity: 10000, unit_price: 1 })),
    { order_item_id: 99200, order_id: 99001, product_id: target.product_id, quantity: 1, unit_price: 1 },
  ]);
  const all = await R.getSalesReport({ period: 'harian' });
  assert.equal(all.bestSellers.length, 5);
  const allOrder = new Map(all.bestSellers.map((b, i) => [b.product_id, i]));
  assert.ok(!allOrder.has(target.product_id), 'produk Cookies di luar 5 besar keseluruhan');
  const cookies = await R.getSalesReport({ period: 'harian', category_id: '4' });
  assert.ok(cookies.bestSellers.some((b) => b.product_id === target.product_id), 'Cookies tetap tampil setelah difilter');
  assert.ok(cookies.bestSellers.every((b) => products.find((p) => p.product_id === b.product_id).category_id === 4));
});

test('validasi filter: pesan & status 400 sama dengan API; kategori tidak ada 400; kosong = tanpa filter', async () => {
  const cases = [
    [{ category_id: 'abc' }, 'Kategori tidak valid.'],
    [{ category_id: '0' }, 'Kategori tidak valid.'],
    [{ category_id: '2147483648' }, 'Kategori tidak valid.'],
    [{ q: 'a'.repeat(51) }, 'Kata kunci maksimal 50 karakter.'],
    [{ category_id: '9' }, 'Kategori tidak ditemukan.'],
  ];
  for (const [extra, message] of cases) {
    const err = await failOf(R.getSalesReport({ period: 'mingguan', ...extra }));
    assert.deepEqual([err.status, err.message], [400, message], JSON.stringify(extra));
  }
  assert.equal((await R.getSalesReport({ period: 'mingguan', q: 'a'.repeat(50) })).productFilter.q, 'a'.repeat(50));
  assert.equal((await R.getSalesReport({ period: 'mingguan', q: '   ', category_id: '' })).productFilter, null);
});

test('laporan tidak menulis apa pun ke penyimpanan mock', async () => {
  await R.getSalesReport(range92());
  const before = JSON.stringify([...store.entries()]);
  await R.getSalesReport({ ...range92(), category_id: '2', q: 'cake' });
  assert.equal(JSON.stringify([...store.entries()]), before);
});
