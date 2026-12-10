import { MONTHS } from './dateRange'

// "2026-11-17T10:42" -> "Nov 17, 2026"
export function stampDate(at: string) {
  const d = new Date(at)
  return `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`
}

// "2026-11-17T10:42" -> "10:42 AM"
export function stampTime(at: string) {
  const d = new Date(at)
  const h = d.getHours()
  return `${String(h % 12 || 12).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`
}
