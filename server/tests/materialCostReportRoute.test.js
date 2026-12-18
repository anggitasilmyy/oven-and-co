// Uji CR-05 · Step 6.11 CP3 · FR-50 · AC-50.4 · IT-42 (tingkat HTTP) — GET /api/admin/reports/material-costs: hanya Owner
// (tamu 401, pelanggan & Staf 403), validasi tanggal K3-01 (400 sebelum snapshot dibuka), request_id ditolak, SATU
// runInReadSnapshot REPEATABLE READ, query hanya baca (findMany) lewat klien transaksi dengan filter status WO/PO & batas
// D+1 WIB, kontrak K3-02. Tanpa MySQL: fakePrisma; model & metode tulis apa pun menggagalkan uji.

const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const fakePrisma = require('./helpers/fakePrisma');

process.env.JWT_SECRET = 'test-secret-only';

const app = require('../src/app');
const { getJakartaDateKey, addDaysToDateKey } = require('../src/utils/jakartaDate');

const users = {
  1: { userId: 1n, role: 'customer', isActive: true },
  3: { userId: 3n, role: 'staf', isActive: true },
  4: { userId: 4n, role: 'owner', isActive: true },
};
const dec = (v) => ({ toString: () => v });
const D = '2026-12-18';
let txCalls = [];
let queries = [];
let rows = {};
const READS = { workOrder: 'workOrders', workOrderRecipe: 'snapshotRecipes', productMaterial: 'productRecipes', rawMaterial: 'materials', purchaseOrderItem: 'poItems' };
const txClient = new Proxy({}, {
  get: (_, model) => new Proxy({}, {
    get: (__, method) => async (args) => {
      queries.push({ model, method, args });
      if (method !== 'findMany' || !READS[model]) throw new Error(`operasi tidak diizinkan: ${String(model)}.${String(method)}`);
      return rows[READS[model]];
    },
  }),
});
fakePrisma.user = { findUnique: async ({ where }) => users[String(where.userId)] ?? null };
fakePrisma.$transaction = async (callback, options) => { txCalls.push(options); return callback(txClient); };

function seedRows() {
  return {
    workOrders: [
      { woId: 12n, woNumber: 'WO-261217-001', productId: 3n, productionDate: new Date(`${D}T00:00:00.000Z`), status: 'diproses', qtyPlanned: 20,
        recipeSnapshotAt: new Date('2026-12-18T01:00:00.000Z'), product: { name: 'Chocolate Lava Cake' } },
      { woId: 14n, woNumber: 'WO-261218-001', productId: 8n, productionDate: new Date(`${D}T00:00:00.000Z`), status: 'draft', qtyPlanned: 10,
        recipeSnapshotAt: null, product: { name: 'Roti Sobek' } },
    ],
    snapshotRecipes: [{ woId: 12n, materialId: 4n, qtyPerUnit: dec('0.047') }, { woId: 12n, materialId: 9n, qtyPerUnit: dec('0.020') }],
    productRecipes: [],
    materials: [{ materialId: 4n, name: 'Mentega', unit: 'kg' }, { materialId: 9n, name: 'Dark Chocolate', unit: 'kg' }],
    poItems: [{ materialId: 4n, unitPrice: dec('98750.50'), purchaseOrder: { poId: 9n, poNumber: 'PO-261215-001', status: 'dipesan', orderedAt: new Date('2026-12-15T08:02:11.500Z') } }],
  };
}

let server;
let baseUrl;
test.before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}/api/admin/reports/material-costs`;
});
test.after(() => new Promise((resolve) => server.close(resolve)));
test.beforeEach(() => { txCalls = []; queries = []; rows = seedRows(); });

const tokenFor = (sub) => jwt.sign({ sub }, process.env.JWT_SECRET, { algorithm: 'HS256', expiresIn: '5m' });
const get = async (query = `?date=${D}`, token = tokenFor('4')) => {
  const res = await fetch(`${baseUrl}${query}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
  return { status: res.status, json: await res.json() };
};

test('AC-50.4 / IT-42: hanya Owner — tamu 401, pelanggan & Staf 403; tanpa transaksi', async () => {
  assert.equal((await get(undefined, null)).status, 401);
  assert.equal((await get(undefined, tokenFor('1'))).status, 403);
  const staf = await get(undefined, tokenFor('3'));
  assert.deepEqual([staf.status, staf.json.message], [403, 'Anda tidak memiliki izin untuk mengakses resource ini.']);
  assert.deepEqual(txCalls, []);
});

test('K3-01: tanggal tidak valid / di luar rentang → 400 sebelum snapshot; request_id ditolak', async () => {
  const far = addDaysToDateKey(getJakartaDateKey(new Date()), 30);
  const cases = [
    ['?date=2026-02-30', 'Tanggal tidak valid.'], ['?date=18-12-2026', 'Tanggal tidak valid.'], ['?date=abc', 'Tanggal tidak valid.'],
    ['?date=2026-12-18&date=2026-12-19', 'Tanggal tidak valid.'], ['?date[a]=1', 'Tanggal tidak valid.'], [`?date=${far}`, 'Tanggal di luar rentang.'],
  ];
  for (const [query, message] of cases) {
    const res = await get(query);
    assert.deepEqual([res.status, res.json.message], [400, message], query);
  }
  assert.equal((await get(`?date=${D}&request_id=0b6f7f0e-3c1a-4c55-9d6e-2f7a5f0a1b2c`)).status, 400);
  assert.deepEqual(txCalls, []);
});

