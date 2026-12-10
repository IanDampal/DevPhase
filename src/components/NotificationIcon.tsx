import { MegaphoneIcon, ReceiptPercentIcon } from '@heroicons/react/24/outline'
import type { NotificationIcon as IconName } from '../types'

const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

// Small icons for the notification tiles (heroicons has no shirt or fish).
export default function NotificationIcon({ name, className = 'h-5 w-5' }: { name: IconName; className?: string }) {
  if (name === 'megaphone') return <MegaphoneIcon className={className} />
  if (name === 'receipt') return <ReceiptPercentIcon className={className} />
  if (name === 'shirt') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...common}>
        <path d="M9 3 3 6l2 4 3-1.5V20h8V8.5L19 10l2-4-6-3c0 1.2-1.3 2-3 2s-3-.8-3-2z" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...common}>
      <path d="M3 12c3-5 9-6 13-2l5-3v10l-5-3c-4 4-10 3-13-2z" />
      <circle cx="7.5" cy="11.5" r="0.7" fill="currentColor" />
    </svg>
  )
}