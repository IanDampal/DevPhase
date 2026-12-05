import { peso } from '../../lib/format'

const METHODS: { id: 'Cash' | 'GCash' | 'Salary Deduction'; color: string }[] = [
  { id: 'Cash', color: '#231f7a' },
  { id: 'GCash', color: '#6f74c9' },
  { id: 'Salary Deduction', color: '#2f9e8f' },
]

export default function PaymentBreakdownCard({ payments, total, monthLabel }: { payments: Record<'Cash' | 'GCash' | 'Salary Deduction', number>; total: number; monthLabel: string }) {
  return (
    <section className="rounded-2xl bg-white p-4 shadow-[0_4px_4px_rgba(0,0,0,0.15)]" aria-label="Payment method breakdown">
      <h2 className="text-base font-extrabold text-navy">Payment Method Breakdown</h2>
      <p className="text-[9px] font-medium text-gray-500">Share of total revenue · {monthLabel}</p>
      <ul className="mt-4 space-y-4">
        {METHODS.map((m) => {
          const pct = total > 0 ? Math.round((payments[m.id] / total) * 100) : 0
          return (
            <li key={m.id} className="grid grid-cols-[5.5rem_minmax(0,1fr)_2.5rem_5.5rem] items-center gap-3 text-[10px]">
              <span className="font-bold text-gray-800">{m.id}</span>
              <span className="h-1.5 overflow-hidden rounded-full bg-gray-200">
                <span className="block h-full rounded-full" style={{ width: `${pct}%`, background: m.color }} />
              </span>
              <span className="text-right font-bold text-gray-700">{pct}%</span>
              <span className="text-right font-extrabold text-gray-900">{peso(payments[m.id])}</span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}