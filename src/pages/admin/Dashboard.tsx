import { useEffect, useMemo, useState } from 'react'
import { getExecutiveDashboard } from '../../api/adminDashboard'
import ExecutiveStatCard from '../../components/admin/ExecutiveStatCard'
import OperationalAlerts from '../../components/admin/OperationalAlerts'
import RevenueByUnitChart from '../../components/admin/RevenueByUnitChart'
import StaffTopBar from '../../components/staff/StaffTopBar'
import { COUPON_THRESHOLD } from '../../lib/customers'
import { toISO } from '../../lib/dateRange'
import { peso } from '../../lib/format'
import type { ExecutiveDashboard } from '../../types'

export default function AdminDashboard() {
  const month = useMemo(() => toISO(new Date()).slice(0, 7), []) // always the current month
  const [data, setData] = useState<{ month: string; value: ExecutiveDashboard } | null>(null)

  useEffect(() => {
    let cancelled = false
    getExecutiveDashboard(month).then((value) => !cancelled && setData({ month, value }))
    return () => {
      cancelled = true
    }
  }, [month])

  const d = data?.month === month ? data.value : null
  const first = d?.monthly[0]
  const last = d?.monthly[d.monthly.length - 1]
  const year = month.slice(0, 4)

  return (
    <div className="space-y-4">
      <StaffTopBar />
      <h1 className="text-xl font-extrabold tracking-wide text-gray-900">EXECUTIVE DASHBOARD</h1>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <ExecutiveStatCard label="Total Consolidated Revenue" value={d ? peso(d.revenue) : '--'} chipTone={d && d.revenueChange < 0 ? 'red' : 'green'} chip={d ? `${d.revenueChange >= 0 ? '+' : ''}${d.revenueChange}% vs. last month${d.partial ? ' (so far)' : ''}` : ' '} to="/reports" />
        <ExecutiveStatCard label="Total Transactions" value={d ? d.transactions.toLocaleString() : '--'} chipTone="gray" chip="Across all units" to="/analytics" />
        <ExecutiveStatCard
          label="Active Inventory Alerts"
          value={d ? `${d.alerts.total} Item${d.alerts.total === 1 ? '' : 's'}` : '--'}
          valueClass={d && d.alerts.total > 0 ? 'text-red-700' : 'text-gray-900'}
          chipTone="red"
          chip={d ? `${d.alerts.lowStock} low stock, ${d.alerts.maintenance} maintenance` : ' '}
          to="/inventory"
        />
        <ExecutiveStatCard label="Coupon-Qualified Customers" value={d ? d.couponQualified.toLocaleString() : '--'} chipTone="gold" chip={`≥ ${peso(COUPON_THRESHOLD).replace('.00', '')} yearly spend`} to="/customers" />
      </div>

      <div className="grid items-stretch gap-4 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        {d && first && last ? (
          <RevenueByUnitChart data={d.monthly} subtitle={`${first.label} – ${last.label} ${year} · Monthly breakdown`} footerLabel={`${d.monthLabel.split(' ')[0]} consolidated revenue${d.partial ? ' (so far)' : ''}`} footerValue={d.revenue} />
        ) : (
          <section className="rounded-2xl bg-white p-4 shadow-[0_4px_4px_rgba(0,0,0,0.15)]">
            <p className="py-24 text-center text-sm font-semibold text-gray-500">Loading dashboard...</p>
          </section>
        )}
        {d ? (
          <OperationalAlerts updates={d.updates} />
        ) : (
          <section className="rounded-2xl bg-white p-4 shadow-[0_4px_4px_rgba(0,0,0,0.15)]">
            <p className="py-24 text-center text-sm font-semibold text-gray-500">Loading updates...</p>
          </section>
        )}
      </div>
    </div>
  )
}