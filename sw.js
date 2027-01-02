/* Green Jays service worker: the app opens instantly and works offline.
   Pages, scripts and data: network first, cache as fallback (so updates arrive at once).
   Icons and other static files: cache first, refreshed in the background.
   Live APIs (weather, database) are never cached. */
const V = "greenjays-v54";
const SHELL = ["./", "index.html", "css/app.css", "css/theme.css", "css/look.css", "css/lab.css", "css/pilot.css", "js/boot.js", "js/config.js", "js/data.js", "js/app.js", "js/shell.js", "js/feel.js", "js/campus3d.js", "vendor/leaflet/leaflet.js", "vendor/leaflet/leaflet.css",
  ...["factors", "impact", "stats", "data", "store", "kit", "research", "pilot", "insights", "ask", "pages", "rules", "pcore", "pstore", "pexport", "pilotws", "pworker", "review", "learn"].map(f => `lab/${f}.js`), "data/call.json", "vendor/qrcode.min.js", "lab/repro/analysis.py", "lab/repro/analysis.R", "data/registry.json", "data/institutional.json", "data/places.json", "manifest.webmanifest", "fonts/inter.woff2",
  "icons/icon-192.png", "icons/icon-512.png", "icons/mark.svg", "data/events.json", "data/buildings.json", "data/news.json", "data/covered_buildings.json", "reports/index.json",
  "css/campus.css", "privacy.html", "data/campus_events.json", ...["data", "guides", "photos", "hours", "canvas", "import", "live", "ui", "tools", "near"].map(f => `campus/${f}.js`)];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("greenjays-") && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  const fresh = e.request.mode === "navigate" || /\.(html|js|css|json|webmanifest|py|R)$/.test(u.pathname) || u.pathname.endsWith("/");
  if (fresh) {
    const slow = new Promise((_, no) => setTimeout(no, 5000));   /* weak Wi-Fi: use the saved copy after 5 seconds */
    const net = fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); caches.open(V).then(c => c.put(e.request, cp)); } return r; });
    net.catch(() => {});
    e.respondWith(Promise.race([net, slow]).catch(() => caches.match(e.request, { ignoreSearch: true }).then(h => h || net).catch(() => e.request.mode === "navigate" ? caches.match("index.html") : Response.error())));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => {
    const net = fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); caches.open(V).then(c => c.put(e.request, cp)); } return r; }).catch(() => hit);
    return hit || net;
  }));
});

/* Deadline reminders a student has switched on (sent by the reminder helper on Netlify). */
self.addEventListener("push", e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch { d = { title: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || "Green Jays", {
    body: d.body || "", tag: d.tag, icon: "icons/icon-192.png", badge: "icons/icon-192.png", data: { url: "./#classes" } }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = new URL("./#classes", self.registration.scope).href;
  e.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
    const open = list.find(c => c.url.startsWith(self.registration.scope));
    return open ? open.focus().then(c => c.navigate(url)) : clients.openWindow(url);
  }));
});
