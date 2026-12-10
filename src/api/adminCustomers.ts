// MOCK admin customer-accounts API. Later, replace the bodies with fetch() calls to your Express API.
import { COUPON_THRESHOLD } from '../lib/customers'
import { toISO } from '../lib/dateRange'
import { purchasesOf } from '../lib/txn'
import { db, logEvent, save } from '../mocks/staffDb'
import type { AdminAccountProfile, AdminAccountRow, AdminAccountUpdate } from '../types'
import type { CustomerSeed } from '../mocks/customers'

const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms))
const YEAR = () => Number(toISO(new Date()).slice(0, 4))

export const accountId = (customerId: string) => customerId.replace('CUS-', 'ACC-')
const customerId = (id: string) => id.replace('ACC-', 'CUS-')

function row(c: CustomerSeed): AdminAccountRow {
  const d = db()
  const list = purchasesOf(d, c.id)
  const year = YEAR()
  const yearSpent = list.filter((p) => Number(p.at.slice(0, 4)) === year).reduce((s, p) => s + p.amount, 0)
  return {
    id: accountId(c.id),
    name: c.name,
    email: c.email,
    type: c.type,
    verification: c.verification ?? 'Registered',
    orders: list.length,
    registeredAt: c.registeredAt,
    yearSpent,
    qualified: yearSpent >= COUPON_THRESHOLD,
    claimed: (d.redeemed[c.id] ?? []).includes(year),
  }
}

// Later: GET /api/admin/customers (the backend also does the paging, sorting and searching)
export async function getAccounts(): Promise<AdminAccountRow[]> {
  await delay(250)
  return db().customers.map(row)
}

// Later: GET /api/admin/customers/:id (account + recent orders and bookings)
export async function getAccountProfile(id: string): Promise<AdminAccountProfile | null> {
  await delay(200)
  const c = db().customers.find((x) => x.id === customerId(id))
  if (!c) return null
  const list = purchasesOf(db(), c.id)
  return {
    account: row(c),
    year: YEAR(),
    threshold: COUPON_THRESHOLD,
    totalOrders: list.length,
    orders: list.slice(0, 8).map((p) => ({ id: p.id, title: p.items, unit: p.unit, at: p.at, amount: p.amount })),
  }
}

// Later: PATCH /api/admin/customers/:id
export async function updateAccount(id: string, input: AdminAccountUpdate): Promise<void> {
  await delay(350)
  const d = db()
  const c = d.customers.find((x) => x.id === customerId(id))
  if (!c) throw new Error('This account no longer exists.')
  const name = input.name.trim()
  const email = input.email.trim()
  if (!name) throw new Error('Enter the full name.')
  if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error('Enter a valid e-mail address.')
  if (d.customers.some((x) => x.id !== c.id && x.email.toLowerCase() === email.toLowerCase())) throw new Error('That e-mail address belongs to another account.')

  const changes: string[] = []
  if (c.name !== name) changes.push(`name to ${name}`)
  if (c.email !== email) changes.push(`e-mail to ${email}`)
  if (c.type !== input.type) changes.push(`role to ${input.type}`)
  c.name = name
  c.email = email
  c.type = input.type

  const year = YEAR()
  const list = d.redeemed[c.id] ?? []
  const was = list.includes(year)
  if (input.claimed && !was) {
    d.redeemed[c.id] = [...list, year]
    changes.push(`${year} giveaway coupon marked claimed`)
  } else if (!input.claimed && was) {
    d.redeemed[c.id] = list.filter((y) => y !== year)
    changes.push(`${year} giveaway coupon marked not claimed`)
  }
  save()
  if (changes.length) logEvent({ action: 'Updated', module: 'Customers', recordId: accountId(c.id), details: `Changed ${changes.join(', ')}` })
}

// Later: DELETE /api/admin/customers/:id
export async function deleteAccount(id: string): Promise<void> {
  await delay(350)
  const d = db()
  const c = d.customers.find((x) => x.id === customerId(id))
  if (!c) throw new Error('This account no longer exists.')
  d.customers = d.customers.filter((x) => x.id !== c.id)
  delete d.redeemed[c.id]
  save()
  logEvent({ action: 'Deleted', module: 'Customers', recordId: accountId(c.id), details: `Deleted customer account ${c.name} (${c.email})` })
}
