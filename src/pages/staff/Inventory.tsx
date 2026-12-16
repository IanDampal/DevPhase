import { useEffect, useState } from 'react'
import { ChevronDownIcon } from '@heroicons/react/24/solid'
import { getEnterprises } from '../../api/staffTransaction'
import { getInventory } from '../../api/staffInventory'
import AddProductModal from '../../components/staff/AddProductModal'
import HatcheryInventory from '../../components/staff/HatcheryInventory'
import InventoryTable from '../../components/staff/InventoryTable'
import ManageStockModal from '../../components/staff/ManageStockModal'
import QrLabelsModal from '../../components/staff/QrLabelsModal'
import { requestedItemIds } from '../../api/staffDashboard'
import RestockRequestModal from '../../components/staff/RestockRequestModal'
import StaffTopBar from '../../components/staff/StaffTopBar'
import { inventoryStatus } from '../../lib/inventory'
import { UNIT } from '../../mocks/transactions'
import type { Enterprise, InventoryVariant, RestockItem } from '../../types'

// What to order for a variant: its reorder point, or 10 units when none is set.
function toRestockItem(v: InventoryVariant): RestockItem {
  return {
    id: v.id,
    name: v.name,
    subtitle: v.size ? `Size: ${v.size}` : v.color || `SKU: ${v.sku}`,
    stock: v.stock,
    suggestedQty: v.reorderPoint > 0 ? v.reorderPoint : 10,
    image: v.image,
  }
}

