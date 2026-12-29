// tests-mysql/28-cr05-owner-reports.it.test.js
// CR-05 · Step 6.11 CP5 · FR-48 – FR-50 · BR-22 · BR-37 – BR-40 · AD-08 tab Penjualan & bagian tambahan tab Operasional —
// IT-39 – IT-42 (dokumen CR-05 v1.2 bagian 9; keputusan CP3 K3-01 – K3-05) lewat HTTP asli, MySQL 8 database uji harness:
// IT-39 filter jenis cake: pilih kategori ≡ ketik teks (tanpa beda huruf besar/kecil, nama produk & nama kategori), keduanya
//       harus cocok, Reset = tanpa filter, filter sebelum batas 5, hanya bestSellers berubah; IT-29 omzet = tab Operasional.
// IT-40 persentase metode (semua payment_methods, OVO 0 lalu 1) & pickup/delivery berdasarkan jumlah transaksi, 1 desimal
//       setengah menjauhi nol, Σ = kpi.transactions, sama dengan dan tanpa filter; rekonsiliasi SQL.
// IT-41 biaya bahan harian tanggal D: WO Dibatalkan diabaikan, snapshot vs resep saat ini, PO valid terakhir dengan ordered_at
//       < awal hari D+1 WIB (Dipesan / Diterima Sebagian / Diterima; seri → po_id terbesar), Draft & Dibatalkan diabaikan,
//       pembulatan ke sen setengah menjauhi nol satu kali per bahan, tanpa harga → belum dapat dihitung, tanggal lampau stabil
//       setelah PO baru, K3-03 (PO sumber dibatalkan), K3-01 tanggal, K3-04 tanpa WO, 422 REPORT_AGGREGATE_LIMIT; = SQL.
// IT-42 hak akses (Owner; Staf & pelanggan 403; tamu 401), hanya membaca (CHECKSUM TABLE), /reports/operations identik,
//       baca × tulis bersamaan tanpa deadlock.
// Penyiapan kondisi awal (produk & pesanan uji, pergeseran tanggal WO/PO) lewat akun root harness, seperti suite 27; aksi yang
// diuji selalu lewat HTTP. Data CR-05 ditempatkan pada hari kosong (dicari dengan SQL) agar angka dapat dibandingkan eksak.

const test = require('node:test');
const assert = require('node:assert/strict');
const { APP_URL, db, rows, innodbMetrics } = require('./helpers/context');
const { startServer, call } = require('./helpers/server');
const { createUser, unique } = require('./helpers/fixtures');
const { rid, context, fingerprint } = require('./helpers/purchasingFixtures');
const { getJakartaDateKey, addDaysToDateKey, dateKeyToDbDate } = require('../src/utils/jakartaDate');
const { MATERIAL_COST_DATE_ERROR_TEXT, REPORT_AGGREGATE_LIMIT_TEXT } = require('../src/utils/businessConstants');

process.env.DATABASE_URL = APP_URL;

const FILE = '28-cr05-owner-reports';
const TODAY = getJakartaDateKey(new Date());
const SALES_OLD_KEYS = ['bestSellers', 'daily', 'from', 'kpi', 'paymentMethods', 'period', 'store_name', 'to', 'todayKey', 'transactions'];
const SALES_NEW_KEYS = ['fulfillmentShares', 'paymentMethodShares', 'productFilter'];
const COST_KEYS = ['date', 'todayKey', 'workOrders', 'materials', 'total_cost', 'complete', 'materialsWithoutPrice', 'productsWithoutRecipe'];
const WO_KEYS = ['wo_id', 'wo_number', 'product_id', 'product_name', 'status', 'qty_planned', 'recipe_source', 'has_recipe'];
const MAT_KEYS = ['material_id', 'name', 'unit', 'quantity', 'unit_price', 'price_source', 'cost', 'cost_status'];
const ORDER_DAYS = "SELECT DISTINCT DATE_FORMAT(CONVERT_TZ(created_at, '+00:00', '+07:00'), '%Y-%m-%d') AS d FROM orders";
const WO_DAYS = "SELECT DISTINCT DATE_FORMAT(production_date, '%Y-%m-%d') AS d FROM work_orders";
let server;
let staff;
let owner;
let customer;
let ctx;
let cat;
const sales = {};
const cost = {};

const get = (path, userId = owner) => ctx.api('GET', path, undefined, userId);
const ok = async (path) => {
  const res = await get(path);
  assert.equal(res.status, 200, `${path} ${JSON.stringify(res.body)}`);
  return res.body.data;
};
const day = (key) => `?period=rentang&from=${key}&to=${key}`;
const post = async (path, body, status = 201) => {
  const res = await ctx.api('POST', path, { ...body, request_id: rid() });
  assert.equal(res.status, status, `${path} ${JSON.stringify(res.body)}`);
  return res.body.data;
};
const patch = async (path, body, userId = staff) => {
  const res = await ctx.api('PATCH', path, { ...body, request_id: rid() }, userId);
  assert.equal(res.status, 200, `${path} ${JSON.stringify(res.body)}`);
  return res.body.data;
};
/** Jam WIB pada tanggal tertentu → ISO UTC (bentuk respons) dan DATETIME(3) UTC (penyimpanan Prisma) */
const wibIso = (dateKey, time) => new Date(`${dateKey}T${time}+07:00`).toISOString();
const wibSql = (dateKey, time) => wibIso(dateKey, time).slice(0, 23).replace('T', ' ');
const omit = (obj, keys) => Object.fromEntries(Object.entries(obj).filter(([k]) => !keys.includes(k)));
const sellers = (r) => r.bestSellers.map((b) => [b.product_id, b.quantity]);

