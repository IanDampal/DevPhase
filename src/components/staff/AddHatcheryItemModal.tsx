import { useEffect, useState, type FormEvent } from 'react'
import { ChevronDownIcon, XMarkIcon } from '@heroicons/react/24/solid'
import { createHatcheryItem } from '../../api/staffHatchery'
import { HATCHERY_CATEGORIES, HATCHERY_UNITS } from '../../lib/hatchery'
import type { HatcheryItem, HatcheryUnit } from '../../types'

const inputClass = 'mt-1 h-10 w-full rounded-lg bg-gray-100 px-3 text-xs font-semibold text-gray-800 outline-none placeholder:text-gray-400 focus:ring-2 focus:ring-brand'

// Pop up for adding a new hatchery item (the "Log Harvest Stock" button).
export default function AddHatcheryItemModal({ onClose, onAdded }: { onClose: () => void; onAdded: (i: HatcheryItem) => void }) {
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [category, setCategory] = useState(HATCHERY_CATEGORIES[0])
  const [unit, setUnit] = useState<HatcheryUnit>('kg')
  const [stock, setStock] = useState('')
  const [price, setPrice] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    const stockNum = Number(stock)
    const priceNum = Number(price.replace(/,/g, ''))
    if (!name.trim()) return setError('Please enter the item name.')
    if (!code.trim()) return setError('Please enter a batch / item code.')
    if (stock.trim() === '' || !Number.isFinite(stockNum) || stockNum < 0) return setError('Please enter the initial available stock.')
    if (price.trim() === '' || !Number.isFinite(priceNum) || priceNum < 0) return setError('Please enter the unit price.')
    setSending(true)
    try {
      const created = await createHatcheryItem({ name, code, category, unit, stock: stockNum, price: priceNum })
      onAdded(created)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add the item. Please try again.')
      setSending(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form role="dialog" aria-modal="true" aria-labelledby="add-hatch-title" onSubmit={handleSubmit} className="relative max-h-[94dvh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200">
          <XMarkIcon className="h-4 w-4" />
        </button>

        <h2 id="add-hatch-title" className="text-lg font-extrabold text-gray-900">
          Add Hatchery Product
        </h2>
        <p className="mt-0.5 pr-8 leading-snug text-[11px] font-medium text-gray-500">Add a new hatchery item and set its initial stock available for sale.</p>

        <label htmlFor="hi-name" className="mt-4 block text-[11px] font-extrabold text-gray-800">
          Item Name
        </label>
        <input id="hi-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Grow-out Tilapia" className={inputClass} />

        <label htmlFor="hi-code" className="mt-3 block text-[11px] font-extrabold text-gray-800">
          Batch / Item Code
        </label>
        <input id="hi-code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="FT-2601-07" className={inputClass} />

        <label htmlFor="hi-category" className="mt-3 block text-[11px] font-extrabold text-gray-800">
          Category
        </label>
        <div className="relative">
          <select id="hi-category" value={category} onChange={(e) => setCategory(e.target.value)} className={`${inputClass} appearance-none pr-8`}>
            {HATCHERY_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 mt-0.5 h-3 w-3 -translate-y-1/2 text-gray-500" />
        </div>

        <p className="mt-3 text-[11px] font-extrabold text-gray-800">Unit</p>
        <div className="mt-1 grid grid-cols-3 gap-2" role="group" aria-label="Unit">
          {HATCHERY_UNITS.map((u) => (
            <button key={u} type="button" aria-pressed={unit === u} onClick={() => setUnit(u)} className={`rounded-lg py-2.5 text-[11px] font-bold transition ${unit === u ? 'bg-navy text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>
              {u}
            </button>
          ))}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="hi-stock" className="block text-[11px] font-extrabold text-gray-800">
              Initial Available Stock
            </label>
            <input id="hi-stock" inputMode="decimal" value={stock} onChange={(e) => setStock(e.target.value)} placeholder="50" className={inputClass} />
          </div>
          <div>
            <label htmlFor="hi-price" className="block text-[11px] font-extrabold text-gray-800">
              Unit Price (₱)
            </label>
            <input id="hi-price" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="150.00" className={inputClass} />
          </div>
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
            {sending ? 'Saving...' : 'Save Product'}
          </button>
        </div>
      </form>
    </div>
  )
}