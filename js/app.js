import { setNotation, pcName, midiName, N, name, SCALES, CHORDS, scaleNotes, chordNotes, chordName, pc, IV, TUNINGS, COMMON_ROOTS, rand } from './music.js';
import { initOffline } from './offline.js';
import { gymView, reviewTopics } from './gym.js';
import { metroView, met } from './metronome.js';
import { mic, playMidi, audioCtx, chordMatch, detectChord } from './audio.js';
import { onInput, held, initMidi, midiState } from './input.js';
import { fretboard, marksForPcs, keyboard, bindTaps, gauge, esc } from './ui.js';
import { tab, scaleTab, tabLabels, chordShapes, chordDiagram, allVoicings, STD } from './guitar.js';
import { GEN } from './exercises.js';
import { TRACKS, LESSONS } from './curriculum.js';
import { mountWidgets } from './content/widgets.js';
import { jamView } from './jam.js';
import { licksView } from './licks.js';
import { songsView } from './songs.js';
import { techniqueView } from './technique.js';
import { state, save, level, levelRange, rank, recordLesson, resetAll, exportCode, importCode, daily, dueLessons, today } from './store.js';

{
  setNotation(state.settings.notation);
  mic.a4 = state.settings.a4;
  mic.gate = state.settings.gate;

  const $ = (s, r = document) => r.querySelector(s);
  const view = $('#view');
  let cleanup = [];
  const addCleanup = (fn) => cleanup.push(fn);
  const degLabel = (root) => (p) => ['R', '♭2', '2', '♭3', '3', '4', '♭5', '5', '♭6', '6', '♭7', '7'][(p - pc(root) + 12) % 12];

  // ---------- Estado de entradas (barra superior) ----------
  const isDark = () => (document.documentElement.dataset.theme ? document.documentElement.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches);
  function renderStatus() {
    const micOn = mic.running;
    const midiOn = midiState.inputs.length > 0;
    const h = location.hash.slice(1) || 'inicio';
    const needsMic = micOn || h.startsWith('l-') || h === 'afinador' || h.startsWith('jam') || h.startsWith('tecnica');
    const ico = (href, label, svg, on) => `<a class="icon-btn ${on ? 'on' : ''}" href="${href}" aria-label="${label}" title="${label}">${svg}</a>`;
    $('#status').innerHTML = `
      ${needsMic ? `<button class="pill ${micOn ? 'on' : ''}" id="micBtn" aria-pressed="${micOn}"><i class="dot"></i>${micOn ? 'Mic activo' : 'Activar mic'}</button>` : ''}
      ${midiOn ? `<span class="pill on" title="${esc(midiState.inputs.join(', '))}"><i class="dot"></i>MIDI</span>` : ''}
      ${met.running ? `<button class="pill on metro-pill" id="metroPill" title="Parar metrónomo"><i class="dot"></i>♩ ${met.cfg.bpm} ■</button>` : ''}
      ${ico('#afinador', 'Afinador', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 16a8 8 0 0 1 16 0"/><path d="M12 16l4-6"/><circle cx="12" cy="16" r="1.5" fill="currentColor"/></svg>', h === 'afinador')}
      ${ico('#metronomo', 'Metrónomo', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M9 3h6l4 18H5z"/><path d="M12 15l5-8"/><path d="M7.5 15h9"/></svg>', h === 'metronomo')}
      <button class="icon-btn" id="themeBtn" aria-label="Cambiar modo claro u oscuro">${isDark() ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>' : '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>'}</button>`;
    if ($('#micBtn')) $('#micBtn').onclick = () => toggleMic();
    if ($('#metroPill')) $('#metroPill').onclick = () => met.stop();
    $('#themeBtn').onclick = () => { const t = isDark() ? 'light' : 'dark'; document.documentElement.dataset.theme = t; state.settings.theme = t; save(); renderStatus(); };
  }
  async function toggleMic(force) {
    audioCtx();
    if (mic.running && force !== true) { mic.stop(); renderStatus(); return; }
    try { await mic.start(state.settings.deviceId || undefined); }
    catch (e) {
      try { state.settings.deviceId = ''; await mic.start(); } catch (e2) { toast(`No pude abrir el micrófono: ${e2.message}. Revisá el permiso en Ajustes › Safari › Micrófono.`); }
    }
    renderStatus();
  }
  mic.on((ev) => { if (ev.type === 'state') renderStatus(); });
  onInput((ev) => { if (ev.type === 'midi-devices') renderStatus(); });

  function toast(msg) {
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = msg;
    document.body.append(t);
    setTimeout(() => t.remove(), 5000);
  }

  // ---------- Router ----------
  function route() {
    cleanup.forEach((fn) => fn());
    cleanup = [];
    const h = location.hash.slice(1) || 'inicio';
    const sec = h === 'inicio' || h.startsWith('t-') || h.startsWith('l-') ? 'aprender' : h.startsWith('gimnasio') || h.startsWith('licks') || h.startsWith('tecnica') ? 'practicar' : h.startsWith('canciones') ? 'jam' : h.split('-')[0];
    document.querySelectorAll('.nav a').forEach((a) => a.classList.toggle('active', a.dataset.sec === sec));
    document.body.className = 'pg-' + sec;
    renderStatus();
    window.scrollTo(0, 0);
    if (h.startsWith('t-')) return trackView(h.slice(2));
    if (h.startsWith('l-')) return lessonView(h.slice(2));
    if (h === 'metronomo') return addCleanup(metroView(view));
    if (h === 'gimnasio' || h.startsWith('gimnasio-')) return addCleanup(gymView(view, { drill: h.split('-')[1] }));
    if (h === 'canciones' || h.startsWith('canciones-')) return addCleanup(songsView(view, { id: h.split('-')[1] }));
    if (h === 'tecnica' || h.startsWith('tecnica-')) return addCleanup(techniqueView(view, { tool: h.split('-')[1] }));
    if (h === 'licks' || h.startsWith('licks-')) return addCleanup(licksView(view, { artist: h.split('-')[1] }));
    if (h === 'jam' || h.startsWith('jam-')) { const [, style, key] = h.split('-'); return addCleanup(jamView(view, { style, key })); }
    if (h === 'afinador') return tunerView();
    if (h === 'diccionario') return dictView();
    if (h === 'progreso') return progressView();
    if (h === 'sistema') return systemView();
    return homeView();
  }
  window.addEventListener('hashchange', route);

  const starStr = (n = 0) => '★'.repeat(n) + '☆'.repeat(3 - n);
  const trackProgress = (t) => {
    const done = t.lessons.filter((l) => (state.lessons[l.id]?.stars || 0) >= 1).length;
    return { done, total: t.lessons.length, pct: Math.round((done / t.lessons.length) * 100) };
  };
  const isDone = (l) => (state.lessons[l.id]?.stars || 0) >= 1;
  const nextLesson = (t) => t.lessons.find((l) => !isDone(l)) || t.lessons[0];
  const currentTrack = () => { const h = state.history.find((x) => LESSONS[x.id]); return h ? LESSONS[h.id].track : TRACKS[0]; };
  const LV = (l) => { const v = l.level || ''; if (l.exam) return 'Examen'; if (/Estilo/.test(v)) return 'Estilo'; if (/Proyecto/.test(v)) return 'Proyecto'; if (/inicial|Grado 1|Básico|Base|Fingerpicking 1|Fingerpicking 2/.test(v)) return 'Básico'; if (/Grado [4-8]|Avanzado|Berklee|CAGED|Fingerpicking 4/.test(v)) return 'Avanzado'; return 'Intermedio'; };
  const segBar = (t) => `<div class="seg-bar" role="progressbar" aria-valuenow="${trackProgress(t).done}" aria-valuemax="${t.lessons.length}">${t.lessons.map((l) => `<i class="${isDone(l) ? 'on' : ''}"></i>`).join('')}</div>`;
  const stars3 = (n = 0) => `<span class="stars3" aria-label="${n} de 3 estrellas">${[1, 2, 3].map((k) => `<i class="${k <= n ? 'on' : ''}">★</i>`).join('')}</span>`;

  // ---------- Inicio ----------
  function homeView() {
    const [lo, hi] = levelRange();
    const pct = Math.round(((state.xp - lo) / (hi - lo)) * 100);
    const t = currentTrack();
    const cont = nextLesson(t);
    const started = state.history.length > 0;
    const k = t.lessons.indexOf(cont);
    const d = daily();
    const topics = reviewTopics(); const dl = dueLessons();
    const rv = topics.length ? { href: '#gimnasio-repaso', title: 'Repaso del día', sub: `${topics.length} ${topics.length === 1 ? 'tema' : 'temas'} que fallaste`, done: d.review }
      : dl.length ? { href: '#l-' + dl[0][0], title: 'Repaso: ' + (LESSONS[dl[0][0]]?.title || ''), sub: 'Una lección para no olvidarla', done: d.review || state.lessons[dl[0][0]].last === today() }
      : { href: '#gimnasio-mix', title: 'Mezcla rápida', sub: '15 preguntas de todo un poco', done: d.review };
    const plan = [
      { ...rv, label: 'Repasar', min: 5 },
      { href: '#l-' + cont.id, title: cont.title, sub: `${t.name} · lección ${k + 1}`, done: d.lesson, label: 'Aprender', min: 8 },
      { href: '#jam', title: 'Tocar con una base', sub: `${Math.min(5, Math.floor((d.play || 0) / 60))} de 5 min`, done: (d.play || 0) >= 240, label: 'Tocar', min: 5 },
    ];
    const cur = plan.find((x) => !x.done);
    view.innerHTML = `
      <section class="band home">
        <div class="card continue plan" style="--tc:${t.color}">
          <div class="screen cont-screen">
            <div class="cont-top"><span class="eyebrow">Plan de hoy · 18 min</span><span class="eyebrow">${plan.filter((x) => x.done).length}/3${state.streak.count > 0 ? ` · 🔥 ${state.streak.count}` : ''}</span></div>
            <h1>${cur ? esc(cur.title) : '¡Listo por hoy!'}</h1>
            <p class="cont-sub">${cur ? `Paso ${plan.indexOf(cur) + 1} · ${esc(cur.sub)}` : 'Mañana vuelven los temas que fallaste'}</p>
            <div class="seg-bar">${plan.map((x) => `<i class="${x.done ? 'on' : ''}"></i>`).join('')}</div>
          </div>
          <div class="cont-actions">
            <ol class="plan-steps">${plan.map((x, n) => `<li class="${x.done ? 'done' : x === cur ? 'now' : ''}"><a href="${x.href}"><span class="ps-n">${x.done ? '✓' : n + 1}</span><span><b>${x.label}</b><small>${esc(x.sub)} · ${x.min} min</small></span></a></li>`).join('')}</ol>
            ${cur ? `<a class="btn primary lg" href="${cur.href}">${started ? 'Seguir' : 'Empezar'} →</a>` : `<a class="btn lg" href="#l-${cont.id}">Seguir con ${esc(t.name)} →</a>`}
          </div>
        </div>
      </section>
      <section class="band">
        <h2>Rutas</h2>
        <div class="tracks">${TRACKS.map((tr, ti) => { const p = trackProgress(tr); const state_ = p.done === 0 ? 'Sin empezar' : p.done === p.total ? 'Completa' : 'En curso'; return `
          <a class="track ${tr === t ? 'current' : ''}" href="#t-${tr.id}" style="--tc:${tr.color}">
            <span class="tk-top"><span class="tk-idx">${String(ti + 1).padStart(2, '0')}</span><span class="track-ico">${trackIcon(tr.id)}</span></span>
            <h3>${tr.name}</h3><p>${tr.tag}</p>
            <span class="tk-foot"><span class="tk-meta">${p.done ? `${p.done}/${p.total}` : state_}</span><span class="tk-arrow">→</span></span>
            <span class="tk-bar"><i style="width:${p.pct}%"></i></span>
          </a>`; }).join('')}</div>
      </section>
      <section class="band">
        <h2>Práctica rápida</h2>
        <div class="quick">
          <a class="card quick-card" href="#gimnasio-mix"><b>Mezcla rápida</b><span>15 preguntas de todo un poco · 5 min · sin internet</span><i>→</i></a>
          <a class="card quick-card" href="#jam"><b>Tocar con una base</b><span>Batería, bajo y acordes en cualquier tono para improvisar</span><i>→</i></a>
        </div>
      </section>
      <section class="band">
        <details class="disclosure"><summary>Todas las lecciones</summary>
          <div class="al-grid">${TRACKS.map((tr) => `<div class="al-track" style="--tc:${tr.color}"><h3>${tr.name}</h3><div class="al-list">${tr.lessons.map((l, j) => `<a href="#l-${l.id}" class="${isDone(l) ? 'done' : ''}"><span>${l.exam ? 'EX' : String(j + 1).padStart(2, '0')}</span>${esc(l.title)}</a>`).join('')}</div></div>`).join('')}</div>
        </details>
        ${setupHelp()}
      </section>`;
  }

  const trackIcon = (id) => ({
    teoria: '<svg viewBox="0 0 40 40"><path d="M14 30V9l18-4v21" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="10" cy="30" r="5" fill="currentColor"/><circle cx="28" cy="26" r="5" fill="currentColor"/></svg>',
    acustica: '<svg viewBox="0 0 40 40"><path d="M20 4v13" stroke="currentColor" stroke-width="3"/><path d="M14 17c-6 0-8 5-6 9-3 4 0 10 7 10h10c7 0 10-6 7-10 2-4 0-9-6-9z" fill="currentColor"/><circle cx="20" cy="26" r="3.5" fill="var(--card)"/></svg>',
    electrica: '<svg viewBox="0 0 40 40"><path d="M27 3l-4 14" stroke="currentColor" stroke-width="3"/><path d="M18 16c-4-1-9 2-8 7-4 3-3 12 5 13 6 1 11-3 11-8 3-2 3-7-1-9z" fill="currentColor"/><path d="M14 27h8M15 31h6" stroke="var(--card)" stroke-width="2"/></svg>',
    piano: '<svg viewBox="0 0 40 40"><rect x="4" y="8" width="32" height="24" rx="3" fill="currentColor"/><path d="M12 8v24M20 8v24M28 8v24" stroke="var(--card)" stroke-width="1.5"/><path d="M10 8h4v14h-4zM18 8h4v14h-4zM26 8h4v14h-4z" fill="var(--card)" opacity=".9"/></svg>',
    composicion: '<svg viewBox="0 0 40 40"><path d="M8 32l4-1L32 11l-3-3L9 28z" fill="currentColor"/><path d="M26 11l3 3" stroke="var(--card)" stroke-width="2"/><path d="M6 36h28" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
  }[id]);

  function heroPicture() {
    const root = N('A');
    return `<div class="hero-stack">
      ${fretboard(marksForPcs(scaleNotes(root, 'blues').map(pc), pc(root), degLabel(root), { frets: 12 }))}
      ${keyboard({ from: 57, octaves: 1, tap: true, marks: Object.fromEntries(chordNotes(root, 'm7').map((n, i) => [57 + ((pc(n) - 9 + 12) % 12), { kind: i ? 'tone' : 'root', label: name(n) }])) })}
    </div>`;
  }

  function setupHelp() {
    return `<details class="disclosure"><summary>Cómo conectar guitarra y teclado en el iPad</summary>
      <ol>
        <li><b>Guitarra:</b> conectá la placa de sonido USB al iPad (USB-C directo, o Lightning con el adaptador «Lightning a USB 3» con alimentación). Tocá «Activar mic» y permití el micrófono: Safari usa la placa como entrada.</li>
        <li><b>Teclado MIDI:</b> Safari en iPad todavía no soporta MIDI por web. Instalá gratis <a href="https://apps.apple.com/app/web-midi-browser/id953846217" target="_blank" rel="noopener">Web MIDI Browser</a> y abrí esta misma dirección dentro de esa app. Sin MIDI, la app igual reconoce el piano por micrófono.</li>
        <li><b>Instalala como app:</b> en Safari, Compartir › «Agregar a pantalla de inicio». Funciona sin conexión. Para llevar tu progreso de una app a otra usá <a href="#progreso">Progreso › Pasar el progreso entre apps</a>.</li>
        <li>Si no detecta bien: subí la ganancia de la placa sin saturar, y ajustá la sensibilidad en <a href="#afinador">Afinador</a>.</li>
      </ol></details>`;
  }

  // ---------- Ruta ----------
  function trackView(id) {
    const t = TRACKS.find((x) => x.id === id);
    if (!t) return homeView();
    const p = trackProgress(t);
    const nx = nextLesson(t);
    const row = (l, i) => { const s = state.lessons[l.id]; const isNext = l === nx && p.done < p.total; return `
        <li><a href="#l-${l.id}" class="lesson ${l.exam ? 'exam' : ''} ${isDone(l) ? 'done' : ''} ${isNext ? 'next' : ''}">
          <span class="num">${l.exam ? 'EX' : String(i + 1).padStart(2, '0')}</span>
          <span class="lt"><b>${esc(l.title)}</b>${isNext ? '<span class="tag tag--accent">Siguiente</span>' : ''}</span>
          <span class="lv">${l.play ? '<span title="La app te escucha tocar">🎙</span> ' : ''}${LV(l)}</span>
          ${stars3(s?.stars)}
          <span class="go">→</span>
        </a></li>`; };
    const groups = [];
    const reg = t.lessons.filter((l) => !l.exam && LV(l) !== 'Estilo');
    const sty = t.lessons.filter((l) => !l.exam && LV(l) === 'Estilo');
    const ex = t.lessons.filter((l) => l.exam);
    const idx = (l) => t.lessons.indexOf(l);
    groups.push(['', reg]);
    if (sty.length) groups.push([t.instrument === 'guitar' ? 'Estilos de guitarristas' : 'Estilos', sty]);
    if (ex.length) groups.push(['Meta final', ex]);
    view.innerHTML = `
      <section class="band track-head" style="--tc:${t.color}">
        <a class="back" href="#inicio">← Aprender</a>
        <div class="th-main"><div><h1>${t.name}</h1><p class="lead">${t.tag}</p></div>
          <a class="btn primary lg" href="#l-${nx.id}">${p.done ? 'Seguir' : 'Empezar'}: ${esc(nx.title)} →</a></div>
        ${segBar(t)}<p class="th-meta">${p.done} de ${p.total} completas</p>
      </section>
      <section class="band">${groups.map(([g, ls]) => `${g ? `<h2 class="list-head">${g}</h2>` : ''}<ol class="lessons" style="--tc:${t.color}">${ls.map((l) => row(l, idx(l))).join('')}</ol>`).join('')}</section>`;
  }

  // ---------- Lección ----------
  function lessonView(id) {
    const L = LESSONS[id];
    if (!L) return homeView();
    document.body.classList.remove('focus-run');
    const s = state.lessons[id];
    const ls = L.track.lessons; const k = ls.indexOf(ls.find((x) => x.id === id));
    view.innerHTML = `
      <section class="band lesson-page" style="--tc:${L.track.color}">
        <div class="lp-nav">
          <a class="back" href="#t-${L.track.id}">← ${L.track.name} · ${k + 1}/${ls.length}</a>
          <details class="lp-jump"><summary>Lecciones</summary><div class="lp-jump-list">${ls.map((l, j) => `<a href="#l-${l.id}" class="${l.id === id ? 'on' : ''} ${isDone(l) ? 'done' : ''}"><span>${l.exam ? 'EX' : String(j + 1).padStart(2, '0')}</span>${esc(l.title)}</a>`).join('')}</div></details>
        </div>
        ${segBar(L.track)}
        <div class="lp-head"><h1>${esc(L.title)}</h1><span class="tag">${LV(L)}</span>${s ? stars3(s.stars) : ''}</div>
        <div class="theory">${L.text}${L.demo ? `<div class="demo">${L.demo()}</div>` : ''}</div>
        <div class="lp-bar"><span class="lp-bar-info">${L.exam ? 'Examen' : `Lección ${k + 1} de ${ls.length}`} ${stars3(s?.stars)}</span>
          <span class="lp-bar-act">${ls[k + 1] ? `<a class="btn ghost" href="#l-${ls[k + 1].id}">Saltar →</a>` : ''}<button class="btn primary lg" id="startBtn">${L.exam ? 'Empezar examen' : 'Practicar'} · ${L.n} ejercicios</button></span></div>
      </section>
      <section class="band run-page" id="runPage" hidden style="--tc:${L.track.color}">
        ${L.play ? `<details class="disclosure"><summary>¿Cómo te escucho? (micrófono, placa o MIDI)</summary>${inputPanel(L)}</details>` : ''}
        <div id="runner"></div>
      </section>`;
    structureLesson($('.theory', view));
    mountWidgets($('.theory', view));
    bindTaps($('.theory', view));
    $('.theory', view).addEventListener('click', (e) => { const b = e.target.closest('[data-play]'); if (b) playButton(b); });
    if (L.play) bindInputPanel(L);
    $('#startBtn').onclick = () => {
      audioCtx();
      document.body.classList.add('focus-run');
      $('#runPage').hidden = false;
      window.scrollTo(0, 0);
      runLesson(L, $('#runner'));
    };
  }

  // Ordena el contenido: objetivo → concepto → Probalo → «Para saber más» (plegado)
  function structureLesson(root) {
    const why = root.querySelector('.why');
    if (why) { const items = [...why.querySelectorAll('li')].map((li) => li.innerHTML); why.outerHTML = `<div class="goal"><span class="eyebrow">Vas a poder</span><ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul></div>`; }
    const tryBox = root.querySelector('.try');
    const nodes = [...root.childNodes].filter((n) => n !== tryBox && !(n.classList && n.classList.contains('goal')));
    const secs = []; let cur = { head: null, nodes: [] };
    nodes.forEach((n) => { if (n.nodeName === 'H3') { secs.push(cur); cur = { head: n, nodes: [] }; } else cur.nodes.push(n); });
    secs.push(cur);
    const filled = secs.filter((x) => x.head || x.nodes.some((n) => n.nodeType === 1 || n.textContent.trim()));
    // El concepto = lo que está antes del primer título + la primera sección
    const open = filled.slice(0, filled[0] && !filled[0].head ? 2 : 1);
    const rest = filled.slice(open.length);
    const concept = document.createElement('div'); concept.className = 'concept';
    open.forEach((x) => { if (x.head) concept.append(x.head); x.nodes.forEach((n) => concept.append(n)); });
    const more = document.createElement('div'); more.className = 'more';
    rest.forEach((x) => { const d = document.createElement('details'); d.className = 'disclosure'; const sm = document.createElement('summary'); sm.innerHTML = x.head ? x.head.innerHTML : 'Más'; d.append(sm); const body = document.createElement('div'); x.nodes.forEach((n) => body.append(n)); d.append(body); more.append(d); });
    const goal = root.querySelector('.goal');
    root.innerHTML = '';
    if (goal) root.append(goal);
    root.append(concept);
    if (tryBox) root.append(tryBox);
    if (rest.length) { const h = document.createElement('h2'); h.className = 'list-head'; h.textContent = 'Para saber más'; root.append(h, more); }
  }

  function inputPanel(L) {
    const piano = L.track.instrument === 'piano';
    return `<div class="inputs">
      <p><b>¿Cómo te escucho?</b> ${piano ? 'Con teclado MIDI (desde Web MIDI Browser), con el micrófono o tocando el teclado de abajo.' : 'Con la placa de sonido o el micrófono. Sin guitarra a mano, podés tocar el mástil en pantalla.'}</p>
      <div class="row"><button class="btn" id="lpMic">${mic.running ? 'Micrófono activo ✓' : 'Activar micrófono'}</button>
      <span class="hint-txt">${midiState.inputs.length ? `MIDI: ${esc(midiState.inputs.join(', '))}` : midiState.supported ? 'MIDI: conectá un teclado' : 'MIDI no disponible en Safari (ver ayuda)'}</span></div>
    </div>`;
  }
  function bindInputPanel() {
    const b = $('#lpMic');
    b.onclick = async () => { await toggleMic(true); b.textContent = mic.running ? 'Micrófono activo ✓' : 'Activar micrófono'; };
  }

  // ---------- Motor de ejercicios ----------
  function runLesson(L, el) {
    const total = L.n;
    let i = 0, score = 0, q = null, answered = false, unsub = [];
    const piano = L.track.instrument === 'piano';
    const clearSubs = () => { unsub.forEach((f) => f()); unsub = []; };
    addCleanup(clearSubs);

    const next = () => {
      clearSubs();
      if (i >= total) return finish();
      const [g, params] = rand(L.ex);
      q = GEN[g]({ instrument: L.track.instrument, ...(params || {}) });
      answered = false;
      i++;
      render();
      el.scrollIntoView({ block: 'start', behavior: 'smooth' });
    };

    const header = () => `<div class="q-top"><span>${i} / ${total}</span><div class="bar"><i style="width:${((i - 1) / total) * 100}%"></i></div><button class="link" id="quit">Salir</button></div>`;

    function render() {
      if (q.kind === 'play') return renderPlay();
      el.innerHTML = `<div class="card q">${header()}
        <h2 class="q-prompt">${q.prompt}</h2>
        ${q.visual ? `<div class="q-visual">${q.visual}</div>` : ''}
        ${q.ear ? `<button class="btn" id="hear">▶ ${q.kind === 'ear' ? 'Escuchar de nuevo' : 'Escuchar'}</button>` : ''}
        <div class="options">${q.options.map((o, k) => `<button class="opt" data-k="${k}">${o}</button>`).join('')}</div>
        <div class="feedback" id="fb" aria-live="polite"></div>
      </div>`;
      $('#quit').onclick = () => lessonView(L.id);
      const hear = () => playSeq(q.ear, q.earGap);
      if ($('#hear')) $('#hear').onclick = hear;
      if (q.kind === 'ear') hear();
      el.querySelectorAll('.opt').forEach((b) => (b.onclick = () => {
        if (answered) return;
        answered = true;
        const ok = q.options[+b.dataset.k] === q.answer;
        if (ok) score += 1;
        el.querySelectorAll('.opt').forEach((x) => { if (q.options[+x.dataset.k] === q.answer) x.classList.add('right'); });
        if (!ok) b.classList.add('wrong');
        showFeedback(ok, q.explain);
      }));
    }

    function playSeq(ear, gapMode) {
      if (!ear) return;
      let t = 0;
      ear.forEach((e) => {
        if (Array.isArray(e)) { playMidi(e, { when: t, dur: 1.4 }); t += 1.3; }
        else { playMidi(e, { when: t, dur: 0.7 }); t += gapMode === undefined && ear.length === 2 ? 0.75 : 0.42; }
      });
    }

    function showFeedback(ok, explain, partial) {
      $('#fb').innerHTML = `<div class="fb ${ok ? 'ok' : 'bad'}"><b>${ok ? (partial ? '¡Bien!' : '¡Correcto!') : 'No era esa'}</b>${explain ? `<span>${explain}</span>` : ''}</div>
        <button class="btn primary" id="nextBtn">${i >= total ? 'Ver resultado' : 'Siguiente →'}</button>`;
      $('#nextBtn').onclick = next;
      $('#nextBtn').focus({ preventScroll: true });
    }

    // ----- Ejercicios tocando -----
    function renderPlay() {
      const T = q.target;
      let mistakes = 0, hintUsed = false, idx = 0, done = false;
      const missAt = new Set();
      const seqNames = T.type === 'seq' ? T.names : T.type === 'chords' ? T.list.map((c) => c.label) : null;
      el.innerHTML = `<div class="card q">${header()}
        <h2 class="q-prompt">${q.prompt}</h2>
        ${q.visual ? `<div class="q-visual" id="qvis">${q.visual}</div>` : ''}
        ${seqNames ? `<div class="seq-chips" id="chips">${seqNames.map((n, k) => `<span data-k="${k}">${esc(n)}</span>`).join('')}</div>` : ''}
        <div class="listen" id="listen"><i class="pulse"></i><span id="heard">${mic.running || midiState.inputs.length ? 'Te escucho… tocá cuando quieras' : 'Activá el micrófono (arriba) o tocá en pantalla'}</span></div>
        <div id="chordViz"></div>
        <div class="row">
          ${q.hint ? '<button class="btn" id="hintBtn">Ver ayuda</button>' : ''}
          <button class="btn" id="demoBtn">▶ Ejemplo</button>
          ${!mic.running ? '<button class="btn" id="micQ">Activar mic</button>' : ''}
          <button class="link" id="skip">Saltar</button>
        </div>
        <div id="hint" hidden>${q.hint || ''}</div>
        <div class="screen-input">${piano ? '<p class="hint-txt">Teclado en pantalla (si no usás MIDI ni micrófono):</p>' + keyboard({ from: 48, octaves: 2, tap: true }) : `<details><summary>Tocar en pantalla (sin guitarra)</summary>${fretboard([], { frets: 12, tap: true })}</details>`}</div>
        <div class="feedback" id="fb" aria-live="polite"></div>
      </div>`;
      $('#quit').onclick = () => lessonView(L.id);
      bindTaps($('.screen-input', el));
      if ($('#micQ')) $('#micQ').onclick = async () => { await toggleMic(true); $('#micQ')?.remove(); $('#heard').textContent = 'Te escucho… tocá cuando quieras'; };
      if ($('#hintBtn')) $('#hintBtn').onclick = () => { hintUsed = true; $('#hint').hidden = !$('#hint').hidden; };
      $('#skip').onclick = () => { if (!done) { done = true; clearSubs(); showFeedback(false, q.explain || ''); } };
      $('#demoBtn').onclick = () => {
        if (T.type === 'note') playMidi(T.midi ?? 60 + T.pcs[0], { dur: 1 });
        else if (T.type === 'seq') { let m = T.tab ? null : 52 + T.pcs[0]; const ms = T.tab ? T.tab.map((e) => e.m) : T.pcs.map((p, k) => { if (k) { while (m % 12 !== p) m++; } return m; }); ms.forEach((x, k) => playMidi(x, { when: k * 0.38, dur: 0.6 })); }
        else if (T.type === 'chord') playMidi(T.pcs.map((p) => 55 + ((p - T.pcs[0] + 12) % 12) + (T.pcs[0] - 7 + 12) % 12), { dur: 1.8 });
        else if (T.type === 'chords') T.list.forEach((c, k) => playMidi(c.pcs.map((p) => 52 + ((p - 4 + 12) % 12)).concat(c.bass != null ? [40 + ((c.bass - 4 + 12) % 12)] : [36 + ((c.pcs[0] - 0 + 12) % 12)]), { when: k * 1.3, dur: 1.4 }));
      };

      const heard = (txt) => { const h = $('#heard'); if (h) h.textContent = txt; };
      const markChips = () => el.querySelectorAll('#chips span').forEach((c) => { const k = +c.dataset.k; c.className = k < idx ? 'ok' : k === idx ? 'cur' : ''; });
      if (seqNames) markChips();
      const succeed = () => {
        if (done) return;
        done = true;
        clearSubs();
        let s = Math.max(0.3, 1 - 0.2 * mistakes);
        if (hintUsed) s = Math.min(s, 0.6);
        score += s;
        $('#listen')?.classList.add('ok');
        showFeedback(true, `${mistakes ? `${mistakes} error${mistakes > 1 ? 'es' : ''}. ` : 'Perfecto. '}${q.explain || ''}`, mistakes > 0);
      };
      const miss = (m) => { if (!missAt.has(idx)) { missAt.add(idx); mistakes++; } heard(`Escuché ${pcName(m)}${T.type === 'seq' ? `, esperaba ${T.names[idx]}` : ''}`); $('#listen')?.classList.add('bad'); setTimeout(() => $('#listen')?.classList.remove('bad'), 400); };

      // Pitch en vivo
      unsub.push(mic.on((ev) => { if (ev.type === 'pitch' && ev.pitch && !done && (T.type === 'note' || T.type === 'seq')) heard(`Escucho ${midiName(ev.pitch.note)} (${ev.pitch.cents > 0 ? '+' : ''}${ev.pitch.cents}¢)`); }));

      if (T.type === 'note' || T.type === 'seq') {
        unsub.push(onInput((ev) => {
          if (ev.type !== 'on' || done) return;
          const p = ev.midi % 12;
          if (T.type === 'note') {
            const ok = T.pcs.includes(p) && (T.midi == null || ev.src === 'mic' || ev.midi === T.midi);
            if (ok) { heard(`¡${midiName(ev.midi)}!`); succeed(); } else miss(ev.midi);
            return;
          }
          if (p === T.pcs[idx]) {
            idx++;
            markChips();
            if (T.tab && $('#qvis')) $('#qvis').innerHTML = tab(T.tab, { labels: T.names, active: idx });
            heard(`${pcName(p)} ✓`);
            if (idx >= T.pcs.length) succeed();
          } else if (idx > 0 && p === T.pcs[idx - 1]) { /* repetición: ignorar */ } else miss(ev.midi);
        }));
        if (T.tab && $('#qvis')) $('#qvis').innerHTML = tab(T.tab, { labels: T.names, active: 0 });
      } else {
        // Acordes: MIDI/pantalla por notas presionadas, micrófono por cromagrama
        const list = T.type === 'chord' ? [T] : T.list;
        const showChord = () => {
          const c = list[idx];
          if (!c) return;
          const cv = $('#chordViz');
          if (!cv) return;
          if (piano || T.instrument === 'piano') {
            const base = 48 + c.pcs[0];
            cv.innerHTML = T.type === 'chords' ? `<p class="mini">Ahora: <b>${esc(c.label)}</b> = ${c.names.join(' ')}</p>` : '';
            if (!q.hint && T.type === 'chords') cv.innerHTML += keyboard({ from: 48, octaves: 2, tap: false, marks: Object.fromEntries(c.pcs.map((p, k) => [base + ((p - c.pcs[0] + 12) % 12) - (base > 59 ? 12 : 0), { kind: k ? 'tone' : 'root', label: pcName(p) }])) });
          } else if (T.type === 'chords') {
            cv.innerHTML = `<p class="mini">Ahora: <b>${esc(c.label)}</b></p><div class="diagrams">${chordShapes(c.root, c.q).slice(0, 2).map((f) => chordDiagram(f, c.label)).join('')}</div>`;
          }
        };
        showChord();
        let streak = 0;
        const advance = () => {
          idx++;
          streak = 0;
          markChips();
          if (idx >= list.length) succeed(); else { heard(`✓ Ahora ${list[idx].label}`); showChord(); }
        };
        const checkHeld = () => {
          if (done || !held.size) return;
          const c = list[idx];
          const hp = new Set([...held].map((m) => m % 12));
          const ok = c.pcs.every((p) => hp.has(p)) && [...hp].every((p) => c.pcs.includes(p));
          const bassOk = c.bass == null || Math.min(...held) % 12 === c.bass;
          if (ok && bassOk) advance();
          else if (ok && !bassOk) heard(`Notas correctas, pero el bajo debe ser ${pcName(c.bass)}`);
        };
        unsub.push(onInput((ev) => { if (ev.type === 'on' && ev.src !== 'mic') setTimeout(checkHeld, 60); }));
        const iv = setInterval(() => {
          if (done || !mic.running) return;
          const ch = mic.getChroma();
          const c = list[idx];
          const m = chordMatch(ch, c.pcs);
          const det = detectChord(ch);
          heard(det ? `Escucho ${pcName(det.root)}${CHORDS[det.q].sym}  ·  coincidencia ${Math.round(m * 100)}%` : 'Escuchando…');
          streak = m > 0.55 ? streak + 1 : Math.max(0, streak - 1);
          if (streak >= 6) advance();
        }, 100);
        unsub.push(() => clearInterval(iv));
      }
    }

    function finish() {
      clearSubs();
      const s = score / total;
      const xp = Math.round(s * total * 10) + (s >= 0.95 ? 20 : 0);
      const stars = recordLesson(L.id, s, xp);
      const passed = !L.exam || s >= 0.8;
      el.innerHTML = `<div class="card result ${passed ? 'pass' : ''}">
        <div class="big-stars">${starStr(stars)}</div>
        <h2>${L.exam ? (passed ? '¡Examen aprobado!' : 'Todavía no: necesitás 80%') : s >= 0.8 ? '¡Muy bien!' : s >= 0.5 ? 'Bien, a seguir practicando' : 'Repetila con calma'}</h2>
        <p class="score">${Math.round(s * 100)}% · +${xp} XP</p>
        <div class="row center">${nextIn(L) || `<a class="btn primary" href="#t-${L.track.id}">Volver a ${L.track.name}</a>`}<button class="btn" id="again">Repetir</button><a class="btn ghost" href="#l-${L.id}">Volver a la lección</a></div>
      </div>`;
      $('#again').onclick = () => runLesson(L, el);
    }
    next();
  }
  // Botones ▶ del contenido
  function playButton(b) {
    audioCtx();
    const kind = b.dataset.kind || 'seq';
    const d = b.dataset.play;
    b.classList.add('playing');
    let total = 1;
    if (kind === 'prog') {
      d.split(';').forEach((c, k) => { const ms = c.split(',').map(Number); playMidi(ms, { when: k * 1.25, dur: 1.3 }); playMidi(Math.min(...ms) - 12, { when: k * 1.25, dur: 1.3, vol: 0.18 }); });
      total = d.split(';').length * 1.25;
    } else if (kind === 'chord') {
      const ms = d.split(',').map(Number);
      ms.forEach((m, k) => playMidi(m, { when: k * 0.03, dur: 2 }));
      ms.forEach((m, k) => playMidi(m, { when: 2.1 + k * 0.28, dur: 0.8 }));
      total = 2.1 + ms.length * 0.28;
    } else if (kind === 'iv') {
      const [a, c] = d.split(',').map(Number);
      playMidi(a, { dur: 0.9 }); playMidi(c, { when: 0.7, dur: 0.9 }); playMidi([a, c], { when: 1.5, dur: 1.4 });
      total = 2.9;
    } else {
      const swing = kind === 'swing';
      let t = 0;
      d.split(',').forEach((x, k) => {
        const ms = x.split('+').map(Number);
        playMidi(ms.length > 1 ? ms : ms[0], { when: t, dur: ms.length > 1 ? 1.1 : 0.6 });
        t += ms.length > 1 ? 0.9 : swing ? (k % 2 ? 0.17 : 0.33) : 0.38;
      });
      total = t + 0.5;
    }
    setTimeout(() => b.classList.remove('playing'), total * 1000);
  }
  const prevNext = (L) => { const ls = L.track.lessons; const k = ls.findIndex((x) => x.id === L.id); return `${ls[k - 1] ? `<a class="btn small" href="#l-${ls[k - 1].id}">← Anterior</a>` : ''}${ls[k + 1] ? `<a class="btn small" href="#l-${ls[k + 1].id}">Siguiente →</a>` : ''}`; };
  const nextIn = (L) => { const ls = L.track.lessons; const k = ls.findIndex((x) => x.id === L.id); return ls[k + 1] ? `<a class="btn primary" href="#l-${ls[k + 1].id}">Siguiente lección →</a>` : ''; };

  // ---------- Afinador ----------
  function tunerView() {
    const tun = TUNINGS[state.settings.tuning] || TUNINGS.standard;
    let lock = null; // cuerda elegida (midi) o null = automático
    view.innerHTML = `
      <section class="band tuner">
        <div class="tuner-main card">
          <div class="t-mode seg"><button data-mode="auto" class="on">Automático</button><button data-mode="str">Por cuerda</button></div>
          <div class="screen t-screen">
          <div class="t-note"><span id="tNote">–</span><small id="tOct"></small></div>
          <div class="t-hint" id="tHint">${mic.running ? 'Tocá una cuerda' : 'Activá el micrófono para empezar'}</div>
          ${gauge()}
          <div class="strobe" id="strobe"><i></i></div>
          <div class="t-read"><span id="tCents">0 ¢</span><span id="tHz">— Hz</span></div>
          </div>
          <div class="grille"></div>
          <div class="strings" id="strings">${tun.notes.map((m, k) => `<button data-m="${m}">${6 - k}<b>${pcName(m)}</b></button>`).join('')}</div>
          <p class="hint-txt" id="strHint">Tocá una cuerda de la lista para escuchar su nota de referencia.</p>
          <button class="btn primary big" id="tMic">${mic.running ? 'Micrófono activo ✓' : 'Activar micrófono'}</button>
        </div>
        <div class="tuner-side">
          <div class="card"><h3>Acorde que suena</h3><div class="chord-live" id="chordLive">–</div><div class="chroma" id="chroma">${Array.from({ length: 12 }, (_, k) => `<div><i></i><span>${pcName(k)}</span></div>`).join('')}</div></div>
          <div class="card settings">
            <label>Afinación <select id="tTun">${Object.entries(TUNINGS).map(([k, v]) => `<option value="${k}" ${k === state.settings.tuning ? 'selected' : ''}>${v.name}</option>`).join('')}</select></label>
            <label>La de referencia <span class="num-in"><button data-d="-1">−</button><b id="a4">${state.settings.a4} Hz</b><button data-d="1">+</button></span></label>
            <label>Sensibilidad <input type="range" id="gate" min="0.002" max="0.04" step="0.001" value="${state.settings.gate}" style="direction:rtl"></label>
            <label>Entrada <select id="dev"><option value="">Predeterminada del iPad</option></select></label>
            <p class="hint-txt">Con la placa USB conectada, elegila en «Entrada». En un lugar ruidoso, bajá la sensibilidad.</p>
          </div>
        </div>
      </section>`;
    const dev = $('#dev');
    const fillDevices = async () => {
      const list = await mic.devices();
      dev.innerHTML = '<option value="">Predeterminada del iPad</option>' + list.map((d) => `<option value="${esc(d.deviceId)}" ${d.deviceId === state.settings.deviceId ? 'selected' : ''}>${esc(d.label || 'Entrada de audio')}</option>`).join('');
    };
    fillDevices();
    dev.onchange = async () => { state.settings.deviceId = dev.value; save(); if (mic.running) await toggleMic(true); };
    $('#tMic').onclick = async () => { await toggleMic(); $('#tMic').textContent = mic.running ? 'Micrófono activo ✓' : 'Activar micrófono'; $('#tHint').textContent = mic.running ? 'Tocá una cuerda' : 'Activá el micrófono para empezar'; fillDevices(); };
    $('#tTun').onchange = (e) => { state.settings.tuning = e.target.value; save(); tunerView(); };
    view.querySelectorAll('.num-in button').forEach((b) => (b.onclick = () => { state.settings.a4 += +b.dataset.d; mic.a4 = state.settings.a4; save(); $('#a4').textContent = `${state.settings.a4} Hz`; }));
    $('#gate').oninput = (e) => { state.settings.gate = +e.target.value; mic.gate = state.settings.gate; save(); };
    const mode = () => view.querySelector('.t-mode .on').dataset.mode;
    view.querySelector('.t-mode').onclick = (e) => {
      const b = e.target.closest('[data-mode]'); if (!b) return;
      view.querySelectorAll('.t-mode button').forEach((x) => x.classList.toggle('on', x === b));
      lock = null; view.querySelectorAll('#strings button').forEach((x) => x.classList.remove('lock'));
      $('#strHint').textContent = b.dataset.mode === 'str' ? 'Elegí la cuerda que vas a afinar: la app te guía aunque esté muy desafinada.' : 'Tocá una cuerda de la lista para escuchar su nota de referencia.';
    };
    $('#strings').onclick = (e) => {
      const b = e.target.closest('[data-m]'); if (!b) return;
      playMidi(+b.dataset.m, { dur: 2.2 });
      if (mode() === 'str') { lock = +b.dataset.m; view.querySelectorAll('#strings button').forEach((x) => x.classList.toggle('lock', x === b)); }
    };

    // --- Lectura estable: mediana + corrección de octava + suavizado + histéresis de nota ---
    mic.fast = true; addCleanup(() => { mic.fast = false; });
    const hist = []; let sm = null, shownNote = null, cand = null, candN = 0, lastSeen = 0, inSince = 0, cents = 0;
    const main = view.querySelector('.tuner-main');
    unsub(mic.on((ev) => {
      if (ev.type !== 'pitch') return;
      const p = ev.pitch;
      const now = performance.now();
      if (!p) {
        if (now - lastSeen > 1500) { main.classList.remove('in', 'live'); hist.length = 0; sm = null; $('#tHint').textContent = 'Tocá una cuerda'; }
        return;
      }
      let m = p.midi;
      if (hist.length) {
        const med = [...hist].sort((a, b) => a - b)[hist.length >> 1];
        if (Math.abs(m - 12 - med) < 0.6) m -= 12; else if (Math.abs(m + 12 - med) < 0.6) m += 12; // salto de octava
        if (Math.abs(m - med) > 1.5 && now - lastSeen < 300) { hist.length = 0; sm = null; } // nota nueva
      }
      hist.push(m); if (hist.length > 5) hist.shift();
      const med = [...hist].sort((a, b) => a - b)[hist.length >> 1];
      sm = sm == null ? med : sm + (med - sm) * 0.35;
      lastSeen = now;
      main.classList.add('live');
      const n = Math.round(sm);
      if (n === cand) candN++; else { cand = n; candN = 1; }
      if (shownNote == null || candN >= 3) shownNote = cand;
      const target = mode() === 'str' && lock != null ? lock : shownNote;
      const diff = (sm - target) * 100; cents = diff;
      const clamped = Math.max(-50, Math.min(50, diff));
      $('#needle').style.transform = `rotate(${(clamped / 50) * 60}deg)`;
      $('#tNote').textContent = pcName(target);
      $('#tOct').textContent = Math.floor(target / 12) - 1;
      $('#tCents').textContent = `${diff > 0 ? '+' : ''}${Math.abs(diff) >= 100 ? (diff / 100).toFixed(1) + ' st' : Math.round(diff) + ' ¢'}`;
      $('#tHz').textContent = `${(state.settings.a4 * Math.pow(2, (sm - 69) / 12)).toFixed(1)} Hz`;
      const ok = Math.abs(diff) < 3;
      if (ok) { if (!inSince) inSince = now; } else inSince = 0;
      main.classList.toggle('in', ok && now - inSince > 250);
      $('#tHint').textContent = ok ? '¡Afinado!' : Math.abs(diff) > 50 ? (diff < 0 ? `Muy grave: subí (tensá) ${Math.abs(diff) >= 100 ? Math.round(-diff / 100) + ' semitono(s)' : ''}` : `Muy aguda: bajá (aflojá) ${diff >= 100 ? Math.round(diff / 100) + ' semitono(s)' : ''}`) : diff < 0 ? '↑ Un poco grave: tensá' : '↓ Un poco aguda: aflojá';
      const near = tun.notes.reduce((a, x) => (Math.abs(x - sm) < Math.abs(a - sm) ? x : a), tun.notes[0]);
      view.querySelectorAll('#strings button').forEach((b) => b.classList.toggle('cur', +b.dataset.m === (lock ?? near) && (lock != null || Math.abs(near - sm) < 1.5)));
    }));
    // Estroboscopio: las rayas se mueven según la desafinación y se frenan al afinar.
    let pos = 0, raf;
    const strobe = view.querySelector('#strobe i');
    const anim = () => { raf = requestAnimationFrame(anim); if (!main.classList.contains('live')) return; pos += Math.max(-6, Math.min(6, cents * 0.12)); strobe.style.backgroundPositionX = `${pos}px`; };
    anim(); addCleanup(() => cancelAnimationFrame(raf));
    const iv = setInterval(() => {
      if (!mic.running) return;
      const ch = mic.getChroma();
      const bars = view.querySelectorAll('#chroma i');
      bars.forEach((b, k) => (b.style.height = `${Math.round((ch?.[k] || 0) * 100)}%`));
      const d = detectChord(ch);
      $('#chordLive').textContent = d ? pcName(d.root) + CHORDS[d.q].sym : '–';
    }, 150);
    addCleanup(() => clearInterval(iv));
  }
  const unsub = (fn) => addCleanup(fn);

  // ---------- Diccionario ----------
  const dict = { mode: 'chord', root: 'C', type: 'maj', inv: false };
  function chordExtras(root, notes, title) {
    const common = chordShapes(root, dict.type);
    const all = allVoicings(root, dict.type, { inversions: dict.inv });
    const nm = Object.fromEntries(notes.map((n) => [pc(n), name(n)]));
    const diag = (f, t) => `<button class="cd-btn" data-strum="${f.map((x) => (x === null ? '' : x)).join(',')}">${chordDiagram(f, t)}</button>`;
    // Inversiones en piano
    const base = 48 + ((pc(root) - 0 + 12) % 12);
    let ms = []; let m = base; notes.forEach((n, k) => { if (k) while (m % 12 !== pc(n)) m++; ms.push(m); });
    const invs = notes.map((_, k) => { const v = [...ms.slice(k), ...ms.slice(0, k).map((x) => x + 12)]; return v; });
    const invName = ['Fundamental', '1ª inversión', '2ª inversión', '3ª inversión'];
    const kbOf = (v, from) => keyboard({ from, octaves: 2, tap: true, marks: Object.fromEntries(v.map((x, i) => [x, { kind: i === 0 ? 'root' : 'tone', label: nm[x % 12] }])) });
    const lh = 36 + pc(root) + (pc(root) > 7 ? -12 : 0) + 12;
    const rh = ms.slice(1).map((x) => x + 12);
    const two = [lh, ...rh];
    return `<h3>Guitarra: formas más comunes</h3><div class="diagrams">${common.map((f) => diag(f, title)).join('') || '<p class="hint-txt">No hay forma abierta común: mirá todas las posiciones.</p>'}</div>
      <details class="disclosure" ${dict.inv || dict.allOpen ? 'open' : ''} id="dAll"><summary>Todas las posiciones en el mástil <small>${all.length}</small></summary><div>
        <label class="wx-chk"><input type="checkbox" id="dInv" ${dict.inv ? 'checked' : ''}> Incluir inversiones (bajo distinto de ${name(root)})</label>
      <p class="hint-txt">De la cejuela hacia el traste 15. Tocá un diagrama para escucharlo.</p>
      <div class="diagrams all-v">${all.map((v) => diag(v.frets, v.bass !== pc(root) ? title + '/' + nm[v.bass] : title)).join('')}</div></div></details>
      <details class="disclosure"><summary>Piano: inversiones y dos manos</summary><div>
      <h3>Inversiones</h3><p class="hint-txt">Mismas notas, otro orden. Sirven para pasar de un acorde a otro moviendo poco la mano.</p>
      <div class="inv-grid">${invs.map((v, k) => `<div class="inv"><div class="inv-h"><b>${invName[k]}</b><button class="btn sm" data-chord="${v.join(',')}">▶</button></div>${kbOf(v, 48)}<small>${v.map((x) => nm[x % 12]).join(' – ')}</small></div>`).join('')}</div>
      <h3>Con dos manos</h3><p class="hint-txt">Izquierda: la fundamental grave. Derecha: el resto del acorde.</p>
      <div class="inv"><div class="inv-h"><b>${title}</b><button class="btn sm" data-chord="${two.join(',')}">▶</button></div>${keyboard({ from: 36, octaves: 4, tap: true, marks: Object.fromEntries(two.map((x, i) => [x, { kind: i === 0 ? 'root' : 'tone', label: nm[x % 12] }])) })}</div></div></details>`;
  }

  function dictView() {
    const types = dict.mode === 'chord' ? CHORDS : SCALES;
    if (!types[dict.type]) dict.type = Object.keys(types)[0];
    const root = N(dict.root);
    const notes = dict.mode === 'chord' ? chordNotes(root, dict.type) : scaleNotes(root, dict.type);
    const title = dict.mode === 'chord' ? chordName(root, dict.type) : `${name(root)} ${SCALES[dict.type].name}`;
    const formula = (dict.mode === 'chord' ? CHORDS : SCALES)[dict.type].iv.map((k) => ({ P1: '1', m2: '♭2', M2: '2', m3: '♭3', M3: '3', P4: '4', A4: '♯4', d5: '♭5', P5: '5', A5: '♯5', m6: '♭6', M6: '6', d7: '𝄫7', m7: '♭7', M7: '7' }[k])).join(' ');
    const base = 48 + pc(root);
    const kbFrom = base > 53 ? 48 : 48;
    const marks = {};
    let m = base;
    notes.forEach((n, k) => { if (k) { while (m % 12 !== pc(n)) m++; } marks[m] = { kind: k ? 'tone' : 'root', label: name(n) }; });
    if (dict.mode === 'scale') marks[m + ((pc(root) - m % 12 + 12) % 12 || 12)] = { kind: 'root', label: name(root) };
    const ev = scaleTab(root, notes.map(pc), { octaves: dict.mode === 'scale' ? 2 : 1 });
    view.innerHTML = `
      <section class="band dict">
        <h1>Diccionario</h1><p class="lead">Elegí un acorde o una escala: te muestro las formas en la guitarra, el teclado y el mástil completo.</p>
        <div class="seg"><button data-mode="chord" class="${dict.mode === 'chord' ? 'on' : ''}">Acordes</button><button data-mode="scale" class="${dict.mode === 'scale' ? 'on' : ''}">Escalas y modos</button></div>
        <div class="roots">${['C', 'C#', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'].map((r) => `<button data-root="${r}" class="${r === dict.root ? 'on' : ''}">${name(N(r))}</button>`).join('')}</div>
        <div class="types">${Object.entries(types).map(([k, v]) => `<button data-type="${k}" class="${k === dict.type ? 'on' : ''}">${dict.mode === 'chord' ? (v.sym || 'mayor') : v.name}</button>`).join('')}</div>
        <div class="dict-out card">
          <div class="dict-head"><h1>${esc(title)}</h1><button class="btn" id="dPlay">▶ Escuchar</button></div>
          <p class="seq big">${notes.map((n) => name(n)).join(' · ')}</p><p class="formula">Fórmula: ${formula}</p>
          ${dict.mode === 'chord' ? chordExtras(root, notes, title) : `<h3>Tablatura (una posición)</h3>${tab(ev, { labels: ev.map((e) => degLabel(root)(e.m % 12)) })}`}
          <h3>Mástil completo</h3>${fretboard(marksForPcs(notes.map(pc), pc(root), degLabel(root)))}
          <h3>Piano</h3>${keyboard({ from: kbFrom, octaves: 2, tap: true, marks })}
        </div>
      </section>`;
    bindTaps($('.dict-out', view));
    view.querySelector('.seg').onclick = (e) => { const b = e.target.closest('[data-mode]'); if (b) { dict.mode = b.dataset.mode; dict.type = dict.mode === 'chord' ? 'maj' : 'major'; dictView(); } };
    view.querySelector('.roots').onclick = (e) => { const b = e.target.closest('[data-root]'); if (b) { dict.root = b.dataset.root; dictView(); } };
    view.querySelector('.types').onclick = (e) => { const b = e.target.closest('[data-type]'); if (b) { dict.type = b.dataset.type; dictView(); } };
    const dAll = $('#dAll'); if (dAll) dAll.ontoggle = () => { dict.allOpen = dAll.open; };
    const dInv = $('#dInv'); if (dInv) dInv.onchange = () => { dict.inv = dInv.checked; dictView(); };
    view.querySelectorAll('[data-strum]').forEach((b) => (b.onclick = () => { b.dataset.strum.split(',').forEach((f, i) => { if (f !== '') playMidi(STD[i] + +f, { when: i * 0.045, dur: 1.8, vol: 0.18 }); }); }));
    view.querySelectorAll('[data-chord]').forEach((b) => (b.onclick = () => playMidi(b.dataset.chord.split(',').map(Number), { dur: 1.8 })));
    $('#dPlay').onclick = () => {
      const ms = Object.keys(marks).map(Number).sort((a, b) => a - b);
      if (dict.mode === 'chord') { ms.forEach((x, k) => playMidi(x, { when: k * 0.12, dur: 2 })); }
      else ms.forEach((x, k) => playMidi(x, { when: k * 0.3, dur: 0.5 }));
    };
  }

  // ---------- Muestrario del design system (#sistema) ----------
  function systemView() {
    const sw = ['--c-accent', '--c-ink', '--c-mute', '--c-surface', '--c-sunken', '--c-ok', '--c-bad', '--c-warn', '--screen'];
    view.innerHTML = `
      <section class="band">
        <a class="back" href="#progreso">← Progreso</a>
        <h1>Design system</h1><p class="lead">Todo lo que ves en la app sale de estas piezas (css/ds.css · DESIGN.md).</p>
        <h2 class="list-head">Colores</h2><div class="ds-sw">${sw.map((c) => `<span style="background:var(${c})">${c.replace('--', '')}</span>`).join('')}</div>
        <h2 class="list-head">Botón</h2>
        <div class="row"><button class="btn primary">Primary</button><button class="btn">Secundario</button><button class="btn on">Activo</button><button class="btn" disabled>Deshabilitado</button><button class="btn ghost">Fantasma</button><button class="btn danger">Peligro</button></div>
        <div class="row"><button class="btn primary sm">Chico</button><button class="btn primary lg">Grande</button><span class="pill">Pill</span></div>
        <div class="segmented"><button class="on">Básico</button><button>Intermedio</button><button>Avanzado</button></div>
        <h2 class="list-head">Card y pantalla</h2>
        <div class="ds-grid">
          <div class="card"><h3>Card</h3><p>El único estilo de tarjeta.</p><button class="btn">Acción</button></div>
          <a class="card quick-card" href="#sistema"><b>Quick card</b><span>Tarjeta-enlace</span><i>→</i></a>
          <div class="screen"><span class="eyebrow">Pantalla</span><h3 style="margin:8px 0 0">Datos vivos</h3></div>
        </div>
        <h2 class="list-head">Progreso y etiquetas</h2>
        <div class="bar"><i style="width:60%"></i></div><br>
        <div class="seg-bar"><i class="on"></i><i class="on"></i><i class="on"></i><i></i><i></i><i></i></div><br>
        <div class="row"><span class="tag">Básico</span><span class="tag tag--accent">Siguiente</span>${stars3(2)}</div>
        <h2 class="list-head">Respuestas y mensajes</h2>
        <div class="row"><button class="opt">Opción</button><button class="opt right">Correcta</button><button class="opt wrong">Incorrecta</button></div>
        <div class="fb ok">¡Bien! Feedback positivo.</div><br><div class="fb bad">Casi: feedback de error.</div>
        <h2 class="list-head">Desplegable</h2>
        <details class="disclosure"><summary>Contenido secundario <small>3</small></summary><p>Lo que no es indispensable va acá.</p></details>
      </section>`;
  }

  // ---------- Progreso ----------
  function progressView() {
    const [lo, hi] = levelRange();
    view.innerHTML = `
      <section class="band">
        <h1>Tu progreso</h1>
        <div class="card"><h3>Rutas</h3>${TRACKS.map((t) => { const p = trackProgress(t); return `<a class="trow" href="#t-${t.id}" style="--tc:${t.color}"><span>${t.name}</span>${segBar(t)}<small>${p.done}/${p.total}</small><i>→</i></a>`; }).join('')}</div>
        <div class="kpis">
          <div class="card kpi"><b>${level()}</b><span>Nivel · ${rank()}</span></div>
          <div class="card kpi"><b>${state.xp}</b><span>XP · ${hi - state.xp} para subir</span></div>
          <div class="card kpi"><b>${Object.values(state.lessons).reduce((a, l) => a + (l.stars || 0), 0)}</b><span>Estrellas</span></div>
          ${state.streak.count ? `<div class="card kpi"><b>${state.streak.count}</b><span>Días seguidos</span></div>` : ''}
        </div>
        <div class="card"><h3>Últimas prácticas</h3>${state.history.length ? `<ul class="hist">${state.history.slice(0, 8).map((h) => `<li><span>${esc(LESSONS[h.id]?.title || h.id)}</span><b>${h.score}%</b><small>${h.date}</small></li>`).join('')}</ul>` : `<p class="hint-txt">Todavía no practicaste.</p><a class="btn primary" href="#l-${nextLesson(currentTrack()).id}">Empezar: ${esc(nextLesson(currentTrack()).title)} →</a>`}</div>
        <details class="disclosure"><summary>Ajustes y datos</summary>
        <div class="card sync" id="sync"><h3>Pasar el progreso entre apps</h3>
          <p class="hint-txt">Safari, la app de la pantalla de inicio y Web MIDI Browser guardan el progreso por separado. Copiá el código en una y pegalo en la otra: se combinan (se queda con lo mejor de cada lección).</p>
          <div class="row"><button class="btn" id="copyCode">1. Copiar mi código</button><span id="copyMsg" class="hint-txt"></span></div>
          <textarea id="codeIn" rows="3" placeholder="2. En la otra app, pegá acá el código (empieza con ML1:)" autocapitalize="off" autocomplete="off" spellcheck="false"></textarea>
          <div class="row"><button class="btn" id="pasteCode">Pegar del portapapeles</button><button class="btn primary" id="importBtn">Importar y combinar</button><span id="impMsg" class="hint-txt"></span></div>
        </div>
        <div class="card settings"><h3>Ajustes</h3>
          <label>Nombres de notas <select id="nota"><option value="us" ${state.settings.notation === 'us' ? 'selected' : ''}>Cifrado americano (C D E)</option><option value="latin" ${state.settings.notation === 'latin' ? 'selected' : ''}>Do Re Mi</option></select></label>
          <div class="row"><button class="btn danger" id="reset">Borrar progreso</button><span id="confirm"></span></div>
          <p class="hint-txt" id="verLine"></p><a class="btn ghost sm" href="#sistema">Ver design system</a>
        </div>
        ${setupHelp()}
        </details>
      </section>`;
    const f = document.querySelector('footer'); if (f) $('#verLine').innerHTML = f.innerHTML;
    $('#copyCode').onclick = async () => {
      const code = exportCode();
      try { await navigator.clipboard.writeText(code); $('#copyMsg').textContent = 'Copiado. Ahora abrí la otra app › Progreso › pegá el código.'; }
      catch { $('#codeIn').value = code; $('#codeIn').select(); $('#copyMsg').textContent = 'No pude copiar solo: seleccioná el texto de abajo y copialo.'; }
    };
    $('#pasteCode').onclick = async () => { try { $('#codeIn').value = await navigator.clipboard.readText(); } catch { $('#impMsg').textContent = 'Mantené apretado el cuadro y elegí Pegar.'; } };
    $('#importBtn').onclick = () => {
      try { const n = importCode($('#codeIn').value); $('#impMsg').textContent = `Listo: combiné ${n} lecciones.`; setTimeout(progressView, 900); }
      catch (e) { $('#impMsg').textContent = `Código inválido. ${e.message}`; }
    };
    $('#nota').onchange = (e) => { state.settings.notation = e.target.value; setNotation(e.target.value); save(); };
    $('#reset').onclick = () => { $('#confirm').innerHTML = '¿Seguro? <button class="btn danger" id="reset2">Sí, borrar todo</button>'; $('#reset2').onclick = resetAll; };
  }

  // ---------- Inicio de la app ----------
  renderStatus();
  met.on(renderStatus);
  initMidi().then(renderStatus);
  route();
  initOffline();
}
