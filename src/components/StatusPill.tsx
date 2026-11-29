import type { StatusTone } from '../types'

const TONES: Record<StatusTone, string> = {
  green: 'bg-green-100 text-green-700',
  amber: 'bg-amber-100 text-amber-700',
  red: 'bg-red-100 text-red-700',
  gray: 'bg-gray-200 text-gray-600',
}

export default function StatusPill({ label, tone }: { label: string; tone: StatusTone }) {
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold ${TONES[tone]}`}>{label}</span>
}