import { useState } from 'react'
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline'
import { MONTHS, parseISO, toISO } from '../../lib/dateRange'
import type { DateRange } from '../../types'

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

function MiniSelect({ label, value, options, onChange }: { label: string; value: number; options: { value: number; text: string }[]; onChange: (v: number) => void }) {
  return (
    <label className="relative">
      <span className="sr-only">{label}</span>
      <select value={value} onChange={(e) => onChange(Number(e.target.value))} className="appearance-none rounded bg-gray-100 py-1 pl-2 pr-5 text-[11px] font-bold text-gray-800 outline-none focus:ring-2 focus:ring-brand">
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.text}
          </option>
        ))}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute right-1 top-1/2 h-3 w-3 -translate-y-1/2 text-gray-500" />
    </label>
  )
}

interface RangeCalendarProps {
  range: DateRange
  onChange: (range: DateRange) => void
}

// Calendar for picking a start day and an end day. First click = start, second click = end.
export default function RangeCalendar({ range, onChange }: RangeCalendarProps) {
  const start = parseISO(range.from)
  const [view, setView] = useState({ month: start.getMonth(), year: start.getFullYear() })
  const [pickedStart, setPickedStart] = useState<string | null>(null) // set while waiting for the end day

  const thisYear = new Date().getFullYear()
  const years = Array.from({ length: 5 }, (_, i) => thisYear - 3 + i)
  const firstWeekday = new Date(view.year, view.month, 1).getDay()
  const daysInMonth = new Date(view.year, view.month + 1, 0).getDate()
  const cells = [...Array(firstWeekday).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)]

  const from = pickedStart ?? range.from
  const to = pickedStart ?? range.to

  function shift(delta: number) {
    const d = new Date(view.year, view.month + delta, 1)
    setView({ month: d.getMonth(), year: d.getFullYear() })
  }

  function pick(day: number) {
    const iso = toISO(new Date(view.year, view.month, day))
    if (!pickedStart) {
      setPickedStart(iso)
      return
    }
    const [a, b] = iso < pickedStart ? [iso, pickedStart] : [pickedStart, iso]
    setPickedStart(null)
    onChange({ from: a, to: b })
  }

  return (
    <div className="w-64 rounded-xl bg-white p-3 shadow-2xl ring-1 ring-black/5">
      <div className="mb-2 flex items-center justify-between gap-1">
        <button type="button" onClick={() => shift(-1)} aria-label="Previous month" className="flex h-6 w-6 items-center justify-center rounded text-gray-600 hover:bg-gray-100">
          <ChevronLeftIcon className="h-4 w-4" />
        </button>
        <div className="flex items-center gap-1">
          <MiniSelect label="Month" value={view.month} options={MONTHS.map((m, i) => ({ value: i, text: m }))} onChange={(month) => setView({ ...view, month })} />
          <MiniSelect label="Year" value={view.year} options={years.map((y) => ({ value: y, text: String(y) }))} onChange={(year) => setView({ ...view, year })} />
        </div>
        <button type="button" onClick={() => shift(1)} aria-label="Next month" className="flex h-6 w-6 items-center justify-center rounded text-gray-600 hover:bg-gray-100">
          <ChevronRightIcon className="h-4 w-4" />
        </button>
      </div>

      <div className="grid grid-cols-7 text-center text-[10px] font-bold text-gray-500">
        {WEEKDAYS.map((d, i) => (
          <span key={i} className="py-1">
            {d}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7 text-center text-[11px] font-semibold text-gray-800">
        {cells.map((day, i) => {
          if (day === null) return <span key={`e${i}`} />
          const iso = toISO(new Date(view.year, view.month, day))
          const isEnd = iso === from || iso === to
          const inside = iso > from && iso < to
          return (
            <button
              key={iso}
              type="button"
              onClick={() => pick(day)}
              aria-pressed={isEnd}
              className={`my-0.5 h-7 ${inside ? 'bg-[#c9c8e6]' : ''} ${iso === from && from !== to ? 'rounded-l-full' : ''} ${iso === to && from !== to ? 'rounded-r-full' : ''} ${isEnd ? 'bg-[#c9c8e6]' : ''}`}
            >
              <span className={`mx-auto flex h-7 w-7 items-center justify-center rounded-full ${isEnd ? 'bg-navy text-white' : inside ? '' : 'hover:bg-gray-100'}`}>{day}</span>
            </button>
          )
        })}
      </div>

      {pickedStart && <p className="mt-2 text-center text-[10px] font-semibold text-gray-500">Now pick the end date.</p>}
    </div>
  )
}