// components/admin/SalesReportBody.jsx
// FR-33 · UC-27 · A-08 · AD-08 tab Penjualan — isi laporan penjualan (markup dipindah apa adanya dari LaporanPage saat
// CR-04c menambah tab Operasional; perilaku & tampilan tidak berubah): KPI, per hari, terlaris, metode bayar, transaksi.
// CR-05 · FR-48 · FR-49 (Step 6.11 CP2): panel Produk Terlaris + filter jenis cake (query kedua, hanya bestSellers),
// persentase metode pembayaran (paymentMethodShares, OVO terlihat), panel Pickup & Delivery (fulfillmentShares). Semua bagian
// selain Produk Terlaris memakai `data` query utama tanpa filter.

import DashboardPanel from './DashboardPanel';
import ReportKpis from './ReportKpis';
import DailySalesBarChart from './DailySalesBarChart';
import ReportBestSellersPanel from './ReportBestSellersPanel';
import PaymentMethodDonut from './PaymentMethodDonut';
import FulfillmentShareCards from './FulfillmentShareCards';
import ReportTransactionsTable from './ReportTransactionsTable';

/** @param {{data: object|null, loading: boolean, cakeFilter: object}} props — data = getSalesReport tanpa filter jenis cake */
export default function SalesReportBody({ data, loading, cakeFilter }) {
  return (
    <>
      {data && (
        <div className={`space-y-6 transition-opacity ${loading ? 'opacity-60' : ''}`} aria-busy={loading}>
          <ReportKpis kpi={data.kpi} />
          <DashboardPanel title="Penjualan per Hari" description="Omzet transaksi lunas per tanggal pesan">
            <DailySalesBarChart data={data.daily} />
          </DashboardPanel>
          <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
            <ReportBestSellersPanel bestSellers={data.bestSellers} cakeFilter={cakeFilter} />
            <DashboardPanel title="Metode Pembayaran" description="Jumlah transaksi, omzet & persentase transaksi per metode">
              <PaymentMethodDonut methods={data.paymentMethods} shares={data.paymentMethodShares} />
            </DashboardPanel>
          </div>
          {data.fulfillmentShares && (
            <DashboardPanel title="Pickup & Delivery" description="Jumlah & persentase dari seluruh transaksi lunas periode ini">
              <FulfillmentShareCards shares={data.fulfillmentShares} totalTransactions={data.kpi.transactions} />
            </DashboardPanel>
          )}
          <DashboardPanel title="Transaksi" description="Pesanan lunas yang tidak dibatalkan, terbaru dulu">
            <ReportTransactionsTable key={`${data.from}_${data.to}`} rows={data.transactions} />
          </DashboardPanel>
        </div>
      )}
    </>
  );
}
