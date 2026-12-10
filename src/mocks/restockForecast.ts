import type { RestockRecommendation } from '../types'

export const ALL_CATEGORIES = 'All Categories'
export const CATEGORIES = ['Uniform/PE', 'Jacket/Hoodie', 'Lanyards', 'Hatchery Harvest']
export const ENROLLMENT_SEASONS = ['Enrollment 2027-2028', 'Enrollment 2026-2027']
export const PALAKASAN_SEASONS = ['Palakasan 2027-2028', 'Palakasan 2026-2027']

// Sample numbers. The real ones will come from the forecasting model on the backend.
export const mockEnrollment = [
  { group: 'Uniform/PE', actual: 780, forecast: 900 },
  { group: 'Jacket/Hoodie', actual: 260, forecast: 320 },
  { group: 'Lanyards', actual: 440, forecast: 760 },
  { group: 'Hatchery Harvest', actual: 140, forecast: 160 },
]

export const mockPalakasan = [
  { group: 'Uniform/PE', actual: 240, forecast: 340 },
  { group: 'Jacket/Hoodie', actual: 420, forecast: 720 },
  { group: 'Lanyards', actual: 440, forecast: 480 },
  { group: 'Hatchery Harvest', actual: 220, forecast: 260 },
]

export const mockRecommendations: RestockRecommendation[] = [
  { id: 101, name: 'Uniform / PE set', category: 'Uniform/PE', currentStock: 180, predictedDemand: 1200, confidence: 'High', confidencePct: 93 },
  { id: 102, name: 'Varsity jacket / hoodie', category: 'Jacket/Hoodie', currentStock: 120, predictedDemand: 1040, confidence: 'High', confidencePct: 92 },
  { id: 103, name: 'University lanyard', category: 'Lanyards', currentStock: 240, predictedDemand: 1320, confidence: 'High', confidencePct: 91 },
  { id: 104, name: 'Hatchery harvest pack', category: 'Hatchery Harvest', currentStock: 80, predictedDemand: 440, confidence: 'Medium', confidencePct: 84 },
]
