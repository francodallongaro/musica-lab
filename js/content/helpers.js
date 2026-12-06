// Ayudas para escribir el contenido de las lecciones.
import { N, CHORDS, SCALES, IV, scaleNotes, chordNotes, pc, name, pcName } from '../music.js';
import { fretboard, marksForPcs, keyboard } from '../ui.js';
import { tab, chordShapes, chordDiagram, midiAt, scaleTab, tabLabels } from '../guitar.js';

// 'C4' -> 60
export function M(s) {
  const n = N(s.replace(/-?\d+$/, ''));
  const oct = +s.match(/-?\d+$/)[0];
  return (oct + 1) * 12 + [0, 2, 4, 5, 7, 9, 11][n.l] + n.a;
}
// Acorde cerrado desde una nota con octava
export const V = (root, q) => { const r = M(root); return CHORDS[q].iv.map((k) => r + IV[k][1]); };
// Escala ascendente (con octava) desde nota con octava
export const S = (root, t) => { const r = M(root); return [...SCALES[t].iv.map((k) => r + IV[k][1]), r + 12]; };

// Botones de sonido. kind: '' (intervalo: melódico + armónico) | 'seq' | 'chord' | 'prog' | 'swing'
export const P = (midis, label = '▶', kind = 'seq') => `<button class="playbtn" data-play="${midis.join(',')}" data-kind="${kind}">${label}</button>`;
export const PI = (a, b, label = '▶') => `<button class="playbtn" data-play="${a},${b}" data-kind="iv">${label}</button>`;
export const PC = (midis, label = '▶') => P(midis, label, 'chord');
export const PP = (chords, label = '▶ Escuchar progresión') => `<button class="playbtn" data-play="${chords.map((c) => c.join(',')).join(';')}" data-kind="prog">${label}</button>`;

export const table = (head, rows, cls = '') => `<div class="scroll"><table class="tbl ${cls}"><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
export const box = (title, html, kind = '') => `<div class="box ${kind}"><b>${title}</b>${html}</div>`;
export const steps = (items) => `<ol class="steps">${items.map((i) => `<li>${i}</li>`).join('')}</ol>`;

// Teclado con notas MIDI concretas. labels opcional (p.ej. dedos)
export function KB(midis, { labels = [], from, octaves = 2, rootIdx = 0 } = {}) {
  const lo = Math.min(...midis);
  const start = from ?? (lo - (lo % 12));
  const marks = {};
  midis.forEach((m, i) => { marks[m] = { kind: i === rootIdx ? 'root' : 'tone', label: labels[i] ?? pcName(m % 12) }; });
  const oct = Math.max(octaves, Math.ceil((Math.max(...midis) - start + 1) / 12));
  return keyboard({ from: start, octaves: Math.min(3, oct), marks, tap: true });
}

// Mástil con notas de una escala/acorde
const deg = (root) => (p) => ['R', '♭2', '2', '♭3', '3', '4', '♭5', '5', '♭6', '6', '♭7', '7'][(p - pc(root) + 12) % 12];
export const FB = (r, type, { frets = 15, chord = false, names = false } = {}) => {
  const root = N(r);
  const notes = chord ? chordNotes(root, type) : scaleNotes(root, type);
  return fretboard(marksForPcs(notes.map(pc), pc(root), names ? (p) => pcName(p) : deg(root), { frets }));
};
export const FBmarks = (marks, frets = 15) => fretboard(marks, { frets });

// Tablatura: lista de [cuerda, traste] o [[c,t],[c,t]] (simultáneas)
export function T(list, { labels, title } = {}) {
  const ev = list.map((e) => (Array.isArray(e[0]) ? e.map(([s, f]) => ({ s, f })) : { s: e[0], f: e[1], m: midiAt(e[0], e[1]) }));
  const lbl = labels ?? ev.map((e) => (Array.isArray(e) ? '' : pcName(e.m % 12)));
  return tab(ev, { labels: lbl, title });
}
export const tabMidis = (list) => list.map((e) => (Array.isArray(e[0]) ? e.map(([s, f]) => midiAt(s, f)) : midiAt(e[0], e[1])));
// Botón que toca una tablatura (columnas simultáneas como acorde)
export const PT = (list, label = '▶ Escuchar', kind = 'tab') => `<button class="playbtn" data-play="${tabMidis(list).map((x) => (Array.isArray(x) ? x.join('+') : x)).join(',')}" data-kind="${kind}">${label}</button>`;

// Diagramas de acordes de guitarra
export const CD = (list) => `<div class="diagrams">${list.map(([r, q, i = 0]) => { const sh = chordShapes(N(r), q); const f = sh[Math.min(i, sh.length - 1)]; return f ? chordDiagram(f, name(N(r)) + CHORDS[q].sym) : ''; }).join('')}</div>`;
export const CDf = (list) => `<div class="diagrams">${list.map(([title, frets]) => chordDiagram(frets, title)).join('')}</div>`;
export const scaleTabHtml = (r, t, opts = {}) => { const root = N(r); const ev = scaleTab(root, scaleNotes(root, t).map(pc), opts); return tab(ev, { labels: ev.map((e) => deg(root)(e.m % 12)), title: opts.title }); };
export const voicingMidis = (frets) => frets.map((f, i) => (f === null ? null : [40, 45, 50, 55, 59, 64][i] + f)).filter((x) => x !== null);

export { N, name, pcName, chordNotes, scaleNotes, pc, tabLabels };