export default function Inventory() {
  const [hubs, setHubs] = useState<Enterprise[]>([])
  const [hubId, setHubId] = useState('')
  const [data, setData] = useState<{ hubId: string; list: InventoryVariant[] } | null>(null)
  const [search, setSearch] = useState('')
  const [addOpen, setAddOpen] = useState(false)
  const [qrOpen, setQrOpen] = useState(false)
  const [manageFor, setManageFor] = useState<InventoryVariant | null>(null)
  const [requestFor, setRequestFor] = useState<InventoryVariant | 'any' | null>(null)
  const [notice, setNotice] = useState('')
  const [requested, setRequested] = useState<number[]>(requestedItemIds)
  const [hatcheryModal, setHatcheryModal] = useState<'post' | 'log' | null>(null)

  useEffect(() => {
    let cancelled = false
    getEnterprises().then((list) => {
      if (cancelled) return
      setHubs(list)
      setHubId(list[0]?.id ?? '')
    })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!hubId) return
    let cancelled = false
    getInventory(hubId).then((list) => {
      if (!cancelled) setData({ hubId, list })
    })
    return () => {
      cancelled = true
    }
  }, [hubId])

  useEffect(() => {
    if (!notice) return
    const id = setTimeout(() => setNotice(''), 4000)
    return () => clearTimeout(id)
  }, [notice])

  const isHatchery = hubId === 'hatchery'
  const variants = data?.hubId === hubId ? data.list : null
  // items that need restocking, emptiest first (used by the top "Request stock" button)
  const needStock = (variants ?? []).filter((v) => inventoryStatus(v) !== 'in').sort((a, b) => a.stock - b.stock)
  const label = (v: InventoryVariant) => `${v.name}${v.size ? ` (${v.size})` : ''}`

  function selectHub(id: string) {
    if (id === hubId) return
    setHubId(id)
    setHatcheryModal(null)
    setQrOpen(false)
    setSearch('')
  }

  function replaceVariant(next: InventoryVariant) {
    setData((cur) => (cur && cur.hubId === next.hubId ? { ...cur, list: cur.list.map((x) => (x.id === next.id ? next : x)) } : cur))
  }

  const requestItem = requestFor === 'any' ? (needStock[0] ?? (variants ?? [])[0]) : requestFor

  return (
    <div className="space-y-4">
      <StaffTopBar search={search} onSearchChange={setSearch} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <label className="relative">
            <span className="sr-only">Unit</span>
            <select className="appearance-none rounded-md bg-white py-2 pl-3 pr-7 text-[11px] font-bold text-gray-700 shadow-sm outline-none focus:ring-2 focus:ring-brand" defaultValue={UNIT.code}>
              <option value={UNIT.code}>{UNIT.code}</option>
            </select>
            <ChevronDownIcon className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-gray-500" />
          </label>
          <h1 className="text-lg font-extrabold uppercase tracking-tight text-navy">{UNIT.name}</h1>
        </div>
        {isHatchery ? (
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setHatcheryModal('post')} className="rounded-full bg-white px-5 py-2 text-[11px] font-bold text-gray-700 shadow-sm transition hover:bg-gray-50">
              + Post Harvest Announcement
            </button>
            <button type="button" onClick={() => setHatcheryModal('log')} className="rounded-full bg-navy px-5 py-2 text-[11px] font-bold text-white shadow-sm transition hover:bg-brand">
              + Log Harvest Stock
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <button type="button" disabled={!variants || variants.length === 0} onClick={() => setQrOpen(true)} className="rounded-full bg-white px-5 py-2 text-[11px] font-bold text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:opacity-50">
              Generate QR
            </button>
            <button type="button" disabled={!variants || variants.length === 0} onClick={() => setRequestFor('any')} className="rounded-full bg-white px-5 py-2 text-[11px] font-bold text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:opacity-50">
              Request stock
            </button>
            <button type="button" onClick={() => setAddOpen(true)} className="rounded-full bg-navy px-5 py-2 text-[11px] font-bold text-white shadow-sm transition hover:bg-brand">
              + Add product
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Hubs">
        {hubs.map((h) => (
          <button
            key={h.id}
            type="button"
            role="tab"
            aria-selected={h.id === hubId}
            onClick={() => selectHub(h.id)}
            className={`rounded-full px-6 py-2 text-[11px] font-extrabold tracking-wide shadow-sm transition ${h.id === hubId ? 'bg-navy text-white' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
          >
            {h.label}
          </button>
        ))}
      </div>

      {notice && (
        <p role="status" className="rounded-lg bg-emerald-50 px-4 py-2 text-[11px] font-bold text-emerald-700">
          {notice}
        </p>
      )}

      {isHatchery ? (
        <HatcheryInventory key={hubId} openModal={hatcheryModal} onCloseModal={() => setHatcheryModal(null)} search={search} onSearchChange={setSearch} onNotice={setNotice} />
      ) : (
        <InventoryTable key={hubId} variants={variants} search={search} onSearchChange={setSearch} onRequest={setRequestFor} onManage={setManageFor} requested={requested} />
      )}

      {requestItem && (
        <RestockRequestModal
          key={requestItem.id}
          item={toRestockItem(requestItem)}
          choices={requestFor === 'any' ? (needStock.length > 0 ? needStock : (variants ?? [])).map(toRestockItem) : undefined}
          onClose={() => setRequestFor(null)}
          onSubmitted={(itemId) => {
            setRequested(requestedItemIds())
            const v = (variants ?? []).find((x) => x.id === itemId)
            setNotice(`Restock request sent${v ? ` for ${label(v)} (${v.sku})` : ''}.`)
          }}
        />
      )}

      {manageFor && (
        <ManageStockModal
          variant={manageFor}
          onClose={() => setManageFor(null)}
          onSaved={(v) => {
            replaceVariant(v)
            setRequested(requestedItemIds())
            setNotice(`Stock updated: ${label(v)} (${v.sku}) now has ${v.stock} in stock.`)
          }}
        />
      )}

      {qrOpen && variants && (
        <QrLabelsModal
          variants={variants}
          onClose={() => setQrOpen(false)}
          onPrinted={(n) => setNotice(`QR labels ready: ${n} ${n === 1 ? 'label' : 'labels'} sent to the print page.`)}
        />
      )}

      {addOpen && (
        <AddProductModal
          hubs={hubs.filter((h) => h.id !== 'hatchery')} // hatchery items are added from the Hatchery tab
          defaultHubId={hubId}
          onClose={() => setAddOpen(false)}
          onAdded={(v) => {
            if (v.hubId === hubId) setData((cur) => (cur && cur.hubId === v.hubId ? { ...cur, list: [...cur.list, v] } : cur))
            else selectHub(v.hubId)
            setNotice(`Product added: ${label(v)} (${v.sku}).`)
          }}
        />
      )}
    </div>
  )
}