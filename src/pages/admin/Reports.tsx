import { useEffect, useMemo, useState } from 'react'
import { ArrowDownTrayIcon } from '@heroicons/react/24/outline'
import { recordExport } from '../../api/adminAudit'
import { getConsolidatedReport } from '../../api/adminReports'
import { getEnterprises } from '../../api/staffTransaction'
import AnalyticsStatCard from '../../components/admin/AnalyticsStatCard'
import ConsolidatedIncomeTable from '../../components/admin/ConsolidatedIncomeTable'
import DailyTurnoverCard from '../../components/admin/DailyTurnoverCard'
import PaymentBreakdownCard from '../../components/admin/PaymentBreakdownCard'
import UnitScopeHeader from '../../components/admin/UnitScopeHeader'
import AddEnterpriseModal from '../../components/staff/AddEnterpriseModal'
import StaffTopBar from '../../components/staff/StaffTopBar'
import type { UnitScope } from '../../lib/unitScope'
import type { ConsolidatedReport, Enterprise, ReportUnitRow } from '../../types'

const whole = (n: number) => `₱${Math.round(n).toLocaleString('en-US')}`
const pct = (now: number, before: number) => (before > 0 ? Math.round(((now - before) / before) * 1000) / 10 : 0)
const vs = (n: number) => `${n >= 0 ? '+' : ''}${n}% vs. last month`

function downloadCsv(rows: ReportUnitRow[], monthLabel: string) {
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`
  const lines = [['IGP Unit', 'Transactions', 'Gross revenue', 'Operating expenses', 'Net income', 'Net margin %'].map(esc).join(',')]
  rows.forEach((r) => lines.push([r.name, r.transactions, r.revenue, r.expenses, r.revenue - r.expenses, r.revenue ? Math.round(((r.revenue - r.expenses) / r.revenue) * 1000) / 10 : 0].map(esc).join(',')))
  const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `consolidated-income-${monthLabel.replace(' ', '-').toLowerCase()}.csv`
  a.click()
  URL.revokeObjectURL(url)
  void recordExport('Reports', `Consolidated income report exported as CSV · ${monthLabel}`)
}

export default function AdminReports() {
  const [data, setData] = useState<ConsolidatedReport | null>(null)
  const [enterprises, setEnterprises] = useState<Enterprise[]>([])
  const [scope, setScope] = useState<UnitScope>('eesu')
  const [tab, setTab] = useState('all')
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    let cancelled = false
    Promise.all([getConsolidatedReport(), getEnterprises()]).then(([d, e]) => {
      if (cancelled) return
      setData(d)
      setEnterprises(e)
    })
    return () => {
      cancelled = true
    }
  }, [])

  const inScope = useMemo(() => (data ? data.units.filter((u) => scope === 'all' || u.group.toLowerCase() === scope) : []), [data, scope])
  const tabs = useMemo(() => (scope === 'fmu' ? inScope.map((u) => ({ id: u.id, label: u.name.toUpperCase() })) : enterprises.map((e) => ({ id: e.id, label: e.label.toUpperCase() }))), [scope, inScope, enterprises])
  const rows = tab === 'all' ? inScope : inScope.filter((u) => u.id === tab)

  const revenue = rows.reduce((s, r) => s + r.revenue, 0)
  const expenses = rows.reduce((s, r) => s + r.expenses, 0)
  const net = revenue - expenses
  const transactions = rows.reduce((s, r) => s + r.transactions, 0)
  const prevRevenue = rows.reduce((s, r) => s + r.prevRevenue, 0)
  const prevTransactions = rows.reduce((s, r) => s + r.prevTransactions, 0)
  const payments = { Cash: 0, GCash: 0, 'Salary Deduction': 0 }
  rows.forEach((r) => (Object.keys(payments) as (keyof typeof payments)[]).forEach((k) => (payments[k] += r.payments[k])))
  const dayRows = rows.filter((r) => r.day.hasSales)
  const scopeWord = tab !== 'all' ? (rows[0]?.name ?? '') : scope === 'all' ? 'All IGP units' : `${scope.toUpperCase()} units`
  const totalLabel = tab !== 'all' ? `Total – ${rows[0]?.name ?? ''}` : `Total – ${scope === 'all' ? 'All' : scope.toUpperCase()} ${rows.length} IGP unit${rows.length === 1 ? '' : 's'}`

  const changeScope = (s: UnitScope) => {
    setScope(s)
    setTab('all')
  }

  return (
    <div className="space-y-4">
      <StaffTopBar />
      <UnitScopeHeader
        scope={scope}
        onScopeChange={changeScope}
        tabs={tabs}
        tab={tab}
        onTabChange={setTab}
        onAdd={scope !== 'fmu' ? () => setAdding(true) : undefined}
        action={
          <button type="button" disabled={!data} onClick={() => data && downloadCsv(rows, data.monthLabel)} className="flex h-8 items-center gap-1.5 rounded-full bg-navy px-4 text-[10px] font-bold text-white shadow-sm transition hover:bg-brand disabled:opacity-50">
            <ArrowDownTrayIcon className="h-3.5 w-3.5" />
            Export Report
          </button>
        }
      />

      {!data ? (
        <p className="rounded-2xl bg-white py-24 text-center text-sm font-semibold text-gray-500 shadow-[0_4px_4px_rgba(0,0,0,0.15)]">Loading report...</p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <AnalyticsStatCard label="Total Revenue" value={whole(revenue)} sub={vs(pct(revenue, prevRevenue))} subTone={revenue < prevRevenue ? 'red' : 'green'} />
            <AnalyticsStatCard label="Operating Expenses" value={whole(expenses)} sub={`${revenue > 0 ? Math.round((expenses / revenue) * 1000) / 10 : 0}% of total revenue`} />
            <AnalyticsStatCard label="Net Income" value={whole(net)} sub={`${revenue > 0 ? Math.round((net / revenue) * 1000) / 10 : 0}% net income margin`} subTone="green" />
            <AnalyticsStatCard label="Total Transactions" value={transactions.toLocaleString()} sub={vs(pct(transactions, prevTransactions))} subTone={transactions < prevTransactions ? 'red' : 'green'} />
          </div>

          <div className="grid items-stretch gap-4 lg:grid-cols-2">
            <DailyTurnoverCard
              dayLabel={data.dayLabel}
              scopeLabel={scopeWord}
              turnover={dayRows.reduce((s, r) => s + r.day.turnover, 0)}
              transactions={dayRows.reduce((s, r) => s + r.day.transactions, 0)}
              unitsWithSales={dayRows.length}
              unitsCollected={dayRows.filter((r) => r.day.allCollected).length}
              uncollected={dayRows.reduce((s, r) => s + r.day.uncollected, 0)}
            />
            <PaymentBreakdownCard payments={payments} total={revenue} monthLabel={data.monthLabel} />
          </div>

          <ConsolidatedIncomeTable rows={rows} totalLabel={totalLabel} monthLabel={data.monthLabel} />
        </>
      )}

      {adding && (
        <AddEnterpriseModal
          onClose={() => setAdding(false)}
          onAdded={(e) => {
            setEnterprises((list) => [...list, e])
            setAdding(false)
          }}
        />
      )}
    </div>
  )
}