test('tanggal kosong = hari ini WIB; tanggal lampau & hari ini + 29 diterima', async () => {
  const today = getJakartaDateKey(new Date());
  rows.workOrders = [];
  const empty = await get('');
  assert.deepEqual([empty.status, empty.json.data.date, empty.json.data.todayKey], [200, today, today]);
  assert.equal((await get('?date=2001-01-01')).status, 200);
  assert.equal((await get(`?date=${addDaysToDateKey(today, 29)}`)).status, 200);
});

test('satu snapshot REPEATABLE READ; hanya findMany lewat tx; filter status WO, status PO & batas D+1 WIB', async () => {
  const res = await get();
  assert.equal(res.status, 200);
  assert.equal(txCalls.length, 1);
  assert.equal(txCalls[0].isolationLevel, 'RepeatableRead');
  assert.ok(queries.every((q) => q.method === 'findMany'));
  const byModel = Object.fromEntries(queries.map((q) => [q.model, q.args]));
  assert.deepEqual(byModel.workOrder.where, { productionDate: new Date(`${D}T00:00:00.000Z`), status: { in: ['draft', 'diproses', 'selesai'] } });
  assert.deepEqual(byModel.workOrderRecipe.where, { woId: { in: [12n] } }, 'snapshot hanya untuk WO dengan recipe_snapshot_at');
  assert.deepEqual(byModel.productMaterial.where, { productId: { in: [8n] } }, 'resep saat ini hanya untuk WO tanpa snapshot');
  assert.deepEqual(byModel.purchaseOrderItem.where.purchaseOrder, {
    is: { status: { in: ['dipesan', 'diterima_sebagian', 'diterima'] }, orderedAt: { lt: new Date('2026-12-18T17:00:00.000Z') } },
  });
});

test('kontrak K3-02: respons lengkap, ID string, angka eksak, bahan tanpa harga & produk tanpa resep', async () => {
  const { json } = await get();
  assert.equal(json.status, 'success');
  const today = getJakartaDateKey(new Date());
  assert.deepEqual(json.data, {
    date: D, todayKey: today,
    workOrders: [
      { wo_id: '12', wo_number: 'WO-261217-001', product_id: '3', product_name: 'Chocolate Lava Cake', status: 'diproses', qty_planned: 20, recipe_source: 'snapshot', has_recipe: true },
      { wo_id: '14', wo_number: 'WO-261218-001', product_id: '8', product_name: 'Roti Sobek', status: 'draft', qty_planned: 10, recipe_source: 'current', has_recipe: false },
    ],
    materials: [
      { material_id: '4', name: 'Mentega', unit: 'kg', quantity: 0.94, unit_price: 98750.5,
        price_source: { po_id: '9', po_number: 'PO-261215-001', ordered_at: '2026-12-15T08:02:11.500Z' }, cost: 92825.47, cost_status: 'dihitung' },
      { material_id: '9', name: 'Dark Chocolate', unit: 'kg', quantity: 0.4, unit_price: null, price_source: null, cost: null, cost_status: 'belum_dapat_dihitung' },
    ],
    total_cost: 92825.47, complete: false,
    materialsWithoutPrice: [{ material_id: '9', name: 'Dark Chocolate', unit: 'kg' }],
    productsWithoutRecipe: [{ product_id: '8', product_name: 'Roti Sobek', wo_numbers: ['WO-261218-001'] }],
  });
});

test('tanpa WO: tidak membuka query lanjutan; respons kosong K3-04', async () => {
  rows.workOrders = [];
  const { status, json } = await get();
  assert.equal(status, 200);
  assert.deepEqual(queries.map((q) => q.model), ['workOrder']);
  assert.deepEqual({ ...json.data, todayKey: undefined }, {
    date: D, todayKey: undefined, workOrders: [], materials: [], total_cost: 0, complete: true, materialsWithoutPrice: [], productsWithoutRecipe: [],
  });
});

// Urutan CR-04c: batas (422) diperiksa SEBELUM serialisasi. Di bawah batas (≤ 15 digit) setiap angka eksak sebagai JSON
// number, jadi nilai yang akan kehilangan presisi selalu berakhir 422; jalur 500 diuji di materialCostRules.test.js.
test('422 REPORT_AGGREGATE_LIMIT lewat errorHandler; nilai tak terwakili berakhir 422 (batas sebelum serialisasi)', async () => {
  rows.workOrders = Array.from({ length: 11 }, (_, i) => ({ ...seedRows().workOrders[1], woId: BigInt(i + 1), qtyPlanned: 10000 }));
  rows.productRecipes = [{ productId: 8n, materialId: 4n, qtyPerUnit: dec('9999999.999') }];
  rows.poItems = [];
  const over = await get();
  assert.deepEqual([over.status, over.json.code, over.json.message], [422, 'REPORT_AGGREGATE_LIMIT', 'Total laporan melebihi batas sistem. Persempit periode laporan.']);
  rows.workOrders = [{ ...seedRows().workOrders[1], qtyPlanned: 1 }];
  rows.productRecipes = [{ productId: 8n, materialId: 4n, qtyPerUnit: dec('9007199254740993.001') }];
  const lost = await get();
  assert.deepEqual([lost.status, lost.json.code], [422, 'REPORT_AGGREGATE_LIMIT']);
});
