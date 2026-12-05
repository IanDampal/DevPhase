import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts'
import { peso } from '../../lib/format'
import type { AnalyticsPayment } from '../../types'

const compactPeso = (n: number) => (n >= 1_000_000 ? `₱${(n / 1_000_000).toFixed(2)}M` : n >= 1000 ? `₱${(n / 1000).toFixed(2)}K` : `₱${Math.round(n)}`)

export default function PaymentMethodDonut({ payments, total, scopeLabel, monthLabel }: { payments: AnalyticsPayment[]; total: number; scopeLabel: string; monthLabel: string }) {
  const colors: Record<AnalyticsPayment['method'], string> = { Cash: '#231f7a', GCash: scopeLabel ? '#f2d600' : '#6f74c9', 'Salary Deduction': '#2f9e8f' }
  const hasData = total > 0
  return (
    <section className="flex flex-col rounded-2xl bg-white p-4 shadow-[0_4px_4px_rgba(0,0,0,0.15)]" aria-label="Revenue by payment method">
      <h2 className="text-base font-extrabold text-navy">Revenue by Payment Method</h2>
      <p className="text-[9px] font-medium text-gray-500">
        Share of {scopeLabel ? `${scopeLabel} ` : ''}total collections · {monthLabel}
      </p>
      <div className="mt-3 flex flex-1 flex-wrap items-center justify-center gap-5">
        <div className="relative h-40 w-40 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={hasData ? payments : [{ method: 'None', amount: 1, share: 0 }]} dataKey="amount" nameKey="method" innerRadius={52} outerRadius={74} paddingAngle={hasData ? 2 : 0} stroke="none" startAngle={90} endAngle={-270}>
                {hasData ? payments.map((p) => <Cell key={p.method} fill={colors[p.method]} />) : <Cell fill="#e5e7eb" />}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-base font-extrabold text-navy">{compactPeso(total)}</span>
            <span className="text-[8px] font-semibold text-gray-500">Total revenue</span>
          </div>
        </div>
        <ul className="min-w-[8.5rem] flex-1 space-y-3">
          {payments.map((p) => (
            <li key={p.method} className="flex items-start justify-between gap-3 text-[10px]">
              <span className="flex items-start gap-2">
                <span className="mt-0.5 h-2 w-2 shrink-0 rounded-full" style={{ background: colors[p.method] }} />
                <span>
                  <span className="block font-bold text-gray-800">{p.method}</span>
                  <span className="block text-[8px] font-semibold text-gray-500">{peso(p.amount)}</span>
                </span>
              </span>
              <span className="font-extrabold text-gray-900">{p.share}%</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}