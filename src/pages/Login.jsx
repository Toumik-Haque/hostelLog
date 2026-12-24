import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../api/api'
import AuthLayout, { AccountTypeSwitch } from '../components/AuthLayout'
import EmailCodeFields from '../components/EmailCodeFields'
import PasswordInput from '../components/PasswordInput'
import useEmailCode from '../hooks/useEmailCode'
import { askPushOnLogin, canAskPush } from '../utils/push'

const PANELS = {
  hosteller: {
    title: 'Your hostel, kept current from your phone.',
    items: ['Mark yourself IN or OUT', 'See your fees month by month', 'Upload payment proofs and follow them until verified']
  },
  hostel: {
    title: 'The whole hostel on one dashboard.',
    items: ['See who is in and who is away', 'Approve or decline join requests', 'Set fee terms and verify payment proofs']
  }
}

const EMPTY_RESET = { email: '', otp: '', newPassword: '', confirmPassword: '' }

export default function Login() {
  const [searchParams] = useSearchParams()
  const [type, setType] = useState(searchParams.get('type') === 'hostel' ? 'hostel' : 'hosteller')
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [resetting, setResetting] = useState(false)
  const [reset, setReset] = useState(EMPTY_RESET)
  const code = useEmailCode(reset.email, 'forgot')
  const navigate = useNavigate()

  useEffect(() => {
    if (localStorage.getItem('studentToken')) {
      navigate('/user', { replace: true })
    } else if (localStorage.getItem('hostelToken')) {
      navigate('/hostel', { replace: true })
    }
  }, [navigate])

  const isHostel = type === 'hostel'
  const updateReset = (field) => (value) => setReset((r) => ({ ...r, [field]: value }))

  const openReset = () => {
    setError('')
    setReset({ ...EMPTY_RESET, email: identifier.includes('@') ? identifier.trim() : '' })
    setResetting(true)
  }

  const closeReset = () => {
    setError('')
    setReset(EMPTY_RESET)
    setResetting(false)
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    askPushOnLogin(isHostel ? 'hostelToken' : 'studentToken')
    setError('')
    setLoading(true)
    try {
      if (isHostel) {
        const res = await api.post('/v2/auth/login-hostel', { email: identifier, password })
        localStorage.setItem('hostelToken', res.data.token)
        navigate('/hostel')
      } else {
        const res = await api.post('/v2/auth/login-student', { rollNo: identifier, email: identifier, password })
        localStorage.setItem('studentToken', res.data.token)
        navigate('/user')
      }
    } catch (err) {
      setError(err.response?.data?.message || 'We could not sign you in. Check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleReset = async (e) => {
    e.preventDefault()
    if (!code.sent) return setError('Send a code to your email first.')
    if (reset.newPassword !== reset.confirmPassword) return setError('The two passwords do not match.')
    setError('')
    setLoading(true)
    try {
      const res = await api.post('/v2/auth/forgot-password', { type, ...reset })
      toast.success(res.data.message)
      setPassword('')
      closeReset()
    } catch (err) {
      setError(err.response?.data?.message || 'We could not reset your password. Try again.')
      code.allowResend()
    } finally {
      setLoading(false)
    }
  }

  const panel = (
    <>
      <h2>{PANELS[type].title}</h2>
      <ul>
        {PANELS[type].items.map((item) => <li key={item}>{item}</li>)}
      </ul>
    </>
  )

  if (resetting) {
    return (
      <AuthLayout
        type={type}
        title="Reset your password"
        intro="Confirm the email on your account, then choose a new password."
        error={error}
        panel={panel}
        footer={<button type="button" className="au-link" onClick={closeReset}>Back to sign in</button>}
      >
        <form onSubmit={handleReset}>
          <EmailCodeFields
            email={reset.email}
            onEmail={updateReset('email')}
            otp={reset.otp}
            onOtp={updateReset('otp')}
            code={code}
            onError={setError}
          />
          {code.sent && (
            <>
              <div className="au-field">
                <label htmlFor="new-password">New password</label>
                <PasswordInput id="new-password" className="" placeholder="" autoComplete="new-password" value={reset.newPassword} onChange={(e) => updateReset('newPassword')(e.target.value)} />
              </div>
              <div className="au-field">
                <label htmlFor="confirm-password">Confirm new password</label>
                <PasswordInput id="confirm-password" className="" placeholder="" autoComplete="new-password" value={reset.confirmPassword} onChange={(e) => updateReset('confirmPassword')(e.target.value)} />
              </div>
              <button type="submit" disabled={loading} className="au-btn au-btn-primary">
                {loading ? 'Resetting password...' : 'Reset password'}
              </button>
            </>
          )}
        </form>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      type={type}
      title="Sign in to hostelLog"
      intro="Choose your account type and enter your details."
      error={error}
      panel={panel}
      footer={<>New to hostelLog? <Link to={`/register?type=${type}`} className="au-link">Create an account</Link></>}
    >
      <AccountTypeSwitch value={type} onChange={(next) => { setType(next); setError('') }} />
      <form onSubmit={handleLogin}>
        <div className="au-field">
          <label htmlFor="identifier">{isHostel ? 'Email or Hostel ID' : 'Email or Hosteller ID'}</label>
          <input
            id="identifier"
            className="form-control"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            required
            aria-describedby={isHostel ? undefined : 'identifier-hint'}
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
          />
          {!isHostel && <p id="identifier-hint" className="au-hint">Your Hosteller ID is usually your roll number.</p>}
        </div>
        <div className="au-field">
          <label htmlFor="password">Password</label>
          <PasswordInput id="password" className="" placeholder="" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <p className="au-hint text-end">
            <button type="button" className="au-link" onClick={openReset}>Forgot password?</button>
          </p>
        </div>
        <button type="submit" disabled={loading} className="au-btn au-btn-primary">
          {loading ? 'Signing in...' : 'Sign in'}
        </button>
        {canAskPush() && <p className="au-hint text-center">Allow notifications to get hostel updates on this device.</p>}
      </form>
    </AuthLayout>
  )
}
