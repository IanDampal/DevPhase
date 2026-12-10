import type { InventoryStatus, InventoryVariant } from '../types'

export function inventoryStatus(v: Pick<InventoryVariant, 'stock' | 'reorderPoint'>): InventoryStatus {
  if (v.stock <= 0) return 'out'
  if (v.stock <= v.reorderPoint) return 'low'
  return 'in'
}

// Stock after an adjustment. Returns null when it would go below zero.
export function stockAfter(current: number, type: 'in' | 'out' | 'set', qty: number): number | null {
  const next = type === 'in' ? current + qty : type === 'out' ? current - qty : qty
  return next < 0 ? null : next
}
