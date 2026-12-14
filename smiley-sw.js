const CACHE_NAME = "smiley-pwa-v1";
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
