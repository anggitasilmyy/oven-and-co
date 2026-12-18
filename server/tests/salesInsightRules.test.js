// Uji CR-05 · Step 6.11 CP1 · FR-48 · FR-49 · BR-37 · BR-38 · AC-48.1 – AC-48.3 · AC-49.1 · AC-49.2 — aturan murni
// services/salesInsightRules.service.js (port identik client utils/rules/salesInsight.js; uji silang Vitest
// tests/vitest/salesInsight.test.mjs): validasi filter, satu fungsi filter dua cara, best seller terfilter SEBELUM batas 5,
// persentase jumlah transaksi (1 desimal, setengah menjauhi nol, total 0 → null), semua metode termasuk OVO 0, pickup/delivery.

const test = require('node:test');
const assert = require('node:assert/strict');
const R = require('../src/services/salesInsightRules.service');
const { buildSalesReport } = require('../src/services/reportRules.service');
const { validateReportQuery, validateSalesReportQuery } = require('../src/validators/adminReport.validator');

const NONE = { categoryId: null, query: null };
const info = new Map([
  ['1', { name: 'Classic Butter Croissant', category_id: 3, category_name: 'Pastry' }],
  ['2', { name: 'Signature Cinnamon Roll', category_id: 1, category_name: 'Roti' }],
  ['6', { name: 'Custom Celebration Cake', category_id: 5, category_name: 'Custom Cake' }],
  ['7', { name: 'Chocolate Lava Cake', category_id: 2, category_name: 'Cake' }],
  ['8', { name: 'Red Velvet', category_id: 2, category_name: 'Cake' }],
]);

test('parseProductFilter: kosong = tanpa filter, trim, batas 50 karakter, bentuk kategori INT positif', () => {
  assert.deepEqual(R.parseProductFilter({}), { ...NONE, error: null });
  assert.deepEqual(R.parseProductFilter(undefined), { ...NONE, error: null });
  assert.deepEqual(R.parseProductFilter({ category_id: '', q: '   ' }), { ...NONE, error: null });
  assert.deepEqual(R.parseProductFilter({ category_id: '2', q: '  Lava ' }), { categoryId: 2, query: 'Lava', error: null });
  assert.deepEqual(R.parseProductFilter({ category_id: 2 }), { categoryId: 2, query: null, error: null }); // mock: angka
  assert.equal(R.parseProductFilter({ q: 'a'.repeat(50) }).error, null);
  assert.equal(R.parseProductFilter({ q: ` ${'a'.repeat(50)} ` }).error, null);
  assert.equal(R.parseProductFilter({ q: 'a'.repeat(51) }).error, 'Kata kunci maksimal 50 karakter.');
  assert.equal(R.parseProductFilter({ q: ['a', 'b'] }).error, 'Kata kunci tidak valid.');
  for (const bad of ['abc', '0', '01', '-1', '1.5', '2147483648', ['1', '2'], 0, -3, 1.5, true]) {
    assert.equal(R.parseProductFilter({ category_id: bad }).error, 'Kategori tidak valid.', String(bad));
  }
  assert.equal(R.parseProductFilter({ category_id: '2147483647' }).categoryId, 2147483647);
});

test('validator: /sales menerima filter; validateReportQuery lama (dipakai /operations CR-04c) tidak berubah', () => {
  assert.deepEqual(validateSalesReportQuery({ period: 'harian', category_id: '3', q: ' roti ' }),
    { period: 'harian', category_id: 3, q: 'roti' });
  assert.deepEqual(validateSalesReportQuery({}), { period: 'mingguan', category_id: null, q: null });
  assert.throws(() => validateSalesReportQuery({ category_id: 'x' }), { statusCode: 400, message: 'Kategori tidak valid.' });
  // Validator lama mengabaikan parameter filter (tab Operasional tidak terdampak)
  assert.deepEqual(validateReportQuery({ period: 'harian', category_id: 'x', q: 'a'.repeat(99) }), { period: 'harian' });
});

