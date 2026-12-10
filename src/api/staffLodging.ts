// MOCK lodging & service units API (FMU > CLRSS). Later, replace the bodies with fetch() calls to your Express API.
import { findCustomer } from '../lib/txn'
import { addTxn, db, save } from '../mocks/staffDb'
import type { LodgingInput, LodgingResult, LodgingUnit, NewLodgingUnitInput } from '../types'

const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms))

// The shared mock database (mocks/staffDb.ts) keeps the units and the records.
const unitsOf = () => db().lodgingUnits
let counter = 0
let statementCounter = 4 // so the first generated statement number looks like SI-261205 (year, month, running number)

// Later: GET /api/staff/fmu/lodging-units?section=clrss
export async function getLodgingUnits(sectionId: string): Promise<LodgingUnit[]> {
  await delay(200)
  return unitsOf().filter((u) => u.sectionId === sectionId)
}

const pad = (n: number) => String(n).padStart(2, '0')
const BILLING_WORD = { salary: 'Unit', tenant: 'Bed', stall: '' } as const

// Later: POST /api/staff/fmu/lodging-units
export async function createLodgingUnit(input: NewLodgingUnitInput): Promise<LodgingUnit> {
  await delay(400)
  const label = input.label.trim()
  if (!input.name.trim()) throw new Error('Please enter the unit / category name.')
  if (!label) throw new Error('Please enter a short pill label.')
  if (unitsOf().some((u) => u.sectionId === input.sectionId && u.label.toLowerCase() === label.toLowerCase())) throw new Error(`There is already a "${label}" pill in this section.`)
  if (!(input.rate >= 0)) throw new Error('Please enter a valid monthly rate.')
  if (!(input.slots >= 1 && input.slots <= 200)) throw new Error('Total units / slots must be between 1 and 200.')
  counter += 1
  const prefix = input.billing === 'salary' ? `${input.name.trim()} ` : input.billing === 'tenant' ? `${BILLING_WORD.tenant} ` : ''
  const created: LodgingUnit = {
    id: `lodging-${counter}`,
    sectionId: input.sectionId,
    label,
    name: input.name.trim(),
    billing: input.billing,
    rate: input.rate,
    slots: Array.from({ length: input.slots }, (_, i) => ({ value: `${prefix}${pad(i + 1)}` })),
  }
  unitsOf().push(created)
  save()
  return created
}

// Later: POST /api/staff/fmu/lodging-records. Payroll deductions go to the payroll queue, vendor billing gets a statement number.
export async function submitLodging(input: LodgingInput): Promise<LodgingResult> {
  await delay(500)
  const unit = unitsOf().find((u) => u.id === input.unitId)
  if (!unit) throw new Error('That unit no longer exists.')
  if (!unit.slots.some((s) => s.value === input.slot)) throw new Error('Please choose a valid unit / slot.')
  if (!(input.months >= 1)) throw new Error('Quantity must be at least 1 month.')
  const d = db()
  const money = (n: number) => `₱${n.toFixed(2)}`
  const months = `${input.months} month${input.months === 1 ? '' : 's'}`
  if (input.kind === 'salary') {
    if (!input.employeeName.trim() || !input.employeeId.trim()) throw new Error('Please enter the employee name and ID number.')
    const total = input.months * input.rate
    const t = addTxn({ unitId: unit.id, customer: input.employeeName.trim(), customerId: findCustomer(d, input.employeeName, input.employeeId)?.id, payment: 'Salary Deduction', amount: total, kind: 'record', details: `${input.slot} / Accommodation`, qty: input.months, lines: [{ label: `${input.slot} · ${months}`, sub: `${months} × ${money(input.rate)} monthly rate`, amount: total }] })
    return { id: t.id, total }
  }
  if (input.kind === 'tenant') {
    if (!input.studentName.trim() || !input.studentId.trim()) throw new Error('Please enter the student name and ID number.')
    const total = input.months * input.amount
    const t = addTxn({ unitId: unit.id, customer: input.studentName.trim(), customerId: findCustomer(d, input.studentName, input.studentId)?.id, payment: input.status === 'Paid' ? 'Cash' : 'Unpaid', amount: total, kind: 'record', details: `${input.slot} · ${months}`, qty: input.months, lines: [{ label: `${input.slot} · ${months}`, sub: `${months} × ${money(input.amount)}`, amount: total }] })
    return { id: t.id, total }
  }
  if (!input.vendor.trim()) throw new Error('Please enter the vendor name.')
  statementCounter += 1
  const now = new Date()
  const reference = input.reference.trim() || `SI-${String(now.getFullYear()).slice(2)}${pad(now.getMonth() + 1)}${pad(statementCounter)}`
  const total = input.months * input.amount
  const t = addTxn({ unitId: unit.id, customer: input.vendor.trim(), customerId: findCustomer(d, input.vendor)?.id, payment: input.channel === 'Billed' ? 'Billed' : input.channel, amount: total, kind: 'record', details: `Stall ${input.slot} / Rental payment`, qty: input.months, reference, lines: [{ label: `Stall ${input.slot} · ${months}`, sub: `${months} × ${money(input.amount)}`, amount: total }] })
  return { id: t.id, total, reference }
}
