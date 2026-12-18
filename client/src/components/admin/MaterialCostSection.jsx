// components/admin/MaterialCostSection.jsx
// CR-05 · FR-50 · BR-39 · BR-40 · AC-50.1 – AC-50.4 · AD-08 tab Operasional (Step 6.11 CP4) — bagian tambahan "Kebutuhan &
// Estimasi Biaya Bahan Harian" SETELAH bagian CR-04c, dengan pemilih tanggal sendiri (tidak memakai periode tab; kosong = hari
// ini WIB dari server, tanpa batas bawah, maks. hari ini + 29 — K3-01). Query terpisah GET /reports/material-costs (CP3), satu
// respons; tidak masuk ekspor Excel/PDF (F-05). Keterangan wajib CR-05 §5.5 selalu tampil; tanpa WO → empty state (K3-04).

import { useState } from 'react';
import { AlertTriangle, ClipboardList, Info } from 'lucide-react';
import Button from '../ui/Button';
import EmptyState from '../ui/EmptyState';
import ErrorState from '../ui/ErrorState';
import Skeleton from '../ui/Skeleton';
import DashboardPanel from './DashboardPanel';
import FormField from './FormField';
import { fieldClass } from './fieldClass';
import MaterialCostTable from './MaterialCostTable';
import MaterialCostWorkOrders from './MaterialCostWorkOrders';
import useServiceQuery from '../../hooks/useServiceQuery';
import { getMaterialCostReport } from '../../services/reportService';
import {
  MATERIAL_COST_INCOMPLETE_TEXT, MATERIAL_COST_MAX_AHEAD_DAYS, MATERIAL_COST_NO_WORK_ORDER_TEXT, MATERIAL_COST_NOTE, MATERIAL_COST_TITLE,
} from '../../constants/report';
import { formatDateFull, formatRupiahExact as formatRupiah } from '../../utils/format';
import { addDaysToKey, parseDateKey } from '../../utils/date';

const dayLabel = (key) => formatDateFull(parseDateKey(key));

function CostSummary({ data }) {
  return (
    <div className="space-y-3">
      <div className="rounded-btn bg-beige/40 p-4">
        <p className="text-xs text-cocoa-muted">Total estimasi biaya bahan · {dayLabel(data.date)}</p>
        <p className="font-serif text-2xl font-semibold tabular-nums text-cocoa">{formatRupiah(data.total_cost)}</p>
      </div>
      {!data.complete && (
        <div role="status" className="rounded-btn border border-peach bg-peach/30 px-4 py-3 text-sm text-cocoa">
          <p className="flex items-start gap-2 font-semibold">
            <AlertTriangle size={18} className="mt-0.5 shrink-0 text-error" aria-hidden="true" />
            {MATERIAL_COST_INCOMPLETE_TEXT}
          </p>
          <p className="mt-1 pl-7 text-xs">Belum dapat dihitung (belum ada harga pembelian): {data.materialsWithoutPrice.map((m) => m.name).join(', ')}</p>
        </div>
      )}
    </div>
  );
}

export default function MaterialCostSection() {
  const [date, setDate] = useState(''); // kosong = hari ini (ditentukan server, WIB)
  const query = useServiceQuery(() => getMaterialCostReport(date ? { date } : {}), [date]);
  const data = query.data;
  const maxDate = data ? addDaysToKey(data.todayKey, MATERIAL_COST_MAX_AHEAD_DAYS) : undefined;
  // Tanggal efektif = `date` respons (input kosong → hari ini WIB dari server, bukan jam perangkat)
  const shownHint = data
    ? `Ditampilkan: ${dayLabel(data.date)}${data.date === data.todayKey ? ' (hari ini, WIB)' : ''} · paling lambat ${dayLabel(maxDate)}`
    : undefined;

  return (
    <DashboardPanel title={MATERIAL_COST_TITLE} description="Untuk satu tanggal produksi; tidak mengikuti periode laporan di atas dan tidak termasuk dalam ekspor">
      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <FormField id="material-cost-date" label="Tanggal produksi" className="sm:w-80" hint={shownHint}>
            <input type="date" className={fieldClass()} value={date || data?.date || ''} max={maxDate}
              disabled={!data && !query.error} onChange={(e) => setDate(e.target.value)} />
          </FormField>
          {date && <Button variant="secondary" size="sm" onClick={() => setDate('')}>Kembali ke hari ini</Button>}
        </div>

        <p className="flex items-start gap-2 rounded-btn border border-beige bg-surface px-4 py-3 text-xs text-cocoa" role="note" aria-label="Keterangan estimasi biaya bahan">
          <Info size={16} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
          <span>{MATERIAL_COST_NOTE}</span>
        </p>

        {query.error && <ErrorState message={query.error.message || 'Estimasi biaya bahan gagal dimuat.'} onRetry={query.reload} />}
        {!query.error && !data && (
          <div className="space-y-3" aria-busy="true" aria-label="Memuat estimasi biaya bahan">
            {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} variant="block" className="h-12 w-full" />)}
          </div>
        )}
        {!query.error && data && (
          <section aria-label="Hasil estimasi biaya bahan" aria-busy={query.loading} className={`space-y-4 transition-opacity ${query.loading ? 'opacity-60' : ''}`}>
            {data.workOrders.length === 0 ? (
              <EmptyState icon={<ClipboardList size={32} aria-hidden="true" />} title={MATERIAL_COST_NO_WORK_ORDER_TEXT}
                description={`Belum ada kebutuhan bahan untuk ${dayLabel(data.date)}.`} className="py-10 px-6" />
            ) : (
              <>
                <CostSummary data={data} />
                {data.materials.length > 0 && <MaterialCostTable rows={data.materials} />}
                <h3 className="text-sm font-bold text-cocoa">Work Order yang dihitung</h3>
                <MaterialCostWorkOrders workOrders={data.workOrders} productsWithoutRecipe={data.productsWithoutRecipe} />
              </>
            )}
          </section>
        )}
      </div>
    </DashboardPanel>
  );
}
