// validators/adminReport.validator.js
// Step 6.4.7 · FR-33 · AD-08 — query GET /api/admin/reports/sales (client services/reportService.js getSalesReport:
// `?period=…` dan `from`/`to` hanya untuk periode rentang). Bentuk dicek di sini; aturan rentang (urutan, hari ini,
// maks. hari) di services/reportRules.service.js dengan pesan yang sama dengan mock.
// Berbeda dari mock: periode tidak dikenal → 400 (mock diam-diam memakai mingguan). Tanpa periode → mingguan
// (default halaman AD-08). from/to diabaikan untuk periode selain rentang (sama dengan mock).

const { z, parseOrThrow, createError } = require('./zodHelpers');
const { REPORT_PERIOD, MATERIAL_COST_DATE_ERROR_TEXT } = require('../utils/businessConstants');
const { parseProductFilter } = require('../services/salesInsightRules.service');

const DATE_PARAM_MAX = 10; // "YYYY-MM-DD"

const dateParam = z
  .string({ error: 'Pilih tanggal mulai dan tanggal selesai' })
  .max(DATE_PARAM_MAX, { error: 'Pilih tanggal mulai dan tanggal selesai' })
  .optional();

const reportQuerySchema = z.object({
  period: z
    .enum(Object.values(REPORT_PERIOD), { error: 'Periode laporan tidak valid.' })
    .default(REPORT_PERIOD.MINGGUAN),
  from: dateParam,
  to: dateParam,
});

/** @returns {{period: string, from?: string, to?: string}} parameter lain diabaikan */
function validateReportQuery(query) {
  return parseOrThrow(reportQuerySchema, query ?? {});
}

/**
 * CR-05 · FR-48 · BR-37 — query GET /api/admin/reports/sales: periode (validateReportQuery apa adanya) + filter jenis cake
 * opsional `category_id` & `q` (aturan & pesan sama dengan mock: salesInsightRules.parseProductFilter). Khusus /sales —
 * /operations (CR-04c) tetap memakai validateReportQuery.
 * @returns {{period: string, from?: string, to?: string, category_id: number|null, q: string|null}}
 */
function validateSalesReportQuery(query) {
  const base = validateReportQuery(query);
  const filter = parseProductFilter(query ?? {});
  if (filter.error) throw createError(filter.error, 400);
  return { ...base, category_id: filter.categoryId, q: filter.query };
}

/**
 * CR-05 · FR-50 · K3-01 — query GET /api/admin/reports/material-costs: hanya bentuk `date` (teks atau tidak ada; mis.
 * `?date=a&date=b` → 400). Kalender & batas hari ini + 29 di materialCostRules.resolveMaterialCostDate (pesan sama dengan
 * mock). Parameter lain diabaikan.
 * @returns {{date?: string}}
 */
function validateMaterialCostQuery(query) {
  const date = query?.date;
  if (date !== undefined && typeof date !== 'string') throw createError(MATERIAL_COST_DATE_ERROR_TEXT.INVALID, 400);
  return date === undefined ? {} : { date };
}

module.exports = {
  validateReportQuery,
  validateSalesReportQuery,
  validateMaterialCostQuery,
};
