// «¿Para qué te sirve?» + widget interactivo de cada lección.
const w = (type, attrs = {}) => `<div data-widget="${type}" ${Object.entries(attrs).map(([k, v]) => `data-${k}="${v}"`).join(' ')}></div>`;

export const EXTRAS = {
  // ---------- Teoría ----------
  t1: { why: ['Ubicar cualquier nota en el mástil sin contar trastes uno por uno.', 'Entender los nombres de acordes en un cancionero (C = Do, Bb = Si bemol).', 'Saber que F♯ y G♭ son lo mismo cuando cambia el nombre según la canción.'],
    widget: w('notes') },
  t2: { why: ['Sacar canciones y solos de internet: casi todo está en tablatura.', 'Leer los ejercicios de esta app (licks, patrones de fingerpicking).', 'Entender bends, hammer-ons y slides escritos.'],
    widget: w('tab', { licks: 'deltaE,piedmontE,travisE' }) },
  t3: { why: ['Armar cualquier acorde sabiendo qué intervalos lo forman (1-3-5, 1-♭3-5…).', 'Encontrar la 3ª o la 5ª al toque en el mástil para solos y arreglos.', 'Entender por qué un power chord no es mayor ni menor.'],
    widget: w('intervals') },
  t4: { why: ['Sacar melodías y riffs de oído, sin buscar la tab.', 'Afinar mejor tus bends: saber si llegaste a la nota.', 'Escuchar a la banda y reaccionar más rápido al improvisar.'],
    widget: w('intervals') },
  t5: { why: ['Saber qué acordes van juntos en una canción y cuáles «suenan mal».', 'Descubrir en qué tono está una canción para improvisar encima.', 'Transportar canciones a tu voz o con capo.'] },
  t6: { why: ['Leer cualquier cifrado (Cmaj7, Am7, Bø) y saber qué notas tocar.', 'Inventar voicings propios en vez de memorizar diagramas.', 'Elegir el color justo: maj7 para balada, 7 para blues, m7 para funk.'],
    widget: w('explorer', { mode: 'chord', types: 'maj,min,dim,aug,sus2,sus4,maj7,dom7,m7,m7b5,dim7' }) },
  t7: { why: ['Sacar acordes de una canción de oído.', 'Reconocer cuando la banda cambia a un 7 o a un menor y acompañar.', 'Elegir escalas al improvisar según el acorde que suena.'],
    widget: w('explorer', { mode: 'chord', types: 'maj,min,dim,aug,maj7,dom7,m7,m7b5', root: 'C' }) },
  t8: { why: ['Componer progresiones que «funcionan» sin probar al azar.', 'Entender por qué las canciones se parecen tanto (I–V–vi–IV).', 'Pensar en números (I, IV, V) y tocar en cualquier tono.'],
    widget: w('harmony') },
  t9: { why: ['Darle color a tus solos más allá de la pentatónica.', 'Saber qué escala usar sobre cada acorde (dórico sobre m7, mixolidio sobre 7).', 'Reconocer el sonido de estilos: flamenco (frigio), rock (mixolidio), funk (dórico).'],
    widget: w('explorer', { mode: 'scale', types: 'major,dorian,phrygian,lydian,mixolydian,aeolian,locrian', root: 'C', drone: '1' }) },
  t10: { why: ['Identificar en qué modo está un tema y elegir la escala correcta.', 'Escuchar la nota característica para usarla a propósito en tus solos.'],
    widget: w('explorer', { mode: 'scale', types: 'major,lydian,mixolydian,dorian,aeolian,phrygian', root: 'E', drone: '1', view: 'guitar' }) },
  t11: { why: ['Tocar sobre canciones en menor con el color justo (rock, cine, neoclásico).', 'Entender por qué en Am aparece un E mayor (o E7).', 'Abrir la puerta al jazz con la menor melódica.'],
    widget: w('explorer', { mode: 'scale', types: 'aeolian,harmonic,melodic', root: 'A', drone: '1' }) },

  // ---------- Acústica ----------
  a1: { why: ['Acompañar cualquier blues en E o A con su sonido auténtico.', 'Tener la base armónica para el fingerpicking de las próximas lecciones.'],
    widget: w('explorer', { mode: 'chord', types: 'dom7,maj', roots: 'E,A,B,D,G,C', view: 'guitar' }) },
  a2: { why: ['Tocar sola/o y sonar como dos guitarristas: bajo + melodía.', 'Es la base de Mississippi John Hurt, Merle Travis, Tommy Emmanuel y mucho folk.', 'Independencia del pulgar: sirve para todo el fingerstyle.'],
    widget: w('tab', { licks: 'travisE,travisA,travisC', bpm: '60' }) },
  a3: { why: ['Que tu blues «camine» con el groove correcto.', 'El patrón boogie sirve para acompañar a otro que hace la melodía o el solo.'],
    widget: w('tab', { licks: 'boogieE', bpm: '90', swing: '1' }) },
  a4: { why: ['Poder zapar con cualquiera: el 12 compases es el idioma común del blues.', 'Saber dónde estás en la forma para meter turnarounds y licks a tiempo.'],
    widget: w('prog', { progs: 'blues12', instrument: 'guitar' }) },
  a5: { why: ['Tener frases propias del blues acústico para mezclar con el bajo alternado.', 'Entender la mezcla mayor/menor (♭3→3) que hace sonar «a blues».'],
    widget: w('tab', { licks: 'deltaE,piedmontE', bpm: '70' }) },
  a6: { why: ['Cerrar cada vuelta del blues como los grandes.', 'Avisarle a la banda (o a vos mismo) que vuelve el principio.'],
    widget: w('tab', { licks: 'turnE', bpm: '70', swing: '1' }) },

  // ---------- Eléctrica ----------
  g1: { why: ['Moverte por todo el mástil en los solos, no solo en una caja.', 'Encontrar la tónica de cualquier acorde con cejilla al instante.'],
    widget: w('notes', { view: 'guitar' }) },
  g2: { why: ['La escala más usada del rock y el blues: la base de tus solos.', 'Conectar las cajas para dejar de estar «encerrado» en una posición.', 'Saber cuándo usar menor (rock) o mayor (country, soul).'],
    widget: w('explorer', { mode: 'scale', types: 'pentMinor,blues,pentMajor', root: 'A', view: 'guitar' }) },
  g3: { why: ['Tocar la escala mayor en cualquier tono y posición.', 'Relacionar cada acorde con la escala que lo rodea (CAGED).'],
    widget: w('explorer', { mode: 'scale', types: 'major', root: 'G', view: 'guitar' }) },
  g4: { why: ['Solos con más color: dórico para funk/Santana, mixolidio para rock, frigio para metal.', 'Elegir la escala según el acorde de fondo.'],
    widget: w('explorer', { mode: 'scale', types: 'dorian,phrygian,lydian,mixolydian,aeolian,locrian', root: 'E', view: 'guitar', drone: '1' }) },
  g5: { why: ['Que tus solos «sigan» los acordes en vez de una escala genérica.', 'El paso hacia el jazz y la fusión (guide tones en el ii–V–I).'],
    widget: w('explorer', { mode: 'chord', types: 'maj7,dom7,m7,m7b5', root: 'G', view: 'guitar' }) },
  g6: { why: ['Tocar cualquier acorde en cualquier tono con dos formas de cejilla.', 'Elegir voicings que suenen bien con la banda.'],
    widget: w('explorer', { mode: 'chord', types: 'maj,min,dom7,maj7,m7', root: 'G', view: 'guitar' }) },
  g7: { why: ['Sonido neoclásico y flamenco (armónica, frigio dominante).', 'Herramientas de jazz moderno (melódica).'],
    widget: w('explorer', { mode: 'scale', types: 'harmonic,melodic', root: 'E', view: 'guitar', drone: '1' }) },

  g9: { why: ['Solos lentos que «hablan» y emocionan con pocas notas.', 'Controlar vibrato y bends: lo que distingue a un guitarrista de otro.', 'Pensar el solo como una conversación (pregunta y respuesta).'], widget: w('tab', { licks: 'bbBox,bbAnswer', bpm: '58' }) },
  g10: { why: ['El vocabulario base del blues-rock para zapar en cualquier lado.', 'Bends afinados y mezcla de 3ª menor/mayor.'], widget: w('tab', { licks: 'clapton', bpm: '80' }) },
  g11: { why: ['Solos melódicos y emotivos sin tocar rápido.', 'Usar delay y reverb como parte de la frase.'], widget: w('tab', { licks: 'gilmour', bpm: '60' }) },
  g12: { why: ['Crear riffs propios: la base de una canción de rock.', 'Ritmo y peso en las cuerdas graves.'], widget: w('tab', { licks: 'page', bpm: '92' }) },
  g13: { why: ['Solos dulces sobre acordes mayores, más allá del blues menor.', 'Dobles cuerdas para adornar canciones.'], widget: w('tab', { licks: 'mayer', bpm: '76' }) },
  g15: { why: ['Improvisar sobre baladas, bossa y soul siguiendo los acordes, no una sola escala.', 'Sonar «a los cambios» apuntando a la 3ª y la 7ª.', 'Entender las progresiones con séptimas del rock argentino melódico.'], widget: w('explorer', { mode: 'chord', types: 'm7,dom7,maj7', roots: 'D,G,C', view: 'guitar' }) },
  g16: { why: ['Saber qué escala usar en cada acorde de una canción.', 'Darle color a propósito con la nota característica de cada modo.'], widget: w('explorer', { mode: 'scale', types: 'dorian,mixolydian,lydian,locrian,major', root: 'D', drone: '1', view: 'guitar' }) },
  g14: { why: ['Texturas grandes con partes simples.', 'Usar el delay en tempo, una herramienta de todo el rock moderno.'], widget: w('tab', { licks: 'edge', bpm: '124' }) },
  c1: { why: ['Convertir una idea de 3 notas en una melodía entera.', 'Entender por qué las melodías que recordás son tan simples.'], widget: w('melody', { prog: 'pop' }) },
  c2: { why: ['Armar progresiones que suenen «bien» sin adivinar.', 'Elegir el clima (alegre, triste) con el orden de los acordes.'], widget: w('builder') },
  c3: { why: ['Que tu melodía encaje siempre con los acordes.', 'Saber qué notas van en los tiempos fuertes.'], widget: w('melody', { prog: 'vi' }) },
  c4: { why: ['Pasar de una idea suelta a una canción completa.', 'Dar contraste entre verso y estribillo.'], widget: w('builder') },
  c5: { why: ['Crear riffs que se recuerden (guitarra) u ostinatos (piano).', 'Encontrar el gancho de tu tema.'], widget: w('tab', { licks: 'page,edge', bpm: '90' }) },
  c6: { why: ['Sonar más sofisticado con un solo acorde cambiado.', 'Entender los «acordes raros» de Beatles, Fito Páez o Spinetta.'], widget: w('builder', { colors: '1' }) },
  c7: { why: ['Componer música instrumental o de cine con intención.', 'Elegir el recurso según la emoción que buscás.'], widget: w('prog', { progs: 'epic,lydian,mediant,minorV,borrow', instrument: 'piano' }) },
  c8: { why: ['Terminar tu primer tema completo.', 'Juntar todo: progresión, motivo, forma, riff y color.'], widget: w('builder', { colors: '1' }) + w('melody', { prog: 'pop' }) },
  a8: { why: ['Tocar blues acústico solo, con bajo y melodía.', 'Conectar el fingerpicking con el vocabulario de Clapton.'], widget: w('tab', { licks: 'claptonAc', bpm: '70' }) },
  a9: { why: ['Acompañar canciones con un sonido moderno y lleno.', 'Acordes abiertos que suenan bien con poco movimiento.'], widget: w('tab', { licks: 'mayerAc', bpm: '80' }) },

  // ---------- Piano ----------
  p1: { why: ['Ubicar cualquier nota sin dudar, la base de todo lo demás en el piano.', 'Pasar lo que sabés de la guitarra al teclado.'],
    widget: w('notes') },
  p2: { why: ['Soltura y digitación correcta para tocar melodías.', 'Ver las tonalidades «con los ojos» (cuántas negras tiene cada una).'],
    widget: w('explorer', { mode: 'scale', types: 'major', roots: 'C,G,D,A,E,F,Bb', view: 'piano' }) },
  p3: { why: ['Acompañar canciones con acordes en el piano.', 'Leer cifrados y tocarlos al toque.'],
    widget: w('explorer', { mode: 'chord', types: 'maj,min', roots: 'C,D,E,F,G,A,B,Bb,Eb', view: 'piano' }) },
  p4: { why: ['Pasar de un acorde a otro sin saltar con la mano: suena más profesional.', 'Tocar los bajos que caminan (C – G/B – Am) del rock nacional.'],
    widget: w('explorer', { mode: 'chord', types: 'maj,min', roots: 'C,D,E,F,G,A', view: 'piano', inversions: '1' }) },
  p6: { why: ['Tocar canciones en menor (la mayoría de las baladas y música de cine).', 'Entender el E mayor que aparece en A menor.'],
    widget: w('explorer', { mode: 'scale', types: 'aeolian,harmonic', roots: 'A,E,D,B,G,C', view: 'piano' }) },
  p7: { why: ['La cadencia más usada: aparece en miles de canciones.', 'Practicar inversiones con un objetivo musical.'],
    widget: w('prog', { progs: 'cadence', instrument: 'piano' }) },
  p9: { why: ['Acompañar canciones de rock nacional y pop en el piano.', 'Entender cómo se arman esas baladas para componer las tuyas.'],
    widget: w('prog', { progs: 'pop,balada,vi,jazzy', instrument: 'piano' }) },
  p11: { why: ['Acompañar cualquier canción con los acordes del cancionero.', 'Tocar con otros músicos marcando el pulso y el bajo.'] },
  p12: { why: ['Que el acompañamiento suene profesional y no a «acordes sueltos».', 'Tocar baladas de rock nacional con bajos que caminan.'], widget: w('harmony') },
  p10: { why: ['Crear climas: épica, misterio, magia, drama.', 'Componer o improvisar música para videos o proyectos propios.'],
    widget: w('prog', { progs: 'epic,aeolian,lydian,mediant,minorV', instrument: 'piano' }) },
};

export function frame(id, text) {
  const x = EXTRAS[id];
  if (!x) return text;
  const why = x.why ? `<div class="why"><b>¿Para qué te sirve?</b><ul>${x.why.map((i) => `<li>${i}</li>`).join('')}</ul></div>` : '';
  const wid = x.widget ? `<div class="try"><h3>Probalo</h3>${x.widget}</div>` : '';
  return why + wid + text;
}
