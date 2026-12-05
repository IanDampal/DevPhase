import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeftIcon } from '@heroicons/react/24/outline'
import { getCustomerProfile, redeemCoupon } from '../../api/staffCustomers'
import PurchaseReceiptModal from '../../components/staff/PurchaseReceiptModal'
import StaffTopBar from '../../components/staff/StaffTopBar'
import { COUPON_THRESHOLD, CUSTOMER_UNITS, yearOf, yearsOf } from '../../lib/customers'
import { peso } from '../../lib/format'
import { stampDate, stampTime } from '../../lib/historyFormat'
import type { CustomerProfile, CustomerPurchase, CustomerUnit } from '../../types'

function Card({ label, children, sub }: { label: string; children: React.ReactNode; sub: string }) {
  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm">
      <p className="text-[10px] font-semibold text-gray-500">{label}</p>
      <div className="text-2xl font-extrabold text-gray-900">{children}</div>
      <p className="text-[9px] font-semibold text-gray-400">{sub}</p>
    </div>
  )
}

export default function CustomerHistory() {
  const { id = '' } = useParams()
  const [data, setData] = useState<{ id: string; profile: CustomerProfile | null } | null>(null)
  const [yearPick, setYearPick] = useState<number | null>(null)
  const [unit, setUnit] = useState<'all' | CustomerUnit>('all')
  const [receipt, setReceipt] = useState<CustomerPurchase | null>(null)
  const [confirming, setConfirming] = useState(false)
  const [redeemed, setRedeemed] = useState<{ id: string; years: number[] } | null>(null)
  const [redeeming, setRedeeming] = useState(false)

  useEffect(() => {
    let cancelled = false
    getCustomerProfile(id).then((profile) => !cancelled && setData({ id, profile }))
    return () => {
      cancelled = true
    }
  }, [id])

  const loading = data?.id !== id
  const profile = loading ? null : data?.profile
  const back = (
    <Link to="/staff/customer" className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[10px] font-bold text-gray-800 shadow-sm hover:bg-gray-100">
      <ArrowLeftIcon className="h-3 w-3" />
      Back to Customer Directory
    </Link>
  )

  if (loading || !profile) {
    return (
      <div className="space-y-4">
        <StaffTopBar />
        {back}
        <p className="py-10 text-center text-sm font-semibold text-gray-500">{loading ? 'Loading customer...' : 'Customer not found.'}</p>
      </div>
    )
  }

  const { customer, purchases } = profile
  const thisYear = new Date().getFullYear()
  const years = yearsOf(purchases, thisYear)
  const year = yearPick !== null && years.includes(yearPick) ? yearPick : years[0]
  const inYear = purchases.filter((p) => yearOf(p.at) === year)
  const spend = inYear.reduce((s, p) => s + p.amount, 0)
  const shown = inYear.filter((p) => unit === 'all' || p.unit === unit)
  const qualified = spend >= COUPON_THRESHOLD
  const redeemedYears = redeemed?.id === id ? redeemed.years : profile.redeemedYears
  const isRedeemed = redeemedYears.includes(year)

  async function redeem() {
    setRedeeming(true)
    const years = await redeemCoupon(id, year)
    setRedeemed({ id, years })
    setRedeeming(false)
    setConfirming(false)
  }

  return (
    <div className="space-y-4">
      <StaffTopBar />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4">
          {back}
          <div>
            <h1 className="text-xl font-extrabold text-gray-900">{customer.name} — Purchase History</h1>
            <p className="text-[10px] font-semibold text-gray-400">{customer.id}</p>
          </div>
        </div>
        <div className={`rounded-xl px-5 py-2 text-center shadow-sm ${qualified ? 'bg-gold text-gray-900' : 'bg-gray-200 text-gray-600'}`}>
          <p className="text-xs font-extrabold">{qualified ? 'Coupon & Giveaway Qualified' : 'Not yet qualified'}</p>
          <p className="text-[10px] font-semibold">
            {peso(spend)} / {peso(COUPON_THRESHOLD)} yearly spend
          </p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Card label="Total Transactions" sub="Across all service units">
          {inYear.length}
        </Card>
        <Card label={`${year} Yearly Spend`} sub={qualified ? 'Yearly reward threshold reached' : `${peso(COUPON_THRESHOLD - spend)} more to reach the threshold`}>
          {peso(spend)}
        </Card>
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-sm">
          <div>
            <p className="text-[10px] font-semibold text-gray-500">Available Rewards</p>
            <p className="text-lg font-extrabold text-gray-900">{isRedeemed ? 'Coupon redeemed' : qualified ? '1 Yearly Coupon Ready' : 'No coupon yet'}</p>
            <p className="text-[9px] font-semibold text-gray-400">{isRedeemed ? `Yearly coupon for ${year} was redeemed.` : qualified ? 'Your yearly reward is ready to redeem.' : `Spend ${peso(COUPON_THRESHOLD)} in ${year} to qualify.`}</p>
          </div>
          {qualified && !isRedeemed && (
            <div className="flex shrink-0 flex-col gap-1">
              <button type="button" disabled={redeeming} onClick={() => (confirming ? redeem() : setConfirming(true))} className="rounded-full bg-navy px-4 py-2 text-[10px] font-bold text-white transition hover:bg-brand disabled:opacity-60">
                {redeeming ? 'Redeeming...' : confirming ? 'Confirm redeem' : 'Redeem Coupon'}
              </button>
              {confirming && !redeeming && (
                <button type="button" onClick={() => setConfirming(false)} className="text-[9px] font-bold text-gray-500 hover:text-gray-800">
                  Cancel
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <section className="rounded-2xl bg-white p-4 shadow-sm" aria-label="Complete purchase log">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold text-gray-900">Complete Purchase Log</h2>
            <p className="text-[10px] font-medium text-gray-400">All purchases and service transactions for {customer.name}.</p>
          </div>
          <label className="text-[10px] font-bold text-gray-700">
            <span className="sr-only">Year</span>
            <select value={year} onChange={(e) => setYearPick(Number(e.target.value))} className="h-8 rounded-lg bg-gray-100 px-2 text-[10px] font-bold outline-none focus:ring-2 focus:ring-brand">
              {years.map((y) => (
                <option key={y} value={y}>
                  {y} · Full year
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Filter by unit">
          {(['all', ...CUSTOMER_UNITS] as const).map((u) => (
            <button key={u} type="button" aria-pressed={unit === u} onClick={() => setUnit(u)} className={`rounded-full px-4 py-1.5 text-[10px] font-bold transition ${unit === u ? 'bg-navy text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
              {u === 'all' ? 'All' : u}
            </button>
          ))}
        </div>

        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[44rem] border-collapse text-left text-[10px]">
            <thead>
              <tr className="bg-gray-50 text-[9px] font-bold text-gray-400">
                {['Transaction ID', 'Date & Time', 'Unit', 'Items / Description', 'Qty', 'Payment Method', 'Amount (₱)', 'Receipt'].map((h) => (
                  <th key={h} className="px-2 py-2">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shown.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-[11px] font-semibold text-gray-500">
                    No transactions for this selection.
                  </td>
                </tr>
              )}
              {shown.map((p) => (
                <tr key={p.id} className="border-t border-gray-100 text-gray-700">
                  <td className="px-2 py-2 font-extrabold text-gray-900">{p.id}</td>
                  <td className="px-2 py-2 font-semibold">
                    {stampDate(p.at)} · {stampTime(p.at)}
                  </td>
                  <td className="px-2 py-2">
                    <span className="rounded-full bg-[#e9e9f7] px-3 py-0.5 text-[9px] font-bold text-navy">{p.unit}</span>
                  </td>
                  <td className="px-2 py-2 font-semibold">{p.items}</td>
                  <td className="px-2 py-2 font-semibold">{p.qty}</td>
                  <td className="px-2 py-2 font-semibold">{p.payment}</td>
                  <td className="px-2 py-2 font-extrabold text-gray-900">{peso(p.amount)}</td>
                  <td className="px-2 py-2">
                    <button type="button" onClick={() => setReceipt(p)} aria-label={`View receipt ${p.id}`} className="font-bold text-blue-600 hover:underline">
                      View Receipt
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-3 text-[10px] font-medium text-gray-500">
          <p>{shown.length === inYear.length ? `Showing all ${inYear.length} transactions · ${year}` : `Showing ${shown.length} of ${inYear.length} transactions · ${year}`}</p>
          <p className="font-extrabold text-gray-900">Yearly total: {peso(spend)}</p>
        </div>
      </section>

      {receipt && <PurchaseReceiptModal purchase={receipt} customer={customer} onClose={() => setReceipt(null)} />}
    </div>
  )
}