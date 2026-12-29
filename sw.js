// Network-only service worker: keeps the encrypted site installable without caching builds or assets.
const LEGACY_CACHE_RE = /^city-bake-v\d+\.\d+\.\d+$/;

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => LEGACY_CACHE_RE.test(k)).map((k) => caches.delete(k)));
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || (req.cache === "only-if-cached" && req.mode !== "same-origin")) return;
  if (new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(fetch(req));
});
