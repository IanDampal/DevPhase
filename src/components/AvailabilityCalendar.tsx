/* eslint-disable react-refresh/only-export-components -- these files also export small helpers used elsewhere */
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/solid'
import type { DayStatus } from '../types'

const WEEKDAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']

const DOT: Record<DayStatus, string> = {
  available: 'bg-green-500',
  partial: 'bg-amber-400',
  booked: 'bg-red-500',
}

export function dateKey(y: number, month0: number, d: number) {
  return `${y}-${String(month0 + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
}

interface AvailabilityCalendarProps {
  year: number
  month0: number
  selectedKey: string
  todayKey: string
  getStatus: (key: string) => DayStatus | null
  onSelect: (key: string) => void
  onPrev: () => void
  onNext: () => void
  canPrev: boolean
  canNext: boolean
}

export default function AvailabilityCalendar({
  year,
  month0,
  selectedKey,
  todayKey,
  getStatus,
  onSelect,
  onPrev,
  onNext,
  canPrev,
  canNext,
}: AvailabilityCalendarProps) {
  const firstWeekday = new Date(year, month0, 1).getDay()
  const daysInMonth = new Date(year, month0 + 1, 0).getDate()
  const monthLabel = new Date(year, month0, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

  const cells: (number | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ]

  return (
    <section className="rounded-3xl bg-white p-4 shadow-[0_4px_16px_rgba(0,0,0,0.12)]">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-extrabold text-navy">{monthLabel}</h3>
        <div className="flex gap-2">
          <button
            onClick={onPrev}
            disabled={!canPrev}
            aria-label="Previous month"
            className="flex h-7 w-7 items-center justify-center rounded-full border border-gray-300 text-navy disabled:opacity-30"
          >
            <ChevronLeftIcon className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={onNext}
            disabled={!canNext}
            aria-label="Next month"
            className="flex h-7 w-7 items-center justify-center rounded-full border border-gray-300 text-navy disabled:opacity-30"
          >
            <ChevronRightIcon className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-7 text-center text-[9px] font-bold text-gray-400">
        {WEEKDAYS.map((w) => (
          <span key={w}>{w}</span>
        ))}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-y-1 text-center">
        {cells.map((day, i) => {
          if (day === null) return <span key={`blank-${i}`} />
          const key = dateKey(year, month0, day)
          const past = key < todayKey
          const selected = key === selectedKey
          const status = past ? null : getStatus(key)
          return (
            <button
              key={key}
              disabled={past}
              onClick={() => onSelect(key)}
              aria-label={key}
              aria-pressed={selected}
              className="flex flex-col items-center gap-0.5 py-0.5 disabled:cursor-default"
            >
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${
                  selected ? 'bg-navy text-white' : past ? 'text-gray-300' : 'text-gray-800'
                }`}
              >
                {day}
              </span>
              <span className={`h-1.5 w-1.5 rounded-full ${status ? DOT[status] : 'bg-transparent'}`} />
            </button>
          )
        })}
      </div>

      <ul className="mt-3 flex justify-center gap-4 text-[10px] font-semibold text-gray-500">
        <li className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-green-500" />Available</li>
        <li className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-amber-400" />Partially booked</li>
        <li className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-red-500" />Booked</li>
      </ul>
    </section>
  )
}