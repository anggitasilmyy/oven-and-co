// utils/reportCakeFilter.js
// CR-05 · FR-48 · FR-49 · BR-37 · BR-38 · AD-08 tab Penjualan (Step 6.11 CP2) — fungsi murni UI laporan penjualan:
// kriteria filter jenis cake dari URL (?kategori=, ?cari=) → query `category_id`/`q` untuk query KEDUA (khusus bestSellers),
// pembaruan URL yang mempertahankan parameter lain, dan penggabungan paymentMethodShares (semua metode, OVO 0) dengan
// omzet & kelompok dari paymentMethods yang sudah ada. Validasi & pencocokan tetap di server / mock CP1 (tidak diduplikasi).

import { REPORT_CAKE_FILTER_PARAM } from '../constants/report';

/**
 * @param {URLSearchParams} params
 * @returns {{categoryId: string, search: string}} — '' = tidak diisi
 */
export function readCakeFilter(params) {
  return {
    categoryId: params.get(REPORT_CAKE_FILTER_PARAM.CATEGORY) ?? '',
    search: params.get(REPORT_CAKE_FILTER_PARAM.SEARCH) ?? '',
  };
}

/** Filter aktif bila salah satu kriteria terisi (teks dinilai setelah trim, sama dengan server) */
export function isCakeFilterActive(cake) {
  return Boolean(cake.categoryId) || Boolean(cake.search.trim());
}

/**
 * Filter periode + kriteria jenis cake → argumen getSalesReport untuk query best seller. Kriteria kosong tidak dikirim.
 * @param {{period, from?, to?}} periodFilter
 * @param {{categoryId: string, search: string}} cake
 */
export function toCakeFilterQuery(periodFilter, cake) {
  const q = cake.search.trim();
  return { ...periodFilter, ...(cake.categoryId ? { category_id: cake.categoryId } : {}), ...(q ? { q } : {}) };
}

/**
 * URL baru dengan satu kriteria diubah; parameter lain (periode, tab, kriteria lain) dipertahankan.
 * @param {URLSearchParams} params
 * @param {{categoryId?: string, search?: string}} change — '' menghapus parameter
 * @returns {URLSearchParams}
 */
export function withCakeFilter(params, change) {
  const next = new URLSearchParams(params);
  const set = (key, value) => (value ? next.set(key, value) : next.delete(key));
  if ('categoryId' in change) set(REPORT_CAKE_FILTER_PARAM.CATEGORY, change.categoryId);
  if ('search' in change) set(REPORT_CAKE_FILTER_PARAM.SEARCH, change.search.trim());
  return next;
}

/** Kriteria jenis cake yang ada di URL, untuk disalin saat periode/tab berganti */
export function cakeFilterParams(params) {
  const cake = readCakeFilter(params);
  return {
    ...(cake.categoryId ? { [REPORT_CAKE_FILTER_PARAM.CATEGORY]: cake.categoryId } : {}),
    ...(cake.search ? { [REPORT_CAKE_FILTER_PARAM.SEARCH]: cake.search } : {}),
  };
}

/**
 * Baris legenda Metode Pembayaran: urutan & persentase dari paymentMethodShares (semua metode payment_methods, termasuk
 * yang 0 transaksi seperti OVO), omzet & kelompok warna dari paymentMethods (metode 0 transaksi → omzet 0, tanpa kelompok).
 * @param {Array<{method_code, name, method_group, transactions, revenue}>} methods
 * @param {Array<{method_code, name, transactions, transaction_share}>} shares
 */
export function mergePaymentShares(methods, shares) {
  const byCode = new Map(methods.map((m) => [m.method_code, m]));
  return shares.map((s) => ({
    method_code: s.method_code,
    name: s.name,
    method_group: byCode.get(s.method_code)?.method_group ?? null,
    transactions: s.transactions,
    revenue: byCode.get(s.method_code)?.revenue ?? 0,
    transaction_share: s.transaction_share,
  }));
}
