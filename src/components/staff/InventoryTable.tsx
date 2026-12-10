import { useMemo, useState } from 'react'
import { ChevronDownIcon, CubeIcon, MagnifyingGlassIcon, Cog6ToothIcon } from '@heroicons/react/24/outline'
import { peso } from '../../lib/format'
import { inventoryStatus } from '../../lib/inventory'
import type { InventoryStatus, InventoryVariant } from '../../types'

const PAGE_SIZE = 10

const STATUS: Record<InventoryStatus, { label: string; cls: string }> = {
  in: { label: 'In stock', cls: 'bg-emerald-100 text-emerald-700' },
  low: { label: 'Low stock', cls: 'bg-red-100 text-red-600' },
  out: { label: 'Out of stock', cls: 'bg-red-200 text-red-700' },
}

type StockFilter = 'all' | InventoryStatus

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

interface InventoryTableProps {
  variants: InventoryVariant[] | null // null while loading
  search: string
  onSearchChange: (v: string) => void
  onRequest: (v: InventoryVariant) => void
  onManage: (v: InventoryVariant) => void
  requested: number[] // ids that already have a restock request waiting for the delivery
}

// The "Merchandise" card: filters, status chips, the variant table and the page buttons.
export default function InventoryTable({ variants, search, onSearchChange, onRequest, onManage, requested }: InventoryTableProps) {
  const [category, setCategory] = useState('all')
  const [size, setSize] = useState('all')
  const [stock, setStock] = useState<StockFilter>('all')
  const [pageRaw, setPageRaw] = useState(1)

  const all = useMemo(() => variants ?? [], [variants])
  const counts = useMemo(() => ({ all: all.length, low: all.filter((v) => inventoryStatus(v) === 'low').length, out: all.filter((v) => inventoryStatus(v) === 'out').length }), [all])
  const categories = useMemo(() => Array.from(new Set(all.map((v) => v.category))), [all])
  const sizes = useMemo(() => Array.from(new Set(all.map((v) => v.size).filter((s): s is string => !!s))), [all])

  const q = search.trim().toLowerCase()
  const rows = all.filter(
    (v) =>
      (category === 'all' || v.category === category) &&
      (size === 'all' || v.size === size) &&
      (stock === 'all' || inventoryStatus(v) === stock) &&
      (!q || `${v.name} ${v.color} ${v.sku}`.toLowerCase().includes(q)),
  )
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE))
  const page = Math.min(pageRaw, pages)
  const shown = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const unitsInStock = all.reduce((sum, v) => sum + v.stock, 0)

  const filtered = category !== 'all' || size !== 'all' || stock !== 'all' || q !== ''

  function change<T>(setter: (v: T) => void) {
    return (v: T) => {
      setter(v)
      setPageRaw(1)
    }
  }

  function reset() {
    setCategory('all')
    setSize('all')
    setStock('all')
    onSearchChange('')
    setPageRaw(1)
  }

  const chip = (key: StockFilter, text: string, n: number) => (
    <button
      key={key}
      type="button"
      aria-pressed={stock === key}
      onClick={() => change(setStock)(key)}
      className={`rounded-md px-3 py-1.5 text-[10px] font-bold transition ${stock === key ? 'bg-navy text-white' : 'border border-gray-200 bg-white text-gray-700 hover:bg-gray-50'}`}
    >
      {text} <span className={stock === key ? 'text-white/80' : 'text-gray-400'}>{n}</span>
    </button>
  )

  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm" aria-label="Merchandise">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-navy">Merchandise</h2>
          <p className="text-[11px] font-medium text-gray-500">Manage product variants and request stock before you run low.</p>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Stock level">
          {chip('all', 'All products', counts.all)}
          {chip('low', 'Low stock', counts.low)}
          {chip('out', 'Out of stock', counts.out)}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 border-y border-gray-100 py-3">
        <label className="relative min-w-48 flex-1">
          <span className="sr-only">Search product or SKU</span>
          <MagnifyingGlassIcon className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={(e) => change(onSearchChange)(e.target.value)} placeholder="Search product or SKU..." className="h-8 w-full rounded-md border border-gray-200 bg-white pl-8 pr-3 text-[11px] font-semibold text-gray-700 outline-none placeholder:text-gray-400 focus:ring-2 focus:ring-brand" />
        </label>
        <FilterSelect label="Category" value={category} onChange={change(setCategory)}>
          <option value="all">Category: All</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              Category: {c}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect label="Size" value={size} onChange={change(setSize)}>
          <option value="all">Size: All</option>
          {sizes.map((s) => (
            <option key={s} value={s}>
              Size: {s}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect label="Stock" value={stock} onChange={(v) => change(setStock)(v as StockFilter)}>
          <option value="all">Stock: All</option>
          <option value="in">Stock: In stock</option>
          <option value="low">Stock: Low stock</option>
          <option value="out">Stock: Out of stock</option>
        </FilterSelect>
        <button type="button" onClick={reset} disabled={!filtered} className="h-8 rounded-md px-2 text-[10px] font-bold text-gray-500 transition hover:text-navy disabled:opacity-50 disabled:hover:text-gray-500">
          Reset filters
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[44rem] border-collapse text-center text-[11px]">
          <thead>
            <tr className="bg-gray-100 text-[10px] font-bold text-gray-600">
              <th className="rounded-l-lg px-2 py-2.5 font-bold">Product</th>
              <th className="px-2 py-2.5 font-bold">SKU</th>
              <th className="px-2 py-2.5 font-bold">Size</th>
              <th className="px-2 py-2.5 font-bold">Stock</th>
              <th className="px-2 py-2.5 font-bold">Reorder at</th>
              <th className="px-2 py-2.5 font-bold">Unit price</th>
              <th className="px-2 py-2.5 font-bold">Status</th>
              <th className="rounded-r-lg px-2 py-2.5 font-bold">Action</th>
            </tr>
          </thead>
          <tbody>
            {!variants && (
              <tr>
                <td colSpan={8} className="py-10 text-center font-semibold text-gray-500">
                  Loading inventory...
                </td>
              </tr>
            )}
            {variants && shown.length === 0 && (
              <tr>
                <td colSpan={8} className="py-10 text-center font-semibold text-gray-500">
                  {all.length === 0 ? 'No products yet. Use "+ Add product" to create one.' : 'No products match your filters.'}
                </td>
              </tr>
            )}
            {shown.map((v) => {
              const st = inventoryStatus(v)
              return (
                <tr key={v.id} className="border-t border-gray-100 text-gray-700">
                  <td className="px-2 py-2">
                    <div className="flex items-center justify-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-md bg-gray-100">
                        {v.image ? <img src={v.image} alt="" className="h-full w-full object-contain" /> : <CubeIcon className="h-4 w-4 text-gray-400" />}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-extrabold text-gray-900">{v.name}</p>
                        {v.color && <p className="text-[9px] font-medium text-gray-400">{v.color}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="px-2 py-2 font-semibold text-gray-500">{v.sku}</td>
                  <td className="px-2 py-2 font-bold">{v.size ?? '--'}</td>
                  <td className={`px-2 py-2 font-extrabold ${st === 'in' ? 'text-gray-900' : 'text-red-600'}`}>{v.stock}</td>
                  <td className="px-2 py-2 font-semibold text-gray-500">{v.reorderPoint}</td>
                  <td className="px-2 py-2 font-bold">{peso(v.price).replace(/\.00$/, '')}</td>
                  <td className="px-2 py-2">
                    <span className={`rounded-full px-2.5 py-0.5 text-[9px] font-bold ${STATUS[st].cls}`}>{STATUS[st].label}</span>
                  </td>
                  <td className="px-2 py-2">
                    {/* Every action button is the same width and sits in the middle of the column.
                        The gear hangs on its left, so it never pushes the button off-center. */}
                    <div className="relative mx-auto w-28">
                      {st === 'in' ? (
                        <button type="button" onClick={() => onManage(v)} className="w-full rounded-md border border-gray-300 bg-white py-1.5 text-[10px] font-bold text-gray-800 transition hover:bg-gray-50">
                          Manage stock
                        </button>
                      ) : requested.includes(v.id) ? (
                        <>
                          {/* After a request is sent, the gear opens the same Manage Stock window so the delivery can be recorded. */}
                          <button type="button" onClick={() => onManage(v)} aria-label={`Manage stock for ${v.sku}`} title="Manage stock" className="absolute right-full top-1/2 mr-1.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md border border-gray-300 bg-white text-gray-600 transition hover:bg-gray-50">
                            <Cog6ToothIcon className="h-3.5 w-3.5" />
                          </button>
                          <button type="button" disabled className="w-full cursor-not-allowed rounded-md bg-gray-200 py-1.5 text-[10px] font-bold text-gray-500">
                            Stock Requested
                          </button>
                        </>
                      ) : (
                        <button type="button" onClick={() => onRequest(v)} className="w-full rounded-md bg-navy py-1.5 text-[10px] font-bold text-white transition hover:bg-brand">
                          Request stock
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-3 text-[10px] font-medium text-gray-500">
        <p>{rows.length === 0 ? 'Showing 0 product variants' : `Showing ${(page - 1) * PAGE_SIZE + 1}–${(page - 1) * PAGE_SIZE + shown.length} of ${rows.length} product variants`}</p>
        <p>{unitsInStock} units in stock</p>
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