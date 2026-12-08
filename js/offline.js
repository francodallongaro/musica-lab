// Uso sin internet: registra el service worker, busca versiones nuevas
// cada vez que se abre la app (o vuelve a primer plano) y muestra el estado.
const t0 = Date.now();

export function initOffline() {
  const foot = document.querySelector('footer');
  const base = foot ? foot.textContent.trim() : '';
  const show = (txt, cls = '') => { if (foot) { foot.innerHTML = `${base} · <span class="off-state ${cls}">${txt}</span>`; } };

  const check = async () => {
    if (!('caches' in window)) return;
    const keys = await caches.keys();
    const ours = keys.filter((k) => k.startsWith('musica-lab'));
    if (!ours.length) return show('preparando el modo sin internet…');
    let ok = false;
    for (const k of ours) { const c = await caches.open(k); if ((await Promise.all(['index.html', 'js/app.js', 'js/gym.js', 'css/style.css'].map((f) => c.match(f)))).every(Boolean)) ok = true; }
    if (!navigator.onLine) show('Sin internet: usando la copia guardada ✓', 'ok');
    else show(ok ? '✓ Lista para usar sin internet' : 'descargando para usar sin internet…', ok ? 'ok' : '');
  };

  if (!('serviceWorker' in navigator) || (location.protocol !== 'https:' && location.hostname !== 'localhost')) return;
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').then((reg) => {
    const update = () => { if (navigator.onLine) reg.update().catch(() => {}); };
    update();
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') update(); });
    navigator.serviceWorker.ready.then(() => setTimeout(check, 1500));
  }).catch(() => {});

  // Cuando se instala una versión nueva: si recién abriste la app, recarga sola;
  // si estabas usándola, ofrece actualizar sin cortarte el ejercicio.
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloading) { check(); return; }
    if (Date.now() - t0 < 10000) { reloading = true; location.reload(); return; }
    const bar = document.createElement('div');
    bar.className = 'update-bar';
    bar.innerHTML = 'Hay una versión nueva de Musica Lab. <button class="btn primary">Actualizar</button>';
    bar.querySelector('button').onclick = () => { reloading = true; location.reload(); };
    document.body.append(bar);
  });
  window.addEventListener('online', check);
  window.addEventListener('offline', check);
}
