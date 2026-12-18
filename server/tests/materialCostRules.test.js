// Uji CR-05 · Step 6.11 CP3 · FR-50 · BR-22 · BR-39 · AC-50.1 – AC-50.3 · IT-41 (tingkat aturan murni) — kebutuhan &
// estimasi biaya bahan harian (keputusan K3-01 – K3-05): validasi tanggal, status WO, snapshot vs resep saat ini, WO tanpa
// resep, kebutuhan eksak BigInt, harga PO valid terakhir (ordered_at lalu po_id; Draft/Dibatalkan tidak dipakai; batas
// pergantian hari WIB), bahan tanpa harga, tanggal tanpa WO, pembulatan sekali per bahan, batas 422, serialisasi 500.

const test = require('node:test');
const assert = require('node:assert/strict');
const R = require('../src/services/materialCostRules.service');
const K = require('../src/utils/businessConstants');

const D = '2026-12-18';
const TODAY = '2026-12-18';
const wo = (over) => ({
  wo_id: '1', wo_number: 'WO-261218-001', product_id: '3', product_name: 'Chocolate Lava Cake', production_date: D,
  status: 'draft', qty_planned: 10, recipe_snapshot_at: null, ...over,
});
const mat = (id, name = `Bahan ${id}`, unit = 'kg') => ({ material_id: String(id), name, unit });
const po = (over) => ({
  material_id: '1', po_id: '1', po_number: 'PO-1', status: 'dipesan', ordered_at: '2026-12-10T03:00:00.000Z', unit_price: '1000.00', ...over,
});
const build = (input) => R.buildMaterialCostReport({ date: D, todayKey: TODAY, ...input });

test('K3-01 tanggal: kosong = hari ini, tanpa batas bawah, maks. hari ini + 29, kalender & format tidak valid', () => {
  for (const empty of [undefined, null, '']) assert.deepEqual(R.resolveMaterialCostDate(empty, TODAY), { date: TODAY });
  assert.deepEqual(R.resolveMaterialCostDate('2001-01-01', TODAY), { date: '2001-01-01' }, 'tanggal lampau tanpa batas bawah');
  assert.deepEqual(R.resolveMaterialCostDate('2027-01-16', TODAY), { date: '2027-01-16' }, 'hari ini + 29');
  assert.deepEqual(R.resolveMaterialCostDate('2027-01-17', TODAY), { error: 'Tanggal di luar rentang.' }, 'hari ini + 30');
  for (const bad of ['2026-02-30', '2026-13-01', '18-12-2026', '2026-1-1', '2026-12-18T00:00', 'abc', 20261218, ['2026-12-18']]) {
    assert.deepEqual(R.resolveMaterialCostDate(bad, TODAY), { error: 'Tanggal tidak valid.' }, String(bad));
  }
  assert.equal(R.resolveMaterialCostDate('2028-02-29', '2028-02-01').date, '2028-02-29', 'tahun kabisat');
  // S1 (review CP3): tanggal sebelum tahun 1000 tetap diterima (K3-01) — diverifikasi hanya-baca di MySQL 8.0.46 proyek:
  // query WO & harga PO untuk tanggal ini berjalan tanpa error (0 baris → respons kosong K3-04). Tahun 0000 – 0099 ditolak
  // helper kalender bersama FR-40 (isValidDateKey).
  for (const old of ['0100-01-01', '0500-06-15', '0999-12-31']) assert.deepEqual(R.resolveMaterialCostDate(old, TODAY), { date: old }, old);
  assert.deepEqual(R.resolveMaterialCostDate('0099-12-31', TODAY), { error: 'Tanggal tidak valid.' });
  assert.equal(R.priceCutoffIso('0500-06-15'), '0500-06-15T17:00:00.000Z', 'batas D+1 WIB tetap benar untuk tahun < 1000');
  assert.deepEqual(build({ date: '0500-06-15' }).materials, []);
});

