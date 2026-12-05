import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { peso } from '../../lib/format'
import type { MonthlyRevenue } from '../../types'

const NAVY = '#231f7a'
const GOLD = '#f2d600'

// Grouped bars: EESU and FMU revenue for each of the last 6 months. The newest month is shaded.
export default function RevenueByUnitChart({ data, subtitle, footerLabel, footerValue }: { data: MonthlyRevenue[]; subtitle: string; footerLabel: string; footerValue: number }) {
  const last = data[data.length - 1]?.label
  return (
    <section className="flex flex-col rounded-2xl bg-white p-4 shadow-[0_4px_4px_rgba(0,0,0,0.15)]" aria-label="EESU vs FMU monthly revenue">
      <h2 className="text-base font-extrabold text-navy">EESU vs. FMU Monthly Revenue</h2>
      <p className="text-[9px] font-medium text-gray-500">{subtitle}</p>
      <div className="mt-2 flex items-center justify-between text-[9px] font-bold text-gray-600">
        <span className="flex items-center gap-3">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{ background: NAVY }} />
            EESU
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{ background: GOLD }} />
            FMU
          </span>
        </span>
        <span className="font-medium text-gray-500">Revenue (₱)</span>
      </div>
      <div className="mt-1 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }} barCategoryGap="22%" barGap={4}>
            <CartesianGrid vertical={false} stroke="#ececec" />
            <XAxis dataKey="label" tickLine={false} axisLine={false} tick={(p) => <text x={p.x} y={Number(p.y) + 12} textAnchor="middle" fontSize={9} fontWeight={p.payload.value === last ? 800 : 500} fill={p.payload.value === last ? NAVY : '#6b7280'}>{p.payload.value}</text>} />
            <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 8, fill: '#6b7280' }} width={44} tickFormatter={(v) => (v === 0 ? '₱0' : `₱${Math.round(Number(v) / 1000)}k`)} />
            <Tooltip formatter={(v, name) => [peso(Number(v)), String(name)]} contentStyle={{ fontSize: 11, borderRadius: 8 }} cursor={{ fill: '#eef0fa' }} />
            <Bar dataKey="eesu" name="EESU" fill={NAVY} radius={[3, 3, 0, 0]} maxBarSize={22} />
            <Bar dataKey="fmu" name="FMU" fill={GOLD} radius={[3, 3, 0, 0]} maxBarSize={22} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-2 flex items-center justify-between border-t border-gray-100 pt-3">
        <p className="text-[10px] font-semibold text-gray-600">{footerLabel}</p>
        <p className="text-lg font-extrabold text-navy">{peso(footerValue)}</p>
      </div>
    </section>
  )
}