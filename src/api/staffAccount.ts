// MOCK. Saving the profile and changing the password reuse api/account.ts (the same endpoints serve every role).
export { changePassword, updateProfile } from './Account'
import { toISO } from '../lib/dateRange'
import { addDays } from '../lib/staffFormat'
import { resetDb, setActor } from '../mocks/staffDb'
import type { LoginActivity } from '../types'

const delay = (ms = 250) => new Promise((r) => setTimeout(r, ms))

// Later: GET /api/me/logins?limit=3 (newest first)
export async function getLoginActivity(): Promise<LoginActivity[]> {
  await delay()
  const today = toISO(new Date())
  const now = new Date()
  const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  return [
    { at: `${today}T${hhmm}`, current: true },
    { at: `${addDays(today, -1)}T08:15`, current: false },
    { at: `${addDays(today, -2)}T08:30`, current: false },
  ]
}

// Which staff name new transactions are saved under (the real backend takes it from the sign-in session).
export const setStaffActor = setActor

// Puts all the sample data back (sales, stock, customers...). Only the mock database has this.
export async function resetDemoData(): Promise<void> {
  await delay(200)
  resetDb()
}
