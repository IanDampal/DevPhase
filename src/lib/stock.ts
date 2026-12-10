import type { StatusTone } from '../types'

export const LOW_PRODUCT_TOTAL = 25 // a whole product is "Low Stock" at or below this many units
export const LOW_VARIANT = 5 // a single size/color is "Low Stock" at or below this many units

interface Status {
  label: string
  tone: StatusTone
}

function status(n: number, lowAt: number): Status {
  if (n <= 0) return { label: 'Out of Stock', tone: 'red' }
  if (n <= lowAt) return { label: 'Low Stock', tone: 'amber' }
  return { label: 'In Stock', tone: 'green' }
}

export const productStatus = (total: number) => status(total, LOW_PRODUCT_TOTAL)
export const variantStatus = (units: number) => status(units, LOW_VARIANT)
