/* ---------- progress ---------- */
let span = 'month';
const spanKeys = (s) => {
  const T = now();
  if (s === 'week') {
    const a = add(T, -((dt(T).getDay() + 6) % 7));
    return [0, 1, 2, 3, 4, 5, 6].map((i) => add(a, i));
  }
  return s === 'month'
    ? mdays(T.slice(0, 7))
    : Array.from({ length: 12 }, (_, i) =>
        mdays(T.slice(0, 4) + '-' + String(i + 1).padStart(2, '0')),
      ).flat();
};
const runNow = () => {
    let n = 0,
      k = now();
    if (state(k) === 'blank') k = add(k, -1);
    for (; ; k = add(k, -1)) {
      const s = state(k);
      if (s === 'blank') return n;
      if (s === 'lit') n++;
    }
  },
  runBest = () => {
    let b = 0,
      n = 0,
      p = '';
    for (const k of Object.keys(S.days)
      .filter((k) => state(k) !== 'blank')
      .sort()) {
      if (p && add(p, 1) !== k) n = 0;
      if (state(k) === 'lit') n++;
      b = Math.max(b, n);
      p = k;
    }
    return b;
  };
/* one bead per day, or per month across a year; brighter or bigger means more */
const beads = (ks, f) => {
  const T = now(),
    one = (v, fut) =>
      `<i ${v > 0 ? `style="--z:${(5 + 6 * Math.min(1, v)).toFixed(1)}px;--o:${(0.5 + 0.5 * Math.min(1, v)).toFixed(2)}"` : `class="${fut ? 'f' : 'n'}"`}></i>`;
  if (ks.length < 40)
    return `<div class="beads" aria-hidden="true">${ks.map((k) => one(f(k), k > T)).join('')}</div>`;
  const M = {};
  for (const k of ks) (M[k.slice(0, 7)] ??= []).push(k);
  return `<div class="beads" aria-hidden="true">${Object.entries(M)
    .map(([m, d]) => {
      const past = d.filter((k) => k <= T),
        n = past.filter((k) => f(k) > 0).length;
      return n
        ? `<i style="--z:${(6 + (13 * n) / past.length).toFixed(1)}px;--o:${(0.45 + (0.55 * n) / past.length).toFixed(2)}"></i>`
        : one(0, !past.length);
    })
    .join('')}</div>`;
};
const share = (h, k) => (h.kind === 'count' ? val(h, k) / (h.target || 1) : val(h, k) ? 1 : 0);
const avg = (h, ks) => {
  const d = ks.filter((k) => val(h, k) > 0);
  return d.length ? Math.round((d.reduce((a, k) => a + val(h, k), 0) / d.length) * 10) / 10 : 0;
};
VIEWS.progress = () => {
  const T = now(),
    ks = spanKeys(span),
    past = ks.filter((k) => k <= T),
    lit = past.filter((k) => state(k) === 'lit').length,
    rest = past.filter((k) => state(k) === 'rest').length,
    rn = runNow(),
    st = goals().flatMap((g) => g.steps || []),
    sd = st.filter((s) => s.d).length,
    bk = vals(S.books, () => 0).filter((b) => b.status === 'now'),
    M = past.filter((k) => day(k).mood);
  return `<h1>How it’s going</h1><div class="spans">${[
    ['week', 'This week'],
    ['month', mname(T.slice(0, 7))],
    ['year', T.slice(0, 4)],
  ]
    .map(
      ([k, t]) =>
        `<button id="sp${k}" data-a="span" data-v="${k}" aria-pressed="${span === k}">${t}</button>`,
    )
    .join('')}</div>
 <div class="trio"><div><b>${lit}</b><span>${lit === 1 ? 'day' : 'days'} kept${rest ? ', ' + rest + ' rested' : ''}</span></div><div><b>${rn}</b><span>in a row now</span></div><div><b>${runBest()}</b><span>longest run so far</span></div></div>
 ${habits()
   .map((h, i) => {
     const n = past.filter((k) => val(h, k) > 0).length;
     return `<button class="thread" style="--lamp:${HUE[kin(h, i)]}" id="hb-${esc(h.id)}" data-a="habitview" data-v="${esc(h.id)}"><span class="t"><b>${esc(h.name)}</b><span>${h.kind === 'count' && n ? 'about ' + avg(h, past) + ' of ' + (h.target || 1) : n ? pl(n, 'day') : 'not yet'}</span></span>${beads(ks, (k) => share(h, k))}</button>`;
   })
   .join('')}
 <div class="thread"><span class="t"><b>How it felt</b><span>${M.length ? 'mostly ' + MOOD[Math.round(M.reduce((a, k) => a + day(k).mood, 0) / M.length) - 1].toLowerCase() : 'not yet'}</span></span>${beads(ks, (k) => (day(k).mood || 0) / 5)}</div>
 <p class="soft sm">${span === 'year' ? 'One bead for each month. Bigger means more days.' : 'One bead for each day. A rest day never breaks a run.'}</p>
 <div class="part"><h2>Further along</h2>${rows([...bk.map((b) => [`<a href="#books">${esc(b.title)}</a><span class="soft sm">${b.page ? 'Page ' + b.page + (b.pages ? ' of ' + b.pages : '') : 'Not started counting pages'}</span>`]), [`<a href="#vision">Goals</a><span class="soft sm">${sd} of ${pl(st.length, 'step')} done</span>`], [`<a href="#wins">Things I did</a><span class="soft sm">${pl(Object.keys(S.wins).length, 'thing')} kept</span>`]])}</div>`;
};
VIEWS.habit = () => {
  const h = habits().find((x) => x.id === arg),
    T = now(),
    y = T.slice(0, 4);
  if (!h) return '<h1>That one was let go</h1>';
  const all = Object.keys(S.days)
      .filter((k) => val(h, k) > 0)
      .sort(),
    L = [];
  if ((set().start || T) < y + '-01-01') L.push(y - 1 + '-12');
  for (let i = 1; i <= 12; i++) {
    const m = y + '-' + String(i).padStart(2, '0');
    if (
      m <= T.slice(0, 7) &&
      (m >= (set().start || T).slice(0, 7) || mdays(m).some((k) => val(h, k) > 0))
    )
      L.push(m);
  }
  return `<h1>${esc(h.name)}</h1><div class="trio"><div><b>${all.length}</b><span>${all.length === 1 ? 'day' : 'days'} in all</span></div><div><b>${[0, 1, 2, 3, 4, 5, 6].filter((i) => val(h, add(T, -i)) > 0).length}</b><span>of the last 7 days</span></div>${h.kind === 'count' ? `<div><b>${avg(h, all)}</b><span>${esc(h.unit || '')} on days you counted</span></div>` : `<div><b>${all.length ? dt(all.at(-1)).getDate() + ' ' + MON[dt(all.at(-1)).getMonth()].slice(0, 3) : '–'}</b><span>last time</span></div>`}</div>${L.reverse()
    .map((m) => {
      const d = mdays(m),
        n = d.filter((k) => val(h, k) > 0).length;
      return `<div class="thread"><span class="t"><b>${mname(m)}</b><span>${n ? pl(n, 'day') : 'not yet'}</span></span>${beads(d, (k) => share(h, k))}</div>`;
    })
    .join('')}<p>${btn('habit', h.id, 'Edit this')}</p>`;
};
const PARENT = {
  habit: 'progress',
  week: 'days',
  letter: 'letters',
  days: 'journal',
  letters: 'journal',
  page: 'journal',
  tangle: 'plan',
  goal: 'vision',
  books: 'drawer',
  wins: 'drawer',
  dates: 'drawer',
  money: 'drawer',
  links: 'drawer',
  habits: 'drawer',
  settings: 'drawer',
  dawdle: 'drawer',
  move: 'drawer',
  watch: 'drawer',
  post: 'drawer',
};
const KIN = {
    water: 0,
    study: 1,
    move: 2,
    read: 3,
    care: 4,
    make: 5,
    nails: 6,
    quiet: 6,
    people: 7,
  },
  kin = (h, i) => KIN[h.id] ?? i % 8,
  total = (h) => count('h/' + h.id, () => Object.keys(S.days).filter((k) => val(h, k) > 0).length);
