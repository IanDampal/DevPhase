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
  unit: string // kg, piece, Tray, Bag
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
  unit: 'night' | 'day' | 'hour'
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
export type PaymentType = 'Cash' | 'Salary Deduction'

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

export type NotificationKind = 'restock' | 'announcement' | 'activity'
export type NotificationIcon = 'shirt' | 'fish' | 'megaphone' | 'receipt'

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

// ---- Staff dashboard ----
export interface DashboardStat {
  id: string
  label: string
  value: number
  format: 'peso' | 'count'
  change: number // percent versus the previous period
  trend: number[] // small line shown behind the number
}

export interface SalesPoint {
  day: number
  amount: number
}

export interface ForecastBar {
  id: string
  group: string // product group shown above the bar, e.g. "Uniform/PE"
  period: string // e.g. "Enrollment 2027"
  kind: 'actual' | 'forecast'
  amount: number
}

export interface LowStockRow {
  id: number
  name: string
  size: string
  color: string
  stock: number
  reorderQty: number
  image?: string
}

export interface TopSoldRow {
  rank: number
  name: string
  image: string
  sold: number
}

// Dates are kept as "YYYY-MM-DD" text (what the backend and the database use).
export interface DateRange {
  from: string
  to: string
}

export interface StaffNotification {
  id: number
  title: string
  message: string
  time: string // shown as-is, e.g. "5 min ago"
}

export interface StaffDashboardData {
  stats: DashboardStat[]
  sales: SalesPoint[]
  forecast: ForecastBar[]
  lowStock: LowStockRow[]
  topSold: TopSoldRow[]
}

// ---- Seasonal restock forecast (staff) ----
export interface DemandPoint {
  group: string // product line, e.g. "Uniform/PE"
  actual: number // units sold in the prior season
  forecast: number // units expected in the selected season
}

export interface DemandSeason {
  label: string // e.g. "Enrollment 2027-2028"
  points: DemandPoint[]
}

export interface RestockRecommendation {
  id: number
  name: string
  category: string
  currentStock: number
  predictedDemand: number
  confidence: 'High' | 'Medium' | 'Low'
  confidencePct: number
}

export interface ForecastFilters {
  category: string // "All Categories" or one product line
  enrollmentSeason: string
  palakasanSeason: string
}

export interface RestockForecastData {
  enrollment: DemandSeason
  palakasan: DemandSeason
  recommendations: RestockRecommendation[]
}

// ---- Request stock (staff) ----
export interface RestockItem {
  id: number
  name: string
  subtitle: string // e.g. "Size: L" or "Category: Uniform/PE"
  stock: number
  suggestedQty: number
  image?: string
}

export interface RestockRequestInput {
  itemId: number
  quantity: number
  priority: 'Normal' | 'Urgent'
  deliveryDate: string // "YYYY-MM-DD"
  remarks: string
}

// ---- Staff transaction (POS) ----
export type PaymentMethod = 'Cash' | 'Salary Deduction'
export type WorkflowType = 'pos' | 'logging'

export interface Enterprise {
  id: string
  label: string // short name shown on the tab, e.g. "PANIKA"
  name: string
  workflow: WorkflowType // 'pos' = sells items with a receipt/invoice, 'logging' = only records sales figures
  payments: PaymentMethod[] // payment methods this enterprise accepts
}

export interface PosProduct {
  id: number
  name: string
  price: number
  image: string
  sizes?: string[] // leave out for items without sizes
  sizeStock?: Record<string, number> // units left per size
  stock: number // total units left
}

export interface CartLine {
  key: string // product id + size
  productId: number
  name: string
  image: string
  size?: string
  price: number
  qty: number
  max: number // units left in stock
}

export type BuyerType = 'student-guest' | 'employee'

export interface TransactionInput {
  enterpriseId: string
  items: { productId: number; size?: string; qty: number }[]
  buyerType: BuyerType
  employeeName?: string
  employeeId?: string
  customerName?: string // who bought (walk-in customers can be left blank)
  customerEmail?: string // used to find the registered account and to send the invoice
  paymentMethod: PaymentMethod
  reference?: string // e-payment (GCash) reference number, optional
}

export interface TransactionResult {
  receiptNo: string
  kind: 'Charge Invoice' | 'Official Receipt' | 'Temporary Invoice'
  total: number
}

