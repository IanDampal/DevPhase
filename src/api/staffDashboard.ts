// MOCK staff dashboard. Later, replace the bodies with fetch() calls to your Express API,
// e.g. GET /api/staff/dashboard?from=2026-11&to=2026-12
import { mockStaffDashboard, mockStaffNotifications } from '../mocks/staffDashboard'
import { ALL_CATEGORIES, mockEnrollment, mockPalakasan, mockRecommendations } from '../mocks/restockForecast'
import type { DateRange, ForecastFilters, RestockForecastData, RestockRequestInput, StaffDashboardData, StaffNotification } from '../types'

const delay = (ms = 350) => new Promise((r) => setTimeout(r, ms))

export async function getStaffDashboard(range: DateRange): Promise<StaffDashboardData> {
  await delay()
  void range // the sample data is the same for every date range
  return mockStaffDashboard
}

// Staff asks for more stock of an item. Later: POST /api/staff/restock-requests
export async function submitRestockRequest(input: RestockRequestInput): Promise<void> {
  await delay(500)
  if (input.quantity < 1) throw new Error('Quantity must be at least 1.')
  void input
}

// Later: GET /api/staff/notifications. Which ones are unread will come from the database too.
export async function getStaffNotifications(): Promise<{ items: StaffNotification[]; unreadIds: number[] }> {
  await delay(250)
  return { items: mockStaffNotifications, unreadIds: [1] }
}

// Later: POST /api/staff/notifications/read
export async function markStaffNotificationsRead(ids: number[]): Promise<void> {
  await delay(200)
  void ids
}

// Later: GET /api/staff/forecast?category=...&enrollment=...&palakasan=...
export async function getRestockForecast(filters: ForecastFilters): Promise<RestockForecastData> {
  await delay()
  const keep = (category: string) => filters.category === ALL_CATEGORIES || category === filters.category
  return {
    enrollment: { label: filters.enrollmentSeason, points: mockEnrollment.filter((p) => keep(p.group)) },
    palakasan: { label: filters.palakasanSeason, points: mockPalakasan.filter((p) => keep(p.group)) },
    recommendations: mockRecommendations.filter((r) => keep(r.category)),
  }
}