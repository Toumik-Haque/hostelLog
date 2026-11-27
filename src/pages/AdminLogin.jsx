import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../api/api'
import PasswordInput from '../components/PasswordInput'

export default function AdminLogin() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    if (localStorage.getItem('superAdminToken')) {
      navigate('/admin', { replace: true })
    }
  }, [navigate])

  const handleLogin = async (e) => {
    e.preventDefault()
    try {
      setLoading(true)
      const res = await api.post('/super-admin/login', { username, password })
      localStorage.setItem('superAdminToken', res.data.token)
      navigate('/admin')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Admin login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container-fluid hl-auth-bg vh-100 d-flex align-items-center justify-content-center px-3">
      <div className="col-12 col-sm-9 col-md-6 col-lg-4">
        <div className="card hl-card p-4 p-md-5">
          <div className="text-center mb-4">
            <div className="d-inline-flex align-items-end gap-2 mb-3" style={{ lineHeight: 0, cursor: 'pointer' }} onClick={() => navigate('/')}>
              <img src="/favicon.png" alt="hostelLog" style={{ height: '28px', width: '28px', borderRadius: '7px' }} />
              <span className="fw-bold fs-4" style={{ lineHeight: 1 }}>
                <span style={{ color: '#210064' }}>hostel</span><span className="color-official">Log</span>
              </span>
            </div>
            <h4 className="fw-bold mb-1" style={{ color: '#1e1b2e' }}>Admin Console</h4>
            <p className="text-muted small mb-0">Sign in to manage hostel approvals</p>
          </div>
          <form onSubmit={handleLogin}>
            <label className="form-label small fw-semibold text-secondary">Username</label>
            <input className="form-control mb-3" placeholder="Enter admin username" required value={username} onChange={(e) => setUsername(e.target.value)} />
            <label className="form-label small fw-semibold text-secondary">Password</label>
            <PasswordInput className="mb-4" placeholder="Enter password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="submit" disabled={loading} className="btn bg-official w-100 py-2 fw-semibold rounded-3">
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
