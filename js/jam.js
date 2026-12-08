// Sala de práctica: backing tracks generados en vivo (batería, bajo y acordes) + pedalera para la guitarra.
import { N, name, pc, pcName, IV, CHORDS, SCALES, transpose, chordNotes, scaleNotes, chordName } from './music.js';
import { audioCtx, mic } from './audio.js';
import { markDaily } from './store.js';
import { recordLap, playExample, takes, canRecord } from './record.js';
import { fretboard, marksForPcs, esc } from './ui.js';

// Estilos: progresión en grados [intervalo desde tónica, calidad, compases], feel, bpm, escalas sugeridas
export const STYLES = {
  slowblues: { name: 'Blues lento', artist: 'B.B. King', feel: 'triplet', bpm: 58, minor: false,
    prog: [['P1', 'dom7', 1], ['P4', 'dom7', 1], ['P1', 'dom7', 2], ['P4', 'dom7', 2], ['P1', 'dom7', 2], ['P5', 'dom7', 1], ['P4', 'dom7', 1], ['P1', 'dom7', 1], ['P5', 'dom7', 1]],
    scales: [['pentMinor', 'Pentatónica menor: lo básico'], ['pentMajor', 'Pentatónica mayor: el sonido dulce de B.B.'], ['blues', 'Blues: con la ♭5'], ['mixolydian', 'Mixolidio: mezcla de ambas']],
    tip: 'Pocas notas, mucho vibrato, dejá espacio. Pregunta (2 compases) y respuesta (2 compases).' },
  shuffle: { name: 'Blues shuffle', artist: 'Clapton / Mayer', feel: 'shuffle', bpm: 104, minor: false,
    prog: [['P1', 'dom7', 4], ['P4', 'dom7', 2], ['P1', 'dom7', 2], ['P5', 'dom7', 1], ['P4', 'dom7', 1], ['P1', 'dom7', 1], ['P5', 'dom7', 1]],
    scales: [['pentMinor', 'Pentatónica menor'], ['blues', 'Blues'], ['pentMajor', 'Pentatónica mayor (sobre el I)']],
    tip: 'Mezclá menor y mayor: pentatónica menor sobre IV y V, mayor sobre el I.' },
  gilmour: { name: 'Balada menor espaciosa', artist: 'Gilmour', feel: 'straight', bpm: 66, minor: true,
    prog: [['P1', 'min', 2], ['m6', 'maj', 2], ['m3', 'maj', 2], ['m7', 'maj', 2]],
    scales: [['pentMinor', 'Pentatónica menor'], ['aeolian', 'Menor natural (eólico)'], ['dorian', 'Dórico para más luz']],
    tip: 'Bends lentos y largos, notas sostenidas, silencio entre frases. Probá con delay largo y reverb.' },
  edge: { name: 'Rock con delay', artist: 'The Edge', feel: 'eighths', bpm: 124, minor: false,
    prog: [['P1', 'sus2', 2], ['P5', 'sus4', 2], ['M6', 'min', 2], ['P4', 'maj', 2]],
    scales: [['major', 'Escala mayor'], ['pentMajor', 'Pentatónica mayor']],
    tip: 'Activá el delay en corchea con puntillo y tocá corcheas simples en 2–3 cuerdas, dejando sonar las agudas al aire.' },
  zeppelin: { name: 'Riff rock en un acorde', artist: 'Jimmy Page', feel: 'straight', bpm: 92, minor: false,
    prog: [['P1', 'dom7', 4], ['P1', 'dom7', 2], ['m7', 'maj', 1], ['P4', 'maj', 1]],
    scales: [['pentMinor', 'Pentatónica menor'], ['blues', 'Blues'], ['mixolydian', 'Mixolidio']],
    tip: 'Armá un riff de 1 compás con la pentatónica menor en las cuerdas graves y repetilo. Después solá encima.' },
  neosoul: { name: 'Groove suave maj7', artist: 'John Mayer', feel: 'shuffle', bpm: 76, minor: false,
    prog: [['P1', 'maj7', 2], ['P4', 'maj7', 2], ['M6', 'm7', 2], ['M2', 'm7', 1], ['P5', 'dom7', 1]],
    scales: [['pentMajor', 'Pentatónica mayor'], ['major', 'Escala mayor'], ['pentMinor', 'Pentatónica menor de la relativa']],
    tip: 'Dobles cuerdas (3ª y 6ª), hammer-ons y adornos dentro de los acordes, estilo Hendrix suave.' },
  dorian: { name: 'Funk dórico (vamp)', artist: 'Santana / funk', feel: 'eighths', bpm: 100, minor: true,
    prog: [['P1', 'm7', 2], ['P4', 'dom7', 2]],
    scales: [['dorian', 'Dórico'], ['pentMinor', 'Pentatónica menor']],
    tip: 'Apoyate en la 6ª mayor (nota característica) cuando suena el IV7.' },
  pop: { name: 'Pop I–V–vi–IV', artist: 'pop / rock nacional', feel: 'eighths', bpm: 96, minor: false,
    prog: [['P1', 'maj', 1], ['P5', 'maj', 1], ['M6', 'min', 1], ['P4', 'maj', 1]],
    scales: [['major', 'Escala mayor'], ['pentMajor', 'Pentatónica mayor']],
    tip: 'Buscá las notas del acorde que suena en el primer tiempo de cada compás.' },
  cine: { name: 'Épica de cine', artist: 'bandas sonoras', feel: 'straight', bpm: 72, minor: true,
    prog: [['P1', 'min', 1], ['m6', 'maj', 1], ['m3', 'maj', 1], ['m7', 'maj', 1]],
    scales: [['aeolian', 'Menor natural'], ['pentMinor', 'Pentatónica menor']],
    tip: 'Melodías de notas largas; subí una octava en la segunda vuelta.' },
};
const MAJ_KEYS = ['C', 'G', 'D', 'A', 'E', 'F', 'Bb', 'Eb'];
const MIN_KEYS = ['A', 'E', 'B', 'D', 'G', 'C', 'F#'];

