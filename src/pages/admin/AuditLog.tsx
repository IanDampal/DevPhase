import { useEffect, useMemo, useState } from 'react'
import { AUDIT_DAYS, getAuditLog } from '../../api/adminAudit'
import AnalyticsStatCard from '../../components/admin/AnalyticsStatCard'
import AuditTable from '../../components/admin/AuditTable'
import StaffTopBar from '../../components/staff/StaffTopBar'
import { AUDIT_ROLES } from '../../lib/audit'
import type { AuditAction, AuditEntry, AuditRole } from '../../types'

const CHIPS: { id: 'all' | AuditAction; label: string }[] = [
  { id: 'all', label: 'All Events' },
  { id: 'Created', label: 'Created' },
  { id: 'Updated', label: 'Updated' },
  { id: 'Deleted', label: 'Deleted' },
  { id: 'Signed in', label: 'Sign-ins' },
  { id: 'Exported', label: 'Exports' },
]

export default function AdminAuditLog() {
  const [data, setData] = useState<{ entries: AuditEntry[]; units: number } | null>(null)
  const [action, setAction] = useState<'all' | AuditAction>('all')
  const [role, setRole] = useState<'all' | AuditRole>('all')
  const [search, setSearch] = useState('')
  const [newestFirst, setNewestFirst] = useState(true)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(8)

  useEffect(() => {
    let cancelled = false
    getAuditLog().then((v) => !cancelled && setData(v))
    return () => {
      cancelled = true
    }
  }, [])

  const all = useMemo(() => data?.entries ?? [], [data])
  const q = search.trim().toLowerCase()
  const rows = useMemo(() => {
    const out = all.filter((e) => (action === 'all' || e.action === action) && (role === 'all' || e.role === role) && (!q || `${e.user} ${e.username} ${e.module} ${e.recordId} ${e.details}`.toLowerCase().includes(q)))
    return newestFirst ? out : [...out].reverse()
  }, [all, action, role, q, newestFirst])

  const created = all.filter((e) => e.action === 'Created').length
  const updated = all.filter((e) => e.action === 'Updated').length
  const deleted = all.filter((e) => e.action === 'Deleted').length
  const changed = created + updated + deleted
  const users = new Set(all.map((e) => e.user))
  const rolesSeen = AUDIT_ROLES.filter((r) => all.some((e) => e.role === r))
  const signIns = all.filter((e) => e.action === 'Signed in').length

  // changing a filter starts again from page 1
  const reset = <T,>(set: (v: T) => void) => (v: T) => {
    set(v)
    setPage(1)
  }

  return (
    <div className="space-y-4">
      <StaffTopBar search={search} onSearchChange={reset(setSearch)} />
      <h1 className="text-xl font-extrabold tracking-wide text-gray-900">Audit Log</h1>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Event type" className="flex flex-wrap gap-2">
          {CHIPS.map((c) => (
            <button key={c.id} type="button" aria-pressed={action === c.id} onClick={() => reset(setAction)(c.id)} className={`h-7 rounded-full px-3.5 text-[10px] font-bold shadow-sm transition ${action === c.id ? 'bg-navy text-white' : 'bg-white text-gray-800 hover:bg-gray-50'}`}>
              {c.label}
            </button>
          ))}
        </div>
        <select value={role} onChange={(e) => reset(setRole)(e.target.value as 'all' | AuditRole)} aria-label="Role" className="h-8 rounded-full bg-white px-3 text-[10px] font-bold text-gray-800 shadow-sm outline-none focus:ring-2 focus:ring-brand">
          <option value="all">All roles</option>
          {AUDIT_ROLES.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
      </div>

      {!data ? (
        <p className="rounded-2xl bg-white py-24 text-center text-sm font-semibold text-gray-500 shadow-[0_4px_4px_rgba(0,0,0,0.15)]">Loading audit log...</p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <AnalyticsStatCard label="Total Events" value={all.length.toLocaleString()} sub={`All activity in the last ${AUDIT_DAYS} days`} note={`Across all ${data.units} IGP units`} />
            <AnalyticsStatCard label="Active Users" value={String(users.size)} sub="Unique users with recorded activity" note={rolesSeen.length ? rolesSeen.join(', ').replace(/, ([^,]*)$/, ' & $1') : 'No activity yet'} />
            <AnalyticsStatCard label="Records Changed" value={changed.toLocaleString()} sub={`${created.toLocaleString()} created · ${updated.toLocaleString()} updated · ${deleted.toLocaleString()} deleted`} note={`${all.length ? Math.round((changed / all.length) * 1000) / 10 : 0}% of all events`} noteTone="green" />
            <AnalyticsStatCard label="Successful Sign-ins" value={signIns.toLocaleString()} sub="Successful authentication events" note="No failed attempts recorded" noteTone="green" />
          </div>

          <AuditTable rows={rows} newestFirst={newestFirst} onToggleOrder={() => setNewestFirst((v) => !v)} page={page} onPageChange={setPage} pageSize={pageSize} onPageSizeChange={reset(setPageSize)} />
        </>
      )}
    </div>
  )
}