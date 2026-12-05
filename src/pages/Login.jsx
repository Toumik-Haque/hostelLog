import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../api/api'
import PasswordInput from '../components/PasswordInput'

export default function Login() {
  const [searchParams] = useSearchParams()
  const [type, setType] = useState(searchParams.get('type') === 'hostel' ? 'hostel' : 'hosteller')
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [showForgot, setShowForgot] = useState(false)
  const [forgotForm, setForgotForm] = useState({ email: '', otp: '', newPassword: '', confirmPassword: '' })
  const navigate = useNavigate()

  useEffect(() => {
    if (localStorage.getItem('studentToken')) {
      navigate('/user', { replace: true })
    } else if (localStorage.getItem('hostelToken')) {
      navigate('/hostel', { replace: true })
    }
  }, [navigate])

  const sendForgotOtp = async () => {
    if (!forgotForm.email) return toast.error('Enter your email first')
    try {
      await api.post('/v2/auth/send-otp', { email: forgotForm.email, purpose: 'forgot' })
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
        navigate('/user')
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={`container-fluid hl-auth-bg min-vh-100 d-flex align-items-center justify-content-center p-3 p-md-4 ${type === 'hostel' ? 'hl-hostel-theme' : ''}`}>
      <div className="col-12 col-lg-10 col-xl-9" style={{ maxWidth: '960px' }}>
        <div className="card hl-card overflow-hidden">
          <div className="row g-0">
            {/* Left 50%: Brand, Controls & Info */}
            <div
              className="col-lg-6 p-4 p-md-5 text-white d-flex flex-column justify-content-between"
              style={{
                background: type === 'hostel'
                  ? 'linear-gradient(135deg, #701a75 0%, #a21caf 100%)'
                  : 'linear-gradient(135deg, #210064 0%, #8c52ff 100%)'
              }}
            >
              <div>
                <h3 className="fw-bold mb-2">Welcome back</h3>
                <p className="text-white-50 small mb-4" style={{ lineHeight: 1.6 }}>
                  Choose your account type below to sign in to your hostelLog dashboard.
                </p>

                <div className="d-grid gap-2 mb-4">
                  <button
                    type="button"
                    className={`btn text-start p-3 rounded-3 d-flex align-items-center gap-3 border-0 ${type === 'hosteller' ? 'bg-white shadow-sm' : 'text-white'}`}
                    style={type === 'hosteller' ? { color: '#7436f5' } : { backgroundColor: 'rgba(255,255,255,0.12)' }}
                    onClick={() => setType('hosteller')}
                  >
                    <div
                      className="rounded-2 d-flex align-items-center justify-content-center flex-shrink-0"
                      style={{
                        width: '36px',
                        height: '36px',
                        backgroundColor: type === 'hosteller' ? '#f2ebff' : 'rgba(255,255,255,0.16)'
                      }}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
                        <path d="M11 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0"/>
                        <path fillRule="evenodd" d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8m8-7a7 7 0 0 0-5.468 11.37C3.242 11.226 4.805 10 8 10s4.757 1.225 5.468 2.37A7 7 0 0 0 8 1"/>
                      </svg>
                    </div>
                    <div className="min-w-0">
                      <div className="fw-bold small lh-sm">Hosteller</div>
                      <div className={type === 'hosteller' ? 'text-muted' : 'text-white-50'} style={{ fontSize: '0.72rem' }}>
                        Student attendance &amp; fee portal
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    className={`btn text-start p-3 rounded-3 d-flex align-items-center gap-3 border-0 ${type === 'hostel' ? 'bg-white shadow-sm' : 'text-white'}`}
                    style={type === 'hostel' ? { color: '#a21caf' } : { backgroundColor: 'rgba(255,255,255,0.12)' }}
                    onClick={() => setType('hostel')}
                  >
                    <div
                      className="rounded-2 d-flex align-items-center justify-content-center flex-shrink-0"
                      style={{
                        width: '36px',
                        height: '36px',
                        backgroundColor: type === 'hostel' ? '#fdf4ff' : 'rgba(255,255,255,0.16)'
                      }}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
                        <path d="M4 2.5a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-1a.5.5 0 0 1-.5-.5zm3 0a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-1a.5.5 0 0 1-.5-.5zm3.5-.5a.5.5 0 0 0-.5.5v1a.5.5 0 0 0 .5.5h1a.5.5 0 0 0 .5-.5v-1a.5.5 0 0 0-.5-.5zM4 5.5a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-1a.5.5 0 0 1-.5-.5zM7.5 5a.5.5 0 0 0-.5.5v1a.5.5 0 0 0 .5.5h1a.5.5 0 0 0 .5-.5v-1a.5.5 0 0 0-.5-.5zm2.5.5a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-1a.5.5 0 0 1-.5-.5zM4.5 8a.5.5 0 0 0-.5.5v1a.5.5 0 0 0 .5.5h1a.5.5 0 0 0 .5-.5v-1a.5.5 0 0 0-.5-.5zm2.5.5a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-1a.5.5 0 0 1-.5-.5zm3.5-.5a.5.5 0 0 0-.5.5v1a.5.5 0 0 0 .5.5h1a.5.5 0 0 0 .5-.5v-1a.5.5 0 0 0-.5-.5z"/>
                        <path d="M2 1a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1zm11 0H3v14h3v-2.5a.5.5 0 0 1 .5-.5h3a.5.5 0 0 1 .5.5V15h3z"/>
                      </svg>
                    </div>
                    <div className="min-w-0">
                      <div className="fw-bold small lh-sm">Hostel</div>
                      <div className={type === 'hostel' ? 'text-muted' : 'text-white-50'} style={{ fontSize: '0.72rem' }}>
                        Administration &amp; management
                      </div>
                    </div>
                  </button>
                </div>
              </div>

              <small className="text-white-50">
                New here? <Link to={`/register?type=${type}`} className="text-white fw-bold text-decoration-underline">Create an account</Link>
              </small>
            </div>

            {/* Right 50%: Form */}
            <div className={`col-lg-6 p-4 p-md-5 bg-white d-flex flex-column justify-content-center ${type === 'hostel' ? 'hl-hostel-theme' : ''}`}>
              <h4 className="fw-bold mb-1" style={{ color: '#1e1b2e' }}>
                {type === 'hostel' ? 'Hostel Sign In' : 'Hosteller Sign In'}
              </h4>
              <p className="text-muted small mb-4">Enter your credentials to continue</p>

          <form onSubmit={handleLogin}>
            <input
              className="form-control mb-1"
              placeholder={type === 'hostel' ? 'Hostel Email or Hostel ID' : 'Email or Hosteller ID'}
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
            />
            {type === 'hosteller' ? (
              <small className="text-muted d-block mb-3">Hosteller ID may be your Roll Number</small>
            ) : (
              <div className="mb-3" />
            )}
            <PasswordInput className="mb-4" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="submit" disabled={loading} className="btn bg-official w-100 py-2 fw-semibold">
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

            <div className="text-center mt-2">
              <button type="button" className="btn btn-link btn-sm color-official text-decoration-none" onClick={() => setShowForgot(true)}>
                Forgot Password?
              </button>
            </div>
            <div className="text-center mt-3 pt-3 border-top">
              <Link to="/" className="text-secondary small text-decoration-none d-inline-flex align-items-center gap-1">
                <span>←</span> Back to Home
              </Link>
            </div>
          </div>
          </div>
        </div>
      </div>

      {showForgot && (
        <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content hl-card p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="fw-bold m-0">Reset Password</h5>
                <button type="button" className="btn-close" onClick={() => setShowForgot(false)} />
              </div>
              <form onSubmit={handleResetPassword}>
                <div className="input-group mb-3">
                  <input type="email" className="form-control" placeholder="Registered Email" required value={forgotForm.email} onChange={(e) => setForgotForm({ ...forgotForm, email: e.target.value })} />
                  <button type="button" className="btn btn-outline-official" onClick={sendForgotOtp}>Send OTP</button>
                </div>
                <input className="form-control mb-3" placeholder="OTP" required value={forgotForm.otp} onChange={(e) => setForgotForm({ ...forgotForm, otp: e.target.value })} />
                <PasswordInput className="mb-3" placeholder="New Password" value={forgotForm.newPassword} onChange={(e) => setForgotForm({ ...forgotForm, newPassword: e.target.value })} />
                <PasswordInput className="mb-4" placeholder="Confirm New Password" value={forgotForm.confirmPassword} onChange={(e) => setForgotForm({ ...forgotForm, confirmPassword: e.target.value })} />
                <button type="submit" className="btn bg-official w-100 py-2 fw-semibold">Reset Password</button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
