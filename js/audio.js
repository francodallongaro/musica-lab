// Entrada de audio (micrófono / placa USB), detección de pitch (YIN), cromagrama y síntesis.
import { freqToMidi, CHORDS, IV } from './music.js';

let ctx = null;
// iOS: que el audio suene aunque el iPad esté en modo silencio
function setSession(type) { try { if (navigator.audioSession) navigator.audioSession.type = type; } catch {} }
let silentEl = null;
function unlockSilentSwitch() {
  if (silentEl || navigator.audioSession) return;
  // WAV de 0,1 s en silencio en loop: hace que Safari use el canal de "reproducción" y no el de timbre
  const sr = 8000, n = 800, b = new ArrayBuffer(44 + n * 2), v = new DataView(b);
  const w = (o, str) => [...str].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
  silentEl = document.createElement('audio');
  silentEl.src = URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
  silentEl.loop = true;
  silentEl.setAttribute('playsinline', '');
  silentEl.play().catch(() => { silentEl = null; });
}
export function audioCtx() {
  if (!ctx) { setSession(mic?.running ? 'play-and-record' : 'playback'); ctx = new (window.AudioContext || window.webkitAudioContext)(); }
  if (ctx.state !== 'running') ctx.resume();
  unlockSilentSwitch();
  return ctx;
}
// Desbloquear audio en el primer toque (gesto del usuario)
['pointerdown', 'touchend', 'keydown'].forEach((ev) => window.addEventListener(ev, () => audioCtx(), { capture: true, passive: true }));

// ---------- Síntesis simple para ejemplos auditivos ----------
export function playMidi(midis, { dur = 1.2, when = 0, gap = 0, vol = 0.22 } = {}) {
  const c = audioCtx();
  const list = Array.isArray(midis) ? midis : [midis];
  const t0 = c.currentTime + 0.03 + when;
  list.forEach((m, i) => {
    const t = t0 + i * gap;
    const f = 440 * Math.pow(2, (m - 69) / 12);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol / Math.sqrt(gap ? 1 : list.length), t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(6000, f * 8), t);
    lp.frequency.exponentialRampToValueAtTime(Math.max(300, f * 1.5), t + dur);
    [['triangle', 1, 1], ['sine', 2, 0.35], ['sawtooth', 1, 0.08]].forEach(([type, mult, amp]) => {
      const o = c.createOscillator();
      const og = c.createGain();
      o.type = type;
      o.frequency.value = f * mult;
      og.gain.value = amp;
      o.connect(og).connect(lp);
      o.start(t);
      o.stop(t + dur + 0.05);
    });
    lp.connect(g).connect(c.destination);
  });
  return (list.length - 1) * gap + dur;
}

// ---------- YIN ----------
export function yin(buf, sr, minF = 55, maxF = 1400, thr = 0.12) {
  const tauMax = Math.min(Math.floor(sr / minF), Math.floor(buf.length / 2));
  const tauMin = Math.floor(sr / maxF);
  const W = Math.min(2048, buf.length - tauMax);
  const d = new Float32Array(tauMax + 1);
  for (let tau = 1; tau <= tauMax; tau++) {
    let s = 0;
    for (let j = 0; j < W; j += 1) { const x = buf[j] - buf[j + tau]; s += x * x; }
    d[tau] = s;
  }
  let run = 0;
  d[0] = 1;
  for (let tau = 1; tau <= tauMax; tau++) { run += d[tau]; d[tau] = run ? (d[tau] * tau) / run : 1; }
  let tau = -1;
  for (let t = tauMin; t <= tauMax; t++) {
    if (d[t] < thr) { while (t + 1 <= tauMax && d[t + 1] < d[t]) t++; tau = t; break; }
  }
  if (tau < 0) return { f: 0, clarity: 0 };
  const a = d[tau - 1] ?? d[tau], b = d[tau], c = d[tau + 1] ?? d[tau];
  const den = a + c - 2 * b;
  const shift = den ? (a - c) / (2 * den) : 0;
  return { f: sr / (tau + shift), clarity: 1 - b };
}

// ---------- Micrófono ----------
class Listener {
  constructor() {
    this.subs = new Set();
    this.running = false;
    this.a4 = 440;
    this.gate = 0.008;
    this.stable = { midi: null, count: 0 };
    this.current = null; // nota estable actual (midi int)
    this.lastRms = 0;
  }
  on(fn) { this.subs.add(fn); return () => this.subs.delete(fn); }
  emit(ev) { this.subs.forEach((fn) => fn(ev)); }

  async devices() {
    try { return (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'audioinput'); } catch { return []; }
  }

