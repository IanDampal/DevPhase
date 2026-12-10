import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline'
import { useAuth } from '../context/auth'
import { getReceipts } from '../api/purchases'
import { peso } from '../lib/format'
import type { Receipt, ReceiptUnit } from '../types'

type Filter = 'all' | ReceiptUnit

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All Receipts' },
  { id: 'panika', label: 'Panika' },
  { id: 'hatchery', label: 'Hatchery' },
]

function dateText(iso: string) {
  const d = new Date(iso)
  const day = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  const time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
  return `${day} · ${time}`
}

function ReceiptCard({ receipt }: { receipt: Receipt }) {
  return (
    <li className="rounded-2xl bg-white p-4 shadow-[0_4px_14px_rgba(0,0,0,0.12)]">
      <div className="flex items-start justify-between gap-2">
        <p className="text-[10px] font-extrabold tracking-wider text-gray-500">{receipt.unit.toUpperCase()}</p>
        <span className="rounded-full border border-gray-300 px-2.5 py-0.5 text-[10px] font-bold text-navy">{receipt.payment}</span>
      </div>
      <h2 className="text-base font-extrabold text-navy">Receipt #{receipt.code}</h2>
      <p className="text-[11px] font-semibold text-gray-500">{dateText(receipt.date)}</p>

      <ul className="mt-3 space-y-1 border-y border-gray-100 py-3">
        {receipt.lines.map((l) => (
          <li key={l.name} className="flex justify-between text-xs font-semibold text-gray-600">
            <span>
              {l.qty}
              {l.unit ? ` ${l.unit}` : ''} × {l.name}
            </span>
            <span className="text-navy">{peso(l.amount)}</span>
          </li>
        ))}
      </ul>

      <div className="mt-3 flex items-end justify-between">
        <div>
          <p className="text-[10px] font-bold text-gray-500">Total</p>
          <p className="text-2xl font-extrabold leading-none text-navy">{peso(receipt.total)}</p>
        </div>
        <Link to={`/profile/purchases/${receipt.id}`} className="flex items-center gap-0.5 text-[11px] font-extrabold text-navy">
          View Receipt
          <ChevronRightIcon className="h-3 w-3" />
        </Link>
      </div>
    </li>
  )
}

export default function PurchaseHistory() {
  const { user } = useAuth()
  const email = user?.email ?? ''
  const [filter, setFilter] = useState<Filter>('all')
  const [receipts, setReceipts] = useState<Receipt[] | null>(null)

  useEffect(() => {
    let cancelled = false
    getReceipts(email).then((r) => !cancelled && setReceipts(r))
    return () => {
      cancelled = true
    }
  }, [email])

  const shown = receipts?.filter((r) => filter === 'all' || r.unit === filter)

  return (
    <div className="px-4 pt-5">
      <header className="flex items-center gap-3">
        <Link to="/profile" aria-label="Back to profile" className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-navy shadow">
          <ArrowLeftIcon className="h-4 w-4" />
        </Link>
        <h1 className="text-2xl font-extrabold tracking-tight text-navy">Purchase History</h1>
      </header>
      <p className="mt-2 text-xs font-semibold text-gray-500">Your campus purchases, all in one place.</p>

      <div className="mt-4 flex gap-2.5" role="tablist">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            role="tab"
            aria-selected={filter === f.id}
            onClick={() => setFilter(f.id)}
            className={`rounded-full px-4 py-1.5 text-xs font-extrabold shadow ${filter === f.id ? 'bg-navy text-white' : 'bg-white text-navy'}`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {!shown ? (
        <p className="mt-10 text-center text-sm font-semibold text-gray-500">Loading...</p>
      ) : shown.length === 0 ? (
        <p className="mt-10 rounded-3xl bg-white/90 p-6 text-center text-sm font-semibold text-gray-500 shadow">
          No receipts yet. Ask the counter staff to link your account to your next purchase.
        </p>
      ) : (
        <ul className="mt-4 space-y-4">
          {shown.map((r) => (
            <ReceiptCard key={r.id} receipt={r} />
          ))}
        </ul>
      )}
    </div>
  )
}