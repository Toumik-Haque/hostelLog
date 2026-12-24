import { useState } from 'react'
import toast from 'react-hot-toast'
import { deviceKind, turnOnPush, usePushStatus } from '../utils/push'

const TEXT = {
  ask: 'Get notified on this device, even when hostelLog is closed.',
  failed: 'Notifications could not be turned on for this device.',
  blocked: 'Notifications are blocked on this device.',
  install: 'To get notifications, tap Share, choose "Add to Home Screen", then open hostelLog from there.'
}

// A site can't undo a block or ask again, so the user has to do it in the settings
const ALLOW_STEPS = {
  android: [
    'Tap the icon to the left of the web address.',
    'Tap Permissions, then Notifications, and allow them.',
    'Still blocked? In your phone settings, open Apps, choose your browser, and turn on its notifications.'
  ],
  apple: [
    'Open the Settings app and tap Notifications.',
    'Choose hostelLog and turn on Allow Notifications.',
    'Come back to hostelLog.'
  ],
  computer: [
    'Click the icon to the left of the web address.',
    'Find Notifications and allow them.',
    'Still blocked? Open hostelLog in a normal window, not a private one.'
  ]
}

// Offers to turn on device notifications. Stays visible until they are on.
export default function PushPrompt({ tokenKey, className = '' }) {
  const status = usePushStatus(tokenKey)
  const [busy, setBusy] = useState(false)
  const [showSteps, setShowSteps] = useState(false)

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
    <div className={`hl-push-prompt text-start small ${className}`}>
      <div className="d-flex align-items-center gap-2 w-100">
        <span className="flex-grow-1">{TEXT[status]}</span>
        {(status === 'ask' || status === 'failed') && (
          <button type="button" className="btn btn-sm bg-official rounded-3 fw-semibold flex-shrink-0" onClick={turnOn} disabled={busy}>
            {busy ? 'Turning on...' : status === 'ask' ? 'Turn on' : 'Try again'}
          </button>
        )}
        {status === 'blocked' && (
          <button type="button" className="btn btn-sm bg-official rounded-3 fw-semibold flex-shrink-0" onClick={() => setShowSteps((open) => !open)} aria-expanded={showSteps}>
            {showSteps ? 'Hide steps' : 'How to allow'}
          </button>
        )}
      </div>
      {status === 'blocked' && showSteps && (
        <div className="w-100 mt-2">
          <ol className="mb-1 ps-3">
            {ALLOW_STEPS[deviceKind()].map((step) => <li key={step}>{step}</li>)}
          </ol>
          <span className="text-muted">Notifications turn on by themselves once allowed. If this message stays, reload the page.</span>
        </div>
      )}
    </div>
  )
}
