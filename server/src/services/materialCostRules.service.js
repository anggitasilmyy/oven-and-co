// services/materialCostRules.service.js
// CR-05 · FR-50 · BR-22 · BR-39 · AD-08 tab Operasional (bagian tambahan) — aturan murni kebutuhan & estimasi biaya bahan
// untuk SATU tanggal D (keputusan CP3 K3-01 – K3-05, rekaman persetujuan CR-05 bagian 3a). Port identik di client
// utils/rules/materialCost.js (mode mock; uji silang client tests/vitest/materialCost.test.mjs).
//   WO     : production_date = D, status Draft/Diproses/Selesai (Dibatalkan tidak dihitung)
//   takaran: work_order_recipes bila recipe_snapshot_at terisi, selain itu product_materials (resep saat ini)
//   harga  : baris PO berstatus dipesan/diterima_sebagian/diterima dengan ordered_at < awal hari D+1 WIB; terbaru menurut
//            ordered_at lalu po_id terbesar. Tanpa harga → belum dapat dihitung (tanpa angka pengganti)
//   biaya  : round(kebutuhan × harga) setengah menjauhi nol ke sen, SATU KALI per bahan; total = Σ biaya bahan berharga
// Seluruh agregasi BigInt (kuantitas milli, rupiah sen); Number hanya saat serialisasi lewat fail-safe milliToNumber.
// Urutan sama dengan CR-04c: agregasi → batas (422 REPORT_AGGREGATE_LIMIT) → serialisasi eksak (500 MILLI_PRECISION_LOST).

const {
  MATERIAL_COST_MAX_AHEAD_DAYS, MATERIAL_COST_DATE_ERROR_TEXT, MATERIAL_COST_WO_STATUSES, MATERIAL_COST_PRICE_PO_STATUSES,
  MATERIAL_COST_RECIPE_SOURCE, MATERIAL_COST_STATUS, REPORT_QTY_LIMIT_MILLI, REPORT_RUPIAH_LIMIT_CENTS, REPORT_ERROR_CODE,
  REPORT_AGGREGATE_LIMIT_TEXT,
} = require('../utils/businessConstants');
const { isValidDateKey, addDaysToDateKey } = require('../utils/jakartaDate');
const { decimalToMilli, milliToNumber } = require('./recipeRules.service');
const { decimalToCents } = require('./decimalInputRules.service');

const toBig = (v) => BigInt(String(v));
const byId = (a, b) => { const [x, y] = [toBig(a), toBig(b)]; return x < y ? -1 : x > y ? 1 : 0; };
const abs = (v) => (v < 0n ? -v : v);
const centsToNumber = (cents) => milliToNumber(cents * 10n);

/** Parameter tanggal → { date } atau { error } (K3-01): kosong = hari ini; tanpa batas bawah; maks. hari ini + 29 */
function resolveMaterialCostDate(dateParam, todayKey) {
  if (dateParam === undefined || dateParam === null || dateParam === '') return { date: todayKey };
  if (!isValidDateKey(dateParam)) return { error: MATERIAL_COST_DATE_ERROR_TEXT.INVALID };
  if (dateParam > addDaysToDateKey(todayKey, MATERIAL_COST_MAX_AHEAD_DAYS)) return { error: MATERIAL_COST_DATE_ERROR_TEXT.OUT_OF_RANGE };
  return { date: dateParam };
}

/** Batas harga: awal hari D+1 WIB (Asia/Jakarta) sebagai ISO UTC; PO dengan ordered_at < batas ini boleh dipakai */
function priceCutoffIso(dateKey) {
  return new Date(`${addDaysToDateKey(dateKey, 1)}T00:00:00+07:00`).toISOString();
}

/** Biaya satu bahan: milli-satuan × sen = 1/100.000 Rupiah → sen, setengah menjauhi nol. → BigInt sen */
function materialCostCents(quantityMilli, unitPrice) {
  const raw = quantityMilli * decimalToCents(unitPrice);
  const cents = (abs(raw) + 500n) / 1000n;
  return raw < 0n ? -cents : cents;
}

/**
 * PO valid terakhir untuk satu bahan, atau null. Status & batas waktu dicek di sini juga (selain di query).
 * @param {{po_id, po_number, status, ordered_at: string|null, unit_price: string}[]} candidates
 */
function pickLatestPrice(candidates, cutoffIso) {
  const cutoff = Date.parse(cutoffIso);
  let best = null;
  for (const c of candidates) {
    if (!MATERIAL_COST_PRICE_PO_STATUSES.includes(c.status) || !c.ordered_at) continue;
    const at = Date.parse(c.ordered_at);
    if (!(at < cutoff)) continue;
    if (!best || at > best.at || (at === best.at && byId(c.po_id, best.candidate.po_id) > 0)) best = { at, candidate: c };
  }
  return best ? best.candidate : null;
}

const groupBy = (rows, key) => rows.reduce((map, r) => map.set(String(r[key]), [...(map.get(String(r[key])) ?? []), r]), new Map());

/**
 * Agregasi BigInt. Masukan = baris sumber satu snapshot (ID boleh angka/string; desimal sebagai teks):
 * workOrders {wo_id, wo_number, product_id, product_name, production_date, status, qty_planned, recipe_snapshot_at},
 * snapshotRecipes {wo_id, material_id, qty_per_unit}, productRecipes {product_id, material_id, qty_per_unit},
 * materials {material_id, name, unit}, priceCandidates {material_id, po_id, po_number, status, ordered_at, unit_price}.
 */
