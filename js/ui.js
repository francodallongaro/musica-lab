// Componentes visuales: mástil, teclado, pentagrama, aguja del afinador.
import { pcName, LETTERS, name as noteName, TUNINGS } from './music.js';
import { playMidi } from './audio.js';
import { noteOn, noteOff } from './input.js';

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- Mástil ----------
// marks: [{s: cuerda 1-6, f: traste, label, kind}] ; opts.tuning midi (6->1)
export function fretboard(marks = [], { frets = 15, tuning = TUNINGS.standard.notes, tap = false } = {}) {
  const W = 1000, H = 210, x0 = 46, top = 22, gap = 32;
  const fw = (W - x0 - 10) / frets;
  const fx = (f) => x0 + f * fw; // línea del traste f
  const cx = (f) => (f === 0 ? x0 - 22 : fx(f) - fw / 2);
  const sy = (s) => top + (s - 1) * gap; // cuerda 1 arriba
  let g = `<rect x="${x0}" y="${top - 10}" width="${W - x0 - 10}" height="${gap * 5 + 20}" rx="4" class="fb-wood"/>`;
  [3, 5, 7, 9, 15].forEach((f) => { if (f <= frets) g += `<circle cx="${cx(f)}" cy="${top + gap * 2.5}" r="7" class="fb-dot"/>`; });
  if (frets >= 12) g += `<circle cx="${cx(12)}" cy="${top + gap * 1.5}" r="7" class="fb-dot"/><circle cx="${cx(12)}" cy="${top + gap * 3.5}" r="7" class="fb-dot"/>`;
  for (let f = 0; f <= frets; f++) g += `<line x1="${fx(f)}" y1="${top - 10}" x2="${fx(f)}" y2="${top + gap * 5 + 10}" class="${f ? 'fb-fret' : 'fb-nut'}"/>`;
  for (let s = 1; s <= 6; s++) g += `<line x1="${x0 - 34}" y1="${sy(s)}" x2="${W - 10}" y2="${sy(s)}" class="fb-str" stroke-width="${0.8 + s * 0.35}"/>`;
  for (let f = 1; f <= frets; f++) if ([3, 5, 7, 9, 12, 15].includes(f)) g += `<text x="${cx(f)}" y="${H - 2}" class="fb-num">${f}</text>`;
  const tun = [...tuning].reverse(); // cuerda 1..6
  for (let s = 1; s <= 6; s++) g += `<text x="${x0 - 40}" y="${sy(s) + 4}" class="fb-open">${pcName(tun[s - 1])}</text>`;
  if (tap) for (let s = 1; s <= 6; s++) for (let f = 0; f <= frets; f++) g += `<rect class="fb-hit" data-s="${s}" data-f="${f}" data-midi="${tun[s - 1] + f}" x="${f === 0 ? x0 - 34 : fx(f - 1)}" y="${sy(s) - gap / 2}" width="${f === 0 ? 34 : fw}" height="${gap}"/>`;
  marks.forEach((m) => {
    g += `<g class="fb-mark ${m.kind || ''}"><circle cx="${cx(m.f)}" cy="${sy(m.s)}" r="12"/><text x="${cx(m.f)}" y="${sy(m.s) + 4.5}">${esc(m.label ?? '')}</text></g>`;
  });
  return `<div class="fb-wrap"><svg class="fretboard" viewBox="0 0 ${W} ${H}" role="img" aria-label="Mástil de guitarra">${g}</svg></div>`;
}

// Todas las posiciones de unos pcs en el mástil
export function marksForPcs(pcs, rootPc, labelFn, { frets = 15, tuning = TUNINGS.standard.notes } = {}) {
  const tun = [...tuning].reverse();
  const out = [];
  for (let s = 1; s <= 6; s++) for (let f = 0; f <= frets; f++) {
    const p = (tun[s - 1] + f) % 12;
    if (pcs.includes(p)) out.push({ s, f, label: labelFn(p), kind: p === rootPc ? 'root' : 'tone' });
  }
  return out;
}

// ---------- Teclado ----------
const BLACK = [1, 3, 6, 8, 10];
export function keyboard({ from = 48, octaves = 2, marks = {}, tap = true } = {}) {
  const whites = [], blacks = [];
  for (let m = from; m <= from + octaves * 12; m++) (BLACK.includes(m % 12) ? blacks : whites).push(m);
  const ww = 100 / whites.length;
  const lbl = (m) => (marks[m]?.label != null ? `<span>${esc(marks[m].label)}</span>` : '');
  let h = '';
  whites.forEach((m, i) => { h += `<button class="kw ${marks[m]?.kind || ''}" data-midi="${m}" style="left:${i * ww}%;width:${ww}%" aria-label="${pcName(m)}">${lbl(m)}</button>`; });
  blacks.forEach((m) => {
    const i = whites.indexOf(m - 1);
    h += `<button class="kb ${marks[m]?.kind || ''}" data-midi="${m}" style="left:${(i + 1) * ww - ww * 0.32}%;width:${ww * 0.64}%" aria-label="${pcName(m)}">${lbl(m)}</button>`;
  });
  return `<div class="keyboard ${tap ? 'tap' : ''}">${h}</div>`;
}

