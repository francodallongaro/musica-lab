// Progreso guardado en localStorage.
const KEY = 'musica-lab-v1';
export const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

const DEFAULT = { xp: 0, lessons: {}, streak: { last: null, count: 0 }, history: [], settings: { notation: 'us', a4: 440, gate: 0.008, deviceId: '', tuning: 'standard' } };

export const state = (() => {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) return { ...DEFAULT, ...s, settings: { ...DEFAULT.settings, ...s.settings } }; } catch {}
  return structuredClone(DEFAULT);
})();

export function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} }

export const level = () => Math.floor(Math.sqrt(state.xp / 60)) + 1;
export const levelRange = () => { const l = level(); return [60 * (l - 1) ** 2, 60 * l ** 2]; };
export const RANKS = ['Principiante', 'Aprendiz', 'Músico de cuarto', 'Sesionista', 'Solista', 'Maestro', 'Virtuoso'];
export const rank = () => RANKS[Math.min(RANKS.length - 1, Math.floor((level() - 1) / 3))];

export function touchStreak() {
  const t = today();
  if (state.streak.last === t) return;
  const y = new Date(); y.setDate(y.getDate() - 1);
  const ys = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, '0')}-${String(y.getDate()).padStart(2, '0')}`;
  state.streak.count = state.streak.last === ys ? state.streak.count + 1 : 1;
  state.streak.last = t;
}

// Registrar resultado de una lección (score 0..1)
export function recordLesson(id, score, xpGain) {
  const prev = state.lessons[id] || { best: 0, plays: 0 };
  const stars = score >= 0.95 ? 3 : score >= 0.8 ? 2 : score >= 0.5 ? 1 : 0;
  const box = score >= 0.8 ? Math.min((prev.box ?? -1) + 1, SRS_DAYS.length - 1) : 0;
  state.lessons[id] = { best: Math.max(prev.best, score), stars: Math.max(prev.stars || 0, stars), plays: prev.plays + 1, last: today(), box, due: addDays(score >= 0.8 ? SRS_DAYS[box] : 1) };
  markDaily('lesson');
  state.xp += xpGain;
  touchStreak();
  state.history.unshift({ id, score: Math.round(score * 100), date: today() });
  state.history = state.history.slice(0, 50);
  save();
  return stars;
}

export function resetAll() { localStorage.removeItem(KEY); location.reload(); }

// ---------- Sincronización por código (copiar / pegar entre apps) ----------
export function exportCode() {
  const data = { v: 1, xp: state.xp, lessons: state.lessons, streak: state.streak, history: state.history, gym: state.gym || {}, srs: state.srs || {} };
  return 'ML1:' + btoa(unescape(encodeURIComponent(JSON.stringify(data))));
}
export function importCode(code) {
  const raw = String(code || '').trim().replace(/\s+/g, '');
  if (!raw.startsWith('ML1:')) throw new Error('El código tiene que empezar con ML1:');
  const d = JSON.parse(decodeURIComponent(escape(atob(raw.slice(4)))));
  state.xp = Math.max(state.xp, +d.xp || 0);
  for (const [id, l] of Object.entries(d.lessons || {})) {
    const a = state.lessons[id];
    state.lessons[id] = a ? { best: Math.max(a.best, l.best || 0), stars: Math.max(a.stars || 0, l.stars || 0), plays: Math.max(a.plays || 0, l.plays || 0), last: (a.last || '') > (l.last || '') ? a.last : l.last } : l;
  }
  state.gym = state.gym || {};
  for (const [k, g] of Object.entries(d.gym || {})) { const a = state.gym[k]; state.gym[k] = a ? { best: Math.max(a.best, g.best || 0), plays: Math.max(a.plays, g.plays || 0) } : g; }
  state.srs = state.srs || {};
  for (const [k, g] of Object.entries(d.srs || {})) { const a = state.srs[k]; if (!a || (g.last || '') > (a.last || '')) state.srs[k] = g; }
  if (d.streak && (d.streak.last || '') > (state.streak.last || '')) state.streak = d.streak;
  else if (d.streak && d.streak.last === state.streak.last) state.streak.count = Math.max(state.streak.count, d.streak.count);
  const seen = new Set();
  state.history = [...(d.history || []), ...state.history]
    .filter((h) => { const k = `${h.id}|${h.date}|${h.score}`; if (seen.has(k)) return false; seen.add(k); return true; })
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
    .slice(0, 50);
  save();
  return Object.keys(d.lessons || {}).length;
}

// ---------- Repaso espaciado (cajas de Leitner) y plan del día ----------
export const SRS_DAYS = [1, 2, 4, 7, 15, 30];
export const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
// Resultado de un tema del gimnasio (clave "ejercicio:nivel"), ok/n preguntas bien.
export function srsUpdate(key, ok, n) {
  state.srs = state.srs || {};
  const prev = state.srs[key] || { box: -1, miss: 0 };
  const pct = n ? ok / n : 0;
  const miss = Math.max(0, (prev.miss || 0) + (n - ok) - ok);
  const box = pct >= 0.8 ? Math.min(prev.box + 1, SRS_DAYS.length - 1) : 0;
  state.srs[key] = { box, miss, due: pct >= 0.8 && !miss ? addDays(SRS_DAYS[box]) : today(), last: today() };
}
export const dueDrills = () => Object.entries(state.srs || {}).filter(([, v]) => v.due <= today()).sort((a, b) => (b[1].miss || 0) - (a[1].miss || 0) || a[1].due.localeCompare(b[1].due));
export const dueLessons = () => Object.entries(state.lessons).filter(([, v]) => v.due && v.due <= today() && v.last !== today()).sort((a, b) => (a[1].best || 0) - (b[1].best || 0));
export function daily() { if (!state.daily || state.daily.date !== today()) state.daily = { date: today(), review: false, lesson: false, play: 0 }; return state.daily; }
export function markDaily(step, secs) { const d = daily(); if (step === 'play') d.play = (d.play || 0) + (secs || 0); else d[step] = true; save(); }
