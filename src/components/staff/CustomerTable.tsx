import { MagnifyingGlassIcon } from '@heroicons/react/24/outline'
import { stampDate } from '../../lib/historyFormat'
import type { StaffCustomer } from '../../types'

export const CUSTOMER_PAGE_SIZE = 6
export type CustomerTab = 'all' | 'Active' | 'Inactive'
const TABS: { value: CustomerTab; label: string }[] = [
  { value: 'all', label: 'All customers' },
  { value: 'Active', label: 'Active' },
  { value: 'Inactive', label: 'Inactive' },
]

interface CustomerTableProps {
  rows: StaffCustomer[]
  total: number
  tab: CustomerTab
  onTab: (t: CustomerTab) => void
  search: string
  onSearch: (v: string) => void
  selectedId: string
  onSelect: (id: string) => void
  onView: (id: string) => void
  page: number
  pages: number
  onPage: (p: number) => void
  loading: boolean
}

export default function CustomerTable({ rows, total, tab, onTab, search, onSearch, selectedId, onSelect, onView, page, pages, onPage, loading }: CustomerTableProps) {
  const th = 'py-2 pr-2 text-[9px] font-bold text-gray-400'
  return (
    <section className="rounded-2xl bg-white p-4 shadow-sm" aria-label="Registered customers">
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-base font-extrabold text-gray-900">Registered customers</h2>
        <p className="text-[10px] font-semibold text-gray-500">{total.toLocaleString()} customers</p>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {TABS.map((t) => (
          <button key={t.value} type="button" aria-pressed={tab === t.value} onClick={() => onTab(t.value)} className={`rounded-full px-3.5 py-1.5 text-[10px] font-bold transition ${tab === t.value ? 'bg-navy text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
            {t.label}
          </button>
        ))}
        <label className="relative min-w-44 flex-1">
          <span className="sr-only">Search by name, customer ID or email</span>
          <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={(e) => onSearch(e.target.value)} placeholder="Search by name, customer ID or email..." className="h-8 w-full rounded-full bg-gray-100 pl-9 pr-3 text-[10px] font-semibold text-gray-700 outline-none placeholder:text-gray-400 focus:ring-2 focus:ring-brand" />
        </label>
      </div>

      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[30rem] border-collapse text-left text-[10px]">
          <thead>
            <tr className="bg-gray-50">
              <th className={`${th} pl-2`}>Customer</th>
              <th className={th}>IGP unit</th>
              <th className={th}>Purchases</th>
              <th className={th}>Last purchase</th>
              <th className={`${th} pr-2 text-right`}>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={5} className="py-10 text-center text-[11px] font-semibold text-gray-500">
                  Loading customers...
                </td>
              </tr>
            )}
            {!loading && rows.length === 0 && (
              <tr>
                <td colSpan={5} className="py-10 text-center text-[11px] font-semibold text-gray-500">
                  No customers match your search.
                </td>
              </tr>
            )}
            {!loading &&
              rows.map((c) => {
                const on = c.id === selectedId
                return (
                  <tr key={c.id} onClick={() => onSelect(c.id)} className={`cursor-pointer border-t border-gray-100 transition ${on ? 'bg-[#eef0fa]' : 'hover:bg-gray-50'}`}>
                    <td className="py-2.5 pl-2 pr-2">
                      <p className="font-extrabold text-gray-900">{c.name}</p>
                      <p className="text-[9px] font-semibold text-gray-400">{c.id}</p>
                    </td>
                    <td className="py-2.5 pr-2">{c.igpUnit ? <span className="rounded-full bg-[#e9e9f7] px-3 py-0.5 text-[9px] font-bold text-navy">{c.igpUnit}</span> : <span className="text-gray-400">--</span>}</td>
                    <td className="py-2.5 pr-2 font-extrabold text-gray-900">{c.purchases}</td>
                    <td className="py-2.5 pr-2 font-semibold text-gray-600">{c.lastPurchase ? stampDate(c.lastPurchase) : '--'}</td>
                    <td className="py-2.5 pr-2 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          onView(c.id)
                        }}
                        aria-label={`View history of ${c.name}`}
                        className={`whitespace-nowrap rounded-full px-3 py-1.5 text-[9px] font-bold transition ${on ? 'bg-navy text-white' : 'bg-white text-gray-800 ring-1 ring-gray-300 hover:bg-gray-100'}`}
                      >
                        View History
                      </button>
                    </td>
                  </tr>
                )
              })}
          </tbody>
        </table>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-3 text-[10px] font-medium text-gray-500">
        <p>{total === 0 ? 'Showing 0 of 0 customers' : `Showing ${(page - 1) * CUSTOMER_PAGE_SIZE + 1}-${(page - 1) * CUSTOMER_PAGE_SIZE + rows.length} of ${total.toLocaleString()} customers`}</p>
        <div className="flex items-center gap-1.5">
          <button type="button" disabled={page <= 1} onClick={() => onPage(page - 1)} className="rounded-full bg-gray-100 px-3 py-1 font-bold text-gray-600 hover:bg-gray-200 disabled:opacity-40">
            Previous
          </button>
          <span aria-current="page" className="flex h-6 min-w-6 items-center justify-center rounded-full bg-navy px-2 font-bold text-white">
            {page}
          </span>
          <button type="button" disabled={page >= pages} onClick={() => onPage(page + 1)} className="rounded-full bg-gray-100 px-3 py-1 font-bold text-gray-600 hover:bg-gray-200 disabled:opacity-40">
            Next
          </button>
        </div>
      </div>
    </section>
  )
}