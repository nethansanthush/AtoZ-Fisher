const CACHE_NAME = 'atoz-fisher-v8';
const APP_SHELL = [
  '/',
  '/manifest.json',
  '/icons/favicon-64.png',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/images/atoz-fisher-logo.jpg',
  '/images/hero-ocean.jpg',
  '/css/styles.css',
  '/data/demo-data.js',
  '/js/i18n.js',
  '/js/services/fishingService.js',
  '/js/services/weatherService.js',
  '/js/services/marineService.js',
  '/js/map.js',
  '/js/app.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  // Skip external tile/CDN requests so map tiles always stream directly
  if (url.origin !== self.location.origin) return;

  // Never cache live official warning responses in Service Worker
  if (url.pathname.startsWith('/api/live/')) return;

  // Network-first with offline cache fallback for local shell & APIs
  event.respondWith(
    fetch(request)
      .then((res) => {
        if (res && res.ok) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
        }
        return res;
      })
      .catch(() =>
        caches.match(request).then((cached) => cached || (request.mode === 'navigate' ? caches.match('/') : undefined))
      )
  );
});
