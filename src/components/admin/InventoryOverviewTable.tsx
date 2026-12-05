import { useState } from 'react'
import { EllipsisHorizontalIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline'
import { levelMeta } from '../../lib/stockLevel'
import type { AdminInventoryItem } from '../../types'

export const PAGE_SIZE = 6

function ItemMenu({ item }: { item: AdminInventoryItem }) {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  return (
    <div className="relative">
      <button type="button" aria-label={`Actions for ${item.name}`} aria-expanded={open} onClick={() => setOpen((o) => !o)} onBlur={() => setTimeout(() => setOpen(false), 120)} className="rounded-full p-1 text-gray-500 hover:bg-gray-100">
        <EllipsisHorizontalIcon className="h-4 w-4" />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 z-10 mt-1 w-32 rounded-lg bg-white p-1 text-[10px] font-semibold shadow-lg ring-1 ring-gray-200">
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              void navigator.clipboard?.writeText(item.sku)
              setCopied(true)
              setTimeout(() => setOpen(false), 600)
            }}
            className="w-full rounded-md px-2.5 py-1.5 text-left text-gray-700 hover:bg-gray-100"
          >
            {copied ? 'Copied!' : 'Copy SKU'}
          </button>
        </div>
      )}
    </div>
  )
}

interface InventoryOverviewTableProps {
  rows: AdminInventoryItem[] // already filtered
  search: string
  onSearchChange: (v: string) => void
  unit: string
  onUnitChange: (v: string) => void
  page: number
  onPageChange: (n: number) => void
  selected: string[]
  onSelectedChange: (ids: string[]) => void
}

export default function InventoryOverviewTable({ rows, search, onSearchChange, unit, onUnitChange, page, onPageChange, selected, onSelectedChange }: InventoryOverviewTableProps) {
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE))
  const current = Math.min(page, pages)
  const start = (current - 1) * PAGE_SIZE
  const shown = rows.slice(start, start + PAGE_SIZE)
  const allShown = shown.length > 0 && shown.every((r) => selected.includes(r.id))
  const toggle = (id: string) => onSelectedChange(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id])
  const toggleAll = () => onSelectedChange(allShown ? selected.filter((id) => !shown.some((r) => r.id === id)) : Array.from(new Set([...selected, ...shown.map((r) => r.id)])))

  return (
    <section className="rounded-2xl bg-white p-4 shadow-[0_4px_4px_rgba(0,0,0,0.15)]" aria-label="Inventory overview">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-extrabold text-navy">Inventory overview</h2>
          <p className="text-[9px] font-medium text-gray-500">Manage stock and recommended replenishment</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex h-8 w-52 items-center gap-2 rounded-full bg-gray-100 px-3">
            <MagnifyingGlassIcon className="h-3.5 w-3.5 text-gray-400" />
            <input value={search} onChange={(e) => onSearchChange(e.target.value)} placeholder="Search inventory..." aria-label="Search inventory" className="w-full bg-transparent text-[10px] font-semibold outline-none placeholder:text-gray-400" />
          </label>
          <select value={unit} onChange={(e) => onUnitChange(e.target.value)} aria-label="Filter by unit" className="h-8 rounded-full bg-gray-100 px-3 text-[10px] font-bold text-gray-700 outline-none focus:ring-2 focus:ring-brand">
            <option value="all">Filters</option>
            <option value="panika">Panika-Hub</option>
            <option value="hatchery">Hatchery</option>
          </select>
        </div>
      </div>

      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[42rem] text-left text-[10px]">
          <thead>
            <tr className="border-b border-gray-200 text-[8px] font-bold uppercase text-gray-500">
              <th className="w-6 py-2 pr-2">
                <input type="checkbox" checked={allShown} onChange={toggleAll} aria-label="Select all items on this page" className="h-3 w-3 accent-navy" />
              </th>
              <th className="py-2 pr-3 font-bold">Item</th>
              <th className="px-3 py-2 font-bold">SKU</th>
              <th className="px-3 py-2 font-bold">IGP Unit</th>
              <th className="px-3 py-2 font-bold">On hand</th>
              <th className="px-3 py-2 font-bold">Reorder point</th>
              <th className="px-3 py-2 font-bold">Restock qty</th>
              <th className="px-3 py-2 font-bold">Status</th>
              <th className="w-8 py-2" />
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => {
              const m = levelMeta(r.level)
              return (
                <tr key={r.id} className="border-b border-gray-100 last:border-0">
                  <td className="py-2.5 pr-2">
                    <input type="checkbox" checked={selected.includes(r.id)} onChange={() => toggle(r.id)} aria-label={`Select ${r.name}`} className="h-3 w-3 accent-navy" />
                  </td>
                  <td className="py-2.5 pr-3 font-bold text-gray-800">{r.name}</td>
                  <td className="px-3 py-2.5 text-[9px] font-medium text-gray-400">{r.sku}</td>
                  <td className="px-3 py-2.5 font-semibold text-gray-700">{r.unitLabel}</td>
                  <td className="px-3 py-2.5 font-bold text-gray-800">{r.onHandText}</td>
                  <td className="px-3 py-2.5 font-semibold text-gray-700">{r.reorderText}</td>
                  <td className="px-3 py-2.5 font-bold text-gray-800">{r.restockText}</td>
                  <td className="px-3 py-2.5">
                    <span className={`inline-block rounded-full px-2.5 py-0.5 text-[9px] font-bold ${m.pill}`}>{m.label}</span>
                  </td>
                  <td className="py-2.5 text-right">
                    <ItemMenu item={r} />
                  </td>
                </tr>
              )
            })}
            {shown.length === 0 && (
              <tr>
                <td colSpan={9} className="py-10 text-center font-semibold text-gray-500">
                  No items match.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[9px] font-semibold text-gray-500">
        <span>{selected.length > 0 ? `${selected.length} selected · ` : ''}{rows.length === 0 ? 'Showing 0 items' : `Showing ${start + 1}-${Math.min(start + PAGE_SIZE, rows.length)} of ${rows.length.toLocaleString()} items`}</span>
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
      </div>
    </section>
  )
}