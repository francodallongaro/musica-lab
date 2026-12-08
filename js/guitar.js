// Guitarra: tablaturas, formas de acordes y escalas en posición.
import { pc, name, pcName, CHORDS, IV } from './music.js';
import { esc } from './ui.js';

export const STD = [40, 45, 50, 55, 59, 64]; // cuerda 6..1
const SNAME = ['E', 'A', 'D', 'G', 'B', 'e'];
export const midiAt = (s, f) => STD[6 - s] + f; // s: 1..6

// Formas móviles (cuerdas 6→1, null = no tocar). Relativas al traste de la tónica.
const SHAPES = {
  6: { maj: [0, 2, 2, 1, 0, 0], min: [0, 2, 2, 0, 0, 0], dom7: [0, 2, 0, 1, 0, 0], m7: [0, 2, 0, 0, 0, 0], maj7: [0, null, 1, 1, 0, null], m7b5: [0, null, 0, 0, -1, null], dim7: [0, null, -1, 0, -1, null], sus4: [0, 2, 2, 2, 0, 0], aug: [0, null, 2, 1, 1, 0] },
  5: { maj: [null, 0, 2, 2, 2, 0], min: [null, 0, 2, 2, 1, 0], dom7: [null, 0, 2, 0, 2, 0], m7: [null, 0, 2, 0, 1, 0], maj7: [null, 0, 2, 1, 2, 0], m7b5: [null, 0, 1, 0, 1, null], dim7: [null, 0, 1, -1, 1, null], sus2: [null, 0, 2, 2, 0, 0], sus4: [null, 0, 2, 2, 3, 0], dim: [null, 0, 1, 2, 1, null] },
};
// Acordes abiertos clásicos (cuerdas 6→1)
const OPEN = {
  'C maj': [null, 3, 2, 0, 1, 0], 'A maj': [null, 0, 2, 2, 2, 0], 'G maj': [3, 2, 0, 0, 0, 3], 'E maj': [0, 2, 2, 1, 0, 0], 'D maj': [null, null, 0, 2, 3, 2],
  'A min': [null, 0, 2, 2, 1, 0], 'E min': [0, 2, 2, 0, 0, 0], 'D min': [null, null, 0, 2, 3, 1],
  'E dom7': [0, 2, 0, 1, 0, 0], 'A dom7': [null, 0, 2, 0, 2, 0], 'B dom7': [null, 2, 1, 2, 0, 2], 'D dom7': [null, null, 0, 2, 1, 2], 'G dom7': [3, 2, 0, 0, 0, 1], 'C dom7': [null, 3, 2, 3, 1, 0],
  'C maj7': [null, 3, 2, 0, 0, 0], 'F maj7': [null, null, 3, 2, 1, 0], 'A m7': [null, 0, 2, 0, 1, 0], 'E m7': [0, 2, 0, 0, 0, 0], 'D m7': [null, null, 0, 2, 1, 1], 'A maj7': [null, 0, 2, 1, 2, 0],
};

// Devuelve [{frets:[6→1], base}] varias digitaciones para un acorde
export function chordShapes(rootNote, q) {
  const out = [];
  const open = Object.entries(OPEN).find(([k]) => k.split(' ')[1] === q && pc({ l: 'CDEFGAB'.indexOf(k[0]), a: 0 }) === pc(rootNote) && k.split(' ')[0].length === 1);
  if (open) out.push(open[1]);
  for (const s of [6, 5]) {
    const sh = SHAPES[s][q];
    if (!sh) continue;
    let rf = (pc(rootNote) - STD[6 - s] % 12 + 12) % 12;
    if (rf + Math.min(...sh.filter((x) => x !== null)) < 1) rf += 12;
    if (rf > 14) continue;
    out.push(sh.map((x) => (x === null ? null : x + rf)));
  }
  return out;
}

