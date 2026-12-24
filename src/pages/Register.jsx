import { useState, useEffect } from 'react'
import { useNavigate, Link, useSearchParams } from 'react-router-dom'
import api from '../api/api'
import AuthLayout, { AccountTypeSwitch } from '../components/AuthLayout'
import EmailCodeFields from '../components/EmailCodeFields'
import PasswordInput from '../components/PasswordInput'
import useEmailCode from '../hooks/useEmailCode'

const PANELS = {
  hosteller: {
    title: 'Three steps to join your hostel.',
    items: [
      ['Create your account', 'Confirm your email and enter the Hostel ID from your administration.'],
      ['Your hostel approves you', 'Administration reviews your request to join.'],
      ['Start using hostelLog', 'Mark yourself IN or OUT, check fees and upload payment proofs.']
    ]
  },
  hostel: {
    title: 'Three steps to set up your hostel.',
    items: [
      ['Create the hostel account', 'Use an email address your administration can open.'],
      ['We activate it', 'The hostelLog team reviews the hostel and issues its unique Hostel ID.'],
      ['Invite your hostellers', 'Share the Hostel ID, then approve requests as they arrive.']
    ]
  }
}

export default function Register() {
  const [searchParams] = useSearchParams()
  const [type, setType] = useState(searchParams.get('type') === 'hostel' ? 'hostel' : 'hosteller')
  const [form, setForm] = useState({ name: '', email: '', otp: '', hostelLogId: '', rollNo: '', password: '', confirmPassword: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const code = useEmailCode(form.email)
  const navigate = useNavigate()

  useEffect(() => {
    if (localStorage.getItem('studentToken')) {
      navigate('/user', { replace: true })
    } else if (localStorage.getItem('hostelToken')) {
      navigate('/hostel', { replace: true })
    }
  }, [navigate])

  const isHostel = type === 'hostel'
  const update = (field) => (value) => setForm((f) => ({ ...f, [field]: value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!code.sent) return setError('Send a code to your email first.')
    if (form.password !== form.confirmPassword) return setError('The two passwords do not match.')
    setError('')
    setLoading(true)
    try {
      const { name, email, otp, hostelLogId, rollNo, password, confirmPassword } = form
      if (isHostel) {
        const res = await api.post('/v2/auth/register-hostel', { name, email, otp, password, confirmPassword })
        localStorage.setItem('hostelToken', res.data.token)
        navigate('/hostel')
      } else {
        const res = await api.post('/v2/auth/register-hosteller', { name, email, otp, hostelLogId, rollNo, password, confirmPassword })
        localStorage.setItem('studentToken', res.data.token)
        navigate('/user')
      }
    } catch (err) {
      const message = err.response?.data?.message
      // The server uses up the code before its later checks, so a retry needs a fresh one
      setError(message ? `${message.replace(/\.$/, '')}. Send a new code before you try again.` : 'We could not create your account. Check your connection and try again.')
      code.allowResend()
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      type={type}
      title="Create your account"
      intro={isHostel ? 'Register your hostel to manage attendance, fees and hostellers.' : 'Join your hostel to manage your attendance and fees.'}
      error={error}
      panel={
        <>
          <h2>{PANELS[type].title}</h2>
          <ol>
            {PANELS[type].items.map(([title, text]) => <li key={title}><strong>{title}</strong>{text}</li>)}
          </ol>
        </>
      }
      footer={<>Already have an account? <Link to={`/login?type=${type}`} className="au-link">Sign in</Link></>}
    >
      <AccountTypeSwitch value={type} onChange={(next) => { setType(next); setError('') }} />
      <form onSubmit={handleSubmit}>
        <div className="au-field">
          <label htmlFor="name">{isHostel ? 'Hostel name' : 'Full name'}</label>
          <input id="name" className="form-control" autoComplete={isHostel ? 'organization' : 'name'} required value={form.name} onChange={(e) => update('name')(e.target.value)} />
        </div>

        {!isHostel && (
          <div className="au-pair">
            <div className="au-field">
              <label htmlFor="hostel-id">Hostel ID</label>
              <input id="hostel-id" className="form-control" autoComplete="off" spellCheck={false} required aria-describedby="hostel-id-hint" value={form.hostelLogId} onChange={(e) => update('hostelLogId')(e.target.value.toUpperCase())} />
              <p id="hostel-id-hint" className="au-hint">Ask your administration.</p>
            </div>
            <div className="au-field">
              <label htmlFor="roll-no">Hosteller ID</label>
              <input id="roll-no" className="form-control" autoComplete="off" spellCheck={false} required aria-describedby="roll-no-hint" value={form.rollNo} onChange={(e) => update('rollNo')(e.target.value)} />
              <p id="roll-no-hint" className="au-hint">Usually your roll number.</p>
            </div>
          </div>
        )}

        <EmailCodeFields
          emailLabel={isHostel ? 'Hostel email' : 'Email address'}
          email={form.email}
          onEmail={update('email')}
          otp={form.otp}
          onOtp={update('otp')}
          code={code}
          onError={setError}
        />

        <div className="au-pair">
          <div className="au-field">
            <label htmlFor="password">Password</label>
            <PasswordInput id="password" className="" placeholder="" autoComplete="new-password" value={form.password} onChange={(e) => update('password')(e.target.value)} />
          </div>
          <div className="au-field">
            <label htmlFor="confirm-password">Confirm password</label>
            <PasswordInput id="confirm-password" className="" placeholder="" autoComplete="new-password" value={form.confirmPassword} onChange={(e) => update('confirmPassword')(e.target.value)} />
          </div>
        </div>

        <button type="submit" disabled={loading} className="au-btn au-btn-primary">
          {loading ? 'Creating account...' : 'Create account'}
        </button>
      </form>
    </AuthLayout>
  )
}
