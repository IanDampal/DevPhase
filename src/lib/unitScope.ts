export type UnitScope = 'all' | 'eesu' | 'fmu'

export const SCOPES: { id: UnitScope; label: string; title: string }[] = [
  { id: 'all', label: 'All', title: 'ALL UNITS' },
  { id: 'eesu', label: 'EESU', title: 'ECONOMIC ENTERPRISE AND SERVICES UNIT' },
  { id: 'fmu', label: 'FMU', title: 'FACILITIES MANAGEMENT UNIT' },
]
