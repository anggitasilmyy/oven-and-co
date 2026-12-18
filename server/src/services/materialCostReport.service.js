// services/materialCostReport.service.js
// CR-05 · FR-50 · UC-38 (diperluas) · BR-39 · BR-40 · AD-08 tab Operasional (bagian tambahan, Owner) —
// GET /api/admin/reports/material-costs?date=YYYY-MM-DD. Tanggal divalidasi SEBELUM snapshot dibuka (400, K3-01). Seluruh
// sumber dibaca dalam SATU runInReadSnapshot dan HANYA dibaca (findMany; tanpa tulis, tanpa kunci baris). Perhitungan
// seluruhnya di aturan murni materialCostRules (sama dengan mode mock). /reports/operations (CR-04c) tidak disentuh.

const { MATERIAL_COST_WO_STATUSES, MATERIAL_COST_PRICE_PO_STATUSES } = require('../utils/businessConstants');
const { getJakartaDateKey, dateKeyToDbDate, dbDateToKey } = require('../utils/jakartaDate');
const { runInReadSnapshot } = require('./readSnapshot.service');
const { resolveMaterialCostDate, priceCutoffIso, buildMaterialCostReport } = require('./materialCostRules.service');

function httpError(statusCode, message) {
  return Object.assign(new Error(message), { statusCode });
}

const id = (v) => String(v);
const text = (v) => v.toString();
const iso = (v) => (v ? v.toISOString() : null);
const unique = (values) => [...new Set(values)];

/** Baca sumber satu tanggal dalam satu snapshot; query berurutan memakai `tx` */
async function loadInputs(tx, date) {
  const workOrders = await tx.workOrder.findMany({
    where: { productionDate: dateKeyToDbDate(date), status: { in: [...MATERIAL_COST_WO_STATUSES] } },
    select: {
      woId: true, woNumber: true, productId: true, productionDate: true, status: true, qtyPlanned: true, recipeSnapshotAt: true,
      product: { select: { name: true } },
    },
    orderBy: { woId: 'asc' },
  });
  const snapshotWoIds = workOrders.filter((w) => w.recipeSnapshotAt).map((w) => w.woId);
  const currentProductIds = unique(workOrders.filter((w) => !w.recipeSnapshotAt).map((w) => w.productId));
  const snapshotRecipes = snapshotWoIds.length ? await tx.workOrderRecipe.findMany({ where: { woId: { in: snapshotWoIds } } }) : [];
  const productRecipes = currentProductIds.length
    ? await tx.productMaterial.findMany({ where: { productId: { in: currentProductIds } } }) : [];
  const materialIds = unique([...snapshotRecipes, ...productRecipes].map((r) => r.materialId));
  const materials = materialIds.length
    ? await tx.rawMaterial.findMany({ where: { materialId: { in: materialIds } }, select: { materialId: true, name: true, unit: true } }) : [];
  const priceItems = materialIds.length ? await tx.purchaseOrderItem.findMany({
    where: {
      materialId: { in: materialIds },
      purchaseOrder: { is: { status: { in: [...MATERIAL_COST_PRICE_PO_STATUSES] }, orderedAt: { lt: new Date(priceCutoffIso(date)) } } },
    },
    select: { materialId: true, unitPrice: true, purchaseOrder: { select: { poId: true, poNumber: true, status: true, orderedAt: true } } },
  }) : [];

  return {
    workOrders: workOrders.map((w) => ({
      wo_id: id(w.woId), wo_number: w.woNumber, product_id: id(w.productId), product_name: w.product.name,
      production_date: dbDateToKey(w.productionDate), status: w.status, qty_planned: w.qtyPlanned, recipe_snapshot_at: iso(w.recipeSnapshotAt),
    })),
    snapshotRecipes: snapshotRecipes.map((r) => ({ wo_id: id(r.woId), material_id: id(r.materialId), qty_per_unit: text(r.qtyPerUnit) })),
    productRecipes: productRecipes.map((r) => ({ product_id: id(r.productId), material_id: id(r.materialId), qty_per_unit: text(r.qtyPerUnit) })),
    materials: materials.map((m) => ({ material_id: id(m.materialId), name: m.name, unit: m.unit })),
    priceCandidates: priceItems.map((i) => ({
      material_id: id(i.materialId), po_id: id(i.purchaseOrder.poId), po_number: i.purchaseOrder.poNumber,
      status: i.purchaseOrder.status, ordered_at: iso(i.purchaseOrder.orderedAt), unit_price: text(i.unitPrice),
    })),
  };
}

/**
 * GET /api/admin/reports/material-costs
 * @param {{date?: string}} filter — validators/adminReport.validator.js validateMaterialCostQuery
 */
async function getMaterialCostReport(filter, now = new Date()) {
  const todayKey = getJakartaDateKey(now);
  const resolved = resolveMaterialCostDate(filter.date, todayKey);
  if (resolved.error) throw httpError(400, resolved.error);
  const { date } = resolved;
  const inputs = await runInReadSnapshot((tx) => loadInputs(tx, date));
  return buildMaterialCostReport({ date, todayKey, ...inputs });
}

module.exports = { getMaterialCostReport };
