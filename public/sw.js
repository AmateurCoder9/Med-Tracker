const CACHE_NAME = 'medtracker-v1';
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/cubist-bg.png',
  '/vangogh-bg.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE))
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
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});

// Push notification handler for medicine reminders
self.addEventListener('push', (event) => {
  const data = event.data ? event.data.json() : { title: 'MedTracker', body: 'Time to take your medicine!' };
  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: '/icon-192.png',
      badge: '/icon-192.png',
      vibrate: [200, 100, 200],
      tag: 'med-reminder',
      requireInteraction: true
    })
  );
});
