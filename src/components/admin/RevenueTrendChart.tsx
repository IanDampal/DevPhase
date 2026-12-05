import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { peso } from '../../lib/format'
import type { AnalyticsSeries } from '../../types'
import { CHART_COLORS } from './chartColors'

const compact = (v: number) => (v === 0 ? '₱0' : v >= 1000 ? `₱${Math.round(v / 1000)}k` : `₱${v}`)

interface RevenueTrendChartProps {
  title: string
  note: string
  series: AnalyticsSeries[]
  data: Array<Record<string, number | string>>
}

export default function RevenueTrendChart({ title, note, series, data }: RevenueTrendChartProps) {
  return (
    <section className="flex flex-col rounded-2xl bg-white p-4 shadow-[0_4px_4px_rgba(0,0,0,0.15)]" aria-label={title}>
      <h2 className="text-base font-extrabold text-navy">{title}</h2>
      <p className="text-[9px] font-medium text-gray-500">{note}</p>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[9px] font-bold text-gray-600">
        {series.map((s, i) => (
          <li key={s.key} className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-[2px]" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />
            {s.name}
          </li>
        ))}
      </ul>
      <div className="mt-1 h-56">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke="#ececec" />
            <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 8, fill: '#6b7280' }} interval="preserveStartEnd" minTickGap={16} />
            <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 8, fill: '#6b7280' }} width={40} tickFormatter={(v) => compact(Number(v))} />
            <Tooltip formatter={(v, name) => [peso(Number(v)), String(name)]} contentStyle={{ fontSize: 11, borderRadius: 8 }} />
            {series.map((s, i) => (
              <Line key={s.key} type="monotone" dataKey={s.key} name={s.name} stroke={CHART_COLORS[i % CHART_COLORS.length]} strokeWidth={1.8} dot={{ r: data.length > 12 ? 0 : 2.5 }} activeDot={{ r: 4 }} />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}