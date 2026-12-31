const CACHE_NAME = 'nowruz-countdown-v2';

// Activate the new service worker as soon as it's installed
self.addEventListener('install', () => {
  self.skipWaiting();
});

// Network-first: always prefer fresh content, fall back to cache when offline
self.addEventListener('fetch', (event) => {
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const responseClone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, responseClone));
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});

// The v1 worker served a cached index.html pointing at deleted asset files,
// which renders as a blank page
const BROKEN_CACHE_NAME = 'nowruz-countdown-v1';

const reloadOpenTabs = async () => {
  const tabs = await self.clients.matchAll({ type: 'window' });
  tabs.forEach((tab) => tab.navigate(tab.url).catch(() => {}));
};

// Take control of open tabs and drop any stale caches from previous versions
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const cacheNames = await caches.keys();
      await Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      );
      await self.clients.claim();

      // Not awaited: the reload itself waits for activation to finish
      if (cacheNames.includes(BROKEN_CACHE_NAME)) {
        reloadOpenTabs();
      }
    })()
  );
});
