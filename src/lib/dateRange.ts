// Small date helpers. Dates are "YYYY-MM-DD" text.
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function toISO(d: Date) {
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

export function parseISO(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

// Last month up to today.
export function defaultRange() {
  const now = new Date()
  return { from: toISO(new Date(now.getFullYear(), now.getMonth() - 1, 1)), to: toISO(now) }
}

// "2026-12-08" -> "Dec 8, 2026"
export function formatDate(iso: string) {
  const d = parseISO(iso)
  return `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`
}
