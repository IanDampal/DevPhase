// MOCK. A customer's receipts are the counter sales that staff linked to their account.
import { customerByEmail } from '../lib/customerAccount'
import { isSettled } from '../lib/txn'
import { db } from '../mocks/staffDb'
import type { PaymentType, Receipt } from '../types'

// Later: fetch('/api/me/receipts') from your Express API (only this customer's linked sales).
export async function getReceipts(email: string): Promise<Receipt[]> {
  await new Promise((r) => setTimeout(r, 250))
  const d = db()
  const me = customerByEmail(d, email)
  if (!me) return []
  const out: Receipt[] = []
  d.txns.forEach((t, i) => {
    if (t.customerId !== me.id || (t.unitId !== 'panika' && t.unitId !== 'hatchery') || !isSettled(t.payment)) return
    out.push({
      id: i + 1,
      code: t.id,
      unit: t.unitId,
      date: t.at,
      payment: t.payment as PaymentType,
      lines: t.lines.map((l) => ({ qty: l.qty ?? t.qty, unit: t.unitId === 'hatchery' ? t.unit : undefined, name: l.label.split(' · ')[0].replace(new RegExp(`^${l.qty ?? t.qty}\\s+`), ''), amount: l.amount })),
      total: t.amount,
    })
  })
  return out.sort((a, b) => b.date.localeCompare(a.date))
}
