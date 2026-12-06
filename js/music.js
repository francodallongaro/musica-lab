// Teoría musical: notas deletreadas, intervalos, escalas, acordes, armonía.
export const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
export const LATIN = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'];
const LETTER_PC = [0, 2, 4, 5, 7, 9, 11];
const ACC = { '-2': '𝄫', '-1': '♭', '0': '', '1': '♯', '2': '𝄪' };

let notation = 'us';
export const setNotation = (n) => { notation = n; };
export const getNotation = () => notation;

// Nota deletreada: {l: índice de letra 0-6, a: alteración -2..2}
export const N = (s) => {
  const l = LETTERS.indexOf(s[0].toUpperCase());
  let a = 0;
  for (const ch of s.slice(1)) a += (ch === '#' || ch === '♯') ? 1 : (ch === 'b' || ch === '♭') ? -1 : 0;
  return { l, a };
};
export const pc = (n) => (((LETTER_PC[n.l] + n.a) % 12) + 12) % 12;
export const name = (n, mode = notation) => (mode === 'latin' ? LATIN[n.l] : LETTERS[n.l]) + ACC[n.a];
export const eqNote = (a, b) => a.l === b.l && a.a === b.a;

export const PC_SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
export const PC_FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
export const pcName = (p, flat = false) => name(N((flat ? PC_FLAT : PC_SHARP)[((p % 12) + 12) % 12]));
export const midiName = (m, flat = false) => pcName(m, flat) + (Math.floor(m / 12) - 1);
export const midiToFreq = (m, a4 = 440) => a4 * Math.pow(2, (m - 69) / 12);
export const freqToMidi = (f, a4 = 440) => 69 + 12 * Math.log2(f / a4);

// Intervalos: [número, semitonos, nombre]
export const IV = {
  P1: [1, 0, 'unísono'], m2: [2, 1, '2ª menor'], M2: [2, 2, '2ª mayor'], m3: [3, 3, '3ª menor'],
  M3: [3, 4, '3ª mayor'], P4: [4, 5, '4ª justa'], A4: [4, 6, '4ª aumentada'], d5: [5, 6, '5ª disminuida'],
  P5: [5, 7, '5ª justa'], A5: [5, 8, '5ª aumentada'], m6: [6, 8, '6ª menor'], M6: [6, 9, '6ª mayor'],
  d7: [7, 9, '7ª disminuida'], m7: [7, 10, '7ª menor'], M7: [7, 11, '7ª mayor'], P8: [8, 12, 'octava'],
};
export const DEGREE_LABEL = { P1: '1', m2: '♭2', M2: '2', m3: '♭3', M3: '3', P4: '4', A4: '♯4', d5: '♭5', P5: '5', A5: '♯5', m6: '♭6', M6: '6', d7: '𝄫7', m7: '♭7', M7: '7', P8: '8' };

export function transpose(n, iv) {
  const [num, semis] = IV[iv];
  const l = (n.l + num - 1) % 7;
  const target = (pc(n) + semis) % 12;
  let a = target - LETTER_PC[l];
  if (a > 6) a -= 12;
  if (a < -6) a += 12;
  return { l, a };
}

export const SCALES = {
  major: { name: 'Mayor (jónico)', iv: ['P1', 'M2', 'M3', 'P4', 'P5', 'M6', 'M7'] },
  dorian: { name: 'Dórico', iv: ['P1', 'M2', 'm3', 'P4', 'P5', 'M6', 'm7'], color: 'M6' },
  phrygian: { name: 'Frigio', iv: ['P1', 'm2', 'm3', 'P4', 'P5', 'm6', 'm7'], color: 'm2' },
  lydian: { name: 'Lidio', iv: ['P1', 'M2', 'M3', 'A4', 'P5', 'M6', 'M7'], color: 'A4' },
  mixolydian: { name: 'Mixolidio', iv: ['P1', 'M2', 'M3', 'P4', 'P5', 'M6', 'm7'], color: 'm7' },
  aeolian: { name: 'Eólico (menor natural)', iv: ['P1', 'M2', 'm3', 'P4', 'P5', 'm6', 'm7'], color: 'm6' },
  locrian: { name: 'Locrio', iv: ['P1', 'm2', 'm3', 'P4', 'd5', 'm6', 'm7'], color: 'd5' },
  harmonic: { name: 'Menor armónica', iv: ['P1', 'M2', 'm3', 'P4', 'P5', 'm6', 'M7'], color: 'M7' },
  melodic: { name: 'Menor melódica', iv: ['P1', 'M2', 'm3', 'P4', 'P5', 'M6', 'M7'], color: 'M6' },
  pentMajor: { name: 'Pentatónica mayor', iv: ['P1', 'M2', 'M3', 'P5', 'M6'] },
  pentMinor: { name: 'Pentatónica menor', iv: ['P1', 'm3', 'P4', 'P5', 'm7'] },
  blues: { name: 'Blues', iv: ['P1', 'm3', 'P4', 'd5', 'P5', 'm7'] },
};
export const MODES = ['major', 'dorian', 'phrygian', 'lydian', 'mixolydian', 'aeolian', 'locrian'];

