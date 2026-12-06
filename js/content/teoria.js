// Explicaciones de la ruta de Teoría.
import { M, V, S, P, PI, PC, PP, table, box, steps, KB, FB, FBmarks, T, PT, CD } from './helpers.js';

const NOTES = [['C', 'Do'], ['D', 'Re'], ['E', 'Mi'], ['F', 'Fa'], ['G', 'Sol'], ['A', 'La'], ['B', 'Si']];

export const TEORIA = {
  t1: () => `
<h3>Las 7 notas naturales</h3>
<p>La música occidental usa 7 nombres de notas que se repiten en cada octava. En cifrado americano (el que vas a ver en cancioneros y acordes) se usan letras:</p>
${table(['Letra', 'Nombre', 'Sonido'], NOTES.map(([l, n], i) => [`<b>${l}</b>`, n, P([M(l + '4')], '▶')]))}
${P(S('C4', 'major'), '▶ Escuchar C D E F G A B C')}
<h3>Tonos y semitonos</h3>
<p>El <b>semitono</b> es la distancia más chica: <b>1 traste</b> en la guitarra, o la tecla de al lado (blanca o negra) en el piano. Un <b>tono</b> son 2 semitonos (2 trastes).</p>
<p>Entre casi todas las notas naturales hay un tono, <b>menos E–F y B–C, que están a un semitono</b>. Por eso en el piano no hay tecla negra entre E y F, ni entre B y C.</p>
${KB([60, 62, 64, 65, 67, 69, 71, 72], { labels: ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'C'], octaves: 1 })}
${box('Regla de oro', '<p>T T s T T T s: así se reparten los tonos (T) y semitonos (s) de C a C. Es también la fórmula de la escala mayor.</p>')}
<h3>Las 12 notas: sostenidos y bemoles</h3>
<p>Entre dos notas a un tono hay una nota intermedia. Se nombra con <b>♯ (sostenido, sube medio tono)</b> o <b>♭ (bemol, baja medio tono)</b>. C♯ y D♭ son el mismo sonido con distinto nombre: se llaman <b>enarmónicos</b>.</p>
<p>En la 6ª cuerda, traste por traste:</p>
${FBmarks(['E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B', 'C', 'C♯', 'D', 'D♯', 'E'].map((l, f) => ({ s: 6, f, label: l, kind: l.length === 1 ? 'root' : 'tone' })), 12)}
${table(['Sostenido', '=', 'Bemol'], [['C♯', '=', 'D♭'], ['D♯', '=', 'E♭'], ['F♯', '=', 'G♭'], ['G♯', '=', 'A♭'], ['A♯', '=', 'B♭']])}
<p><b>¿Cuándo uso ♯ y cuándo ♭?</b> Depende de la tonalidad: en una escala cada letra aparece una sola vez. En F mayor la 4ª nota es B♭ (no A♯), porque ya hay un A. En la práctica: tonalidades con sostenidos (G, D, A, E) → ♯; con bemoles (F, B♭, E♭) → ♭.</p>
<h3>Atajo guitarrero: las notas de las cuerdas 6 y 5</h3>
${table(['Traste', '0', '3', '5', '7', '8', '10', '12'], [['6ª cuerda', 'E', 'G', 'A', 'B', 'C', 'D', 'E'], ['5ª cuerda', 'A', 'C', 'D', 'E', 'F', 'G', 'A']])}
<p>Con esas dos cuerdas ubicás la tónica de casi todos los acordes con cejilla y de las escalas.</p>
${box('Cómo practicar', steps(['Decí en voz alta las notas de la 6ª cuerda mientras subís traste por traste.', 'Lo mismo en la 5ª.', 'Hacé el ejercicio: la app te pregunta nombres y enarmónicos.']))}`,

  t2: () => `
<h3>Cómo se lee</h3>
<p>La tablatura dibuja las <b>6 cuerdas como si miraras la guitarra acostada</b>: la línea de <b>arriba es la 1ª cuerda (e aguda)</b> y la de abajo la 6ª (E grave). El número dice <b>qué traste pisar</b>; 0 es la cuerda al aire. Se lee de izquierda a derecha.</p>
${T([[6, 0], [6, 3], [5, 0], [5, 2], [4, 0], [4, 2], [3, 0], [3, 2]], { title: 'Una nota por vez (se tocan en orden)' })}
${PT([[6, 0], [6, 3], [5, 0], [5, 2], [4, 0], [4, 2], [3, 0], [3, 2]])}
<p><b>Números en la misma columna suenan juntos</b>: eso es un acorde.</p>
${T([[[6, 0], [5, 2], [4, 2], [3, 1], [2, 0], [1, 0]], [[5, 0], [4, 2], [3, 2], [2, 2], [1, 0]], [[6, 3], [5, 2], [4, 0], [3, 0], [2, 0], [1, 3]]], { labels: ['E', 'A', 'G'], title: 'Acordes E, A y G' })}
${PT([[[6, 0], [5, 2], [4, 2], [3, 1], [2, 0], [1, 0]], [[5, 0], [4, 2], [3, 2], [2, 2], [1, 0]], [[6, 3], [5, 2], [4, 0], [3, 0], [2, 0], [1, 3]]], '▶ Escuchar acordes')}
<h3>Símbolos que vas a encontrar</h3>
${table(['Símbolo', 'Significa', 'Ejemplo'], [
    ['<b>h</b>', 'Hammer-on: pisás la nota siguiente sin volver a pulsar', '5h7'],
    ['<b>p</b>', 'Pull-off: soltás el dedo y suena la nota de atrás', '7p5'],
    ['<b>/ \\</b>', 'Slide: deslizás subiendo o bajando', '5/7'],
    ['<b>b</b>', 'Bend: estirás la cuerda hasta sonar como otro traste', '7b9'],
    ['<b>r</b>', 'Release: volvés del bend', '7b9r7'],
    ['<b>~</b>', 'Vibrato', '7~'],
    ['<b>x</b>', 'Nota apagada (golpe muerto)', 'x'],
    ['<b>PM</b>', 'Palm mute: apoyás el canto de la mano en el puente', 'PM----'],
    ['<b>( )</b>', 'Nota fantasma, muy suave', '(5)'],
  ])}
${box('Lo que la tablatura no dice', '<p>El <b>ritmo</b>: cuánto dura cada nota. Por eso siempre conviene escuchar la grabación o el ▶ de la app. Algunas tabs agregan el ritmo arriba con figuras.</p>')}
<h3>Cómo saber qué nota es</h3>
<p>Nota al aire de la cuerda + cantidad de trastes. Ejemplo: 5ª cuerda (A) traste 3 → A, A♯, B, <b>C</b>. Usá el atajo de la lección anterior (6ª y 5ª cuerda) para ir más rápido.</p>
${table(['Cuerda', '1ª', '2ª', '3ª', '4ª', '5ª', '6ª'], [['Al aire', 'E', 'B', 'G', 'D', 'A', 'E']])}`,

  t4: () => `
<h3>Cómo reconocer intervalos de oído</h3>
<p>El truco es asociar cada intervalo con <b>el comienzo de una melodía que ya conocés</b>. Cuando escuchás dos notas, cantá por dentro cada referencia hasta que una «calce».</p>
${table(['Intervalo', 'Semitonos', 'Referencia (subiendo)', 'Escuchar'], [
    ['2ª menor', 1, '«Tiburón» (Jaws)', PI(52, 53)],
    ['2ª mayor', 2, '«Cumpleaños feliz» (fe-liz)', PI(52, 54)],
    ['3ª menor', 3, '«Greensleeves»', PI(52, 55)],
    ['3ª mayor', 4, '«Oh when the saints»', PI(52, 56)],
    ['4ª justa', 5, '«Aquí viene la novia»', PI(52, 57)],
    ['Tritono', 6, '«Los Simpson» (Los Sim-)', PI(52, 58)],
    ['5ª justa', 7, '«Star Wars»', PI(52, 59)],
    ['6ª menor', 8, 'Muy «cinematográfica»: la 5ª que sube un poco más', PI(52, 60)],
    ['6ª mayor', 9, 'Tema de «NBC» / «My Bonnie»', PI(52, 61)],
    ['7ª menor', 10, '«Somewhere» (West Side Story)', PI(52, 62)],
    ['7ª mayor', 11, 'Una octava «a la que le falta un pasito»', PI(52, 63)],
    ['Octava', 12, '«Somewhere over the rainbow»', PI(52, 64)],
  ])}
<p>Cada botón toca las dos notas una después de otra y después juntas (intervalo <b>melódico</b> y <b>armónico</b>).</p>
<h3>Pistas de sonido</h3>
<ul>
  <li><b>Consonantes y estables</b>: 3ª, 4ª, 5ª, 6ª y octava. Suenan «en paz».</li>
  <li><b>Disonantes</b>: 2ª menor, tritono y 7ª mayor. Tienen roce, piden resolver.</li>
  <li><b>Menor vs mayor</b>: las 3ª y 6ª menores suenan más oscuras; las mayores, más luminosas.</li>
</ul>
${box('Cómo practicar', steps(['Escuchá cada intervalo de la tabla dos o tres veces.', 'En el ejercicio, antes de responder cantá la referencia.', 'Si fallás, volvé a tocar ▶ y compará con la tabla.', '5 minutos por día rinden más que una hora por semana.']))}`,

  t5: () => `
<h3>Primero: ¿qué es una tonalidad?</h3>
<p>Casi toda canción gira alrededor de un acorde «casa», donde todo descansa al final. Si la casa es <b>G</b>, decimos que la canción está <b>en G</b>. Esa tonalidad define <b>qué 7 notas y qué 7 acordes «pertenecen»</b> a la canción: los de la escala mayor de G.</p>
${PP([V('G3', 'maj'), V('C4', 'maj'), V('D4', 'maj'), V('G3', 'maj')], '▶ G – C – D – G: todo «cierra» en G')}
<h3>La escala mayor: T T s T T T s</h3>
<p>Toda escala mayor tiene el mismo patrón de distancias (T = 2 trastes, s = 1 traste). En una sola cuerda se ve clarísimo:</p>
${T([[5, 3], [5, 5], [5, 7], [5, 8], [5, 10], [5, 12], [5, 14], [5, 15]], { labels: ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'C'], title: 'C mayor en una cuerda: +2 +2 +1 +2 +2 +2 +1' })}
${PT([[5, 3], [5, 5], [5, 7], [5, 8], [5, 10], [5, 12], [5, 14], [5, 15]])}
<h3>La armadura: cuántos ♯ o ♭ tiene la tonalidad</h3>
<p>Si aplicás el patrón desde C, salen solo notas naturales. Desde cualquier otra nota, para respetar el patrón <b>alguna nota tiene que subir o bajar</b>. Ejemplo desde G:</p>
${T([[6, 3], [6, 5], [6, 7], [6, 8], [6, 10], [6, 12], [6, 14], [6, 15]], { labels: ['G', 'A', 'B', 'C', 'D', 'E', 'F♯', 'G'], title: 'G mayor en la 6ª cuerda' })}
<p>Para que entre E y la 7ª nota haya 2 trastes, F tiene que subir a <b>F♯</b>. Entonces: <b>la armadura de G es «1 sostenido: F♯»</b>. Eso significa que en una canción en G, cada vez que aparezca un F, en realidad es F♯. Así de simple: <b>la armadura es la lista de notas alteradas de la tonalidad</b>.</p>
<h3>El círculo de quintas</h3>
<p>Es el mapa de las 12 tonalidades ordenadas por cuántas alteraciones tienen. <b>Tocá cualquier tonalidad</b> para ver sus notas, sus acordes y escucharlos.</p>
<div data-widget="circle"></div>
<h3>Cómo se lee</h3>
<ul>
  <li><b>Anillo de afuera</b>: tonalidades mayores. <b>Anillo de adentro</b>: su relativa menor (mismas notas). <b>Número chico</b>: la armadura.</li>
  <li><b>Hacia la derecha</b> (sentido reloj) cada paso es una <b>5ª arriba</b> y suma un <b>♯</b>: C → G (1♯) → D (2♯) → A (3♯)…</li>
  <li><b>Hacia la izquierda</b> cada paso es una <b>4ª arriba</b> y suma un <b>♭</b>: C → F (1♭) → B♭ (2♭) → E♭ (3♭)…</li>
  <li><b>Abajo</b> se juntan: G♭ (6♭) suena igual que F♯ (6♯).</li>
</ul>
<h3>Para qué te sirve en la guitarra</h3>
${box('1. Saber qué acordes van juntos', '<p>La tonalidad elegida es el <b>I</b>; su vecino de la izquierda es el <b>IV</b> y el de la derecha el <b>V</b>. Los tres de adentro (debajo) son los menores: <b>vi, ii, iii</b>. Esa «porción de torta» de 6 acordes cubre casi todas las canciones de rock, pop y folk.</p><p>En G: <b>C – G – D</b> afuera y <b>Am – Em – Bm</b> adentro.</p>')}
${box('2. Descubrir en qué tono está una canción', '<p>Si una canción usa G, C, D y Em, buscalos en el círculo: están todos juntos alrededor de <b>G</b>. Esa es la tonalidad, y ya sabés qué escala usar para improvisar (G mayor, o la pentatónica de Em, su relativa).</p>')}
${box('3. Transportar y usar el capo', '<p>Para pasar una canción de G a A, «girá» el círculo dos lugares: G→A, C→D, D→E, Em→F♯m. Todos los acordes se mueven igual.</p>')}
${box('4. Relativa menor = misma escala', '<p>C y Am comparten notas; G y Em también. Por eso la pentatónica de Em sirve para tocar sobre una canción en G.</p>')}
${box('5. Encadenar dominantes (blues y ragtime)', '<p>Recorriendo el círculo hacia la izquierda con acordes 7, cada uno «resuelve» en el siguiente: <b>E7 → A7 → D7 → G7 → C</b>. Es el motor del ragtime y del blues de Piedmont.</p>' + PP([V('E3', 'dom7'), V('A3', 'dom7'), V('D4', 'dom7'), V('G3', 'dom7'), V('C4', 'maj')], '▶ E7 – A7 – D7 – G7 – C'))}
<h3>Trucos para memorizarlo</h3>
${table(['Truco', 'Ejemplo'], [
    ['Orden de los ♯: <b>F C G D A E B</b> (en ese orden se agregan)', 'D tiene 2♯ → los 2 primeros: F♯ C♯'],
    ['Con ♯: la tonalidad está <b>un semitono arriba del último ♯</b>', 'Último ♯ = C♯ → tonalidad D'],
    ['Orden de los ♭: al revés, <b>B E A D G C F</b>', 'E♭ tiene 3♭ → B♭ E♭ A♭'],
    ['Con ♭: la tonalidad es el <b>anteúltimo ♭</b>', 'B♭ E♭ A♭ → tonalidad E♭'],
    ['F es la excepción: 1♭ (B♭)', '—'],
  ])}
<h3>Los grados de la escala</h3>
${table(['Grado', 'Nombre', 'En C', 'Función'], [
    ['1', 'Tónica', 'C', 'reposo, «casa»'], ['4', 'Subdominante', 'F', 'se aleja de casa'], ['5', 'Dominante', 'G', 'tensión, quiere volver'], ['6', 'Relativa menor', 'A', 'tónica de Am'], ['7', 'Sensible', 'B', 'tira medio tono hacia la tónica'],
  ])}`,
  t6: () => `
<h3>Los acordes se arman con terceras</h3>
<p>Un acorde básico (<b>tríada</b>) es una nota + su 3ª + su 5ª. Según qué 3ª y qué 5ª uses, cambia el carácter.</p>
${table(['Tipo', 'Fórmula', 'Semitonos', 'En C', 'Cifrado', 'Escuchar'], [
    ['Mayor', '1 3 5', '4 + 3', 'C E G', 'C', PC(V('C4', 'maj'))],
    ['Menor', '1 ♭3 5', '3 + 4', 'C E♭ G', 'Cm', PC(V('C4', 'min'))],
    ['Disminuido', '1 ♭3 ♭5', '3 + 3', 'C E♭ G♭', 'C°', PC(V('C4', 'dim'))],
    ['Aumentado', '1 3 ♯5', '4 + 4', 'C E G♯', 'C+', PC(V('C4', 'aug'))],
    ['Sus4', '1 4 5', '5 + 2', 'C F G', 'Csus4', PC(V('C4', 'sus4'))],
    ['Sus2', '1 2 5', '2 + 5', 'C D G', 'Csus2', PC(V('C4', 'sus2'))],
  ])}
<div class="grid2"><div><p class="mini"><b>C</b> (mayor)</p>${KB(V('C4', 'maj'), { octaves: 1 })}</div><div><p class="mini"><b>Cm</b> (menor): baja la 3ª</p>${KB(V('C4', 'min'), { octaves: 1 })}</div></div>
<h3>Cuatríadas: agregás la 7ª</h3>
${table(['Tipo', 'Fórmula', 'En C', 'Cifrado', 'Sonido', 'Escuchar'], [
    ['Séptima mayor', '1 3 5 7', 'C E G B', 'Cmaj7 / CΔ', 'suave, soñador', PC(V('C4', 'maj7'))],
    ['Dominante', '1 3 5 ♭7', 'C E G B♭', 'C7', 'blues, tensión', PC(V('C4', 'dom7'))],
    ['Menor séptima', '1 ♭3 5 ♭7', 'C E♭ G B♭', 'Cm7', 'relajado, funky', PC(V('C4', 'm7'))],
    ['Semidisminuido', '1 ♭3 ♭5 ♭7', 'C E♭ G♭ B♭', 'Cm7♭5 / Cø', 'oscuro, jazz', PC(V('C4', 'm7b5'))],
    ['Disminuido 7', '1 ♭3 ♭5 𝄫7', 'C E♭ G♭ A', 'C°7', 'suspenso, cine mudo', PC(V('C4', 'dim7'))],
  ])}
<h3>En la guitarra</h3>
${CD([['A', 'maj'], ['A', 'min'], ['A', 'dom7'], ['A', 'maj7'], ['A', 'm7']])}
<p>Compará A con Am: <b>solo cambia una nota</b> (la 3ª, en la 2ª cuerda, baja un traste). Y A7 saca la octava de la 3ª cuerda para poner la ♭7 (traste 0 de G).</p>
${box('Atajos', '<ul><li>Mayor → menor: bajá la 3ª un semitono.</li><li>Mayor → 7: agregá la nota que está un tono abajo de la octava.</li><li>Power chord (5): solo 1 y 5, sin 3ª: no es ni mayor ni menor.</li></ul>')}`,

  t7: () => `
<h3>Qué escuchar</h3>
<p>Para reconocer un acorde de oído, enfocate primero en la <b>3ª</b> (¿alegre o triste?) y después en lo «raro» (¿hay tensión?, ¿hay una 7ª?).</p>
${table(['Acorde', 'Cómo suena', 'Escuchar'], [
    ['Mayor', 'brillante, estable, «final feliz»', PC(V('C4', 'maj'))],
    ['Menor', 'oscuro, melancólico', PC(V('C4', 'min'))],
    ['Disminuido', 'tenso, inestable, como de suspenso', PC(V('C4', 'dim'))],
    ['Aumentado', 'flotante, de sueño o misterio, sin resolver', PC(V('C4', 'aug'))],
    ['maj7', 'mayor pero suave y abierto, bossa / balada', PC(V('C4', 'maj7'))],
    ['7 (dominante)', 'mayor con «picante», quiere moverse: blues', PC(V('C4', 'dom7'))],
    ['m7', 'menor relajado, funk / soul', PC(V('C4', 'm7'))],
    ['m7♭5', 'menor más oscuro y tenso, jazz', PC(V('C4', 'm7b5'))],
  ])}
${box('Truco maj7 vs 7', '<p>En la maj7 la 7ª está <b>a un semitono de la octava</b>: suena dulce pero con un roce. En la 7 (dominante) la ♭7 está a un tono: suena a blues y te pide ir a otro acorde.</p>')}
${box('Cómo practicar', steps(['Escuchá la tabla comparando de a pares: mayor/menor, maj7/7, m7/m7♭5.', 'En el ejercicio el acorde suena junto y después arpegiado: escuchá la nota del medio (la 3ª).', 'Tocá los mismos acordes en tu guitarra o piano y cantá sus notas.']))}`,

  t8: () => `
<h3>Los acordes que «viven» en una tonalidad</h3>
<p>Si apilás terceras usando solo las notas de la escala mayor, en cada grado sale un acorde. El patrón es siempre el mismo, en cualquier tonalidad:</p>
${table(['Grado', 'Tríada', 'Con 7ª', 'En C', 'En G', 'Función', 'Escuchar'], [
    ['I', 'mayor', 'Imaj7', 'C · Cmaj7', 'G', 'Tónica (reposo)', PC(V('C4', 'maj7'))],
    ['ii', 'menor', 'ii7', 'Dm · Dm7', 'Am', 'Subdominante', PC(V('D4', 'm7'))],
    ['iii', 'menor', 'iii7', 'Em · Em7', 'Bm', 'Tónica (suave)', PC(V('E4', 'm7'))],
    ['IV', 'mayor', 'IVmaj7', 'F · Fmaj7', 'C', 'Subdominante', PC(V('F3', 'maj7'))],
    ['V', 'mayor', 'V7', 'G · G7', 'D', 'Dominante (tensión)', PC(V('G3', 'dom7'))],
    ['vi', 'menor', 'vi7', 'Am · Am7', 'Em', 'Tónica (relativa menor)', PC(V('A3', 'm7'))],
    ['vii°', 'disminuido', 'viiø7', 'B° · Bm7♭5', 'F♯°', 'Dominante', PC(V('B3', 'm7b5'))],
  ])}
${box('Memorizalo así', '<p><b>Mayor, menor, menor, mayor, mayor, menor, disminuido.</b> El único dominante (7) natural es el V7.</p>')}
<h3>Funciones: casa, alejarse, tensión, volver</h3>
<p>Casi toda la música tonal es un viaje: <b>Tónica (I) → Subdominante (IV, ii) → Dominante (V) → Tónica</b>. La dominante tiene la sensible (B en C) que «tira» medio tono hacia la tónica.</p>
<h3>Progresiones que vas a usar siempre</h3>
${table(['Progresión', 'En C', 'Dónde aparece', 'Escuchar'], [
    ['I – IV – V – I', 'C F G C', 'rock, folk, blues', PP([V('C4', 'maj'), V('F3', 'maj'), V('G3', 'maj'), V('C4', 'maj')], '▶')],
    ['I – V – vi – IV', 'C G Am F', 'pop de los últimos 40 años', PP([V('C4', 'maj'), V('G3', 'maj'), V('A3', 'min'), V('F3', 'maj')], '▶')],
    ['ii – V – I', 'Dm7 G7 Cmaj7', 'jazz y bossa', PP([V('D4', 'm7'), V('G3', 'dom7'), V('C4', 'maj7')], '▶')],
    ['I – vi – ii – V', 'C Am Dm G', 'doo-wop, baladas', PP([V('C4', 'maj'), V('A3', 'min'), V('D4', 'min'), V('G3', 'maj')], '▶')],
  ])}
<h3>Atajo guitarrero</h3>
<p>Con cejilla, la familia de una tonalidad queda junta. En G (raíz en 6ª cuerda traste 3): <b>I</b> = forma E en traste 3, <b>IV</b> y <b>V</b> = forma A en trastes 3 y 5, <b>vi</b> = forma Em en traste 0/12, <b>ii</b> = forma Am en traste 5.</p>
${CD([['G', 'maj', 1], ['C', 'maj', 2], ['D', 'maj', 2], ['E', 'min', 1], ['A', 'min', 2]])}
<p>Pensar en números (I, IV, V…) te permite <b>transportar</b> cualquier canción a otro tono en segundos.</p>`,

  t9: () => `
<h3>Qué es un modo</h3>
<p>Un modo es <b>la escala mayor empezando desde otro grado</b>. Las notas de C mayor tocadas de D a D forman <b>D dórico</b>; de E a E, <b>E frigio</b>, etc. Son las mismas notas, pero el centro cambia y entonces cambia el color.</p>
${table(['Grado', 'Modo', 'Fórmula', 'Nota característica', 'Acorde', 'Sonido / estilo', 'Escuchar (desde C)'], [
    ['1', 'Jónico', '1 2 3 4 5 6 7', '—', 'maj7', 'la escala mayor', P(S('C4', 'major'))],
    ['2', 'Dórico', '1 2 ♭3 4 5 <b>6</b> ♭7', '6 mayor', 'm7', 'menor «con luz»: funk, Santana, Pink Floyd', P(S('C4', 'dorian'))],
    ['3', 'Frigio', '1 <b>♭2</b> ♭3 4 5 ♭6 ♭7', '♭2', 'm7', 'español, flamenco, metal', P(S('C4', 'phrygian'))],
    ['4', 'Lidio', '1 2 3 <b>♯4</b> 5 6 7', '♯4', 'maj7♯11', 'mágico, flotante: cine, Satriani', P(S('C4', 'lydian'))],
    ['5', 'Mixolidio', '1 2 3 4 5 6 <b>♭7</b>', '♭7', '7', 'rock, blues, country', P(S('C4', 'mixolydian'))],
    ['6', 'Eólico', '1 2 ♭3 4 5 <b>♭6</b> ♭7', '♭6', 'm7', 'menor natural: rock, baladas', P(S('C4', 'aeolian'))],
    ['7', 'Locrio', '1 <b>♭2</b> ♭3 4 <b>♭5</b> ♭6 ♭7', '♭5', 'm7♭5', 'inestable, poco usado', P(S('C4', 'locrian'))],
  ])}
<h3>Dos formas de pensarlos</h3>
<ul>
  <li><b>Relativo</b> (mismas notas): D dórico = notas de C mayor desde D. Sirve para encontrar las digitaciones rápido.</li>
  <li><b>Paralelo</b> (misma tónica): C mayor vs C mixolidio → solo cambia una nota (B → B♭). Sirve para <b>escuchar el color</b>. La tabla de arriba suena así: todo desde C.</li>
</ul>
${box('El atajo más útil', '<p>Compará cada modo con la escala mayor o menor que ya conocés y quedate con <b>la nota distinta</b>:</p><ul><li>Mayor con ♭7 → mixolidio. Mayor con ♯4 → lidio.</li><li>Menor con 6 mayor → dórico. Menor con ♭2 → frigio.</li></ul>')}
<h3>D dórico en el mástil</h3>
${FB('D', 'dorian', { frets: 12 })}
<p>Fijate el <b>6</b> (B): es la nota que lo diferencia del menor natural. Sobre un acorde Dm7, apoyate en ella y vas a escuchar el sonido dórico.</p>`,

  t10: () => `
<h3>Cómo identificar un modo de oído</h3>
<p>Primero suena un <b>bordón</b> (tónica + quinta) que fija el centro, y después la escala. Hacete dos preguntas:</p>
${steps(['¿La 3ª es mayor o menor? Eso divide en dos familias.', 'Familia mayor: ¿hay ♯4 (lidio), ♭7 (mixolidio) o ninguna (jónico)?', 'Familia menor: ¿hay 6 mayor (dórico), ♭2 (frigio) o ♭6 (eólico)?'])}
${table(['Modo', 'Busca esto', 'Escuchar'], [
    ['Jónico (mayor)', 'todo «normal», 7 a un semitono de la octava', P([48, 55, ...S('C4', 'major')])],
    ['Lidio', 'la 4ª suena «estirada» hacia arriba', P([48, 55, ...S('C4', 'lydian')])],
    ['Mixolidio', 'mayor pero la 7 cae, suena a rock', P([48, 55, ...S('C4', 'mixolydian')])],
    ['Dórico', 'menor pero la 6ª es brillante', P([48, 55, ...S('C4', 'dorian')])],
    ['Eólico', 'menor «triste» clásico', P([48, 55, ...S('C4', 'aeolian')])],
    ['Frigio', 'la 2ª nota está pegada a la tónica: sonido español', P([48, 55, ...S('C4', 'phrygian')])],
  ])}
${box('Cómo practicar', '<p>Tocá un bordón de E (6ª cuerda al aire) y recorré la escala de cada modo encima. Cantá la nota característica. Después hacé el ejercicio.</p>')}`,

  t11: () => `
<h3>Tres escalas menores</h3>
<p>La menor natural es la base. Las otras dos suben una o dos notas para resolver problemas armónicos o melódicos.</p>
${table(['Escala', 'Fórmula', 'En A', 'Para qué', 'Escuchar'], [
    ['Menor natural (eólico)', '1 2 ♭3 4 5 ♭6 ♭7', 'A B C D E F G', 'rock, baladas, cine', P(S('A3', 'aeolian'))],
    ['Menor armónica', '1 2 ♭3 4 5 ♭6 <b>7</b>', 'A B C D E F <b>G♯</b>', 'tener un V7 (E7) que resuelve fuerte', P(S('A3', 'harmonic'))],
    ['Menor melódica', '1 2 ♭3 4 5 <b>6 7</b>', 'A B C D E <b>F♯ G♯</b>', 'jazz, melodías suaves', P(S('A3', 'melodic'))],
  ])}
<h3>Por qué existe la armónica</h3>
<p>En A menor natural el V es Em (menor), que no tira tanto hacia la tónica. Subiendo G a <b>G♯</b>, el V pasa a ser <b>E7</b>: dominante con sensible, resolución fuerte. Escuchá la diferencia:</p>
${PP([V('A3', 'min'), V('E3', 'min'), V('A3', 'min')], '▶ Am – Em – Am')} ${PP([V('A3', 'min'), V('E3', 'dom7'), V('A3', 'min')], '▶ Am – E7 – Am')}
<p>El salto de F a G♯ (2ª aumentada) le da ese sabor «árabe» o neoclásico.</p>
<h3>Relativa mayor</h3>
<p>Toda menor natural comparte notas con una mayor: A menor = C mayor, E menor = G mayor. La relativa mayor está <b>3 semitonos arriba</b> (3 trastes).</p>
<div class="grid2"><div><p class="mini"><b>A menor natural</b></p>${FB('A', 'aeolian', { frets: 12 })}</div><div><p class="mini"><b>A menor armónica</b></p>${FB('A', 'harmonic', { frets: 12 })}</div></div>`,
};
