export type ProductCategory = 'panika' | 'hatchery' | 'hostel'

export interface ProductColor {
  name: string // e.g. "Royal / Gold"
  hex: string // swatch color
  stock: number[] // units left per size, in the same order as Product.sizes
}

export interface Product {
  id: number
  name: string
  price: number
  image: string // main picture (used on the catalog card)
  images: string[] // pictures shown on the details page
  category: ProductCategory
  sizes: string[]
  colors: ProductColor[]
  stock: number // total across all sizes and colors
  fromPrice?: boolean // price differs by item: show "From ₱250.00"
  tags: string[] // extra search words
  note?: string
}

export type HarvestStatus = 'available' | 'limited' | 'in_production'

export interface Harvest {
  id: number
  name: string
  status: HarvestStatus
  batchCode: string
  harvestedAt: string | null // ISO date, null while still in production
  note?: string // e.g. "For pond stocking", "Still in production"
  price: number | null // null = not announced yet
  unit: 'kg' | 'piece'
  quantity: number | null // amount ready or remaining
}

export interface HarvestFeed {
  updatedAt: string // ISO date-time
  harvests: Harvest[]
}

export type SpaceKind = 'hostel' | 'training' | 'event'

export interface Space {
  id: number
  name: string
  kind: SpaceKind
  detail: string // e.g. "Hostel · Air-conditioned"
  capacity: string // e.g. "2 guests", "60 pax"
  price: number
  unit: 'night' | 'day'
  units: number // how many of this room/space exist
  hours?: string // for day-rate spaces
}

export type DayStatus = 'available' | 'partial' | 'booked'

// "2026-11-20" -> { [spaceId]: number of units booked that day }
export type MonthAvailability = Record<string, Record<number, number>>

// One saved item = one product in one size and color.
export interface FavoriteItem {
  productId: number
  size: string
  color: string
}

export type StatusTone = 'green' | 'amber' | 'red' | 'gray'

export interface SearchResult {
  key: string
  category: ProductCategory
  title: string
  priceText: string
  status: { label: string; tone: StatusTone }
  image?: string // products have a picture; harvests and rooms do not
  to: string
}

export interface SessionUser {
  name: string
  email: string
  role: 'customer' | 'staff' | 'admin'
  mobile?: string
}

export type ReceiptUnit = 'panika' | 'hatchery'
export type PaymentType = 'Cash' | 'GCash' | 'Salary Deduction'

export interface ReceiptLine {
  qty: number
  unit?: string // e.g. "kg" for hatchery items
  name: string
  amount: number
}

export interface Receipt {
  id: number
  code: string // e.g. PN-2026-1142
  unit: ReceiptUnit
  date: string // ISO date-time
  payment: PaymentType
  lines: ReceiptLine[]
  total: number
}

export type NotificationKind = 'restock' | 'announcement'
export type NotificationIcon = 'shirt' | 'fish' | 'megaphone'

export interface AppNotification {
  id: string
  kind: NotificationKind
  icon: NotificationIcon
  tone: 'gold' | 'blue' // color of the icon tile
  title: string
  body: string
  createdAt: string // ISO date-time
  to: string // where tapping it goes
  read?: boolean // already read when it arrives (later: stored per account in the database)
}