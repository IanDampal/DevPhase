import { buildMockNotifications } from '../mocks/notifications'
import type { AppNotification } from '../types'

// MOCK. Later: fetch('/api/me/notifications') from your Express API.
export async function getNotifications(): Promise<AppNotification[]> {
  await new Promise((r) => setTimeout(r, 200))
  return buildMockNotifications()
}