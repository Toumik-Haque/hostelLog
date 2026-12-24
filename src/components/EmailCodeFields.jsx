import { useRef } from 'react'

// Email address + one-time code. The code field appears once a code has been sent.
export default function EmailCodeFields({ email, onEmail, otp, onOtp, code, onError, emailLabel = 'Email address' }) {
  const emailRef = useRef(null)

  const handleSend = async () => {
    if (!emailRef.current.reportValidity()) return
    onError('')
    try {
      await code.send()
      onOtp('')
    } catch (err) {
      onError(err.response?.data?.message || 'We could not send the code. Check your connection and try again.')
    }
  }

  let sendLabel = code.sent ? 'Send again' : 'Send code'
  if (code.sending) sendLabel = 'Sending...'
  else if (code.wait > 0) sendLabel = `Send again in ${code.wait}s`

  return (
    <>
      <div className="au-field">
        <label htmlFor="email">{emailLabel}</label>
        <div className="au-email">
          <input
            ref={emailRef}
            id="email"
            type="email"
            className="form-control"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => onEmail(e.target.value)}
          />
          <button type="button" className="au-btn au-btn-outline" disabled={code.sending || code.wait > 0} onClick={handleSend}>
            {sendLabel}
          </button>
        </div>
        <p className="au-hint" role="status">
          {code.sent
            ? 'Code sent. It works for 10 minutes. Check your spam folder if you cannot find it.'
            : 'We will email you a 6-digit code to confirm this address.'}
        </p>
      </div>

      {code.sent && (
        <div className="au-field">
          <label htmlFor="otp">6-digit code</label>
          <input
            id="otp"
            className="form-control au-otp"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6}"
            title="Enter the 6 digits from the email"
            autoFocus
            required
            value={otp}
            onChange={(e) => onOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
          />
        </div>
      )}
    </>
  )
}
