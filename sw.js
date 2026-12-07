// Cache para uso sin conexión (red primero, cache como respaldo).
const CACHE = 'musica-lab-v10';
const FILES = ['./', 'index.html', 'css/style.css', 'manifest.json', 'js/app.js', 'js/music.js', 'js/audio.js', 'js/input.js', 'js/ui.js', 'js/guitar.js', 'js/exercises.js', 'js/curriculum.js', 'js/store.js', 'js/jam.js', 'js/content/index.js', 'js/content/helpers.js', 'js/content/teoria.js', 'js/content/guitarra.js', 'js/content/piano.js', 'js/content/circle.js', 'js/content/widgets.js', 'js/content/extras.js', 'js/content/estilos.js', 'js/content/composicion.js', 'icons/icon-192.png', 'icons/icon-180.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then((r) => { const copy = r.clone(); if (r.ok && new URL(e.request.url).origin === location.origin) caches.open(CACHE).then((c) => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request)));
});