// ---- Harvest sale logging (Hatchery) ----
export type SimplePayment = 'Cash'
export type HarvestPayment = 'Cash' | 'Credit' // Credit = sold now, paid later

export interface LogProduct {
  id: number
  name: string
  unit: string // default unit, e.g. "kg"
  price: number // default price per unit
}

export interface HarvestEntry {
  id: string
  date: string // "YYYY-MM-DD"
  customer: string
  product: string
  qty: number
  unit: string
  payment?: HarvestPayment // old entries may have no payment recorded
  amount: number
}

export interface HarvestInput {
  enterpriseId: string
  date: string
  customer: string
  product: string
  qty: number
  unit: string
  unitPrice: number
  payment: HarvestPayment
  reference?: string // e-payment (GCash) reference number, optional
}

// ---- Facilities (FMU) ----
export type FacilityType = 'venue' | 'hostel' | 'academic'
export type RateUnit = 'day' | 'night' | 'hour'
export type AvailabilityStatus = 'available' | 'partial' | 'full'

export interface FmuSection {
  id: string
  label: string // short name, e.g. "PVMS"
  name: string // full name shown on the section button
  kind: 'facilities' | 'lodging' // facilities = calendar + booking form, lodging = monthly billing units
}

export interface Facility {
  id: string
  sectionId: string
  label: string // text on the tab
  name: string
  type: FacilityType
  capacity: number // max people
  rate: number // default fee per rate unit
  rateUnit: RateUnit
  rooms: string[] // bookable rooms (a venue usually has just one)
}

export interface Booking {
  id: string
  facilityId: string
  room: string
  customer: string
  checkIn: string // "YYYY-MM-DD"
  checkOut: string
  qty: number // nights, days or hours (depends on the facility's rate unit)
  fee: number
  payment: HarvestPayment // Credit = booked now, paid later
  addOns?: string[] // extra items for the booking, e.g. Chairs
  reference?: string // e-payment (GCash) reference number, optional
}

export type BookingInput = Omit<Booking, 'id'>

export interface NewFacilityInput {
  sectionId: string
  name: string
  label: string
  type: FacilityType
  capacity: number
  rate: number
  rateUnit: RateUnit
}

// ---- Lodging & service units (FMU > CLRSS) ----
export type BillingType = 'salary' | 'tenant' | 'stall'

export interface LodgingSlot {
  value: string // e.g. "Staff House 01", "104 / Bed B", "01"
  note?: string // small text under it, e.g. "Men's Dorm"
}

export interface LodgingUnit {
  id: string
  sectionId: string
  label: string // text on the pill
  name: string
  billing: BillingType // how this unit is billed: payroll deduction, student/tenant rental, or vendor stall billing
  rate: number // default monthly rate
  slots: LodgingSlot[]
}

export interface NewLodgingUnitInput {
  sectionId: string
  name: string
  label: string
  billing: BillingType
  rate: number
  slots: number // how many units / slots to create
}

export type StallChannel = 'Billed' | 'Cash'

export type LodgingInput =
  | { kind: 'salary'; unitId: string; slot: string; employeeName: string; employeeId: string; months: number; rate: number }
  | { kind: 'tenant'; unitId: string; slot: string; studentName: string; studentId: string; months: number; period: string; amount: number; status: 'Paid' | 'Unpaid' }
  | { kind: 'stall'; unitId: string; slot: string; vendor: string; months: number; period: string; amount: number; channel: StallChannel; reference: string; issued: boolean }

export interface LodgingResult {
  id: string
  total: number
  reference?: string // statement number for vendor billing
}

// ---- Inventory (staff) ----
export type InventoryStatus = 'in' | 'low' | 'out'

// One sellable variant (a size / color of a product). It is one row in the inventory table.
export interface InventoryVariant {
  id: number
  hubId: string // the enterprise it belongs to, e.g. "panika"
  name: string
  color: string // "" when the product has no color / variant name
  sku: string
  size?: string
  category: string
  stock: number
  reorderPoint: number // "low stock" at or below this many units
  price: number
  image?: string
}

export interface NewProductInput {
  hubId: string
  name: string
  color: string
  sku: string
  size?: string
  stock: number
  reorderPoint: number
  price: number
  image?: string // data URL of the uploaded photo (the real backend would store the uploaded file instead)
}

