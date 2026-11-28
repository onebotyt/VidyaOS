/* VidyaOS Lightweight PWA Service Worker (enables standalone install on macOS, iOS & Desktop Browsers) */
const CACHE_NAME = 'vidyaos-pwa-v1';
const SHELL_ASSETS = [
  '/login/index.html',
  '/manifest.webmanifest',
  '/images/app-icon-192.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(SHELL_ASSETS))
      .catch(() => {})
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/uploads/')) return;

  // Network-first so web deployments stay fresh while remaining installable offline-capable
  event.respondWith(
    fetch(req).catch(() => caches.match(req))
  );
});
