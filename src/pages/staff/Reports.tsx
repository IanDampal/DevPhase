import { useEffect, useMemo, useState } from 'react'
import { ArrowDownTrayIcon, PrinterIcon } from '@heroicons/react/24/outline'
import { getCollectionReport, getReportUnits } from '../../api/staffReports'
import { DateField } from '../../components/staff/FormBits'
import { UnitMenu, chipBase, chipOff, chipOn } from '../../components/staff/HistoryFilters'
import StaffTopBar from '../../components/staff/StaffTopBar'
import { formatDate, toISO } from '../../lib/dateRange'
import { matchesUnit, type UnitFilter } from '../../lib/history'
import { MONTH_FULL, monthOptions, quarterOptions, rangeFor, reportCsv, share, sumRows } from '../../lib/reportFormat'
import { peso } from '../../lib/format'
import type { CollectionRow, HistoryUnit, ReportKind } from '../../types'

const KINDS: { value: ReportKind; label: string; noun: string }[] = [
  { value: 'daily', label: 'Daily Report', noun: 'Daily collection' },
  { value: 'monthly', label: 'Monthly Report', noun: 'Monthly collection' },
  { value: 'quarterly', label: 'Quarterly Report', noun: 'Quarterly collection' },
]

const PRINT_CSS = `@media print { body * { visibility: hidden !important } #report-print, #report-print * { visibility: visible !important } #report-print { position: absolute; left: 0; top: 0; width: 100%; padding: 16px; background: #fff } }`

function Stat({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm">
      <p className="text-[10px] font-semibold text-gray-500">{label}</p>
      <p className="text-2xl font-extrabold text-gray-900">{value}</p>
      <p className="text-[9px] font-semibold text-brand">{note}</p>
    </div>
  )
}

