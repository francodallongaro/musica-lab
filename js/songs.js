// Canciones completas (originales de la app, en el estilo de cada género): forma, acordes por compás y base.
import { N, pc, name, chordNotes, CHORDS, PC_SHARP, PC_FLAT } from './music.js';
import { Band } from './jam.js';
import { chordShapes, chordDiagram } from './guitar.js';
import { keyboard, esc } from './ui.js';
import { playMidi } from './audio.js';
import { state, save, markDaily } from './store.js';

// Cada sección: [nombre, 'acordes separados por espacio, uno por compás', repeticiones]
export const SONGS = [
  { id: 'ruta40', title: 'Ruta 40', genre: 'Balada de rock nacional', key: 'G', bpm: 72, feel: 'straight',
    form: [['Intro', 'G D/F# Em C'], ['Estrofa', 'G D/F# Em C G D/F# Em D', 2], ['Estribillo', 'C D G Em C D G G'], ['Puente', 'Am Em C D'], ['Estribillo', 'C D G Em C D G G'], ['Final', 'C D G G']],
    guitar: 'Rasgueo: abajo · abajo-arriba · arriba-abajo-arriba (D DU UDU). En el estribillo, más fuerte y con púa.',
    piano: 'Mano izquierda: el bajo de cada acorde (fijate D/F#: el bajo baja G → F# → E). Derecha: el acorde en negras.' },
  { id: 'anden', title: 'Blues del andén', genre: 'Blues shuffle', key: 'A', bpm: 96, feel: 'shuffle',
    form: [['Intro', 'E7 D7 A7 E7'], ['Estrofa', 'A7 D7 A7 A7 D7 D7 A7 A7 E7 D7 A7 E7', 2], ['Solo', 'A7 D7 A7 A7 D7 D7 A7 A7 E7 D7 A7 E7'], ['Estrofa', 'A7 D7 A7 A7 D7 D7 A7 A7 E7 D7 A7 E7'], ['Final', 'E7 D7 A7 A7']],
    guitar: 'Boogie en las cuerdas graves (5ª + 7ª/6ª alternando) con swing. En el solo: pentatónica menor de A, caja 1.',
    piano: 'Izquierda: walking en corcheas con swing (1-3-5-6-♭7-6-5-3). Derecha: acordes cortos en los tiempos 2 y 4.' },
  { id: 'luces', title: 'Luces de ciudad', genre: 'Pop rock', key: 'D', bpm: 100, feel: 'eighths',
    form: [['Intro', 'D A Bm G'], ['Estrofa', 'D A Bm G D A G G', 2], ['Pre', 'Em G A A'], ['Estribillo', 'D A Bm G D A G A', 2], ['Puente', 'Bm G D A Bm G A A'], ['Estribillo', 'D A Bm G D A G A'], ['Final', 'D D']],
    guitar: 'Corcheas parejas con púa (todo abajo en la estrofa, abajo-arriba en el estribillo). Probá power chords en el estribillo.',
    piano: 'Corcheas en la derecha con el acorde en posición cerrada; la izquierda toca octavas del bajo en el tiempo 1 y 3.' },
  { id: 'mar', title: 'Mar de fondo', genre: 'Épica de cine (piano)', key: 'Am', bpm: 70, feel: 'straight',
    form: [['Intro', 'Am F C G'], ['Tema A', 'Am F C G Am F E E', 2], ['Tema B', 'F G Em Am F G E E'], ['Clímax', 'Am F C G Am F C G'], ['Final', 'F E Am Am']],
    guitar: 'Arpegios lentos (pulgar en el bajo, dedos 3-2-1). En el clímax, rasgueo amplio de negras.',
    piano: 'Izquierda: octavas largas en redonda. Derecha: arpegio 1-5-8-10 en corcheas. En el clímax, acordes a dos manos.' },
  { id: 'domingo', title: 'Domingo lento', genre: 'Neo soul / jazz suave', key: 'C', bpm: 76, feel: 'straight',
    form: [['Intro', 'Cmaj7 Am7 Dm7 G7'], ['Estrofa', 'Cmaj7 Am7 Dm7 G7 Cmaj7 Am7 Dm7 G7', 2], ['Puente', 'Fmaj7 Em7 Dm7 G7 Fmaj7 Em7 Dm7 G7'], ['Estrofa', 'Cmaj7 Am7 Dm7 G7 Cmaj7 Am7 Dm7 G7'], ['Final', 'Fmaj7 G7 Cmaj7 Cmaj7']],
    guitar: 'Acordes de séptima con cejilla en el traste 3–8, rasgueo suave con el pulgar. Adorná con hammer-on de la 9ª.',
    piano: 'Izquierda: fundamental + 7ª. Derecha: 3ª, 5ª y 9ª. Es la progresión ii–V–I con una vuelta al vi.' },
  { id: 'tierra', title: 'Tierra seca', genre: 'Blues acústico (Delta)', key: 'E', bpm: 64, feel: 'triplet',
    form: [['Intro', 'E7 E7 B7 E7'], ['Estrofa', 'E7 A7 E7 E7 A7 A7 E7 E7 B7 A7 E7 B7', 3], ['Final', 'E7 A7 E7 E7']],
    guitar: 'Fingerpicking: pulgar constante en la 6ª cuerda al aire, melodía arriba con la ♭3 (G) y la ♭7 (D).',
    piano: 'Izquierda: tresillos lentos (E–B–E). Derecha: frases cortas de pentatónica menor de E y respuestas.' },
  { id: 'medianoche', title: 'Vamp de medianoche', genre: 'Funk dórico', key: 'Dm', bpm: 98, feel: 'eighths',
    form: [['Groove', 'Dm7 G7 Dm7 G7', 2], ['Estrofa', 'Dm7 G7 Dm7 G7 Dm7 G7 Dm7 G7'], ['Puente', 'Bbmaj7 C Bbmaj7 C Bbmaj7 C A7 A7'], ['Groove', 'Dm7 G7 Dm7 G7', 2]],
    guitar: 'Rasgueo de semicorcheas con la mano siempre en movimiento y notas apagadas. Acordes chicos en las cuerdas 4-3-2.',
    piano: 'Clavinet imaginario: acordes cortos en contratiempo. Izquierda: bajo sincopado en D.' },
  { id: 'faro', title: 'Faro', genre: 'Rock con delay', key: 'D', bpm: 120, feel: 'eighths',
    form: [['Intro', 'D D Bm Bm'], ['Estrofa', 'D Bm G G D Bm G A', 2], ['Estribillo', 'G A Bm Bm G A D D', 2], ['Puente', 'Em G Bm A'], ['Estribillo', 'G A Bm Bm G A D D'], ['Final', 'D D']],
    guitar: 'Corcheas en las cuerdas 3-2-1 con delay en corchea con puntillo (pedalera de Bases, preset The Edge).',
    piano: 'Notas largas en la derecha (pads); izquierda en blancas.' },
];

