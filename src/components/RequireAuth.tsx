import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/auth'

// Pages that need an account (profile, purchase history). The catalog, search, and hostel/hatchery pages stay public.
export default function RequireAuth() {
  const { user } = useAuth()
  if (!user) return <Navigate to="/" replace state={{ message: 'Please log in to continue.' }} />
  return <Outlet />
}