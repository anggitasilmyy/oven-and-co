// services/salesReport.service.js
// Step 6.4.7 · FR-33 · UC-27 · BR-019 · AD-08 Laporan Penjualan (Owner). Kontrak = client services/reportService.js
// (mock services/mock/reportViews.js buildReportForFilter): { todayKey, store_name, period, from, to, kpi, daily,
// bestSellers, paymentMethods, transactions }. Ekspor Excel/PDF (UC-28) dibuat di peramban dari respons ini — tidak ada
// endpoint ekspor.
// Konsistensi: KPI, grafik per hari, produk terlaris, metode bayar, dan tabel transaksi dihitung dari SATU hasil query
// pesanan di dalam satu snapshot baca REPEATABLE READ (readSnapshot.service.js); nama toko, metode, dan produk dibaca di
// snapshot yang sama lewat `tx` (berurutan). Jadi omzet = Σ per hari = Σ metode = Σ tabel, dan isi file ekspor = layar.
// Produk terlaris laporan MENYERTAKAN produk yang kini nonaktif (penjualan historis; sama dengan mock, dan jumlahnya
// tetap cocok dengan "Produk Terjual") — berbeda dari Dashboard/Beranda yang menampilkan produk aktif saja.
// CR-05 · FR-48 · FR-49 · BR-37 · BR-38: perluasan aditif — filter jenis cake opsional (`category_id`, `q`) HANYA untuk
// bestSellers; field baru productFilter, paymentMethodShares (semua metode termasuk OVO, berdasarkan jumlah transaksi),
// fulfillmentShares (pickup/delivery). Kategori & produk dibaca di snapshot yang sama; tanpa filter tidak ada query
// tambahan dan respons lama identik (+ field baru). buildSalesReport & getSalesOrders tidak diubah (dipakai CR-04c).

const {
  ORDER_STATUS, PAYMENT_STATUS, REPORT_BEST_SELLER_LIMIT, REPORT_FILTER_ERROR_TEXT,
} = require('../utils/businessConstants');
const { getJakartaDateKey, getJakartaDayRange } = require('../utils/jakartaDate');
const { resolveReportRange, buildSalesReport } = require('./reportRules.service');
const { runInReadSnapshot } = require('./readSnapshot.service');
const { isProductFilterActive, buildSalesInsights } = require('./salesInsightRules.service');

function httpError(statusCode, message) {
  return Object.assign(new Error(message), { statusCode });
}

/** Pesanan penjualan (lunas & tidak dibatalkan) yang dibuat pada rentang tanggal WIB → baris snake_case */
async function getSalesOrders(tx, from, to) {
  const rows = await tx.order.findMany({
    where: {
      paymentStatus: PAYMENT_STATUS.PAID,
      orderStatus: { not: ORDER_STATUS.DIBATALKAN },
      createdAt: getJakartaDayRange(from, to),
    },
    orderBy: [{ createdAt: 'desc' }, { orderId: 'desc' }],
    select: {
      orderId: true,
      orderNumber: true,
      createdAt: true,
      total: true,
      paymentStatus: true,
      orderStatus: true,
      fulfillmentType: true,
      paymentOption: true,
      user: { select: { name: true } },
      // Metode = pembayaran terbaru (sama dengan AD-03 toAdminOrderRow)
      payments: { orderBy: { paymentId: 'desc' }, take: 1, select: { methodCode: true } },
      items: { select: { productId: true, quantity: true } },
    },
  });
  return rows.map((o) => ({
    order_id: String(o.orderId),
    order_number: o.orderNumber,
    created_at: o.createdAt,
    total: Number(o.total),
    payment_status: o.paymentStatus,
    order_status: o.orderStatus,
    fulfillment_type: o.fulfillmentType,
    payment_option: o.paymentOption,
    customer_name: o.user?.name ?? null,
    method_code: o.payments[0]?.methodCode ?? null,
    items: o.items.map((i) => ({ product_id: String(i.productId), quantity: i.quantity })),
  }));
}