/** Hari kosong TODAY − n (n di [from, to]) menurut query tanggal terpakai; `taken` = tanggal yang sudah dipakai suite ini */
async function freeDay(sql, from, to, taken = []) {
  const used = new Set([...(await rows(sql)).map((r) => r.d), ...taken]);
  const n = [...Array(to - from + 1).keys()].map((i) => from + i).find((k) => !used.has(addDaysToDateKey(TODAY, -k)));
  assert.ok(n, 'tersedia hari kosong untuk data uji');
  return addDaysToDateKey(TODAY, -n);
}

/** Produk uji (fixture SQL/Prisma; master produk tidak termasuk lingkup CR-05) */
async function product(categoryId, name, isActive = true) {
  const p = await db.product.create({
    data: { categoryId, name, description: 'Produk uji CR-05', price: 10000, availabilityType: 'preorder', leadTimeDays: 1, isActive },
    select: { productId: true },
  });
  return String(p.productId);
}

/** Pesanan uji pada hari `key` pukul 12.00 WIB; pembayaran terakhir = metode transaksi (aturan AD-08) */
async function saleOrder(key, { items, payments, fulfillment = 'pickup', paymentStatus = 'paid', orderStatus = 'selesai' }) {
  const at = new Date(wibIso(key, '12:00:00.000'));
  const o = await db.order.create({
    data: {
      orderNumber: `C5-${unique('')}`, userId: BigInt(customer), fulfillmentType: fulfillment, readyDate: dateKeyToDbDate(key),
      timeSlot: '09.00 - 11.00', subtotal: 10000, shippingFee: 0, voucherDiscount: 0, pointsUsed: 0, pointsDiscount: 0, total: 10000,
      paymentOption: 'online', paymentStatus, orderStatus, createdAt: at,
    },
    select: { orderId: true },
  });
  await db.orderItem.createMany({ data: items.map(([id, quantity]) => ({ orderId: o.orderId, productId: BigInt(id), quantity, unitPrice: 10000 })) });
  for (const [methodCode, status] of payments) {
    await db.payment.create({ data: { orderId: o.orderId, methodCode, amount: 10000, status, expiredAt: at, paidAt: status === 'paid' ? at : null } });
  }
}

const setRecipe = async (productId, items) => {
  const res = await ctx.api('PUT', `/products/${productId}/materials`, { items: items.map(([m, q]) => ({ material_id: String(m), qty_per_unit: q })) });
  assert.equal(res.status, 200, JSON.stringify(res.body));
};
const createWo = async (productId, qty) => String((await post('/work-orders', { product_id: String(productId), production_date: TODAY, qty_planned: qty })).wo_id);
const woStatus = (wo, from, to) => patch(`/work-orders/${wo}/status`, { from, to });
const shiftWos = (woIds, key) => rows(`UPDATE work_orders SET production_date = ? WHERE wo_id IN (${woIds.map(() => '?').join(',')})`, key, ...woIds);
const setOrderedAt = (po, sqlTime) => rows('UPDATE purchase_orders SET ordered_at = ? WHERE po_id = ?', sqlTime, po.po_id);
const itemOf = (po, m) => po.items.find((i) => String(i.material_id) === String(m)).po_item_id;
const receive = (po, m, qty) => post(`/purchase-orders/${po.po_id}/receipts`, { lines: [{ po_item_id: itemOf(po, m), qty }] });
const cancelPo = (po, from) => patch(`/purchase-orders/${po.po_id}/status`, { from, to: 'dibatalkan', cancel_reason: 'uji CR-05' });
const woNumber = async (wo) => (await rows('SELECT wo_number FROM work_orders WHERE wo_id = ?', wo))[0].wo_number;
const nameOf = async (m) => (await rows('SELECT name FROM raw_materials WHERE material_id = ?', m))[0].name;

