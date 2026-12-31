/* ---------- hearts, where the day was spent, and the body log ---------- */
/* A heart and a place are kept with the day. Anything about health is kept apart, in S.body, so the
   calendar can hide it and nothing else in the app ever reads it by accident. */
const SPENT = {
  wfh: ['From home', '#6fb3a8', 'from home'],
  leave: ['On leave', '#a990dd', 'on leave'],
  holiday: ['Holiday', '#e9a13b', 'a holiday'],
};
const ACHES = {
  head: 'Head',
  neck: 'Neck and shoulders',
  chest: 'Chest',
  arms: 'Arms and hands',
  tummy: 'Tummy or cramps',
  back: 'Upper back',
  low: 'Lower back',
  hips: 'Hips',
  legs: 'Legs and knees',
  feet: 'Feet',
};
const HURT = ['', 'a little', 'some', 'a lot'];
const body = (k) => S.body[k] || {},
  aches = (k) => Object.entries(body(k).pain || {}).filter(([p, n]) => ACHES[p] && n > 0 && n < 4),
  placeOf = (k) => SPENT[day(k).where];
function editBody(k, f) {
  const b = structuredClone(S.body[k] || {});
  f(b);
  for (const p in b.pain) if (!b.pain[p]) delete b.pain[p];
  if (b.pain && !Object.keys(b.pain).length) delete b.pain;
  for (const n of ['period', 'sick', 'doc', 'note']) if (!b[n]) delete b[n];
  return put('body', k, Object.keys(b).length ? b : null);
}
const heartSvg =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C5 15.500 2 12 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 4-3 7.500-10 13z"/></svg>',
  dropSvg =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c4 6 7 9 7 13a7 7 0 0 1-14 0c0-4 3-7 7-13z"/></svg>',
  patchSvg =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><g transform="rotate(-40 12 12)"><rect x="1" y="7.500" width="22" height="9" rx="4.500"/><rect x="8" y="7.500" width="8" height="9" fill="#fff" opacity=".55"/></g></svg>',
  docSvg =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/></svg>';
/* the row of marks for a day, used on the Today page and on a journal page */
const marks = (where) => {
  const d = day(cur),
    n = [
      cyclic() && began(cur) && 'period started',
      body(cur).sick && 'sick day',
      aches(cur).length && pl(aches(cur).length, 'ache'),
      body(cur).doc && 'doctor',
    ].filter(Boolean);
  return `<button class="heart" id="${where}-heart" data-a="heart" aria-pressed="${!!d.heart}" aria-label="Mark this day with a heart">${heartSvg}</button>${Object.entries(
    SPENT,
  )
    .map(
      ([k, [t, c]]) =>
        `<button class="where" id="${where}-${k}" style="--k:${c}" data-a="where" data-v="${k}" aria-pressed="${d.where === k}">${t}</button>`,
    )
    .join(
      '',
    )}<a class="where" id="${where}-body" style="--k:#e5718d" href="#body">${n.length ? cap(n.join(', ')) : 'Body log'}</a>`;
};

/* ---------- cycles, worked out from the days a period started ---------- */
/* Days logged by the first version had a flow instead; the first of a run counts as the start. */
const began = (k) =>
  !!body(k).period || (body(k).flow > 0 && ![1, 2, 3].some((n) => body(add(k, -n)).flow > 0));
const cycles = () =>
  count('cycles', () => {
    const L = Object.keys(S.body)
      .filter(began)
      .sort()
      .map((start) => ({ start }));
    L.forEach((p, i) => (p.gap = L[i + 1] ? gap_(p.start, L[i + 1].start) : 0));
    // a gap this long or short is more likely a start that wasn't logged
    const known = L.filter((p) => p.gap >= 18 && p.gap <= 50).slice(-8),
      gaps = known.map((p) => p.gap),
      long = gaps.length ? Math.round(gaps.reduce((a, b) => a + b, 0) / gaps.length) : 0;
    return {
      list: L,
      known,
      long,
      low: Math.min(...gaps),
      high: Math.max(...gaps),
      next: long ? add(L.at(-1).start, long) : '',
      at: L.length ? gap_(L.at(-1).start, now()) + 1 : 0,
    };
  });
