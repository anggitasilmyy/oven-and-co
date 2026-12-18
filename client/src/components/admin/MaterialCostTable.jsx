// components/admin/MaterialCostTable.jsx
// CR-05 · FR-50 · BR-39 · AC-50.1 – AC-50.3 · AD-08 tab Operasional (bagian tambahan) — tabel per bahan: kebutuhan, harga
// satuan & sumbernya (nomor PO, tanggal pesan), estimasi biaya atau "Belum dapat dihitung" (tanpa angka pengganti).
// Semua angka = nilai API/mock apa adanya (kontrak K3-02), tanpa perhitungan ulang di frontend.

import Badge from '../ui/Badge';
import DataTable from './DataTable';
import { MATERIAL_COST_STATUS, MATERIAL_COST_STATUS_LABEL } from '../../constants/report';
import { formatDateShort, formatNumber, formatRupiahExact as formatRupiah } from '../../utils/format'; // rupiah tab Operasional: 2 desimal

const unpriced = <Badge variant="error">{MATERIAL_COST_STATUS_LABEL[MATERIAL_COST_STATUS.BELUM_DAPAT_DIHITUNG]}</Badge>;

/** @param {{rows: Array<{material_id, name, unit, quantity, unit_price, price_source, cost, cost_status}>}} props */
export default function MaterialCostTable({ rows }) {
  const columns = [
    { key: 'name', header: 'Bahan', className: 'font-semibold min-w-[160px]' },
    {
      key: 'quantity', header: 'Kebutuhan', align: 'right',
      render: (r) => <span className="whitespace-nowrap tabular-nums">{formatNumber(r.quantity)} {r.unit}</span>,
    },
    {
      key: 'unit_price', header: 'Harga satuan', align: 'right',
      render: (r) => (r.unit_price === null ? '–' : <span className="whitespace-nowrap tabular-nums">{formatRupiah(r.unit_price)} / {r.unit}</span>),
    },
    {
      key: 'price_source', header: 'Sumber harga',
      render: (r) => (r.price_source === null ? '–' : (
        <span className="whitespace-nowrap">{r.price_source.po_number}
          <span className="block text-xs text-cocoa-muted">dipesan {formatDateShort(r.price_source.ordered_at)}</span>
        </span>
      )),
    },
    {
      key: 'cost', header: 'Estimasi biaya', align: 'right',
      render: (r) => (r.cost_status === MATERIAL_COST_STATUS.DIHITUNG
        ? <span className="whitespace-nowrap font-semibold tabular-nums text-cocoa">{formatRupiah(r.cost)}</span>
        : unpriced),
    },
  ];
  return (
    <DataTable label="Kebutuhan dan estimasi biaya per bahan" columns={columns} rows={rows} rowKey={(r) => r.material_id} minWidth="min-w-[720px]" />
  );
}
