import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../api/api'

export default function Register() {
  const [accountType, setAccountType] = useState('hosteller')
  const [otpSent, setOtpSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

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
      navigate('/student')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container-fluid hl-auth-bg py-5 d-flex align-items-center justify-content-center">
      <div className="col-12 col-sm-10 col-md-7 col-lg-5">
        <div className="card hl-card p-4">
          <div className="text-center mb-4">
            <h4 className="fw-bold mb-1">Create Account</h4>
            <p className="text-muted small mb-3">Select your account type to continue</p>
            <div className="btn-group w-100">
              <button type="button" className={`btn ${accountType === 'hosteller' ? 'bg-official' : 'btn-light border'}`} onClick={() => { setAccountType('hosteller'); setOtpSent(false) }}>
                Hosteller
              </button>
              <button type="button" className={`btn ${accountType === 'hostel' ? 'bg-official' : 'btn-light border'}`} onClick={() => { setAccountType('hostel'); setOtpSent(false) }}>
                Hostel
              </button>
            </div>
          </div>

          {accountType === 'hostel' ? (
            <form onSubmit={handleHostelSubmit}>
              <input className="form-control mb-3" placeholder="Hostel Name" required value={hostelForm.name} onChange={(e) => setHostelForm({ ...hostelForm, name: e.target.value })} />
              <div className="input-group mb-3">
                <input type="email" className="form-control" placeholder="Hostel Email" required value={hostelForm.email} onChange={(e) => setHostelForm({ ...hostelForm, email: e.target.value })} />
                <button type="button" className="btn btn-outline-official" onClick={() => sendOtp(hostelForm.email)}>Send OTP</button>
              </div>
              <input className="form-control mb-3" placeholder="OTP (sent to email)" required value={hostelForm.otp} onChange={(e) => setHostelForm({ ...hostelForm, otp: e.target.value })} />
              <input type="password" className="form-control mb-3" placeholder="Password" required value={hostelForm.password} onChange={(e) => setHostelForm({ ...hostelForm, password: e.target.value })} />
              <input type="password" className="form-control mb-4" placeholder="Confirm Password" required value={hostelForm.confirmPassword} onChange={(e) => setHostelForm({ ...hostelForm, confirmPassword: e.target.value })} />
              <button type="submit" disabled={loading} className="btn bg-official w-100 py-2 fw-semibold">
                {loading ? 'Registering...' : 'Register Hostel'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleStudentSubmit}>
              <input className="form-control mb-3" placeholder="Full Name" required value={studentForm.name} onChange={(e) => setStudentForm({ ...studentForm, name: e.target.value })} />
              <div className="input-group mb-3">
                <input type="email" className="form-control" placeholder="Email" required value={studentForm.email} onChange={(e) => setStudentForm({ ...studentForm, email: e.target.value })} />
                <button type="button" className="btn btn-outline-official" onClick={() => sendOtp(studentForm.email)}>Send OTP</button>
              </div>
              <input className="form-control mb-3" placeholder="OTP (sent to email)" required value={studentForm.otp} onChange={(e) => setStudentForm({ ...studentForm, otp: e.target.value })} />
              <input className="form-control mb-3" placeholder="Hostel ID (e.g. AGEMC-BH2)" required value={studentForm.hostelLogId} onChange={(e) => setStudentForm({ ...studentForm, hostelLogId: e.target.value.toUpperCase() })} />
              <input className="form-control mb-3" placeholder="Hosteller ID / Roll Number (for AGEMC Boys Hostel 2)" required value={studentForm.rollNo} onChange={(e) => setStudentForm({ ...studentForm, rollNo: e.target.value })} />
              <input type="password" className="form-control mb-3" placeholder="Password" required value={studentForm.password} onChange={(e) => setStudentForm({ ...studentForm, password: e.target.value })} />
              <input type="password" className="form-control mb-4" placeholder="Confirm Password" required value={studentForm.confirmPassword} onChange={(e) => setStudentForm({ ...studentForm, confirmPassword: e.target.value })} />
              <button type="submit" disabled={loading} className="btn bg-official w-100 py-2 fw-semibold">
                {loading ? 'Registering...' : 'Register Hosteller'}
              </button>
            </form>
          )}

          <div className="text-center mt-3 small">
            Already have an account? <Link to="/login" className="color-official fw-semibold text-decoration-none">Login</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
