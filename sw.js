// Service worker: la app entera queda guardada para usarla sin internet.
// Con internet: busca la versión nueva (red primero, con tiempo límite) y la guarda.
// Sin internet: responde todo desde la copia guardada.
const VERSION = '2.0';
const CACHE = 'musica-lab-' + VERSION;
// FILES lo genera tools/sw-files.py (todos los archivos de la app).
const FILES = ['./', 'index.html', 'manifest.json', 'css/ds.css', 'css/style.css', 'fonts/doto-0.woff2', 'fonts/fonts.css', 'fonts/inter-latin-ext.woff2', 'fonts/inter-latin.woff2', 'fonts/sora-latin-ext.woff2', 'fonts/sora-latin.woff2', 'fonts/spacemono-1.woff2', 'fonts/spacemono-2.woff2', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'js/app.js', 'js/audio.js', 'js/content/circle.js', 'js/content/composicion.js', 'js/content/estilos.js', 'js/content/extras.js', 'js/content/guitarra.js', 'js/content/helpers.js', 'js/content/index.js', 'js/content/piano.js', 'js/content/teoria.js', 'js/content/widgets.js', 'js/curriculum.js', 'js/exercises.js', 'js/guitar.js', 'js/gym.js', 'js/input.js', 'js/jam.js', 'js/licks.js', 'js/metronome.js', 'js/music.js', 'js/offline.js', 'js/record.js', 'js/songs.js', 'js/store.js', 'js/technique.js', 'js/ui.js'];

self.addEventListener('install', (e) => {
  // cache: 'reload' evita copiar archivos viejos del cache HTTP del navegador.
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('musica-lab') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('message', (e) => {
  if (e.data === 'version') e.source.postMessage({ version: VERSION });
});

const fromCache = async (req) => {
  const c = await caches.open(CACHE);
  return (await c.match(req, { ignoreSearch: true })) || (req.mode === 'navigate' ? c.match('index.html') : undefined);
};

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    // Red primero, pero si tarda más de 3 s (avión, wifi malo) usa la copia guardada.
    const net = fetch(req, { cache: 'no-cache' }).then((r) => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return r;
    });
    const timeout = new Promise((res) => setTimeout(() => res(null), 3000));
    try {
      const r = await Promise.race([net, timeout]);
      if (r) return r;
    } catch (_) { /* sin red */ }
    const cached = await fromCache(req);
    if (cached) return cached;
    return net.catch(() => new Response('Sin conexión', { status: 503 }));
  })());
});
