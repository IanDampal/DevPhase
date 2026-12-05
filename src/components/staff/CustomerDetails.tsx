import { useState } from 'react'
import { peso } from '../../lib/format'
import { CUSTOMER_UNITS } from '../../lib/customers'
import { stampDate, stampTime } from '../../lib/historyFormat'
import type { CustomerPurchase, CustomerUnit, StaffCustomer } from '../../types'

const TAG_STYLE = { Purchase: 'bg-gray-100 text-gray-600', 'Coupon event': 'bg-blue-100 text-blue-700', Award: 'bg-amber-100 text-amber-700' } as const

// Right side card of the directory. Use key={customer.id} so the unit filter resets for each customer.
export default function CustomerDetails({ customer, purchases, onViewAll }: { customer: StaffCustomer | undefined; purchases: CustomerPurchase[] | null; onViewAll: () => void }) {
  const [unit, setUnit] = useState<'all' | CustomerUnit>('all')

  if (!customer) {
    return (
      <aside className="rounded-2xl bg-white p-4 shadow-sm" aria-label="Customer details">
        <h2 className="text-base font-extrabold text-gray-900">Customer Details</h2>
        <p className="mt-6 text-center text-[11px] font-semibold text-gray-500">Select a customer to see their details.</p>
      </aside>
    )
  }

  const all = purchases ?? []
  const shown = all.filter((p) => unit === 'all' || p.unit === unit)
  const recent = shown.slice(0, 3)

  return (
    <aside className="rounded-2xl bg-white p-4 shadow-sm" aria-label="Customer details">
      <h2 className="text-base font-extrabold text-gray-900">Customer Details</h2>
      <p className="mt-1 text-[8px] font-bold tracking-wider text-gray-400">SELECTED CUSTOMER</p>
      <div className="flex items-start justify-between gap-2">
        <p className="text-lg font-extrabold leading-tight text-gray-900">{customer.name}</p>
        <span className={`rounded-full px-3 py-0.5 text-[9px] font-bold ${customer.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-200 text-gray-600'}`}>{customer.status}</span>
      </div>
      <p className="break-all text-[10px] font-semibold text-gray-500">
        {customer.id} · {customer.email}
      </p>

      <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-[#eef0fa] p-3">
        <div>
          <p className="text-[9px] font-semibold text-gray-500">Total purchases</p>
          <p className="text-sm font-extrabold text-gray-900">{customer.purchases} purchases</p>
        </div>
        <div>
          <p className="text-[9px] font-semibold text-gray-500">Total spent</p>
          <p className="text-sm font-extrabold text-gray-900">{peso(customer.totalSpent)}</p>
        </div>
      </div>

      <h3 className="mt-4 text-sm font-extrabold text-gray-900">Purchase history</h3>
      <p className="text-[9px] font-medium text-gray-400">Filter by IGP unit</p>
      <div className="mt-1.5 flex flex-wrap gap-1.5" role="group" aria-label="Filter by IGP unit">
        {(['all', ...CUSTOMER_UNITS] as const).map((u) => (
          <button key={u} type="button" aria-pressed={unit === u} onClick={() => setUnit(u)} className={`rounded-full px-3 py-1 text-[9px] font-bold transition ${unit === u ? 'bg-navy text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
            {u === 'all' ? 'All' : u}
          </button>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between text-[8px] font-bold tracking-wider text-gray-400">
        <span>RECENT ACTIVITY</span>
        <span className="font-semibold tracking-normal">
          {recent.length} of {shown.length} purchases
        </span>
      </div>
      <ul className="mt-1 divide-y divide-gray-100">
        {purchases === null && <li className="py-4 text-center text-[10px] font-semibold text-gray-500">Loading...</li>}
        {purchases !== null && recent.length === 0 && <li className="py-4 text-center text-[10px] font-semibold text-gray-500">No purchases yet.</li>}
        {recent.map((p) => (
          <li key={p.id} className="flex items-start justify-between gap-2 py-2">
            <div className="min-w-0">
              <p className="text-[8px] font-semibold text-gray-400">
                {stampDate(p.at)} · {stampTime(p.at)}
              </p>
              <p className="text-[11px] font-extrabold text-gray-900">
                {p.unit} <span className={`ml-1 rounded-full px-2 py-0.5 text-[8px] font-bold ${TAG_STYLE[p.tag]}`}>{p.tag}</span>
              </p>
              <p className="truncate text-[8px] font-semibold text-gray-400">
                {p.id} · {p.items}
              </p>
            </div>
            <p className="text-[11px] font-extrabold text-gray-900">{peso(p.amount)}</p>
          </li>
        ))}
      </ul>

      <button type="button" onClick={onViewAll} className="mt-2 w-full rounded-full bg-gray-100 py-2 text-[10px] font-bold text-gray-800 transition hover:bg-gray-200">
        View all {customer.purchases} purchases →
      </button>
    </aside>
  )
}