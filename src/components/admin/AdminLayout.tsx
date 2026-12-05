import { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { setStaffActor } from '../../api/staffAccount'
import bg from '../../assets/Background.png'
import { useAuth } from '../../context/auth'
import AdminSidebar from './AdminSidebar'

// Shell for every admin page: navy menu on the left, textured background on the right (same look as the staff pages).
export default function AdminLayout() {
  const { user } = useAuth()
  useEffect(() => {
    if (user) setStaffActor(user.name) // anything saved from the admin pages is recorded under this name
  }, [user])

  return (
    <div className="min-h-dvh bg-[#f4f2ec]">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: `url(${bg})` }} />
      <AdminSidebar />
      <main className="relative z-10 min-h-dvh pl-16 lg:pl-44">
        <div className="mx-auto max-w-[1400px] p-4 lg:p-6">
          <Outlet />
        </div>
      </main>
    </div>
  )
}