test('status WO: Draft/Diproses/Selesai dihitung, Dibatalkan & tanggal lain tidak', () => {
  const recipe = [{ product_id: '3', material_id: '1', qty_per_unit: '1.000' }];
  const r = build({
    workOrders: [
      wo({ wo_id: '1', status: 'draft' }), wo({ wo_id: '2', status: 'diproses', recipe_snapshot_at: '2026-12-18T01:00:00.000Z' }),
      wo({ wo_id: '3', status: 'selesai', recipe_snapshot_at: '2026-12-18T01:00:00.000Z' }), wo({ wo_id: '4', status: 'dibatalkan' }),
      wo({ wo_id: '5', production_date: '2026-12-19' }),
    ],
    snapshotRecipes: [{ wo_id: '2', material_id: '1', qty_per_unit: '1.000' }, { wo_id: '3', material_id: '1', qty_per_unit: '1.000' }],
    productRecipes: recipe, materials: [mat(1)],
  });
  assert.deepEqual(r.workOrders.map((w) => [w.wo_id, w.status]), [['1', 'draft'], ['2', 'diproses'], ['3', 'selesai']]);
  assert.equal(r.materials[0].quantity, 30);
});

test('snapshot dipakai bila recipe_snapshot_at terisi (walau resep produk berubah); Draft memakai resep saat ini', () => {
  const r = build({
    workOrders: [wo({ wo_id: '1', status: 'diproses', qty_planned: 2, recipe_snapshot_at: '2026-12-18T01:00:00.000Z' }), wo({ wo_id: '2', qty_planned: 3 })],
    snapshotRecipes: [{ wo_id: '1', material_id: '1', qty_per_unit: '0.500' }],
    productRecipes: [{ product_id: '3', material_id: '1', qty_per_unit: '0.250' }, { product_id: '3', material_id: '2', qty_per_unit: '0.010' }],
    materials: [mat(1), mat(2)],
  });
  assert.deepEqual(r.workOrders.map((w) => w.recipe_source), ['snapshot', 'current']);
  assert.deepEqual(r.materials.map((m) => [m.material_id, m.quantity]), [['1', 1.75], ['2', 0.03]], '2×0,5 + 3×0,25; 3×0,01');
});

test('WO tanpa resep: snapshot kosong & Draft tanpa komposisi → productsWithoutRecipe, tanpa kontribusi bahan', () => {
  const r = build({
    workOrders: [
      wo({ wo_id: '7', product_id: '8', product_name: 'Roti Sobek', wo_number: 'WO-B' }),
      wo({ wo_id: '6', product_id: '8', product_name: 'Roti Sobek', wo_number: 'WO-A', status: 'diproses', recipe_snapshot_at: '2026-12-18T01:00:00.000Z' }),
      wo({ wo_id: '9', product_id: '2', product_name: 'Cinnamon Roll', wo_number: 'WO-C' }),
    ],
    productRecipes: [], materials: [],
  });
  assert.deepEqual(r.workOrders.map((w) => w.has_recipe), [false, false, false]);
  assert.deepEqual(r.productsWithoutRecipe, [
    { product_id: '2', product_name: 'Cinnamon Roll', wo_numbers: ['WO-C'] },
    { product_id: '8', product_name: 'Roti Sobek', wo_numbers: ['WO-A', 'WO-B'] },
  ]);
  assert.deepEqual([r.materials, r.total_cost, r.complete], [[], 0, true]);
});

test('kebutuhan eksak BigInt: tanpa galat float (0,1 × 3; 0,333 × 3; nilai besar) dan satuan bahan tanpa konversi', () => {
  const r = build({
    workOrders: [wo({ wo_id: '1', qty_planned: 3 }), wo({ wo_id: '2', product_id: '4', qty_planned: 10000 })],
    productRecipes: [
      { product_id: '3', material_id: '1', qty_per_unit: '0.100' }, { product_id: '3', material_id: '2', qty_per_unit: '0.333' },
      { product_id: '4', material_id: '3', qty_per_unit: '9999999.999' },
    ],
    materials: [mat(1, 'Tepung', 'kg'), mat(2, 'Telur', 'butir'), mat(3, 'Gula', 'gram')],
  });
  assert.deepEqual(r.materials.map((m) => [m.quantity, m.unit]), [[0.3, 'kg'], [0.999, 'butir'], [99999999990, 'gram']]);
  assert.equal(R.aggregateMaterialCosts({ date: D, workOrders: [wo({ qty_planned: 3 })], productRecipes: [{ product_id: '3', material_id: '1', qty_per_unit: '0.1' }] })
    .materials[0].quantity, 300n, 'milli BigInt');
});

