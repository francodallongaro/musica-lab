// Widgets interactivos para las lecciones. Se montan con <div data-widget="..." data-...>.
import { N, name, pcName, pc, IV, SCALES, CHORDS, scaleNotes, chordNotes, chordName, transpose, diatonic } from '../music.js';
import { playMidi, audioCtx } from '../audio.js';
import { fretboard, marksForPcs, keyboard, esc } from '../ui.js';
import { tab, chordShapes, chordDiagram, midiAt } from '../guitar.js';
import { LICKS, PROGS } from '../exercises.js';
import { mountCircle } from './circle.js';

const ROOTS = ['C', 'C#', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
const DEG = ['R', '♭2', '2', '♭3', '3', '4', '♭5', '5', '♭6', '6', '♭7', '7'];
const IVN = ['unísono', '2ª menor', '2ª mayor', '3ª menor', '3ª mayor', '4ª justa', 'tritono', '5ª justa', '6ª menor', '6ª mayor', '7ª menor', '7ª mayor'];
const IVUSE = ['la misma nota', 'tensión, suspenso', 'paso de escala', 'acorde menor', 'acorde mayor', 'cuerda vecina, mismo traste', 'blue note', 'power chord', 'sonido de cine', 'color dórico', 'la 7 del blues', 'la 7 de maj7'];
const degOf = (root) => (p) => DEG[(p - pc(root) + 12) % 12];
const btns = (list, cur, attr) => list.map(([v, label]) => `<button data-${attr}="${esc(v)}" class="${v === cur ? 'on' : ''}">${label}</button>`).join('');
const alive = (el) => el.isConnected;

// ---------- Explorador de escalas / acordes ----------
function explorer(el) {
  const mode = el.dataset.mode || 'scale';
  const types = (el.dataset.types || (mode === 'chord' ? 'maj,min' : 'major')).split(',');
  const roots = el.dataset.roots ? el.dataset.roots.split(',') : ROOTS;
  const view = el.dataset.view || 'both';
  const st = { root: el.dataset.root || roots[0], type: types[0], inv: 0 };
  const TBL = mode === 'chord' ? CHORDS : SCALES;
  const render = () => {
    const root = N(st.root);
    const notes = mode === 'chord' ? chordNotes(root, st.type) : scaleNotes(root, st.type);
    const title = mode === 'chord' ? chordName(root, st.type) : `${name(root)} ${TBL[st.type].name.toLowerCase()}`;
    const base = 60 + pc(root) - (pc(root) > 6 ? 12 : 0);
    let midis = TBL[st.type].iv.map((k) => base + IV[k][1]);
    if (mode === 'chord' && st.inv) midis = [...midis.slice(st.inv), ...midis.slice(0, st.inv).map((m) => m + 12)];
    if (mode === 'scale') midis.push(base + 12);
    const marks = Object.fromEntries(midis.map((m) => [m, { kind: m % 12 === pc(root) ? 'root' : 'tone', label: pcName(m % 12) }]));
    const kb = keyboard({ from: base - (base % 12), octaves: 2, marks, tap: true });
    const shapes = mode === 'chord' ? chordShapes(root, st.type) : [];
    el.dataset.play = midis.join(',');
    el.innerHTML = `<div class="wx">
      <div class="wx-row">${btns(roots.map((r) => [r, name(N(r))]), st.root, 'root')}</div>
      ${types.length > 1 ? `<div class="wx-row types">${btns(types.map((t) => [t, mode === 'chord' ? (TBL[t].sym ? `${TBL[t].sym}` : 'mayor') : TBL[t].name]), st.type, 'type')}</div>` : ''}
      ${mode === 'chord' && el.dataset.inversions ? `<div class="wx-row">${btns([[0, 'Fundamental'], [1, '1ª inversión'], [2, '2ª inversión']], st.inv, 'inv')}</div>` : ''}
      <div class="wx-out">
        <div class="wx-head"><h3>${esc(title)}${mode === 'chord' && st.inv ? ` / ${pcName(midis[0] % 12)}` : ''}</h3><button class="btn primary" data-act="play">▶ Escuchar</button>${el.dataset.drone ? '<button class="btn" data-act="drone">▶ Sobre bordón</button>' : ''}</div>
        <div class="wx-notes">${notes.map((n) => `<span><b>${name(n)}</b><small>${degOf(root)(pc(n))}</small></span>`).join('')}</div>
        ${view !== 'guitar' ? kb : ''}
        ${view !== 'piano' ? (shapes.length ? `<div class="diagrams">${shapes.map((f) => chordDiagram(f, title)).join('')}</div>` : '') + fretboard(marksForPcs(notes.map(pc), pc(root), degOf(root), { frets: mode === 'chord' ? 12 : 15 })) : ''}
      </div></div>`;
  };
  render();
  el.addEventListener('click', (e) => {
    const t = e.target.closest('button');
    if (!t || !el.contains(t)) return;
    if (t.dataset.root) { st.root = t.dataset.root; render(); playCur(); }
    else if (t.dataset.type) { st.type = t.dataset.type; render(); playCur(); }
    else if (t.hasAttribute('data-inv')) { st.inv = +t.dataset.inv; render(); playCur(); }
    else if (t.dataset.act === 'play') playCur();
    else if (t.dataset.act === 'drone') { const ms = el.dataset.play.split(',').map(Number); playMidi([ms[0] - 24, ms[0] - 17], { dur: ms.length * 0.4 + 1.5, vol: 0.15 }); ms.forEach((m, k) => playMidi(m, { when: 0.6 + k * 0.4, dur: 0.6 })); }
  });
  function playCur() {
    audioCtx();
    const ms = el.dataset.play.split(',').map(Number);
    if (mode === 'chord') { playMidi(ms, { dur: 1.6 }); ms.forEach((m, k) => playMidi(m, { when: 1.6 + k * 0.25, dur: 0.6 })); }
    else ms.forEach((m, k) => playMidi(m, { when: k * 0.32, dur: 0.55 }));
  }
}

// ---------- Calculadora de intervalos en el mástil ----------
function intervals(el) {
  const st = { root: 40, target: null, show: null };
  const render = () => {
    const marks = [];
    const tun = [64, 59, 55, 50, 45, 40];
    for (let s = 1; s <= 6; s++) for (let f = 0; f <= 12; f++) {
      const m = tun[s - 1] + f;
      if (m === st.root) marks.push({ s, f, label: 'R', kind: 'root' });
      else if (st.target != null && m === st.target) marks.push({ s, f, label: DEG[(m - st.root + 120) % 12], kind: 'tone' });
      else if (st.show != null && m - st.root === st.show) marks.push({ s, f, label: DEG[st.show % 12], kind: 'tone' });
    }
    const d = st.target != null ? st.target - st.root : st.show;
    const info = d == null ? '<p>Tocá una nota del mástil: la app te dice qué intervalo forma con la <b>R</b> (raíz). Tocá la R para moverla.</p>'
      : `<p class="wx-big">${d < 0 ? 'Bajando: ' : ''}${IVN[Math.abs(d) % 12]}${Math.abs(d) >= 12 ? ` + ${Math.floor(Math.abs(d) / 12)} octava${Math.abs(d) >= 24 ? 's' : ''}` : ''}</p><p>${Math.abs(d)} semitonos · ${pcName(st.root % 12)} → ${pcName((st.root + d + 120) % 12)} · <i>${IVUSE[Math.abs(d) % 12]}</i></p>`;
    el.innerHTML = `<div class="wx">
      <div class="wx-row">${IVN.slice(1).map((n, k) => `<button data-show="${k + 1}" class="${st.show === k + 1 ? 'on' : ''}">${n}</button>`).join('')}<button data-show="12" class="${st.show === 12 ? 'on' : ''}">octava</button></div>
      <div class="wx-out">${info}<div class="row"><button class="btn" data-act="root">Mover la raíz acá</button><span class="hint-txt">${st.target != null ? 'o tocá otra nota' : ''}</span></div>${fretboard(marks, { frets: 12, tap: true })}</div></div>`;
  };
  render();
  el.addEventListener('pointerdown', (e) => {
    const h = e.target.closest('[data-midi]');
    if (!h) return;
    const m = +h.dataset.midi;
    if (m === st.root) return;
    st.target = m; st.show = null; render();
    playMidi(st.root, { dur: 0.8 }); playMidi(m, { when: 0.6, dur: 0.8 }); playMidi([st.root, m], { when: 1.3, dur: 1.2 });
  });
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.show) { st.show = +b.dataset.show; st.target = null; render(); const t = st.root + st.show; playMidi(st.root, { dur: 0.8 }); playMidi(t, { when: 0.6, dur: 0.8 }); playMidi([st.root, t], { when: 1.3, dur: 1.2 }); }
    if (b.dataset.act === 'root' && st.target != null) { st.root = st.target; st.target = null; render(); playMidi(st.root, { dur: 0.8 }); }
  });
}

