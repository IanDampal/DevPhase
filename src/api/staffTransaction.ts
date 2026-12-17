// MOCK transaction (POS) API. Later, replace the bodies with fetch() calls to your Express API.
import { findCustomer } from '../lib/txn'
import { addTxn, db, save } from '../mocks/staffDb'
import type { Txn, TxnLine } from '../mocks/staffDb'
import { mockEnterprises } from '../mocks/transactions'
import type { Enterprise, HarvestEntry, HarvestInput, InventoryVariant, LogProduct, PaymentMethod, PosProduct, TransactionInput, TransactionResult, WorkflowType } from '../types'

const delay = (ms = 350) => new Promise((r) => setTimeout(r, ms))
const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL']

// Later: GET /api/staff/enterprises
export async function getEnterprises(): Promise<Enterprise[]> {
  await delay(250)
  return mockEnterprises
}

// The POS sells the Panika inventory: every product + color is one tile, its sizes are the inventory variants.
interface PosGroup {
  id: number
  key: string
  name: string
  color: string
  variants: InventoryVariant[]
}
function posGroups(enterpriseId: string): PosGroup[] {
  const groups: PosGroup[] = []
  for (const v of db().inventory.filter((x) => x.hubId === enterpriseId)) {
    const key = `${v.name}|${v.color}`
    let g = groups.find((x) => x.key === key)
    if (!g) {
      g = { id: groups.length + 1, key, name: v.name, color: v.color, variants: [] }
      groups.push(g)
    }
    g.variants.push(v)
  }
  return groups
}

// Later: GET /api/staff/enterprises/:id/products
export async function getPosProducts(enterpriseId: string): Promise<PosProduct[]> {
  await delay(200)
  return posGroups(enterpriseId).map((g): PosProduct => {
    const sized = g.variants.filter((v) => v.size)
    const sizes = SIZES.filter((z) => sized.some((v) => v.size === z)).concat(sized.map((v) => v.size as string).filter((z) => !SIZES.includes(z)))
    return {
      id: g.id,
      name: g.color ? `${g.name} · ${g.color}` : g.name,
      price: g.variants[0].price,
      image: g.variants[0].image ?? '',
      sizes: sizes.length ? sizes : undefined,
      sizeStock: sizes.length ? Object.fromEntries(sizes.map((z) => [z, g.variants.find((v) => v.size === z)?.stock ?? 0])) : undefined,
      stock: g.variants.reduce((a, v) => a + v.stock, 0),
    }
  })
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

// Later: POST /api/staff/transactions. The backend checks stock, saves the sale, takes it out of inventory and numbers the receipt.
export async function submitTransaction(input: TransactionInput): Promise<TransactionResult> {
  await delay(500)
  if (input.items.length === 0) throw new Error('Add at least one item first.')
  const d = db()
  const groups = posGroups(input.enterpriseId)
  const need = new Map<InventoryVariant, number>()
  const lines: TxnLine[] = []
  const descs: string[] = []
  for (const item of input.items) {
    const g = groups.find((x) => x.id === item.productId)
    if (!g) throw new Error('One of the items no longer exists.')
    const v = g.variants.find((x) => (x.size ?? '') === (item.size ?? ''))
    if (!v) throw new Error(`Please choose a size for ${g.name}.`)
    need.set(v, (need.get(v) ?? 0) + item.qty)
    descs.push(`${g.name} / ${[g.color, v.size].filter(Boolean).join(' ')}`.trim())
    lines.push({ label: g.name, sub: `${g.color ? `${g.color} · ` : ''}${v.size ? `${v.size} · ` : ''}×${item.qty}`, amount: v.price * item.qty, key: g.key, qty: item.qty })
  }
  for (const [v, qty] of need) {
    if (qty > v.stock) throw new Error(`Only ${v.stock} left of ${[v.name, v.color, v.size].filter(Boolean).join(' · ')}.`)
  }
  for (const [v, qty] of need) v.stock -= qty
  const total = lines.reduce((s, l) => s + l.amount, 0)
  const typedName = (input.customerName ?? input.employeeName ?? '').trim()
  const email = input.customerEmail?.trim().toLowerCase()
  const who = findCustomer(d, typedName, input.employeeId) ?? (email ? d.customers.find((c) => c.email.toLowerCase() === email) : undefined)
  const t = addTxn({
    unitId: input.enterpriseId,
    customer: typedName || who?.name || '',
    customerId: who?.id,
    payment: input.paymentMethod,
    reference: input.paymentMethod === 'Salary Deduction' ? undefined : input.reference?.trim() || undefined,
    amount: total,
    kind: 'receipt',
    details: lines.length === 1 ? descs[0] : `${descs[0]} +${lines.length - 1} more`,
    qty: lines.reduce((s, l) => s + (l.qty ?? 0), 0),
    lines,
  })
  save()
  return { receiptNo: t.id, kind: input.paymentMethod === 'Salary Deduction' ? 'Charge Invoice' : 'Temporary Invoice', total }
}

// ---- Sales figure logging (Hatchery) ----

// Later: GET /api/staff/enterprises/:id/log-products
export async function getLogProducts(enterpriseId: string): Promise<LogProduct[]> {
  await delay(150)
  if (enterpriseId !== 'hatchery') return []
  return db().hatchery.map((i) => ({ id: i.id, name: i.name, unit: i.unit, price: i.price }))
}

const toEntry = (t: Txn): HarvestEntry => ({ id: t.id, date: t.at.slice(0, 10), customer: t.customer, product: t.lines[0]?.label.split(' · ')[0] ?? t.details, qty: t.qty, unit: t.unit ?? 'kg', payment: t.payment === 'Cash' ? 'Cash' : t.payment === 'Unpaid' ? 'Credit' : undefined, amount: t.amount })

// Later: GET /api/staff/enterprises/:id/harvests?month=YYYY-MM
export async function getHarvestEntries(enterpriseId: string): Promise<HarvestEntry[]> {
  await delay(200)
  return db()
    .txns.filter((t) => t.unitId === enterpriseId && t.kind === 'record')
    .sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0))
    .map(toEntry)
}

