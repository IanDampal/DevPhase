import { Link } from 'react-router-dom'

// Shown for any address that does not exist, and also for staff/admin pages when the visitor is not allowed in
// (so a customer cannot tell that those pages exist).
export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-[#f4f2ec] px-8 text-center">
      <p className="text-6xl font-extrabold text-navy">404</p>
      <h1 className="mt-3 text-xl font-extrabold text-navy">Page not found</h1>
      <p className="mt-2 text-sm font-medium text-gray-500">The page you are looking for does not exist.</p>
      <Link to="/catalog" className="mt-6 rounded-full bg-navy px-8 py-3 text-sm font-bold text-white transition hover:bg-brand">
        Go to Home
      </Link>
    </div>
  )
}