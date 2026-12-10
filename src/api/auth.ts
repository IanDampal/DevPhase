import { customerByEmail } from '../lib/customerAccount'
import { toISO } from '../lib/dateRange'
import { db, logEvent, save } from '../mocks/staffDb'
// MOCK auth. Later, replace the body of each function with a fetch() to your Express API.
export type Role = 'customer' | 'staff' | 'admin'
export type CodePurpose = 'reset' | 'signup'

export interface LoginResult {
  role: Role
  name: string
  mobile?: string
}

export interface SignupData {
  firstName: string
  lastName: string
  email: string
  password: string
}

// Mock only: an email with no customer record gets a display name built from the email. The real name comes from the database.
function nameFromEmail(email: string) {
  return email
    .split('@')[0]
    .split(/[._-]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}

const delay = (ms = 400) => new Promise((r) => setTimeout(r, ms))

// Mock only: the real server writes this line in its own audit table when the sign-in succeeds.
function signedIn(result: LoginResult): LoginResult {
  logEvent({ user: result.name, action: 'Signed in', module: 'Authentication', recordId: `SESSION-${new Date().getFullYear()}-${String(1000 + Math.floor(Math.random() * 8999))}`, details: 'Successful sign-in · Web application' })
  return result
}

export async function login(email: string, password: string): Promise<LoginResult> {
  await delay()
  if (!email || !password) throw new Error('Please enter your email and password.')
  const lower = email.toLowerCase()
  if (lower.includes('admin')) return signedIn({ role: 'admin', name: 'EDRMO Administrator' })
  if (lower.includes('staff')) return signedIn({ role: 'staff', name: 'Counter Staff' })
  // A registered customer signs in as themselves, so their receipts, notifications and coupon follow them.
  const me = customerByEmail(db(), email)
  if (me) return { role: 'customer', name: me.name, mobile: me.mobile.replace(/\s/g, '') || undefined }
  return { role: 'customer', name: nameFromEmail(email) || 'Customer' }
}

// Sends a reset code to the email. Always succeeds, so the page can't be used
// to find out which emails have accounts.
export async function requestPasswordReset(email: string): Promise<void> {
  await delay()
  if (!email) throw new Error('Please enter your email address.')
}

// Creates a customer account and emails a verification code.
export async function registerAccount(data: SignupData): Promise<void> {
  await delay()
  const d = db()
  if (customerByEmail(d, data.email)) throw new Error('An account with this email already exists. Please log in instead.')
  const n = Math.max(0, ...d.customers.map((c) => Number(c.id.slice(4)))) + 1
  // Shows up in the admin Accounts page as "Pending" until the e-mail code is entered.
  d.customers.push({ id: `CUS-${String(n).padStart(6, '0')}`, name: `${data.firstName.trim()} ${data.lastName.trim()}`, type: 'Student', idNumber: '', email: data.email.trim(), mobile: '', status: 'Active', registeredAt: toISO(new Date()), verification: 'Pending' })
  save()
}

// For now the correct code is always 123456.
export async function verifyCode(email: string, code: string, purpose: CodePurpose): Promise<void> {
  await delay()
  if (code !== '123456') throw new Error('Incorrect code. Please try again.')
  if (purpose === 'signup') {
    const me = customerByEmail(db(), email)
    if (me && me.verification === 'Pending') {
      me.verification = 'Registered'
      save()
    }
  }
}

export async function resendCode(email: string, purpose: CodePurpose): Promise<void> {
  await delay(300)
  void email
  void purpose
}

export async function resetPassword(email: string, code: string, newPassword: string): Promise<void> {
  await delay()
  void email
  void code
  if (newPassword.length < 8) throw new Error('Password must be at least 8 characters.')
}
