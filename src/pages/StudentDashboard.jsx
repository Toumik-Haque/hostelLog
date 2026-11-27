import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../api/api'

export default function StudentDashboard() {
  const [data, setData] = useState(null)
  const navigate = useNavigate()
  const token = localStorage.getItem('studentToken')

  const loadMe = async () => {
    try {
      const res = await api.get('/v2/student/me', { headers: { Authorization: `Bearer ${token}` } })
      setData(res.data)
    } catch {
      localStorage.removeItem('studentToken')
      navigate('/login?type=hosteller', { replace: true })
    }
  }

  useEffect(() => {
    if (!token) return navigate('/login?type=hosteller', { replace: true })
    loadMe()
  }, [])

  const logout = () => {
    localStorage.removeItem('studentToken')
    navigate('/login?type=hosteller', { replace: true })
  }

  const resendRequest = async () => {
    await api.post('/v2/student/resend-request', {}, { headers: { Authorization: `Bearer ${token}` } })
    toast.success('Request sent to hostel')
    loadMe()
  }

  const deleteAndReregister = async () => {
    await api.delete('/v2/student/delete-pending', { headers: { Authorization: `Bearer ${token}` } })
    localStorage.removeItem('studentToken')
    navigate('/register', { replace: true })
  }

  const toggleAttendance = async () => {
    await api.post('/v2/student/toggle-attendance', {}, { headers: { Authorization: `Bearer ${token}` } })
    loadMe()
  }

  if (!data) return <div className="p-5 text-center text-muted">Loading...</div>
  const { student, hostel } = data

  return (
    <div className="min-vh-100 hl-auth-bg">
      <nav className="bg-white border-bottom py-3 px-4 d-flex justify-content-between align-items-center">
        <span className="fw-bold fs-5">hostelLog <small className="text-muted">({student.rollNo})</small></span>
        <button className="btn btn-outline-danger btn-sm" onClick={logout}>Logout</button>
      </nav>

      {/* Non-closable Inactive / Declined Modal */}
      {student.status !== 'active' && (
        <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.65)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content hl-card p-4 text-center">
              <span className={`badge mx-auto mb-3 px-3 py-2 ${student.status === 'declined' ? 'bg-danger' : 'bg-warning text-dark'}`}>
                Status: {student.status.toUpperCase()}
              </span>
              <h5 className="fw-bold mb-2">
                {student.status === 'declined' ? 'Join Request Declined' : 'Account Inactive'}
              </h5>
              <p className="text-muted small mb-3">
                {student.status === 'declined'
                  ? `Your request was declined by ${hostel?.name || 'the hostel'}. Contact your hostel (${hostel?.email || ''}) or choose an option below:`
                  : `Your account is waiting for approval from ${hostel?.name || 'your hostel'}, or contact your hostel (${hostel?.email || ''}).`}
              </p>

              {student.status === 'declined' && (
                <div className="d-grid gap-2 mb-3">
                  <button className="btn bg-official" onClick={resendRequest}>Send Request to Hostel</button>
                  <button className="btn btn-outline-danger" onClick={deleteAndReregister}>Delete Account and Register with Another Hostel ID</button>
                </div>
              )}

              <button className="btn btn-light border w-100" onClick={logout}>Logout</button>
            </div>
          </div>
        </div>
      )}

      {student.status === 'active' && (
        <div className="container py-4">
          <div className="card hl-card p-4 text-center mx-auto" style={{ maxWidth: '480px' }}>
            <h4 className="fw-bold mb-1">Welcome, {student.name}</h4>
            <p className="text-muted small mb-3">{hostel?.name} ({student.hostelLogId})</p>
            <div className="p-3 rounded-3 bg-light border mb-3">
              <div className="small text-muted">Current Attendance Status</div>
              <div className={`fw-bold fs-4 ${student.hostelStatus === 'IN' ? 'text-success' : 'text-secondary'}`}>
                {student.hostelStatus === 'IN' ? 'Present (IN)' : 'Absent (OUT)'}
              </div>
            </div>
            <button className="btn bg-official w-100 py-2 fw-semibold" onClick={toggleAttendance}>
              Mark {student.hostelStatus === 'IN' ? 'Absent (OUT)' : 'Present (IN)'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
