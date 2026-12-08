// Gimnasio: ejercicios para practicar sin instrumento (y sin internet).
// Tocás en el piano o en el mástil de la pantalla y la app te corrige.
import { N, name, pc, pcName, IV, SCALES, CHORDS, scaleNotes, chordNotes, chordName, transpose, diatonic, rand, shuffle } from './music.js';
import { playMidi, audioCtx } from './audio.js';
import { keyboard, fretboard, esc } from './ui.js';
import { GEN, LICKS, PROGS } from './exercises.js';
import { tab, chordDiagram, allVoicings } from './guitar.js';
import { ALL_LICKS, ARTISTS, playLick } from './licks.js';
import { state, save, touchStreak, srsUpdate, dueDrills, markDaily } from './store.js';
import { onInput, held, midiState } from './input.js';
let unsubInput = null;
const dropInput = () => { if (unsubInput) unsubInput(); unsubInput = null; };

const ICO = { 'Piano táctil': '🎹', 'Mástil táctil': '🎸', Teoría: '♮', 'Oído (con auriculares)': '🎧', Mezcla: '✈︎' };
const LV = ['Básico', 'Intermedio', 'Avanzado'];
const ROOTS = [['C', 'G', 'F', 'D', 'A'], ['C', 'G', 'D', 'A', 'E', 'F', 'Bb', 'Eb'], ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'F', 'Bb', 'Eb', 'Ab', 'Db']];
const NAT = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const ALL = ['C', 'C#', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
const TUN = [64, 59, 55, 50, 45, 40]; // cuerda 1..6
const STR = ['', '1ª (mi aguda)', '2ª (si)', '3ª (sol)', '4ª (re)', '5ª (la)', '6ª (mi grave)'];
const IVS = [['m2', 'M2', 'm3', 'M3', 'P5', 'P8'], ['m2', 'M2', 'm3', 'M3', 'P4', 'P5', 'M6', 'P8'], ['m2', 'M2', 'm3', 'M3', 'P4', 'A4', 'P5', 'm6', 'M6', 'm7', 'M7']];
const CH = [['maj', 'min'], ['maj', 'min', 'dim', 'aug', 'sus2', 'sus4'], ['maj7', 'm7', 'dom7', 'm7b5', 'dim7', 'sus4']];
const SC = [['major', 'pentMinor'], ['major', 'aeolian', 'pentMinor', 'pentMajor', 'blues', 'harmonic'], ['dorian', 'phrygian', 'lydian', 'mixolydian', 'locrian', 'melodic', 'harmonic']];
const semis = (iv) => (iv === 'P8' ? 12 : IV[iv][1]);
const ivName = (iv) => (iv === 'P8' ? 'octava' : IV[iv][2]);
const spell = (notes) => Object.fromEntries(notes.map((n) => [pc(n), name(n)]));
const midiNear = (p, lo = 48) => lo + ((p - lo) % 12 + 12) % 12;

// ---------- Generadores ----------
const G = {
  // Piano táctil
  kChord(lv) {
    const r = N(rand(ROOTS[lv])); const q = rand(CH[lv]); const ns = chordNotes(r, q);
    const inv = lv === 2 && Math.random() < 0.35 && ns.length === 3;
    const bass = inv ? rand(ns.slice(1)) : null;
    return { kind: 'kbset', prompt: `Marcá el acorde <b>${chordName(r, q)}${bass ? '/' + name(bass) : ''}</b>`, pcs: ns.map(pc), bass: bass ? pc(bass) : null, names: spell(ns),
      explain: `${chordName(r, q)} = ${ns.map(name).join(' – ')} (${CHORDS[q].iv.map((k) => IV[k][2]).join(', ')}).${bass ? ` Con ${name(bass)} como nota más grave.` : ''}`,
      hint: `Fórmula de ${CHORDS[q].name}: ${CHORDS[q].iv.map((k) => IV[k][1]).join(' · ')} semitonos desde la raíz.` };
  },
  kScale(lv) {
    const t = rand(SC[lv]); const r = N(rand(t === 'major' || t === 'pentMajor' || t === 'lydian' || t === 'mixolydian' ? ROOTS[lv] : ['A', 'E', 'D', 'G', 'B', 'C', 'F#'].slice(0, 3 + lv * 2)));
    const ns = scaleNotes(r, t);
    return { kind: 'kbseq', prompt: `Tocá la escala <b>${name(r)} ${SCALES[t].name.toLowerCase()}</b> subiendo, desde ${name(r)} hasta ${name(r)}`, seq: [...ns, r].map(pc), names: [...ns, r].map(name),
      explain: `${ns.map(name).join(' – ')} – ${name(r)}`, hint: `Fórmula: ${SCALES[t].iv.map((k) => DEGN[k] || k).join(' ')}` };
  },
  kInterval(lv) {
    const iv = rand(IVS[lv]); const r = 50 + Math.floor(Math.random() * 10); const up = lv === 0 || Math.random() < 0.75;
    const target = up ? r + semis(iv) : r - semis(iv);
    return { kind: 'kbone', prompt: `La tecla marcada es <b>${pcName(r)}</b>. Tocá una <b>${ivName(iv)}</b> ${up ? 'arriba' : 'abajo'}`, root: r, from: 36, octaves: 3, ok: (m) => m === target, answer: [target], pair: [r, target],
      explain: `${ivName(iv)} = ${semis(iv)} semitonos ${up ? 'arriba' : 'abajo'}: ${pcName(target)}.` };
  },
  kDiatonic(lv) {
    const k = N(rand(ROOTS[Math.min(lv, 1)])); const sev = lv === 2; const ch = diatonic(k, 'major', sev); const i = Math.floor(Math.random() * 7); const c = ch[i];
    return { kind: 'kbset', prompt: `En <b>${name(k)} mayor</b>, marcá el acorde <b>${c.roman}</b>`, pcs: c.notes.map(pc), names: spell(c.notes),
      explain: `El ${c.roman} de ${name(k)} es <b>${chordName(c.root, c.q)}</b>: ${c.notes.map(name).join(' – ')}. Grados: ${ch.map((x) => x.roman).join(' ')}.`, hint: `Escala de ${name(k)}: ${scaleNotes(k, 'major').map(name).join(' ')}. Desde el grado ${i + 1}, salteá una nota.` };
  },
  kNote(lv) {
    const n = N(rand(lv === 0 ? NAT : ALL)); const p = pc(n);
    return { kind: 'kbone', prompt: `Tocá <b>${name(n)}</b>${lv === 2 ? ' (cualquier octava, rápido)' : ''}`, ok: (m) => m % 12 === p, answer: [midiNear(p, 48), midiNear(p, 60)], explain: lv === 0 ? 'Do está a la izquierda del grupo de 2 negras; Fa a la izquierda del grupo de 3.' : '' };
  },
  // Mástil táctil

  kEcho(lv) {
    const k = N(rand([['C'], ['C', 'G', 'F'], ['C', 'G', 'F', 'D', 'A', 'Bb']][lv])); const sc = scaleNotes(k, 'major');
    const len = [3, 5, 6][lv]; let i = 0; const idx = [0];
    for (let j = 1; j < len; j++) { i = Math.max(0, Math.min(7, i + (lv === 2 && Math.random() < 0.35 ? rand([-3, -2, 2, 3, 4]) : rand([-1, 1, 1, 2])))); idx.push(i); }
    const base = midiNear(pc(k), 55); const mids = idx.map((d) => base + (d >= 7 ? 12 : 0) + ((pc(sc[d % 7]) - pc(k) + 12) % 12));
    return { kind: 'kbseq', echo: mids, prompt: `Escuchá la melodía (${len} notas, en ${name(k)} mayor) y repetila en el piano`, seq: mids.map((m) => m % 12), names: idx.map((d) => name(sc[d % 7])), explain: `Era: ${idx.map((d) => name(sc[d % 7])).join(' – ')}. Empieza en la tónica (${name(k)}).`, hint: `Empieza en ${name(k)}. Las notas son de la escala de ${name(k)} mayor: ${sc.map(name).join(' ')}.` };
  },
  fName(lv) {
    const max = lv === 0 ? 5 : 12; let s, f, m;
    do { s = 1 + Math.floor(Math.random() * 6); f = Math.floor(Math.random() * (max + 1)); m = TUN[s - 1] + f; } while (lv === 0 && [1, 3, 6, 8, 10].includes(m % 12));
    const ans = pcName(m); const pool = lv === 0 ? NAT.map((x) => name(N(x))) : [...new Set(Array.from({ length: 12 }, (_, i) => pcName(i)))];
    return { kind: 'choice', prompt: `¿Qué nota es la marcada? <small>(cuerda ${STR[s]}, traste ${f})</small>`, visual: fretboard([{ s, f, kind: 'root', label: '?' }], { frets: Math.max(max, 12) }), options: shuffle([ans, ...shuffle(pool.filter((x) => x !== ans)).slice(0, 3)]), answer: ans, explain: `Cuerda al aire ${pcName(TUN[s - 1])} + ${f} semitonos = ${ans}.` };
  },
  tCifrado(lv) {
    const LAT = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'];
    const QR = { maj: 'mayor', min: 'menor', dom7: 'séptima (dominante)', maj7: 'séptima mayor', m7: 'menor séptima', m7b5: 'menor séptima con quinta bemol', dim: 'disminuido', dim7: 'disminuido con séptima disminuida', aug: 'aumentado', sus4: 'con cuarta suspendida', sus2: 'con segunda suspendida' };
    const QS = [['maj', 'min', 'dom7'], ['maj', 'min', 'dom7', 'maj7', 'm7', 'sus4'], ['maj7', 'm7', 'dom7', 'm7b5', 'dim7', 'aug', 'sus2', 'sus4']][lv];
    const r = N(rand(ROOTS[lv])); const q = rand(QS); const ns = chordNotes(r, q);
    const read = (n, qq) => `${LAT[n.l]}${n.a ? (n.a > 0 ? ' sostenido' : ' bemol') : ''} ${QR[qq]}`;
    const sym = chordName(r, q);
    if (Math.random() < 0.5) {
      const others = shuffle(QS.filter((x) => x !== q)).slice(0, 3).map((x) => read(r, x));
      return { kind: 'choice', prompt: `¿Cómo se lee <b>${sym}</b>?`, options: shuffle([read(r, q), ...others]), answer: read(r, q), explain: `${sym} = ${read(r, q)}: ${ns.map(name).join(' – ')}.` };
    }
    const ans = ns.map(name).join(' – ');
    const wrong = shuffle(Object.keys(QR).filter((x) => x !== q && CHORDS[x])).slice(0, 3).map((x) => chordNotes(r, x).map(name).join(' – '));
    return { kind: 'choice', prompt: `¿Qué notas tiene <b>${sym}</b>?`, options: shuffle([ans, ...wrong]), answer: ans, explain: `${sym}: ${CHORDS[q].iv.map((k) => IV[k][2]).join(', ')} → ${ans}.` };
  },
  eTrans(lv) {
    const len = [3, 5, 7][lv];
    const L = rand(ALL_LICKS.filter((l) => l.notes.length >= len && (lv > 0 || !l.notes.slice(0, len).some((n) => n.to !== n.m))));
    const ns = L.notes.slice(0, len);
    return { kind: 'fbseq', byPitch: true, hear: { ...L, notes: ns }, seq: ns.map((n) => [n.s, n.f]), pitches: ns.map((n) => n.to), start: 1, frets: Math.max(15, ...ns.map((n) => n.f)),
      prompt: `Escuchá la frase (${len} notas, estilo ${ARTISTS[L.artist].name}) y encontrala en el mástil`, sub: L.name,
      explain: `Era ${ns.map((n) => pcName(n.to)).join(' – ')}${ns.some((n) => n.to !== n.m) ? ' (con bend: la nota a la que llegás cuenta)' : ''}. Es el comienzo del lick «${L.name}» (Practicar › Licks).` };
  },
  fTab(lv) {
    const pairs = (t) => t.every((e) => Array.isArray(e) && typeof e[0] === 'number' && e.length === 2);
    let seq, title;
    const licks = Object.values(LICKS).filter((l) => pairs(l.tab) && l.tab.length <= 10);
    if (lv > 0 && Math.random() < 0.6 && licks.length) { const L = rand(licks); seq = L.tab.slice(0, lv === 1 ? 6 : 10); title = L.name; }
    else {
      const r = rand([5, 7, 8, 3, 10]); const box = [[6, 0], [6, 3], [5, 0], [5, 2], [4, 0], [4, 2], [3, 0], [3, 2], [2, 0], [2, 3], [1, 0], [1, 3]].map(([s, f]) => [s, f + r]);
      let k = Math.floor(Math.random() * 6); seq = [];
      for (let j = 0; j < [4, 6, 8][lv]; j++) { seq.push(box[k]); k = Math.max(0, Math.min(box.length - 1, k + rand([-1, 1, 1, 2, -2]))); }
      title = 'Frase en la pentatónica';
    }
    return { kind: 'fbseq', prompt: `Leé la tablatura y tocala en el mástil, nota por nota`, sub: title, seq, frets: 15, explain: `${seq.map(([s, f]) => pcName(TUN[s - 1] + f)).join(' – ')}. Recordá: la línea de arriba de la tablatura es la 1ª cuerda (mi aguda).` };
  },
  fChordName(lv) {
    const r = N(rand(ROOTS[Math.min(lv + 1, 2)])); const q = rand(CH[lv]); const vs = allVoicings(r, q); if (!vs.length) return G.fChordName(lv);
    const v = rand(vs); const ans = chordName(r, q);
    const wrong = [...new Set([...CH[lv].filter((x) => x !== q).map((x) => chordName(r, x)), chordName(transpose(r, 'P5'), q), chordName(transpose(r, 'P4'), q)])];
    return { kind: 'choice', prompt: '¿Qué acorde es este?', visual: `<div class="diagrams">${chordDiagram(v.frets, '?')}</div>`, strum: v.frets, options: shuffle([ans, ...shuffle(wrong).slice(0, 3)]), answer: ans,
      explain: `Notas: ${v.frets.map((f, i) => (f === null ? null : pcName(TUN[5 - i] + f))).filter(Boolean).join(' ')}. Buscá la nota más grave (suele ser la raíz) y la 3ª.` };
  },
  fPower(lv) {
    const n = N(rand(lv === 0 ? ['E', 'F', 'G', 'A', 'B', 'C', 'D'] : ALL)); const p = pc(n); const s = lv === 2 ? rand([6, 5, 4]) : lv === 1 ? rand([6, 5]) : 6;
    let f = (p - TUN[s - 1] % 12 + 12) % 12; if (f === 0 && lv > 0) f = 12;
    const set = [[s, f], [s - 1, f + 2], [s - 2, f + 2 + (s - 2 === 2 ? 1 : 0)]];
    return { kind: 'fbset', prompt: `Marcá el <b>power chord ${name(n)}5</b> con la raíz en la cuerda <b>${STR[s]}</b> (raíz, 5ª y octava)`, frets: 15, set, explain: `Raíz en traste ${f}, la 5ª y la octava dos trastes más arriba en las cuerdas siguientes${s === 4 ? ' (la octava en la 2ª cuerda sube un traste más)' : ''}.` };
  },
  fNote(lv) {
    const s = lv === 0 ? rand([6, 5]) : rand([1, 2, 3, 4, 5, 6]); const n = N(rand(lv === 2 ? ALL : NAT)); const p = pc(n); const max = lv === 0 ? 12 : 15;
    return { kind: 'fbone', prompt: `Tocá <b>${name(n)}</b> en la cuerda <b>${STR[s]}</b>`, frets: max, ok: (ss, f) => ss === s && (TUN[s - 1] + f) % 12 === p,
      answer: [...Array(max + 1).keys()].filter((f) => (TUN[s - 1] + f) % 12 === p).map((f) => [s, f]), explain: 'Referencias: traste 5 y 7 (puntos), traste 12 = misma nota que al aire.' };
  },
  fAll(lv) {
    const n = N(rand(lv === 2 ? ALL : NAT)); const p = pc(n); const max = lv === 0 ? 5 : 12;
    const pos = []; for (let s = 1; s <= 6; s++) for (let f = 0; f <= max; f++) if ((TUN[s - 1] + f) % 12 === p) pos.push([s, f]);
    return { kind: 'fbset', prompt: `Marcá <b>todos</b> los <b>${name(n)}</b> del traste 0 al ${max}`, frets: max, set: pos, explain: `Hay ${pos.length}. Patrón: la misma nota está 2 cuerdas más abajo y 2 trastes más arriba (salvo al cruzar la 2ª cuerda: 3 trastes).` };
  },
  fChord(lv) {
    const r = N(rand(ROOTS[Math.min(lv, 1)])); const q = rand(CH[lv]); const ns = chordNotes(r, q); const pcs = ns.map(pc);
    let f0 = (pc(r) - 4 + 12) % 12; if (f0 > 8) f0 -= 5; f0 = Math.max(lv === 0 ? 0 : 1, f0);
    const lo = lv === 0 ? 0 : f0, hi = lv === 0 ? 3 : f0 + 3;
    const pos = []; for (let s = 1; s <= 6; s++) for (let f = lo; f <= hi; f++) if (pcs.includes((TUN[s - 1] + f) % 12)) pos.push([s, f]);
    return { kind: 'fbset', prompt: `Marcá todas las notas de <b>${chordName(r, q)}</b> (${ns.map(name).join(' ')}) entre los trastes <b>${lo} y ${hi}</b>`, frets: Math.max(12, hi + 1), win: [lo, hi], set: pos, names: spell(ns),
      explain: 'Así aparecen las formas de acorde (CAGED): las notas del acorde agrupadas en una zona del mástil.' };
  },
  fScale(lv) {
    const t = rand([['pentMinor'], ['pentMinor', 'blues', 'pentMajor'], ['major', 'dorian', 'mixolydian', 'aeolian']][lv]);
    const r = N(rand(['A', 'G', 'E', 'C', 'D', 'B', 'F#'].slice(0, 3 + lv * 2))); const f0 = (pc(r) - 4 + 12) % 12 || 12;
    const ns = scaleNotes(r, t); const pcs = ns.map(pc); const lo = t === 'major' || t === 'dorian' || t === 'mixolydian' || t === 'aeolian' ? f0 - 1 : f0, hi = f0 + 3;
    const pos = []; for (let s = 1; s <= 6; s++) for (let f = Math.max(0, lo); f <= hi; f++) if (pcs.includes((TUN[s - 1] + f) % 12)) pos.push([s, f]);
    return { kind: 'fbset', prompt: `Marcá la escala <b>${name(r)} ${SCALES[t].name.toLowerCase()}</b> entre los trastes <b>${Math.max(0, lo)} y ${hi}</b> (tónica en la 6ª cuerda, traste ${f0})`, frets: 15, win: [Math.max(0, lo), hi], set: pos, names: spell(ns), root: pc(r),
      explain: `${ns.map(name).join(' – ')}. Es la «caja» que usás para improvisar en ${name(r)}.` };
  },
  fInterval(lv) {
    const iv = rand(IVS[lv].filter((x) => x !== 'P8' || lv === 0)); const s = rand([6, 5, 4]); const f = 1 + Math.floor(Math.random() * 6); const m = TUN[s - 1] + f; const target = m + semis(iv);
    return { kind: 'fbone', prompt: `La nota marcada es <b>${pcName(m)}</b>. Tocá su <b>${ivName(iv)}</b> arriba (en cualquier cuerda)`, frets: 12, mark: [s, f], ok: (ss, ff) => TUN[ss - 1] + ff === target,
      answer: [1, 2, 3, 4, 5, 6].map((x) => [x, target - TUN[x - 1]]).filter(([, x]) => x >= 0 && x <= 12), pair: [m, target], explain: `${ivName(iv)} = ${semis(iv)} semitonos. Formas: 5ª = cuerda de abajo +2 trastes; 4ª = cuerda de abajo, mismo traste; octava = 2 cuerdas abajo +2.` };
  },
};
const DEGN = { P1: '1', m2: '♭2', M2: '2', m3: '♭3', M3: '3', P4: '4', A4: '♯4', d5: '♭5', P5: '5', m6: '♭6', M6: '6', m7: '♭7', M7: '7' };


const CIRCLE = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F'];
const REL = { C: 'A', G: 'E', D: 'B', A: 'F#', E: 'C#', B: 'G#', 'F#': 'D#', Db: 'Bb', Ab: 'F', Eb: 'C', Bb: 'G', F: 'D' };
const SIG = { C: 'ninguna alteración', G: '1 ♯', D: '2 ♯', A: '3 ♯', E: '4 ♯', B: '5 ♯', 'F#': '6 ♯', Db: '5 ♭', Ab: '4 ♭', Eb: '3 ♭', Bb: '2 ♭', F: '1 ♭' };
const nm = (x) => name(N(x));
const qCircle = () => {
  const k = rand(CIRCLE); const i = CIRCLE.indexOf(k); const t = Math.floor(Math.random() * 5);
  const opts = (ans, pool) => shuffle([ans, ...shuffle(pool.filter((x) => x !== ans)).slice(0, 3)]);
  if (t === 0) return { kind: 'choice', prompt: `¿Cuál es la relativa menor de <b>${nm(k)} mayor</b>?`, options: opts(nm(REL[k]) + 'm', Object.values(REL).map((x) => nm(x) + 'm')), answer: nm(REL[k]) + 'm', explain: 'La relativa menor está en el grado 6 (una 3ª menor abajo) y comparte la armadura.' };
  if (t === 1) return { kind: 'choice', prompt: `En el círculo de quintas, ¿qué tonalidad viene <b>después</b> de ${nm(k)} (sentido horario)?`, options: opts(nm(CIRCLE[(i + 1) % 12]), CIRCLE.map(nm)), answer: nm(CIRCLE[(i + 1) % 12]), explain: 'Sentido horario = una 5ª justa arriba (y un ♯ más / un ♭ menos).' };
  if (t === 2) return { kind: 'choice', prompt: `¿Qué tonalidad mayor tiene <b>${SIG[k]}</b>?`, options: opts(nm(k), CIRCLE.map(nm)), answer: nm(k), explain: 'Sostenidos: G D A E B F♯. Bemoles: F B♭ E♭ A♭ D♭.' };
  if (t === 3) return { kind: 'choice', prompt: `¿Cuál es la dominante (V) de <b>${nm(k)}</b>?`, options: opts(nm(CIRCLE[(i + 1) % 12]), CIRCLE.map(nm)), answer: nm(CIRCLE[(i + 1) % 12]), explain: 'La dominante es la tonalidad vecina en sentido horario.' };
  return { kind: 'choice', prompt: `¿Cuál es la subdominante (IV) de <b>${nm(k)}</b>?`, options: opts(nm(CIRCLE[(i + 11) % 12]), CIRCLE.map(nm)), answer: nm(CIRCLE[(i + 11) % 12]), explain: 'La subdominante es la vecina en sentido antihorario.' };
};
const qDegree = () => {
  const k = N(rand(['C', 'G', 'D', 'A', 'E', 'F', 'Bb', 'Eb'])); const sc = scaleNotes(k, 'major'); const d = Math.floor(Math.random() * 7);
  const ans = name(sc[d]);
  if (Math.random() < 0.5) return { kind: 'choice', prompt: `¿Cuál es el <b>grado ${d + 1}</b> de ${name(k)} mayor?`, options: shuffle([ans, ...shuffle(sc.filter((_, j) => j !== d).map(name)).slice(0, 3)]), answer: ans, explain: `${name(k)} mayor: ${sc.map(name).join(' ')}.` };
  return { kind: 'choice', prompt: `En ${name(k)} mayor, ¿qué grado es <b>${ans}</b>?`, options: shuffle([String(d + 1), ...shuffle(['1', '2', '3', '4', '5', '6', '7'].filter((x) => x !== String(d + 1))).slice(0, 3)]), answer: String(d + 1), explain: `${name(k)} mayor: ${sc.map((n, j) => `${j + 1}:${name(n)}`).join(' ')}.` };
};
const chordAt = (key, [iv, q]) => { const r = transpose(key, iv); const b = 55 + ((pc(r) - 7 + 12) % 12); return CHORDS[q].iv.map((x) => b + IV[x][1]); };
const qProgEar = () => {
  const ks = ['pop', 'vi', 'cadence', 'epic', 'borrow', 'flat7', 'blues12', 'jazzy'].filter((x) => PROGS[x]); const k = rand(ks); const P = PROGS[k]; const key = N(P.minor ? 'A' : 'C');
  return { kind: 'ear', prompt: '¿Qué progresión suena?', ear: P.chords.slice(0, 4).map((c) => chordAt(key, c)), options: shuffle([P.name, ...shuffle(ks.filter((x) => x !== k).map((x) => PROGS[x].name)).slice(0, 3)]), answer: P.name, explain: P.tip || '' };
};
const qDegreeEar = () => {
  const key = N('C'); const d = Math.floor(Math.random() * 7); const sc = scaleNotes(key, 'major'); const note = 60 + ((pc(sc[d]) + 12) % 12);
  return { kind: 'ear', prompt: 'Escuchá la cadencia (C mayor) y la nota final. ¿Qué grado es?', ear: [chordAt(key, ['P1', 'maj']), chordAt(key, ['P4', 'maj']), chordAt(key, ['P5', 'maj']), chordAt(key, ['P1', 'maj']), note], options: ['1', '2', '3', '4', '5', '6', '7'], answer: String(d + 1), explain: `Era ${name(sc[d])} (grado ${d + 1}). Cantá desde la tónica hasta la nota para encontrarla.` };
};

// Ejercicios de teoría y oído: reutilizan los generadores de las lecciones.
const gen = (name, params = {}) => () => GEN[name](params);
const THEORY = {
  tNotes: [gen('noteNames'), gen('enharmonic')],
  tIntervals: [gen('intervalName'), gen('intervalBuild')],
  tKeys: [gen('keySig'), gen('scaleMissing', { types: ['major', 'aeolian', 'dorian', 'mixolydian'] })],
  tChords: [gen('chordSpell', { types: ['maj', 'min', 'dim', 'aug', 'maj7', 'm7', 'dom7'] }), gen('chordName')],
  tHarmony: [gen('diatonic'), gen('diatonic', { sevenths: true }), gen('modeFormula'), gen('modeParent')],
  tComp: [gen('compQuiz')],
  tCircle: [qCircle],
  tDegrees: [qDegree],
  eProg: [qProgEar],
  eDegree: [qDegreeEar],
  eIntervals: [gen('intervalEar')],
  eChords: [gen('chordEar', { types: ['maj', 'min', 'dim', 'aug'] }), gen('chordEar', { types: ['maj7', 'm7', 'dom7'] })],
  eModes: [gen('modeEar')],
};

export const DRILLS = [
  { g: 'Piano táctil', id: 'kChord', name: 'Acordes en el piano', d: 'Marcá las teclas del acorde y comprobá' },
  { g: 'Piano táctil', id: 'kScale', name: 'Escalas en el piano', d: 'Tocá la escala nota por nota' },
  { g: 'Piano táctil', id: 'kDiatonic', name: 'Grados de una tonalidad', d: '«Tocá el V de D mayor»' },
  { g: 'Piano táctil', id: 'kInterval', name: 'Intervalos en el piano', d: 'Desde una tecla marcada' },
  { g: 'Piano táctil', id: 'kEcho', name: 'Repetí la melodía', d: 'Escuchás y la tocás de oído' },
  { g: 'Piano táctil', id: 'kNote', name: 'Ubicar notas', d: 'Encontrá la tecla rápido' },
  { g: 'Mástil táctil', id: 'fNote', name: 'Notas en el mástil', d: 'Una nota en una cuerda' },
  { g: 'Mástil táctil', id: 'fName', name: '¿Qué nota es?', d: 'Nombrá la nota marcada' },
  { g: 'Mástil táctil', id: 'fTab', name: 'Leer tablatura', d: 'Tocá la tab en el mástil' },
  { g: 'Mástil táctil', id: 'fChordName', name: '¿Qué acorde es?', d: 'Reconocé el diagrama' },
  { g: 'Mástil táctil', id: 'fPower', name: 'Power chords', d: 'Raíz, 5ª y octava' },
  { g: 'Mástil táctil', id: 'fAll', name: 'Todas las posiciones', d: 'Marcá todas las C, todas las F♯…' },
  { g: 'Mástil táctil', id: 'fScale', name: 'Cajas de escalas', d: 'Pentatónica, blues, modos' },
  { g: 'Mástil táctil', id: 'fChord', name: 'Acordes en el mástil', d: 'Notas del acorde en una zona' },
  { g: 'Mástil táctil', id: 'fInterval', name: 'Formas de intervalos', d: '5ª, 4ª, octava… en el mástil' },
  { g: 'Teoría', id: 'tNotes', name: 'Nombres de notas', d: 'Do-Re-Mi ↔ letras, enarmónicos' },
  { g: 'Teoría', id: 'tIntervals', name: 'Intervalos', d: 'Nombrar y construir' },
  { g: 'Teoría', id: 'tKeys', name: 'Tonalidades y escalas', d: 'Armaduras, notas que faltan' },
  { g: 'Teoría', id: 'tChords', name: 'Acordes', d: 'Deletrear y nombrar' },
  { g: 'Teoría', id: 'tHarmony', name: 'Armonía y modos', d: 'Grados, séptimas, modos' },
  { g: 'Teoría', id: 'tCircle', name: 'Círculo de quintas', d: 'Relativas, armaduras, V y IV' },
  { g: 'Teoría', id: 'tCifrado', name: 'Cifrado americano', d: '«F♯m7♭5» → cómo se lee y qué notas tiene' },
  { g: 'Teoría', id: 'tDegrees', name: 'Grados de la escala', d: '«¿Cuál es el 6 de E?»' },
  { g: 'Teoría', id: 'tComp', name: 'Composición', d: 'Preguntas de la ruta de composición' },
  { g: 'Oído (con auriculares)', id: 'eIntervals', name: 'Intervalos de oído', d: 'Escuchá y reconocé' },
  { g: 'Oído (con auriculares)', id: 'eChords', name: 'Acordes de oído', d: 'Mayor, menor, 7…' },
  { g: 'Oído (con auriculares)', id: 'eProg', name: 'Progresiones de oído', d: 'I–V–vi–IV, blues, épica…' },
  { g: 'Oído (con auriculares)', id: 'eDegree', name: 'Grados de oído', d: 'Qué nota es dentro de la tonalidad' },
  { g: 'Oído (con auriculares)', id: 'eTrans', name: 'Sacar frases de oído', d: 'Escuchás un lick y lo encontrás en el mástil' },
  { g: 'Oído (con auriculares)', id: 'eModes', name: 'Modos de oído', d: 'El color de cada modo' },
  { g: 'Mezcla', id: 'mix', name: 'Mezcla para el vuelo', d: 'Un poco de todo, 15 preguntas' },
  { g: 'Mezcla', id: 'repaso', name: 'Repaso del día', d: 'Lo que fallaste, para que no se olvide' },
];
const leafQ = (id, lv) => { const q = G[id] ? G[id](lv) : rand(THEORY[id])(); q._d = id; q._lv = lv; return q; };
let reviewPool = [];
const makeQ = (id, lv) => {
  if (id === 'mix') return leafQ(rand(DRILLS.filter((d) => d.id !== 'mix' && d.id !== 'repaso' && !d.id.startsWith('e'))).id, lv);
  if (id === 'repaso') {
    if (!reviewPool.length) return makeQ('mix', lv);
    const k = rand(reviewPool).split(':'); return leafQ(k[0], +k[1]);
  }
  return leafQ(id, lv);
};
// Temas para repasar hoy (los más fallados pesan más).
export const reviewTopics = () => dueDrills().filter(([k]) => DRILLS.some((d) => d.id === k.split(':')[0]));
const drillName = (k) => DRILLS.find((d) => d.id === k.split(':')[0])?.name || k;

// ---------- Vista ----------
export function gymView(view, preset = {}) {
  state.gym = state.gym || {};
  let lv = state.settings.gymLevel ?? 0;
  let alive = true;

  const home = () => {
    const groups = [...new Set(DRILLS.map((d) => d.g))];
    view.innerHTML = `<section class="band gym">
      <h1>Practicar</h1>
      <p class="lead">Ejercicios cortos para practicar sin instrumento: tocás en la pantalla y la app te corrige. Funcionan sin internet.</p>
      <div class="gym-top">
        ${reviewTopics().length ? `<a class="card quick-card gym-mix" href="#gimnasio-repaso"><b>Repaso del día</b><span>${reviewTopics().length} temas que fallaste · 5 minutos</span><i>→</i></a>` : `<a class="card quick-card gym-mix" href="#gimnasio-mix"><b>Mezcla rápida</b><span>15 preguntas de todo un poco · 5 minutos</span><i>→</i></a>`}
        <div class="field"><span class="eyebrow">Dificultad de los ejercicios</span><div class="segmented gym-lv">${LV.map((l, i) => `<button data-lv="${i}" class="${i === lv ? 'on' : ''}">${l}</button>`).join('')}</div></div>
      </div>
      <div class="quick gym-more"><a class="card quick-card" href="#tecnica"><b>Técnica con micrófono</b><span>Bends afinados, vibrato y ritmo: la app te mide</span><i>→</i></a><a class="card quick-card" href="#licks"><b>Licks por artista</b><span>B.B. King, Clapton, Gilmour, Page, Mayer, The Edge · ${Object.keys(state.licks || {}).length}/${ALL_LICKS.length} aprendidos</span><i>→</i></a></div>
      ${groups.filter((g) => g !== 'Mezcla').map((g, gi) => `<details class="disclosure gym-sec" ${gi < 2 ? 'open' : ''}><summary>${g} <small>${DRILLS.filter((d) => d.g === g).length}</small></summary><div class="gym-grid" data-g="${gi}">${DRILLS.filter((d) => d.g === g).map((d) => { const r = state.gym[d.id + ':' + lv]; return `<a class="gym-card" href="#gimnasio-${d.id}"><i class="gc-ico">${ICO[d.g]}</i><b>${d.name}</b><span>${d.d}</span>${r ? `<small>Mejor: ${Math.round(r.best * 100)}%</small><span class="mini-bar"><i style="width:${Math.round(r.best * 100)}%"></i></span>` : ''}</a>`; }).join('')}</div></details>`).join('')}
    </section>`;
    view.querySelectorAll('[data-lv]').forEach((b) => (b.onclick = () => { lv = +b.dataset.lv; state.settings.gymLevel = lv; save(); home(); }));
  };

  const session = (id) => {
    const D = DRILLS.find((d) => d.id === id);
    if (id === 'repaso') reviewPool = reviewTopics().flatMap(([k, v]) => Array(1 + Math.min(4, v.miss || 0)).fill(k));
    const total = id === 'mix' || id === 'repaso' ? 15 : 10;
    let i = 0, score = 0, streak = 0, best = 0, curQ = null;
    const per = {};
    const next = () => {
      if (!alive) return;
      if (i >= total) return finish();
      i++;
      curQ = makeQ(id, lv);
      ask(curQ);
    };
    const finish = () => {
      const pct = score / total; const key = id + ':' + lv; const prev = state.gym[key] || { best: 0, plays: 0 };
      state.gym[key] = { best: Math.max(prev.best, pct), plays: prev.plays + 1 };
      for (const [k, r] of Object.entries(per)) srsUpdate(k, r.ok, r.n);
      if (id === 'mix' || id === 'repaso') markDaily('review');
      const weak = Object.entries(per).filter(([, r]) => r.ok < r.n).map(([k]) => drillName(k));
      state.xp += Math.round(pct * 20 * (lv + 1)); touchStreak(); save();
      view.innerHTML = `<section class="band gym"><div class="card q result">
        <h2>${D.name} · ${LV[lv]}</h2>
        <div class="big-score">${Math.round(pct * 100)}%</div>
        <p>${pct >= 0.9 ? '¡Excelente! Probá el nivel siguiente.' : pct >= 0.7 ? 'Muy bien. Una vuelta más y lo dominás.' : 'Repetilo: la repetición es lo que fija estas cosas.'} Mejor racha: ${best}.</p>
        ${weak.length ? `<p class="hint-txt">Vuelven en tu repaso: ${weak.map(esc).join(', ')}.</p>` : ''}
        <div class="row"><a class="btn primary" href="#gimnasio-${id}" id="again">Otra vez</a><a class="btn" href="#inicio">Plan de hoy</a></div>
      </div></section>`;
      view.querySelector('#again').onclick = (e) => { e.preventDefault(); session(id); };
    };
    const header = () => `<div class="q-top"><span>${i} / ${total}</span><div class="bar"><i style="width:${((i - 1) / total) * 100}%"></i></div><div class="gym-hud"><span>Puntos: ${Math.round(score * 100)}</span><span class="dots">x${Math.max(1, streak)} ${[0, 1, 2, 3].map((k) => `<i class="${k < streak % 5 || streak >= 4 ? 'on' : ''}"></i>`).join('')}</span></div><a class="link" href="#gimnasio">Salir</a></div>`;
    const result = (pts, explain, extra = '') => {
      score += pts; streak = pts >= 1 ? streak + 1 : 0; best = Math.max(best, streak);
      if (curQ) { const k = curQ._d + ':' + curQ._lv; const r = per[k] || (per[k] = { ok: 0, n: 0 }); r.n++; if (pts >= 1) r.ok++; }
      const ok = pts >= 1;
      view.querySelector('#fb').innerHTML = `<div class="fb ${ok ? 'ok' : pts > 0 ? 'mid' : 'bad'}"><b>${ok ? rand(['¡Correcto!', '¡Bien!', '¡Exacto!']) : pts > 0 ? 'Casi' : 'No era'}</b>${explain ? `<span>${explain}</span>` : ''}</div>
        <div class="row">${extra}<button class="btn primary" id="nextBtn">${i >= total ? 'Ver resultado' : 'Siguiente →'}</button></div>`;
      view.querySelector('#nextBtn').onclick = next;
      view.querySelectorAll('[data-hear]').forEach((b) => (b.onclick = () => { const ms = b.dataset.hear.split(',').map(Number); b.dataset.arp ? ms.forEach((m, k) => playMidi(m, { when: k * 0.38, dur: 0.6 })) : playMidi(ms, { dur: 1.6 }); }));
    };
    const shell = (q, body, tools = '') => {
      view.innerHTML = `<section class="band gym"><div class="card q"><div class="screen q-screen">${header()}
        <h2 class="q-prompt">${q.prompt}</h2></div>${body}
        <div class="row gym-tools">${tools}${q.hint ? '<button class="btn" id="hintBtn">Ayuda</button>' : ''}</div>
        <div id="hint" class="hint-txt" hidden>${q.hint || ''}</div>
        <div class="feedback" id="fb" aria-live="polite"></div></div></section>`;
      const h = view.querySelector('#hintBtn'); if (h) h.onclick = () => { view.querySelector('#hint').hidden = false; };
    };

    function ask(q) {
      dropInput();
      if (q.kind === 'choice' || q.kind === 'ear') return askChoice(q);
      if (q.kind.startsWith('kb')) return askKeys(q);
      return askFrets(q);
    }

    function askChoice(q) {
      const hear = () => { if (!q.ear) return; let t = 0; q.ear.forEach((e) => { if (Array.isArray(e)) { playMidi(e, { when: t, dur: 1.4 }); t += 1.3; } else { playMidi(e, { when: t, dur: 0.7 }); t += q.ear.length === 2 ? 0.75 : 0.42; } }); };
      shell(q, `${q.visual ? `<div class="q-visual">${q.visual}</div>` : ''}${q.ear ? '<button class="btn" id="hear">▶ Escuchar</button>' : ''}
        <div class="options">${q.options.map((o, k) => `<button class="opt" data-k="${k}">${o}</button>`).join('')}</div>`);
      if (q.ear) { view.querySelector('#hear').onclick = hear; if (q.kind === 'ear') hear(); }
      if (q.strum) { const v = view.querySelector('.q-visual'); v.insertAdjacentHTML('beforeend', '<button class="btn" id="strum">▶ Escuchar el acorde</button>'); view.querySelector('#strum').onclick = () => q.strum.forEach((f, k) => { if (f !== null) playMidi(TUN[5 - k] + f, { when: k * 0.05, dur: 1.6, vol: 0.18 }); }); }
      let done = false;
      view.querySelectorAll('.opt').forEach((b) => (b.onclick = () => {
        if (done) return; done = true;
        const ok = q.options[+b.dataset.k] === q.answer;
        view.querySelectorAll('.opt').forEach((x) => { if (q.options[+x.dataset.k] === q.answer) x.classList.add('right'); });
        if (!ok) b.classList.add('wrong');
        result(ok ? 1 : 0, q.explain);
      }));
    }

    // --- Piano táctil ---
    function askKeys(q) {
      const from = q.from ?? 48, octaves = q.octaves ?? 2;
      const sel = new Set(); const marks = {}; let done = false, mistakes = 0, idx = 0;
      if (q.root != null) marks[q.root] = { kind: 'root', label: pcName(q.root) };
      const draw = () => { const box = view.querySelector('#kbBox'); if (!box || box !== kbEl) return; box.innerHTML = keyboard({ from, octaves, marks, tap: true }); };
      const tools = q.kind === 'kbset' ? '<button class="btn primary" id="check">Comprobar</button><button class="btn" id="clear">Borrar</button><button class="btn" id="hearSel">▶ Escuchar lo marcado</button><button class="link" id="giveup">No sé</button>'
        : (q.echo ? '<button class="btn" id="replay">▶ Escuchar de nuevo</button>' : '') + '<button class="link" id="giveup">No sé</button>';
      const chips = q.kind === 'kbseq' ? `<div class="seq-chips" id="chips">${q.seq.map((_, k) => `<span data-k="${k}">${k + 1}</span>`).join('')}</div>` : '';
      shell(q, `${chips}<div class="gym-kb" id="kbBox"></div><p class="hint-txt">${q.kind === 'kbset' ? 'Tocá las teclas para marcarlas (otra vez para desmarcar). Cualquier octava sirve.' : q.kind === 'kbseq' ? 'Tocá las notas en orden. Cualquier octava sirve.' : 'Tocá una tecla.'}${midiState.inputs.length ? ' <b class="midi-ok">🎹 También podés tocar en tu teclado MIDI' + (q.kind === 'kbset' ? ' (mantené el acorde apretado)' : '') + '.</b>' : ''}</p>`, tools);
      const kbEl = view.querySelector('#kbBox');
      draw();
      const showAnswer = () => {
        if (q.kind === 'kbset') {
          const lowest = Math.min(...sel);
          for (const m of Object.keys(marks).map(Number)) delete marks[m];
          sel.forEach((m) => { marks[m] = { kind: q.pcs.includes(m % 12) ? 'good' : 'bad', label: q.names?.[m % 12] || pcName(m) }; });
          const have = new Set([...sel].map((m) => m % 12));
          let base = q.bass != null ? midiNear(q.bass, 48) : (sel.size ? lowest : 48);
          q.pcs.filter((p) => !have.has(p)).forEach((p) => { const m = midiNear(p, base); marks[m] = marks[m] || { kind: 'miss', label: q.names?.[p] || pcName(p) }; });
        } else if (q.kind === 'kbone') {
          q.answer.forEach((m) => { marks[m] = { kind: 'miss', label: pcName(m) }; });
        } else {
          q.seq.slice(idx).forEach((p, k) => { const m = midiNear(p, 48 + (k + idx >= 7 ? 12 : 0)); marks[m] = { kind: 'miss', label: q.names[k + idx] }; });
        }
        draw();
      };
      const hearBtn = (ms, arp) => `<button class="btn" data-hear="${ms.join(',')}" ${arp ? 'data-arp="1"' : ''}>▶ Escuchar la respuesta</button>`;
      const correctMidis = () => (q.kind === 'kbset' ? (() => { const b = q.bass != null ? q.bass : q.pcs[0]; const r = midiNear(b, 48); return [r, ...q.pcs.filter((p) => p !== b).map((p) => midiNear(p, r + 1))]; })()
        : q.kind === 'kbone' ? (q.pair || q.answer.slice(0, 1)) : (() => { let prev = 47; return q.seq.map((p) => (prev = midiNear(p, prev + 1))); })());
      const toView = (m) => { let x = from + (((m - from) % 12) + 12) % 12; const top = from + octaves * 12; while (x + 12 <= top && m - x >= 12) x += 12; return x; };
      const press = (m, fromMidi) => {
        if (done) return;
        if (fromMidi) m = toView(m); else playMidi(m, { dur: 0.8 });
        if (q.kind === 'kbset') {
          if (sel.has(m)) { sel.delete(m); delete marks[m]; } else { sel.add(m); marks[m] = { kind: 'sel', label: pcName(m) }; }
          draw();
        } else if (q.kind === 'kbone') {
          done = true; const ok = q.ok(m);
          marks[m] = { kind: ok ? 'good' : 'bad', label: pcName(m) };
          if (!ok) showAnswer(); else draw();
          if (q.pair) setTimeout(() => playMidi(q.pair, { gap: 0.45, dur: 0.8 }), 350);
          result(ok ? 1 : 0, q.explain, ok ? '' : hearBtn(correctMidis(), true));
        } else {
          const ok = m % 12 === q.seq[idx];
          const chip = view.querySelector(`#chips [data-k="${idx}"]`);
          if (ok) {
            marks[m] = { kind: 'good', label: q.names[idx] }; chip.textContent = q.names[idx]; chip.classList.add('ok'); idx++;
            draw();
            setTimeout(() => { if (marks[m]?.kind === 'good' && idx < q.seq.length) { delete marks[m]; draw(); } }, 500);
            if (idx >= q.seq.length) { done = true; if (tb) tb.innerHTML = tabHtml(); const pts = mistakes === 0 ? 1 : mistakes <= 2 ? 0.5 : 0; result(pts, (mistakes ? `${mistakes} error${mistakes > 1 ? 'es' : ''}. ` : '') + q.explain, hearBtn(correctMidis(), true)); }
          } else {
            mistakes++; marks[m] = { kind: 'bad', label: pcName(m) }; draw();
            chip.classList.add('shake'); setTimeout(() => { chip.classList.remove('shake'); if (marks[m]?.kind === 'bad') { delete marks[m]; draw(); } }, 450);
            if (mistakes >= 3) view.querySelector('#hint').hidden = false;
          }
        }
      };
      view.querySelector('#kbBox').addEventListener('pointerdown', (e) => {
        const k = e.target.closest('[data-midi]'); if (!k) return;
        e.preventDefault(); audioCtx(); press(+k.dataset.midi, false);
      });
      // Teclado MIDI: un acorde se comprueba solo cuando lo mantenés apretado.
      let tmr = null;
      unsubInput = onInput((ev) => {
        if (ev.src !== 'midi' || ev.type !== 'on' || done) return;
        if (q.kind !== 'kbset') { if (q.kind === 'kbone' && q.pair) { done = true; const ok = ev.midi % 12 === q.pair[1] % 12; const m = toView(ev.midi); marks[m] = { kind: ok ? 'good' : 'bad', label: pcName(m) }; if (!ok) showAnswer(); else draw(); result(ok ? 1 : 0, q.explain, ok ? '' : hearBtn(correctMidis(), true)); return; } return press(ev.midi, true); }
        clearTimeout(tmr);
        tmr = setTimeout(() => {
          const hs = [...held].filter((x) => x >= 21);
          if (hs.length < Math.min(3, q.pcs.length)) return;
          sel.clear(); for (const m of Object.keys(marks).map(Number)) if (m !== q.root) delete marks[m];
          hs.sort((a, b) => a - b).forEach((x) => { let v = toView(x); while (sel.has(v) && v + 12 <= from + octaves * 12) v += 12; sel.add(v); marks[v] = { kind: 'sel', label: pcName(v) }; });
          draw(); view.querySelector('#check').click();
        }, 380);
      });
      const $ = (s) => view.querySelector(s);
      if (q.echo) { const play = () => q.echo.forEach((m, k) => playMidi(m, { when: k * 0.5, dur: 0.6 })); $('#replay').onclick = play; setTimeout(play, 300); }
      if ($('#clear')) $('#clear').onclick = () => { sel.clear(); for (const m of Object.keys(marks).map(Number)) if (m !== q.root) delete marks[m]; draw(); };
      if ($('#hearSel')) $('#hearSel').onclick = () => { audioCtx(); if (sel.size) playMidi([...sel].sort((a, b) => a - b), { dur: 1.5 }); };
      if ($('#check')) $('#check').onclick = () => {
        if (done || !sel.size) return; done = true;
        const have = new Set([...sel].map((m) => m % 12));
        const extra = [...have].filter((p) => !q.pcs.includes(p)).length; const miss = q.pcs.filter((p) => !have.has(p)).length;
        const bassOk = q.bass == null || Math.min(...sel) % 12 === q.bass;
        const ok = !extra && !miss && bassOk;
        playMidi([...sel].sort((a, b) => a - b), { dur: 1.5 });
        showAnswer();
        const why = ok ? '' : [miss ? `Faltan ${miss} nota${miss > 1 ? 's' : ''} (con borde punteado)` : '', extra ? `${extra} nota${extra > 1 ? 's' : ''} de más (en rojo)` : '', !bassOk ? 'La nota más grave tiene que ser el bajo indicado' : ''].filter(Boolean).join(' · ') + '. ';
        result(ok ? 1 : 0, why + q.explain, ok ? '' : hearBtn(correctMidis()));
      };
      $('#giveup').onclick = () => { if (done) return; done = true; showAnswer(); result(0, q.explain, hearBtn(correctMidis(), q.kind !== 'kbset')); };
    }

    // --- Mástil táctil ---
    function askFrets(q) {
      const sel = new Map(); let done = false; let extraMarks = [];
      const keyOf = (s, f) => s + ':' + f;
      const draw = () => {
        const ms = [...sel.values()].map(([s, f, kind]) => ({ s, f, kind: kind || 'sel', label: q.names?.[(TUN[s - 1] + f) % 12] || pcName(TUN[s - 1] + f) }));
        if (q.mark) ms.push({ s: q.mark[0], f: q.mark[1], kind: 'root', label: pcName(TUN[q.mark[0] - 1] + q.mark[1]) });
        const box = view.querySelector('#fbBox'); if (!box || box !== fbEl) return;
        box.innerHTML = fretboard([...ms, ...extraMarks], { frets: q.frets, tap: true });
      };
      if (q.kind === 'fbseq') q.answer = q.seq;
      let lickStop = null; const hearIt = () => { lickStop?.(); lickStop = playLick(q.hear, { speed: 0.8 }); };
      const tools = q.hear ? '<button class="btn" id="hearAgain">▶ Escuchar otra vez</button><button class="link" id="giveup">No sé</button>' : q.kind === 'fbset' ? '<button class="btn primary" id="check">Comprobar</button><button class="btn" id="clear">Borrar</button><button class="link" id="giveup">No sé</button>' : '<button class="link" id="giveup">No sé</button>';
      let idx = q.start || 0, mistakes = 0;
      if (q.start) q.seq.slice(0, q.start).forEach(([a, b], k) => sel.set(keyOf(a, b) + ':' + (k + 1), [a, b, 'good']));
      const tabHtml = () => (q.kind === 'fbseq' && (!q.hear || done) ? `<div class="gym-tab">${tab(q.seq.map(([s, f]) => ({ s, f })), { active: idx, title: q.sub || '' })}</div>` : '');
      shell(q, `<div id="tabBox">${tabHtml()}</div><div class="gym-fb" id="fbBox"></div><p class="hint-txt">${q.kind === 'fbset' ? 'Tocá en el mástil para marcar (otra vez para desmarcar).' : q.hear ? 'Tocá las notas en orden (la primera ya está). Vale cualquier lugar del mástil donde suene la misma nota.' : q.kind === 'fbseq' ? 'Tocá cada nota de la tablatura en su cuerda y traste.' : 'Tocá en el mástil.'} Cuerda 1 (mi aguda) arriba.</p>`, tools);
      const fbEl = view.querySelector('#fbBox');
      draw();
      const showAnswer = () => {
        const want = new Set((q.set || q.answer).map(([s, f]) => keyOf(s, f)));
        for (const [, v] of sel) v[2] = want.has(keyOf(v[0], v[1])) ? 'good' : 'bad';
        extraMarks = (q.set || q.answer).filter(([s, f]) => ![...sel.values()].some((v) => v[0] === s && v[1] === f)).map(([s, f]) => ({ s, f, kind: 'miss', label: q.names?.[(TUN[s - 1] + f) % 12] || pcName(TUN[s - 1] + f) }));
        draw();
      };
      view.querySelector('#fbBox').addEventListener('pointerdown', (e) => {
        const h = e.target.closest('[data-s]'); if (!h || done) return;
        e.preventDefault(); audioCtx();
        const s = +h.dataset.s, f = +h.dataset.f; const m = TUN[s - 1] + f; playMidi(m, { dur: 0.8 });
        if (q.kind === 'fbset') { const k = keyOf(s, f); if (sel.has(k)) sel.delete(k); else sel.set(k, [s, f]); draw(); return; }
        if (q.kind === 'fbseq') {
          const [ws, wf] = q.seq[idx];
          if (q.byPitch ? m === q.pitches[idx] : s === ws && f === wf) { idx++; sel.set(keyOf(s, f) + ':' + idx, [s, f, 'good']); }
          else { mistakes++; const k = 'bad' + mistakes; sel.set(k, [s, f, 'bad']); setTimeout(() => { sel.delete(k); if (!done) draw(); }, 500); }
          draw(); const tb = view.querySelector('#tabBox'); if (tb) tb.innerHTML = tabHtml();
          if (idx >= q.seq.length) { done = true; if (tb) tb.innerHTML = tabHtml(); const pts = mistakes === 0 ? 1 : mistakes <= 2 ? 0.5 : 0; result(pts, (mistakes ? `${mistakes} error${mistakes > 1 ? 'es' : ''}. ` : '') + q.explain, `<button class="btn" data-hear="${q.seq.map(([a, b]) => TUN[a - 1] + b).join(',')}" data-arp="1">▶ Escuchar la frase</button>`); }
          return;
        }
        done = true; const ok = q.ok(s, f); sel.set(keyOf(s, f), [s, f, ok ? 'good' : 'bad']);
        if (!ok) showAnswer(); else draw();
        if (q.pair) setTimeout(() => playMidi(q.pair, { gap: 0.45, dur: 0.8 }), 350);
        result(ok ? 1 : 0, q.explain);
      });
      const $ = (s) => view.querySelector(s);
      if ($('#clear')) $('#clear').onclick = () => { sel.clear(); draw(); };
      if ($('#check')) $('#check').onclick = () => {
        if (done || !sel.size) return; done = true;
        const want = new Set(q.set.map(([s, f]) => keyOf(s, f)));
        const hit = [...sel.keys()].filter((k) => want.has(k)).length; const extra = sel.size - hit; const miss = want.size - hit;
        showAnswer();
        const pts = !extra && !miss ? 1 : extra + miss <= 2 ? 0.5 : 0;
        result(pts, (pts < 1 ? `${hit}/${want.size} bien${extra ? `, ${extra} de más` : ''}${miss ? `, faltaron ${miss}` : ''}. ` : '') + q.explain);
      };
      $('#giveup').onclick = () => { if (done) return; done = true; showAnswer(); const tb = view.querySelector('#tabBox'); if (tb) tb.innerHTML = tabHtml(); result(0, q.explain); };
      if (q.hear) { $('#hearAgain').onclick = hearIt; setTimeout(() => alive && !done && hearIt(), 300); }
    }

    next();
  };

  if (preset.drill && DRILLS.some((d) => d.id === preset.drill)) session(preset.drill); else home();
  return () => { alive = false; dropInput(); };
}
