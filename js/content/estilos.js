// Lecciones de estilo por artista (técnicas y frases propias "al estilo de", sin transcripciones de canciones).
import { table, box, steps, FB, CDf, PC, voicingMidis } from './helpers.js';

const jam = (style, key, label) => `<p><a class="btn primary" href="#jam-${style}-${key}">${label} →</a></p>`;

export const ESTILOS = {
  g9: () => `
<h3>Menos notas, más voz</h3>
<p>B.B. King tocaba pocas notas, pero cada una «decía» algo. Su secreto no es la escala, es <b>cómo</b> toca cada nota: el vibrato, el bend exacto, el silencio y las frases que parecen preguntas y respuestas de una conversación.</p>
${table(['Elemento', 'Cómo se hace', 'Por qué suena a B.B.'], [
    ['Vibrato «mariposa»', 'el dedo fijo y la <b>muñeca</b> gira rápido, como sacudiendo agua', 'canta como una voz'],
    ['La «caja de B.B.»', 'en A: alrededor del traste 10, tónica en la 2ª cuerda', 'tiene a mano 2 (9ª), 4, 5 y 6'],
    ['Mayor + menor', 'pentatónica mayor (dulce) y menor (blues) mezcladas', 'alegría y lamento a la vez'],
    ['Pregunta y respuesta', '2 compases tocás, 2 compases dejás respirar', 'como cantante y banda'],
    ['Bend afinado', 'subís la nota hasta que <b>llega</b> exacta a la siguiente', 'si queda corto suena desafinado'],
    ['Terminar en nota del acorde', 'cerrá la frase en la tónica o la 3ª del acorde que suena', 'sensación de «dije lo que quería»'],
  ])}
<h3>La caja de B.B. en A</h3>
${FB('A', 'pentMajor', { frets: 15 })}
<p>Mirá la zona del <b>traste 10 al 12</b> en las cuerdas 1 y 2: tónica (A, 2ª cuerda traste 10), 2 (B, traste 12), 4 (D, 1ª cuerda 10), 5 (E, 1ª 12) y 6 (F♯, 3ª 11). Casi todas sus frases viven ahí.</p>
${box('Ejercicio clave: 3 notas, 12 compases', steps(['Poné la base de <b>blues lento en A</b>.', 'Usá solo <b>A, B y D</b> (la caja). Nada más.', 'Hacé frases de 2 compases y después 2 de silencio.', 'Variá solo el ritmo, el vibrato y la intensidad.', 'Cantá la frase antes de tocarla: si la podés cantar, va a «hablar».']))}
${jam('slowblues', 'A', 'Practicalo con blues lento en A')}`,

  g10: () => `
<h3>El vocabulario blues-rock</h3>
<p>Clapton tomó el blues de Freddie King, B.B. King y Robert Johnson y lo pasó por el volumen del rock. Su base es la <b>caja 1 de la pentatónica menor</b>, con bends muy afinados y un vibrato amplio.</p>
${FB('A', 'pentMinor', { frets: 12 })}
${table(['Recurso', 'En A (caja 1, traste 5)', 'Tip'], [
    ['Bend 4 → 5', '3ª cuerda traste 7 (D) sube a E', 'el bend más usado del rock'],
    ['Bend ♭7 → 1', '2ª cuerda traste 8 (G) sube a A', 'resuelve en la tónica'],
    ['Bend ♭3 → 3 (¼ tono)', '1ª cuerda traste 8 (C) apenas', 'el «llanto» blusero'],
    ['3ª mayor sobre el I', 'C♯ (2ª cuerda traste 2/14)', 'suena «dulce» sobre A7'],
    ['Repetición', 'repetí una frase corta 3 veces y cambiá el final', 'estructura de muchos solos de blues'],
  ])}
${box('El sonido «woman tone» (época Cream)', '<p>Pastilla del mástil, perilla de tono casi a cero y bastante ganancia: sale un sonido redondo y vocal. Probá el preset <b>Page (crunch)</b> de la pedalera con el tono de tu guitarra bajo.</p>')}
${box('Cómo practicar', steps(['Tocá la frase del ejercicio lento y limpio.', 'Agregá un bend en cada frase (4→5 o ♭7→1).', 'Sobre el shuffle, alterná: frase con pentatónica menor y respuesta con la 3ª mayor.']))}
${jam('shuffle', 'A', 'Practicalo con shuffle en A')}`,

  g11: () => `
<h3>Cada nota cuenta</h3>
<p>Gilmour es la prueba de que un solo puede ser lento y emocionante. Usa escalas simples (pentatónica menor y menor natural) pero con <b>bends lentos y anchos</b>, notas largas y <b>mucho espacio</b> entre frases, todo con delay y reverb.</p>
${table(['Técnica', 'Cómo', 'Efecto'], [
    ['Bend lento', 'subí la nota en 1 segundo en vez de un golpe', 'suena a voz que se eleva'],
    ['Pre-bend', 'estirás la cuerda antes de pulsar y bajás', 'efecto de «suspiro»'],
    ['Bend de un tono y medio', 'de la ♭3 a la 4 (o de la 4 a la ♭6)', 'dramático, muy Gilmour'],
    ['Notas largas', 'dejá sonar con vibrato lento', 'el delay y la reverb hacen el resto'],
    ['La 9ª (2)', 'agregá la 2 a la pentatónica menor', 'color más abierto, menos blusero'],
  ])}
<h3>A menor en el traste 12</h3>
${FB('A', 'aeolian', { frets: 15 })}
${box('Sonido', '<p>En la pedalera usá el preset <b>Gilmour</b>: algo de distorsión, delay largo (negra con puntillo) y reverb. Tocá menos notas de las que pensás: el delay las multiplica.</p>')}
${box('Ejercicio', steps(['Base de balada menor en A, tempo 60–66.', 'Una sola nota por compás, con bend lento o vibrato.', 'Después dos notas por compás.', 'Recién en la 3ª vuelta, una frase más rápida… y volvé al silencio.']))}
${jam('gilmour', 'A', 'Practicalo con balada menor en A')}`,

  g12: () => `
<h3>El riff es la canción</h3>
<p>Jimmy Page construía temas enteros sobre un <b>riff</b>: una frase corta, en las cuerdas graves, que se repite. Casi siempre sale de la <b>pentatónica menor o la escala de blues</b>, con cuerdas al aire y power chords.</p>
${table(['Ingrediente', 'Ejemplo en A / E', 'Tip'], [
    ['Pentatónica menor grave', '6ª y 5ª cuerda, trastes 5–8 (A)', 'el material base'],
    ['Cuerda al aire como pedal', 'E grave al aire entre notas', 'da peso y groove'],
    ['Power chords', '1 + 5 (dos dedos)', 'potencia sin definir mayor/menor'],
    ['Ritmo sincopado', 'acentos fuera del tiempo', 'lo que hace que el riff «enganche»'],
    ['Afinaciones abiertas', 'Drop D, DADGAD, Open G', 'riffs nuevos con formas fáciles'],
  ])}
${FB('A', 'blues', { frets: 10 })}
${box('Componé tu riff (5 minutos)', steps(['Elegí 3 o 4 notas de la pentatónica de A en las cuerdas 6 y 5.', 'Armá una frase de 1 compás y repetila 4 veces.', 'En la 4ª repetición cambiá el final (eso es «variación»).', 'Grabalo con el celular y escuchalo: si te dan ganas de mover la cabeza, funciona.']))}
${box('Sonido', '<p>Preset <b>Page (crunch)</b>: distorsión media, poco delay. Púa con ataque y palm mute en las notas graves.</p>')}
${jam('zeppelin', 'A', 'Practicalo con el riff rock en A')}`,

  g13: () => `
<h3>Blues con alma pop</h3>
<p>John Mayer mezcla el blues de Clapton y Stevie Ray Vaughan con la delicadeza de Hendrix en las baladas. Tres herramientas definen su sonido:</p>
${table(['Herramienta', 'Qué es', 'Dónde usarla'], [
    ['Pentatónica mayor', '1 2 3 5 6: sonido dulce y abierto', 'sobre acordes mayores y maj7'],
    ['Dobles cuerdas', 'dos notas juntas en 3ª o 6ª', 'adornar entre acordes, frases «cantadas»'],
    ['Acordes adornados', 'hammer-ons y pull-offs dentro del acorde', 'acompañamiento estilo Hendrix'],
    ['Dinámica', 'pasar de tocar suave a fuerte en la misma frase', 'emoción, como un cantante'],
  ])}
<h3>E pentatónica mayor</h3>
${FB('E', 'pentMajor')}
<h3>Dobles cuerdas en sextas (E mayor)</h3>
<p>Cuerdas 3 y 1, saltando la 2ª: suenan muy «soul».</p>
${CDf([['E (6ª)', [null, null, 9, null, 9, null]], ['B (6ª)', [null, null, 4, null, 4, null]]])}
${PC([64, 73], '▶ E – C♯')} ${PC([66, 75], '▶ F♯ – D♯')} ${PC([68, 76], '▶ G♯ – E')}
${box('Ejercicio', steps(['Base groove maj7 en E, tempo 76.', 'Primero solo pentatónica mayor de E, frases cortas.', 'Después metele dobles cuerdas entre frase y frase.', 'Probá tocar todo suave y explotar en una sola nota fuerte.']))}
${jam('neosoul', 'E', 'Practicalo con el groove maj7 en E')}`,

  g14: () => `
<h3>El delay como instrumento</h3>
<p>The Edge toca partes simples (corcheas en 2 o 3 cuerdas) y el <b>delay en corchea con puntillo</b> las convierte en un patrón de semicorcheas que suena a mucho más de lo que hay. El secreto es el <b>tiempo exacto</b> del delay.</p>
${table(['Tempo de la canción', 'Delay corchea con puntillo', 'Fórmula'], [['100 bpm', '450 ms', '60000 ÷ bpm × 0,75'], ['120 bpm', '375 ms', ''], ['124 bpm', '363 ms', ''], ['140 bpm', '321 ms', '']])}
<p>En la Sala de práctica el delay se sincroniza solo con el tempo de la base.</p>
${table(['Ingrediente', 'Cómo'], [['Notas pedal', 'cuerdas agudas al aire (B y E) sonando sobre cualquier acorde'], ['Acordes sus2 / sus4 / add9', 'sin 3ª o con notas agregadas: suenan abiertos y ambiguos'], ['Armónicos', 'traste 12, 7 y 5 tocando apenas la cuerda'], ['Púa muy pareja', 'corcheas exactas: el delay repite tus errores']])}
${CDf([['Dsus2', [null, null, 0, 2, 3, 0]], ['Asus4', [null, 0, 2, 2, 3, 0]], ['Cadd9', [null, 3, 2, 0, 3, 0]], ['Em7', [0, 2, 2, 0, 3, 0]]])}
${PC(voicingMidis([null, null, 0, 2, 3, 0]), '▶ Dsus2')} ${PC(voicingMidis([null, 3, 2, 0, 3, 0]), '▶ Cadd9')}
${box('Ejercicio', steps(['Activá la pedalera con el preset <b>The Edge</b> (auriculares).', 'Base «Rock con delay», tempo 124.', 'Tocá el arpegio del ejercicio en corcheas exactas.', 'Probá dejar sonar la 1ª y 2ª cuerda al aire mientras movés una nota en la 3ª.']))}
${jam('edge', 'D', 'Practicalo con rock con delay en D')}`,

  a8: () => `
<h3>Blues acústico con los dedos</h3>
<p>En su etapa acústica, Clapton volvió a las raíces: blues de Robert Johnson y Big Bill Broonzy tocados con <b>pulgar constante</b> y frases de pentatónica arriba, todo en posición abierta (E y A).</p>
${table(['Elemento', 'Cómo'], [['Pulgar', 'negras en la 6ª cuerda (E), con palm mute suave'], ['Melodía', 'pentatónica de E con cuerdas al aire: G, D, B'], ['♭7 y ♭3', 'D (2ª cuerda traste 3) y G (3ª al aire): el color blues'], ['Bends en acústica', 'cortos, de ¼ o ½ tono: las cuerdas son más duras'], ['Turnaround', 'el de la lección 6 al final de cada vuelta']])}
${FB('E', 'blues', { frets: 5 })}
${box('Cómo practicar', steps(['Pulgar solo en la 6ª cuerda durante 1 minuto, parejo.', 'Agregá el groove del ejercicio arriba.', 'Mezclá con licks Delta (lección 5) sin que el pulgar se pare.', 'Usá la base de shuffle en E a tempo bajo (70–80).']))}
${jam('shuffle', 'E', 'Practicalo con shuffle en E')}`,

  a9: () => `
<h3>Acústica moderna: ritmo, percusión y acordes abiertos</h3>
<p>John Mayer en acústica combina <b>Travis picking</b>, golpes percusivos y acordes con <b>cuerdas al aire que suenan</b> (Cadd9, Dsus4, G con 3ª en la 2ª cuerda). El resultado: suena como una banda entera con una sola guitarra.</p>
${table(['Técnica', 'Cómo'], [['Golpe percusivo (slap)', 'en el tiempo 2 y 4, el canto del pulgar golpea las cuerdas graves contra los trastes'], ['Bajo que camina', 'entre acordes, el pulgar baja o sube por notas de la escala (G → F♯ → E)'], ['Acordes «colgados»', 'dejás fijos los dedos 3 y 4 en la 2ª y 1ª cuerda y movés solo el bajo'], ['Hammer-ons internos', 'tocás el acorde y adornás una nota con hammer-on (sus2 → mayor)']])}
${CDf([['G', [3, 2, 0, 0, 3, 3]], ['Cadd9', [null, 3, 2, 0, 3, 3]], ['Dsus4', [null, null, 0, 2, 3, 3]], ['Em7', [0, 2, 2, 0, 3, 3]]])}
<p>Fijate que los dedos en la 1ª y 2ª cuerda (traste 3) <b>no se mueven</b>: solo cambia el bajo. Es el truco más usado del pop acústico.</p>
${PC(voicingMidis([3, 2, 0, 0, 3, 3]), '▶ G')} ${PC(voicingMidis([null, 3, 2, 0, 3, 3]), '▶ Cadd9')} ${PC(voicingMidis([null, null, 0, 2, 3, 3]), '▶ Dsus4')} ${PC(voicingMidis([0, 2, 2, 0, 3, 3]), '▶ Em7')}
${box('Cómo practicar', steps(['Rasgueá G – Cadd9 – Em7 – Dsus4 sin mover los dedos de arriba.', 'Cambiá a Travis picking con esos mismos acordes.', 'Agregá el golpe percusivo en 2 y 4.']))}
${jam('pop', 'G', 'Practicalo con pop en G')}`,
};
