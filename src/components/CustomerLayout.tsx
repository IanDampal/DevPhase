import { Outlet } from 'react-router-dom'
import BottomNav from './BottomNav'
import PageShell from './PageShell'

// Shared frame for the customer pages: textured background + bottom navigation.
export default function CustomerLayout() {
  return (
    <>
      <PageShell className="pb-28">
        <Outlet />
      </PageShell>
      <BottomNav />
    </>
  )
}