// Diagrama vertical de acorde (estilo cancionero)
export function chordDiagram(frets, title = '') {
  const played = frets.filter((f) => f !== null && f > 0);
  const min = played.length ? Math.min(...played) : 1;
  const max = played.length ? Math.max(...played) : 1;
  const base = max <= 4 ? 1 : min;
  const W = 120, H = 150, x0 = 20, y0 = 34, dx = 16, dy = 22;
  let g = `<text x="${W / 2}" y="14" class="cd-title">${esc(title)}</text>`;
  g += `<rect x="${x0}" y="${y0}" width="${dx * 5}" height="${dy * 4}" class="cd-board"/>`;
  for (let i = 0; i <= 4; i++) g += `<line x1="${x0}" x2="${x0 + dx * 5}" y1="${y0 + i * dy}" y2="${y0 + i * dy}" class="${i === 0 && base === 1 ? 'cd-nut' : 'cd-fret'}"/>`;
  for (let s = 0; s < 6; s++) g += `<line x1="${x0 + s * dx}" x2="${x0 + s * dx}" y1="${y0}" y2="${y0 + dy * 4}" class="cd-str"/>`;
  if (base > 1) g += `<text x="${x0 + dx * 5 + 6}" y="${y0 + dy * 0.7}" class="cd-base">${base}</text>`;
  frets.forEach((f, i) => {
    const x = x0 + i * dx;
    if (f === null) g += `<text x="${x}" y="${y0 - 8}" class="cd-x">×</text>`;
    else if (f === 0) g += `<circle cx="${x}" cy="${y0 - 12}" r="4.5" class="cd-open"/>`;
    else g += `<circle cx="${x}" cy="${y0 + (f - base + 0.5) * dy}" r="6.5" class="cd-dot"/>`;
  });
  return `<svg class="chord-diagram" viewBox="0 0 ${W} ${H - 20}" role="img" aria-label="Diagrama ${esc(title)}">${g}</svg>`;
}

// Tablatura. events: [{s, f} | [{s,f},...] (simultáneas)]; opts.labels: texto bajo cada evento
export function tab(events, { labels = [], active = -1, title = '' } = {}) {
  const step = 34, x0 = 30, top = 18, gap = 15;
  const W = Math.max(300, x0 + events.length * step + 16), H = top + gap * 5 + (labels.length ? 30 : 14);
  let g = '';
  for (let s = 1; s <= 6; s++) {
    g += `<text x="6" y="${top + (s - 1) * gap + 4}" class="tb-name">${SNAME[6 - s]}</text>`;
    g += `<line x1="22" x2="${W - 4}" y1="${top + (s - 1) * gap}" y2="${top + (s - 1) * gap}" class="tb-line"/>`;
  }
  events.forEach((ev, i) => {
    const x = x0 + i * step + step / 2;
    const list = Array.isArray(ev) ? ev : [ev];
    if (i === active) g += `<rect x="${x - step / 2 + 2}" y="${top - 10}" width="${step - 4}" height="${gap * 5 + 20}" rx="6" class="tb-active"/>`;
    list.forEach(({ s, f }) => {
      const w = Math.max(18, String(f).length * 7 + 4); g += `<rect x="${x - w / 2}" y="${top + (s - 1) * gap - 7}" width="${w}" height="14" class="tb-bg"/><text x="${x}" y="${top + (s - 1) * gap + 4.5}" class="tb-num ${i < active ? 'done' : ''}">${f}</text>`;
    });
    if (labels[i]) g += `<text x="${x}" y="${H - 6}" class="tb-lbl">${esc(labels[i])}</text>`;
  });
  return `<div class="tab-wrap">${title ? `<div class="tab-title">${esc(title)}</div>` : ''}<svg class="tab" viewBox="0 0 ${W} ${H}" style="min-width:${Math.min(W, 900)}px" role="img" aria-label="Tablatura">${g}</svg></div>`;
}

