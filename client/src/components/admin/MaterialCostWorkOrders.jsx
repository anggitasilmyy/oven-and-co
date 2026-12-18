// components/admin/MaterialCostWorkOrders.jsx
// CR-05 · FR-50 · BR-39 · AD-08 tab Operasional (bagian tambahan) — daftar Work Order tanggal D yang dihitung (Dibatalkan
// tidak termasuk) dengan sumber resep ("Snapshot saat dimulai" / "Resep saat ini", CR-05 §5.5) dan peringatan produk tanpa
// komposisi (`productsWithoutRecipe`, tidak dihitung). Nilai dari respons API/mock apa adanya.

import { AlertTriangle } from 'lucide-react';
import Badge from '../ui/Badge';
import DataTable from './DataTable';
import { WO_STATUS_META } from '../../constants/workOrder';
import { MATERIAL_COST_RECIPE_SOURCE_LABEL } from '../../constants/report';
import { formatNumber } from '../../utils/format';

/**
 * @param {{workOrders: Array<{wo_id, wo_number, product_name, status, qty_planned, recipe_source, has_recipe}>,
 *   productsWithoutRecipe: Array<{product_id, product_name, wo_numbers: string[]}>}} props
 */
export default function MaterialCostWorkOrders({ workOrders, productsWithoutRecipe }) {
  const columns = [
    { key: 'wo_number', header: 'No. WO', className: 'whitespace-nowrap font-semibold' },
    { key: 'product_name', header: 'Produk', className: 'min-w-[160px]' },
    {
      key: 'status', header: 'Status',
      render: (w) => <Badge variant={WO_STATUS_META[w.status]?.variant}>{WO_STATUS_META[w.status]?.label ?? w.status}</Badge>,
    },
    { key: 'qty_planned', header: 'Rencana', align: 'right', render: (w) => <span className="tabular-nums">{formatNumber(w.qty_planned)} pcs</span> },
    {
      key: 'recipe_source', header: 'Resep',
      render: (w) => (
        <span className="whitespace-nowrap">{MATERIAL_COST_RECIPE_SOURCE_LABEL[w.recipe_source]}
          {!w.has_recipe && <span className="block text-xs font-semibold text-error-strong">Tanpa komposisi</span>}
        </span>
      ),
    },
  ];
  return (
    <div className="space-y-3">
      {productsWithoutRecipe.length > 0 && (
        <div role="status" className="rounded-btn border border-peach bg-peach/30 px-4 py-3 text-sm text-cocoa">
          <p className="flex items-start gap-2 font-semibold">
            <AlertTriangle size={18} className="mt-0.5 shrink-0 text-error" aria-hidden="true" />
            {productsWithoutRecipe.length} produk belum punya komposisi dan tidak dihitung
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-9 text-xs" aria-label="Produk belum punya komposisi">
            {productsWithoutRecipe.map((p) => <li key={p.product_id}>{p.product_name} — {p.wo_numbers.join(', ')}</li>)}
          </ul>
        </div>
      )}
      <DataTable label="Work Order yang dihitung" columns={columns} rows={workOrders} rowKey={(w) => w.wo_id} minWidth="min-w-[640px]" />
    </div>
  );
}