// ---------- Buscador de notas ----------
function notes(el) {
  const st = { p: 0 };
  const render = () => {
    const tun = [64, 59, 55, 50, 45, 40];
    const marks = [];
    for (let s = 1; s <= 6; s++) for (let f = 0; f <= 15; f++) if ((tun[s - 1] + f) % 12 === st.p) marks.push({ s, f, label: pcName(st.p), kind: 'root' });
    const km = { [48 + st.p]: { kind: 'root', label: pcName(st.p) }, [60 + st.p]: { kind: 'root', label: pcName(st.p) } };
    el.innerHTML = `<div class="wx"><div class="wx-row">${[...Array(12).keys()].map((p) => `<button data-p="${p}" class="${p === st.p ? 'on' : ''}">${pcName(p)}${[1, 3, 6, 8, 10].includes(p) ? `<small> / ${pcName(p, true)}</small>` : ''}</button>`).join('')}</div>
      <div class="wx-out"><p>Todas las <b>${pcName(st.p)}</b> del mástil (${marks.length} lugares) y del teclado:</p>${fretboard(marks, { frets: 15 })}${el.dataset.view === 'guitar' ? '' : keyboard({ from: 48, octaves: 2, marks: km, tap: true })}</div></div>`;
  };
  render();
  el.addEventListener('click', (e) => { const b = e.target.closest('[data-p]'); if (b) { st.p = +b.dataset.p; render(); playMidi([48 + st.p, 60 + st.p], { dur: 1 }); } });
}

