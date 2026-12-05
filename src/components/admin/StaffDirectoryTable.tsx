import { useState } from 'react'
import { ArrowDownIcon, ArrowUpIcon, EllipsisHorizontalIcon, PencilSquareIcon } from '@heroicons/react/24/outline'
import { initials, loginParts, ROLE_PILL } from '../../lib/staffAccounts'
import type { StaffAccount } from '../../types'

export const STAFF_PAGE_SIZE = 8

function RowMenu({ account, onToggle }: { account: StaffAccount; onToggle: () => void }) {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  return (
    <div className="relative">
      <button type="button" aria-label={`More actions for ${account.name}`} aria-expanded={open} onClick={() => setOpen((o) => !o)} onBlur={() => setTimeout(() => setOpen(false), 150)} className="rounded-full p-1 text-gray-500 hover:bg-gray-100">
        <EllipsisHorizontalIcon className="h-4 w-4" />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 z-10 mt-1 w-36 rounded-lg bg-white p-1 text-[10px] font-semibold shadow-lg ring-1 ring-gray-200">
          <button type="button" role="menuitem" onClick={onToggle} className={`w-full rounded-md px-2.5 py-1.5 text-left hover:bg-gray-100 ${account.status === 'Active' ? 'text-red-600' : 'text-emerald-700'}`}>
            {account.status === 'Active' ? 'Deactivate account' : 'Activate account'}
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              void navigator.clipboard?.writeText(account.email)
              setCopied(true)
            }}
            className="w-full rounded-md px-2.5 py-1.5 text-left text-gray-700 hover:bg-gray-100"
          >
            {copied ? 'Copied!' : 'Copy e-mail'}
          </button>
        </div>
      )}
    </div>
  )
}

interface StaffDirectoryTableProps {
  rows: StaffAccount[] // already filtered
  areas: string[]
  area: string
  onAreaChange: (a: string) => void
  sort: 'none' | 'asc' | 'desc'
  onSortChange: () => void
  page: number
  onPageChange: (n: number) => void
  onEdit: (a: StaffAccount) => void
  onToggleStatus: (a: StaffAccount) => void
  notice: string
}

export default function StaffDirectoryTable({ rows, areas, area, onAreaChange, sort, onSortChange, page, onPageChange, onEdit, onToggleStatus, notice }: StaffDirectoryTableProps) {
  const pages = Math.max(1, Math.ceil(rows.length / STAFF_PAGE_SIZE))
  const current = Math.min(page, pages)
  const start = (current - 1) * STAFF_PAGE_SIZE
  const shown = rows.slice(start, start + STAFF_PAGE_SIZE)

  return (
    <section className="rounded-2xl bg-white p-4 shadow-[0_4px_4px_rgba(0,0,0,0.15)]" aria-label="Staff directory">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-base font-extrabold text-navy">
            Staff Directory
            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[9px] font-bold text-gray-600">{rows.length} accounts</span>
          </h2>
          <p className="text-[9px] font-medium text-gray-500">View and manage your organization&apos;s staff accounts</p>
        </div>
        <select value={area} onChange={(e) => onAreaChange(e.target.value)} aria-label="Assigned area" className="h-8 rounded-full bg-gray-100 px-3 text-[10px] font-bold text-gray-700 outline-none focus:ring-2 focus:ring-brand">
          <option value="all">All Areas</option>
          {areas.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>
      </div>

      {notice && (
        <p role="status" className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-[10px] font-semibold text-emerald-700">
          {notice}
        </p>
      )}

      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[46rem] text-left text-[10px]">
          <thead>
            <tr className="border-b border-gray-200 text-[8px] font-bold uppercase text-gray-500">
              <th className="py-2 pr-3 font-bold" aria-sort={sort === 'asc' ? 'ascending' : sort === 'desc' ? 'descending' : 'none'}>
                <button type="button" onClick={onSortChange} className="flex items-center gap-1 uppercase hover:text-gray-800">
                  Staff Member
                  {sort === 'asc' ? <ArrowUpIcon className="h-2.5 w-2.5" /> : sort === 'desc' ? <ArrowDownIcon className="h-2.5 w-2.5" /> : <ArrowUpIcon className="h-2.5 w-2.5 opacity-40" />}
                </button>
              </th>
              <th className="px-3 py-2 font-bold">Email address</th>
              <th className="px-3 py-2 font-bold">Assigned role</th>
              <th className="px-3 py-2 font-bold">Status</th>
              <th className="px-3 py-2 font-bold">Last login</th>
              <th className="py-2 pl-3 text-right font-bold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((a) => {
              const login = loginParts(a.lastLogin)
              return (
                <tr key={a.id} className="border-b border-gray-100 last:border-0">
                  <td className="py-2.5 pr-3">
                    <span className="flex items-center gap-2.5">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-navy/10 text-[9px] font-extrabold text-navy">{initials(a.name)}</span>
                      <span>
                        <span className="block font-bold text-gray-800">{a.name}</span>
                        <span className="block text-[8px] font-medium text-gray-400">{a.role === 'Director' ? 'Director' : a.area}</span>
                      </span>
                    </span>
                  </td>
                  <td className="px-3 py-2.5 font-medium text-gray-600">{a.email}</td>
                  <td className="px-3 py-2.5">
                    <span className={`inline-block rounded-full px-2.5 py-0.5 text-[9px] font-bold ${ROLE_PILL[a.role]}`}>{a.role}</span>
                  </td>
                  <td className="px-3 py-2.5">
                    <span className={`flex items-center gap-1.5 font-semibold ${a.status === 'Active' ? 'text-emerald-700' : 'text-gray-500'}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${a.status === 'Active' ? 'bg-emerald-500' : 'bg-gray-400'}`} />
                      {a.status}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-gray-700">
                    {login ? (
                      <>
                        <span className="block font-semibold">{login.date}</span>
                        <span className="block text-[8px] text-gray-400">{login.time}</span>
                      </>
                    ) : (
                      <span className="text-gray-400">Never</span>
                    )}
                  </td>
                  <td className="py-2.5 pl-3">
                    <span className="flex items-center justify-end gap-1">
                      <button type="button" onClick={() => onEdit(a)} aria-label={`Edit ${a.name}`} className="flex items-center gap-1 rounded-full px-2 py-1 font-bold text-navy hover:bg-gray-100">
                        <PencilSquareIcon className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <RowMenu account={a} onToggle={() => onToggleStatus(a)} />
                    </span>
                  </td>
                </tr>
              )
            })}
            {shown.length === 0 && (
              <tr>
                <td colSpan={6} className="py-10 text-center font-semibold text-gray-500">
                  No staff accounts match.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[9px] font-semibold text-gray-500">
        <span>{rows.length === 0 ? 'Showing 0 staff accounts' : `Showing ${start + 1}-${Math.min(start + STAFF_PAGE_SIZE, rows.length)} of ${rows.length} staff accounts`}</span>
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