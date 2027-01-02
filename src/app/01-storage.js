/* ---------- storage ---------- */
const NAMES = [
    'days',
    'habits',
    'books',
    'goals',
    'wins',
    'dates',
    'spends',
    'settings',
    'tasks',
    'journal',
    'sparks',
    'jobs',
    'body',
  ],
  S = {};
for (const n of NAMES) S[n] = {};
let changes = 0, // goes up whenever any record changes
  db = null,
  local = false,
  proved = false,
  own = null,
  off = false,
  cur = now(),
  seenToday = now(),
  view = 'home',
  arg = '',
  cal = now().slice(0, 7);
const got = new Set(),
  pend = {},
  busy = {},
  ready = () => got.size === NAMES.length;
async function flush(p) {
  if (busy[p]) return;
  busy[p] = true;
  while (p in pend) {
    const v = pend[p];
    try {
      const r = db.doc(p);
      v ? await r.set(v) : await r.delete();
      proved = true;
      if (pend[p] === v) delete pend[p];
    } catch (e) {
      if (e?.code === 'unavailable' || e?.code === 'resource_exhausted') {
        await new Promise((r) => setTimeout(r, 2500));
        continue;
      }
      if (e?.code === 'invalid_argument' && !proved && own !== true) {
        goLocal();
        busy[p] = false;
        return;
      }
      delete pend[p];
      warn("That change couldn't be saved. Copy a backup from the Drawer, then reopen the page.");
      break;
    }
  }
  busy[p] = false;
}
function put(c, i, v) {
  if (!off && !ready()) {
    toast('Still opening. Try again in a moment.');
    return false;
  }
  changes++;
  if (v) S[c][i] = v;
  else delete S[c][i];
  if (db) {
    pend[c + '/' + i] = v || null;
    flush(c + '/' + i);
  } else if (local) saveLocal(c, i, v);
  draw();
  return true;
}
function warn(t) {
  $('warn').hidden = !t;
  $('warn').textContent = t || '';
}
/* Where a lake can live:
   - in this browser's own database (IndexedDB), one small record per day, habit or goal.
     Only the record that changed is written, so saving stays quick however many years there are
   - in localStorage, if the browser won't open a database
   - in the owner's hosted database, when the page runs as a hosted artifact
   - nowhere (off), when that hosted database can't be reached, so nothing is written twice */
/* The app was called Lantern lake at first. Saved lakes still go by that name, so none are lost. */
const KEY = 'lantern-lake:v1',
  ls = {
    get(k) {
      try {
        return localStorage.getItem(k);
      } catch {
        return null;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem(k, v);
        return true;
      } catch {
        return false;
      }
    },
  };
const parse = (t) => {
  try {
    const o = JSON.parse(t);
    return o && typeof o === 'object' ? o : null;
  } catch {
    return null;
  }
};
const CANT_SAVE =
  "This browser isn't letting the page save. Save a backup from the Drawer before you close it.";
