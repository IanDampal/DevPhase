import { useEffect, useMemo, useState } from 'react'
import { getHistory, getHistoryUnits } from '../../api/staffHistory'
import HistoryDetails from '../../components/staff/HistoryDetails'
import HistoryFilters, { type Period } from '../../components/staff/HistoryFilters'
import HistoryTable, { PAGE_SIZE } from '../../components/staff/HistoryTable'
import StaffTopBar from '../../components/staff/StaffTopBar'
import { formatDate, toISO } from '../../lib/dateRange'
import { matchesUnit, type UnitFilter } from '../../lib/history'
import { addDays } from '../../lib/staffFormat'
import type { HistoryTransaction, HistoryUnit, PaymentMethod } from '../../types'

const DAYS_BACK: Record<Period, number> = { today: 0, '7': 6, '30': 29 }

export default function History() {
  const today = toISO(new Date())
  const [units, setUnits] = useState<HistoryUnit[]>([])
  const [unit, setUnit] = useState<UnitFilter>({ group: 'all' })
  const [method, setMethod] = useState<'all' | PaymentMethod>('all')
  const [search, setSearch] = useState('')
  const [period, setPeriod] = useState<Period>('today')
  const [data, setData] = useState<{ period: Period; list: HistoryTransaction[] } | null>(null)
  const [pageRaw, setPageRaw] = useState(1)
  const [selectedId, setSelectedId] = useState('')

  useEffect(() => {
    let cancelled = false
    getHistoryUnits().then((u) => !cancelled && setUnits(u))
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    getHistory({ from: addDays(today, -DAYS_BACK[period]), to: today }).then((list) => {
      if (!cancelled) setData({ period, list })
    })
    return () => {
      cancelled = true
    }
  }, [period, today])

  const loading = data?.period !== period
  const q = search.trim().toLowerCase()
  const matches = useMemo(
    () =>
      (loading ? [] : (data?.list ?? [])).filter(
        (t) => matchesUnit(t, unit) && (method === 'all' || t.payment === method) && (!q || `${t.id} ${t.customer} ${t.staff} ${t.details} ${t.unitName}`.toLowerCase().includes(q)),
      ),
    [data, loading, unit, method, q],
  )
  const sum = matches.reduce((s, t) => s + t.amount, 0)
  const pages = Math.max(1, Math.ceil(matches.length / PAGE_SIZE))
  const page = Math.min(pageRaw, pages)
  const rows = matches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const selected = matches.find((t) => t.id === selectedId) ?? rows[0]
  const logMode = unit.group === 'EESU' && unit.id === 'hatchery' // hatchery sells by logged figures, so it gets the "log" columns

  const subtitle = period === 'today' ? formatDate(today) : `${formatDate(addDays(today, -DAYS_BACK[period]))} – ${formatDate(today)}`

  // any filter change goes back to page 1
  function withReset<T>(set: (v: T) => void) {
    return (v: T) => {
      set(v)
      setPageRaw(1)
    }
  }

  return (
    <div className="space-y-4">
      <StaffTopBar search={search} onSearchChange={withReset(setSearch)} />
      <h1 className="text-lg font-extrabold text-gray-900">Transaction History</h1>

      <HistoryFilters units={units} unit={unit} onUnit={withReset(setUnit)} method={method} onMethod={withReset(setMethod)} search={search} onSearch={withReset(setSearch)} period={period} onPeriod={withReset(setPeriod)} />

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_290px]">
        <HistoryTable rows={rows} total={matches.length} sum={sum} subtitle={subtitle} logMode={logMode} loading={loading} page={page} pages={pages} selectedId={selected?.id ?? ''} onSelect={setSelectedId} onPage={setPageRaw} />
        <div className="lg:sticky lg:top-6">
          <HistoryDetails t={selected} />
        </div>
      </div>
    </div>
  )
}