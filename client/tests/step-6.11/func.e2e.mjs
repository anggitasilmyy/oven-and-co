// Uji CR-05 CP2 · FR-48 · FR-49 · BR-37 · BR-38 · AC-48.1 – AC-48.3 · AC-49.1 · AC-49.2 · AC-NF · AD-08 tab Penjualan di
// peramban, mode mock atau API:
// 1. Filter jenis cake: pilih kategori, ketik teks, keduanya bersama, Reset; hasil = getSalesReport dengan kriteria sama.
// 2. Strategi dua query: KPI, grafik, metode pembayaran, pickup/delivery, transaksi tidak berubah saat filter dipakai; di mode
//    API query utama tidak pernah membawa category_id/q dan /reports/operations tidak menerima filter.
// 3. OVO terlihat (walau 0) + persentase; pickup + delivery = Jumlah Transaksi.
// 4. Ekspor Excel/PDF saat filter aktif tetap berisi Produk Terlaris TANPA filter (F-05).
// 5. URL ?kategori/?cari bertahan saat refresh, ganti periode, dan ganti tab; error filter hanya di panel; tanpa overflow.
// Jalankan: BASE=http://localhost:5173 WIDTH=1440 node tests/step-6.11/func.e2e.mjs   (mode API: BASE=http://localhost:5174)
// Opsional SHOTS=<folder> untuk menyimpan screenshot.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const require = createRequire(import.meta.url);
let playwright;
try { playwright = require('playwright'); } catch { playwright = require('/opt/node-tools/node_modules/playwright/index.js'); }
const B = process.env.BASE ?? 'http://localhost:5173';
const W = Number(process.env.WIDTH ?? 1440);
const SHOTS = process.env.SHOTS;
const res = []; const errors = []; const salesUrls = []; const opsUrls = [];
const check = (n, ok, x = '') => res.push([ok, `${ok ? '✓' : '✗'} [${W}] ${n}${ok ? '' : ` — ${x}`}`]);

const b = await playwright.chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const c = await b.newContext({ viewport: { width: W, height: 900 }, timezoneId: 'Asia/Jakarta', acceptDownloads: true });
await c.addInitScript(() => localStorage.setItem('ovenco_onboarding_done', '1'));
const p = await c.newPage();
p.on('pageerror', (e) => errors.push(e.message));
p.on('console', (m) => m.type() === 'error' && !/status of 40[0349]/.test(m.text()) && errors.push(m.text()));
p.on('request', (r) => {
  if (r.url().includes('/admin/reports/sales')) salesUrls.push(r.url());
  if (r.url().includes('/admin/reports/operations')) opsUrls.push(r.url());
});
const wait = (ms) => p.waitForTimeout(ms);
const noOverflow = () => p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
const shot = async (name) => SHOTS && p.screenshot({ path: path.join(SHOTS, `${name}-${W}.png`), fullPage: true });
const svc = (filter) => p.evaluate(async (f) => (await import('/src/services/reportService.js')).getSalesReport(f), filter);
const names = (list) => list.map((x) => x.name);
const bestPanel = () => p.locator('section', { has: p.getByRole('heading', { name: 'Produk Terlaris' }) });
const shownBest = async () => (await bestPanel().locator('ol li p.font-medium').allInnerTexts()).map((t) => t.trim());
// Isi tab Penjualan TANPA panel Produk Terlaris (KPI, grafik, metode, pickup/delivery, transaksi)
// Kursor dipindah dulu agar tooltip grafik (Recharts) dari klik sebelumnya tidak ikut terbaca
const restText = async () => { await p.mouse.move(0, 0); await wait(150); return p.evaluate(() => {
  const panel = document.querySelector('[role="tabpanel"]').cloneNode(true);
  [...panel.querySelectorAll('section')].find((s) => s.querySelector('h2')?.textContent === 'Produk Terlaris')?.remove();
  return panel.textContent.replace(/\s+/g, ' ');
}); };
const category = () => p.getByLabel('Kategori');
const search = () => p.getByLabel('Cari nama produk atau jenis cake');
const settle = () => wait(1400); // debounce 300 ms + muat
const diffAt = (a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i += 1; return i === a.length && a.length === b.length ? '' : `…${a.slice(Math.max(0, i - 60), i + 60)} ≠ …${b.slice(Math.max(0, i - 60), i + 60)}`; };

