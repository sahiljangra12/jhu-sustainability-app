/* Green Jays service worker: the app opens instantly and works offline.
   Pages, scripts and data: network first, cache as fallback (so updates arrive at once).
   Icons and other static files: cache first, refreshed in the background.
   Live APIs (weather, database) are never cached. */
const V = "greenjays-v37";
const SHELL = ["./", "index.html", "css/app.css", "js/config.js", "js/data.js", "js/app.js", "manifest.webmanifest", "fonts/inter.woff2",
  "icons/icon-192.png", "icons/icon-512.png", "icons/mark.svg", "data/events.json", "data/buildings.json", "data/news.json", "data/covered_buildings.json", "reports/index.json"];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  const fresh = e.request.mode === "navigate" || /\.(html|js|css|json|webmanifest)$/.test(u.pathname) || u.pathname.endsWith("/");
  if (fresh) {
    e.respondWith(fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); caches.open(V).then(c => c.put(e.request, cp)); } return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(h => h || caches.match("index.html"))));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => {
    const net = fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); caches.open(V).then(c => c.put(e.request, cp)); } return r; }).catch(() => hit);
    return hit || net;
  }));
});