// ---------- Reproductor de tablatura (licks / patrones) ----------
function tabPlayer(el) {
  const keys = (el.dataset.licks || Object.keys(LICKS).join(',')).split(',');
  const st = { k: keys[0], bpm: +(el.dataset.bpm || 70), swing: !!el.dataset.swing, loop: false, playing: false, idx: -1, timer: null };
  const ev = () => LICKS[st.k].tab.map(([s, f]) => ({ s, f, m: midiAt(s, f) }));
  const drawTab = () => { const e = ev(); const box = el.querySelector('.wx-tab'); if (box) box.innerHTML = tab(e, { labels: e.map((x) => pcName(x.m % 12)), active: st.idx }); };
  const render = () => {
    el.innerHTML = `<div class="wx">
      ${keys.length > 1 ? `<div class="wx-row">${btns(keys.map((k) => [k, LICKS[k].name]), st.k, 'k')}</div>` : ''}
      <div class="wx-out"><div class="wx-tab"></div>
      <div class="row"><button class="btn primary" data-act="play">${st.playing ? '■ Parar' : '▶ Tocar'}</button>
      <label class="wx-lbl">Tempo <input type="range" min="40" max="160" value="${st.bpm}" data-act="bpm"> <b>${st.bpm}</b></label>
      <label class="wx-chk"><input type="checkbox" data-act="swing" ${st.swing ? 'checked' : ''}> Swing</label>
      <label class="wx-chk"><input type="checkbox" data-act="loop" ${st.loop ? 'checked' : ''}> Repetir</label></div>
      ${LICKS[st.k].tip ? `<p class="hint-txt">${esc(LICKS[st.k].tip)}</p>` : ''}</div></div>`;
    drawTab();
  };
  const stop = () => { clearTimeout(st.timer); st.playing = false; st.idx = -1; render(); };
  const step = () => {
    if (!alive(el)) return;
    const e = ev();
    st.idx++;
    if (st.idx >= e.length) { if (st.loop) st.idx = 0; else return stop(); }
    playMidi(e[st.idx].m, { dur: 0.7 });
    drawTab();
    const eighth = 60 / st.bpm / 2;
    const d = st.swing ? (st.idx % 2 ? eighth * 0.67 : eighth * 1.33) : eighth;
    st.timer = setTimeout(step, d * 1000);
  };
  render();
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-k],[data-act="play"]');
    if (!b) return;
    if (b.dataset.k) { clearTimeout(st.timer); st.k = b.dataset.k; st.playing = false; st.idx = -1; render(); return; }
    audioCtx();
    if (st.playing) stop(); else { st.playing = true; st.idx = -1; render(); step(); }
  });
  el.addEventListener('input', (e) => {
    const a = e.target.dataset.act;
    if (a === 'bpm') { st.bpm = +e.target.value; e.target.nextElementSibling.textContent = st.bpm; }
    if (a === 'swing') st.swing = e.target.checked;
    if (a === 'loop') st.loop = e.target.checked;
  });
}

