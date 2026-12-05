import { Area, AreaChart, ResponsiveContainer } from 'recharts'
import type { DashboardStat } from '../../types'

export default function StatCard({ stat }: { stat: DashboardStat }) {
  // whole pesos show without centavos (₱25,000), others keep them (₱457.50)
  const value =
    stat.format === 'peso'
      ? new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(stat.value)
      : stat.value.toLocaleString('en-PH')
  const data = stat.trend.map((v, i) => ({ i, v }))
  const up = stat.change >= 0

  return (
    <article className="rounded-2xl bg-white p-4 shadow-[0_4px_4px_rgba(0,0,0,0.15)]">
      <div className="flex items-start justify-between gap-2">
        <h2 className="text-xs font-extrabold leading-tight text-gray-800">{stat.label}</h2>
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-[9px] font-bold ${up ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {up ? '+' : ''}
          {stat.change}%
        </span>
      </div>
      <div className="mt-2 flex items-end justify-between gap-2">
        <p className="text-2xl font-extrabold text-navy">{value}</p>
        <div className="h-10 w-24">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
              <Area type="monotone" dataKey="v" stroke="#231f7a" strokeWidth={1.5} fill="#c9c8e6" fillOpacity={0.8} isAnimationActive={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </article>
  )
}