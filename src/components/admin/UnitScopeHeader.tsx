/* eslint-disable react-refresh/only-export-components -- these files also export small helpers used elsewhere */
import type { ReactNode } from 'react'
import { SCOPES, type UnitScope } from '../../lib/unitScope'

export const scopeTab = (on: boolean) => `h-7 min-w-20 rounded-full px-4 text-[10px] font-bold shadow-sm transition ${on ? 'bg-navy text-white' : 'bg-white text-gray-800 hover:bg-gray-50'}`

interface UnitScopeHeaderProps {
  scope: UnitScope
  onScopeChange: (s: UnitScope) => void
  tabs: { id: string; label: string }[]
  tab: string
  onTabChange: (id: string) => void
  onAdd?: () => void // shows the "+ Add" tab when given
  action?: ReactNode // sits at the right end of the tabs row (for example an Export button)
}

// The EESU / FMU / All dropdown with the unit title, and the row of unit tabs under it. Shared by the admin Forecast and Reports pages.
export default function UnitScopeHeader({ scope, onScopeChange, tabs, tab, onTabChange, onAdd, action }: UnitScopeHeaderProps) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <select value={scope} onChange={(e) => onScopeChange(e.target.value as UnitScope)} aria-label="Business unit" className="h-8 rounded-full bg-white px-3 text-[10px] font-bold text-gray-800 shadow-sm outline-none focus:ring-2 focus:ring-brand">
          {SCOPES.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
        <h1 className="text-lg font-extrabold tracking-wide text-gray-900">{SCOPES.find((s) => s.id === scope)!.title}</h1>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Unit" className="flex flex-wrap gap-2">
          <button type="button" aria-pressed={tab === 'all'} onClick={() => onTabChange('all')} className={scopeTab(tab === 'all')}>
            All
          </button>
          {tabs.map((t) => (
            <button key={t.id} type="button" aria-pressed={tab === t.id} onClick={() => onTabChange(t.id)} className={scopeTab(tab === t.id)}>
              {t.label}
            </button>
          ))}
          {onAdd && (
            <button type="button" onClick={onAdd} className={scopeTab(false)}>
              + Add
            </button>
          )}
        </div>
        {action}
      </div>
    </>
  )
}