await p.goto(`${B}/admin/login`); await wait(500);
await p.fill('#admin-login-identifier', 'owner@demo.com'); await p.fill('#admin-login-password', 'demo1234');
await p.click('#admin-login-submit-btn'); await wait(1200);

// Periode Rentang 92 hari agar ada data penjualan di kedua mode
const today = (await svc({ period: 'harian' })).todayKey;
const fromDate = new Date(`${today}T00:00:00Z`); fromDate.setUTCDate(fromDate.getUTCDate() - 91);
const PERIOD = { period: 'rentang', from: fromDate.toISOString().slice(0, 10), to: today };
const PERIOD_QS = `periode=rentang&dari=${PERIOD.from}&sampai=${PERIOD.to}`;
const main = await svc(PERIOD);
const categories = await p.evaluate(async () => (await import('/src/services/productService.js')).getCategories());

// Kategori yang punya penjualan & hasilnya berbeda dari tanpa filter
let pick = null; let pickReport = null;
for (const cat of categories) {
  const r = await svc({ ...PERIOD, category_id: String(cat.category_id) });
  if (r.bestSellers.length && JSON.stringify(names(r.bestSellers)) !== JSON.stringify(names(main.bestSellers))) { pick = cat; pickReport = r; break; }
}
check('data uji: ada transaksi & kategori dengan best seller berbeda', main.kpi.transactions > 0 && pick, JSON.stringify(main.kpi));

await p.goto(`${B}/admin/laporan?${PERIOD_QS}`); await wait(1800);
const rest0 = await restText();
check('panel filter: dropdown kategori dari database + kotak ketik + Reset berlabel',
  (await category().locator('option').count()) === categories.length + 1
  && (await search().count()) === 1 && (await bestPanel().getByRole('button', { name: 'Reset' }).isDisabled()));
check('keterangan cakupan tampil kata per kata', (await bestPanel().innerText()).replace(/\s+/g, ' ').includes(
  'Filter jenis cake hanya menyaring Produk Terlaris. Ringkasan, metode pembayaran, pickup/delivery, dan transaksi tetap menghitung seluruh transaksi pada periode ini.'));
check('tanpa filter: Produk Terlaris = bestSellers query utama', JSON.stringify(await shownBest()) === JSON.stringify(names(main.bestSellers)));

// ── Metode pembayaran & pickup/delivery (query utama)
const legend = (await p.getByRole('list', { name: 'Transaksi per metode pembayaran' }).innerText()).replace(/\s+/g, ' ');
check('OVO terlihat di Metode Pembayaran + semua metode paymentMethodShares', main.paymentMethodShares.every((m) => legend.includes(m.name)) && legend.includes('OVO'), legend);
const fmtShare = (v) => (v === null ? '–' : `${v.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`);
check('persentase metode = transaction_share backend (1 desimal)', main.paymentMethodShares.every((m) => legend.includes(fmtShare(m.transaction_share))), legend);
const ful = (await p.getByRole('list', { name: 'Transaksi per jenis pengambilan' }).innerText()).replace(/\s+/g, ' ');
const { pickup, delivery } = main.fulfillmentShares;
check('Pickup & Delivery: jumlah + persentase backend; pickup + delivery = Jumlah Transaksi',
  pickup.transactions + delivery.transactions === main.kpi.transactions
  && ful.includes(fmtShare(pickup.transaction_share)) && ful.includes(fmtShare(delivery.transaction_share))
  && ful.includes('Pickup') && ful.includes('Delivery'), ful);
await shot('01-tanpa-filter');

// ── 1. Pilih kategori
const mainSalesCount = salesUrls.length;
await category().selectOption(String(pick.category_id)); await settle();
check('pilih kategori → URL ?kategori=', new URL(p.url()).searchParams.get('kategori') === String(pick.category_id), p.url());
check('pilih kategori → Produk Terlaris = API/mock dengan category_id', JSON.stringify(await shownBest()) === JSON.stringify(names(pickReport.bestSellers)), JSON.stringify(await shownBest()));
check('KPI, grafik, metode, pickup/delivery, transaksi tidak berubah (kategori)', (await restText()) === rest0);
await shot('02-filter-kategori');

