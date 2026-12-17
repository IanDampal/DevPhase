import { useCallback, useRef, useState, type FormEvent } from 'react'
import { PlusIcon, XMarkIcon } from '@heroicons/react/24/solid'
import { submitBooking } from '../../api/staffFacilities'
import { spanCount } from '../../lib/availability'
import { peso } from '../../lib/format'
import { useDismiss } from '../../lib/useDismiss'
import { addDays, formatDMY } from '../../lib/staffFormat'
import type { Booking, Facility, FacilityType, HarvestPayment, RateUnit } from '../../types'
import { DateField, Field, inputClass, labelClass, SelectBox } from './FormBits'

const UNIT_WORD: Record<RateUnit, { plural: string; singular: string }> = {
  night: { plural: 'Nights', singular: 'night' },
  day: { plural: 'Days', singular: 'day' },
  hour: { plural: 'Hours', singular: 'hour' },
}

// Extra items a booking can include, by kind of facility.
const ADD_ONS: Record<FacilityType, string[]> = {
  venue: ['Chairs', 'Tables', 'Sound system', 'Projector', 'Microphone'],
  hostel: ['Extra bed', 'Extra pillow', 'Towels'],
  academic: ['Projector', 'Microphone', 'Whiteboard', 'Chairs'],
}

interface BookingFormProps {
  facility: Facility
  checkIn: string // the date chosen on the calendar
  onCheckInChange: (iso: string) => void
  onSaved: (b: Booking) => void
}

const money = (n: number) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

