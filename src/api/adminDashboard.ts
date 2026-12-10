// MOCK admin dashboard API. Later, replace the body with a fetch() to your Express API. The numbers come from the shared mock database.
import { couponQualifiedCount } from './staffCustomers'
import { hatcheryStatus } from '../lib/hatchery'
import { inventoryStatus } from '../lib/inventory'
import { toISO } from '../lib/dateRange'
import { MONTH_FULL } from '../lib/reportFormat'
import { isSettled, unitList } from '../lib/txn'
import { db } from '../mocks/staffDb'
import type { ExecutiveDashboard, OperationalUpdate } from '../types'

const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms))
const SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const keyOf = (y: number, m0: number) => `${new Date(y, m0, 1).getFullYear()}-${String(new Date(y, m0, 1).getMonth() + 1).padStart(2, '0')}`
const pct = (now: number, before: number) => (before > 0 ? Math.round(((now - before) / before) * 1000) / 10 : 0)

// Later: GET /api/admin/dashboard?month=YYYY-MM
export async function getExecutiveDashboard(month: string): Promise<ExecutiveDashboard> {
  await delay()
  const d = db()
  const [y, m] = month.split('-').map(Number)
  const todayIso = toISO(new Date())
  const partial = month === todayIso.slice(0, 7)
  const dayLimit = partial ? Number(todayIso.slice(8)) : 31 // compare the same days of last month while the month is still running

  const groupOf = new Map(unitList(d).map((u) => [u.id, u.group]))
  const settled = d.txns.filter((t) => isSettled(t.payment))
  const monthly = Array.from({ length: 6 }, (_, i) => {
    const k = keyOf(y, m - 1 - (5 - i))
    const list = settled.filter((t) => t.at.slice(0, 7) === k)
    const sum = (g: 'EESU' | 'FMU') => list.filter((t) => (groupOf.get(t.unitId) ?? 'EESU') === g).reduce((s, t) => s + t.amount, 0)
    return { key: k, label: SHORT[Number(k.slice(5)) - 1], eesu: sum('EESU'), fmu: sum('FMU') }
  })

  const cur = settled.filter((t) => t.at.slice(0, 7) === month)
  const prevKey = keyOf(y, m - 2)
  const prev = settled.filter((t) => t.at.slice(0, 7) === prevKey && Number(t.at.slice(8, 10)) <= dayLimit)
  const sum = (l: typeof cur) => l.reduce((s, t) => s + t.amount, 0)

  // things that need attention
  const lowVariants = d.inventory.filter((v) => v.hubId === 'panika' && inventoryStatus(v) !== 'in').sort((a, b) => a.stock - b.stock)
  const lowHatchery = d.hatchery.filter((i) => hatcheryStatus(i) !== 'available')
  const lowStock = lowVariants.length + lowHatchery.length
  const maintenance = d.maintenance.length
  const qualified = couponQualifiedCount(y)

  const updates: OperationalUpdate[] = [
    ...lowVariants.slice(0, 2).map((v): OperationalUpdate => ({ id: `low-${v.id}`, title: `Panika ${v.name}${v.size ? ` (${[v.color, v.size].filter(Boolean).join(', ')})` : ''}`, chip: v.stock <= 0 ? 'Out of Stock' : 'Low Stock', tone: 'red', note: `${v.stock} left`, to: '/inventory' })),
    ...d.maintenance.map((x): OperationalUpdate => ({ id: `mt-${x.id}`, title: x.label, chip: x.note, tone: 'orange', to: '/inventory' })),
    ...(qualified > 0 ? [{ id: 'coupon', title: `${qualified} Customer${qualified === 1 ? '' : 's'}`, chip: 'Eligible for Yearly Giveaway', tone: 'yellow' as const, to: '/customers' }] : []),
    { id: 'report', title: `${MONTH_FULL[m - 1]} Consolidated Report`, chip: 'Ready to Export', tone: 'green', to: '/reports' },
  ]

  return {
    monthLabel: `${MONTH_FULL[m - 1]} ${y}`,
    partial,
    revenue: sum(cur),
    revenueChange: pct(sum(cur), sum(prev)),
    transactions: cur.length,
    alerts: { total: lowStock + maintenance, lowStock, maintenance },
    couponQualified: qualified,
    monthly,
    updates,
  }
}
