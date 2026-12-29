// components/admin/PaymentMethodDonut.jsx
// Step 5.8 · FR-33 · AD-08 — donut metode pembayaran + legenda berlabel (jumlah transaksi & omzet, tidak hanya warna)
// CR-05 · FR-49 · BR-38 · AC-49.1 (Step 6.11 CP2): prop opsional `shares` (paymentMethodShares) — legenda memuat SEMUA metode
// (OVO tetap terlihat walau 0) + persentase berdasarkan jumlah transaksi (tanpa persentase nominal). Tanpa `shares`
// tampilan sama dengan sebelumnya.

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { PAYMENT_GROUP_CHART_COLOR, REPORT_SHARE_ROUNDING_NOTE } from '../../constants/report';
import { CHART_COLOR } from '../../constants/chartColors';
import { formatNumber, formatRupiah, formatShare } from '../../utils/format';
import { mergePaymentShares } from '../../utils/reportCakeFilter';

// Metode dalam kelompok yang sama dibedakan dengan opasitas agar tetap memakai palet brand
const OPACITY_STEPS = [1, 0.72, 0.5, 0.34];
const EMPTY_TEXT = 'Belum ada transaksi lunas pada periode ini.';

/**
 * @param {Array<{method_code, name, method_group, transactions, revenue}>} methods
 * @param {Array<{method_code, name, transactions, transaction_share}>} [shares] — CR-05: semua metode + persentase
 */
export default function PaymentMethodDonut({ methods, shares }) {
  const rows = shares ? mergePaymentShares(methods, shares) : methods;
  if (!rows.length) return <p className="text-sm text-cocoa-muted">{EMPTY_TEXT}</p>;
  // Warna hanya untuk metode yang punya transaksi (urutan warna sama dengan sebelum CR-05); metode 0 transaksi abu-abu
  const seen = {};
  const data = rows.map((m) => {
    if (!m.transactions && shares) return { ...m, color: CHART_COLOR.cocoa, opacity: 0.18 };
    const index = (seen[m.method_group] = (seen[m.method_group] ?? -1) + 1);
    return { ...m, color: PAYMENT_GROUP_CHART_COLOR[m.method_group] ?? CHART_COLOR.cocoa, opacity: OPACITY_STEPS[index % OPACITY_STEPS.length] };
  });
  const total = rows.reduce((s, m) => s + m.transactions, 0);
  // Dengan kolom persentase, legenda butuh lebar penuh di grid 2 kolom laporan (≥ 1024 px) → donut di atas legenda mulai lg
  const layout = shares
    ? 'sm:grid-cols-[160px_minmax(0,1fr)] sm:gap-8 lg:grid-cols-1 lg:gap-4'
    : 'sm:grid-cols-[160px_minmax(0,1fr)] sm:gap-8 xl:grid-cols-1 xl:gap-4';

  return (
    <div className={`grid items-center gap-4 ${layout}`}>
      {total > 0 ? (
        <div className="relative mx-auto h-40 w-40" aria-hidden="true">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} dataKey="transactions" nameKey="name" innerRadius="62%" outerRadius="100%" stroke="#fff" strokeWidth={2} isAnimationActive={false}>
                {data.map((d) => <Cell key={d.method_code} fill={d.color} fillOpacity={d.opacity} />)}
              </Pie>
              <Tooltip formatter={(v, name) => [`${v} transaksi`, name]} />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold tabular-nums text-cocoa">{formatNumber(total)}</span>
            <span className="text-[11px] text-cocoa-muted">transaksi</span>
          </div>
        </div>
      ) : (
        <p className="text-sm text-cocoa-muted">{EMPTY_TEXT}</p>
      )}
      <div className="min-w-0 space-y-2">
        <ul className="min-w-0 space-y-1" aria-label="Transaksi per metode pembayaran">
          {data.map((d) => (
            <li key={d.method_code} className="flex min-h-[36px] items-center gap-2.5 text-sm">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: d.color, opacity: d.opacity }} />
              <span className="min-w-0 flex-1 truncate text-cocoa/80">{d.name}</span>
              <span className="shrink-0 text-xs tabular-nums text-cocoa-muted">{formatRupiah(d.revenue)}</span>
              <span className="w-8 shrink-0 text-right font-semibold tabular-nums text-cocoa">{d.transactions}</span>
              {shares && <span className="w-14 shrink-0 text-right text-xs font-semibold tabular-nums text-primary">{formatShare(d.transaction_share)}</span>}
            </li>
          ))}
        </ul>
        {shares && <p className="text-[11px] leading-relaxed text-cocoa-muted">{REPORT_SHARE_ROUNDING_NOTE}</p>}
      </div>
    </div>
  );
}