test('matchesCakeFilter: satu fungsi dua cara — kategori, teks (nama produk / nama kategori, tanpa beda huruf), AND', () => {
  const lava = info.get('7');
  const f = (categoryId, query) => ({ categoryId, query });
  assert.equal(R.matchesCakeFilter(lava, NONE), true);
  assert.equal(R.matchesCakeFilter(undefined, NONE), true);
  assert.equal(R.matchesCakeFilter(lava, f(2, null)), true);
  assert.equal(R.matchesCakeFilter(lava, f(1, null)), false);
  assert.equal(R.matchesCakeFilter(lava, f(null, 'LAVA')), true); // nama produk
  assert.equal(R.matchesCakeFilter(info.get('8'), f(null, 'cake')), true); // nama kategori "Cake"
  assert.equal(R.matchesCakeFilter(info.get('1'), f(null, 'cake')), false);
  assert.equal(R.matchesCakeFilter(lava, f(2, 'velvet')), false); // AND
  assert.equal(R.matchesCakeFilter(info.get('8'), f(2, 'velvet')), true);
  assert.equal(R.matchesCakeFilter(undefined, f(2, null)), false); // produk tak dikenal tidak lolos filter aktif
  // Kriteria setara → hasil sama: pilih kategori Cake = ketik "cake" untuk produk berkategori Cake
  for (const p of [info.get('7'), info.get('8')]) assert.equal(R.matchesCakeFilter(p, f(2, null)), R.matchesCakeFilter(p, f(null, 'Cake')));
});

test('buildFilteredBestSellers: filter SEBELUM batas 5; urut jumlah turun lalu id numerik; nama cadangan', () => {
  const big = new Map(info);
  const items = [];
  for (let id = 10; id <= 16; id += 1) {
    big.set(String(id), { name: `Pastry ${id}`, category_id: 3, category_name: 'Pastry' });
    items.push({ product_id: String(id), quantity: 100 });
  }
  items.push({ product_id: '7', quantity: 2 }, { product_id: '8', quantity: 1 }, { product_id: '7', quantity: 1 });
  const all = R.buildFilteredBestSellers(items, big, NONE, 5);
  assert.deepEqual(all.map((b) => b.product_id), ['10', '11', '12', '13', '14']); // Cake di luar 5 besar
  assert.deepEqual(R.buildFilteredBestSellers(items, big, { categoryId: 2, query: null }, 5), [
    { product_id: '7', quantity: 3, name: 'Chocolate Lava Cake' },
    { product_id: '8', quantity: 1, name: 'Red Velvet' },
  ]);
  // Seri jumlah → id numerik (bukan urutan teks: '9' < '10')
  const tie = R.buildFilteredBestSellers([{ product_id: '10', quantity: 1 }, { product_id: '9', quantity: 1 }], new Map(), NONE, 5);
  assert.deepEqual(tie, [{ product_id: '9', quantity: 1, name: 'Produk #9' }, { product_id: '10', quantity: 1, name: 'Produk #10' }]);
  assert.deepEqual(R.buildFilteredBestSellers([], big, { categoryId: 2, query: null }, 5), []);
});

test('buildFilteredBestSellers tanpa filter = bestSellers buildSalesReport (aturan AD-08 yang ada)', () => {
  const order = (order_id, items) => ({
    order_id, order_number: `N${order_id}`, created_at: '2026-10-30T03:00:00Z', total: 1000, payment_status: 'paid',
    order_status: 'selesai', fulfillment_type: 'pickup', payment_option: 'online', customer_name: 'A', method_code: 'qris',
    items: items.map(([product_id, quantity]) => ({ product_id, quantity })),
  });
  const orders = [order('1', [['2', 4], ['7', 1]]), order('2', [['1', 4], ['8', 2], ['6', 1]]), order('3', [['9', 3], ['10', 3]])];
  const productNames = new Map([...info].map(([id, p]) => [id, p.name]));
  const report = buildSalesReport({ orders, methods: new Map(), productNames }, { from: '2026-10-30', to: '2026-10-30', bestSellerLimit: 5 });
  const items = orders.flatMap((o) => o.items);
  assert.deepEqual(R.buildFilteredBestSellers(items, info, NONE, 5), report.bestSellers);
});

test('shareOfTotal: 1 desimal setengah menjauhi nol, tanpa galat float; total 0 → null', () => {
  assert.equal(R.shareOfTotal(1, 3), 33.3);
  assert.equal(R.shareOfTotal(2, 3), 66.7);
  assert.equal(R.shareOfTotal(1, 16), 6.3); // 6,25 → 6,3
  assert.equal(R.shareOfTotal(1, 8), 12.5);
  assert.equal(R.shareOfTotal(1, 2000), 0.1); // 0,05 → 0,1
  assert.equal(R.shareOfTotal(1, 2001), 0);
  assert.equal(R.shareOfTotal(0, 7), 0);
  assert.equal(R.shareOfTotal(7, 7), 100);
  assert.equal(R.shareOfTotal(0, 0), null);
});

