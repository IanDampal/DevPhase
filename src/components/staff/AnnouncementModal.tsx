import { useEffect, useState, type FormEvent } from 'react'
import { ChevronDownIcon, XMarkIcon } from '@heroicons/react/24/solid'
import { saveAnnouncement } from '../../api/staffHatchery'
import { HATCHERY_UNITS, isFeed } from '../../lib/hatchery'
import { formatDate, toISO } from '../../lib/dateRange'
import type { HarvestAnnouncement, HatcheryItem, HatcheryUnit } from '../../types'
import { DateField, inputClass as fieldClass, labelClass } from './FormBits'

const selectClass = `${fieldClass} appearance-none pr-8`

interface AnnouncementModalProps {
  items: HatcheryItem[] // items that can be harvested
  editing: HarvestAnnouncement | null // null = a new announcement
  onClose: () => void
  onSaved: (a: HarvestAnnouncement) => void
}

// Pop up for posting (or editing) an upcoming harvest announcement that buyers can see.
export default function AnnouncementModal({ items, editing, onClose, onSaved }: AnnouncementModalProps) {
  const today = toISO(new Date())
  const harvestable = items.filter((i) => !isFeed(i))
  const [itemId, setItemId] = useState(editing?.itemId ?? harvestable[0]?.id ?? 0)
  const [date, setDate] = useState(editing?.date ?? today)
  const [yieldQty, setYieldQty] = useState(editing ? String(editing.yieldQty) : '')
  const [yieldUnit, setYieldUnit] = useState<HatcheryUnit>(editing?.yieldUnit ?? harvestable[0]?.unit ?? 'kg')
  const [note, setNote] = useState(editing?.note ?? '')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  function chooseItem(id: number) {
    setItemId(id)
    const unit = items.find((i) => i.id === id)?.unit
    if (unit && !editing) setYieldUnit(unit)
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    const qty = Number(yieldQty)
    if (!itemId) return setError('Please choose a product.')
    if (!date) return setError('Please choose the harvest date.')
    if (yieldQty.trim() === '' || !Number.isFinite(qty) || qty <= 0) return setError('Please enter the estimated yield.')
    setSending(true)
    try {
      const saved = await saveAnnouncement({ itemId, date, yieldQty: qty, yieldUnit, note }, editing?.id)
      onSaved(saved)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not publish the announcement. Please try again.')
      setSending(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form role="dialog" aria-modal="true" aria-labelledby="ann-title" onSubmit={handleSubmit} className="relative max-h-[94dvh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200">
          <XMarkIcon className="h-4 w-4" />
        </button>

        <h2 id="ann-title" className="text-lg font-extrabold text-gray-900">
          {editing ? 'Edit Harvest Announcement' : 'Post Harvest Announcement'}
        </h2>
        <p className="mt-0.5 pr-8 text-[11px] font-medium text-gray-500">Schedule an upcoming harvest date to notify buyers.</p>

        <div className="mt-4 space-y-3">
          <div>
            <label htmlFor="ann-item" className={labelClass}>
              Product / Harvest Item
            </label>
            <div className="relative mt-1">
              <select id="ann-item" value={itemId} onChange={(e) => chooseItem(Number(e.target.value))} className={selectClass}>
                {harvestable.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.name}
                  </option>
                ))}
              </select>
              <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 h-3 w-3 -translate-y-1/2 text-gray-500" />
            </div>
          </div>

          <DateField id="ann-date" label="Scheduled Harvest Date" value={date} min={today} format={formatDate} onChange={setDate} />

          <div>
            <label htmlFor="ann-yield" className={labelClass}>
              Estimated Yield &amp; Unit
            </label>
            <div className="mt-1 grid grid-cols-[1fr_6rem] gap-2">
              <input id="ann-yield" inputMode="decimal" value={yieldQty} onChange={(e) => setYieldQty(e.target.value)} placeholder="80" className={fieldClass} />
              <div className="relative">
                <select aria-label="Yield unit" value={yieldUnit} onChange={(e) => setYieldUnit(e.target.value as HatcheryUnit)} className={selectClass}>
                  {HATCHERY_UNITS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
                <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 h-3 w-3 -translate-y-1/2 text-gray-500" />
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="ann-note" className={labelClass}>
              Announcement Note
            </label>
            <textarea id="ann-note" rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Fresh pond harvest available starting 7:00 AM at the Hatchery outlet." className="mt-1 w-full resize-none rounded-lg bg-gray-100 px-3 py-2.5 text-xs font-semibold text-gray-800 outline-none placeholder:text-gray-400 focus:ring-2 focus:ring-brand" />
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
            {sending ? 'Publishing...' : editing ? 'Save Changes' : 'Publish Announcement'}
          </button>
        </div>
      </form>
    </div>
  )
}