import { useEffect, useState, type FormEvent } from 'react'
import { XMarkIcon } from '@heroicons/react/24/solid'
import { createFacility } from '../../api/staffFacilities'
import type { Facility, FacilityType, FmuSection, RateUnit } from '../../types'

const TYPES: { value: FacilityType; label: string }[] = [
  { value: 'venue', label: 'Venue / Hall' },
  { value: 'hostel', label: 'Hostel Room' },
  { value: 'academic', label: 'Academic Facility' },
]
const RATE_UNITS: { value: RateUnit; label: string }[] = [
  { value: 'day', label: 'Per Day' },
  { value: 'night', label: 'Per Night' },
  { value: 'hour', label: 'Per Hour' },
]

const inputClass = 'mt-1 h-10 w-full rounded-lg bg-gray-100 px-3 text-xs font-semibold text-gray-800 outline-none placeholder:text-gray-400 focus:ring-2 focus:ring-brand'

function Segmented<T extends string>({ label, options, value, onChange }: { label: string; options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div>
      <p className="text-[11px] font-extrabold text-gray-800">{label}</p>
      <div className="mt-1 grid grid-cols-3 gap-2" role="group" aria-label={label}>
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={value === o.value}
            onClick={() => onChange(o.value)}
            className={`rounded-lg py-2.5 text-[10px] font-bold transition ${value === o.value ? 'bg-navy text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}

// Pop up for adding a facility pill (a new tab) to the current section.
export default function AddFacilityModal({ section, onClose, onAdded }: { section: FmuSection; onClose: () => void; onAdded: (f: Facility) => void }) {
  const [name, setName] = useState('')
  const [label, setLabel] = useState('')
  const [type, setType] = useState<FacilityType>('venue')
  const [capacity, setCapacity] = useState('')
  const [rate, setRate] = useState('')
  const [rateUnit, setRateUnit] = useState<RateUnit>('day')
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
    const cap = Number(capacity)
    const fee = Number(rate.replace(/,/g, ''))
    if (!name.trim()) return setError('Please enter the facility / building name.')
    if (!label.trim()) return setError('Please enter a short pill label.')
    if (!Number.isFinite(cap) || cap <= 0) return setError('Please enter the max capacity.')
    if (!Number.isFinite(fee) || fee < 0 || rate.trim() === '') return setError('Please enter the default rate.')
    setSending(true)
    try {
      const created = await createFacility({ sectionId: section.id, name, label, type, capacity: Math.floor(cap), rate: fee, rateUnit })
      onAdded(created)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add the facility. Please try again.')
      setSending(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form role="dialog" aria-modal="true" aria-labelledby="add-facility-title" onSubmit={handleSubmit} className="relative max-h-[94dvh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200">
          <XMarkIcon className="h-4 w-4" />
        </button>

        <h2 id="add-facility-title" className="text-lg font-extrabold text-gray-900">
          Add New Facility
        </h2>
        <p className="mt-0.5 pr-8 leading-snug text-[11px] font-medium text-gray-500">Add a new venue or facility pill to {section.name}.</p>

        <label htmlFor="facility-name" className="mt-4 block text-[11px] font-extrabold text-gray-800">
          Facility / Building Name
        </label>
        <input id="facility-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="New Student Center" className={inputClass} />

        <label htmlFor="facility-label" className="mt-3 block text-[11px] font-extrabold text-gray-800">
          Short Pill Label
        </label>
        <input id="facility-label" value={label} onChange={(e) => setLabel(e.target.value)} maxLength={14} placeholder="NSC" className={inputClass} />

        <div className="mt-3">
          <Segmented label="Facility Type" options={TYPES} value={type} onChange={setType} />
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="facility-capacity" className="block text-[11px] font-extrabold text-gray-800">
              Max Capacity (Pax)
            </label>
            <input id="facility-capacity" type="number" min="1" step="1" inputMode="numeric" value={capacity} onChange={(e) => setCapacity(e.target.value)} placeholder="200" className={inputClass} />
          </div>
          <div>
            <label htmlFor="facility-rate" className="block text-[11px] font-extrabold text-gray-800">
              Default Rate (₱)
            </label>
            <input id="facility-rate" inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value)} placeholder="3,500.00" className={inputClass} />
          </div>
        </div>

        <div className="mt-3">
          <Segmented label="Rate Unit" options={RATE_UNITS} value={rateUnit} onChange={setRateUnit} />
        </div>

        {error && (
          <p role="alert" className="mt-3 text-xs font-semibold text-red-600">
            {error}
          </p>
        )}

        <div className="mt-5 grid grid-cols-[1fr_2fr] gap-3">
          <button type="button" onClick={onClose} className="rounded-lg border border-gray-300 py-2.5 text-xs font-bold text-gray-700 transition hover:bg-gray-50">
            Cancel
          </button>
          <button type="submit" disabled={sending} className="rounded-lg bg-navy py-2.5 text-xs font-bold text-white transition hover:bg-brand disabled:opacity-60">
            {sending ? 'Adding...' : 'Add Facility'}
          </button>
        </div>
      </form>
    </div>
  )
}