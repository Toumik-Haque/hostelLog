import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../api/api'
import PasswordInput from '../components/PasswordInput'

export default function Register() {
  const [accountType, setAccountType] = useState('hosteller')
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
    <div className="container-fluid hl-auth-bg min-vh-100 d-flex align-items-center justify-content-center p-3 p-md-4">
      <div className="col-12 col-lg-10 col-xl-9" style={{ maxWidth: '980px' }}>
        <div className="card hl-card overflow-hidden">
          <div className="row g-0">
            {/* Left 50%: Brand, Controls & Info */}
            <div className="col-lg-6 p-4 p-md-5 text-white d-flex flex-column justify-content-between" style={{ background: 'linear-gradient(135deg, #210064 0%, #8c52ff 100%)' }}>
              <div>
                <div className="d-inline-flex align-items-end gap-2 mb-4" style={{ lineHeight: 0, cursor: 'pointer' }} onClick={() => navigate('/')}>
                  <img src="/favicon.png" alt="hostelLog" style={{ height: '28px', width: '28px', borderRadius: '7px' }} />
                  <span className="fw-bold fs-4 text-white" style={{ lineHeight: 1 }}>
                    hostel<span style={{ color: '#c499ff' }}>Log</span>
                  </span>
                </div>
                <h3 className="fw-bold mb-2">Create your account</h3>
                <p className="text-white-50 small mb-4" style={{ lineHeight: 1.6 }}>
                  Select whether you are registering as a Hosteller or a Hostel Administration.
                </p>

                <div className="p-1 rounded-3 d-flex gap-1 mb-4" style={{ backgroundColor: 'rgba(255,255,255,0.14)' }}>
                  <button type="button" className={`btn btn-sm flex-grow-1 rounded-2 fw-semibold ${accountType === 'hosteller' ? 'bg-white color-official shadow-sm' : 'text-white border-0'}`} onClick={() => { setAccountType('hosteller'); setOtpSent(false) }}>
                    Hosteller
                  </button>
                  <button type="button" className={`btn btn-sm flex-grow-1 rounded-2 fw-semibold ${accountType === 'hostel' ? 'bg-white color-official shadow-sm' : 'text-white border-0'}`} onClick={() => { setAccountType('hostel'); setOtpSent(false) }}>
                    Hostel
                  </button>
                </div>
              </div>

              <small className="text-white-50">
                Already have an account? <Link to="/login" className="text-white fw-bold text-decoration-underline">Sign in</Link>
              </small>
            </div>

            {/* Right 50%: Form */}
            <div className="col-lg-6 p-4 p-md-5 bg-white d-flex flex-column justify-content-center">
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

            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
