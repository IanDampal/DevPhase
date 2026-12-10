import { toISO } from '../lib/dateRange'
import { addDays } from '../lib/staffFormat'
import type { CustomerType, StaffCustomer } from '../types'

const today = toISO(new Date())

// What is stored for a customer. Purchases, spend and favourite unit are worked out from the transactions.
export type CustomerSeed = Omit<StaffCustomer, 'igpUnit' | 'purchases' | 'lastPurchase' | 'totalSpent'>

const person = (n: number, name: string, type: CustomerType, idNumber: string, status: 'Active' | 'Inactive', daysAgo: number): CustomerSeed => ({
  id: `CUS-${String(n).padStart(6, '0')}`,
  name,
  type,
  idNumber,
  email: `${name.toLowerCase().replace(/[^a-z]+/g, '.')}@email.com`,
  mobile: `09${String(170000000 + n * 7351).slice(0, 9)}`.replace(/(\d{4})(\d{3})(\d{4})/, '$1 $2 $3'),
  status,
  registeredAt: addDays(today, -daysAgo),
})

// Accounts whose e-mail is not verified yet.
const PENDING = new Set(['CUS-001236', 'CUS-001235'])

// The demo customer login used on the sign-in page.
const EMAIL: Record<string, string> = { 'CUS-001267': 'juan.delacruz@msun.edu.ph' }

export const mockCustomers: CustomerSeed[] = [
  person(1248, 'Maria Santos', 'University Employee', 'EMP-00412', 'Active', 400),
  person(1267, 'Juan Dela Cruz', 'Student', '2024-01267', 'Active', 12),
  person(1246, 'Ana Reyes', 'Student', '2023-01246', 'Active', 300),
  person(1245, 'Carlo Mendoza', 'Student', '2025-01245', 'Active', 250),
  person(1244, 'Patricia Lim', 'University Employee', 'EMP-00287', 'Active', 520),
  person(1243, 'Mark Villanueva', 'External / Vendor', 'VEN-0143', 'Active', 480),
  person(1242, 'Rosa Flores', 'External / Vendor', 'VEN-0107', 'Active', 600),
  person(1241, 'Dina Ramos', 'Student', '2022-01241', 'Inactive', 700),
  person(1240, 'Hector Salazar', 'University Employee', 'EMP-00198', 'Active', 650),
  person(1239, 'Elena Dela Cruz', 'University Employee', 'EMP-00356', 'Active', 330),
  person(1238, 'Paolo Garcia', 'Student', '2024-01238', 'Active', 40),
  person(1237, 'Sam Villanueva', 'Student', '2021-01237', 'Inactive', 900),
  person(1236, 'Lara Gomez', 'Student', '2025-01236', 'Active', 20),
  person(1235, 'Ben Torres', 'External / Vendor', 'VEN-0121', 'Active', 150),
  person(1250, 'Sofia Navarro', 'Student', '2024-01250', 'Active', 90),
  person(1251, 'Miguel Aquino', 'Student', '2023-01251', 'Active', 210),
  person(1252, 'Hannah Cortez', 'University Employee', 'EMP-00433', 'Active', 380),
  person(1253, 'Diego Castillo', 'Student', '2025-01253', 'Active', 60),
  person(1254, 'Bianca Pascual', 'Student', '2022-01254', 'Inactive', 640),
  person(1255, 'Noel Santiago', 'University Employee', 'EMP-00251', 'Active', 450),
  person(1256, 'Grace Domingo', 'University Employee', 'EMP-00309', 'Active', 270),
  person(1257, 'Enzo Fernandez', 'Student', '2024-01257', 'Active', 130),
  person(1258, 'Liza Bautista', 'External / Vendor', 'VEN-0165', 'Active', 330),
  person(1259, 'Jerome Soriano', 'Student', '2023-01259', 'Inactive', 580),
  person(1260, 'Clara Ramirez', 'Student', '2025-01260', 'Active', 35),
  person(1261, 'Victor Mercado', 'University Employee', 'EMP-00377', 'Active', 500),
].map((c) => ({ ...c, email: EMAIL[c.id] ?? c.email, ...(PENDING.has(c.id) ? { verification: 'Pending' as const } : {}) }))

// The unit each sample customer buys from most (used only to make the sample transactions believable).
export const HOME_UNIT: Record<string, string> = {
  'CUS-001267': 'hatchery',
  'CUS-001246': 'hostel',
  'CUS-001245': 'dormitory',
  'CUS-001244': 'staff-house',
  'CUS-001243': 'vendors',
  'CUS-001242': 'vendors',
  'CUS-001240': 'staff-house',
  'CUS-001239': 'staff-house',
  'CUS-001238': 'panika',
  'CUS-001236': 'hatchery',
  'CUS-001235': 'hatchery',
  'CUS-001250': 'panika',
  'CUS-001251': 'dormitory',
  'CUS-001252': 'staff-house',
  'CUS-001253': 'panika',
  'CUS-001255': 'staff-house',
  'CUS-001256': 'hatchery',
  'CUS-001257': 'hostel',
  'CUS-001258': 'vendors',
  'CUS-001260': 'hatchery',
  'CUS-001261': 'staff-house',
}
