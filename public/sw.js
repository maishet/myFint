// Avisos de la versión web (ver `src/notifications/pushNotifications.web.ts`). No guarda nada en caché.
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))

// Siempre muestra algo: Safari quita el permiso si llega un aviso y no se ve.
self.addEventListener('push', (event) => {
  let data = {}
  try {
    data = event.data?.json() ?? {}
  } catch {}
  event.waitUntil(
    self.registration.showNotification(data.title || 'My Fint', {
      body: data.body || '',
      tag: data.tag,
      icon: '/icons/icon-192.png',
      data: { url: data.url },
    })
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const target = new URL(event.notification.data?.url || '/', self.location.origin)
  const url = target.origin === self.location.origin ? target.pathname + target.search : '/'
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async ([open]) => {
      // Al arrancar, la app siempre pasa por el Inicio: la dirección va aparte y se abre después.
      if (!open) return self.clients.openWindow('/?aviso=' + encodeURIComponent(url))
      await open.focus().catch(() => {})
      open.postMessage({ type: 'open-notification', url })
    })
  )
})
