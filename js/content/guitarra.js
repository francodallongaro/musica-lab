// Explicaciones de las rutas Acústica y Eléctrica.
import { M, V, S, P, PC, PP, table, box, steps, FB, FBmarks, T, PT, CD, CDf, scaleTabHtml, voicingMidis } from './helpers.js';

const E7 = [0, 2, 0, 1, 0, 0], A7 = [null, 0, 2, 0, 2, 0], B7 = [null, 2, 1, 2, 0, 2], D7 = [null, null, 0, 2, 1, 2];
const travisE = [[6, 0], [3, 1], [4, 2], [2, 0], [6, 0], [3, 1], [4, 2], [1, 0]];
const boogie = (s, r) => [[s, r], [s - 1, r + 2], [s - 1, r + 4], [s - 1, r + 5], [s - 1, r + 4], [s - 1, r + 2]];

export const ACUSTICA = {
  a1: () => `
<h3>El acorde de séptima (7): el sonido del blues</h3>
<p>Un acorde <b>7</b> (dominante) es un mayor con una nota extra: la <b>♭7</b>, un tono abajo de la octava. Esa nota le da el «picante» blusero. En el blues, <b>los tres acordes son 7</b>, no solo el V.</p>
${table(['Tonalidad', 'I7', 'IV7', 'V7'], [['E', 'E7', 'A7', 'B7'], ['A', 'A7', 'D7', 'E7'], ['G', 'G7', 'C7', 'D7']])}
<h3>Las formas abiertas</h3>
${CDf([['E7', E7], ['A7', A7], ['B7', B7], ['D7', D7]])}
${PP([voicingMidis(E7), voicingMidis(A7), voicingMidis(E7), voicingMidis(B7)], '▶ E7 – A7 – E7 – B7')}
<ul>
  <li><b>E7</b>: como E pero levantás el dedo de la 4ª cuerda (D al aire = ♭7).</li>
  <li><b>A7</b>: como A pero dejás la 3ª cuerda al aire (G = ♭7).</li>
  <li><b>B7</b>: el más difícil; el dedo 4 no hace falta, la 1ª cuerda va en el traste 2.</li>
</ul>
<h3>Mayor vs 7: escuchá la diferencia</h3>
${PC(voicingMidis([0, 2, 2, 1, 0, 0]), '▶ E')} ${PC(voicingMidis(E7), '▶ E7')}
${box('Para el fingerpicking', '<p>Fijate dónde está la <b>tónica en el bajo</b> de cada acorde: E7 en la 6ª cuerda, A7 en la 5ª, B7 en la 5ª (traste 2). El pulgar siempre empieza ahí.</p>')}
${box('Cómo practicar', steps(['Cambiá E7 → A7 → B7 con metrónomo a 60, un acorde por compás.', 'Dejá sonar cada acorde 2 segundos: así la app lo reconoce en el ejercicio.', 'Probá también E y A sin la 7 para comparar.']))}`,

  a2: () => `
<h3>La idea: el pulgar es un metrónomo</h3>
<p>En el <b>Travis picking</b> (por Merle Travis, y lo que usan Chet Atkins, Mississippi John Hurt o Tommy Emmanuel) el <b>pulgar (P)</b> toca negras alternando entre dos cuerdas graves, <b>sin parar nunca</b>. Los dedos (i = índice, m = medio) tocan notas agudas <b>entre</b> los golpes de pulgar.</p>
${T(travisE, { labels: ['P', 'i', 'P', 'm', 'P', 'i', 'P', 'a'], title: 'Patrón básico en E · P = pulgar' })}
${PT(travisE)}
<h3>Paso a paso</h3>
${steps([
    '<b>Solo pulgar</b>: 6ª y 4ª cuerda alternando (6-4-6-4) sobre el acorde E. Contá «1, 2, 3, 4». Que suene parejo, con palm mute suave.',
    '<b>Agregá un dedo</b>: el índice en la 3ª cuerda entre el 1 y el 2 («1 y 2»).',
    '<b>Agregá el medio</b>: 2ª cuerda entre el 2 y el 3.',
    '<b>Completo</b>: el patrón de arriba. Si se te traba, volvé al paso anterior.',
    'Cuando sale solo, <b>cambiá de acorde</b> sin que el pulgar se detenga.',
  ])}
<h3>Qué cuerdas toca el pulgar en cada acorde</h3>
${table(['Acorde', 'Bajo 1', 'Bajo 2', 'Tab'], [
    ['E / E7', '6ª al aire', '4ª traste 2', '6:0 – 4:2'],
    ['A / A7', '5ª al aire', '4ª traste 2', '5:0 – 4:2'],
    ['C', '5ª traste 3', '4ª traste 2', '5:3 – 4:2 (y 6:3 alternado)'],
    ['G', '6ª traste 3', '4ª al aire', '6:3 – 4:0'],
    ['D', '4ª al aire', '3ª traste 2', '4:0 – 3:2'],
  ])}
<h3>En C (bajo que alterna 5ª-4ª y 6ª-4ª)</h3>
${T([[5, 3], [3, 0], [4, 2], [2, 1], [6, 3], [3, 0], [4, 2], [2, 1]], { labels: ['P', 'i', 'P', 'm', 'P', 'i', 'P', 'm'] })}
${PT([[5, 3], [3, 0], [4, 2], [2, 1], [6, 3], [3, 0], [4, 2], [2, 1]])}
${box('Truco', '<p>Apoyá el canto de la mano derecha sobre las cuerdas graves cerca del puente (<b>palm mute</b>): el bajo queda «bom-bom» y la melodía arriba suena clara. Es el sonido clásico.</p>')}`,

  a3: () => `
<h3>Qué es el shuffle</h3>
<p>En el blues el pulso se divide en <b>tresillos</b>, y se tocan la 1ª y la 3ª parte: <b>largo-corto, largo-corto</b> («taaa-ta taaa-ta»). Esa sensación se llama <b>shuffle</b> o swing.</p>
${P([40, 40, 40, 40, 40, 40, 40, 40], '▶ Corcheas rectas')} ${P([40, 40, 40, 40, 40, 40, 40, 40], '▶ Shuffle', 'swing')}
<h3>El patrón boogie</h3>
<p>Sobre la tónica, el bajo sube por <b>1 – 5 – 6 – ♭7 – 6 – 5</b>. En E, la tónica es la 6ª al aire y el resto en la 5ª cuerda.</p>
${T(boogie(6, 0), { labels: ['1', '5', '6', '♭7', '6', '5'], title: 'Boogie en E' })}
${PT(boogie(6, 0), '▶ Escuchar (con swing)', 'swing')}
<p>La misma forma, una cuerda más arriba, sirve para A (IV) y, en el traste 2, para B (V):</p>
${T(boogie(5, 0), { labels: ['1', '5', '6', '♭7', '6', '5'], title: 'A (IV)' })}
${T(boogie(5, 2), { labels: ['1', '5', '6', '♭7', '6', '5'], title: 'B (V)' })}
<h3>Versión clásica en dos cuerdas</h3>
<p>El riff más conocido toca de a dos: la tónica al aire y la 5ª que sube a la 6ª.</p>
${T([[[6, 0], [5, 2]], [[6, 0], [5, 2]], [[6, 0], [5, 4]], [[6, 0], [5, 4]]], { labels: ['5', '5', '6', '6'], title: 'E5 – E6 (estilo Chuck Berry / Jimmy Reed)' })}
${PT([[[6, 0], [5, 2]], [[6, 0], [5, 2]], [[6, 0], [5, 4]], [[6, 0], [5, 4]]])}
${box('Cómo practicar', steps(['Decí «taaa-ta» en voz alta mientras tocás.', 'Metrónomo a 70, cada clic = un «taaa-ta».', 'Pulgar con palm mute; si tocás con púa, todo para abajo.']))}`,

  a4: () => `
<h3>La forma de 12 compases</h3>
<p>Es la estructura más usada del blues: 12 compases de 4 tiempos, con solo tres acordes (I7, IV7 y V7) en lugares fijos.</p>
<div class="bars12">${['I7', 'I7', 'I7', 'I7', 'IV7', 'IV7', 'I7', 'I7', 'V7', 'IV7', 'I7', 'V7'].map((c, i) => `<span class="${c.startsWith('IV') ? 'iv' : c.startsWith('V') ? 'v' : ''}"><small>${i + 1}</small>${c}</span>`).join('')}</div>
${table(['Tonalidad', 'I7', 'IV7', 'V7'], [['E', 'E7', 'A7', 'B7'], ['A', 'A7', 'D7', 'E7']])}
${PP([...Array(4).fill(voicingMidis(E7)), voicingMidis(A7), voicingMidis(A7), voicingMidis(E7), voicingMidis(E7), voicingMidis(B7), voicingMidis(A7), voicingMidis(E7), voicingMidis(B7)], '▶ Escuchar los 12 compases en E')}
<h3>Cómo se siente</h3>
<ul>
  <li><b>Compases 1–4</b>: presentación en casa (I7).</li>
  <li><b>5–6</b>: el IV7 abre la historia; <b>7–8</b>: volvés.</li>
  <li><b>9–10</b>: V7 → IV7, el momento de máxima tensión.</li>
  <li><b>11–12</b>: el <b>turnaround</b>: I7 y el V7 que te devuelve al principio.</li>
</ul>
${box('Variante «quick change»', '<p>El compás 2 va al IV7 (I7 – IV7 – I7 – I7…). Muy común en el blues de Chicago.</p>')}
${box('Cómo practicar', steps(['Contá los compases en voz alta («uno, dos, tres, cuatro / dos, dos…»).', 'Primero con rasgueo simple, después con el bajo alternado de la lección 2.', 'En el ejercicio la app te pide los cambios en orden; dejá sonar cada acorde.']))}`,

  a5: () => `
<h3>La escala: pentatónica menor + blue note</h3>
<p>Casi todo el blues acústico sale de la <b>pentatónica menor</b> (1 ♭3 4 5 ♭7) con la <b>♭5</b> de paso. En E y en posición abierta usa muchas cuerdas al aire: ideal para tocar melodía con los dedos mientras el pulgar sigue el bajo.</p>
${FB('E', 'blues', { frets: 5 })}
${P(S('E3', 'blues'), '▶ Escala de blues en E')}
<h3>Delta blues</h3>
<p>Robert Johnson, Son House, Charley Patton: sonido crudo, cuerdas al aire, slides y bends. El lick típico desciende por la pentatónica y aterriza en el bajo.</p>
${T([[1, 3], [1, 0], [2, 3], [2, 0], [3, 2], [3, 0], [4, 2], [6, 0]], { title: 'Lick Delta en E' })}
${PT([[1, 3], [1, 0], [2, 3], [2, 0], [3, 2], [3, 0], [4, 2], [6, 0]])}
<h3>Piedmont blues</h3>
<p>Rev. Gary Davis, Blind Blake, Blind Willie McTell: más <b>ragtime</b>, con bajo alternado constante y melodías que juegan con la <b>♭3 → 3</b> (G → G♯ en E). Ese medio tono es «la» sonoridad del blues: mezcla menor y mayor.</p>
${T([[4, 0], [4, 2], [3, 0], [3, 1], [4, 2], [6, 0]], { labels: ['D', 'E', 'G (♭3)', 'G♯ (3)', 'E', 'E'], title: 'Lick Piedmont: ♭3 → 3' })}
${PT([[4, 0], [4, 2], [3, 0], [3, 1], [4, 2], [6, 0]])}
${box('Técnica', '<ul><li><b>Hammer-on</b> de G a G♯ (3ª cuerda, 0 → 1): pulsás una vez y el dedo «martilla».</li><li><b>Bend de cuarto de tono</b> en la ♭3 (G en 1ª cuerda traste 3): apenas estirá, sin llegar a la nota siguiente.</li></ul>')}`,

  a6: () => `
<h3>Qué es un turnaround</h3>
<p>Son los <b>dos últimos compases</b> del blues (11 y 12): una frase que cierra la vuelta y te lanza al principio. Casi siempre termina en el <b>V7</b> (B7 en E).</p>
<h3>El clásico en E</h3>
<p>La 1ª cuerda al aire queda sonando arriba mientras una línea <b>cromática desciende</b> por la 3ª cuerda (G♯ → G → F♯ → F) y aterriza en B7.</p>
${T([[[1, 0], [3, 4]], [[1, 0], [3, 3]], [[1, 0], [3, 2]], [[1, 0], [3, 1]], [[6, 0], [4, 2]], [[5, 2], [4, 1], [3, 2], [1, 2]]], { labels: ['', '', '', '', 'E', 'B7'], title: 'Turnaround en E (de a dos notas)' })}
${PT([[[1, 0], [3, 4]], [[1, 0], [3, 3]], [[1, 0], [3, 2]], [[1, 0], [3, 1]], [[6, 0], [4, 2]], [[5, 2], [4, 1], [3, 2], [1, 2]]])}
<p>En el ejercicio la tocás <b>nota por nota</b> (para que la app te escuche):</p>
${T([[1, 0], [3, 4], [1, 0], [3, 3], [1, 0], [3, 2], [1, 0], [3, 1], [4, 2], [5, 2]])}
${box('Variantes', '<ul><li>La línea cromática también puede <b>subir</b> en la 4ª cuerda.</li><li>En A: la misma idea con la 1ª cuerda al aire (E) contra la 3ª desde el traste 2 hacia abajo.</li></ul>')}`,

  a7: () => `<p>Mezcla de todo el módulo: bajo alternado, boogie, licks Delta/Piedmont, turnaround y acordes 7. Aprobás con <b>80%</b>. Tocá despacio y claro: la app valora la precisión, no la velocidad.</p>`,
};

