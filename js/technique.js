// Técnica con micrófono: bends afinados, vibrato y ritmo (tiempo de ataque).
import { pcName } from './music.js';
import { audioCtx, mic, playMidi } from './audio.js';
import { esc } from './ui.js';
import { state, save, markDaily } from './store.js';

const TUN = [64, 59, 55, 50, 45, 40];
const BENDS = [[3, 7, 2], [2, 8, 2], [2, 10, 2], [3, 9, 2], [1, 8, 2], [2, 8, 1], [3, 7, 1], [1, 10, 2], [3, 14, 2], [2, 15, 2], [2, 12, 2], [3, 5, 1]];
const STR = ['', '1ª', '2ª', '3ª', '4ª', '5ª', '6ª'];
const TOOLS = { bends: 'Bends afinados', vibrato: 'Vibrato', ritmo: 'Ritmo' };

export function techniqueView(view, preset = {}) {
  state.tech = state.tech || {};
  let tool = TOOLS[preset.tool] ? preset.tool : 'bends';
  let off = null, timers = [], t0 = Date.now();
  const clear = () => { off?.(); off = null; timers.forEach(clearTimeout); timers = []; };
  const ensureMic = async () => { if (!mic.running) await mic.start(state.settings.deviceId || undefined); mic.fast = true; };
  const shell = (body) => {
    view.innerHTML = `<section class="band tech">
      <a class="back" href="#gimnasio">← Practicar</a>
      <h1>Técnica</h1>
      <p class="lead">Con el micrófono (o la placa) la app te mide la afinación de los bends, cómo es tu vibrato y qué tan a tiempo tocás.</p>
      <div class="segmented tech-tabs">${Object.entries(TOOLS).map(([k, v]) => `<button data-tool="${k}" class="${k === tool ? 'on' : ''}">${v}</button>`).join('')}</div>
      <div class="card tech-card">${body}</div>
    </section>`;
    view.querySelectorAll('[data-tool]').forEach((b) => (b.onclick = () => { clear(); tool = b.dataset.tool; history.replaceState(null, '', '#tecnica-' + tool); open(); }));
  };
  const micBtn = () => (mic.running ? '' : '<button class="btn primary" id="micOn">Activar micrófono</button>');
  const bindMic = (then) => { const b = view.querySelector('#micOn'); if (b) b.onclick = async () => { try { await ensureMic(); then(); } catch (e) { b.textContent = 'No pude abrir el micrófono'; } }; };

  // ---------- Bends ----------
  const bends = () => {
    let k = Math.floor(Math.random() * BENDS.length), hold = 0, okCount = 0, tries = 0, done = false;
    const draw = () => {
      const [s, f, st] = BENDS[k]; const base = TUN[s - 1] + f, tgt = base + st;
      shell(`<div class="screen">
          <div class="cont-top"><span class="eyebrow">Bend ${st === 2 ? 'de un tono' : 'de medio tono'}</span><span class="eyebrow">${okCount}/${tries} afinados</span></div>
          <h2 class="q-prompt">Cuerda ${STR[s]} · traste ${f} (${pcName(base)}) → subí hasta <b>${pcName(tgt)}</b></h2>
          <div class="bend-meter" id="bm"><i class="bm-base" style="left:${pos(0, st)}%"></i><i class="bm-tgt" style="left:${pos(st * 100, st)}%"></i><i class="bm-needle" id="needle" style="left:${pos(0, st)}%"></i></div>
          <div class="cont-top"><span class="eyebrow">${pcName(base)}</span><span class="eyebrow" id="bRead">Tocá la nota y empujá la cuerda</span><span class="eyebrow">${pcName(tgt)}</span></div>
        </div>
        <div class="row">${micBtn()}<button class="btn" id="hearT">▶ Nota objetivo</button><button class="btn" id="hearB">▶ Bend de ejemplo</button><button class="btn ghost" id="nextB">Otro bend →</button></div>
        <p class="hint-txt">Primero tocá la nota objetivo (${pcName(tgt)}) en el traste ${f + st} para tenerla en el oído. Empujá con 2 o 3 dedos juntos. Afinado = a menos de 15 cents durante medio segundo.</p>`);
      bindMic(draw);
      view.querySelector('#hearT').onclick = () => playMidi(tgt, { dur: 1.4 });
      view.querySelector('#hearB').onclick = () => { playMidi(base, { dur: 0.4 }); playMidi(tgt, { when: 0.35, dur: 1.2 }); };
      view.querySelector('#nextB').onclick = () => { k = (k + 1 + Math.floor(Math.random() * (BENDS.length - 1))) % BENDS.length; done = false; hold = 0; draw(); };
      off?.(); hold = 0; done = false;
      let started = false;
      off = mic.on((ev) => {
        if (ev.type !== 'pitch' || !ev.pitch) return;
        const c = (ev.pitch.midi - base) * 100; if (c < -60 || c > st * 100 + 120) return;
        started = true;
        const n = view.querySelector('#needle'), r = view.querySelector('#bRead'); if (!n) return;
        n.style.left = pos(c, st) + '%';
        const d = Math.round(c - st * 100);
        n.classList.toggle('ok', Math.abs(d) <= 15);
        if (done) return;
        r.textContent = Math.abs(d) <= 15 ? '¡Ahí! Sostené…' : d < 0 ? `Te faltan ${-d} cents` : `Te pasaste ${d} cents`;
        if (Math.abs(d) <= 15) { hold += 1; if (hold >= 15) { done = true; okCount++; tries++; r.textContent = '✓ Bend afinado'; state.tech.bends = (state.tech.bends || 0) + 1; save(); } }
        else if (hold > 0 && Math.abs(d) > 40) { hold = 0; }
      });
      // si toca y suelta sin llegar, cuenta como intento
      const offS = mic.on((ev) => { if (ev.type === 'silence' && started && !done) { tries++; started = false; const t = view.querySelector('.cont-top .eyebrow:last-child'); if (t) t.textContent = `${okCount}/${tries} afinados`; } });
      const prev = off; off = () => { prev(); offS(); };
    };
    const pos = (c, st) => Math.max(0, Math.min(100, ((c + 50) / (st * 100 + 100)) * 100));
    draw();
  };

  // ---------- Vibrato ----------
  const vibrato = () => {
    clear();
    const STY = [['B.B. King', 'ancho y rápido: 60–100 cents a 5–7 Hz'], ['Clapton', 'medio: 30–60 cents a 5–6 Hz'], ['Gilmour', 'ancho y lento: 50–90 cents a 4–5 Hz']];
    shell(`<div class="screen">
        <div class="cont-top"><span class="eyebrow">Vibrato</span><span class="eyebrow" id="vNote">–</span></div>
        <svg class="vib-trace" viewBox="0 0 400 120" preserveAspectRatio="none"><line x1="0" y1="60" x2="400" y2="60" class="vb-mid"/><polyline id="vLine" points=""/></svg>
        <div class="vib-read"><div><b id="vW">–</b><small>ancho (cents)</small></div><div><b id="vR">–</b><small>velocidad (Hz)</small></div><div><b id="vE">–</b><small>parejo</small></div></div>
      </div>
      <div class="row">${micBtn()}</div>
      <p class="hint-txt">Tocá una nota larga (mejor en la 2ª o 3ª cuerda, traste 7–12) y hacé vibrato empujando la cuerda. Referencias: ${STY.map(([a, b]) => `<b>${a}</b> ${b}`).join(' · ')}.</p>`);
    bindMic(vibrato);
    const buf = []; let last = 0;
    off = mic.on((ev) => {
      if (ev.type !== 'pitch') return;
      const now = performance.now();
      if (!ev.pitch) { if (now - last > 400) buf.length = 0; return; }
      last = now;
      buf.push([now, ev.pitch.midi * 100]); while (buf.length && now - buf[0][0] > 2500) buf.shift();
      if (buf.length < 20) return;
      const xs = buf.map((b) => b[1]); const mean = xs.reduce((a, b) => a + b, 0) / xs.length;
      const sm = xs.map((x, i) => (xs[i - 1] ?? x) * 0.25 + x * 0.5 + (xs[i + 1] ?? x) * 0.25 - mean);
      const sorted = [...sm].sort((a, b) => a - b); const width = Math.round(sorted[Math.floor(sorted.length * 0.92)] - sorted[Math.floor(sorted.length * 0.08)]);
      const cross = []; for (let i = 1; i < sm.length; i++) if (sm[i - 1] < 0 && sm[i] >= 0) cross.push(buf[i][0]);
      const per = cross.slice(1).map((t, i) => t - cross[i]); const avg = per.length ? per.reduce((a, b) => a + b, 0) / per.length : 0;
      const rate = avg ? (1000 / avg).toFixed(1) : '–';
      const sd = per.length > 1 ? Math.sqrt(per.reduce((a, p) => a + (p - avg) ** 2, 0) / per.length) / avg : 1;
      const $ = (q) => view.querySelector(q); if (!$('#vLine')) return;
      const t0 = buf[0][0];
      $('#vLine').setAttribute('points', buf.map(([t], i) => `${((t - t0) / 2500) * 400},${60 - Math.max(-58, Math.min(58, sm[i] * 0.6))}`).join(' '));
      $('#vNote').textContent = pcName(Math.round(mean / 100));
      $('#vW').textContent = width > 8 ? width : '–'; $('#vR').textContent = width > 8 ? rate : '–'; $('#vE').textContent = width > 8 && per.length > 1 ? `${Math.max(0, Math.round((1 - sd) * 100))}%` : '–';
    });
  };

  // ---------- Ritmo ----------
  const ritmo = () => {
    const SUB = { q: ['Negras', [0]], e: ['Corcheas', [0, 0.5]], t: ['Tresillos', [0, 1 / 3, 2 / 3]], o: ['Contratiempo', [0.5]] };
    let sub = state.tech.rSub || 'e', bpm = state.tech.rBpm || 80, run = null;
    const draw = (res) => {
      shell(`<div class="screen">
          <div class="cont-top"><span class="eyebrow">Ritmo · ${SUB[sub][0]} · ${bpm} bpm</span><span class="eyebrow" id="rState">${run ? 'Tocá' : 'Listo'}</span></div>
          <svg class="rit-plot" viewBox="-100 0 200 40" id="rPlot"><line x1="0" y1="0" x2="0" y2="40" class="vb-mid"/><line x1="-30" y1="20" x2="30" y2="20" class="rp-ok"/>${res ? res.offs.map((o) => `<circle cx="${Math.max(-98, Math.min(98, o))}" cy="${10 + Math.random() * 20}" r="2.2" class="${Math.abs(o) <= 30 ? 'ok' : ''}"/>`).join('') : ''}</svg>
          <div class="cont-top"><span class="eyebrow">← adelantado</span><span class="eyebrow">a tiempo</span><span class="eyebrow">atrasado →</span></div>
          ${res ? `<div class="vib-read"><div><b>${res.hit}%</b><small>a tiempo (±30 ms)</small></div><div><b>${res.mean > 0 ? '+' : ''}${res.mean} ms</b><small>${res.mean > 8 ? 'tendés a atrasarte' : res.mean < -8 ? 'tendés a apurarte' : 'centrado'}</small></div><div><b>${res.sd} ms</b><small>dispersión</small></div></div>` : ''}
        </div>
        <div class="segmented">${Object.entries(SUB).map(([k, [n]]) => `<button data-sub="${k}" class="${k === sub ? 'on' : ''}">${n}</button>`).join('')}</div>
        <div class="row"><button class="btn primary" id="rGo">${run ? '■ Parar' : '▶ Empezar (1 compás de cuenta + 4)'}</button>
          <label class="wx-lbl">Tempo <input type="range" id="rBpm" min="50" max="160" value="${bpm}"> <b id="rBpmV">${bpm}</b></label>${micBtn()}</div>
        <button class="rit-pad" id="rPad">Tocá acá en cada ${sub === 'q' ? 'negra' : sub === 'o' ? 'contratiempo' : 'subdivisión'}<small>o tocá la guitarra con el micrófono activo</small></button>
        <p class="hint-txt">Lo importante es la dispersión: si es chica, sos parejo. Un corrimiento fijo puede ser la latencia del iPad y los auriculares Bluetooth (usá cable).</p>`);
      bindMic(() => draw(res));
      const $ = (q) => view.querySelector(q);
      view.querySelectorAll('[data-sub]').forEach((b) => (b.onclick = () => { if (run) return; sub = b.dataset.sub; state.tech.rSub = sub; save(); draw(); }));
      $('#rBpm').oninput = (e) => { bpm = +e.target.value; $('#rBpmV').textContent = bpm; state.tech.rBpm = bpm; };
      $('#rGo').onclick = () => { if (run) { clear(); run = null; return draw(); } start(); };
      $('#rPad').onpointerdown = (e) => { e.preventDefault(); tap(audioCtx().currentTime); };
    };
    let grid = [], taps = [], startAt = 0, endAt = 0;
    const tap = (t) => {
      if (!run || t < startAt - 0.15 || t > endAt + 0.15) return;
      taps.push(t);
      const near = grid.reduce((a, g) => (Math.abs(g - t) < Math.abs(a - t) ? g : a), grid[0]);
      const o = Math.round((t - near) * 1000);
      const p = view.querySelector('#rPlot'); if (p) p.insertAdjacentHTML('beforeend', `<circle cx="${Math.max(-98, Math.min(98, o))}" cy="${10 + Math.random() * 20}" r="2.2" class="${Math.abs(o) <= 30 ? 'ok' : ''}"/>`);
    };
    const start = () => {
      const c = audioCtx(); const beat = 60 / bpm; const t1 = c.currentTime + 0.2;
      const click = (t, hi) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = hi ? 1500 : 1000; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(hi ? 0.35 : 0.2, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05); o.connect(g).connect(c.destination); o.start(t); o.stop(t + 0.06); };
      for (let b = 0; b < 20; b++) click(t1 + b * beat, b % 4 === 0);
      startAt = t1 + 4 * beat; endAt = t1 + 20 * beat - beat * 0.5;
      grid = []; for (let b = 4; b < 20; b++) SUB[sub][1].forEach((x) => grid.push(t1 + (b + x) * beat));
      taps = []; run = true; draw();
      const offN = mic.on((ev) => { if (ev.type === 'note') tap(audioCtx().currentTime - 0.045); });
      off = offN;
      timers.push(setTimeout(() => { const st = view.querySelector('#rState'); if (st) st.textContent = '¡Ahora!'; }, (startAt - c.currentTime) * 1000));
      timers.push(setTimeout(() => {
        clear(); run = null;
        const offs = taps.map((t) => { const near = grid.reduce((a, g) => (Math.abs(g - t) < Math.abs(a - t) ? g : a), grid[0]); return Math.round((t - near) * 1000); });
        if (!offs.length) return draw();
        const mean = Math.round(offs.reduce((a, b) => a + b, 0) / offs.length);
        const sd = Math.round(Math.sqrt(offs.reduce((a, o) => a + (o - mean) ** 2, 0) / offs.length));
        const hit = Math.round((offs.filter((o) => Math.abs(o) <= 30).length / grid.length) * 100);
        state.tech.ritmo = Math.max(state.tech.ritmo || 0, hit); save();
        draw({ offs, mean, sd, hit });
      }, (endAt - c.currentTime + 0.4) * 1000));
    };
    draw();
  };

  const open = () => ({ bends, vibrato, ritmo })[tool]();
  open();
  return () => { clear(); mic.fast = false; markDaily('play', (Date.now() - t0) / 1000 / 2); };
}
