// Offline cache. Raise VERSION whenever any file changes so phones pick up the new copy.
const VERSION = "ielts-v1";
const FILES = [
  "./", "./index.html", "./manifest.webmanifest", "./fonts/fonts.css",
  "./fonts/inter-latin.woff2", "./fonts/inter-latin-ext.woff2",
  "./fonts/outfit-latin.woff2", "./fonts/outfit-latin-ext.woff2",
  "./icons/icon-192.png", "./icons/icon-512.png",
  "./icons/icon-maskable-512.png", "./icons/apple-touch-icon.png"
];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  // Pages: try the network first (to get updates), fall back to the cached copy offline.
  if (e.request.mode === "navigate") {
    e.respondWith(fetch(e.request).then(r => {
      const copy = r.clone(); caches.open(VERSION).then(c => c.put("./index.html", copy)); return r;
    }).catch(() => caches.match("./index.html")));
    return;
  }
  // Everything else: cache first.
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request)));
});
