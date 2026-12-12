// GoodEather AI Weather - Enterprise Service Worker v1.0
// Offline-first caching for Vietnam & Global Satellite Meteorological Data
const CACHE_NAME = 'goodeather-cache-v1';
const WEATHER_DATA_CACHE = 'goodeather-weather-data-v1';

const PRECACHE_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icon.svg',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/pwa-maskable-512x512.png',
  '/apple-touch-icon.png',
  '/favicon.ico'
];

// Install Event: Precaching App Shell
self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[GoodEather SW] Precaching app shell assets');
      return cache.addAll(PRECACHE_ASSETS).catch((err) => {
        console.warn('[GoodEather SW] Precache warning:', err);
      });
    })
  );
});

// Activate Event: Cleanup Old Caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME && key !== WEATHER_DATA_CACHE) {
            console.log('[GoodEather SW] Deleting obsolete cache:', key);
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch Event: Network-First for Weather & Satellite APIs, Cache-First for static assets
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // 1. Weather Data API Handling (/api/weather/data, /api/satellites/telemetry)
  if (url.pathname.startsWith('/api/weather') || url.pathname.startsWith('/api/satellites')) {
    event.respondWith(
      fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const responseToCache = networkResponse.clone();
            caches.open(WEATHER_DATA_CACHE).then((cache) => {
              // Cache exact request URL
              cache.put(event.request, responseToCache.clone());
              // Also cache canonical latest weather key for universal offline recovery
              if (url.pathname.includes('/weather/data')) {
                cache.put('/api/weather/data?latest=true', responseToCache.clone());
              }
            });
          }
          return networkResponse;
        })
        .catch(async () => {
          console.log('[GoodEather SW] Offline detected. Serving cached weather data for:', url.pathname);
          const cache = await caches.open(WEATHER_DATA_CACHE);
          
          // Try matching exact request
          let cachedResponse = await cache.match(event.request);
          
          // If not found, try matching canonical latest weather data
          if (!cachedResponse && url.pathname.includes('/weather/data')) {
            cachedResponse = await cache.match('/api/weather/data?latest=true');
          }

          if (cachedResponse) {
            // Return cached response with custom offline header
            const headers = new Headers(cachedResponse.headers);
            headers.set('X-GoodEather-Offline-Cached', 'true');
            return new Response(await cachedResponse.blob(), {
              status: cachedResponse.status,
              statusText: cachedResponse.statusText,
              headers: headers
            });
          }

          // Return graceful fallback JSON if nothing is in cache
          return new Response(
            JSON.stringify({
              offline: true,
              message: 'Bạn đang ngoại tuyến. Đang kết nối lại trạm quan trắc...',
              forecast: null
            }),
            {
              status: 200,
              headers: { 'Content-Type': 'application/json' }
            }
          );
        })
    );
    return;
  }

  // 2. Static Assets & App Shell Handling
  if (
    event.request.destination === 'style' ||
    event.request.destination === 'script' ||
    event.request.destination === 'image' ||
    event.request.destination === 'font' ||
    url.pathname.startsWith('/assets/') ||
    PRECACHE_ASSETS.includes(url.pathname)
  ) {
    event.respondWith(
      caches.match(event.request).then((cachedResponse) => {
        if (cachedResponse) {
          // Return cache, but revalidate in background
          fetch(event.request).then((networkResponse) => {
            if (networkResponse && networkResponse.status === 200) {
              caches.open(CACHE_NAME).then((cache) => cache.put(event.request, networkResponse));
            }
          }).catch(() => {});
          return cachedResponse;
        }

        return fetch(event.request).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, responseToCache));
          }
          return networkResponse;
        });
      })
    );
    return;
  }

  // 3. Navigation Requests (SPA fallback to index.html when offline)
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(async () => {
        const cache = await caches.open(CACHE_NAME);
        const cachedIndex = await cache.match('/index.html') || await cache.match('/');
        return cachedIndex || new Response('Offline', { status: 503 });
      })
    );
    return;
  }

  // Default network pass-through
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});

// ==========================================================
// PUSH NOTIFICATION & SEVERE WEATHER EMERGENCY ALERT SYSTEM
// ==========================================================