// ---------- Reproductor de progresiones ----------
function progPlayer(el) {
  const keys = (el.dataset.progs || 'pop').split(',');
  const inst = el.dataset.instrument || 'piano';
  const st = { k: keys[0], key: null, bpm: 80, loop: true, playing: false, idx: -1, timer: null };
  const P = () => PROGS[st.k];
  const keyList = () => (P().minor ? ['A', 'E', 'B', 'D', 'G', 'C', 'F'] : ['C', 'G', 'D', 'A', 'E', 'F', 'Bb', 'Eb']);
  const chords = () => {
    const key = N(st.key);
    return P().chords.map(([iv, q, bass]) => {
      const r = transpose(key, iv);
      const b = bass ? transpose(r, bass) : null;
      const base = 55 + ((pc(r) - 7 + 12) % 12);
      const mids = CHORDS[q].iv.map((k) => base + IV[k][1]);
      return { label: chordName(r, q) + (b ? '/' + name(b) : ''), root: r, q, mids, bass: 36 + ((b ? pc(b) : pc(r)) - 0 + 12) % 12 + (((b ? pc(b) : pc(r))) < 4 ? 12 : 0) };
    });
  };
  const visual = (c) => {
    if (!c) return '';
    if (inst === 'guitar') { const f = chordShapes(c.root, c.q)[0]; return `<div class="diagrams">${f ? chordDiagram(f, c.label) : ''}</div>`; }
    const marks = Object.fromEntries([[c.bass, { kind: 'root', label: pcName(c.bass % 12) }], ...c.mids.map((m) => [m, { kind: 'tone', label: pcName(m % 12) }])]);
    return keyboard({ from: 36, octaves: 4, marks, tap: false });
  };
  const render = () => {
    if (!st.key || !keyList().includes(st.key)) st.key = P().keys[0];
    const cs = chords();
    el.innerHTML = `<div class="wx">
      ${keys.length > 1 ? `<div class="wx-row">${btns(keys.map((k) => [k, PROGS[k].name]), st.k, 'k')}</div>` : ''}
      <div class="wx-row">Tonalidad: ${btns(keyList().map((k) => [k, name(N(k)) + (P().minor ? 'm' : '')]), st.key, 'key')}</div>
      <div class="wx-out">
        <div class="wx-chips">${cs.map((c, i) => `<span class="${i === st.idx ? 'cur' : ''}">${esc(c.label)}</span>`).join('')}</div>
        <div class="row"><button class="btn primary" data-act="play">${st.playing ? '■ Parar' : '▶ Tocar'}</button>
        <label class="wx-lbl">Tempo <input type="range" min="50" max="140" value="${st.bpm}" data-act="bpm"> <b>${st.bpm}</b></label>
        <label class="wx-chk"><input type="checkbox" data-act="loop" ${st.loop ? 'checked' : ''}> Repetir</label></div>
        <div class="wx-vis">${visual(cs[Math.max(0, st.idx)])}</div>
        ${P().tip ? `<p class="hint-txt">${esc(P().tip)}</p>` : ''}
      </div></div>`;
  };
  const stop = () => { clearTimeout(st.timer); st.playing = false; st.idx = -1; render(); };
  const step = () => {
    if (!alive(el)) return;
    const cs = chords();
    st.idx++;
    if (st.idx >= cs.length) { if (st.loop) st.idx = 0; else return stop(); }
    const c = cs[st.idx];
    const beat = 60 / st.bpm;
    playMidi(c.bass, { dur: beat * 4, vol: 0.2 });
    for (let b = 0; b < 4; b++) playMidi(c.mids, { when: b * beat, dur: beat * 0.95, vol: b ? 0.14 : 0.2 });
    el.querySelectorAll('.wx-chips span').forEach((s, i) => s.classList.toggle('cur', i === st.idx));
    const v = el.querySelector('.wx-vis'); if (v) v.innerHTML = visual(c);
    st.timer = setTimeout(step, beat * 4000);
  };
  render();
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || !el.contains(b)) return;
    if (b.dataset.k) { clearTimeout(st.timer); st.k = b.dataset.k; st.key = null; st.playing = false; st.idx = -1; render(); }
    else if (b.dataset.key) { st.key = b.dataset.key; if (!st.playing) { st.idx = -1; render(); const c = chords()[0]; playMidi([c.bass, ...c.mids], { dur: 1.2 }); } else render(); }
    else if (b.dataset.act === 'play') { audioCtx(); if (st.playing) stop(); else { st.playing = true; st.idx = -1; render(); step(); } }
  });
  el.addEventListener('input', (e) => {
    if (e.target.dataset.act === 'bpm') { st.bpm = +e.target.value; e.target.nextElementSibling.textContent = st.bpm; }
    if (e.target.dataset.act === 'loop') st.loop = e.target.checked;
  });
}

