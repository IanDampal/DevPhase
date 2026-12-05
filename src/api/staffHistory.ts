// MOCK transaction history API. Later, replace the bodies with fetch() calls to your Express API.
import { HISTORY_UNITS, mockHistory } from '../mocks/history'
import type { DateRange, HistoryTransaction, HistoryUnit } from '../types'

const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms))

// Later: GET /api/staff/history/units
export async function getHistoryUnits(): Promise<HistoryUnit[]> {
  return HISTORY_UNITS
}

// Later: GET /api/staff/history?from=YYYY-MM-DD&to=YYYY-MM-DD (newest first). The backend filters by what the staff role may see.
export async function getHistory(range: DateRange): Promise<HistoryTransaction[]> {
  await delay(250)
  return mockHistory.filter((t) => t.at.slice(0, 10) >= range.from && t.at.slice(0, 10) <= range.to).sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0))
}