import { useMemo, useState } from 'react'
import { ChevronDownIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline'
import { hatcheryStatus, totalsText } from '../../lib/hatchery'
import { peso } from '../../lib/format'
import type { HatcheryItem, HatcheryStatus } from '../../types'

const PAGE_SIZE = 10
const STATUS: Record<HatcheryStatus, { label: string; cls: string }> = {
  available: { label: 'Available', cls: 'bg-emerald-100 text-emerald-700' },
  limited: { label: 'Limited', cls: 'bg-gold text-navy' },
  'sold-out': { label: 'Sold out', cls: 'bg-red-100 text-red-600' },
}

type StatusFilter = 'all' | 'available' | 'limited' | 'sold-out' // "available" here means anything with stock left, "limited" included

function FilterSelect({ label, value, onChange, children }: { label: string; value: string; onChange: (v: string) => void; children: React.ReactNode }) {
  return (
    <label className="relative">
      <span className="sr-only">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="h-8 appearance-none rounded-md border border-gray-200 bg-white pl-2.5 pr-7 text-[10px] font-bold text-gray-700 outline-none focus:ring-2 focus:ring-brand">
        {children}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-gray-500" />
    </label>
  )
}

interface HatcheryStockTableProps {
  items: HatcheryItem[] | null
  search: string
  onSearchChange: (v: string) => void
  onUpdate: (i: HatcheryItem) => void
}

// "Hatchery Stock for Sale" card: filters, the item table and the page buttons.
export default function HatcheryStockTable({ items, search, onSearchChange, onUpdate }: HatcheryStockTableProps) {
  const [category, setCategory] = useState('all')
  const [unit, setUnit] = useState('all')
  const [status, setStatus] = useState<StatusFilter>('all')
  const [pageRaw, setPageRaw] = useState(1)

  const all = useMemo(() => items ?? [], [items])
  const sellable = all.filter((i) => i.stock > 0).length
  const soldOut = all.length - sellable
  const categories = useMemo(() => Array.from(new Set(all.map((i) => i.category))), [all])
  const units = useMemo(() => Array.from(new Set(all.map((i) => i.unit))), [all])

  const q = search.trim().toLowerCase()
  const rows = all.filter((i) => {
    const st = hatcheryStatus(i)
    return (
      (category === 'all' || i.category === category) &&
      (unit === 'all' || i.unit === unit) &&
      (status === 'all' || (status === 'available' ? i.stock > 0 : st === status)) &&
      (!q || `${i.name} ${i.code}`.toLowerCase().includes(q))
    )
  })
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE))
  const page = Math.min(pageRaw, pages)
  const shown = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const filtered = category !== 'all' || unit !== 'all' || status !== 'all' || q !== ''

  function change<T>(setter: (v: T) => void) {
    return (v: T) => {
      setter(v)
      setPageRaw(1)
    }
  }

  function reset() {
    setCategory('all')
    setUnit('all')
    setStatus('all')
    onSearchChange('')
    setPageRaw(1)
  }

  const chip = (key: StatusFilter, text: string, n: number, danger = false) => (
    <button
      key={key}
      type="button"
      aria-pressed={status === key}
      onClick={() => change(setStatus)(key)}
      className={`rounded-md px-3 py-1.5 text-[10px] font-bold transition ${status === key ? (danger ? 'bg-red-600 text-white' : 'bg-navy text-white') : danger ? 'border border-red-300 bg-white text-red-600 hover:bg-red-50' : 'border border-gray-200 bg-white text-gray-700 hover:bg-gray-50'}`}
    >
      {text} <span className={status === key ? 'text-white/80' : 'opacity-70'}>{n}</span>
    </button>
  )

  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm" aria-label="Hatchery stock for sale">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-extrabold text-navy">Hatchery Stock for Sale</h2>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Stock level">
          {chip('all', 'All items', all.length)}
          {chip('available', 'Available', sellable)}
          {chip('sold-out', 'Sold out', soldOut, true)}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 border-y border-gray-100 py-3">
        <label className="relative min-w-48 flex-1">
          <span className="sr-only">Search item or code</span>
          <MagnifyingGlassIcon className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={(e) => change(onSearchChange)(e.target.value)} placeholder="Search item or code..." className="h-8 w-full rounded-md border border-gray-200 bg-white pl-8 pr-3 text-[11px] font-semibold text-gray-700 outline-none placeholder:text-gray-400 focus:ring-2 focus:ring-brand" />
        </label>
        <FilterSelect label="Category" value={category} onChange={change(setCategory)}>
          <option value="all">Category: All</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              Category: {c}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect label="Unit" value={unit} onChange={change(setUnit)}>
          <option value="all">Unit: All</option>
          {units.map((u) => (
            <option key={u} value={u}>
              Unit: {u}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect label="Status" value={status} onChange={(v) => change(setStatus)(v as StatusFilter)}>
          <option value="all">Status: All</option>
          <option value="available">Status: Available</option>
          <option value="limited">Status: Limited</option>
          <option value="sold-out">Status: Sold out</option>
        </FilterSelect>
        <button type="button" onClick={reset} disabled={!filtered} className="h-8 rounded-md px-2 text-[10px] font-bold text-gray-500 transition hover:text-navy disabled:opacity-50 disabled:hover:text-gray-500">
          Reset filters
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[40rem] border-collapse text-left text-[11px]">
          <thead>
            <tr className="text-[10px] font-bold text-gray-400">
              <th className="py-2 pr-2 font-bold">Item</th>
              <th className="py-2 pr-2 font-bold">Batch / Code</th>
              <th className="py-2 pr-2 font-bold">Unit</th>
              <th className="py-2 pr-2 font-bold">Available Stock</th>
              <th className="py-2 pr-2 font-bold">Unit price (₱)</th>
              <th className="py-2 pr-2 font-bold">Status</th>
              <th className="py-2 text-right font-bold">Action</th>
            </tr>
          </thead>
          <tbody>
            {!items && (
              <tr>
                <td colSpan={7} className="py-10 text-center font-semibold text-gray-500">
                  Loading stock...
                </td>
              </tr>
            )}
            {items && shown.length === 0 && (
              <tr>
                <td colSpan={7} className="py-10 text-center font-semibold text-gray-500">
                  {all.length === 0 ? 'No items yet. Use "+ Log Harvest Stock" to add one.' : 'No items match your filters.'}
                </td>
              </tr>
            )}
            {shown.map((i) => {
              const st = hatcheryStatus(i)
              return (
                <tr key={i.id} className="border-t border-gray-100 text-gray-700">
                  <td className="py-2.5 pr-2 font-extrabold text-gray-900">{i.name}</td>
                  <td className="py-2.5 pr-2 font-semibold text-gray-500">{i.code}</td>
                  <td className="py-2.5 pr-2 font-semibold">{i.unit}</td>
                  <td className={`py-2.5 pr-2 font-extrabold ${st === 'sold-out' ? 'text-red-600' : 'text-gray-900'}`}>{i.stock}</td>
                  <td className="py-2.5 pr-2 font-bold">{peso(i.price)}</td>
                  <td className="py-2.5 pr-2">
                    <span className={`rounded-full px-2.5 py-0.5 text-[9px] font-bold ${STATUS[st].cls}`}>{STATUS[st].label}</span>
                  </td>
                  <td className="py-2.5 text-right">
                    <button type="button" onClick={() => onUpdate(i)} aria-label={`Update stock for ${i.name}`} className="rounded-md bg-gray-200 px-3 py-1.5 text-[10px] font-bold text-gray-800 transition hover:bg-gray-300">
                      Update Stock
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-3 text-[10px] font-medium text-gray-500">
        <p>{rows.length === 0 ? 'Showing 0 of 0 items' : `Showing ${(page - 1) * PAGE_SIZE + 1}-${(page - 1) * PAGE_SIZE + shown.length} of ${rows.length} items`}</p>
        <p>{totalsText(all) || '0 units'}</p>
        <div className="flex items-center gap-1.5">
          <button type="button" disabled={page <= 1} onClick={() => setPageRaw(page - 1)} className="rounded-md border border-gray-200 px-3 py-1 font-bold text-gray-600 transition hover:bg-gray-50 disabled:opacity-40">
            Previous
          </button>
          <span className="flex h-6 min-w-6 items-center justify-center rounded-md bg-navy px-2 font-bold text-white" aria-current="page">
            {page}
          </span>
          <button type="button" disabled={page >= pages} onClick={() => setPageRaw(page + 1)} className="rounded-md border border-gray-200 px-3 py-1 font-bold text-gray-600 transition hover:bg-gray-50 disabled:opacity-40">
            Next
          </button>
        </div>
      </div>
    </section>
  )
}