// ---------- Armonía de una tonalidad (con séptimas) ----------
function harmony(el) {
  const st = { key: 'C', sev: false };
  const FN = ['T', 'SD', 'T', 'SD', 'D', 'T', 'D'];
  const render = () => {
    const ch = diatonic(N(st.key), 'major', st.sev);
    el.innerHTML = `<div class="wx"><div class="wx-row">${btns(['C', 'G', 'D', 'A', 'E', 'F', 'Bb', 'Eb'].map((k) => [k, name(N(k))]), st.key, 'key')}<label class="wx-chk"><input type="checkbox" data-act="sev" ${st.sev ? 'checked' : ''}> Con séptimas</label></div>
      <div class="wx-out"><div class="cq-chords">${ch.map((c, i) => `<button class="cq-chord fn-${FN[i]}" data-ch="${i}"><small>${c.roman} · ${FN[i]}</small>${chordName(c.root, c.q)}</button>`).join('')}</div>
      <p class="hint-txt">T = tónica (reposo) · SD = subdominante (movimiento) · D = dominante (tensión). Tocá los acordes en distinto orden y escuchá cómo D «quiere» volver a T.</p></div></div>`;
  };
  render();
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.key) { st.key = b.dataset.key; render(); }
    if (b.dataset.ch) { const c = diatonic(N(st.key), 'major', st.sev)[+b.dataset.ch]; const base = 55 + ((pc(c.root) - 7 + 12) % 12); const ms = CHORDS[c.q].iv.map((k) => base + IV[k][1]); playMidi([base - 12, ...ms], { dur: 1.6 }); }
  });
  el.addEventListener('input', (e) => { if (e.target.dataset.act === 'sev') { st.sev = e.target.checked; render(); } });
}


// ---------- Composición: acordes de una tonalidad (con colores prestados) ----------
const KEYS_C = ['C', 'G', 'D', 'A', 'E', 'F'];
const chordMids = (r, q) => { const base = 55 + ((pc(r) - 7 + 12) % 12); return CHORDS[q].iv.map((k) => base + IV[k][1]); };
function palette(key, colors) {
  const k = N(key);
  const dia = diatonic(k, 'major', false).filter((c) => c.q !== 'dim').map((c) => ({ root: c.root, q: c.q, roman: c.roman }));
  if (!colors) return dia;
  return [...dia,
    { root: transpose(k, 'P4'), q: 'min', roman: 'iv', color: 1 },
    { root: transpose(k, 'm7'), q: 'maj', roman: '♭VII', color: 1 },
    { root: transpose(k, 'm6'), q: 'maj', roman: '♭VI', color: 1 },
    { root: transpose(k, 'M3'), q: 'dom7', roman: 'V/vi', color: 1 },
    { root: transpose(k, 'M6'), q: 'dom7', roman: 'V/ii', color: 1 },
  ];
}