// 1. Handle Web Push Events (Remote Server Push)
self.addEventListener('push', (event) => {
  console.log('[GoodEather SW] Push notification event received');
  let data = {};
  
  if (event.data) {
    try {
      data = event.data.json();
    } catch (e) {
      data = {
        title: '🚨 GoodEather: Cảnh Báo Thiên Tai',
        body: event.data.text()
      };
    }
  }

  const title = data.title || '🚨 GoodEather: Cảnh Báo Thời Tiết Nguy Hiểm';
  const riskLevel = data.riskLevel || 3;
  
  // Vibration pattern according to severity
  const vibratePattern = riskLevel >= 4 
    ? [500, 150, 500, 150, 500, 150, 800] 
    : [300, 150, 300, 150, 500];

  const options = {
    body: data.body || 'Phát hiện nguy cơ thời tiết cực đoan tại địa phương của bạn. Nhấn để xem hướng dẫn ứng phó khẩn cấp.',
    icon: data.icon || '/pwa-192x192.png',
    badge: '/pwa-192x192.png',
    vibrate: vibratePattern,
    tag: data.tag || `severe-weather-${data.provinceId || 'vn'}`,
    renotify: true,
    requireInteraction: true,
    timestamp: Date.now(),
    data: {
      url: data.url || '/',
      provinceId: data.provinceId || '',
      provinceName: data.provinceName || 'Việt Nam',
      riskLevel: riskLevel,
      category: data.category || 'severe_weather',
      warningId: data.warningId || `warn-${Date.now()}`
    },
    actions: [
      { action: 'view_details', title: '📍 Xem chi tiết trạm' },
      { action: 'open_bulletin', title: '📄 Công điện khẩn' },
      { action: 'dismiss', title: 'Đã nắm thông tin' }
    ]
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

// 2. Handle Client Messages (Trigger Notification via Service Worker)
self.addEventListener('message', (event) => {
  if (!event.data) return;

  if (event.data.type === 'SHOW_SEVERE_WEATHER_ALERT') {
    const payload = event.data.payload || {};
    const title = payload.title || '🚨 GoodEather: Cảnh Báo Thời Tiết Nguy Hiểm';
    const riskLevel = payload.riskLevel || 3;

    const vibratePattern = riskLevel >= 4 
      ? [500, 150, 500, 150, 500, 150, 800] 
      : [300, 150, 300, 150, 500];

    const options = {
      body: payload.body || 'Phát hiện diễn biến khí tượng thủy văn nguy hiểm.',
      icon: payload.icon || '/pwa-192x192.png',
      badge: '/pwa-192x192.png',
      vibrate: vibratePattern,
      tag: payload.tag || `severe-weather-${payload.provinceId || 'vn'}`,
      renotify: true,
      requireInteraction: true,
      timestamp: Date.now(),
      data: {
        url: payload.url || '/',
        provinceId: payload.provinceId || '',
        provinceName: payload.provinceName || 'Việt Nam',
        riskLevel: riskLevel,
        category: payload.category || 'severe_weather',
        warningId: payload.warningId || `warn-${Date.now()}`
      },
      actions: [
        { action: 'view_details', title: '📍 Xem chi tiết trạm' },
        { action: 'open_bulletin', title: '📄 Công điện khẩn' },
        { action: 'dismiss', title: 'Đóng' }
      ]
    };

    event.waitUntil(
      self.registration.showNotification(title, options).then(() => {
        console.log('[GoodEather SW] Severe weather notification displayed successfully');
      }).catch((err) => {
        console.error('[GoodEather SW] Error displaying notification:', err);
      })
    );
  }
});

// 3. Handle Notification Clicks (Focus App & Route to Province / Emergency Bulletin)
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const action = event.action;
  const notificationData = event.notification.data || {};

  if (action === 'dismiss') {
    return;
  }

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      // 1. If an existing window is open, focus it and post a navigation message
      for (const client of clientList) {
        if ('focus' in client) {
          client.postMessage({
            type: 'SEVERE_WEATHER_NOTIFICATION_CLICK',
            action: action,
            provinceId: notificationData.provinceId,
            provinceName: notificationData.provinceName,
            riskLevel: notificationData.riskLevel,
            warningId: notificationData.warningId
          });
          return client.focus();
        }
      }

      // 2. Otherwise open a new window
      if (clients.openWindow) {
        const targetUrl = `/?province=${encodeURIComponent(notificationData.provinceId || '')}&openBulletin=${action === 'open_bulletin'}`;
        return clients.openWindow(targetUrl);
      }
    })
  );
});

// 4. Handle Notification Close
self.addEventListener('notificationclose', (event) => {
  console.log('[GoodEather SW] Notification dismissed by user:', event.notification.tag);
});

