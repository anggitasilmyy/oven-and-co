// Uji CR-05 · Step 6.11 CP5 · FR-50 · BR-39 · AC-50.1 – AC-50.4 · AC-NF · AD-08 tab Operasional, bagian "Kebutuhan & Estimasi
// Biaya Bahan Harian" (CP4) di peramban, mode mock atau API, satu lebar per eksekusi (WIDTH):
// 1. Data uji lewat services/ sebagai Staf (sama di mode mock & API): bahan A (harga PO Dipesan 1.500,55) & B (tanpa PO),
//    resep produk "Classic Butter Croissant" A 0,125 + B 0,500, WO Draft 8 pcs + WO produk tanpa komposisi 3 pcs pada
//    tanggal D = hari ini + 27 (WIB). Staf ditolak service laporan (Owner saja).
// 2. Owner: bagian tampil SETELAH bagian CR-04c; keterangan wajib; default hari ini WIB; maks. hari ini + 29.
// 3. Tanggal D: 1 kg × Rp 1.500,55 = Rp 1.500,55 + nomor PO; B 4 kg "Belum dapat dihitung"; total = respons; "Belum lengkap";
//    WO "Resep saat ini"; produk tanpa komposisi tercantum. Ganti periode tab tidak mengubah tanggal bagian ini.
// 4. Ekspor PDF tab Operasional tidak memuat bagian CR-05 (F-05). Kembali ke hari ini; tanggal tanpa WO → empty state.
// 5. Mode API saja: skeleton saat memuat, error state + "Coba lagi" (permintaan diputus lewat page.route).
// 6. Tampilan: tanpa overflow horizontal, bagian & tabel di dalam viewport, input berlabel, area sentuh ≥ 44 px, screenshot.
// 7. Pembersihan: WO uji dibatalkan & resep produk dikembalikan seperti semula.
// Jalankan: BASE=http://localhost:5173 WIDTH=1440 node tests/step-6.11/materialCost.e2e.mjs   (mode API: BASE=http://localhost:5174)
// Opsional SHOTS=<folder> untuk menyimpan screenshot.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const require = createRequire(import.meta.url);
let playwright;
try { playwright = require('playwright'); } catch { playwright = require('/opt/node-tools/node_modules/playwright/index.js'); }
const B = process.env.BASE ?? 'http://localhost:5173';
const W = Number(process.env.WIDTH ?? 1440);
const SHOTS = process.env.SHOTS;
const API = B.includes(':5174');
const TITLE = 'Kebutuhan & Estimasi Biaya Bahan Harian';
const res = []; const errors = [];
const check = (n, ok, x = '') => res.push([ok, `${ok ? '✓' : '✗'} [${W}${API ? ' api' : ' mock'}] ${n}${ok ? '' : ` — ${x}`}`]);
const TAG = `${W}-${Date.now() % 100000}`;

const b = await playwright.chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const c = await b.newContext({ viewport: { width: W, height: 900 }, timezoneId: 'Asia/Jakarta', acceptDownloads: true });
await c.addInitScript(() => localStorage.setItem('ovenco_onboarding_done', '1'));
const p = await c.newPage();
p.on('pageerror', (e) => errors.push(e.message));
p.on('console', (m) => m.type() === 'error' && !/status of 40[0349]|net::ERR_FAILED|Failed to fetch/.test(m.text()) && errors.push(m.text()));
const wait = (ms) => p.waitForTimeout(ms);
const flat = (s) => s.replace(/\s+/g, ' ');
const noOverflow = () => p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
const logout = () => p.evaluate(async () => (await import('/src/stores/useAuthStore.js')).default.getState().logout());
const login = async (email) => {
  await p.goto(`${B}/admin/login`); await wait(500);
  await p.fill('#admin-login-identifier', email); await p.fill('#admin-login-password', 'demo1234');
  await p.click('#admin-login-submit-btn'); await wait(1200);
};
const shot = async (name, locator) => SHOTS && (locator ?? p).screenshot({ path: path.join(SHOTS, `${name}-${W}${API ? '-api' : '-mock'}.png`), ...(locator ? {} : { fullPage: true }) });
const panel = () => p.locator('section.card-admin').filter({ has: p.getByRole('heading', { level: 2, name: TITLE }) });
const result = () => p.locator('section[aria-label="Hasil estimasi biaya bahan"]');
const dateInput = () => p.locator('#material-cost-date');
// Baris tabel HANYA di dalam bagian CR-05 (nama bahan uji juga muncul di tabel CR-04c: pembelian & mutasi)
const rowText = async (text) => flat(await result().getByRole('row').filter({ hasText: text }).first().innerText());

