/* ---------- watch: a small cinema with one thing on at a time ---------- */
const TIX = {
  bright: '#ffc94d',
  fired: '#ff7f66',
  heavy: '#8db7f0',
  calm: '#bda8f5',
  doom: '#8fe0c8',
};
const TIXN = {
  bright: 'Bright, curious',
  fired: 'Wound up',
  heavy: 'Low, heavy',
  calm: 'Calm, cosy',
  doom: 'Nearly scrolling',
};
const INKS = [
  ['#f25c54', '#ffd166', '#1d3557'],
  ['#2a9d8f', '#ffe8c2', '#e76f51'],
  ['#5e4bb6', '#ffb4a2', '#ffe066'],
  ['#0b7a99', '#ffd6a5', '#ef476f'],
  ['#e9a03b', '#3d1f4e', '#fff1d0'],
  ['#c9385f', '#ffd9e0', '#3a1650'],
  ['#1f6f54', '#f7e08b', '#f28482'],
  ['#27408b', '#9be7e0', '#ff9b54'],
];
const slug = (t) =>
  t
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 60);
/* an original little poster for each pick: a few flat shapes and the title */
function poster(t, kind) {
  const [bg, a, b] = INKS[Math.floor(hash(t) * INKS.length)],
    n = Math.floor(hash(t + 'x') * 7),
    r = (i) => hash(t + i),
    art = [
      `<circle cx="100" cy="96" r="62" fill="${a}"/><circle cx="${70 + r(1) * 60}" cy="${80 + r(2) * 30}" r="28" fill="${b}"/>`,
      `<path d="M0 150L60 50l44 62 30-38 66 86v40H0z" fill="${a}"/><circle cx="146" cy="44" r="20" fill="${b}"/>`,
      Array.from(
        { length: 6 },
        (_, i) =>
          `<path d="M${-20 + i * 44} 170L${30 + i * 44} 20h18L${-2 + i * 44} 170z" fill="${i % 2 ? a : b}"/>`,
      ).join(''),
      `<path d="M100 18q58 40 58 86t-58 60q-58-14-58-60t58-86z" fill="${a}"/><circle cx="100" cy="98" r="27" fill="${bg}"/><circle cx="100" cy="98" r="12" fill="${b}"/>`,
      `<path d="M20 160V74a80 80 0 0 1 160 0v86z" fill="${a}"/><path d="M56 160V84a44 44 0 0 1 88 0v76z" fill="${b}"/><path d="M84 160v-60a16 16 0 0 1 32 0v60z" fill="${bg}"/>`,
      Array.from(
        { length: 12 },
        (_, i) =>
          `<circle cx="${34 + (i % 4) * 44}" cy="${38 + Math.floor(i / 4) * 46}" r="${8 + r(i) * 13}" fill="${i % 3 ? a : b}"/>`,
      ).join(''),
      `<path d="M0 112q50-52 100 0t100 0v60H0z" fill="${a}"/><path d="M0 138q50-40 100 0t100 0v40H0z" fill="${b}"/><path d="M100 30l30 58H70z" fill="${b}"/>`,
    ][n],
    words = t.replace(/^(One|An|A|The) (?=.*video|.*riddle|.*puzzle|.*bite)/, '').split(' '),
    lines = [];
  for (const w of words) {
    if (lines.length && (lines.at(-1) + ' ' + w).length <= 15) lines[lines.length - 1] += ' ' + w;
    else lines.push(w);
  }
  const L = lines.slice(0, 4),
    z = Math.min(27, 292 / Math.max(...L.map((x) => x.length)), 92 / L.length);
  return `<svg viewBox="0 0 200 284" aria-hidden="true"><path d="M0 0h200v284H0z" fill="${bg}"/>${art}<path d="M0 170h200v114H0z" fill="#fff6e4"/>${L.map((x, i) => `<text x="100" y="${(227 - ((L.length - 1) * z * 1.12) / 2 + i * z * 1.12 + z * 0.3 - 8).toFixed(1)}" text-anchor="middle" font-family="Limelight,Georgia,serif" font-size="${z.toFixed(1)}" fill="#2b0a14">${esc(x)}</text>`).join('')}<text x="100" y="274" text-anchor="middle" font-family="Gabarito,sans-serif" font-weight="600" font-size="12" fill="#7a3a48">${esc(kind.split(' · ').at(-1).slice(0, 26))}</text></svg>`;
}
const wt = { shelf: '', on: '', quiz: 0, pick: null };
const theatre = () => S.settings.watch || {},
  seen = () => theatre().seen || {},
  keepTheatre = (x) => put('settings', 'watch', { ...theatre(), ...x });
