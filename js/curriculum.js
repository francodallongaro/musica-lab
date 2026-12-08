// Programa por módulos. Basado en la progresión de ABRSM (teoría grados 1–5, piano grados 1–4),
// RGT/LCM (guitarra eléctrica grados 5–8), Berklee (armonía 1–2, modos y arpegios)
// y el repertorio de fingerpicking blues acústico (Travis, Delta, Piedmont).
import { N, scaleNotes, chordNotes, pc, name, diatonic, chordName } from './music.js';
import { fretboard, marksForPcs, keyboard } from './ui.js';
import { tab, scaleTab, tabLabels, chordShapes, chordDiagram, midiAt } from './guitar.js';
import { LICKS, PROGS } from './exercises.js';
import { CONTENT } from './content/index.js';
import { frame } from './content/extras.js';

const degLabel = (root) => (p) => ['R', '♭2', '2', '♭3', '3', '4', '♭5', '5', '♭6', '6', '♭7', '7'][(p - pc(root) + 12) % 12];
const fbScale = (r, t, frets = 15) => { const root = N(r); return fretboard(marksForPcs(scaleNotes(root, t).map(pc), pc(root), degLabel(root), { frets })); };
const kbNotes = (notes, from = 48) => keyboard({ from, octaves: 2, tap: true, marks: Object.fromEntries(notes.map((n, i) => [from + pc(notes[0]) + ((pc(n) - pc(notes[0]) + 12) % 12) + (i && pc(n) === pc(notes[0]) ? 12 : 0), { kind: i ? 'tone' : 'root', label: name(n) }])) });

const IV_ROWS = [
  [0, 'Unísono', '1', 'E', 'la misma nota'],
  [1, '2ª menor', '♭2', 'F', 'tensión, suspenso'],
  [2, '2ª mayor', '2', 'F♯', 'paso de escala'],
  [3, '3ª menor', '♭3', 'G', 'triste: acorde menor'],
  [4, '3ª mayor', '3', 'G♯', 'alegre: acorde mayor'],
  [5, '4ª justa', '4', 'A', 'estable, abierta'],
  [6, 'Tritono (4ª aum / 5ª dism)', '♭5', 'A♯', 'la blue note, inestable'],
  [7, '5ª justa', '5', 'B', 'el power chord'],
  [8, '6ª menor', '♭6', 'C', 'melancólica, de cine'],
  [9, '6ª mayor', '6', 'C♯', 'dulce, color dórico'],
  [10, '7ª menor', '♭7', 'D', 'el 7 del blues (dominante)'],
  [11, '7ª mayor', '7', 'D♯', 'suave, jazzera (maj7)'],
  [12, 'Octava', '8', 'E', 'la misma nota, más aguda'],
];

