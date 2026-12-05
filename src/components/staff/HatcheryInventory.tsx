import { useEffect, useState } from 'react'
import { PencilSquareIcon, TrashIcon } from '@heroicons/react/24/outline'
import { deleteAnnouncement, getAnnouncements, getHatcheryItems } from '../../api/staffHatchery'
import { formatDate, toISO } from '../../lib/dateRange'
import { hatcheryStatus, isFeed, totalsText } from '../../lib/hatchery'
import { trimNumber } from '../../lib/staffFormat'
import type { HarvestAnnouncement, HatcheryItem } from '../../types'
import AddHatcheryItemModal from './AddHatcheryItemModal'
import AnnouncementModal from './AnnouncementModal'
import HatcheryStockModal from './HatcheryStockModal'
import HatcheryStockTable from './HatcheryStockTable'

interface HatcheryInventoryProps {
  openModal: 'post' | 'log' | null // opened by the buttons at the top of the page
  onCloseModal: () => void
  search: string
  onSearchChange: (v: string) => void
  onNotice: (text: string) => void
}

function StatCard({ label, value, note, danger }: { label: string; value: string; note: string; danger?: boolean }) {
  return (
    <div className="rounded-xl bg-white p-4 shadow-sm">
      <p className="text-[10px] font-bold text-gray-500">{label}</p>
      <p className={`mt-1 text-2xl font-extrabold leading-tight ${danger ? 'text-red-600' : 'text-navy'}`}>{value}</p>
      <p className="mt-0.5 text-[9px] font-medium text-gray-400">{note}</p>
    </div>
  )
}

