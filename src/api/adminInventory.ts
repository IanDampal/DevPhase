// MOCK admin inventory API. Later, replace the body with a fetch() to your Express API. Stock comes from the shared mock database.
import { ENROLLMENT_SEASONS, mockEnrollment, mockPalakasan, mockRecommendations } from '../mocks/restockForecast'
import { hatcheryStatus } from '../lib/hatchery'
import { inventoryStatus } from '../lib/inventory'
import { db } from '../mocks/staffDb'
import type { AdminInventoryData, AdminInventoryItem, SeasonGroup, StockLevel } from '../types'

const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms))

// "Overstock" = holding far more than needed: more than 3x the reorder point (Panika) or 5x the "limited" level (hatchery).
const PANIKA_OVERSTOCK_FACTOR = 3
const HATCHERY_OVERSTOCK_FACTOR = 5

const plural = (n: number, one: string, many: string) => `${n.toLocaleString('en-US')} ${n === 1 ? one : many}`
const total = (rows: { actual: number; forecast: number }[], key: 'actual' | 'forecast') => rows.reduce((s, r) => s + r[key], 0)

// Later: GET /api/admin/inventory
export async function getAdminInventory(): Promise<AdminInventoryData> {
  await delay()
  const d = db()

  const panika = d.inventory
    .filter((v) => v.hubId === 'panika')
    .map((v): AdminInventoryItem => {
      const status = inventoryStatus(v)
      const level: StockLevel = status === 'out' ? 'out' : status === 'low' ? 'low' : v.stock > v.reorderPoint * PANIKA_OVERSTOCK_FACTOR ? 'overstock' : 'healthy'
      const variant = [v.color, v.size].filter(Boolean).join(', ')
      return {
        id: `p-${v.id}`,
        name: variant ? `${v.name} (${variant})` : v.name,
        sku: v.sku,
        unitId: 'panika',
        unitLabel: 'Panika-Hub',
        onHand: v.stock,
        onHandText: plural(v.stock, 'piece', 'pieces'),
        reorderText: plural(v.reorderPoint, 'piece', 'pieces'),
        restockText: level === 'low' || level === 'out' ? `+${plural(Math.max(v.reorderPoint - v.stock, 1), 'piece', 'pieces')}` : '—',
        level,
        value: v.stock * v.price,
      }
    })

  const hatchery = d.hatchery.map((i): AdminInventoryItem => {
    const status = hatcheryStatus(i)
    const level: StockLevel = status === 'sold-out' ? 'out' : status === 'limited' ? 'low' : i.stock > i.limitedAt * HATCHERY_OVERSTOCK_FACTOR ? 'overstock' : 'healthy'
    return {
      id: `h-${i.id}`,
      name: i.name,
      sku: i.code,
      unitId: 'hatchery',
      unitLabel: 'Hatchery',
      onHand: i.stock,
      onHandText: i.unit === 'kg' ? `${i.stock.toLocaleString('en-US')} kg` : `${i.stock.toLocaleString('en-US')} ${i.unit}${i.stock === 1 ? '' : 's'}`,
      reorderText: 'N/A',
      restockText: level === 'low' || level === 'out' ? 'N/A' : '—',
      level,
      value: i.stock * i.price,
    }
  })

  // seasonal demand, totalled per event (the real figures will come from the forecasting model)
  const seasonGroups: SeasonGroup[] = [
    { name: 'Enrollment', actual: total(mockEnrollment, 'actual'), forecast: total(mockEnrollment, 'forecast') },
    { name: 'Palakasan', actual: total(mockPalakasan, 'actual'), forecast: total(mockPalakasan, 'forecast') },
  ]
  const actual = seasonGroups.reduce((s, g) => s + g.actual, 0)
  const forecast = seasonGroups.reduce((s, g) => s + g.forecast, 0)

  return {
    items: [...panika, ...hatchery],
    season: ENROLLMENT_SEASONS[0].replace('Enrollment ', ''),
    seasonGroups,
    restockUnits: Math.max(forecast - actual, 0),
    restockDemandPct: actual > 0 ? Math.round(((forecast - actual) / actual) * 1000) / 10 : 0,
    forecastAccuracy: Math.round((mockRecommendations.reduce((s, r) => s + r.confidencePct, 0) / mockRecommendations.length) * 10) / 10,
  }
}