// Activar toques en teclado/mástil dentro de un contenedor
export function bindTaps(root, { sound = true } = {}) {
  root.addEventListener('pointerdown', (e) => {
    const k = e.target.closest('[data-midi]');
    if (!k || !root.contains(k)) return;
    e.preventDefault();
    const m = +k.dataset.midi;
    k.classList.add('down');
    if (sound) playMidi(m, { dur: 0.9 });
    noteOn(m, 'screen');
    const up = () => { k.classList.remove('down'); noteOff(m, 'screen'); window.removeEventListener('pointerup', up); };
    window.addEventListener('pointerup', up);
  });
}

// ---------- Pentagrama ----------
// note: {l, a}, midi; clef 'treble' | 'bass'
export function staff(note, midi, clef = 'treble') {
  const W = 260, H = 170, sp = 14, bottomY = 110;
  const natural = midi - note.a;
  const oct = Math.floor(natural / 12) - 1;
  const step = oct * 7 + note.l;
  const base = clef === 'treble' ? 30 : 18; // E4 / G2 línea inferior
  const y = (st) => bottomY - (st - base) * (sp / 2);
  let g = '';
  for (let i = 0; i < 5; i++) g += `<line x1="10" x2="${W - 10}" y1="${bottomY - i * sp}" y2="${bottomY - i * sp}" class="st-line"/>`;
  g += `<text x="16" y="${clef === 'treble' ? bottomY + 8 : bottomY - 18}" class="st-clef ${clef}">${clef === 'treble' ? '𝄞' : '𝄢'}</text>`;
  const nx = 160, ny = y(step);
  for (let st = base - 2; st >= step; st -= 2) g += `<line x1="${nx - 18}" x2="${nx + 18}" y1="${y(st)}" y2="${y(st)}" class="st-line"/>`;
  for (let st = base + 10; st <= step; st += 2) g += `<line x1="${nx - 18}" x2="${nx + 18}" y1="${y(st)}" y2="${y(st)}" class="st-line"/>`;
  g += `<ellipse cx="${nx}" cy="${ny}" rx="9.5" ry="7" transform="rotate(-20 ${nx} ${ny})" class="st-note"/>`;
  const up = step < base + 4;
  g += `<line x1="${up ? nx + 8.6 : nx - 8.6}" x2="${up ? nx + 8.6 : nx - 8.6}" y1="${ny}" y2="${up ? ny - 46 : ny + 46}" class="st-stem"/>`;
  const acc = { '-2': '𝄫', '-1': '♭', 1: '♯', 2: '𝄪' }[note.a];
  if (acc) g += `<text x="${nx - 30}" y="${ny + 7}" class="st-acc">${acc}</text>`;
  return `<svg class="staff" viewBox="0 0 ${W} ${H}" role="img" aria-label="Nota en el pentagrama">${g}</svg>`;
}

// ---------- Aguja del afinador ----------
export function gauge() {
  let ticks = '';
  for (let c = -50; c <= 50; c += 10) {
    const a = (c / 50) * 60 * (Math.PI / 180);
    const r1 = c === 0 ? 118 : 126, r2 = 138;
    ticks += `<line x1="${160 + r1 * Math.sin(a)}" y1="${170 - r1 * Math.cos(a)}" x2="${160 + r2 * Math.sin(a)}" y2="${170 - r2 * Math.cos(a)}" class="g-tick ${c === 0 ? 'zero' : ''}"/>`;
  }
  return `<svg class="gauge" viewBox="0 0 320 190" aria-hidden="true">
    <path d="M ${160 - 138 * Math.sin(Math.PI / 3)} ${170 - 138 * Math.cos(Math.PI / 3)} A 138 138 0 0 1 ${160 + 138 * Math.sin(Math.PI / 3)} ${170 - 138 * Math.cos(Math.PI / 3)}" class="g-arc"/>
    <path d="M ${160 - 138 * Math.sin(Math.PI / 30)} ${170 - 138 * Math.cos(Math.PI / 30)} A 138 138 0 0 1 ${160 + 138 * Math.sin(Math.PI / 30)} ${170 - 138 * Math.cos(Math.PI / 30)}" class="g-ok"/>
    ${ticks}
    <g id="needle" class="g-needle"><line x1="160" y1="170" x2="160" y2="44"/></g>
    <circle cx="160" cy="170" r="9" class="g-hub"/>
    <text x="22" y="186" class="g-lbl">−50</text><text x="298" y="186" class="g-lbl" text-anchor="end">+50</text>
  </svg>`;
}

export const letterName = (l) => LETTERS[l];
export { noteName };