test.before(async () => {
  server = await startServer(FILE);
  staff = await createUser('staf');
  owner = await createUser('owner');
  customer = await createUser('customer');
  ctx = context(server, { staff, owner });
  const categories = await rows("SELECT category_id, name FROM categories WHERE name IN ('Roti', 'Cake')");
  cat = Object.fromEntries(categories.map((c) => [c.name, Number(c.category_id)]));
  assert.ok(cat.Roti && cat.Cake, 'kategori seed Roti & Cake tersedia');

  // Penjualan IT-39/IT-40 di hari kosong: 6 produk Roti (nama tanpa "roti") + 1 produk Cake "Choco Lava"; produk nonaktif
  // (laporan menyertakan produk nonaktif; katalog pelanggan tidak berubah)
  sales.day = await freeDay(ORDER_DAYS, 100, 300);
  sales.emptyDay = await freeDay(ORDER_DAYS, 100, 300, [sales.day]);
  sales.bun = [];
  for (const letter of 'ABCDEF') sales.bun.push(await product(cat.Roti, `Uji CR05 Bun ${letter}`, false));
  sales.lava = await product(cat.Cake, 'Uji CR05 Choco Lava', false);
  const [A, B, C, D, E, F] = sales.bun;
  const lines = [[[A, 60]], [[B, 50]], [[C, 40]], [[D, 30]], [[E, 20]], [[F, 10]], [[sales.lava, 5]], ...Array(9).fill([[F, 1]])];
  for (const [i, items] of lines.entries()) {
    // 16 transaksi: QRIS 9 (pesanan pertama: GoPay kedaluwarsa lalu QRIS lunas), BCA VA 7; pickup 13, delivery 3; OVO 0
    const payments = i === 0 ? [['gopay', 'expired'], ['qris', 'paid']] : [[i < 9 ? 'qris' : 'va_bca', 'paid']];
    await saleOrder(sales.day, { items, payments, fulfillment: i >= 13 ? 'delivery' : 'pickup' });
  }
  // Bukan transaksi (belum lunas / dibatalkan) dengan OVO & Choco Lava: tidak boleh terhitung
  await saleOrder(sales.day, { items: [[sales.lava, 100]], payments: [['ovo', 'pending']], paymentStatus: 'unpaid', orderStatus: 'menunggu_pembayaran' });
  await saleOrder(sales.day, { items: [[sales.lava, 100]], payments: [['ovo', 'paid']], orderStatus: 'dibatalkan' });
});
test.after(async () => {
  if (cost.products) await rows(`UPDATE products SET is_active = 0 WHERE product_id IN (${cost.products.join(',')})`);
  await server?.stop();
});

test('IT-39 & AC-48.1 – AC-48.3: pilih kategori ≡ ketik teks; keduanya harus cocok; Reset; hanya bestSellers berubah; IT-29', async () => {
  const [A, B, C, D, E, F] = sales.bun;
  const base = day(sales.day);
  const all = await ok(`/reports/sales${base}`);
  assert.deepEqual(Object.keys(all).sort(), [...SALES_OLD_KEYS, ...SALES_NEW_KEYS].sort(), 'AC-48.2: field lama + 3 field baru');
  assert.equal(all.productFilter, null);
  assert.deepEqual(sellers(all), [[A, 60], [B, 50], [C, 40], [D, 30], [E, 20]], 'tanpa filter: 5 teratas seluruh produk');
  const sqlTop = await rows(`SELECT CAST(i.product_id AS CHAR) AS id, CAST(SUM(i.quantity) AS SIGNED) AS q FROM order_items i JOIN orders o ON o.order_id = i.order_id
    WHERE o.payment_status = 'paid' AND o.order_status <> 'dibatalkan' AND DATE(CONVERT_TZ(o.created_at, '+00:00', '+07:00')) = ?
    GROUP BY i.product_id ORDER BY q DESC, i.product_id LIMIT 5`, sales.day);
  assert.deepEqual(sqlTop.map((r) => [r.id, Number(r.q)]), sellers(all), 'BR-40: best seller = order_items');

  const filtered = async (query) => ok(`/reports/sales${base}&${query}`);
  const byCategory = await filtered(`category_id=${cat.Roti}`);
  const byText = await filtered('q=ROTI');
  assert.deepEqual(sellers(byCategory), [[A, 60], [B, 50], [C, 40], [D, 30], [E, 20]]);
  assert.deepEqual(sellers(byText), sellers(byCategory), 'AC-48.1: pilih kategori Roti ≡ ketik "ROTI" (nama kategori, tanpa beda huruf)');
  assert.deepEqual(sellers(await filtered(`category_id=${cat.Roti}&q=roti`)), sellers(byCategory));
  assert.deepEqual(byCategory.productFilter, { category_id: cat.Roti, category_name: 'Roti', q: null });
  const lava = await filtered(`q=${encodeURIComponent('  LaVa ')}`);
  assert.deepEqual(sellers(lava), [[sales.lava, 5]], 'AC-48.3: nama produk, tanpa beda huruf; transaksi belum lunas/dibatalkan tidak dihitung');
  assert.deepEqual(lava.productFilter, { category_id: null, category_name: null, q: 'LaVa' });
  assert.deepEqual(sellers(await filtered(`category_id=${cat.Cake}`)), [[sales.lava, 5]]);
  assert.deepEqual(sellers(await filtered(`category_id=${cat.Cake}&q=lava`)), [[sales.lava, 5]]);
  assert.deepEqual(sellers(await filtered(`category_id=${cat.Roti}&q=lava`)), [], 'keduanya diisi = keduanya harus cocok');
  assert.deepEqual(sellers(await filtered('q=bun%20f')), [[F, 19]], 'filter sebelum batas 5: produk di luar 5 teratas tetap tampil');
  assert.deepEqual(await filtered('category_id=&q='), all, 'Reset (kriteria kosong) = tanpa filter');

  for (const r of [byCategory, byText, lava]) {
    assert.deepEqual(omit(r, ['bestSellers', 'productFilter']), omit(all, ['bestSellers', 'productFilter']), 'AC-48.2: hanya bestSellers berubah');
  }
  for (const query of ['category_id=999999', 'category_id=abc', `q=${'x'.repeat(51)}`]) {
    const res = await get(`/reports/sales${base}&${query}`);
    assert.deepEqual([res.status, res.body.data], [400, undefined], query);
  }
  // IT-29: omzet pembanding tab Operasional = KPI tab Penjualan (dengan & tanpa filter)
  const ops = await ok(`/reports/operations${base}`);
  for (const r of [all, lava]) assert.deepEqual(ops.revenue, { revenue: r.kpi.revenue, transactions: r.kpi.transactions });
});

