import { peso } from '../../lib/format'
import type { AnalyticsUnitRow } from '../../types'
import { CHART_COLORS } from './chartColors'

const whole = (n: number) => `₱${Math.round(n).toLocaleString('en-US')}`

export default function UnitPerformanceTable({ rows, heading, note, monthLabel }: { rows: AnalyticsUnitRow[]; heading: string; note: string; monthLabel: string }) {
  return (
    <section className="rounded-2xl bg-white p-4 shadow-[0_4px_4px_rgba(0,0,0,0.15)]" aria-label={heading}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-extrabold text-navy">{heading}</h2>
          <p className="text-[9px] font-medium text-gray-500">{note}</p>
        </div>
        <span className="shrink-0 text-[9px] font-semibold text-gray-600">{monthLabel}</span>
      </div>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[36rem] text-left text-[10px]">
          <thead>
            <tr className="border-b border-gray-200 text-[8px] font-bold uppercase text-gray-500">
              <th className="py-2 pr-3 font-bold">IGP Unit</th>
              <th className="px-3 py-2 font-bold">Revenue</th>
              <th className="px-3 py-2 font-bold">Transactions</th>
              <th className="px-3 py-2 font-bold">Avg. Order / Fee</th>
              <th className="py-2 pl-3 font-bold">Share of Revenue</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.id} className="border-b border-gray-100 last:border-0">
                <td className="py-2.5 pr-3 font-bold text-gray-800">{r.name}</td>
                <td className="px-3 py-2.5 font-semibold text-gray-800">{whole(r.revenue)}</td>
                <td className="px-3 py-2.5 font-semibold text-gray-800">{r.transactions.toLocaleString()}</td>
                <td className="px-3 py-2.5 font-semibold text-gray-800">{peso(r.average)}</td>
                <td className="py-2.5 pl-3">
                  <span className="flex items-center gap-2">
                    <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-200">
                      <span className="block h-full rounded-full" style={{ width: `${Math.min(r.share, 100)}%`, background: CHART_COLORS[i % CHART_COLORS.length] }} />
                    </span>
                    <span className="w-10 text-right font-bold text-gray-700">{r.share.toFixed(1)}%</span>
                  </span>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={5} className="py-8 text-center font-semibold text-gray-500">
                  No collected sales yet this month.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}