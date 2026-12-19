// CAPAMAP come web app: copia sul telefono di pagina, libreria 3D e icone.
// La pagina si chiede prima alla rete (così gli aggiornamenti arrivano subito) e, senza rete, si usa la copia.
// La libreria e le icone si prendono dalla copia: capamap_lib.js ha ?v=<versione>, quindi una versione
// nuova ha un indirizzo nuovo e viene scaricata da sé.
const CACHE = "capamap-v1";
const BASE = ["./", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png"];

self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).catch(() => {}));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const save = (req, res) => {
  if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
  return res;
};

self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;   // Spotify, Genius, font: non li tocco
  if (req.mode === "navigate" || url.pathname.endsWith("/") || url.pathname.endsWith(".html")) {
    e.respondWith(fetch(req).then(res => save(new Request(url.pathname), res))
      .catch(() => caches.match(url.pathname).then(r => r || caches.match("./"))));
    return;
  }
  e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => save(req, res))));
});
