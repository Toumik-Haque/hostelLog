import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import api from '../api/api'
import ConfirmModal from './ConfirmModal'

const TITLE_MAX = 60
const MESSAGE_MAX = 240
const devicesText = (n) => `${n} ${n === 1 ? 'device' : 'devices'}`

// Sends a notification to every user's device. It is not added to anyone's inbox.
export default function AnnouncementCard({ token }) {
  const [info, setInfo] = useState(null)
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [confirming, setConfirming] = useState(false)
  const [sending, setSending] = useState(false)
  const headers = { Authorization: `Bearer ${token}` }

  const loadInfo = () => api.get('/v2/admin/announcement', { headers }).then((res) => setInfo(res.data)).catch(() => {})

  useEffect(() => {
    loadInfo()
  }, [])

  const submit = (e) => {
    e.preventDefault()
    if (!title.trim() || !message.trim()) return toast.error('Please enter a title and a message')
    setConfirming(true)
  }

  const send = async () => {
    setConfirming(false)
    setSending(true)
    try {
      const { data } = await api.post('/v2/admin/announcement', { title, message }, { headers })
      if (data.sent === 0) toast.error('No device could be reached')
      else {
        toast.success(`Sent to ${data.sent} of ${devicesText(data.devices)}`)
        setTitle('')
        setMessage('')
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not send the notification')
    } finally {
      setSending(false)
      loadInfo()
    }
  }

  const canSend = info?.ready && info.devices > 0

  return (
    <form className="card hl-card p-3 p-md-4 mb-4" onSubmit={submit}>
      <span className="fw-bold">Notify all users</span>
      <small className="text-muted mb-3">
        Goes to the phones and browsers of all hostels and hostellers who turned on notifications. It does not appear in their inbox.
      </small>

      <label htmlFor="announcement-title" className="form-label small fw-semibold mb-1">Title</label>
      <input
        id="announcement-title"
        className="form-control rounded-3 mb-3"
        maxLength={TITLE_MAX}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

      <div className="d-flex justify-content-between">
        <label htmlFor="announcement-message" className="form-label small fw-semibold mb-1">Message</label>
        <small className="text-muted">{message.length}/{MESSAGE_MAX}</small>
      </div>
      <textarea
        id="announcement-message"
        className="form-control rounded-3 mb-3"
        rows={3}
        maxLength={MESSAGE_MAX}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
      />

      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
        <small className={info && !info.ready ? 'text-danger' : 'text-muted'}>
          {info && (!info.ready
            ? 'Notifications are not set up on the server.'
            : info.devices === 0
              ? 'No one has turned on notifications yet.'
              : `${devicesText(info.devices)} will receive it.`)}
        </small>
        <button type="submit" className="btn bg-official rounded-3 px-4 fw-semibold" disabled={!canSend || sending}>
          {sending ? 'Sending...' : 'Send'}
        </button>
      </div>

      <ConfirmModal
        show={confirming}
        title="Send to all users?"
        message={`"${title.trim()}" will be sent to ${devicesText(info?.devices ?? 0)}. This can't be undone.`}
        confirmText="Send"
        confirmClass="bg-official"
        onConfirm={send}
        onCancel={() => setConfirming(false)}
      />
    </form>
  )
}
