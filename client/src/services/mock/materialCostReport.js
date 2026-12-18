// services/mock/materialCostReport.js
// CR-05 · FR-50 · BR-39 · AD-08 tab Operasional (bagian tambahan) — pengganti GET /api/admin/reports/material-costs di mode
// mock. Urutan sama dengan API: sesi Owner (401/403) → bentuk & tanggal (400, K3-01) → baca tabel mock sekali (setara satu
// snapshot) → aturan murni yang sama dengan server (utils/rules/materialCost.js) → 422 REPORT_AGGREGATE_LIMIT /
// 500 MILLI_PRECISION_LOST. Hanya membaca — tidak menulis tabel mock apa pun; tanpa data contoh baru.

import { getTables } from './db';
import { getMockTodayKey } from './mockClock';
import { createApiError } from '../../utils/apiErrors';
import { resolveMaterialCostDate, priceCutoffIso, buildMaterialCostReport } from '../../utils/rules/materialCost';
import { MILLI_PRECISION_ERROR_CODE } from '../../utils/rules/recipe';
import { MILLI_PRECISION_LOST_TEXT } from '../../constants/recipe';
import {
  MATERIAL_COST_DATE_ERROR_TEXT, MATERIAL_COST_WO_STATUSES, MATERIAL_COST_PRICE_PO_STATUSES,
} from '../../constants/report';
import { ROLES } from '../../constants/roles';
import useAuthStore from '../../stores/useAuthStore';

const id = (v) => String(v);
const text = (v) => String(v);

/** auth + requireRole('owner') server: tanpa sesi 401, peran lain 403 (pesan = middleware server) */
function requireOwnerSession() {
  const user = useAuthStore.getState().user;
  if (!user) throw createApiError('Autentikasi diperlukan.', 401);
  if (user.role !== ROLES.OWNER) throw createApiError('Anda tidak memiliki izin untuk mengakses resource ini.', 403);
}

/** Setara query server: WO tanggal D non-batal, snapshot/resep saat ini, bahan, baris PO valid sebelum batas D+1 WIB */
function loadInputs(date) {
  const t = getTables('work_orders', 'work_order_recipes', 'product_materials', 'raw_materials', 'products', 'purchase_orders',
    'purchase_order_items');
  const productName = new Map(t.products.map((p) => [id(p.product_id), p.name]));
  const wos = t.work_orders.filter((w) => w.production_date === date && MATERIAL_COST_WO_STATUSES.includes(w.status));
  const snapshotWoIds = new Set(wos.filter((w) => w.recipe_snapshot_at).map((w) => id(w.wo_id)));
  const currentProductIds = new Set(wos.filter((w) => !w.recipe_snapshot_at).map((w) => id(w.product_id)));
  const snapshotRecipes = t.work_order_recipes.filter((r) => snapshotWoIds.has(id(r.wo_id)));
  const productRecipes = t.product_materials.filter((r) => currentProductIds.has(id(r.product_id)));
  const materialIds = new Set([...snapshotRecipes, ...productRecipes].map((r) => id(r.material_id)));
  const cutoff = Date.parse(priceCutoffIso(date));
  const validPo = new Map(t.purchase_orders
    .filter((p) => MATERIAL_COST_PRICE_PO_STATUSES.includes(p.status) && p.ordered_at && Date.parse(p.ordered_at) < cutoff)
    .map((p) => [id(p.po_id), p]));
  return {
    workOrders: wos.map((w) => ({
      wo_id: id(w.wo_id), wo_number: w.wo_number, product_id: id(w.product_id), product_name: productName.get(id(w.product_id)) ?? '',
      production_date: w.production_date, status: w.status, qty_planned: w.qty_planned, recipe_snapshot_at: w.recipe_snapshot_at ?? null,
    })),
    snapshotRecipes: snapshotRecipes.map((r) => ({ wo_id: id(r.wo_id), material_id: id(r.material_id), qty_per_unit: text(r.qty_per_unit) })),
    productRecipes: productRecipes.map((r) => ({ product_id: id(r.product_id), material_id: id(r.material_id), qty_per_unit: text(r.qty_per_unit) })),
    materials: t.raw_materials.filter((m) => materialIds.has(id(m.material_id)))
      .map((m) => ({ material_id: id(m.material_id), name: m.name, unit: m.unit })),
    priceCandidates: t.purchase_order_items
      .filter((i) => materialIds.has(id(i.material_id)) && validPo.has(id(i.po_id)))
      .map((i) => {
        const po = validPo.get(id(i.po_id));
        return {
          material_id: id(i.material_id), po_id: id(po.po_id), po_number: po.po_number, status: po.status,
          ordered_at: new Date(po.ordered_at).toISOString(), unit_price: text(i.unit_price),
        };
      }),
  };
}

/** @param {{date?: string}} filter → bentuk respons sama dengan API (`data`) */
export function buildMaterialCostReportForFilter(filter) {
  requireOwnerSession();
  const raw = filter?.date;
  if (raw !== undefined && typeof raw !== 'string') throw createApiError(MATERIAL_COST_DATE_ERROR_TEXT.INVALID, 400);
  const todayKey = getMockTodayKey();
  const resolved = resolveMaterialCostDate(raw, todayKey);
  if (resolved.error) throw createApiError(resolved.error, 400);
  try {
    return buildMaterialCostReport({ date: resolved.date, todayKey, ...loadInputs(resolved.date) });
  } catch (err) {
    if (err?.apiCode) throw createApiError(err.message, err.statusCode, err.apiCode);
    if (err?.code === MILLI_PRECISION_ERROR_CODE) throw createApiError(MILLI_PRECISION_LOST_TEXT, 500, MILLI_PRECISION_ERROR_CODE);
    throw err;
  }
}
