import { Outlet } from 'react-router-dom'
import bg from '../../assets/Background.png'
import StaffSidebar from './StaffSidebar'

// Shell for every staff page: navy menu on the left, textured background on the right.
// The background is pinned to the screen so it does not move when the page scrolls or changes length.
export default function StaffLayout() {
  return (
    <div className="min-h-dvh bg-[#f4f2ec]">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${bg})` }}
      />
      <StaffSidebar />
      <main className="relative z-10 min-h-dvh pl-16 lg:pl-44">
        <div className="mx-auto max-w-[1400px] p-4 lg:p-6">
          <Outlet />
        </div>
      </main>
    </div>
  )
}