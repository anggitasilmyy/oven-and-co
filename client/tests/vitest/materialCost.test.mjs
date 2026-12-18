// Uji CR-05 (Vitest) · Step 6.11 CP3 · FR-50 · BR-22 · BR-39 · AC-NF "mode mock = API" — aturan murni client
// (utils/rules/materialCost.js, mode mock) = server (services/materialCostRules.service.js, mode API) untuk input sama:
// konstanta & pesan, daftar fungsi, validasi tanggal, batas D+1 WIB, pemilihan harga, pembulatan, laporan lengkap, error
// 422 / MILLI_PRECISION_LOST, dan 400 kasus acak (WO, resep, PO, harga) — hasil identik.

import { test } from 'vitest';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const SK = require('../../../server/src/utils/businessConstants.js');
const SR = require('../../../server/src/services/materialCostRules.service.js');
const KC = await import('../../src/constants/report.js');
const CR = await import('../../src/utils/rules/materialCost.js');

const both = (fn, ...args) => {
  const [c, s] = [CR[fn](...args), SR[fn](...args)];
  assert.deepEqual(c, s, fn);
  return s;
};
const outcome = (fn, input) => {
  try { return { ok: fn(input) }; } catch (e) { return { error: [e.message, e.statusCode ?? null, e.apiCode ?? e.code ?? null] }; }
};

test('konstanta & pesan client = server', () => {
  for (const key of ['MATERIAL_COST_MAX_AHEAD_DAYS', 'MATERIAL_COST_DATE_ERROR_TEXT', 'MATERIAL_COST_WO_STATUSES', 'MATERIAL_COST_PRICE_PO_STATUSES',
    'MATERIAL_COST_RECIPE_SOURCE', 'MATERIAL_COST_STATUS', 'REPORT_QTY_LIMIT_MILLI', 'REPORT_RUPIAH_LIMIT_CENTS', 'REPORT_AGGREGATE_LIMIT_TEXT']) {
    assert.deepEqual(KC[key], SK[key], key);
  }
});

test('daftar fungsi aturan client = server', () => {
  assert.deepEqual(Object.keys(CR).sort(), Object.keys(SR).sort());
});

test('resolveMaterialCostDate, priceCutoffIso, materialCostCents client = server', () => {
  for (const date of [undefined, null, '', '0099-12-31', '0100-01-01', '0999-12-31', '2001-01-01','2026-12-18', '2027-01-16', '2027-01-17', '2026-02-30', '2028-02-29', 'x', 5, ['a']]) {
    both('resolveMaterialCostDate', date, '2026-12-18');
  }
  for (const d of ['2026-12-18', '2026-12-31', '2028-02-28', '2001-01-01', '0100-01-01', '0999-12-31']) both('priceCutoffIso', d);
  for (const [q, p] of [[945n, '98750.50'], [1n, '5.00'], [1n, '4.99'], [-1n, '5.00'], [0n, '1.00'], [99999999990000n, '9999999999.99']]) {
    both('materialCostCents', q, p);
  }
});

// Generator acak deterministik (LCG) — tanpa Math.random agar kasus dapat diulang
function rng(seed) {
  let s = seed >>> 0;
  return (n) => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s % n; };
}
const pick = (r, list) => list[r(list.length)];

