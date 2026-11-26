/*
 * Service worker: makes the page load offline after one visit.
 * Hand-written (no plugin): the app is one page, so four runtime rules cover it.
 *
 * - Page navigations: network first, so a new deploy shows up right away; offline, the last
 *   cached page.
 * - /assets/*: cache first. Vite hashes these file names, so a cached file never goes stale.
 * - /api/*: network first, falling back to the last good response (product data offline).
 * - Product images and fonts: stale-while-revalidate.
 *
 * Bump VERSION to drop every old cache on the next activation.
 */
const VERSION = 'v1'
const CACHE = `eo-${VERSION}`
const APP_SHELL = ['/', '/manifest.webmanifest', '/favicon.svg']
// Servers may answer with `Vary: Origin`; a page's request (with Origin) must still match an
// entry cached by this worker (without one).
const MATCH = { ignoreVary: true }

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting()),
  )
})

// The first visit loads before this worker controls the page, so its files never pass through
// `fetch` below. The page sends their URLs once the worker is ready, and they're cached here.
const isThirdPartyAsset = (url) =>
  url.hostname.endsWith('digitaloceanspaces.com') || url.hostname.endsWith('fontshare.com')

// Fetches a URL the way the page did: product photos are plain <img> (no-cors, opaque),
// font files are CORS requests.
function fetchLikeThePage(url) {
  if (url.hostname.endsWith('digitaloceanspaces.com')) return fetch(url, { mode: 'no-cors' })
  return fetch(url)
}

// The first visit loads before this worker controls the page, so its files never pass through
// `fetch` below. The page sends their URLs once the worker controls it, and they're cached here.
self.addEventListener('message', (event) => {
  if (event.data?.type !== 'cache-urls') return
  const urls = event.data.urls
    .map((href) => new URL(href))
    .filter(
      (url) =>
        (url.origin === self.location.origin && /^\/(assets|api)\//.test(url.pathname)) ||
        isThirdPartyAsset(url),
    )
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      Promise.all(
        urls.map(async (url) => {
          if (await cache.match(url.href, MATCH)) return
          try {
            const response = await fetchLikeThePage(url)
            if (response.ok || response.type === 'opaque') await cache.put(url.href, response)
          } catch {
            // Offline or blocked: it'll be cached the next time the page asks for it.
          }
        }),
      ),
    ),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  )
})

async function networkFirst(request, fallbackUrl) {
  const cache = await caches.open(CACHE)
  try {
    const response = await fetch(request)
    if (response.ok) cache.put(fallbackUrl ?? request, response.clone())
    return response
  } catch (error) {
    const cached = await cache.match(fallbackUrl ?? request, MATCH)
    if (cached) return cached
    throw error
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE)
  const cached = await cache.match(request, MATCH)
  if (cached) return cached
  const response = await fetch(request)
  if (response.ok) cache.put(request, response.clone())
  return response
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(CACHE)
  const cached = await cache.match(request, MATCH)
  const fresh = fetch(request)
    .then((response) => {
      // Cross-origin <img> requests come back opaque (status 0); they're still usable from cache.
      if (response.ok || response.type === 'opaque') cache.put(request, response.clone())
      return response
    })
    .catch(() => cached)
  return cached ?? fresh
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)

  if (request.mode === 'navigate') {
    // Every route renders the same index.html, so one cached copy serves them all.
    event.respondWith(networkFirst(request, '/'))
  } else if (url.origin === self.location.origin && url.pathname.startsWith('/assets/')) {
    event.respondWith(cacheFirst(request))
  } else if (url.origin === self.location.origin && url.pathname.startsWith('/api/')) {
    event.respondWith(networkFirst(request))
  } else if (isThirdPartyAsset(url)) {
    event.respondWith(staleWhileRevalidate(request))
  }
})
