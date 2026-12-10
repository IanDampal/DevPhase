import { MONTHS, parseISO, toISO } from './dateRange'

const FULL_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const FULL_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

// "2026-11-21" -> "21 Nov 2026"
export function formatDMY(iso: string) {
  const d = parseISO(iso)
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}

// "2026-11-21" -> "21 Nov"
export function formatDayMonth(iso: string) {
  const d = parseISO(iso)
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`
}

// "2026-11-21" -> "Saturday, November 21, 2026"
export function formatLong(iso: string) {
  const d = parseISO(iso)
  return `${FULL_DAYS[d.getDay()]}, ${FULL_MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`
}

export function addDays(iso: string, n: number) {
  const d = parseISO(iso)
  d.setDate(d.getDate() + n)
  return toISO(d)
}

// whole days from a to b (negative when b is earlier)
export function diffDays(a: string, b: string) {
  return Math.round((parseISO(b).getTime() - parseISO(a).getTime()) / 86_400_000)
}

// 1.5 -> "1.5", 11 -> "11"
export const trimNumber = (n: number) => String(Number(n.toFixed(2)))

export const monthLabel = (year: number, month: number) => `${MONTHS[month]} ${year}`
