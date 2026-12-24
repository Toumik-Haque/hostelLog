import { useEffect, useSyncExternalStore } from 'react'
import api from '../api/api'

// Notification status of this browser, shared by every prompt on the page:
//   hidden   still checking, not supported, or the server has no push keys
//   install  iPhone/iPad, where the site must be on the Home Screen first
//   ask      not turned on yet
//   blocked  refused in the browser's settings
//   failed   allowed, but the browser or server could not set it up
//   on       working
let status = 'hidden'
const listeners = new Set()
const setStatus = (next) => {
  status = next
  listeners.forEach((fn) => fn())
}
const subscribeStatus = (fn) => {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

const TOKEN_KEYS = ['hostelToken', 'studentToken']
const supported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
const isAppleMobile = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1)
const auth = (token) => ({ headers: { Authorization: `Bearer ${token}` } })

// Turning on and off run one after another, so a quick logout and login can't cross over
let queue = Promise.resolve()
const enqueue = (task) => {
  const run = queue.then(task)
  queue = run.catch(() => {})
  return run
}

// The browser can wait forever when its push service can't be reached
const withTimeout = (promise, ms) =>
  Promise.race([promise, new Promise((_, reject) => setTimeout(() => reject(new Error('Timed out')), ms))])

const toBytes = (base64url) => {
  const raw = atob(base64url.replace(/-/g, '+').replace(/_/g, '/'))
  return Uint8Array.from(raw, (c) => c.charCodeAt(0))
}
const sameKey = (buffer, bytes) => {
  const current = new Uint8Array(buffer || new ArrayBuffer(0))
  return current.length === bytes.length && current.every((b, i) => b === bytes[i])
}

const fetchKey = async (token) => (await api.get('/notifications/push/key', auth(token))).data?.publicKey || null

// Registers this browser for the signed-in account. Permission must already be granted.
const connect = async (token, publicKey) => {
  await navigator.serviceWorker.register('/sw.js')
  const registration = await navigator.serviceWorker.ready
  const key = toBytes(publicKey)
  let subscription = await registration.pushManager.getSubscription()
  if (subscription && !sameKey(subscription.options.applicationServerKey, key)) {
    await subscription.unsubscribe()
    subscription = null
  }
  const create = () => registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key })
  const save = (sub) => api.post('/notifications/push/subscribe', { subscription: sub.toJSON() }, auth(token))
  subscription ||= await create()
  try {
    await save(subscription)
  } catch (err) {
    // The push service dropped this one without the browser noticing, so replace it
    if (err.response?.status !== 410) throw err
    await subscription.unsubscribe()
    await save(await create())
  }
}

const refresh = (tokenKey) =>
  enqueue(async () => {
    const token = localStorage.getItem(tokenKey)
    if (!token) return
    try {
      const key = await fetchKey(token)
      if (!key) return setStatus('hidden')
      if (!supported()) return setStatus(isAppleMobile() ? 'install' : 'hidden')
      if (Notification.permission === 'denied') return setStatus('blocked')
      if (Notification.permission !== 'granted') return setStatus('ask')
      try {
        await withTimeout(connect(token, key), 30000)
        setStatus('on')
      } catch {
        setStatus('failed')
      }
    } catch {
      setStatus('hidden')
    }
  })

// Must be called from a click: browsers ignore permission requests otherwise
export const turnOnPush = async (tokenKey) => {
  await Notification.requestPermission()
  await refresh(tokenKey)
  return status
}

// Which steps to show for allowing notifications again
export const deviceKind = () => (isAppleMobile() ? 'apple' : /Android/.test(navigator.userAgent) ? 'android' : 'computer')

// Follows permission changes made in the browser's settings, so no reload is needed.
// Not every browser announces them, so it also checks when the user comes back to the page.
let watchedKey = null
let seenPermission = null
const checkPermission = () => {
  if (Notification.permission === seenPermission) return
  seenPermission = Notification.permission
  refresh(watchedKey)
}
const watchPermission = (tokenKey) => {
  const watching = watchedKey !== null
  watchedKey = tokenKey
  if (watching || !supported()) return
  seenPermission = Notification.permission
  window.addEventListener('focus', checkPermission)
  document.addEventListener('visibilitychange', checkPermission)
  navigator.permissions?.query({ name: 'notifications' })
    .then((permission) => permission.addEventListener('change', checkPermission))
    .catch(() => {})
}

// Call before the token is removed. Stops this browser receiving the account's notifications.
export const turnOffPush = (tokenKey) => {
  const token = localStorage.getItem(tokenKey)
  setStatus('hidden')
  checkedToken = null
  if (!token || !supported()) return
  enqueue(async () => {
    const registration = await navigator.serviceWorker.getRegistration('/')
    const subscription = await registration?.pushManager.getSubscription()
    if (!subscription) return
    await api.post('/notifications/push/unsubscribe', { endpoint: subscription.endpoint }, auth(token)).catch(() => {})
    // Keep it if another account is signed in here
    if (!TOKEN_KEYS.some((key) => localStorage.getItem(key))) await subscription.unsubscribe()
  }).catch(() => {})
}

let checkedToken = null
export const usePushStatus = (tokenKey) => {
  useEffect(() => {
    watchPermission(tokenKey)
    const token = localStorage.getItem(tokenKey)
    if (!token || token === checkedToken) return
    checkedToken = token
    refresh(tokenKey)
  }, [tokenKey])
  return useSyncExternalStore(subscribeStatus, () => status)
}
