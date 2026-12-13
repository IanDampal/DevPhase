// The shared MOCK DATABASE of the staff side. Every api/staff*.ts file reads and writes here, so a sale shows up in
// History, Reports, the Customer purchase log, the Dashboard and Inventory. It is saved in localStorage so it survives
// a page reload. When the Express backend exists, this whole file (and the mocks/ folder) goes away.
import { toISO } from '../lib/dateRange'
import { peso } from '../lib/format'
import { addDays } from '../lib/staffFormat'
import type { Booking, Facility, HarvestAnnouncement, HatcheryItem, HistoryPayment, AuditAction, AuditEntry, InventoryVariant, LodgingUnit, MaintenanceItem, PurchaseTag, RestockRequestRecord, StaffAccount, StockDelivery } from '../types'
import { HOME_UNIT, mockCustomers, type CustomerSeed } from './customers'
import { mockBookings, mockFacilities } from './facilities'
import { mockAnnouncements, mockHatcheryItems } from './hatchery'
import { mockInventory } from './inventory'
import { mockLodgingUnits } from './lodging'
import { identify } from '../lib/audit'
import { mockStaffAccounts } from './staffAccounts'
import { mockAuditLog } from './staffAudit'

const KEY = 'sims-staff-db-v6'
const DAYS = 190 // how far back the sample transactions go

export interface TxnLine {
  label: string
  sub: string
  amount: number
  key?: string // product key (name|color), used for "top sold"
  qty?: number
}

// One row of money coming in (or billed). History, Reports, Customer purchases and the Dashboard are all views of this list.
export interface Txn {
  id: string
  at: string // "YYYY-MM-DDTHH:mm"
  unitId: string // panika, hatchery, hostel, avr, staff-house...
  customer: string // '' for walk-ins
  customerId?: string // set when the buyer is a registered customer
  payment: HistoryPayment
  amount: number
  staff: string
  kind: 'receipt' | 'record'
  details: string
  qty: number
  lines: TxnLine[]
  unit?: string // hatchery: kg, Tray, Bag
  tag?: PurchaseTag
  status?: string // overrides the default status label (e.g. "Charged")
  reference?: string
}

// A product that was out of stock and has just been refilled.
export interface Restock {
  id: number
  name: string // product name, e.g. "Varsity Jacket"
  at: string // ISO date-time
}

export interface Db {
  inventory: InventoryVariant[]
  hatchery: HatcheryItem[]
  announcements: HarvestAnnouncement[]
  facilities: Facility[]
  bookings: Booking[]
  lodgingUnits: LodgingUnit[]
  maintenance: MaintenanceItem[]
  staffAccounts: StaffAccount[]
  auditLog: AuditEntry[] // changes, exports and sign-ins (sales are read from txns)
  customers: CustomerSeed[]
  redeemed: Record<string, number[]> // customer id -> years whose yearly coupon was redeemed
  restocks: Restock[] // Panika products that came back in stock (customers get a restock alert)
  restockRequests: RestockRequestRecord[] // requests sent to the supplier that are still waiting for the delivery
  deliveries: StockDelivery[] // supplier receipts recorded when stock came in
  txns: Txn[]
  counters: Record<string, number>
}

