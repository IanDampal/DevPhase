import { peso } from '../../lib/format'

interface DailyTurnoverCardProps {
  dayLabel: string
  scopeLabel: string // "All IGP units", "EESU units"...
  turnover: number
  transactions: number
  unitsWithSales: number
  unitsCollected: number
  uncollected: number
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[9px] font-semibold text-gray-500">{label}</p>
      <p className="mt-0.5 text-xl font-extrabold text-gray-900">{value}</p>
    </div>
  )
}

export default function DailyTurnoverCard({ dayLabel, scopeLabel, turnover, transactions, unitsWithSales, unitsCollected, uncollected }: DailyTurnoverCardProps) {
  const reconciled = uncollected === 0
  return (
    <section className="flex flex-col rounded-2xl bg-white p-4 shadow-[0_4px_4px_rgba(0,0,0,0.15)]" aria-label="Daily turnover summary">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-extrabold text-navy">Daily Turnover Summary</h2>
          <p className="text-[9px] font-medium text-gray-500">
            {dayLabel} · {scopeLabel}
          </p>
        </div>
        <span className={`rounded-full px-2.5 py-0.5 text-[9px] font-bold ${reconciled ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'}`}>{reconciled ? 'Reconciled' : 'Pending collection'}</span>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-3">
        <Stat label="Total turnover" value={peso(turnover)} />
        <Stat label="Transactions" value={String(transactions)} />
        <Stat label="Avg. transaction" value={peso(transactions ? turnover / transactions : 0)} />
      </div>

      <div className="mt-auto flex items-center justify-between border-t border-gray-100 pt-3 text-[9px] font-semibold text-gray-600">
        <span>
          Cashier submissions <span className="ml-1 font-extrabold text-gray-900">{unitsCollected} of {unitsWithSales} received</span>
        </span>
        <span>
          Variance <span className={`ml-1 font-extrabold ${reconciled ? 'text-emerald-700' : 'text-red-700'}`}>{peso(uncollected)}</span>
        </span>
      </div>
    </section>
  )
}