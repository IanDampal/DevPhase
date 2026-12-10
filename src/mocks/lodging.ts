import type { LodgingSlot, LodgingUnit } from '../types'

const pad = (n: number) => String(n).padStart(2, '0')
const numbered = (count: number, text: (n: number) => string): LodgingSlot[] => Array.from({ length: count }, (_, i) => ({ value: text(i + 1) }))

// Dormitory beds: rooms 101-104 are the men's dorm, 201-202 the women's dorm, two beds (A, B) each.
const dormSlots: LodgingSlot[] = [101, 102, 103, 104, 201, 202].flatMap((room) =>
  ['A', 'B'].map((bed) => ({ value: `${room} / Bed ${bed}`, note: room < 200 ? "Men's Dorm" : "Women's Dorm" })),
)

// Units (the pills) under the Campus Lodging Residential Services Section.
export const mockLodgingUnits: LodgingUnit[] = [
  { id: 'staff-house', sectionId: 'clrss', label: 'Staff House', name: 'Staff House', billing: 'salary', rate: 1000, slots: numbered(6, (n) => `Staff House ${pad(n)}`) },
  { id: 'dormitory', sectionId: 'clrss', label: 'Dormitory', name: 'Dormitory', billing: 'tenant', rate: 1500, slots: dormSlots },
  { id: 'vendors', sectionId: 'clrss', label: 'Vendors', name: 'Vendor Stalls', billing: 'stall', rate: 3500, slots: numbered(8, pad) },
]
