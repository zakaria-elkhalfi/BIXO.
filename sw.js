const CACHE = "bixo-v1";
const ASSETS = [
  "./index.html",
  "./dashboard-client.html",
  "./admin.html",
  "./manifest.json",
  "./manifest-admin.json",
  "./icon-192.png",
  "./icon-512.png"
];

// Install — cache core files
self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

// Activate — delete old caches
self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// Fetch — network first, fallback to cache
self.addEventListener("fetch", e => {
  // Skip Firebase & Google Fonts (always network)
  if (e.request.url.includes("firestore") ||
      e.request.url.includes("firebase") ||
      e.request.url.includes("googleapis") ||
      e.request.url.includes("gstatic")) {
    return;
  }

  e.respondWith(
    fetch(e.request)
      .then(res => {
        // Cache fresh response
        if (res && res.status === 200 && e.request.method === "GET") {
          const clone = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, clone));
        }
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});

// Push notifications (future use)
self.addEventListener("push", e => {
  const data = e.data?.json() || {};
  self.registration.showNotification(data.title || "Bixo Digital", {
    body: data.body || "",
    icon: "./icon-192.png",
    badge: "./icon-192.png"
  });
});