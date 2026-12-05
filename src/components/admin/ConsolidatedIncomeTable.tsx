import type { ReportUnitRow } from '../../types'

const whole = (n: number) => `₱${Math.round(n).toLocaleString('en-US')}`
const marginPill = (m: number) => (m >= 35 ? 'bg-emerald-100 text-emerald-700' : m >= 25 ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-700')

export default function ConsolidatedIncomeTable({ rows, totalLabel, monthLabel }: { rows: ReportUnitRow[]; totalLabel: string; monthLabel: string }) {
  const revenue = rows.reduce((s, r) => s + r.revenue, 0)
  const expenses = rows.reduce((s, r) => s + r.expenses, 0)
  const transactions = rows.reduce((s, r) => s + r.transactions, 0)
  const margin = (rev: number, exp: number) => (rev > 0 ? Math.round(((rev - exp) / rev) * 1000) / 10 : 0)

  return (
    <section className="rounded-2xl bg-white p-4 shadow-[0_4px_4px_rgba(0,0,0,0.15)]" aria-label="Consolidated income report">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-extrabold text-navy">Consolidated Income Report</h2>
          <p className="text-[9px] font-medium text-gray-500">Income and operating expenses by IGP unit</p>
        </div>
        <span className="shrink-0 text-[9px] font-semibold text-gray-600">{monthLabel} · Currency: PHP</span>
      </div>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[40rem] text-left text-[10px]">
          <thead>
            <tr className="border-b border-gray-200 text-[8px] font-bold uppercase text-gray-500">
              <th className="py-2 pr-3 font-bold">IGP Unit</th>
              <th className="px-3 py-2 text-right font-bold">Transactions</th>
              <th className="px-3 py-2 text-right font-bold">Gross revenue</th>
              <th className="px-3 py-2 text-right font-bold">Operating expenses</th>
              <th className="px-3 py-2 text-right font-bold">Net income</th>
              <th className="py-2 pl-3 text-right font-bold">Net margin</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const m = margin(r.revenue, r.expenses)
              return (
                <tr key={r.id} className="border-b border-gray-100">
                  <td className="py-2.5 pr-3 font-bold text-gray-800">{r.name}</td>
                  <td className="px-3 py-2.5 text-right font-semibold text-gray-700">{r.transactions.toLocaleString()}</td>
                  <td className="px-3 py-2.5 text-right font-semibold text-gray-700">{whole(r.revenue)}</td>
                  <td className="px-3 py-2.5 text-right font-semibold text-gray-700">{whole(r.expenses)}</td>
                  <td className="px-3 py-2.5 text-right font-bold text-gray-900">{whole(r.revenue - r.expenses)}</td>
                  <td className="py-2.5 pl-3 text-right">
                    <span className={`inline-block rounded-full px-2.5 py-0.5 text-[9px] font-bold ${marginPill(m)}`}>{m}%</span>
                  </td>
                </tr>
              )
            })}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="py-8 text-center font-semibold text-gray-500">
                  No collected sales yet this month.
                </td>
              </tr>
            )}
          </tbody>
          {rows.length > 0 && (
            <tfoot>
              <tr className="bg-gray-50 font-extrabold text-gray-900">
                <td className="rounded-l-lg py-2.5 pl-2 pr-3">{totalLabel}</td>
                <td className="px-3 py-2.5 text-right">{transactions.toLocaleString()}</td>
                <td className="px-3 py-2.5 text-right">{whole(revenue)}</td>
                <td className="px-3 py-2.5 text-right">{whole(expenses)}</td>
                <td className="px-3 py-2.5 text-right">{whole(revenue - expenses)}</td>
                <td className="rounded-r-lg py-2.5 pl-3 pr-2 text-right">{margin(revenue, expenses)}%</td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </section>
  )
}