export type AdjustType = 'in' | 'out' | 'set'

export interface StockAdjustInput {
  variantId: number
  type: AdjustType // in = add units, out = remove units (sold / damaged), set = replace with an exact count
  qty: number
  reorderPoint: number
  price: number
  reason: string
  delivery?: StockDeliveryInput // the supplier receipt, for stock-in
}

// The supplier delivery behind a stock-in.
export interface StockDeliveryInput {
  supplier: string
  receiptNo: string
  orderDate: string // YYYY-MM-DD
  receivedDate: string // YYYY-MM-DD
}

export interface StockDelivery extends StockDeliveryInput {
  id: number
  variantId: number
  qty: number
  leadDays: number // days from order to delivery
  at: string // ISO date-time it was recorded
}

// A restock request that was sent and is still waiting for the delivery.
export interface RestockRequestRecord extends RestockRequestInput {
  at: string // ISO date-time
}

// ---- Hatchery inventory (staff) ----
export type HatcheryUnit = 'kg' | 'Tray' | 'Bag'
export type HatcheryStatus = 'available' | 'limited' | 'sold-out'

export interface HatcheryItem {
  id: number
  name: string
  code: string // batch / item code, e.g. "FT-261-01"
  category: string // Fresh Harvest, Fingerlings, Eggs or Feeds
  unit: HatcheryUnit
  stock: number // units available to sell
  price: number
  limitedAt: number // "Limited" at or below this many units
}

export interface NewHatcheryItemInput {
  name: string
  code: string
  category: string
  unit: HatcheryUnit
  stock: number
  price: number
}

export interface HarvestAnnouncement {
  id: number
  itemId: number
  itemName: string
  date: string // scheduled harvest date, "YYYY-MM-DD"
  yieldQty: number
  yieldUnit: HatcheryUnit
  note: string
  postedAt?: string // ISO date-time the announcement was posted (customers see it as a notification)
}

export interface AnnouncementInput {
  itemId: number
  date: string
  yieldQty: number
  yieldUnit: HatcheryUnit
  note: string
}

// ---- Transaction history (staff) ----
// 'Billed' (statement issued, not paid yet) and 'Unpaid' (dormitory) are shown in History but are not collected money.
export type HistoryPayment = PaymentMethod | 'Billed' | 'Unpaid'
export type HistoryKind = 'receipt' | 'record' // receipt = a sale with a receipt / statement, record = a logged figure

export interface HistoryLine {
  label: string // e.g. "Varsity Jacket"
  sub: string // e.g. "Multicolor · L · ×1"
  amount: number
}

export interface HistoryTransaction {
  id: string // R-0038 for receipts, H-2612-05 for hatchery harvest logs
  at: string // "YYYY-MM-DDTHH:mm" (local time)
  group: 'EESU' | 'FMU'
  unitId: string // panika, hatchery, hostel, staff-house, dormitory, vendors...
  unitName: string // shown in the table, e.g. "Panika Hub"
  details: string // "Varsity Jacket / Multicolor L"
  customer: string
  payment: HistoryPayment
  amount: number
  staff: string
  kind: HistoryKind
  statusLabel: string // Paid, Recorded, Queued...
  statusTone: 'green' | 'amber'
  breakdownTitle: string // "Items purchased", "Harvest breakdown"...
  lines: HistoryLine[]
  discount: number
  reference?: string // payment reference number (e.g. GCash/e-payment) or charge invoice number
}

export interface HistoryUnit {
  group: 'EESU' | 'FMU'
  id: string
  name: string // full name, used in the table
  label: string // short name, used in the dropdown
  section?: string // FMU units are grouped by section (PVMS / CLRSS)
}

// ---- Customer directory (staff) ----
export type CustomerType = 'Student' | 'University Employee' | 'External / Vendor'
export type CustomerUnit = 'Panika' | 'Hatchery' | 'Hostel' | 'Dormitory' | 'Staff House' | 'Vendors'
export type PurchaseTag = 'Purchase' | 'Coupon event' | 'Award'

