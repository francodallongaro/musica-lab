// Metrónomo con reloj de Web Audio (preciso aunque la pantalla se trabe).
// Sigue sonando si cambiás de pantalla; se para desde el botón del encabezado.
import { audioCtx } from './audio.js';
import { state, save } from './store.js';

const METERS = { '2/4': [2, 1], '3/4': [3, 1], '4/4': [4, 1], '5/4': [5, 1], '6/8': [6, 2], '7/8': [7, 2], '12/8': [12, 2] };
const SUBS = [['1', 'Negras', 1], ['2', 'Corcheas', 2], ['3', 'Tresillos', 3], ['4', 'Semicorcheas', 4], ['sw', 'Swing', 3]];
const SOUNDS = { click: 'Click', wood: 'Madera', beep: 'Beep', voice: 'Cencerro' };

const def = { bpm: 90, meter: '4/4', sub: '1', accent: true, sound: 'click', vol: 0.8, trainer: false, trStep: 4, trEvery: 4, trMax: 160, gap: false, gapOn: 2, gapOff: 2 };
export const met = {
  cfg: { ...def, ...(state.settings.metro || {}) },
  running: false, timer: null, next: 0, beat: 0, sub: 0, bar: 0, queue: [], listeners: new Set(),
  persist() { state.settings.metro = this.cfg; save(); },
  on(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); },
  emit() { this.listeners.forEach((f) => f()); },
  beats() { return METERS[this.cfg.meter][0]; },
  // en 6/8, 7/8, 12/8 el pulso es la corchea: se acentúan los grupos
  strong(b) { const m = this.cfg.meter; if (b === 0) return 2; if (m === '6/8') return b === 3 ? 1 : 0; if (m === '12/8') return b % 3 === 0 ? 1 : 0; if (m === '7/8') return b === 2 || b === 4 ? 1 : 0; return 0; },
  click(t, level) {
    const c = audioCtx(); const v = this.cfg.vol * [0.35, 0.6, 1][level];
    const g = c.createGain(); g.connect(c.destination);
    const o = c.createOscillator();
    const s = this.cfg.sound;
    if (s === 'wood') { o.type = 'triangle'; o.frequency.value = [900, 1100, 1400][level]; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07); }
    else if (s === 'beep') { o.type = 'sine'; o.frequency.value = [660, 880, 1320][level]; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v * 0.7, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09); }
    else if (s === 'voice') { o.type = 'square'; o.frequency.value = [540, 560, 800][level]; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 800; o.disconnect(); o.connect(bp).connect(g); g.gain.setValueAtTime(v * 0.9, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12); o.start(t); o.stop(t + 0.13); return; }
    else { o.type = 'square'; o.frequency.value = [1800, 2200, 3000][level]; g.gain.setValueAtTime(v * 0.5, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.03); }
    o.connect(g); o.start(t); o.stop(t + 0.15);
  },
  start() {
    if (this.running) return;
    const c = audioCtx(); this.running = true; this.beat = 0; this.sub = 0; this.bar = 0; this.next = c.currentTime + 0.08; this.queue = [];
    this.timer = setInterval(() => this.schedule(), 25); this.schedule(); this.emit();
  },
  stop() { clearInterval(this.timer); this.running = false; this.queue = []; this.emit(); },
  toggle() { this.running ? this.stop() : this.start(); },
  schedule() {
    const c = audioCtx(); const cfg = this.cfg; const subs = cfg.sub === 'sw' ? 3 : +cfg.sub;
    const eighth = METERS[cfg.meter][1] === 2; const beatDur = 60 / cfg.bpm; void eighth;
    while (this.next < c.currentTime + 0.12) {
      const silent = cfg.gap && (this.bar % (cfg.gapOn + cfg.gapOff)) >= cfg.gapOn;
      const isBeat = this.sub === 0;
      const swingSkip = cfg.sub === 'sw' && this.sub === 1; // swing: 1ª y 3ª del tresillo
      const lvl = !isBeat ? 0 : cfg.accent && this.strong(this.beat) === 2 ? 2 : 1;
      if (!silent && !swingSkip) this.click(this.next, lvl);
      if (isBeat) this.queue.push({ t: this.next, beat: this.beat, bar: this.bar, silent });
      this.next += beatDur / subs;
      this.sub++;
      if (this.sub >= subs) {
        this.sub = 0; this.beat++;
        if (this.beat >= this.beats()) {
          this.beat = 0; this.bar++;
          if (cfg.trainer && this.bar % cfg.trEvery === 0 && cfg.bpm < cfg.trMax) { cfg.bpm = Math.min(cfg.trMax, cfg.bpm + cfg.trStep); this.emit(); }
        }
      }
    }
  },
};

