// Service worker for offline-first reading & faster repeat visits on GitHub Pages.
// - Cache-first for content-hashed /assets/* (bypasses GH Pages' 10m Cache-Control TTL)
// - Stale-while-revalidate for /content/*, /search-index.json, /formulas-index.json, images & icons
// - Network-first with cached fallback for HTML navigations
const CACHE_NAME = 'econ-learn-v4'
const PRECACHE_URLS = [
  '/',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/icon-192.png',
  '/icon-512.png',
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS)).catch(() => {}),
  )
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))),
    ),
  )
  self.clients.claim()
})

function isCacheableGet(request) {
  if (request.method !== 'GET') return false
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return false
  return true
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (!isCacheableGet(request)) return
  const url = new URL(request.url)

  // 1. Navigation requests: network-first, fall back to cached route or '/'
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone()
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy))
          }
          return response
        })
        .catch(async () => {
          const cached = await caches.match(request)
          return cached || (await caches.match('/')) || Response.error()
        }),
    )
    return
  }

  // 2. Content-hashed build assets (/assets/*): cache-first (immutable)
  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached
        return fetch(request).then((response) => {
          if (response.ok) {
            const copy = response.clone()
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy))
          }
          return response
        })
      }),
    )
    return
  }

  // 3. Notes, indexes, images, diagrams, icons: stale-while-revalidate
  if (
    url.pathname.startsWith('/content/') ||
    url.pathname.startsWith('/images/') ||
    url.pathname.startsWith('/flowcharts/') ||
    url.pathname.startsWith('/generated/') ||
    url.pathname === '/search-index.json' ||
    url.pathname === '/formulas-index.json' ||
    url.pathname.endsWith('.png') ||
    url.pathname.endsWith('.svg') ||
    url.pathname.endsWith('.webmanifest')
  ) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const networkFetch = fetch(request)
          .then((response) => {
            if (response.ok) {
              const copy = response.clone()
              caches.open(CACHE_NAME).then((cache) => cache.put(request, copy))
            }
            return response
          })
          .catch(() => cached)
        return cached || networkFetch
      }),
    )
  }
})
