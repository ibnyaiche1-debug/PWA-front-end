/**
 * Gym App - Service Worker v2.0
 * Enhanced caching strategies, background sync, and push notifications.
 */

const CACHE_VERSION = 'v2';
const CACHE_NAME = `gym-app-cache-${CACHE_VERSION}`;
const OFFLINE_PAGE = 'offline.html';

// Cache expiration time (7 days in milliseconds)
const CACHE_EXPIRATION = 7 * 24 * 60 * 60 * 1000;

// Maximum number of cached items for dynamic content
const MAX_CACHED_ITEMS = 50;

// Assets to pre-cache (static)
const STATIC_ASSETS = [
  '/',
  'index.html',
  'offline.html',
  'manifest.json',
  'css/styles.css',
  'js/app.js',
  'images/icon-192x192.svg',
  'images/icon-512x512.svg',
];

// CDN assets to cache (with version pinning)
const CDN_ASSETS = [
  'https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css',
  'https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css',
  'https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Inter:wght@300;400;600;700&display=swap',
];

// Dynamic caching paths (API calls, etc.)
const DYNAMIC_CACHE_PATHS = [
  '/api/',
  '/graphql',
];

// Install event: pre-cache static assets
self.addEventListener('install', (event) => {
  console.log('[SW] Installing service worker...');
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => {
        console.log('[SW] Pre-caching static assets');
        return cache.addAll([...STATIC_ASSETS, ...CDN_ASSETS]);
      })
      .then(() => {
        console.log('[SW] Pre-caching complete');
        return self.skipWaiting();
      })
      .catch((error) => {
        console.error('[SW] Pre-caching failed:', error);
      })
  );
});

// Activate event: clean up old caches and claim clients
self.addEventListener('activate', (event) => {
  console.log('[SW] Activating service worker...');
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames
            .filter((name) => name.startsWith('gym-app-cache-') && name !== CACHE_NAME)
            .map((name) => {
              console.log('[SW] Deleting old cache:', name);
              return caches.delete(name);
            })
        );
      })
      .then(() => {
        console.log('[SW] Old caches cleaned');
        return self.clients.claim();
      })
      .then(() => {
        console.log('[SW] Clients claimed');
        // Notify clients that SW is ready
        return self.clients.matchAll().then((clients) => {
          clients.forEach((client) => {
            client.postMessage({ type: 'SW_ACTIVATED', version: CACHE_VERSION });
          });
        });
      })
  );
});

// Fetch event: intelligent caching strategy
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests (except for background sync)
  if (request.method !== 'GET') {
    // Handle POST requests for background sync
    if (request.method === 'POST' && request.url.includes('/api/')) {
      event.respondWith(
        fetch(request).catch(() => {
          // Queue for background sync
          return new Response(JSON.stringify({ queued: true }), {
            status: 202,
            headers: { 'Content-Type': 'application/json' },
          });
        })
      );
    }
    return;
  }

  // Determine caching strategy based on request type
  if (isStaticAsset(url)) {
    event.respondWith(cacheFirst(request));
  } else if (isAPIRequest(url)) {
    event.respondWith(networkFirst(request));
  } else if (isNavigationRequest(request)) {
    event.respondWith(networkFirst(request, OFFLINE_PAGE));
  } else {
    event.respondWith(staleWhileRevalidate(request));
  }
});

// Caching strategy: Cache First (for static assets)
async function cacheFirst(request) {
  const cachedResponse = await caches.match(request);
  if (cachedResponse) {
    // Check if cache is stale
    const cacheTime = await getCacheTime(request.url);
    if (Date.now() - cacheTime < CACHE_EXPIRATION) {
      return cachedResponse;
    }
    // Cache is stale, revalidate in background
    fetchAndCache(request).catch(console.error);
    return cachedResponse;
  }

  // Not in cache, fetch from network
  return fetchAndCache(request);
}

// Caching strategy: Network First (for API calls and navigation)
async function networkFirst(request, fallbackPage = null) {
  try {
    const networkResponse = await fetch(request);
    if (networkResponse.ok) {
      // Clone and cache the response
      const responseClone = networkResponse.clone();
      const cache = await caches.open(CACHE_NAME);
      await cacheLimit(cache, request, responseClone);
      return networkResponse;
    }
    return networkResponse;
  } catch (error) {
    console.log('[SW] Network failed, trying cache:', request.url);
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    // Return fallback page for navigation requests
    if (fallbackPage) {
      const offlineResponse = await caches.match(fallbackPage);
      return offlineResponse || new Response('Offline', { status: 503 });
    }
    return new Response('Offline', { status: 503 });
  }
}

// Caching strategy: Stale While Revalidate (for other resources)
async function staleWhileRevalidate(request) {
  const cachedResponse = await caches.match(request);
  const fetchPromise = fetchAndCache(request).catch(() => cachedResponse);

  return cachedResponse || fetchPromise;
}

