import { useEffect, useMemo, useState } from 'react'
import { getAdminForecast } from '../../api/adminForecast'
import { getEnterprises } from '../../api/staffTransaction'
import AnalyticsStatCard from '../../components/admin/AnalyticsStatCard'
import ExportRestockModal from '../../components/admin/ExportRestockModal'
import UnitScopeHeader from '../../components/admin/UnitScopeHeader'
import ForecastTable, { type ForecastFilter } from '../../components/admin/ForecastTable'
import AddEnterpriseModal from '../../components/staff/AddEnterpriseModal'
import StaffTopBar from '../../components/staff/StaffTopBar'
import { SCOPES, type UnitScope } from '../../lib/unitScope'
import type { AdminForecastData, Enterprise } from '../../types'

export default function AdminForecast() {
  const [data, setData] = useState<AdminForecastData | null>(null)
  const [enterprises, setEnterprises] = useState<Enterprise[]>([])
  const [scope, setScope] = useState<UnitScope>('eesu')
  const [tab, setTab] = useState('all')
  const [filter, setFilter] = useState<ForecastFilter>('all')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [adding, setAdding] = useState(false)
  const [exporting, setExporting] = useState(false)

  useEffect(() => {
    let cancelled = false
    Promise.all([getAdminForecast(), getEnterprises()]).then(([d, e]) => {
      if (cancelled) return
      setData(d)
      setEnterprises(e)
    })
    return () => {
      cancelled = true
    }
  }, [])

  const inScope = useMemo(() => (data ? data.rows.filter((r) => scope === 'all' || r.scope === scope) : []), [data, scope])
  const tabs = useMemo(() => {
    if (scope === 'fmu') return Array.from(new Map(inScope.map((r) => [r.unitId, r.unitLabel])), ([id, label]) => ({ id, label: label.toUpperCase() }))
    return enterprises.map((e) => ({ id: e.id, label: e.label.toUpperCase() }))
  }, [scope, inScope, enterprises])
  const inTab = tab === 'all' ? inScope : inScope.filter((r) => r.unitId === tab)
  const counts = {
    all: inTab.length,
    critical: inTab.filter((r) => r.status === 'critical').length,
    prep: inTab.filter((r) => r.status === 'prep').length,
    sufficient: inTab.filter((r) => r.status === 'sufficient').length,
  }
  const q = search.trim().toLowerCase()
  const rows = inTab.filter((r) => (filter === 'all' || r.status === filter) && (!q || `${r.name} ${r.unitLabel}`.toLowerCase().includes(q)))
  const unitsToOrder = inTab.reduce((s, r) => s + r.restockQty, 0)
  const title = SCOPES.find((s) => s.id === scope)!.title

  // any change of filter starts again from page 1
  const reset = <T,>(set: (v: T) => void) => (v: T) => {
    set(v)
    setPage(1)
  }
  const changeScope = (s: UnitScope) => {
    setScope(s)
    setTab('all')
    setFilter('all')
    setPage(1)
  }

  return (
    <div className="space-y-4">
      <StaffTopBar pill={data ? `${data.seasonName} · ${data.seasonRange}` : undefined} />

      <UnitScopeHeader scope={scope} onScopeChange={changeScope} tabs={tabs} tab={tab} onTabChange={reset(setTab)} onAdd={scope !== 'fmu' ? () => setAdding(true) : undefined} />

      {!data ? (
        <p className="rounded-2xl bg-white py-24 text-center text-sm font-semibold text-gray-500 shadow-[0_4px_4px_rgba(0,0,0,0.15)]">Loading forecast...</p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <AnalyticsStatCard label="Urgent Restocks" value={`${counts.critical} ${counts.critical === 1 ? 'Item' : 'Items'}`} valueClass={counts.critical > 0 ? 'text-red-700' : 'text-gray-900'} sub={counts.critical > 0 ? 'Needs attention soon' : 'Nothing urgent'} subTone={counts.critical > 0 ? 'red' : 'plain'} />
            <AnalyticsStatCard label="Units to Order" value={`${unitsToOrder.toLocaleString()} Units`} sub="Recommended replenishment" />
            <AnalyticsStatCard label="Peak Spike" value={data.peak ? `${data.peak.name} +${data.peak.pct}%` : '--'} sub="Seasonal demand increase" subTone="green" />
            <AnalyticsStatCard label={scope === 'eesu' ? 'Facility Bookings' : 'Facility Readiness'} value={`${data.facilityBookedPct}% Booked`} sub="Prepare for peak occupancy" />
          </div>

          <ForecastTable
            rows={rows}
            counts={counts}
            filter={filter}
            onFilterChange={reset(setFilter)}
            search={search}
            onSearchChange={reset(setSearch)}
            page={page}
            onPageChange={setPage}
            onExport={() => setExporting(true)}
            seasonRange={data.seasonRange}
          />
        </>
      )}

      {exporting && data && <ExportRestockModal rows={inTab} unitTitle={title} seasonName={data.seasonName} seasonRange={data.seasonRange} onClose={() => setExporting(false)} />}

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