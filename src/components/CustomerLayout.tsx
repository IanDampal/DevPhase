import { Outlet } from 'react-router-dom'
import bg from '../assets/Background.png'
import BottomNav from './BottomNav'

// Shared frame for the logged-in customer pages: textured background + bottom navigation.
export default function CustomerLayout() {
  return (
    <div className="min-h-screen bg-gray-200 flex justify-center">
      <div
        className="relative w-full max-w-md min-h-screen bg-[#f4f2ec] bg-cover bg-top pb-28"
        style={{ backgroundImage: `url(${bg})` }}
      >
        <Outlet />
      </div>
      <BottomNav />
    </div>
  )
}