export const CHORDS = {
  maj: { sym: '', name: 'mayor', iv: ['P1', 'M3', 'P5'] },
  min: { sym: 'm', name: 'menor', iv: ['P1', 'm3', 'P5'] },
  dim: { sym: '°', name: 'disminuido', iv: ['P1', 'm3', 'd5'] },
  aug: { sym: '+', name: 'aumentado', iv: ['P1', 'M3', 'A5'] },
  sus2: { sym: 'sus2', name: 'sus2', iv: ['P1', 'M2', 'P5'] },
  sus4: { sym: 'sus4', name: 'sus4', iv: ['P1', 'P4', 'P5'] },
  maj7: { sym: 'maj7', name: 'séptima mayor', iv: ['P1', 'M3', 'P5', 'M7'] },
  m7: { sym: 'm7', name: 'menor séptima', iv: ['P1', 'm3', 'P5', 'm7'] },
  dom7: { sym: '7', name: 'dominante', iv: ['P1', 'M3', 'P5', 'm7'] },
  m7b5: { sym: 'm7♭5', name: 'semidisminuido', iv: ['P1', 'm3', 'd5', 'm7'] },
  dim7: { sym: '°7', name: 'disminuido 7', iv: ['P1', 'm3', 'd5', 'd7'] },
};

export const build = (root, ivs) => ivs.map((iv) => transpose(root, iv));
export const scaleNotes = (root, type) => build(root, SCALES[type].iv);
export const chordNotes = (root, type) => build(root, CHORDS[type].iv);
export const chordName = (root, type) => name(root) + CHORDS[type].sym;
export const pcsOf = (notes) => [...new Set(notes.map(pc))];

// Interval between two spelled notes (ascending, within an octave)
export function intervalBetween(a, b) {
  const num = ((b.l - a.l + 7) % 7) + 1;
  const semis = (pc(b) - pc(a) + 12) % 12;
  return Object.keys(IV).find((k) => IV[k][0] === num && IV[k][1] === semis) || null;
}

// Identify chord quality from a set of spelled notes with known root
export function qualityOf(notes) {
  const ivs = notes.slice(1).map((n) => intervalBetween(notes[0], n));
  return Object.keys(CHORDS).find((k) => CHORDS[k].iv.slice(1).join() === ivs.join()) || null;
}

// Diatonic chords of a scale (triads or sevenths)
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
export function diatonic(root, type = 'major', sevenths = false) {
  const sc = scaleNotes(root, type);
  return sc.map((r, i) => {
    const notes = [0, 2, 4, 6].slice(0, sevenths ? 4 : 3).map((k) => sc[(i + k) % 7]);
    const q = qualityOf(notes);
    let rn = ROMAN[i];
    if (['min', 'dim', 'm7', 'm7b5', 'dim7'].includes(q)) rn = rn.toLowerCase();
    rn += q === 'dim' ? '°' : q === 'aug' ? '+' : q === 'maj7' ? 'maj7' : q === 'm7' ? '7' : q === 'dom7' ? '7' : q === 'm7b5' ? 'ø7' : q === 'dim7' ? '°7' : '';
    return { root: r, q, roman: rn, notes };
  });
}

// Major keys with signatures (count: + sostenidos, - bemoles)
export const MAJOR_KEYS = [
  ['C', 0], ['G', 1], ['D', 2], ['A', 3], ['E', 4], ['B', 5], ['F#', 6],
  ['F', -1], ['Bb', -2], ['Eb', -3], ['Ab', -4], ['Db', -5], ['Gb', -6],
];
export const COMMON_ROOTS = ['C', 'G', 'D', 'A', 'E', 'F', 'Bb', 'Eb', 'Ab', 'B', 'Db', 'F#'];
export const MINOR_ROOTS = ['A', 'E', 'B', 'F#', 'C#', 'D', 'G', 'C', 'F'];

export const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];
export const shuffle = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// Guitar: standard tuning (MIDI)
export const GUITAR = [64, 59, 55, 50, 45, 40]; // cuerda 1 (E4) a 6 (E2)
export const TUNINGS = {
  standard: { name: 'Estándar (EADGBE)', notes: [40, 45, 50, 55, 59, 64] },
  dropD: { name: 'Drop D (DADGBE)', notes: [38, 45, 50, 55, 59, 64] },
  eb: { name: 'Medio tono abajo (E♭)', notes: [39, 44, 49, 54, 58, 63] },
  dadgad: { name: 'DADGAD', notes: [38, 45, 50, 55, 57, 62] },
  openG: { name: 'Open G (DGDGBD)', notes: [38, 43, 50, 55, 59, 62] },
};
