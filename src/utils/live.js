import { useEffect, useRef } from 'react'
import api from '../api/api'

// Live updates: one open request per visible page. The server writes a line whenever data
// this account can see has changed, and the page loads its data again.
const SILENCE_LIMIT = 60000 // the server writes at least every 25s, so silence means a dead connection
const MAX_WAIT = 30000
const REFRESH_RETRY = 5000

const listeners = new Set()
let tokenKey = null
let controller = null
let retryTimer = null
let retryWait = 1000
let missedChanges = false

const notify = () => listeners.forEach((listener) => listener())

const disconnect = () => {
  clearTimeout(retryTimer)
  controller?.abort()
  controller = null
}

const connect = async () => {
  disconnect()
  if (!listeners.size || document.hidden) return
  const own = (controller = new AbortController())
  let silence
  const heard = () => {
    clearTimeout(silence)
    silence = setTimeout(() => own.abort(), SILENCE_LIMIT)
  }
  try {
    heard()
    const token = tokenKey && localStorage.getItem(tokenKey)
    const res = await fetch(`${api.defaults.baseURL}/live`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      cache: 'no-store',
      signal: own.signal
    })
    if (!res.ok || !res.body) throw new Error('Live updates unavailable')
    const reader = res.body.pipeThrough(new TextDecoderStream()).getReader()
    let rest = ''
    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      heard()
      const lines = (rest + value).split('\n')
      rest = lines.pop()
      if (lines.includes('ready')) {
        retryWait = 1000
        // Anything may have changed while there was no connection
        if (missedChanges) notify()
        missedChanges = false
      }
      if (lines.includes('change')) notify()
    }
  } catch {
    // Retried below
  } finally {
    clearTimeout(silence)
  }
  // A newer connection or a hidden page has taken over
  if (controller !== own) return
  controller = null
  missedChanges = true
  retryTimer = setTimeout(connect, retryWait * (0.5 + Math.random()))
  retryWait = Math.min(retryWait * 2, MAX_WAIT)
}

// Waits a moment, so a page whose parts all start listening together opens one connection
const connectSoon = () => {
  clearTimeout(retryTimer)
  retryTimer = setTimeout(connect, 0)
}

// A hidden page needs no updates. It catches up when it is shown again.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    disconnect()
    missedChanges = true
  } else {
    retryWait = 1000
    connect()
  }
})
window.addEventListener('online', () => {
  if (!controller) connect()
})

// Runs `onChange` after every change, and again a little later if it returns false (failed). With `accountKey` the page listens as that signed-in
// account; without it, it only hears what its page's account hears, or site-wide changes.
export default function useLive(onChange, accountKey) {
  const latest = useRef(onChange)
  useEffect(() => {
    latest.current = onChange
  })

  useEffect(() => {
    let running = false
    let again = false
    let stopped = false
    let retry
    // One refresh at a time: changes during a refresh lead to one more after it
    const listener = async () => {
      if (running) {
        again = true
        return
      }
      running = true
      clearTimeout(retry)
      let failed
      do {
        again = false
        failed = (await latest.current()) === false
      } while (again && !stopped)
      running = false
      if (failed && !stopped) retry = setTimeout(listener, REFRESH_RETRY)
    }
    listeners.add(listener)
    if (accountKey) tokenKey = accountKey
    if (accountKey || !controller) connectSoon()

    return () => {
      stopped = true
      clearTimeout(retry)
      listeners.delete(listener)
      if (accountKey && tokenKey === accountKey) {
        tokenKey = null
        connectSoon()
      } else if (!listeners.size) disconnect()
    }
  }, [accountKey])
}
