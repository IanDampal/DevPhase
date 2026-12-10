const dayStart = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
const DAY = 86_400_000

export type DayGroup = 'Today' | 'Yesterday' | 'Earlier'

export function dayGroup(iso: string, now = new Date()): DayGroup {
  const diffDays = Math.round((dayStart(now) - dayStart(new Date(iso))) / DAY)
  if (diffDays <= 0) return 'Today'
  if (diffDays === 1) return 'Yesterday'
  return 'Earlier'
}

// "5 min ago", "1 hour ago", "Yesterday · 3:45 PM", "19 Nov · 3:45 PM"
export function timeLabel(iso: string, now = new Date()): string {
  const d = new Date(iso)
  const group = dayGroup(iso, now)
  const time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })

  if (group === 'Today') {
    const mins = Math.max(0, Math.round((now.getTime() - d.getTime()) / 60_000))
    if (mins < 1) return 'Just now'
    if (mins < 60) return `${mins} min ago`
    const hours = Math.floor(mins / 60)
    return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`
  }
  if (group === 'Yesterday') return `Yesterday · ${time}`
  return `${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} · ${time}`
}
