import { Link } from 'react-router-dom'
import { BellIcon } from '@heroicons/react/24/solid'
import { useNotifications } from '../context/notifications'
import { useGuestPrompt } from '../context/guestPrompt'

// The bell in the top corner of the customer pages. Opens Notifications and shows a dot when something is unread.
export default function NotificationBell() {
  const { unreadCount } = useNotifications()
  const { isGuest, openGuestPrompt } = useGuestPrompt()
  return (
    <Link
      to="/notifications"
      onClick={(e) => {
        if (isGuest) {
          e.preventDefault()
          openGuestPrompt()
        }
      }}
      aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
      className="relative p-1 text-navy"
    >
      <BellIcon className="h-7 w-7" />
      {unreadCount > 0 && <span aria-hidden="true" className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-red-500" />}
    </Link>
  )
}