// MOCK admin staff accounts API. Later, replace the bodies with fetch() calls to your Express API (the server hashes passwords and e-mails the new staff a set-up link).
import { db, logEvent, save } from '../mocks/staffDb'
import type { StaffAccount, StaffAccountInput, StaffAccountStatus } from '../types'

const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms))
const store = () => db().staffAccounts
const userId = (id: number) => `USR-${new Date().getFullYear()}-${String(id).padStart(4, '0')}`

function check(input: StaffAccountInput, ignoreId?: number) {
  const name = input.name.trim()
  const email = input.email.trim().toLowerCase()
  if (!name) throw new Error('Please enter the full name.')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Please enter a valid e-mail address.')
  if (store().some((a) => a.id !== ignoreId && a.email.toLowerCase() === email)) throw new Error('That e-mail address already has an account.')
  if (input.role === 'Director' && store().some((a) => a.id !== ignoreId && a.role === 'Director')) throw new Error('There is already a Director account.')
  return { name, email }
}

// Later: GET /api/admin/staff-accounts
export async function getStaffAccounts(): Promise<StaffAccount[]> {
  await delay(250)
  return store().map((a) => ({ ...a }))
}

// Later: POST /api/admin/staff-accounts
export async function createStaffAccount(input: StaffAccountInput): Promise<StaffAccount> {
  await delay(450)
  const { name, email } = check(input)
  const account: StaffAccount = { id: Math.max(0, ...store().map((a) => a.id)) + 1, name, email, role: input.role, area: input.area, status: input.status, lastLogin: '' }
  store().push(account)
  save()
  logEvent({ action: 'Created', module: 'Staff Accounts', recordId: userId(account.id), details: `New staff account created · ${account.name} (${account.role})` })
  return { ...account }
}

// Later: PATCH /api/admin/staff-accounts/:id
export async function updateStaffAccount(id: number, input: StaffAccountInput): Promise<StaffAccount> {
  await delay(450)
  const current = store().find((a) => a.id === id)
  if (!current) throw new Error('This account no longer exists.')
  const { name, email } = check(input, id)
  if (current.role === 'Director' && input.status === 'Inactive') throw new Error('The Director account cannot be deactivated.')
  const changes = [current.role !== input.role && `role ${current.role} → ${input.role}`, current.area !== input.area && `unit ${current.area} → ${input.area}`, current.status !== input.status && `status ${current.status} → ${input.status}`, current.email !== email && 'e-mail changed', current.name !== name && 'name changed'].filter(Boolean)
  Object.assign(current, { name, email, role: input.role, area: input.area, status: input.status })
  save()
  logEvent({ action: 'Updated', module: 'Staff Accounts', recordId: userId(id), details: `Account changed: ${changes.join(', ') || 'no changes'} · ${name}` })
  return { ...current }
}

// Later: PATCH /api/admin/staff-accounts/:id/status
export async function setStaffAccountStatus(id: number, status: StaffAccountStatus): Promise<void> {
  await delay(250)
  const current = store().find((a) => a.id === id)
  if (!current) throw new Error('This account no longer exists.')
  if (current.role === 'Director' && status === 'Inactive') throw new Error('The Director account cannot be deactivated.')
  const before = current.status
  current.status = status
  save()
  logEvent({ action: 'Updated', module: 'Staff Accounts', recordId: userId(id), details: `Account status changed: ${before} → ${status} · ${current.name}` })
}
