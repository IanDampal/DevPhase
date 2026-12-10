// MOCK admin forecast API. Later, replace the body with a fetch() to your Express API; the forecasting model will live on the backend.
// For now the forecast is: units sold in the last 90 days (at least a safe minimum), scaled by the season's expected increase.
import { hatcheryStatus } from '../lib/hatchery'
import { toISO } from '../lib/dateRange'
import { addDays, diffDays } from '../lib/staffFormat'
import { isSettled } from '../lib/txn'
import { mockEnrollment, mockPalakasan } from '../mocks/restockForecast'
import { db } from '../mocks/staffDb'
import type { AdminForecastData, AdminForecastRow } from '../types'

const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms))
const SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const dayMonth = (iso: string) => `${SHORT[Number(iso.slice(5, 7)) - 1]} ${Number(iso.slice(8))}`

// The school-year season we are in (or about to enter). Each runs for 3 months.
const SEASONS = [
  { months: [12, 1, 2], name: '2nd Sem Enrollment & Intramurals', start: 12, source: 'enrollment' },
  { months: [3, 4, 5], name: 'Summer Break', start: 3, source: 'palakasan' },
  { months: [6, 7, 8], name: '1st Sem Enrollment', start: 6, source: 'enrollment' },
  { months: [9, 10, 11], name: '1st Sem Intramurals & Palakasan', start: 9, source: 'palakasan' },
] as const

const GROUP_LABEL: Record<string, string> = { 'Uniform/PE': 'Uniforms', 'Jacket/Hoodie': 'Jackets', Lanyards: 'Lanyards', 'Hatchery Harvest': 'Hatchery Harvest' }
const groupOf = (name: string, unitId: string) => {
  const n = name.toLowerCase()
  if (unitId === 'hatchery') return 'Hatchery Harvest'
  if (/jacket|hoodie/.test(n)) return 'Jacket/Hoodie'
  if (/lanyard/.test(n)) return 'Lanyards'
  return 'Uniform/PE'
}

const plural = (n: number, unit: string) => `${n.toLocaleString('en-US')} ${unit}`

