import { mockReceipts } from '../mocks/purchases'
import type { Receipt } from '../types'

// MOCK. Later: fetch('/api/me/receipts') from your Express API (only this customer's linked sales).
export async function getReceipts(): Promise<Receipt[]> {
  await new Promise((r) => setTimeout(r, 250))
  return [...mockReceipts].sort((a, b) => b.date.localeCompare(a.date))
}