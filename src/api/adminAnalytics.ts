// MOCK admin analytics API. Later, replace the body with a fetch() to your Express API. Numbers come from the shared mock database.
import { toISO } from '../lib/dateRange'
import { MONTH_FULL } from '../lib/reportFormat'
import { isSettled, unitList } from '../lib/txn'
import { db } from '../mocks/staffDb'
import type { Txn } from '../mocks/staffDb'
import type { AnalyticsGrain, AnalyticsPayment, AnalyticsReport, AnalyticsScope, AnalyticsSeries } from '../types'

const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms))
const SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const pct = (now: number, before: number) => (before > 0 ? Math.round(((now - before) / before) * 1000) / 10 : 0)
const sum = (l: Txn[]) => l.reduce((s, t) => s + t.amount, 0)
const monthKey = (y: number, m0: number) => {
  const d = new Date(y, m0, 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}
const clock = (h: number) => `${((h + 11) % 12) + 1}:00 ${h % 24 < 12 ? 'AM' : 'PM'}`
const displayName = (name: string) => (name === 'Panika Hub' ? 'Panika-Hub' : name)

// Later: GET /api/admin/analytics?scope=all|eesu|fmu&grain=daily|weekly|monthly
export async function getAnalytics(scope: AnalyticsScope, grain: AnalyticsGrain): Promise<AnalyticsReport> {
  await delay()
  const d = db()
  const units = unitList(d)
  const unitOf = new Map(units.map((u) => [u.id, u]))
  const inScope = (t: Txn) => {
    const g = unitOf.get(t.unitId)?.group ?? 'EESU'
    return scope === 'all' || g.toLowerCase() === scope
  }
  const settled = d.txns.filter((t) => isSettled(t.payment) && inScope(t))

  const todayIso = toISO(new Date())
  const y = Number(todayIso.slice(0, 4))
  const m0 = Number(todayIso.slice(5, 7)) - 1
  const day = Number(todayIso.slice(8))
  const month = monthKey(y, m0)
  const cur = settled.filter((t) => t.at.slice(0, 7) === month)
  const prev = settled.filter((t) => t.at.slice(0, 7) === monthKey(y, m0 - 1) && Number(t.at.slice(8, 10)) <= day) // same days of last month

  const revenue = sum(cur)
  const average = cur.length ? revenue / cur.length : 0
  const prevAverage = prev.length ? sum(prev) / prev.length : 0

  // busiest 3-hour window of the day
  const perHour = Array.from({ length: 24 }, () => 0)
  cur.forEach((t) => (perHour[Number(t.at.slice(11, 13))] += 1))
  let bestStart = 0
  let best = -1
  for (let h = 0; h <= 21; h++) {
    const c = perHour[h] + perHour[h + 1] + perHour[h + 2]
    if (c > best) {
      best = c
      bestStart = h
    }
  }
  const peak = cur.length ? { label: `${clock(bestStart)} – ${clock(bestStart + 3)}`, share: Math.round((best / cur.length) * 100) } : null

  // per unit table
  const byUnit = new Map<string, Txn[]>()
  cur.forEach((t) => byUnit.set(t.unitId, [...(byUnit.get(t.unitId) ?? []), t]))
  const unitRows = Array.from(byUnit, ([id, list]) => {
    const u = unitOf.get(id)
    const rev = sum(list)
    const base = displayName(u?.name ?? id)
    return {
      id,
      name: scope === 'all' ? `${u?.group ?? 'EESU'} (${base})` : base,
      revenue: rev,
      transactions: list.length,
      average: rev / list.length,
      share: revenue > 0 ? Math.round((rev / revenue) * 1000) / 10 : 0,
    }
  }).sort((a, b) => b.revenue - a.revenue)
  const top = unitRows[0] ? { name: unitRows[0].name.replace(/^(EESU|FMU) \((.*)\)$/, '$2'), revenue: unitRows[0].revenue, share: unitRows[0].share } : null

  // payment methods
  const methods: AnalyticsPayment['method'][] = ['Cash', 'GCash', 'Salary Deduction']
  const payments: AnalyticsPayment[] = methods.map((method) => {
    const amount = sum(cur.filter((t) => t.payment === method))
    return { method, amount, share: revenue > 0 ? Math.round((amount / revenue) * 100) : 0 }
  })

  // trend lines: EESU/FMU for "all", otherwise one line per unit (FMU keeps the 4 biggest and groups the rest)
  let series: AnalyticsSeries[]
  let keyOf: (t: Txn) => string
  if (scope === 'all') {
    series = [
      { key: 'EESU', name: 'EESU' },
      { key: 'FMU', name: 'FMU' },
    ]
    keyOf = (t) => unitOf.get(t.unitId)?.group ?? 'EESU'
  } else {
    const ranked = unitRows.map((u) => u.id)
    const shown = scope === 'eesu' ? ranked : ranked.slice(0, 4)
    series = shown.map((id) => ({ key: id, name: displayName(unitOf.get(id)?.name ?? id) }))
    if (ranked.length > shown.length) series.push({ key: 'other', name: 'Other units' })
    keyOf = (t) => (shown.includes(t.unitId) ? t.unitId : 'other')
  }

  // trend buckets
  type Bucket = { label: string; test: (t: Txn) => boolean }
  const buckets: Bucket[] = []
  if (grain === 'daily') {
    for (let i = 1; i <= day; i++) buckets.push({ label: `${SHORT[m0]} ${i}`, test: (t) => t.at.slice(0, 7) === month && Number(t.at.slice(8, 10)) === i })
  } else if (grain === 'weekly') {
    const last = new Date(y, m0 + 1, 0).getDate()
    for (let from = 1; from <= day; from += 7) {
      const to = Math.min(from + 6, last)
      buckets.push({ label: `${SHORT[m0]} ${from}-${to}`, test: (t) => t.at.slice(0, 7) === month && Number(t.at.slice(8, 10)) >= from && Number(t.at.slice(8, 10)) <= to })
    }
  } else {
    for (let i = 5; i >= 0; i--) {
      const k = monthKey(y, m0 - i)
      buckets.push({ label: SHORT[Number(k.slice(5)) - 1], test: (t) => t.at.slice(0, 7) === k })
    }
  }
  const trend = buckets.map((b) => {
    const row: Record<string, number | string> = { label: b.label }
    series.forEach((s) => (row[s.key] = 0))
    settled.filter(b.test).forEach((t) => (row[keyOf(t)] = Number(row[keyOf(t)]) + t.amount))
    return row
  })
  const monthLabel = `${MONTH_FULL[m0]} ${y}`
  const grainWord = grain === 'daily' ? 'Daily' : grain === 'weekly' ? 'Weekly' : 'Monthly'

  return {
    monthLabel,
    partial: true,
    revenue,
    revenueChange: pct(revenue, sum(prev)),
    average,
    averageChange: pct(average, prevAverage),
    transactions: cur.length,
    peak,
    top,
    series,
    trend,
    trendNote: grain === 'monthly' ? 'Monthly revenue · last 6 months' : `${grainWord} ${scope === 'all' ? 'consolidated ' : ''}revenue · ${monthLabel}`,
    payments,
    units: unitRows,
  }
}