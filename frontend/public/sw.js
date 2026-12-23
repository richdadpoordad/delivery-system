// Berry Delivery Service Worker - Offline Support & Caching
const IS_LOCALHOST =
  self.location.hostname === 'localhost' || self.location.hostname === '127.0.0.1';
const CACHE_NAME = 'berry-delivery-v3.0.0';
const RUNTIME_CACHE = 'berry-delivery-runtime-v3';

// Assets to cache immediately on install
const PRECACHE_ASSETS = [
  '/',
  '/login',
  '/register',
  '/offline.html',
];

// Install event - cache essential assets (skip on localhost)
self.addEventListener('install', (event) => {
  if (IS_LOCALHOST) {
    self.skipWaiting();
    return;
  }
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(PRECACHE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

// Activate event - clean up old caches (and self-unregister on localhost)
self.addEventListener('activate', (event) => {
  if (IS_LOCALHOST) {
    event.waitUntil(
      caches.keys()
        .then(names => Promise.all(names.map(name => caches.delete(name))))
        .then(() => self.registration.unregister())
        .then(() => self.clients.matchAll())
        .then(clients => clients.forEach(client => client.navigate(client.url)))
    );
    return;
  }
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames
          .filter(name => name !== CACHE_NAME && name !== RUNTIME_CACHE)
          .map(name => caches.delete(name))
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch event - network first, fallback to cache
self.addEventListener('fetch', (event) => {
  if (IS_LOCALHOST) return;
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests, Range requests, and media files (206 Partial Content cannot be cached)
  if (
    request.method !== 'GET' ||
    request.headers.has('range') ||
    request.url.match(/\.(mp4|webm|ogg|mp3|wav)$/i)
  ) return;

  // Never intercept Next.js internal chunks, HMR, or RSC payloads
  if (url.pathname.startsWith('/_next/')) return;

  // Skip cross-origin requests except for images
  if (url.origin !== location.origin && !request.url.match(/\.(jpg|jpeg|png|gif|webp|avif|svg)$/)) {
    return;
  }

  // API requests - network only with timeout
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/backend-api/')) {
    event.respondWith(
      Promise.race([
        fetch(request),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('API timeout')), 10000)
        )
      ]).catch(() => new Response(
        JSON.stringify({ error: 'Network unavailable' }), 
        { status: 503, headers: { 'Content-Type': 'application/json' } }
      ))
    );
    return;
  }

  // Static assets - cache first
  if (request.url.match(/\.(js|css|woff2?|ttf|otf)$/)) {
    event.respondWith(
      caches.match(request).then(cached => {
        if (cached) return cached;
        return fetch(request).then(response => {
          if (response.status === 200 && response.type === 'basic') {
            const clone = response.clone();
            caches.open(RUNTIME_CACHE).then(cache => cache.put(request, clone).catch(() => {}));
          }
          return response;
        });
      })
    );
    return;
  }

  // Images - cache first with stale-while-revalidate
  if (request.url.match(/\.(jpg|jpeg|png|gif|webp|avif|svg)$/)) {
    event.respondWith(
      caches.open(RUNTIME_CACHE).then(cache => {
        return cache.match(request).then(cached => {
          const fetchPromise = fetch(request).then(response => {
            if (response.status === 200) {
              cache.put(request, response.clone()).catch(() => {});
            }
            return response;
          }).catch(() => cached);
          
          return cached || fetchPromise;
        });
      })
    );
    return;
  }

  // HTML pages - network first, fallback to cache, then offline page
  event.respondWith(
    fetch(request)
      .then(response => {
        if (response.status === 200 && response.type === 'basic') {
          const clone = response.clone();
          caches.open(RUNTIME_CACHE).then(cache => cache.put(request, clone).catch(() => {}));
        }
        return response;
      })
      .catch(() => {
        return caches.match(request).then(cached => {
          return cached || caches.match('/offline.html').then(
            offline => offline || new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain' } })
          );
        });
      })
  );
});

// Background sync for failed requests
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-orders') {
    event.waitUntil(syncOrders());
  }
});

async function syncOrders() {
  // Implement order syncing logic here
  console.log('Syncing orders...');
}

// Push notifications
self.addEventListener('push', (event) => {
  const data = event.data ? event.data.json() : {};
  const options = {
    body: data.body || 'New update available',
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    vibrate: [200, 100, 200],
    data: data.url || '/',
    actions: [
      { action: 'open', title: 'Open' },
      { action: 'close', title: 'Close' }
    ]
  };

  event.waitUntil(
    self.registration.showNotification(data.title || 'Berry Delivery', options)
  );
});

// Notification click
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  
  if (event.action === 'open' || !event.action) {
    const url = event.notification.data || '/';
    event.waitUntil(
      clients.openWindow(url)
    );
  }
});
