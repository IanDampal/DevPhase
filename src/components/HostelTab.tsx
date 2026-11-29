import { useEffect, useState } from 'react'
import { getMonthAvailability, getSpaces } from '../api/hostel'
import type { DayStatus, MonthAvailability, Space, SpaceKind } from '../types'
import AvailabilityCalendar, { dateKey } from './AvailabilityCalendar'

type Filter = 'all' | SpaceKind

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All Spaces' },
  { id: 'hostel', label: 'Hostel Rooms' },
  { id: 'training', label: 'Training Hall' },
  { id: 'event', label: 'Event Rooms' },
]

const MAX_MONTHS_AHEAD = 12

const peso = (n: number) => new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 }).format(n)

function keyOf(d: Date) {
  return dateKey(d.getFullYear(), d.getMonth(), d.getDate())
}

function parseKey(key: string) {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

function dayHeading(key: string) {
  const d = parseKey(key)
  const weekday = d.toLocaleDateString('en-US', { weekday: 'short' })
  const month = d.toLocaleDateString('en-US', { month: 'long' })
  return `${weekday}, ${d.getDate()} ${month}`
}

function statusOf(spaces: Space[], booked: Record<number, number> | undefined): DayStatus | null {
  if (!booked || spaces.length === 0) return null
  const free = spaces.filter((s) => (booked[s.id] ?? 0) < s.units)
  if (free.length === 0) return 'booked'
  const anyBooked = spaces.some((s) => (booked[s.id] ?? 0) > 0)
  return anyBooked ? 'partial' : 'available'
}

function SpaceCard({ space, booked }: { space: Space; booked: number }) {
  const free = space.units - booked
  const soldOut = free <= 0

  let right: { text: string; className: string }
  if (soldOut) right = { text: space.units > 1 ? 'Fully booked' : 'Booked', className: 'text-red-600' }
  else if (space.unit === 'night') right = { text: `${free} room${free === 1 ? '' : 's'} available`, className: 'text-green-700' }
  else right = { text: space.hours ?? 'Available', className: 'text-gray-500' }

  return (
    <li className={`rounded-2xl bg-white p-4 shadow-[0_4px_12px_rgba(0,0,0,0.12)] ${soldOut ? 'opacity-70' : ''}`}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-base font-extrabold text-navy">{space.name}</p>
        <span className="rounded-full border border-gold bg-gold/20 px-3 py-0.5 text-[10px] font-bold text-navy">
          {space.capacity}
        </span>
      </div>
      <p className="mt-0.5 text-[11px] font-semibold text-gray-500">{space.detail}</p>
      <div className="mt-3 flex items-end justify-between">
        <p className="text-xl font-extrabold text-navy">
          {peso(space.price)}
          <span className="ml-1 text-xs font-semibold text-gray-500">/ {space.unit}</span>
        </p>
        <p className={`text-[11px] font-bold ${right.className}`}>{right.text}</p>
      </div>
    </li>
  )
}

export default function HostelTab() {
  const today = new Date()
  const todayKey = keyOf(today)

  const [spaces, setSpaces] = useState<Space[]>([])
  const [filter, setFilter] = useState<Filter>('all')
  const [view, setView] = useState({ year: today.getFullYear(), month0: today.getMonth() })
  const [selectedKey, setSelectedKey] = useState(todayKey)
  const [availability, setAvailability] = useState<MonthAvailability>({})

  useEffect(() => {
    let cancelled = false
    getSpaces().then((s) => !cancelled && setSpaces(s))
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    getMonthAvailability(view.year, view.month0).then((a) => {
      if (!cancelled) setAvailability((prev) => ({ ...prev, ...a }))
    })
    return () => {
      cancelled = true
    }
  }, [view])

  const visible = filter === 'all' ? spaces : spaces.filter((s) => s.kind === filter)
  const monthsFromNow = (view.year - today.getFullYear()) * 12 + view.month0 - today.getMonth()
  const startingPrice = Math.min(...spaces.filter((s) => s.kind === 'hostel').map((s) => s.price))

  const bookedToday = availability[selectedKey]
  const freeSpaces = bookedToday ? visible.filter((s) => (bookedToday[s.id] ?? 0) < s.units) : []

  function shiftMonth(delta: number) {
    const d = new Date(view.year, view.month0 + delta, 1)
    setView({ year: d.getFullYear(), month0: d.getMonth() })
  }

  return (
    <div className="mt-5">
      <section className="relative overflow-hidden rounded-3xl bg-navy px-5 py-5 shadow-xl">
        {Number.isFinite(startingPrice) && (
          <span className="absolute right-4 top-4 rounded-full bg-gold px-3 py-1 text-[10px] font-extrabold text-black">
            FROM {peso(startingPrice)}
          </span>
        )}
        <p className="text-[10px] font-bold text-white/80">CAMPUS ACCOMMODATION</p>
        <h2 className="mt-1 text-3xl font-extrabold leading-tight text-gold">
          YOUR STAY,
          <br />
          SORTED.
        </h2>
        <p className="mt-2 text-xs font-semibold text-white">Comfortable rooms. Simple rates.</p>
      </section>

      <div className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            aria-pressed={filter === f.id}
            className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-bold shadow ${
              filter === f.id ? 'bg-navy text-white' : 'bg-white text-navy'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="mt-3">
        <AvailabilityCalendar
          year={view.year}
          month0={view.month0}
          selectedKey={selectedKey}
          todayKey={todayKey}
          getStatus={(key) => statusOf(visible, availability[key])}
          onSelect={setSelectedKey}
          onPrev={() => shiftMonth(-1)}
          onNext={() => shiftMonth(1)}
          canPrev={monthsFromNow > 0}
          canNext={monthsFromNow < MAX_MONTHS_AHEAD}
        />
      </div>

      <div className="mt-5 flex items-center justify-between">
        <h3 className="text-lg font-extrabold text-navy">{dayHeading(selectedKey)}</h3>
        {bookedToday && (
          <span className={`rounded-full px-3 py-0.5 text-[10px] font-bold ${freeSpaces.length ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
            {freeSpaces.length ? `${freeSpaces.length} space${freeSpaces.length === 1 ? '' : 's'}` : 'Fully booked'}
          </span>
        )}
      </div>

      <ul className="mt-3 space-y-3">
        {bookedToday &&
          visible.map((s) => <SpaceCard key={s.id} space={s} booked={bookedToday[s.id] ?? 0} />)}
      </ul>

      <aside className="mt-4 rounded-2xl border border-gold/60 bg-gold/15 px-4 py-3">
        <p className="text-[10px] font-extrabold text-navy">WALK-IN BOOKINGS ONLY · READ-ONLY</p>
        <p className="mt-0.5 text-[11px] font-semibold text-gray-600">
          Visit the hostel front desk. Availability may change.
        </p>
      </aside>
    </div>
  )
}