// "Log Booking Figure" form. Check-in follows the calendar; the quantity and fee fill themselves in from the dates and the facility's rate.
export default function BookingForm({ facility, checkIn, onCheckInChange, onSaved }: BookingFormProps) {
  const unit = facility.rateUnit
  const word = UNIT_WORD[unit]
  const year = new Date().getFullYear()

  const [customer, setCustomer] = useState('')
  const [roomPick, setRoomPick] = useState('')
  const [outPick, setOutPick] = useState('')
  const [hoursText, setHoursText] = useState('2')
  const [feeEdit, setFeeEdit] = useState<{ key: string; text: string } | null>(null)
  const [payment, setPayment] = useState<HarvestPayment>('Cash')
  const [addOns, setAddOns] = useState<string[]>([])
  const [addOpen, setAddOpen] = useState(false)
  const addRef = useRef<HTMLDivElement>(null)
  const closeAdd = useCallback(() => setAddOpen(false), [])
  useDismiss(addRef, addOpen, closeAdd)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [sending, setSending] = useState(false)

  const room = facility.rooms.includes(roomPick) ? roomPick : facility.rooms[0]
  const minOut = unit === 'night' ? addDays(checkIn, 1) : checkIn
  const checkOut = unit === 'hour' ? checkIn : outPick >= minOut ? outPick : minOut
  const qty = unit === 'hour' ? Math.floor(Number(hoursText)) || 0 : spanCount(unit, checkIn, checkOut)
  const autoFee = qty * facility.rate
  // a hand-typed fee only counts while the room, dates and quantity stay the same
  const feeKey = `${room}|${checkIn}|${checkOut}|${qty}`
  const feeText = feeEdit?.key === feeKey ? feeEdit.text : money(autoFee)
  const fee = Number(feeText.replace(/,/g, ''))

  function reset() {
    setCustomer('')
    setRoomPick('')
    setOutPick('')
    setHoursText('2')
    setFeeEdit(null)
    setPayment('Cash')
    setAddOns([])
    setError('')
    setSuccess('')
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setSuccess('')
    if (!customer.trim()) return setError('Please enter the customer or organizer name.')
    if (qty < 1) return setError(`Please enter how many ${word.plural.toLowerCase()}.`)
    if (!Number.isFinite(fee) || fee <= 0) return setError('Please enter the total fee.')
    setSending(true)
    try {
      const saved = await submitBooking({ facilityId: facility.id, room, customer, checkIn, checkOut, qty, fee, payment, addOns: addOns.length ? addOns : undefined })
      onSaved(saved)
      setCustomer('')
      setOutPick('')
      setAddOns([])
      setFeeEdit(null)
      setSuccess(`Booking saved for ${saved.customer}: ${peso(saved.fee)}.`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the booking. Please try again.')
    } finally {
      setSending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl bg-white p-4 shadow-sm lg:h-full lg:overflow-y-auto" aria-label="Log booking figure">
      <h2 className="text-lg font-extrabold text-navy">Log Booking Figure</h2>
      <p className="text-[11px] font-medium text-gray-500">Record a facility or room booking and its payment.</p>
      <hr className="mt-3 border-gray-200" />

      <div className="mt-3 space-y-2.5">
        <Field label="Customer/Organizer Name" htmlFor="booking-customer">
          <input id="booking-customer" value={customer} onChange={(e) => setCustomer(e.target.value)} placeholder="e.g. Dr. Maria Santos" className={inputClass} />
        </Field>

        <Field label="Facility/Room" htmlFor="booking-room">
          <SelectBox id="booking-room" value={room} onChange={(v) => setRoomPick(v)}>
            {facility.rooms.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </SelectBox>
        </Field>

        <div ref={addRef} className="relative">
          <p className={labelClass}>Add-Ons</p>
          <div className="mt-1 flex min-h-9 items-center justify-between gap-2 rounded-lg bg-gray-100 px-2 py-1">
            <div className="flex flex-wrap items-center gap-1.5">
              {addOns.length === 0 && <span className="px-1 text-[11px] font-medium text-gray-400">None added</span>}
              {addOns.map((a) => (
                <span key={a} className="flex items-center gap-1 rounded-md bg-[#dfe2f3] px-2 py-1 text-[10px] font-bold text-navy">
                  {a}
                  <button type="button" aria-label={`Remove ${a}`} onClick={() => setAddOns((cur) => cur.filter((x) => x !== a))} className="text-navy/60 hover:text-navy">
                    <XMarkIcon className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
            <button type="button" aria-label="Add an add-on" aria-expanded={addOpen} onClick={() => setAddOpen((o) => !o)} className="flex h-6 w-6 shrink-0 items-center justify-center rounded text-gray-600 hover:bg-gray-200">
              <PlusIcon className="h-4 w-4" />
            </button>
          </div>
          {addOpen && (
            <ul className="absolute right-0 top-full z-20 mt-1 w-48 overflow-hidden rounded-lg border border-gray-200 bg-white py-1 shadow-lg">
              {ADD_ONS[facility.type].filter((a) => !addOns.includes(a)).map((a) => (
                <li key={a}>
                  <button
                    type="button"
                    onClick={() => {
                      setAddOns((cur) => [...cur, a])
                      setAddOpen(false)
                    }}
                    className="block w-full px-3 py-2 text-left text-[11px] font-semibold text-gray-800 hover:bg-gray-50"
                  >
                    {a}
                  </button>
                </li>
              ))}
              {ADD_ONS[facility.type].every((a) => addOns.includes(a)) && <li className="px-3 py-2 text-[11px] font-medium text-gray-400">All add-ons added</li>}
            </ul>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <DateField id="booking-in" label="Check-In Date" value={checkIn} min={`${year - 1}-01-01`} format={formatDMY} onChange={onCheckInChange} />
          <DateField id="booking-out" label="Check-Out Date" value={checkOut} min={minOut} disabled={unit === 'hour'} alignRight format={formatDMY} onChange={setOutPick} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label={`Quantity (${word.plural})`} htmlFor="booking-qty">
            {unit === 'hour' ? (
              <input id="booking-qty" type="number" min="1" step="1" inputMode="numeric" value={hoursText} onChange={(e) => setHoursText(e.target.value)} className={inputClass} />
            ) : (
              <input id="booking-qty" readOnly value={`${qty} ${qty === 1 ? word.singular : word.singular + 's'}`} className={inputClass} />
            )}
          </Field>
          <Field label="Total Fee (₱)" htmlFor="booking-fee">
            <input id="booking-fee" inputMode="decimal" value={feeText} onChange={(e) => setFeeEdit({ key: feeKey, text: e.target.value })} className={inputClass} />
          </Field>
        </div>

        <div>
          <p className={`${labelClass} mb-1`}>Payment Method</p>
          <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Payment method">
            {(['Cash', 'Credit'] as const).map((p) => (
              <button key={p} type="button" role="radio" aria-checked={payment === p} onClick={() => setPayment(p)} className={`flex h-10 items-center gap-2 rounded-lg border px-3 text-[11px] font-semibold transition ${payment === p ? 'border-navy bg-white text-gray-900' : 'border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100'}`}>
                <span className={`flex h-3.5 w-3.5 items-center justify-center rounded-full border ${payment === p ? 'border-navy' : 'border-gray-400'}`}>{payment === p && <span className="h-2 w-2 rounded-full bg-navy" />}</span>
                {p}
              </button>
            ))}
          </div>
          {payment === 'Credit' && <p className="mt-1 text-[9px] font-medium text-gray-400">Credit: the customer books now and pays later.</p>}
        </div>

        <p className="text-[10px] font-medium text-gray-400">Booking figure only - no report will be generated.</p>
      </div>

      {error && (
        <p role="alert" className="mt-3 text-[11px] font-semibold text-red-600">
          {error}
        </p>
      )}
      {success && (
        <p role="status" className="mt-3 text-[11px] font-semibold text-emerald-700">
          {success}
        </p>
      )}

      <div className="mt-3 grid grid-cols-[1fr_2fr] gap-3">
        <button type="button" onClick={reset} className="h-10 rounded-lg border border-gray-300 text-xs font-bold text-gray-700 transition hover:bg-gray-50">
          Clear
        </button>
        <button type="submit" disabled={sending} className="h-10 rounded-lg bg-navy text-xs font-bold text-white transition hover:bg-brand disabled:opacity-60">
          {sending ? 'Saving...' : 'Save Booking Figure'}
        </button>
      </div>
    </form>
  )
}