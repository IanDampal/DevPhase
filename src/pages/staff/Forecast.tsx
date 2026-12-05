import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeftIcon, ChevronDownIcon } from '@heroicons/react/24/solid'
import { getRestockForecast } from '../../api/staffDashboard'
import DemandChart from '../../components/staff/DemandChart'
import RestockRecommendations from '../../components/staff/RestockRecommendations'
import { ALL_CATEGORIES, CATEGORIES, ENROLLMENT_SEASONS, PALAKASAN_SEASONS } from '../../mocks/restockForecast'
import type { ForecastFilters, RestockForecastData } from '../../types'

function FilterSelect({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <label className="relative">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="appearance-none rounded-lg bg-white py-2 pl-3 pr-8 text-[11px] font-bold text-gray-700 shadow-sm outline-none focus:ring-2 focus:ring-brand"
      >
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute right-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-gray-500" />
    </label>
  )
}

export default function Forecast() {
  const navigate = useNavigate()
  const [filters, setFilters] = useState<ForecastFilters>({
    category: ALL_CATEGORIES,
    enrollmentSeason: ENROLLMENT_SEASONS[0],
    palakasanSeason: PALAKASAN_SEASONS[0],
  })
  const [data, setData] = useState<RestockForecastData | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    getRestockForecast(filters)
      .then((d) => {
        if (!cancelled) {
          setData(d)
          setError('')
        }
      })
      .catch(() => !cancelled && setError('Could not load the forecast. Please try again.'))
    return () => {
      cancelled = true
    }
  }, [filters])

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate('/staff/dashboard')}
          aria-label="Back to dashboard"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-navy shadow-sm transition hover:bg-gray-50"
        >
          <ArrowLeftIcon className="h-4 w-4" />
        </button>
        <h1 className="text-xl font-extrabold text-navy">Seasonal Restock Forecast</h1>
      </div>

      <div className="flex flex-wrap gap-3">
        <FilterSelect label="Category" value={filters.category} options={[ALL_CATEGORIES, ...CATEGORIES]} onChange={(category) => setFilters({ ...filters, category })} />
        <FilterSelect label="Enrollment season" value={filters.enrollmentSeason} options={ENROLLMENT_SEASONS} onChange={(enrollmentSeason) => setFilters({ ...filters, enrollmentSeason })} />
        <FilterSelect label="Palakasan season" value={filters.palakasanSeason} options={PALAKASAN_SEASONS} onChange={(palakasanSeason) => setFilters({ ...filters, palakasanSeason })} />
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-600">
          {error}
        </p>
      )}
      {!data && !error && <p className="py-10 text-center text-sm font-semibold text-gray-500">Loading forecast...</p>}

      {data && (
        <>
          <DemandChart enrollment={data.enrollment} palakasan={data.palakasan} />
          <RestockRecommendations rows={data.recommendations} />
        </>
      )}
    </div>
  )
}