// ---------- Instrumentos sintetizados ----------
let noiseBuf = null;
function noise(c) {
  if (noiseBuf) return noiseBuf;
  noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return noiseBuf;
}
function kick(c, out, t) {
  const o = c.createOscillator(), g = c.createGain();
  o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
  g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
  o.connect(g).connect(out); o.start(t); o.stop(t + 0.4);
}
function snare(c, out, t, v = 0.5) {
  const n = c.createBufferSource(); n.buffer = noise(c);
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = 0.8;
  const g = c.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
  n.connect(f).connect(g).connect(out); n.start(t); n.stop(t + 0.2);
  const o = c.createOscillator(), og = c.createGain(); o.frequency.value = 190; og.gain.setValueAtTime(v * 0.5, t); og.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
  o.connect(og).connect(out); o.start(t); o.stop(t + 0.1);
}
function hat(c, out, t, v = 0.12, open = false) {
  const n = c.createBufferSource(); n.buffer = noise(c);
  const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7000;
  const g = c.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + (open ? 0.25 : 0.05));
  n.connect(f).connect(g).connect(out); n.start(t); n.stop(t + 0.3);
}
function bass(c, out, t, midi, dur) {
  const f = 440 * Math.pow(2, (midi - 69) / 12);
  const o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter();
  o.type = 'triangle'; o2.type = 'sine'; o.frequency.value = f; o2.frequency.value = f / 2;
  lp.type = 'lowpass'; lp.frequency.value = 900;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.42, t + 0.01); g.gain.exponentialRampToValueAtTime(0.08, t + dur * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(lp); o2.connect(lp); lp.connect(g).connect(out);
  o.start(t); o2.start(t); o.stop(t + dur + 0.02); o2.stop(t + dur + 0.02);
}
function keys(c, out, t, midis, dur, v = 0.07) {
  midis.forEach((m) => {
    const f = 440 * Math.pow(2, (m - 69) / 12);
    [[1, 'sine', 1], [2, 'sine', 0.35], [3, 'triangle', 0.12]].forEach(([mul, type, a]) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = type; o.frequency.value = f * mul;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v * a, t + 0.02); g.gain.setValueAtTime(v * a, t + dur * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.02);
    });
  });
}

