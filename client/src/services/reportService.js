// services/reportService.js
// Step 5.8 · FR-33 · UC-27 · UC-28 · AD-08 — laporan penjualan & ekspor (Owner, SPEC §2)
// Ekspor dibuat di peramban dari data laporan yang sama (utils/reportExport.js), jadi isi file = isi layar.

import { apiClient } from './apiClient';
import { requireMockRole } from './mock/mockSession';
import { buildReportForFilter } from './mock/reportViews';
import { buildOperationsReportForFilter } from './mock/operationsReport';
import { buildMaterialCostReportForFilter } from './mock/materialCostReport';
import { ROLES } from '../constants/roles';

/**
 * @param {{period, from?, to?, category_id?, q?}} filter — periode (constants/report.js); from/to untuk rentang khusus;
 *   CR-05 · FR-48: category_id (dropdown kategori) & q (ketik nama produk/jenis cake) opsional — hanya menyaring bestSellers
 * @returns {Promise<{todayKey, period, from, to, kpi, daily, bestSellers, paymentMethods, transactions,
 *   productFilter, paymentMethodShares, fulfillmentShares}>} field CR-05 (FR-49) aditif
 */
export function getSalesReport(filter) {
  const query = new URLSearchParams(Object.entries(filter).filter(([, v]) => v)).toString();
  return apiClient(`/admin/reports/sales?${query}`, {
    mockHandler: () => {
      requireMockRole(ROLES.OWNER);
      return buildReportForFilter(filter);
    },
  });
}

/**
 * CR-04c · FR-47 · AD-08 tab Operasional (Owner, K18) — periode sama dengan laporan penjualan (K16). Hanya membaca.
 * @param {{period, from?, to?}} filter
 * @returns {Promise<{todayKey, store_name, period, from, to, purchases, movements, usage, production, plan_vs_output, revenue, analysis}>}
 */
export function getOperationsReport(filter) {
  const query = new URLSearchParams(Object.entries(filter).filter(([, v]) => v)).toString();
  return apiClient(`/admin/reports/operations?${query}`, { mockHandler: () => buildOperationsReportForFilter(filter) });
}

/**
 * CR-05 · FR-50 · BR-39 · AD-08 tab Operasional (bagian tambahan, Owner) — kebutuhan & estimasi biaya bahan satu tanggal;
 * endpoint terpisah dari /reports/operations. Hanya membaca. Kontrak = keputusan CP3 K3-02.
 * @param {{date?: string}} filter — `YYYY-MM-DD`; kosong = hari ini WIB; maks. hari ini + 29
 * @returns {Promise<{date, todayKey, workOrders, materials, total_cost, complete, materialsWithoutPrice, productsWithoutRecipe}>}
 */
export function getMaterialCostReport(filter = {}) {
  const query = new URLSearchParams(Object.entries(filter).filter(([, v]) => v)).toString();
  return apiClient(`/admin/reports/material-costs${query ? `?${query}` : ''}`, {
    mockHandler: () => buildMaterialCostReportForFilter(filter),
  });
}