// Escala en una posición: tónica en cuerda 6 (o 5), caja de ~5 trastes. Devuelve eventos de tab ascendentes.
export function scaleTab(rootNote, scalePcs, { octaves = 1, rootString = 6 } = {}) {
  const r = pc(rootNote);
  let rf = (r - STD[6 - rootString] % 12 + 12) % 12;
  if (rf < 1 && rootString === 6) rf = 12;
  if (rf > 12) rf -= 12;
  const lo = Math.max(0, rf - 1), hi = rf + 4;
  const startMidi = midiAt(rootString, rf);
  const endMidi = startMidi + 12 * octaves;
  const events = [];
  let last = startMidi - 1;
  for (let s = rootString; s >= 1; s--) {
    for (let f = lo; f <= hi; f++) {
      const m = midiAt(s, f);
      if (m <= last || m > endMidi || m < startMidi) continue;
      if (!scalePcs.includes(m % 12)) continue;
      // preferir la cuerda siguiente si la nota cae en ella cómodamente
      if (s > 1 && f > rf + 2 && m - STD[6 - (s - 1)] >= lo && m - STD[6 - (s - 1)] <= hi) continue;
      events.push({ s, f, m });
      last = m;
    }
  }
  return events;
}

export const tabLabels = (events) => events.map((e) => pcName(e.m % 12));
export { name };

// Todas las formas tocables de un acorde en el mástil (afinación estándar).
// Recorre ventanas de 4 trastes y se queda con las digitaciones realistas.
export function allVoicings(rootNote, q, { inversions = false, maxFret = 15 } = {}) {
  const pcs = CHORDS[q].iv.map((k) => (pc(rootNote) + IV[k][1]) % 12);
  const r = pcs[0];
  const fifth = CHORDS[q].iv.includes('P5') ? (r + 7) % 12 : null;
  const tun = STD; // cuerda 6..1
  const seen = new Set();
  const out = [];
  for (let lo = 0; lo <= maxFret - 3; lo++) {
    const opts = tun.map((t) => {
      const o = [null];
      if (pcs.includes(t % 12)) o.push(0);
      for (let f = Math.max(1, lo); f <= lo + 3; f++) if (pcs.includes((t + f) % 12)) o.push(f);
      return o;
    });
    const rec = (i, cur) => {
      if (i === 6) return check(cur);
      for (const f of opts[i]) rec(i + 1, [...cur, f]);
    };
    const check = (fr) => {
      const played = fr.map((f, i) => (f === null ? null : i)).filter((x) => x !== null);
      if (played.length < (pcs.length >= 4 ? 4 : 3)) return;
      const first = played[0], last = played[played.length - 1];
      if (last - first + 1 !== played.length) return; // sin cuerdas apagadas en el medio
      const notes = played.map((i) => (tun[i] + fr[i]) % 12);
      const have = new Set(notes);
      const missing = pcs.filter((p) => !have.has(p));
      if (missing.length > 1 || (missing.length === 1 && missing[0] !== fifth)) return;
      if (!inversions && notes[0] !== r) return;
      const fretted = played.map((i) => fr[i]).filter((f) => f > 0);
      if (fretted.length) {
        const mn = Math.min(...fretted), mx = Math.max(...fretted);
        if (mx - mn > 3) return;
        const barre = fretted.filter((f) => f === mn).length > 1 ? 1 : 0;
        const fingers = fretted.length - (barre ? fretted.filter((f) => f === mn).length - 1 : 0);
        if (fingers > 4) return;
        if (fr.some((f) => f === 0) && mx > 4) return; // cuerdas al aire con forma muy arriba: incómodo
      }
      const key = fr.join(',');
      if (seen.has(key)) return;
      seen.add(key);
      const score = played.length * 3 + (notes[0] === r ? 4 : 0) - (missing.length ? 2 : 0) - fretted.length * 0.3;
      out.push({ frets: fr, score, low: fretted.length ? Math.min(...fretted) : 0, bass: notes[0], strings: played.length });
    };
    rec(0, []);
  }
  // Una por zona del mástil (la mejor) + variantes en cuerdas agudas
  const best = new Map();
  for (const v of out) {
    const k = v.low + ':' + (v.strings >= 5 ? 'full' : 'top' + v.frets.findIndex((f) => f !== null)) + ':' + v.bass;
    if (!best.has(k) || best.get(k).score < v.score) best.set(k, v);
  }
  const list = [...best.values()];
  // Quitar las que son la misma forma con menos cuerdas
  const sub = (a, b) => a !== b && a.strings < b.strings && a.frets.every((f, i) => f === null || f === b.frets[i]);
  return list.filter((a) => !list.some((b) => sub(a, b))).sort((a, b) => a.low - b.low || b.strings - a.strings).slice(0, 18);
}
