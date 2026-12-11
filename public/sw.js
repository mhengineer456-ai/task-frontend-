// TaskPulse Enterprise ERP - Service Worker
const CACHE_NAME = 'taskpulse-v3';
const PRECACHE_ASSETS = [
  '/',
  '/manifest.json',
  '/icon-192.png',
  '/icon-512.png',
  '/favicon-32x32.png',
  '/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(PRECACHE_ASSETS).catch(() => {});
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Network-first strategy for dynamic enterprise data
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.pathname.startsWith('/api') || url.pathname.startsWith('/socket.io')) return;

  event.respondWith(
    fetch(event.request)
      .catch(() => caches.match(event.request))
  );
});

// Real Background Web Push Handler (Android Chrome & iOS 16.4+ Home Screen PWA)
self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (_) {
    data = { title: 'TaskPulse Alert', body: event.data ? event.data.text() : 'New update' };
  }

  const baseTitle = data.title || 'Kyara AI • TaskPulse';
  const latestBody = data.body || 'You have a new factory/task update.';
  const tag = data.tag || `taskpulse-${Date.now()}`;

  event.waitUntil((async () => {
    let unreadCountForTag = 1;
    let totalBadgeCount = 1;

    try {
      const existingSameTag = await self.registration.getNotifications({ tag });
      if (existingSameTag && existingSameTag.length > 0) {
        const prevCount = Number(existingSameTag[0]?.data?.count || 1);
        unreadCountForTag = prevCount + 1;
      }

      const allExisting = await self.registration.getNotifications();
      const otherCount = allExisting
        .filter(n => n.tag !== tag)
        .reduce((sum, n) => sum + Number(n?.data?.count || 1), 0);
      totalBadgeCount = otherCount + unreadCountForTag;
    } catch (_) { /* ignore getNotifications errors */ }

    const displayTitle = unreadCountForTag > 1
      ? `${baseTitle} (${unreadCountForTag} new messages)`
      : baseTitle;

    const isCall = Boolean(data.isCall);
    const options = {
      body: latestBody,
      icon: data.icon || '/icon-192.png',
      badge: data.badge || '/icon-192.png',
      tag,
      renotify: true,
      requireInteraction: isCall,
      vibrate: isCall ? [500, 200, 500, 200, 500, 200, 500] : [200, 100, 200],
      actions: isCall ? [
        { action: 'answer', title: 'Answer' },
        { action: 'decline', title: 'Decline' }
      ] : [],
      timestamp: Date.now(),
      data: {
        url: data.url || '/',
        openView: data.openView || '',
        channelId: data.channelId || '',
        taskId: data.taskId || '',
        count: unreadCountForTag
      }
    };

    // Update Home Screen App Icon Badge (supported on iOS 16.4+ PWA & Android)
    if (self.navigator && typeof self.navigator.setAppBadge === 'function') {
      self.navigator.setAppBadge(totalBadgeCount).catch(() => {});
    }

    // Always call showNotification (required by iOS 16.4+ Web Push)
    await self.registration.showNotification(displayTitle, options);
  })());
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const payloadData = event.notification?.data || {};
  const targetUrl = payloadData.url || '/';

  event.waitUntil((async () => {
    try {
      const remaining = await self.registration.getNotifications();
      const remainingCount = remaining.reduce((sum, n) => sum + Number(n?.data?.count || 1), 0);
      if (self.navigator) {
        if (remainingCount > 0 && typeof self.navigator.setAppBadge === 'function') {
          self.navigator.setAppBadge(remainingCount).catch(() => {});
        } else if (typeof self.navigator.clearAppBadge === 'function') {
          self.navigator.clearAppBadge().catch(() => {});
        }
      }
    } catch (_) {}

    const windowClients = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of windowClients) {
      if ('focus' in client) {
        client.focus();
        client.postMessage({ type: 'NOTIFICATION_NAVIGATE', data: payloadData });
        return;
      }
    }
    if (clients.openWindow) {
      return clients.openWindow(targetUrl);
    }
  })());
});