test('harga: ordered_at terbaru, seri → po_id terbesar (bandingkan sebagai bilangan), Draft & Dibatalkan diabaikan', () => {
  const cutoff = R.priceCutoffIso(D);
  const latest = (cands) => R.pickLatestPrice(cands, cutoff)?.po_id ?? null;
  assert.equal(latest([po({ po_id: '1', ordered_at: '2026-12-01T00:00:00.000Z' }), po({ po_id: '2', ordered_at: '2026-12-05T00:00:00.000Z' })]), '2');
  assert.equal(latest([po({ po_id: '3', ordered_at: '2026-12-09T00:00:00.000Z' }), po({ po_id: '2', ordered_at: '2026-12-05T00:00:00.000Z' })]), '3');
  const same = '2026-12-05T00:00:00.000Z';
  assert.equal(latest([po({ po_id: '10', ordered_at: same }), po({ po_id: '9', ordered_at: same })]), '10', '10 > 9 secara numerik');
  assert.equal(latest([po({ po_id: '1', status: 'draft', ordered_at: null }), po({ po_id: '2', status: 'dibatalkan' })]), null);
  assert.equal(latest([po({ po_id: '5', status: 'dibatalkan', ordered_at: '2026-12-15T00:00:00.000Z' }), po({ po_id: '4', status: 'diterima' })]), '4');
  for (const status of K.MATERIAL_COST_PRICE_PO_STATUSES) assert.equal(latest([po({ status })]), '1', status);
  assert.deepEqual([...K.MATERIAL_COST_PRICE_PO_STATUSES], ['dipesan', 'diterima_sebagian', 'diterima']);
});

test('batas pergantian hari WIB: ordered_at < awal hari D+1 WIB (17:00Z hari D)', () => {
  assert.equal(R.priceCutoffIso(D), '2026-12-18T17:00:00.000Z');
  const cutoff = R.priceCutoffIso(D);
  assert.equal(R.pickLatestPrice([po({ ordered_at: '2026-12-18T16:59:59.999Z' })], cutoff)?.po_id, '1', '23.59.59,999 WIB hari D');
  assert.equal(R.pickLatestPrice([po({ ordered_at: '2026-12-18T17:00:00.000Z' })], cutoff), null, '00.00 WIB hari D+1');
  assert.equal(R.pickLatestPrice([po({ ordered_at: '2026-12-17T17:00:00.000Z' })], cutoff)?.po_id, '1', '00.00 WIB hari D');
});

test('tanggal lampau stabil setelah PO baru dipesan sesudah D', () => {
  const input = { workOrders: [wo()], productRecipes: [{ product_id: '3', material_id: '1', qty_per_unit: '1' }], materials: [mat(1)] };
  const before = build({ ...input, priceCandidates: [po({ unit_price: '1000.00' })] });
  const after = build({ ...input, priceCandidates: [po({ unit_price: '1000.00' }), po({ po_id: '2', ordered_at: '2026-12-20T02:00:00.000Z', unit_price: '5000.00' })] });
  assert.deepEqual(after, before);
});

test('bahan tanpa harga → belum dapat dihitung, null bersamaan, tidak ikut total, complete false', () => {
  const r = build({
    workOrders: [wo({ qty_planned: 2 })],
    productRecipes: [{ product_id: '3', material_id: '1', qty_per_unit: '1.500' }, { product_id: '3', material_id: '2', qty_per_unit: '0.200' }],
    materials: [mat(1, 'Tepung'), mat(2, 'Cokelat')], priceCandidates: [po({ material_id: '1', unit_price: '12500.00' })],
  });
  assert.deepEqual(r.materials[1], {
    material_id: '2', name: 'Cokelat', unit: 'kg', quantity: 0.4, unit_price: null, price_source: null, cost: null, cost_status: 'belum_dapat_dihitung',
  });
  assert.deepEqual(r.materials[0].price_source, { po_id: '1', po_number: 'PO-1', ordered_at: '2026-12-10T03:00:00.000Z' });
  assert.deepEqual([r.materials[0].cost, r.total_cost, r.complete], [37500, 37500, false]);
  assert.deepEqual(r.materialsWithoutPrice, [{ material_id: '2', name: 'Cokelat', unit: 'kg' }]);
});

test('K3-04 tanggal tanpa WO → respons kosong lengkap (urutan key kontrak K3-02)', () => {
  const r = build({});
  assert.deepEqual(r, { date: D, todayKey: TODAY, workOrders: [], materials: [], total_cost: 0, complete: true, materialsWithoutPrice: [], productsWithoutRecipe: [] });
  assert.deepEqual(Object.keys(r), ['date', 'todayKey', 'workOrders', 'materials', 'total_cost', 'complete', 'materialsWithoutPrice', 'productsWithoutRecipe']);
});

