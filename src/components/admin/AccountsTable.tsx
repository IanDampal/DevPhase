/* eslint-disable react-refresh/only-export-components -- these files also export small helpers used elsewhere */
import { ChevronDownIcon } from '@heroicons/react/24/outline'
import { formatDMY } from '../../lib/staffFormat'
import type { AdminAccountRow } from '../../types'

export type AccountSort = 'newest' | 'oldest' | 'name' | 'orders'

export const ACCOUNT_SORTS: { id: AccountSort; label: string }[] = [
  { id: 'newest', label: 'Newest first' },
  { id: 'oldest', label: 'Oldest first' },
  { id: 'name', label: 'Name A-Z' },
  { id: 'orders', label: 'Most orders' },
]

export const PAGE_SIZES = [8, 16, 32]

interface AccountsTableProps {
  rows: AdminAccountRow[] // already filtered and sorted
  sort: AccountSort
  onSortChange: (s: AccountSort) => void
  pageSize: number
  onPageSizeChange: (n: number) => void
  page: number
  onPageChange: (n: number) => void
  onView: (a: AdminAccountRow) => void
  onManage: (a: AdminAccountRow) => void
  notice: string
}

// The pages to show: 1 2 3 ... last
function pageList(current: number, pages: number): (number | '…')[] {
  if (pages <= 5) return Array.from({ length: pages }, (_, i) => i + 1)
  if (current <= 3) return [1, 2, 3, '…', pages]
  if (current >= pages - 2) return [1, '…', pages - 2, pages - 1, pages]
  return [1, '…', current, '…', pages]
}

export default function AccountsTable({ rows, sort, onSortChange, pageSize, onPageSizeChange, page, onPageChange, onView, onManage, notice }: AccountsTableProps) {
  const pages = Math.max(1, Math.ceil(rows.length / pageSize))
  const current = Math.min(page, pages)
  const start = (current - 1) * pageSize
  const shown = rows.slice(start, start + pageSize)

  return (
    <section className="rounded-2xl bg-white p-4 shadow-[0_4px_4px_rgba(0,0,0,0.15)]" aria-label="Registered accounts">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-extrabold text-navy">Registered Accounts</h2>
          <p className="text-[9px] font-medium text-gray-500">A complete directory of account profiles and verification status.</p>
        </div>
        <label className="relative">
          <span className="sr-only">Sort accounts</span>
          <select value={sort} onChange={(e) => onSortChange(e.target.value as AccountSort)} className="h-8 appearance-none rounded-full bg-gray-100 pl-3 pr-7 text-[10px] font-bold text-gray-700 outline-none focus:ring-2 focus:ring-brand">
            {ACCOUNT_SORTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
          <ChevronDownIcon className="pointer-events-none absolute right-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-gray-500" />
        </label>
      </div>

      {notice && (
        <p role="status" className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-[10px] font-semibold text-emerald-700">
          {notice}
        </p>
      )}

      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[48rem] text-left text-[10px]">
          <thead>
            <tr className="border-b border-gray-200 text-[8px] font-bold uppercase text-gray-500">
              <th className="py-2 pr-3 font-bold">Account ID</th>
              <th className="px-3 py-2 font-bold">Full name</th>
              <th className="px-3 py-2 font-bold">Email address</th>
              <th className="px-3 py-2 font-bold">Verification</th>
              <th className="px-3 py-2 font-bold">Orders / Activity</th>
              <th className="px-3 py-2 font-bold">Registration date</th>
              <th className="py-2 pl-3 text-right font-bold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((a) => (
              <tr key={a.id} className="border-b border-gray-100 last:border-0">
                <td className="py-2.5 pr-3 font-bold text-gray-800">{a.id}</td>
                <td className="px-3 py-2.5 font-semibold text-gray-800">{a.name}</td>
                <td className="px-3 py-2.5 font-medium text-gray-600">{a.email}</td>
                <td className="px-3 py-2.5">
                  <span className={`inline-block rounded-full px-2.5 py-0.5 text-[9px] font-bold ${a.verification === 'Registered' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{a.verification}</span>
                </td>
                <td className="px-3 py-2.5 font-medium text-gray-700">
                  {a.orders} {a.orders === 1 ? 'order' : 'orders'}
                </td>
                <td className="px-3 py-2.5 text-gray-700">{formatDMY(a.registeredAt)}</td>
                <td className="py-2.5 pl-3">
                  <span className="flex items-center justify-end gap-1">
                    <button type="button" onClick={() => onView(a)} aria-label={`View ${a.name}`} className="rounded-full px-2.5 py-1 font-bold text-navy hover:bg-gray-100">
                      View
                    </button>
                    <button type="button" onClick={() => onManage(a)} aria-label={`Manage ${a.name}`} className="rounded-full px-2.5 py-1 font-bold text-gray-600 hover:bg-gray-100">
                      Manage
                    </button>
                  </span>
                </td>
              </tr>
            ))}
            {shown.length === 0 && (
              <tr>
                <td colSpan={7} className="py-10 text-center font-semibold text-gray-500">
                  No accounts match.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[9px] font-semibold text-gray-500">
        <span>{rows.length === 0 ? 'Showing 0 accounts' : `Showing ${start + 1}-${Math.min(start + pageSize, rows.length)} of ${rows.length} accounts`}</span>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-1.5">
            <span className="sr-only">Rows per page</span>
            <select value={pageSize} onChange={(e) => onPageSizeChange(Number(e.target.value))} className="h-6 rounded-full bg-gray-100 px-2 text-[9px] font-bold text-gray-700 outline-none focus:ring-2 focus:ring-brand">
              {PAGE_SIZES.map((n) => (
                <option key={n} value={n}>
                  {n} per page
                </option>
              ))}
            </select>
          </label>
          <nav className="flex items-center gap-1" aria-label="Pages">
            {pageList(current, pages).map((n, i) =>
              n === '…' ? (
                <span key={`gap-${i}`} className="px-1 text-gray-400">
                  …
                </span>
              ) : (
                <button key={n} type="button" aria-current={n === current ? 'page' : undefined} onClick={() => onPageChange(n)} className={`h-6 w-6 rounded-full font-bold ${n === current ? 'bg-navy text-white' : 'hover:bg-gray-100'}`}>
                  {n}
                </button>
              ),
            )}
            <button type="button" disabled={current >= pages} onClick={() => onPageChange(current + 1)} className="rounded-full px-2.5 py-1 hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-transparent">
              Next
            </button>
          </nav>
        </div>
      </div>
    </section>
  )
}