// WebTarjous service worker: verkko ensin, välimuisti varalla.
const CACHE = 'webtarjous-v1';

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      const response = await fetch('/', { cache: 'no-cache' });
      if (!response.ok) return;
      const html = await response.clone().text();
      // Etsitään etusivulta Viten tuottamat /assets/-tiedostot.
      const assets = [...new Set(Array.from(html.matchAll(/\/assets\/[^"'\s>)]+/g), (match) => match[0]))];
      await cache.put('/', response);
      await cache.addAll(['/favicon.svg', ...assets]);
    })(),
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)));
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    (async () => {
      try {
        const response = await fetch(request);
        if (response.ok && response.type === 'basic') {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
        }
        return response;
      } catch {
        const cached = await caches.match(request);
        if (cached) return cached;
        if (request.mode === 'navigate') {
          const index = await caches.match('/');
          if (index) return index;
        }
        return Response.error();
      }
    })(),
  );
});
