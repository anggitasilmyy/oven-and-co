// components/admin/ReportCakeFilter.jsx
// CR-05 · FR-48 · UC-39 · BR-37 · AD-08 tab Penjualan (Step 6.11 CP2) — satu filter jenis cake, dua cara: pilih kategori
// (dropdown, data `categories`) atau ketik nama produk/jenis cake; dapat bersama; Reset mengosongkan keduanya. Pola
// OrderFilters (kotak cari + <select>). Keterangan cakupan F-04 selalu tampil.

import { useId } from 'react';
import { Info, Search, X } from 'lucide-react';
import Button from '../ui/Button';
import { fieldClass } from './fieldClass';
import { REPORT_CAKE_FILTER_SCOPE_TEXT, REPORT_PRODUCT_SEARCH_MAX } from '../../constants/report';

/**
 * @param {{categories: Array<{category_id, name}>, categoriesError: Error|null, categoryId: string, searchText: string,
 *   active: boolean, onCategoryChange: Function, onSearchChange: Function, onReset: Function}} props
 */
export default function ReportCakeFilter({
  categories, categoriesError, categoryId, searchText, active, onCategoryChange, onSearchChange, onReset,
}) {
  const id = useId();
  return (
    <div className="space-y-3 rounded-xl bg-cream/70 p-3 md:p-4">
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto] sm:items-end">
        <label htmlFor={`${id}-category`} className="space-y-1 text-xs font-semibold text-cocoa-muted">
          <span>Kategori</span>
          <select
            id={`${id}-category`}
            className={fieldClass()}
            value={categoryId}
            disabled={Boolean(categoriesError)}
            onChange={(e) => onCategoryChange(e.target.value)}
          >
            <option value="">{categoriesError ? 'Kategori gagal dimuat' : 'Semua kategori'}</option>
            {categories.map((c) => <option key={c.category_id} value={String(c.category_id)}>{c.name}</option>)}
          </select>
        </label>
        <label htmlFor={`${id}-search`} className="space-y-1 text-xs font-semibold text-cocoa-muted">
          <span>Cari nama produk atau jenis cake</span>
          <span className="relative block">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-cocoa/50" aria-hidden="true" />
            <input
              id={`${id}-search`}
              type="search"
              className={`${fieldClass()} pl-10`}
              placeholder="mis. Brownies"
              maxLength={REPORT_PRODUCT_SEARCH_MAX}
              autoComplete="off"
              value={searchText}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </span>
        </label>
        <Button variant="ghost" size="sm" onClick={onReset} disabled={!active && !searchText} className="!h-12"
          leftIcon={<X size={16} aria-hidden="true" />}>
          Reset
        </Button>
      </div>
      <p className="flex gap-2 text-xs leading-relaxed text-cocoa-muted">
        <Info size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
        <span>{REPORT_CAKE_FILTER_SCOPE_TEXT}</span>
      </p>
    </div>
  );
}
