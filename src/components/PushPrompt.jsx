import { useState } from 'react'
import toast from 'react-hot-toast'
import { turnOnPush, usePushStatus } from '../utils/push'

const TEXT = {
  ask: 'Get notified on this device, even when hostelLog is closed.',
  failed: 'Notifications could not be turned on for this device.',
  blocked: 'Notifications are blocked. Allow them for this site in your browser settings, then reload.',
  install: 'To get notifications, tap Share, choose "Add to Home Screen", then open hostelLog from there.'
}

// Offers to turn on device notifications. Stays visible until they are on.
export default function PushPrompt({ tokenKey, className = '' }) {
  const status = usePushStatus(tokenKey)
  const [busy, setBusy] = useState(false)

  if (!TEXT[status]) return null

  const turnOn = async () => {
    setBusy(true)
    try {
      const result = await turnOnPush(tokenKey)
      if (result === 'on') toast.success('Notifications turned on')
      else if (result === 'failed') toast.error('Could not turn on notifications. Please try again')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className={`hl-push-prompt d-flex align-items-center gap-2 text-start small ${className}`}>
      <span className="flex-grow-1">{TEXT[status]}</span>
      {(status === 'ask' || status === 'failed') && (
        <button type="button" className="btn btn-sm bg-official rounded-3 fw-semibold flex-shrink-0" onClick={turnOn} disabled={busy}>
          {busy ? 'Turning on...' : status === 'ask' ? 'Turn on' : 'Try again'}
        </button>
      )}
    </div>
  )
}
