import { useState } from 'react'
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline'
import { MONTHS, parseISO, toISO } from '../../lib/dateRange'

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

function MiniSelect({ label, value, options, onChange }: { label: string; value: number; options: { value: number; text: string }[]; onChange: (v: number) => void }) {
  return (
    <label className="relative">
      <span className="sr-only">{label}</span>
      <select value={value} onChange={(e) => onChange(Number(e.target.value))} className="appearance-none rounded bg-transparent py-1 pl-1.5 pr-5 text-[11px] font-bold text-gray-800 outline-none hover:bg-gray-100 focus:ring-2 focus:ring-brand">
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

interface DateCalendarProps {
  value: string // selected day, or "" for none
  min: string // earliest day that can be picked
  max?: string // latest day that can be picked (leave out for no limit)
  onChange: (iso: string) => void
}

// Calendar for picking one day. Days before "min" (or after "max") are grayed out and cannot be picked.
export default function DateCalendar({ value, min, max, onChange }: DateCalendarProps) {
  const first = parseISO(value || min)
  const [view, setView] = useState({ month: first.getMonth(), year: first.getFullYear() })
  const minYear = parseISO(min).getFullYear()
  const maxYear = max ? parseISO(max).getFullYear() : minYear + 3
  const years = Array.from({ length: maxYear - minYear + 1 }, (_, i) => minYear + i)

  const startDay = new Date(view.year, view.month, 1).getDay()
  const total = Math.ceil((startDay + new Date(view.year, view.month + 1, 0).getDate()) / 7) * 7
  // 6 weeks at most: the days before the 1st and after the last day belong to the neighbouring months
  const cells = Array.from({ length: total }, (_, i) => new Date(view.year, view.month, 1 - startDay + i))

  function shift(delta: number) {
    const d = new Date(view.year, view.month + delta, 1)
    setView({ month: d.getMonth(), year: d.getFullYear() })
  }

  return (
    <div className="w-60 rounded-xl bg-white p-3 shadow-2xl ring-1 ring-black/10">
      <div className="mb-2 flex items-center justify-between gap-1">
        <button type="button" onClick={() => shift(-1)} aria-label="Previous month" className="flex h-6 w-6 items-center justify-center rounded text-gray-600 hover:bg-gray-100">
          <ChevronLeftIcon className="h-4 w-4" />
        </button>
        <div className="flex items-center">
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

      <div className="grid grid-cols-7 gap-y-0.5 text-center text-[11px] font-semibold">
        {cells.map((d) => {
          const iso = toISO(d)
          const inMonth = d.getMonth() === view.month
          const disabled = iso < min || (max !== undefined && iso > max) || !inMonth
          const selected = iso === value
          return (
            <button
              key={iso}
              type="button"
              disabled={disabled}
              aria-pressed={selected}
              onClick={() => onChange(iso)}
              className={`mx-auto flex h-7 w-7 items-center justify-center rounded-full transition ${
                selected ? 'bg-navy text-white' : disabled ? 'text-gray-300' : 'text-gray-800 hover:bg-gray-100'
              }`}
            >
              {d.getDate()}
            </button>
          )
        })}
      </div>
    </div>
  )
}