import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { configured } from './supabaseClient'
import Layout from './components/Layout'
import RequireRole from './auth/RequireRole'
import Home from './pages/Home'
import About from './pages/About'
import Privacy from './pages/Privacy'
import Contact from './pages/Contact'
import Login from './pages/Login'
import RegisterCitizen from './pages/RegisterCitizen'
import RegisterOrganization from './pages/RegisterOrganization'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import Account from './pages/Account'
import SetupNeeded from './pages/SetupNeeded'
import ComingSoon from './pages/ComingSoon'
import ReportNew from './pages/ReportNew'
import MyReports from './pages/MyReports'
import ReportDetail from './pages/ReportDetail'
import AdminReports from './admin/AdminReports'
import Categories from './admin/Categories'
import Departments from './admin/Departments'
import Officers from './admin/Officers'
import Organization from './admin/Organization'
import Assignments from './officer/Assignments'

// Loaded only when an admin opens the dashboard (keeps the map library out of the main download).
const Dashboard = lazy(() => import('./admin/Dashboard'))

export default function App() {
  if (!configured) return <SetupNeeded />

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<RegisterCitizen />} />
        <Route path="/register-organization" element={<RegisterOrganization />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/account" element={<RequireRole><Account /></RequireRole>} />

        {/* Phase 2 - citizen (done) */}
        <Route path="/reports/new" element={<RequireRole roles={['citizen']}><ReportNew /></RequireRole>} />
        <Route path="/reports" element={<RequireRole roles={['citizen']}><MyReports /></RequireRole>} />
        <Route path="/reports/:id" element={<RequireRole roles={['citizen']}><ReportDetail /></RequireRole>} />
        {/* Phase 3 - admin (done) */}
        <Route path="/admin/dashboard" element={<RequireRole roles={['admin']}><Suspense fallback={<div className="center-note">Loading…</div>}><Dashboard /></Suspense></RequireRole>} />
        <Route path="/admin/reports" element={<RequireRole roles={['admin']}><AdminReports /></RequireRole>} />
        <Route path="/admin/reports/:id" element={<RequireRole roles={['admin']}><ReportDetail admin /></RequireRole>} />
        <Route path="/admin/categories" element={<RequireRole roles={['admin']}><Categories /></RequireRole>} />
        <Route path="/admin/departments" element={<RequireRole roles={['admin']}><Departments /></RequireRole>} />
        <Route path="/admin/organization" element={<RequireRole roles={['admin']}><Organization /></RequireRole>} />
        <Route path="/admin/officers" element={<RequireRole roles={['admin']}><Officers /></RequireRole>} />
        {/* Phase 4 - officer (done) */}
        <Route path="/officer/assignments" element={<RequireRole roles={['officer']}><Assignments /></RequireRole>} />
        <Route path="/officer/reports/:id" element={<RequireRole roles={['officer']}><ReportDetail officer /></RequireRole>} />

        <Route path="*" element={<ComingSoon title="Page not found" notFound />} />
      </Route>
    </Routes>
  )
}
