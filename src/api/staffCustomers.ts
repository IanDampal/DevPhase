// MOCK customer directory API. Later, replace the bodies with fetch() calls to your Express API.
import { COUPON_THRESHOLD } from '../lib/customers'
import { toISO } from '../lib/dateRange'
import { addDays } from '../lib/staffFormat'
import { buildCustomer, purchasesOf } from '../lib/txn'
import { db, save } from '../mocks/staffDb'
import type { CustomerProfile, CustomerStats, NewCustomerInput, StaffCustomer } from '../types'

const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms))

const all = () => db().customers.map((c) => buildCustomer(c, purchasesOf(db(), c.id)))

// Later: GET /api/staff/customers (the backend also does the paging and searching)
export async function getCustomers(): Promise<StaffCustomer[]> {
  await delay(250)
  return all().sort((a, b) => (a.lastPurchase < b.lastPurchase ? 1 : a.lastPurchase > b.lastPurchase ? -1 : a.id < b.id ? 1 : -1))
}

// Later: GET /api/staff/customers/stats
export async function getCustomerStats(): Promise<CustomerStats> {
  const list = all()
  const recent = addDays(toISO(new Date()), -30)
  return {
    registered: list.length,
    newRecently: list.filter((c) => c.registeredAt >= recent).length,
    active: list.filter((c) => c.lastPurchase.slice(0, 10) >= recent).length,
    purchases: list.reduce((s, c) => s + c.purchases, 0),
    spend: list.reduce((s, c) => s + c.totalSpent, 0),
  }
}

// Later: GET /api/staff/customers/:id (customer + purchases + redeemed coupon years)
export async function getCustomerProfile(id: string): Promise<CustomerProfile | null> {
  await delay(200)
  const d = db()
  const c = d.customers.find((x) => x.id === id)
  if (!c) return null
  const purchases = purchasesOf(d, id)
  return { customer: buildCustomer(c, purchases), purchases, redeemedYears: [...(d.redeemed[id] ?? [])] }
}

// Later: POST /api/staff/customers
export async function registerCustomer(input: NewCustomerInput): Promise<StaffCustomer> {
  await delay(350)
  const d = db()
  if (d.customers.some((c) => c.idNumber.toLowerCase() === input.idNumber.trim().toLowerCase())) throw new Error('That ID number is already registered.')
  const n = Math.max(...d.customers.map((c) => Number(c.id.slice(4)))) + 1
  const c = { id: `CUS-${String(n).padStart(6, '0')}`, name: input.name.trim(), type: input.type, idNumber: input.idNumber.trim(), email: input.email.trim(), mobile: input.mobile.trim(), status: 'Active' as const, registeredAt: toISO(new Date()) }
  d.customers.push(c)
  save()
  return buildCustomer(c, [])
}

// Later: POST /api/staff/customers/:id/coupons/redeem { year }
export async function redeemCoupon(id: string, year: number): Promise<number[]> {
  await delay(350)
  const d = db()
  const list = d.redeemed[id] ?? []
  if (!list.includes(year)) d.redeemed[id] = [...list, year]
  save()
  return [...d.redeemed[id]]
}

// Customers whose spend this year reached the coupon threshold and have not redeemed yet.
export function couponEligibleCount(year: number): number {
  const d = db()
  return d.customers.filter((c) => {
    const spent = purchasesOf(d, c.id).filter((p) => Number(p.at.slice(0, 4)) === year).reduce((s, p) => s + p.amount, 0)
    return spent >= COUPON_THRESHOLD && !(d.redeemed[c.id] ?? []).includes(year)
  }).length
}

// Customers whose spend in that year reached the coupon threshold (redeemed or not).
export function couponQualifiedCount(year: number): number {
  const d = db()
  return d.customers.filter((c) => purchasesOf(d, c.id).filter((p) => Number(p.at.slice(0, 4)) === year).reduce((s, p) => s + p.amount, 0) >= COUPON_THRESHOLD).length
}