const short = (k) => dt(k).getDate() + ' ' + MON[dt(k).getMonth()].slice(0, 3);
function ringOf(C) {
  const n = C.long,
    late = C.at > n,
    R = 78,
    p = (i, r) => {
      const a = ((i - 0.5) / n) * 6.2832 - 1.5708;
      return [(100 + Math.cos(a) * r).toFixed(1), (100 + Math.sin(a) * r).toFixed(1)];
    };
  return `<svg class="ring" viewBox="0 0 200 200" role="img" aria-label="${since(C)}. A cycle is usually ${n} days">${Array.from(
    { length: n },
    (_, i) => {
      const [x, y] = p(i + 1, R),
        on = !i;
      return `<circle cx="${x}" cy="${y}" r="${on ? 6.5 : 4}" fill="${on ? '#ee6f86' : i + 1 <= C.at ? '#fff0dc' : '#ffffff40'}"/>`;
    },
  ).join(
    '',
  )}${late ? '' : `<circle cx="${p(C.at, R)[0]}" cy="${p(C.at, R)[1]}" r="11" fill="none" stroke="#ffdf9e" stroke-width="3"/>`}<text x="100" y="100" text-anchor="middle" font-family="Gowun Batang,serif" font-size="44" fill="currentColor">${C.at - 1}</text><text x="100" y="124" text-anchor="middle" font-family="Gowun Dodum,sans-serif" font-size="14" fill="currentColor" opacity=".85">${C.at === 2 ? 'day' : 'days'} since it started</text></svg>`;
}
/* where each ache sits on the drawing: [across, down, width, height] */
const SPOTS = {
  head: [[70, 24, 20, 14]],
  neck: [
    [49, 91, 13, 10],
    [70, 80, 10, 9],
    [91, 91, 13, 10],
  ],
  chest: [[70, 106, 17, 11]],
  arms: [
    [34, 131, 11, 20],
    [106, 131, 11, 20],
  ],
  tummy: [[70, 133, 18, 13]],
  hips: [
    [50, 162, 12, 11],
    [90, 162, 12, 11],
  ],
  legs: [
    [57, 208, 11, 22],
    [83, 208, 11, 22],
  ],
  feet: [
    [55, 258, 14, 9],
    [85, 258, 14, 9],
  ],
  back: [[210, 107, 20, 15]],
  low: [[210, 138, 18, 11]],
};
const SKINS = [
    ['#f8dccb', '#ebc4ae'],
    ['#efc6a6', '#deac8b'],
    ['#e0a987', '#cd9371'],
    ['#b47c5c', '#9d684a'],
    ['#7f5341', '#6a4334'],
  ],
  HAIRS = { short: 'Short hair', long: 'Long hair', bun: 'A bun' };