// ── 1. Data uji sebagai Staf (lewat services/)
await login('staf@demo.com');
const ids = await p.evaluate(async ({ tag }) => {
  const uuid = () => crypto.randomUUID();
  const S = await import('/src/services/stockService.js');
  const P = await import('/src/services/purchasingService.js');
  const Wo = await import('/src/services/workOrderService.js');
  const R = await import('/src/services/recipeService.js');
  const Rep = await import('/src/services/reportService.js');
  const { addDaysToKey } = await import('/src/utils/date.js');
  const products = (await (await import('/src/services/adminProductService.js')).getAdminProducts()).rows;
  const today = (await Wo.getPlanSource()).today_key;
  const date = addDaysToKey(today, 27);
  const a = await S.saveMaterial(null, { name: `Mentega Biaya ${tag}`, unit: 'kg', stock: '10', min_stock: '1' }, uuid());
  const bm = await S.saveMaterial(null, { name: `Vanili Biaya ${tag}`, unit: 'kg', stock: '10', min_stock: '1' }, uuid());
  const sup = await P.saveSupplier(null, { name: `Sup Biaya ${tag}`, phone: '+6281234567890', address: 'Jl. 1', email: 'a@b.id', contact_person: 'S', material_ids: [a.material_id] }, uuid());
  const po = await P.savePurchaseOrder(null, { supplier_id: sup.supplier_id, items: [{ material_id: a.material_id, qty_ordered: '5', unit_price: '1500.55' }] }, uuid());
  await P.changePurchaseOrderStatus(po.po_id, { from: 'draft', to: 'dipesan' }, uuid());
  const poNumber = (await P.getPurchaseOrder(po.po_id)).po_number;
  const croissant = products.find((x) => x.name === 'Classic Butter Croissant');
  const recipeOf = async (id) => (await R.getProductRecipe(id)).items.map((i) => ({ material_id: String(i.material_id), qty_per_unit: String(i.qty_per_unit) }));
  const original = await recipeOf(croissant.product_id);
  let bare = null;
  for (const x of products) {
    if (x.product_id === croissant.product_id || x.is_active === false) continue;
    if ((await recipeOf(x.product_id)).length === 0) { bare = x; break; }
  }
  await R.saveProductRecipe(croissant.product_id, [{ material_id: String(a.material_id), qty_per_unit: '0.125' }, { material_id: String(bm.material_id), qty_per_unit: '0.500' }]);
  const wo = await Wo.saveWorkOrder(null, { product_id: String(croissant.product_id), production_date: date, qty_planned: 8 }, uuid());
  const woBare = bare ? await Wo.saveWorkOrder(null, { product_id: String(bare.product_id), production_date: date, qty_planned: 3 }, uuid()) : null;
  let staffDenied = false;
  try { await Rep.getMaterialCostReport({ date }); } catch { staffDenied = true; }
  return {
    today, date, maxDate: addDaysToKey(today, 29), a: `Mentega Biaya ${tag}`, b: `Vanili Biaya ${tag}`, poNumber, croissant: String(croissant.product_id), original,
    wo: { id: wo.wo_id, number: wo.wo_number }, bare: bare ? { name: bare.name, wo: { id: woBare.wo_id, number: woBare.wo_number } } : null, staffDenied,
  };
}, { tag: TAG });
check('Staf ditolak service laporan biaya bahan (Owner saja, AC-50.4)', ids.staffDenied);
check('tersedia produk aktif tanpa komposisi untuk uji "Tanpa komposisi"', Boolean(ids.bare));

