// MOCK customer directory API. Later, replace the bodies with fetch() calls to your Express API.
import { CUSTOMER_UNITS } from '../lib/customers'
import { mockCustomers, purchaseStore, redeemedStore } from '../mocks/customers'
import { toISO } from '../lib/dateRange'
import { addDays } from '../lib/staffFormat'
import type { CustomerProfile, CustomerStats, CustomerUnit, NewCustomerInput, StaffCustomer } from '../types'

const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms))

function build(c: (typeof mockCustomers)[number]): StaffCustomer {
  const list = purchaseStore[c.id] ?? []
  const counts = new Map<CustomerUnit, number>()
  list.forEach((p) => counts.set(p.unit, (counts.get(p.unit) ?? 0) + 1))
  const top = CUSTOMER_UNITS.filter((u) => counts.has(u)).sort((a, b) => (counts.get(b) ?? 0) - (counts.get(a) ?? 0))[0]
  return {
    ...c,
    igpUnit: top ?? '',
    purchases: list.length,
    lastPurchase: list.reduce((m, p) => (p.at > m ? p.at : m), ''),
    totalSpent: list.reduce((s, p) => s + p.amount, 0),
  }
}

// Later: GET /api/staff/customers (the backend also does the paging and searching)
export async function getCustomers(): Promise<StaffCustomer[]> {
  await delay()
  return mockCustomers.map(build).sort((a, b) => (a.lastPurchase < b.lastPurchase ? 1 : a.lastPurchase > b.lastPurchase ? -1 : a.id < b.id ? 1 : -1))
}

// Later: GET /api/staff/customers/stats
export async function getCustomerStats(): Promise<CustomerStats> {
  const all = mockCustomers.map(build)
  const recent = addDays(toISO(new Date()), -30)
  return {
    registered: all.length,
    newRecently: all.filter((c) => c.registeredAt >= recent).length,
    active: all.filter((c) => c.lastPurchase.slice(0, 10) >= recent).length,
    purchases: all.reduce((s, c) => s + c.purchases, 0),
    spend: all.reduce((s, c) => s + c.totalSpent, 0),
  }
}

// Later: GET /api/staff/customers/:id (customer + purchases + redeemed coupon years)
export async function getCustomerProfile(id: string): Promise<CustomerProfile | null> {
  await delay(250)
  const c = mockCustomers.find((x) => x.id === id)
  if (!c) return null
  const purchases = [...(purchaseStore[id] ?? [])].sort((a, b) => (a.at < b.at ? 1 : -1))
  return { customer: build(c), purchases, redeemedYears: [...(redeemedStore[id] ?? [])] }
}

// Later: POST /api/staff/customers
export async function registerCustomer(input: NewCustomerInput): Promise<StaffCustomer> {
  await delay(400)
  if (mockCustomers.some((c) => c.idNumber.toLowerCase() === input.idNumber.trim().toLowerCase())) throw new Error('That ID number is already registered.')
  const n = Math.max(...mockCustomers.map((c) => Number(c.id.slice(4)))) + 1
  const c = { id: `CUS-${String(n).padStart(6, '0')}`, name: input.name.trim(), type: input.type, idNumber: input.idNumber.trim(), email: input.email.trim(), mobile: input.mobile.trim(), status: 'Active' as const, registeredAt: toISO(new Date()) }
  mockCustomers.push(c)
  purchaseStore[c.id] = []
  return build(c)
}

// Later: POST /api/staff/customers/:id/coupons/redeem { year }
export async function redeemCoupon(id: string, year: number): Promise<number[]> {
  await delay(400)
  const list = redeemedStore[id] ?? []
  if (!list.includes(year)) redeemedStore[id] = [...list, year]
  return [...redeemedStore[id]]
}