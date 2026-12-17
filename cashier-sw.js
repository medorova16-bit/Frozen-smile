const CACHE_NAME = "frozen-smile-cashier-v4";
const ASSETS = [
  "./cashier.html",
  "./cashier-manifest.json",
  "./cashier-icon-192.png",
  "./cashier-icon-512.png"
];

importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");

try {
  firebase.initializeApp({
    apiKey: "AIzaSyBcmKnSWZzGg4G4FQITOvCK__aIO1k4l3o",
    authDomain: "smiley-delivery.firebaseapp.com",
    databaseURL: "https://smiley-delivery-default-rtdb.firebaseio.com",
    projectId: "smiley-delivery",
    storageBucket: "smiley-delivery.firebasestorage.app",
    messagingSenderId: "17514692149",
    appId: "1:17514692149:web:d0f5f5e97ca32347dabb7c"
  });

  const messaging = firebase.messaging();
  messaging.onBackgroundMessage((payload) => {
    const notif = (payload && payload.notification) || {};
    const data = (payload && payload.data) || {};
    const title = notif.title || data.title || "Frozen Smile — كاشير";
    const body = notif.body || data.body || "تحديث جديد بخصوص طلبات الدليفري";
    const targetUrl = data.url || "./cashier.html";
    return self.registration.showNotification(title, {
      body,
      icon: "./cashier-icon-192.png",
      badge: "./cashier-icon-192.png",
      vibrate: [500, 150, 500, 150, 600],
      renotify: true,
      requireInteraction: true,
      silent: false,
      data: { url: targetUrl },
      tag: data.orderRef ? `cashier-drv-${data.orderRef}` : "cashier-drv-update"
    });
  });
} catch (_) {}

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = (event.notification && event.notification.data && event.notification.data.url) || "./cashier.html";
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ("focus" in client) {
          client.focus();
          if ("navigate" in client) {
            try { return client.navigate(targetUrl); } catch (_) {}
          }
          return client;
        }
      }
      if (clients.openWindow) return clients.openWindow(targetUrl);
    })
  );
});

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then((cached) => cached || caches.match("./cashier.html")))
  );
});
