const CACHE_NAME = 'theplatform-v2'
const STATIC_CACHE = 'theplatform-static-v2'
const IMAGE_CACHE = 'theplatform-images-v2'
const API_CACHE = 'theplatform-api-v2'

const STATIC_ASSETS = [
  '/',
  '/offline',
  '/manifest.json',
]

// Install event - cache static assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(STATIC_CACHE)
      await cache.addAll(STATIC_ASSETS).catch(() => {})
      self.skipWaiting()
    })()
  )
})

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const cacheNames = await caches.keys()
      await Promise.all(
        cacheNames.map((cacheName) => {
          if (
            cacheName !== CACHE_NAME &&
            cacheName !== STATIC_CACHE &&
            cacheName !== IMAGE_CACHE &&
            cacheName !== API_CACHE
          ) {
            return caches.delete(cacheName)
          }
        })
      )
      self.clients.claim()
    })()
  )
})

// Fetch event - implement caching strategies
self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)

  // Skip non-GET requests
  if (request.method !== 'GET') {
    return
  }

  // Sanity CDN & local images - Cache first with stale-while-revalidate
  if (
    url.hostname.includes('cdn.sanity.io') ||
    (url.origin === self.location.origin &&
      (request.destination === 'image' ||
        url.pathname.startsWith('/_next/image') ||
        url.pathname.match(/\.(jpg|jpeg|png|gif|webp|avif|svg)$/i)))
  ) {
    return event.respondWith(cacheFirstStrategy(request, IMAGE_CACHE))
  }

  // Skip all other cross-origin requests
  if (url.origin !== self.location.origin) {
    return
  }

  // API requests - Network first, fall back to cache
  if (url.pathname.startsWith('/api/')) {
    return event.respondWith(networkFirstStrategy(request, API_CACHE))
  }

  // Static assets (CSS, JS) - Cache first
  if (
    request.destination === 'style' ||
    request.destination === 'script' ||
    url.pathname.match(/\.(css|js)$/)
  ) {
    return event.respondWith(cacheFirstStrategy(request, STATIC_CACHE))
  }

  // HTML pages - Network first, fall back to offline page
  return event.respondWith(networkFirstStrategy(request, CACHE_NAME))
})

async function networkFirstStrategy(request, cacheName) {
  try {
    const response = await fetch(request)
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    if (cacheName) {
      const cache = await caches.open(cacheName)
      cache.put(request, response.clone())
    }

    return response
  } catch (error) {
    const cached = await caches.match(request)
    if (cached) {
      return cached
    }

    if (request.destination === 'document') {
      const offlineCache = await caches.open(STATIC_CACHE)
      return offlineCache.match('/offline') || new Response('Offline')
    }

    return new Response('Offline - Content not available', { status: 503 })
  }
}

async function cacheFirstStrategy(request, cacheName) {
  const cached = await caches.match(request)
  if (cached) {
    if (request.destination === 'image' || request.url.includes('cdn.sanity.io')) {
      updateCacheInBackground(request, cacheName)
    }
    return cached
  }

  try {
    const response = await fetch(request)
    if (response.ok && cacheName) {
      const cache = await caches.open(cacheName)
      cache.put(request, response.clone())
    }
    return response
  } catch (error) {
    return new Response('Offline', { status: 503 })
  }
}

async function updateCacheInBackground(request, cacheName) {
  try {
    const response = await fetch(request)
    if (response.ok && cacheName) {
      const cache = await caches.open(cacheName)
      cache.put(request, response.clone())
    }
  } catch {
    // Silently ignore background refresh failures
  }
}

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting()
  }
})
