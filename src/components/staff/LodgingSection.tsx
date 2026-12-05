import { useEffect, useState } from 'react'
import { getLodgingUnits } from '../../api/staffLodging'
import type { FmuSection, LodgingUnit } from '../../types'
import AddLodgingUnitModal from './AddLodgingUnitModal'
import DormitoryForm from './DormitoryForm'
import StaffHouseForm from './StaffHouseForm'
import VendorBillingForm from './VendorBillingForm'

// CLRSS side of the FMU page: pills for each lodging / service unit, then the form that matches how that unit is billed.
export default function LodgingSection({ section }: { section: FmuSection }) {
  const [units, setUnits] = useState<LodgingUnit[] | null>(null)
  const [activeId, setActiveId] = useState('')
  const [addOpen, setAddOpen] = useState(false)

  useEffect(() => {
    let cancelled = false
    getLodgingUnits(section.id).then((list) => {
      if (cancelled) return
      setUnits(list)
      setActiveId(list[0]?.id ?? '')
    })
    return () => {
      cancelled = true
    }
  }, [section.id])

  const unit = units?.find((u) => u.id === activeId)

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Lodging and service units">
        {(units ?? []).map((u) => (
          <button
            key={u.id}
            type="button"
            role="tab"
            aria-selected={u.id === activeId}
            onClick={() => setActiveId(u.id)}
            className={`rounded-full px-5 py-1.5 text-[11px] font-extrabold shadow-sm transition ${u.id === activeId ? 'bg-navy text-white' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
          >
            {u.label}
          </button>
        ))}
        <button type="button" onClick={() => setAddOpen(true)} className="rounded-full bg-white px-4 py-1.5 text-[11px] font-bold text-gray-600 shadow-sm transition hover:bg-gray-50">
          + Add
        </button>
      </div>

      {unit?.billing === 'salary' && <StaffHouseForm key={unit.id} unit={unit} />}
      {unit?.billing === 'tenant' && <DormitoryForm key={unit.id} unit={unit} />}
      {unit?.billing === 'stall' && <VendorBillingForm key={unit.id} unit={unit} />}
      {!unit && <p className="rounded-2xl bg-white p-6 text-center text-sm font-semibold text-gray-500 shadow-sm">{units ? 'No units yet. Use "+ Add" to create one.' : 'Loading units...'}</p>}

      {addOpen && (
        <AddLodgingUnitModal
          section={section}
          onClose={() => setAddOpen(false)}
          onAdded={(u) => {
            setUnits((list) => [...(list ?? []), u])
            setActiveId(u.id)
          }}
        />
      )}
    </div>
  )
}