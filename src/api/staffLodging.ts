// MOCK lodging & service units API (FMU > CLRSS). Later, replace the bodies with fetch() calls to your Express API.
import { mockLodgingUnits } from '../mocks/lodging'
import type { LodgingInput, LodgingResult, LodgingUnit, NewLodgingUnitInput } from '../types'

const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms))

const units: LodgingUnit[] = [...mockLodgingUnits]
let counter = 0
let statementCounter = 4 // so the first generated statement number looks like SI-261205 (year, month, running number)

// Later: GET /api/staff/fmu/lodging-units?section=clrss
export async function getLodgingUnits(sectionId: string): Promise<LodgingUnit[]> {
  await delay(200)
  return units.filter((u) => u.sectionId === sectionId)
}

const pad = (n: number) => String(n).padStart(2, '0')
const BILLING_WORD = { salary: 'Unit', tenant: 'Bed', stall: '' } as const

// Later: POST /api/staff/fmu/lodging-units
export async function createLodgingUnit(input: NewLodgingUnitInput): Promise<LodgingUnit> {
  await delay(400)
  const label = input.label.trim()
  if (!input.name.trim()) throw new Error('Please enter the unit / category name.')
  if (!label) throw new Error('Please enter a short pill label.')
  if (units.some((u) => u.sectionId === input.sectionId && u.label.toLowerCase() === label.toLowerCase())) throw new Error(`There is already a "${label}" pill in this section.`)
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
  units.push(created)
  return created
}

// Later: POST /api/staff/fmu/lodging-records. Payroll deductions go to the payroll queue, vendor billing gets a statement number.
export async function submitLodging(input: LodgingInput): Promise<LodgingResult> {
  await delay(500)
  const unit = units.find((u) => u.id === input.unitId)
  if (!unit) throw new Error('That unit no longer exists.')
  if (!unit.slots.some((s) => s.value === input.slot)) throw new Error('Please choose a valid unit / slot.')
  if (!(input.months >= 1)) throw new Error('Quantity must be at least 1 month.')
  counter += 1
  const id = `LR-${String(counter).padStart(4, '0')}`
  if (input.kind === 'salary') {
    if (!input.employeeName.trim() || !input.employeeId.trim()) throw new Error('Please enter the employee name and ID number.')
    return { id, total: input.months * input.rate }
  }
  if (input.kind === 'tenant') {
    if (!input.studentName.trim() || !input.studentId.trim()) throw new Error('Please enter the student name and ID number.')
    return { id, total: input.months * input.amount }
  }
  if (!input.vendor.trim()) throw new Error('Please enter the vendor name.')
  statementCounter += 1
  const now = new Date()
  const reference = input.reference.trim() || `SI-${String(now.getFullYear()).slice(2)}${pad(now.getMonth() + 1)}${pad(statementCounter)}`
  return { id, total: input.months * input.amount, reference }
}