// Inventory tab for the Hatchery: summary cards, upcoming harvest announcements and the stock table.
export default function HatcheryInventory({ openModal, onCloseModal, search, onSearchChange, onNotice }: HatcheryInventoryProps) {
  const today = toISO(new Date())
  const [items, setItems] = useState<HatcheryItem[] | null>(null)
  const [announcements, setAnnouncements] = useState<HarvestAnnouncement[] | null>(null)
  const [updating, setUpdating] = useState<HatcheryItem | null>(null)
  const [editing, setEditing] = useState<HarvestAnnouncement | null>(null)
  const [removing, setRemoving] = useState<HarvestAnnouncement | null>(null)

  useEffect(() => {
    let cancelled = false
    Promise.all([getHatcheryItems(), getAnnouncements()]).then(([i, a]) => {
      if (cancelled) return
      setItems(i)
      setAnnouncements(a)
    })
    return () => {
      cancelled = true
    }
  }, [])

  const list = items ?? []
  const upcoming = (announcements ?? []).filter((a) => a.date >= today).sort((a, b) => (a.date < b.date ? -1 : 1))
  const next = upcoming[0]
  const soldOut = list.filter((i) => hatcheryStatus(i) === 'sold-out').length
  const feeds = list.filter(isFeed)
  const feedBags = feeds.reduce((sum, i) => sum + i.stock, 0)

  function upsertAnnouncement(a: HarvestAnnouncement) {
    setAnnouncements((cur) => {
      const rest = (cur ?? []).filter((x) => x.id !== a.id)
      return [...rest, a]
    })
    onNotice(`Harvest announcement published: ${a.itemName}, ${formatDate(a.date)}.`)
  }

  async function confirmRemove() {
    if (!removing) return
    await deleteAnnouncement(removing.id)
    setAnnouncements((cur) => (cur ?? []).filter((x) => x.id !== removing.id))
    onNotice(`Announcement removed: ${removing.itemName}, ${formatDate(removing.date)}.`)
    setRemoving(null)
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Active Products" value={String(list.length)} note="Listed harvest products" />
        <StatCard label="Available to Sell" value={totalsText(list.filter((i) => !isFeed(i))) || '0'} note={feedBags > 0 ? `Plus ${feedBags} Bags of feeds` : 'No feeds in stock'} />
        <StatCard label="Next Harvest Date" value={next ? formatDate(next.date) : 'None yet'} note={next ? `• ${next.itemName}` : 'No upcoming announcement'} />
        <StatCard label="Sold Out Items" value={String(soldOut)} note="Not available for sale" danger={soldOut > 0} />
      </div>

      <section className="rounded-2xl bg-white p-5 shadow-sm" aria-label="Upcoming harvest announcements">
        <h2 className="text-base font-extrabold text-navy">Upcoming Harvest Announcements</h2>
        <p className="text-[11px] font-medium text-gray-500">Keep buyers informed of your next harvest</p>
        <ul className="mt-3 space-y-2">
          {!announcements && <li className="py-3 text-center text-[11px] font-semibold text-gray-500">Loading announcements...</li>}
          {announcements && upcoming.length === 0 && <li className="rounded-lg bg-gray-100 px-4 py-3 text-center text-[11px] font-semibold text-gray-500">No upcoming harvests. Use &quot;+ Post Harvest Announcement&quot; to schedule one.</li>}
          {upcoming.map((a) => (
            <li key={a.id} className="flex items-center justify-between gap-3 rounded-lg border-l-4 border-gold bg-gray-50 px-4 py-2.5">
              <p className="min-w-0 text-[11px] font-bold text-gray-800">
                {a.itemName} Harvest — {formatDate(a.date)} <span className="font-medium text-gray-500">(Est. {trimNumber(a.yieldQty)} {a.yieldUnit})</span>
              </p>
              <div className="flex shrink-0 items-center gap-2">
                <span className="rounded-full bg-gold px-3 py-0.5 text-[9px] font-bold text-navy">Scheduled</span>
                <button type="button" onClick={() => setEditing(a)} aria-label={`Edit ${a.itemName} announcement`} className="flex h-7 w-7 items-center justify-center rounded-md text-brand hover:bg-gray-200">
                  <PencilSquareIcon className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => setRemoving(a)} aria-label={`Delete ${a.itemName} announcement`} className="flex h-7 w-7 items-center justify-center rounded-md text-red-500 hover:bg-red-50">
                  <TrashIcon className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <HatcheryStockTable items={items} search={search} onSearchChange={onSearchChange} onUpdate={setUpdating} />

      {updating && (
        <HatcheryStockModal
          item={updating}
          onClose={() => setUpdating(null)}
          onSaved={(i) => {
            setItems((cur) => (cur ?? []).map((x) => (x.id === i.id ? i : x)))
            onNotice(`Stock updated: ${i.name} now has ${i.stock} ${i.unit}.`)
          }}
        />
      )}

      {openModal === 'log' && (
        <AddHatcheryItemModal
          onClose={onCloseModal}
          onAdded={(i) => {
            setItems((cur) => [...(cur ?? []), i])
            onNotice(`Product added: ${i.name} (${i.code}).`)
          }}
        />
      )}

      {(openModal === 'post' || editing) && (
        <AnnouncementModal
          items={list}
          editing={editing}
          onClose={() => {
            setEditing(null)
            onCloseModal()
          }}
          onSaved={upsertAnnouncement}
        />
      )}

      {removing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onMouseDown={(e) => e.target === e.currentTarget && setRemoving(null)}>
          <div role="alertdialog" aria-modal="true" aria-labelledby="rm-ann-title" className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <h2 id="rm-ann-title" className="text-base font-extrabold text-navy">
              Remove this announcement?
            </h2>
            <p className="mt-1 text-xs font-medium text-gray-600">
              {removing.itemName}, {formatDate(removing.date)}. Buyers will no longer see it.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button type="button" onClick={() => setRemoving(null)} className="rounded-lg border border-gray-300 py-2.5 text-xs font-bold text-gray-700 transition hover:bg-gray-50">
                Keep it
              </button>
              <button type="button" onClick={() => void confirmRemove()} className="rounded-lg bg-red-600 py-2.5 text-xs font-bold text-white transition hover:bg-red-700">
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}