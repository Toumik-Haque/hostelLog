import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../api/api'

export default function AdminDashboard() {
  const [hostels, setHostels] = useState([])
  const [underConstruction, setUnderConstruction] = useState(false)
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const navigate = useNavigate()
  const token = localStorage.getItem('superAdminToken')

  const fetchHostels = async () => {
    try {
      const [hRes, sRes] = await Promise.all([
        api.get('/v2/admin/hostels', { headers: { Authorization: `Bearer ${token}` } }),
        api.get('/v2/site-status')
      ])
      setHostels(hRes.data)
      setUnderConstruction(sRes.data.underConstruction)
    } catch {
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

  const handleAction = async (id, action) => {
    try {
      await api.post(`/v2/admin/hostels/${id}/${action}`, {}, { headers: { Authorization: `Bearer ${token}` } })
      toast.success(`Hostel ${action}d`)
      fetchHostels()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed')
    }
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
      <nav className="sticky-top bg-white bg-opacity-75 border-bottom py-3" style={{ backdropFilter: 'blur(12px)' }}>
        <div className="container d-flex justify-content-between align-items-center">
          <div className="d-inline-flex align-items-center gap-2" style={{ cursor: 'pointer' }} onClick={() => navigate('/')}>
            <img src="/favicon.png" alt="" style={{ height: '26px', width: '26px', borderRadius: '6px' }} />
            <span className="fw-bold fs-5">
              <span style={{ color: '#210064' }}>hostel</span><span className="color-official">Log</span>
            </span>
            <span className="badge bg-official rounded-pill ms-1">Admin</span>
          </div>
          <button
            className="btn btn-outline-danger btn-sm rounded-3 px-3 fw-semibold"
            onClick={() => { localStorage.removeItem('superAdminToken'); navigate('/admin-login') }}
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
        <div className="card hl-card p-3 p-md-4 mb-4 d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3">
          <div>
            <div className="d-flex align-items-center gap-2">
              <span className="fw-bold">Under Construction Mode</span>
              <span className={`badge rounded-pill ${underConstruction ? 'bg-warning text-dark' : 'bg-success'}`}>
                {underConstruction ? 'MAINTENANCE' : 'LIVE'}
              </span>
            </div>
            <small className="text-muted">Show maintenance page to all users while keeping Admin accessible</small>
          </div>
          <div className="form-check form-switch m-0">
            <input
              className="form-check-input"
              type="checkbox"
              role="switch"
              style={{ width: '3.2rem', height: '1.6rem', cursor: 'pointer' }}
              checked={underConstruction}
              onChange={toggleUnderConstruction}
            />
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-3">
          <div className="btn-group flex-wrap">
            {['all', 'inactive', 'active', 'declined'].map((key) => (
              <button
                key={key}
                type="button"
                className={`btn btn-sm px-3 fw-semibold ${filter === key ? 'bg-official' : 'btn-light border'}`}
                onClick={() => setFilter(key)}
              >
                {key === 'inactive' ? 'Pending' : key.charAt(0).toUpperCase() + key.slice(1)} ({counts[key]})
              </button>
            ))}
          </div>

          <input
            type="search"
            className="form-control form-control-sm rounded-3"
            style={{ maxWidth: '280px' }}
            placeholder="Search hostel name, email, or ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Hostels Grid */}
        {filtered.length === 0 ? (
          <div className="card hl-card p-5 text-center text-muted">No hostels match your filter.</div>
        ) : (
          <div className="row g-3">
            {filtered.map((h) => (
              <div key={h._id} className="col-12 col-md-6 col-lg-4">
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
    </div>
  )
}
