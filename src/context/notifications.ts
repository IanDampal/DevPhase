import { createContext, useContext } from 'react'
import type { AppNotification } from '../types'

export interface NotificationsValue {
  items: AppNotification[] | null // null while loading
  isRead: (id: string) => boolean
  unreadCount: number
  markRead: (id: string) => void
  markAllRead: () => void
}

export const NotificationsContext = createContext<NotificationsValue | null>(null)

export function useNotifications() {
  const ctx = useContext(NotificationsContext)
  if (!ctx) throw new Error('useNotifications must be used inside <NotificationsProvider>')
  return ctx
}