  async start(deviceId) {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error('Este navegador no permite micrófono (¿estás en https?).');
    this.stop();
    setSession('play-and-record');
    const c = audioCtx();
    const audio = { echoCancellation: false, noiseSuppression: false, autoGainControl: false };
    if (deviceId) audio.deviceId = { exact: deviceId };
    this.stream = await navigator.mediaDevices.getUserMedia({ audio });
    this.src = c.createMediaStreamSource(this.stream);
    this.an = c.createAnalyser();
    this.an.fftSize = 4096;
    this.an.smoothingTimeConstant = 0;
    this.fan = c.createAnalyser();
    this.fan.fftSize = 8192;
    this.fan.smoothingTimeConstant = 0.6;
    // Filtro pasa-bajos para la detección de altura: menos armónicos y ruido => menos saltos de octava.
    this.lp = c.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 1400; this.lp.Q.value = 0.5;
    this.hp = c.createBiquadFilter(); this.hp.type = 'highpass'; this.hp.frequency.value = 50; this.hp.Q.value = 0.5;
    this.src.connect(this.hp).connect(this.lp).connect(this.an);
    this.src.connect(this.fan);
    this.buf = new Float32Array(this.an.fftSize);
    this.spec = new Float32Array(this.fan.frequencyBinCount);
    this.running = true;
    this.deviceLabel = this.stream.getAudioTracks()[0]?.label || 'Micrófono';
    this.frame = 0;
    const loop = () => {
      if (!this.running) return;
      this.raf = requestAnimationFrame(loop);
      if (!this.fast && this.frame++ % 2) return; // ~30 análisis por segundo (60 en modo afinador)
      this.analyse();
    };
    loop();
    this.emit({ type: 'state', running: true, label: this.deviceLabel });
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = null;
    this.src?.disconnect();
    setSession('playback');
    this.emit({ type: 'state', running: false });
  }

  analyse() {
    this.an.getFloatTimeDomainData(this.buf);
    let rms = 0;
    for (let i = 0; i < this.buf.length; i++) rms += this.buf[i] * this.buf[i];
    rms = Math.sqrt(rms / this.buf.length);
    const onset = rms > this.gate * 2 && rms > this.lastRms * 1.8;
    this.lastRms = rms;
    let pitch = null;
    if (rms > this.gate) {
      const { f, clarity } = yin(this.buf, ctx.sampleRate);
      if (f > 0 && clarity > 0.8) {
        const m = freqToMidi(f, this.a4);
        pitch = { f, midi: m, note: Math.round(m), cents: Math.round((m - Math.round(m)) * 100), clarity, rms };
      } else if (f > 0) {
        this.emit({ type: 'raw', f, clarity, rms });
      }
    }
    // Estabilidad: misma nota en 3 análisis seguidos => evento "note"
    if (pitch) {
      if (pitch.note === this.stable.midi) this.stable.count++;
      else this.stable = { midi: pitch.note, count: 1 };
      if (this.stable.count === 3 || (onset && this.stable.count >= 3)) {
        if (this.current !== pitch.note || onset) { this.current = pitch.note; this.emit({ type: 'note', midi: pitch.note, src: 'mic' }); }
      }
    } else if (rms < this.gate) {
      this.stable = { midi: null, count: 0 };
      if (this.current !== null) { this.current = null; this.emit({ type: 'silence' }); }
    }
    this.emit({ type: 'pitch', pitch, rms });
    this.chroma = null; // se calcula bajo demanda
  }

  // Cromagrama (12 clases de altura) desde el espectro
  getChroma() {
    if (!this.running || this.lastRms < this.gate) return null;
    this.fan.getFloatFrequencyData(this.spec);
    const sr = ctx.sampleRate, n = this.fan.fftSize;
    const ch = new Float32Array(12);
    for (let i = 1; i < this.spec.length; i++) {
      const f = (i * sr) / n;
      if (f < 70) continue;
      if (f > 2000) break;
      const m = freqToMidi(f, this.a4);
      const dev = Math.abs(m - Math.round(m));
      if (dev > 0.4) continue;
      const mag = Math.pow(10, this.spec[i] / 20);
      ch[((Math.round(m) % 12) + 12) % 12] += mag * mag * (1 - dev * 2);
    }
    const mx = Math.max(...ch);
    if (mx < 1e-7) return null;
    return Array.from(ch, (v) => Math.sqrt(v / mx));
  }
}
export const mic = new Listener();

// ¿El cromagrama contiene el acorde (pcs)? Devuelve 0..1
export function chordMatch(chroma, pcs) {
  if (!chroma) return 0;
  const total = chroma.reduce((a, b) => a + b, 0);
  const inside = pcs.reduce((a, p) => a + chroma[p], 0);
  const minTone = Math.min(...pcs.map((p) => chroma[p]));
  return minTone > 0.3 ? inside / total : 0;
}

// Reconocer el acorde más probable a partir del cromagrama
const DETECT = ['maj', 'min', 'dom7', 'maj7', 'm7', 'dim', 'sus4', 'sus2', 'm7b5'];
export function detectChord(chroma) {
  if (!chroma) return null;
  let best = null;
  for (let r = 0; r < 12; r++) {
    for (const q of DETECT) {
      const pcs = CHORDS[q].iv.map((iv) => (r + IV[iv][1]) % 12);
      const tpl = new Array(12).fill(0);
      pcs.forEach((p, k) => (tpl[p] = k === 0 ? 1 : 0.85));
      let dot = 0, nc = 0, nt = 0;
      for (let k = 0; k < 12; k++) { dot += chroma[k] * tpl[k]; nc += chroma[k] ** 2; nt += tpl[k] ** 2; }
      const minTone = Math.min(...pcs.map((p) => chroma[p]));
      const score = dot / Math.sqrt(nc * nt) + 0.12 * chroma[r] + (minTone > 0.35 ? 0.05 : -0.1);
      if (!best || score > best.score) best = { root: r, q, score, pcs };
    }
  }
  return best.score > 0.7 ? best : null;
}
