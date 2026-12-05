import { useCallback, useRef, useState } from 'react'
import { ChevronDownIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline'
import type { UnitFilter } from '../../lib/history'
import { useDismiss } from '../../lib/useDismiss'
import type { HistoryUnit, PaymentMethod } from '../../types'

export type Period = 'today' | '7' | '30'
const PERIODS: { value: Period; label: string }[] = [
  { value: 'today', label: 'Today' },
  { value: '7', label: '7 days' },
  { value: '30', label: '30 days' },
]
const METHODS: ('all' | PaymentMethod)[] = ['all', 'Cash', 'GCash', 'Salary Deduction']

export const chipBase = 'rounded-full px-4 py-1.5 text-[10px] font-bold shadow-sm transition'
export const chipOn = 'bg-navy text-white'
export const chipOff = 'bg-gray-100 text-gray-700 hover:bg-gray-200'

// A chip that opens a small menu (EESU or FMU) with the units under it.
export function UnitMenu({ group, units, filter, onChange }: { group: 'EESU' | 'FMU'; units: HistoryUnit[]; filter: UnitFilter; onChange: (f: UnitFilter) => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const close = useCallback(() => setOpen(false), [])
  useDismiss(ref, open, close)

  const mine = units.filter((u) => u.group === group)
  const active = filter.group === group
  const selected = active ? mine.find((u) => u.id === (filter as { id?: string }).id) : undefined
  const sections = Array.from(new Set(mine.map((u) => u.section).filter(Boolean)))

  const item = (text: string, on: boolean, f: UnitFilter) => (
    <button
      key={text}
      type="button"
      role="menuitemradio"
      aria-checked={on}
      onClick={() => {
        onChange(f)
        setOpen(false)
      }}
      className={`block w-full rounded-md px-3 py-1.5 text-left text-[10px] font-bold transition ${on ? 'bg-navy text-white' : 'text-gray-700 hover:bg-gray-100'}`}
    >
      {text}
    </button>
  )

  return (
    <div ref={ref} className="relative">
      <button type="button" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)} className={`${chipBase} flex items-center gap-1.5 ${active ? chipOn : chipOff}`}>
        {group}
        {selected ? ` · ${selected.label}` : ''}
        <ChevronDownIcon className="h-3 w-3" />
      </button>
      {open && (
        <div role="menu" aria-label={`${group} units`} className="absolute left-0 top-full z-20 mt-1 max-h-72 w-40 overflow-y-auto rounded-lg bg-white p-1 shadow-xl ring-1 ring-black/10">
          {item(`All ${group}`, active && !selected, { group })}
          {sections.length === 0
            ? mine.map((u) => item(u.label, selected?.id === u.id, { group, id: u.id }))
            : sections.map((s) => (
                <div key={s}>
                  <p className="px-3 pb-0.5 pt-1.5 text-[8px] font-bold tracking-wider text-gray-400">{s}</p>
                  {mine.filter((u) => u.section === s).map((u) => item(u.label, selected?.id === u.id, { group, id: u.id }))}
                </div>
              ))}
        </div>
      )}
    </div>
  )
}

interface HistoryFiltersProps {
  units: HistoryUnit[]
  unit: UnitFilter
  onUnit: (f: UnitFilter) => void
  method: 'all' | PaymentMethod
  onMethod: (m: 'all' | PaymentMethod) => void
  search: string
  onSearch: (v: string) => void
  period: Period
  onPeriod: (p: Period) => void
}

// Filter card: unit, payment method, period and a search box.
export default function HistoryFilters({ units, unit, onUnit, method, onMethod, search, onSearch, period, onPeriod }: HistoryFiltersProps) {
  return (
    <section className="space-y-3 rounded-2xl bg-white p-4 shadow-sm" aria-label="Filters">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <p className="w-16 text-[10px] font-extrabold text-gray-800">Unit</p>
          <button type="button" aria-pressed={unit.group === 'all'} onClick={() => onUnit({ group: 'all' })} className={`${chipBase} ${unit.group === 'all' ? chipOn : chipOff}`}>
            All
          </button>
          <UnitMenu group="EESU" units={units} filter={unit} onChange={onUnit} />
          <UnitMenu group="FMU" units={units} filter={unit} onChange={onUnit} />
        </div>
        <div className="flex items-center gap-2">
          <p className="text-[10px] font-extrabold text-gray-800">Period</p>
          <div className="flex overflow-hidden rounded-full bg-gray-100 p-0.5" role="group" aria-label="Period">
            {PERIODS.map((p) => (
              <button key={p.value} type="button" aria-pressed={period === p.value} onClick={() => onPeriod(p.value)} className={`rounded-full px-3 py-1 text-[10px] font-bold transition ${period === p.value ? 'bg-navy text-white' : 'text-gray-600 hover:bg-gray-200'}`}>
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <p className="w-16 text-[10px] font-extrabold text-gray-800">Payment</p>
          {METHODS.map((m) => (
            <button key={m} type="button" aria-pressed={method === m} onClick={() => onMethod(m)} className={`${chipBase} ${method === m ? chipOn : chipOff}`}>
              {m === 'all' ? 'All methods' : m}
            </button>
          ))}
        </div>
        <label className="relative min-w-56 flex-1 sm:max-w-sm">
          <span className="sr-only">Search receipt, customer or staff</span>
          <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={(e) => onSearch(e.target.value)} placeholder="Search receipt, customer or staff..." className="h-8 w-full rounded-full bg-gray-100 pl-9 pr-3 text-[10px] font-semibold text-gray-700 outline-none placeholder:text-gray-400 focus:ring-2 focus:ring-brand" />
        </label>
      </div>
    </section>
  )
}