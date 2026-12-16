import { MinusIcon, PlusIcon } from '@heroicons/react/24/solid'
import { peso } from '../../lib/format'
import type { CartLine } from '../../types'

export const TAX_RATE = 0 // no tax for now. Change here if the university needs one.

export interface CheckoutState {
  customerName: string
  customerEmail: string
  reference: string // last 4 digits of the e-payment reference, optional
}

interface TransactionPanelProps {
  lines: CartLine[]
  checkout: CheckoutState
  error: string
  success: string
  sending: boolean
  onQty: (key: string, qty: number) => void
  onCheckout: (patch: Partial<CheckoutState>) => void
  onCancel: () => void
  onSubmit: () => void
}

const inputClass = 'mt-1 h-10 w-full rounded-lg border border-gray-200 bg-[#f4f5fb] px-3 text-xs font-semibold text-gray-800 outline-none placeholder:font-medium placeholder:text-gray-400 focus:border-brand focus:ring-2 focus:ring-brand/30'

export default function TransactionPanel({ lines, checkout, error, success, sending, onQty, onCheckout, onCancel, onSubmit }: TransactionPanelProps) {
  const count = lines.reduce((n, l) => n + l.qty, 0)
  const subtotal = lines.reduce((sum, l) => sum + l.price * l.qty, 0)
  const tax = subtotal * TAX_RATE
  const total = subtotal + tax
  // On a computer the card fills the height beside the product list and stays put while the products scroll.
  // Only the item list inside it scrolls when the cart gets long.
  return (
    <aside className="flex flex-col rounded-2xl bg-white p-4 shadow-[0_4px_4px_rgba(0,0,0,0.15)] lg:h-full lg:overflow-y-auto [&>*:not(ul)]:shrink-0">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-extrabold text-navy">Transaction Details</h2>
        <span className="rounded-full bg-gray-100 px-3 py-1 text-[10px] font-bold text-gray-600">
          {count} {count === 1 ? 'item' : 'items'}
        </span>
      </div>

      <ul className="mt-3 min-h-20 flex-1 divide-y divide-gray-100 overflow-y-auto">
        {lines.map((l) => (
          <li key={l.key} className="flex items-center gap-3 py-2.5">
            <img src={l.image} alt="" className="h-14 w-14 shrink-0 rounded-md bg-gray-50 object-contain" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-extrabold text-gray-900">{l.name}</p>
              <p className="text-[10px] font-medium text-gray-500">
                {l.size ? `Size: ${l.size} · ` : ''}Color: N/A
              </p>
              <div className="mt-1 flex items-center gap-1.5">
                <button type="button" onClick={() => onQty(l.key, l.qty - 1)} aria-label={`Decrease ${l.name}`} className="flex h-5 w-5 items-center justify-center rounded bg-gray-100 text-gray-700 hover:bg-gray-200">
                  <MinusIcon className="h-2.5 w-2.5" />
                </button>
                <span className="w-5 text-center text-[11px] font-bold text-gray-800">{String(l.qty).padStart(2, '0')}</span>
                <button type="button" onClick={() => onQty(l.key, l.qty + 1)} disabled={l.qty >= l.max} aria-label={`Increase ${l.name}`} className="flex h-5 w-5 items-center justify-center rounded bg-gold text-navy disabled:opacity-40">
                  <PlusIcon className="h-2.5 w-2.5" />
                </button>
              </div>
            </div>
            <p className="shrink-0 text-sm font-extrabold text-navy">{peso(l.price * l.qty)}</p>
          </li>
        ))}
        {lines.length === 0 && <li className="py-8 text-center text-xs font-semibold text-gray-400">No items yet. Add products from the list.</li>}
      </ul>

      <dl className="mt-3 space-y-1.5 border-t border-gray-200 pt-3 text-[11px] font-semibold text-gray-600">
        <div className="flex justify-between">
          <dt>Sub-Total</dt>
          <dd className="text-gray-800">{peso(subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt>Tax</dt>
          <dd className="text-gray-800">{peso(tax)}</dd>
        </div>
      </dl>
      <div className="mt-2 flex items-center justify-between border-t border-gray-200 pt-2">
        <span className="text-base font-extrabold text-gray-900">Total Payment</span>
        <span className="text-2xl font-extrabold text-navy">{peso(total)}</span>
      </div>

      <label className="mt-3 block text-[11px] font-bold text-gray-700">
        Customer&apos;s Name
        <input value={checkout.customerName} onChange={(e) => onCheckout({ customerName: e.target.value })} placeholder="Enter customer's name" autoComplete="off" className={inputClass} />
      </label>

      <label className="mt-2.5 block text-[11px] font-bold text-gray-700">
        Customer&apos;s Email Address
        <input type="email" value={checkout.customerEmail} onChange={(e) => onCheckout({ customerEmail: e.target.value })} placeholder="Enter customer's email" autoComplete="off" className={inputClass} />
      </label>

      <label className="mt-2.5 block text-[11px] font-bold text-gray-700">
        Enter Reference number (optional)
        <input inputMode="numeric" value={checkout.reference} onChange={(e) => onCheckout({ reference: e.target.value.replace(/\D/g, '').slice(0, 4) })} placeholder="Last 4 digits only" className={inputClass} />
      </label>

      {error && (
        <p role="alert" className="mt-2 text-[10px] font-semibold text-red-600">
          {error}
        </p>
      )}
      {success && (
        <p role="status" className="mt-2 rounded-md bg-green-50 px-2.5 py-1.5 text-[10px] font-bold text-green-700">
          {success}
        </p>
      )}

      <div className="mt-3 grid grid-cols-[1fr_2fr] gap-2">
        <button type="button" onClick={onCancel} className="rounded-lg border border-gray-300 py-2.5 text-[11px] font-bold text-gray-700 transition hover:bg-gray-50">
          Cancel
        </button>
        <button type="button" onClick={onSubmit} disabled={sending || lines.length === 0} className="rounded-lg bg-navy py-2.5 text-[11px] font-bold text-white transition hover:bg-brand disabled:opacity-50">
          {sending ? 'Processing...' : 'Issue Temporary Invoice'}
        </button>
      </div>
    </aside>
  )
}