const CACHE_NAME = 'kiddy-safeer-v5-premium-fast';
const CORE_ASSETS = [
  './',
  './index.html',
  './data.js',
  './manifest.webmanifest',
  './safeer-logo-sm.png',
  './icon-192.png',
  './icon-512.png',
  './audio_ar.mp3',
  './audio_bn.mp3',
  './audio_en.mp3'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(CORE_ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.pathname.endsWith('.mp3') || url.pathname.endsWith('.png')) {
    e.respondWith(
      caches.match(e.request).then((cached) => cached || fetch(e.request).then((resp) => {
        if (resp && resp.status === 200) {
          const copy = resp.clone();
          caches.open(CACHE_NAME).then((c) => c.put(e.request, copy));
        }
        return resp;
      }))
    );
    return;
  }
  e.respondWith(
    fetch(e.request).then((resp) => {
      if (resp && resp.status === 200 && url.origin === location.origin) {
        const copy = resp.clone();
        caches.open(CACHE_NAME).then((c) => c.put(e.request, copy));
      }
      return resp;
    }).catch(() => caches.match(e.request))
  );
});
