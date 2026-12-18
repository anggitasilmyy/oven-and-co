// components/ui/QuantityStepper.jsx
// Step 5.1 · FR-08 · FR-11 — stepper jumlah (minus, input angka, plus); validation rule 1 ≤ jumlah ≤ max.
// Jumlah bisa diketik langsung: nilai sah langsung disimpan (subtotal ikut berubah), nilai tidak sah tidak disimpan
// dan diberi pesan; saat input ditinggalkan dengan nilai tidak sah, tampilan kembali ke jumlah terakhir yang sah.

import { useId, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { parseQuantityInput, QUANTITY_INPUT_ERROR } from '../../utils/rules/stock';

const btn =
  'w-11 h-11 flex items-center justify-center rounded-full text-cocoa transition ' +
  'hover:bg-beige active:scale-95 disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:bg-transparent ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50';

/** Pesan validasi per kode parseQuantityInput */
function quantityErrorMessage(error, { min, max, stockLimited }) {
  switch (error) {
    case QUANTITY_INPUT_ERROR.EMPTY: return 'Masukkan jumlah.';
    case QUANTITY_INPUT_ERROR.NOT_INTEGER: return 'Jumlah harus bilangan bulat positif, tanpa koma atau tanda minus.';
    case QUANTITY_INPUT_ERROR.BELOW_MIN: return `Jumlah minimal ${min}.`;
    case QUANTITY_INPUT_ERROR.ABOVE_MAX:
      return stockLimited ? `Jumlah melebihi stok tersedia (maks. ${max}).` : `Jumlah maksimal ${max} per item.`;
    default: return null;
  }
}

/**
 * @param {number} value
 * @param {number} max — 0 berarti tidak bisa diubah
 * @param {Function} onChange — (nextValue) → void; hanya dipanggil dengan bilangan bulat min..max
 * @param {string} label — label untuk pembaca layar
 * @param {boolean} [showValueWhenDisabled] — Step 6.3: tampilkan `value` asli saat nonaktif (default: "0")
 * @param {boolean} [stockLimited] — batas `max` berasal dari stok ready (menentukan pesan melebihi batas)
 */
export default function QuantityStepper({
  value, max, onChange, label = 'Jumlah', min = 1, showValueWhenDisabled = false, stockLimited = false,
}) {
  const disabled = max < min;
  const messageId = useId();
  // draft = teks yang sedang diketik (null bila tidak sedang mengedit)
  const [draft, setDraft] = useState(null);
  const [message, setMessage] = useState(null);

  const step = (next) => {
    setDraft(null);
    setMessage(null);
    onChange(next);
  };

  const handleType = (event) => {
    const raw = event.target.value;
    setDraft(raw);
    const result = parseQuantityInput(raw, { min, max });
    if (result.ok) {
      setMessage(null);
      if (result.value !== value) onChange(result.value);
    } else {
      setMessage(quantityErrorMessage(result.error, { min, max, stockLimited }));
    }
  };

  const handleBlur = () => {
    if (draft !== null && !parseQuantityInput(draft, { min, max }).ok) {
      setMessage((current) => `${current} Jumlah tetap ${value}.`);
    }
    setDraft(null);
  };

  const shown = disabled && !showValueWhenDisabled ? '0' : String(value);
  const invalid = draft !== null && message !== null;

  return (
    <div className="inline-flex flex-col gap-1">
      <div role="group" aria-label={label} className="inline-flex items-center gap-1 rounded-pill border border-beige bg-surface p-0.5">
        <button
          type="button"
          className={btn}
          onClick={() => step(value - 1)}
          disabled={disabled || value <= min}
          aria-label={`Kurangi ${label.toLowerCase()}`}
        >
          <Minus size={18} aria-hidden="true" />
        </button>
        <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete="off"
          enterKeyHint="done"
          value={draft ?? shown}
          onChange={handleType}
          // Pilih seluruh angka agar ketikan menggantinya; ditunda satu frame karena mouseup klik membatalkan seleksi
          onFocus={(event) => { const el = event.target; requestAnimationFrame(() => el.select()); }}
          onBlur={handleBlur}
          onKeyDown={(event) => { if (event.key === 'Enter') event.currentTarget.blur(); }}
          disabled={disabled}
          aria-label={label}
          aria-invalid={invalid || undefined}
          aria-describedby={message ? messageId : undefined}
          className={[
            'w-12 h-11 rounded-btn border-0 bg-transparent p-0 text-center text-base font-bold text-cocoa tabular-nums',
            'focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-100',
            invalid ? 'ring-2 ring-error/60 focus:ring-error/60' : 'focus:ring-primary/50',
          ].join(' ')}
        />
        <button
          type="button"
          className={btn}
          onClick={() => step(value + 1)}
          disabled={disabled || value >= max}
          aria-label={`Tambah ${label.toLowerCase()}`}
        >
          <Plus size={18} aria-hidden="true" />
        </button>
      </div>
      {message && (
        <p id={messageId} role="alert" className="max-w-[14rem] text-xs font-semibold text-error-strong">
          {message}
        </p>
      )}
    </div>
  );
}
