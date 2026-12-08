// Vocabulario de licks por artista (frases originales en el estilo de cada guitarrista, no transcripciones).
// Notación: "cuerda-traste:duración(en tiempos)técnicas". Técnicas: b = bend de tono, B = bend de semitono,
// r = bend y release, ~ = vibrato, h = hammer-on, p = pull-off, s = slide. Duración por defecto: 0.5 (corchea).
import { audioCtx } from './audio.js';
import { pcName } from './music.js';
import { tab, STD } from './guitar.js';
import { fretboard, esc } from './ui.js';
import { state, save, markDaily } from './store.js';

const TUN = [64, 59, 55, 50, 45, 40];
export const ARTISTS = {
  bb: { name: 'B.B. King', key: 'A (caja de B.B., traste 10)', bpm: 60, swing: true, style: 'slowblues', tip: 'Pocas notas, bends afinados y vibrato ancho. Dejá espacio entre frases.' },
  cl: { name: 'Clapton', key: 'A menor (caja 1, traste 5)', bpm: 80, swing: true, style: 'shuffle', tip: 'Caja 1 de la pentatónica, bends en la 3ª y 2ª cuerda, tono redondo.' },
  gi: { name: 'Gilmour', key: 'A menor (traste 12)', bpm: 60, swing: false, style: 'gilmour', tip: 'Lento y cantado. Bends largos y bien afinados, notas que respiran.' },
  pg: { name: 'Jimmy Page', key: 'A y E menor', bpm: 100, swing: false, style: 'zeppelin', tip: 'Riffs graves, ráfagas de pull-offs y repeticiones en tresillos.' },
  my: { name: 'John Mayer', key: 'E (pentatónica mayor, traste 9)', bpm: 84, swing: false, style: 'neosoul', tip: 'Pentatónica mayor con la ♭3 de paso, pull-offs limpios y bends cortos.' },
  ed: { name: 'The Edge', key: 'D, A y Em', bpm: 120, swing: false, style: 'edge', tip: 'Corcheas parejas con delay en corchea con puntillo. Púa alternada.' },
};
const RAW = {
  bb: [
    ['Llegada a la tónica', '1-10 2-12 2-10:2~'],
    ['Bend a la 3ª mayor', '2-12:1b 2-10 1-10 2-10:2~'],
    ['Pregunta en la caja', '1-12 1-10 2-12 2-10 3-11:1 2-10:1.5~'],
    ['La 6ª dulce', '1-14:1 1-12 1-10 2-12:1 2-10:2~'],
    ['Bend y vuelta', '1-10:1b 1-10 2-12 2-10:2~'],
    ['Respuesta corta', '2-10 2-12 2-10:2~'],
    ['De la ♭3 a la 3', '2-13h 2-14 1-10 2-12 2-10:2~'],
    ['Golpe en la octava', '1-17:1b~ 1-15 1-12 2-14:1 1-12:1.5'],
    ['Bend al unísono', '2-15:1b 1-12:1~ 1-10 2-12 2-10:1~'],
    ['Final con vibrato largo', '2-12 1-10 2-12 2-10 3-11 3-9 4-12 3-14:2~'],
  ],
  cl: [
    ['Bajada de la caja 1', '1-8 1-5 2-8 2-5 3-7 3-5 4-7:1~'],
    ['Bend en la 3ª', '3-7:1b 2-5 1-5 2-8:1b 2-5:1~'],
    ['Tresillos de la caja', '1-5:.33 2-8:.33 2-5:.33 1-5:.33 2-8:.33 2-5:.33 3-7:1~'],
    ['Bend y release', '2-8:1r 2-5 3-7:1.5~'],
    ['Escala con la ♭5', '4-5 4-7 3-5 3-6 3-7:1~'],
    ['Salto a la octava', '4-7 3-5 3-7 2-5 1-5:1~'],
    ['Caja extendida', '2-8 2-10 1-8 1-10:1b 1-8 2-10:1~'],
    ['Frase lenta con tono redondo', '3-7:1.5b~ 3-5 4-7:2~'],
    ['Pull-offs en la 1ª y 2ª', '1-8:.25p 1-5:.25 2-8:.25p 2-5:.25 1-8:.25p 1-5:.25 2-8:.25p 2-5:.25 3-7:1~'],
    ['Final en la tónica grave', '3-5 4-7 4-5 5-7 5-5 6-8 6-5:2~'],
  ],
  gi: [
    ['Bend lento al cielo', '2-15:2b~ 2-13 1-12:1.5~'],
    ['Respirar', '3-14:1 2-13:1 1-12:2~'],
    ['Pre-bend y release', '2-15:1r 2-13:1 3-14:2~'],
    ['Frase descendente', '1-15 1-12 2-15 2-13 3-14 3-12 4-14:2~'],
    ['Un solo bend', '3-14:4b~'],
    ['Pregunta en el 12', '1-12:1 1-15:1b 1-12:1 2-13:1~'],
    ['Slide al 17', '1-15s 1-17:1.5~ 1-15 1-12:1.5~'],
    ['Arco del 7', '2-13 1-12 1-15:1b 1-17:1.5~ 1-15 1-12:1.5~'],
    ['Bend a la 6ª (dórico)', '2-17:2b~ 2-15:1 2-13:1~'],
    ['Final en la octava', '4-14 3-12 3-14 2-13 2-15:1b 1-12:2~'],
  ],
  pg: [
    ['Riff grave en A', '6-5 6-8 5-5 5-7 6-8 6-5:1.5'],
    ['Repetición en tresillos', '2-8:.33p 2-5:.33 3-7:.33 2-8:.33p 2-5:.33 3-7:.33 2-8:.33p 2-5:.33 3-7:.33 1-5:1~'],
    ['Bend repetido', '2-8 3-7b 2-8 3-7b 2-8 3-7b 1-5:1~'],
    ['Riff con la ♭5', '5-5 5-6 5-7 6-5 6-8 5-5:1.5'],
    ['Ráfaga descendente', '1-8:.25 1-5:.25 2-8:.25 2-5:.25 3-7:.25 3-5:.25 4-7:.25 4-5:.25 5-7:1'],
    ['Pull-offs al aire (E)', '1-3:.25p 1-0:.25 2-3:.25p 2-0:.25 3-2:.25p 3-0:.25 4-2 6-0:1'],
    ['Riff sobre la 5ª al aire', '5-0 5-0 4-2 4-0 5-3 5-0:1.5'],
    ['Bend en la 2ª', '2-8:1b 1-5 2-8 2-5 3-7:1.5~'],
    ['Escalera de la caja', '4-5 4-7 3-5 3-7 2-5 2-8 1-5 1-8:1b~'],
    ['Cierre en la 6ª', '3-5 4-7 4-5 5-7 5-5 6-7 6-5:2'],
  ],
  my: [
    ['Pentatónica mayor en E', '3-9 2-9 1-9 2-9 3-9 3-11:1.5~'],
    ['Del 3 a la tónica', '2-9 3-11 3-9:1.5~'],
    ['Bend al 3', '3-11:1b 2-9 2-12 1-12:1.5~'],
    ['Pull-offs de la caja', '1-12:.25p 1-9:.25 2-12:.25p 2-9:.25 3-11:.25p 3-9:.25 4-11:1~'],
    ['Escalón cromático', '2-9 2-10 2-12:1 1-12:1.5~'],
    ['La ♭3 que sube a la 3', '3-9 2-8:.25h 2-9:.75 1-9 1-12:1.5~'],
    ['Arpegio de E', '4-9 3-9 2-9 1-12:1.5~'],
    ['Bend en la 2ª', '2-12:1b 1-12 2-12 2-9:1.5~'],
    ['Bends cortos', '3-11b 3-11b 2-9 3-9:1.5~'],
    ['Cierre suave', '1-9 2-12 2-9 3-11 3-9 4-11 4-9:2~'],
  ],
  ed: [
    ['Arpegio en corcheas (D)', '3-2 2-3 1-2 2-3 3-2 2-3 1-2 2-3'],
    ['D con la 4ª al aire', '4-0 3-2 2-3 1-2 2-3 3-2 4-0 3-2'],
    ['Ostinato en A', '3-14 2-14 1-12 2-14 3-14 2-14 1-12 2-14'],
    ['Bm abierto', '4-9 3-11 2-12 1-14 2-12 3-11 4-9 3-11'],
    ['G con 9ª', '4-5 3-7 2-10 3-7 4-5 3-7 2-10 3-7'],
    ['Pulso en una nota', '2-3 2-3 2-3 2-3 2-3 2-3 1-2 2-3'],
    ['Escala en la 1ª y 2ª', '2-3 2-5 1-2 1-3 1-5 1-3 1-2 2-5'],
    ['Armónicos del 12', '3-12:1 2-12:1 1-12:1 2-12:1'],
    ['Bajo y melodía', '5-0 2-3 1-2 2-3 5-0 2-3 1-5 2-3'],
    ['Arpegio de Em', '4-2 3-0 2-0 1-0 2-0 3-0 4-2 3-0'],
  ],
};
const parse = (str) => str.split(' ').map((tok) => {
  const [, s, f, d, t] = tok.match(/^(\d)-(\d+)(?::([\d.]+))?([bBr~hps]*)$/);
  const tech = t || ''; const m = TUN[+s - 1] + +f;
  const bend = tech.includes('b') ? 2 : tech.includes('B') ? 1 : tech.includes('r') ? 2 : 0;
  return { s: +s, f: +f, d: d ? +d : 0.5, tech, m, to: m + bend };
});
export const LICKBOOK = Object.fromEntries(Object.entries(RAW).map(([a, list]) => [a, list.map(([nm, str], i) => ({ id: `${a}${i + 1}`, artist: a, name: nm, notes: parse(str) }))]));
export const ALL_LICKS = Object.values(LICKBOOK).flat();

