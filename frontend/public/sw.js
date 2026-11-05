// Berry Delivery Service Worker
// Automatically unregisters legacy workers and passes requests through
self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    self.registration
      .unregister()
      .then(() => self.clients.matchAll())
      .then((clients) => {
        clients.forEach((client) => {
          if (client.url && 'navigate' in client) {
            // pass
          }
        });
      })
  );
});

self.addEventListener('fetch', (event) => {
  // Pass all fetch requests to network directly
  return;
});

