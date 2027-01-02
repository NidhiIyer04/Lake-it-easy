/* ---------- pages ---------- */
const MOOD = ['Heavy', 'Low', 'Okay', 'Good', 'Glowing'],
  phase = (i) =>
    `<svg viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="14" fill="#2f5a62"/>${i === 4 ? '<circle cx="17" cy="17" r="14" fill="#fbe3b4"/>' : `<path d="M17 3a14 14 0 0 1 0 28A${[11, 5, 0.01, 6][i]} 14 0 0 ${i < 2 ? 0 : 1} 17 3z" fill="#fbe3b4"/>`}</svg>`;
let queued = 0;
function draw() {
  if (!queued)
    queued = requestAnimationFrame(() => {
      queued = 0;
      render();
    });
}
function html(i, h) {
  const e = $(i);
  if (e._h !== h) {
    e._h = h;
    const f = e.contains(document.activeElement) ? document.activeElement.id : '';
    e.innerHTML = h;
    if (f) {
      const t = $(f);
      t?.focus({ preventScroll: true });
      if (t?.type === 'search') t.setSelectionRange(t.value.length, t.value.length);
    }
  }
}
const btn = (a, v, t, c = 'link') =>
  `<button class="${c}" id="${a}-${esc(v)}" data-a="${a}" data-v="${esc(v)}">${t}</button>`;
const rows = (l) =>
    `<ul class="rows">${l.map(([a, b]) => `<li><span style="flex:1">${a}</span>${b || ''}</li>`).join('')}</ul>`,
  sub = (t) => `<br><span class="soft sm">${t}</span>`;
