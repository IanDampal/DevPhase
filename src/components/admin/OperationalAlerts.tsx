import { Link } from 'react-router-dom'
import type { OperationalUpdate, UpdateTone } from '../../types'

const CHIP: Record<UpdateTone, string> = {
  red: 'bg-red-100 text-red-700',
  orange: 'bg-orange-100 text-orange-700',
  yellow: 'bg-[#fdf3b0] text-amber-800',
  green: 'bg-emerald-100 text-emerald-700',
}

export default function OperationalAlerts({ updates }: { updates: OperationalUpdate[] }) {
  return (
    <section className="flex flex-col rounded-2xl bg-white p-4 shadow-[0_4px_4px_rgba(0,0,0,0.15)]" aria-label="Operational alerts and approvals">
      <h2 className="text-base font-extrabold text-navy">Operational Alerts &amp; Approvals</h2>
      <p className="text-[9px] font-medium text-gray-500">Priority updates across EESU and FMU operations</p>
      <ul className="mt-3 flex-1 divide-y divide-gray-100">
        {updates.map((u) => (
          <li key={u.id}>
            <Link to={u.to} className="block rounded-lg px-1 py-3 transition hover:bg-gray-50">
              <p className="text-xs font-extrabold text-gray-900">{u.title}</p>
              <p className="mt-1.5 flex items-center gap-2">
                <span className={`rounded-full px-2.5 py-0.5 text-[9px] font-bold ${CHIP[u.tone]}`}>{u.chip}</span>
                {u.note && <span className="text-[9px] font-semibold text-gray-500">{u.note}</span>}
              </p>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-2 border-t border-gray-100 pt-3 text-[9px] font-medium text-gray-500">
        {updates.length} operational update{updates.length === 1 ? '' : 's'}
      </p>
    </section>
  )
}