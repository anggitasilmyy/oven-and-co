// services/salesInsightRules.service.js
// CR-05 · FR-48 · FR-49 · BR-37 · BR-38 · AD-08 tab Penjualan — aturan murni tambahan laporan penjualan Owner:
// filter jenis cake (satu fungsi, dua cara: pilih kategori `category_id` / ketik teks `q`), best seller terfilter,
// persentase metode pembayaran berdasarkan JUMLAH TRANSAKSI (semua metode, OVO tersendiri; tanpa persentase nominal), dan
// jumlah & persentase pickup/delivery. Port identik di client utils/rules/salesInsight.js (mode mock).
// Aditif: buildSalesReport (reportRules.service.js) TIDAK diubah — dipakai juga tab Operasional CR-04c. Filter hanya
// memengaruhi bestSellers; persentase diturunkan dari paymentMethods & transactions keluaran buildSalesReport tanpa filter.

const {
  FULFILLMENT_TYPE, REPORT_PRODUCT_SEARCH_MAX, REPORT_CATEGORY_ID_MAX, REPORT_FILTER_ERROR_TEXT,
} = require('../utils/businessConstants');

const CATEGORY_ID_PATTERN = /^[1-9]\d{0,9}$/;

/**
 * Bentuk & batas kriteria filter (validasi 400 sebelum transaksi dibuka; mock memakai fungsi yang sama).
 * Kosong (tidak ada / '') = tanpa filter. `q` di-trim; maks. REPORT_PRODUCT_SEARCH_MAX karakter.
 * @param {{category_id?: unknown, q?: unknown}} input
 * @returns {{categoryId: number|null, query: string|null, error: string|null}}
 */
function parseProductFilter({ category_id: rawCategory, q: rawQuery } = {}) {
  const invalid = (error) => ({ categoryId: null, query: null, error });
  let categoryId = null;
  if (rawCategory !== undefined && rawCategory !== null && rawCategory !== '') {
    const text = typeof rawCategory === 'number' ? String(rawCategory) : rawCategory;
    if (typeof text !== 'string' || !CATEGORY_ID_PATTERN.test(text) || Number(text) > REPORT_CATEGORY_ID_MAX) {
      return invalid(REPORT_FILTER_ERROR_TEXT.CATEGORY_INVALID);
    }
    categoryId = Number(text);
  }
  let query = null;
  if (rawQuery !== undefined && rawQuery !== null) {
    if (typeof rawQuery !== 'string') return invalid(REPORT_FILTER_ERROR_TEXT.SEARCH_INVALID);
    const trimmed = rawQuery.trim();
    if ([...trimmed].length > REPORT_PRODUCT_SEARCH_MAX) return invalid(REPORT_FILTER_ERROR_TEXT.SEARCH_TOO_LONG);
    query = trimmed || null;
  }
  return { categoryId, query, error: null };
}

/** Filter aktif bila salah satu kriteria terisi */
function isProductFilterActive(filter) {
  return Boolean(filter) && (filter.categoryId !== null || filter.query !== null);
}

/**
 * Satu fungsi filter untuk kedua cara (AC-48.1): kategori = sama persis; teks = terkandung (tanpa membedakan huruf
 * besar/kecil) di nama produk ATAU nama kategori (AC-48.3); keduanya diisi = keduanya harus cocok; kosong = semua lolos.
 * @param {{name, category_id, category_name}|undefined} product — data produk saat ini
 * @param {{categoryId: number|null, query: string|null}} filter
 */
function matchesCakeFilter(product, filter) {
  if (!isProductFilterActive(filter)) return true;
  if (!product) return false;
  if (filter.categoryId !== null && Number(product.category_id) !== filter.categoryId) return false;
  if (filter.query !== null) {
    const needle = filter.query.toLowerCase();
    const inName = String(product.name ?? '').toLowerCase().includes(needle);
    const inCategory = String(product.category_name ?? '').toLowerCase().includes(needle);
    if (!inName && !inCategory) return false;
  }
  return true;
}

/** Urutan id numerik (server: string BIGINT, mock: angka) */
function compareIds(a, b) {
  const [x, y] = [BigInt(String(a)), BigInt(String(b))];
  return x < y ? -1 : x > y ? 1 : 0;
}

/**
 * Best seller terfilter (BR-38): SEMUA item transaksi periode → filter per produk → jumlahkan → urut (jumlah turun,
 * lalu id) → baru dipotong `limit`. Jadi produk yang cocok tetap tampil walau di luar 5 besar keseluruhan.
 * @param {Array<{product_id, quantity}>} items — item seluruh transaksi periode (tanpa batas)
 * @param {Map<string, {name, category_id, category_name}>} productInfo — kunci String(product_id)
 * @param {{categoryId, query}} filter
 * @param {number} limit
 * @returns {Array<{product_id, quantity, name}>}
 */