// ── 2. Owner membuka tab Operasional
await logout();
await login('owner@demo.com');
// Langkah 2 – 6 dalam try: exception apa pun dicatat sebagai kegagalan, lalu pembersihan (langkah 7) TETAP berjalan
try {
await p.goto(`${B}/admin/laporan?tab=operasional`); await wait(2500);
check('judul bagian tampil', await panel().isVisible());
const headings = await p.locator('main h2').evaluateAll((hs) => hs.map((h) => [h.textContent.trim(), h.getBoundingClientRect().top + window.scrollY]));
const last = headings.reduce((m, h) => (h[1] > m[1] ? h : m), ['', -1]);
check('bagian CR-05 berada setelah seluruh bagian CR-04c (paling bawah)', last[0] === TITLE, JSON.stringify(headings.map((h) => h[0])));
const opsText = flat(await p.locator('main').innerText());
check('bagian CR-04c tetap ada', ['Laporan Operasional', 'Pembelian dipesan', 'Penerimaan', 'Mutasi stok', 'Pemakaian bahan', 'Hasil produksi', 'Rencana vs hasil', 'Analisis kebutuhan bahan'].every((t) => opsText.includes(t)));
const note = flat(await p.locator('[aria-label="Keterangan estimasi biaya bahan"]').innerText());
check('keterangan wajib CR-05 §5.5', note.includes('Estimasi kebutuhan dan biaya bahan untuk satu hari') && note.includes('PO Draft dan Dibatalkan tidak dipakai') && note.includes('bukan HPP'), note);
check('default hari ini WIB (dari server) & batas maks. hari ini + 29', (await dateInput().inputValue()) === ids.today
  && (await dateInput().getAttribute('max')) === ids.maxDate && flat(await panel().innerText()).includes('(hari ini, WIB)'), await dateInput().inputValue());
check('input tanggal berlabel', (await p.locator('label[for="material-cost-date"]').count()) === 1);

// ── 3. Tanggal D
await dateInput().fill(ids.date); await wait(1800);
const rep = await p.evaluate(async (date) => (await import('/src/services/reportService.js')).getMaterialCostReport({ date }), ids.date);
const fmt = await p.evaluate(async (v) => (await import('/src/utils/format.js')).formatRupiahExact(v), rep.total_cost);
const text = flat(await result().innerText());
const rowA = await rowText(ids.a);
check('bahan berharga: 1 kg × Rp 1.500,55 / kg = Rp 1.500,55 + nomor PO (AC-50.1, AC-50.2)',
  rowA.includes('1 kg') && rowA.includes('Rp 1.500,55 / kg') && rowA.includes(ids.poNumber) && (rowA.match(/Rp 1\.500,55/g) ?? []).length === 2, rowA);
const rowB = await rowText(ids.b);
check('bahan tanpa harga: 4 kg, "Belum dapat dihitung", tanpa angka pengganti (AC-50.3)', rowB.includes('4 kg') && rowB.includes('Belum dapat dihitung') && !/Rp/.test(rowB), rowB);
check('total = respons API/mock apa adanya', text.includes(`Total estimasi biaya bahan`) && text.includes(fmt), `${fmt} | ${text.slice(0, 160)}`);
check('respons: A 1 × 1.500,55; B tanpa harga; complete false', JSON.stringify(rep.materials.filter((m) => [ids.a, ids.b].includes(m.name)).map((m) => [m.quantity, m.cost]))
  === JSON.stringify([[1, 1500.55], [4, null]]) && rep.complete === false);
check('penanda "Belum lengkap" memuat bahan B', text.includes('Belum lengkap — ada bahan yang belum dapat dihitung') && text.includes(ids.b));
const rowWo = await rowText(ids.wo.number);
check('WO Draft: 8 pcs, "Resep saat ini"', rowWo.includes('8 pcs') && rowWo.includes('Resep saat ini'), rowWo);
if (ids.bare) {
  check('produk tanpa komposisi tercantum + "Tanpa komposisi"', text.includes(`${ids.bare.name} — ${ids.bare.wo.number}`) && (await rowText(ids.bare.wo.number)).includes('Tanpa komposisi'));
}
check('hint tanggal terpilih (bukan hari ini) & tombol "Kembali ke hari ini"', !flat(await panel().innerText()).includes('(hari ini, WIB)')
  && await p.getByRole('button', { name: 'Kembali ke hari ini' }).isVisible());
await shot('cr05-biaya-bahan', panel());

// Tampilan (AC-NF)
check('tanpa overflow horizontal halaman', await noOverflow());
const box = await panel().boundingBox();
check('bagian di dalam lebar viewport', box && box.x >= 0 && box.x + box.width <= W + 1, JSON.stringify(box));
// Kontainer gulir TableScroll (overflow-x-auto) harus di dalam viewport; isi min-w-[…] boleh lebih lebar (digeser di dalamnya)
const tablesFit = await panel().locator('table').evaluateAll((ts, w) => ts.length > 0 && ts.every((t) => {
  const scroller = t.closest('.overflow-x-auto');
  const s = scroller?.getBoundingClientRect();
  return Boolean(s) && s.left >= -1 && s.right <= w + 1;
}), W);
check('tabel dibungkus area gulir di dalam viewport', tablesFit);
const touch = [await dateInput().boundingBox(), await p.getByRole('button', { name: 'Kembali ke hari ini' }).boundingBox()];
check('area sentuh input & tombol ≥ 44 px', touch.every((t) => t && t.height >= 44), JSON.stringify(touch.map((t) => t && Math.round(t.height))));

// Periode tab tidak memengaruhi tanggal bagian ini
await p.getByRole('button', { name: 'Bulanan' }).first().click(); await wait(1500);
check('ganti periode (Bulanan) → tanggal bagian tetap D', p.url().includes('periode=bulanan') && (await dateInput().inputValue()) === ids.date, `${p.url()} | ${await dateInput().inputValue()}`);

// ── 4. Ekspor PDF tidak memuat bagian CR-05 (F-05)
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cr05-'));
const [pdf] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: 'Export PDF' }).click()]);
const pdfPath = path.join(dir, pdf.suggestedFilename()); await pdf.saveAs(pdfPath);
const pdfText = fs.readFileSync(pdfPath, 'latin1');
check('ekspor PDF tab Operasional tanpa bagian CR-05', pdfText.startsWith('%PDF') && !pdfText.includes('Estimasi Biaya Bahan') && !pdfText.includes('Total estimasi biaya bahan') && !pdfText.includes('Belum dapat dihitung'));

