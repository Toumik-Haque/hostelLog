import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../api/api'

export default function AdminLogin() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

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
        <div className="card hl-card p-4">
          <div className="text-center mb-4">
            <h4 className="fw-bold mb-1">Developer Admin</h4>
            <p className="text-muted small mb-0">Approve or decline hostel registrations</p>
          </div>
          <form onSubmit={handleLogin}>
            <input className="form-control mb-3" placeholder="Username" required value={username} onChange={(e) => setUsername(e.target.value)} />
            <input type="password" className="form-control mb-4" placeholder="Password" required value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="submit" disabled={loading} className="btn bg-official w-100 py-2 fw-semibold">
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