const taste = () => {
  const t = theatre().taste;
  return (
    t && {
      like: [t.like].flat().filter((k) => LIKES[k]),
      skip: [t.skip].flat().filter((k) => SKIPS[k]),
      len: [t.len].flat().filter((k) => LENGTHS[k]),
    }
  );
};
const mine_ = () =>
  [theatre().own]
    .flat()
    .filter((f) => typeof f?.t === 'string' && f.t)
    .map((f) => ({
      t: f.t,
      kind: f.kind || 'Added by you',
      why: f.why || '',
      tell: '',
      moods: 'bfhcd',
      likes: '',
      flags: '',
      len: '',
      own: true,
    }));
/* what is on for this mood: nothing they asked to skip, the best matches first, in a new order each day */
function showing(q) {
  const T = taste(),
    day_ = (f) => hash(now() + f.t),
    fits = (f) =>
      f.moods.includes(q.code) &&
      (!T ||
        (![...f.flags].some((x) => T.skip.includes(x)) &&
          (!T.len.length || T.len.includes(f.len)))),
    score = (f) => (T ? [...f.likes].filter((x) => T.like.includes(x)).length : 0);
  const all = FILMS.filter(fits)
      .map((f) => ({ ...f, score: score(f) }))
      .sort((a, b) => b.score - a.score || day_(a) - day_(b)),
    close = all.filter((f) => f.score);
  // too few matches: fill the rest of the shelf from the same mood
  return [...mine_(), ...(close.length > 5 ? close : all)].slice(0, 14);
}
const ASK = [
  ['like', 'What do you like?', 'Pick as many as you want.', LIKES],
  [
    'skip',
    'Anything you’d rather not see?',
    'It’s fine to leave these. The flags are a rough guide.',
    SKIPS,
  ],
  ['len', 'How much time do you usually have?', 'Leave them all if it depends.', LENGTHS],
];
function quizRoom() {
  const n = wt.quiz - 1,
    [k, q, sub_, all] = ASK[n];
  return `<section class="wtquiz"><p>Question ${n + 1} of ${ASK.length}</p><h1>${q}</h1><p>${sub_}</p><div class="wtopts">${Object.entries(
    all,
  )
    .map(
      ([v, t]) =>
        `<button id="wq-${k}-${v}" data-a="wtopt" data-v="${v}" aria-pressed="${wt.pick[k].includes(v)}">${t}</button>`,
    )
    .join(
      '',
    )}</div><div class="wtgo"><button class="big" id="wqn" data-a="wtask" data-v="1">${n === ASK.length - 1 ? 'Show me what’s on' : 'Next'}</button><button id="wqb" data-a="wtask" data-v="-1">${n ? 'Back' : 'Not now'}</button></div></section>`;
}
function watchRoom() {
  if (wt.quiz) return quizRoom();
  if (!wt.shelf)
    wt.shelf = ['', 'heavy', 'heavy', 'calm', 'bright', 'bright'][day(now()).mood || 0] || 'calm';
  const q = SHELVES.find((s) => s.id === wt.shelf),
    gone = seen(),
    all = showing(q),
    list = all.filter((f) => !gone[slug(f.t)]),
    p = all.find((f) => slug(f.t) === wt.on) || list[0] || all[0];
  $('room').style.setProperty('--c', TIX[q.id]);
  const head = `<header class="wtsign"><p>Tonight at</p><h1>The Little Picture House</h1></header>
  ${taste() ? '' : `<section class="wtask"><h2>What do you like watching?</h2><p>Three quick questions, and the posters change to suit you.</p><button class="big" id="wqs" data-a="wtquiz">Ask me</button></section>`}
  <div class="wttix" role="group" aria-label="How do you feel?">${SHELVES.map((s) => `<button id="wt-${s.id}" data-a="wtshelf" data-v="${s.id}" aria-pressed="${s === q}" style="--c:${TIX[s.id]}">${TIXN[s.id]}</button>`).join('')}</div>`,
    foot = `<div class="wtgo">${taste() ? '<button id="wqs" data-a="wtquiz">Change what I like</button>' : ''}<button id="wtown" data-a="wtown">Add something of my own</button></div>`;
  if (!p)
    return `${head}<p class="wtnote">Nothing here fits those answers tonight. Try another feeling, or loosen them a little.</p>${foot}`;
  const was = gone[slug(p.t)];
  return `${head}
  <section class="wtstage"><div class="wtposter">${poster(p.t, p.kind)}${was ? '<b class="stamp">Seen it</b>' : ''}</div><div class="wtabout"><h2>${esc(p.t)}</h2><p class="kind">${esc(p.kind)}</p><p>${esc(p.why)}</p>${p.tell ? `<p class="tell"><b>Afterwards, tell someone</b>${esc(p.tell)}</p>` : ''}<div class="wtgo"><button class="big" id="wtn" data-a="wtnext">Something else</button><button id="wtd" data-a="wtseen" data-v="${slug(p.t)}" aria-pressed="${!!was}">${was ? 'Not seen yet' : 'I watched it'}</button>${p.own ? `<button id="wtx" data-a="wtdrop" data-v="${slug(p.t)}">Take it off</button>` : ''}</div></div></section>
  <h2 class="wtrow">Also showing</h2><div class="wtshelf">${all
    .filter((x) => x !== p)
    .map(
      (f) =>
        `<button id="wp-${slug(f.t)}" data-a="wtpick" data-v="${slug(f.t)}">${poster(f.t, f.kind)}<span class="sr">${esc(f.t)}, ${esc(f.kind)}</span>${gone[slug(f.t)] ? '<b class="stamp">Seen</b>' : ''}</button>`,
    )
    .join('')}</div><p class="wtnote">${esc(q.note)}</p>${foot}`;
}
Object.assign(A, {
  wtshelf(v) {
    wt.shelf = v;
    wt.on = '';
    draw();
  },
  wtnext() {
    const all = showing(SHELVES.find((s) => s.id === wt.shelf)),
      left = all.filter((f) => !seen()[slug(f.t)]),
      list = left.length ? left : all,
      i = Math.max(
        0,
        list.findIndex((f) => slug(f.t) === wt.on),
      );
    if (list.length) wt.on = slug(list[(i + 1) % list.length].t);
    draw();
  },
  wtpick(v) {
    wt.on = v;
    draw();
    $('room').scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth' });
  },
  wtseen(v) {
    const s = { ...seen() };
    if (s[v]) delete s[v];
    else s[v] = now();
    wt.on = s[v] ? '' : v;
    if (keepTheatre({ seen: s })) toast(s[v] ? 'Stamped' : 'Back on the shelf');
  },
  wtquiz() {
    wt.pick = structuredClone(taste() || { like: [], skip: [], len: [] });
    wt.quiz = 1;
    scrollTo(0, 0);
    draw();
  },
  wtopt(v) {
    const k = ASK[wt.quiz - 1][0],
      l = wt.pick[k];
    wt.pick[k] = l.includes(v) ? l.filter((x) => x !== v) : [...l, v];
    draw();
  },
  wtask(v) {
    wt.quiz += +v;
    if (wt.quiz > ASK.length) {
      wt.quiz = 0;
      wt.on = '';
      keepTheatre({ taste: wt.pick });
    }
    scrollTo(0, 0);
    draw();
  },
  wtown() {
    form(
      'Something of my own',
      [
        ['t', 'What is it?', 'text', '', 'required maxlength="80"'],
        ['kind', 'Film, series, podcast…', 'text', '', 'maxlength="60"'],
        ['why', 'Why you want to see it', 'text', '', 'maxlength="160"'],
      ],
      (r) => {
        wt.on = slug(r.t);
        keepTheatre({
          own: [...mine_().map(({ t, kind, why }) => ({ t, kind, why })), r].slice(-60),
        });
      },
    );
  },
  wtdrop(v) {
    wt.on = '';
    keepTheatre({
      own: mine_()
        .filter((f) => slug(f.t) !== v)
        .map(({ t, kind, why }) => ({ t, kind, why })),
    });
  },
});