// ---------- Motor ----------
export class Band {
  constructor() { this.playing = false; this.style = 'slowblues'; this.key = 'A'; this.bpm = 58; this.vol = 0.8; this.onBar = null; }
  chords() {
    if (this.custom) return this.custom;
    const S = STYLES[this.style];
    const k = N(this.key);
    const list = [];
    S.prog.forEach(([iv, q, bars]) => { for (let b = 0; b < bars; b++) list.push({ root: transpose(k, iv), q, label: chordName(transpose(k, iv), q) }); });
    return list;
  }
  start() {
    const c = audioCtx();
    this.out = c.createGain(); this.out.gain.value = this.vol; this.out.connect(c.destination);
    this.playing = true; this.bar = 0; this.step = 0; this.t0 = Date.now();
    this.next = c.currentTime + 0.1;
    this.timer = setInterval(() => this.schedule(), 25);
  }
  stop() { if (this.playing && this.t0) markDaily('play', (Date.now() - this.t0) / 1000); this.t0 = 0; this.playing = false; clearInterval(this.timer); try { this.out.gain.setTargetAtTime(0, audioCtx().currentTime, 0.05); } catch {} }
  setVol(v) { this.vol = v; if (this.out) this.out.gain.value = v; }
  schedule() {
    const c = audioCtx();
    const S = this.spec || STYLES[this.style];
    const sub = S.feel === 'triplet' || S.feel === 'shuffle' ? 3 : 2; // subdivisiones por pulso
    const stepDur = 60 / this.bpm / sub;
    while (this.next < c.currentTime + 0.15) {
      const chords = this.chords();
      const per = 4 * sub;
      const ch = chords[this.bar % chords.length];
      const s = this.step;
      const beat = Math.floor(s / sub), within = s % sub;
      const t = this.next;
      if (s === 0 && this.onBar) { const bar = this.bar, d = Math.max(0, (t - c.currentTime) * 1000); setTimeout(() => this.onBar?.(bar % chords.length, chords), d); }
      // batería
      const swingHit = sub === 3 ? within !== 1 : true;
      if (within === 0 && (beat === 0 || beat === 2)) kick(c, this.out, t);
      if (S.feel === 'eighths' && beat === 2 && within === 1) kick(c, this.out, t);
      if (within === 0 && (beat === 1 || beat === 3)) snare(c, this.out, t, S.feel === 'triplet' ? 0.35 : 0.5);
      if (S.feel === 'triplet') hat(c, this.out, t, within === 0 ? 0.1 : 0.06);
      else if (swingHit) hat(c, this.out, t, within === 0 ? 0.12 : 0.07);
      // bajo
      const r = 36 + ((pc(ch.root) - 0 + 12) % 12); const root = r < 40 ? r + 12 : r;
      const third = root + IV[CHORDS[ch.q].iv[1]][1], fifth = root + 7, sixth = root + 9, b7 = root + 10;
      if (S.feel === 'shuffle' || S.feel === 'triplet') {
        if (within !== 1) { const walk = [root, root, third === root + 4 ? root + 4 : fifth, fifth, sixth, sixth, b7, sixth][beat * 2 + (within ? 1 : 0)]; if (S.feel === 'triplet' && within === 2) {} else bass(c, this.out, t, walk, stepDur * (within ? 1 : 2) * 0.95); }
      } else if (S.feel === 'eighths') bass(c, this.out, t, within === 0 && beat === 3 ? fifth : root, stepDur * 0.9);
      else if (within === 0 && (beat === 0 || beat === 2)) bass(c, this.out, t, beat === 2 && S.minor ? fifth : root, stepDur * sub * 1.9);
      // acordes
      const base = 55 + ((pc(ch.root) - 7 + 12) % 12);
      const voic = CHORDS[ch.q].iv.map((k) => base + IV[k][1]);
      if (S.feel === 'straight' && s === 0) keys(c, this.out, t, voic, stepDur * per * 0.98, 0.06);
      else if (S.feel === 'triplet' && within === 0) keys(c, this.out, t, voic, stepDur * 2.6, 0.05);
      else if (S.feel === 'shuffle' && (beat === 1 || beat === 3) && within === 0) keys(c, this.out, t, voic, stepDur * 2, 0.07);
      else if (S.feel === 'eighths' && within === 0 && beat % 2 === 0) keys(c, this.out, t, voic, stepDur * 3.6, 0.06);
      // avanzar
      this.next += stepDur;
      this.step++;
      if (this.step >= per) { this.step = 0; this.bar++; }
    }
  }
}

