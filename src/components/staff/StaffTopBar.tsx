import { useCallback, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRightStartOnRectangleIcon, ChevronDownIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline'
import { useAuth } from '../../context/auth'
import { MONTHS, parseISO } from '../../lib/dateRange'
import { useDismiss } from '../../lib/useDismiss'
import type { DateRange } from '../../types'
import NotificationsPanel from './NotificationsPanel'
import ClockPill from './ClockPill'
import RangeCalendar from './RangeCalendar'

function Pill({ children }: { children: string }) {
  return (
    <span className="flex items-center gap-1 rounded-md bg-white py-1.5 pl-2.5 pr-1.5 text-[11px] font-bold text-gray-700 shadow-sm">
      {children}
      <ChevronDownIcon className="h-3 w-3 text-gray-500" />
    </span>
  )
}

interface StaffTopBarProps {
  // Give a range to show the date range picker. Without it the bar shows the clock instead.
  range?: DateRange
  onRangeChange?: (range: DateRange) => void
  // Give these to control the search box from the page (for example to filter a list).
  search?: string
  onSearchChange?: (value: string) => void
  // Text to show in place of the clock (for example the current season on the forecast page).
  pill?: string
}

// Search box, date range (or clock), notifications and log out.
export default function StaffTopBar({ range, onRangeChange, search: searchProp, onSearchChange, pill }: StaffTopBarProps) {
  const navigate = useNavigate()
  const { signOut } = useAuth()
  const [ownSearch, setOwnSearch] = useState('')
  const search = searchProp ?? ownSearch
  const setSearch = onSearchChange ?? setOwnSearch
  const [calendarOpen, setCalendarOpen] = useState(false)
  const calendarRef = useRef<HTMLDivElement>(null)
  const closeCalendar = useCallback(() => setCalendarOpen(false), [])
  useDismiss(calendarRef, calendarOpen, closeCalendar)

  const from = range ? parseISO(range.from) : null
  const to = range ? parseISO(range.to) : null

  function logOut() {
    signOut()
    navigate('/staff/login', { replace: true })
  }

  return (
    <header className="flex flex-wrap items-center gap-3">
      <label className="relative min-w-52 max-w-md flex-1">
        <span className="sr-only">Search</span>
        <MagnifyingGlassIcon className="pointer-events-none absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search..."
          className="h-12 w-full rounded-full bg-white pl-11 pr-5 text-sm font-bold text-gray-700 shadow-sm outline-none placeholder:text-gray-500 focus:ring-2 focus:ring-brand"
        />
      </label>

      {/* The date and the buttons stay on the right. */}
      <div className="ml-auto flex flex-wrap items-center gap-3">
      {/* Date range: click it to open the calendar */}
      {range && from && to && onRangeChange ? (
      <div ref={calendarRef} className="relative">
        <button
          type="button"
          onClick={() => setCalendarOpen((o) => !o)}
          aria-label={`Date range ${range.from} to ${range.to}`}
          aria-expanded={calendarOpen}
          className="flex items-center gap-1.5 rounded-md"
        >
          <Pill>{MONTHS[from.getMonth()]}</Pill>
          <Pill>{String(from.getFullYear())}</Pill>
          <span className="text-xs font-bold text-gray-500">-</span>
          <Pill>{MONTHS[to.getMonth()]}</Pill>
          <Pill>{String(to.getFullYear())}</Pill>
        </button>
        {calendarOpen && (
          <div className="absolute right-0 top-full z-30 mt-2">
            <RangeCalendar
              range={range}
              onChange={(r) => {
                onRangeChange(r)
                setCalendarOpen(false)
              }}
            />
          </div>
        )}
      </div>
      ) : pill ? (
        <span className="rounded-md bg-white px-3 py-2 text-[10px] font-bold text-gray-700 shadow-sm">{pill}</span>
      ) : (
        <ClockPill />
      )}

      <div className="flex items-center gap-2">
        <NotificationsPanel />
        <button type="button" onClick={logOut} aria-label="Log out" className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-navy shadow-sm transition hover:bg-gray-50">
          <ArrowRightStartOnRectangleIcon className="h-5 w-5" />
        </button>
      </div>
      </div>
    </header>
  )
}