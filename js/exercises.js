// Generadores de ejercicios. Cada uno devuelve una pregunta:
// { prompt, visual?, kind:'choice'|'ear'|'play', options?, answer?, ear?, target?, hint?, explain? }
import {
  N, name, pc, pcName, IV, SCALES, CHORDS, MODES, transpose, scaleNotes, chordNotes, chordName,
  diatonic, MAJOR_KEYS, COMMON_ROOTS, MINOR_ROOTS, LATIN, LETTERS, rand, shuffle,
} from './music.js';
import { staff, fretboard, marksForPcs, keyboard } from './ui.js';
import { tab, scaleTab, tabLabels, chordShapes, chordDiagram, midiAt } from './guitar.js';

const optsFrom = (answer, pool, n = 4) => shuffle([answer, ...shuffle(pool.filter((x) => x !== answer)).slice(0, n - 1)]);
const label = (notes) => notes.map((n) => name(n)).join(' – ');
const pick = (p, def) => (p && p.length ? p : def);
const DEG = (root) => (p) => { const k = Object.keys(IV).find((k) => IV[k][1] === ((p - pc(root) + 12) % 12) && k !== 'P8'); return { P1: 'R', m2: '♭2', M2: '2', m3: '♭3', M3: '3', P4: '4', A4: '♯4', d5: '♭5', P5: '5', A5: '♯5', m6: '♭6', M6: '6', d7: '6', m7: '♭7', M7: '7' }[k]; };
const midiOf = (n, octave = 4) => (octave + 1) * 12 + [0, 2, 4, 5, 7, 9, 11][n.l] + n.a;

