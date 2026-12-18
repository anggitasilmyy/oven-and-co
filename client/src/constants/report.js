// constants/report.js
// FR-33 · UC-27 · UC-28 · AD-08 Laporan Penjualan — periode laporan & batas tampilan
// Periode mengikuti A-08 (harian/mingguan/bulanan) + rentang khusus (UI/UX Spec Batch 7).

import { CHART_COLOR } from './chartColors';

/** Kunci periode (disimpan di URL ?periode=) */
export const REPORT_PERIOD = {
  HARIAN: 'harian',
  MINGGUAN: 'mingguan',
  BULANAN: 'bulanan',
  RENTANG: 'rentang',
};

/**
 * Definisi periode (asumsi prototype — dokumen tidak merinci batasnya):
 * Harian = hari ini · Mingguan = 7 hari terakhir (sama dengan grafik Dashboard) · Bulanan = bulan kalender berjalan
 * s.d. hari ini · Rentang = tanggal mulai–selesai pilihan Owner (maks. REPORT_MAX_RANGE_DAYS, tidak melewati hari ini).
 */
export const REPORT_PERIOD_OPTIONS = [
  { key: REPORT_PERIOD.HARIAN, label: 'Harian' },
  { key: REPORT_PERIOD.MINGGUAN, label: 'Mingguan' },
  { key: REPORT_PERIOD.BULANAN, label: 'Bulanan' },
  { key: REPORT_PERIOD.RENTANG, label: 'Rentang' },
];

export const REPORT_WEEK_DAYS = 7;
/** Asumsi prototype: rentang khusus maks. 92 hari (± satu kuartal) agar grafik per hari tetap terbaca */
export const REPORT_MAX_RANGE_DAYS = 92;

/** Jumlah produk terlaris di laporan */
export const REPORT_BEST_SELLER_LIMIT = 5;

/** Baris per halaman tabel transaksi */
export const REPORT_TRANSACTIONS_PAGE_SIZE = 10;

/** Warna donut metode bayar per kelompok (payment_methods.method_group) — palet brand */
export const PAYMENT_GROUP_CHART_COLOR = {
  qris: CHART_COLOR.primary,
  ewallet: CHART_COLOR.caramel,
  va: CHART_COLOR.cocoa,
  store: CHART_COLOR.sageDark,
};

/** Format ekspor (FR-33: Excel/PDF) */
export const REPORT_EXPORT = { EXCEL: 'excel', PDF: 'pdf' };
export const REPORT_FILE_PREFIX = 'laporan-penjualan-oven-and-co';

// CR-04c · FR-47 · BR-33 · AD-08 tab Operasional (Draft 0.8.3 §3 aturan 6, §9) — nilai sama dengan server
// utils/businessConstants.js (uji silang tests/vitest/operationsReport.test.mjs)
export const REPORT_TAB = Object.freeze({ PENJUALAN: 'penjualan', OPERASIONAL: 'operasional' });
export const REPORT_TABS = Object.freeze([
  { key: REPORT_TAB.PENJUALAN, label: 'Penjualan' },
  { key: REPORT_TAB.OPERASIONAL, label: 'Operasional' },
]);
export const REPORT_QTY_LIMIT_MILLI = 999999999999999n;
export const REPORT_RUPIAH_LIMIT_CENTS = 999999999999999n;
export const REPORT_ERROR_CODE = Object.freeze({ REPORT_AGGREGATE_LIMIT: 'REPORT_AGGREGATE_LIMIT' });
export const REPORT_AGGREGATE_LIMIT_TEXT = 'Total laporan melebihi batas sistem. Persempit periode laporan.';
export const REPORT_MOVEMENT_TYPES = Object.freeze(['saldo_awal', 'stok_masuk', 'pembalik_stok_masuk', 'koreksi_stok_masuk', 'stock_opname',
  'penerimaan', 'pembalik_penerimaan', 'koreksi_penerimaan', 'pengeluaran_produksi', 'pembalik_pengeluaran', 'koreksi_pengeluaran']);
export const REPORT_ISSUE_MOVEMENT_TYPES = Object.freeze(['pengeluaran_produksi', 'pembalik_pengeluaran', 'koreksi_pengeluaran']);
export const REPORT_RECEIPT_MOVEMENT_TYPES = Object.freeze(['penerimaan', 'pembalik_penerimaan', 'koreksi_penerimaan']);
export const OPERATIONS_FILE_PREFIX = 'laporan-operasional-oven-and-co';

