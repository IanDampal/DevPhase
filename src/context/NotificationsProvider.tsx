import { useEffect, useState, type ReactNode } from 'react'
import { getNotifications } from '../api/notifications'
import type { AppNotification } from '../types'
import { useAuth } from './auth'
import { NotificationsContext } from './notifications'

const KEY = 'sims-read-notifications'
type ReadMap = Record<string, string[]> // email -> ids already read

function load(): ReadMap {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as ReadMap) : {}
  } catch {
    return {}
  }
}

// Loads the notifications once and remembers which ones each account has read (in this browser).
export default function NotificationsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const email = user?.email ?? ''
  const [items, setItems] = useState<AppNotification[] | null>(null)
  const [readMap, setReadMap] = useState<ReadMap>(load)

  useEffect(() => {
    let cancelled = false
    getNotifications(email).then((list) => !cancelled && setItems(list))
    return () => {
      cancelled = true
    }
  }, [email])

  const readIds = readMap[email] ?? []
  const isRead = (n: AppNotification) => Boolean(n.read) || readIds.includes(n.id)

  function save(ids: string[]) {
    const next = { ...readMap, [email]: ids }
    setReadMap(next)
    try {
      localStorage.setItem(KEY, JSON.stringify(next))
    } catch {
      /* storage blocked: keep it in memory only */
    }
  }

  const value = {
    items,
    isRead: (id: string) => {
      const n = items?.find((x) => x.id === id)
      return n ? isRead(n) : readIds.includes(id)
    },
    unreadCount: email && items ? items.filter((n) => !isRead(n)).length : 0,
    markRead: (id: string) => {
      if (email && !readIds.includes(id)) save([...readIds, id])
    },
    markAllRead: () => {
      if (email && items) save(items.map((n) => n.id))
    },
  }

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>
}