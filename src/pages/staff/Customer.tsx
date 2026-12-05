import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PlusIcon } from '@heroicons/react/24/solid'
import { getCustomerProfile, getCustomerStats, getCustomers } from '../../api/staffCustomers'
import CustomerDetails from '../../components/staff/CustomerDetails'
import CustomerTable, { CUSTOMER_PAGE_SIZE, type CustomerTab } from '../../components/staff/CustomerTable'
import RegisterCustomerModal from '../../components/staff/RegisterCustomerModal'
import StaffTopBar from '../../components/staff/StaffTopBar'
import { peso } from '../../lib/format'
import type { CustomerPurchase, CustomerStats, StaffCustomer } from '../../types'

function Stat({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm">
      <p className="text-[10px] font-semibold text-gray-500">{label}</p>
      <p className="text-2xl font-extrabold text-gray-900">{value}</p>
      <p className="text-[9px] font-semibold text-brand">{note}</p>
    </div>
  )
}

export default function Customer() {
  const navigate = useNavigate()
  const [customers, setCustomers] = useState<StaffCustomer[] | null>(null)
  const [stats, setStats] = useState<CustomerStats | null>(null)
  const [tab, setTab] = useState<CustomerTab>('all')
  const [search, setSearch] = useState('')
  const [pageRaw, setPageRaw] = useState(1)
  const [selectedId, setSelectedId] = useState('')
  const [profile, setProfile] = useState<{ id: string; list: CustomerPurchase[] } | null>(null)
  const [registering, setRegistering] = useState(false)

  useEffect(() => {
    let cancelled = false
    getCustomers().then((l) => !cancelled && setCustomers(l))
    getCustomerStats().then((s) => !cancelled && setStats(s))
    return () => {
      cancelled = true
    }
  }, [])

  const q = search.trim().toLowerCase()
  const matches = useMemo(
    () => (customers ?? []).filter((c) => (tab === 'all' || c.status === tab) && (!q || `${c.name} ${c.id} ${c.email}`.toLowerCase().includes(q))),
    [customers, tab, q],
  )
  const pages = Math.max(1, Math.ceil(matches.length / CUSTOMER_PAGE_SIZE))
  const page = Math.min(pageRaw, pages)
  const rows = matches.slice((page - 1) * CUSTOMER_PAGE_SIZE, page * CUSTOMER_PAGE_SIZE)
  const selected = matches.find((c) => c.id === selectedId) ?? rows[0]
  const selId = selected?.id

  useEffect(() => {
    if (!selId) return
    let cancelled = false
    getCustomerProfile(selId).then((p) => !cancelled && p && setProfile({ id: selId, list: p.purchases }))
    return () => {
      cancelled = true
    }
  }, [selId])

  function withReset<T>(set: (v: T) => void) {
    return (v: T) => {
      set(v)
      setPageRaw(1)
    }
  }

  function handleRegistered(c: StaffCustomer) {
    setCustomers((l) => [c, ...(l ?? [])])
    setStats((s) => (s ? { ...s, registered: s.registered + 1, newRecently: s.newRecently + 1 } : s))
    setTab('all')
    setSearch('')
    setPageRaw(1)
    setSelectedId(c.id)
  }

  return (
    <div className="space-y-4">
      <StaffTopBar search={search} onSearchChange={withReset(setSearch)} />
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-extrabold text-gray-900">Customer Directory</h1>
        <button type="button" onClick={() => setRegistering(true)} className="flex items-center gap-1.5 rounded-full bg-navy px-4 py-2 text-[11px] font-bold text-white transition hover:bg-brand">
          <PlusIcon className="h-3.5 w-3.5" />
          Register customer
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Registered customers" value={stats ? stats.registered.toLocaleString() : '--'} note={stats ? `+${stats.newRecently} in the last 30 days` : ' '} />
        <Stat label="Active customers" value={stats ? stats.active.toLocaleString() : '--'} note="Purchased in the last 30 days" />
        <Stat label="Total purchases" value={stats ? stats.purchases.toLocaleString() : '--'} note="Across all IGP units" />
        <Stat label="Total customer spend" value={stats ? peso(stats.spend) : '--'} note="Lifetime purchase value" />
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        <CustomerTable
          rows={rows}
          total={matches.length}
          tab={tab}
          onTab={withReset(setTab)}
          search={search}
          onSearch={withReset(setSearch)}
          selectedId={selId ?? ''}
          onSelect={setSelectedId}
          onView={(id) => navigate(`/staff/customer/${id}`)}
          page={page}
          pages={pages}
          onPage={setPageRaw}
          loading={customers === null}
        />
        <CustomerDetails key={selId ?? 'none'} customer={selected} purchases={profile && profile.id === selId ? profile.list : null} onViewAll={() => selId && navigate(`/staff/customer/${selId}`)} />
      </div>

      {registering && <RegisterCustomerModal onClose={() => setRegistering(false)} onRegistered={handleRegistered} />}
    </div>
  )
}