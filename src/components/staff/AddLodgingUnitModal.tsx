import { useEffect, useState, type FormEvent } from 'react'
import { XMarkIcon } from '@heroicons/react/24/solid'
import { createLodgingUnit } from '../../api/staffLodging'
import type { BillingType, FmuSection, LodgingUnit } from '../../types'

const BILLING: { value: BillingType; label: string }[] = [
  { value: 'salary', label: 'Employee Salary Deduction' },
  { value: 'tenant', label: 'Student / Tenant Rental' },
  { value: 'stall', label: 'Commercial Stall Billing' },
]

const inputClass = 'mt-1 h-10 w-full rounded-lg bg-gray-100 px-3 text-xs font-semibold text-gray-800 outline-none placeholder:text-gray-400 focus:ring-2 focus:ring-brand'

// Pop up for adding a lodging / service unit pill (like Staff House or Vendors) to a section.
export default function AddLodgingUnitModal({ section, onClose, onAdded }: { section: FmuSection; onClose: () => void; onAdded: (u: LodgingUnit) => void }) {
  const [name, setName] = useState('')
  const [label, setLabel] = useState('')
  const [billing, setBilling] = useState<BillingType>('salary')
  const [rate, setRate] = useState('')
  const [slots, setSlots] = useState('')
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
    const fee = Number(rate.replace(/,/g, ''))
    const count = Number(slots)
    if (!name.trim()) return setError('Please enter the unit / category name.')
    if (!label.trim()) return setError('Please enter a short pill label.')
    if (rate.trim() === '' || !Number.isFinite(fee) || fee < 0) return setError('Please enter the default monthly rate.')
    if (!Number.isInteger(count) || count < 1) return setError('Please enter how many units / slots there are.')
    setSending(true)
    try {
      const created = await createLodgingUnit({ sectionId: section.id, name, label, billing, rate: fee, slots: count })
      onAdded(created)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add the unit. Please try again.')
      setSending(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form role="dialog" aria-modal="true" aria-labelledby="add-unit-title" onSubmit={handleSubmit} className="relative max-h-[94dvh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200">
          <XMarkIcon className="h-4 w-4" />
        </button>

        <h2 id="add-unit-title" className="text-lg font-extrabold text-gray-900">
          Add New Lodging / Service Unit
        </h2>
        <p className="mt-0.5 pr-8 leading-snug text-[11px] font-medium text-gray-500">Add a new sub-unit pill under {section.name}.</p>

        <label htmlFor="unit-name" className="mt-4 block text-[11px] font-extrabold text-gray-800">
          Unit / Category Name
        </label>
        <input id="unit-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Guest House" className={inputClass} />

        <label htmlFor="unit-label" className="mt-3 block text-[11px] font-extrabold text-gray-800">
          Short Pill Label
        </label>
        <input id="unit-label" value={label} onChange={(e) => setLabel(e.target.value)} maxLength={14} placeholder="Guest House" className={inputClass} />

        <p className="mt-3 text-[11px] font-extrabold text-gray-800">Billing Type</p>
        <div className="mt-1 grid grid-cols-2 gap-2" role="group" aria-label="Billing type">
          {BILLING.map((b, i) => (
            <button
              key={b.value}
              type="button"
              aria-pressed={billing === b.value}
              onClick={() => setBilling(b.value)}
              className={`rounded-lg py-2.5 text-[10px] font-bold transition ${i === 0 ? 'col-span-2' : ''} ${billing === b.value ? 'bg-navy text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
            >
              {b.label}
            </button>
          ))}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="unit-rate" className="block text-[11px] font-extrabold text-gray-800">
              Default Monthly Rate (₱)
            </label>
            <input id="unit-rate" inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value)} placeholder="1,500.00" className={inputClass} />
          </div>
          <div>
            <label htmlFor="unit-slots" className="block text-[11px] font-extrabold text-gray-800">
              Total Units / Slots
            </label>
            <input id="unit-slots" type="number" min="1" step="1" inputMode="numeric" value={slots} onChange={(e) => setSlots(e.target.value)} placeholder="8" className={inputClass} />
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
            {sending ? 'Adding...' : 'Add Unit'}
          </button>
        </div>
      </form>
    </div>
  )
}