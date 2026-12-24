import { useState, useEffect, useRef } from 'react'
import api from '../api/api'
import PushPrompt from './PushPrompt'
import useLive from '../utils/live'

// Messages may contain <strong>. Everything else is shown as plain text, never run as HTML.
const withBold = (text) => text.split(/<\/?strong>/).map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part))

export default function Inbox({ tokenKey = 'studentToken', onNotificationClick }) {
  const [notifications, setNotifications] = useState([])
  // A tapped notification opens the dashboard with ?inbox=1
  const [open, setOpen] = useState(() => new URLSearchParams(window.location.search).has('inbox'))
  const ref = useRef(null)

  const fetchNotifications = async () => {
    const token = localStorage.getItem(tokenKey)
    if (!token) return
    try {
      const res = await api.get('/notifications', {
        headers: { Authorization: `Bearer ${token}` }
      })
      setNotifications(res.data || [])
    } catch {
      return false
    }
  }

  useEffect(() => {
    fetchNotifications()
    // Live updates bring new messages at once. This is for when they can't connect.
    const interval = setInterval(fetchNotifications, 60000)
    return () => clearInterval(interval)
  }, [tokenKey])

  useLive(fetchNotifications)

  useEffect(() => {
    // Drop ?inbox=1 so a reload doesn't open the inbox again
    if (new URLSearchParams(window.location.search).has('inbox')) {
      window.history.replaceState(window.history.state, '', window.location.pathname)
    }
    const onMessage = (e) => {
      if (e.data?.type === 'inbox-open') setOpen(true)
      if (e.data?.type?.startsWith('inbox-')) fetchNotifications()
    }
    navigator.serviceWorker?.addEventListener('message', onMessage)
    return () => navigator.serviceWorker?.removeEventListener('message', onMessage)
  }, [tokenKey])

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const unreadCount = notifications.filter((n) => !n.read).length

  const markAllRead = async () => {
    const token = localStorage.getItem(tokenKey)
    if (!token) return
    try {
      await api.put('/notifications/read-all', {}, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
    } catch {
      // ignore
    }
  }

  const markOneRead = async (id) => {
    const token = localStorage.getItem(tokenKey)
    if (!token) return
    setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, read: true } : n)))
    try {
      await api.put(`/notifications/${id}/read`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      })
    } catch {
      // ignore
    }
  }

  const deleteOne = async (e, id) => {
    e.stopPropagation()
    const token = localStorage.getItem(tokenKey)
    if (!token) return
    setNotifications((prev) => prev.filter((n) => n._id !== id))
    try {
      await api.delete(`/notifications/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
    } catch {
      // ignore
    }
  }

  return (
    <div className="position-relative" ref={ref}>
      <button
        type="button"
        className="btn btn-link text-dark border-0 p-1 position-relative d-inline-flex align-items-center justify-content-center text-decoration-none"
        style={{ height: '38px' }}
        onClick={() => setOpen((o) => !o)}
        aria-label={unreadCount ? `Inbox, ${unreadCount} unread` : 'Inbox'}
        aria-expanded={open}
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" viewBox="0 0 16 16">
          <path d="M4.98 4a.5.5 0 0 0-.39.188L1.54 8H6a.5.5 0 0 1 .5.5 1.5 1.5 0 1 0 3 0A.5.5 0 0 1 10 8h4.46l-3.05-3.812A.5.5 0 0 0 11.02 4zm-1.17-.437A1.5 1.5 0 0 1 4.98 3h6.04a1.5 1.5 0 0 1 1.17.563l3.7 4.625a.5.5 0 0 1 .106.374l-.39 3.124A1.5 1.5 0 0 1 14.117 13H1.883a1.5 1.5 0 0 1-1.489-1.314l-.39-3.124a.5.5 0 0 1 .106-.374z"/>
        </svg>
        {unreadCount > 0 && (
          <span
            className="position-absolute badge rounded-pill bg-danger"
            style={{ top: '4px', right: '0px', fontSize: '0.6rem', padding: '0.2em 0.4em' }}
          >
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="card hl-card position-absolute end-0 mt-2 p-0 overflow-hidden" style={{ width: '300px', zIndex: 1050, maxHeight: '440px' }}>
          <div className="d-flex align-items-center justify-content-between px-3 py-2 border-bottom bg-light">
            <span className="fw-bold small">Inbox</span>
            {unreadCount > 0 && (
              <button type="button" className="btn btn-link btn-sm p-0 text-decoration-none color-official" onClick={markAllRead}>
                Mark all read
              </button>
            )}
          </div>
          <PushPrompt tokenKey={tokenKey} className="border-bottom px-3 py-2" />
          <div className="overflow-auto" style={{ maxHeight: '300px' }}>
            {notifications.length === 0 ? (
              <div className="p-4 text-center text-muted small">Your inbox is empty</div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n._id}
                  className={`p-3 border-bottom ${!n.read ? 'bg-light' : ''}`}
                  style={onNotificationClick ? { cursor: 'pointer' } : undefined}
                  onClick={() => {
                    const isActionable = Boolean(n.meta?.profileRequestId || n.meta?.joinRequestId)
                    if (!n.read && !isActionable) markOneRead(n._id)
                    if (onNotificationClick) {
                      setOpen(false)
                      onNotificationClick(n)
                    }
                  }}
                >
                  <div className="d-flex justify-content-between align-items-start gap-2">
                    <div className="d-flex align-items-center gap-2">
                      <span className="fw-semibold small">{n.title}</span>
                      {!n.read && <span className="badge bg-official rounded-pill" style={{ fontSize: '0.6rem' }}>New</span>}
                    </div>
                    {!(n.meta?.joinRequestId || n.meta?.profileRequestId) || n.read ? (
                      <button
                        type="button"
                        className="btn btn-sm p-0 border-0 text-danger opacity-75"
                        onClick={(e) => deleteOne(e, n._id)}
                        aria-label="Delete message"
                        title="Delete"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" viewBox="0 0 16 16">
                          <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0z"/>
                          <path d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4zM2.5 3h11V2h-11z"/>
                        </svg>
                      </button>
                    ) : null}
                  </div>
                  <div className="text-muted small mt-1">{withBold(n.message)}</div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
