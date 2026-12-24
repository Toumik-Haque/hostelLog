// Shows hostelLog notifications, even when the site is closed. It caches nothing.
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))

const openPages = () => self.clients.matchAll({ type: 'window', includeUncontrolled: true })

self.addEventListener('push', (event) => {
  let data = {}
  try {
    data = event.data?.json() || {}
  } catch {
    // Shown with the default text below
  }
  const tag = data.tag || 'inbox'

  event.waitUntil(
    Promise.all([
      self.registration.showNotification(data.title || 'hostelLog', {
        body: data.body || 'Open hostelLog to check it.',
        icon: '/icon-192.png',
        badge: '/badge-96.png',
        tag,
        renotify: true,
        data: { url: data.url || '/' }
      }),
      // Lets an open dashboard refresh its inbox straight away
      tag === 'inbox' && openPages().then((pages) => pages.forEach((page) => page.postMessage({ type: 'inbox-new' })))
    ])
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const target = new URL(event.notification.data?.url || '/', self.location.origin)

  event.waitUntil(
    openPages().then(async (pages) => {
      const page = pages.find((p) => new URL(p.url).pathname === target.pathname)
      if (!page) return self.clients.openWindow(target.href)
      await page.focus()
      if (target.searchParams.has('inbox')) page.postMessage({ type: 'inbox-open' })
    })
  )
})
