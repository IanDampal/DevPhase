import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import type { SeasonGroup } from '../../types'

const NAVY = '#231f7a'
const LIGHT = '#a9acea'

interface SeasonalDemandCardProps {
  groups: SeasonGroup[]
  season: string
  restockUnits: number
  demandPct: number
}

export default function SeasonalDemandCard({ groups, season, restockUnits, demandPct }: SeasonalDemandCardProps) {
  return (
    <section className="rounded-2xl bg-white p-4 shadow-[0_4px_4px_rgba(0,0,0,0.15)]" aria-label="Actual versus forecast">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-extrabold text-navy">Actual vs. Forecast</h2>
          <p className="text-[9px] font-medium text-gray-500">Seasonal demand by event units</p>
        </div>
        <span className="rounded-full bg-gray-100 px-3 py-1 text-[9px] font-bold text-gray-700">Season {season}</span>
      </div>

      <div className="mt-2 flex items-center gap-4 text-[9px] font-bold text-gray-600">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-[2px]" style={{ background: NAVY }} />
          Actual demand
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-[2px]" style={{ background: LIGHT }} />
          SDS forecast
        </span>
      </div>

      <div className="mt-1 grid items-center gap-4 sm:grid-cols-[minmax(0,1fr)_9.5rem]">
        <div className="h-44">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={groups} margin={{ top: 16, right: 8, bottom: 0, left: 0 }} barGap={4} barCategoryGap="35%">
              <CartesianGrid vertical={false} stroke="#ececec" />
              <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fontSize: 9, fontWeight: 700, fill: '#4b5563' }} />
              <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 8, fill: '#6b7280' }} width={32} />
              <Bar dataKey="actual" name="Actual demand" fill={NAVY} radius={[3, 3, 0, 0]} maxBarSize={26}>
                <LabelList dataKey="actual" position="top" fontSize={8} fontWeight={700} fill="#374151" />
              </Bar>
              <Bar dataKey="forecast" name="SDS forecast" fill={LIGHT} radius={[3, 3, 0, 0]} maxBarSize={26}>
                <LabelList dataKey="forecast" position="top" fontSize={8} fontWeight={700} fill="#374151" />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-xl bg-gray-50 p-3 text-center">
          <p className="text-[8px] font-bold uppercase text-gray-500">Next restock cycle</p>
          <p className="mt-1 text-2xl font-extrabold text-gray-900">{restockUnits.toLocaleString()} units</p>
          <p className="mt-1.5">
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[9px] font-bold text-emerald-700">
              {demandPct >= 0 ? '+' : ''}
              {demandPct}% demand
            </span>
          </p>
          <p className="mt-2 text-[8px] font-medium leading-snug text-gray-500">{restockUnits.toLocaleString()} more units than last season&apos;s actual demand</p>
        </div>
      </div>
    </section>
  )
}