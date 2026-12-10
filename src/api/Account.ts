import { customerByEmail } from '../lib/customerAccount'
import { db, logEvent, save } from '../mocks/staffDb'
import type { SessionUser } from '../types'

const delay = (ms = 400) => new Promise((r) => setTimeout(r, ms))

// MOCK. Later: PATCH /api/me with the changed fields. The customer or staff record is updated, so the new name
// and mobile number show up everywhere (admin Accounts, Staff Accounts, receipts...).
export async function updateProfile(patch: Partial<Pick<SessionUser, 'name' | 'mobile'>>, email?: string): Promise<void> {
  await delay()
  if (!email) return
  const d = db()
  const customer = customerByEmail(d, email)
  const staff = d.staffAccounts.find((s) => s.email.toLowerCase() === email.toLowerCase())
  if (customer) {
    if (patch.name) customer.name = patch.name
    if (patch.mobile !== undefined) customer.mobile = patch.mobile ?? ''
    save()
    logEvent({ user: patch.name ?? customer.name, action: 'Updated', module: 'Customers', recordId: customer.id.replace('CUS-', 'ACC-'), details: 'Customer updated their own profile details' })
  } else if (staff) {
    if (patch.name) staff.name = patch.name
    save()
  }
}

// MOCK. Later: POST /api/me/password. The server checks the current password and stores the new one hashed.
export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  await delay()
  if (!currentPassword) throw new Error('Please enter your current password.')
  if (currentPassword === newPassword) throw new Error('Your new password must be different from the current one.')
}
