import { useEffect, useState, type FormEvent } from 'react'
import { XMarkIcon } from '@heroicons/react/24/solid'
import { adjustHatcheryStock } from '../../api/staffHatchery'
import { useAuth } from '../../context/auth'
import { stockAfter } from '../../lib/inventory'
import type { AdjustType, HatcheryItem } from '../../types'

const TYPES: { value: AdjustType; label: string }[] = [
  { value: 'in', label: 'Stock-In (Add Harvest)' },
  { value: 'set', label: 'Manual Adjustment' },
  { value: 'out', label: 'Spoilage / Loss Deduction' },
]
const inputClass = 'mt-1 h-10 w-full rounded-lg bg-gray-100 px-3 text-sm font-semibold text-gray-800 outline-none placeholder:text-gray-400 focus:ring-2 focus:ring-brand'

// Pop up for changing the available stock and price of one hatchery item.
export default function HatcheryStockModal({ item, onClose, onSaved }: { item: HatcheryItem; onClose: () => void; onSaved: (i: HatcheryItem) => void }) {
  const { user } = useAuth()
  const [type, setType] = useState<AdjustType>('in')
  const [qty, setQty] = useState('10')
  const [price, setPrice] = useState(item.price.toLocaleString('en-US', { minimumFractionDigits: 2 }))
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const qtyNum = Number(qty)
  const min = type === 'set' ? 0 : 1
  const next = Number.isFinite(qtyNum) ? stockAfter(item.stock, type, qtyNum) : null

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    const priceNum = Number(price.replace(/,/g, ''))
    if (!Number.isFinite(qtyNum) || qty === '' || qtyNum < min) return setError(type === 'set' ? 'Please enter the exact count (0 or more).' : 'Please enter a quantity of 1 or more.')
    if (next === null) return setError(`Only ${item.stock} ${item.unit} left, so you cannot remove ${qtyNum}.`)
    if (!Number.isFinite(priceNum) || priceNum < 0 || price.trim() === '') return setError('Please enter a valid unit price.')
    if (!reason.trim()) return setError('Please enter the reason or notes. It is required for the audit log.')
    setSending(true)
    try {
      const saved = await adjustHatcheryStock({ itemId: item.id, type, qty: qtyNum, price: priceNum, reason: reason.trim() })
      onSaved(saved)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update the stock. Please try again.')
      setSending(false)
    }
  }

  const peso = item.price.toLocaleString('en-US', { minimumFractionDigits: 2 })

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form role="dialog" aria-modal="true" aria-labelledby="hatch-stock-title" onSubmit={handleSubmit} className="relative max-h-[94dvh] w-full max-w-[26rem] overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-5 top-5 flex h-7 w-7 items-center justify-center rounded-full bg-gray-100 text-navy hover:bg-gray-200">
          <XMarkIcon className="h-4 w-4" />
        </button>

        <span className="inline-block rounded-full bg-[#eef0fa] px-3 py-1 text-[10px] font-extrabold text-navy">{item.code}</span>
        <h2 id="hatch-stock-title" className="mt-2 text-lg font-extrabold text-gray-900">
          Update Hatchery Stock
        </h2>
        <p className="mt-1 text-[11px] font-semibold text-gray-700">
          {item.name} • Current Stock: {item.stock} {item.unit} • ₱{peso} / {item.unit}
        </p>

        <p className="mt-4 text-[11px] font-extrabold text-gray-800">Movement Type</p>
        <div className="mt-2 grid grid-cols-3 gap-2" role="group" aria-label="Movement type">
          {TYPES.map((t) => (
            <button key={t.value} type="button" aria-pressed={type === t.value} onClick={() => setType(t.value)} className={`flex min-h-10 items-center justify-center rounded-lg px-2 py-2 text-center text-[10px] font-bold leading-tight transition ${type === t.value ? 'bg-navy text-white' : 'bg-[#eef0fa] text-gray-700 hover:bg-[#e3e6f6]'}`}>
              {t.label}
            </button>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="hs-qty" className="block text-[11px] font-extrabold text-gray-800">
              {type === 'set' ? `Exact Count (${item.unit})` : `Quantity (${item.unit})`}
            </label>
            <div className="relative">
              <input id="hs-qty" inputMode="decimal" value={qty} onChange={(e) => setQty(e.target.value.replace(/[^\d.]/g, ''))} className={`${inputClass} pr-9`} />
              <span className="pointer-events-none absolute right-3 top-1/2 mt-0.5 -translate-y-1/2 text-[10px] font-semibold text-gray-500">{item.unit}</span>
            </div>
          </div>
          <div>
            <label htmlFor="hs-price" className="block text-[11px] font-extrabold text-gray-800">
              Unit Price (₱)
            </label>
            <input id="hs-price" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} className={inputClass} />
          </div>
        </div>

        <div className="mt-3 flex justify-end" aria-live="polite">
          {next === null ? (
            <span className="rounded-full bg-red-100 px-3 py-1 text-[10px] font-extrabold text-red-700">Not possible: only {item.stock} {item.unit} left</span>
          ) : (
            <span className="rounded-full bg-gold px-3 py-1 text-[10px] font-extrabold text-navy">
              New Available Stock: {next} {item.unit}
            </span>
          )}
        </div>

        <label htmlFor="hs-reason" className="mt-3 block text-[11px] font-extrabold text-gray-800">
          Reason / Notes (Required for Audit Log)
        </label>
        <textarea id="hs-reason" rows={4} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g., Additional afternoon pond harvest yield or weighing scale variance..." className="mt-1 w-full resize-none rounded-lg bg-gray-100 px-3 py-2.5 text-xs font-semibold text-gray-800 outline-none placeholder:font-medium placeholder:text-gray-500 focus:ring-2 focus:ring-brand" />

        <p className="mt-3 text-[10px] font-medium text-gray-600">Logged automatically to stock_movements &amp; audit_logs under {user?.name ?? 'the signed-in staff'}.</p>

        {error && (
          <p role="alert" className="mt-3 text-xs font-semibold text-red-600">
            {error}
          </p>
        )}

        <div className="mt-4 flex justify-end gap-3">
          <button type="button" onClick={onClose} className="rounded-lg border border-gray-300 px-6 py-2.5 text-xs font-bold text-gray-700 transition hover:bg-gray-50">
            Cancel
          </button>
          <button type="submit" disabled={sending} className="rounded-lg bg-navy px-6 py-2.5 text-xs font-bold text-white transition hover:bg-brand disabled:opacity-60">
            {sending ? 'Updating...' : 'Save Stock Update'}
          </button>
        </div>
      </form>
    </div>
  )
}