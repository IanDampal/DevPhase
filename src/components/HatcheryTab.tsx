import { useEffect, useState } from 'react'
import { getHarvests } from '../api/harvests'
import type { Harvest, HarvestFeed, HarvestStatus } from '../types'

const BADGE: Record<HarvestStatus, { label: string; className: string }> = {
  available: { label: 'Available', className: 'bg-green-100 text-green-700' },
  limited: { label: 'Limited', className: 'bg-amber-100 text-amber-700' },
  in_production: { label: 'Coming soon', className: 'bg-gray-200 text-gray-600' },
}

// ₱120 for whole prices, ₱2.50 for prices with centavos
function money(n: number) {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
  }).format(n)
}

function shortDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function isToday(iso: string) {
  return new Date(iso).toDateString() === new Date().toDateString()
}

function quantityText(h: Harvest) {
  if (h.quantity === null) return ''
  const unit = h.unit === 'piece' ? 'pieces' : h.unit
  return `${h.quantity} ${unit} ${h.status === 'limited' ? 'remaining' : 'ready'}`
}

function HarvestCard({ h }: { h: Harvest }) {
  const badge = BADGE[h.status]
  let details = `Batch ${h.batchCode}`
  if (h.harvestedAt) details += ` · Harvested ${shortDate(h.harvestedAt)}`
  else if (h.status === 'in_production') details = h.note ?? 'Still in production'
  else if (h.note) details += ` · ${h.note}`

  return (
    <li className="rounded-2xl bg-white p-4 shadow-[0_4px_12px_rgba(0,0,0,0.12)]">
      <div className="flex items-start justify-between gap-2">
        <p className="text-base font-extrabold text-navy">{h.name}</p>
        <span className={`rounded-full px-3 py-0.5 text-[10px] font-bold ${badge.className}`}>{badge.label}</span>
      </div>
      <p className="mt-0.5 text-[11px] font-semibold text-gray-500">{details}</p>

      <div className="mt-3 flex items-end justify-between">
        {h.price === null ? (
          <p className="text-lg font-extrabold text-gray-400">Price to be announced</p>
        ) : (
          <p className="text-2xl font-extrabold text-navy">
            {money(h.price)}
            <span className="ml-1 text-xs font-semibold text-gray-500">/ {h.unit}</span>
          </p>
        )}
        <p className="text-[11px] font-semibold text-gray-500">{quantityText(h)}</p>
      </div>
    </li>
  )
}

export default function HatcheryTab() {
  const [feed, setFeed] = useState<HarvestFeed | null>(null)

  useEffect(() => {
    let cancelled = false
    getHarvests().then((data) => {
      if (!cancelled) setFeed(data)
    })
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="mt-5">
      <section className="relative overflow-hidden rounded-3xl bg-navy px-5 py-5 shadow-xl">
        <span className="absolute right-4 top-4 rounded-full bg-gold px-3 py-1 text-[10px] font-extrabold text-black">
          FRESH PICKS
        </span>
        <p className="text-[10px] font-bold text-white/80">THIS WEEK&apos;S HARVEST</p>
        <h2 className="mt-1 text-3xl font-extrabold leading-tight text-gold">
          FRESH FROM
          <br />
          OUR PONDS
        </h2>
        <p className="mt-2 text-xs font-semibold text-white">Locally raised. Freshly harvested.</p>
      </section>

      <h3 className="mt-6 text-xl font-extrabold text-navy">Available harvests</h3>
      <p className="text-[11px] font-semibold text-gray-500">
        Prices per unit · {feed ? (isToday(feed.updatedAt) ? 'Updated today' : `Updated ${shortDate(feed.updatedAt)}`) : 'Loading...'}
      </p>

      {!feed ? (
        <p className="mt-8 text-center text-sm font-semibold text-gray-500">Loading...</p>
      ) : feed.harvests.length === 0 ? (
        <p className="mt-8 text-center text-sm font-semibold text-gray-500">No harvests announced yet.</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {feed.harvests.map((h) => (
            <HarvestCard key={h.id} h={h} />
          ))}
        </ul>
      )}
    </div>
  )
}