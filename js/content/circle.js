// Círculo de quintas interactivo.
import { N, name, diatonic, chordName, scaleNotes, pc, CHORDS, IV } from '../music.js';
import { playMidi } from '../audio.js';
import { chordShapes, chordDiagram } from '../guitar.js';

// [mayor, relativa menor, armadura (+♯ / −♭), notas alteradas]
export const KEYS = [
  ['C', 'A', 0], ['G', 'E', 1], ['D', 'B', 2], ['A', 'F#', 3], ['E', 'C#', 4], ['B', 'G#', 5],
  ['Gb', 'Eb', -6], ['Db', 'Bb', -5], ['Ab', 'F', -4], ['Eb', 'C', -3], ['Bb', 'G', -2], ['F', 'D', -1],
];
const SHARPS = ['F♯', 'C♯', 'G♯', 'D♯', 'A♯', 'E♯'];
const FLATS = ['B♭', 'E♭', 'A♭', 'D♭', 'G♭', 'C♭'];
const sigTxt = (n) => (n === 0 ? 'sin alteraciones' : n > 0 ? `${n}♯: ${SHARPS.slice(0, n).join(' ')}` : `${-n}♭: ${FLATS.slice(0, -n).join(' ')}`);
const sigShort = (n) => (n === 0 ? '0' : n > 0 ? `${n}♯` : `${-n}♭`);

const chordMidis = (root, q, base = 48) => { const r = base + ((pc(root) - base % 12 + 12) % 12); return CHORDS[q].iv.map((k) => r + IV[k][1]); };

function svg(sel) {
  const C = 200, R1 = 192, R2 = 140, R3 = 96, R4 = 58;
  const seg = (i, ra, rb) => {
    const a0 = ((i - 0.5) * 30 - 90) * Math.PI / 180, a1 = ((i + 0.5) * 30 - 90) * Math.PI / 180;
    const p = (r, a) => `${(C + r * Math.cos(a)).toFixed(1)} ${(C + r * Math.sin(a)).toFixed(1)}`;
    return `M ${p(ra, a0)} A ${ra} ${ra} 0 0 1 ${p(ra, a1)} L ${p(rb, a1)} A ${rb} ${rb} 0 0 0 ${p(rb, a0)} Z`;
  };
  const at = (i, r) => { const a = (i * 30 - 90) * Math.PI / 180; return [C + r * Math.cos(a), C + r * Math.sin(a)]; };
  const role = (i) => { const d = (i - sel + 12) % 12; return d === 0 ? 'I' : d === 11 ? 'IV' : d === 1 ? 'V' : ''; };
  let g = '';
  KEYS.forEach(([maj, min, s], i) => {
    const r = role(i);
    const minRole = (i - sel + 12) % 12 === 0 ? 'vi' : (i - sel + 12) % 12 === 11 ? 'ii' : (i - sel + 12) % 12 === 1 ? 'iii' : '';
    g += `<path d="${seg(i, R1, R2)}" class="cq-maj ${r ? 'on' : ''} ${i === sel ? 'sel' : ''}" data-k="${i}"/>`;
    g += `<path d="${seg(i, R2, R3)}" class="cq-min ${minRole ? 'on' : ''}" data-k="${i}"/>`;
    const [x1, y1] = at(i, (R1 + R2) / 2), [x2, y2] = at(i, (R2 + R3) / 2), [x3, y3] = at(i, R3 - 14);
    g += `<text x="${x1}" y="${y1 + 3}" class="cq-t1" data-k="${i}">${name(N(maj))}</text>`;
    if (r) g += `<text x="${x1}" y="${y1 + 20}" class="cq-role">${r}</text>`;
    g += `<text x="${x2}" y="${y2 + 5}" class="cq-t2" data-k="${i}">${name(N(min))}m</text>`;
    if (minRole) g += `<text x="${x2}" y="${y2 + 20}" class="cq-role">${minRole}</text>`;
    g += `<text x="${x3}" y="${y3 + 4}" class="cq-t3">${sigShort(s)}</text>`;
  });
  g += `<circle cx="${C}" cy="${C}" r="${R4}" class="cq-hub"/><text x="${C}" y="${C - 4}" class="cq-hub-t">${name(N(KEYS[sel][0]))}</text><text x="${C}" y="${C + 16}" class="cq-hub-s">${sigShort(KEYS[sel][2])}</text>`;
  return `<svg viewBox="0 0 400 400" class="cq-svg" role="img" aria-label="Círculo de quintas">${g}</svg>`;
}

function panel(sel) {
  const [maj, min, s] = KEYS[sel];
  const key = N(maj);
  const ch = diatonic(key, 'major');
  const notes = scaleNotes(key, 'major').map((n) => name(n)).join(' ');
  const main = [0, 3, 4, 5].map((i) => ch[i]);
  return `<h3 class="cq-title">${name(key)} mayor <small>· relativa: ${name(N(min))} menor</small></h3>
    <p><b>Armadura:</b> ${sigTxt(s)}<br><b>Notas:</b> ${notes}</p>
    <p class="mini"><b>Acordes de la tonalidad</b> (tocá para escuchar):</p>
    <div class="cq-chords">${ch.map((c, i) => `<button class="cq-chord ${[0, 3, 4].includes(i) ? 'main' : ''}" data-ch="${i}"><small>${c.roman}</small>${chordName(c.root, c.q)}</button>`).join('')}</div>
    <div class="row"><button class="btn" data-prog="0,3,4,0">▶ I – IV – V – I</button><button class="btn" data-prog="0,4,5,3">▶ I – V – vi – IV</button><button class="btn" data-prog="5,3,0,4">▶ vi – IV – I – V</button></div>
    <div class="diagrams">${main.map((c) => { const f = chordShapes(c.root, c.q)[0]; return f ? chordDiagram(f, chordName(c.root, c.q)) : ''; }).join('')}</div>`;
}

export function mountCircle(el) {
  let sel = 0;
  const render = () => {
    el.innerHTML = `<div class="cq">${svg(sel)}<div class="cq-panel">${panel(sel)}</div></div>`;
  };
  render();
  el.addEventListener('click', (e) => {
    const k = e.target.closest('[data-k]');
    if (k) { sel = +k.dataset.k; render(); const c = diatonic(N(KEYS[sel][0]), 'major')[0]; playMidi(chordMidis(c.root, c.q), { dur: 1.4 }); return; }
    const ch = diatonic(N(KEYS[sel][0]), 'major');
    const b = e.target.closest('[data-ch]');
    if (b) { const c = ch[+b.dataset.ch]; playMidi(chordMidis(c.root, c.q), { dur: 1.6 }); playMidi(chordMidis(c.root, c.q)[0] - 12, { dur: 1.6 }); return; }
    const p = e.target.closest('[data-prog]');
    if (p) p.dataset.prog.split(',').map(Number).forEach((i, t) => { const c = ch[i]; const m = chordMidis(c.root, c.q, 52); playMidi(m, { when: t * 1.2, dur: 1.3 }); playMidi(m[0] - 12, { when: t * 1.2, dur: 1.3, vol: 0.18 }); });
  });
}

export function mountWidgets(root) {
  root.querySelectorAll('[data-widget="circle"]').forEach(mountCircle);
}