export default function Reports() {
  const today = toISO(new Date())
  const months = useMemo(() => monthOptions(today), [today])
  const quarters = useMemo(() => quarterOptions(today), [today])
  const [kind, setKind] = useState<ReportKind>('monthly')
  const [day, setDay] = useState(today)
  const [month, setMonth] = useState(months[0].value)
  const [quarter, setQuarter] = useState(quarters[0].value)
  const [unit, setUnit] = useState<UnitFilter>({ group: 'all' })
  const [data, setData] = useState<{ key: string; rows: CollectionRow[] } | null>(null)
  const [units, setUnits] = useState<HistoryUnit[]>([])

  useEffect(() => {
    let cancelled = false
    getReportUnits().then((u) => !cancelled && setUnits(u))
    return () => {
      cancelled = true
    }
  }, [])

  const pick = kind === 'daily' ? day : kind === 'monthly' ? month : quarter
  const range = rangeFor(kind, pick)
  const key = `${range.from}|${range.to}`

  useEffect(() => {
    let cancelled = false
    getCollectionReport({ from: key.split('|')[0], to: key.split('|')[1] }).then((rows) => !cancelled && setData({ key, rows }))
    return () => {
      cancelled = true
    }
  }, [key])

  const loading = data?.key !== key
  const rows = (loading ? [] : (data?.rows ?? [])).filter((r) => matchesUnit(r, unit) && r.transactions > 0)
  const t = sumRows(rows)

  const unitText = unit.group === 'all' ? 'All Units' : unit.id ? (units.find((u) => u.id === unit.id)?.name ?? unit.group) : `All ${unit.group}`
  const [fy, fm, fd] = range.from.split('-').map(Number)
  const [, , td] = range.to.split('-').map(Number)
  const periodText =
    kind === 'daily' ? formatDate(range.from) : kind === 'monthly' ? `${MONTH_FULL[fm - 1]} ${fd}-${td}, ${fy}` : `${formatDate(range.from)} – ${formatDate(range.to)}`
  const kindInfo = KINDS.find((k) => k.value === kind)!
  const title = `${kindInfo.label} · ${periodText} · ${unitText}`

  function exportExcel() {
    const blob = new Blob([reportCsv(title, rows)], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `collection-report-${kind}-${range.from}${range.to !== range.from ? `-to-${range.to}` : ''}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const selectClass = 'h-8 rounded-full bg-gray-100 px-3 text-[10px] font-bold text-gray-800 outline-none focus:ring-2 focus:ring-brand'

  return (
    <div className="space-y-4">
      <StaffTopBar />
      <h1 className="text-xl font-extrabold text-gray-900">Reports &amp; Turnover Generation</h1>

      <section className="space-y-3 rounded-2xl bg-white p-4 shadow-sm" aria-label="Report filters">
        <div className="flex flex-wrap items-center gap-2">
          <p className="w-20 text-[10px] font-extrabold text-gray-800">IGP unit</p>
          <button type="button" aria-pressed={unit.group === 'all'} onClick={() => setUnit({ group: 'all' })} className={`${chipBase} ${unit.group === 'all' ? chipOn : chipOff}`}>
            All
          </button>
          <UnitMenu group="EESU" units={units} filter={unit} onChange={setUnit} />
          <UnitMenu group="FMU" units={units} filter={unit} onChange={setUnit} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <p className="w-20 text-[10px] font-extrabold text-gray-800">Report</p>
            {KINDS.map((k) => (
              <button key={k.value} type="button" aria-pressed={kind === k.value} onClick={() => setKind(k.value)} className={`${chipBase} ${kind === k.value ? chipOn : chipOff}`}>
                {k.label}
              </button>
            ))}
            {kind === 'daily' && (
              <div className="w-40">
                <DateField id="report-day" label="" value={day} min="2000-01-01" max={today} format={formatDate} onChange={setDay} />
              </div>
            )}
            {kind === 'monthly' && (
              <select aria-label="Month" value={month} onChange={(e) => setMonth(e.target.value)} className={selectClass}>
                {months.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
            )}
            {kind === 'quarterly' && (
              <select aria-label="Quarter" value={quarter} onChange={(e) => setQuarter(e.target.value)} className={selectClass}>
                {quarters.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => window.print()} className="flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-[10px] font-bold text-gray-800 ring-1 ring-gray-300 transition hover:bg-gray-100">
              <PrinterIcon className="h-3.5 w-3.5" />
              Export PDF
            </button>
            <button type="button" onClick={exportExcel} disabled={loading || rows.length === 0} className="flex items-center gap-1.5 rounded-full bg-navy px-4 py-2 text-[10px] font-bold text-white transition hover:bg-brand disabled:opacity-50">
              <ArrowDownTrayIcon className="h-3.5 w-3.5" />
              Export Excel
            </button>
          </div>
        </div>
      </section>

      <div id="report-print" className="space-y-4">
        <style>{PRINT_CSS}</style>
        <p className="hidden text-sm font-extrabold text-gray-900 print:block">EDRMO SIMS — Reports &amp; Turnover Generation</p>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat label="Total Revenue" value={loading ? '--' : peso(t.total)} note={loading ? ' ' : `${t.transactions.toLocaleString()} transactions · ${unitText}`} />
          <Stat label="Cash" value={loading ? '--' : peso(t.cash)} note={loading ? ' ' : `${share(t.cash, t.total)} of total collections`} />
          <Stat label="GCash" value={loading ? '--' : peso(t.gcash)} note={loading ? ' ' : `${share(t.gcash, t.total)} of total collections`} />
          <Stat label="Salary Deduction" value={loading ? '--' : peso(t.salary)} note={loading ? ' ' : `${share(t.salary, t.total)} of total collections`} />
        </div>

        <section className="rounded-2xl bg-white p-4 shadow-sm" aria-label="Collection breakdown">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-gray-900">Collection breakdown</h2>
              <p className="text-[10px] font-semibold text-brand">
                {kindInfo.label} · {periodText} · {unitText}
              </p>
            </div>
            <span className="rounded-full bg-gray-100 px-3 py-1 text-[9px] font-bold text-gray-700">{kindInfo.noun}</span>
          </div>

          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[34rem] border-collapse text-center text-[11px]">
              <thead>
                <tr className="bg-gray-100 text-[10px] font-bold text-gray-600">
                  <th className="rounded-l-lg px-3 py-2.5">IGP unit</th>
                  {['Transactions', 'Cash', 'GCash', 'Salary Deduction', 'Total Revenue'].map((h, i, a) => (
                    <th key={h} className={`px-3 py-2.5 ${i === a.length - 1 ? 'rounded-r-lg' : ''}`}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading && (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-[11px] font-semibold text-gray-500">
                      Loading report...
                    </td>
                  </tr>
                )}
                {!loading && rows.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-[11px] font-semibold text-gray-500">
                      No collections for this selection.
                    </td>
                  </tr>
                )}
                {rows.map((r) => (
                  <tr key={r.unitId} className="border-t border-gray-100 text-gray-700">
                    <td className="px-3 py-2.5 font-extrabold text-gray-900">{r.unitName}</td>
                    <td className="px-3 py-2.5 font-semibold">{r.transactions.toLocaleString()}</td>
                    <td className="px-3 py-2.5 font-semibold">{peso(r.cash)}</td>
                    <td className="px-3 py-2.5 font-semibold">{peso(r.gcash)}</td>
                    <td className="px-3 py-2.5 font-semibold">{peso(r.salary)}</td>
                    <td className="px-3 py-2.5 font-extrabold text-gray-900">{peso(r.total)}</td>
                  </tr>
                ))}
                {!loading && rows.length > 0 && (
                  <tr className="border-t border-gray-200 bg-gray-50 font-extrabold text-gray-900">
                    <td className="px-3 py-3">Total collections</td>
                    <td className="px-3 py-3">{t.transactions.toLocaleString()}</td>
                    <td className="px-3 py-3">{peso(t.cash)}</td>
                    <td className="px-3 py-3">{peso(t.gcash)}</td>
                    <td className="px-3 py-3">{peso(t.salary)}</td>
                    <td className="px-3 py-3">{peso(t.total)}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  )
}