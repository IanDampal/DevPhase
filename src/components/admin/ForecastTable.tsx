import { ArrowDownTrayIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline'
import type { AdminForecastRow, ForecastStatus } from '../../types'

export const FORECAST_PAGE_SIZE = 8

const STATUS: Record<ForecastStatus, { label: string; pill: string }> = {
  critical: { label: 'Critical', pill: 'bg-red-100 text-red-700' },
  prep: { label: 'High Demand', pill: 'bg-gold text-gray-900' },
  sufficient: { label: 'Sufficient', pill: 'bg-emerald-100 text-emerald-700' },
}

export type ForecastFilter = 'all' | ForecastStatus

interface ForecastTableProps {
  rows: AdminForecastRow[] // after the filter chips and search
  counts: Record<'all' | ForecastStatus, number>
  filter: ForecastFilter
  onFilterChange: (f: ForecastFilter) => void
  search: string
  onSearchChange: (v: string) => void
  page: number
  onPageChange: (n: number) => void
  onExport: () => void
  seasonRange: string
}

const CHIPS: { id: ForecastFilter; label: string }[] = [
  { id: 'all', label: 'All Items' },
  { id: 'critical', label: 'Critical Restock' },
  { id: 'prep', label: 'Facility Prep' },
  { id: 'sufficient', label: 'Sufficient' },
]

export default function ForecastTable({ rows, counts, filter, onFilterChange, search, onSearchChange, page, onPageChange, onExport, seasonRange }: ForecastTableProps) {
  const pages = Math.max(1, Math.ceil(rows.length / FORECAST_PAGE_SIZE))
  const current = Math.min(page, pages)
  const start = (current - 1) * FORECAST_PAGE_SIZE
  const shown = rows.slice(start, start + FORECAST_PAGE_SIZE)

  return (
    <section className="rounded-2xl bg-white p-4 shadow-[0_4px_4px_rgba(0,0,0,0.15)]" aria-label="Seasonal demand and restocking schedule">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-extrabold text-navy">Seasonal Demand &amp; Restocking Schedule</h2>
        <button type="button" onClick={onExport} className="flex h-8 items-center gap-1.5 rounded-full bg-navy px-4 text-[10px] font-bold text-white transition hover:bg-brand">
          <ArrowDownTrayIcon className="h-3.5 w-3.5" />
          Export Restock Order
        </button>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Status" className="flex flex-wrap gap-2">
          {CHIPS.map((c) => (
            <button key={c.id} type="button" aria-pressed={filter === c.id} onClick={() => onFilterChange(c.id)} className={`h-7 rounded-full px-3 text-[10px] font-bold ring-1 transition ${filter === c.id ? 'bg-navy text-white ring-navy' : 'bg-white text-gray-800 ring-gray-300 hover:bg-gray-50'}`}>
              {c.label} ({counts[c.id]})
            </button>
          ))}
        </div>
        <label className="flex h-8 w-56 items-center gap-2 rounded-full bg-gray-100 px-3">
          <MagnifyingGlassIcon className="h-3.5 w-3.5 text-gray-400" />
          <input value={search} onChange={(e) => onSearchChange(e.target.value)} placeholder="Search items or facilities..." aria-label="Search items or facilities" className="w-full bg-transparent text-[10px] font-semibold outline-none placeholder:text-gray-400" />
        </label>
      </div>

      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[44rem] text-left text-[10px]">
          <thead>
            <tr className="border-b border-gray-200 text-[8px] font-bold uppercase text-gray-500">
              <th className="py-2 pr-3 font-bold">Item / Facility</th>
              <th className="px-3 py-2 font-bold">Unit</th>
              <th className="px-3 py-2 font-bold">Current stock</th>
              <th className="px-3 py-2 font-bold">Forecasted demand</th>
              <th className="px-3 py-2 font-bold">Recommended restock</th>
              <th className="px-3 py-2 font-bold">Order by</th>
              <th className="px-3 py-2 font-bold">Status</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.id} className="border-b border-gray-100 last:border-0">
                <td className="py-3 pr-3 font-bold text-gray-800">{r.name}</td>
                <td className="px-3 py-3 font-semibold text-gray-700">{r.unitLabel}</td>
                <td className="px-3 py-3 font-semibold text-gray-700">{r.stockText}</td>
                <td className="px-3 py-3 font-semibold text-gray-700">{r.demandText}</td>
                <td className={`px-3 py-3 font-bold ${r.status === 'sufficient' ? 'text-emerald-700' : 'text-gray-900'}`}>{r.restockText}</td>
                <td className="px-3 py-3 font-semibold text-gray-700">{r.orderBy || '—'}</td>
                <td className="px-3 py-3">
                  <span className={`inline-block rounded-full px-2.5 py-0.5 text-[9px] font-bold ${STATUS[r.status].pill}`}>{STATUS[r.status].label}</span>
                </td>
              </tr>
            ))}
            {shown.length === 0 && (
              <tr>
                <td colSpan={7} className="py-10 text-center font-semibold text-gray-500">
                  No items match.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[9px] font-semibold text-gray-500">
        <span>{rows.length === 0 ? 'Showing 0 items' : `Showing ${start + 1}-${Math.min(start + FORECAST_PAGE_SIZE, rows.length)} of ${rows.length} items`}</span>
        <nav className="flex items-center gap-1" aria-label="Pages">
          <button type="button" disabled={current <= 1} onClick={() => onPageChange(current - 1)} className="rounded-full px-2.5 py-1 hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-transparent">
            Previous
          </button>
          {Array.from({ length: Math.min(pages, 5) }, (_, i) => {
            const n = pages <= 5 ? i + 1 : Math.min(Math.max(current - 2, 1), pages - 4) + i
            return (
              <button key={n} type="button" aria-current={n === current ? 'page' : undefined} onClick={() => onPageChange(n)} className={`h-6 w-6 rounded-full font-bold ${n === current ? 'bg-navy text-white' : 'hover:bg-gray-100'}`}>
                {n}
              </button>
            )
          })}
          <button type="button" disabled={current >= pages} onClick={() => onPageChange(current + 1)} className="rounded-full px-2.5 py-1 hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-transparent">
            Next
          </button>
        </nav>
        <span>Season: {seasonRange}</span>
      </div>
    </section>
  )
}