/** Nama produk yang terjual (termasuk produk nonaktif) */
async function getProductNames(tx, orders) {
  const ids = [...new Set(orders.flatMap((o) => o.items.map((i) => i.product_id)))];
  if (ids.length === 0) return new Map();
  const rows = await tx.product.findMany({ where: { productId: { in: ids.map(BigInt) } }, select: { productId: true, name: true } });
  return new Map(rows.map((p) => [String(p.productId), p.name]));
}

/** CR-05: data produk terjual saat ini untuk filter jenis cake (nama, kategori) — termasuk produk nonaktif */
async function getProductInfo(tx, orders) {
  const ids = [...new Set(orders.flatMap((o) => o.items.map((i) => i.product_id)))];
  if (ids.length === 0) return new Map();
  const rows = await tx.product.findMany({
    where: { productId: { in: ids.map(BigInt) } },
    select: { productId: true, name: true, categoryId: true, category: { select: { name: true } } },
  });
  return new Map(rows.map((p) => [String(p.productId), { name: p.name, category_id: p.categoryId, category_name: p.category?.name ?? null }]));
}

/**
 * GET /api/admin/reports/sales
 * @param {{period, from?, to?, category_id?, q?}} filter — hasil validators/adminReport.validator.js validateSalesReportQuery
 */
async function getSalesReport(filter, now = new Date()) {
  const todayKey = getJakartaDateKey(now);
  const range = resolveReportRange(filter, todayKey);
  if (range.error) throw httpError(400, range.error);
  const productFilter = { categoryId: filter.category_id ?? null, query: filter.q ?? null };
  const filterActive = isProductFilterActive(productFilter);

  return runInReadSnapshot(async (tx) => {
    const settings = await tx.storeSetting.findFirst({ orderBy: { settingId: 'asc' }, select: { storeName: true } });
    const methodRows = await tx.paymentMethod.findMany({ select: { methodCode: true, name: true, methodGroup: true } });
    const category = productFilter.categoryId === null ? null
      : await tx.category.findUnique({ where: { categoryId: productFilter.categoryId }, select: { name: true } });
    if (productFilter.categoryId !== null && !category) throw httpError(400, REPORT_FILTER_ERROR_TEXT.CATEGORY_NOT_FOUND);
    const orders = await getSalesOrders(tx, range.from, range.to);
    // Filter aktif: satu query produk (nama + kategori) menggantikan query nama — tetap satu query produk
    const productInfo = filterActive ? await getProductInfo(tx, orders) : null;
    const productNames = productInfo
      ? new Map([...productInfo].map(([id, p]) => [id, p.name]))
      : await getProductNames(tx, orders);

    const methods = new Map(methodRows.map((m) => [m.methodCode, { name: m.name, method_group: m.methodGroup }]));
    const report = buildSalesReport({ orders, methods, productNames }, { ...range, bestSellerLimit: REPORT_BEST_SELLER_LIMIT });
    // Item SELURUH transaksi laporan (himpunan pesanan sama persis dengan report.transactions) — filter sebelum batas 5
    const saleIds = new Set(report.transactions.map((t) => t.order_id));
    const insights = buildSalesInsights({
      report,
      items: orders.filter((o) => saleIds.has(o.order_id)).flatMap((o) => o.items),
      productInfo,
      methodRows: methodRows.map((m) => ({ method_code: m.methodCode, name: m.name })),
      filter: productFilter,
      categoryName: category?.name ?? null,
      bestSellerLimit: REPORT_BEST_SELLER_LIMIT,
    });
    return {
      todayKey,
      store_name: settings?.storeName ?? '',
      period: filter.period,
      from: range.from,
      to: range.to,
      ...report,
      ...insights,
    };
  });
}

module.exports = {
  getSalesReport,
  getSalesOrders, // CR-04c: omzet pembanding tab Operasional dalam snapshot yang sama (§9)
};
