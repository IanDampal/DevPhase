import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import type { DemandSeason } from '../../types'

const GOLD = '#f2d600'
const NAVY = '#231f7a'
const MAX = 1000 // same scale on both panels so they can be compared

function Panel({ season, showAxis }: { season: DemandSeason; showAxis: boolean }) {
  return (
    <div className="min-w-0 flex-1">
      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={season.points} margin={{ top: 18, right: 8, bottom: 0, left: 0 }} barGap={3} barCategoryGap="22%">
            <CartesianGrid vertical={false} stroke="#ececec" />
            <XAxis dataKey="group" tickLine={false} axisLine={{ stroke: '#d1d5db' }} interval={0} tick={{ fontSize: 8, fontWeight: 700, fill: '#374151' }} />
            {/* both panels reserve the same axis width so the plots line up; only the first shows the numbers */}
            <YAxis width={36} domain={[0, MAX]} ticks={[0, 200, 400, 600, 800, 1000]} tickLine={false} axisLine={false} tick={showAxis ? { fontSize: 8, fill: '#6b7280' } : false} />
            <Bar dataKey="actual" name="Actual" fill={GOLD} radius={[2, 2, 0, 0]} maxBarSize={18}>
              <LabelList dataKey="actual" position="top" fontSize={8} fontWeight={700} fill="#374151" />
            </Bar>
            <Bar dataKey="forecast" name="Forecast" fill={NAVY} radius={[2, 2, 0, 0]} maxBarSize={18}>
              <LabelList dataKey="forecast" position="top" fontSize={8} fontWeight={700} fill="#374151" />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-1 text-center text-[10px] font-extrabold text-navy">{season.label}</p>
    </div>
  )
}

export default function DemandChart({ enrollment, palakasan }: { enrollment: DemandSeason; palakasan: DemandSeason }) {
  return (
    <section className="rounded-2xl bg-white p-4 shadow-[0_4px_4px_rgba(0,0,0,0.15)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-extrabold text-navy">Demand by season &amp; product line</h2>
          <p className="text-[10px] font-medium text-gray-500">
            Actual: prior season · Forecast: {enrollment.label.replace('Enrollment ', '')}
          </p>
        </div>
        <div className="flex items-center gap-4 text-[10px] font-bold text-gray-700">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{ background: GOLD }} />
            Actual
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{ background: NAVY }} />
            Forecast
          </span>
        </div>
      </div>

      <p className="mt-2 text-[9px] font-bold text-gray-500">Units</p>
      <div className="flex flex-col gap-4 md:flex-row md:gap-0">
        <Panel season={enrollment} showAxis />
        <div className="hidden w-px bg-gray-200 md:block" />
        <Panel season={palakasan} showAxis={false} />
      </div>
    </section>
  )
}