import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../api/api'

export default function HostelDashboard() {
  const [hostel, setHostel] = useState(null)
  const [pendingStudents, setPendingStudents] = useState([])
  const [students, setStudents] = useState([])
  const navigate = useNavigate()
  const token = localStorage.getItem('hostelToken')

  const loadData = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` }
      const meRes = await api.get('/v2/hostel/me', { headers })
      setHostel(meRes.data)
      if (meRes.data.status === 'active') {
        const [pRes, sRes] = await Promise.all([
          api.get('/v2/hostel/pending-students', { headers }),
          api.get('/v2/hostel/students', { headers })
        ])
        setPendingStudents(pRes.data)
        setStudents(sRes.data)
      }
    } catch {
      localStorage.removeItem('hostelToken')
      navigate('/login?type=hostel', { replace: true })
    }
  }

  useEffect(() => {
    if (!token) return navigate('/login?type=hostel', { replace: true })
    loadData()
  }, [])

  const logout = () => {
    localStorage.removeItem('hostelToken')
    navigate('/login?type=hostel', { replace: true })
  }

  const resendRequest = async () => {
    await api.post('/v2/hostel/resend-request', {}, { headers: { Authorization: `Bearer ${token}` } })
    toast.success('Request sent to admin')
    loadData()
  }

  const deleteAndReregister = async () => {
    await api.delete('/v2/hostel/delete-pending', { headers: { Authorization: `Bearer ${token}` } })
    localStorage.removeItem('hostelToken')
    navigate('/register', { replace: true })
  }

  const handleStudentAction = async (id, action) => {
    await api.post(`/v2/hostel/students/${id}/${action}`, {}, { headers: { Authorization: `Bearer ${token}` } })
    toast.success(`Student ${action}d`)
    loadData()
  }

  const toggleAttendance = async (id) => {
    await api.post(`/v2/hostel/students/${id}/toggle-attendance`, {}, { headers: { Authorization: `Bearer ${token}` } })
    loadData()
  }

  if (!hostel) return <div className="p-5 text-center text-muted">Loading...</div>

  return (
    <div className="min-vh-100 hl-auth-bg">
      <nav className="bg-white border-bottom py-3 px-4 d-flex justify-content-between align-items-center">
        <div>
          <span className="fw-bold fs-5">{hostel.name}</span>
          {hostel.hostelLogId && <span className="badge bg-official ms-2">ID: {hostel.hostelLogId}</span>}
        </div>
        <button className="btn btn-outline-danger btn-sm" onClick={logout}>Logout</button>
      </nav>

      {/* Non-closable Inactive / Declined Modal */}
      {hostel.status !== 'active' && (
        <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.65)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content hl-card p-4 text-center">
              <span className={`badge mx-auto mb-3 px-3 py-2 ${hostel.status === 'declined' ? 'bg-danger' : 'bg-warning text-dark'}`}>
                Status: {hostel.status.toUpperCase()}
              </span>
              <h5 className="fw-bold mb-2">
                {hostel.status === 'declined' ? 'Hostel Request Declined' : 'Account Inactive'}
              </h5>
              <p className="text-muted small mb-3">
                {hostel.status === 'declined'
                  ? 'Your hostel registration was declined. Contact the developer (codesphereagemc@gmail.com) or choose an option below:'
                  : 'Your hostel account is waiting for Developer Admin approval, or contact admin (codesphereagemc@gmail.com).'}
              </p>

              {hostel.status === 'declined' && (
                <div className="d-grid gap-2 mb-3">
                  <button className="btn bg-official" onClick={resendRequest}>Send Request to Admin</button>
                  <button className="btn btn-outline-danger" onClick={deleteAndReregister}>Delete Account and Register with New Hostel Data</button>
                </div>
              )}

              <button className="btn btn-light border w-100" onClick={logout}>Logout</button>
            </div>
          </div>
        </div>
      )}

      {hostel.status === 'active' && (
        <div className="container py-4">
          <h5 className="fw-bold mb-3">Pending Join Requests ({pendingStudents.length})</h5>
          <div className="row g-3 mb-4">
            {pendingStudents.map((s) => (
              <div key={s._id} className="col-md-6 col-lg-4">
                <div className="card hl-card p-3">
                  <div className="fw-bold">{s.name}</div>
                  <small className="text-muted">{s.rollNo} • {s.email}</small>
                  <div className="d-flex gap-2 mt-3">
                    <button className="btn btn-sm bg-official flex-grow-1" onClick={() => handleStudentAction(s._id, 'approve')}>Approve</button>
                    {s.status !== 'declined' && (
                      <button className="btn btn-sm btn-outline-danger flex-grow-1" onClick={() => handleStudentAction(s._id, 'decline')}>Decline</button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <h5 className="fw-bold mb-3">Hostellers Attendance ({students.length})</h5>
          <div className="row g-2">
            {students.map((s) => (
              <div key={s._id} className="col-md-6">
                <div className="card hl-card p-3 d-flex flex-row align-items-center justify-content-between">
                  <div>
                    <div className="fw-semibold">{s.name}</div>
                    <small className="text-muted">{s.rollNo}</small>
                  </div>
                  <button
                    className={`btn btn-sm ${s.hostelStatus === 'IN' ? 'btn-success' : 'btn-outline-secondary'}`}
                    onClick={() => toggleAttendance(s._id)}
                  >
                    {s.hostelStatus === 'IN' ? 'Present (IN)' : 'Absent (OUT)'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
