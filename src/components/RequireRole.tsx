import { Outlet } from 'react-router-dom'
import { useAuth } from '../context/auth'
import NotFound from '../pages/NotFound'
import type { SessionUser } from '../types'

// Guards a group of pages by role (for example the staff and admin pages).
// Anyone who is not allowed in sees the normal "Page not found", so a customer cannot even tell these pages exist.
// This only keeps the screens tidy. The backend must also check the role on every request.
export default function RequireRole({ roles }: { roles: SessionUser['role'][] }) {
  const { user } = useAuth()
  if (!user || !roles.includes(user.role)) return <NotFound />
  return <Outlet />
}