test('BR-22 pembulatan setengah menjauhi nol ke sen, SATU KALI per bahan (bukan per WO)', () => {
  assert.equal(R.materialCostCents(945n, '98750.50'), 9331922n, '93.319,2225 → 93.319,22');
  assert.equal(R.materialCostCents(1n, '5.00'), 1n, '0,005 → 0,01');
  assert.equal(R.materialCostCents(1n, '4.99'), 0n, '0,00499 → 0,00');
  assert.equal(R.materialCostCents(-1n, '5.00'), -1n, 'simetris untuk negatif');
  // 3 WO × 1 unit × 0,001 × Rp 5 = 0,015 → 0,02 (sekali); per WO akan menjadi 3 × 0,01 = 0,03
  const r = build({
    workOrders: [wo({ wo_id: '1', qty_planned: 1 }), wo({ wo_id: '2', qty_planned: 1 }), wo({ wo_id: '3', qty_planned: 1 })],
    productRecipes: [{ product_id: '3', material_id: '1', qty_per_unit: '0.001' }], materials: [mat(1)], priceCandidates: [po({ unit_price: '5.00' })],
  });
  assert.deepEqual([r.materials[0].quantity, r.materials[0].cost, r.total_cost], [0.003, 0.02, 0.02]);
});

test('total = Σ biaya bahan berharga yang sudah dibulatkan; angka JSON eksak', () => {
  const r = build({
    workOrders: [wo({ qty_planned: 20 })],
    productRecipes: [{ product_id: '3', material_id: '1', qty_per_unit: '0.117' }, { product_id: '3', material_id: '4', qty_per_unit: '0.047' }],
    materials: [mat(1), mat(4)],
    priceCandidates: [po({ material_id: '1', unit_price: '12500.00' }), po({ material_id: '4', po_id: '9', unit_price: '98750.50' })],
  });
  assert.deepEqual(r.materials.map((m) => [m.quantity, m.unit_price, m.cost]), [[2.34, 12500, 29250], [0.94, 98750.5, 92825.47]]);
  assert.equal(r.total_cost, 122075.47);
  assert.equal(JSON.stringify(r.total_cost), '122075.47');
});

test('batas agregasi → 422 REPORT_AGGREGATE_LIMIT (kuantitas & rupiah), tanpa data sebagian', () => {
  const big = { workOrders: [wo({ qty_planned: 10000 }), wo({ wo_id: '2', qty_planned: 10000 })], materials: [mat(1)] };
  const qtyOver = { ...big, productRecipes: [{ product_id: '3', material_id: '1', qty_per_unit: '9999999.999' }] };
  const expect422 = (input) => assert.throws(() => build(input), (e) => e.statusCode === 422 && e.apiCode === 'REPORT_AGGREGATE_LIMIT'
    && e.message === 'Total laporan melebihi batas sistem. Persempit periode laporan.');
  // 2 × 10.000 × 9.999.999,999 = 199.999.999.980 → 1,99…e14 milli (≤ batas); harga maksimum membuat rupiah melewati batas
  assert.doesNotThrow(() => build(qtyOver));
  expect422({ ...qtyOver, priceCandidates: [po({ unit_price: '9999999999.99' })] });
  // 11 × 10.000 × 9.999.999,999 = 1,09…e15 milli > batas kuantitas 999.999.999.999.999 milli
  const manyWo = Array.from({ length: 11 },(_, i) => wo({ wo_id: String(i + 1), qty_planned: 10000 }));
  expect422({ workOrders: manyWo, materials: [mat(1)], productRecipes: [{ product_id: '3', material_id: '1', qty_per_unit: '9999999.999' }] });
});

test('serialisasi: ID string, angka JSON number, MILLI_PRECISION_LOST bila tidak eksak', () => {
  const r = build({ workOrders: [wo({ wo_id: 12, product_id: 3, qty_planned: 5 })], productRecipes: [{ product_id: 3, material_id: 1, qty_per_unit: '0.5' }], materials: [mat(1)] });
  assert.deepEqual([typeof r.workOrders[0].wo_id, typeof r.workOrders[0].qty_planned, typeof r.materials[0].material_id], ['string', 'number', 'string']);
  assert.throws(() => R.serializeMaterialCosts({
    workOrders: [], materials: [{ material_id: '1', name: '', unit: '', quantity: 9007199254740993001n, price: null, cost: null }],
    total_cost: 0n, productsWithoutRecipe: [],
  }), (e) => e.code === 'MILLI_PRECISION_LOST');
});