// ---------- Pedalera para la guitarra (entrada del micrófono / placa) ----------
function impulse(c, secs = 2.2) {
  const len = c.sampleRate * secs, b = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
  return b;
}
function curve(k) { const n = 1024, a = new Float32Array(n); for (let i = 0; i < n; i++) { const x = (i / n) * 2 - 1; a[i] = ((1 + k) * x) / (1 + k * Math.abs(x)); } return a; }
export class Pedals {
  constructor() { this.on = false; this.drive = 0; this.delayMix = 0.35; this.feedback = 0.35; this.div = 0.75; this.revMix = 0.25; this.bpm = 120; }
  build() {
    const c = audioCtx();
    this.in = c.createGain();
    this.shaper = c.createWaveShaper(); this.shaper.oversample = '4x';
    this.tone = c.createBiquadFilter(); this.tone.type = 'lowpass'; this.tone.frequency.value = 5200;
    this.post = c.createGain();
    this.dl = c.createDelay(2); this.fb = c.createGain(); this.wet = c.createGain();
    this.rev = c.createConvolver(); this.rev.buffer = impulse(c); this.revG = c.createGain();
    this.master = c.createGain();
    this.in.connect(this.shaper).connect(this.tone).connect(this.post);
    this.post.connect(this.master);
    this.post.connect(this.dl); this.dl.connect(this.fb).connect(this.dl); this.dl.connect(this.wet).connect(this.master);
    this.post.connect(this.rev); this.rev.connect(this.revG).connect(this.master);
    this.master.connect(c.destination);
    this.update();
  }
  update() {
    if (!this.in) return;
    this.shaper.curve = curve(this.drive * 60);
    this.post.gain.value = this.drive ? 0.5 / (1 + this.drive) + 0.25 : 1;
    this.dl.delayTime.value = Math.min(1.9, (60 / this.bpm) * this.div);
    this.fb.gain.value = this.feedback; this.wet.gain.value = this.delayMix; this.revG.gain.value = this.revMix;
  }
  async enable() {
    if (!mic.running) await mic.start();
    if (!this.in) this.build();
    mic.src.connect(this.in);
    this.on = true;
  }
  disable() { try { mic.src?.disconnect(this.in); } catch {} this.on = false; }
}

