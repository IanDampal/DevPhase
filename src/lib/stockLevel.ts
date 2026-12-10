import type { StockLevel } from '../types'

// One place for the stock-level colours, so the bar, legend, pills and filter chips always agree.
export const STOCK_LEVELS: { id: StockLevel; label: string; chip: string; color: string; pill: string }[] = [
  { id: 'healthy', label: 'Healthy', chip: 'Healthy', color: '#22a06b', pill: 'bg-emerald-100 text-emerald-700' },
  { id: 'low', label: 'Low stock', chip: 'Low stock', color: '#f59e0b', pill: 'bg-amber-100 text-amber-800' },
  { id: 'out', label: 'Out of stock', chip: 'Out of stock', color: '#dc2626', pill: 'bg-red-100 text-red-700' },
  { id: 'overstock', label: 'Overstock', chip: 'Overstock', color: '#7c6bd6', pill: 'bg-violet-100 text-violet-700' },
]

export const levelMeta = (id: StockLevel) => STOCK_LEVELS.find((l) => l.id === id)!
