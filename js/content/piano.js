// Explicaciones de la ruta de Piano.
import { M, V, S, P, PC, PP, table, box, steps, KB } from './helpers.js';

const kb = (notes, labels, opts = {}) => KB(notes.map((n) => (typeof n === 'string' ? M(n) : n)), { labels, ...opts });

export const PIANO = {
  p1: () => `
<h3>Orientarse: grupos de 2 y 3 teclas negras</h3>
<p>Las teclas negras vienen en grupos de <b>2</b> y de <b>3</b>, siempre alternados. Son tu GPS:</p>
<ul><li><b>C (Do)</b>: la tecla blanca justo a la izquierda del grupo de 2.</li><li><b>F (Fa)</b>: la blanca justo a la izquierda del grupo de 3.</li><li>Entre esas dos referencias encontrás el resto: C D E | F G A B.</li></ul>
${kb(['C3', 'D3', 'E3', 'F3', 'G3', 'A3', 'B3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'], ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'A', 'B', 'C'])}
${P(S('C4', 'major'), '▶ C D E F G A B C')}
<h3>Teclas negras</h3>
<p>Cada negra tiene dos nombres: la de la derecha de C es <b>C♯</b> (sube desde C) o <b>D♭</b> (baja desde D). Igual que en la guitarra, un semitono es la tecla siguiente, sea blanca o negra.</p>
<h3>Do central y octavas</h3>
<p>El <b>Do central (C4)</b> es el C más cerca del centro del piano (en un teclado de 61 teclas, el tercero desde la izquierda). Cada 12 teclas (7 blancas) se repite la misma nota una <b>octava</b> más arriba: C3, C4, C5…</p>
${P([48, 60, 72], '▶ C3 – C4 – C5')}
<h3>Números de los dedos</h3>
${table(['Dedo', 'Número'], [['Pulgar', '1'], ['Índice', '2'], ['Medio', '3'], ['Anular', '4'], ['Meñique', '5']])}
<p>Vale para las dos manos. Las digitaciones de las próximas lecciones usan estos números.</p>
${box('Postura', '<ul><li>Mano redondeada, como si sostuvieras una pelota.</li><li>Muñeca a la altura del teclado, sin quebrarla.</li><li>Tocá con la yema, no con la uña.</li></ul>')}`,

  p2: () => `
<h3>La escala mayor en el teclado</h3>
<p>Misma fórmula que en la guitarra: <b>T T s T T T s</b>. C mayor son solo las blancas; las otras tonalidades agregan negras.</p>
<h3>El paso del pulgar</h3>
<p>Una mano tiene 5 dedos y la escala 8 notas. El truco: <b>el pulgar pasa por debajo</b> para continuar. Mano derecha en C: <b>1 2 3</b>, pulgar por debajo, <b>1 2 3 4 5</b>.</p>
${kb(['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'], ['1', '2', '3', '1', '2', '3', '4', '5'])}
${P(S('C4', 'major'), '▶ C mayor')}
${table(['Escala', 'Mano derecha', 'Mano izquierda', 'Negras', 'Escuchar'], [
    ['C', '1 2 3 1 2 3 4 5', '5 4 3 2 1 3 2 1', '—', P(S('C4', 'major'))],
    ['G', '1 2 3 1 2 3 4 5', '5 4 3 2 1 3 2 1', 'F♯', P(S('G3', 'major'))],
    ['D', '1 2 3 1 2 3 4 5', '5 4 3 2 1 3 2 1', 'F♯ C♯', P(S('D4', 'major'))],
    ['A', '1 2 3 1 2 3 4 5', '5 4 3 2 1 3 2 1', 'F♯ C♯ G♯', P(S('A3', 'major'))],
    ['F', '<b>1 2 3 4</b> 1 2 3 4', '5 4 3 2 1 3 2 1', 'B♭', P(S('F3', 'major'))],
  ])}
<p>En <b>F</b> la mano derecha cambia: el 4 toca el B♭ y el pulgar pasa después.</p>
<div class="grid2"><div><p class="mini"><b>G mayor</b> · dedos MD</p>${kb(['G3', 'A3', 'B3', 'C4', 'D4', 'E4', 'F#4', 'G4'], ['1', '2', '3', '1', '2', '3', '4', '5'])}</div><div><p class="mini"><b>F mayor</b> · dedos MD</p>${kb(['F3', 'G3', 'A3', 'Bb3', 'C4', 'D4', 'E4', 'F4'], ['1', '2', '3', '4', '1', '2', '3', '4'])}</div></div>
${box('Cómo practicar', steps(['Mano derecha sola, muy lento, mirando que el pulgar pase sin saltar.', 'Mano izquierda sola (bajando: 1 2 3 1 2 3 4 5).', 'Juntas recién cuando cada una sale sin pensar.', 'Metrónomo: 60, una nota por clic; después dos.']))}`,

  p3: () => `
<h3>La forma: «tecla sí, tecla no»</h3>
<p>Una tríada son 3 notas salteando una (en blancas): C <i>(D)</i> E <i>(F)</i> G. Con los dedos <b>1 3 5</b> en la derecha (5 3 1 en la izquierda) la forma sale sola.</p>
<div class="grid2"><div><p class="mini"><b>C mayor</b> · 4 + 3 semitonos</p>${kb(['C4', 'E4', 'G4'], ['1', '3', '5'], { octaves: 1 })}</div><div><p class="mini"><b>C menor</b> · 3 + 4 semitonos</p>${kb(['C4', 'Eb4', 'G4'], ['1', '3', '5'], { octaves: 1 })}</div></div>
<p>De mayor a menor: <b>bajá el dedo del medio una tecla</b> (medio tono). Eso es todo.</p>
${table(['Acorde', 'Notas', 'Teclas negras', 'Escuchar'], [
    ['C', 'C E G', '—', PC(V('C4', 'maj'))], ['F', 'F A C', '—', PC(V('F3', 'maj'))], ['G', 'G B D', '—', PC(V('G3', 'maj'))],
    ['D', 'D F♯ A', 'F♯ (medio)', PC(V('D4', 'maj'))], ['A', 'A C♯ E', 'C♯ (medio)', PC(V('A3', 'maj'))], ['E', 'E G♯ B', 'G♯ (medio)', PC(V('E4', 'maj'))],
    ['Am', 'A C E', '—', PC(V('A3', 'min'))], ['Dm', 'D F A', '—', PC(V('D4', 'min'))], ['Em', 'E G B', '—', PC(V('E4', 'min'))],
  ])}
${box('Patrón útil', '<p>C, F y G (blancas) son mayores; D, E y A mayores llevan negra en el medio. Dm, Em y Am son blancas: los menores «naturales» de C.</p>')}`,

  p4: () => `
<h3>Mismas notas, otro orden</h3>
<p>Invertir un acorde es cambiar <b>cuál de sus notas queda abajo</b>. Sigue siendo el mismo acorde, pero cambia el color y, sobre todo, <b>te ahorra saltos</b> al pasar de un acorde a otro.</p>
${table(['Posición', 'Nota más grave', 'C', 'Cifrado', 'Escuchar'], [['Fundamental', 'tónica', 'C E G', 'C', PC(V('C4', 'maj'))], ['1ª inversión', '3ª', 'E G C', 'C/E', PC([64, 67, 72])], ['2ª inversión', '5ª', 'G C E', 'C/G', PC([67, 72, 76])]])}
<div class="grid2"><div><p class="mini">C/E</p>${kb(['E4', 'G4', 'C5'], ['1', '2', '5'], { from: 60, octaves: 1 })}</div><div><p class="mini">C/G</p>${kb(['G4', 'C5', 'E5'], ['1', '3', '5'], { from: 60, octaves: 2 })}</div></div>
<h3>Para qué sirven: conducción de voces</h3>
<p>C → F → G en posición fundamental hace saltar toda la mano. Con inversiones los dedos casi no se mueven:</p>
${table(['Acorde', 'Fundamental', 'Con inversiones'], [['C', 'C E G', 'C E G'], ['F', 'F A C', '<b>C F A</b> (2ª inv.)'], ['G', 'G B D', '<b>B D G</b> (1ª inv.)'], ['C', 'C E G', 'C E G']])}
${PP([[60, 64, 67], [60, 65, 69], [59, 62, 67], [60, 64, 67]], '▶ Con inversiones')}
${box('En la notación de acordes', '<p><b>C/E</b> quiere decir «C con E en el bajo». En canciones de rock nacional vas a ver mucho G/B, C/G o D/F♯: son inversiones para que el bajo camine por grados.</p>')}
${box('Cómo practicar', steps(['Escalera: C – C/E – C/G – C (arriba) y de vuelta.', 'Lo mismo con F, G y Am.', 'Con MIDI la app verifica el bajo; con micrófono, solo las notas.']))}`,

  p6: () => `
<h3>Relativas: mismas teclas, otro centro</h3>
<p>A menor natural usa <b>las mismas teclas que C mayor</b> (solo blancas), pero empieza y termina en A. Cada mayor tiene su relativa menor 3 semitonos abajo.</p>
${table(['Menor', 'Relativa mayor', 'Negras (natural)', 'Escuchar'], [['Am', 'C', '—', P(S('A3', 'aeolian'))], ['Em', 'G', 'F♯', P(S('E4', 'aeolian'))], ['Dm', 'F', 'B♭', P(S('D4', 'aeolian'))], ['Bm', 'D', 'F♯ C♯', P(S('B3', 'aeolian'))], ['Gm', 'B♭', 'B♭ E♭', P(S('G3', 'aeolian'))]])}
<h3>Menor armónica: subí la 7ª</h3>
<p>En A menor, G pasa a <b>G♯</b>. Suena más dramática y permite el acorde <b>E</b> mayor (dominante) que resuelve fuerte en Am.</p>
<div class="grid2"><div><p class="mini"><b>A menor natural</b> · dedos MD</p>${kb(['A3', 'B3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4'], ['1', '2', '3', '1', '2', '3', '4', '5'])}</div><div><p class="mini"><b>A menor armónica</b> · G♯</p>${kb(['A3', 'B3', 'C4', 'D4', 'E4', 'F4', 'G#4', 'A4'], ['1', '2', '3', '1', '2', '3', '4', '5'])}</div></div>
${P(S('A3', 'harmonic'), '▶ A menor armónica')} ${PP([V('A3', 'min'), V('D4', 'min'), V('E3', 'maj'), V('A3', 'min')], '▶ Am – Dm – E – Am')}`,

  p7: () => `
<h3>La cadencia I – IV – V – I</h3>
<p>Es el «viaje» básico de la armonía: casa (I), salir (IV), tensión (V), volver (I). Está en miles de canciones, del folk al rock.</p>
${table(['Tonalidad', 'I', 'IV', 'V', 'I'], [['C', 'C', 'F', 'G', 'C'], ['G', 'G', 'C', 'D', 'G'], ['F', 'F', 'B♭', 'C', 'F'], ['D', 'D', 'G', 'A', 'D']])}
<h3>Con conducción de voces (mano derecha)</h3>
<p>Usando inversiones, la mano derecha se mueve lo mínimo; la izquierda toca la tónica de cada acorde en el bajo.</p>
<div class="grid2">
<div><p class="mini"><b>C</b>: C E G</p>${kb(['C4', 'E4', 'G4'], ['1', '3', '5'], { from: 60, octaves: 1 })}</div>
<div><p class="mini"><b>F</b>: C F A</p>${kb(['C4', 'F4', 'A4'], ['1', '3', '5'], { from: 60, octaves: 1 })}</div>
<div><p class="mini"><b>G</b>: B D G</p>${kb(['B3', 'D4', 'G4'], ['1', '2', '5'], { from: 59, octaves: 1 })}</div>
<div><p class="mini"><b>C</b>: C E G</p>${kb(['C4', 'E4', 'G4'], ['1', '3', '5'], { from: 60, octaves: 1 })}</div>
</div>
${PP([[48, 60, 64, 67], [41, 60, 65, 69], [43, 59, 62, 67], [48, 60, 64, 67]], '▶ Escuchar con bajo')}
${box('Cómo practicar', steps(['Mano derecha sola con las inversiones de arriba.', 'Agregá la izquierda: una nota (la tónica) por acorde.', 'Transportala a G y F usando la tabla.']))}`,

  p9: () => `
<h3>El ADN del rock nacional en el piano</h3>
<p>Fito Páez, Charly García y Spinetta usan recursos simples, pero muy bien elegidos. Estos son los que más vas a encontrar:</p>
<h3>1. I – V – vi – IV</h3>
${table(['Grado', 'I', 'V', 'vi', 'IV'], [['En C', 'C', 'G', 'Am', 'F'], ['En G', 'G', 'D', 'Em', 'C']])}
${PP([[48, 60, 64, 67], [43, 59, 62, 67], [45, 60, 64, 69], [41, 60, 65, 69]], '▶ C – G – Am – F')}
<h3>2. El bajo que baja por grados</h3>
<p>La mano izquierda desciende nota por nota mientras arriba los acordes cambian con inversiones. Es el recurso de balada por excelencia:</p>
${table(['Acorde', 'C', 'G/B', 'Am', 'C/G', 'F', 'C/E', 'Dm', 'G'], [['Bajo (MI)', 'C', 'B', 'A', 'G', 'F', 'E', 'D', 'G']])}
${PP([[48, 60, 64, 67], [47, 59, 62, 67], [45, 60, 64, 69], [43, 60, 64, 67], [41, 60, 65, 69], [40, 60, 64, 67], [38, 62, 65, 69], [43, 59, 62, 67]], '▶ Escuchar el bajo descendente')}
<h3>3. Colores: add9, sus y séptimas</h3>
${table(['Acorde', 'Notas', 'Sonido', 'Escuchar'], [['Cadd9', 'C E G + D', 'abierto, luminoso', PC([48, 62, 64, 67])], ['Csus4 → C', 'la 4ª resuelve a la 3ª', 'suspenso que se resuelve', PP([[48, 60, 65, 67], [48, 60, 64, 67]], '▶')], ['Cmaj7', 'C E G B', 'nostálgico', PC([48, 59, 64, 67])], ['Am7', 'A C E G', 'melancólico suave', PC([45, 60, 64, 67])]])}
<h3>Patrón de acompañamiento de balada</h3>
<p>Mano izquierda: <b>1 – 5 – 8</b> (tónica, quinta, octava) en arpegio. Mano derecha: el acorde en blancas o negras.</p>
${P([36, 43, 48, 52, 55, 48, 43], '▶ Arpegio de MI en C (1-5-8-10-12)')}
${box('Cómo practicar', steps(['Aprendé la secuencia del bajo descendente solo con la izquierda, cantando las notas.', 'Agregá la derecha con los acordes en la inversión más cercana.', 'Probá la misma idea en G: G – D/F♯ – Em – G/D – C – G/B – Am – D.']))}`,

  p10: () => `
<h3>Cómo suena «a película»</h3>
<p>La música de cine moderna (Hans Zimmer, John Williams, Gustavo Santaolalla) usa armonías simples con mucho peso: <b>acordes grandes, bajos en octavas y pocas notas muy bien sostenidas</b>.</p>
${table(['Recurso', 'En A / C', 'Sensación', 'Escuchar'], [
    ['Épica menor i – ♭VI – ♭III – ♭VII', 'Am – F – C – G', 'heroico, aventura', PP([[33, 45, 57, 60, 64], [29, 41, 57, 60, 65], [36, 48, 55, 60, 64], [31, 43, 55, 59, 62]], '▶')],
    ['Cadencia ♭VI – ♭VII – i', 'F – G – Am', 'victoria, cierre heroico', PP([[29, 41, 57, 60, 65], [31, 43, 55, 59, 62], [33, 45, 57, 60, 64]], '▶')],
    ['Lidio I – II', 'C – D', 'mágico, espacial, asombro', PP([[36, 48, 55, 60, 64], [38, 50, 57, 62, 66], [36, 48, 55, 60, 64], [38, 50, 57, 62, 66]], '▶')],
    ['Mediante cromática I – ♭VI', 'C – A♭', 'misterio, revelación', PP([[36, 48, 55, 60, 64], [32, 44, 56, 60, 63], [36, 48, 55, 60, 64]], '▶')],
    ['Menor con V mayor', 'Am – Dm – E – Am', 'drama, tragedia', PP([[33, 45, 57, 60, 64], [38, 50, 57, 62, 65], [28, 40, 56, 59, 64], [33, 45, 57, 60, 64]], '▶')],
  ])}
<h3>Técnicas de piano «cinematográfico»</h3>
<ul>
  <li><b>Octavas en la izquierda</b>: tónica grave y su octava, notas largas.</li>
  <li><b>Acordes abiertos en la derecha</b> (1 – 5 – 8 – 10): más «aire» que el acorde cerrado.</li>
  <li><b>Ostinato</b>: un arpegio que se repite igual mientras los acordes cambian abajo.</li>
  <li><b>Pedal</b>: sostené el pedal derecho y cambiálo en cada acorde.</li>
</ul>
${P([45, 52, 57, 60, 64, 60, 57, 52, 45, 52, 57, 60, 64, 60, 57, 52], '▶ Ostinato en Am')}
${box('Cómo practicar', steps(['Elegí una progresión de la tabla y tocala con octavas en la izquierda.', 'Arriba, primero acordes cerrados; después abiertos.', 'Agregá un ostinato de corcheas con la derecha y cambiá solo el bajo.']))}`,

  p11: () => `
<h3>Piano acompañante: la mano izquierda manda</h3>
<p>Para acompañar canciones no hace falta tocar mucho: <b>la izquierda marca el bajo y el pulso</b> y la derecha sostiene el acorde. Cinco patrones de izquierda cubren casi todo el pop, el rock y las baladas (en C, desde C2):</p>
${table(['Patrón', 'Notas', 'Estilo', ''], [['Redonda', 'C (1 vez por compás)', 'baladas lentas, cine', P([36], '▶')], ['Octavas', 'C – C (negras)', 'pop, rock', P([36, 48, 36, 48], '▶')], ['1 – 5 – 8', 'C G C G', 'balada, rock nacional', P([36, 43, 48, 43], '▶')], ['1 – 5 – 10', 'C G E G (abierto)', 'balada de piano', P([36, 43, 52, 43], '▶')], ['Bajo + acorde', 'C | acorde | G | acorde', 'country, tango, stride', P([36, 52, 43, 52], '▶')]])}
${kb(['C2', 'G2', 'C3', 'E3'], ['1', '5', '8', '10'])}
<h3>La derecha: acordes cerrados en el centro</h3>
<p>Ubicá la derecha entre C4 y C5 y tocá el acorde en <b>negras</b> o en el ritmo <b>corchea-corchea-negra</b>. Cuando el acorde cambia, la izquierda se mueve y la derecha <b>se queda lo más quieta posible</b> (lección siguiente).</p>
${box('Cómo practicar', steps(['Elegí un patrón y tocalo sobre C – G – Am – F, 1 compás cada uno.', 'Metrónomo a 70; subí 5 bpm cuando salga 3 veces seguidas sin parar.', 'Probalo con la base de <a href="#canciones-ruta40">Ruta 40</a> (Tocar › Canciones).']))}`,

  p12: () => `
<h3>Voicings que se mueven poco</h3>
<p>El secreto de un acompañamiento prolijo es la <b>conducción de voces</b>: pasar de un acorde al siguiente moviendo cada dedo lo mínimo, usando inversiones. Compará:</p>
${PP([V('C4', 'maj'), V('G4', 'maj'), V('A4', 'min'), V('F4', 'maj')], '▶ Todo en posición fundamental (salta)')}
${PP([[60, 64, 67], [59, 62, 67], [60, 64, 69], [60, 65, 69]], '▶ Con inversiones (suave)')}
${table(['Acorde', 'Voicing', 'Qué se mueve'], [['C', 'C4 E4 G4', '—'], ['G/B', 'B3 D4 G4', 'C→B, E→D'], ['Am', 'C4 E4 A4', 'B→C, D→E, G→A'], ['F', 'C4 F4 A4', 'E→F']])}
${kb(['B3', 'D4', 'G4'], ['B', 'D', 'G'])}
<h3>Ritmos de la derecha</h3>
${table(['Ritmo', 'Cómo', 'Para'], [['Negras', '1 2 3 4', 'empezar, baladas'], ['Corchea-corchea-negra', '1 y 2 · 3 y 4', 'pop'], ['Síncopa', '1 · y(2) · 3 · y(4)', 'pop-rock, Fito Páez'], ['Arpegio', '1 5 8 10 en corcheas', 'baladas y cine']])}
<h3>Bajo que camina con acordes invertidos</h3>
<p>El recurso de las baladas de rock nacional: la derecha casi no cambia y <b>el bajo baja por grados</b>: C – G/B – Am – C/G – F – C/E – Dm – G.</p>
${PP([[48, 60, 64, 67], [47, 59, 62, 67], [45, 60, 64, 69], [43, 60, 64, 67], [41, 60, 65, 69], [40, 60, 64, 67], [38, 62, 65, 69], [43, 59, 62, 67]], '▶ Escuchar el bajo descendente')}
${box('Cómo practicar', steps(['Tocá la progresión con inversiones sin mirar: buscá las notas comunes.', 'Agregá la izquierda en 1–5–8.', 'Acompañá <a href="#canciones-luces">Luces de ciudad</a> y <a href="#canciones-ruta40">Ruta 40</a> con la base sonando.']))}`,

  p8: () => `<p>Mezcla del módulo: notas, escalas, tríadas y progresiones. Aprobás con <b>80%</b>.</p>`,
};
