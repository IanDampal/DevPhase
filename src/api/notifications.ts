// MOCK. Notifications are worked out from what staff did: posted harvest announcements, restocked products,
// the customer's own receipts and their yearly coupon.
import { COUPON_THRESHOLD } from '../lib/customers'
import { productIdOf } from '../lib/catalog'
import { customerByEmail } from '../lib/customerAccount'
import { peso } from '../lib/format'
import { addDays } from '../lib/staffFormat'
import { isSettled } from '../lib/txn'
import { db } from '../mocks/staffDb'
import type { AppNotification } from '../types'

const DAY_MS = 86_400_000
const shortDate = (iso: string) => new Date(`${iso}T00:00`).toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'short' })

// Later: fetch('/api/me/notifications') from your Express API.
export async function getNotifications(email: string): Promise<AppNotification[]> {
  await new Promise((r) => setTimeout(r, 200))
  const d = db()
  const now = Date.now()
  const out: AppNotification[] = []

  for (const a of d.announcements) {
    out.push({
      id: `ann-${a.id}`,
      kind: 'announcement',
      icon: 'fish',
      tone: 'gold',
      title: `${a.itemName} harvest on ${shortDate(a.date)}`,
      body: a.note || `About ${a.yieldQty} ${a.yieldUnit} expected. Visit the hatchery to buy.`,
      createdAt: a.postedAt ?? new Date(`${addDays(a.date, -3)}T08:00`).toISOString(),
      to: '/catalog?tab=hatchery',
    })
  }

  for (const r of d.restocks) {
    if (now - new Date(r.at).getTime() > 14 * DAY_MS) continue
    const id = productIdOf(d, r.name)
    out.push({
      id: `restock-${r.id}`,
      kind: 'restock',
      icon: 'shirt',
      tone: 'blue',
      title: `${r.name} is back in stock`,
      body: `${r.name} is available again at Panika. Get yours while supplies last.`,
      createdAt: r.at,
      to: id ? `/catalog/${id}` : '/catalog',
    })
  }

  const me = customerByEmail(d, email)
  if (me) {
    const mine = d.txns.filter((t) => t.customerId === me.id && isSettled(t.payment) && now - new Date(t.at).getTime() < 14 * DAY_MS)
    for (const t of mine.slice(-3)) {
      out.push({
        id: `txn-${t.id}`,
        kind: 'activity',
        icon: 'receipt',
        tone: 'blue',
        title: `Purchase recorded · ${peso(t.amount)}`,
        body: `${t.details} (${t.id}). It is now in your purchase history.`,
        createdAt: new Date(t.at).toISOString(),
        to: '/profile/purchases',
      })
    }
    const year = new Date().getFullYear()
    const spent = d.txns.filter((t) => t.customerId === me.id && isSettled(t.payment) && t.at.startsWith(String(year))).reduce((s, t) => s + t.amount, 0)
    const claimed = (d.redeemed[me.id] ?? []).includes(year)
    if (spent >= COUPON_THRESHOLD) {
      out.push({
        id: `coupon-${year}-${claimed ? 'claimed' : 'ready'}`,
        kind: 'activity',
        icon: 'megaphone',
        tone: 'gold',
        title: claimed ? `Your ${year} giveaway coupon was claimed` : `You qualified for the ${year} giveaway coupon`,
        body: claimed ? 'The EDRMO counter marked your yearly coupon as claimed.' : `You spent ${peso(spent)} this year. Ask the EDRMO counter staff for your yearly coupon.`,
        createdAt: new Date(now - 60 * 60_000).toISOString(),
        to: '/profile/purchases',
      })
    }
  }

  return out.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}