// ── 2. Kategori + ketik bersama (keduanya harus cocok)
const word = pickReport.bestSellers[0].name.split(' ').find((w) => w.length >= 4) ?? pickReport.bestSellers[0].name;
await search().fill(word.toLowerCase()); await settle();
const both = await svc({ ...PERIOD, category_id: String(pick.category_id), q: word.toLowerCase() });
check('kategori + teks → hasil = API/mock dengan keduanya (huruf kecil, AC-48.3)', JSON.stringify(await shownBest()) === JSON.stringify(names(both.bestSellers)) && both.bestSellers.length > 0, JSON.stringify(await shownBest()));
check('URL menyimpan ?kategori & ?cari', new URL(p.url()).searchParams.get('cari') === word.toLowerCase(), p.url());

// ── 3. Ekspor saat filter aktif tetap tanpa filter (F-05)
const outside = names(main.bestSellers).find((n) => !names(both.bestSellers).includes(n));
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cr05-'));
const [pdf] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: 'Export PDF' }).click()]);
const pdfPath = path.join(dir, pdf.suggestedFilename()); await pdf.saveAs(pdfPath);
const pdfText = fs.readFileSync(pdfPath, 'latin1');
check('Export PDF saat filter aktif: memuat best seller TANPA filter', Boolean(outside) && pdfText.includes(outside), outside);
const [xlsx] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: 'Export Excel' }).click()]);
const xlsxPath = path.join(dir, xlsx.suggestedFilename()); await xlsx.saveAs(xlsxPath);
try {
  const xml = execFileSync('unzip', ['-p', xlsxPath]).toString();
  check('Export Excel saat filter aktif: memuat best seller TANPA filter', xml.includes(outside), outside);
} catch (e) { check('Export Excel saat filter aktif', false, e.message); }
const tables = await p.evaluate(async (r) => (await import('/src/utils/reportExport.js')).buildReportExportTables(r), main);
check('nama file & isi ekspor = query utama (format lama)', /^laporan-penjualan-oven-and-co_/.test(xlsx.suggestedFilename())
  && JSON.stringify(tables.find((t) => t.title === 'Produk Terlaris').rows.map((r) => r[1])) === JSON.stringify(names(main.bestSellers)));

// ── 4. URL bertahan: refresh, ganti periode, ganti tab
await p.reload(); await wait(2000);
check('refresh: dropdown & kotak ketik terisi dari URL, hasil tetap terfilter',
  (await category().inputValue()) === String(pick.category_id) && (await search().inputValue()) === word.toLowerCase()
  && JSON.stringify(await shownBest()) === JSON.stringify(names(both.bestSellers)));
check('refresh: KPI dkk. tetap tanpa filter', (await restText()) === rest0);
await p.getByRole('button', { name: 'Bulanan' }).first().click(); await wait(1500);
check('ganti periode: ?kategori & ?cari dipertahankan', p.url().includes('periode=bulanan') && p.url().includes(`kategori=${pick.category_id}`) && p.url().includes('cari='), p.url());
await p.getByRole('tab', { name: 'Operasional' }).click(); await wait(1800);
check('ganti tab Operasional: kriteria tetap di URL', p.url().includes('tab=operasional') && p.url().includes(`kategori=${pick.category_id}`), p.url());
check('/reports/operations tidak menerima category_id/q', opsUrls.every((u) => !/[?&](category_id|q)=/.test(u)), opsUrls.join(' '));
await p.getByRole('tab', { name: 'Penjualan' }).click(); await wait(1800);
check('kembali ke Penjualan: filter masih aktif', (await category().inputValue()) === String(pick.category_id), p.url());
if (B.includes('5174') || salesUrls.length) {
  const mainCalls = salesUrls.filter((u) => !/[?&](category_id|q)=/.test(u));
  const filteredCalls = salesUrls.slice(mainSalesCount).filter((u) => /[?&](category_id|q)=/.test(u));
  check('mode API: query utama tidak pernah membawa filter; query kedua membawa filter',
    mainCalls.length >= 1 && filteredCalls.length >= 1 && mainCalls.every((u) => !u.includes('category_id')), `${mainCalls.length}/${filteredCalls.length}`);
}

