import { useEffect, useMemo, useState } from 'react'
import { ArrowUpTrayIcon } from '@heroicons/react/24/outline'
import { recordExport } from '../../api/adminAudit'
import { getAdminInventory } from '../../api/adminInventory'
import AnalyticsStatCard from '../../components/admin/AnalyticsStatCard'
import InventoryOverviewTable from '../../components/admin/InventoryOverviewTable'
import SeasonalDemandCard from '../../components/admin/SeasonalDemandCard'
import StockHealthCard from '../../components/admin/StockHealthCard'
import StaffTopBar from '../../components/staff/StaffTopBar'
import { STOCK_LEVELS } from '../../lib/stockLevel'
import type { AdminInventoryData, StockLevel } from '../../types'

const whole = (n: number) => `₱${Math.round(n).toLocaleString('en-US')}`
const chipBase = 'h-7 rounded-full px-3.5 text-[10px] font-bold shadow-sm transition'

function downloadCsv(rows: AdminInventoryData['items']) {
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`
  const lines = [['Item', 'SKU', 'IGP Unit', 'On hand', 'Reorder point', 'Restock qty', 'Status'].map(esc).join(',')]
  rows.forEach((r) => lines.push([r.name, r.sku, r.unitLabel, r.onHandText, r.reorderText, r.restockText, STOCK_LEVELS.find((l) => l.id === r.level)?.label ?? ''].map(esc).join(',')))
  const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = 'inventory.csv'
  a.click()
  URL.revokeObjectURL(url)
  void recordExport('Inventory', `Inventory list exported as CSV · ${rows.length} items`)
}

export default function AdminInventory() {
  const [data, setData] = useState<AdminInventoryData | null>(null)
  const [unit, setUnit] = useState('all')
  const [level, setLevel] = useState<StockLevel | 'all'>('all')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<string[]>([])

  useEffect(() => {
    let cancelled = false
    getAdminInventory().then((v) => !cancelled && setData(v))
    return () => {
      cancelled = true
    }
  }, [])

  const inUnit = useMemo(() => (data ? data.items.filter((i) => unit === 'all' || i.unitId === unit) : []), [data, unit])
  const counts = useMemo(() => {
    const c: Record<StockLevel, number> = { healthy: 0, low: 0, out: 0, overstock: 0 }
    inUnit.forEach((i) => (c[i.level] += 1))
    return c
  }, [inUnit])
  const q = search.trim().toLowerCase()
  const rows = inUnit.filter((i) => (level === 'all' || i.level === level) && (!q || `${i.name} ${i.sku}`.toLowerCase().includes(q)))
  const value = inUnit.reduce((s, i) => s + i.value, 0)
  const alerts = counts.low + counts.out

  // changing a filter starts again from page 1
  const pick = <T,>(set: (v: T) => void) => (v: T) => {
    set(v)
    setPage(1)
  }

  return (
    <div className="space-y-4">
      <StaffTopBar />
      <h1 className="text-xl font-extrabold tracking-wide text-gray-900">Inventory</h1>

      {!data ? (
        <p className="rounded-2xl bg-white py-24 text-center text-sm font-semibold text-gray-500 shadow-[0_4px_4px_rgba(0,0,0,0.15)]">Loading inventory...</p>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div role="group" aria-label="Stock level" className="flex flex-wrap gap-2">
              <button type="button" aria-pressed={level === 'all'} onClick={() => pick(setLevel)('all')} className={`${chipBase} ${level === 'all' ? 'bg-navy text-white' : 'bg-white text-gray-800 hover:bg-gray-50'}`}>
                All items {inUnit.length}
              </button>
              {STOCK_LEVELS.map((l) => (
                <button key={l.id} type="button" aria-pressed={level === l.id} onClick={() => pick(setLevel)(l.id)} className={`${chipBase} ${level === l.id ? 'bg-navy text-white' : 'bg-white text-gray-800 hover:bg-gray-50'}`}>
                  {l.chip} {counts[l.id]}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => downloadCsv(selected.length ? rows.filter((r) => selected.includes(r.id)) : rows)} className="flex h-8 items-center gap-1.5 rounded-full bg-white px-3.5 text-[10px] font-bold text-gray-800 shadow-sm hover:bg-gray-50">
                <ArrowUpTrayIcon className="h-3.5 w-3.5" />
                Export
              </button>
              <select value={unit} onChange={(e) => pick(setUnit)(e.target.value)} aria-label="IGP unit" className="h-8 rounded-full bg-white px-3 text-[10px] font-bold text-gray-800 shadow-sm outline-none focus:ring-2 focus:ring-brand">
                <option value="all">All IGP units</option>
                <option value="panika">Panika-Hub</option>
                <option value="hatchery">Hatchery</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <AnalyticsStatCard label="Total inventory items" value={inUnit.length.toLocaleString()} sub={`Across ${unit === 'all' ? 2 : 1} IGP unit${unit === 'all' ? 's' : ''}`} />
            <AnalyticsStatCard label="Inventory value" value={whole(value)} sub="Stock on hand × price" />
            <AnalyticsStatCard label="Forecast accuracy" value={`${data.forecastAccuracy}%`} sub="Average model confidence" subTone="green" />
            <AnalyticsStatCard label="Low stock alerts" value={String(alerts)} valueClass={alerts > 0 ? 'text-red-700' : 'text-gray-900'} sub={counts.out > 0 ? `${counts.out} critical item${counts.out === 1 ? '' : 's'} need attention` : 'No critical items'} subTone={counts.out > 0 ? 'red' : 'plain'} />
          </div>

          <div className="grid items-stretch gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <SeasonalDemandCard groups={data.seasonGroups} season={data.season} restockUnits={data.restockUnits} demandPct={data.restockDemandPct} />
            <StockHealthCard counts={counts} total={inUnit.length} />
          </div>

          <InventoryOverviewTable rows={rows} search={search} onSearchChange={pick(setSearch)} unit={unit} onUnitChange={pick(setUnit)} page={page} onPageChange={setPage} selected={selected} onSelectedChange={setSelected} />
        </>
      )}
    </div>
  )
}