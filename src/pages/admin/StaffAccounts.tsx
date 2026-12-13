import { useCallback, useEffect, useMemo, useState } from 'react'
import { CheckCircleIcon, NoSymbolIcon, PlusIcon, UserGroupIcon, UsersIcon } from '@heroicons/react/24/outline'
import { getStaffAccounts, setStaffAccountStatus } from '../../api/adminStaffAccounts'
import AnalyticsStatCard from '../../components/admin/AnalyticsStatCard'
import StaffAccountModal from '../../components/admin/StaffAccountModal'
import StaffDirectoryTable from '../../components/admin/StaffDirectoryTable'
import StaffTopBar from '../../components/staff/StaffTopBar'
import type { StaffAccount, StaffAccountRole } from '../../types'

const CHIPS: { id: 'all' | StaffAccountRole; label: string }[] = [
  { id: 'all', label: 'All Staff' },
  { id: 'Director', label: 'Director' },
  { id: 'Unit Manager', label: 'Managers' },
  { id: 'Staff', label: 'Staff' },
]

export default function AdminStaffAccounts() {
  const [accounts, setAccounts] = useState<StaffAccount[] | null>(null)
  const [role, setRole] = useState<'all' | StaffAccountRole>('all')
  const [area, setArea] = useState('all')
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState<'none' | 'asc' | 'desc'>('none')
  const [page, setPage] = useState(1)
  const [modal, setModal] = useState<{ account?: StaffAccount } | null>(null)
  const [notice, setNotice] = useState('')

  const load = useCallback(() => getStaffAccounts().then(setAccounts), [])
  useEffect(() => {
    let cancelled = false
    getStaffAccounts().then((v) => !cancelled && setAccounts(v))
    return () => {
      cancelled = true
    }
  }, [])

  const list = useMemo(() => accounts ?? [], [accounts])
  const areas = useMemo(() => Array.from(new Set(list.map((a) => a.area))), [list])
  const q = search.trim().toLowerCase()
  const rows = useMemo(() => {
    const out = list.filter((a) => (role === 'all' || a.role === role) && (area === 'all' || a.area === area) && (!q || `${a.name} ${a.email} ${a.area}`.toLowerCase().includes(q)))
    if (sort !== 'none') out.sort((a, b) => (sort === 'asc' ? 1 : -1) * a.name.localeCompare(b.name))
    return out
  }, [list, role, area, q, sort])

  const active = list.filter((a) => a.status === 'Active').length
  const inactive = list.length - active
  const count = (r: 'all' | StaffAccountRole) => (r === 'all' ? list.length : list.filter((a) => a.role === r).length)

  // changing a filter starts again from page 1
  const reset = <T,>(set: (v: T) => void) => (v: T) => {
    set(v)
    setPage(1)
  }

  async function toggle(a: StaffAccount) {
    const next = a.status === 'Active' ? 'Inactive' : 'Active'
    try {
      await setStaffAccountStatus(a.id, next)
      await load()
      setNotice(`${a.name}'s account is now ${next.toLowerCase()}.`)
    } catch (e) {
      setNotice(e instanceof Error ? e.message : 'Could not change the status.')
    }
  }

  return (
    <div className="space-y-4">
      <StaffTopBar search={search} onSearchChange={reset(setSearch)} />
      <h1 className="text-xl font-extrabold tracking-wide text-gray-900">Staff Accounts</h1>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Role" className="flex flex-wrap gap-2">
          {CHIPS.map((c) => (
            <button key={c.id} type="button" aria-pressed={role === c.id} onClick={() => reset(setRole)(c.id)} className={`h-7 rounded-full px-3.5 text-[10px] font-bold shadow-sm transition ${role === c.id ? 'bg-navy text-white' : 'bg-white text-gray-800 hover:bg-gray-50'}`}>
              {c.label} {count(c.id)}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => setModal({})} className="flex h-8 items-center gap-1.5 rounded-full bg-navy px-4 text-[10px] font-bold text-white shadow-sm transition hover:bg-brand">
          <PlusIcon className="h-3.5 w-3.5" />
          Add Staff Account
        </button>
      </div>

      {!accounts ? (
        <p className="rounded-2xl bg-white py-24 text-center text-sm font-semibold text-gray-500 shadow-[0_4px_4px_rgba(0,0,0,0.15)]">Loading staff accounts...</p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <AnalyticsStatCard label="Total Staff Accounts" value={String(list.length)} sub="Across all IGP units" icon={<UsersIcon />} />
            <AnalyticsStatCard label="Active Accounts" value={String(active)} sub={`${list.length ? Math.round((active / list.length) * 1000) / 10 : 0}% of all staff accounts`} subTone="green" icon={<CheckCircleIcon />} />
            <AnalyticsStatCard label="Unit Managers" value={String(count('Unit Manager'))} sub="Assigned across IGP operations" icon={<UserGroupIcon />} />
            <AnalyticsStatCard label="Inactive Accounts" value={String(inactive)} valueClass={inactive > 0 ? 'text-red-700' : 'text-gray-900'} sub="Access currently disabled" subTone={inactive > 0 ? 'red' : 'plain'} icon={<NoSymbolIcon />} />
          </div>

          <StaffDirectoryTable
            rows={rows}
            areas={areas}
            area={area}
            onAreaChange={reset(setArea)}
            sort={sort}
            onSortChange={() => setSort((s) => (s === 'none' ? 'asc' : s === 'asc' ? 'desc' : 'none'))}
            page={page}
            onPageChange={setPage}
            onEdit={(a) => setModal({ account: a })}
            onToggleStatus={toggle}
            notice={notice}
          />
        </>
      )}

      {modal && (
        <StaffAccountModal
          key={modal.account?.id ?? 'new'}
          account={modal.account}
          onClose={() => setModal(null)}
          onSaved={() => {
            const editing = Boolean(modal.account)
            setModal(null)
            setNotice(editing ? 'Staff account updated.' : 'Staff account created.')
            void load()
          }}
        />
      )}
    </div>
  )
}