import type { AppNotification } from '../types'

const minutesAgo = (now: Date, m: number) => new Date(now.getTime() - m * 60_000).toISOString()

function yesterdayAt(now: Date, hour: number, minute: number) {
  const d = new Date(now)
  d.setDate(d.getDate() - 1)
  d.setHours(hour, minute, 0, 0)
  return d.toISOString()
}

// Fake notifications, timed relative to "now" so the list always looks fresh.
// Later: restock alerts come from notification_subscriptions; announcements are posted by the Administrator.
export function buildMockNotifications(now = new Date()): AppNotification[] {
  return [
    {
      id: 'n1',
      kind: 'restock',
      icon: 'shirt',
      tone: 'gold',
      title: 'Your saved jacket is back!',
      body: 'The varsity jacket is back in stock at Panika. Get yours while supplies last.',
      createdAt: minutesAgo(now, 5),
      to: '/catalog/2',
    },
    {
      id: 'n2',
      kind: 'announcement',
      icon: 'fish',
      tone: 'gold',
      title: 'New hatchery harvest schedule',
      body: 'Fresh tilapia arrives Friday, 20 Nov, from 8 AM. Visit the hatchery to buy.',
      createdAt: minutesAgo(now, 28),
      to: '/catalog?tab=hatchery',
    },
    {
      id: 'n3',
      kind: 'restock',
      icon: 'shirt',
      tone: 'blue',
      title: 'PE uniforms are available again',
      body: 'Your saved PE uniform is restocked. Visit Panika to find your size.',
      createdAt: minutesAgo(now, 60),
      to: '/catalog/3',
    },
    {
      id: 'n4',
      kind: 'announcement',
      icon: 'megaphone',
      tone: 'blue',
      title: 'Panika store hours update',
      body: 'Shop campus essentials Monday to Friday, 8 AM–5 PM, starting this week.',
      createdAt: yesterdayAt(now, 15, 45),
      to: '/catalog',
      read: true,
    },
    {
      id: 'n5',
      kind: 'announcement',
      icon: 'fish',
      tone: 'gold',
      title: 'Fresh picks from the hatchery',
      body: "This week's harvest is ready. Stop by the hatchery for today's fresh catch.",
      createdAt: yesterdayAt(now, 9, 0),
      to: '/catalog?tab=hatchery',
      read: true,
    },
  ].sort((a, b) => b.createdAt.localeCompare(a.createdAt)) as AppNotification[]
}