function buildFilteredBestSellers(items, productInfo, filter, limit) {
  const totals = new Map();
  for (const item of items) {
    const key = String(item.product_id);
    if (!matchesCakeFilter(productInfo.get(key), filter)) continue;
    const row = totals.get(key) ?? { product_id: item.product_id, quantity: 0 };
    row.quantity += item.quantity;
    totals.set(key, row);
  }
  return [...totals.values()]
    .sort((a, b) => b.quantity - a.quantity || compareIds(a.product_id, b.product_id))
    .slice(0, limit)
    .map((row) => ({ ...row, name: productInfo.get(String(row.product_id))?.name ?? `Produk #${row.product_id}` }));
}

/**
 * Persentase jumlah: part ÷ total × 100, 1 desimal, setengah menjauhi nol, dihitung dengan bilangan bulat (tanpa galat
 * float). Total 0 → null (layar menampilkan "–").
 */
function shareOfTotal(part, total) {
  if (!total) return null;
  const tenths = Math.floor((part * 2000 + total) / (2 * total));
  return tenths / 10;
}

/**
 * Persentase metode pembayaran berdasarkan JUMLAH TRANSAKSI (FR-49, BR-38). Jumlah per metode diambil dari
 * `paymentMethods` buildSalesReport (pembayaran terbaru / cadangan payment_option — aturan AD-08 apa adanya), lalu digabung
 * dengan SEMUA baris payment_methods sehingga metode 0 transaksi (mis. OVO) tetap tampil. Kode di luar tabel tetap ikut
 * agar Σ = jumlah transaksi KPI. Tanpa persentase nominal.
 * @param {Array<{method_code, name, transactions}>} paymentMethods
 * @param {Array<{method_code, name}>} methodRows — seluruh tabel payment_methods
 * @param {number} totalTransactions — kpi.transactions
 */
function buildPaymentMethodShares(paymentMethods, methodRows, totalTransactions) {
  const rows = new Map(methodRows.map((m) => [m.method_code, { method_code: m.method_code, name: m.name, transactions: 0 }]));
  for (const m of paymentMethods) {
    const row = rows.get(m.method_code) ?? { method_code: m.method_code, name: m.name, transactions: 0 };
    row.transactions += m.transactions;
    rows.set(m.method_code, row);
  }
  return [...rows.values()]
    .map((row) => ({ ...row, transaction_share: shareOfTotal(row.transactions, totalTransactions) }))
    .sort((a, b) => b.transactions - a.transactions || a.name.localeCompare(b.name) || a.method_code.localeCompare(b.method_code));
}

/**
 * Jumlah & persentase pickup/delivery dari seluruh transaksi periode (transaksi KPI: lunas & tidak dibatalkan).
 * @param {Array<{fulfillment_type}>} transactions — `transactions` buildSalesReport (lengkap, tanpa paginasi)
 * @param {number} totalTransactions
 */
function buildFulfillmentShares(transactions, totalTransactions) {
  const count = (type) => transactions.filter((t) => t.fulfillment_type === type).length;
  const share = (type) => {
    const n = count(type);
    return { transactions: n, transaction_share: shareOfTotal(n, totalTransactions) };
  };
  return { [FULFILLMENT_TYPE.PICKUP]: share(FULFILLMENT_TYPE.PICKUP), [FULFILLMENT_TYPE.DELIVERY]: share(FULFILLMENT_TYPE.DELIVERY) };
}

/**
 * Field tambahan CR-05 untuk respons laporan penjualan. `bestSellers` hanya diganti bila filter aktif; tanpa filter dipakai
 * hasil buildSalesReport apa adanya (respons lama identik).
 * @param {{report, items, productInfo, methodRows, filter, categoryName, bestSellerLimit}} input
 *   report: keluaran buildSalesReport (tanpa filter); items: item seluruh transaksi periode; productInfo: Map (hanya perlu
 *   bila filter aktif); methodRows: seluruh payment_methods [{method_code, name}]
 * @returns {{bestSellers, productFilter, paymentMethodShares, fulfillmentShares}}
 */
function buildSalesInsights({ report, items, productInfo, methodRows, filter, categoryName, bestSellerLimit }) {
  const active = isProductFilterActive(filter);
  return {
    bestSellers: active ? buildFilteredBestSellers(items, productInfo, filter, bestSellerLimit) : report.bestSellers,
    productFilter: active
      ? { category_id: filter.categoryId, category_name: filter.categoryId === null ? null : categoryName ?? null, q: filter.query }
      : null,
    paymentMethodShares: buildPaymentMethodShares(report.paymentMethods, methodRows, report.kpi.transactions),
    fulfillmentShares: buildFulfillmentShares(report.transactions, report.kpi.transactions),
  };
}

module.exports = {
  parseProductFilter,
  isProductFilterActive,
  matchesCakeFilter,
  buildFilteredBestSellers,
  shareOfTotal,
  buildPaymentMethodShares,
  buildFulfillmentShares,
  buildSalesInsights,
};