// CR-05 · FR-48 · BR-37 · AD-08 tab Penjualan — filter jenis cake; nilai sama dengan server utils/businessConstants.js
// (uji silang tests/vitest/salesInsight.test.mjs)
export const REPORT_PRODUCT_SEARCH_MAX = 50;
export const REPORT_CATEGORY_ID_MAX = 2147483647;
export const REPORT_FILTER_ERROR_TEXT = Object.freeze({
  CATEGORY_INVALID: 'Kategori tidak valid.',
  CATEGORY_NOT_FOUND: 'Kategori tidak ditemukan.',
  SEARCH_INVALID: 'Kata kunci tidak valid.',
  SEARCH_TOO_LONG: `Kata kunci maksimal ${REPORT_PRODUCT_SEARCH_MAX} karakter.`,
});

// CR-05 · FR-50 · BR-39 · AD-08 tab Operasional — kebutuhan & estimasi biaya bahan harian (Step 6.11 CP3; keputusan K3-01 –
// K3-05). Nilai sama dengan server utils/businessConstants.js (uji silang tests/vitest/materialCost.test.mjs).
export const MATERIAL_COST_MAX_AHEAD_DAYS = 29;
export const MATERIAL_COST_DATE_ERROR_TEXT = Object.freeze({ INVALID: 'Tanggal tidak valid.', OUT_OF_RANGE: 'Tanggal di luar rentang.' });
export const MATERIAL_COST_WO_STATUSES = Object.freeze(['draft', 'diproses', 'selesai']);
export const MATERIAL_COST_PRICE_PO_STATUSES = Object.freeze(['dipesan', 'diterima_sebagian', 'diterima']);
export const MATERIAL_COST_RECIPE_SOURCE = Object.freeze({ SNAPSHOT: 'snapshot', CURRENT: 'current' });
export const MATERIAL_COST_STATUS = Object.freeze({ DIHITUNG: 'dihitung', BELUM_DAPAT_DIHITUNG: 'belum_dapat_dihitung' });

// CR-05 · FR-50 · AD-08 tab Operasional (Step 6.11 CP4) — teks UI bagian "Kebutuhan & Estimasi Biaya Bahan Harian". Keterangan
// wajib disalin kata per kata dari dokumen CR-05 §5.5; label "Belum dapat dihitung", "Belum lengkap — …", "resep saat ini" (§5.5);
// empty state tanggal tanpa WO (keputusan K3-04).
export const MATERIAL_COST_TITLE = 'Kebutuhan & Estimasi Biaya Bahan Harian';
export const MATERIAL_COST_NOTE = 'Estimasi kebutuhan dan biaya bahan untuk satu hari, dihitung dari Work Order tanggal ini '
  + '(kecuali yang dibatalkan) dikali resep, dan harga satuan dari purchase order terakhir yang sudah dipesan sebelum atau pada '
  + 'tanggal ini (PO Draft dan Dibatalkan tidak dipakai). Bahan tanpa harga pembelian ditandai belum dapat dihitung. Angka ini '
  + 'estimasi, bukan HPP, biaya aktual, atau catatan keuangan.';
export const MATERIAL_COST_INCOMPLETE_TEXT = 'Belum lengkap — ada bahan yang belum dapat dihitung';
export const MATERIAL_COST_NO_WORK_ORDER_TEXT = 'Tidak ada Work Order pada tanggal tersebut.'; // rumusan K3-04 (rekaman persetujuan §3a)
export const MATERIAL_COST_STATUS_LABEL = Object.freeze({ dihitung: 'Dihitung', belum_dapat_dihitung: 'Belum dapat dihitung' });
export const MATERIAL_COST_RECIPE_SOURCE_LABEL = Object.freeze({ snapshot: 'Snapshot saat dimulai', current: 'Resep saat ini' });

// CR-05 · FR-48 · FR-49 · AD-08 tab Penjualan (Step 6.11 CP2) — UI filter jenis cake & persentase. Kriteria filter disimpan
// di URL (?kategori=, ?cari=; CR-05 §5.1); teks keterangan kata per kata dari dokumen CR-05 §5.1 – §5.4.
export const REPORT_CAKE_FILTER_PARAM = Object.freeze({ CATEGORY: 'kategori', SEARCH: 'cari' });
export const REPORT_CAKE_SEARCH_DEBOUNCE_MS = 300;
export const REPORT_CAKE_FILTER_SCOPE_TEXT = 'Filter jenis cake hanya menyaring Produk Terlaris. Ringkasan, metode pembayaran, '
  + 'pickup/delivery, dan transaksi tetap menghitung seluruh transaksi pada periode ini.';
export const REPORT_CAKE_FILTER_EMPTY_TEXT = 'Belum ada penjualan untuk jenis cake ini pada periode ini.';
export const REPORT_SHARE_ROUNDING_NOTE = 'Persentase dari jumlah transaksi; total bisa tidak tepat 100% karena pembulatan.';
