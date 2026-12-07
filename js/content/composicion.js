// Ruta de Composición (para guitarra y piano).
import { V, PP, PC, P, table, box, steps } from './helpers.js';

export const COMPOSICION = {
  c1: () => `
<h3>Todo empieza con un motivo</h3>
<p>Un <b>motivo</b> es una idea musical corta (2 a 6 notas) con un ritmo reconocible. Las melodías que recordás no son largas: son un motivo bueno, <b>repetido y variado</b>.</p>
${table(['Técnica', 'Qué hacés con el motivo', 'Resultado'], [
    ['Repetición', 'lo tocás igual', 'el oído lo reconoce y lo aprende'],
    ['Secuencia', 'lo repetís empezando en otra nota de la escala', 'avanza sin perder identidad'],
    ['Variación rítmica', 'mismas notas, otro ritmo', 'sorpresa sin perder el hilo'],
    ['Inversión', 'si subía, ahora baja', 'respuesta natural'],
    ['Final distinto', 'repetís 3 veces y la 4ª termina diferente', 'la fórmula «AAAB» de mil canciones'],
  ])}
<p>Ejemplo: motivo de 3 notas (C D E), secuencia (D E F), y final distinto (E D C):</p>
${P([60, 62, 64, 62, 64, 65, 64, 62, 60], '▶ Motivo + secuencia + respuesta')}
${box('Tu turno', steps(['En el secuenciador de arriba, marcá 3 o 4 notas en los primeros pasos.', 'Copiá la idea un escalón más arriba en los pasos siguientes.', 'Terminá en la tónica (fila de abajo).', 'Escuchala en loop sobre los acordes y ajustá hasta que te guste.']))}`,

  c2: () => `
<h3>Progresiones: el viaje armónico</h3>
<p>Con los 7 acordes de una tonalidad (lección de Armonía) podés armar cualquier progresión. Lo que la hace «funcionar» es el equilibrio entre <b>reposo (I, vi), movimiento (IV, ii) y tensión (V)</b>.</p>
${table(['Regla práctica', 'Ejemplo en C'], [
    ['Empezá o terminá en el I', 'C … C'],
    ['El V quiere ir al I (o al vi, «engaño»)', 'G → C · G → Am'],
    ['El IV y el ii preparan al V', 'F → G · Dm → G'],
    ['El vi es el «I triste»', 'Am en lugar de C para un clima melancólico'],
    ['4 acordes en loop alcanzan para una canción entera', 'C G Am F'],
  ])}
${PP([V('C4', 'maj'), V('A3', 'min'), V('F3', 'maj'), V('G3', 'maj')], '▶ I – vi – IV – V')} ${PP([V('A3', 'min'), V('F3', 'maj'), V('C4', 'maj'), V('G3', 'maj')], '▶ vi – IV – I – V')} ${PP([V('C4', 'maj'), V('F3', 'maj'), V('A3', 'min'), V('G3', 'maj')], '▶ I – IV – vi – V')}
<p>Mismos acordes, distinto orden: <b>cambia completamente la emoción</b>. Probalo en el constructor de arriba.</p>`,

  c3: () => `
<h3>Melodía y acordes: quién manda en cada tiempo</h3>
<p>La regla que hace que una melodía «encaje»: en los <b>tiempos fuertes</b> (1 y 3) usá <b>notas del acorde</b> que suena; entre medio, cualquier nota de la escala para conectarlas (notas de paso).</p>
${table(['Tipo de nota', 'Dónde', 'Efecto'], [['Nota del acorde (1, 3, 5)', 'tiempos fuertes, finales de frase', 'estable, «encaja»'], ['Nota de paso', 'entre dos notas del acorde', 'movimiento fluido'], ['Bordadura', 'subís o bajás una nota y volvés', 'adorno'], ['Apoyatura', 'nota fuera del acorde en tiempo fuerte que resuelve', 'tensión expresiva, muy cantable'], ['7ª o 9ª sostenida', 'nota larga de color', 'sofisticado (maj7, add9)']])}
${box('Contorno', '<p>Las melodías memorables tienen <b>un punto más alto</b> (clímax), generalmente cerca del final de la frase o en el estribillo. Mucho movimiento por grados (notas vecinas) y pocos saltos grandes, que después «se compensan» bajando.</p>')}
${box('Tu turno', steps(['En el secuenciador, en los pasos 1 y 5 poné notas del acorde (las filas marcadas).', 'Completá los otros pasos con notas vecinas.', 'Hacé que la nota más alta aparezca una sola vez.']))}`,

  c4: () => `
<h3>La forma de una canción</h3>
<p>Una canción es un recorrido de secciones que contrastan. La forma pop/rock más común:</p>
<div class="form-row">${['Intro', 'Verso', 'Pre', 'Estribillo', 'Verso', 'Pre', 'Estribillo', 'Puente', 'Estribillo', 'Final'].map((s) => `<span class="sec-${s.toLowerCase()}">${s}</span>`).join('')}</div>
${table(['Sección', 'Función', 'Recurso típico'], [
    ['Verso', 'cuenta la historia, energía media', 'registro más grave, acordes con vi o ii'],
    ['Pre-estribillo', 'genera tensión', 'IV o ii, subir la melodía, frenar el ritmo'],
    ['Estribillo', 'la idea central, lo que se recuerda', 'empieza en I o IV, melodía más aguda, título'],
    ['Puente', 'contraste, algo nuevo', 'acordes que no usaste (vi, iii, ♭VII), otro ritmo'],
  ])}
<p>Ejemplo: verso en Am – F – C – G (empieza triste) y estribillo en C – G – Am – F (empieza luminoso): mismos acordes, distinto punto de partida.</p>
${PP([V('A3', 'min'), V('F3', 'maj'), V('C4', 'maj'), V('G3', 'maj')], '▶ Verso')} ${PP([V('C4', 'maj'), V('G3', 'maj'), V('A3', 'min'), V('F3', 'maj')], '▶ Estribillo')}`,

  c5: () => `
<h3>El gancho y el riff</h3>
<p>El <b>gancho</b> (hook) es lo que te queda en la cabeza: puede ser una frase de la letra, un riff de guitarra o un motivo de piano. En el rock, el riff suele ser el gancho.</p>
${table(['Claves de un buen riff', 'Por qué'], [['Corto (1–2 compases)', 'se recuerda y se repite'], ['Ritmo con identidad (síncopas, silencios)', 'el ritmo se recuerda más que las notas'], ['Pocas notas (3–5)', 'simple = potente'], ['Repetición con variación', 'la 4ª vez cambia el final'], ['Registro grave en guitarra', 'peso; arriba queda espacio para la voz']])}
${box('Fórmulas para arrancar', '<ul><li>Pentatónica menor en la 6ª cuerda + una cuerda al aire como pedal.</li><li>Power chords I – ♭III – IV (A5 – C5 – D5).</li><li>En piano: ostinato de 4 notas en la mano derecha que no cambia mientras el bajo se mueve.</li></ul>')}
${PC([45, 52], '▶ A5')} ${PP([[45, 52, 57], [48, 55, 60], [50, 57, 62]], '▶ A5 – C5 – D5')}`,

  c6: () => `
<h3>Colores: más allá de los 7 acordes</h3>
<p>Cuando ya tenés la progresión, podés <b>cambiar algunos acordes por otros parientes</b> para sorprender. Tres recursos muy usados en el rock y el pop:</p>
${table(['Recurso', 'Qué es', 'En C', 'Escuchar'], [
    ['Préstamo modal', 'tomar acordes de la tonalidad menor paralela', 'F → <b>Fm</b> → C · <b>A♭</b> · <b>B♭</b>', PP([V('C4', 'maj'), V('F3', 'maj'), V('F3', 'min'), V('C4', 'maj')], '▶ IV – iv')],
    ['♭VII', 'acorde mayor un tono abajo de la tónica', '<b>B♭</b> → C', PP([V('C4', 'maj'), V('Bb3', 'maj'), V('F3', 'maj'), V('C4', 'maj')], '▶ I – ♭VII – IV – I')],
    ['Dominante secundaria', 'un acorde 7 que «apunta» a otro acorde', '<b>E7</b> → Am · <b>A7</b> → Dm', PP([V('C4', 'maj'), V('E3', 'dom7'), V('A3', 'min'), V('F3', 'maj')], '▶ I – V/vi – vi – IV')],
    ['Sustituir por la relativa', 'cambiar I por vi, IV por ii', 'C → Am · F → Dm', PP([V('A3', 'min'), V('D4', 'min'), V('G3', 'maj'), V('C4', 'maj')], '▶ vi – ii – V – I')],
    ['Agregar colores', 'add9, maj7, sus', 'Cadd9 · Fmaj7 · Gsus4', PP([[48, 62, 64, 67], [41, 57, 60, 64], [43, 60, 62, 67], [43, 59, 62, 67]], '▶ Cadd9 – Fmaj7 – Gsus4 – G')],
  ])}
${box('Tu turno', '<p>En el constructor de arriba armá I – V – vi – IV y después cambiá un acorde por uno «prestado». Escuchá la diferencia.</p>')}`,

  c7: () => `
<h3>Componer un clima</h3>
<p>En música de cine o instrumental, lo que importa es la <b>sensación</b>. Cada recurso tiene un efecto bastante predecible:</p>
${table(['Quiero que suene…', 'Probá con', 'Escuchar'], [
    ['Épico, heroico', 'i – ♭VI – ♭III – ♭VII, bajo en octavas, tempo medio', PP([V('A3', 'min'), V('F3', 'maj'), V('C4', 'maj'), V('G3', 'maj')], '▶')],
    ['Mágico, asombro', 'I – II mayor (lidio)', PP([V('C4', 'maj'), V('D4', 'maj'), V('C4', 'maj'), V('D4', 'maj')], '▶')],
    ['Misterio', 'acordes mayores a una 3ª (C – A♭ – E)', PP([V('C4', 'maj'), V('Ab3', 'maj'), V('E3', 'maj'), V('C4', 'maj')], '▶')],
    ['Nostalgia', 'Imaj7 – IVmaj7, tempo lento', PP([V('C4', 'maj7'), V('F3', 'maj7'), V('C4', 'maj7'), V('F3', 'maj7')], '▶')],
    ['Tensión, suspenso', 'un acorde fijo y una nota que roza (♭2), ostinato', PP([V('A3', 'min'), [57, 58, 64], V('A3', 'min'), [57, 58, 64]], '▶')],
    ['Drama', 'menor con V mayor (menor armónica)', PP([V('A3', 'min'), V('D4', 'min'), V('E3', 'maj'), V('A3', 'min')], '▶')],
  ])}
${box('Orquestar con dos manos (piano) o con capas (guitarra)', '<ul><li><b>Grave</b>: notas largas (tónica en octavas).</li><li><b>Medio</b>: ostinato o arpegio constante.</li><li><b>Agudo</b>: melodía de notas largas, entra recién en la 2ª vuelta.</li></ul>')}`,

  c8: () => `
<h3>Proyecto: tu primer tema completo</h3>
<p>Juntá todo en una pieza corta (1 a 2 minutos). No tiene que ser perfecta: tiene que estar <b>terminada</b>.</p>
${steps([
    '<b>Elegí el clima</b> (alegre, triste, épico, blusero) y la tonalidad.',
    '<b>Progresión del verso</b>: 4 acordes en el constructor. Guardala.',
    '<b>Progresión del estribillo</b>: mismos acordes en otro orden o empezando en el IV.',
    '<b>Motivo</b>: 3–5 notas en el secuenciador sobre el estribillo.',
    '<b>Riff o intro</b>: una frase de guitarra o un ostinato de piano.',
    '<b>Puente</b>: un acorde prestado o una dominante secundaria.',
    '<b>Grabalo</b> con el celular sobre la base de la Sala de práctica.',
  ])}
${box('Consejo de compositores', '<p>Terminá ideas aunque no te convenzan. Diez temas terminados enseñan más que uno perfecto que nunca se termina.</p>')}`,
};
