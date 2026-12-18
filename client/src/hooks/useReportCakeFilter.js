// hooks/useReportCakeFilter.js
// CR-05 · FR-48 · BR-37 · AD-08 tab Penjualan (Step 6.11 CP2) — filter jenis cake: kriteria di URL (?kategori=, ?cari=),
// teks ketik ditunda (useDebounce), daftar kategori (GET /api/categories), dan QUERY KEDUA getSalesReport khusus
// bestSellers & productFilter yang hanya berjalan saat filter aktif. Query utama laporan (KPI, grafik, pembayaran,
// pickup/delivery, transaksi, ekspor) tidak pernah menerima filter ini.

import { useEffect, useState } from 'react';
import useDebounce from './useDebounce';
import useServiceQuery from './useServiceQuery';
import { getCategories } from '../services/productService';
import { getSalesReport } from '../services/reportService';
import { REPORT_CAKE_SEARCH_DEBOUNCE_MS } from '../constants/report';
import { readCakeFilter, isCakeFilterActive, toCakeFilterQuery, withCakeFilter } from '../utils/reportCakeFilter';

/**
 * @param {URLSearchParams} params
 * @param {Function} setParams — dari useSearchParams
 * @param {{period, from?, to?}} periodFilter
 * @param {boolean} enabled — false di tab Operasional (tanpa permintaan kategori/best seller)
 */
export default function useReportCakeFilter(params, setParams, periodFilter, enabled) {
  const cake = readCakeFilter(params);
  const active = enabled && isCakeFilterActive(cake);
  const [searchText, setSearchText] = useState(cake.search);
  const debounced = useDebounce(searchText, REPORT_CAKE_SEARCH_DEBOUNCE_MS);

  // URL → kotak cari bila ?cari= berubah DARI LUAR (mis. menu "Laporan" di sidebar membuka /admin/laporan tanpa parameter).
  // Perubahan dari tulisan hook sendiri dikenali karena sama dengan nilai tunda terakhir → kotak tidak ditimpa saat pengguna
  // masih mengetik. Disesuaikan saat render (pola React "menyesuaikan state saat prop berubah"), tanpa efek tambahan.
  const [seenUrlSearch, setSeenUrlSearch] = useState(cake.search);
  if (cake.search !== seenUrlSearch) {
    setSeenUrlSearch(cake.search);
    if (cake.search !== debounced.trim() && cake.search !== searchText.trim()) setSearchText(cake.search);
  }

  // Teks ketik → URL setelah berhenti mengetik. Hanya saat nilai tunda sudah sama dengan isi kotak, agar nilai lama
  // tidak menimpa hasil Reset.
  useEffect(() => {
    if (debounced !== searchText || debounced.trim() === cake.search) return;
    setParams((prev) => withCakeFilter(prev, { search: debounced }), { replace: true });
  }, [debounced, searchText, cake.search, setParams]);

  const categories = useServiceQuery(() => (enabled ? getCategories() : Promise.resolve(null)), [enabled]);
  const query = toCakeFilterQuery(periodFilter, cake);
  const best = useServiceQuery(() => (active ? getSalesReport(query) : Promise.resolve(null)), [query, active]);

  return {
    active,
    categoryId: cake.categoryId,
    searchText,
    setSearchText,
    setCategory: (categoryId) => setParams((prev) => withCakeFilter(prev, { categoryId }), { replace: true }),
    reset: () => {
      setSearchText('');
      setParams((prev) => withCakeFilter(prev, { categoryId: '', search: '' }), { replace: true });
    },
    categories: { data: categories.data ?? [], error: categories.error },
    best: {
      data: active && best.data && 'bestSellers' in best.data ? best.data : null,
      error: active ? best.error : null,
      loading: active && best.loading,
      reload: best.reload,
    },
  };
}