function randomInput(r) {
  const date = '2026-12-18';
  const products = ['1', '2', '3', '4'];
  const materials = ['1', '2', '3', '4', '5'];
  const qty = () => `${r(3)}.${String(r(1000)).padStart(3, '0')}`.replace(/^0\.000$/, '0.001');
  const workOrders = Array.from({ length: r(6) }, (_, i) => ({
    wo_id: String(r(30) + 1 + i * 31), wo_number: `WO-${i}`, product_id: pick(r, products), product_name: 'P', status: pick(r, ['draft', 'diproses', 'selesai', 'dibatalkan']),
    production_date: pick(r, [date, date, date, '2026-12-19']), qty_planned: r(10000) + 1,
    recipe_snapshot_at: r(2) ? '2026-12-18T01:00:00.000Z' : null,
  }));
  const snapshotRecipes = workOrders.flatMap((w) => materials.filter(() => r(3) === 0).map((m) => ({ wo_id: w.wo_id, material_id: m, qty_per_unit: qty() })));
  const productRecipes = products.flatMap((p) => materials.filter(() => r(3) === 0).map((m) => ({ product_id: p, material_id: m, qty_per_unit: qty() })));
  const times = ['2026-12-10T03:00:00.000Z', '2026-12-18T16:59:59.999Z', '2026-12-18T17:00:00.000Z', '2026-12-15T08:00:00.000Z'];
  const priceCandidates = Array.from({ length: r(8) }, () => {
    const status = pick(r, ['draft', 'dipesan', 'diterima_sebagian', 'diterima', 'dibatalkan']);
    return {
      material_id: pick(r, materials), po_id: String(r(20) + 1), po_number: `PO-${r(99)}`, status,
      ordered_at: status === 'draft' ? null : pick(r, times), unit_price: `${r(100000)}.${String(r(100)).padStart(2, '0')}`,
    };
  });
  return {
    date, todayKey: date, workOrders, snapshotRecipes, productRecipes, priceCandidates,
    materials: materials.map((m) => ({ material_id: m, name: `M${m}`, unit: pick(r, ['kg', 'gram', 'butir']) })),
  };
}

test('buildMaterialCostReport client = server — 400 kasus acak (status WO/PO, snapshot, batas WIB, seri po_id)', () => {
  const r = rng(20261218);
  const seen = { priced: 0, unpriced: 0, withoutRecipe: 0 };
  for (let i = 0; i < 400; i += 1) {
    const input = randomInput(r);
    const server = outcome(SR.buildMaterialCostReport, input);
    assert.deepEqual(outcome(CR.buildMaterialCostReport, input), server, `kasus ${i}`);
    const data = server.ok;
    if (data?.materials.some((m) => m.cost !== null)) seen.priced += 1;
    if (data?.materialsWithoutPrice.length) seen.unpriced += 1;
    if (data?.productsWithoutRecipe.length) seen.withoutRecipe += 1;
  }
  // Cakupan: kasus acak benar-benar memuat bahan berharga, tanpa harga, dan WO tanpa resep
  assert.ok(seen.priced > 20 && seen.unpriced > 20 && seen.withoutRecipe > 20, JSON.stringify(seen));
});

test('error identik: 422 REPORT_AGGREGATE_LIMIT & MILLI_PRECISION_LOST', () => {
  const wo = (i) => ({ wo_id: String(i), wo_number: `W${i}`, product_id: '1', product_name: 'P', status: 'draft', production_date: '2026-12-18', qty_planned: 10000, recipe_snapshot_at: null });
  const over = {
    date: '2026-12-18', todayKey: '2026-12-18', workOrders: Array.from({ length: 11 }, (_, i) => wo(i + 1)),
    productRecipes: [{ product_id: '1', material_id: '1', qty_per_unit: '9999999.999' }], materials: [{ material_id: '1', name: 'M', unit: 'kg' }],
  };
  const [c, s] = [outcome(CR.buildMaterialCostReport, over), outcome(SR.buildMaterialCostReport, over)];
  assert.deepEqual(c, s);
  assert.deepEqual(s.error, ['Total laporan melebihi batas sistem. Persempit periode laporan.', 422, 'REPORT_AGGREGATE_LIMIT']);
  const agg = { workOrders: [], materials: [{ material_id: '1', name: '', unit: '', quantity: 9007199254740993001n, price: null, cost: null }], total_cost: 0n, productsWithoutRecipe: [] };
  assert.deepEqual(outcome(CR.serializeMaterialCosts, agg).error[2], 'MILLI_PRECISION_LOST');
  assert.deepEqual(outcome(SR.serializeMaterialCosts, agg).error[2], 'MILLI_PRECISION_LOST');
});
