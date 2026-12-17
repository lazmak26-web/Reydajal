
const CACHE_NAME = 'vault-v18';

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const cacheNames = await caches.keys();

      await Promise.all(
        cacheNames
          .filter(
            (name) =>
              name.startsWith('vault-') &&
              name !== CACHE_NAME
          )
          .map((name) => caches.delete(name))
      );

      await self.clients.claim();
    })()
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;

  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;

  event.respondWith(
    (async () => {
      try {
        const response = await fetch(request);

        if (response.ok) {
          event.waitUntil(
            caches.open(CACHE_NAME).then((cache) =>
              cache.put(request, response.clone())
            ).catch(() => {})
          );
        }

        return response;
      } catch (error) {
        const cached = await caches.match(request);

        if (cached) return cached;

        if (request.mode === 'navigate') {
          return new Response(
            '<h1>You are offline</h1>' +
            '<p>Please check your internet connection.</p>',
            {
              status: 503,
              headers: {
                'Content-Type': 'text/html; charset=utf-8'
              }
            }
          );
        }

        return Response.error();
      }
    })()
  );
});