// Constructor de progresiones: elegís acordes y los loopeás.
function builder(el) {
  const colors = el.dataset.colors === '1';
  const st = { key: 'C', seq: [0, 4, 5, 3], bpm: 84, playing: false, idx: -1, timer: null };
  const pal = () => palette(st.key, colors);
  const lab = (c) => chordName(c.root, c.q);
  const render = () => {
    const P = pal();
    el.innerHTML = `<div class="wx">
      <div class="wx-row">Tonalidad: ${btns(KEYS_C.map((k) => [k, name(N(k))]), st.key, 'key')}</div>
      <div class="wx-out">
        <p class="hint-txt">Tocá un acorde para sumarlo (máx. 8). Tocá uno de la progresión para sacarlo.</p>
        <div class="cq-chords">${P.map((c, i) => `<button class="cq-chord ${c.color ? 'fn-color' : ''}" data-add="${i}"><small>${c.roman}</small>${lab(c)}</button>`).join('')}</div>
        <div class="seq-slots">${st.seq.length ? st.seq.map((i, j) => `<button data-del="${j}" class="${j === st.idx ? 'cur' : ''}"><small>${P[i].roman}</small>${lab(P[i])}</button>`).join('') : '<em>Vacía: sumá acordes</em>'}</div>
        <div class="row"><button class="btn primary" data-act="play">${st.playing ? '■ Parar' : '▶ Loop'}</button>
          <button class="btn" data-act="clear">Borrar</button>
          <label class="wx-lbl">Tempo <input type="range" min="50" max="140" value="${st.bpm}" data-act="bpm"> <b>${st.bpm}</b></label></div>
      </div></div>`;
  };
  const stop = () => { clearTimeout(st.timer); st.playing = false; st.idx = -1; render(); };
  const step = () => {
    if (!alive(el) || !st.playing) return;
    if (!st.seq.length) return stop();
    st.idx = (st.idx + 1) % st.seq.length;
    const c = pal()[st.seq[st.idx]]; const beat = 60 / st.bpm; const m = chordMids(c.root, c.q);
    playMidi(36 + ((pc(c.root) + 12 - 0) % 12) + (pc(c.root) < 4 ? 12 : 0), { dur: beat * 4, vol: 0.2 });
    for (let b = 0; b < 4; b++) playMidi(m, { when: b * beat, dur: beat * 0.95, vol: b ? 0.13 : 0.19 });
    el.querySelectorAll('.seq-slots button').forEach((x, j) => x.classList.toggle('cur', j === st.idx));
    st.timer = setTimeout(step, beat * 4000);
  };
  render();
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || !el.contains(b)) return;
    if (b.dataset.key) { st.key = b.dataset.key; render(); }
    else if (b.dataset.add) { const c = pal()[+b.dataset.add]; playMidi([36 + pc(c.root) + (pc(c.root) < 4 ? 12 : 0), ...chordMids(c.root, c.q)], { dur: 1.3 }); if (st.seq.length < 8) { st.seq.push(+b.dataset.add); render(); } }
    else if (b.dataset.del) { st.seq.splice(+b.dataset.del, 1); if (st.idx >= st.seq.length) st.idx = -1; render(); }
    else if (b.dataset.act === 'clear') { st.seq = []; stop(); }
    else if (b.dataset.act === 'play') { audioCtx(); if (st.playing) stop(); else { st.playing = true; st.idx = -1; render(); step(); } }
  });
  el.addEventListener('input', (e) => { if (e.target.dataset.act === 'bpm') { st.bpm = +e.target.value; e.target.nextElementSibling.textContent = st.bpm; } });
}

