import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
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
import RequireRole from './components/RequireRole'
import NotFound from './pages/NotFound'
import AuthProvider from './context/AuthProvider'
import FavoritesProvider from './context/FavoritesProvider'
import GuestPromptProvider from './context/GuestPromptProvider'

// Staff and admin pages are loaded only when someone opens them, so customers never download that code.
const StaffLogin = lazy(() => import('./pages/staff/StaffLogin'))
const StaffLayout = lazy(() => import('./components/staff/StaffLayout'))
const StaffDashboard = lazy(() => import('./pages/staff/Dashboard'))
const StaffForecast = lazy(() => import('./pages/staff/Forecast'))
const StaffTransaction = lazy(() => import('./pages/staff/Transaction'))
const StaffInventory = lazy(() => import('./pages/staff/Inventory'))
const StaffHistory = lazy(() => import('./pages/staff/History'))
const StaffAccount = lazy(() => import('./pages/staff/Account'))
const StaffReports = lazy(() => import('./pages/staff/Reports'))
const AdminLayout = lazy(() => import('./components/admin/AdminLayout'))
const AdminAnalytics = lazy(() => import('./pages/admin/Analytics'))
const AdminInventory = lazy(() => import('./pages/admin/Inventory'))
const AdminForecast = lazy(() => import('./pages/admin/Forecast'))
const AdminStaffAccounts = lazy(() => import('./pages/admin/StaffAccounts'))
const AdminReports = lazy(() => import('./pages/admin/Reports'))
const AdminAuditLog = lazy(() => import('./pages/admin/AuditLog'))
const AdminCustomers = lazy(() => import('./pages/admin/Customers'))
const AdminDashboard = lazy(() => import('./pages/admin/Dashboard'))
const StaffCustomer = lazy(() => import('./pages/staff/Customer'))
const StaffCustomerHistory = lazy(() => import('./pages/staff/CustomerHistory'))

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
          <Suspense fallback={null}>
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
            <Route path="/staff/login" element={<StaffLogin />} />
            <Route element={<RequireRole roles={['staff', 'admin']} />}>
              <Route element={<StaffLayout />}>
                <Route path="/staff/dashboard" element={<StaffDashboard />} />
                <Route path="/staff/forecast" element={<StaffForecast />} />
                <Route path="/staff/transaction" element={<StaffTransaction />} />
                <Route path="/staff/inventory" element={<StaffInventory />} />
                <Route path="/staff/history" element={<StaffHistory />} />
                <Route path="/staff/customer" element={<StaffCustomer />} />
                <Route path="/staff/customer/:id" element={<StaffCustomerHistory />} />
                <Route path="/staff/reports" element={<StaffReports />} />
                <Route path="/staff/account" element={<StaffAccount />} />
              </Route>
              <Route path="/pos" element={<Navigate to="/staff/dashboard" replace />} />
            </Route>
            <Route element={<RequireRole roles={['admin']} />}>
              <Route element={<AdminLayout />}>
                <Route path="/dashboard" element={<AdminDashboard />} />
                <Route path="/analytics" element={<AdminAnalytics />} />
                <Route path="/inventory" element={<AdminInventory />} />
                <Route path="/forecast" element={<AdminForecast />} />
                <Route path="/staff-accounts" element={<AdminStaffAccounts />} />
                <Route path="/reports" element={<AdminReports />} />
                <Route path="/audit-logs" element={<AdminAuditLog />} />
                <Route path="/customers" element={<AdminCustomers />} />
              </Route>
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
          </Suspense>
          </GuestPromptProvider>
        </BrowserRouter>
      </FavoritesProvider>
      </NotificationsProvider>
    </AuthProvider>
  )
}