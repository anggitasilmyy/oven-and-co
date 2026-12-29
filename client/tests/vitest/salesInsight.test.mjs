// Uji CR-05 (Vitest) · Step 6.11 CP1 · FR-48 · FR-49 · BR-37 · BR-38 · AC-NF "mode mock = API" — aturan murni client
// (utils/rules/salesInsight.js, mode mock) = server (services/salesInsightRules.service.js, mode API) untuk input sama:
// konstanta & pesan validasi, satu fungsi filter dua cara, best seller terfilter sebelum batas 5, persentase jumlah transaksi
// (OVO 0 tetap tampil), pickup/delivery.

import { test } from 'vitest';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const SK = require('../../../server/src/utils/businessConstants.js');
const SR = require('../../../server/src/services/salesInsightRules.service.js');
const KC = await import('../../src/constants/report.js');
const CR = await import('../../src/utils/rules/salesInsight.js');

const both = (fn, ...args) => {
  const [c, s] = [CR[fn](...args), SR[fn](...args)];
  assert.deepEqual(c, s, fn);
  return s;
};

const info = new Map([
  ['1', { name: 'Classic Butter Croissant', category_id: 3, category_name: 'Pastry' }],
  ['2', { name: 'Signature Cinnamon Roll', category_id: 1, category_name: 'Roti' }],
  ['7', { name: 'Chocolate Lava Cake', category_id: 2, category_name: 'Cake' }],
  ['8', { name: 'Red Velvet', category_id: 2, category_name: 'Cake' }],
]);

test('konstanta & pesan filter client = server', () => {
  assert.equal(KC.REPORT_PRODUCT_SEARCH_MAX, SK.REPORT_PRODUCT_SEARCH_MAX);
  assert.equal(KC.REPORT_CATEGORY_ID_MAX, SK.REPORT_CATEGORY_ID_MAX);
  assert.deepEqual({ ...KC.REPORT_FILTER_ERROR_TEXT }, { ...SK.REPORT_FILTER_ERROR_TEXT });
  assert.equal(KC.REPORT_BEST_SELLER_LIMIT, SK.REPORT_BEST_SELLER_LIMIT);
});

test('daftar fungsi aturan client = server', () => {
  assert.deepEqual(Object.keys(CR).sort(), Object.keys(SR).sort());
});

test('parseProductFilter client = server (valid, kosong, batas, bentuk salah)', () => {
  const inputs = [
    {}, { category_id: '', q: '' }, { category_id: '2', q: '  Lava ' }, { category_id: 2 }, { q: 'a'.repeat(50) },
    { q: 'a'.repeat(51) }, { q: ['a'] }, { category_id: 'abc' }, { category_id: '0' }, { category_id: '2147483648' },
    { category_id: ['1', '2'] }, { category_id: 1.5 }, { q: ' ' },
  ];
  for (const input of inputs) both('parseProductFilter', input);
});

test('matchesCakeFilter & buildFilteredBestSellers client = server, termasuk produk di luar 5 besar', () => {
  const filters = [
    { categoryId: null, query: null }, { categoryId: 2, query: null }, { categoryId: null, query: 'cake' },
    { categoryId: null, query: 'ROTI' }, { categoryId: 2, query: 'velvet' }, { categoryId: 9, query: null },
  ];
  for (const p of [...info.values(), undefined]) for (const f of filters) both('matchesCakeFilter', p, f);
  const big = new Map(info);
  const items = [];
  for (let id = 10; id <= 16; id += 1) {
    big.set(String(id), { name: `Pastry ${id}`, category_id: 3, category_name: 'Pastry' });
    items.push({ product_id: id, quantity: 100 }); // mock: id angka
  }
  items.push({ product_id: 7, quantity: 2 }, { product_id: 8, quantity: 1 });
  for (const f of filters) both('buildFilteredBestSellers', items, big, f, 5);
  assert.deepEqual(CR.buildFilteredBestSellers(items, big, filters[1], 5).map((b) => b.product_id), [7, 8]);
});

test('persentase (shareOfTotal, metode, pickup/delivery) client = server', () => {
  for (const [p, t] of [[1, 3], [2, 3], [1, 16], [1, 2000], [0, 0], [5, 5], [0, 4]]) both('shareOfTotal', p, t);
  const methodRows = [{ method_code: 'qris', name: 'QRIS' }, { method_code: 'ovo', name: 'OVO' }, { method_code: 'gopay', name: 'GoPay' }];
  const paymentMethods = [
    { method_code: 'qris', name: 'QRIS', transactions: 2 }, { method_code: 'pay_at_store', name: 'pay_at_store', transactions: 1 },
  ];
  const shares = both('buildPaymentMethodShares', paymentMethods, methodRows, 3);
  assert.deepEqual(shares.find((m) => m.method_code === 'ovo'), { method_code: 'ovo', name: 'OVO', transactions: 0, transaction_share: 0 });
  both('buildPaymentMethodShares', [], methodRows, 0);
  const tx = ['pickup', 'delivery', 'pickup', 'pickup'].map((fulfillment_type) => ({ fulfillment_type }));
  assert.deepEqual(both('buildFulfillmentShares', tx, 4), { pickup: { transactions: 3, transaction_share: 75 }, delivery: { transactions: 1, transaction_share: 25 } });
  both('buildFulfillmentShares', [], 0);
});

test('buildSalesInsights client = server (dengan & tanpa filter)', () => {
  const report = {
    kpi: { transactions: 2 }, bestSellers: [{ product_id: '2', quantity: 3, name: 'Signature Cinnamon Roll' }],
    paymentMethods: [{ method_code: 'qris', name: 'QRIS', transactions: 2 }],
    transactions: [{ fulfillment_type: 'pickup' }, { fulfillment_type: 'delivery' }],
  };
  const base = { report, items: [{ product_id: '2', quantity: 3 }, { product_id: '7', quantity: 1 }], productInfo: info,
    methodRows: [{ method_code: 'qris', name: 'QRIS' }, { method_code: 'ovo', name: 'OVO' }], bestSellerLimit: 5 };
  both('buildSalesInsights', { ...base, filter: { categoryId: null, query: null }, categoryName: null });
  both('buildSalesInsights', { ...base, filter: { categoryId: 2, query: null }, categoryName: 'Cake' });
  both('buildSalesInsights', { ...base, filter: { categoryId: null, query: 'roll' }, categoryName: null });
});