test('IT-40 & AC-49.1 – AC-49.2: persentase metode (OVO 0 → 1) & pickup/delivery dari jumlah transaksi = ringkasan = SQL', async () => {
  const methods = (await rows('SELECT method_code FROM payment_methods ORDER BY method_code')).map((m) => m.method_code);
  const check = async (expected, fulfillment, total) => {
    const all = await ok(`/reports/sales${day(sales.day)}`);
    assert.equal(all.kpi.transactions, total);
    assert.deepEqual(all.paymentMethodShares.map((m) => m.method_code).sort(), methods, 'AC-49.1: semua metode payment_methods tampil');
    for (const m of all.paymentMethodShares) {
      assert.deepEqual(Object.keys(m), ['method_code', 'name', 'transactions', 'transaction_share'], 'tanpa persentase nominal');
      assert.deepEqual([m.transactions, m.transaction_share], expected[m.method_code] ?? [0, 0], m.method_code);
    }
    assert.equal(all.paymentMethodShares.reduce((s, m) => s + m.transactions, 0), total, 'Σ metode = kpi.transactions');
    assert.deepEqual(all.fulfillmentShares, fulfillment);
    assert.equal(all.fulfillmentShares.pickup.transactions + all.fulfillmentShares.delivery.transactions, total, 'AC-49.2');
    const sql = await rows(`SELECT COALESCE(p.method_code, o.payment_option) AS m, COUNT(*) AS n FROM orders o
      LEFT JOIN payments p ON p.payment_id = (SELECT MAX(x.payment_id) FROM payments x WHERE x.order_id = o.order_id)
      WHERE o.payment_status = 'paid' AND o.order_status <> 'dibatalkan' AND DATE(CONVERT_TZ(o.created_at, '+00:00', '+07:00')) = ? GROUP BY m`, sales.day);
    assert.deepEqual(Object.fromEntries(sql.map((r) => [r.m, Number(r.n)])),
      Object.fromEntries(all.paymentMethodShares.filter((m) => m.transactions > 0).map((m) => [m.method_code, m.transactions])), 'BR-40: = SQL');
    for (const q of [`category_id=${cat.Roti}`, 'q=lava']) {
      const f = await ok(`/reports/sales${day(sales.day)}&${q}`);
      assert.deepEqual([f.paymentMethodShares, f.fulfillmentShares], [all.paymentMethodShares, all.fulfillmentShares], `tidak dipengaruhi filter (${q})`);
    }
  };
  // 9/16 = 56,25 → 56,3 · 7/16 = 43,75 → 43,8 · 13/16 = 81,25 → 81,3 · 3/16 = 18,75 → 18,8 (setengah menjauhi nol)
  await check({ qris: [9, 56.3], va_bca: [7, 43.8], ovo: [0, 0] },
    { pickup: { transactions: 13, transaction_share: 81.3 }, delivery: { transactions: 3, transaction_share: 18.8 } }, 16);
  await saleOrder(sales.day, { items: [[sales.lava, 1]], payments: [['ovo', 'paid']], fulfillment: 'delivery' });
  await check({ qris: [9, 52.9], va_bca: [7, 41.2], ovo: [1, 5.9] },
    { pickup: { transactions: 13, transaction_share: 76.5 }, delivery: { transactions: 4, transaction_share: 23.5 } }, 17);
  // Periode tanpa transaksi: OVO tetap tampil; persentase null ("–")
  const empty = await ok(`/reports/sales${day(sales.emptyDay)}`);
  assert.equal(empty.kpi.transactions, 0);
  assert.ok(empty.paymentMethodShares.some((m) => m.method_code === 'ovo'));
  assert.ok(empty.paymentMethodShares.every((m) => m.transactions === 0 && m.transaction_share === null));
  assert.deepEqual(empty.fulfillmentShares, { pickup: { transactions: 0, transaction_share: null }, delivery: { transactions: 0, transaction_share: null } });
});

