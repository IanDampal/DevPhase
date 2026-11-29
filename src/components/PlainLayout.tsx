import { Outlet } from 'react-router-dom'
import PageShell from './PageShell'

// Same background as the customer pages, but no bottom navigation (used by form screens).
export default function PlainLayout() {
  return (
    <PageShell>
      <Outlet />
    </PageShell>
  )
}