/* small drawings of the eight buildings, for the list */
const hut = (k, on) => {
  const w = on ? '#ffdb98' : '#355c63',
    a = on ? '#efe2c4' : '#7d9c98',
    b = on ? '#c9a98a' : '#54797a',
    c = on ? '#8fb7ad' : '#456c70',
    V = (x, y, q = 5, z = 8) =>
      `<path d="M${x} ${y + z}v-${z - q / 2}a${q / 2} ${q / 2} 0 0 1 ${q} 0v${z - q / 2}z" fill="${w}"/>`;
  return `<svg viewBox="-23 -52 46 54" aria-hidden="true">${
    [
      `<path d="M-13 0v-25h22v25z" fill="${a}"/><path d="M-17-25l9-16h10l9 16z" fill="${c}"/><circle cx="11" cy="-9" r="8" fill="none" stroke="${b}" stroke-width="2.500"/><path d="M11-17v16M3-9h16" stroke="${b}" stroke-width="1.500"/>${V(-8, -19)}`,
      `<path d="M-10 0v-34h20v34z" fill="${a}"/><path d="M-12-34a12 12 0 0 1 24 0z" fill="${b}"/><path d="M1-41l13-10 4 5-14 9z" fill="${a}"/>${V(-3, -29, 6, 9)}${V(-7, -13)}${V(2, -13)}`,
      `<path d="M-10 0l4-36H6l4 36z" fill="${a}"/><path d="M-9-35L0-48l9 13z" fill="${b}"/><g stroke="${c}" stroke-width="3"><path d="M0-36l15-13M0-36l13 15M0-36l-15 13M0-36l-13-15"/></g>${V(-3, -16, 6, 9)}`,
      `<path d="M-11 0v-19h22v19z" fill="${a}"/><path d="M-13-19h24v-6h-24z" fill="${b}"/><path d="M-10-25h23v-6h-23z" fill="${c}"/><path d="M0-31q-9-13-20-6v-7q11-8 20 5 9-13 20-5v7q-11-7-20 6z" fill="${a}"/>${V(-8, -14)}${V(3, -14)}`,
      `<path d="M-16 0v-14c0-22 32-22 32 0v14z" fill="${w}"/><g stroke="${a}" stroke-width="1.500" fill="none"><path d="M-16 0v-14c0-22 32-22 32 0v14zM-8 0q0-24 8-30 8 6 8 30M0 0v-36M-16-12h32"/></g><g fill="${c}"><circle cx="-8" cy="-5" r="5"/><circle cx="1" cy="-7" r="6"/><circle cx="9" cy="-5" r="5"/></g>`,
      `<path d="M-16 0v-20h32v20z" fill="${a}"/><path d="M-16-20v-12l11 12v-12l11 12v-12l10 12z" fill="${c}"/><path d="M9-26v-16h5v18z" fill="${b}"/><circle cx="-7" cy="-9" r="6" fill="${b}"/><circle cx="-7" cy="-9" r="2.500" fill="${a}"/>${V(3, -14)}${V(10, -14, 4)}`,
      `<path d="M15-20a7 7 0 1 1 0 13" fill="none" stroke="${a}" stroke-width="4"/><path d="M-13-8l-9-14 4-2 9 7z" fill="${a}"/><ellipse cy="-14" rx="16" ry="14" fill="${a}"/><path d="M-10-26l10-8 10 8z" fill="${b}"/><circle cy="-36" r="2.500" fill="${w}"/>${V(-9, -18)}${V(4, -18)}`,
      `<path d="M-14 0v-28h28v28z" fill="${a}"/><path d="M-17-28l6-12h22l6 12z" fill="${b}"/><path d="M-15-14h30v5h-30z" fill="${c}"/>${V(-10, -25)}${V(-2.5, -25)}${V(5, -25)}${V(-8, -7, 6, 7)}${V(2, -7, 6, 7)}`,
    ][k]
  }</svg>`;
};
/* each building has its own colour, on the home page and in every chart */
const HUE = [
  '#5fb3d4',
  '#8d86dc',
  '#ef8a68',
  '#f0b84c',
  '#7fba8c',
  '#e5718d',
  '#c08bd0',
  '#d9705a',
];
/* the label on a building, whose button covers the building too */
function pin(h) {
  const v = val(h, cur),
    c = h.kind === 'count',
    n = total(h);
  return `<li data-spot="${esc(h.id)}"><button class="home" id="h-${esc(h.id)}" data-a="hab" data-v="${esc(h.id)}" aria-pressed="${v > 0}"><span class="pin">${esc(h.name)}${c ? `<small>${v} of ${h.target || 1}</small>` : n ? `<span class="vh">, ${pl(n, 'day')}</span>` : ''}</span></button>${c && v ? `<button class="less" id="less-${esc(h.id)}" data-a="less" data-v="${esc(h.id)}" aria-label="One less, ${esc(h.name)}">−</button>` : ''}</li>`;
}
const restTile = (L) =>
  `<li class="${L.filter((h) => h.kind !== 'count').length % 2 ? '' : 'wide'}"><button class="nap" id="rest" data-a="rest" aria-pressed="${day(cur).energy === 'rest'}">${sv('cat')}<span>${day(cur).energy === 'rest' ? 'A rest day. Tap to undo' : 'Just rest'}</span></button></li>`;
