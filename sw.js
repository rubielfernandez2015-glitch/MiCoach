// MiCoach: permite abrir la app sin internet.
// Red primero (así las actualizaciones llegan como siempre); si no hay conexión, sirve la última copia guardada.
// Solo toca la propia página: las llamadas a Gemini y otras webs pasan sin cambios.
const CACHE = "micoach-v1";
const PAGE = new URL("./", self.registration.scope).href;

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.add(PAGE)).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== self.location.origin) return;
  const isPage = r.mode === "navigate" || /\/(index\.html)?$/.test(new URL(r.url).pathname);
  if (!isPage) return;
  e.respondWith(
    fetch(r).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(PAGE, copy)); }
      return res;
    }).catch(() => caches.match(PAGE).then(m => m || Response.error()))
  );
});
