import type { ReactNode } from 'react'

interface AnalyticsStatCardProps {
  label: string
  value: string
  sub: ReactNode
  subTone?: 'green' | 'red' | 'plain'
  valueClass?: string
  icon?: ReactNode // small icon in the top right corner
  note?: string // an extra small line under the main one
  noteTone?: 'green' | 'plain'
}

const SUB = { green: 'rounded-full bg-emerald-100 px-2 py-0.5 text-emerald-700', red: 'rounded-full bg-red-100 px-2 py-0.5 text-red-700', plain: 'text-gray-500' } as const

export default function AnalyticsStatCard({ label, value, sub, subTone = 'plain', valueClass = 'text-gray-900', icon, note, noteTone = 'plain' }: AnalyticsStatCardProps) {
  return (
    <article className="rounded-2xl bg-white p-4 shadow-[0_4px_4px_rgba(0,0,0,0.15)]">
      <div className="flex items-start justify-between gap-2">
        <h2 className="text-[10px] font-semibold text-gray-600">{label}</h2>
        {icon && <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-500 [&>svg]:h-3.5 [&>svg]:w-3.5">{icon}</span>}
      </div>
      <p className={`mt-1 text-2xl font-extrabold ${valueClass}`}>{value}</p>
      <p className="mt-2">
        <span className={`inline-block text-[9px] font-bold ${SUB[subTone]}`}>{sub}</span>
      </p>
      {note && <p className={`mt-1 text-[9px] font-semibold ${noteTone === 'green' ? 'text-emerald-700' : 'text-gray-400'}`}>{note}</p>}
    </article>
  )
}