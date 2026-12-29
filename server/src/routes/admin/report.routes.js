// routes/admin/report.routes.js
// Step 6.4.7 · FR-33 · UC-27 · UC-28 · AD-08 Laporan Penjualan — hanya Owner (SPEC §2: "laporan & ekspor").
// Kontrak = client services/reportService.js getSalesReport. Ekspor Excel/PDF dibuat di peramban dari respons ini.

const express = require('express');

const auth = require('../../middlewares/auth');
const requireRole = require('../../middlewares/requireRole');
const salesReportService = require('../../services/salesReport.service');
const operationsReportService = require('../../services/operationsReport.service');
const materialCostReportService = require('../../services/materialCostReport.service');
const {
  validateReportQuery, validateSalesReportQuery, validateMaterialCostQuery,
} = require('../../validators/adminReport.validator');

const router = express.Router();

function asyncHandler(handler) {
  return function (req, res, next) {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

router.use(auth, requireRole('owner'));

// GET /api/admin/reports/sales?period=harian|mingguan|bulanan|rentang&from=YYYY-MM-DD&to=YYYY-MM-DD
//   &category_id=ID&q=teks (CR-05 · FR-48: filter jenis cake opsional, hanya untuk bestSellers)
router.get(
  '/sales',
  asyncHandler(async (req, res) => {
    const filter = validateSalesReportQuery(req.query);
    res.status(200).json({ status: 'success', data: await salesReportService.getSalesReport(filter) });
  })
);

// CR-04c · FR-47 · AD-08 tab Operasional (Owner, K18) — periode sama dengan /sales (K16); hanya membaca
// GET /api/admin/reports/operations?period=harian|mingguan|bulanan|rentang&from=YYYY-MM-DD&to=YYYY-MM-DD
router.get(
  '/operations',
  asyncHandler(async (req, res) => {
    const filter = validateReportQuery(req.query);
    res.status(200).json({ status: 'success', data: await operationsReportService.getOperationsReport(filter) });
  })
);

// CR-05 · FR-50 · BR-39 · AD-08 tab Operasional (bagian tambahan, Owner) — kebutuhan & estimasi biaya bahan satu tanggal;
// endpoint terpisah dari /operations (tidak berubah); hanya membaca. Kontrak = keputusan CP3 K3-02.
// GET /api/admin/reports/material-costs?date=YYYY-MM-DD (kosong = hari ini WIB; maks. hari ini + 29)
router.get(
  '/material-costs',
  asyncHandler(async (req, res) => {
    const filter = validateMaterialCostQuery(req.query);
    res.status(200).json({ status: 'success', data: await materialCostReportService.getMaterialCostReport(filter) });
  })
);

module.exports = router;
