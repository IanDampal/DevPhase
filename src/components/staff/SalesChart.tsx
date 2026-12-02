import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { peso } from '../../lib/format'
import type { SalesPoint } from '../../types'

const money = (n: number) => `₱${n.toLocaleString('en-PH')}`

export default function SalesChart({ data }: { data: SalesPoint[] }) {
  return (
    <section className="rounded-2xl bg-white p-4 shadow-[0_4px_4px_rgba(0,0,0,0.15)]">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-extrabold text-navy">In-Store Sales Overtime</h2>
        <span className="flex items-center gap-1.5 text-[9px] font-bold text-gray-600">
          <span className="h-1.5 w-1.5 rounded-full bg-navy" />
          Gross Sales
        </span>
      </div>
      <div className="mt-2 h-56">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 4, left: 0 }}>
            <CartesianGrid vertical={false} stroke="#ececec" />
            <XAxis dataKey="day" tick={{ fontSize: 8, fill: '#6b7280' }} tickLine={false} axisLine={false} interval={0} label={{ value: 'DATE', position: 'insideBottom', offset: -2, fontSize: 8, fill: '#6b7280' }} height={28} />
            <YAxis tick={{ fontSize: 8, fill: '#6b7280' }} tickLine={false} axisLine={false} tickFormatter={money} domain={[0, 20000]} ticks={[0, 5000, 10000, 15000, 20000]} width={48} />
            <Tooltip formatter={(v) => [peso(Number(v)), 'Gross Sales']} labelFormatter={(d) => `Day ${d}`} contentStyle={{ fontSize: 11, borderRadius: 8 }} cursor={{ stroke: '#9ca3af', strokeDasharray: '3 3' }} />
            <Area type="monotone" dataKey="amount" stroke="#231f7a" strokeWidth={2} fill="#c9c8e6" fillOpacity={0.85} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}