// Later: GET /api/admin/forecast
export async function getAdminForecast(): Promise<AdminForecastData> {
  await delay()
  const d = db()
  const today = toISO(new Date())
  const month = Number(today.slice(5, 7))
  const year = Number(today.slice(0, 4))
  const season = SEASONS.find((s) => (s.months as readonly number[]).includes(month))!
  const startYear = season.start > month ? year - 1 : year
  const endIdx = (season.start + 1) % 12 // month index of the 3rd month, 0-based
  const endYear = startYear + (season.start + 2 > 12 ? 1 : 0)
  const seasonRange = `${SHORT[season.start - 1]} ${startYear} – ${SHORT[endIdx]} ${endYear}`

  // how much more each product group is expected to sell this season
  const table = season.source === 'enrollment' ? mockEnrollment : mockPalakasan
  const mult = (group: string) => {
    const g = table.find((x) => x.group === group)
    return g && g.actual > 0 ? g.forecast / g.actual : 1.2
  }

  // units sold in the last 90 days
  const since = addDays(today, -90)
  const recent = d.txns.filter((t) => isSettled(t.payment) && t.at.slice(0, 10) >= since)
  const soldByKey = new Map<string, number>()
  recent.forEach((t) => t.lines.forEach((l) => l.key && soldByKey.set(l.key, (soldByKey.get(l.key) ?? 0) + (l.qty ?? 1))))

  const orderBy = (ratio: number) => dayMonth(addDays(today, ratio < 0.1 ? 3 : ratio < 0.3 ? 5 : 7))
  const rows: AdminForecastRow[] = []

  // Panika products
  const variants = d.inventory.filter((v) => v.hubId === 'panika')
  const perKey = new Map<string, number>()
  variants.forEach((v) => perKey.set(`${v.name}|${v.color}`, (perKey.get(`${v.name}|${v.color}`) ?? 0) + 1))
  variants.forEach((v) => {
    const key = `${v.name}|${v.color}`
    const base = Math.max(Math.round((soldByKey.get(key) ?? 0) / (perKey.get(key) ?? 1)), v.reorderPoint)
    const forecast = Math.round(base * mult(groupOf(v.name, 'panika')))
    const need = Math.max(forecast - v.stock, 0)
    const critical = need > forecast * 0.1
    const ratio = forecast > 0 ? v.stock / forecast : 1
    const variant = [v.color, v.size].filter(Boolean).join(', ')
    rows.push({
      id: `p-${v.id}`,
      name: variant ? `${v.name} (${variant})` : v.name,
      unitId: 'panika',
      unitLabel: 'Panika Hub',
      scope: 'eesu',
      stockText: plural(v.stock, v.stock === 1 ? 'set' : 'sets'),
      demandText: plural(forecast, 'units'),
      restockText: critical ? `Order +${need.toLocaleString('en-US')} sets` : 'No restock needed',
      restockQty: critical ? need : 0,
      orderBy: critical ? orderBy(ratio) : '',
      status: critical ? 'critical' : 'sufficient',
      severity: critical ? ratio : 2,
    })
  })

  // Hatchery items
  d.hatchery.forEach((i) => {
    const sold = recent.filter((t) => t.unitId === 'hatchery' && t.details.startsWith(`${i.name} ·`)).reduce((s, t) => s + t.qty, 0)
    const base = Math.max(sold, i.limitedAt * 3)
    const forecast = Math.round(base * mult('Hatchery Harvest'))
    const need = Math.max(forecast - i.stock, 0)
    const critical = hatcheryStatus(i) !== 'available' ? need > 0 : need > forecast * 0.1
    const ratio = forecast > 0 ? i.stock / forecast : 1
    const unitWord = i.unit === 'kg' ? 'kg' : i.unit === 'Tray' ? 'trays' : 'bags'
    rows.push({
      id: `h-${i.id}`,
      name: i.name,
      unitId: 'hatchery',
      unitLabel: 'Hatchery',
      scope: 'eesu',
      stockText: plural(i.stock, unitWord),
      demandText: plural(forecast, unitWord),
      restockText: critical ? `Order +${need.toLocaleString('en-US')} ${i.unit === 'kg' ? 'KG' : unitWord}` : 'No restock needed',
      restockQty: critical ? need : 0,
      orderBy: critical ? orderBy(ratio) : '',
      status: critical ? 'critical' : 'sufficient',
      severity: critical ? ratio : 2,
    })
  })

  // Facilities: rooms / venues that must be ready for the season's bookings
  let roomsTotal = 0
  let roomsNeeded = 0
  d.facilities.forEach((f) => {
    const rooms = Math.max(f.rooms.length, 1)
    const mine = d.bookings.filter((b) => b.facilityId === f.id)
    const booked = new Set(mine.filter((b) => b.checkIn <= addDays(today, 30) && b.checkOut >= today).map((b) => b.room)).size
    const bookedDays = mine.filter((b) => b.checkOut >= since).reduce((s, b) => s + Math.max(diffDays(b.checkIn, b.checkOut), 1), 0)
    const occupancy = Math.min((bookedDays / (90 * rooms)) * 1.45, 1) // expected share of rooms in use at the peak
    const needed = Math.max(Math.ceil(rooms * occupancy), booked)
    const available = Math.max(rooms - booked, 0)
    const prep = Math.max(needed - available, 0)
    roomsTotal += rooms
    roomsNeeded += needed
    rows.push({
      id: `f-${f.id}`,
      name: f.name,
      unitId: f.id,
      unitLabel: f.label,
      scope: 'fmu',
      stockText: `${available} available`,
      demandText: `${needed} ${needed === 1 ? 'booking' : 'bookings'}`,
      restockText: prep > 0 ? `Prep +${prep} ${prep === 1 ? 'room' : 'rooms'}` : 'No prep needed',
      restockQty: 0,
      orderBy: prep > 0 ? dayMonth(addDays(today, 10)) : '',
      status: prep > 0 ? 'prep' : 'sufficient',
      severity: prep > 0 ? 1 : 2,
    })
  })

  rows.sort((a, b) => ({ critical: 0, prep: 1, sufficient: 2 })[a.status] - ({ critical: 0, prep: 1, sufficient: 2 })[b.status] || a.severity - b.severity)

  const top = [...table].sort((a, b) => b.forecast / b.actual - a.forecast / a.actual)[0]
  const peak = top ? { name: `${top.group === 'Hatchery Harvest' ? '' : 'Panika '}${GROUP_LABEL[top.group] ?? top.group}`, pct: Math.round((top.forecast / top.actual - 1) * 100) } : null

  return {
    seasonName: season.name,
    seasonRange,
    rows,
    peak,
    facilityBookedPct: roomsTotal > 0 ? Math.round((roomsNeeded / roomsTotal) * 100) : 0,
  }
}
