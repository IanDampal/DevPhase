import { ChevronDownIcon, MinusIcon, PlusIcon } from '@heroicons/react/24/solid'
import { peso } from '../../lib/format'
import type { BuyerType, CartLine, PaymentMethod } from '../../types'

export const TAX_RATE = 0 // no tax for now. Change here if the university needs one.

export interface CheckoutState {
  buyerType: BuyerType
  employeeName: string
  employeeId: string
  paymentMethod: PaymentMethod
}

interface TransactionPanelProps {
  lines: CartLine[]
  checkout: CheckoutState
  accepted: PaymentMethod[] // payment methods this enterprise accepts
  error: string
  success: string
  sending: boolean
  onQty: (key: string, qty: number) => void
  onCheckout: (patch: Partial<CheckoutState>) => void
  onCancel: () => void
  onSubmit: () => void
}

const inputClass = 'mt-1 h-10 w-full rounded-md bg-gray-100 px-3 text-[11px] font-semibold text-gray-800 outline-none placeholder:text-gray-400 focus:ring-2 focus:ring-brand'

export default function TransactionPanel({ lines, checkout, accepted, error, success, sending, onQty, onCheckout, onCancel, onSubmit }: TransactionPanelProps) {
  const count = lines.reduce((n, l) => n + l.qty, 0)
  const subtotal = lines.reduce((sum, l) => sum + l.price * l.qty, 0)
  const tax = subtotal * TAX_RATE
  const total = subtotal + tax
  const employee = checkout.buyerType === 'employee'
  // salary deduction is only for university employees
  const methods = accepted.filter((m) => employee || m !== 'Salary Deduction')
  const invoice = checkout.paymentMethod === 'Salary Deduction'

  // On a computer the card is as tall as the product list beside it (so the bottoms line up),
  // and stays in view when the list is long.
  return (
    <aside className="flex flex-col rounded-2xl bg-white p-5 shadow-[0_4px_4px_rgba(0,0,0,0.15)] lg:sticky lg:top-6 lg:min-h-[min(100%,calc(100dvh-10rem))]">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-extrabold text-navy">Transaction Details</h2>
        <span className="rounded-full bg-gray-100 px-3 py-1 text-[10px] font-bold text-gray-600">
          {count} {count === 1 ? 'item' : 'items'}
        </span>
      </div>

      <ul className="mt-4 min-h-24 flex-1 divide-y divide-gray-100 overflow-y-auto">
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

      <dl className="mt-4 space-y-1.5 border-t border-gray-200 pt-3 text-[11px] font-semibold text-gray-600">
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

      <p className="mt-4 text-[11px] font-bold text-gray-600">Buyer Type</p>
      <div className="mt-1 grid grid-cols-2 overflow-hidden rounded-md bg-gray-100 text-[11px] font-bold">
        {(
          [
            ['student-guest', 'Student / Guest'],
            ['employee', 'University Employee'],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            aria-pressed={checkout.buyerType === value}
            onClick={() => {
              // keep the payment method valid for the chosen buyer
              const stillOk = value === 'employee' || checkout.paymentMethod !== 'Salary Deduction'
              onCheckout({ buyerType: value, ...(stillOk ? {} : { paymentMethod: accepted.find((m) => m !== 'Salary Deduction') ?? 'Cash' }) })
            }}
            className={`py-2.5 transition ${checkout.buyerType === value ? 'bg-gold text-navy' : 'text-gray-600 hover:bg-gray-200'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {employee && (
        <div className="mt-2 grid grid-cols-2 gap-2">
          <label className="text-[11px] font-bold text-gray-600">
            Employee Name
            <input value={checkout.employeeName} onChange={(e) => onCheckout({ employeeName: e.target.value })} placeholder="Enter employee name" className={inputClass} />
          </label>
          <label className="text-[11px] font-bold text-gray-600">
            Employee ID #
            <input value={checkout.employeeId} onChange={(e) => onCheckout({ employeeId: e.target.value })} placeholder="Enter employee ID" className={inputClass} />
          </label>
        </div>
      )}

      <label className="mt-4 block text-[11px] font-bold text-gray-600">
        Payment Method
        <span className="relative mt-1 block">
          <select
            value={checkout.paymentMethod}
            onChange={(e) => onCheckout({ paymentMethod: e.target.value as PaymentMethod })}
            className="h-10 w-full appearance-none rounded-md bg-gray-100 px-3 text-[11px] font-semibold text-gray-800 outline-none focus:ring-2 focus:ring-brand"
          >
            {methods.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
          <ChevronDownIcon className="pointer-events-none absolute right-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-gray-500" />
        </span>
      </label>

      {invoice && <p className="mt-2 rounded-md bg-[#fff6c9] px-2.5 py-1.5 text-[9px] font-bold text-[#8a6d00]">Issues Official Charge Invoice</p>}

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

      <div className="mt-4 grid grid-cols-[1fr_2fr] gap-2">
        <button type="button" onClick={onCancel} className="rounded-md border border-gray-300 py-3 text-[11px] font-bold text-gray-700 transition hover:bg-gray-50">
          Cancel
        </button>
        <button type="button" onClick={onSubmit} disabled={sending || lines.length === 0} className="rounded-md bg-navy py-3 text-[11px] font-bold text-white transition hover:bg-brand disabled:opacity-50">
          {sending ? 'Processing...' : invoice ? 'Issue Charge Invoice' : 'Complete Sale'}
        </button>
      </div>
    </aside>
  )
}