import { lazy, Suspense, useState, useEffect, useLayoutEffect } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import api from './api/api'
import useLive from './utils/live'
import Landing from './pages/Landing'
import Register from './pages/Register'
import Login from './pages/Login'
import NotFound from './pages/NotFound'
import UnderConstruction from './pages/UnderConstruction'
import DashboardSkeleton from './components/DashboardSkeleton'
import { applySeo } from './seo'
import { scrollToTop } from './utils/scroll'

// Loaded only when opened, so public pages stay light
const AdminLogin = lazy(() => import('./pages/AdminLogin'))
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'))
const HostelDashboard = lazy(() => import('./pages/HostelDashboard'))
const StudentDashboard = lazy(() => import('./pages/StudentDashboard'))

const wait = (fallback, page) => <Suspense fallback={fallback}>{page}</Suspense>

function PageChange() {
  const { pathname } = useLocation()
  useLayoutEffect(scrollToTop, [pathname])
  useEffect(() => {
    applySeo(pathname)
    if (pathname !== '/hostel') localStorage.removeItem('hostelActiveTab')
    if (pathname !== '/user') localStorage.removeItem('studentActiveTab')
  }, [pathname])
  return null
}

export default function App() {
  const [siteStatus, setSiteStatus] = useState({ underConstruction: false, message: '' })

  const loadSiteStatus = () => api.get('/v2/site-status').then((res) => setSiteStatus(res.data)).catch(() => false)

  useEffect(() => {
    loadSiteStatus()
  }, [])

  useLive(loadSiteStatus)

  return (
    <BrowserRouter>
      <PageChange />
      <Toaster position="top-center" />
      <Routes>
        <Route path="/admin-login" element={wait(<div className="min-vh-100 hl-auth-bg" />, <AdminLogin />)} />
        <Route path="/admin" element={wait(<div className="min-vh-100 hl-auth-bg" />, <AdminDashboard />)} />
        {siteStatus.underConstruction ? (
          <Route path="*" element={<UnderConstruction message={siteStatus.message} />} />
        ) : (
          <>
            <Route path="/" element={<Landing />} />
            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<Login />} />
            <Route path="/hostel" element={wait(<DashboardSkeleton role="hostel" tab={localStorage.getItem('hostelActiveTab') || 'overview'} />, <HostelDashboard />)} />
            <Route path="/user" element={wait(<DashboardSkeleton role="hosteller" tab={localStorage.getItem('studentActiveTab') || 'overview'} />, <StudentDashboard />)} />
            <Route path="*" element={<NotFound />} />
          </>
        )}
      </Routes>
    </BrowserRouter>
  )
}
