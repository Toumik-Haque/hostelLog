import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import api from './api/api'
import useLive from './utils/live'
import Landing from './pages/Landing'
import Register from './pages/Register'
import Login from './pages/Login'
import AdminLogin from './pages/AdminLogin'
import AdminDashboard from './pages/AdminDashboard'
import HostelDashboard from './pages/HostelDashboard'
import StudentDashboard from './pages/StudentDashboard'
import UnderConstruction from './pages/UnderConstruction'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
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
      <ScrollToTop />
      <Toaster position="top-center" />
      <Routes>
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminDashboard />} />
        {siteStatus.underConstruction ? (
          <Route path="*" element={<UnderConstruction message={siteStatus.message} />} />
        ) : (
          <>
            <Route path="/" element={<Landing />} />
            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<Login />} />
            <Route path="/hostel" element={<HostelDashboard />} />
            <Route path="/user" element={<StudentDashboard />} />
          </>
        )}
      </Routes>
    </BrowserRouter>
  )
}