export const GEN = {
  // ---------- Teoría ----------
  noteNames() {
    const i = Math.floor(Math.random() * 7);
    const toLatin = Math.random() < 0.5;
    const answer = toLatin ? LATIN[i] : LETTERS[i];
    return { kind: 'choice', prompt: toLatin ? `¿Cómo se llama <b>${LETTERS[i]}</b> en Do-Re-Mi?` : `¿Cuál es la letra (cifrado americano) de <b>${LATIN[i]}</b>?`, options: optsFrom(answer, toLatin ? LATIN : LETTERS), answer, explain: 'C=Do, D=Re, E=Mi, F=Fa, G=Sol, A=La, B=Si.' };
  },
  enharmonic() {
    const pairs = [['C#', 'Db'], ['D#', 'Eb'], ['F#', 'Gb'], ['G#', 'Ab'], ['A#', 'Bb'], ['E#', 'F'], ['B#', 'C'], ['Cb', 'B'], ['Fb', 'E']];
    const [a, b] = shuffle(rand(pairs));
    const answer = name(N(b));
    const pool = ['C', 'C#', 'Db', 'D', 'D#', 'Eb', 'E', 'F', 'F#', 'Gb', 'G', 'G#', 'Ab', 'A', 'A#', 'Bb', 'B'].map((x) => name(N(x))).filter((x) => x !== name(N(a)));
    return { kind: 'choice', prompt: `¿Qué nota suena igual que <b>${name(N(a))}</b> (enarmónico)?`, options: optsFrom(answer, pool), answer, explain: `${name(N(a))} y ${answer} son la misma tecla / el mismo traste con distinto nombre.` };
  },
  staffRead({ clef = 'treble', accidentals = false } = {}) {
    const range = clef === 'treble' ? [60, 81] : [40, 60];
    let midi, note;
    do {
      midi = range[0] + Math.floor(Math.random() * (range[1] - range[0] + 1));
      const flat = Math.random() < 0.5;
      note = N(pcName(midi, flat).replace('♯', '#').replace('♭', 'b'));
    } while (!accidentals && note.a !== 0);
    const answer = name(note);
    const pool = accidentals ? ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'].map((x) => name(N(x))) : LETTERS.map((x) => name(N(x)));
    return { kind: 'choice', prompt: `¿Qué nota es? <small>(clave de ${clef === 'treble' ? 'sol' : 'fa'})</small>`, visual: staff(note, midi, clef), options: optsFrom(answer, pool), answer, ear: [midi], explain: `Es ${answer}${Math.floor((midi - note.a) / 12) - 1}.` };
  },
  intervalName({ set } = {}) {
    const ivs = pick(set, ['m2', 'M2', 'm3', 'M3', 'P4', 'A4', 'P5', 'm6', 'M6', 'm7', 'M7']);
    const iv = rand(ivs);
    const root = N(rand(COMMON_ROOTS));
    const top = transpose(root, iv);
    const answer = IV[iv][2];
    const r = midiOf(root, 4);
    return { kind: 'choice', prompt: `¿Qué intervalo hay de <b>${name(root)}</b> a <b>${name(top)}</b> (ascendente)?`, options: optsFrom(answer, ivs.map((k) => IV[k][2])), answer, ear: [r, r + IV[iv][1]], explain: `${IV[iv][1]} semitonos, ${IV[iv][0]} letras: ${answer}.` };
  },
  intervalBuild({ set } = {}) {
    const iv = rand(pick(set, ['m2', 'M2', 'm3', 'M3', 'P4', 'P5', 'm6', 'M6', 'm7', 'M7']));
    const root = N(rand(COMMON_ROOTS));
    const ans = transpose(root, iv);
    const answer = name(ans);
    const alt = { m2: 'M2', M2: 'm2', m3: 'M3', M3: 'm3', P4: 'A4', P5: 'd5', m6: 'M6', M6: 'm6', m7: 'M7', M7: 'm7' }[iv];
    const wrong = [transpose(root, alt), { l: ans.l, a: ans.a + 1 }, { l: ans.l, a: ans.a - 1 }, transpose(root, iv === 'P5' ? 'P4' : 'P5')]
      .filter((n) => Math.abs(n.a) <= 2).map((n) => name(n));
    return { kind: 'choice', prompt: `¿Cuál es la <b>${IV[iv][2]}</b> de <b>${name(root)}</b>?`, options: optsFrom(answer, [...new Set(wrong)]), answer, explain: `Contá ${IV[iv][0]} letras (${name(root)}→${LETTERS[ans.l]}) y ${IV[iv][1]} semitonos.` };
  },
  intervalEar({ set } = {}) {
    const ivs = pick(set, ['m2', 'M2', 'm3', 'M3', 'P4', 'A4', 'P5', 'm6', 'M6', 'm7', 'M7', 'P8']);
    const iv = rand(ivs);
    const r = 55 + Math.floor(Math.random() * 12);
    const harmonic = Math.random() < 0.25;
    return { kind: 'ear', prompt: `Escuchá: ¿qué intervalo es? ${harmonic ? '(armónico)' : '(melódico)'}`, ear: harmonic ? [[r, r + IV[iv][1]]] : [r, r + IV[iv][1]], options: ivs.map((k) => IV[k][2]), answer: IV[iv][2], explain: `Era ${IV[iv][2]} (${IV[iv][1]} semitonos).` };
  },
  keySig() {
    const [k, n] = rand(MAJOR_KEYS);
    const answer = n === 0 ? 'ninguna' : `${Math.abs(n)} ${n > 0 ? '♯' : '♭'}`;
    const pool = ['ninguna', ...[1, 2, 3, 4, 5, 6].flatMap((x) => [`${x} ♯`, `${x} ♭`])];
    return { kind: 'choice', prompt: `¿Qué armadura tiene <b>${name(N(k))} mayor</b>?`, options: optsFrom(answer, pool), answer, explain: `Orden de sostenidos: F C G D A E B. Orden de bemoles: B E A D G C F.` };
  },
  scaleMissing({ types = ['major'], roots } = {}) {
    const type = rand(types);
    const root = N(rand(pick(roots, type === 'major' ? COMMON_ROOTS : MINOR_ROOTS)));
    const notes = scaleNotes(root, type);
    const i = 1 + Math.floor(Math.random() * (notes.length - 1));
    const answer = name(notes[i]);
    const shown = notes.map((n, k) => (k === i ? '<u>?</u>' : name(n))).join(' ');
    const wrong = [{ l: notes[i].l, a: notes[i].a + 1 }, { l: notes[i].l, a: notes[i].a - 1 }, { l: (notes[i].l + 1) % 7, a: 0 }].filter((n) => Math.abs(n.a) <= 2).map((n) => name(n));
    return { kind: 'choice', prompt: `${name(root)} ${SCALES[type].name}: <span class="seq">${shown}</span> ¿Qué nota falta?`, options: optsFrom(answer, [...new Set(wrong)]), answer, ear: notes.map((n) => midiOf(n, 4) + (pc(n) < pc(root) ? 12 : 0)).sort((a, b) => a - b), explain: `Fórmula: ${SCALES[type].iv.map((k) => ({ P1: '1', M2: '2', m2: '♭2', m3: '♭3', M3: '3', P4: '4', A4: '♯4', d5: '♭5', P5: '5', m6: '♭6', M6: '6', m7: '♭7', M7: '7' }[k])).join(' ')}.` };
  },
  chordSpell({ types = ['maj', 'min', 'dim', 'aug'] } = {}) {
    const q = rand(types);
    const root = N(rand(COMMON_ROOTS));
    const notes = chordNotes(root, q);
    const answer = label(notes);
    const others = types.filter((t) => t !== q).map((t) => label(chordNotes(root, t)));
    return { kind: 'choice', prompt: `¿Qué notas forman <b>${chordName(root, q)}</b>?`, options: optsFrom(answer, others), answer, explain: `${CHORDS[q].name}: ${CHORDS[q].iv.map((k) => IV[k][2]).join(', ')}.` };
  },
  chordName({ types = ['maj', 'min', 'dim', 'aug', 'maj7', 'm7', 'dom7', 'm7b5'] } = {}) {
    const q = rand(types);
    const root = N(rand(COMMON_ROOTS));
    const answer = chordName(root, q);
    return { kind: 'choice', prompt: `¿Qué acorde es <span class="seq">${label(chordNotes(root, q))}</span>?`, options: optsFrom(answer, types.map((t) => chordName(root, t))), answer };
  },
  chordEar({ types = ['maj', 'min', 'dim', 'aug'] } = {}) {
    const q = rand(types);
    const r = 52 + Math.floor(Math.random() * 10);
    const midis = CHORDS[q].iv.map((k) => r + IV[k][1]);
    return { kind: 'ear', prompt: '¿Qué tipo de acorde suena?', ear: [midis, ...midis], earGap: true, options: types.map((t) => CHORDS[t].name), answer: CHORDS[q].name };
  },
  diatonic({ sevenths = false } = {}) {
    const key = N(rand(COMMON_ROOTS.slice(0, 8)));
    const ch = diatonic(key, 'major', sevenths);
    const i = Math.floor(Math.random() * 7);
    const sym = (c) => chordName(c.root, c.q);
    if (Math.random() < 0.5) {
      const answer = sym(ch[i]);
      return { kind: 'choice', prompt: `En <b>${name(key)} mayor</b>, ¿cuál es el acorde del grado <b>${ch[i].roman}</b>?`, options: optsFrom(answer, ch.map(sym)), answer, explain: `${name(key)} mayor: ${ch.map((c) => `${c.roman}=${sym(c)}`).join('  ')}` };
    }
    const answer = ch[i].roman;
    return { kind: 'choice', prompt: `En <b>${name(key)} mayor</b>, ¿qué grado es <b>${sym(ch[i])}</b>?`, options: optsFrom(answer, ch.map((c) => c.roman)), answer, explain: `${name(key)} mayor: ${ch.map((c) => `${c.roman}=${sym(c)}`).join('  ')}` };
  },
  modeFormula() {
    const facts = {
      dorian: 'menor con 6ª mayor', phrygian: 'menor con ♭2', lydian: 'mayor con ♯4', mixolydian: 'mayor con ♭7',
      aeolian: 'menor con ♭6 (menor natural)', locrian: 'con ♭2 y ♭5', major: 'mayor con 4ª justa y 7ª mayor',
    };
    const m = rand(MODES);
    const answer = SCALES[m].name;
    if (Math.random() < 0.5) return { kind: 'choice', prompt: `¿Qué modo es <b>${facts[m]}</b>?`, options: optsFrom(answer, MODES.map((x) => SCALES[x].name)), answer };
    const deg = MODES.indexOf(m) + 1;
    return { kind: 'choice', prompt: `¿Qué modo empieza en el grado <b>${deg}</b> de la escala mayor?`, options: optsFrom(answer, MODES.map((x) => SCALES[x].name)), answer, explain: 'Jónico 1, Dórico 2, Frigio 3, Lidio 4, Mixolidio 5, Eólico 6, Locrio 7.' };
  },
  modeParent() {
    const m = rand(MODES.slice(1));
    const parent = N(rand(COMMON_ROOTS.slice(0, 7)));
    const root = scaleNotes(parent, 'major')[MODES.indexOf(m)];
    const answer = `${name(parent)} mayor`;
    const pool = COMMON_ROOTS.map((r) => `${name(N(r))} mayor`);
    return { kind: 'choice', prompt: `<b>${name(root)} ${SCALES[m].name.toLowerCase()}</b> usa las mismas notas que…`, options: optsFrom(answer, pool), answer, explain: `${name(root)} es el grado ${MODES.indexOf(m) + 1} de ${name(parent)} mayor.` };
  },
  modeEar({ set } = {}) {
    const modes = pick(set, ['major', 'dorian', 'mixolydian', 'aeolian', 'lydian', 'phrygian']);
    const m = rand(modes);
    const r = 57 + Math.floor(Math.random() * 6);
    const ivs = SCALES[m].iv.map((k) => IV[k][1]);
    return { kind: 'ear', prompt: 'Escuchá la escala (sobre su tónica): ¿qué modo es?', ear: [[r - 12, r - 5], ...ivs.map((s) => r + s), r + 12], earGap: true, options: modes.map((x) => SCALES[x].name), answer: SCALES[m].name, explain: SCALES[m].color ? `Nota característica: ${({ M6: '6ª mayor', m2: '♭2', A4: '♯4', m7: '♭7', m6: '♭6', d5: '♭5', M7: '7ª mayor' })[SCALES[m].color]}.` : '' };
  },

  // ---------- Tocando (micrófono / MIDI / pantalla) ----------
  playNote({ instrument = 'guitar' } = {}) {
    const p = Math.floor(Math.random() * 12);
    const flat = Math.random() < 0.5;
    const nm = pcName(p, flat);
    if (instrument === 'guitar') {
      const s = 1 + Math.floor(Math.random() * 6);
      const open = [64, 59, 55, 50, 45, 40][s - 1];
      const f = (p - open % 12 + 12) % 12;
      return { kind: 'play', prompt: `Tocá <b>${nm}</b> en la cuerda <b>${s}</b>`, target: { type: 'note', pcs: [p] }, hint: fretboard([{ s, f, label: nm, kind: 'root' }, { s, f: f + 12, label: nm, kind: 'root' }].filter((m) => m.f <= 15)), explain: `Traste ${f}${f + 12 <= 15 ? ` o ${f + 12}` : ''}.` };
    }
    return { kind: 'play', prompt: `Tocá un <b>${nm}</b> (cualquier octava)`, target: { type: 'note', pcs: [p] }, hint: keyboard({ from: 48, octaves: 2, marks: { [48 + p]: { kind: 'root', label: nm }, [60 + p]: { kind: 'root', label: nm } }, tap: false }) };
  },
  playStaff({ clef = 'treble' } = {}) {
    const q = GEN.staffRead({ clef });
    const midi = q.ear[0];
    return { kind: 'play', prompt: `Tocá esta nota <small>(clave de ${clef === 'treble' ? 'sol' : 'fa'})</small>`, visual: q.visual, target: { type: 'note', pcs: [midi % 12], midi }, explain: q.explain, hint: keyboard({ from: clef === 'treble' ? 60 : 36, octaves: 2, marks: { [midi]: { kind: 'root', label: q.answer } }, tap: false }) };
  },
  playScale({ types = ['major'], roots, instrument = 'guitar' } = {}) {
    const type = rand(types);
    const root = N(rand(pick(roots, ['major', 'lydian', 'mixolydian', 'pentMajor'].includes(type) ? COMMON_ROOTS.slice(0, 9) : MINOR_ROOTS)));
    const notes = scaleNotes(root, type);
    const seq = [...notes.map(pc), pc(root)];
    return {
      kind: 'play', prompt: `Tocá <b>${name(root)} ${SCALES[type].name.toLowerCase()}</b> ascendente (una octava)`,
      target: { type: 'seq', pcs: seq, names: [...notes.map((n) => name(n)), name(root)] },
      hint: instrument === 'guitar' ? tab(scaleTab(root, notes.map(pc)), { labels: tabLabels(scaleTab(root, notes.map(pc))), title: 'Una digitación posible' }) + fretboard(marksForPcs(notes.map(pc), pc(root), DEG(root))) : keyboard({ from: 48, octaves: 2, marks: Object.fromEntries(notes.map((n) => { const m = 48 + ((pc(n) - pc(root) + 12) % 12) + pc(root); return [m, { kind: n === notes[0] ? 'root' : 'tone', label: name(n) }]; })), tap: false }),
    };
  },
  playArp({ types = ['maj7', 'm7', 'dom7', 'm7b5'] } = {}) {
    const q = rand(types);
    const root = N(rand(COMMON_ROOTS.slice(0, 9)));
    const notes = chordNotes(root, q);
    const ev = scaleTab(root, notes.map(pc));
    return { kind: 'play', prompt: `Tocá el arpegio de <b>${chordName(root, q)}</b> ascendente (R hasta la octava)`, target: { type: 'seq', pcs: [...notes.map(pc), pc(root)], names: [...notes.map((n) => name(n)), name(root)] }, hint: tab(ev, { labels: tabLabels(ev) }) + fretboard(marksForPcs(notes.map(pc), pc(root), DEG(root))) };
  },
  playChord({ types = ['maj', 'min'], instrument = 'guitar', inversions = false, roots } = {}) {
    const q = rand(types);
    const root = N(rand(pick(roots, COMMON_ROOTS.slice(0, 9))));
    const notes = chordNotes(root, q);
    const inv = inversions ? Math.floor(Math.random() * 3) : 0;
    const invTxt = ['posición fundamental', '1ª inversión', '2ª inversión'][inv];
    return {
      kind: 'play', prompt: `Tocá el acorde <b>${chordName(root, q)}</b>${inversions ? ` en <b>${invTxt}</b>` : ''} y dejalo sonar`,
      target: { type: 'chord', pcs: notes.map(pc), bass: inversions ? pc(notes[inv]) : null, names: notes.map((n) => name(n)) },
      hint: instrument === 'guitar' ? `<div class="diagrams">${chordShapes(root, q).map((f) => chordDiagram(f, chordName(root, q))).join('')}</div>` + fretboard(marksForPcs(notes.map(pc), pc(root), DEG(root), { frets: 12 })) : keyboard({ from: 48, octaves: 2, marks: Object.fromEntries(notes.map((n, i) => [48 + pc(notes[0]) + ((pc(n) - pc(notes[0]) + 12) % 12), { kind: i ? 'tone' : 'root', label: name(n) }])), tap: false }),
      explain: `${chordName(root, q)} = ${label(notes)}.`,
    };
  },
  playCadence() {
    const key = N(rand(['C', 'G', 'F', 'D', 'A', 'Bb']));
    const ch = diatonic(key, 'major');
    const prog = [0, 3, 4, 0].map((i) => ch[i]);
    return {
      kind: 'play', prompt: `Cadencia en <b>${name(key)} mayor</b>: tocá <b>${prog.map((c) => chordName(c.root, c.q)).join(' → ')}</b>`,
      target: { type: 'chords', list: prog.map((c) => ({ pcs: c.notes.map(pc), names: c.notes.map((n) => name(n)), label: chordName(c.root, c.q) })) },
      explain: 'I – IV – V – I: la cadencia más usada para afirmar una tonalidad.',
    };
  },

  intervalFret() {
    const names = ['unísono', '2ª menor', '2ª mayor', '3ª menor', '3ª mayor', '4ª justa', 'tritono', '5ª justa', '6ª menor', '6ª mayor', '7ª menor', '7ª mayor', 'octava'];
    const s = rand([6, 5, 4]);
    const t = 1 + Math.floor(Math.random() * 12);
    const open = midiAt(s, 0);
    const answer = names[t];
    return { kind: 'choice', prompt: `Desde la cuerda <b>${s}</b> al aire (${pcName(open % 12)}), ¿qué intervalo suena en el traste <b>${t}</b>?`, visual: tab([{ s, f: 0 }, { s, f: t }]), options: optsFrom(answer, names.slice(1)), answer, ear: [open, open + t], explain: `${t} trastes = ${t} semitonos = ${answer} (${pcName(open % 12)} → ${pcName((open + t) % 12)}).` };
  },
  tabRead() {
    const s = 1 + Math.floor(Math.random() * 6), f = Math.floor(Math.random() * 13);
    const m = midiAt(s, f);
    const answer = pcName(m % 12);
    return { kind: 'choice', prompt: '¿Qué nota es? <small>(tablatura)</small>', visual: tab([{ s, f }]), options: optsFrom(answer, [...Array(12).keys()].map((p) => pcName(p))), answer, ear: [m], explain: `Cuerda ${s} (${pcName(midiAt(s, 0) % 12)} al aire) + ${f} trastes = ${answer}.` };
  },
  playTab({ set } = {}) {
    const key = rand(pick(set, Object.keys(LICKS)));
    const L = LICKS[key];
    const ev = L.tab.map(([s, f]) => ({ s, f, m: midiAt(s, f) }));
    return { kind: 'play', prompt: `Tocá: <b>${L.name}</b> <small>(despacio, nota por nota)</small>`, visual: tab(ev, { labels: tabLabels(ev) }), target: { type: 'seq', pcs: ev.map((e) => e.m % 12), names: tabLabels(ev), tab: ev }, explain: L.tip || '' };
  },
  playProg({ set, instrument = 'piano' } = {}) {
    const P = PROGS[rand(pick(set, Object.keys(PROGS)))];
    const key = N(rand(P.keys));
    const list = P.chords.map(([iv, q, bass]) => {
      const r = transpose(key, iv);
      const notes = chordNotes(r, q);
      const b = bass ? transpose(r, bass) : null;
      return { pcs: notes.map(pc), names: notes.map((n) => name(n)), label: chordName(r, q) + (b ? '/' + name(b) : ''), bass: b ? pc(b) : null, root: r, q };
    });
    return {
      kind: 'play', prompt: `<b>${P.name}</b> en ${name(key)}${P.minor ? ' menor' : ''}: <span class="seq">${list.map((c) => c.label).join(' → ')}</span>`,
      target: { type: 'chords', list, instrument }, explain: P.tip || '',
    };
  },
};