export const TRACKS = [
  {
    id: 'teoria', name: 'Teoría', tag: 'Del grado 1 a armonía funcional', color: 'var(--c-theory)',
    lessons: [
      { id: 't1', title: 'Notas y alteraciones', level: 'Grado 1', ex: [['noteNames'], ['enharmonic']], n: 10,
        text: `<p>Hay 7 notas naturales: <b>C D E F G A B</b> = Do Re Mi Fa Sol La Si. Entre ellas hay tonos, salvo <b>E–F</b> y <b>B–C</b>, que están a medio tono.</p><p>El <b>♯</b> sube medio tono y el <b>♭</b> lo baja. C♯ y D♭ son el mismo sonido con distinto nombre: <b>enarmónicos</b>.</p>`,
        demo: () => keyboard({ from: 60, octaves: 1, tap: true, marks: { 60: { label: 'C', kind: 'root' }, 62: { label: 'D' }, 64: { label: 'E' }, 65: { label: 'F' }, 67: { label: 'G' }, 69: { label: 'A' }, 71: { label: 'B' } } }) },
      { id: 't2', title: 'Leer tablatura', level: 'Grado 1', ex: [['tabRead']], n: 12,
        text: `<p>Cada línea es una cuerda: <b>arriba la 1ª (e aguda)</b>, abajo la 6ª (E grave). El número es el traste; 0 = al aire. Números en la misma columna suenan juntos.</p><p>Para saber la nota: nota al aire de la cuerda + cantidad de trastes (cada traste = medio tono).</p>`,
        demo: () => { const ev = scaleTab(N('G'), scaleNotes(N('G'), 'major').map(pc)); return tab(ev, { labels: tabLabels(ev), title: 'G mayor' }); } },
      { id: 't3', title: 'Intervalos', level: 'Grado 2–3', ex: [['intervalFret'], ['intervalFret'], ['intervalName'], ['intervalBuild']], n: 12,
        text: `<h3>¿Qué es un intervalo?</h3>
<p>Es la <b>distancia entre dos notas</b>. En la guitarra se mide fácil: <b>1 semitono = 1 traste</b>. Cada distancia tiene un nombre y, sobre todo, <b>un sonido propio</b>. Tocá ▶ en cada fila para escucharla desde Mi.</p>
<div class="iv-table">${IV_ROWS.map(([t, nm, short, note, feel]) => `<button class="iv-row" data-play="40,${40 + t}" data-kind="iv"><span class="iv-t">${t}</span><b>${nm}</b><span class="iv-s">${short}</span><span class="iv-n">${note}</span><small>${feel}</small><i>▶</i></button>`).join('')}</div>
<p class="hint-txt">Trastes = semitonos desde el Mi al aire (6ª cuerda).</p>
<h3>Número y calidad</h3>
<p>El <b>número</b> se cuenta por letras, incluyendo la primera: de C a E hay 3 letras (C-D-E) → es una <b>3ª</b>. La <b>calidad</b> la da la cantidad de semitonos: 3 = menor, 4 = mayor. Por eso C→E♭ también es una 3ª (menor) aunque suene igual que C→D♯.</p>
<h3>Los acordes son intervalos apilados</h3>
<div class="chips">
  <span>1 + 5<b>Power chord</b></span><span>1 + 3M + 5<b>Mayor</b></span><span>1 + 3m + 5<b>Menor</b></span><span>Mayor + 7m<b>Dominante (7)</b></span><span>Mayor + 7M<b>maj7</b></span><span>Menor + 7m<b>m7</b></span>
</div>
<h3>Atajos en el mástil</h3>
<ul>
  <li><b>Cuerda de abajo, mismo traste = 4ª justa</b> (5 semitonos). Excepción: de G a B la distancia es una 3ª mayor, así que desde la 3ª cuerda corré un traste más.</li>
  <li><b>Cuerda de abajo, 2 trastes adelante = 5ª justa</b>: la forma del power chord.</li>
  <li><b>Octava = 2 cuerdas abajo y 2 trastes adelante</b> (si cruzás la cuerda B, 3 trastes).</li>
  <li><b>3ª mayor</b>: cuerda de abajo, un traste atrás. <b>3ª menor</b>: cuerda de abajo, dos trastes atrás.</li>
</ul>
<h3>Para el oído</h3>
<p>2ª m: «Tiburón». 4ª J: «Aquí viene la novia». Tritono: «Los Simpson». 5ª J: «Star Wars». Octava: «Somewhere over the rainbow». En la lección 4 lo entrenás solo con el oído.</p>`,
        demo: () => fretboard(IV_ROWS.map(([t, , short]) => ({ s: 6, f: t, label: short, kind: t === 0 ? 'root' : 'tone' })).concat([{ s: 5, f: 0, label: '4', kind: 'tone' }, { s: 5, f: 2, label: '5', kind: 'tone' }, { s: 4, f: 2, label: '8', kind: 'tone' }]), { frets: 12 }) },
      { id: 't4', title: 'Oído: intervalos', level: 'Entrenamiento auditivo', ex: [['intervalEar']], n: 12,
        text: `<p>Referencias con canciones: 2ª M «Cumpleaños feliz», 3ª M «Oh when the saints», 4ª J «Aquí viene la novia», tritono «The Simpsons», 5ª J «Star Wars», 6ª M «My way» (NBC), 7ª M «Take on me» (salto del estribillo), 8ª «Somewhere over the rainbow».</p><p>Tocá ▶ cuantas veces quieras antes de responder.</p>` },
      { id: 't5', title: 'Escala mayor y armaduras', level: 'Grado 2–3', ex: [['keySig'], ['scaleMissing', { types: ['major'] }]], n: 10,
        text: `<p>Fórmula de la escala mayor: <b>T T s T T T s</b>. Cada letra aparece una sola vez.</p><p>Círculo de quintas: cada tonalidad con sostenidos agrega uno (G 1♯, D 2♯, A 3♯…). Orden de sostenidos <b>F C G D A E B</b>; bemoles al revés <b>B E A D G C F</b>.</p>`,
        demo: () => fbScale('G', 'major', 12) },
      { id: 't6', title: 'Tríadas y cuatríadas', level: 'Grado 3–5', ex: [['chordSpell', { types: ['maj', 'min', 'dim', 'aug'] }], ['chordName']], n: 10,
        text: `<p>Las tríadas se arman con terceras: mayor <b>1 3 5</b>, menor <b>1 ♭3 5</b>, disminuida <b>1 ♭3 ♭5</b>, aumentada <b>1 3 ♯5</b>.</p><p>Cuatríadas: <b>maj7</b> 1 3 5 7 · <b>7</b> 1 3 5 ♭7 · <b>m7</b> 1 ♭3 5 ♭7 · <b>m7♭5</b> 1 ♭3 ♭5 ♭7 · <b>°7</b> 1 ♭3 ♭5 𝄫7.</p>`,
        demo: () => kbNotes(chordNotes(N('C'), 'maj7')) },
      { id: 't7', title: 'Oído: calidad de acordes', level: 'Entrenamiento auditivo', ex: [['chordEar', { types: ['maj', 'min', 'dim', 'aug'] }], ['chordEar', { types: ['maj7', 'dom7', 'm7', 'm7b5'] }]], n: 10,
        text: `<p>Mayor suena brillante, menor oscuro, disminuido tenso, aumentado «suspendido en el aire».</p><p>En cuatríadas: maj7 suave y abierto, 7 con ganas de resolver, m7 relajado, m7♭5 oscuro e inestable.</p>` },
      { id: 't8', title: 'Armonía diatónica', level: 'Grado 5 / Berklee', ex: [['diatonic'], ['diatonic', { sevenths: true }]], n: 10,
        text: `<p>Apilando terceras sobre cada grado de la escala mayor salen: <b>I ii iii IV V vi vii°</b>. Con séptimas: <b>Imaj7 ii7 iii7 IVmaj7 V7 vi7 viiø7</b>.</p><p>Funciones: tónica (I, iii, vi), subdominante (ii, IV), dominante (V, vii°). La progresión <b>ii–V–I</b> es la base del jazz.</p>`,
        demo: () => `<p class="chips">${diatonic(N('C'), 'major', true).map((c) => `<span>${c.roman}<b>${chordName(c.root, c.q)}</b></span>`).join('')}</p>` },
      { id: 't9', title: 'Modos griegos', level: 'Intermedio–avanzado', ex: [['modeFormula'], ['modeParent']], n: 10,
        text: `<p>Cada modo es la escala mayor empezando en otro grado: <b>1 Jónico, 2 Dórico, 3 Frigio, 4 Lidio, 5 Mixolidio, 6 Eólico, 7 Locrio</b>.</p><p>Pensalos por su <b>nota característica</b> respecto de la mayor o menor: Dórico = menor con 6 mayor; Frigio = menor con ♭2; Lidio = mayor con ♯4; Mixolidio = mayor con ♭7; Locrio = ♭2 y ♭5.</p>`,
        demo: () => fbScale('D', 'dorian', 12) },
      { id: 't10', title: 'Oído: modos', level: 'Avanzado', ex: [['modeEar']], n: 8,
        text: `<p>Primero suena un bordón (tónica + quinta) y después la escala. Buscá la nota característica: ♯4 lidio, ♭7 mixolidio, 6 mayor dórico, ♭2 frigio.</p>` },
      { id: 't11', title: 'Escalas menores', level: 'Grado 4–5', ex: [['scaleMissing', { types: ['aeolian', 'harmonic', 'melodic'] }]], n: 10,
        text: `<p><b>Natural</b>: 1 2 ♭3 4 5 ♭6 ♭7. <b>Armónica</b>: sube la 7ª (1 2 ♭3 4 5 ♭6 7) para tener V7 dominante. <b>Melódica</b> (jazz): 1 2 ♭3 4 5 6 7.</p>`,
        demo: () => fbScale('A', 'harmonic', 12) },
    ],
  },
  {
    id: 'acustica', name: 'Acústica', tag: 'Fingerpicking blues · la app te escucha', color: 'var(--c-acoustic)', instrument: 'guitar',
    lessons: [
      { id: 'a1', title: 'Acordes del blues acústico', level: 'Base', ex: [['playChord', { types: ['dom7', 'maj'], roots: ['E', 'A', 'B', 'D', 'G', 'C'] }]], n: 8, play: true,
        text: `<p>El blues acústico vive en posición abierta: <b>E7, A7, B7</b> (tonalidad de E) y <b>A7, D7, E7</b> (tonalidad de A). La 7ª menor es lo que le da el color blues.</p>`,
        demo: () => `<div class="diagrams">${[['E', 'dom7'], ['A', 'dom7'], ['B', 'dom7']].map(([r, q]) => chordDiagram(chordShapes(N(r), q)[0], chordName(N(r), q))).join('')}</div>` },
      { id: 'a2', title: 'Bajo alternado (Travis picking)', level: 'Fingerpicking 1', ex: [['playTab', { set: ['travisE', 'travisA', 'travisC'] }]], n: 6, play: true,
        text: `<p>El <b>pulgar</b> alterna entre dos cuerdas graves en negras, siempre igual, como un metrónomo. Índice y medio tocan la melodía entre medio. Empezá muy lento: la app escucha nota por nota.</p>`,
        demo: () => { const ev = LICKS.travisE.tab.map(([s, f]) => ({ s, f, m: midiAt(s, f) })); return tab(ev, { labels: ['P', 'i', 'P', 'm', 'P', 'i', 'P', 'a'], title: 'Travis en E · P = pulgar' }); } },
      { id: 'a3', title: 'Boogie y shuffle', level: 'Fingerpicking 2', ex: [['playTab', { set: ['boogieE'] }], ['playChord', { types: ['dom7'], roots: ['E', 'A', 'B'] }]], n: 6, play: true,
        text: `<p>El shuffle divide el pulso en tresillo «largo-corto». El patrón boogie (1–5–6–♭7–6–5) en el bajo es la base de miles de blues.</p>` },
      { id: 'a4', title: 'Blues de 12 compases', level: 'Forma', ex: [['playProg', { set: ['blues12'], instrument: 'guitar' }]], n: 4, play: true,
        text: `<p>Forma: <b>I7 I7 I7 I7 · IV7 IV7 I7 I7 · V7 IV7 I7 V7</b>. En E: E7 A7 B7. Tocá los cambios y dejá sonar cada acorde hasta que la app lo marque.</p>`,
        demo: () => `<p class="chips">${['E7', 'E7', 'E7', 'E7', 'A7', 'A7', 'E7', 'E7', 'B7', 'A7', 'E7', 'B7'].map((c, i) => `<span>${i + 1}<b>${c}</b></span>`).join('')}</p>` },
      { id: 'a5', title: 'Licks Delta y Piedmont', level: 'Fingerpicking 3', ex: [['playTab', { set: ['deltaE', 'piedmontE'] }]], n: 6, play: true,
        text: `<p>Delta: pentatónica menor con cuerdas al aire, crudo. Piedmont (Rev. Gary Davis, Blind Blake): más ragtime, juega con el paso ♭3→3 sobre el bajo alternado.</p>`,
        demo: () => fbScale('E', 'blues', 5) },
      { id: 'a6', title: 'Turnarounds', level: 'Fingerpicking 4', ex: [['playTab', { set: ['turnE'] }]], n: 4, play: true,
        text: `<p>El turnaround cierra los últimos 2 compases y vuelve al principio. Clásico en E: línea cromática descendente en la 3ª cuerda contra la 1ª al aire, termina en B7.</p>` },
      { id: 'a8', title: 'Clapton acústico', level: 'Estilo', ex: [['playTab', { set: ['claptonAc', 'travisE'] }]], n: 5, play: true, text: '' },
      { id: 'a9', title: 'John Mayer acústico', level: 'Estilo', ex: [['playTab', { set: ['mayerAc', 'travisC'] }], ['playChord', { types: ['maj', 'maj7', 'sus2'], roots: ['G', 'C', 'D', 'E'] }]], n: 6, play: true, text: '' },
      { id: 'a7', title: 'Examen acústica', level: 'Examen', exam: true, ex: [['playTab'], ['playChord', { types: ['dom7'], roots: ['E', 'A', 'B', 'D'] }]], n: 8, play: true,
        text: `<p>Patrones, licks y acordes del módulo. Aprobás con <b>80%</b>.</p>` },
    ],
  },
  {
    id: 'electrica', name: 'Eléctrica', tag: 'Avanzado: escalas, modos, arpegios', color: 'var(--c-guitar)', instrument: 'guitar',
    lessons: [
      { id: 'g1', title: 'Todas las notas del mástil', level: 'Grado 5', ex: [['playNote', { instrument: 'guitar' }]], n: 12, play: true,
        text: `<p>Truco de octavas: desde la 6ª cuerda, la misma nota está 2 cuerdas arriba y 2 trastes adelante (en 2ª cuerda, 3 trastes). Del traste 12 en adelante se repite todo.</p><p>Mirá la cuerda y el nombre, buscá el traste y tocá. La app reconoce la nota.</p>`,
        demo: () => fretboard(marksForPcs([0], 0, () => 'C')) },
      { id: 'g2', title: 'Pentatónicas y blues', level: 'Grado 5–6', ex: [['playScale', { types: ['pentMinor', 'blues', 'pentMajor'] }]], n: 6, play: true,
        text: `<p>Menor <b>1 ♭3 4 5 ♭7</b>, blues agrega la <b>♭5</b>, mayor <b>1 2 3 5 6</b>. Recorrelas en sus 5 cajas y conectalas.</p><p>Tocá la escala de tónica a tónica, ascendente. Si errás una nota, seguí: se marca el error.</p>`,
        demo: () => fbScale('A', 'blues') },
      { id: 'g3', title: 'Escala mayor en todo el mástil', level: 'Grado 6 · CAGED', ex: [['playScale', { types: ['major'] }]], n: 6, play: true,
        text: `<p>Las 5 formas CAGED (C, A, G, E, D) cubren el mástil entero. Practicá cada tonalidad en una posición distinta y después en 3 notas por cuerda.</p>`,
        demo: () => fbScale('C', 'major') },
      { id: 'g4', title: 'Modos en el mástil', level: 'Grado 7', ex: [['playScale', { types: ['dorian', 'phrygian', 'lydian', 'mixolydian', 'locrian'] }]], n: 6, play: true,
        text: `<p>Tocá cada modo desde su tónica para escuchar su color. Destacá la nota característica: dórico 6, frigio ♭2, lidio ♯4, mixolidio ♭7, locrio ♭5.</p>`,
        demo: () => fbScale('E', 'phrygian') },
      { id: 'g5', title: 'Arpegios de cuatríadas', level: 'Grado 7–8', ex: [['playArp']], n: 8, play: true,
        text: `<p>Arpegios de <b>maj7, m7, 7 y m7♭5</b>: la base para improvisar sobre los cambios (ii–V–I). Tocá R 3 5 7 y la octava.</p>`,
        demo: () => fretboard(marksForPcs(chordNotes(N('G'), 'dom7').map(pc), pc(N('G')), degLabel(N('G')))) },
      { id: 'g6', title: 'Acordes: la app reconoce', level: 'Grado 5–8', ex: [['playChord', { types: ['maj', 'min', 'dom7', 'maj7', 'm7'] }]], n: 8, play: true,
        text: `<p>Rasgueá el acorde y dejalo sonar 1–2 segundos. La app analiza el espectro y busca las notas del acorde. Usá cualquier voicing; para cuatríadas, que suenen las 4 notas.</p>` },
      { id: 'g7', title: 'Menor armónica y melódica', level: 'Grado 8', ex: [['playScale', { types: ['harmonic', 'melodic'] }]], n: 6, play: true,
        text: `<p>Armónica: el salto de 2ª aumentada entre ♭6 y 7 le da el color «neoclásico». Melódica: la madre de los sonidos jazz (lidio dominante, alterada).</p>`,
        demo: () => fbScale('E', 'harmonic') },
      { id: 'g9', title: 'B.B. King: solos que hablan', level: 'Estilo', ex: [['playTab', { set: ['bbBox', 'bbAnswer'] }], ['playScale', { types: ['pentMajor', 'pentMinor'], roots: ['A', 'G', 'C'] }]], n: 6, play: true, text: '' },
      { id: 'g10', title: 'Eric Clapton: blues-rock', level: 'Estilo', ex: [['playTab', { set: ['clapton'] }], ['playScale', { types: ['pentMinor', 'blues'], roots: ['A', 'E'] }]], n: 6, play: true, text: '' },
      { id: 'g11', title: 'David Gilmour: bends y espacio', level: 'Estilo', ex: [['playTab', { set: ['gilmour'] }], ['playScale', { types: ['pentMinor', 'aeolian'], roots: ['A', 'E', 'D'] }]], n: 6, play: true, text: '' },
      { id: 'g12', title: 'Jimmy Page: riffs', level: 'Estilo', ex: [['playTab', { set: ['page'] }], ['playScale', { types: ['pentMinor', 'blues'], roots: ['A', 'E'] }]], n: 6, play: true, text: '' },
      { id: 'g13', title: 'John Mayer: pentatónica mayor y dobles cuerdas', level: 'Estilo', ex: [['playTab', { set: ['mayer'] }], ['playScale', { types: ['pentMajor'], roots: ['E', 'A', 'G'] }]], n: 6, play: true, text: '' },
      { id: 'g14', title: 'The Edge: delay y arpegios', level: 'Estilo', ex: [['playTab', { set: ['edge'] }], ['playChord', { types: ['sus2', 'sus4', 'maj'], roots: ['D', 'A', 'E', 'G'] }]], n: 6, play: true, text: '' },
      { id: 'g15', title: 'Improvisar sobre ii–V–I', level: 'Avanzado', ex: [['playArp', { types: ['m7', 'dom7', 'maj7'] }], ['playChord', { types: ['m7', 'dom7', 'maj7'], roots: ['D', 'G', 'C', 'A', 'E'] }]], n: 8, play: true, text: '' },
      { id: 'g16', title: 'Un modo para cada acorde', level: 'Avanzado', ex: [['playScale', { types: ['dorian', 'mixolydian', 'lydian', 'locrian'], roots: ['A', 'D', 'G', 'E', 'C'] }]], n: 6, play: true, text: '' },
      { id: 'g8', title: 'Examen de eléctrica', level: 'Examen', exam: true, ex: [['playNote', { instrument: 'guitar' }], ['playScale', { types: ['pentMinor', 'major', 'dorian', 'mixolydian', 'lydian'] }], ['playArp'], ['playChord', { types: ['maj', 'min', 'dom7', 'm7'] }]], n: 10, play: true,
        text: `<p>Mezcla de todo el módulo. Aprobás con <b>80%</b>. Sin pistas para mejor puntaje.</p>` },
    ],
  },
  {
    id: 'piano', name: 'Piano', tag: 'Básico a intermedio · MIDI o micrófono', color: 'var(--c-piano)', instrument: 'piano',
    lessons: [
      { id: 'p1', title: 'Mapa del teclado', level: 'Grado inicial', ex: [['playNote', { instrument: 'piano' }]], n: 12, play: true,
        text: `<p>Las teclas negras van en grupos de 2 y 3. <b>Do</b> está justo a la izquierda del grupo de 2; <b>Fa</b> a la izquierda del grupo de 3.</p>`,
        demo: () => keyboard({ from: 48, octaves: 2, tap: true, marks: { 48: { label: 'C', kind: 'root' }, 60: { label: 'C', kind: 'root' }, 72: { label: 'C', kind: 'root' }, 53: { label: 'F' }, 65: { label: 'F' } } }) },
      { id: 'p2', title: 'Escalas mayores con una mano', level: 'Grado 1–2', ex: [['playScale', { types: ['major'], roots: ['C', 'G', 'D', 'F', 'A'], instrument: 'piano' }]], n: 6, play: true,
        text: `<p>Digitación mano derecha (C, G, D, A): <b>1 2 3 1 2 3 4 5</b>, el pulgar pasa por debajo después del 3. F mayor: <b>1 2 3 4 1 2 3 4</b>. Mano izquierda (C, G, D, A): <b>5 4 3 2 1 3 2 1</b>.</p>`,
        demo: () => kbNotes(scaleNotes(N('G'), 'major')) },
      { id: 'p3', title: 'Tríadas mayores y menores', level: 'Grado 1–2', ex: [['playChord', { types: ['maj', 'min'], instrument: 'piano' }]], n: 8, play: true,
        text: `<p>Con dedos <b>1 3 5</b>: mayor = 4 + 3 semitonos; menor = 3 + 4. Bajá el dedo 3 medio tono para pasar de mayor a menor.</p>`,
        demo: () => kbNotes(chordNotes(N('D'), 'maj')) },
      { id: 'p4', title: 'Inversiones', level: 'Grado 2–3', ex: [['playChord', { types: ['maj', 'min'], instrument: 'piano', inversions: true, roots: ['C', 'G', 'F', 'D', 'A', 'E'] }]], n: 8, play: true,
        text: `<p>1ª inversión: la 3ª abajo (E G C). 2ª inversión: la 5ª abajo (G C E). Con teclado MIDI la app verifica el bajo; por micrófono solo las notas.</p>` },
      { id: 'p6', title: 'Escalas menores', level: 'Grado 2–3', ex: [['playScale', { types: ['aeolian', 'harmonic'], roots: ['A', 'E', 'D', 'G', 'B'], instrument: 'piano' }]], n: 6, play: true,
        text: `<p>La menor natural usa las mismas teclas que su relativa mayor (A menor = C mayor). La armónica sube la 7ª: en A menor, G♯.</p>`,
        demo: () => kbNotes(scaleNotes(N('A'), 'harmonic')) },
      { id: 'p7', title: 'Cadencia I–IV–V–I', level: 'Grado 2–3', ex: [['playProg', { set: ['cadence'] }]], n: 4, play: true,
        text: `<p>Tocá los cuatro acordes en orden. Probá mano izquierda en el bajo y la derecha moviendo las voces lo menos posible (C: C-E-G → C-F-A → B-D-G → C-E-G).</p>` },
      { id: 'p9', title: 'Progresiones de rock nacional', level: 'Pop/rock', ex: [['playProg', { set: ['pop', 'vi', 'balada', 'jazzy'] }]], n: 5, play: true,
        text: `<p>Las canciones de Fito Páez, Charly García o Spinetta se apoyan en recursos simples y muy bien usados: el <b>I–V–vi–IV</b>, los <b>bajos descendentes</b> con acordes invertidos (C – G/B – Am – C/G…) y colores de <b>séptima</b> (Imaj7, ii7).</p><p>Tocá con la izquierda la nota de bajo que va después de la barra.</p>`,
        demo: () => `<p class="chips">${['C', 'G/B', 'Am', 'C/G', 'F', 'C/E', 'Dm', 'G'].map((c) => `<span>bajo ${c.split('/')[1] || c.replace('m', '')}<b>${c}</b></span>`).join('')}</p>` },
      { id: 'p10', title: 'Música de cine', level: 'Intermedio', ex: [['playProg', { set: ['epic', 'aeolian', 'lydian', 'mediant', 'minorV'] }]], n: 5, play: true,
        text: `<p>Recursos de las bandas sonoras: progresión <b>épica i–♭VI–♭III–♭VII</b>, el <b>II mayor lidio</b> (sonido mágico), las <b>mediantes cromáticas</b> (acordes mayores a una 3ª) y el <b>V mayor</b> de la menor armónica para el drama.</p><p>Tip: tocá la izquierda en octavas graves y la derecha con acordes abiertos (1–5–8–3).</p>` },
      { id: 'p11', title: 'Piano acompañante: la mano izquierda', level: 'Intermedio', ex: [['playProg', { set: ['pop', 'cadence', 'vi'] }]], n: 5, play: true, text: '' },
      { id: 'p12', title: 'Acompañar: voicings que se mueven poco', level: 'Intermedio', ex: [['playChord', { types: ['maj', 'min'], instrument: 'piano', inversions: true, roots: ['C', 'G', 'F', 'A', 'D'] }], ['playProg', { set: ['pop', 'balada', 'jazzy'] }]], n: 6, play: true, text: '' },
      { id: 'p8', title: 'Examen de piano', level: 'Examen', exam: true, ex: [['playNote', { instrument: 'piano' }], ['playScale', { types: ['major', 'aeolian'], roots: ['C', 'G', 'D', 'F', 'A'], instrument: 'piano' }], ['playChord', { types: ['maj', 'min'], instrument: 'piano' }], ['playProg', { set: ['pop', 'epic'] }]], n: 10, play: true,
        text: `<p>Mezcla del módulo. Aprobás con <b>80%</b>.</p>` },
    ],
  },
  {
    id: 'composicion', name: 'Composición', tag: 'De un motivo a tu primer tema · guitarra y piano', color: 'var(--c-comp)',
    lessons: [
      { id: 'c1', title: 'Motivo y repetición', level: 'Básico', ex: [['compQuiz', { topics: ['motivo'] }]], n: 4, text: '' },
      { id: 'c2', title: 'Progresiones y funciones', level: 'Básico', ex: [['compQuiz', { topics: ['prog'] }], ['diatonic', {}]], n: 6, text: '' },
      { id: 'c3', title: 'Melodía sobre acordes', level: 'Intermedio', ex: [['compQuiz', { topics: ['mel'] }]], n: 5, text: '' },
      { id: 'c4', title: 'Forma de canción', level: 'Intermedio', ex: [['compQuiz', { topics: ['forma'] }]], n: 3, text: '' },
      { id: 'c5', title: 'Riffs y ganchos', level: 'Intermedio', ex: [['compQuiz', { topics: ['riff'] }]], n: 3, text: '' },
      { id: 'c6', title: 'Colores: préstamos y dominantes secundarias', level: 'Avanzado', ex: [['compQuiz', { topics: ['color'] }], ['playProg', { set: ['borrow', 'flat7', 'secdom'] }]], n: 5, play: true, text: '' },
      { id: 'c7', title: 'Componer un clima (cine)', level: 'Avanzado', ex: [['compQuiz', { topics: ['clima'] }], ['playProg', { set: ['epic', 'lydian', 'mediant', 'minorV'] }]], n: 5, play: true, text: '' },
      { id: 'c8', title: 'Proyecto: tu primer tema', level: 'Proyecto', ex: [['compQuiz', {}]], n: 5, text: '' },
      { id: 'c9', title: 'Examen de composición', level: 'Examen', exam: true, ex: [['compQuiz', {}], ['diatonic', {}]], n: 10,
        text: `<p>Preguntas de toda la ruta. Aprobás con <b>80%</b>.</p>` },
    ],
  },
];

for (const t of TRACKS) for (const l of t.lessons) { if (CONTENT[l.id]) { l.text = CONTENT[l.id](); l.demo = null; } l.text = frame(l.id, l.text); }
export const LESSONS = Object.fromEntries(TRACKS.flatMap((t) => t.lessons.map((l) => [l.id, { ...l, track: t }])));