await p.getByRole('button', { name: 'Kembali ke hari ini' }).click(); await wait(1500);
check('kembali ke hari ini', (await dateInput().inputValue()) === ids.today && flat(await panel().innerText()).includes('(hari ini, WIB)'));
await dateInput().fill('2000-01-01'); await wait(1500);
check('tanggal tanpa WO → empty state (K3-04)', flat(await result().innerText()).includes('Tidak ada Work Order pada tanggal tersebut.'));
await shot('cr05-biaya-bahan-kosong', panel());

// ── 5. Mode API: skeleton & error state
if (API) {
  await p.route('**/api/admin/reports/material-costs**', (r) => r.abort());
  await dateInput().fill('2000-01-02'); await wait(1500);
  check('permintaan gagal → error state + "Coba lagi"', await p.getByRole('button', { name: 'Coba lagi' }).last().isVisible());
  await shot('cr05-biaya-bahan-error', panel());
  await p.unroute('**/api/admin/reports/material-costs**');
  await p.getByRole('button', { name: 'Coba lagi' }).last().click(); await wait(1500);
  check('"Coba lagi" memuat ulang → empty state', flat(await result().innerText()).includes('Tidak ada Work Order pada tanggal tersebut.'));
  // Tunda respons 2,5 s; unroute baru setelah permintaan tertunda diteruskan (hindari "Route is already handled")
  let released;
  const delayed = new Promise((resolve) => { released = resolve; });
  await p.route('**/api/admin/reports/material-costs**', async (r) => {
    await new Promise((s) => setTimeout(s, 2500));
    // Mode dev dapat mengirim dua permintaan; yang tertunda saat unroute sudah ditangani → abaikan galat itu saja
    try { await r.continue(); } catch { /* sudah ditangani setelah unroute */ } finally { released(); }
  });
  await p.reload(); await wait(1200);
  check('skeleton saat memuat', await p.locator('[aria-label="Memuat estimasi biaya bahan"]').isVisible());
  await delayed; await p.unroute('**/api/admin/reports/material-costs**'); await wait(1500);
  check('setelah dimuat: data tampil (skeleton hilang)', (await p.locator('[aria-label="Memuat estimasi biaya bahan"]').count()) === 0 && await result().isVisible());
}
} catch (e) {
  check('langkah uji selesai tanpa exception', false, e.message.split('\n')[0]);
  await p.unrouteAll({ behavior: 'ignoreErrors' }).catch(() => {});
}

// ── 7. Pembersihan
const cleaned = await p.evaluate(async (x) => {
  const uuid = () => crypto.randomUUID();
  const Wo = await import('/src/services/workOrderService.js');
  const R = await import('/src/services/recipeService.js');
  for (const wo of [x.wo, x.bare?.wo].filter(Boolean)) await Wo.changeWorkOrderStatus(wo.id, { from: 'draft', to: 'dibatalkan' }, uuid());
  await R.saveProductRecipe(x.croissant, x.original);
  const after = (await R.getProductRecipe(x.croissant)).items.map((i) => ({ material_id: String(i.material_id), qty_per_unit: String(i.qty_per_unit) }));
  return JSON.stringify(after) === JSON.stringify(x.original);
}, ids);
check('pembersihan: WO uji dibatalkan & resep produk kembali seperti semula', cleaned);

console.log(res.map((r) => r[1]).join('\n'));
console.log(`\n${res.filter((r) => r[0]).length}/${res.length} lulus`);
console.log('errors:', errors.length ? errors.join('\n') : 'none');
await b.close();
process.exit(res.some((r) => !r[0]) || errors.length ? 1 : 0);
