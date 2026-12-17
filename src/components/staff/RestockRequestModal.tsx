import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { CalendarDaysIcon, CheckIcon, CubeIcon, MinusIcon, PlusIcon, XMarkIcon } from '@heroicons/react/24/solid'
import { submitRestockRequest } from '../../api/staffDashboard'
import { formatDate, toISO } from '../../lib/dateRange'
import { useDismiss } from '../../lib/useDismiss'
import type { RestockItem, RestockRequestInput } from '../../types'
import DateCalendar from './DateCalendar'

const LOW_STOCK_AT = 5 // this many or fewer left = "low", and the request starts as Urgent

interface RestockRequestModalProps {
  item: RestockItem
  choices?: RestockItem[] // give a list to let the person pick which item to request
  onClose: () => void
  onSubmitted: (itemId: number) => void
}

// Pop up form for asking for more stock of one item.
export default function RestockRequestModal({ item: initial, choices, onClose, onSubmitted }: RestockRequestModalProps) {
  const [selectedId, setSelectedId] = useState(initial.id)
  const item = choices?.find((c) => c.id === selectedId) ?? initial
  const [quantity, setQuantity] = useState(String(initial.suggestedQty))
  const [priority, setPriority] = useState<RestockRequestInput['priority']>(initial.stock <= LOW_STOCK_AT ? 'Urgent' : 'Normal')
  const [deliveryDate, setDeliveryDate] = useState('')
  const [remarks, setRemarks] = useState('')
  const [calendarOpen, setCalendarOpen] = useState(false)
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  const today = toISO(new Date())
  const dateRef = useRef<HTMLDivElement>(null)
  const closeCalendar = useCallback(() => setCalendarOpen(false), [])
  useDismiss(dateRef, calendarOpen, closeCalendar)

  // Esc closes the pop up (a calendar that is open closes first)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !calendarOpen && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, calendarOpen])

  const qty = Number(quantity)

  function step(delta: number) {
    setQuantity(String(Math.max(1, (Number.isFinite(qty) ? qty : 0) + delta)))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (!Number.isInteger(qty) || qty < 1) return setError('Please enter how many units to request (1 or more).')
    if (!deliveryDate) return setError('Please choose a target delivery date.')
    setSending(true)
    try {
      await submitRestockRequest({ itemId: item.id, quantity: qty, priority, deliveryDate, remarks: remarks.trim() })
      onSubmitted(item.id)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send the request. Please try again.')
      setSending(false)
    }
  }

  const low = item.stock <= LOW_STOCK_AT

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="restock-title"
        onSubmit={handleSubmit}
        className="relative max-h-[94dvh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
      >
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200">
          <XMarkIcon className="h-4 w-4" />
        </button>

        <h2 id="restock-title" className="text-lg font-extrabold text-gray-900">
          Request Stock Replenishment
        </h2>
        <p className="text-[11px] font-medium text-gray-500">Create a restock request for your university storefront.</p>

        {choices && choices.length > 1 && (
          <label className="mt-4 block text-xs font-extrabold text-gray-800">
            Product
            <select
              value={selectedId}
              onChange={(e) => {
                const next = choices.find((c) => c.id === Number(e.target.value))
                if (!next) return
                setSelectedId(next.id)
                setQuantity(String(next.suggestedQty))
                setPriority(next.stock <= LOW_STOCK_AT ? 'Urgent' : 'Normal')
              }}
              className="mt-1.5 h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-xs font-semibold text-gray-800 outline-none focus:ring-2 focus:ring-brand"
            >
              {choices.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} · {c.subtitle} ({c.stock} left)
                </option>
              ))}
            </select>
          </label>
        )}

        {/* the item being restocked */}
        <div className="mt-4 flex items-center gap-3 rounded-xl bg-[#eef0fa] p-3">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white">
            {item.image ? <img src={item.image} alt="" className="h-full w-full object-contain" /> : <CubeIcon className="h-7 w-7 text-navy/60" />}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-extrabold text-navy">{item.name}</p>
            <p className="text-[11px] font-semibold text-gray-600">{item.subtitle}</p>
            <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${low ? 'bg-red-100 text-red-600' : 'bg-gray-200 text-gray-700'}`}>{item.stock} left</span>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-semibold text-gray-500">Suggested re-order</p>
            <p className="text-base font-extrabold text-navy">{item.suggestedQty} units</p>
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="restock-qty" className="text-xs font-extrabold text-gray-800">
              Requested Quantity
            </label>
            <div className="mt-1.5 flex h-10 items-stretch overflow-hidden rounded-lg border border-gray-300">
              <button type="button" onClick={() => step(-1)} aria-label="Decrease quantity" className="flex w-10 items-center justify-center text-navy hover:bg-gray-100">
                <MinusIcon className="h-4 w-4" />
              </button>
              <input
                id="restock-qty"
                inputMode="numeric"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value.replace(/\D/g, ''))}
                className="w-full min-w-0 border-x border-gray-300 text-center text-sm font-extrabold text-gray-800 outline-none focus:bg-gray-50"
              />
              <button type="button" onClick={() => step(1)} aria-label="Increase quantity" className="flex w-10 items-center justify-center text-navy hover:bg-gray-100">
                <PlusIcon className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-[10px] font-medium text-gray-500">Enter the number of units to request</p>
          </div>

          <div>
            <p className="text-xs font-extrabold text-gray-800">Priority Level</p>
            <div className="mt-1.5 grid h-10 grid-cols-2 gap-2">
              {(['Normal', 'Urgent'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  aria-pressed={priority === p}
                  onClick={() => setPriority(p)}
                  className={`flex items-center justify-center gap-1 rounded-lg text-xs font-bold transition ${
                    priority === p ? 'bg-gold text-navy' : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {priority === p && p === 'Urgent' && <CheckIcon className="h-3.5 w-3.5" />}
                  {p}
                </button>
              ))}
            </div>
            <p className="mt-1 text-[10px] font-medium text-gray-500">Prioritize this low-stock item.</p>
          </div>
        </div>

        <div className="mt-4">
          <p className="text-xs font-extrabold text-gray-800">Target Delivery Date</p>
          <div ref={dateRef} className="relative mt-1.5">
            <button
              type="button"
              onClick={() => setCalendarOpen((o) => !o)}
              aria-expanded={calendarOpen}
              className="flex h-10 w-full items-center justify-between rounded-lg border border-gray-300 px-3 text-left text-xs font-semibold hover:bg-gray-50"
            >
              <span className={deliveryDate ? 'text-gray-800' : 'text-gray-400'}>{deliveryDate ? formatDate(deliveryDate) : 'Select delivery date'}</span>
              <CalendarDaysIcon className="h-4 w-4 text-navy" />
            </button>
            {calendarOpen && (
              <div className="absolute right-0 top-full z-10 mt-1">
                <DateCalendar
                  value={deliveryDate}
                  min={today}
                  onChange={(d) => {
                    setDeliveryDate(d)
                    setCalendarOpen(false)
                  }}
                />
              </div>
            )}
          </div>
        </div>

        <div className="mt-4">
          <label htmlFor="restock-remarks" className="text-xs font-extrabold text-gray-800">
            Supplier / Remarks <span className="font-medium text-gray-400">(optional)</span>
          </label>
          <textarea
            id="restock-remarks"
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            rows={3}
            placeholder="Add a preferred supplier or delivery instructions..."
            className="mt-1.5 w-full resize-none rounded-lg border border-gray-300 px-3 py-2 text-xs font-medium text-gray-800 outline-none placeholder:text-gray-400 focus:border-brand focus:ring-2 focus:ring-brand/30"
          />
        </div>

        {error && (
          <p role="alert" className="mt-3 text-xs font-semibold text-red-600">
            {error}
          </p>
        )}

        <div className="mt-5 flex justify-end gap-3">
          <button type="button" onClick={onClose} className="rounded-lg border border-gray-300 px-6 py-2.5 text-xs font-bold text-gray-700 transition hover:bg-gray-50">
            Cancel
          </button>
          <button type="submit" disabled={sending} className="rounded-lg bg-navy px-6 py-2.5 text-xs font-bold text-white transition hover:bg-brand disabled:opacity-60">
            {sending ? 'Sending...' : 'Submit Request'}
          </button>
        </div>
      </form>
    </div>
  )
}