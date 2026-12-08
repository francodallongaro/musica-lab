// Grabarte sobre una base: graba guitarra (micrófono) + base en una toma, la analiza y la compara con un ejemplo.
import { N, pc, scaleNotes, chordNotes, rand } from './music.js';
import { audioCtx, mic, playMidi } from './audio.js';

const MIME = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find((m) => window.MediaRecorder?.isTypeSupported?.(m)) || '';
export const canRecord = () => !!(window.MediaRecorder && navigator.mediaDevices?.getUserMedia);
export const takes = window.__takes || (window.__takes = []); // se conservan mientras la app está abierta

// Graba exactamente una vuelta de la progresión. onDone(take) al terminar.
export async function recordLap(band, { onBar, onDone }) {
  if (!mic.running) await mic.start();
  const c = audioCtx();
  const chords = band.chords();
  if (band.playing) band.stop();
  band.start();
  const dest = c.createMediaStreamDestination();
  band.out.connect(dest);
  const g = c.createGain(); g.gain.value = 1.6; mic.src.connect(g).connect(dest);
  const rec = new MediaRecorder(dest.stream, MIME ? { mimeType: MIME } : undefined);
  const parts = []; rec.ondataavailable = (e) => e.data.size && parts.push(e.data);
  const notes = []; let bar = 0, laps = 0;
  const t0 = performance.now(); const barMs = (4 * 60 / band.bpm) * 1000;
  const off = mic.on((ev) => { if (ev.type === 'note') { const t = performance.now() - t0 - 100; notes.push({ midi: ev.midi, bar: Math.max(0, Math.floor(t / barMs)), beat: ((t % barMs) / barMs) * 4 }); } });
  const prevBar = band.onBar;
  const finish = () => {
    off(); band.onBar = prevBar; try { rec.stop(); } catch {} band.stop();
    try { mic.src.disconnect(g); } catch {}
  };
  rec.onstop = () => {
    const blob = new Blob(parts, { type: rec.mimeType || MIME || 'audio/webm' });
    const take = { n: takes.length + 1, url: URL.createObjectURL(blob), ext: /mp4/.test(blob.type) ? 'm4a' : 'webm', style: band.style, key: band.key, bpm: band.bpm, report: analyze(notes, band, chords) };
    takes.unshift(take); takes.splice(6);
    onDone?.(take);
  };
  band.onBar = (i, ch) => {
    if (i === 0 && bar > 0) laps++;
    bar++;
    if (laps >= 1) return finish();
    prevBar?.(i, ch); onBar?.(i, chords.length);
  };
  rec.start();
  return { cancel: () => { parts.length = 0; finish(); } };
}

// Análisis simple de la toma: notas de la escala, notas del acorde en el tiempo 1, espacio.
function analyze(notes, band, chords) {
  const key = N(band.key);
  const scales = band.scaleSet || [];
  const inScale = (m) => scales.some((t) => scaleNotes(key, t).map(pc).includes(m % 12));
  const n = notes.length;
  if (!n) return { n: 0, msg: 'No escuché notas. Acercá el iPad al amplificador o tocá más fuerte.' };
  const sc = notes.filter((x) => inScale(x.midi)).length;
  const bars = chords.length;
  let target = 0, opened = 0;
  for (let b = 0; b < bars; b++) {
    const first = notes.find((x) => x.bar === b);
    if (!first) continue; opened++;
    const ch = chords[b]; if (chordNotes(ch.root, ch.q).map(pc).includes(first.midi % 12)) target++;
  }
  const silent = bars - opened;
  return { n, scale: Math.round((sc / n) * 100), target: opened ? Math.round((target / opened) * 100) : 0, silent, bars };
}

// Solo de ejemplo generado: pregunta (2 compases) y respuesta (2 compases), apuntando a notas del acorde.
export function playExample(band, onEnd) {
  const c = audioCtx();
  const chords = band.chords();
  const key = N(band.key);
  const scale = scaleNotes(key, (band.scaleSet || ['pentMinor'])[0]).map(pc);
  if (band.playing) band.stop();
  band.start();
  const start = band.next - c.currentTime; const beat = 60 / band.bpm; const swing = /triplet|shuffle/.test(band.feel || '');
  const pool = []; for (let m = 57; m <= 79; m++) if (scale.includes(m % 12)) pool.push(m);
  let last = pool[Math.floor(pool.length / 2)];
  const near = (pcs) => pool.filter((m) => pcs.includes(m % 12)).sort((a, b) => Math.abs(a - last) - Math.abs(b - last))[0] ?? last;
  chords.forEach((ch, b) => {
    const t = start + b * 4 * beat;
    if (b % 2 === 1) { // respuesta corta + espacio
      if (Math.random() < 0.5) return;
      const m = near(chordNotes(ch.root, ch.q).map(pc)); playMidi(m, { when: t, dur: beat * 2, vol: 0.2 }); last = m; return;
    }
    const tgt = near(chordNotes(ch.root, ch.q).map(pc));
    const k = pool.indexOf(tgt); const dir = Math.random() < 0.5 ? 1 : -1;
    const run = [pool[k + dir * 2], pool[k + dir], tgt].filter(Boolean);
    const offs = swing ? [0, 2 / 3, 1] : [0, 0.5, 1];
    run.forEach((m, i) => playMidi(m, { when: t + offs[i] * beat, dur: i === run.length - 1 ? beat * 2.2 : beat * 0.6, vol: 0.2 }));
    const tail = rand([tgt, near(chordNotes(ch.root, ch.q).map(pc).slice(1))]);
    playMidi(tail, { when: t + 2.5 * beat, dur: beat * 1.2, vol: 0.18 }); last = tail;
  });
  const total = chords.length * 4 * beat * 1000 + 300;
  const id = setTimeout(() => { band.stop(); onEnd?.(); }, total);
  return () => { clearTimeout(id); band.stop(); };
}