test('IT-41 & AC-50.1 – AC-50.3: WO non-batal × snapshot/resep saat ini; PO valid terakhir < awal D+1 WIB; sen; belum dapat dihitung; = SQL', async () => {
  cost.D = await freeDay(WO_DAYS, 10, 40);
  const P = await product(cat.Cake, 'Uji CR05 Produk Resep');
  const Q = await product(cat.Cake, 'Uji CR05 Produk Tanpa Resep');
  cost.products = [P, Q];
  cost.P = P;
  const m = [];
  for (let i = 0; i < 5; i += 1) m.push(String(await ctx.material('10')));
  cost.m = m;
  const [m1, m2, m3, m4, m5] = m;
  const sup = await ctx.supplier(m);
  cost.sup = sup;

  // Work Order (dibuat hari ini lalu digeser ke D): b = snapshot R1 (Diproses), a = resep saat ini R2 (Draft),
  // c = Dibatalkan (diabaikan), d = snapshot R2 (Selesai), q = produk tanpa komposisi (Draft)
  await setRecipe(P, [[m1, '0.020'], [m3, '0.100']]);
  const woB = await createWo(P, 3);
  await woStatus(woB, 'draft', 'diproses');
  cost.R2 = [[m1, '0.015'], [m2, '0.250'], [m4, '0.500'], [m5, '0.010']];
  await setRecipe(P, cost.R2);
  const woA = await createWo(P, 7);
  const woC = await createWo(P, 100);
  await woStatus(woC, 'draft', 'dibatalkan');
  const woD = await createWo(P, 2);
  await woStatus(woD, 'draft', 'diproses');
  await post(`/work-orders/${woD}/complete`, { qty_output: 2 });
  const woQ = await createWo(Q, 4);
  await shiftWos([woB, woA, woC, woD, woQ], cost.D);

  // PO: A Diterima Sebagian (D−3), B Dipesan (D 00.00 WIB), C Diterima (D 23.59.59,999 WIB), D Draft, E Dibatalkan
  // (D 12.00 WIB), F Dipesan tepat awal D+1 WIB (17.00 UTC hari D → tidak dipakai), G & H seri waktu (H po_id lebih besar)
  const D = cost.D;
  const poA = await ctx.purchaseOrder(sup, [{ material_id: m1, qty_ordered: '10', unit_price: '1500.55' }, { material_id: m2, qty_ordered: '2', unit_price: '20000.00' }]);
  await receive(poA, m1, '4');
  const poB = await ctx.purchaseOrder(sup, [{ material_id: m1, qty_ordered: '1', unit_price: '1600.10' }]);
  const poC = await ctx.purchaseOrder(sup, [{ material_id: m2, qty_ordered: '2', unit_price: '21000.50' }]);
  await receive(poC, m2, '2');
  const poD = await ctx.purchaseOrder(sup, [{ material_id: m1, qty_ordered: '1', unit_price: '1.00' }, { material_id: m5, qty_ordered: '1', unit_price: '5.00' }], { order: false });
  const poE = await ctx.purchaseOrder(sup, [{ material_id: m1, qty_ordered: '1', unit_price: '9999.00' }, { material_id: m5, qty_ordered: '1', unit_price: '5555.00' }]);
  await cancelPo(poE, 'dipesan');
  const poF = await ctx.purchaseOrder(sup, [{ material_id: m1, qty_ordered: '1', unit_price: '7777.00' }, { material_id: m4, qty_ordered: '1', unit_price: '4444.00' }]);
  const poG = await ctx.purchaseOrder(sup, [{ material_id: m3, qty_ordered: '1', unit_price: '300.00' }]);
  const poH = await ctx.purchaseOrder(sup, [{ material_id: m3, qty_ordered: '1', unit_price: '310.05' }]);
  await setOrderedAt(poA, wibSql(addDaysToDateKey(D, -3), '10:00:00.000'));
  await setOrderedAt(poB, wibSql(D, '00:00:00.000'));
  await setOrderedAt(poC, wibSql(D, '23:59:59.999'));
  await setOrderedAt(poE, wibSql(D, '12:00:00.000'));
  await setOrderedAt(poF, wibSql(addDaysToDateKey(D, 1), '00:00:00.000'));
  for (const po of [poG, poH]) await setOrderedAt(po, wibSql(addDaysToDateKey(D, -1), '08:00:00.000'));
  const status = await rows(`SELECT CAST(po_id AS CHAR) AS id, status FROM purchase_orders WHERE po_id IN (${[poA, poB, poC, poD, poE, poF, poG, poH].map((p) => p.po_id).join(',')})`);
  assert.deepEqual(Object.fromEntries(status.map((s) => [s.id, s.status])), Object.fromEntries([[poA, 'diterima_sebagian'], [poB, 'dipesan'], [poC, 'diterima'],
    [poD, 'draft'], [poE, 'dibatalkan'], [poF, 'dipesan'], [poG, 'dipesan'], [poH, 'dipesan']].map(([p, s]) => [String(p.po_id), s])));
  assert.ok(BigInt(poH.po_id) > BigInt(poG.po_id));
  cost.po = { poA, poB };

  const r = await ok(`/reports/material-costs?date=${D}`);
  assert.deepEqual(Object.keys(r), COST_KEYS, 'K3-02: urutan field');
  r.workOrders.forEach((w) => assert.deepEqual(Object.keys(w), WO_KEYS));
  r.materials.forEach((x) => assert.deepEqual(Object.keys(x), MAT_KEYS));
  const wo = async (id, productId, name, st, qty, source, hasRecipe) => ({
    wo_id: id, wo_number: await woNumber(id), product_id: productId, product_name: name, status: st, qty_planned: qty, recipe_source: source, has_recipe: hasRecipe,
  });
  assert.deepEqual(r.workOrders, [
    await wo(woB, P, 'Uji CR05 Produk Resep', 'diproses', 3, 'snapshot', true),
    await wo(woA, P, 'Uji CR05 Produk Resep', 'draft', 7, 'current', true),
    await wo(woD, P, 'Uji CR05 Produk Resep', 'selesai', 2, 'snapshot', true),
    await wo(woQ, Q, 'Uji CR05 Produk Tanpa Resep', 'draft', 4, 'current', false),
  ], 'WO Dibatalkan tidak dihitung; urut wo_id');
  const src = (po, at) => ({ po_id: String(po.po_id), po_number: po.po_number, ordered_at: at });
  const priced = async (id, quantity, unitPrice, source, c) => ({
    material_id: id, name: await nameOf(id), unit: 'kg', quantity, unit_price: unitPrice, price_source: source, cost: c, cost_status: 'dihitung',
  });
  const unpriced = async (id, quantity) => ({
    material_id: id, name: await nameOf(id), unit: 'kg', quantity, unit_price: null, price_source: null, cost: null, cost_status: 'belum_dapat_dihitung',
  });
  // m1 = 3 × 0,020 + 7 × 0,015 + 2 × 0,015 = 0,195 × 1.600,10 = 312,0195 → 312,02
  // m2 = (7 + 2) × 0,250 = 2,25 × 21.000,50 = 47.251,125 → 47.251,13 · m3 = 3 × 0,100 = 0,3 × 310,05 = 93,015 → 93,02
  // m4 = 9 × 0,500 = 4,5 (hanya PO setelah D) · m5 = 9 × 0,010 = 0,09 (hanya PO Draft & Dibatalkan)
  cost.expected = {
    date: D, todayKey: TODAY, workOrders: r.workOrders,
    materials: [
      await priced(m1, 0.195, 1600.1, src(poB, wibIso(D, '00:00:00.000')), 312.02),
      await priced(m2, 2.25, 21000.5, src(poC, wibIso(D, '23:59:59.999')), 47251.13),
      await priced(m3, 0.3, 310.05, src(poH, wibIso(addDaysToDateKey(D, -1), '08:00:00.000')), 93.02),
      await unpriced(m4, 4.5),
      await unpriced(m5, 0.09),
    ],
    total_cost: 47656.17,
    complete: false,
    materialsWithoutPrice: [{ material_id: m4, name: await nameOf(m4), unit: 'kg' }, { material_id: m5, name: await nameOf(m5), unit: 'kg' }],
    productsWithoutRecipe: [{ product_id: Q, product_name: 'Uji CR05 Produk Tanpa Resep', wo_numbers: [await woNumber(woQ)] }],
  };
  assert.deepEqual(r, cost.expected);

  // BR-40: rekonsiliasi dengan sumber (SQL hanya-baca): kebutuhan efektif & PO valid terakhir per bahan
  const need = await rows(`SELECT CAST(material_id AS CHAR) AS id, CAST(SUM(q) AS CHAR) AS q FROM (
    SELECT r.material_id, w.qty_planned * r.qty_per_unit AS q FROM work_orders w JOIN work_order_recipes r ON r.wo_id = w.wo_id
      WHERE w.production_date = ? AND w.status <> 'dibatalkan' AND w.recipe_snapshot_at IS NOT NULL
    UNION ALL
    SELECT pm.material_id, w.qty_planned * pm.qty_per_unit FROM work_orders w JOIN product_materials pm ON pm.product_id = w.product_id
      WHERE w.production_date = ? AND w.status <> 'dibatalkan' AND w.recipe_snapshot_at IS NULL) x GROUP BY material_id ORDER BY material_id`, D, D);
  assert.deepEqual(need.map((n) => [n.id, Number(n.q)]), r.materials.map((x) => [x.material_id, x.quantity]), 'AC-50.1: = SQL');
  const prices = await rows(`SELECT CAST(i.material_id AS CHAR) AS id, CAST(i.unit_price AS CHAR) AS p, CAST(o.po_id AS CHAR) AS po FROM purchase_order_items i
    JOIN purchase_orders o ON o.po_id = i.po_id WHERE i.material_id IN (${m.join(',')}) AND o.status IN ('dipesan', 'diterima_sebagian', 'diterima')
    AND o.ordered_at < ? ORDER BY i.material_id, o.ordered_at DESC, o.po_id DESC`, wibSql(addDaysToDateKey(D, 1), '00:00:00.000'));
  const latest = new Map();
  for (const p of prices) if (!latest.has(p.id)) latest.set(p.id, [Number(p.p), p.po]);
  assert.deepEqual(r.materials.map((x) => [x.material_id, x.unit_price === null ? null : [x.unit_price, x.price_source.po_id]]),
    m.map((id) => [id, latest.get(id) ?? null]), 'AC-50.2: = SQL');
  assert.deepEqual(await ok(`/reports/material-costs?date=${D}`), r, 'pembacaan berulang identik');
});