// Síntesis tipo guitarra eléctrica con bend y vibrato.
function pluck(c, out, m, t, dur, { to = m, release = false, vib = false } = {}) {
  const hz = (x) => 440 * Math.pow(2, (x - 69) / 12);
  const o = c.createOscillator(), o2 = c.createOscillator(), lp = c.createBiquadFilter(), g = c.createGain();
  o.type = 'sawtooth'; o2.type = 'triangle';
  lp.type = 'lowpass'; lp.frequency.setValueAtTime(3200, t); lp.frequency.exponentialRampToValueAtTime(900, t + Math.max(0.2, dur));
  const start = release ? to : m;
  [o, o2].forEach((x) => { x.frequency.setValueAtTime(hz(start), t); });
  if (to !== m) {
    const tb = Math.min(0.25, dur * 0.4);
    [o, o2].forEach((x) => { if (release) { x.frequency.setValueAtTime(hz(to), t + dur * 0.45); x.frequency.linearRampToValueAtTime(hz(m), t + dur * 0.45 + tb); } else x.frequency.linearRampToValueAtTime(hz(to), t + tb); });
  }
  if (vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 5.5; lg.gain.value = 28; l.connect(lg); lg.connect(o.detune); lg.connect(o2.detune); l.start(t + Math.min(0.25, dur * 0.3)); l.stop(t + dur + 0.1); }
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.008); g.gain.exponentialRampToValueAtTime(0.06, t + Math.min(0.3, dur)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.08);
  o.connect(lp); o2.connect(lp); lp.connect(g).connect(out);
  o.start(t); o2.start(t); o.stop(t + dur + 0.12); o2.stop(t + dur + 0.12);
}
// Toca un lick. speed = 0.5…1. onNote(i) para resaltar. Devuelve stop().
export function playLick(L, { bpm, speed = 1, swing = false, onNote, onEnd, loop = false } = {}) {
  const c = audioCtx(); const out = c.createGain(); out.connect(c.destination);
  const beat = 60 / ((bpm || ARTISTS[L.artist]?.bpm || 80) * speed);
  let timers = [], stopped = false;
  const once = () => {
    let t = c.currentTime + 0.08, acc = 0;
    L.notes.forEach((n, i) => {
      const d = n.d === 0.5 && swing ? ((acc % 1) < 0.01 ? 2 / 3 : 1 / 3) : n.d;
      pluck(c, out, n.m, t, d * beat * 0.98, { to: n.to, release: n.tech.includes('r'), vib: n.tech.includes('~') });
      const ms = (t - c.currentTime) * 1000; timers.push(setTimeout(() => !stopped && onNote?.(i), ms));
      t += d * beat; acc += n.d;
    });
    const end = (t - c.currentTime) * 1000 + 150;
    timers.push(setTimeout(() => { if (stopped) return; if (loop) once(); else onEnd?.(); }, end));
  };
  once();
  return () => { stopped = true; timers.forEach(clearTimeout); try { out.gain.setTargetAtTime(0, c.currentTime, 0.03); } catch {} };
}
const noteLbl = (n) => pcName(n.to);
const fretTxt = (n) => `${n.f}${n.tech.replace(/[~]/g, '~')}`;

