import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getStaffDashboard } from '../../api/staffDashboard'
import LowStockAlerts from '../../components/staff/LowStockAlerts'
import RestockForecast from '../../components/staff/RestockForecast'
import SalesChart from '../../components/staff/SalesChart'
import StatCard from '../../components/staff/StatCard'
import StaffTopBar from '../../components/staff/StaffTopBar'
import TopSoldItems from '../../components/staff/TopSoldItems'
import { defaultRange } from '../../lib/dateRange'
import type { DateRange, StaffDashboardData } from '../../types'

export default function Dashboard() {
  const navigate = useNavigate()
  const [range, setRange] = useState<DateRange>(defaultRange)
  const [data, setData] = useState<StaffDashboardData | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    getStaffDashboard(range)
      .then((d) => {
        if (!cancelled) {
          setData(d)
          setError('')
        }
      })
      .catch(() => !cancelled && setError('Could not load the dashboard. Please try again.'))
    return () => {
      cancelled = true
    }
  }, [range])

  return (
    <div className="space-y-4">
      <StaffTopBar range={range} onRangeChange={setRange} />

      {error && (
        <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-600">
          {error}
        </p>
      )}

      {!data && !error && <p className="py-10 text-center text-sm font-semibold text-gray-500">Loading dashboard...</p>}

      {data && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {data.stats.map((s) => (
              <StatCard key={s.id} stat={s} />
            ))}
          </div>

          <div className="grid gap-4 xl:grid-cols-[1.25fr_1fr]">
            <SalesChart data={data.sales} />
            <RestockForecast data={data.forecast} onViewAll={() => navigate('/staff/forecast')} />
          </div>

          <div className="grid gap-4 xl:grid-cols-[1.25fr_1fr]">
            <LowStockAlerts rows={data.lowStock} />
            <TopSoldItems rows={data.topSold} />
          </div>
        </>
      )}
    </div>
  )
}