import { Link } from 'react-router-dom'
import { ArrowLeftIcon } from '@heroicons/react/24/outline'

export default function PageHeader({ title, backTo }: { title: string; backTo: string }) {
  return (
    <header className="flex items-center gap-3">
      <Link to={backTo} aria-label="Go back" className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-navy shadow">
        <ArrowLeftIcon className="h-4 w-4" />
      </Link>
      <h1 className="text-2xl font-extrabold tracking-tight text-navy">{title}</h1>
    </header>
  )
}