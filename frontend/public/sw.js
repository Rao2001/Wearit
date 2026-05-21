// WearIt Service Worker — caches static assets for PWA offline support
const CACHE_NAME = 'wearit-v1';
const STATIC_ASSETS = ['/', '/dashboard', '/pricing', '/history'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
