const CACHE = "ruang-archive-v4";
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./assets/pwa-icon.svg", "./data/documents.json"];
self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.allSettled(SHELL.map(url => cache.add(url)));
    try {
      const response = await fetch("./data/documents.json", { cache:"no-store" });
      if (response.ok) {
        const index = await response.clone().json();
        const urls = (index.documents || []).map(doc => "./" + doc.path);
        await Promise.allSettled(urls.map(url => cache.add(url)));
      }
    } catch {}
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith("ruang-archive-") && key !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(request);
    if (cached) {
      if (request.mode === "navigate" || request.url.includes("/data/documents.json")) {
        fetch(request).then(response => { if (response.ok) cache.put(request,response.clone()); }).catch(() => {});
      }
      return cached;
    }
    try {
      const response = await fetch(request);
      if (response.ok && (request.destination === "document" || request.url.endsWith(".md") || request.url.endsWith(".json"))) cache.put(request,response.clone()).catch(() => {});
      return response;
    } catch {
      return new Response("Offline: halaman ini belum tersimpan di perangkat.", { status:503, headers:{"Content-Type":"text/plain; charset=utf-8"} });
    }
  })());
});