// Secuenciador de melodía: 16 pasos (4 por acorde) sobre la escala, con las notas del acorde marcadas.
const MEL_PROGS = { pop: [0, 4, 5, 3], vi: [5, 3, 0, 4], cad: [0, 3, 4, 0], triste: [5, 1, 4, 5] };
function melody(el) {
  const st = { key: el.dataset.key || 'C', prog: el.dataset.prog || 'pop', grid: Array(16).fill(-1), bpm: 92, playing: false, pos: -1, timer: null };
  const k = () => N(st.key);
  const scale = () => { const sc = scaleNotes(k(), 'major'); const r = 60 + ((pc(k()) + 12) % 12 > 5 ? pc(k()) - 12 : pc(k())); const st8 = sc.map((n) => r + ((pc(n) - pc(k()) + 12) % 12)); return [...st8, r + 12]; };
  const chords = () => { const d = diatonic(k(), 'major'); return MEL_PROGS[st.prog].map((i) => d[i]); };
  const render = () => {
    const sc = scale(); const cs = chords();
    const rows = sc.map((m, ri) => ri).reverse();
    el.innerHTML = `<div class="wx">
      <div class="wx-row">Tonalidad: ${btns(['C', 'G', 'D', 'F', 'A'].map((x) => [x, name(N(x))]), st.key, 'key')}</div>
      <div class="wx-row">Acordes: ${btns(Object.keys(MEL_PROGS).map((p) => [p, MEL_PROGS[p].map((i) => diatonic(k(), 'major')[i].roman).join('–')]), st.prog, 'prog')}</div>
      <div class="wx-out">
        <div class="mel-grid" style="--cols:16">
          <div class="mel-head">${cs.map((c) => `<span>${chordName(c.root, c.q)}</span>`).join('')}</div>
          ${rows.map((ri) => { const m = sc[ri]; return `<div class="mel-row"><b>${pcName(m % 12)}</b>${Array.from({ length: 16 }, (_, s) => { const c = cs[s >> 2]; const ct = c.notes.some((n) => pc(n) === m % 12); return `<button data-cell="${s}:${ri}" class="${st.grid[s] === ri ? 'on' : ''} ${ct ? 'ct' : ''} ${s % 4 === 0 ? 'bl' : ''} ${s === st.pos ? 'now' : ''}"></button>`; }).join('')}</div>`; }).join('')}
        </div>
        <p class="hint-txt">Celdas resaltadas = notas del acorde que suena (las más seguras en los tiempos 1 y 3). Una nota por paso.</p>
        <div class="row"><button class="btn primary" data-act="play">${st.playing ? '■ Parar' : '▶ Loop'}</button>
          <button class="btn" data-act="clear">Borrar</button><button class="btn" data-act="rand">Idea al azar</button>
          <label class="wx-lbl">Tempo <input type="range" min="60" max="140" value="${st.bpm}" data-act="bpm"> <b>${st.bpm}</b></label></div>
      </div></div>`;
  };
  const stop = () => { clearTimeout(st.timer); st.playing = false; st.pos = -1; render(); };
  const tick = () => {
    if (!alive(el) || !st.playing) return;
    st.pos = (st.pos + 1) % 16;
    const beat = 60 / st.bpm; const sc = scale();
    if (st.pos % 4 === 0) { const c = chords()[st.pos >> 2]; const m = chordMids(c.root, c.q).map((x) => x - 12); playMidi(m, { dur: beat * 4, vol: 0.09 }); playMidi(36 + pc(c.root) + (pc(c.root) < 4 ? 12 : 0), { dur: beat * 4, vol: 0.16 }); }
    if (st.grid[st.pos] >= 0) playMidi(sc[st.grid[st.pos]] + 12, { dur: beat * 0.9, vol: 0.24 });
    el.querySelectorAll('.mel-row button').forEach((b) => b.classList.toggle('now', +b.dataset.cell.split(':')[0] === st.pos));
    st.timer = setTimeout(tick, beat * 1000);
  };
  const randomIdea = () => {
    const sc = scale(); const cs = chords(); let cur = 2;
    st.grid = Array.from({ length: 16 }, (_, s) => {
      const c = cs[s >> 2]; const cts = sc.map((m, i) => i).filter((i) => c.notes.some((n) => pc(n) === sc[i] % 12));
      if (s % 2 === 1 && Math.random() < 0.45) return -1;
      if (s % 4 === 0 || s === 15) { cur = cts.reduce((a, b) => (Math.abs(b - cur) < Math.abs(a - cur) ? b : a)); return s === 15 ? (sc.length - 1 === cur ? cur : 0) : cur; }
      cur = Math.max(0, Math.min(7, cur + (Math.random() < 0.5 ? -1 : 1))); return cur;
    });
  };
  render();
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || !el.contains(b)) return;
    if (b.dataset.cell) { const [s, r] = b.dataset.cell.split(':').map(Number); st.grid[s] = st.grid[s] === r ? -1 : r; if (st.grid[s] >= 0) playMidi(scale()[r] + 12, { dur: 0.5 }); render(); }
    else if (b.dataset.key) { st.key = b.dataset.key; render(); }
    else if (b.dataset.prog) { st.prog = b.dataset.prog; render(); }
    else if (b.dataset.act === 'clear') { st.grid.fill(-1); render(); }
    else if (b.dataset.act === 'rand') { randomIdea(); render(); }
    else if (b.dataset.act === 'play') { audioCtx(); if (st.playing) stop(); else { st.playing = true; st.pos = -1; render(); tick(); } }
  });
  el.addEventListener('input', (e) => { if (e.target.dataset.act === 'bpm') { st.bpm = +e.target.value; e.target.nextElementSibling.textContent = st.bpm; } });
}

const W = { builder, melody, explorer, intervals, notes, tab: tabPlayer, prog: progPlayer, harmony, circle: mountCircle };
export function mountWidgets(root) {
  root.querySelectorAll('[data-widget]').forEach((el) => { const f = W[el.dataset.widget]; if (f) f(el); });
}