test('IT-41 & AC-50.1: WO belum dimulai mengikuti resep saat ini; snapshot tidak berubah; kembali identik', async () => {
  const [m1, m2] = cost.m;
  await setRecipe(cost.P, cost.R2.map(([id, q]) => [id, id === m2 ? '0.300' : q]));
  const changed = await ok(`/reports/material-costs?date=${cost.D}`);
  const qty = (r, id) => r.materials.find((x) => x.material_id === id).quantity;
  assert.equal(qty(changed, m2), 2.6, '7 × 0,300 (resep saat ini) + 2 × 0,250 (snapshot WO Selesai)');
  assert.equal(qty(changed, m1), 0.195, 'snapshot WO Diproses & Selesai tidak berubah');
  assert.deepEqual(changed.materials.find((x) => x.material_id === m2).cost, 54601.3, '2,6 × 21.000,50');
  await setRecipe(cost.P, cost.R2);
  assert.deepEqual(await ok(`/reports/material-costs?date=${cost.D}`), cost.expected);
});

test('IT-41 · K3-01 & K3-04: tanggal default hari ini WIB, maks. hari ini + 29, tanpa batas bawah; tanpa WO; 400 tanpa data', async () => {
  for (const q of ['', '?date=']) {
    const r = await ok(`/reports/material-costs${q}`);
    assert.deepEqual([r.date, r.todayKey], [TODAY, TODAY], `default tanggal (${q || 'tanpa date'})`);
  }
  const last = addDaysToDateKey(TODAY, 29);
  assert.equal((await ok(`/reports/material-costs?date=${last}`)).date, last);
  const bad = [[`?date=${addDaysToDateKey(TODAY, 30)}`, MATERIAL_COST_DATE_ERROR_TEXT.OUT_OF_RANGE], ['?date=2026-02-30', MATERIAL_COST_DATE_ERROR_TEXT.INVALID],
    ['?date=abc', MATERIAL_COST_DATE_ERROR_TEXT.INVALID], ['?date=2026-01-01&date=2026-01-02', MATERIAL_COST_DATE_ERROR_TEXT.INVALID]];
  for (const [q, message] of bad) {
    const res = await get(`/reports/material-costs${q}`);
    assert.deepEqual([res.status, res.body.message, res.body.data], [400, message, undefined], q);
  }
  const empty = await ok('/reports/material-costs?date=2000-01-01');
  assert.deepEqual(Object.keys(empty), COST_KEYS);
  assert.deepEqual(empty, {
    date: '2000-01-01', todayKey: TODAY, workOrders: [], materials: [], total_cost: 0, complete: true, materialsWithoutPrice: [], productsWithoutRecipe: [],
  });
});

