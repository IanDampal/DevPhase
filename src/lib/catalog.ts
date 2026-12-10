// What customers see (catalog, hatchery harvests, hostel rooms) is worked out from the shared staff data,
// so a stock change, new product or booking made at the counter shows up in the customer app too.
import type { Db } from '../mocks/staffDb'
import type { Harvest, MonthAvailability, Product, ProductColor, Space } from '../types'
import { bookingDates, HOURS_PER_DAY } from './availability'
import { toISO } from './dateRange'

const WALK_IN_NOTE = 'Available for walk-in purchase at Panika Hub counter'
const SIZE_ORDER = ['XS', 'S', 'M', 'L', 'XL', 'XXL']

const HEX: Record<string, string> = {
  multicolor: '#6b5bd2',
  'green/cream': '#2f6f4e',
  black: '#1f1f2e',
  'midnight black': '#1f1f2e',
  'navy / yellow': '#f2d600',
  'royal / gold': '#2a2a9c',
  gold: '#f2d600',
  assorted: '#9ca3af',
}

// ---------- Panika products ----------
export function buildProducts(d: Db): Product[] {
  const groups = new Map<string, Db['inventory']>()
  for (const v of d.inventory) {
    if (v.hubId !== 'panika') continue
    groups.set(v.name, [...(groups.get(v.name) ?? []), v])
  }
  return [...groups.entries()].map(([name, variants], i): Product => {
    const sizes = [...new Set(variants.map((v) => v.size ?? 'One size'))].sort((a, b) => {
      const ia = SIZE_ORDER.indexOf(a)
      const ib = SIZE_ORDER.indexOf(b)
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib)
    })
    const colorNames = [...new Set(variants.map((v) => v.color || 'Standard'))]
    const colors: ProductColor[] = colorNames.map((c) => ({
      name: c,
      hex: HEX[c.toLowerCase()] ?? '#9ca3af',
      stock: sizes.map((s) => variants.filter((v) => (v.color || 'Standard') === c && (v.size ?? 'One size') === s).reduce((sum, v) => sum + v.stock, 0)),
    }))
    const prices = variants.map((v) => v.price)
    const image = variants.find((v) => v.image)?.image ?? ''
    const images = [...new Set(variants.map((v) => v.image).filter((x): x is string => Boolean(x)))]
    return {
      id: i + 1,
      name,
      price: Math.min(...prices),
      image,
      images: images.length ? images : [image],
      category: 'panika',
      sizes,
      colors,
      stock: colors.reduce((sum, c) => sum + c.stock.reduce((a, b) => a + b, 0), 0),
      fromPrice: new Set(prices).size > 1,
      tags: ['university', 'merchandise', variants[0].category.toLowerCase(), ...name.toLowerCase().split(/\s+/), ...colorNames.map((c) => c.toLowerCase())],
      note: WALK_IN_NOTE,
    }
  })
}

// The customer-app product id of a product name (used by restock alerts to link to the right page).
export const productIdOf = (d: Db, name: string) => buildProducts(d).find((p) => p.name === name)?.id

// ---------- Hatchery harvests ----------
export function buildHarvests(d: Db): Harvest[] {
  const today = toISO(new Date())
  const out: Harvest[] = []
  for (const item of d.hatchery) {
    const next = d.announcements.filter((a) => a.itemId === item.id && a.date >= today).sort((a, b) => (a.date < b.date ? -1 : 1))[0]
    if (item.stock <= 0 && !next) continue // nothing to sell and nothing planned: not shown to customers
    const status: Harvest['status'] = item.stock <= 0 ? 'in_production' : item.stock <= item.limitedAt ? 'limited' : 'available'
    const when = next ? `Next harvest ${new Date(`${next.date}T00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} · about ${next.yieldQty} ${next.yieldUnit}` : undefined
    out.push({
      id: item.id,
      name: item.name,
      status,
      batchCode: item.code,
      harvestedAt: null,
      note: status === 'in_production' ? when : [item.category, when].filter(Boolean).join(' · '),
      price: item.price,
      unit: item.unit,
      quantity: item.stock > 0 ? item.stock : null,
    })
  }
  const rank = { available: 0, limited: 1, in_production: 2 }
  return out.sort((a, b) => rank[a.status] - rank[b.status])
}

// ---------- Hostel and venues ----------
interface SpaceSource {
  space: Space
  facilityId: string
  rooms: string[] // bookable rooms behind this space
}

const GUESTS: Record<string, string> = { 'Twin Room': '2 guests', 'Family Room': '5 guests', Dormitory: '8 guests' }

function spaceSources(d: Db): SpaceSource[] {
  const out: SpaceSource[] = []
  let id = 0
  for (const f of d.facilities) {
    if (f.type === 'hostel') {
      const kinds = new Map<string, string[]>()
      for (const room of f.rooms) {
        const kind = room.replace(/\s*\d+$/, '')
        kinds.set(kind, [...(kinds.get(kind) ?? []), room])
      }
      for (const [kind, rooms] of kinds) {
        id += 1
        out.push({ facilityId: f.id, rooms, space: { id, name: kind, kind: 'hostel', detail: `Hostel · ${rooms.length} room${rooms.length === 1 ? '' : 's'}`, capacity: GUESTS[kind] ?? '2 guests', price: f.rate, unit: 'night', units: rooms.length } })
      }
    } else {
      id += 1
      out.push({ facilityId: f.id, rooms: f.rooms, space: { id, name: f.name, kind: f.type === 'academic' ? 'training' : 'event', detail: `${f.type === 'academic' ? 'Training facility' : 'Event facility'} · Seats ${f.capacity}`, capacity: `${f.capacity} pax`, price: f.rate, unit: f.rateUnit, units: 1, hours: '8 AM–5 PM' } })
    }
  }
  return out
}

export const buildSpaces = (d: Db): Space[] => spaceSources(d).map((s) => s.space)

const trailing = (s: string) => s.match(/(\d+)\s*$/)?.[1]

// How many units of each space are taken on each day of the month (bookings made at the counter, plus rooms under maintenance).
export function buildMonth(d: Db, year: number, month0: number): MonthAvailability {
  const result: MonthAvailability = {}
  const sources = spaceSources(d)
  const days = new Date(year, month0 + 1, 0).getDate()
  for (let day = 1; day <= days; day++) {
    const iso = toISO(new Date(year, month0, day))
    result[iso] = {}
    for (const s of sources) {
      const f = d.facilities.find((x) => x.id === s.facilityId)
      if (!f) continue
      const bookings = d.bookings.filter((b) => b.facilityId === f.id && bookingDates(f, b).includes(iso))
      let booked: number
      if (f.rateUnit === 'hour') booked = bookings.reduce((sum, b) => sum + b.qty, 0) >= HOURS_PER_DAY ? 1 : 0
      else if (f.type === 'hostel') {
        const taken = new Set(bookings.filter((b) => s.rooms.includes(b.room)).map((b) => b.room))
        for (const m of d.maintenance.filter((x) => x.unitId === f.id)) {
          const n = trailing(m.label)
          const room = n ? s.rooms.find((r) => trailing(r) === n) : undefined
          if (room) taken.add(room)
        }
        booked = taken.size
      } else booked = bookings.length > 0 ? 1 : 0
      result[iso][s.space.id] = Math.min(booked, s.space.units)
    }
  }
  return result
}