const looks = () => ({
  hair: HAIRS[set().hair] ? set().hair : 'short',
  skin: SKINS[set().skin] ? set().skin : 1,
});
/* periods are only shown to people who said yes, or who have already marked one */
const cyclic = () => (set().cycle === undefined ? Object.keys(S.body).some(began) : !!set().cycle);
const person = () => {
  const P = body(cur).pain || {},
    { hair: cut, skin: tone } = looks(),
    [skin, shade] = SKINS[tone],
    hair = '#4b2f46',
    bun = cut === 'bun' ? `<circle cx="70" cy="8" r="11" fill="${hair}"/>` : '',
    top = '#c3b1f5',
    trim = '#9f8be6',
    // arms, legs and slippers are the same from both sides
    limbs = `<path d="M50 92Q38 104 34 146" stroke="${skin}" stroke-width="12"/><path d="M90 92Q102 104 106 146" stroke="${skin}" stroke-width="12"/><path d="M58 176Q56 210 57 250" stroke="${skin}" stroke-width="16"/><path d="M82 176Q84 210 83 250" stroke="${skin}" stroke-width="16"/><path d="M57 234v14M83 234v14" stroke="#fff3e2" stroke-width="16.500" stroke-linecap="butt"/>`,
    feet =
      '<path d="M44 262q-2-15 13-15 11 0 11 15z M96 262q2-15-13-15-11 0-11 15z" fill="#f29aae"/>',
    dress = (back) =>
      `<path d="M47 146q23 8 46 0l7 34q-15 6-27 1l-3-11-3 11q-12 5-27-1z" fill="${trim}"/><path d="M56 82q14 9 28 0 13 2 20 11l-10 17-3-3 4 42q-25 9-50 0l4-42-3 3-10-17q7-9 20-11z" fill="${top}"/><path d="M36 93l10 17M104 93l-10 17" stroke="${trim}" stroke-width="3"/>${back ? '' : `<path d="M56 82q14 12 28 0" stroke="${trim}" stroke-width="3" fill="none"/><path d="M76 116a9 9 0 1 0 5 14 11 11 0 0 1-5-14z" fill="#fff3d0"/><circle cx="58" cy="106" r="1.800" fill="#fff3d0"/><circle cx="86" cy="138" r="1.800" fill="#fff3d0"/><circle cx="56" cy="138" r="1.300" fill="#fff3d0"/>`}`;
  return `<svg class="person" viewBox="0 0 280 276" aria-hidden="true"><defs>${[
    '#ffd07a',
    '#ff935c',
    '#f0405f',
  ]
    .map(
      (c, i) =>
        `<radialGradient id="ow${i + 1}"><stop offset=".15" stop-color="${c}"/><stop offset=".6" stop-color="${c}" stop-opacity=".75"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`,
    )
    .join(
      '',
    )}</defs><ellipse cx="70" cy="264" rx="40" ry="6" fill="#0b0723" opacity=".3"/><ellipse cx="210" cy="264" rx="40" ry="6" fill="#0b0723" opacity=".3"/>
<g fill="none" stroke-linecap="round" stroke-linejoin="round">${cut === 'long' ? `<path d="M41 44q-6 34 4 44 25 9 50 0 10-10 4-44z" fill="${hair}"/>` : ''}${bun}${limbs}<path d="M70 66v18" stroke="${shade}" stroke-width="13"/>${feet}${dress(false)}
<circle cx="42" cy="50" r="5" fill="${shade}"/><circle cx="98" cy="50" r="5" fill="${shade}"/><path d="M43 42q0-25 27-25t27 25v6q-2 25-27 25T43 48z" fill="${skin}"/><path d="M39 52Q34 10 70 9t31 43q-6-6-7-17-12-2-20-11-9 12-27 12-1 10-8 16z" fill="${hair}"/><path d="M52 17q10-6 20-4" stroke="#7a5570" stroke-width="3"/>
<path d="M53 50q4 4 9 0M78 50q4 4 9 0" stroke="${hair}" stroke-width="2.200"/><path d="M65 60q5 4.500 10 0" stroke="#a8574f" stroke-width="2.200"/><circle cx="51" cy="58" r="4.500" fill="#ef8f8a" opacity=".55"/><circle cx="89" cy="58" r="4.500" fill="#ef8f8a" opacity=".55"/>${cut === 'long' ? '<path d="M92 27l2.500 5 5.500.7-4 3.800 1 5.500-5-2.700-5 2.700 1-5.500-4-3.800 5.500-.7z" fill="#ffd98c"/>' : ''}
<g transform="translate(140 0)">${limbs}<path d="M70 66v18" stroke="${shade}" stroke-width="13"/>${feet}${dress(true)}${cut === 'long' ? `<path d="M39 46Q36 9 70 9t31 37q3 24-5 36-26 9-52 0-8-12-5-36z" fill="${hair}"/><path d="M58 30q-6 24-2 46M70 26v52M82 30q6 24 2 46" stroke="#6a4763" stroke-width="2"/>` : `<circle cx="70" cy="46" r="27" fill="${skin}"/><path d="M42 48Q39 9 70 9t28 39q0 16-10 22-18 6-36 0-10-6-10-22z" fill="${hair}"/>${bun}`}</g></g>${Object.entries(
    SPOTS,
  )
    .map(
      ([k, L]) =>
        `<g data-a="ache" data-v="${k}">${L.map(([x, y, w, h]) => {
          const n = P[k] || 0;
          return `<ellipse cx="${x}" cy="${y}" rx="${w + 4}" ry="${h + 4}" fill="${n ? `url(#ow${n})` : '#fff'}" fill-opacity="${n ? 1 : 0}"/>${n ? '' : `<circle cx="${x}" cy="${y}" r="2.600" fill="#fff" opacity=".75"/>`}`;
        }).join('')}</g>`,
    )
    .join('')}</svg>`;
};
/* every cycle so far, newest first, with how it compares to the usual one */
const history_ = (C) => {
  const L = C.list,
    most = Math.max(C.at, ...L.map((p) => (p.gap <= 50 ? p.gap : 0)), 1);
  return `<ol class="past">${L.map((p, i) => {
    const on = i === L.length - 1,
      n = on ? C.at - 1 : p.gap,
      odd = !on && !C.known.includes(p),
      far = n - C.long;
    return `<li class="${on ? 'on' : ''}"><span>${short(p.start)}${p.start.slice(0, 4) === now().slice(0, 4) ? '' : ' ' + p.start.slice(0, 4)}</span><i style="width:${Math.max(4, Math.min(100, Math.round((n / most) * 100)))}%"></i><b>${n}</b><small>${on ? 'so far' : odd ? 'not counted' : !far ? 'usual' : `${Math.abs(far)} ${far > 0 ? 'longer' : 'shorter'}`}</small></li>`;
  })
    .reverse()
    .slice(0, 12)
    .join('')}</ol>`;
};
const since = (C) => {
  const n = C.at - 1;
  return n < 1 ? 'Your period started today' : `${pl(n, 'day')} since your last period started`;
};
VIEWS.body = () => {
  const T = now(),
    b = body(cur),
    C = cycles(),
    y = T.slice(0, 4),
    inYear = (f) =>
      Object.keys({ ...S.days, ...S.body }).filter((k) => k.startsWith(y) && f(k)).length,
    from = add(T, -89),
    recent = Object.keys(S.body)
      .filter((k) => k >= from && aches(k).length)
      .sort(),
    tally = Object.entries(
      recent.reduce((a, k) => {
        for (const [p] of aches(k)) (a[p] ??= []).push(k);
        return a;
      }, {}),
    ).sort((a, c) => c[1].length - a[1].length),
    // does an ache keep turning up around the start of a period?
    near = (k) => C.list.some((p) => gap_(p.start, k) >= -3 && gap_(p.start, k) <= 2),
    habit =
      cyclic() &&
      tally.find(
        ([, ks]) => C.list.length > 1 && ks.length > 2 && ks.filter(near).length / ks.length >= 0.6,
      ),
    visits = Object.keys(S.body)
      .filter((k) => body(k).doc)
      .sort()
      .reverse(),
    top = tally[0]?.[1].length || 1;
  return `<div class="gtop"><div><h1>Body log</h1><p class="soft">All of it is optional. It stays with your lake, and never goes into a picture you share.</p>${cyclic() && C.list.length ? `<p class="since"><b>${since(C)}</b>${C.long ? `<span>${C.at - 1 > C.long ? `${pl(C.at - 1 - C.long, 'day')} later than usual` : C.next <= T ? 'The next one could start any day' : `Next one around ${short(C.next)}, in ${pl(gap_(T, C.next), 'day')}`}</span>` : ''}</p>` : ''}</div><div class="daynav"><button data-a="move" data-v="-1" id="bp" aria-label="The day before">‹</button><b>${cur === T ? 'Today' : short(cur)}</b><button data-a="move" data-v="1" id="bn" aria-label="The day after" ${cur >= T ? 'disabled' : ''}>›</button></div></div>
  <div class="bodygrid"><section class="blog"><h2>Anything sore?</h2><p class="soft">Tap a place. Tap again for worse, and once more to clear it.</p><div class="who">${person()}<div class="aches">${Object.entries(
    ACHES,
  )
    .map(([k, t]) => {
      const n = b.pain?.[k] || 0;
      return `<button id="ac-${k}" data-a="ache" data-v="${k}" data-n="${n}" aria-label="${t}${n ? ', ' + HURT[n] : ''}" aria-pressed="${n > 0}"><span>${t}</span><i></i><i></i><i></i></button>`;
    })
    .join('')}</div></div>
  <h2>And also</h2><div class="also2">${cyclic() ? `<button class="where" id="period" style="--k:#ee6f86" data-a="period" aria-pressed="${began(cur)}">Period started</button>` : ''}<button class="where" id="sick" style="--k:#8fb7ea" data-a="sick" aria-pressed="${!!b.sick}">Sick day</button><button class="where" id="doc" style="--k:#7fcab8" data-a="doc" aria-pressed="${!!b.doc}">${b.doc ? 'Saw ' + esc(b.doc) : 'Saw a doctor'}</button></div>${b.note ? `<p class="soft" style="margin-top:10px;white-space:pre-line">${esc(b.note)}</p>` : ''}</section>
  <section class="bstat">${
    cyclic()
      ? `<h2>Your cycle</h2>${
          !C.list.length
            ? '<p class="soft">Mark the day a period starts. After two of them this shows how long your cycle is and when the next may come.</p>'
            : C.long
              ? `<div class="cyc">${ringOf(C)}<dl><div><dt>Usual length</dt><dd>${pl(C.long, 'day')}</dd></div><div><dt>Shortest and longest</dt><dd>${C.low} and ${C.high}</dd></div><div><dt>Next one</dt><dd>${C.next < T ? 'any day' : 'around ' + short(C.next)}</dd>${C.low < C.high ? `<span>${short(add(C.list.at(-1).start, C.low))} to ${short(add(C.list.at(-1).start, C.high))}, going by your past ones</span>` : ''}</div></dl></div>`
              : '<p class="soft">Mark one more start and this shows how long your cycle is.</p>'
        }${
          C.list.length
            ? `<h3>Every cycle so far</h3>${history_(C)}<p class="soft">${
                C.known.length > 2
                  ? C.high - C.low <= 7
                    ? `Your last ${C.known.length} stayed within ${pl(C.high - C.low, 'day')} of each other.`
                    : `Your last ${C.known.length} varied by up to ${C.high - C.low} days. If that’s new for you, it’s worth mentioning to a doctor.`
                  : 'The more starts you mark, the better the guess.'
              }</p>`
            : ''
        }${btn('oldperiod', '', 'Add an earlier start date')}`
      : set().cycle === undefined
        ? `<div class="asked"><h2>Do you want to track periods?</h2><p class="soft">It adds one button and shows your cycle here. You can change this any time.</p><div class="duo">${btn('cycle', 1, 'Yes, add it')}${btn('cycle', 0, 'No, leave it out')}</div></div>`
        : ''
  }
  <h2>Aches, last three months</h2>${
    tally.length
      ? `<div class="tally">${tally.map(([p, ks]) => `<div><span>${ACHES[p]}</span><i style="width:${Math.round((ks.length / top) * 100)}%"></i><b>${ks.length}</b></div>`).join('')}</div>${habit ? `<p class="soft">${habit[1].filter(near).length} of ${habit[1].length} “${ACHES[habit[0]].toLowerCase()}” days were within a few days of a period starting.</p>` : ''}`
      : '<p class="soft">None logged. Lovely.</p>'
  }
  <h2>${y} in days</h2><div class="year6">${[
    [inYear((k) => day(k).heart), 'with a heart', '#ee6f86'],
    [inYear((k) => day(k).where === 'wfh'), 'from home', SPENT.wfh[1]],
    [inYear((k) => day(k).where === 'leave'), 'on leave', SPENT.leave[1]],
    [inYear((k) => day(k).where === 'holiday'), 'holidays', SPENT.holiday[1]],
    [inYear((k) => body(k).sick), 'sick', '#8fb7ea'],
    [inYear((k) => body(k).doc), 'doctor visits', '#7fcab8'],
  ]
    .map(([n, t, c]) => `<div style="--k:${c}"><b>${n}</b><span>${t}</span></div>`)
    .join('')}</div>${
    visits.length
      ? `<ul class="visits">${visits
          .slice(0, 6)
          .map(
            (k) =>
              `<li><b>${esc(body(k).doc)}</b><span class="soft">${pretty(k)}</span>${body(k).note ? `<p class="soft">${esc(body(k).note)}</p>` : ''}</li>`,
          )
          .join('')}</ul>`
      : ''
  }
  <p class="soft sm" style="margin-top:22px">These are sums from the days you marked, so dates ahead are guesses. They aren't medical advice${cyclic() ? " and shouldn't be used to plan or prevent a pregnancy" : ''}. If something is new, very painful or worrying, please see a doctor.</p>
  <h2>Make it look like you</h2><div class="also2">${Object.entries(HAIRS)
    .map(
      ([k, t]) =>
        `<button class="where" id="hair-${k}" style="--k:#c3b1f5" data-a="hair" data-v="${k}" aria-pressed="${looks().hair === k}">${t}</button>`,
    )
    .join('')}</div><div class="skins" role="group" aria-label="Skin">${SKINS.map(
    ([c], i) =>
      `<button id="skin-${i}" style="--k:${c}" data-a="skin" data-v="${i}" aria-label="Skin ${i + 1} of ${SKINS.length}" aria-pressed="${looks().skin === i}"></button>`,
  ).join(
    '',
  )}</div>${set().cycle === undefined ? '' : btn('cycle', cyclic() ? 0 : 1, cyclic() ? 'Leave periods out' : 'Track periods too')}</section></div>`;
};
PARENT.body = 'journal';
Object.assign(A, {
  heart() {
    edit(cur, (d) => (d.heart = d.heart ? 0 : 1));
  },
  where(v) {
    edit(cur, (d) => (d.where = d.where === v ? '' : v));
  },
  ache(v) {
    editBody(cur, (b) => {
      b.pain = b.pain || {};
      b.pain[v] = ((b.pain[v] || 0) + 1) % 4;
    });
  },
  period() {
    editBody(cur, (b) => {
      const was = began(cur);
      delete b.flow;
      b.period = was ? 0 : 1;
    });
  },
  sick() {
    editBody(cur, (b) => (b.sick = b.sick ? 0 : 1));
  },
  doc() {
    const k = cur,
      b = body(k);
    form(
      'Doctor’s visit',
      [
        [
          'doc',
          'Who did you see?',
          'text',
          b.doc || '',
          'maxlength="80" placeholder="Dentist, Dr Rao…"',
        ],
        ['note', 'What did they say? (optional)', 'area', b.note || ''],
      ],
      (r) => editBody(k, (o) => Object.assign(o, { doc: r.doc || 'a doctor', note: r.note })),
      b.doc && (() => editBody(k, (o) => (o.doc = o.note = ''))),
    );
  },
  oldperiod() {
    form(
      'When did it start?',
      [['on', 'First day of the period', 'date', '', `required max="${now()}"`]],
      (r) => DATE.test(r.on) && r.on <= now() && editBody(r.on, (b) => (b.period = 1)),
    );
  },
  hair(v) {
    put('settings', 'main', { ...set(), hair: v });
  },
  skin(v) {
    put('settings', 'main', { ...set(), skin: +v });
  },
  cycle(v) {
    put('settings', 'main', { ...set(), cycle: +v });
  },
  quiet() {
    put('settings', 'main', { ...set(), quiet: set().quiet ? 0 : 1 });
  },
});
