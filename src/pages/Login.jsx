import { useState } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../api/api'

export default function Login() {
  const [searchParams] = useSearchParams()
  const [type, setType] = useState(searchParams.get('type') === 'hostel' ? 'hostel' : 'hosteller')
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [showForgot, setShowForgot] = useState(false)
  const [forgotForm, setForgotForm] = useState({ email: '', otp: '', newPassword: '', confirmPassword: '' })
  const navigate = useNavigate()

  const sendForgotOtp = async () => {
    if (!forgotForm.email) return toast.error('Enter your email first')
    try {
      await api.post('/v2/auth/send-otp', { email: forgotForm.email })
      toast.success('OTP sent to your email')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send OTP')
    }
  }

  const handleResetPassword = async (e) => {
    e.preventDefault()
    try {
      const res = await api.post('/v2/auth/forgot-password', { type, ...forgotForm })
      toast.success(res.data.message)
      setShowForgot(false)
      setForgotForm({ email: '', otp: '', newPassword: '', confirmPassword: '' })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Password reset failed')
    }
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    try {
      setLoading(true)
      if (type === 'hostel') {
        const res = await api.post('/v2/auth/login-hostel', { email: identifier, password })
        localStorage.setItem('hostelToken', res.data.token)
        navigate('/hostel')
      } else {
        const res = await api.post('/v2/auth/login-student', { rollNo: identifier, email: identifier, password })
        localStorage.setItem('studentToken', res.data.token)
        navigate('/student')
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container-fluid hl-auth-bg vh-100 d-flex align-items-center justify-content-center px-3">
      <div className="col-12 col-sm-9 col-md-6 col-lg-4">
        <div className="card hl-card p-4">
          <div className="text-center mb-4">
            <h4 className="fw-bold mb-1">Sign In</h4>
            <div className="btn-group w-100 mt-2">
              <button type="button" className={`btn ${type === 'hosteller' ? 'bg-official' : 'btn-light border'}`} onClick={() => setType('hosteller')}>Hosteller</button>
              <button type="button" className={`btn ${type === 'hostel' ? 'bg-official' : 'btn-light border'}`} onClick={() => setType('hostel')}>Hostel</button>
            </div>
          </div>

          <form onSubmit={handleLogin}>
            <input
              className="form-control mb-3"
              placeholder={type === 'hostel' ? 'Hostel Email' : 'Roll Number or Email'}
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
            />
            <input
              type="password"
              className="form-control mb-4"
              placeholder="Password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button type="submit" disabled={loading} className="btn bg-official w-100 py-2 fw-semibold">
              {loading ? 'Signing in...' : 'Login'}
            </button>
          </form>

          <div className="text-center mt-2">
            <button type="button" className="btn btn-link btn-sm color-official text-decoration-none" onClick={() => setShowForgot(true)}>
              Forgot Password?
            </button>
          </div>

          <div className="text-center mt-2 small">
            New here? <Link to="/register" className="color-official fw-semibold text-decoration-none">Register</Link>
          </div>
        </div>
      </div>

      {showForgot && (
        <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content hl-card p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="fw-bold m-0">Reset Password ({type === 'hostel' ? 'Hostel' : 'Hosteller'})</h5>
                <button type="button" className="btn-close" onClick={() => setShowForgot(false)} />
              </div>
              <form onSubmit={handleResetPassword}>
                <div className="input-group mb-3">
                  <input type="email" className="form-control" placeholder="Registered Email" required value={forgotForm.email} onChange={(e) => setForgotForm({ ...forgotForm, email: e.target.value })} />
                  <button type="button" className="btn btn-outline-official" onClick={sendForgotOtp}>Send OTP</button>
                </div>
                <input className="form-control mb-3" placeholder="OTP" required value={forgotForm.otp} onChange={(e) => setForgotForm({ ...forgotForm, otp: e.target.value })} />
                <input type="password" className="form-control mb-3" placeholder="New Password" required value={forgotForm.newPassword} onChange={(e) => setForgotForm({ ...forgotForm, newPassword: e.target.value })} />
                <input type="password" className="form-control mb-4" placeholder="Confirm New Password" required value={forgotForm.confirmPassword} onChange={(e) => setForgotForm({ ...forgotForm, confirmPassword: e.target.value })} />
                <button type="submit" className="btn bg-official w-100 py-2 fw-semibold">Reset Password</button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