export interface StaffCustomer {
  id: string // CUS-001248
  name: string
  type: CustomerType
  idNumber: string // student or employee ID
  email: string
  mobile: string
  status: 'Active' | 'Inactive'
  registeredAt: string // YYYY-MM-DD
  verification?: AccountVerification // missing = Registered
  // worked out from the purchases, not stored:
  igpUnit: CustomerUnit | '' // the unit they buy from most
  purchases: number
  lastPurchase: string // "YYYY-MM-DDTHH:mm" or ''
  totalSpent: number
}

export interface CustomerPurchase {
  id: string // TXN-008642
  at: string // "YYYY-MM-DDTHH:mm"
  unit: CustomerUnit
  items: string
  qty: number
  payment: PaymentMethod
  amount: number
  tag: PurchaseTag
}

export interface NewCustomerInput {
  name: string
  type: CustomerType
  idNumber: string
  email: string
  mobile: string
}

export interface CustomerProfile {
  customer: StaffCustomer
  purchases: CustomerPurchase[] // newest first
  redeemedYears: number[] // years whose yearly coupon was already redeemed
}

export interface CustomerStats {
  registered: number
  newRecently: number
  active: number
  purchases: number
  spend: number
}

// ---- Reports (staff) ----
export type ReportKind = 'daily' | 'monthly' | 'quarterly'

export interface CollectionRow {
  unitId: string
  unitName: string
  group: 'EESU' | 'FMU'
  transactions: number
  cash: number
  salary: number // Salary Deduction
  total: number
}

// ---- Staff account page ----
export interface LoginActivity {
  at: string // "YYYY-MM-DDTHH:mm"
  current: boolean // true for the session being used right now
}

// ---- Admin executive dashboard ----
export interface MaintenanceItem {
  id: number
  unitId: string // hostel, avr...
  label: string // "Hostel Room 102"
  note: string // "Scheduled Maintenance"
}

export interface MonthlyRevenue {
  key: string // "2026-11"
  label: string // "Nov"
  eesu: number
  fmu: number
}

export type UpdateTone = 'red' | 'orange' | 'yellow' | 'green'

export interface OperationalUpdate {
  id: string
  title: string
  chip: string
  tone: UpdateTone
  note?: string // "5 left"
  to: string // page the update opens
}

export interface ExecutiveDashboard {
  monthLabel: string // "November 2026"
  partial: boolean // true when the month is still running
  revenue: number
  revenueChange: number // % compared with the same part of last month
  transactions: number
  alerts: { total: number; lowStock: number; maintenance: number }
  couponQualified: number
  monthly: MonthlyRevenue[] // 6 months ending with the chosen month
  updates: OperationalUpdate[]
}

// ---- Admin analytics ----
export type AnalyticsScope = 'all' | 'eesu' | 'fmu'
export type AnalyticsGrain = 'daily' | 'weekly' | 'monthly'

export interface AnalyticsSeries {
  key: string
  name: string
}

export interface AnalyticsPayment {
  method: 'Cash' | 'Salary Deduction'
  amount: number
  share: number // %
}

export interface AnalyticsUnitRow {
  id: string
  name: string // "EESU (Panika-Hub)"
  revenue: number
  transactions: number
  average: number
  share: number // % of the shown total
}

export interface AnalyticsReport {
  monthLabel: string // "December 2026"
  partial: boolean
  revenue: number
  revenueChange: number
  average: number
  averageChange: number
  transactions: number
  peak: { label: string; share: number } | null
  top: { name: string; revenue: number; share: number } | null
  series: AnalyticsSeries[]
  trend: Array<Record<string, number | string>> // { label, <series key>: amount }
  trendNote: string // "Weekly consolidated revenue · December 2026"
  payments: AnalyticsPayment[]
  units: AnalyticsUnitRow[]
}

// ---- Admin inventory ----
export type StockLevel = 'healthy' | 'low' | 'out' | 'overstock'

export interface AdminInventoryItem {
  id: string // "p-12" (Panika variant) or "h-3" (hatchery item)
  name: string
  sku: string
  unitId: 'panika' | 'hatchery'
  unitLabel: string // "Panika-Hub" | "Hatchery"
  onHand: number
  onHandText: string // "2 pieces", "1 kg"
  reorderText: string // "10 pieces" or "N/A"
  restockText: string // "+8 pieces", "N/A" or "—"
  level: StockLevel
  value: number // on hand x price
}

