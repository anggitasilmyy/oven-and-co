// components/admin/ReportBestSellersPanel.jsx
// CR-05 · FR-48 · BR-38 · AD-08 tab Penjualan (Step 6.11 CP2) — panel Produk Terlaris dengan filter jenis cake. Tanpa
// filter: bestSellers query utama (sama dengan sebelum CR-05). Filter aktif: bestSellers query kedua (useReportCakeFilter);
// hanya panel ini yang memuat ulang / menampilkan error, bagian laporan lain tidak terpengaruh.

import DashboardPanel from './DashboardPanel';
import BestSellersPanel from './BestSellersPanel';
import ReportCakeFilter from './ReportCakeFilter';
import Button from '../ui/Button';
import Skeleton from '../ui/Skeleton';
import { REPORT_CAKE_FILTER_EMPTY_TEXT } from '../../constants/report';

const toRows = (bestSellers) => bestSellers.map((b) => ({ ...b, quantity_sold: b.quantity, image_url: null }));

/**
 * @param {Array} bestSellers — bestSellers query utama (tanpa filter)
 * @param {object} cakeFilter — hasil useReportCakeFilter
 */
export default function ReportBestSellersPanel({ bestSellers, cakeFilter }) {
  const { active, best } = cakeFilter;
  let body;
  if (!active) {
    body = <BestSellersPanel products={toRows(bestSellers)} emptyText="Belum ada penjualan pada periode ini." />;
  } else if (best.error) {
    body = (
      <div role="alert" className="space-y-3 text-sm">
        <p className="text-error">{best.error.message || 'Produk terlaris gagal dimuat.'}</p>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" onClick={best.reload}>Coba lagi</Button>
          <Button variant="ghost" size="sm" onClick={cakeFilter.reset}>Reset filter</Button>
        </div>
      </div>
    );
  } else if (!best.data) {
    body = (
      <div className="space-y-3" aria-label="Memuat produk terlaris">
        {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} variant="block" className="h-8 w-full" />)}
      </div>
    );
  } else {
    body = <BestSellersPanel products={toRows(best.data.bestSellers)} emptyText={REPORT_CAKE_FILTER_EMPTY_TEXT} />;
  }

  return (
    <DashboardPanel title="Produk Terlaris" description="Jumlah terjual pada periode ini">
      <ReportCakeFilter
        categories={cakeFilter.categories.data}
        categoriesError={cakeFilter.categories.error}
        categoryId={cakeFilter.categoryId}
        searchText={cakeFilter.searchText}
        active={active}
        onCategoryChange={cakeFilter.setCategory}
        onSearchChange={cakeFilter.setSearchText}
        onReset={cakeFilter.reset}
      />
      <div aria-busy={best.loading} aria-live="polite" className={`transition-opacity ${best.loading ? 'opacity-60' : ''}`}>
        {body}
      </div>
    </DashboardPanel>
  );
}
