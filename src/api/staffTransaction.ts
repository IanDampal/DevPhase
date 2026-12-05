// MOCK transaction (POS) API. Later, replace the bodies with fetch() calls to your Express API.
import { mockHarvestEntries, mockLogProducts } from '../mocks/harvestLog'
import { mockEnterprises, mockPosProducts } from '../mocks/transactions'
import type { Enterprise, HarvestEntry, HarvestInput, LogProduct, PaymentMethod, PosProduct, TransactionInput, TransactionResult, WorkflowType } from '../types'

const delay = (ms = 350) => new Promise((r) => setTimeout(r, ms))

// Later: GET /api/staff/enterprises
export async function getEnterprises(): Promise<Enterprise[]> {
  await delay(250)
  return mockEnterprises
}

// Later: GET /api/staff/enterprises/:id/products
export async function getPosProducts(enterpriseId: string): Promise<PosProduct[]> {
  await delay(250)
  return mockPosProducts[enterpriseId] ?? []
}

export interface NewEnterprise {
  name: string
  label: string
  workflow: WorkflowType
  payments: PaymentMethod[]
}

// Later: POST /api/staff/enterprises
export async function createEnterprise(data: NewEnterprise): Promise<Enterprise> {
  await delay(400)
  if (!data.name.trim()) throw new Error('Please enter the enterprise name.')
  return { id: `${data.label.toLowerCase()}-${Date.now()}`, label: data.label, name: data.name.trim(), workflow: data.workflow, payments: data.payments }
}

let counter = 0

// Later: POST /api/staff/transactions. The backend checks stock, saves the sale and numbers the receipt.
export async function submitTransaction(input: TransactionInput): Promise<TransactionResult> {
  await delay(600)
  if (input.items.length === 0) throw new Error('Add at least one item first.')
  const products = (mockPosProducts[input.enterpriseId] ?? []).reduce<Record<number, PosProduct>>((m, p) => ({ ...m, [p.id]: p }), {})
  const total = input.items.reduce((sum, i) => sum + (products[i.productId]?.price ?? 0) * i.qty, 0)
  counter += 1
  const invoice = input.paymentMethod === 'Salary Deduction'
  return {
    receiptNo: `${invoice ? 'CI' : 'OR'}-${new Date().getFullYear()}-${String(counter).padStart(4, '0')}`,
    kind: invoice ? 'Charge Invoice' : 'Official Receipt',
    total,
  }
}

// ---- Sales figure logging (Hatchery) ----

// Later: GET /api/staff/enterprises/:id/log-products
export async function getLogProducts(enterpriseId: string): Promise<LogProduct[]> {
  await delay(200)
  return mockLogProducts[enterpriseId] ?? []
}

// The mock keeps saved entries here while the page is open. The real backend keeps them in the database.
const harvestStore: Record<string, HarvestEntry[]> = Object.fromEntries(Object.entries(mockHarvestEntries).map(([k, v]) => [k, [...v]]))
let harvestCounter = 100

// Later: GET /api/staff/enterprises/:id/harvests?month=YYYY-MM
export async function getHarvestEntries(enterpriseId: string): Promise<HarvestEntry[]> {
  await delay(250)
  return [...(harvestStore[enterpriseId] ?? [])]
}

// Later: POST /api/staff/enterprises/:id/harvests. Figures only: no receipt or invoice is issued.
export async function submitHarvest(input: HarvestInput): Promise<HarvestEntry> {
  await delay(450)
  if (!input.product.trim()) throw new Error('Please choose or enter the product.')
  if (!(input.qty > 0)) throw new Error('Quantity must be more than 0.')
  if (!(input.unitPrice >= 0)) throw new Error('Please enter a valid unit price.')
  harvestCounter += 1
  const entry: HarvestEntry = {
    id: `h-${harvestCounter}`,
    date: input.date,
    customer: input.customer.trim(),
    product: input.product.trim(),
    qty: input.qty,
    unit: input.unit,
    payment: input.payment,
    amount: Math.round(input.qty * input.unitPrice * 100) / 100,
  }
  harvestStore[input.enterpriseId] = [entry, ...(harvestStore[input.enterpriseId] ?? [])]
  return entry
}