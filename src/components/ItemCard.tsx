import { Link } from 'react-router-dom'
import { ChevronDoubleRightIcon } from '@heroicons/react/24/outline'
import { HeartIcon } from '@heroicons/react/24/solid'
import StatusPill from './StatusPill'
import type { StatusTone } from '../types'

interface ItemCardProps {
  title: string
  to: string
  status: { label: string; tone: StatusTone }
  image?: string
  priceText?: string
  chips?: string[] // e.g. size and color on the Saved Items page
  onRemoveFavorite?: () => void
  onOpen?: () => void
}

// Card used by Search and Saved Items.
export default function ItemCard({ title, to, status, image, priceText, chips, onRemoveFavorite, onOpen }: ItemCardProps) {
  return (
    <article className="relative flex flex-col rounded-3xl bg-white p-3 shadow-[0_6px_16px_rgba(0,0,0,0.15)]">
      {onRemoveFavorite && (
        <button
          onClick={onRemoveFavorite}
          aria-label={`Remove ${title} from favorites`}
          className="absolute right-3 top-3 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-navy text-white"
        >
          <HeartIcon className="h-4 w-4" />
        </button>
      )}

      {image ? (
        <img src={image} alt={title} className="h-32 w-full object-contain" />
      ) : (
        <div className="flex h-32 w-full items-center justify-center rounded-2xl bg-navy/10 text-5xl font-extrabold text-navy/40">
          {title.charAt(0)}
        </div>
      )}

      <h3 className="mt-2 text-sm font-extrabold leading-tight text-navy">{title}</h3>
      {priceText && <p className="mt-0.5 text-sm font-extrabold text-navy">{priceText}</p>}

      {chips && chips.length > 0 && (
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {chips.map((c) => (
            <span key={c} className="rounded-full bg-field px-2.5 py-0.5 text-[10px] font-semibold text-gray-600">
              {c}
            </span>
          ))}
        </div>
      )}

      <div className="mt-2">
        <StatusPill {...status} />
      </div>

      <Link
        to={to}
        onClick={onOpen}
        className="mt-3 flex items-center justify-center gap-1.5 rounded-full bg-navy py-2 text-[11px] font-extrabold text-white"
      >
        DETAILS
        <ChevronDoubleRightIcon className="h-3 w-3" />
      </Link>
    </article>
  )
}