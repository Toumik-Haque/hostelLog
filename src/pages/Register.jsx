import { useState, useEffect } from 'react'
import { useNavigate, Link, useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../api/api'
import PasswordInput from '../components/PasswordInput'

export default function Register() {
  const [searchParams] = useSearchParams()
  const [accountType, setAccountType] = useState(searchParams.get('type') === 'hostel' ? 'hostel' : 'hosteller')
  const [otpSent, setOtpSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    if (localStorage.getItem('studentToken')) {
      navigate('/user', { replace: true })
    } else if (localStorage.getItem('hostelToken')) {
      navigate('/hostel', { replace: true })
    }
  }, [navigate])

  const [hostelForm, setHostelForm] = useState({ name: '', email: '', otp: '', password: '', confirmPassword: '' })
  const [studentForm, setStudentForm] = useState({ name: '', email: '', otp: '', hostelLogId: '', rollNo: '', password: '', confirmPassword: '' })

  const sendOtp = async (email) => {
    if (!email) return toast.error('Enter email first')
    try {
      await api.post('/v2/auth/send-otp', { email })
      setOtpSent(true)
      toast.success('OTP sent to your email')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send OTP')
    }
  }

  const handleHostelSubmit = async (e) => {
    e.preventDefault()
    try {
      setLoading(true)
      const res = await api.post('/v2/auth/register-hostel', hostelForm)
      localStorage.setItem('hostelToken', res.data.token)
      navigate('/hostel')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  const handleStudentSubmit = async (e) => {
    e.preventDefault()
    try {
      setLoading(true)
      const res = await api.post('/v2/auth/register-hosteller', studentForm)
      localStorage.setItem('studentToken', res.data.token)
      navigate('/user')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={`container-fluid hl-auth-bg min-vh-100 d-flex align-items-center justify-content-center p-3 p-md-4 ${accountType === 'hostel' ? 'hl-hostel-theme' : ''}`}>
      <div className="col-12 col-lg-10 col-xl-9" style={{ maxWidth: '980px' }}>
        <div className="card hl-card overflow-hidden">
          <div className="row g-0">
            {/* Left 50%: Brand, Controls & Info */}
            <div
              className="col-lg-6 p-4 p-md-5 text-white d-flex flex-column justify-content-between"
              style={{
                background: accountType === 'hostel'
                  ? 'linear-gradient(135deg, #701a75 0%, #a21caf 100%)'
                  : 'linear-gradient(135deg, #210064 0%, #8c52ff 100%)'
              }}
            >
              <div>
                <h3 className="fw-bold mb-2">Create your account</h3>
                <p className="text-white-50 small mb-4" style={{ lineHeight: 1.6 }}>
                  Select whether you are registering as a Hosteller or a Hostel Administration.
                </p>

                <div className="d-grid gap-2 mb-4">
                  <button
                    type="button"
                    className={`btn text-start p-3 rounded-3 d-flex align-items-center gap-3 border-0 ${accountType === 'hosteller' ? 'bg-white shadow-sm' : 'text-white'}`}
                    style={accountType === 'hosteller' ? { color: '#7436f5' } : { backgroundColor: 'rgba(255,255,255,0.12)' }}
                    onClick={() => { setAccountType('hosteller'); setOtpSent(false) }}
                  >
                    <div
                      className="rounded-2 d-flex align-items-center justify-content-center flex-shrink-0"
                      style={{
                        width: '36px',
                        height: '36px',
                        backgroundColor: accountType === 'hosteller' ? '#f2ebff' : 'rgba(255,255,255,0.16)'
                      }}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
                        <path d="M11 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0"/>
                        <path fillRule="evenodd" d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8m8-7a7 7 0 0 0-5.468 11.37C3.242 11.226 4.805 10 8 10s4.757 1.225 5.468 2.37A7 7 0 0 0 8 1"/>
                      </svg>
                    </div>
                    <div className="min-w-0">
                      <div className="fw-bold small lh-sm">Hosteller</div>
                      <div className={accountType === 'hosteller' ? 'text-muted' : 'text-white-50'} style={{ fontSize: '0.72rem' }}>
                        Join your campus hostel with OTP
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    className={`btn text-start p-3 rounded-3 d-flex align-items-center gap-3 border-0 ${accountType === 'hostel' ? 'bg-white shadow-sm' : 'text-white'}`}
                    style={accountType === 'hostel' ? { color: '#a21caf' } : { backgroundColor: 'rgba(255,255,255,0.12)' }}
                    onClick={() => { setAccountType('hostel'); setOtpSent(false) }}
                  >
                    <div
                      className="rounded-2 d-flex align-items-center justify-content-center flex-shrink-0"
                      style={{
                        width: '36px',
                        height: '36px',
                        backgroundColor: accountType === 'hostel' ? '#fdf4ff' : 'rgba(255,255,255,0.16)'
                      }}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
                        <path d="M4 2.5a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-1a.5.5 0 0 1-.5-.5zm3 0a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-1a.5.5 0 0 1-.5-.5zm3.5-.5a.5.5 0 0 0-.5.5v1a.5.5 0 0 0 .5.5h1a.5.5 0 0 0 .5-.5v-1a.5.5 0 0 0-.5-.5zM4 5.5a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-1a.5.5 0 0 1-.5-.5zM7.5 5a.5.5 0 0 0-.5.5v1a.5.5 0 0 0 .5.5h1a.5.5 0 0 0 .5-.5v-1a.5.5 0 0 0-.5-.5zm2.5.5a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-1a.5.5 0 0 1-.5-.5zM4.5 8a.5.5 0 0 0-.5.5v1a.5.5 0 0 0 .5.5h1a.5.5 0 0 0 .5-.5v-1a.5.5 0 0 0-.5-.5zm2.5.5a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-1a.5.5 0 0 1-.5-.5zm3.5-.5a.5.5 0 0 0-.5.5v1a.5.5 0 0 0 .5.5h1a.5.5 0 0 0 .5-.5v-1a.5.5 0 0 0-.5-.5z"/>
                        <path d="M2 1a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1zm11 0H3v14h3v-2.5a.5.5 0 0 1 .5-.5h3a.5.5 0 0 1 .5.5V15h3z"/>
                      </svg>
                    </div>
                    <div className="min-w-0">
                      <div className="fw-bold small lh-sm">Hostel</div>
                      <div className={accountType === 'hostel' ? 'text-muted' : 'text-white-50'} style={{ fontSize: '0.72rem' }}>
                        Register &amp; manage your residence
                      </div>
                    </div>
                  </button>
                </div>
              </div>

              <small className="text-white-50">
                Already have an account? <Link to={`/login?type=${accountType}`} className="text-white fw-bold text-decoration-underline">Sign in</Link>
              </small>
            </div>

            {/* Right 50%: Form */}
            <div className={`col-lg-6 p-4 p-md-5 bg-white d-flex flex-column justify-content-center ${accountType === 'hostel' ? 'hl-hostel-theme' : ''}`}>
              <h4 className="fw-bold mb-1" style={{ color: '#1e1b2e' }}>
                {accountType === 'hostel' ? 'Hostel Registration' : 'Hosteller Registration'}
              </h4>
              <p className="text-muted small mb-4">Verify your email with OTP to continue</p>

          {accountType === 'hostel' ? (
            <form onSubmit={handleHostelSubmit}>
              <input className="form-control mb-3" placeholder="Hostel Name" required value={hostelForm.name} onChange={(e) => setHostelForm({ ...hostelForm, name: e.target.value })} />
              <div className="input-group mb-3">
                <input type="email" className="form-control" placeholder="Hostel Email" required value={hostelForm.email} onChange={(e) => setHostelForm({ ...hostelForm, email: e.target.value })} />
                <button type="button" className="btn btn-outline-official" onClick={() => sendOtp(hostelForm.email)}>Send OTP</button>
              </div>
              <input className="form-control mb-3" placeholder="OTP (sent to email)" required disabled={!otpSent} value={hostelForm.otp} onChange={(e) => setHostelForm({ ...hostelForm, otp: e.target.value })} />
              <PasswordInput className="mb-3" placeholder="Password" value={hostelForm.password} onChange={(e) => setHostelForm({ ...hostelForm, password: e.target.value })} />
              <PasswordInput className="mb-4" placeholder="Confirm Password" value={hostelForm.confirmPassword} onChange={(e) => setHostelForm({ ...hostelForm, confirmPassword: e.target.value })} />
              <button type="submit" disabled={loading} className="btn bg-official w-100 py-2 fw-semibold">
                {loading ? 'Creating account...' : 'Create Hostel Account'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleStudentSubmit}>
              <input className="form-control mb-3" placeholder="Full Name" required value={studentForm.name} onChange={(e) => setStudentForm({ ...studentForm, name: e.target.value })} />
              <div className="input-group mb-3">
                <input type="email" className="form-control" placeholder="Email" required value={studentForm.email} onChange={(e) => setStudentForm({ ...studentForm, email: e.target.value })} />
                <button type="button" className="btn btn-outline-official" onClick={() => sendOtp(studentForm.email)}>Send OTP</button>
              </div>
              <input className="form-control mb-3" placeholder="OTP (sent to email)" required disabled={!otpSent} value={studentForm.otp} onChange={(e) => setStudentForm({ ...studentForm, otp: e.target.value })} />
              <input className="form-control mb-3" placeholder="Hostel ID (e.g. AGEMC-BH2)" required value={studentForm.hostelLogId} onChange={(e) => setStudentForm({ ...studentForm, hostelLogId: e.target.value.toUpperCase() })} />
              <input className="form-control mb-3" placeholder="Hosteller ID (e.g. Roll Number)" required value={studentForm.rollNo} onChange={(e) => setStudentForm({ ...studentForm, rollNo: e.target.value })} />
              <PasswordInput className="mb-3" placeholder="Password" value={studentForm.password} onChange={(e) => setStudentForm({ ...studentForm, password: e.target.value })} />
              <PasswordInput className="mb-4" placeholder="Confirm Password" value={studentForm.confirmPassword} onChange={(e) => setStudentForm({ ...studentForm, confirmPassword: e.target.value })} />
              <button type="submit" disabled={loading} className="btn bg-official w-100 py-2 fw-semibold">
                {loading ? 'Creating account...' : 'Create Hosteller Account'}
              </button>
            </form>
          )}
            <div className="text-center mt-3 pt-3 border-top">
              <Link to="/" className="text-secondary small text-decoration-none d-inline-flex align-items-center gap-1">
                <span>←</span> Back to Home
              </Link>
            </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
