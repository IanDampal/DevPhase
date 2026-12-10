// MOCK staff dashboard. Later, replace the bodies with fetch() calls to your Express API,
// e.g. GET /api/staff/dashboard?from=2026-11&to=2026-12
import { couponEligibleCount } from './staffCustomers'
import { dateOf, isSettled } from '../lib/txn'
import { addDays, diffDays } from '../lib/staffFormat'
import { db, logEvent, save } from '../mocks/staffDb'
import { mockStaffDashboard, mockStaffNotifications } from '../mocks/staffDashboard'
import { ALL_CATEGORIES, mockEnrollment, mockPalakasan, mockRecommendations } from '../mocks/restockForecast'
import type { DashboardStat, DateRange, ForecastFilters, LowStockRow, RestockForecastData, RestockRequestInput, StaffDashboardData, StaffNotification } from '../types'

const delay = (ms = 350) => new Promise((r) => setTimeout(r, ms))

// Everything on the dashboard is worked out from the shared mock database (mocks/staffDb.ts).
const sumOf = (list: { amount: number }[]) => list.reduce((s, t) => s + t.amount, 0)
const pct = (now: number, before: number) => (before > 0 ? Math.round(((now - before) / before) * 1000) / 10 : 0)

// Later: GET /api/staff/dashboard?from=YYYY-MM-DD&to=YYYY-MM-DD
export async function getStaffDashboard(range: DateRange): Promise<StaffDashboardData> {
  await delay(250)
  const d = db()
  const settled = d.txns.filter((t) => isSettled(t.payment))
  const days = diffDays(range.from, range.to) + 1
  const inRange = (from: string, to: string) => settled.filter((t) => dateOf(t.at) >= from && dateOf(t.at) <= to)
  const cur = inRange(range.from, range.to)
  const prev = inRange(addDays(range.from, -days), addDays(range.from, -1))
  const revenue = sumOf(cur)
  const avg = cur.length ? Math.round((revenue / cur.length) * 100) / 100 : 0
  const prevAvg = prev.length ? sumOf(prev) / prev.length : 0

  // 12 small steps for the line behind each number
  const buckets = (value: (list: typeof cur) => number) =>
    Array.from({ length: 12 }, (_, i) => {
      const from = addDays(range.from, Math.floor((days * i) / 12))
      const to = addDays(range.from, Math.max(Math.floor((days * (i + 1)) / 12) - 1, Math.floor((days * i) / 12)))
      return value(cur.filter((t) => dateOf(t.at) >= from && dateOf(t.at) <= to))
    })
  const eligible = couponEligibleCount(Number(range.to.slice(0, 4)))

  const stats: DashboardStat[] = [
    { id: 'revenue', label: 'Net Revenue', value: revenue, format: 'peso', change: pct(revenue, sumOf(prev)), trend: buckets(sumOf) },
    { id: 'transactions', label: 'Total In-Store Transaction', value: cur.length, format: 'count', change: pct(cur.length, prev.length), trend: buckets((l) => l.length) },
    { id: 'avg', label: 'Avg. Transaction Value', value: avg, format: 'peso', change: pct(avg, prevAvg), trend: buckets((l) => (l.length ? sumOf(l) / l.length : 0)) },
    { id: 'coupon', label: 'Coupon Eligible Customers', value: eligible, format: 'count', change: 0, trend: Array.from({ length: 12 }, () => eligible) },
  ]

  const perDay = new Map<string, number>()
  for (const t of cur) perDay.set(dateOf(t.at), (perDay.get(dateOf(t.at)) ?? 0) + t.amount)
  const sales = Array.from({ length: days }, (_, i) => {
    const day = addDays(range.from, i)
    return { day: Number(day.slice(8)), amount: perDay.get(day) ?? 0 }
  })

  const sold = new Map<string, number>()
  for (const t of cur.filter((x) => x.unitId === 'panika')) for (const l of t.lines) if (l.key) sold.set(l.key, (sold.get(l.key) ?? 0) + (l.qty ?? 0))
  const topSold = [...sold.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([key, qty], i) => {
      const v = d.inventory.find((x) => `${x.name}|${x.color}` === key)
      return { rank: i + 1, name: v ? `${v.name}${v.color ? ` · ${v.color}` : ''}` : key.split('|')[0], image: v?.image ?? '', sold: qty }
    })

  return { stats, sales, forecast: mockStaffDashboard.forecast, lowStock: lowStockRows(), topSold }
}

// Panika products at or below their reorder point, lowest stock first.
function lowStockRows(): LowStockRow[] {
  return db()
    .inventory.filter((v) => v.hubId === 'panika' && v.stock <= v.reorderPoint)
    .sort((a, b) => a.stock - b.stock)
    .slice(0, 5)
    .map((v) => ({ id: v.id, name: v.name, size: v.size ?? 'N/A', color: v.color || 'N/A', stock: v.stock, reorderQty: v.reorderPoint, image: v.image }))
}

// Staff asks for more stock of an item. Later: POST /api/staff/restock-requests
export async function submitRestockRequest(input: RestockRequestInput): Promise<void> {
  await delay(500)
  if (input.quantity < 1) throw new Error('Quantity must be at least 1.')
  const d = db()
  d.restockRequests = [...d.restockRequests.filter((r) => r.itemId !== input.itemId), { ...input, at: new Date().toISOString() }]
  save()
  const item = d.inventory.find((x) => x.id === input.itemId)
  logEvent({ action: 'Created', module: 'Inventory', recordId: item?.sku ?? `ITEM-${input.itemId}`, details: `Restock request sent${item ? ` for ${item.name}` : ''} · ${input.quantity} units · ${input.priority}` })
}

// Ids of the items that already have a restock request waiting for the delivery.
export const requestedItemIds = (): number[] => db().restockRequests.map((r) => r.itemId)

// Later: GET /api/staff/notifications. Which ones are unread will come from the database too.
export async function getStaffNotifications(): Promise<{ items: StaffNotification[]; unreadIds: number[] }> {
  await delay(200)
  // low-stock alerts come from the inventory; the other sample notifications stay as they were
  const low = lowStockRows()
    .slice(0, 3)
    .map((v, i): StaffNotification => ({ id: 100 + v.id, title: v.stock === 0 ? 'Out of Stock' : 'Low Stock Alert', message: `${v.name}${v.size === 'N/A' ? '' : ` (Size ${v.size})`} is down to ${v.stock} unit${v.stock === 1 ? '' : 's'}.`, time: `${(i + 1) * 5} min ago` }))
  const items = [...low, ...mockStaffNotifications.filter((n) => n.title !== 'Low Stock Alert')]
  return { items, unreadIds: low.slice(0, 1).map((n) => n.id) }
}

// Later: POST /api/staff/notifications/read
export async function markStaffNotificationsRead(ids: number[]): Promise<void> {
  await delay(200)
  void ids
}

// Later: GET /api/staff/forecast?category=...&enrollment=...&palakasan=...
export async function getRestockForecast(filters: ForecastFilters): Promise<RestockForecastData> {
  await delay()
  const keep = (category: string) => filters.category === ALL_CATEGORIES || category === filters.category
  return {
    enrollment: { label: filters.enrollmentSeason, points: mockEnrollment.filter((p) => keep(p.group)) },
    palakasan: { label: filters.palakasanSeason, points: mockPalakasan.filter((p) => keep(p.group)) },
    recommendations: mockRecommendations.filter((r) => keep(r.category)),
  }
}
