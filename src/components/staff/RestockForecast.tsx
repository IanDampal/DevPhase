import { Bar, BarChart, Cell, CartesianGrid, LabelList, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import type { ForecastBar } from '../../types'

const GOLD = '#f2d600'
const NAVY = '#231f7a'

// Two-line label under each bar, e.g. "Enrollment 2027" / "Actual".
function PeriodTick({ x, y, payload, bars }: { x?: number; y?: number; payload?: { value: string }; bars: ForecastBar[] }) {
  const bar = bars.find((b) => b.id === payload?.value)
  if (!bar) return null
  return (
    <text x={x} y={(y ?? 0) + 10} textAnchor="middle" fontSize={7} fontWeight={700} fill="#4b5563">
      <tspan x={x}>{bar.period}</tspan>
      <tspan x={x} dy={9}>{bar.kind === 'actual' ? 'Actual' : 'Forecast'}</tspan>
    </text>
  )
}

export default function RestockForecast({ data, onViewAll }: { data: ForecastBar[]; onViewAll: () => void }) {
  return (
    <section className="rounded-2xl bg-white p-4 shadow-[0_4px_4px_rgba(0,0,0,0.15)]">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-extrabold text-navy">Seasonal Restock Forecast</h2>
        <button type="button" onClick={onViewAll} className="rounded-md bg-navy px-3 py-1.5 text-[10px] font-bold text-white transition hover:bg-brand">
          View All Forecast
        </button>
      </div>

      <div className="mt-2 h-52">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 22, right: 8, bottom: 10, left: 0 }} barCategoryGap="30%">
            <CartesianGrid vertical={false} stroke="#ececec" />
            <XAxis dataKey="id" tickLine={false} axisLine={false} interval={0} height={30} tick={<PeriodTick bars={data} />} />
            <YAxis tick={{ fontSize: 8, fill: '#6b7280' }} tickLine={false} axisLine={false} domain={[0, 2500]} ticks={[0, 500, 1000, 1500, 2000, 2500]} tickFormatter={(n) => `₱${Number(n).toLocaleString('en-PH')}`} width={44} />
            <Bar dataKey="amount" radius={[2, 2, 0, 0]} maxBarSize={22}>
              {data.map((b) => (
                <Cell key={b.id} fill={b.kind === 'actual' ? GOLD : NAVY} />
              ))}
              <LabelList dataKey="group" position="top" fontSize={7} fontWeight={700} fill="#374151" />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="flex items-center gap-4 text-[9px] font-bold text-gray-600">
        <span className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: GOLD }} />
          Actual
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: NAVY }} />
          Forecast
        </span>
      </div>
    </section>
  )
}