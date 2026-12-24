import { useEffect, useState } from 'react'
import api from '../api/api'

const RESEND_SECONDS = 30

// Sends a one-time code and remembers which address it went to.
// A code only works for that address, so changing the email means a new code is needed.
export default function useEmailCode(email, purpose) {
  const [sentTo, setSentTo] = useState('')
  const [sending, setSending] = useState(false)
  const [wait, setWait] = useState(0)

  useEffect(() => {
    if (wait <= 0) return
    const timer = setTimeout(() => setWait(wait - 1), 1000)
    return () => clearTimeout(timer)
  }, [wait])

  const clean = email.trim().toLowerCase()

  const send = async () => {
    setSending(true)
    try {
      await api.post('/v2/auth/send-otp', purpose ? { email: clean, purpose } : { email: clean })
      setSentTo(clean)
      setWait(RESEND_SECONDS)
    } finally {
      setSending(false)
    }
  }

  const sent = Boolean(sentTo) && sentTo === clean
  return { sent, sending, wait: sent ? wait : 0, send, allowResend: () => setWait(0) }
}