export const ELECTRICA = {
  g1: () => `
<h3>Mapa mental del mástil</h3>
<p>No hace falta memorizar 90 casillas. Con <b>tres herramientas</b> encontrás cualquier nota en segundos:</p>
${steps(['<b>Notas en 6ª y 5ª cuerda</b> (de la lección de notas): son el ancla.', '<b>Formas de octava</b>: desde cualquier nota encontrás la misma en otras cuerdas.', '<b>Traste 12</b>: todo se repite una octava más arriba.'])}
${table(['Traste', '0', '1', '3', '5', '7', '8', '10', '12'], [['6ª (E)', 'E', 'F', 'G', 'A', 'B', 'C', 'D', 'E'], ['5ª (A)', 'A', 'A♯', 'C', 'D', 'E', 'F', 'G', 'A'], ['4ª (D)', 'D', 'D♯', 'F', 'G', 'A', 'A♯', 'C', 'D']])}
<h3>Las formas de octava</h3>
${table(['Desde', 'Octava', 'Ejemplo (A)'], [['6ª cuerda', '4ª cuerda, +2 trastes', '6:5 → 4:7'], ['5ª cuerda', '3ª cuerda, +2 trastes', '5:0 → 3:2'], ['4ª cuerda', '2ª cuerda, +3 trastes (cruza la B)', '4:7 → 2:10'], ['3ª cuerda', '1ª cuerda, +3 trastes', '3:2 → 1:5'], ['6ª cuerda', '1ª cuerda, mismo traste (2 octavas)', '6:5 → 1:5']])}
<h3>Todas las C del mástil</h3>
${FBmarks([1, 2, 3, 4, 5, 6].flatMap((s) => { const o = [64, 59, 55, 50, 45, 40][s - 1]; return [...Array(16).keys()].filter((f) => (o + f) % 12 === 0).map((f) => ({ s, f, label: 'C', kind: 'root' })); }))}
<p class="hint-txt">Seguí el patrón: 2 cuerdas y 2 trastes (3 al cruzar la B).</p>
${box('Ejercicio diario (5 min)', '<p>Elegí una nota y tocala <b>en las 6 cuerdas</b>, de la 6ª a la 1ª y de vuelta, diciendo el nombre. Mañana, otra nota.</p>')}`,

  g2: () => `
<h3>Pentatónica menor: 5 notas, 5 cajas</h3>
<p>Fórmula <b>1 ♭3 4 5 ♭7</b>. En A: A C D E G. En el mástil se divide en <b>5 posiciones</b> (cajas) que se encadenan: el final de una es el comienzo de la siguiente.</p>
${scaleTabHtml('A', 'pentMinor', { octaves: 2, title: 'Caja 1 de A menor (traste 5)' })}
${P(S('A2', 'pentMinor'), '▶ A pentatónica menor')}
${FB('A', 'pentMinor')}
<h3>Escala de blues: + ♭5</h3>
<p>Agregá la <b>♭5</b> (E♭ en A) como nota de paso entre 4 y 5. No te quedes en ella: rozala.</p>
${P(S('A2', 'blues'), '▶ A blues')}
<h3>Pentatónica mayor: la misma forma, otro centro</h3>
<p>A menor pentatónica = <b>C mayor pentatónica</b> (mismas notas). Truco: la forma de la menor <b>3 trastes abajo</b> es la mayor. Para un blues en A con sonido «country/feliz» (B.B. King, Allman), tocá la caja de A menor en el traste 2 (= F♯ menor = A mayor pentatónica).</p>
${P(S('A2', 'pentMajor'), '▶ A pentatónica mayor')}
${table(['Escala', 'Fórmula', 'En A', 'Sonido'], [['Pentatónica menor', '1 ♭3 4 5 ♭7', 'A C D E G', 'rock, blues'], ['Blues', '1 ♭3 4 ♭5 5 ♭7', 'A C D E♭ E G', 'blues crudo'], ['Pentatónica mayor', '1 2 3 5 6', 'A B C♯ E F♯', 'country, soul, alegre']])}
${box('Bends que suenan bien', '<ul><li><b>4 → 5</b>: bend de un tono (D a E en A). El más usado del rock.</li><li><b>♭7 → 1</b>: G a A.</li><li><b>♭3 → 3</b>: cuarto de tono, el «llanto» del blues.</li></ul>')}`,

  g3: () => `
<h3>CAGED: el mástil en 5 formas</h3>
<p>Los acordes abiertos <b>C, A, G, E y D</b> se pueden mover con cejilla. Cada forma tiene su <b>escala mayor alrededor</b>. Encadenadas en ese orden (C-A-G-E-D) cubren el mástil completo en cualquier tonalidad.</p>
${table(['Forma', 'Tónica en', 'En C, traste aprox.'], [['C', '5ª cuerda (dedo 4)', '0–3'], ['A', '5ª cuerda (cejilla)', '3–5'], ['G', '6ª cuerda (dedo 4)', '5–8'], ['E', '6ª cuerda (cejilla)', '8–10'], ['D', '4ª cuerda', '10–13']])}
${FB('C', 'major')}
<p>Las <b>R</b> rojas son las C: cada forma CAGED se arma alrededor de dos de ellas.</p>
<h3>Una posición para empezar</h3>
${scaleTabHtml('G', 'major', { octaves: 2, title: 'G mayor, forma E (traste 3)' })}
${P(S('G2', 'major'), '▶ G mayor')}
<h3>3 notas por cuerda</h3>
<p>Otra forma de ordenar la escala: siempre 3 notas en cada cuerda. Es más cómoda para velocidad y legato (Petrucci, Vai). Probá ambas y usá la que te sirva para cada frase.</p>
${box('Cómo practicar', steps(['Una forma por semana, en 3 tonalidades distintas.', 'Tocala en <b>terceras</b> (1-3, 2-4, 3-5…): suena musical y te obliga a «ver» la escala.', 'Conectá dos formas vecinas sin cortar.']))}`,

  g4: () => `
<h3>Cómo tocar los modos sin aprender 35 digitaciones</h3>
<p>Dos métodos que se complementan:</p>
${steps(['<b>Relativo</b>: D dórico = digitación de C mayor, pero empezando y <b>resolviendo en D</b> sobre un acorde Dm7. Ya sabés las formas.', '<b>Por nota característica</b>: partí de lo que conocés (pentatónica, mayor, menor) y agregá/cambiá una nota.'])}
${table(['Modo', 'Partí de…', 'Cambiá/agregá', 'Acorde de fondo', 'Escuchar (desde E)'], [
    ['Dórico', 'pentatónica menor', '+ 2 y <b>6 mayor</b>', 'm7 (Em7)', P(S('E3', 'dorian'))],
    ['Frigio', 'menor natural', '2 → <b>♭2</b>', 'm o E5', P(S('E3', 'phrygian'))],
    ['Lidio', 'escala mayor', '4 → <b>♯4</b>', 'maj7 (Emaj7)', P(S('E3', 'lydian'))],
    ['Mixolidio', 'escala mayor', '7 → <b>♭7</b>', '7 (E7)', P(S('E3', 'mixolydian'))],
    ['Locrio', 'frigio', '5 → <b>♭5</b>', 'm7♭5', P(S('E3', 'locrian'))],
  ])}
<h3>E frigio (sonido metal/flamenco)</h3>
${FB('E', 'phrygian')}
<h3>A mixolidio (rock, Allman Brothers, Grateful Dead)</h3>
${FB('A', 'mixolydian')}
${box('La clave', '<p>Un modo solo «suena» si el acompañamiento lo sostiene. Grabá un acorde (Em7, E7, Emaj7) en loop o tocá con un bordón de E, y apoyate en la nota característica en tiempos fuertes.</p>')}`,

  g5: () => `
<h3>Arpegio = acorde tocado nota por nota</h3>
<p>Cuando improvisás, las notas del acorde que está sonando (<b>chord tones</b>: 1, 3, 5, 7) son los puntos de apoyo más fuertes. Los arpegios te muestran dónde están.</p>
${table(['Tipo', 'Fórmula', 'En G', 'Sobre qué acorde', 'Escuchar'], [
    ['maj7', '1 3 5 7', 'G B D F♯', 'Imaj7, IVmaj7', P([...V('G3', 'maj7'), 67])],
    ['7', '1 3 5 ♭7', 'G B D F', 'V7, blues', P([...V('G3', 'dom7'), 67])],
    ['m7', '1 ♭3 5 ♭7', 'G B♭ D F', 'ii7, vi7', P([...V('G3', 'm7'), 67])],
    ['m7♭5', '1 ♭3 ♭5 ♭7', 'G B♭ D♭ F', 'viiø, iiø menor', P([...V('G3', 'm7b5'), 67])],
  ])}
<h3>G7 en el mástil</h3>
${FB('G', 'dom7', { chord: true })}
<h3>Aplicación: ii – V – I en C</h3>
${PP([V('D4', 'm7'), V('G3', 'dom7'), V('C4', 'maj7')], '▶ Dm7 – G7 – Cmaj7')}
<p>Tocá el arpegio de cada acorde mientras cambia. La nota que <b>une</b> los acordes es la magia: la ♭7 de G7 (F) baja medio tono a la 3 de Cmaj7 (E). Eso es <b>guide tone</b>, el secreto del sonido jazz.</p>
${box('Ejercicio', steps(['Arpegio ascendente de R a la octava (como en el test).', 'Después descendente.', 'Después empezando desde la 3ª o la 5ª.', 'Sobre un blues: arpegio de cada acorde 7 cuando suena.']))}`,

  g6: () => `
<h3>Voicings con cejilla: dos formas para todo</h3>
<p>Con la forma <b>E</b> (tónica en 6ª cuerda) y la forma <b>A</b> (tónica en 5ª cuerda) tocás cualquier acorde en cualquier tono.</p>
${table(['Tipo', 'Forma E (6ª)', 'Forma A (5ª)'], [['Mayor', '0 2 2 1 0 0', 'x 0 2 2 2 0'], ['Menor', '0 2 2 0 0 0', 'x 0 2 2 1 0'], ['7', '0 2 0 1 0 0', 'x 0 2 0 2 0'], ['maj7', '0 x 1 1 0 x', 'x 0 2 1 2 0'], ['m7', '0 2 0 0 0 0', 'x 0 2 0 1 0']])}
<p class="hint-txt">Números relativos al traste de la cejilla. Ejemplo: G mayor forma E = cejilla en 3 → 3 5 5 4 3 3.</p>
${CD([['G', 'maj', 1], ['G', 'min', 1], ['G', 'dom7', 1], ['C', 'maj', 1], ['C', 'm7', 1], ['C', 'maj7', 1]])}
${PP([V('G3', 'maj'), V('G3', 'min'), V('G3', 'dom7'), V('C4', 'maj'), V('C4', 'm7'), V('C4', 'maj7')], '▶ Escuchar los seis')}
${box('Para que la app reconozca el acorde', '<ul><li>Rasgueá parejo y <b>dejalo sonar 1–2 segundos</b>.</li><li>Evitá cuerdas apagadas por accidente: si falta la 3ª, el acorde no se distingue.</li><li>Con distorsión fuerte cuesta más: probá sonido limpio.</li></ul>')}`,

  g7: () => `
<h3>Menor armónica: el sonido neoclásico</h3>
<p>1 2 ♭3 4 5 ♭6 <b>7</b>. El salto ♭6 → 7 (un tono y medio) es su firma: Yngwie Malmsteen, Uli Jon Roth, música árabe y gitana.</p>
${FB('E', 'harmonic')}
${P(S('E3', 'harmonic'), '▶ E menor armónica')}
<p><b>Frigio dominante</b> = la armónica desde su 5º grado (B frigio dominante en E menor armónica). Suena sobre el acorde <b>B7</b>: flamenco, metal.</p>
<h3>Menor melódica: la escala del jazz</h3>
<p>1 2 ♭3 4 5 <b>6 7</b>. Sus modos dan sonidos modernos: <b>lidio dominante</b> (4º grado, sobre 7♯11) y <b>alterada</b> (7º grado, sobre V7alt).</p>
${FB('A', 'melodic')}
${P(S('A2', 'melodic'), '▶ A menor melódica')}
${table(['Escala', 'Usala sobre', 'Sonido'], [['Menor armónica', 'Im(maj7), V7 en menor', 'neoclásico, dramático'], ['Frigio dominante', 'V7 en menor (B7 en Em)', 'flamenco, metal'], ['Menor melódica', 'm6, m(maj7)', 'jazz, sofisticado']])}`,

  g15: () => `
<h3>La progresión más importante del jazz (y del pop con séptimas)</h3>
<p><b>ii–V–I</b> son los grados 2, 5 y 1 de una tonalidad mayor, con séptimas. En C: <b>Dm7 → G7 → Cmaj7</b>. El ii prepara, el V crea tensión (tiene el tritono B–F) y el I resuelve. Está en baladas, bossa, soul, Fito Páez y Spinetta.</p>
${PP([V('D3', 'm7'), V('G2', 'dom7'), V('C3', 'maj7'), V('C3', 'maj7')], '▶ Escuchar Dm7 – G7 – Cmaj7')}
${CD([['D', 'm7', 1], ['G', 'dom7', 1], ['C', 'maj7', 1]])}
<h3>Notas guía: la 3ª y la 7ª de cada acorde</h3>
<p>Para que un solo «dibuje» los cambios, apuntá a las <b>notas guía</b>: la 3ª y la 7ª. Son las que dicen si el acorde es mayor, menor o dominante. Y se mueven <b>medio tono o nada</b> de un acorde al siguiente:</p>
${table(['Acorde', 'Notas', '3ª', '7ª'], [['Dm7', 'D F A C', 'F', 'C'], ['G7', 'G B D F', 'B', 'F'], ['Cmaj7', 'C E G B', 'E', 'B']])}
<p>La línea guía en las cuerdas 3 y 2: C→B→B y F→F→E. Con solo dos dedos ya suena a jazz.</p>
${T([[[3, 5], [2, 6]], [[3, 4], [2, 6]], [[3, 4], [2, 5]]], { labels: ['Dm7', 'G7', 'Cmaj7'], title: 'Notas guía (3ª y 7ª)' })}
${PT([[[3, 5], [2, 6]], [[3, 4], [2, 6]], [[3, 4], [2, 5]]], '▶ Escuchar la línea guía')}
<h3>Arpegios en una zona del mástil</h3>
<p>Tocá los tres arpegios sin mover la mano (traste 7–10): Dm7 desde la 5ª cuerda traste 5, G7 desde la 6ª traste 3, Cmaj7 desde la 5ª traste 3. Después mezclalos en corcheas cambiando justo cuando cambia el acorde.</p>
${FB('C', 'major', { frets: 12 })}
<p class="hint-txt">Toda la progresión usa las notas de C mayor: lo que cambia es <b>a qué nota apuntás</b> en cada acorde.</p>
<h3>En menor: iiø–V7–i</h3>
<p>En A menor: <b>Bm7♭5 → E7 → Am</b>. El E7 lleva G♯ (de la menor armónica): esa es la nota guía que resuelve en A.</p>
${PP([V('B2', 'm7b5'), V('E2', 'dom7'), V('A2', 'min'), V('A2', 'min')], '▶ Escuchar Bm7♭5 – E7 – Am')}
${box('Cómo practicar', steps(['Tocá solo las notas guía en blancas sobre la base <a href="#canciones-domingo">Domingo lento</a> (Tocar › Canciones).', 'Agregá una nota de paso antes de cada nota guía (medio tono abajo).', 'Improvisá en corcheas y llegá a la 3ª del acorde en el tiempo 1 de cada compás.', 'Grabate en Tocar › Bases (estilo Groove suave maj7) y mirá el porcentaje de «notas del acorde en el tiempo 1».']))}`,

  g16: () => `
<h3>Un modo para cada acorde</h3>
<p>Sobre una progresión que no se queda en una sola tonalidad, pensá <b>acorde por acorde</b>: cada tipo de acorde tiene una escala que «le queda bien» porque contiene sus notas y su color.</p>
${table(['Acorde', 'Modo o escala', 'Nota de color', 'Sonido'], [['maj7', 'Jónico (mayor) o lidio', '7 · ♯4 en lidio', 'luminoso, abierto'], ['m7', 'Dórico', '6 mayor', 'menor con luz (funk, Santana)'], ['7', 'Mixolidio (+ ♭3 de blues)', '♭7', 'rock, blues, funk'], ['m7 (vi o iii)', 'Eólico / frigio', '♭6 · ♭2', 'triste, oscuro'], ['m7♭5', 'Locrio', '♭5', 'tensión que va a un V'], ['7 que va a menor', 'Frigio dominante', '♭2 y 3', 'flamenco, dramático']])}
<h3>Mismas notas, distinto centro</h3>
<p>En un ii–V–I en C, <b>D dórico, G mixolidio y C jónico son las mismas 7 notas</b>. Lo que cambia es dónde descansás. Si suena «perdido», apuntá a la 3ª de cada acorde.</p>
${FB('D', 'dorian', { frets: 12 })}
${FB('G', 'mixolydian', { frets: 12 })}
<h3>Cuando sí cambian las notas</h3>
<p>Si la canción va de <b>Am7 a D7</b> (vamp dórico) usás A dórico: el D7 tiene el F♯ que es la 6ª de A. Si va de <b>C a B♭</b> (I–♭VII), sobre el B♭ cambiá la B por B♭ (mixolidio de C). Escuchá esa nota que cambia y tocala a propósito.</p>
${P(S('A2', 'dorian'), '▶ A dórico')} ${P(S('G2', 'mixolydian'), '▶ G mixolidio')} ${P(S('F2', 'lydian'), '▶ F lidio')}
${box('Cómo practicar', steps(['Poné la base <a href="#jam-dorian">Funk dórico</a> y tocá A dórico apuntando a la F♯ (la 6ª).', 'En <a href="#canciones-medianoche">Vamp de medianoche</a>, cambiá a B♭ lidio en el puente (B♭maj7 → la E natural es el color).', 'Repetí cada modo en dos posiciones del mástil.']))}`,

  g8: () => `<p>Mezcla del módulo: notas en el mástil, escalas y modos, arpegios y acordes. Aprobás con <b>80%</b>. Sin pistas, mejor puntaje.</p>`,
};
