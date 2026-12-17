import { useEffect, useState } from 'react'
import { getBookings, getFacilities, getSections } from '../../api/staffFacilities'
import { toISO } from '../../lib/dateRange'
import type { Booking, Facility, FmuSection } from '../../types'
import AddFacilityModal from './AddFacilityModal'
import AvailabilityCalendar from './AvailabilityCalendar'
import BookingForm from './BookingForm'
import LodgingSection from './LodgingSection'

const monthOf = (iso: string) => ({ year: Number(iso.slice(0, 4)), month: Number(iso.slice(5, 7)) - 1 })

// FMU side of the transaction page: sections, facility tabs, availability calendar and the booking form.
export default function FmuTransaction() {
  const today = toISO(new Date())
  const [sections, setSections] = useState<FmuSection[]>([])
  const [facilities, setFacilities] = useState<Facility[]>([])
  const [sectionId, setSectionId] = useState('')
  const [facilityId, setFacilityId] = useState('')
  const [bookingsFor, setBookingsFor] = useState<{ id: string; list: Booking[] } | null>(null)
  const [selected, setSelected] = useState(today)
  const [view, setView] = useState(monthOf(today))
  const [addOpen, setAddOpen] = useState(false)

  useEffect(() => {
    let cancelled = false
    Promise.all([getSections(), getFacilities()]).then(([s, f]) => {
      if (cancelled) return
      setSections(s)
      setFacilities(f)
      setSectionId(s[0]?.id ?? '')
      setFacilityId(f.find((x) => x.sectionId === s[0]?.id)?.id ?? '')
    })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!facilityId) return
    let cancelled = false
    getBookings(facilityId).then((list) => {
      if (!cancelled) setBookingsFor({ id: facilityId, list })
    })
    return () => {
      cancelled = true
    }
  }, [facilityId])

  const section = sections.find((s) => s.id === sectionId)
  const tabs = facilities.filter((f) => f.sectionId === sectionId)
  const facility = facilities.find((f) => f.id === facilityId)
  const bookings = bookingsFor?.id === facilityId ? bookingsFor.list : null

  function selectSection(id: string) {
    if (id === sectionId) return
    setSectionId(id)
    setFacilityId(facilities.find((f) => f.sectionId === id)?.id ?? '')
  }

  function selectDate(iso: string) {
    setSelected(iso)
    setView(monthOf(iso))
  }

  const sectionTabs = (
    <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Sections">
      {sections.map((s) => (
        <button
          key={s.id}
          type="button"
          role="tab"
          aria-selected={s.id === sectionId}
          onClick={() => selectSection(s.id)}
          className={`rounded-full px-5 py-2 text-[11px] font-extrabold shadow-sm transition ${s.id === sectionId ? 'bg-navy text-white' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
        >
          {s.name}
        </button>
      ))}
    </div>
  )

  const facilityTabs = (
    <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Facilities">
      {tabs.map((f) => (
        <button
          key={f.id}
          type="button"
          role="tab"
          aria-selected={f.id === facilityId}
          onClick={() => setFacilityId(f.id)}
          className={`rounded-full px-5 py-1.5 text-[11px] font-extrabold shadow-sm transition ${f.id === facilityId ? 'bg-navy text-white' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
        >
          {f.label}
        </button>
      ))}
      <button type="button" onClick={() => setAddOpen(true)} disabled={!section} className="rounded-full bg-white px-4 py-1.5 text-[11px] font-bold text-gray-600 shadow-sm transition hover:bg-gray-50 disabled:opacity-50">
        + Add
      </button>
    </div>
  )

  const addModal = addOpen && section && section.kind === 'facilities' && (
    <AddFacilityModal
      section={section}
      onClose={() => setAddOpen(false)}
      onAdded={(f) => {
        setFacilities((list) => [...list, f])
        setFacilityId(f.id)
      }}
    />
  )

  // Venue and room sections: the booking form is a tall card on the right, the same size as the Transaction Details card.
  // The tabs and the calendar sit on the left (the calendar scrolls by itself) and the form stays put.
  if (section?.kind !== 'lodging' && facility) {
    return (
      <>
        <div className="grid gap-4 lg:h-[calc(100dvh-10.5rem)] lg:min-h-[34rem] lg:grid-cols-[minmax(0,1fr)_32rem]">
          <div className="flex min-w-0 flex-col gap-3 lg:min-h-0">
            {sectionTabs}
            {facilityTabs}
            <div className="min-w-0 pt-1 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:p-1">
              <AvailabilityCalendar facility={facility} bookings={bookings} selected={selected} view={view} onSelect={selectDate} onViewChange={setView} />
            </div>
          </div>
          <div className="min-w-0 lg:h-full lg:min-h-0">
            <BookingForm
              key={facility.id}
              facility={facility}
              checkIn={selected}
              onCheckInChange={selectDate}
              onSaved={(b) => setBookingsFor((cur) => (cur && cur.id === b.facilityId ? { ...cur, list: [...cur.list, b] } : cur))}
            />
          </div>
        </div>
        {addModal}
      </>
    )
  }

  return (
    <div className="space-y-3">
      {sectionTabs}

      {section?.kind === 'lodging' ? (
        <LodgingSection key={section.id} section={section} />
      ) : (
        <>
          {facilityTabs}
          <p className="rounded-2xl bg-white p-6 text-center text-sm font-semibold text-gray-500 shadow-sm">
            {sections.length === 0 ? 'Loading facilities...' : 'No facilities in this section yet. Use "+ Add" to create one.'}
          </p>
        </>
      )}

      {addModal}
    </div>
  )
}