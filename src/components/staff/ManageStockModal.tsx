import { useEffect, useState, type FormEvent } from 'react'
import { CubeIcon, MinusIcon, PlusIcon, XMarkIcon } from '@heroicons/react/24/solid'
import { ChevronDownIcon } from '@heroicons/react/24/outline'
import { adjustStock } from '../../api/staffInventory'
import { toISO } from '../../lib/dateRange'
import { inventoryStatus, stockAfter } from '../../lib/inventory'
import { addDays, diffDays } from '../../lib/staffFormat'
import type { AdjustType, InventoryStatus, InventoryVariant } from '../../types'

const TYPES: { value: AdjustType; label: string }[] = [
  { value: 'in', label: '+ Add Stock' },
  { value: 'out', label: '- Deduct / Damaged' },
  { value: 'set', label: 'Set Exact Count' },
]
// What the reason box suggests for each adjustment type
const DEFAULT_REASON: Record<AdjustType, string> = { in: 'New delivery received', out: 'Damaged or lost items', set: 'Physical stock count' }
// Later: load these from the suppliers table in the database.
const SUPPLIERS = ['Naawan Apparel & Prints Co.', 'Cagayan Textile Supply', 'MSU Naawan Print Shop']
const STATUS: Record<InventoryStatus, { label: string; cls: string }> = {
  in: { label: 'In stock', cls: 'bg-emerald-100 text-emerald-700' },
  low: { label: 'Low stock', cls: 'bg-red-100 text-red-600' },
  out: { label: 'Out of stock', cls: 'bg-red-200 text-red-700' },
}
const inputClass = 'mt-1 h-9 w-full rounded-md bg-gray-100 px-3 text-[11px] font-semibold text-gray-800 outline-none placeholder:text-gray-400 focus:ring-2 focus:ring-brand'
const labelClass = 'block text-[10px] font-extrabold text-gray-800'

interface ManageStockModalProps {
  variant: InventoryVariant
  onClose: () => void
  onSaved: (v: InventoryVariant) => void
}

