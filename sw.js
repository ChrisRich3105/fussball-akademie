/* Service Worker der Fußball-Akademie.
   Bei jedem Release VERSION erhöhen (tools/bump-version.sh macht das).
   Die Trainingsdaten liegen im localStorage des Browsers und werden hier NIE angefasst. */
const VERSION = "1.1.0";
const CACHE = "akademie-" + VERSION;
const CORE = ["./", "index.html", "anim.js", "manifest.webmanifest", "icons/icon.svg", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.map(u => new Request(u, { cache: "reload" })))));
  /* kein skipWaiting: die neue Version wartet, bis jemand in der App auf "Aktualisieren" tippt */
});

self.addEventListener("message", e => { if (e.data === "skipWaiting") self.skipWaiting(); });

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith("akademie-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  /* Schriften von Google: einmal laden, dann offline aus dem Cache */
  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    e.respondWith(caches.open("akademie-fonts").then(c => c.match(req).then(hit => hit || fetch(req).then(res => { c.put(req, res.clone()); return res; }))));
    return;
  }
  if (url.origin !== location.origin) return;
  /* App-Dateien: aus dem Cache der installierten Version (offline-fähig, Update nur per Knopf) */
  e.respondWith(caches.open(CACHE).then(c =>
    c.match(req, { ignoreSearch: true }).then(hit => hit || (req.mode === "navigate" ? c.match("index.html") : null))
      .then(hit => hit || fetch(req))
  ));
});