const until = (k) => {
  const n = gap_(now(), k);
  return n === 1
    ? 'tomorrow'
    : n === 0
      ? 'tonight'
      : n < 8
        ? 'in ' + n + ' days'
        : 'on ' + dt(k).getDate() + ' ' + MON[dt(k).getMonth()];
};
/* two small pictures only the drawer uses */
const DRAWN = {
  body: '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 88C18 64 8 47 14 31c6-15 28-15 36 3 8-18 30-18 36-3 6 16-4 33-36 57z" fill="#ee7f90"/><path d="M10 54h22l8-16 12 30 9-20 5 6h24" fill="none" stroke="#fff6e6" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/></svg>',
  days: '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M14 22h72v66H14z" fill="#fffaf0" stroke="#23434a" stroke-width="3"/><path d="M14 22h72v18H14z" fill="#c96f55"/><path d="M32 12v18M68 12v18" stroke="#23434a" stroke-width="6" stroke-linecap="round"/><g fill="#8fb7ad"><circle cx="30" cy="54" r="6"/><circle cx="50" cy="54" r="6"/><circle cx="70" cy="54" r="6"/><circle cx="30" cy="74" r="6"/></g><circle cx="50" cy="74" r="7" fill="#f4b45f"/></svg>',
  jar: '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M30 20h40v10q14 6 14 20v28q0 12-12 12H28q-12 0-12-12V50q0-14 14-20z" fill="#cfe3dc"/><path d="M16 58h68v20q0 12-12 12H28q-12 0-12-12z" fill="#f4c56b"/><path d="M26 10h48v12H26z" fill="#c96f55"/><g fill="#e79a4c"><circle cx="34" cy="72" r="9"/><circle cx="56" cy="66" r="9"/><circle cx="68" cy="80" r="8"/></g></svg>',
};
const VIEWS = {
  days() {
    const T = now(),
      ks = mdays(cal),
      lead = (dt(ks[0]).getDay() + 6) % 7,
      mon = add(T, -((dt(T).getDay() + 6) % 7));
    return `<h1>Any day, any time</h1><p class="soft">Tap a day to fill it in. Nothing here is ever late.</p><div class="nav2"><button id="cp" data-a="cal" data-v="-1" aria-label="Earlier month">‹</button><h2>${mname(cal)} ${cal.slice(0, 4)}</h2><button id="cn" data-a="cal" data-v="1" aria-label="Later month" ${cal >= T.slice(0, 7) ? 'disabled' : ''}>›</button></div><div class="cal">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((x) => `<span>${x}</span>`).join('')}${'<i></i>'.repeat(lead)}${ks.map((k) => `<button id="d${k}" class="${k === T ? 'now' : ''}" data-a="day" data-v="${k}" ${k > T ? 'disabled' : ''} aria-label="${pretty(k)}, ${{ lit: 'kept', rest: 'rest day', blank: 'empty' }[state(k)]}">${dt(k).getDate()}<i class="dot ${state(k)}"></i></button>`).join('')}</div>
  <div style="margin-top:26px"><h2>Or a whole week at once</h2>${rows(
    [0, 1, 2, 3].map((i) => {
      const a = add(mon, -7 * i),
        n = [0, 1, 2, 3, 4, 5, 6].map((j) => add(a, j)).filter((k) => k <= T);
      return [
        (i === 0
          ? 'This week'
          : i === 1
            ? 'Last week'
            : dt(a).getDate() +
              ' ' +
              MON[dt(a).getMonth()] +
              ' to ' +
              dt(add(a, 6)).getDate() +
              ' ' +
              MON[dt(add(a, 6)).getMonth()]) +
          sub(
            n.filter((k) => state(k) !== 'blank').length + ' of ' + pl(n.length, 'day') + ' filled',
          ),
        btn('week', a, 'Fill in'),
      ];
    }),
  )}</div>`;
  },
  week() {
    const T = now(),
      k = [0, 1, 2, 3, 4, 5, 6].map((j) => add(arg, j)),
      row = (n, f, a) =>
        `<div class="wk">${n}<div>${k.map((q, i) => `<button id="k${a}${i}" data-a="wkt" data-v="${esc(a)}" data-k="${q}" ${q > T ? 'disabled style="opacity:.2"' : ''} aria-pressed="${f(q)}" aria-label="${esc(n)}, ${pretty(q)}"><i class="dot ${f(q) ? 'lit' : ''}"></i></button>`).join('')}</div></div>`;
    return `<h1>${dt(k[0]).getDate()} ${MON[dt(k[0]).getMonth()]} to ${dt(k[6]).getDate()} ${MON[dt(k[6]).getMonth()]}</h1><p class="soft">Tap the days that fit. A guess is fine.</p><div class="cal" style="position:sticky;top:0;background:var(--bg);padding-top:10px;z-index:1">${k.map((q) => `<span>${WD[dt(q).getDay()].slice(0, 3)}<br><b style="color:var(--ink);font-weight:400">${dt(q).getDate()}</b></span>`).join('')}</div>${habits()
      .map((h) => row(esc(h.name), (q) => val(h, q) > 0, h.id))
      .join(
        '',
      )}${row('Rest day', (q) => state(q) === 'rest', '_rest')}<button class="go" id="wd" data-a="to" data-v="days" style="margin-top:24px">Done</button>`;
  },
  letters() {
    const m0 = (set().start || now()).slice(0, 7),
      T = now(),
      L = [],
      Y = YR(),
      dec = Y - 1 + '-12';
    if (m0 <= dec) L.push(dec);
    for (let i = 1; i < 13; i++) {
      const m = Y + '-' + String(i).padStart(2, '0');
      if (m >= m0 || mdays(m).some((k) => state(k) !== 'blank')) L.push(m);
    }
    const cm = T.slice(0, 7),
      n = mdays(cm).filter((k) => state(k) === 'lit').length,
      op = opens(cm) <= T;
    return `<h1>${op ? mname(cm) + '’s letter is here' : 'Something is taking shape'}</h1><p class="soft">${op ? 'Open it when you have a quiet minute.' : `Each day you keep adds a star. ${n ? pl(n, 'star') + ' so far in ' + mname(cm) + '.' : 'The first is waiting.'} What it is stays a secret until ${dt(opens(cm)).getDate()} ${mname(cm)}.`}</p><div id="hero">${op ? `<button id="ho" data-a="letter" data-v="${cm}" style="width:100%">${plate(cm, true)}</button>` : plate(cm, false)}</div>${op ? btn('letter', cm, 'Open the letter', 'go') : ''}
  <div class="part"><h2>Your year of letters</h2><div class="plates">${L.map((m) => {
    const o = opens(m) <= T;
    return `<button id="p${m}" ${o ? `data-a="letter" data-v="${m}"` : 'disabled style="cursor:default"'}>${m <= cm ? plate(m, o) : '<svg class="plate" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="96" fill="none" stroke="#31565d" stroke-dasharray="3 7"/></svg>'}<span style="display:block;margin-top:8px">${mname(m)}</span><span class="soft sm">${o ? 'The ' + ZOO[secret(m)].n : m === cm ? 'Opens ' + until(opens(m)) : dt(opens(m)).getDate() + ' ' + mname(m).slice(0, 3)}</span></button>`;
  }).join('')}</div></div>
  <div class="part"><h2>The last one</h2><p>On 31 December ${Y}, they all join into one sky, with everything you did this year beneath it.</p>${T >= Y + '-12-31' ? btn('letter', Y, 'Open the year', 'go') : ''}</div>`;
  },
  letter() {
    const yr = arg.length === 4,
      ks = yr
        ? Array.from({ length: 12 }, (_, i) =>
            mdays(arg + '-' + String(i + 1).padStart(2, '0')),
          ).flat()
        : mdays(arg),
      z = yr ? null : ZOO[secret(arg)],
      lit = ks.filter((k) => state(k) === 'lit'),
      rest = ks.filter((k) => state(k) === 'rest').length,
      nm = yr ? arg : mname(arg),
      inn = (k) => k && ks.includes(k);
    const top = habits()
        .map((h) => [h.name, ks.filter((k) => val(h, k) > 0).length])
        .filter((x) => x[1])
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3),
      W = vals(S.wins, (a, b) => (a.at || 0) - (b.at || 0)).filter((w) => inn(w.date)),
      N = lit.filter((k) => day(k).note?.trim()),
      pick = N.length > 5 ? N.filter((_, i) => i % Math.ceil(N.length / 5) === 0) : N,
      G = goals().flatMap((g) =>
        (g.steps || []).filter((s) => s.d && inn(s.on)).map((s) => [s.t, g.title]),
      ),
      B = vals(S.books, (a, b) => 0).filter((b) => inn(b.finished)),
      M = ks.filter((k) => day(k).mood),
      K = jarful().filter((q) => inn(q.date) && MINE[q.kind]),
      best = M.filter((k) => day(k).mood === 5 && day(k).note)[0];
    const pm = yr ? '' : mshift(arg, -1),
      pn =
        yr || mshift(arg, -1) <= (set().start || '').slice(0, 7)
          ? 0
          : mdays(pm).filter((k) => state(k) === 'lit').length;
    return `<h1>${yr ? 'Your ' + arg : (set().name ? 'Dear ' + esc(set().name) + ', this' : 'This') + ' was ' + nm}</h1>${
      yr
        ? `<div class="plates">${Array.from({ length: 12 }, (_, i) => {
            const m = arg + '-' + String(i + 1).padStart(2, '0');
            return `<div>${plate(m, true)}<span class="soft sm">${mname(m)}</span></div>`;
          }).join('')}</div>`
        : `<div id="hero">${plate(arg, true, true)}</div><p style="font:22px/1.4 var(--serif);text-align:center">It was ${the(z.n)}.</p><p class="soft" style="text-align:center;max-width:34ch;margin:6px auto 0">${z.f}</p>`
    }
  <section class="part"><h2>You showed up</h2><p>${lit.length ? `${pl(lit.length, 'day')} of ${ks.length}${rest ? ', and rested on ' + rest : ''}. Each one is a star up there.${pn && lit.length > pn ? ` That is ${lit.length - pn} more than ${mname(pm)}.` : ''}` : 'A quiet one. You can still fill in days, and their stars will light.'}</p>${
    top.length
      ? `<p>What you came back to most: ${top
          .map(
            (x) =>
              `${esc(x[0].toLowerCase().replace('dsa', 'DSA').replace(/\bi\b/g, 'I'))} (${x[1]})`,
          )
          .join(', ')
          .replace(/, ([^,]*)$/, ' and $1')}.</p>`
      : ''
  }</section>
  ${W.length || B.length ? `<section class="part"><h2>What you did and made</h2>${rows([...W.map((w) => [esc(w.text) + sub(pretty(w.date))]), ...B.map((b) => ['Finished <i>' + esc(b.title) + '</i>' + sub(esc(b.author))])])}</section>` : ''}
  ${G.length ? `<section class="part"><h2>Closer than you were</h2>${rows(G.map(([a, b]) => [esc(a) + sub(esc(b))]))}</section>` : ''}
  ${pick.length ? `<section class="part"><h2>In your words</h2>${pick.map((k) => `<blockquote class="quote">${esc(day(k).note)}<small>${pretty(k)}</small></blockquote>`).join('')}</section>` : ''}
  ${
    K.length
      ? `<section class="part"><h2>What caught your mind</h2><ul class="sparklist">${K.slice(0, 6)
          .map((q) => sparkItem(q))
          .join('')}</ul></section>`
      : ''
  }
  ${M.length ? `<section class="part"><h2>How it felt</h2><p>${best ? 'You glowed on ' + pretty(best) + '. ' : ''}Most days were ${MOOD[+Object.entries(M.reduce((a, k) => ((a[day(k).mood] = (a[day(k).mood] || 0) + 1), a), {})).sort((a, b) => b[1] - a[1])[0][0] - 1].toLowerCase()}.</p></section>` : ''}
  <section class="part"><h2>${yr ? 'Carry one thing into ' + (+arg + 1) : 'For ' + mname(mshift(arg, 1))}</h2>${yr ? '' : `<p>${set().focus?.[mshift(arg, 1)] ? esc(set().focus[mshift(arg, 1)]) : 'Is there one thing you want to lean into?'}</p>${btn('focus', mshift(arg, 1), set().focus?.[mshift(arg, 1)] ? 'Change it' : 'Write it down')}`}${btn('story', arg, 'Make a picture for my story', 'go')}</section>`;
  },
  vision() {
    const G = goals(),
      st = G.flatMap((g) => g.steps || []),
      d = st.filter((s) => s.d).length;
    return `<h1>Wishes</h1><p class="soft">Every step brings the light up a little.${d ? ' ' + pl(d, 'step') + ' so far.' : ''}</p><div class="wins">${G.map(
      (g) => {
        const n = (g.steps || []).find((s) => !s.d);
        return `<button id="g-${esc(g.id)}" data-a="goal" data-v="${esc(g.id)}">${win(g)}<b>${esc(g.title)}</b><span class="soft sm">${n ? 'Next: ' + esc(n.t[0].toLowerCase() + n.t.slice(1)).replace(/^i('|&#39;|\s)/, 'I$1') : (g.steps || []).length ? 'You’re here' : 'Add a first step'}</span></button>`;
      },
    ).join(
      '',
    )}</div><p style="font:20px/1.5 var(--serif);margin-top:44px">You can only get better through action.</p>${btn('newgoal', 'x', 'Add another wish')}`;
  },
  goal() {
    const g = { id: arg, ...S.goals[arg] };
    if (!S.goals[arg]) return '<h1>This window is closed</h1>';
    return `<div id="gw" style="max-width:250px;margin:0 auto 24px">${win(g)}</div><h1>${esc(g.title)}</h1><p class="soft">${esc(g.why)}</p><ul id="did">${(g.steps || []).map((s, i) => `<li><button class="word" id="t${i}" data-a="step" data-v="${i}" aria-pressed="${!!s.d}" style="font-size:20px">${esc(s.t)}</button></li>`).join('')}</ul>${btn('editgoal', arg, 'Edit this')}`;
  },
  drawer() {
    const T = now(),
      m = T.slice(0, 7),
      reading = vals(S.books, () => 0).find((b) => b.status === 'now'),
      next = vals(S.dates, (a, b) => (a.date < b.date ? -1 : 1)).find((d) => d.date >= T),
      spent = vals(S.spends, () => 0)
        .filter((s) => s.date.startsWith(m))
        .reduce((a, s) => a + s.amt, 0),
      kept = mdays(m).filter((k) => state(k) === 'lit').length,
      n = (c, w, none) => (Object.keys(S[c]).length ? pl(Object.keys(S[c]).length, w) : none);
    const D = [
      [
        'letters',
        'owl',
        'Letters',
        opens(m) <= T ? 'One is waiting' : 'Next opens ' + until(opens(m)),
      ],
      ['body', 'body', 'Body log', 'Aches and doctor visits'],
      ['days', 'days', 'Days', kept ? kept + ' kept so far' : 'Fill in any day'],
      ['books', 'books', 'Bookshelf', reading ? 'Reading ' + esc(reading.title) : 'Empty for now'],
      ['wins', 'rocket', 'Little wins', n('wins', 'thing', 'For bad days')],
      ['sparks', 'star', 'Spark jar', n('sparks', 'spark', 'Things you found')],
      [
        'dates',
        'flower',
        'Days to remember',
        next ? esc(next.title) + ', ' + until(next.date) : 'Birthdays, trips',
      ],
      ['money', 'jar', 'Money', spent ? rs(spent) + ' this month' : 'Nothing spent yet'],
      ['habits', 'lantern', 'My buildings', pl(habits().length, 'habit')],
      ['settings', 'boat', 'Lake settings', 'Seasons, backups'],
    ];
    if (set().links?.length) D.push(['links', 'cons', 'My other corners', '']);
    return `<h1>The drawer</h1>${doors()}<div class="onchest" aria-hidden="true">${sv('teapot')}${sv('cat')}${sv('chai')}</div><div class="chest">${D.map(
      ([k, i, t, s], j) =>
        `<a id="dr-${k}" style="--p:${['#f0b45a', '#5fa8a0', '#d9667a', '#7a68c4', '#8bb368', '#e98a5f', '#4f8fc4', '#c77bb0', '#d9a03f', '#5fa8a0', '#b06fae'][j]}" href="#${k}"${j === 0 || (j === D.length - 1 && D.length % 2 === 0) ? ' class="wide"' : ''}><span class="slip">${DRAWN[i] || sv(i)}<span><b>${t}</b>${s ? `<small>${s}</small>` : ''}</span></span><i></i></a>`,
    ).join(
      '',
    )}</div><button class="calm" id="breathe-1" data-a="breathe">${sv('moon')}<span><b>Breathe with the moon</b><small>One quiet minute</small></span></button>${aboutLinks()}`;
  },
  books() {
    return shelf();
  },
  wins() {
    return `<h1>Little wins</h1><p class="soft">Read these on a bad day. They make good interview stories too.</p>${rows(vals(S.wins, (a, b) => (b.at || 0) - (a.at || 0)).map((w) => [esc(w.text) + sub(pretty(w.date)), del('wins', w.id)]))}<p>${btn('newwin', '', 'Add one')}</p>`;
  },
  dates() {
    const T = now(),
      l = vals(S.dates, (a, b) => (a.date < b.date ? -1 : 1)).filter((d) => d.date >= T);
    return `<h1>Days to remember</h1>${l.length ? '' : '<p class="soft">Birthdays, tests, trips.</p>'}${rows(l.map((d) => [esc(d.title) + sub(pretty(d.date) + ', ' + until(d.date)), del('dates', d.id)]))}<p>${btn('newdate', '', 'Add a date')}</p>`;
  },
  money() {
    const ym = now().slice(0, 7),
      l = vals(S.spends, (a, b) => (b.at || 0) - (a.at || 0)).filter((s) => s.date.startsWith(ym)),
      t = l.reduce((a, s) => a + s.amt, 0),
      m = set().limit;
    return `<h1>${rs(t)} in ${mname(ym)}</h1><p class="soft">${m ? (t <= m ? rs(m - t) + ' left of ' + rs(m) : rs(t - m) + ' over ' + rs(m)) : 'No limit set'}</p>${rows(l.map((s) => [rs(s.amt) + ' ' + esc(s.what || s.cat) + sub(esc(s.cat) + ', ' + pretty(s.date)), del('spends', s.id)]))}<p style="display:flex;gap:28px">${btn('newspend', '', 'Add spending')}${btn('limit', '', 'Set a limit')}</p>`;
  },
  links() {
    return `<h1>My other corners</h1>${rows((set().links || []).filter((l) => /^https:\/\//.test(l.url)).map((l) => [`<a href="${esc(l.url)}">${esc(l.name)}</a><span class="soft sm">${esc(l.what)}</span>`]))}`;
  },
  habits() {
    return `<h1>What I keep track of</h1><p class="soft">Fewer is kinder. Rename them or let some go.</p>${rows(habits().map((h) => [esc(h.name), btn('habit', h.id, 'Edit')]))}<p>${btn('habit', '', 'Add one')}</p>`;
  },
  settings() {
    const f = (n, l, o, v) =>
      `<label for="o-${n}" class="soft" style="display:block;margin:20px 0 4px">${l}</label><select id="o-${n}" data-n="${n}">${o.map((k) => `<option value="${k}" ${k === v ? 'selected' : ''}>${k === 'auto' ? 'Let the lake decide' : cap(k)}</option>`).join('')}</select>`;
    return `<h1>Lake settings</h1>${f('wx', 'Weather today', ['auto', ...WXS], set().wx?.k === now() ? set().wx.v : 'auto')}${f('season', 'Season', ['auto', ...SEASONS], set().season || 'auto')}${f('sky', 'Time of day', ['auto', ...HOURS], set().sky || 'auto')}${f('cur', 'Money', ['auto', ...MONEY], set().cur || 'auto')}<p style="display:flex;gap:4px 28px;flex-wrap:wrap;margin-top:20px">${btn('name', '', 'Change my name')}${btn('copy', '', 'Copy a backup')}${btn('savefile', '', 'Save a backup file')}${btn('restore', '', 'Bring in a backup')}</p><p class="soft" style="margin-top:12px">Using two devices? Save a backup file on one and bring it in on the other. Your days are added together, and nothing is lost.</p><h2 style="margin-top:28px">Make it yours</h2><p style="display:flex;gap:4px 28px;flex-wrap:wrap"><a class="link" href="#habits">My buildings</a><a class="link" href="#watch">What I like watching</a><a class="link" href="#post">What my letters are about</a><a class="link" href="#move">What to go easy on</a><a class="link" href="#body">The body log</a></p><p class="soft sm" style="margin-top:14px">${local ? 'Your lake is kept in this browser, on this device, and nobody else can see it. Clearing the cache is fine, but clearing cookies and site data empties it. A backup file brings it all back.' : 'Your lake is kept in your Claude account, and only you can see it.'}</p>${local ? btn('empty', '', 'Empty this lake') : ''}`;
  },
};
// The one-file version has no other pages to link to. Only the site has a manifest.
const aboutLinks = () =>
  document.querySelector('link[rel=manifest]')
    ? '<p class="soft" style="display:flex;gap:4px 28px;flex-wrap:wrap;margin-top:24px"><a class="link" id="how" href="how/">Watch how it works</a><a class="link" href="about/">About</a></p>'
    : '';
const del = (c, i) =>
  `<button class="link" id="x-${esc(i)}" data-a="del" data-c="${c}" data-v="${esc(i)}">Remove</button>`;