const pad = (n: number, w = 2) => String(n).padStart(w, '0')
export const nowAt = () => {
  const d = new Date()
  return `${toISO(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

// ---------- who is using the app (set from the signed-in user) ----------
let actor = 'Counter Staff'
export const setActor = (name: string) => {
  if (name) actor = name
}
export const getActor = () => actor

// ---------- sample data ----------
function rand(seed: string) {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  h ^= h >>> 13
  h = Math.imul(h, 0x5bd1e995)
  h ^= h >>> 15
  return (h >>> 0) / 4294967296
}
function pick<T>(list: T[], r: number): T | undefined {
  return list.length ? list[Math.min(list.length - 1, Math.floor(r * list.length))] : undefined
}

const STAFF = ['Ana Cruz', 'Leo Ramos', 'Mia Lopez']
const GUESTS = ['Prof. Juan Reyes', 'Dr. Maria Reyes', 'CSM Student Council', 'College of Fisheries', 'Ian Dumpal Delfin', 'Lara Santos', 'Dina Flores']
const VENDORS = ['Rosa Flores', 'Aling Nena Store', 'Kuya Bert Snacks', 'Campus Print Shop']

// average transactions per day (halved on weekends)
const PER_DAY: Record<string, number> = { panika: 4.5, hatchery: 3.5, hostel: 1.8, dormitory: 1.5, 'staff-house': 1.2, vendors: 0.5, avr: 0.2, sinag: 0.1, mesc: 0.1, tsac: 0.15 }

type Seedless = Omit<Db, 'txns' | 'counters'>

function baseData(): Seedless {
  const accounts = mockStaffAccounts()
  const inventory = mockInventory.map((x) => ({ ...x }))
  return {
    inventory,
    hatchery: mockHatcheryItems.map((x) => ({ ...x })),
    announcements: mockAnnouncements.map((x) => ({ ...x, postedAt: new Date(Date.now() - 28 * 60_000).toISOString() })),
    facilities: mockFacilities.map((x) => ({ ...x, rooms: [...x.rooms] })),
    bookings: mockBookings.map((x) => ({ ...x })),
    lodgingUnits: mockLodgingUnits.map((x) => ({ ...x, slots: x.slots.map((s) => ({ ...s })) })),
    maintenance: [
      { id: 1, unitId: 'hostel', label: 'Hostel Room 102', note: 'Scheduled Maintenance' },
      { id: 2, unitId: 'avr', label: 'AVR Projector', note: 'Scheduled Maintenance' },
    ],
    staffAccounts: accounts,
    auditLog: mockAuditLog(accounts, inventory),
    customers: mockCustomers.map((x) => ({ ...x })),
    redeemed: {},
    restockRequests: [],
    deliveries: [],
    restocks: [{ id: 1, name: 'Varsity Jacket', at: new Date(Date.now() - 5 * 60_000).toISOString() }],
  }
}

function seedTxns(d: Seedless): Omit<Txn, 'id'>[] {
  const today = toISO(new Date())
  const now = nowAt()
  const out: Omit<Txn, 'id'>[] = []
  const active = d.customers.filter((c) => c.status === 'Active' && c.id !== 'CUS-001248')
  const employees = active.filter((c) => c.type === 'University Employee')
  const byHome = (unit: string) => active.filter((c) => HOME_UNIT[c.id] === unit)
  const panikaV = d.inventory.filter((v) => v.hubId === 'panika')
  const facility = (id: string) => d.facilities.find((f) => f.id === id)
  const dorm = d.lodgingUnits.find((u) => u.id === 'dormitory')
  const house = d.lodgingUnits.find((u) => u.id === 'staff-house')
  const stalls = d.lodgingUnits.find((u) => u.id === 'vendors')

  for (let off = -DAYS; off <= 0; off++) {
    const date = addDays(today, off)
    const weekend = [0, 6].includes(new Date(`${date}T00:00`).getDay())
    for (const unitId of Object.keys(PER_DAY)) {
      const mean = PER_DAY[unitId] * (weekend ? 0.5 : 1)
      const rn = rand(`${unitId}${date}n`)
      const n = mean < 1 ? (rn < mean ? 1 : 0) : Math.round(mean * (0.5 + rn))
      for (let i = 0; i < n; i++) {
        const r = (k: string) => rand(`${unitId}${date}${i}${k}`)
        const at = `${date}T${pad(8 + Math.floor(r('h') * 9))}:${pad(Math.floor(r('m') * 60))}`
        if (at > now) continue
        const staff = pick(STAFF, r('s')) as string
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const cashOrG = (_g: number): HistoryPayment => 'Cash'
        const mk = (t: Omit<Txn, 'id' | 'at' | 'staff'>) => out.push({ at, staff, ...t })

        if (unitId === 'panika') {
          const v = pick(panikaV, r('v'))
          if (!v) continue
          const qty = r('q') < 0.15 ? 2 : 1
          const p = r('p')
          const payment: HistoryPayment = p < 0.15 ? 'Salary Deduction' : 'Cash'
          const who = payment === 'Salary Deduction' ? pick(employees, r('w')) : r('w') < 0.4 ? pick(byHome('panika'), r('w2')) : undefined
          mk({
            unitId,
            customer: who?.name ?? '',
            customerId: who?.id,
            payment,
            amount: v.price * qty,
            kind: 'receipt',
            details: `${v.name} / ${[v.color, v.size].filter(Boolean).join(' ')}`,
            qty,
            lines: [{ label: v.name, sub: `${v.color ? `${v.color} · ` : ''}${v.size ? `${v.size} · ` : ''}×${qty}`, amount: v.price * qty, key: `${v.name}|${v.color}`, qty }],
          })
        } else if (unitId === 'hatchery') {
          const item = pick(d.hatchery, r('v'))
          if (!item) continue
          const qty = item.unit === 'kg' ? 1 + Math.floor(r('q') * 15) : item.unit === 'Tray' ? 1 + Math.floor(r('q') * 6) : 1 + Math.floor(r('q') * 2)
          const who = r('w') < 0.5 ? pick(byHome('hatchery'), r('w2')) : undefined
          const amount = qty * item.price
          mk({
            unitId,
            customer: who?.name ?? '',
            customerId: who?.id,
            payment: cashOrG(0.4),
            amount,
            kind: 'record',
            details: `${item.name} · ${qty} ${item.unit}`,
            qty,
            unit: item.unit,
            lines: [{ label: `${item.name} · ${qty} ${item.unit}`, sub: `${qty} ${item.unit} × ${peso(item.price)} / ${item.unit}`, amount }],
          })
        } else if (unitId === 'dormitory' || unitId === 'staff-house' || unitId === 'vendors') {
          const u = unitId === 'dormitory' ? dorm : unitId === 'staff-house' ? house : stalls
          const slot = pick(u?.slots ?? [], r('v'))
          if (!u || !slot) continue
          const salary = unitId === 'staff-house'
          const who = salary ? pick(employees, r('w')) : unitId === 'dormitory' ? pick(byHome('dormitory'), r('w')) : pick(byHome('vendors'), r('w'))
          const name = who?.name ?? (unitId === 'vendors' ? (pick(VENDORS, r('n')) as string) : '')
          const payment: HistoryPayment = salary ? 'Salary Deduction' : unitId === 'vendors' && r('b') < 0.2 ? 'Billed' : cashOrG(unitId === 'vendors' ? 0.5 : 0.4)
          const label = unitId === 'vendors' ? `Stall ${slot.value}` : slot.value
          const recent = off > -30
          mk({
            unitId,
            customer: name,
            customerId: who?.id,
            payment,
            amount: u.rate,
            kind: 'record',
            details: salary ? `${label} / Accommodation` : unitId === 'vendors' ? `${label} / Rental payment` : `${label} · 1 month`,
            qty: 1,
            status: payment === 'Salary Deduction' ? (recent ? 'Queued' : 'Charged') : undefined,
            lines: [{ label: `${label} · 1 month`, sub: `1 month × ${peso(u.rate)}`, amount: u.rate }],
          })
        } else {
          const f = facility(unitId)
          if (!f) continue
          const room = pick(f.rooms, r('v')) as string
          const qty = f.rateUnit === 'hour' ? 2 + Math.floor(r('q') * 5) : f.rateUnit === 'night' ? 1 + Math.floor(r('q') * 3) : 1 + Math.floor(r('q') * 2)
          const word = f.rateUnit === 'hour' ? 'hour' : f.rateUnit === 'night' ? 'night' : 'day'
          const who = unitId === 'hostel' ? pick(byHome('hostel'), r('w')) : undefined
          const name = who?.name ?? (pick(GUESTS, r('n')) as string)
          const amount = qty * f.rate
          mk({
            unitId,
            customer: name,
            customerId: who?.id,
            payment: cashOrG(0.4),
            amount,
            kind: 'record',
            details: `${room} / ${qty} ${word}${qty === 1 ? '' : 's'}`,
            qty,
            lines: [{ label: `${room} · ${qty} ${word}${qty === 1 ? '' : 's'}`, sub: `${qty} ${word}${qty === 1 ? '' : 's'} × ${peso(f.rate)} / ${word}`, amount }],
          })
        }
      }
    }
  }

  // Maria Santos: the same 12 purchases as in the customer wireframe, so her yearly spend is 7,450.
  const maria = (date: string, time: string, unitId: string, items: string, qty: number, payment: HistoryPayment, amount: number, tag: PurchaseTag, i: number) =>
    out.push({
      at: `${date}T${time}`,
      unitId,
      customer: 'Maria Santos',
      customerId: 'CUS-001248',
      payment,
      amount,
      staff: STAFF[i % 3],
      kind: unitId === 'panika' ? 'receipt' : 'record',
      details: items,
      qty,
      tag,
      lines: [{ label: items, sub: `Qty ${qty}`, amount }],
    })
  maria('2026-11-17', '10:42', 'panika', '3 meal coupons', 3, 'Cash', 450, 'Coupon event', 0)
  maria('2026-11-15', '14:18', 'hatchery', '8 kg grow-out tilapia', 8, 'Cash', 1200, 'Purchase', 1)
  maria('2026-11-12', '09:05', 'staff-house', 'Recognition award', 1, 'Salary Deduction', 800, 'Award', 2)
  maria('2026-10-28', '11:20', 'hostel', 'Room accommodation', 1, 'Cash', 600, 'Purchase', 0)
  maria('2026-10-09', '15:45', 'dormitory', 'Dormitory rental', 1, 'Cash', 500, 'Purchase', 1)
  maria('2026-09-22', '09:30', 'staff-house', 'Monthly lodging payment', 1, 'Salary Deduction', 1000, 'Purchase', 2)
  maria('2026-08-18', '12:10', 'vendors', 'Stall service payment', 1, 'Cash', 350, 'Purchase', 0)
  maria('2026-07-24', '10:15', 'panika', '3 meal coupons', 3, 'Cash', 450, 'Purchase', 1)
  maria('2026-06-11', '08:30', 'hatchery', 'Hatchery produce', 4, 'Cash', 400, 'Purchase', 2)
  maria('2026-05-07', '13:25', 'dormitory', 'Dormitory rental', 1, 'Cash', 500, 'Purchase', 0)
  maria('2026-03-19', '16:05', 'hostel', 'Room accommodation', 1, 'Cash', 700, 'Purchase', 1)
  maria('2026-01-23', '11:40', 'vendors', 'Stall service payment', 1, 'Cash', 500, 'Purchase', 2)

  // the two inactive customers bought a long time ago
  const old = (id: string, name: string, unitId: string, daysAgo: number, details: string, amount: number) =>
    out.push({ at: `${addDays(today, -daysAgo)}T10:00`, unitId, customer: name, customerId: id, payment: 'Cash', amount, staff: STAFF[0], kind: unitId === 'panika' ? 'receipt' : 'record', details, qty: 1, lines: [{ label: details, sub: 'Qty 1', amount }] })
  old('CUS-001241', 'Dina Ramos', 'panika', 200, 'Varsity Jacket / Black M', 1190)
  old('CUS-001241', 'Dina Ramos', 'panika', 230, 'Varsity Jacket / Black L', 1190)
  old('CUS-001237', 'Sam Villanueva', 'dormitory', 260, '102 / Bed A · 1 month', 1500)

  return out
}

// ---------- ids ----------
export function newId(counters: Record<string, number>, t: Pick<Txn, 'unitId' | 'at' | 'payment'>) {
  const y = t.at.slice(0, 4)
  const yy = t.at.slice(2, 4)
  const mm = t.at.slice(5, 7)
  const take = (k: string) => (counters[k] = (counters[k] ?? 0) + 1)
  if (t.unitId === 'panika') {
    const pre = t.payment === 'Salary Deduction' ? 'CI' : 'OR'
    return `${pre}-${y}-${pad(take(`${pre}${y}`), 4)}`
  }
  if (t.unitId === 'hatchery') return `H-${yy}${mm}-${pad(take(`H${yy}${mm}`))}`
  return `R-${pad(take('R'), 4)}`
}

function seed(): Db {
  const base = baseData()
  const counters: Record<string, number> = {}
  const txns = seedTxns(base)
    .sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0))
    .map((t) => ({ ...t, id: newId(counters, t) }))
  return { ...base, txns, counters }
}

// ---------- load / save ----------
let cache: Db | null = null

function load(): Db {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Db
      if (Array.isArray(parsed.txns) && Array.isArray(parsed.inventory) && Array.isArray(parsed.customers)) {
        // product photos are bundled files whose names can change, so take them from the sample data again
        for (const v of parsed.inventory) {
          const s = mockInventory.find((m) => m.sku === v.sku)
          if (s) v.image = s.image
        }
        if (!Array.isArray(parsed.staffAccounts)) parsed.staffAccounts = mockStaffAccounts() // saved before staff accounts existed
        if (!Array.isArray(parsed.restocks)) parsed.restocks = []
        if (!Array.isArray(parsed.restockRequests)) parsed.restockRequests = []
        if (!Array.isArray(parsed.deliveries)) parsed.deliveries = []
        if (!Array.isArray(parsed.auditLog)) parsed.auditLog = mockAuditLog(parsed.staffAccounts, parsed.inventory) // saved before the audit log existed
        return parsed
      }
    }
  } catch {
    // unreadable or blocked storage: start from the sample data
  }
  return seed()
}

// Another browser tab (for example the counter staff) saved a change: read it again before the next use.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) cache = null
  })
}

export function db(): Db {
  if (!cache) {
    cache = load()
    save()
  }
  return cache
}

export function save() {
  try {
    if (cache) localStorage.setItem(KEY, JSON.stringify(cache))
  } catch {
    // storage full or blocked: the app keeps working, it just will not remember after a reload
  }
}

export function resetDb() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // ignore
  }
  cache = seed()
  save()
}

// Adds one transaction (id, time and staff name are filled in).
export function addTxn(input: Omit<Txn, 'id' | 'at' | 'staff'> & { at?: string; staff?: string }): Txn {
  const d = db()
  const at = input.at ?? nowAt()
  const t: Txn = { ...input, at, staff: input.staff ?? actor, id: newId(d.counters, { unitId: input.unitId, at, payment: input.payment }) }
  d.txns.push(t)
  save()
  return t
}

// Writes one line in the audit log (who did what). "user" defaults to the signed-in person.
export function logEvent(e: { action: AuditAction; module: string; recordId: string; details: string; user?: string }) {
  const d = db()
  const user = e.user ?? actor
  d.auditLog.unshift({ id: `a-${Date.now()}-${d.auditLog.length}`, at: nowAt(), user, ...identify(user, d.staffAccounts), action: e.action, module: e.module, recordId: e.recordId, details: e.details })
  save()
}