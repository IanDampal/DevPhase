/* eslint-disable react-refresh/only-export-components -- these files also export small helpers used elsewhere */
import { ArrowDownIcon, ArrowUpIcon } from '@heroicons/react/24/outline'
import { ACTION_PILL, ROLE_PILL } from '../../lib/audit'
import type { AuditEntry } from '../../types'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const stampDate = (at: string) => `${MONTHS[Number(at.slice(5, 7)) - 1]} ${Number(at.slice(8, 10))}, ${at.slice(0, 4)}`
const stampTime = (at: string) => {
  const h = Number(at.slice(11, 13))
  return `${String(h % 12 || 12).padStart(2, '0')}:${at.slice(14, 16)} ${h < 12 ? 'AM' : 'PM'} PHT`
}

export const PAGE_SIZES = [8, 16, 32]

// 1 2 3 … last, kept short
function pageList(current: number, pages: number): (number | '…')[] {
  if (pages <= 6) return Array.from({ length: pages }, (_, i) => i + 1)
  const near = [current - 1, current, current + 1].filter((n) => n > 1 && n < pages)
  const list: (number | '…')[] = [1]
  if (near[0] > 2) list.push('…')
  list.push(...near)
  if (near[near.length - 1] < pages - 1) list.push('…')
  list.push(pages)
  return list
}

interface AuditTableProps {
  rows: AuditEntry[] // filtered and sorted
  newestFirst: boolean
  onToggleOrder: () => void
  page: number
  onPageChange: (n: number) => void
  pageSize: number
  onPageSizeChange: (n: number) => void
}

export default function AuditTable({ rows, newestFirst, onToggleOrder, page, onPageChange, pageSize, onPageSizeChange }: AuditTableProps) {
  const pages = Math.max(1, Math.ceil(rows.length / pageSize))
  const current = Math.min(page, pages)
  const start = (current - 1) * pageSize
  const shown = rows.slice(start, start + pageSize)

  return (
    <section className="rounded-2xl bg-white p-4 shadow-[0_4px_4px_rgba(0,0,0,0.15)]" aria-label="Activity history">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-extrabold text-navy">Activity history</h2>
          <p className="text-[9px] font-medium text-gray-500">A chronological record of actions performed in EDRMO-MIMS.</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-bold text-gray-700">{rows.length.toLocaleString()} events</p>
          <button type="button" onClick={onToggleOrder} className="mt-0.5 flex items-center gap-1 text-[9px] font-semibold text-gray-500 hover:text-gray-800">
            {newestFirst ? 'Newest first' : 'Oldest first'}
            {newestFirst ? <ArrowDownIcon className="h-2.5 w-2.5" /> : <ArrowUpIcon className="h-2.5 w-2.5" />}
          </button>
        </div>
      </div>

      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[52rem] text-left text-[10px]">
          <thead>
            <tr className="border-b border-gray-200 text-[8px] font-bold uppercase text-gray-500">
              <th className="py-2 pr-3 font-bold">Timestamp</th>
              <th className="px-3 py-2 font-bold">User</th>
              <th className="px-3 py-2 font-bold">Role</th>
              <th className="px-3 py-2 font-bold">Action type</th>
              <th className="px-3 py-2 font-bold">Module</th>
              <th className="py-2 pl-3 font-bold">Record / Details</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((e) => (
              <tr key={e.id} className="border-b border-gray-100 align-top last:border-0">
                <td className="py-2.5 pr-3">
                  <span className="block font-semibold text-gray-800">{stampDate(e.at)}</span>
                  <span className="block text-[8px] text-gray-400">{stampTime(e.at)}</span>
                </td>
                <td className="px-3 py-2.5">
                  <span className="block font-bold text-gray-800">{e.user}</span>
                  <span className="block text-[8px] text-gray-400">{e.username}</span>
                </td>
                <td className="px-3 py-2.5">
                  <span className={`inline-block rounded-full px-2.5 py-0.5 text-[9px] font-bold ${ROLE_PILL[e.role]}`}>{e.role}</span>
                </td>
                <td className="px-3 py-2.5">
                  <span className={`inline-block rounded-full px-2.5 py-0.5 text-[9px] font-bold ${ACTION_PILL[e.action]}`}>{e.action === 'Signed in' ? 'Signed in' : e.action}</span>
                </td>
                <td className="px-3 py-2.5 font-semibold text-gray-700">{e.module}</td>
                <td className="py-2.5 pl-3">
                  <span className="block font-bold text-gray-800">{e.recordId}</span>
                  <span className="block max-w-[22rem] text-[9px] font-medium text-gray-500">{e.details}</span>
                </td>
              </tr>
            ))}
            {shown.length === 0 && (
              <tr>
                <td colSpan={6} className="py-10 text-center font-semibold text-gray-500">
                  No events match.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[9px] font-semibold text-gray-500">
        <span>{rows.length === 0 ? 'Showing 0 events' : `Showing ${start + 1}-${Math.min(start + pageSize, rows.length)} of ${rows.length.toLocaleString()} events`}</span>
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-1.5">
            Rows per page:
            <select value={pageSize} onChange={(e) => onPageSizeChange(Number(e.target.value))} className="rounded-md bg-gray-100 px-1.5 py-0.5 font-bold text-gray-700 outline-none">
              {PAGE_SIZES.map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <nav className="flex items-center gap-1" aria-label="Pages">
            <button type="button" disabled={current <= 1} onClick={() => onPageChange(current - 1)} className="rounded-full px-2.5 py-1 hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-transparent">
              Previous
            </button>
            {pageList(current, pages).map((n, i) =>
              n === '…' ? (
                <span key={`gap${i}`} className="px-1">
                  …
                </span>
              ) : (
                <button key={n} type="button" aria-current={n === current ? 'page' : undefined} onClick={() => onPageChange(n)} className={`h-6 min-w-6 rounded-full px-1.5 font-bold ${n === current ? 'bg-navy text-white' : 'hover:bg-gray-100'}`}>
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