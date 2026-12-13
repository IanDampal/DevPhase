import { useCallback, useEffect, useMemo, useState } from 'react'
import { CheckBadgeIcon, UsersIcon } from '@heroicons/react/24/outline'
import { deleteAccount, getAccounts } from '../../api/adminCustomers'
import AccountProfileModal from '../../components/admin/AccountProfileModal'
import AccountsTable, { type AccountSort } from '../../components/admin/AccountsTable'
import AnalyticsStatCard from '../../components/admin/AnalyticsStatCard'
import ConfirmDeleteModal from '../../components/admin/ConfirmDeleteModal'
import ManageAccountModal from '../../components/admin/ManageAccountModal'
import StaffTopBar from '../../components/staff/StaffTopBar'
import type { AdminAccountRow } from '../../types'

export default function AdminCustomers() {
  const [accounts, setAccounts] = useState<AdminAccountRow[] | null>(null)
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState<AccountSort>('newest')
  const [pageSize, setPageSize] = useState(8)
  const [page, setPage] = useState(1)
  const [view, setView] = useState<string | null>(null)
  const [manage, setManage] = useState<string | null>(null)
  const [removing, setRemoving] = useState<{ id: string; name: string } | null>(null)
  const [notice, setNotice] = useState('')

  const load = useCallback(() => getAccounts().then(setAccounts), [])
  useEffect(() => {
    let cancelled = false
    getAccounts().then((v) => !cancelled && setAccounts(v))
    return () => {
      cancelled = true
    }
  }, [])

  const list = useMemo(() => accounts ?? [], [accounts])
  const q = search.trim().toLowerCase()
  const rows = useMemo(() => {
    const out = list.filter((a) => !q || `${a.id} ${a.name} ${a.email}`.toLowerCase().includes(q))
    out.sort((a, b) => {
      if (sort === 'name') return a.name.localeCompare(b.name)
      if (sort === 'orders') return b.orders - a.orders || a.name.localeCompare(b.name)
      const byDate = a.registeredAt < b.registeredAt ? -1 : a.registeredAt > b.registeredAt ? 1 : a.id < b.id ? -1 : 1
      return sort === 'oldest' ? byDate : -byDate
    })
    return out
  }, [list, q, sort])

  const registered = list.filter((a) => a.verification === 'Registered').length

  // changing a filter starts again from page 1
  const reset = <T,>(set: (v: T) => void) => (v: T) => {
    set(v)
    setPage(1)
  }

  return (
    <div className="space-y-4">
      <StaffTopBar search={search} onSearchChange={reset(setSearch)} />
      <h1 className="text-xl font-extrabold tracking-wide text-gray-900">Accounts</h1>

      <div role="group" aria-label="Account filter" className="flex flex-wrap gap-2">
        <button type="button" aria-pressed="true" className="h-7 rounded-full bg-navy px-3.5 text-[10px] font-bold text-white shadow-sm">
          All Accounts ({list.length})
        </button>
        <button type="button" disabled className="h-7 rounded-full bg-white px-3.5 text-[10px] font-bold text-gray-800 shadow-sm">
          Registered ({registered})
        </button>
      </div>

      {!accounts ? (
        <p className="rounded-2xl bg-white py-24 text-center text-sm font-semibold text-gray-500 shadow-[0_4px_4px_rgba(0,0,0,0.15)]">Loading accounts...</p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3">
            <AnalyticsStatCard label="Total Accounts" value={list.length.toLocaleString()} sub="All registered accounts" icon={<UsersIcon />} />
            <AnalyticsStatCard label="Registered Accounts" value={registered.toLocaleString()} valueClass="text-emerald-700" sub="Active and email-verified" icon={<CheckBadgeIcon />} />
          </div>

          <AccountsTable
            rows={rows}
            sort={sort}
            onSortChange={reset(setSort)}
            pageSize={pageSize}
            onPageSizeChange={reset(setPageSize)}
            page={page}
            onPageChange={setPage}
            onView={(a) => setView(a.id)}
            onManage={(a) => setManage(a.id)}
            notice={notice}
          />
        </>
      )}

      {view && <AccountProfileModal id={view} onClose={() => setView(null)} />}

      {manage && (
        <ManageAccountModal
          key={manage}
          id={manage}
          onClose={() => setManage(null)}
          onSaved={() => {
            setManage(null)
            setNotice('Customer account updated.')
            void load()
          }}
          onDelete={(id, name) => setRemoving({ id, name })}
        />
      )}

      {removing && (
        <ConfirmDeleteModal
          message="Are you sure you want to delete this account?"
          onCancel={() => setRemoving(null)}
          onConfirm={async () => {
            await deleteAccount(removing.id)
            setRemoving(null)
            setManage(null)
            setNotice(`${removing.name}'s account was deleted.`)
            await load()
          }}
        />
      )}
    </div>
  )
}