import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../api/api'
import BrandLogo from '../components/BrandLogo'
import AnnouncementCard from '../components/AnnouncementCard'
import SearchBox from '../components/SearchBox'
import ConfirmModal from '../components/ConfirmModal'
import useLive from '../utils/live'

export default function AdminDashboard() {
  const [hostels, setHostels] = useState([])
  const [underConstruction, setUnderConstruction] = useState(false)
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [confirmLogout, setConfirmLogout] = useState(false)
  const navigate = useNavigate()
  const token = localStorage.getItem('superAdminToken')
  const loaded = useRef(false)

  const fetchHostels = async () => {
    try {
      const [hRes, sRes] = await Promise.all([
        api.get('/v2/admin/hostels', { headers: { Authorization: `Bearer ${token}` } }),
        api.get('/v2/site-status')
      ])
      loaded.current = true
      setHostels(hRes.data)
      setUnderConstruction(sRes.data.underConstruction)
    } catch (err) {
      // A refresh that fails on a weak connection must not sign the admin out
      if (loaded.current && ![401, 403].includes(err.response?.status)) return false
      localStorage.removeItem('superAdminToken')
      navigate('/admin-login', { replace: true })
    }
  }

  const toggleUnderConstruction = async () => {
    try {
      const res = await api.post('/v2/admin/site-status', { underConstruction: !underConstruction }, { headers: { Authorization: `Bearer ${token}` } })
      setUnderConstruction(res.data.underConstruction)
      toast.success(res.data.underConstruction ? 'Under Construction mode ON' : 'Site is now LIVE')
    } catch {
      toast.error('Failed to update site status')
    }
  }

  useEffect(() => {
    if (!token) return navigate('/admin-login', { replace: true })
    fetchHostels()
  }, [])

  useLive(fetchHostels, token ? 'superAdminToken' : undefined)

  const handleAction = async (id, action) => {
    try {
      await api.post(`/v2/admin/hostels/${id}/${action}`, {}, { headers: { Authorization: `Bearer ${token}` } })
      toast.success(`Hostel ${action}d`)
      fetchHostels()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed')
    }
  }

  const logout = () => {
    localStorage.removeItem('superAdminToken')
    navigate('/admin-login')
  }

  const counts = {
    all: hostels.length,
    inactive: hostels.filter((h) => h.status === 'inactive').length,
    active: hostels.filter((h) => h.status === 'active').length,
    declined: hostels.filter((h) => h.status === 'declined').length
  }

  const filtered = hostels.filter((h) => {
    const matchesFilter = filter === 'all' || h.status === filter
    const q = search.toLowerCase()
    const matchesSearch = !q || h.name?.toLowerCase().includes(q) || h.email?.toLowerCase().includes(q) || h.hostelLogId?.toLowerCase().includes(q)
    return matchesFilter && matchesSearch
  })

  return (
    <div className="min-vh-100 hl-auth-bg d-flex flex-column">
      <nav className="sticky-top bg-white bg-opacity-75 border-bottom py-2 py-lg-3" style={{ backdropFilter: 'blur(12px)' }}>
        <div className="container d-flex justify-content-between align-items-center">
          <div className="d-inline-flex align-items-center gap-2" style={{ cursor: 'pointer' }} onClick={() => navigate('/')}>
            <BrandLogo className="fs-5" />
            <span className="badge bg-official rounded-pill ms-1">Admin</span>
          </div>
          <button
            className="btn btn-outline-danger btn-sm rounded-3 px-3 fw-semibold"
            onClick={() => setConfirmLogout(true)}
          >
            Logout
          </button>
        </div>
      </nav>

      <main className="container py-4 flex-grow-1">
        {/* Stats Row */}
        <div className="row g-3 mb-4">
          <div className="col-6 col-md-3">
            <div className="card hl-card p-3">
              <small className="text-muted">Total Hostels</small>
              <h3 className="fw-bold mb-0 mt-1" style={{ color: '#210064' }}>{counts.all}</h3>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="card hl-card p-3">
              <small className="text-muted">Pending</small>
              <h3 className="fw-bold mb-0 mt-1 text-warning">{counts.inactive}</h3>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="card hl-card p-3">
              <small className="text-muted">Active</small>
              <h3 className="fw-bold mb-0 mt-1 text-success">{counts.active}</h3>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="card hl-card p-3">
              <small className="text-muted">Declined</small>
              <h3 className="fw-bold mb-0 mt-1 text-danger">{counts.declined}</h3>
            </div>
          </div>
        </div>

        {/* Under Construction Control */}
        <div className="card hl-card p-3 p-md-4 mb-4 d-flex flex-row align-items-center justify-content-between gap-3">
          <div>
            <div className="d-flex flex-wrap align-items-center gap-2">
              <span className="fw-bold">Under Construction Mode</span>
              <span className={`badge rounded-pill ${underConstruction ? 'bg-warning text-dark' : 'bg-success'}`}>
                {underConstruction ? 'MAINTENANCE' : 'LIVE'}
              </span>
            </div>
            <small className="text-muted">Show maintenance page to all users while keeping Admin accessible</small>
          </div>
          <div className="form-check form-switch m-0 flex-shrink-0">
            <input
              className="form-check-input"
              aria-label="Under Construction Mode"
              type="checkbox"
              role="switch"
              style={{ width: '3.2rem', height: '1.6rem', cursor: 'pointer' }}
              checked={underConstruction}
              onChange={toggleUnderConstruction}
            />
          </div>
        </div>

        <AnnouncementCard token={token} />

        {/* Filter & Search Bar */}
        <div className="d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-3 mb-3">
          <div className="d-flex flex-nowrap overflow-x-auto no-scrollbar gap-2 hl-chips">
            {['all', 'inactive', 'active', 'declined'].map((key) => (
              <button
                key={key}
                type="button"
                className={`btn btn-sm rounded-pill px-3 fw-semibold flex-shrink-0 ${filter === key ? 'bg-official' : 'btn-light border'}`}
                onClick={() => setFilter(key)}
              >
                {key === 'inactive' ? 'Pending' : key.charAt(0).toUpperCase() + key.slice(1)} ({counts[key]})
              </button>
            ))}
          </div>

          <SearchBox className="hl-admin-search" placeholder="Search by name, email or ID" value={search} onChange={setSearch} />
        </div>

        {/* Hostels Grid */}
        {filtered.length === 0 ? (
          <div className="card hl-card p-5 text-center text-muted">No hostels match your filter.</div>
        ) : (
          <div className="row g-3">
            {filtered.map((h) => (
              <div key={h._id} className="col-12 col-md-6 col-xl-4">
                <div className="card hl-card p-3 p-md-4 h-100 d-flex flex-column">
                  <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                    <h6 className="fw-bold mb-0">{h.name}</h6>
                    <span className={`badge rounded-pill ${h.status === 'active' ? 'bg-success' : h.status === 'declined' ? 'bg-danger' : 'bg-warning text-dark'}`}>
                      {h.status === 'inactive' ? 'PENDING' : h.status.toUpperCase()}
                    </span>
                  </div>
                  <small className="text-muted text-break mb-2">{h.email}</small>
                  {h.hostelLogId && (
                    <div className="mb-2">
                      <span className="badge rounded-pill px-3 py-1" style={{ backgroundColor: 'var(--hl-primary-soft)', color: 'var(--hl-primary)' }}>
                        ID: {h.hostelLogId}
                      </span>
                    </div>
                  )}
                  {h.status !== 'active' && (
                    <div className="d-flex gap-2 mt-auto pt-3">
                      <button className="btn btn-sm bg-official flex-grow-1 rounded-3 fw-semibold" onClick={() => handleAction(h._id, 'approve')}>Approve</button>
                      {h.status !== 'declined' && (
                        <button className="btn btn-sm btn-outline-danger flex-grow-1 rounded-3 fw-semibold" onClick={() => handleAction(h._id, 'decline')}>Decline</button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <ConfirmModal
        show={confirmLogout}
        title="Log out?"
        message="You will need to sign in again to use hostelLog on this device."
        confirmText="Logout"
        onConfirm={logout}
        onCancel={() => setConfirmLogout(false)}
      />
    </div>
  )
}
