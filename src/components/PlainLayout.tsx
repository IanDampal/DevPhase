import { Outlet } from 'react-router-dom'
import bg from '../assets/Background.png'

// Same textured background as the customer pages, but no bottom navigation (used by form screens).
export default function PlainLayout() {
  return (
    <div className="min-h-screen bg-gray-200 flex justify-center">
      <div
        className="relative w-full max-w-md min-h-screen bg-[#f4f2ec] bg-cover bg-top"
        style={{ backgroundImage: `url(${bg})` }}
      >
        <Outlet />
      </div>
    </div>
  )
}