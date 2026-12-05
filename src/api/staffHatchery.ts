// MOCK hatchery inventory API. Later, replace the bodies with fetch() calls to your Express API.
import { DEFAULT_LIMITED_AT, HATCHERY_CATEGORIES } from '../lib/hatchery'
import { stockAfter } from '../lib/inventory'
import { mockAnnouncements, mockHatcheryItems } from '../mocks/hatchery'
import type { AdjustType, AnnouncementInput, HarvestAnnouncement, HatcheryItem, NewHatcheryItemInput } from '../types'

const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms))

// The mock keeps changes here while the page is open. The real backend keeps them in the database.
const items: HatcheryItem[] = mockHatcheryItems.map((x) => ({ ...x }))
const announcements: HarvestAnnouncement[] = mockAnnouncements.map((x) => ({ ...x }))
let counter = 100

// Later: GET /api/staff/hatchery/items
export async function getHatcheryItems(): Promise<HatcheryItem[]> {
  await delay(250)
  return items.map((x) => ({ ...x }))
}

// Later: POST /api/staff/hatchery/items
export async function createHatcheryItem(input: NewHatcheryItemInput): Promise<HatcheryItem> {
  await delay(450)
  const code = input.code.trim().toUpperCase()
  if (!input.name.trim()) throw new Error('Please enter the item name.')
  if (!code) throw new Error('Please enter a batch / item code.')
  if (items.some((x) => x.code === code)) throw new Error(`The code "${code}" is already used by another item.`)
  if (!HATCHERY_CATEGORIES.includes(input.category)) throw new Error('Please choose a category.')
  if (!(input.stock >= 0)) throw new Error('Available stock cannot be negative.')
  if (!(input.price >= 0)) throw new Error('Please enter a valid unit price.')
  counter += 1
  const created: HatcheryItem = { id: counter, name: input.name.trim(), code, category: input.category, unit: input.unit, stock: input.stock, price: input.price, limitedAt: DEFAULT_LIMITED_AT[input.unit] }
  items.push(created)
  return { ...created }
}

// Later: POST /api/staff/hatchery/items/:id/adjust (also saves who changed it and why)
export async function adjustHatcheryStock(input: { itemId: number; type: AdjustType; qty: number; price: number; reason: string }): Promise<HatcheryItem> {
  await delay(450)
  const item = items.find((x) => x.id === input.itemId)
  if (!item) throw new Error('That item no longer exists.')
  if (input.type !== 'set' && !(input.qty >= 1)) throw new Error('Quantity must be at least 1.')
  const next = stockAfter(item.stock, input.type, input.qty)
  if (next === null) throw new Error(`Only ${item.stock} ${item.unit} left, so you cannot remove ${input.qty}.`)
  if (!(input.price >= 0)) throw new Error('Please enter a valid unit price.')
  item.stock = next
  item.price = input.price
  return { ...item }
}

// Later: GET /api/staff/hatchery/announcements
export async function getAnnouncements(): Promise<HarvestAnnouncement[]> {
  await delay(200)
  return announcements.map((x) => ({ ...x }))
}

// Later: POST /api/staff/hatchery/announcements (or PUT .../:id when editing). Buyers see published announcements in the customer app.
export async function saveAnnouncement(input: AnnouncementInput, id?: number): Promise<HarvestAnnouncement> {
  await delay(450)
  const item = items.find((x) => x.id === input.itemId)
  if (!item) throw new Error('Please choose a product.')
  if (!input.date) throw new Error('Please choose the harvest date.')
  if (!(input.yieldQty > 0)) throw new Error('Please enter the estimated yield.')
  const data = { itemId: item.id, itemName: item.name, date: input.date, yieldQty: input.yieldQty, yieldUnit: input.yieldUnit, note: input.note.trim() }
  if (id !== undefined) {
    const existing = announcements.find((x) => x.id === id)
    if (!existing) throw new Error('That announcement no longer exists.')
    Object.assign(existing, data)
    return { ...existing }
  }
  counter += 1
  const created = { id: counter, ...data }
  announcements.push(created)
  return { ...created }
}

// Later: DELETE /api/staff/hatchery/announcements/:id
export async function deleteAnnouncement(id: number): Promise<void> {
  await delay(300)
  const i = announcements.findIndex((x) => x.id === id)
  if (i >= 0) announcements.splice(i, 1)
}