// ── 5. Ketik saja (tanpa kategori) & Reset
await p.goto(`${B}/admin/laporan?${PERIOD_QS}`); await wait(1800);
await search().fill(pick.name); await settle();
const byText = await svc({ ...PERIOD, q: pick.name });
check('ketik nama kategori → hasil = API/mock dengan q (cocok nama produk/kategori)', JSON.stringify(await shownBest()) === JSON.stringify(names(byText.bestSellers)), JSON.stringify(await shownBest()));
check('KPI dkk. tidak berubah (ketik)', (await restText()) === rest0);
await bestPanel().getByRole('button', { name: 'Reset' }).click(); await settle();
check('Reset → URL tanpa kriteria, kotak kosong, hasil = tanpa filter',
  !/[?&](kategori|cari)=/.test(p.url()) && (await search().inputValue()) === '' && (await category().inputValue()) === ''
  && JSON.stringify(await shownBest()) === JSON.stringify(names(main.bestSellers)), p.url());

// ── 6. Empty state & error filter hanya di panel
await search().fill('zzzz-tidak-ada'); await settle();
check('filter tanpa hasil → empty state CR-05 §5.2', (await bestPanel().innerText()).includes('Belum ada penjualan untuk jenis cake ini pada periode ini.'));
await shot('03-filter-kosong');
await p.goto(`${B}/admin/laporan?${PERIOD_QS}&kategori=999999`); await wait(2000);
const restErr = await restText();
check('kategori tidak ada → pesan 400 di panel, bagian lain tetap tampil', (await bestPanel().innerText()).includes('Kategori tidak ditemukan.') && restErr === rest0, diffAt(restErr, rest0));
await bestPanel().getByRole('button', { name: 'Reset filter' }).click(); await settle();
check('Reset filter dari error → hasil tanpa filter', !p.url().includes('kategori=') && JSON.stringify(await shownBest()) === JSON.stringify(names(main.bestSellers)));
check('tanpa overflow horizontal', await noOverflow());

// ── 7. URL berubah dari luar: menu "Laporan" di sidebar (/admin/laporan tanpa parameter) mengosongkan kotak cari
await p.goto(`${B}/admin/laporan?periode=bulanan&cari=roll`); await wait(1800);
check('?cari=roll → kotak cari berisi "roll"', (await search().inputValue()) === 'roll', await search().inputValue());
if (await p.getByRole('button', { name: 'Buka menu' }).isVisible()) { await p.getByRole('button', { name: 'Buka menu' }).click(); await wait(400); }
await p.getByRole('navigation', { name: 'Menu admin' }).getByRole('link', { name: 'Laporan' }).click(); await settle();
check('klik menu Laporan → ?cari terhapus (tidak ditulis ulang) & kotak cari kosong',
  !new URL(p.url()).searchParams.has('cari') && (await search().inputValue()) === '', `${p.url()} | "${await search().inputValue()}"`);
check('setelah klik menu: Produk Terlaris kembali tanpa filter (periode default)', JSON.stringify(await shownBest())
  === JSON.stringify(names((await svc({ period: 'mingguan' })).bestSellers)));

// ── Dashboard AD-02 tetap (BestSellersPanel dipakai ulang tanpa perubahan)
await p.goto(`${B}/admin`); await wait(1800);
const dash = (await p.locator('main').innerText()).replace(/\s+/g, ' ');
check('Dashboard AD-02 tampil tanpa filter jenis cake', dash.includes('Produk Terlaris') && !dash.includes('Filter jenis cake') && (await noOverflow()), dash.slice(0, 200));

console.log(res.map((r) => r[1]).join('\n'));
console.log(`\n${res.filter((r) => r[0]).length}/${res.length} lulus`);
console.log('errors:', errors.length ? errors.join('\n') : 'none');
await b.close();
process.exit(res.some((r) => !r[0]) || errors.length ? 1 : 0);
