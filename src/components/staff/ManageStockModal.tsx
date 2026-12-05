import { useEffect, useState, type FormEvent } from 'react'
import { CubeIcon, MinusIcon, PlusIcon, XMarkIcon } from '@heroicons/react/24/solid'
import { adjustStock } from '../../api/staffInventory'
import { inventoryStatus, stockAfter } from '../../lib/inventory'
import type { AdjustType, InventoryStatus, InventoryVariant } from '../../types'

const TYPES: { value: AdjustType; label: string }[] = [
  { value: 'in', label: '+ Stock In' },
  { value: 'out', label: 'Stock Out / Damaged' },
  { value: 'set', label: 'Set Exact Count' },
]
const STATUS: Record<InventoryStatus, { label: string; cls: string }> = {
  in: { label: 'In stock', cls: 'bg-emerald-100 text-emerald-700' },
  low: { label: 'Low stock', cls: 'bg-red-100 text-red-600' },
  out: { label: 'Out of stock', cls: 'bg-red-200 text-red-700' },
}
const inputClass = 'mt-1 h-10 w-full rounded-lg bg-gray-100 px-3 text-xs font-semibold text-gray-800 outline-none placeholder:text-gray-400 focus:ring-2 focus:ring-brand'

interface ManageStockModalProps {
  variant: InventoryVariant
  onClose: () => void
  onSaved: (v: InventoryVariant) => void
}

// Pop up for changing the stock count, reorder point and price of one variant.
export default function ManageStockModal({ variant, onClose, onSaved }: ManageStockModalProps) {
  const [type, setType] = useState<AdjustType>('in')
  const [qty, setQty] = useState('10')
  const [reorder, setReorder] = useState(String(variant.reorderPoint))
  const [price, setPrice] = useState(variant.price.toLocaleString('en-US', { minimumFractionDigits: 2 }))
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
  const next = Number.isFinite(qtyNum) ? stockAfter(variant.stock, type, qtyNum) : null
  const status = inventoryStatus(variant)

  function step(delta: number) {
    setQty(String(Math.max(min, (Number.isFinite(qtyNum) ? qtyNum : 0) + delta)))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    const reorderNum = Number(reorder)
    const priceNum = Number(price.replace(/,/g, ''))
    if (!Number.isInteger(qtyNum) || qtyNum < min) return setError(type === 'set' ? 'Please enter the exact count (0 or more).' : 'Please enter a quantity of 1 or more.')
    if (next === null) return setError(`Only ${variant.stock} in stock, so you cannot remove ${qtyNum}.`)
    if (!Number.isInteger(reorderNum) || reorderNum < 0) return setError('Please enter a valid reorder point.')
    if (!Number.isFinite(priceNum) || priceNum < 0 || price.trim() === '') return setError('Please enter a valid unit price.')
    setSending(true)
    try {
      const saved = await adjustStock({ variantId: variant.id, type, qty: qtyNum, reorderPoint: reorderNum, price: priceNum, reason: reason.trim() })
      onSaved(saved)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update the stock. Please try again.')
      setSending(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form role="dialog" aria-modal="true" aria-labelledby="manage-title" onSubmit={handleSubmit} className="relative max-h-[94dvh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200">
          <XMarkIcon className="h-4 w-4" />
        </button>

        <h2 id="manage-title" className="text-lg font-extrabold text-navy">
          Manage Stock
        </h2>
        <p className="pr-8 text-[11px] font-medium text-gray-500">Adjust current inventory and reorder levels for this product.</p>

        <div className="mt-3 flex items-center gap-3 rounded-xl bg-[#eef0fa] p-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white">
            {variant.image ? <img src={variant.image} alt="" className="h-full w-full object-contain" /> : <CubeIcon className="h-5 w-5 text-navy/60" />}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-extrabold text-navy">
              {variant.name}
              {variant.color && ` – ${variant.color}`}
            </p>
            <p className="text-[10px] font-semibold text-gray-600">
              {variant.size ? `Size ${variant.size} · ` : ''}
              {variant.sku}
            </p>
          </div>
          <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[9px] font-bold ${STATUS[status].cls}`}>{STATUS[status].label}</span>
        </div>

        <p className="mt-4 text-[11px] font-extrabold text-gray-800">Adjustment Type</p>
        <div className="mt-1 grid grid-cols-3 gap-2" role="group" aria-label="Adjustment type">
          {TYPES.map((t) => (
            <button key={t.value} type="button" aria-pressed={type === t.value} onClick={() => setType(t.value)} className={`rounded-lg py-2.5 text-[10px] font-bold leading-tight transition ${type === t.value ? 'bg-navy text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>
              {t.label}
            </button>
          ))}
        </div>

        <p className="mt-3 text-[11px] font-extrabold text-gray-800">Quantity</p>
        <div className="mt-1 flex h-10 items-stretch overflow-hidden rounded-lg border border-gray-300">
          <button type="button" onClick={() => step(-1)} aria-label="Decrease quantity" className="flex w-10 items-center justify-center text-navy hover:bg-gray-100">
            <MinusIcon className="h-4 w-4" />
          </button>
          <input aria-label="Quantity" inputMode="numeric" value={qty} onChange={(e) => setQty(e.target.value.replace(/\D/g, ''))} className="min-w-0 flex-1 border-x border-gray-300 text-center text-sm font-extrabold text-gray-900 outline-none focus:bg-gray-50" />
          <button type="button" onClick={() => step(1)} aria-label="Increase quantity" className="flex w-10 items-center justify-center text-navy hover:bg-gray-100">
            <PlusIcon className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-1 text-[10px] font-medium text-gray-500" aria-live="polite">
          Current: {variant.stock} → New stock: <span className={`font-extrabold ${next === null ? 'text-red-600' : 'text-navy'}`}>{next === null ? 'not possible' : next}</span>
        </p>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="ms-reorder" className="block text-[11px] font-extrabold text-gray-800">
              Reorder Point
            </label>
            <input id="ms-reorder" inputMode="numeric" value={reorder} onChange={(e) => setReorder(e.target.value.replace(/\D/g, ''))} className={inputClass} />
          </div>
          <div>
            <label htmlFor="ms-price" className="block text-[11px] font-extrabold text-gray-800">
              Unit Price (₱)
            </label>
            <input id="ms-price" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} className={inputClass} />
          </div>
        </div>

        <label htmlFor="ms-reason" className="mt-3 block text-[11px] font-extrabold text-gray-800">
          Adjustment Reason <span className="font-medium text-gray-400">(optional)</span>
        </label>
        <textarea id="ms-reason" rows={2} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g., New delivery received" className="mt-1 w-full resize-none rounded-lg bg-gray-100 px-3 py-2.5 text-xs font-semibold text-gray-800 outline-none placeholder:text-gray-400 focus:ring-2 focus:ring-brand" />

        {error && (
          <p role="alert" className="mt-3 text-xs font-semibold text-red-600">
            {error}
          </p>
        )}

        <div className="mt-4 grid grid-cols-[1fr_2fr] gap-3">
          <button type="button" onClick={onClose} className="rounded-lg border border-gray-300 py-2.5 text-xs font-bold text-gray-700 transition hover:bg-gray-50">
            Cancel
          </button>
          <button type="submit" disabled={sending} className="rounded-lg bg-navy py-2.5 text-xs font-bold text-white transition hover:bg-brand disabled:opacity-60">
            {sending ? 'Updating...' : 'Update Stock'}
          </button>
        </div>
      </form>
    </div>
  )
}