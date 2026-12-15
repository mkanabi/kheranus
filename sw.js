// Offline support for Kheranus.
// Bump CACHE_VERSION whenever the list of core files changes.
const CACHE_VERSION = "kheranus-2.0.0";

const CORE_FILES = [
  "./",
  "index.html",
  "style.css",
  "js/app.js",
  "manifest.json",
  "fonts/ir_b.woff",
  "data/index.json",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then((cache) => cache.addAll(CORE_FILES))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// Network first, so players get the latest version when online; poems
// that were played are kept, so they can be played again offline.
self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok && response.status === 200) {
          const copy = response.clone();
          caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() =>
        caches.match(request, { ignoreSearch: true }).then((hit) =>
          hit || (request.mode === "navigate" ? caches.match("index.html") : Response.error()))),
  );
});