/* without the village: a habit as a little scene, dark until it's done, then the windows and the colour come on */
function tile(h, i) {
  const v = val(h, cur),
    on = v > 0,
    n = total(h),
    k = kin(h, i),
    c = HUE[k],
    night = mix(c, GROUND[sky()][0], 0.68),
    far = on ? mix(c, '#ffffff', 0.32) : mix(c, GROUND[sky()][0], 0.62),
    near = on ? mix(c, '#3a1f4d', 0.3) : mix(c, GROUND[sky()][0], 0.84);
  if (h.kind === 'count') {
    const t = h.target || 1,
      full = Math.min(1, v / t),
      y = (118 - full * 96).toFixed(1);
    return `<li class="wide"><div class="hue count ${on ? 'on' : ''}" style="--c:${on ? c : night}"><button id="h-${esc(h.id)}" data-a="hab" data-v="${esc(h.id)}" aria-pressed="${on}"><svg viewBox="0 0 340 120" preserveAspectRatio="none" aria-hidden="true"><path class="wave" d="M-60 ${y}q30-9 60 0t60 0 60 0 60 0 60 0 60 0 60 0V130H-60z" fill="${mix(c, '#1d3f7a', 0.34)}"/><path class="wave b" d="M-60 ${+y + 5}q30 8 60 0t60 0 60 0 60 0 60 0 60 0 60 0V130H-60z" fill="${mix(c, '#1d3f7a', 0.52)}"/></svg><span class="nm"><b>${esc(h.name)}</b><small>${v >= t ? 'All ' + v + ', done' : v + ' of ' + t}</small></span><span class="plus" aria-hidden="true">+1</span></button>${v ? `<button class="less" id="less-${esc(h.id)}" data-a="less" data-v="${esc(h.id)}" aria-label="One less">−</button>` : ''}</div></li>`;
  }
  return `<li><button class="hue ${on ? 'on' : ''}" style="--c:${on ? c : night}" id="h-${esc(h.id)}" data-a="hab" data-v="${esc(h.id)}" aria-pressed="${on}"><svg viewBox="0 0 160 118" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${on ? '<circle cx="80" cy="62" r="50" fill="#fff6d8" opacity=".5"/><circle cx="80" cy="62" r="34" fill="#fff6d8" opacity=".5"/>' : '<g fill="#fff6d8" opacity=".55"><circle cx="24" cy="26" r="1.5"/><circle cx="52" cy="14" r="1"/><circle cx="118" cy="20" r="1.500"/><circle cx="140" cy="44" r="1"/></g>'}<path d="M-5 118V92Q30 62 72 84T165 74V118Z" fill="${far}"/><path d="M-5 118V104Q60 88 165 102V118Z" fill="${near}"/>${hut(k, on).replace('<svg ', '<svg x="44" y="16" width="72" height="88" ')}${on ? '<g fill="#fff0b8"><path d="M22 40q-6-9 3-12 9 3 3 12z"/><path d="M134 30q-5-8 3-10 8 2 3 10z"/></g>' : ''}</svg><span class="nm"><b>${esc(h.name)}</b><small>${n ? pl(n, 'day') : 'Not yet'}</small></span></button></li>`;
}
/* one goal step to offer tonight */
let skip = 0;
const offer = () => {
  const G = goals()
    .map((g) => [g, (g.steps || []).findIndex((s) => !s.d)])
    .filter((x) => x[1] >= 0);
  if (!G.length) return null;
  const n = gap_('2026-12-30', now()) + skip;
  return G[((n % G.length) + G.length) % G.length];
};
const isNew = () => !off && ready() && !S.settings.main?.start && !Object.keys(S.habits).length;
function render() {
  if (isNew()) view = 'welcome';
  else if (view === 'welcome') view = 'home';
  $('bar').hidden = view === 'welcome';
  const T = now(),
    hr = new Date().getHours(),
    home = view === 'home',
    room = !!ROOMS[view],
    isT = cur === T,
    D = day(cur),
    ok = off || ready();
  $('home').hidden = !home;
  $('page').hidden = home || room;
  $('room').hidden = !room;
  for (const a of document.querySelectorAll('#bar a'))
    a.hash === '#' + (home ? 'home' : PARENT[PARENT[view]] || PARENT[view] || view)
      ? a.setAttribute('aria-current', 'page')
      : a.removeAttribute('aria-current');
  $('hi').textContent = isT
    ? (hr < 5
        ? 'Still up'
        : hr < 12
          ? 'Good morning'
          : hr < 17
            ? 'Good afternoon'
            : 'Good evening') + (set().name ? ', ' + set().name : '')
    : WD[dt(cur).getDay()];
  $('place').textContent = !isT
    ? 'Filling in ' + dt(cur).getDate() + ' ' + MON[dt(cur).getMonth()]
    : special()
      ? SKYN[special()] + ', over ' + placeName()
      : 'Moored at ' + placeName() + ' this week';
  stage.style.setProperty('--c', pal().st ? '#fff8ee' : '#24224f');
  const par = PARENT[view];
  $('back').hidden = view === 'plan' || view === 'welcome';
  $('back').style.visibility = par ? '' : 'hidden';
  const inside = view === 'drawer';
  $('chest').hidden = view === 'welcome';
  $('chest').href = inside ? '#home' : '#drawer';
  $('chest').classList.toggle('in', inside);
  $('chest').setAttribute('aria-label', inside ? 'Close the drawer' : 'Open the drawer');
  $('back').href = '#' + (par || 'home');
  $('back').textContent =
    '‹ ' +
    ({
      days: 'Days',
      letters: 'Letters',
      journal: 'Journal',
      plan: 'Plan',
      progress: 'Progress',
      vision: 'Vision',
      drawer: 'Drawer',
    }[par] || '');
  if (home) {
    $('dayh').textContent = !ok
      ? 'Opening…'
      : isT
        ? 'Today'
        : cur === add(T, -1)
          ? 'Yesterday'
          : dt(cur).getDate() + ' ' + MON[dt(cur).getMonth()];
    $('dn').disabled = isT;
    stage.classList.toggle('flat', flat);
    const list_ = habits();
    html(
      'did',
      !ok
        ? ''
        : flat
          ? list_.map(tile).join('') + restTile(list_)
          : onHill().map(pin).join('') +
            `<li data-spot="boat"><a class="home" href="#plan"><span class="pin thing">${planLine().replace('Plan what’s left', 'Plan')}</span></a></li><li data-spot="cat"><button class="home" id="rest" data-a="rest" aria-pressed="${D.energy === 'rest'}"><span class="pin thing">${D.energy === 'rest' ? 'Resting' : 'Just rest'}</span></button></li>`,
    );
    // the hill has room for eight buildings; the rest of the habits sit just below it
    const below = flat ? [] : list_.slice(8);
    $('also').hidden = !ok || !below.length;
    html(
      'also',
      below
        .map(
          (h) =>
            `<button id="h-${esc(h.id)}" data-a="hab" data-v="${esc(h.id)}" aria-pressed="${val(h, cur) > 0}">${esc(h.name)}${h.kind === 'count' ? ` <small>${val(h, cur)} of ${h.target || 1}</small>` : ''}</button>`,
        )
        .join(''),
    );
    placeSpots();
    $('feel').hidden = !ok;
    html(
      'moons',
      MOOD.map(
        (m, i) =>
          `<button id="mo${i}" data-a="mood" data-v="${i + 1}" aria-pressed="${D.mood === i + 1}">${phase(i)}${m}</button>`,
      ).join(''),
    );
    $('paper').hidden = $('jar').hidden = !ok;
    if (ok) jar();
    if (!noteT && $('note').value !== (D.note || '')) $('note').value = D.note || '';
    $('proud').setAttribute('aria-pressed', !!S.wins['d' + cur]);
    const o = offer(),
      q = spark(T),
      L = opens(T.slice(0, 7)),
      pm = mshift(T.slice(0, 7), -1),
      fresh = +T.slice(8) < 8 && pm >= '2026-12' && mdays(pm).some((k) => state(k) !== 'blank');
    const kept = set().backup || set().start,
      spare =
        local && isT && litAll() >= 7 && kept && gap_(kept, T) >= 14
          ? `<div class="card"><h2>Keep a spare copy</h2><p>Your lake lives only on this device. A backup file means you can't lose it.</p>${btn('savefile', '', 'Save a backup file')}${btn('backedup', '', 'Not now')}</div>`
          : '';
    html(
      'extra',
      !ok || !isT
        ? ok
          ? `<div class="bit"><button class="go" id="bt" data-a="day" data-v="${T}">Back to today</button></div>`
          : ''
        : `${L === T || fresh ? `<div class="card owl">${sv('owl')}<h2>An owl left something</h2><p>${mname(L === T ? T.slice(0, 7) : pm)}’s letter is ready to open.</p>${btn('letter', L === T ? T.slice(0, 7) : pm, 'Open it')}</div>` : ''}${spare}<div class="card spark"><small>${KIND[q.k]}</small><h2>${q.t}</h2><div class="duo"><button class="link" id="ks" data-a="keepspark">${S.sparks[T] ? 'In your jar' : 'Keep this one'}</button><button class="link" id="ts" data-a="story" data-v="tonight">Picture of tonight</button></div></div>${o ? `<div class="card pane"><div class="peek">${win(o[0])}</div><small>One small step, if you're up for it</small><h2>${esc(o[0].steps[o[1]].t)}</h2><p>${esc(o[0].title)}</p><div class="duo"><button class="link" id="os" data-a="didstep">I did this</button><button class="link" id="on" data-a="another">Another</button></div></div>` : ''}<a class="card tangled" href="#tangle"><svg viewBox="0 0 100 60" aria-hidden="true"><path d="M2 40C20 60 60-10 68 22S24 66 34 28s66-14 50 10-46 18-34 0 30-8 48-2" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg><span><b>Untangle my head</b>Pour it all out, then sort it one thread at a time</span></a>`,
    );
  } else if (room) drawRoom();
  else
    html(
      'view',
      ST[view] && ok ? '' : !ok ? '<p class="soft">Opening…</p>' : (VIEWS[view] || VIEWS.drawer)(),
    );
  tint();
  statics();
  scene();
}
