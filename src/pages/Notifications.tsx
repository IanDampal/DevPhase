import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeftIcon } from '@heroicons/react/24/outline'
import { useNotifications } from '../context/notifications'
import { dayGroup, timeLabel, type DayGroup } from '../lib/time'
import NotificationIcon from '../components/NotificationIcon'
import type { AppNotification, NotificationKind } from '../types'

type Filter = 'all' | NotificationKind

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'restock', label: 'Restock Alerts' },
  { id: 'announcement', label: 'Announcements' },
  { id: 'activity', label: 'My Activity' },
]

const GROUP_ORDER: DayGroup[] = ['Today', 'Yesterday', 'Earlier']

const TILE = { gold: 'bg-gold/25 text-navy', blue: 'bg-blue-100 text-navy' } as const

export default function Notifications() {
  const navigate = useNavigate()
  const { items, isRead, unreadCount, markRead, markAllRead } = useNotifications()
  const [filter, setFilter] = useState<Filter>('all')

  const shown: AppNotification[] = (items ?? []).filter((n) => filter === 'all' || n.kind === filter)
  const unreadShown = shown.filter((n) => !isRead(n.id)).length
  const firstId = shown[0]?.id

  return (
    <div className="px-4 pb-10 pt-5">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            aria-label="Go back"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-navy shadow"
          >
            <ArrowLeftIcon className="h-4 w-4" />
          </button>
          <h1 className="text-2xl font-extrabold tracking-tight text-navy">Notifications</h1>
        </div>
        <button
          onClick={markAllRead}
          disabled={unreadCount === 0}
          className="text-[11px] font-bold text-navy disabled:opacity-40"
        >
          Mark all read
        </button>
      </header>

      <div className="mt-4 flex gap-2.5" role="tablist">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            role="tab"
            aria-selected={filter === f.id}
            onClick={() => setFilter(f.id)}
            className={`rounded-full px-4 py-1.5 text-xs font-extrabold shadow ${filter === f.id ? 'bg-navy text-white' : 'bg-white text-navy'}`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {!items ? (
        <p className="mt-10 text-center text-sm font-semibold text-gray-500">Loading...</p>
      ) : shown.length === 0 ? (
        <p className="mt-10 rounded-3xl bg-white/90 p-6 text-center text-sm font-semibold text-gray-500 shadow">
          Nothing here yet. We&apos;ll let you know when saved items are restocked.
        </p>
      ) : (
        GROUP_ORDER.map((group) => {
          const list = shown.filter((n) => dayGroup(n.createdAt) === group)
          if (list.length === 0) return null
          return (
            <section key={group} className="mt-5" aria-label={group}>
              <h2 className="mb-2 text-sm font-extrabold text-navy">{group}</h2>
              <ul className="space-y-3">
                {list.map((n) => {
                  const unread = !isRead(n.id)
                  return (
                    <li key={n.id} className="relative">
                      {n.id === firstId && unreadShown > 0 && (
                        <span className="absolute -top-2 right-3 z-10 rounded-full bg-gold px-2.5 py-0.5 text-[10px] font-extrabold text-black shadow">
                          {unreadShown} new
                        </span>
                      )}
                      <Link
                        to={n.to}
                        onClick={() => markRead(n.id)}
                        className="flex gap-3 rounded-2xl bg-white p-4 shadow-[0_4px_14px_rgba(0,0,0,0.12)]"
                      >
                        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${TILE[n.tone]}`}>
                          <NotificationIcon name={n.icon} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-extrabold text-navy">{n.title}</span>
                          <span className="mt-0.5 block text-[12px] font-medium leading-snug text-gray-600">{n.body}</span>
                          <span className="mt-1.5 block text-[10px] font-semibold text-gray-400">{timeLabel(n.createdAt)}</span>
                        </span>
                        {unread && <span aria-label="Unread" className="mt-1 h-2 w-2 shrink-0 rounded-full bg-navy" />}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })
      )}
    </div>
  )
}