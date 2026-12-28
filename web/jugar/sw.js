// Palabras sin internet: muestra lo publicado si hay red y, si no hay o tarda más de 5 segundos, la copia guardada.
const CACHE = 'palabras:__HUELLA__', BASE = ['./', 'manifest.webmanifest', '../icono-192.png', '../icono-512.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(BASE.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('palabras:') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), red = fetch(r, r.mode === 'navigate' ? { cache: 'no-cache' } : undefined).then((x) => { if (x.ok && x.type === 'basic') c.put(r, x.clone()); return x; }), copia = await c.match(r, { ignoreSearch: true });
    if (!copia) return red; e.waitUntil(red.catch(() => 0)); return Promise.race([red.catch(() => copia), new Promise((ok) => setTimeout(() => ok(copia), 5000))]);
  })());
});