// Later: POST /api/staff/enterprises/:id/harvests. Figures only: no receipt or invoice is issued. The backend also takes the quantity out of the stock.
export async function submitHarvest(input: HarvestInput): Promise<HarvestEntry> {
  await delay(400)
  const d = db()
  const product = input.product.trim()
  if (!product) throw new Error('Please choose or enter the product.')
  if (!(input.qty > 0)) throw new Error('Quantity must be more than 0.')
  if (!(input.unitPrice >= 0)) throw new Error('Please enter a valid unit price.')
  const stocked = input.enterpriseId === 'hatchery' ? d.hatchery.find((i) => i.name.toLowerCase() === product.toLowerCase()) : undefined
  if (stocked) {
    if (stocked.unit !== input.unit) throw new Error(`${stocked.name} is stocked in ${stocked.unit}, so please sell it in ${stocked.unit}.`)
    if (input.qty > stocked.stock) throw new Error(`Only ${stocked.stock} ${stocked.unit} of ${stocked.name} left in stock.`)
    stocked.stock -= input.qty
  }
  const amount = Math.round(input.qty * input.unitPrice * 100) / 100
  const who = findCustomer(d, input.customer)
  const t = addTxn({
    at: `${input.date}T${new Date().toTimeString().slice(0, 5)}`,
    unitId: input.enterpriseId,
    customer: input.customer.trim(),
    customerId: who?.id,
    payment: input.payment === 'Credit' ? 'Unpaid' : 'Cash',
    reference: input.payment === 'Cash' ? input.reference?.trim() || undefined : undefined,
    amount,
    kind: 'record',
    details: `${product} · ${input.qty} ${input.unit}`,
    qty: input.qty,
    unit: input.unit,
    lines: [{ label: `${product} · ${input.qty} ${input.unit}`, sub: `${input.qty} ${input.unit} × ₱${input.unitPrice.toFixed(2)} / ${input.unit}`, amount }],
  })
  save()
  return toEntry(t)
}