// Licks y patrones (cuerda, traste) — tocados nota por nota
export const LICKS = {
  travisE: { name: 'Bajo alternado en E (Travis)', tab: [[6, 0], [3, 1], [4, 2], [2, 0], [6, 0], [3, 1], [4, 2], [1, 0]], tip: 'El pulgar marca el pulso en 6ª y 4ª cuerda; los dedos completan en el contratiempo.' },
  travisA: { name: 'Bajo alternado en A', tab: [[5, 0], [3, 2], [4, 2], [2, 2], [5, 0], [3, 2], [4, 2], [1, 0]] },
  travisC: { name: 'Bajo alternado en C', tab: [[5, 3], [3, 0], [4, 2], [2, 1], [6, 3], [3, 0], [4, 2], [2, 1]], tip: 'En C el pulgar alterna 5ª–4ª y 6ª–4ª cuerda.' },
  boogieE: { name: 'Boogie shuffle en E', tab: [[6, 0], [5, 2], [5, 4], [5, 5], [5, 4], [5, 2]], tip: 'Tocalo con swing: largo-corto, largo-corto.' },
  deltaE: { name: 'Lick Delta descendente en E', tab: [[1, 3], [1, 0], [2, 3], [2, 0], [3, 2], [3, 0], [4, 2], [6, 0]], tip: 'Pentatónica menor de E en posición abierta. Probalo con pulgar en la 6ª al final.' },
  piedmontE: { name: 'Lick Piedmont (♭3→3) en E', tab: [[4, 0], [4, 2], [3, 0], [3, 1], [4, 2], [6, 0]], tip: 'El paso de G a G♯ (♭3 a 3) es el sonido blues por excelencia. Probalo con hammer-on.' },
  turnE: { name: 'Turnaround en E', tab: [[1, 0], [3, 4], [1, 0], [3, 3], [1, 0], [3, 2], [1, 0], [3, 1], [4, 2], [5, 2]], tip: 'Línea cromática descendente en la 3ª cuerda contra la 1ª al aire; termina en B (V).' },
};

