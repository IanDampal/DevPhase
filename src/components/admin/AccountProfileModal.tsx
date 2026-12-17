/* eslint-disable react-refresh/only-export-components -- these files also export small helpers used elsewhere */
import { useEffect, useState } from 'react'
import { XMarkIcon } from '@heroicons/react/24/solid'
import { getAccountProfile } from '../../api/adminCustomers'
import { peso } from '../../lib/format'
import { stampDate } from '../../lib/historyFormat'
import { formatDMY } from '../../lib/staffFormat'
import type { AdminAccountProfile } from '../../types'

export const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('')

// Read-only look at one customer account and what they bought or booked.
export default function AccountProfileModal({ id, onClose }: { id: string; onClose: () => void }) {
  const [state, setState] = useState<{ id: string; data: AdminAccountProfile | null } | null>(null)

  useEffect(() => {
    let cancelled = false
    getAccountProfile(id).then((data) => !cancelled && setState({ id, data }))
    return () => {
      cancelled = true
    }
  }, [id])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const data = state?.id === id ? state.data : undefined
  const a = data?.account

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-labelledby="ap-title" className="relative flex max-h-[90vh] w-full max-w-lg flex-col rounded-2xl bg-white p-6 shadow-2xl">
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200">
          <XMarkIcon className="h-4 w-4" />
        </button>
        <h2 id="ap-title" className="text-lg font-extrabold text-gray-900">
          Account Profile &amp; Transaction History
        </h2>
        <p className="text-[11px] font-medium text-gray-500">Read-only customer activity across EESU and FMU units.</p>

        {data === undefined ? (
          <p className="py-16 text-center text-xs font-semibold text-gray-500">Loading account...</p>
        ) : !data || !a ? (
          <p className="py-16 text-center text-xs font-semibold text-gray-500">This account no longer exists.</p>
        ) : (
          <div className="mt-4 min-h-0 flex-1 overflow-y-auto">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-navy/10 text-sm font-extrabold text-navy">{initialsOf(a.name)}</span>
              <div className="min-w-0">
                <p className="truncate text-sm font-extrabold text-gray-900">{a.name}</p>
                <p className="truncate text-[10px] font-medium text-gray-500">
                  {a.id} · {a.email}
                </p>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  <span className={`rounded-full px-2.5 py-0.5 text-[9px] font-bold ${a.verification === 'Registered' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{a.verification}</span>
                  {a.qualified && <span className="rounded-full bg-yellow-100 px-2.5 py-0.5 text-[9px] font-bold text-yellow-800">Coupon Qualified ({peso(data.threshold)})</span>}
                </div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2">
              {[
                { label: 'Total Orders', value: String(data.totalOrders) },
                { label: `${data.year} Yearly Spent`, value: peso(a.yearSpent) },
                { label: 'Registered Date', value: formatDMY(a.registeredAt) },
              ].map((b) => (
                <div key={b.label} className="rounded-xl bg-gray-50 px-3 py-2.5">
                  <p className="text-[8px] font-bold uppercase text-gray-500">{b.label}</p>
                  <p className="mt-0.5 text-xs font-extrabold text-gray-900">{b.value}</p>
                </div>
              ))}
            </div>

            <h3 className="mt-4 text-[11px] font-extrabold text-navy">Recent Orders &amp; Bookings</h3>
            {data.orders.length === 0 ? (
              <p className="mt-2 rounded-xl bg-gray-50 py-6 text-center text-[10px] font-semibold text-gray-500">No orders or bookings yet.</p>
            ) : (
              <ul className="mt-2 divide-y divide-gray-100">
                {data.orders.map((o) => (
                  <li key={o.id} className="flex items-center justify-between gap-3 py-2">
                    <span className="min-w-0">
                      <span className="block truncate text-[11px] font-bold text-gray-800">{o.title}</span>
                      <span className="block text-[9px] font-medium text-gray-500">
                        {o.unit} · {stampDate(o.at)}
                      </span>
                    </span>
                    <span className="shrink-0 text-[11px] font-extrabold text-gray-900">{peso(o.amount)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <div className="mt-5 flex justify-end">
          <button type="button" onClick={onClose} className="h-9 rounded-full bg-navy px-6 text-[11px] font-bold text-white transition hover:bg-brand">
            Close
          </button>
        </div>
      </div>
    </div>
  )
}