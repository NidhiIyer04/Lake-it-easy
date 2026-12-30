/* ---------- reading the data ---------- */
const set = () => S.settings.main || {},
  day = (k) => S.days[k] || {},
  vals = (o, f) =>
    Object.entries(o)
      .map(([i, v]) => ({ id: i, ...v }))
      .sort(f);
const habits = () =>
    vals(S.habits, (a, b) => (a.order || 0) - (b.order || 0)).filter((h) => !h.gone),
  goals = () => vals(S.goals, (a, b) => (a.order || 0) - (b.order || 0));
const val = (h, k) => day(k).h?.[h.id] || 0;
const any = (k) => {
  const d = S.days[k];
  return !!d && (!!d.mood || !!d.note?.trim() || Object.values(d.h || {}).some((v) => v > 0));
};
const state = (k) => (any(k) ? 'lit' : day(k).energy === 'rest' ? 'rest' : 'blank');
/* Counting every day is only worth doing again after something was saved or loaded. */
let counted = {},
  countedAt = -1;
const count = (name, f) => {
  if (countedAt !== changes) {
    counted = {};
    countedAt = changes;
  }
  return (counted[name] ??= f());
};
const litAll = () =>
  count('lit', () => Object.keys(S.days).filter((k) => state(k) === 'lit').length);
const mdays = (m) => {
  const [y, a] = m.split('-').map(Number);
  return Array.from(
    { length: new Date(y, a, 0).getDate() },
    (_, i) => m + '-' + String(i + 1).padStart(2, '0'),
  );
};
const mname = (m) => MON[+m.slice(5) - 1],
  mshift = (m, n) => {
    const [y, a] = m.split('-').map(Number);
    return key(new Date(y, a - 1 + n, 1)).slice(0, 7);
  },
  opens = (m) => mdays(m).at(-1);
function edit(k, f) {
  const d = structuredClone(S.days[k] || {});
  d.h = d.h || {};
  f(d);
  return put('days', k, d);
}
