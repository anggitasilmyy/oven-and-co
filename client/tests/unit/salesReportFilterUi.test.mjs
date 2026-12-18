// Uji CR-05 UI · Step 6.11 CP2 · FR-48 · FR-49 · BR-37 · AC-48.1 · AC-48.2 · AC-49.1 · AC-49.2 — fungsi murni
// utils/reportCakeFilter.js & formatShare, serta strategi dua query di mode mock: query utama (tanpa filter) tidak berubah,
// query kedua dari kriteria URL hanya berbeda pada bestSellers/productFilter, legenda metode memuat OVO walau 0. Tanpa fetch.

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

const U = await import('../../src/utils/reportCakeFilter.js');
const { formatShare } = await import('../../src/utils/format.js');
const K = await import('../../src/constants/report.js');
const R = await import('../../src/services/reportService.js');
const { getCategories } = await import('../../src/services/productService.js');
const { default: useAuthStore } = await import('../../src/stores/useAuthStore.js');

const PERIOD = { period: 'bulanan' };
const withoutFilterFields = (r) => { const { bestSellers: _b, productFilter: _f, ...rest } = r; return rest; };

test.beforeEach(() => { store.clear(); useAuthStore.setState({ user: { user_id: 4, role: 'owner' }, token: 'mock_token_owner' }); });

test('readCakeFilter: kunci URL ?kategori= & ?cari= (CR-05 §5.1); tidak ada = ""', () => {
  assert.deepEqual(K.REPORT_CAKE_FILTER_PARAM, { CATEGORY: 'kategori', SEARCH: 'cari' });
  assert.deepEqual(U.readCakeFilter(new URLSearchParams('periode=harian')), { categoryId: '', search: '' });
  assert.deepEqual(U.readCakeFilter(new URLSearchParams('kategori=2&cari=Brownies')), { categoryId: '2', search: 'Brownies' });
});

test('isCakeFilterActive & toCakeFilterQuery: teks di-trim, kriteria kosong tidak dikirim, periode tetap', () => {
  assert.equal(U.isCakeFilterActive({ categoryId: '', search: '   ' }), false);
  assert.equal(U.isCakeFilterActive({ categoryId: '3', search: '' }), true);
  assert.equal(U.isCakeFilterActive({ categoryId: '', search: ' cake ' }), true);
  assert.deepEqual(U.toCakeFilterQuery({ period: 'harian' }, { categoryId: '', search: '  ' }), { period: 'harian' });
  assert.deepEqual(
    U.toCakeFilterQuery({ period: 'rentang', from: '2026-12-01', to: '2026-12-10' }, { categoryId: '2', search: ' Lava ' }),
    { period: 'rentang', from: '2026-12-01', to: '2026-12-10', category_id: '2', q: 'Lava' },
  );
});

test('withCakeFilter mempertahankan periode/tab & kriteria lain; "" menghapus; Reset menghapus keduanya', () => {
  const base = new URLSearchParams('periode=rentang&dari=2026-12-01&sampai=2026-12-10&kategori=2');
  assert.equal(U.withCakeFilter(base, { search: ' Lava ' }).toString(), 'periode=rentang&dari=2026-12-01&sampai=2026-12-10&kategori=2&cari=Lava');
  assert.equal(U.withCakeFilter(base, { categoryId: '' }).toString(), 'periode=rentang&dari=2026-12-01&sampai=2026-12-10');
  const both = new URLSearchParams('periode=harian&tab=operasional&kategori=2&cari=x');
  assert.equal(U.withCakeFilter(both, { categoryId: '', search: '' }).toString(), 'periode=harian&tab=operasional');
  assert.equal(base.get('kategori'), '2', 'parameter asal tidak dimutasi');
});

test('cakeFilterParams: kriteria URL disalin saat periode/tab berganti', () => {
  assert.deepEqual(U.cakeFilterParams(new URLSearchParams('periode=harian')), {});
  assert.deepEqual(U.cakeFilterParams(new URLSearchParams('periode=harian&kategori=2&cari=Lava')), { kategori: '2', cari: 'Lava' });
});

test('formatShare: 1 desimal koma; 0 → "0,0%"; null → "–"', () => {
  assert.equal(formatShare(12.5), '12,5%');
  assert.equal(formatShare(100), '100,0%');
  assert.equal(formatShare(0), '0,0%');
  assert.equal(formatShare(null), '–');
});

test('mergePaymentShares: semua metode dari shares (OVO 0), omzet & kelompok dari paymentMethods, metode 0 → omzet 0', () => {
  const rows = U.mergePaymentShares(
    [{ method_code: 'qris', name: 'QRIS', method_group: 'qris', transactions: 3, revenue: 90000 }],
    [{ method_code: 'qris', name: 'QRIS', transactions: 3, transaction_share: 100 }, { method_code: 'ovo', name: 'OVO', transactions: 0, transaction_share: 0 }],
  );
  assert.deepEqual(rows, [
    { method_code: 'qris', name: 'QRIS', method_group: 'qris', transactions: 3, revenue: 90000, transaction_share: 100 },
    { method_code: 'ovo', name: 'OVO', method_group: null, transactions: 0, revenue: 0, transaction_share: 0 },
  ]);
});

test('dua query (mode mock): query utama tanpa filter; query kedua hanya beda di bestSellers/productFilter (AC-48.2)', async () => {
  const main = await R.getSalesReport(PERIOD);
  assert.equal(main.productFilter, null);
  const [category] = await getCategories();
  const cake = { categoryId: String(category.category_id), search: '' };
  const filtered = await R.getSalesReport(U.toCakeFilterQuery(PERIOD, cake));
  assert.equal(filtered.productFilter.category_id, category.category_id);
  assert.deepEqual(withoutFilterFields(filtered), withoutFilterFields(main), 'KPI, grafik, metode, pickup/delivery, transaksi sama');
  // Query utama dipanggil ulang tetap identik (ekspor memakai data ini)
  assert.deepEqual(await R.getSalesReport(PERIOD), main);
});

test('legenda metode: semua metode termasuk OVO; Σ = kpi.transactions; pickup + delivery = kpi.transactions (AC-49)', async () => {
  const main = await R.getSalesReport(PERIOD);
  const rows = U.mergePaymentShares(main.paymentMethods, main.paymentMethodShares);
  assert.ok(rows.some((r) => r.method_code === 'ovo'), 'OVO terlihat');
  assert.equal(rows.reduce((s, r) => s + r.transactions, 0), main.kpi.transactions);
  assert.equal(rows.reduce((s, r) => s + r.revenue, 0), main.kpi.revenue, 'omzet per metode tidak berubah');
  const { pickup, delivery } = main.fulfillmentShares;
  assert.equal(pickup.transactions + delivery.transactions, main.kpi.transactions);
});

test('kriteria URL tidak sah → 400 dengan pesan kontrak (ditampilkan di panel Produk Terlaris)', async () => {
  const err = await R.getSalesReport(U.toCakeFilterQuery(PERIOD, { categoryId: 'abc', search: '' })).then(() => null, (e) => e);
  assert.equal(err?.message, K.REPORT_FILTER_ERROR_TEXT.CATEGORY_INVALID);
});
