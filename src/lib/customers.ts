import type { CustomerPurchase, CustomerUnit } from '../types'

// Yearly spend needed to qualify for the yearly coupon and giveaway.
export const COUPON_THRESHOLD = 5000

export const CUSTOMER_UNITS: CustomerUnit[] = ['Panika', 'Hatchery', 'Hostel', 'Dormitory', 'Staff House', 'Vendors']

export const yearOf = (at: string) => Number(at.slice(0, 4))

export function yearsOf(list: CustomerPurchase[], fallback: number) {
  const ys = Array.from(new Set(list.map((p) => yearOf(p.at)))).sort((a, b) => b - a)
  return ys.length ? ys : [fallback]
}
