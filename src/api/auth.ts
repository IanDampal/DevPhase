import { logEvent } from '../mocks/staffDb'
// MOCK auth. Later, replace the body of each function with a fetch() to your Express API.
export type Role = 'customer' | 'staff' | 'admin'
export type CodePurpose = 'reset' | 'signup'

export interface LoginResult {
  role: Role
  name: string
}

export interface SignupData {
  firstName: string
  lastName: string
  email: string
  password: string
}

// Mock only: build a display name from the email. The real name comes from the database.
const KNOWN_NAMES: Record<string, string> = { 'juan.delacruz@msun.edu.ph': 'Juan Dela Cruz' }

function nameFromEmail(email: string) {
  const known = KNOWN_NAMES[email.toLowerCase()]
  if (known) return known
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
  void data
}

// For now the correct code is always 123456.
export async function verifyCode(email: string, code: string, purpose: CodePurpose): Promise<void> {
  await delay()
  void email
  void purpose
  if (code !== '123456') throw new Error('Incorrect code. Please try again.')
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