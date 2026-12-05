import { useState } from 'react'
import { ChevronDownIcon } from '@heroicons/react/24/solid'
import EesuTransaction from '../../components/staff/EesuTransaction'
import FmuTransaction from '../../components/staff/FmuTransaction'
import StaffTopBar from '../../components/staff/StaffTopBar'
import { UNITS } from '../../mocks/transactions'

// Transaction page. The unit dropdown switches between the EESU enterprises (POS / sales logging) and FMU bookings.
export default function Transaction() {
  const [unitCode, setUnitCode] = useState(UNITS[0].code)
  const [search, setSearch] = useState('')
  const unit = UNITS.find((u) => u.code === unitCode) ?? UNITS[0]

  return (
    <div className="space-y-4">
      <StaffTopBar search={search} onSearchChange={setSearch} />

      <div className="flex flex-wrap items-center gap-3">
        <label className="relative">
          <span className="sr-only">Unit</span>
          <select
            value={unit.code}
            onChange={(e) => {
              setUnitCode(e.target.value)
              setSearch('')
            }}
            className="appearance-none rounded-md bg-white py-2 pl-3 pr-7 text-[11px] font-bold text-gray-700 shadow-sm outline-none focus:ring-2 focus:ring-brand"
          >
            {UNITS.map((u) => (
              <option key={u.code} value={u.code}>
                {u.code}
              </option>
            ))}
          </select>
          <ChevronDownIcon className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-gray-500" />
        </label>
        <h1 className="text-lg font-extrabold uppercase tracking-tight text-navy">{unit.name}</h1>
      </div>

      {unit.code === 'FMU' ? <FmuTransaction /> : <EesuTransaction search={search} />}
    </div>
  )
}