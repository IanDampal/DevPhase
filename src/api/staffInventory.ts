// MOCK inventory API. Later, replace the bodies with fetch() calls to your Express API.
import { stockAfter } from '../lib/inventory'
import { toISO } from '../lib/dateRange'
import { diffDays } from '../lib/staffFormat'
import { db, logEvent, save } from '../mocks/staffDb'
import type { InventoryVariant, NewProductInput, StockAdjustInput } from '../types'

const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms))

// The shared mock database (mocks/staffDb.ts) keeps the products. The real backend keeps them in the database.
const store = () => db().inventory

const CATEGORY_FOR_HUB: Record<string, string> = { panika: 'Merchandise' } // hatchery items live in api/staffHatchery.ts

// Later: GET /api/staff/inventory?hub=panika
export async function getInventory(hubId: string): Promise<InventoryVariant[]> {
  await delay(250)
  return store().filter((x) => x.hubId === hubId).map((x) => ({ ...x }))
}

// Later: POST /api/staff/inventory (multipart form, so the photo is uploaded as a file)
export async function createProduct(input: NewProductInput): Promise<InventoryVariant> {
  await delay(500)
  const sku = input.sku.trim().toUpperCase()
  if (!input.name.trim()) throw new Error('Please enter the product name.')
  if (!sku) throw new Error('Please enter a SKU code.')
  if (store().some((x) => x.sku === sku)) throw new Error(`The SKU "${sku}" is already used by another product.`)
  if (!(input.stock >= 0) || !(input.reorderPoint >= 0)) throw new Error('Stock and reorder point cannot be negative.')
  if (!(input.price >= 0)) throw new Error('Please enter a valid unit price.')
  const created: InventoryVariant = {
    id: Math.max(0, ...store().map((x) => x.id)) + 1,
    hubId: input.hubId,
    name: input.name.trim(),
    color: input.color.trim(),
    sku,
    size: input.size || undefined,
    category: CATEGORY_FOR_HUB[input.hubId] ?? 'Merchandise',
    stock: input.stock,
    reorderPoint: input.reorderPoint,
    price: input.price,
    image: input.image,
  }
  store().push(created)
  save()
  logEvent({ action: 'Created', module: 'Inventory', recordId: sku, details: `New product added · ${created.name}${created.color ? ` (${created.color})` : ''}` })
  return { ...created }
}

// Later: POST /api/staff/inventory/:id/adjust. The backend also writes a stock movement record (who, when, why).
export async function adjustStock(input: StockAdjustInput): Promise<InventoryVariant> {
  await delay(450)
  const item = store().find((x) => x.id === input.variantId)
  if (!item) throw new Error('That product no longer exists.')
  if (input.type !== 'set' && !(input.qty >= 1)) throw new Error('Quantity must be at least 1.')
  const next = stockAfter(item.stock, input.type, input.qty)
  if (next === null) throw new Error(`Only ${item.stock} in stock, so you cannot remove ${input.qty}.`)
  if (!(input.reorderPoint >= 0)) throw new Error('Reorder point cannot be negative.')
  if (!(input.price >= 0)) throw new Error('Please enter a valid unit price.')
  let receipt = ''
  if (input.type === 'in' && input.delivery) {
    const dl = input.delivery
    if (!dl.supplier.trim()) throw new Error('Please choose the supplier.')
    if (!dl.receiptNo.trim()) throw new Error('Please enter the delivery receipt number.')
    if (!dl.orderDate || !dl.receivedDate) throw new Error('Please enter the order date and the received date.')
    if (dl.receivedDate < dl.orderDate) throw new Error('The received date cannot be before the order date.')
    if (dl.receivedDate > toISO(new Date())) throw new Error('The received date cannot be in the future.')
    const leadDays = diffDays(dl.orderDate, dl.receivedDate)
    db().deliveries.unshift({ ...dl, supplier: dl.supplier.trim(), receiptNo: dl.receiptNo.trim(), id: Date.now(), variantId: item.id, qty: input.qty, leadDays, at: new Date().toISOString() })
    receipt = ` · ${dl.receiptNo.trim()} from ${dl.supplier.trim()} (lead time ${leadDays} day${leadDays === 1 ? '' : 's'})`
  }
  const before = item.stock
  item.stock = next
  item.reorderPoint = input.reorderPoint
  item.price = input.price
  if (item.hubId === 'panika' && before === 0 && next > 0) db().restocks.unshift({ id: Date.now(), name: item.name, at: new Date().toISOString() })
  // delivered stock answers the restock request for this item
  if (input.type === 'in') db().restockRequests = db().restockRequests.filter((r) => r.itemId !== item.id)
  save()
  logEvent({ action: 'Updated', module: 'Inventory', recordId: item.sku, details: `${item.name}${item.color || item.size ? ` (${[item.color, item.size].filter(Boolean).join(', ')})` : ''} stock adjusted: ${before} → ${next} pieces${receipt}` })
  return { ...item }
}