const asked = (r) =>
  new Promise((resolve, reject) => {
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
let idb = null,
  lt = 0;
const tabs = 'BroadcastChannel' in window ? new BroadcastChannel(KEY) : null;
async function openStore() {
  const r = indexedDB.open('lantern-lake', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('records');
  idb = await asked(r);
  idb.onversionchange = () => idb.close();
}
async function readStore() {
  const t = idb.transaction('records').objectStore('records'),
    [keys, all] = await Promise.all([asked(t.getAllKeys()), asked(t.getAll())]);
  changes++;
  for (const n of NAMES) S[n] = {};
  keys.forEach((k, i) => {
    const [n, d] = k.split('/');
    if (S[n]) S[n][d] = all[i];
  });
  return keys.length;
}
/* several records go in one transaction: either all of them are saved or none are */
function writeStore(changes) {
  const t = idb.transaction('records', 'readwrite'),
    o = t.objectStore('records');
  for (const [k, v] of changes) v ? o.put(v, k) : o.delete(k);
  t.commit?.(); // don't wait for the page to go idle, it may be closing
  t.oncomplete = () => tabs?.postMessage(1);
  t.onerror = t.onabort = () => warn(CANT_SAVE);
}
const everything = () =>
  NAMES.flatMap((n) => Object.entries(S[n]).map(([k, v]) => [n + '/' + k, v]));
let batch = null;
function saveLocal(c, i, v) {
  if (idb) {
    if (!batch) {
      batch = new Map();
      queueMicrotask(() => {
        writeStore(batch);
        batch = null;
      });
    }
    batch.set(c + '/' + i, v);
  } else if (!lt) lt = setTimeout(writeText, 250);
}
function writeText() {
  clearTimeout(lt);
  lt = 0;
  if (!ls.set(KEY, JSON.stringify(S))) warn(CANT_SAVE);
}
function readText() {
  const t = ls.get(KEY),
    o = parse(t);
  if (t && !o) ls.set(KEY + ':damaged', t); // keep it rather than write over it
  changes++;
  for (const n of NAMES) S[n] = o?.[n] && typeof o[n] === 'object' ? o[n] : {};
}
async function goLocal() {
  db = null;
  for (const p in pend) delete pend[p];
  try {
    await openStore();
    const n = await readStore();
    if (!n && ls.get(KEY)) {
      // lakes from before the move to IndexedDB
      readText();
      writeStore(everything());
    }
  } catch {
    idb = null;
    readText();
  }
  local = true;
  for (const n of NAMES) got.add(n);
  if (S.settings.main?.start) keepSafe();
  warn('');
  draw();
}
/* ask the browser not to clear this site by itself when space runs low */
const keepSafe = () => navigator.storage?.persist?.().catch(() => {});
addEventListener('pagehide', () => {
  if (lt) writeText();
});
addEventListener('storage', (e) => {
  if (local && !idb && e.key === KEY && !lt) {
    readText();
    draw();
  }
});
if (tabs)
  tabs.onmessage = async () => {
    if (idb && !batch) {
      await readStore();
      draw();
    }
  };
/* A backup is a file from outside, so nothing in it is trusted. Numbers have to be numbers,
   dates have to be dates, and a record missing what the pages need is left out. */
const NUMBERS = new Set(
  'order target tinyTarget amt limit page pages mood at min need mins tmins from to bed en ea bookGoal x y s r n m f flow period skin cycle sick heart quiet'.split(
    ' ',
  ),
);
const SEASONS = ['winter', 'spring', 'summer', 'monsoon', 'autumn'],
  HOURS = ['dawn', 'day', 'dusk', 'night'];
const DATE = /^\d{4}-\d\d-\d\d$/,
  ID = /^[\w.:@+~-]{1,120}$/;
const NEEDS = {
  days: (v, k) => DATE.test(k),
  body: (v, k) => DATE.test(k),
  habits: (v) => typeof v.name === 'string',
  books: (v) => typeof v.title === 'string',
  goals: (v) => typeof v.title === 'string' && (!v.steps || Array.isArray(v.steps)),
  wins: (v) => typeof v.text === 'string' && DATE.test(v.date),
  dates: (v) => typeof v.title === 'string' && DATE.test(v.date),
  spends: (v) => v.amt > 0 && DATE.test(v.date),
  tasks: (v) => typeof v.text === 'string',
  jobs: (v) => typeof v.company === 'string' && typeof v.role === 'string',
  sparks: (v) => typeof v.text === 'string' && DATE.test(v.date),
};
function tidy(v, name, depth = 0) {
  if (depth > 6) return null;
  if (Array.isArray(v)) return v.slice(0, 500).map((x) => tidy(x, name, depth + 1));
  if (v && typeof v === 'object') {
    const o = {};
    for (const [k, x] of Object.entries(v))
      if (ID.test(k) && k !== '__proto__')
        o[k] = name === 'h' || name === 'pain' ? +x || 0 : tidy(x, k, depth + 1);
    return o;
  }
  if (NUMBERS.has(name)) return Number.isFinite(+v) ? +v : 0;
  if (
    name === 'date' ||
    name === 'finished' ||
    name === 'start' ||
    name === 'on' ||
    name === 'by' ||
    name === 'sent' ||
    name === 'later'
  )
    return DATE.test(v) ? v : '';
  return typeof v === 'string' ? v.slice(0, 20000) : v;
}
function clean(t) {
  const o = parse(t);
  if (!o || !NAMES.some((n) => o[n] && typeof o[n] === 'object')) return null;
  const r = {};
  for (const n of NAMES) {
    r[n] = {};
    for (const [k, x] of Object.entries(o[n] || {})) {
      if (!ID.test(k) || k === '__proto__' || !x || typeof x !== 'object' || Array.isArray(x))
        continue;
      const v = tidy(x);
      if (NEEDS[n] && !NEEDS[n](v, k)) continue;
      if (n === 'goals') v.steps = (v.steps || []).filter((s) => typeof s?.t === 'string' && s.t);
      r[n][k] = v;
    }
  }
  const m = r.settings.main;
  if (m) {
    if (!SEASONS.includes(m.season)) delete m.season;
    if (!HOURS.includes(m.sky)) delete m.sky;
    if (!WXS.includes(m.wx?.v)) delete m.wx;
    if (m.links && !Array.isArray(m.links)) delete m.links;
  }
  return r;
}
/* Two devices, one lake. Nothing from either side is lost: what only one of them has is kept,
   a habit counts the higher number, and two different notes for one day are both kept. Doing it
   twice changes nothing. It can't know what was removed on purpose, so that comes back. */
function combine(mine, theirs, name) {
  if (mine === undefined || mine === null || mine === '') return theirs;
  if (theirs === undefined || theirs === null || theirs === '' || mine === theirs) return mine;
  if (Array.isArray(mine) && Array.isArray(theirs)) {
    const all = mine.map((x) => {
      const same = x?.t && theirs.find((y) => y?.t === x.t);
      return same ? combine(x, same) : x;
    });
    const has = new Set(all.map((x) => x?.t || JSON.stringify(x)));
    return [...all, ...theirs.filter((y) => !has.has(y?.t || JSON.stringify(y)))];
  }
  if (typeof mine === 'object' && typeof theirs === 'object') {
    const o = { ...mine };
    for (const k of Object.keys(theirs))
      o[k] = combine(mine[k], theirs[k], name === 'h' || name === 'pain' ? 'count' : k);
    return o;
  }
  if (name === 'count') return Math.max(+mine || 0, +theirs || 0);
  if (name === 'note') {
    if (mine.includes(theirs)) return mine;
    return theirs.includes(mine) ? theirs : mine + '\n\n' + theirs;
  }
  if (typeof mine === 'boolean') return mine || theirs;
  if (name === 'start') return mine < theirs ? mine : theirs;
  return mine || theirs; // a 0 means it was never set
}
async function boot() {
  const u = window.claude?.use;
  if (!u) return goLocal();
  const t = setTimeout(() => warn("Your saved days can't be reached yet. Still trying."), 10000);
  const [d, who] = await Promise.all([u('db').catch(() => null), u('user').catch(() => null)]);
  own = who ? await who.isOwner().catch(() => null) : null;
  if (own === false || (!d && !own && !ls.get('lantern-lake:owner'))) {
    clearTimeout(t);
    return goLocal();
  }
  db = d;
  if (!db) {
    clearTimeout(t);
    off = true;
    warn(
      "Your lake can't be reached right now. Reopen the page signed in to Claude to see and keep your days.",
    );
    draw();
    return;
  }
  for (const n of NAMES)
    db.collection(n).onSnapshot(
      (s) => {
        const m = {};
        for (const d of s.docs) m[d.id] = structuredClone(d.data());
        for (const p in pend) {
          const [c, i] = p.split('/');
          if (c === n) {
            if (pend[p]) m[i] = pend[p];
            else delete m[i];
          }
        }
        changes++;
        S[n] = m;
        if (!s.metadata.fromCache) {
          got.add(n);
          if (ready()) {
            clearTimeout(t);
            warn('');
            if (S.settings.main?.start) ls.set('lantern-lake:owner', '1');
          }
        }
        draw();
      },
      () => {
        clearTimeout(t);
        warn('The connection to your saved days was lost. Reopen the page to carry on.');
      },
    );
}