test('buildPaymentMethodShares: semua metode (OVO 0 tetap tampil), kode di luar tabel ikut, Σ = total, tanpa nominal', () => {
  const methodRows = [
    { method_code: 'qris', name: 'QRIS' }, { method_code: 'ovo', name: 'OVO' }, { method_code: 'gopay', name: 'GoPay' },
  ];
  const paymentMethods = [
    { method_code: 'qris', name: 'QRIS', method_group: 'qris', transactions: 2, revenue: 50000 },
    { method_code: 'pay_at_store', name: 'pay_at_store', method_group: null, transactions: 1, revenue: 900000 },
  ];
  const shares = R.buildPaymentMethodShares(paymentMethods, methodRows, 3);
  assert.deepEqual(shares, [
    { method_code: 'qris', name: 'QRIS', transactions: 2, transaction_share: 66.7 },
    { method_code: 'pay_at_store', name: 'pay_at_store', transactions: 1, transaction_share: 33.3 },
    { method_code: 'gopay', name: 'GoPay', transactions: 0, transaction_share: 0 },
    { method_code: 'ovo', name: 'OVO', transactions: 0, transaction_share: 0 },
  ]);
  assert.equal(shares.reduce((s, m) => s + m.transactions, 0), 3);
  assert.ok(shares.every((m) => !('revenue' in m))); // tanpa persentase/nilai nominal
  assert.deepEqual(R.buildPaymentMethodShares([], methodRows, 0).map((m) => [m.method_code, m.transaction_share]),
    [['gopay', null], ['ovo', null], ['qris', null]]);
});

test('buildFulfillmentShares: pickup + delivery = total transaksi; urutan tetap; total 0 → null', () => {
  const tx = (fulfillment_type) => ({ fulfillment_type });
  const r = R.buildFulfillmentShares([tx('pickup'), tx('delivery'), tx('pickup')], 3);
  assert.deepEqual(r, { pickup: { transactions: 2, transaction_share: 66.7 }, delivery: { transactions: 1, transaction_share: 33.3 } });
  assert.deepEqual(Object.keys(r), ['pickup', 'delivery']);
  assert.deepEqual(R.buildFulfillmentShares([], 0), { pickup: { transactions: 0, transaction_share: null }, delivery: { transactions: 0, transaction_share: null } });
});

test('buildSalesInsights: tanpa filter bestSellers = report apa adanya (referensi sama); productFilter mencatat kriteria', () => {
  const report = {
    kpi: { transactions: 1 }, bestSellers: [{ product_id: '2', quantity: 1, name: 'X' }],
    paymentMethods: [{ method_code: 'ovo', name: 'OVO', transactions: 1 }], transactions: [{ fulfillment_type: 'delivery' }],
  };
  const base = { report, items: [{ product_id: '7', quantity: 1 }], productInfo: info, methodRows: [{ method_code: 'ovo', name: 'OVO' }], bestSellerLimit: 5 };
  const none = R.buildSalesInsights({ ...base, filter: NONE, categoryName: null });
  assert.equal(none.bestSellers, report.bestSellers);
  assert.equal(none.productFilter, null);
  assert.deepEqual(none.paymentMethodShares, [{ method_code: 'ovo', name: 'OVO', transactions: 1, transaction_share: 100 }]);
  assert.deepEqual(none.fulfillmentShares.delivery, { transactions: 1, transaction_share: 100 });
  const cake = R.buildSalesInsights({ ...base, filter: { categoryId: 2, query: 'lava' }, categoryName: 'Cake' });
  assert.deepEqual(cake.productFilter, { category_id: 2, category_name: 'Cake', q: 'lava' });
  assert.deepEqual(cake.bestSellers, [{ product_id: '7', quantity: 1, name: 'Chocolate Lava Cake' }]);
  assert.deepEqual(R.buildSalesInsights({ ...base, filter: { categoryId: null, query: 'lava' }, categoryName: 'abaikan' }).productFilter,
    { category_id: null, category_name: null, q: 'lava' });
});
