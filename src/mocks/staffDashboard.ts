import prod1 from '../assets/Prod1.png'
import prod2 from '../assets/Prod2.png'
import prod3 from '../assets/Prod3.png'
import type { StaffDashboardData, StaffNotification } from '../types'

// Sample numbers for the staff dashboard. The real numbers will come from the database.
export const mockStaffDashboard: StaffDashboardData = {
  stats: [
    { id: 'revenue', label: 'Net Revenue', value: 25000, format: 'peso', change: 12.3, trend: [3, 4, 3.6, 5, 4.4, 6, 5.5, 7, 6.2, 8, 9, 10] },
    { id: 'transactions', label: 'Total In-Store Transaction', value: 900, format: 'count', change: 9, trend: [4, 5, 4.5, 4, 6, 5.5, 7, 6.5, 6, 8, 8.5, 10] },
    { id: 'avg', label: 'Avg. Transaction Value', value: 457, format: 'peso', change: 10.2, trend: [3, 3.5, 5, 4, 5.5, 5, 6.5, 6, 8, 7, 9, 10] },
    { id: 'coupon', label: 'Coupon Eligible Customers', value: 20, format: 'count', change: 6.5, trend: [3, 4, 5, 4.5, 6, 5, 6.8, 6, 7.5, 7, 8.6, 10] },
  ],
  sales: [
    2600, 3400, 4200, 5100, 4800, 6000, 6900, 7800, 8200, 9300, 9800, 10600, 11800, 12300, 13200, 15200, 11800, 12200, 11000, 10400,
    10900, 11300, 11700, 12100, 12400, 13100, 13500, 13900, 14600, 15300, 16000,
  ].map((amount, i) => ({ day: i + 1, amount })),
  forecast: [
    { id: 'u-actual', group: 'Uniform/PE', period: 'Enrollment 2027', kind: 'actual', amount: 1200 },
    { id: 'u-forecast', group: 'Uniform/PE', period: 'Enrollment 2026', kind: 'forecast', amount: 1650 },
    { id: 'j-actual', group: 'Jacket/Hoodie', period: 'Palakasan 2027', kind: 'actual', amount: 1500 },
    { id: 'j-forecast', group: 'Jacket/Hoodie', period: 'Palakasan 2026', kind: 'forecast', amount: 1950 },
  ],
  lowStock: [
    { id: 1, name: 'Varsity Jacket', size: 'L', color: 'N/A', stock: 2, reorderQty: 10, image: prod1 },
    { id: 2, name: 'Varsity Jacket', size: 'M', color: 'N/A', stock: 1, reorderQty: 10, image: prod1 },
    { id: 3, name: 'Varsity Jacket', size: 'XS', color: 'N/A', stock: 2, reorderQty: 10, image: prod1 },
  ],
  topSold: [
    { rank: 1, name: 'Varsity Jacket', image: prod1, sold: 300 },
    { rank: 2, name: 'Varsity Jacket', image: prod2, sold: 200 },
    { rank: 3, name: 'Varsity Jacket', image: prod3, sold: 200 },
  ],
}

export const mockStaffNotifications: StaffNotification[] = [
  { id: 1, title: 'Low Stock Alert', message: 'Varsity Jacket (Size L) is down to 2 units.', time: '5 min ago' },
  { id: 2, title: 'Low Stock Alert', message: 'Varsity Jacket (Size M) is down to 1 unit.', time: '20 min ago' },
  { id: 3, title: 'Low Stock Alert', message: 'Varsity Jacket (Size XS) is down to 2 units.', time: '1 hr ago' },
  { id: 4, title: 'Rental Check-in Today', message: 'Training Room has a check-in at 2:00 PM.', time: '2 hrs ago' },
  { id: 5, title: 'Stock Deduction Delayed', message: '3 recent sales are still waiting to update the inventory.', time: 'Yesterday' },
  { id: 6, title: 'Coupon-Eligible Customer', message: 'A customer has reached the coupon purchase requirement.', time: 'Yesterday' },
]