test('IT-41 · API CR-05 §6: kebutuhan besar eksak; biaya > batas → 422 REPORT_AGGREGATE_LIMIT tanpa data', async () => {
  const D2 = await freeDay(WO_DAYS, 10, 40, [cost.D]);
  const R = await product(cat.Cake, 'Uji CR05 Produk Batas');
  cost.products.push(R);
  const m6 = String(await ctx.material('1'));
  await setRecipe(R, [[m6, '9999999.999']]);
  await shiftWos([await createWo(R, 10000)], D2);
  const big = await ok(`/reports/material-costs?date=${D2}`);
  assert.deepEqual(big.materials.map((x) => [x.material_id, x.quantity, x.cost]), [[m6, 99999999990, null]], '9.999.999,999 × 10.000 eksak');
  const po = await ctx.purchaseOrder(await ctx.supplier([m6]), [{ material_id: m6, qty_ordered: '1', unit_price: '101.00' }]);
  await setOrderedAt(po, wibSql(D2, '12:00:00.000'));
  const over = await get(`/reports/material-costs?date=${D2}`);
  assert.deepEqual([over.status, over.body.code, over.body.message, over.body.data], [422, 'REPORT_AGGREGATE_LIMIT', REPORT_AGGREGATE_LIMIT_TEXT, undefined]);
  await setRecipe(R, []);
});

