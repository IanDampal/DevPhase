import { STOCK_LEVELS } from '../../lib/stockLevel'
import type { StockLevel } from '../../types'

export default function StockHealthCard({ counts, total }: { counts: Record<StockLevel, number>; total: number }) {
  const healthyPct = total > 0 ? Math.round((counts.healthy / total) * 1000) / 10 : 0
  return (
    <section className="flex flex-col rounded-2xl bg-white p-4 shadow-[0_4px_4px_rgba(0,0,0,0.15)]" aria-label="Stock health">
      <h2 className="text-base font-extrabold text-navy">Stock health</h2>
      <p className="text-[9px] font-medium text-gray-500">Inventory status across all units</p>

      <p className="mt-4 flex items-baseline gap-2">
        <span className="text-3xl font-extrabold text-gray-900">{healthyPct}%</span>
        <span className="text-[9px] font-semibold text-gray-500">of items at healthy stock levels</span>
      </p>

      <div className="mt-3 flex h-2.5 w-full gap-0.5 overflow-hidden rounded-full bg-gray-200" role="img" aria-label={STOCK_LEVELS.map((l) => `${l.label} ${counts[l.id]}`).join(', ')}>
        {STOCK_LEVELS.map((l) =>
          counts[l.id] > 0 ? <span key={l.id} className="block h-full" style={{ width: `${Math.max((counts[l.id] / total) * 100, 2)}%`, background: l.color }} /> : null,
        )}
      </div>

      <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3">
        {STOCK_LEVELS.map((l) => (
          <li key={l.id} className="flex items-center justify-between text-[10px] font-semibold text-gray-700">
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full" style={{ background: l.color }} />
              {l.label}
            </span>
            <span className="font-extrabold text-gray-900">{counts[l.id]}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}