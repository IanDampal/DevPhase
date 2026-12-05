import { useCallback, useEffect, useRef, useState } from 'react'
import { BellIcon } from '@heroicons/react/24/outline'
import { getStaffNotifications, markStaffNotificationsRead } from '../../api/staffDashboard'
import { useDismiss } from '../../lib/useDismiss'
import type { StaffNotification } from '../../types'

// Bell button with a drop-down list of notifications. Unread ones have a gray background.
export default function NotificationsPanel() {
  const ref = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState<StaffNotification[]>([])
  const [unread, setUnread] = useState<number[]>([])
  const close = useCallback(() => setOpen(false), [])
  useDismiss(ref, open, close)

  useEffect(() => {
    let cancelled = false
    getStaffNotifications().then((r) => {
      if (!cancelled) {
        setItems(r.items)
        setUnread(r.unreadIds)
      }
    })
    return () => {
      cancelled = true
    }
  }, [])

  function markRead(ids: number[]) {
    if (ids.length === 0) return
    setUnread((u) => u.filter((id) => !ids.includes(id)))
    void markStaffNotificationsRead(ids)
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Notifications"
        aria-expanded={open}
        className="relative flex h-11 w-11 items-center justify-center rounded-full bg-white text-navy shadow-sm transition hover:bg-gray-50"
      >
        <BellIcon className="h-5 w-5" />
      </button>

      {open && (
        <div role="dialog" aria-label="Notifications" className="absolute right-0 top-full z-30 mt-2 w-80 overflow-hidden rounded-lg bg-white shadow-2xl ring-1 ring-black/5">
          <div className="flex items-center justify-between px-4 py-3">
            <h2 className="text-[11px] font-extrabold tracking-wide text-gray-800">NOTIFICATIONS</h2>
            <button type="button" onClick={() => markRead(unread)} disabled={unread.length === 0} className="text-[10px] font-bold text-navy hover:underline disabled:text-gray-400 disabled:no-underline">
              Mark all as read
            </button>
          </div>

          <ul className="max-h-[60vh] overflow-y-auto">
            {items.map((n) => {
              const isUnread = unread.includes(n.id)
              return (
                <li key={n.id}>
                  <button
                    type="button"
                    onClick={() => markRead([n.id])}
                    className={`block w-full border-t border-gray-100 px-4 py-2.5 text-left transition hover:bg-gray-100 ${isUnread ? 'bg-gray-200' : 'bg-white'}`}
                  >
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="text-[11px] font-extrabold text-gray-900">{n.title}</span>
                      <span className="shrink-0 text-[9px] font-semibold text-gray-500">{n.time}</span>
                    </span>
                    <span className="mt-0.5 block text-[10px] font-medium leading-snug text-gray-600">{n.message}</span>
                  </button>
                </li>
              )
            })}
            {items.length === 0 && <li className="px-4 py-6 text-center text-xs font-semibold text-gray-500">No notifications.</li>}
          </ul>
        </div>
      )}
    </div>
  )
}