// Progresiones: [intervalo desde la tónica, calidad, bajo (intervalo desde la raíz del acorde)]
export const PROGS = {
  blues12: { name: 'Blues (versión corta)', keys: ['E', 'A'], chords: [['P1', 'dom7'], ['P4', 'dom7'], ['P1', 'dom7'], ['P5', 'dom7'], ['P4', 'dom7'], ['P1', 'dom7']], tip: '12 compases: I7 (4) · IV7 (2) · I7 (2) · V7 · IV7 · I7 · V7.' },
  pop: { name: 'I–V–vi–IV', keys: ['C', 'G', 'D', 'F'], chords: [['P1', 'maj'], ['P5', 'maj'], ['M6', 'min'], ['P4', 'maj']], tip: 'La progresión más usada del pop y el rock.' },
  balada: { name: 'Balada de rock nacional (bajo descendente)', keys: ['C', 'G', 'D'], chords: [['P1', 'maj'], ['P5', 'maj', 'M3'], ['M6', 'min'], ['P1', 'maj', 'P5'], ['P4', 'maj'], ['P1', 'maj', 'M3'], ['M2', 'min'], ['P5', 'maj']], tip: 'El bajo baja por grados (C B A G F E D G): recurso típico de las baladas de Charly García y Fito Páez. Mano izquierda toca el bajo de cada barra.' },
  vi: { name: 'vi–IV–I–V', keys: ['C', 'G', 'A'], chords: [['M6', 'min'], ['P4', 'maj'], ['P1', 'maj'], ['P5', 'maj']] },
  jazzy: { name: 'Imaj7–vi7–ii7–V7', keys: ['C', 'F', 'G'], chords: [['P1', 'maj7'], ['M6', 'm7'], ['M2', 'm7'], ['P5', 'dom7']], tip: 'Colores con séptimas, muy usados en el rock argentino más melódico.' },
  cadence: { name: 'Cadencia I–IV–V–I', keys: ['C', 'G', 'F', 'D'], chords: [['P1', 'maj'], ['P4', 'maj'], ['P5', 'maj'], ['P1', 'maj']] },
  epic: { name: 'Épica menor i–VI–III–VII', minor: true, keys: ['A', 'D', 'E', 'C'], chords: [['P1', 'min'], ['m6', 'maj'], ['m3', 'maj'], ['m7', 'maj']], tip: 'Base de mucha música de cine y videojuegos.' },
  aeolian: { name: 'i–♭VI–♭VII–i', minor: true, keys: ['A', 'D', 'C'], chords: [['P1', 'min'], ['m6', 'maj'], ['m7', 'maj'], ['P1', 'min']], tip: 'Cadencia «heroica»: ♭VI–♭VII–i.' },
  lydian: { name: 'Lidio: I–II', keys: ['C', 'D', 'F'], chords: [['P1', 'maj'], ['M2', 'maj'], ['P1', 'maj'], ['M2', 'maj']], tip: 'El II mayor trae la ♯4: sonido «mágico» o espacial de tantas bandas sonoras.' },
  mediant: { name: 'Mediantes cromáticas I–♭VI–I–III', keys: ['C', 'D', 'E'], chords: [['P1', 'maj'], ['m6', 'maj'], ['P1', 'maj'], ['M3', 'maj']], tip: 'Acordes mayores a distancia de tercera: asombro, misterio, épica.' },
  minorV: { name: 'i–iv–♭VI–V (menor armónica)', minor: true, keys: ['A', 'D', 'E'], chords: [['P1', 'min'], ['P4', 'min'], ['m6', 'maj'], ['P5', 'maj']], tip: 'Dramático: el V mayor viene de la menor armónica.' },
};