test('IT-41 & K3-03: tanggal lampau stabil setelah PO baru; PO sumber dibatalkan → harga mundur / belum dapat dihitung', async () => {
  const [m1, , , m4] = cost.m;
  await ctx.purchaseOrder(cost.sup, [{ material_id: m1, qty_ordered: '1', unit_price: '5000.00' }, { material_id: m4, qty_ordered: '1', unit_price: '4000.00' }]);
  assert.deepEqual(await ok(`/reports/material-costs?date=${cost.D}`), cost.expected, 'PO dipesan setelah D tidak mengubah laporan D');

  await cancelPo(cost.po.poB, 'dipesan');
  const back = await ok(`/reports/material-costs?date=${cost.D}`);
  const row = back.materials.find((x) => x.material_id === m1);
  // 0,195 × 1.500,55 = 292,60725 → 292,61 (PO A Diterima Sebagian, D−3)
  assert.deepEqual([row.unit_price, row.price_source.po_id, row.cost, back.total_cost, back.complete], [1500.55, String(cost.po.poA.po_id), 292.61, 47636.76, false]);

  await cancelPo(cost.po.poA, 'diterima_sebagian');
  const none = await ok(`/reports/material-costs?date=${cost.D}`);
  const gone = none.materials.find((x) => x.material_id === m1);
  assert.deepEqual([gone.unit_price, gone.price_source, gone.cost, gone.cost_status], [null, null, null, 'belum_dapat_dihitung'], 'PO Dibatalkan (dulu Diterima Sebagian) tidak dipakai');
  assert.deepEqual([none.total_cost, none.materialsWithoutPrice.map((x) => x.material_id)], [47344.15, [m1, cost.m[3], cost.m[4]]]);
});

test('IT-42 & AC-50.4: Owner saja; hanya membaca (CHECKSUM); /reports/operations identik; baca × tulis bersamaan tanpa deadlock', async () => {
  const costPath = `/api/admin/reports/material-costs?date=${cost.D}`;
  assert.equal((await call(server, 'GET', costPath, {})).status, 401);
  for (const userId of [staff, customer]) {
    assert.equal((await call(server, 'GET', costPath, { userId })).status, 403);
    assert.equal((await call(server, 'GET', `/api/admin/reports/sales${day(sales.day)}&q=lava`, { userId })).status, 403);
  }
  assert.equal((await get(`/reports/material-costs?date=${cost.D}&request_id=${rid()}`)).status, 400);

  const tables = 'users, orders, order_items, payments, payment_methods, products, categories, work_orders, work_order_recipes, product_materials, '
    + 'raw_materials, purchase_orders, purchase_order_items, material_movements, audit_logs, operation_requests';
  const checksum = async () => rows(`CHECKSUM TABLE ${tables}`);
  const opsPath = `/reports/operations${day(cost.D)}`;
  const deadlocksBefore = (await innodbMetrics()).lock_deadlocks;
  const [sumBefore, printBefore, opsBefore] = [await checksum(), await fingerprint(), await ok(opsPath)];
  assert.deepEqual(Object.keys(opsBefore).sort(), ['analysis', 'from', 'movements', 'period', 'plan_vs_output', 'production', 'purchases', 'revenue', 'store_name', 'to', 'todayKey', 'usage']);
  const baseline = await ok(`/reports/material-costs?date=${cost.D}`);
  for (const q of ['', `?date=${cost.D}`, '?date=2000-01-01', `?date=${addDaysToDateKey(TODAY, 29)}`]) await ok(`/reports/material-costs${q}`);
  for (const q of ['', `&category_id=${cat.Roti}`, '&q=lava', `&category_id=${cat.Cake}&q=lava`]) await ok(`/reports/sales${day(sales.day)}${q}`);
  assert.deepEqual(await ok(`${opsPath}&category_id=${cat.Roti}&q=lava`), opsBefore, '/reports/operations tidak menerima filter CR-05');
  assert.deepEqual([await checksum(), await fingerprint(), await ok(opsPath)], [sumBefore, printBefore, opsBefore], 'laporan CR-05 hanya membaca');

  // Baca × tulis bersamaan: PO baru (dipesan hari ini, setelah D) & WO baru hari ini — laporan D konsisten, penulisan sukses
  const [m1] = cost.m;
  // ctx.purchaseOrder sudah memastikan 201 (buat) & 200 (pesan) di dalamnya; WO diperiksa di sini
  const poWrites = Array.from({ length: 5 }, (_, i) => ctx.purchaseOrder(cost.sup, [{ material_id: m1, qty_ordered: '1', unit_price: `${6000 + i}.00` }]));
  const woWrites = Array.from({ length: 5 }, () => ctx.api('POST', '/work-orders', { product_id: cost.P, production_date: TODAY, qty_planned: 1, request_id: rid() }));
  const reads = Array.from({ length: 10 }, () => get(`/reports/material-costs?date=${cost.D}`));
  const [pos, wos, r] = await Promise.all([Promise.all(poWrites), Promise.all(woWrites), Promise.all(reads)]);
  assert.deepEqual(pos.map((p) => p.status), Array(5).fill('dipesan'), 'PO baru tetap dapat dipesan');
  assert.deepEqual(wos.filter((x) => x.status !== 201).map((x) => x.body), [], 'penulisan tidak terhambat laporan');
  for (const res of r) assert.deepEqual([res.status, res.body.data], [200, baseline]);
  assert.equal((await innodbMetrics()).lock_deadlocks - deadlocksBefore, 0);
});
