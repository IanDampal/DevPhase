import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline'
import { toISO } from '../../lib/dateRange'
import { bookingsOn, dayStatus } from '../../lib/availability'
import { formatLong, monthLabel } from '../../lib/staffFormat'
import type { Booking, AvailabilityStatus, Facility } from '../../types'

const WEEKDAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']

const DOT: Record<AvailabilityStatus, string> = { available: 'bg-emerald-500', partial: 'bg-amber-400', full: 'bg-gray-900' }
const PILL: Record<AvailabilityStatus, { text: string; note: string; cls: string }> = {
  available: { text: 'Available', note: 'Open for new bookings.', cls: 'bg-emerald-100 text-emerald-700' },
  partial: { text: 'Partially booked', note: 'Some of it is still open.', cls: 'bg-amber-100 text-amber-700' },
  full: { text: 'Fully booked', note: 'Nothing left on this date.', cls: 'bg-gray-900 text-white' },
}

interface AvailabilityCalendarProps {
  facility: Facility
  bookings: Booking[] | null // null while loading
  selected: string
  view: { year: number; month: number }
  onSelect: (iso: string) => void
  onViewChange: (view: { year: number; month: number }) => void
}

// Month calendar with a colored dot under each day: green = available, orange = partly booked, black = fully booked.
export default function AvailabilityCalendar({ facility, bookings, selected, view, onSelect, onViewChange }: AvailabilityCalendarProps) {
  const list = bookings ?? []
  const startDay = new Date(view.year, view.month, 1).getDay()
  const total = Math.ceil((startDay + new Date(view.year, view.month + 1, 0).getDate()) / 7) * 7
  const cells = Array.from({ length: total }, (_, i) => new Date(view.year, view.month, 1 - startDay + i))

  function shift(delta: number) {
    const d = new Date(view.year, view.month + delta, 1)
    onViewChange({ year: d.getFullYear(), month: d.getMonth() })
  }

  const status = dayStatus(facility, list, selected)
  const onDay = bookingsOn(facility, list, selected)

  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm" aria-label={`${facility.name} availability calendar`}>
      <h2 className="text-lg font-extrabold text-navy">{facility.name} Availability Calendar</h2>
      <p className="text-[11px] font-medium text-gray-500">Choose a date to view facility and room availability.</p>

      <div className="mt-4 flex items-center justify-between">
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => shift(-1)} aria-label="Previous month" className="flex h-6 w-6 items-center justify-center rounded text-gray-600 hover:bg-gray-100">
            <ChevronLeftIcon className="h-4 w-4" />
          </button>
          <p className="min-w-20 text-center text-sm font-extrabold text-gray-800" aria-live="polite">
            {monthLabel(view.year, view.month)}
          </p>
          <button type="button" onClick={() => shift(1)} aria-label="Next month" className="flex h-6 w-6 items-center justify-center rounded text-gray-600 hover:bg-gray-100">
            <ChevronRightIcon className="h-4 w-4" />
          </button>
        </div>
        <span className="rounded-full bg-gray-100 px-3 py-1 text-[10px] font-bold text-gray-600">Monthly view</span>
      </div>

      <div className="mt-3 grid grid-cols-7 gap-1.5 text-center">
        {WEEKDAYS.map((d) => (
          <span key={d} className="pb-1 text-[9px] font-bold tracking-wide text-gray-400">
            {d}
          </span>
        ))}
        {cells.map((d) => {
          const iso = toISO(d)
          const inMonth = d.getMonth() === view.month
          if (!inMonth) {
            return (
              <span key={iso} className="flex h-11 items-start justify-center rounded-lg bg-gray-100 pt-1.5 text-[11px] font-semibold text-gray-300" aria-hidden>
                {d.getDate()}
              </span>
            )
          }
          const s = bookings ? dayStatus(facility, list, iso) : null
          const isSelected = iso === selected
          return (
            <button
              key={iso}
              type="button"
              aria-pressed={isSelected}
              aria-label={`${formatLong(iso)}${s ? `, ${PILL[s].text}` : ''}`}
              onClick={() => onSelect(iso)}
              className={`flex h-11 flex-col items-center justify-center gap-1 rounded-lg text-[11px] font-bold text-gray-800 transition ${isSelected ? 'border-2 border-brand bg-brand/10' : 'border-2 border-transparent hover:bg-gray-50'}`}
            >
              {d.getDate()}
              <span className={`h-1.5 w-1.5 rounded-full ${s ? DOT[s] : 'bg-gray-200'}`} />
            </button>
          )
        })}
      </div>

      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[10px] font-medium text-gray-500" aria-label="Legend">
        {(['available', 'partial', 'full'] as const).map((k) => (
          <li key={k} className="flex items-center gap-1.5">
            <span className={`h-1.5 w-1.5 rounded-full ${DOT[k]}`} />
            {k === 'available' ? 'Available' : k === 'partial' ? 'Partially booked' : 'Fully booked'}
          </li>
        ))}
      </ul>

      <div className="mt-3 rounded-lg bg-gray-100 px-3 py-2.5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[8px] font-bold tracking-wider text-gray-500">SELECTED DATE</p>
            <p className="text-sm font-extrabold text-gray-800">{formatLong(selected)}</p>
            <p className="text-[10px] font-medium text-gray-500">{bookings ? PILL[status].note : 'Loading bookings...'}</p>
          </div>
          {bookings && <span className={`shrink-0 rounded-full px-3 py-1 text-[10px] font-bold ${PILL[status].cls}`}>{PILL[status].text}</span>}
        </div>
        {onDay.length > 0 && (
          <ul className="mt-2 space-y-0.5 border-t border-gray-200 pt-2 text-[10px] font-medium text-gray-600">
            {onDay.map((b) => (
              <li key={b.id}>
                <span className="font-bold text-gray-800">{b.customer}</span> · {b.room}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}