const RX = /^([A-G][#b]?)(maj7|m7b5|m7|m|7|sus4|sus2|dim7|dim|aug)?(?:\/([A-G][#b]?))?$/;
const Q = { '': 'maj', m: 'min', '7': 'dom7', maj7: 'maj7', m7: 'm7', m7b5: 'm7b5', sus4: 'sus4', sus2: 'sus2', dim: 'dim', dim7: 'dim7', aug: 'aug' };
const FLAT_KEYS = ['F', 'Bb', 'Eb', 'Ab', 'Db', 'Dm', 'Gm', 'Cm', 'Fm'];
const KEYS = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
const spellPc = (p, flat) => (flat ? PC_FLAT : PC_SHARP)[((p % 12) + 12) % 12];
export function parseChord(sym, shift = 0, flat = false) {
  const m = sym.match(RX); if (!m) throw new Error('Acorde inválido: ' + sym);
  const root = N(spellPc(pc(N(m[1])) + shift, flat)); const q = Q[m[2] || ''];
  const bass = m[3] ? N(spellPc(pc(N(m[3])) + shift, flat)) : null;
  return { root, q, bass, label: name(root) + CHORDS[q].sym + (bass ? '/' + name(bass) : '') };
}
// Lista de compases con la sección de cada uno.
export function songBars(S, shift = 0) {
  const minor = S.key.endsWith('m');
  const kpc = (pc(N(S.key.replace('m', ''))) + shift + 12) % 12;
  const flat = FLAT_KEYS.includes(spellPc(kpc, true) + (minor ? 'm' : '')) || FLAT_KEYS.includes(spellPc(kpc, true));
  const bars = [];
  S.form.forEach(([sec, str, rep = 1], si) => { for (let r = 0; r < rep; r++) str.split(' ').forEach((c) => bars.push({ ...parseChord(c, shift, flat), sec, si, rep: r })); });
  return { bars, keyName: name(N(spellPc(kpc, flat))) + (minor ? 'm' : '') };
}

export function songsView(view, preset = {}) {
  state.songs = state.songs || {};
  const S = SONGS.find((x) => x.id === preset.id);
  if (!S) { listView(view); return () => {}; }
  const band = new Band();
  let shift = state.songs[S.id]?.shift || 0, bpm = S.bpm, loop = null, t0 = 0;
  band.spec = { feel: S.feel, minor: S.key.endsWith('m') }; band.vol = 0.8;
  const stop = () => { if (band.playing) { band.stop(); if (t0) markDaily('play', (Date.now() - t0) / 1000); t0 = 0; } };
  const render = () => {
    const { bars, keyName } = songBars(S, shift);
    const uniq = [...new Map(bars.map((b) => [b.label, b])).values()];
    const secs = S.form.map(([sec, str, rep = 1], si) => ({ sec, si, rep, n: str.split(' ').length }));
    view.innerHTML = `<section class="band song">
      <a class="back" href="#canciones">← Canciones</a>
      <div class="th-main"><div><h1>${esc(S.title)}</h1><p class="lead">${esc(S.genre)} · ${keyName} · ${bars.length} compases</p></div>
        <button class="btn primary lg" id="sPlay">${band.playing ? '■ Parar' : '▶ Tocar la canción'}</button></div>
      <h2 class="list-head">Forma</h2>
      <div class="segmented song-form"><button data-loop="" class="${loop === null ? 'on' : ''}">Toda</button>${secs.map((x) => `<button data-loop="${x.si}" class="${loop === x.si ? 'on' : ''}">${esc(x.sec)}${x.rep > 1 ? ` ×${x.rep}` : ''}</button>`).join('')}</div>
      <div class="song-sheet" id="sheet">${secs.map((x) => { const bs = bars.filter((b) => b.si === x.si && b.rep === 0); return `<div class="sheet-sec ${loop === x.si ? 'loop' : ''}" data-si="${x.si}"><span class="eyebrow">${esc(x.sec)}${x.rep > 1 ? ` ×${x.rep}` : ''}</span><div class="sheet-bars">${bs.map((b, k) => `<span data-bar="${bars.indexOf(b)}">${esc(b.label)}</span>`).join('')}</div></div>`; }).join('')}</div>
      <div class="row song-ctl"><span class="eyebrow">Tono</span><button class="btn sm" id="tDown">−</button><b>${keyName}</b><button class="btn sm" id="tUp">+</button>
        <label class="wx-lbl">Tempo <input type="range" id="sBpm" min="50" max="160" value="${bpm}"> <b id="sBpmV">${bpm}</b></label></div>
      <details class="disclosure" open><summary>Guitarra: acordes y rasgueo <small>${uniq.length}</small></summary><div>
        <p>${esc(S.guitar)}</p>
        <div class="diagrams">${uniq.map((b) => { const sh = chordShapes(b.root, b.q)[0]; return sh ? `<button class="cd-btn" data-strum="${b.label}">${chordDiagram(sh, b.label)}</button>` : ''; }).join('')}</div></div></details>
      <details class="disclosure"><summary>Piano: voicings y patrón</summary><div>
        <p>${esc(S.piano)}</p>
        <div class="inv-grid">${uniq.map((b) => { const ms = voicing(b); return `<div class="inv"><div class="inv-h"><b>${esc(b.label)}</b><button class="btn sm" data-pchord="${ms.join(',')}">▶</button></div>${keyboard({ from: 36, octaves: 4, marks: Object.fromEntries(ms.map((m, i) => [m, { kind: i === 0 ? 'root' : 'tone', label: '' }])) })}</div>`; }).join('')}</div></div></details>
    </section>`;
    bind(bars);
  };
  const voicing = (b) => { const ns = chordNotes(b.root, b.q).map(pc); const bass = 36 + ((pc(b.bass || b.root) - 0 + 12) % 12); const rh = []; let m = 59; ns.forEach((p) => { while (m % 12 !== p) m++; rh.push(m); }); return [bass, ...rh]; };
  const bind = (bars) => {
    const $ = (q) => view.querySelector(q);
    const play = () => {
      const list = loop === null ? bars : bars.filter((b) => b.si === loop);
      band.custom = list.map((b) => ({ root: b.root, q: b.q, label: b.label }));
      band.bpm = bpm; t0 = Date.now(); band.start();
      band.onBar = (i) => {
        if (!view.querySelector('.song')) return stop();
        const idx = bars.indexOf(list[i]);
        const first = bars.findIndex((b) => b.si === list[i].si); const len = bars.filter((b) => b.si === list[i].si && b.rep === 0).length;
        const show = first + ((idx - first) % len);
        view.querySelectorAll('[data-bar]').forEach((el) => el.classList.toggle('cur', +el.dataset.bar === show));
        view.querySelectorAll('.sheet-sec').forEach((el) => el.classList.toggle('now', +el.dataset.si === list[i].si));
        if (loop === null && i === list.length - 1) setTimeout(() => { stop(); render(); }, (4 * 60 / bpm) * 1000);
      };
    };
    $('#sPlay').onclick = () => { if (band.playing) { stop(); render(); } else { play(); $('#sPlay').textContent = '■ Parar'; } };
    view.querySelectorAll('[data-loop]').forEach((b) => (b.onclick = () => { const was = band.playing; stop(); loop = b.dataset.loop === '' ? null : +b.dataset.loop; render(); if (was) { play(); view.querySelector('#sPlay').textContent = '■ Parar'; } }));
    const setShift = (d) => { const was = band.playing; stop(); shift = (shift + d + 12) % 12; if (shift > 6) shift -= 12; state.songs[S.id] = { ...(state.songs[S.id] || {}), shift }; save(); render(); if (was) { play(); view.querySelector('#sPlay').textContent = '■ Parar'; } };
    $('#tDown').onclick = () => setShift(-1); $('#tUp').onclick = () => setShift(1);
    $('#sBpm').oninput = (e) => { bpm = +e.target.value; band.bpm = bpm; $('#sBpmV').textContent = bpm; };
    view.querySelectorAll('[data-pchord]').forEach((b) => (b.onclick = () => playMidi(b.dataset.pchord.split(',').map(Number), { dur: 1.6 })));
    view.querySelectorAll('[data-strum]').forEach((b) => (b.onclick = () => { const B = bars.find((x) => x.label === b.dataset.strum); playMidi(voicing(B), { gap: 0.04, dur: 1.6 }); }));
  };
  render();
  return () => stop();
}

function listView(view) {
  view.innerHTML = `<section class="band songs">
    <nav class="segmented subnav"><a href="#jam" class="">Bases</a><a href="#canciones" class="on">Canciones</a></nav>
    <h1>Canciones</h1>
    <p class="lead">Canciones completas compuestas para la app: forma, acordes por compás, cómo tocarlas en guitarra y piano, y una base que las toca enteras. Podés cambiar el tono y el tempo.</p>
    <ol class="lessons">${SONGS.map((S, i) => { const { bars, keyName } = songBars(S, state.songs?.[S.id]?.shift || 0); return `<li><a class="lesson" href="#canciones-${S.id}"><span class="num">${String(i + 1).padStart(2, '0')}</span><span class="lt"><b>${esc(S.title)}</b></span><span class="lv">${esc(S.genre)} · ${keyName} · ${bars.length} comp.</span><span class="go">→</span></a></li>`; }).join('')}</ol>
  </section>`;
}