// ---------- Vista ----------
export function jamView(view, preset = {}) {
  const band = new Band();
  const pedals = window.__pedals || (window.__pedals = new Pedals());
  if (preset.style && STYLES[preset.style]) band.style = preset.style;
  band.bpm = STYLES[band.style].bpm;
  band.key = preset.key || (STYLES[band.style].minor ? 'A' : 'A');
  const st = { scale: STYLES[band.style].scales[0][0], chordTones: true, cur: 0 };
  const keysFor = () => (STYLES[band.style].minor ? MIN_KEYS : MAJ_KEYS);
  const degLbl = (root) => (p) => ['R', '♭2', '2', '♭3', '3', '4', '♭5', '5', '♭6', '6', '♭7', '7'][(p - pc(root) + 12) % 12];

  const board = () => {
    const k = N(band.key);
    const sc = scaleNotes(k, st.scale).map(pc);
    const ch = band.chords()[st.cur];
    const ct = ch ? chordNotes(ch.root, ch.q).map(pc) : [];
    const marks = marksForPcs(sc, pc(k), degLbl(k));
    if (st.chordTones) marks.forEach((m) => { const tun = [64, 59, 55, 50, 45, 40]; const p = (tun[m.s - 1] + m.f) % 12; if (ct.includes(p) && m.kind !== 'root') m.kind = 'hit'; });
    if (st.chordTones) { const tun = [64, 59, 55, 50, 45, 40]; for (let s = 1; s <= 6; s++) for (let f = 0; f <= 15; f++) { const p = (tun[s - 1] + f) % 12; if (ct.includes(p) && !sc.includes(p)) marks.push({ s, f, label: degLbl(k)(p), kind: 'hit' }); } }
    return fretboard(marks);
  };
  const chips = () => band.chords().map((c, i) => `<span class="${i === st.cur && band.playing ? 'cur' : ''}"><small>${i + 1}</small>${esc(c.label)}</span>`).join('');

  let recJob = null, exStop = null, player = null;
  const report = (r) => !r ? '' : !r.n ? `<div class="fb bad">${r.msg}</div>` : `<div class="fb ${r.scale >= 80 && r.target >= 50 ? 'ok' : 'mid'}"><b>${r.n} notas</b><span>${r.scale}% dentro de la escala · ${r.target}% de los compases empezaron con una nota del acorde · ${r.silent ? `dejaste espacio en ${r.silent} de ${r.bars} compases` : 'no dejaste ningún compás de silencio: probá respirar más'}.</span></div>`;
  const recCard = () => `<h3>Grabarte y compararte</h3>
    <p class="hint-txt">Escuchá el solo de ejemplo, grabate una vuelta (${band.chords().length} compases) sobre la misma base y compará. <b>Usá auriculares</b> para que el micrófono escuche solo tu guitarra.</p>
    ${canRecord() ? `<div class="row"><button class="btn" id="rEx">${exStop ? '■ Parar ejemplo' : '▶ Escuchar ejemplo'}</button><button class="btn ${recJob ? 'on' : ''}" id="rRec">${recJob ? '■ Cancelar' : '● Grabar una vuelta'}</button><span class="hint-txt" id="rStatus">${recJob ? 'Grabando…' : ''}</span></div>` : '<p class="fb bad">Este navegador no permite grabar audio.</p>'}
    ${takes.length ? `<ol class="takes">${takes.map((t, i) => `<li><div class="take-row"><b>Toma ${t.n}</b><small>${esc(STYLES[t.style]?.name || '')} · ${name(N(t.key))} · ${t.bpm} bpm</small><button class="btn sm" data-take="${i}">▶ Escuchar</button><a class="btn ghost sm" href="${t.url}" download="musica-lab-toma-${t.n}.${t.ext}">Guardar</a></div>${report(t.report)}</li>`).join('')}</ol>` : ''}`;
  const syncBand = () => { band.scaleSet = [st.scale, ...STYLES[band.style].scales.map((x) => x[0])]; band.feel = STYLES[band.style].feel; };
  const reRec = () => { const el = view.querySelector('#rec'); if (el) { el.innerHTML = recCard(); bindRec(); } const jp = view.querySelector('#jPlay'); if (jp) jp.textContent = band.playing ? '■ Parar' : '▶ Tocar base'; };
  const bindRec = () => {
    const $ = (q) => view.querySelector(q);
    const ex = $('#rEx'); if (ex) ex.onclick = () => { if (exStop) { exStop(); exStop = null; } else { syncBand(); exStop = playExample(band, () => { exStop = null; reRec(); }); } reRec(); };
    const rr = $('#rRec'); if (rr) rr.onclick = async () => {
      if (recJob) { recJob.cancel(); recJob = null; return reRec(); }
      if (exStop) { exStop(); exStop = null; }
      try { syncBand(); recJob = await recordLap(band, { onBar: (i, n) => { const s = $('#rStatus'); if (s) s.textContent = `Grabando · compás ${i + 1} de ${n}`; }, onDone: () => { recJob = null; reRec(); } }); reRec(); }
      catch (err) { recJob = null; alertBox(err.message || 'No pude usar el micrófono.'); reRec(); }
    };
    view.querySelectorAll('[data-take]').forEach((b) => (b.onclick = () => {
      const t = takes[+b.dataset.take];
      if (player && !player.paused) { player.pause(); if (player.src === t.url) return (b.textContent = '▶ Escuchar'); }
      view.querySelectorAll('[data-take]').forEach((x) => (x.textContent = '▶ Escuchar'));
      player = new Audio(t.url); player.play(); b.textContent = '■ Parar'; player.onended = () => (b.textContent = '▶ Escuchar');
    }));
  };
  const render = () => {
    const S = STYLES[band.style];
    view.innerHTML = `<section class="band jam">
      <nav class="segmented subnav"><a href="#jam" class="on">Bases</a><a href="#canciones" class="">Canciones</a></nav>
      <h1>Bases para tocar</h1>
      <p class="lead">Bases generadas por la app en cualquier tono y tempo, sin derechos de autor. Elegí un estilo, poné play y improvisá: el mástil te marca la escala y las notas del acorde que suena.</p>
      <div class="jam-styles">${Object.entries(STYLES).map(([k, s]) => `<button data-style="${k}" class="${k === band.style ? 'on' : ''}"><b>${s.name}</b><small>${s.artist}</small></button>`).join('')}</div>
      <div class="card jam-main">
        <div class="wx-row">Tono: ${keysFor().map((k) => `<button data-key="${k}" class="${k === band.key ? 'on' : ''}">${name(N(k))}${S.minor ? 'm' : ''}</button>`).join('')}</div>
        <div class="row"><button class="btn primary big" id="jPlay">${band.playing ? '■ Parar' : '▶ Tocar base'}</button>
          <label class="wx-lbl">Tempo <input type="range" id="jBpm" min="40" max="160" value="${band.bpm}"> <b id="jBpmV">${band.bpm}</b></label>
          <label class="wx-lbl">Volumen <input type="range" id="jVol" min="0" max="1" step="0.05" value="${band.vol}"></label></div>
        <div class="jam-chart" id="jChart">${chips()}</div>
        <p class="hint-txt">${esc(S.tip)}</p>
        <div class="wx-row">${S.scales.map(([t, l]) => `<button data-scale="${t}" class="${t === st.scale ? 'on' : ''}">${l}</button>`).join('')}
          <label class="wx-chk"><input type="checkbox" id="jCT" ${st.chordTones ? 'checked' : ''}> Notas del acorde actual</label></div>
        <div id="jBoard">${board()}</div>
        <p class="hint-txt"><b>R</b> = tónica · en <b style="color:var(--c-piano)">verde</b>: notas del acorde que está sonando (apuntá a esas en el tiempo 1).</p>
      </div>
      <div class="card rec" id="rec">${recCard()}</div>
      <details class="disclosure pedals-d"><summary>Efectos para tu guitarra (pedalera)</summary><div class="card pedals">
        <p class="hint-txt">Pasa tu guitarra (placa de sonido o micrófono) por efectos de la app. <b>Usá auriculares</b> para evitar acoples. Ideal para el sonido de The Edge (delay en corchea con puntillo) y Gilmour (delay largo + reverb).</p>
        <div class="row"><button class="btn ${pedals.on ? 'primary' : ''}" id="pOn">${pedals.on ? 'Efectos activos ✓' : 'Activar efectos'}</button>
          <button class="btn" data-preset="edge">Preset The Edge</button><button class="btn" data-preset="gilmour">Preset Gilmour</button><button class="btn" data-preset="page">Preset Page (crunch)</button><button class="btn" data-preset="clean">Limpio</button></div>
        <div class="pedal-grid">
          <label>Distorsión <input type="range" data-p="drive" min="0" max="1" step="0.05" value="${pedals.drive}"></label>
          <label>Delay: mezcla <input type="range" data-p="delayMix" min="0" max="0.9" step="0.05" value="${pedals.delayMix}"></label>
          <label>Delay: repeticiones <input type="range" data-p="feedback" min="0" max="0.85" step="0.05" value="${pedals.feedback}"></label>
          <label>Delay: tiempo <select data-p="div"><option value="1" ${pedals.div === 1 ? 'selected' : ''}>Negra</option><option value="0.75" ${pedals.div === 0.75 ? 'selected' : ''}>Corchea con puntillo</option><option value="0.5" ${pedals.div === 0.5 ? 'selected' : ''}>Corchea</option><option value="1.5" ${pedals.div === 1.5 ? 'selected' : ''}>Negra con puntillo</option></select></label>
          <label>Reverb <input type="range" data-p="revMix" min="0" max="1" step="0.05" value="${pedals.revMix}"></label>
        </div>
        <p class="hint-txt">El delay se sincroniza con el tempo de la base (${band.bpm} bpm).</p>
      </div></details></section>`;
    bind();
  };

  const bind = () => {
    const $ = (s) => view.querySelector(s);
    bindRec();
    $('#jPlay').onclick = () => { if (band.playing) band.stop(); else band.start(); $('#jPlay').textContent = band.playing ? '■ Parar' : '▶ Tocar base'; };
    $('#jBpm').oninput = (e) => { band.bpm = +e.target.value; $('#jBpmV').textContent = band.bpm; pedals.bpm = band.bpm; pedals.update(); };
    $('#jVol').oninput = (e) => band.setVol(+e.target.value);
    $('#jCT').onchange = (e) => { st.chordTones = e.target.checked; $('#jBoard').innerHTML = board(); };
    view.querySelector('.jam-styles').onclick = (e) => { const b = e.target.closest('[data-style]'); if (!b) return; const was = band.playing; band.stop(); band.style = b.dataset.style; const S = STYLES[band.style]; band.bpm = S.bpm; if (!keysFor().includes(band.key)) band.key = keysFor()[0]; st.scale = S.scales[0][0]; st.cur = 0; render(); if (was) { band.start(); render(); } };
    view.querySelector('.jam-main').addEventListener('click', (e) => {
      const k = e.target.closest('[data-key]'); if (k) { band.key = k.dataset.key; $('#jChart').innerHTML = chips(); $('#jBoard').innerHTML = board(); view.querySelectorAll('[data-key]').forEach((x) => x.classList.toggle('on', x === k)); }
      const s = e.target.closest('[data-scale]'); if (s) { st.scale = s.dataset.scale; $('#jBoard').innerHTML = board(); view.querySelectorAll('[data-scale]').forEach((x) => x.classList.toggle('on', x === s)); }
    });
    $('#pOn').onclick = async () => { try { if (pedals.on) pedals.disable(); else { pedals.bpm = band.bpm; await pedals.enable(); pedals.update(); } } catch (err) { alertBox(err.message); } render(); };
    view.querySelectorAll('[data-p]').forEach((inp) => (inp.oninput = inp.onchange = () => { pedals[inp.dataset.p] = +inp.value; pedals.update(); }));
    view.querySelectorAll('[data-preset]').forEach((b) => (b.onclick = () => {
      const P = { edge: { drive: 0.15, delayMix: 0.5, feedback: 0.4, div: 0.75, revMix: 0.2 }, gilmour: { drive: 0.35, delayMix: 0.35, feedback: 0.45, div: 1.5, revMix: 0.45 }, page: { drive: 0.6, delayMix: 0.1, feedback: 0.15, div: 1, revMix: 0.15 }, clean: { drive: 0, delayMix: 0, feedback: 0.2, div: 0.75, revMix: 0.15 } }[b.dataset.preset];
      Object.assign(pedals, P); pedals.bpm = band.bpm; pedals.update(); render();
    }));
  };
  const alertBox = (m) => { const t = document.createElement('div'); t.className = 'toast'; t.textContent = m; document.body.append(t); setTimeout(() => t.remove(), 4000); };

  band.onBar = (i) => {
    if (!view.querySelector('.jam')) { band.stop(); return; }
    st.cur = i;
    view.querySelectorAll('#jChart span').forEach((s, k) => s.classList.toggle('cur', k === i));
    if (st.chordTones) { const b = view.querySelector('#jBoard'); if (b) b.innerHTML = board(); }
  };
  render();
  return () => { band.stop(); recJob?.cancel(); exStop?.(); player?.pause(); };
}
