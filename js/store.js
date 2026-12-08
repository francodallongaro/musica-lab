// Progreso guardado en localStorage.
const KEY = 'musica-lab-v1';
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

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
  state.lessons[id] = { best: Math.max(prev.best, score), stars: Math.max(prev.stars || 0, stars), plays: prev.plays + 1, last: today() };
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
  const data = { v: 1, xp: state.xp, lessons: state.lessons, streak: state.streak, history: state.history, gym: state.gym || {} };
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
