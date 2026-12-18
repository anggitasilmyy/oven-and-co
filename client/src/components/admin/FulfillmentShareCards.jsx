// components/admin/FulfillmentShareCards.jsx
// CR-05 · FR-49 · BR-38 · AC-49.2 · AD-08 tab Penjualan (Step 6.11 CP2) — jumlah & persentase Pickup dan Delivery dari
// seluruh transaksi periode (fulfillmentShares query utama; tidak dipengaruhi filter jenis cake).

import { Store, Truck } from 'lucide-react';
import { FULFILLMENT_LABEL, FULFILLMENT_TYPE } from '../../constants/orderStatus';
import { formatNumber, formatShare } from '../../utils/format';

const ICON = { [FULFILLMENT_TYPE.PICKUP]: Store, [FULFILLMENT_TYPE.DELIVERY]: Truck };

/**
 * @param {{pickup: {transactions, transaction_share}, delivery: {transactions, transaction_share}}} shares
 * @param {number} totalTransactions — kpi.transactions
 */
export default function FulfillmentShareCards({ shares, totalTransactions }) {
  return (
    <ul className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-2 md:gap-4" aria-label="Transaksi per jenis pengambilan">
      {[FULFILLMENT_TYPE.PICKUP, FULFILLMENT_TYPE.DELIVERY].map((type) => {
        const Icon = ICON[type];
        const row = shares[type];
        return (
          <li key={type} className="min-w-0 rounded-xl bg-cream/70 p-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-beige text-primary">
                <Icon size={18} aria-hidden="true" />
              </span>
              <p className="text-sm font-semibold text-cocoa-muted">{FULFILLMENT_LABEL[type]}</p>
            </div>
            <p className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span className="text-2xl font-bold leading-none tabular-nums text-cocoa">{formatNumber(row.transactions)}</span>
              <span className="text-xs text-cocoa-muted">transaksi</span>
              <span className="ml-auto text-lg font-bold tabular-nums text-primary">{formatShare(row.transaction_share)}</span>
            </p>
            <p className="mt-2 text-xs text-cocoa-muted">dari {formatNumber(totalTransactions)} transaksi lunas</p>
          </li>
        );
      })}
    </ul>
  );
}
