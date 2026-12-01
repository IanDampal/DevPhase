import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Login from './pages/Login'
import Signup from './pages/Signup'
import ForgotPassword from './pages/ForgotPassword'
import VerifyCode from './pages/VerifyCode'
import ResetPassword from './pages/ResetPassword'
import Catalog from './pages/Catalog'
import ProductDetails from './pages/ProductDetails'
import Search from './pages/Search'
import Favorites from './pages/Favorites'
import Profile from './pages/Profile'
import PurchaseHistory from './pages/PurchaseHistory'
import AccountSettings from './pages/AccountSettings'
import ChangePassword from './pages/ChangePassword'
import PlainLayout from './components/PlainLayout'
import Notifications from './pages/Notifications'
import NotificationsProvider from './context/NotificationsProvider'
import CustomerLayout from './components/CustomerLayout'
import RequireAuth from './components/RequireAuth'
import AuthProvider from './context/AuthProvider'
import FavoritesProvider from './context/FavoritesProvider'
import GuestPromptProvider from './context/GuestPromptProvider'

// Temporary stand-in until each page is built.
function Placeholder({ title }: { title: string }) {
  return <div className="p-8 text-2xl font-bold text-navy">{title} (coming soon)</div>
}

export default function App() {
  return (
    <AuthProvider>
      <NotificationsProvider>
      <FavoritesProvider>
        <BrowserRouter>
          <GuestPromptProvider>
          <Routes>
            <Route path="/" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/verify-code" element={<VerifyCode />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route element={<CustomerLayout />}>
              <Route path="/catalog" element={<Catalog />} />
              <Route path="/catalog/:id" element={<ProductDetails />} />
              <Route path="/search" element={<Search />} />
              <Route path="/favorites" element={<Favorites />} />
              <Route element={<RequireAuth />}>
                <Route path="/profile" element={<Profile />} />
                <Route path="/profile/purchases" element={<PurchaseHistory />} />
                <Route path="/profile/purchases/:id" element={<Placeholder title="Receipt" />} />
              </Route>
            </Route>
            <Route element={<RequireAuth />}>
              <Route element={<PlainLayout />}>
                <Route path="/profile/settings" element={<AccountSettings />} />
                <Route path="/profile/settings/password" element={<ChangePassword />} />
                <Route path="/notifications" element={<Notifications />} />
              </Route>
            </Route>
            <Route path="/pos" element={<Placeholder title="POS" />} />
            <Route path="/dashboard" element={<Placeholder title="Admin Dashboard" />} />
          </Routes>
          </GuestPromptProvider>
        </BrowserRouter>
      </FavoritesProvider>
      </NotificationsProvider>
    </AuthProvider>
  )
}