// Tap tempo
let taps = [];
function tap() {
  const t = performance.now(); taps = taps.filter((x) => t - x < 2500); taps.push(t);
  if (taps.length >= 2) { const d = (taps[taps.length - 1] - taps[0]) / (taps.length - 1); met.cfg.bpm = Math.max(30, Math.min(260, Math.round(60000 / d))); met.persist(); }
}

const TEMPO = [[40, 'Grave'], [60, 'Largo'], [66, 'Adagio'], [76, 'Andante'], [108, 'Moderato'], [120, 'Allegro'], [156, 'Vivace'], [176, 'Presto']];
const tempoName = (b) => TEMPO.filter(([x]) => b >= x).pop()?.[1] || 'Grave';

export function metroView(view) {
  const c = met.cfg;
  const render = () => {
    view.innerHTML = `<section class="band metro">
      <div class="card metro-main">
        <div class="screen m-screen"><div class="m-lights" id="mLights">${Array.from({ length: met.beats() }, (_, i) => `<i class="${met.strong(i) === 2 ? 'acc' : met.strong(i) ? 'semi' : ''}"></i>`).join('')}</div>
        <div class="m-bpm"><div><b id="mBpm">${c.bpm}</b><small>BPM · <span id="mName">${tempoName(c.bpm)}</span></small></div></div><p class="hint-txt center" id="mBar"></p></div>
        <div class="grille"></div>
        <div class="row center"><button class="m-step" data-d="-1">−</button><button class="m-step" data-d="1">+</button></div>
        <input type="range" id="mSlider" min="30" max="260" value="${c.bpm}" class="m-slider">
        <div class="row center"><button class="m-step sm" data-d="-5">−5</button><button class="btn primary big m-play" id="mPlay">${met.running ? '■ Parar' : '▶ Empezar'}</button><button class="m-step sm" data-d="5">+5</button></div>
        <div class="row center"><button class="btn" id="mTap">Tap tempo</button></div>
      </div>
      <div class="metro-side">
        <div class="card"><h3>Compás</h3><div class="wx-row">${Object.keys(METERS).map((m) => `<button data-meter="${m}" class="${m === c.meter ? 'on' : ''}">${m}</button>`).join('')}</div>
          <h3>Subdivisión</h3><div class="wx-row">${SUBS.map(([k, n]) => `<button data-sub="${k}" class="${k === c.sub ? 'on' : ''}">${n}</button>`).join('')}</div>
          <h3>Sonido</h3><div class="wx-row">${Object.entries(SOUNDS).map(([k, n]) => `<button data-sound="${k}" class="${k === c.sound ? 'on' : ''}">${n}</button>`).join('')}</div>
          <label class="wx-chk"><input type="checkbox" id="mAcc" ${c.accent ? 'checked' : ''}> Acentuar el primer tiempo</label>
          <label class="wx-lbl">Volumen <input type="range" id="mVol" min="0.1" max="1" step="0.05" value="${c.vol}"></label></div>
        <div class="card"><h3>Entrenador de velocidad</h3><p class="hint-txt">Sube el tempo solo, de a poco, hasta tu objetivo.</p>
          <label class="wx-chk"><input type="checkbox" id="mTr" ${c.trainer ? 'checked' : ''}> Activar</label>
          <div class="m-grid"><label>Subir <input type="number" id="trStep" min="1" max="20" value="${c.trStep}"> BPM</label><label>cada <input type="number" id="trEvery" min="1" max="32" value="${c.trEvery}"> compases</label><label>hasta <input type="number" id="trMax" min="40" max="260" value="${c.trMax}"> BPM</label></div></div>
        <div class="card"><h3>Compases en silencio</h3><p class="hint-txt">El click desaparece unos compases: si al volver seguís a tempo, tu pulso interno es firme.</p>
          <label class="wx-chk"><input type="checkbox" id="mGap" ${c.gap ? 'checked' : ''}> Activar</label>
          <div class="m-grid"><label>Suena <input type="number" id="gapOn" min="1" max="16" value="${c.gapOn}"> compases</label><label>Calla <input type="number" id="gapOff" min="1" max="16" value="${c.gapOff}"> compases</label></div></div>
      </div>
    </section>`;
  };
  render();
  const $ = (s) => view.querySelector(s);
  const setBpm = (b) => { c.bpm = Math.max(30, Math.min(260, Math.round(b))); met.persist(); $('#mBpm').textContent = c.bpm; $('#mSlider').value = c.bpm; $('#mName').textContent = tempoName(c.bpm); };
  view.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.d) setBpm(c.bpm + +b.dataset.d);
    else if (b.id === 'mPlay') { met.toggle(); b.textContent = met.running ? '■ Parar' : '▶ Empezar'; }
    else if (b.id === 'mTap') { tap(); setBpm(c.bpm); }
    else if (b.dataset.meter) { c.meter = b.dataset.meter; met.persist(); const r = met.running; render(); if (r) { met.stop(); met.start(); $('#mPlay').textContent = '■ Parar'; } }
    else if (b.dataset.sub) { c.sub = b.dataset.sub; met.persist(); view.querySelectorAll('[data-sub]').forEach((x) => x.classList.toggle('on', x === b)); }
    else if (b.dataset.sound) { c.sound = b.dataset.sound; met.persist(); view.querySelectorAll('[data-sound]').forEach((x) => x.classList.toggle('on', x === b)); met.click(audioCtx().currentTime + 0.02, 2); }
  });
  view.addEventListener('input', (e) => {
    const t = e.target;
    if (t.id === 'mSlider') setBpm(+t.value);
    if (t.id === 'mVol') { c.vol = +t.value; met.persist(); }
    if (t.id === 'mAcc') { c.accent = t.checked; met.persist(); }
    if (t.id === 'mTr') { c.trainer = t.checked; met.persist(); }
    if (t.id === 'mGap') { c.gap = t.checked; met.persist(); }
    if (['trStep', 'trEvery', 'trMax', 'gapOn', 'gapOff'].includes(t.id)) { c[t.id] = Math.max(1, +t.value || 1); met.persist(); }
  });
  // Luces sincronizadas con el reloj de audio
  let raf;
  const draw = () => {
    raf = requestAnimationFrame(draw);
    if (!met.running) return;
    const now = audioCtx().currentTime;
    let cur = null;
    while (met.queue.length && met.queue[0].t <= now) cur = met.queue.shift();
    if (!cur) return;
    view.querySelectorAll('#mLights i').forEach((l, i) => { l.classList.toggle('on', i === cur.beat); l.classList.toggle('mute', cur.silent); });
    const bar = $('#mBar'); if (bar) bar.textContent = `Compás ${cur.bar + 1}${cur.silent ? ' · en silencio: seguí el pulso' : ''}`;
  };
  draw();
  const off = met.on(() => { const b = $('#mBpm'); if (b && +b.textContent !== c.bpm) setBpm(c.bpm); const p = $('#mPlay'); if (p) p.textContent = met.running ? '■ Parar' : '▶ Empezar'; });
  return () => { cancelAnimationFrame(raf); off(); };
}
