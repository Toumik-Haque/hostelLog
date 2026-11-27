import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../api/api'

export default function AdminDashboard() {
  const [hostels, setHostels] = useState([])
  const [underConstruction, setUnderConstruction] = useState(false)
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

  return (
    <div className="min-vh-100 hl-auth-bg">
      <nav className="bg-white border-bottom py-3 px-4 d-flex justify-content-between align-items-center">
        <span className="fw-bold fs-5">hostelLog <span className="badge bg-official ms-1">Admin</span></span>
        <button className="btn btn-outline-danger btn-sm" onClick={() => { localStorage.removeItem('superAdminToken'); navigate('/admin-login') }}>Logout</button>
      </nav>

      <div className="container py-4">
        <div className="card hl-card p-3 mb-4 d-flex flex-row align-items-center justify-content-between">
          <div>
            <div className="fw-bold">Under Construction Mode</div>
            <small className="text-muted">Show maintenance page to all users (Admin stays accessible)</small>
          </div>
          <div className="form-check form-switch m-0">
            <input
              className="form-check-input"
              type="checkbox"
              role="switch"
              style={{ width: '3rem', height: '1.5rem', cursor: 'pointer' }}
              checked={underConstruction}
              onChange={toggleUnderConstruction}
            />
          </div>
        </div>

        <h4 className="fw-bold mb-3">Hostels &amp; Pending Requests</h4>
        <div className="row g-3">
          {hostels.map((h) => (
            <div key={h._id} className="col-md-6 col-lg-4">
              <div className="card hl-card p-3 h-100">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <h6 className="fw-bold mb-0">{h.name}</h6>
                  <span className={`badge ${h.status === 'active' ? 'bg-success' : h.status === 'declined' ? 'bg-danger' : 'bg-warning text-dark'}`}>
                    {h.status.toUpperCase()}
                  </span>
                </div>
                <small className="text-muted d-block">{h.email}</small>
                {h.hostelLogId && <small className="fw-bold color-official d-block mt-1">ID: {h.hostelLogId}</small>}
                {h.status !== 'active' && (
                  <div className="d-flex gap-2 mt-3">
                    <button className="btn btn-sm bg-official flex-grow-1" onClick={() => handleAction(h._id, 'approve')}>Approve</button>
                    {h.status !== 'declined' && (
                      <button className="btn btn-sm btn-outline-danger flex-grow-1" onClick={() => handleAction(h._id, 'decline')}>Decline</button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