// Helper: Check if request is for static asset
function isStaticAsset(url) {
  const staticExtensions = /\.(css|js|svg|png|jpg|jpeg|gif|woff|woff2|ttf|eot|ico)$/i;
  const staticPaths = ['/css/', '/js/', '/images/', 'cdn.jsdelivr.net', 'cdnjs.cloudflare.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];
  
  return staticExtensions.test(url.pathname) || 
         staticPaths.some(path => url.href.includes(path));
}

// Helper: Check if request is for API
function isAPIRequest(url) {
  return DYNAMIC_CACHE_PATHS.some(path => url.pathname.startsWith(path)) ||
         url.pathname.includes('/api/') ||
         url.pathname.includes('/graphql');
}

// Helper: Check if request is navigation
function isNavigationRequest(request) {
  return request.mode === 'navigate';
}

// Helper: Fetch and cache response
async function fetchAndCache(request) {
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME);
      const responseClone = response.clone();
      await cacheLimit(cache, request, responseClone);
    }
    return response;
  } catch (error) {
    console.error('[SW] Fetch failed:', error);
    throw error;
  }
}

// Helper: Cache with size limit
async function cacheLimit(cache, request, response) {
  const cacheKeys = await cache.keys();
  
  // Delete oldest entries if over limit
  if (cacheKeys.length >= MAX_CACHED_ITEMS) {
    const oldestKey = cacheKeys[0];
    await cache.delete(oldestKey);
  }
  
  await cache.put(request, response);
}

// Helper: Get cache timestamp
async function getCacheTime(url) {
  const cache = await caches.open(CACHE_NAME);
  const response = await cache.match(url);
  if (response) {
    const cachedDate = response.headers.get('sw-cache-date');
    return cachedDate ? parseInt(cachedDate) : 0;
  }
  return 0;
}

// Background Sync for offline form submissions
self.addEventListener('sync', (event) => {
  console.log('[SW] Background sync:', event.tag);
  
  if (event.tag === 'sync-forms') {
    event.waitUntil(syncForms());
  }
});

async function syncForms() {
  // Get pending form submissions from IndexedDB
  const db = await openDB();
  const pendingSubmissions = await getPendingSubmissions(db);
  
  for (const submission of pendingSubmissions) {
    try {
      await fetch(submission.url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submission.data),
      });
      // Remove from pending on success
      await removeSubmission(db, submission.id);
      console.log('[SW] Synced submission:', submission.id);
    } catch (error) {
      console.error('[SW] Failed to sync submission:', submission.id, error);
    }
  }
}

// IndexedDB helpers for offline form storage
function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('GymAppDB', 1);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains('pendingSubmissions')) {
        db.createObjectStore('pendingSubmissions', { keyPath: 'id', autoIncrement: true });
      }
    };
  });
}

function getPendingSubmissions(db) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('pendingSubmissions', 'readonly');
    const store = transaction.objectStore('pendingSubmissions');
    const request = store.getAll();
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result || []);
  });
}

function removeSubmission(db, id) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('pendingSubmissions', 'readwrite');
    const store = transaction.objectStore('pendingSubmissions');
    const request = store.delete(id);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
}

// Push Notifications
self.addEventListener('push', (event) => {
  console.log('[SW] Push received');
  
  if (!event.data) return;
  
  const data = event.data.json();
  const options = {
    body: data.body || 'Nouvelle notification de Gym App',
    icon: 'images/icon-192x192.svg',
    badge: 'images/icon-72x72.svg',
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: data.primaryKey || 1,
      url: data.url || '/',
    },
    actions: [
      { action: 'open', title: 'Ouvrir' },
      { action: 'close', title: 'Fermer' },
    ],
    tag: data.tag || 'gym-app-notification',
    renotify: true,
    requireInteraction: false,
  };
  
  event.waitUntil(
    self.registration.showNotification(data.title || 'Gym App', options)
  );
});

// Notification click handler
self.addEventListener('notificationclick', (event) => {
  console.log('[SW] Notification clicked');
  event.notification.close();
  
  if (event.action === 'close') return;
  
  const urlToOpen = event.notification.data?.url || '/';
  
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then((windowClients) => {
        // Check if there's already a window open
        for (const client of windowClients) {
          if (client.url === urlToOpen && 'focus' in client) {
            return client.focus();
          }
        }
        // Open new window
        if (clients.openWindow) {
          return clients.openWindow(urlToOpen);
        }
      })
  );
});

// Message handler for client communication
self.addEventListener('message', (event) => {
  console.log('[SW] Message received:', event.data);
  
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  
  if (event.data && event.data.type === 'CLEAR_CACHE') {
    event.waitUntil(
      caches.keys().then(names => Promise.all(names.map(name => caches.delete(name))))
    );
  }
  
  if (event.data && event.data.type === 'GET_CACHE_STATUS') {
    event.waitUntil(
      caches.keys().then(names => {
        return Promise.all(names.map(name => caches.open(name).then(cache => cache.keys().then(keys => ({ name, count: keys.length })))))
          .then(results => {
            event.ports[0].postMessage({ type: 'CACHE_STATUS', data: results });
          });
      })
    );
  }
});

console.log('[SW] Service Worker loaded');