// Pop up for changing the stock count, reorder point and price of one variant.
// Adding stock also records the supplier delivery (the stock-in receipt).
export default function ManageStockModal({ variant, onClose, onSaved }: ManageStockModalProps) {
  const today = toISO(new Date())
  const [type, setType] = useState<AdjustType>('in')
  const [qty, setQty] = useState('10')
  const [reorder, setReorder] = useState(String(variant.reorderPoint))
  const [price, setPrice] = useState(variant.price.toLocaleString('en-US', { minimumFractionDigits: 2 }))
  const [reason, setReason] = useState<string | null>(null) // null = still the suggested reason
  const [supplier, setSupplier] = useState(SUPPLIERS[0])
  const [receiptNo, setReceiptNo] = useState('')
  const [orderDate, setOrderDate] = useState(addDays(today, -3))
  const [receivedDate, setReceivedDate] = useState(today)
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
  const leadDays = orderDate && receivedDate ? diffDays(orderDate, receivedDate) : null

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
    if (type === 'in') {
      if (!receiptNo.trim()) return setError('Please enter the delivery receipt number.')
      if (!orderDate || !receivedDate) return setError('Please enter the order date and the received date.')
      if (receivedDate < orderDate) return setError('The received date cannot be before the order date.')
      if (receivedDate > today) return setError('The received date cannot be in the future.')
    }
    setSending(true)
    try {
      const saved = await adjustStock({
        variantId: variant.id,
        type,
        qty: qtyNum,
        reorderPoint: reorderNum,
        price: priceNum,
        reason: (reason ?? DEFAULT_REASON[type]).trim(),
        delivery: type === 'in' ? { supplier, receiptNo, orderDate, receivedDate } : undefined,
      })
      onSaved(saved)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update the stock. Please try again.')
      setSending(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form role="dialog" aria-modal="true" aria-labelledby="manage-title" onSubmit={handleSubmit} className="relative max-h-[96dvh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100">
          <XMarkIcon className="h-4 w-4" />
        </button>

        <h2 id="manage-title" className="text-lg font-extrabold text-gray-900">
          Manage Stock
        </h2>
        <p className="pr-8 text-[11px] font-medium text-gray-500">Adjust current inventory count, reorder threshold, or unit price.</p>

        <div className="mt-3 flex items-center gap-3 rounded-xl bg-[#eef0fa] p-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white">
            {variant.image ? <img src={variant.image} alt="" className="h-full w-full object-contain" /> : <CubeIcon className="h-5 w-5 text-navy/60" />}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-extrabold text-navy">
              {variant.name}
              {variant.color && ` — ${variant.color}`}
              {variant.size && ` (Size ${variant.size})`}
            </p>
            <p className="mt-0.5 flex items-center gap-2 text-[9px] font-semibold text-gray-600">
              SKU {variant.sku}
              <span className={`rounded-full px-2 py-0.5 text-[8px] font-bold ${STATUS[status].cls}`}>{STATUS[status].label}</span>
            </p>
          </div>
        </div>

        <p className="mt-4 text-[10px] font-extrabold text-gray-800">Adjustment type</p>
        <div className="mt-1 grid grid-cols-3 gap-2" role="group" aria-label="Adjustment type">
          {TYPES.map((t) => (
            <button key={t.value} type="button" aria-pressed={type === t.value} onClick={() => setType(t.value)} className={`rounded-md py-2 text-[10px] font-bold leading-tight transition ${type === t.value ? 'bg-navy text-white' : 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50'}`}>
              {t.label}
            </button>
          ))}
        </div>

        <p className="mt-4 text-center text-[10px] font-extrabold text-gray-800">Quantity</p>
        <div className="mx-auto mt-1 flex w-fit items-center gap-2">
          <button type="button" onClick={() => step(-1)} aria-label="Decrease quantity" className="flex h-8 w-8 items-center justify-center rounded-md border border-gray-300 text-navy hover:bg-gray-100">
            <MinusIcon className="h-3.5 w-3.5" />
          </button>
          <input aria-label="Quantity" inputMode="numeric" value={qty} onChange={(e) => setQty(e.target.value.replace(/\D/g, ''))} className="h-9 w-20 rounded-md border border-gray-300 text-center text-lg font-extrabold text-gray-900 outline-none focus:ring-2 focus:ring-brand" />
          <button type="button" onClick={() => step(1)} aria-label="Increase quantity" className="flex h-8 w-8 items-center justify-center rounded-md border border-gray-300 text-navy hover:bg-gray-100">
            <PlusIcon className="h-3.5 w-3.5" />
          </button>
        </div>
        <p className="mt-1 text-center text-[9px] font-medium text-gray-500" aria-live="polite">
          Current: {variant.stock} → New Stock: <span className={`font-extrabold ${next === null ? 'text-red-600' : 'text-navy'}`}>{next === null ? 'not possible' : next}</span>
        </p>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="ms-reorder" className={labelClass}>
              Reorder Point
            </label>
            <input id="ms-reorder" inputMode="numeric" value={reorder} onChange={(e) => setReorder(e.target.value.replace(/\D/g, ''))} className={inputClass} />
          </div>
          <div>
            <label htmlFor="ms-price" className={labelClass}>
              Unit Price (₱)
            </label>
            <input id="ms-price" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} className={inputClass} />
          </div>
        </div>

        {type === 'in' && (
          <div className="mt-4 rounded-xl border border-gray-200 bg-gray-50 p-3.5">
            <p className="text-[11px] font-extrabold text-gray-800">Supplier Delivery Details (Stock-In Receipt)</p>
            <div className="mt-2 grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="ms-supplier" className={labelClass}>
                  Supplier
                </label>
                <span className="relative block">
                  <select id="ms-supplier" value={supplier} onChange={(e) => setSupplier(e.target.value)} className={`${inputClass} appearance-none bg-white pr-7`}>
                    {SUPPLIERS.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                  <ChevronDownIcon className="pointer-events-none absolute right-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-gray-500" />
                </span>
              </div>
              <div>
                <label htmlFor="ms-receipt" className={labelClass}>
                  Delivery Receipt No.
                </label>
                <input id="ms-receipt" value={receiptNo} onChange={(e) => setReceiptNo(e.target.value)} placeholder="e.g. DR-2026-1142" className={`${inputClass} bg-white`} />
              </div>
              <div>
                <label htmlFor="ms-order" className={labelClass}>
                  Order Date
                </label>
                <input id="ms-order" type="date" max={receivedDate || today} value={orderDate} onChange={(e) => setOrderDate(e.target.value)} className={`${inputClass} bg-white`} />
              </div>
              <div>
                <label htmlFor="ms-received" className={labelClass}>
                  Received Date
                </label>
                <input id="ms-received" type="date" min={orderDate} max={today} value={receivedDate} onChange={(e) => setReceivedDate(e.target.value)} className={`${inputClass} bg-white`} />
                {leadDays !== null && leadDays >= 0 && (
                  <p className="mt-1 text-[8px] font-medium leading-snug text-gray-500">
                    Lead time logged: {leadDays} day{leadDays === 1 ? '' : 's'} — used to calculate dynamic low-stock alerts
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        <label htmlFor="ms-reason" className="mt-4 block text-[10px] font-extrabold text-gray-800">
          Adjustment Reason
        </label>
        <input id="ms-reason" value={reason ?? DEFAULT_REASON[type]} onChange={(e) => setReason(e.target.value)} className={inputClass} />

        {error && (
          <p role="alert" className="mt-3 text-xs font-semibold text-red-600">
            {error}
          </p>
        )}

        <div className="mt-4 grid grid-cols-[1fr_2.5fr] gap-3">
          <button type="button" onClick={onClose} className="rounded-md border border-gray-300 py-2.5 text-xs font-bold text-gray-700 transition hover:bg-gray-50">
            Cancel
          </button>
          <button type="submit" disabled={sending} className="rounded-md bg-navy py-2.5 text-xs font-bold text-white transition hover:bg-brand disabled:opacity-60">
            {sending ? 'Updating...' : 'Update Stock'}
          </button>
        </div>
      </form>
    </div>
  )
}