export interface SeasonGroup {
  name: string // "Enrollment"
  actual: number
  forecast: number
}

export interface AdminInventoryData {
  items: AdminInventoryItem[]
  season: string // "2027-2028"
  seasonGroups: SeasonGroup[]
  restockUnits: number // units to prepare for the next restock cycle
  restockDemandPct: number
  forecastAccuracy: number // %
}

// ---- Admin forecast ----
export type ForecastScope = 'all' | 'eesu' | 'fmu'
export type ForecastStatus = 'critical' | 'prep' | 'sufficient'

export interface AdminForecastRow {
  id: string
  name: string
  unitId: string // enterprise id ("panika", "hatchery") or facility id ("hostel", "avr"...)
  unitLabel: string // "Panika Hub", "Hatchery", "Hostel"
  scope: 'eesu' | 'fmu'
  stockText: string // "3 sets", "9 available"
  demandText: string // "80 units"
  restockText: string // "Order +80 sets", "Prep +3 rooms" or "No restock needed"
  restockQty: number // units to order (0 for facilities and sufficient items)
  orderBy: string // "Dec 10" or ""
  status: ForecastStatus
  severity: number // 0 = most urgent, used for sorting
}

export interface AdminForecastData {
  seasonName: string // "2nd Sem Enrollment & Intramurals"
  seasonRange: string // "Dec 2026 – Feb 2027"
  rows: AdminForecastRow[]
  peak: { name: string; pct: number } | null
  facilityBookedPct: number
}

// ---- Admin staff accounts ----
export type StaffAccountRole = 'Director' | 'Unit Manager' | 'Staff'
export type StaffAccountStatus = 'Active' | 'Inactive'

export interface StaffAccount {
  id: number
  name: string
  email: string
  role: StaffAccountRole
  area: string // assigned unit, e.g. "Panika-Hub"
  status: StaffAccountStatus
  lastLogin: string // "YYYY-MM-DDTHH:mm", "" when the person never signed in
}

export interface StaffAccountInput {
  name: string
  email: string
  role: StaffAccountRole
  area: string
  status: StaffAccountStatus
}

// ---- Admin reports ----
export interface ReportUnitRow {
  id: string
  name: string // "Panika-Hub"
  group: 'EESU' | 'FMU'
  transactions: number
  revenue: number // collected money this month
  expenses: number // operating costs this month
  prevRevenue: number // same days of last month
  prevTransactions: number
  payments: Record<'Cash' | 'Salary Deduction', number>
  day: { turnover: number; transactions: number; uncollected: number; hasSales: boolean; allCollected: boolean }
}

export interface ConsolidatedReport {
  monthLabel: string // "December 2026"
  dayLabel: string // "December 5, 2026": the day shown in the daily turnover summary
  units: ReportUnitRow[]
}

// ---- Admin audit log ----
export type AuditAction = 'Created' | 'Updated' | 'Deleted' | 'Exported' | 'Signed in'
export type AuditRole = 'Admin' | 'Director' | 'Manager' | 'Staff'

export interface AuditEntry {
  id: string
  at: string // "YYYY-MM-DDTHH:mm"
  user: string // "Maria Santos"
  username: string // "m.santos"
  role: AuditRole
  action: AuditAction
  module: string // Inventory, Transactions, Reports, Bookings, Staff Accounts, Authentication...
  recordId: string // "INV-2026-0842"
  details: string
}

// ---- Customer accounts (admin) ----
export type AccountVerification = 'Registered' | 'Pending'

export interface AdminAccountRow {
  id: string // ACC-001248
  name: string
  email: string
  type: CustomerType
  verification: AccountVerification
  orders: number
  registeredAt: string // YYYY-MM-DD
  yearSpent: number // spend in the current year
  qualified: boolean // reached the yearly coupon threshold
  claimed: boolean // yearly coupon already claimed
}

export interface AdminAccountOrder {
  id: string
  title: string
  unit: string
  at: string
  amount: number
}

export interface AdminAccountProfile {
  account: AdminAccountRow
  year: number
  threshold: number
  orders: AdminAccountOrder[] // newest first
  totalOrders: number
}

export interface AdminAccountUpdate {
  name: string
  email: string
  type: CustomerType
  claimed: boolean
}