function aggregateMaterialCosts({ date, workOrders = [], snapshotRecipes = [], productRecipes = [], materials = [], priceCandidates = [] }) {
  const snapshotOf = groupBy(snapshotRecipes, 'wo_id');
  const currentOf = groupBy(productRecipes, 'product_id');
  const needs = new Map();
  const wos = workOrders
    .filter((w) => w.production_date === date && MATERIAL_COST_WO_STATUSES.includes(w.status))
    .sort((a, b) => byId(a.wo_id, b.wo_id))
    .map((w) => {
      const snapshot = Boolean(w.recipe_snapshot_at);
      const recipe = (snapshot ? snapshotOf.get(String(w.wo_id)) : currentOf.get(String(w.product_id))) ?? [];
      for (const r of recipe) {
        const key = String(r.material_id);
        needs.set(key, (needs.get(key) ?? 0n) + toBig(w.qty_planned) * decimalToMilli(r.qty_per_unit));
      }
      return {
        wo_id: String(w.wo_id), wo_number: w.wo_number, product_id: String(w.product_id), product_name: w.product_name,
        status: w.status, qty_planned: toBig(w.qty_planned),
        recipe_source: snapshot ? MATERIAL_COST_RECIPE_SOURCE.SNAPSHOT : MATERIAL_COST_RECIPE_SOURCE.CURRENT, has_recipe: recipe.length > 0,
      };
    });

  const info = new Map(materials.map((m) => [String(m.material_id), m]));
  const pricesOf = groupBy(priceCandidates, 'material_id');
  const cutoff = priceCutoffIso(date);
  const rows = [...needs.keys()].sort(byId).map((id) => {
    const m = info.get(id) ?? { name: '', unit: '' };
    const price = pickLatestPrice(pricesOf.get(id) ?? [], cutoff);
    const quantity = needs.get(id);
    return {
      material_id: id, name: m.name, unit: m.unit, quantity, price,
      cost: price ? materialCostCents(quantity, price.unit_price) : null,
    };
  });

  const without = new Map();
  for (const w of wos.filter((x) => !x.has_recipe)) {
    const g = without.get(w.product_id) ?? { product_id: w.product_id, product_name: w.product_name, wo_numbers: [] };
    g.wo_numbers.push(w.wo_number);
    without.set(w.product_id, g);
  }
  return {
    workOrders: wos,
    materials: rows,
    total_cost: rows.reduce((sum, r) => sum + (r.cost ?? 0n), 0n),
    productsWithoutRecipe: [...without.values()].sort((a, b) => byId(a.product_id, b.product_id)),
  };
}

/** 422 bila satu saja agregat kuantitas/rupiah melebihi batas laporan (sebelum serialisasi; tanpa data sebagian) */
function assertMaterialCostLimits(agg) {
  const overQty = agg.materials.some((r) => abs(r.quantity) > REPORT_QTY_LIMIT_MILLI);
  const overRupiah = [agg.total_cost, ...agg.materials.map((r) => r.cost ?? 0n)].some((v) => abs(v) > REPORT_RUPIAH_LIMIT_CENTS);
  if (overQty || overRupiah) {
    throw Object.assign(new Error(REPORT_AGGREGATE_LIMIT_TEXT), { statusCode: 422, apiCode: REPORT_ERROR_CODE.REPORT_AGGREGATE_LIMIT });
  }
}

/** Serialisasi kontrak K3-02 (field, tipe, nullability, urutan); angka lewat fail-safe milliToNumber */
function serializeMaterialCosts(agg) {
  const materials = agg.materials.map((r) => ({
    material_id: r.material_id, name: r.name, unit: r.unit, quantity: milliToNumber(r.quantity),
    unit_price: r.price ? centsToNumber(decimalToCents(r.price.unit_price)) : null,
    price_source: r.price ? { po_id: String(r.price.po_id), po_number: r.price.po_number, ordered_at: r.price.ordered_at } : null,
    cost: r.price ? centsToNumber(r.cost) : null,
    cost_status: r.price ? MATERIAL_COST_STATUS.DIHITUNG : MATERIAL_COST_STATUS.BELUM_DAPAT_DIHITUNG,
  }));
  const materialsWithoutPrice = materials.filter((r) => r.cost_status === MATERIAL_COST_STATUS.BELUM_DAPAT_DIHITUNG)
    .map(({ material_id, name, unit }) => ({ material_id, name, unit }));
  return {
    workOrders: agg.workOrders.map((w) => ({ ...w, qty_planned: milliToNumber(w.qty_planned * 1000n) })),
    materials,
    total_cost: centsToNumber(agg.total_cost),
    complete: materialsWithoutPrice.length === 0,
    materialsWithoutPrice,
    productsWithoutRecipe: agg.productsWithoutRecipe,
  };
}

/** Urutan lengkap: agregasi → batas (422) → serialisasi (500). Hasil = objek `data` respons (K3-02). */
function buildMaterialCostReport(input) {
  const agg = aggregateMaterialCosts(input);
  assertMaterialCostLimits(agg);
  return { date: input.date, todayKey: input.todayKey, ...serializeMaterialCosts(agg) };
}

module.exports = {
  resolveMaterialCostDate,
  priceCutoffIso,
  materialCostCents,
  pickLatestPrice,
  aggregateMaterialCosts,
  assertMaterialCostLimits,
  serializeMaterialCosts,
  buildMaterialCostReport,
};
