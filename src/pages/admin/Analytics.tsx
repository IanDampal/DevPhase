import { useEffect, useState } from 'react'
import { getAnalytics } from '../../api/adminAnalytics'
import AnalyticsStatCard from '../../components/admin/AnalyticsStatCard'
import PaymentMethodDonut from '../../components/admin/PaymentMethodDonut'
import RevenueTrendChart from '../../components/admin/RevenueTrendChart'
import UnitPerformanceTable from '../../components/admin/UnitPerformanceTable'
import StaffTopBar from '../../components/staff/StaffTopBar'
import { peso } from '../../lib/format'
import type { AnalyticsGrain, AnalyticsReport, AnalyticsScope } from '../../types'

const whole = (n: number) => `₱${Math.round(n).toLocaleString('en-US')}`
const change = (n: number) => `${n >= 0 ? '+' : ''}${n}% vs. last month`

const SCOPES: { id: AnalyticsScope; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'eesu', label: 'EESU' },
  { id: 'fmu', label: 'FMU' },
]
const GRAINS: { id: AnalyticsGrain; label: string }[] = [
  { id: 'daily', label: 'Daily' },
  { id: 'weekly', label: 'Weekly' },
  { id: 'monthly', label: 'Monthly' },
]

export default function AdminAnalytics() {
  const [scope, setScope] = useState<AnalyticsScope>('all')
  const [grain, setGrain] = useState<AnalyticsGrain>('weekly')
  const [data, setData] = useState<{ key: string; value: AnalyticsReport } | null>(null)
  const key = `${scope}|${grain}`

  useEffect(() => {
    let cancelled = false
    getAnalytics(scope, grain).then((value) => !cancelled && setData({ key, value }))
    return () => {
      cancelled = true
    }
  }, [scope, grain, key])

  const d = data?.value ?? null // keep the last numbers on screen while the next ones load
  const stale = data?.key !== key
  const S = scope === 'all' ? '' : scope.toUpperCase()
  const scopeWord = scope === 'all' ? 'all units' : `${S} units`

  return (
    <div className="space-y-4">
      <StaffTopBar />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-extrabold tracking-wide text-gray-900">ANALYTICS</h1>
        <div role="group" aria-label="Group by" className="flex rounded-full bg-gray-200/80 p-0.5 text-[10px] font-bold">
          {GRAINS.map((g) => (
            <button key={g.id} type="button" onClick={() => setGrain(g.id)} aria-pressed={grain === g.id} className={`rounded-full px-3.5 py-1 transition ${grain === g.id ? 'bg-white text-navy shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
              {g.label}
            </button>
          ))}
        </div>
      </div>

      <div role="group" aria-label="Business unit" className="flex flex-wrap gap-2">
        {SCOPES.map((s) => (
          <button key={s.id} type="button" onClick={() => setScope(s.id)} aria-pressed={scope === s.id} className={`h-8 min-w-24 rounded-full px-5 text-xs font-bold shadow-sm transition ${scope === s.id ? 'bg-navy text-white' : 'bg-white text-gray-800 hover:bg-gray-50'}`}>
            {s.label}
          </button>
        ))}
      </div>

      {!d ? (
        <p className="rounded-2xl bg-white py-24 text-center text-sm font-semibold text-gray-500 shadow-[0_4px_4px_rgba(0,0,0,0.15)]">Loading analytics...</p>
      ) : (
        <div className={`space-y-4 transition-opacity ${stale ? 'opacity-60' : ''}`} aria-busy={stale}>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <AnalyticsStatCard label={scope === 'all' ? 'Total Consolidated Revenue' : `${S} Total Revenue`} value={whole(d.revenue)} sub={change(d.revenueChange)} subTone={d.revenueChange < 0 ? 'red' : 'green'} />
            {scope === 'all' ? (
              <AnalyticsStatCard label="Average Order / Fee Value" value={peso(d.average)} sub={change(d.averageChange)} subTone={d.averageChange < 0 ? 'red' : 'green'} />
            ) : (
              <AnalyticsStatCard label={scope === 'eesu' ? 'Average Order Value' : 'Average Fee Value'} value={peso(d.average)} sub={`Across ${d.transactions.toLocaleString()} ${S} transactions`} />
            )}
            <AnalyticsStatCard label="Peak Counter Window" value={d.peak?.label ?? '--'} sub={d.peak ? `${d.peak.share}% of daily ${S ? `${S} ` : ''}${scope === 'all' ? 'walk-in volume' : 'walk-ins'}` : 'No sales yet this month'} />
            <AnalyticsStatCard label={scope === 'all' ? 'Top Revenue Unit' : `Top ${S} Unit`} value={d.top?.name ?? '--'} sub={d.top ? `${whole(d.top.revenue)} · ${d.top.share}%${scope === 'all' ? '' : ` ${S}`} share` : 'No sales yet this month'} />
          </div>

          <div className="grid items-stretch gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <RevenueTrendChart title={`Revenue Trends Across ${scope === 'all' ? 'All' : S} Units`} note={d.trendNote} series={d.series} data={d.trend} />
            <PaymentMethodDonut payments={d.payments} total={d.revenue} scopeLabel={S} monthLabel={d.monthLabel} />
          </div>

          <UnitPerformanceTable rows={d.units} heading={`Sales Performance by ${scope === 'all' ? 'IGP' : S} Unit`} note={`Revenue, transactions, and contribution across ${scopeWord}`} monthLabel={d.monthLabel} />
        </div>
      )}
    </div>
  )
}