// ---------- Vista de licks ----------
export function licksView(view, preset = {}) {
  state.licks = state.licks || {};
  let artist = preset.artist && LICKBOOK[preset.artist] ? preset.artist : (state.settings.lickArtist || 'bb');
  let cur = 0, speed = state.settings.lickSpeed || 0.75, loop = false, stop = null, t0 = 0;
  const halt = () => { if (stop) { stop(); stop = null; if (t0) markDaily('play', (Date.now() - t0) / 1000); t0 = 0; } };
  const known = (a) => LICKBOOK[a].filter((l) => state.licks[l.id]).length;
  const render = () => {
    const A = ARTISTS[artist]; const list = LICKBOOK[artist]; const L = list[cur];
    view.innerHTML = `<section class="band licks">
      <a class="back" href="#gimnasio">← Practicar</a>
      <h1>Licks por artista</h1>
      <p class="lead">Diez frases en el estilo de cada guitarrista. Escuchalas lento, tocá la tab y marcala como aprendida.</p>
      <div class="segmented lk-art">${Object.entries(ARTISTS).map(([k, a]) => `<button data-art="${k}" class="${k === artist ? 'on' : ''}">${a.name} <small>${known(k)}/10</small></button>`).join('')}</div>
      <div class="lk-grid">
        <ol class="lessons lk-list">${list.map((l, i) => `<li><a href="#licks-${artist}" class="lesson ${i === cur ? 'next' : ''} ${state.licks[l.id] ? 'done' : ''}" data-i="${i}"><span class="num">${String(i + 1).padStart(2, '0')}</span><span class="lt"><b>${esc(l.name)}</b></span><span class="lv">${state.licks[l.id] ? '✓' : ''}</span><span class="go">→</span></a></li>`).join('')}</ol>
        <div class="card lk-card">
          <div class="screen"><span class="eyebrow">${esc(A.name)} · ${esc(A.key)}</span><h2 class="q-prompt">${esc(L.name)}</h2></div>
          <div id="lkTab">${tab(L.notes.map((n) => ({ s: n.s, f: fretTxt(n) })), { labels: L.notes.map(noteLbl) })}</div>
          <div class="row"><button class="btn primary" id="lkPlay">${stop ? '■ Parar' : '▶ Escuchar'}</button>
            <div class="segmented lk-speed">${[0.5, 0.75, 1].map((v) => `<button data-sp="${v}" class="${v === speed ? 'on' : ''}">${Math.round(v * 100)}%</button>`).join('')}</div>
            <button class="btn ${loop ? 'on' : ''}" id="lkLoop">Repetir</button></div>
          <div id="lkBoard">${fretboard(L.notes.map((n, i) => ({ s: n.s, f: n.f, kind: i === 0 ? 'root' : 'tone', label: String(i + 1) })), { frets: Math.max(15, ...L.notes.map((n) => n.f)) })}</div>
          <p class="hint-txt">${esc(A.tip)} <b>b</b> = bend de un tono · <b>B</b> = medio tono · <b>r</b> = bend y soltar · <b>~</b> = vibrato · <b>h/p</b> = hammer-on / pull-off · <b>s</b> = slide.</p>
          <div class="row"><button class="btn ${state.licks[L.id] ? 'on' : ''}" id="lkKnow">${state.licks[L.id] ? '✓ Aprendido' : 'Marcar como aprendido'}</button><a class="btn ghost" href="#jam-${A.style}">Tocar sobre la base →</a></div>
        </div>
      </div></section>`;
    bind();
  };
  const hi = (i) => { const L = LICKBOOK[artist][cur]; const el = view.querySelector('#lkTab'); if (el) el.innerHTML = tab(L.notes.map((n) => ({ s: n.s, f: fretTxt(n) })), { labels: L.notes.map(noteLbl), active: i }); };
  const bind = () => {
    const $ = (q) => view.querySelector(q);
    view.querySelectorAll('[data-art]').forEach((b) => (b.onclick = () => { halt(); artist = b.dataset.art; cur = 0; state.settings.lickArtist = artist; save(); render(); }));
    view.querySelectorAll('[data-i]').forEach((a) => (a.onclick = (e) => { e.preventDefault(); halt(); cur = +a.dataset.i; render(); }));
    view.querySelectorAll('[data-sp]').forEach((b) => (b.onclick = () => { speed = +b.dataset.sp; state.settings.lickSpeed = speed; save(); const was = !!stop; halt(); render(); if (was) $('#lkPlay').click(); }));
    $('#lkLoop').onclick = () => { loop = !loop; const was = !!stop; halt(); render(); if (was) view.querySelector('#lkPlay').click(); };
    $('#lkPlay').onclick = () => {
      if (stop) { halt(); return render(); }
      const L = LICKBOOK[artist][cur]; t0 = Date.now();
      stop = playLick(L, { speed, swing: ARTISTS[artist].swing, loop, onNote: hi, onEnd: () => { halt(); render(); } });
      $('#lkPlay').textContent = '■ Parar';
    };
    $('#lkKnow').onclick = () => { const L = LICKBOOK[artist][cur]; state.licks[L.id] = !state.licks[L.id]; if (!state.licks[L.id]) delete state.licks[L.id]; save(); render(); };
  };
  render();
  return () => halt();
}
