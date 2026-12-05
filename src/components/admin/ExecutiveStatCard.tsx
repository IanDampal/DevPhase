import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

const CHIP = {
  green: 'bg-emerald-100 text-emerald-700',
  gray: 'bg-gray-100 text-gray-600',
  red: 'bg-red-100 text-red-700',
  gold: 'bg-gold text-gray-900',
} as const

interface ExecutiveStatCardProps {
  label: string
  value: string
  valueClass?: string
  chip: ReactNode
  chipTone: keyof typeof CHIP
  to: string // where "See Details" goes
}

export default function ExecutiveStatCard({ label, value, valueClass = 'text-gray-900', chip, chipTone, to }: ExecutiveStatCardProps) {
  return (
    <article className="flex flex-col rounded-2xl bg-white p-4 shadow-[0_4px_4px_rgba(0,0,0,0.15)]">
      <h2 className="text-[10px] font-semibold text-gray-600">{label}</h2>
      <p className={`mt-1 text-2xl font-extrabold ${valueClass}`}>{value}</p>
      <div className="mt-2 flex items-center justify-between gap-2">
        <span className={`rounded-full px-2.5 py-0.5 text-[9px] font-bold ${CHIP[chipTone]}`}>{chip}</span>
        <Link to={to} aria-label={`See details: ${label}`} className="shrink-0 rounded-full bg-white px-2.5 py-0.5 text-[8px] font-bold text-gray-700 ring-1 ring-gray-300 hover:bg-gray-100">
          See Details
        </Link>
      </div>
    </article>
  )
}