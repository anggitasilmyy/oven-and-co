// services/mock/reportViews.js
// Step 5.8 · FR-33 · UC-27 · AD-08 — laporan penjualan di mode mock (pengganti GET /api/admin/reports/sales, Step 6.4)
// CR-05 · FR-48 · FR-49 · BR-37 · BR-38 (Step 6.11 CP1): perluasan aditif sama dengan API — filter jenis cake opsional
// (`category_id`, `q`; validasi & pesan = server) HANYA untuk bestSellers, field baru productFilter, paymentMethodShares,
// fulfillmentShares (aturan murni utils/rules/salesInsight.js = server salesInsightRules.service.js).

import { getTables } from './db';
import { getMockTodayKey } from './mockClock';
import { getMockUsers } from './users';
import { createApiError } from '../../utils/apiErrors';
import { resolveReportRange, buildSalesReport, parseProductFilter, isProductFilterActive, buildSalesInsights } from '../../utils/businessRules';
import { REPORT_BEST_SELLER_LIMIT, REPORT_FILTER_ERROR_TEXT } from '../../constants/report';

const fail = (message) => { throw new Error(message); };

/** Data produk saat ini (nama & kategori) per String(product_id) — setara getProductInfo server */
function productInfoOf(products, categories) {
  const categoryName = new Map(categories.map((c) => [Number(c.category_id), c.name]));
  return new Map(products.map((p) => [String(p.product_id), {
    name: p.name, category_id: p.category_id, category_name: categoryName.get(Number(p.category_id)) ?? null,
  }]));
}

/**
 * @param {{period, from?, to?, category_id?, q?}} filter
 * @returns {{todayKey, store_name, period, from, to, kpi, daily, bestSellers, paymentMethods, transactions,
 *   productFilter, paymentMethodShares, fulfillmentShares}}
 */
export function buildReportForFilter(filter = {}) {
  // Urutan sama dengan API: bentuk filter (400) → rentang (400) → kategori ada (400)
  const productFilter = parseProductFilter(filter);
  if (productFilter.error) throw createApiError(productFilter.error, 400);
  const todayKey = getMockTodayKey();
  const range = resolveReportRange(filter, todayKey);
  if (range.error) fail(range.error);
  const t = getTables('orders', 'order_items', 'payments', 'payment_methods', 'products', 'categories', 'store_settings');
  const category = productFilter.categoryId === null ? null
    : t.categories.find((c) => Number(c.category_id) === productFilter.categoryId);
  if (productFilter.categoryId !== null && !category) throw createApiError(REPORT_FILTER_ERROR_TEXT.CATEGORY_NOT_FOUND, 400);

  const report = buildSalesReport({ ...t, users: getMockUsers() }, { ...range, bestSellerLimit: REPORT_BEST_SELLER_LIMIT });
  // Item SELURUH transaksi laporan (himpunan pesanan sama persis dengan report.transactions) — filter sebelum batas 5
  const saleIds = new Set(report.transactions.map((o) => o.order_id));
  const insights = buildSalesInsights({
    report,
    items: t.order_items.filter((i) => saleIds.has(i.order_id)),
    productInfo: isProductFilterActive(productFilter) ? productInfoOf(t.products, t.categories) : null,
    methodRows: t.payment_methods.map((m) => ({ method_code: m.method_code, name: m.name })),
    filter: productFilter,
    categoryName: category?.name ?? null,
    bestSellerLimit: REPORT_BEST_SELLER_LIMIT,
  });
  return {
    todayKey, store_name: t.store_settings.store_name, period: filter.period, from: range.from, to: range.to, ...report, ...insights,
  };
}
