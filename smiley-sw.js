importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");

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
  const title = notif.title || data.title || "🛵 طلب جديد - Smiley";
  const body = notif.body || data.body || "وصلك طلب توصيل جديد!";
  return self.registration.showNotification(title, {
    body,
    icon: "./smiley-icon-192.png",
    badge: "./smiley-icon-192.png",
    vibrate: [600, 150, 600, 150, 600, 150, 800],
    renotify: true,
    requireInteraction: true,
    silent: false,
    tag: data.orderRef ? `smiley-order-${data.orderRef}` : "smiley-new-order"
  });
});

const CACHE_NAME = "smiley-pwa-v4";
const ASSETS = ["./smiley.html", "./smiley-manifest.json", "./smiley-icon-192.png", "./smiley-icon-512.png"];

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
  if (event.request.method !== "GET") return;
  const url = event.request.url || "";
  if (url.includes("script.google.com") || url.includes("firebaseio.com") || url.includes("ntfy.sh")) return;
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const c of list) {
        if (c.url && c.url.includes("smiley.html") && "focus" in c) return c.focus();
      }
      if (clients.openWindow) return clients.openWindow("./smiley.html");
    })
  );
});
