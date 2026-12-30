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
const HURT = ['', 'a little', 'some', 'a lot'],
  FLOW = ['None', 'Spotting', 'Light', 'Medium', 'Heavy'];
const body = (k) => S.body[k] || {},
  aches = (k) => Object.entries(body(k).pain || {}).filter(([p, n]) => ACHES[p] && n > 0 && n < 4),
  placeOf = (k) => SPENT[day(k).where];
function editBody(k, f) {
  const b = structuredClone(S.body[k] || {});
  f(b);
  for (const p in b.pain) if (!b.pain[p]) delete b.pain[p];
  if (b.pain && !Object.keys(b.pain).length) delete b.pain;
  for (const n of ['flow', 'sick', 'doc', 'note']) if (!b[n]) delete b[n];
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
      body(cur).flow && 'period',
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

/* ---------- periods and cycles, worked out from the days marked ---------- */
/* A period is a run of marked days with gaps of no more than two. Spotting alone doesn't start one. */
const cycles = () =>
  count('cycles', () => {
    const P = [];
    for (const k of Object.keys(S.body)
      .filter((k) => body(k).flow > 0)
      .sort()) {
      const p = P.at(-1);
      if (p && gap_(p.end, k) <= 3) {
        p.end = k;
        p.real ||= body(k).flow > 1;
      } else P.push({ start: k, end: k, real: body(k).flow > 1 });
    }
    const L = P.filter((p) => p.real).map((p) => ({ ...p, days: gap_(p.start, p.end) + 1 }));
    L.forEach((p, i) => (p.gap = L[i + 1] ? gap_(p.start, L[i + 1].start) : 0));
    // a gap this long or short is more likely a period that wasn't logged
    const known = L.filter((p) => p.gap >= 18 && p.gap <= 50).slice(-8),
      mean = (a) => Math.round(a.reduce((x, y) => x + y, 0) / a.length),
      gaps = known.map((p) => p.gap),
      done = L.filter((p, i) => i < L.length - 1 || gap_(p.end, now()) > 2).slice(-8);
    const long = gaps.length ? mean(gaps) : 0;
    return {
      list: L,
      known,
      long,
      low: Math.min(...gaps),
      high: Math.max(...gaps),
      lasts: done.length ? mean(done.map((p) => p.days)) : 0,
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
  return `<svg class="ring" viewBox="0 0 200 200" role="img" aria-label="Day ${C.at} of a cycle that is usually ${n} days">${Array.from(
    { length: n },
    (_, i) => {
      const [x, y] = p(i + 1, R),
        on = i < C.lasts;
      return `<circle cx="${x}" cy="${y}" r="${on ? 6.5 : 4}" fill="${on ? '#ee6f86' : i + 1 <= C.at ? '#fff0dc' : '#ffffff40'}"/>`;
    },
  ).join(
    '',
  )}${late ? '' : `<circle cx="${p(C.at, R)[0]}" cy="${p(C.at, R)[1]}" r="11" fill="none" stroke="#ffdf9e" stroke-width="3"/>`}<text x="100" y="100" text-anchor="middle" font-family="Gowun Batang,serif" font-size="34" fill="currentColor">Day ${C.at}</text><text x="100" y="124" text-anchor="middle" font-family="Gowun Dodum,sans-serif" font-size="14" fill="currentColor" opacity=".85">${late ? `${pl(C.at - n, 'day')} past usual` : `of about ${n}`}</text></svg>`;
}
const person = () => {
  const P = body(cur).pain || {},
    f = (k) => ['#f3d9cf', '#ffd07a', '#ff9f6b', '#e95d72'][P[k] || 0],
    z = (k, d) => `<g data-a="ache" data-v="${k}" fill="${f(k)}">${d}</g>`;
  return `<svg class="person" viewBox="0 0 250 270" aria-hidden="true">
${z('arms', '<path d="M36 84q-14 34-16 72" stroke="' + f('arms') + '" stroke-width="15" stroke-linecap="round" fill="none"/><path d="M92 84q14 34 16 72" stroke="' + f('arms') + '" stroke-width="15" stroke-linecap="round" fill="none"/>')}
${z('legs', '<path d="M52 168v70M76 168v70" stroke="' + f('legs') + '" stroke-width="19" stroke-linecap="round"/>')}
${z('feet', '<ellipse cx="48" cy="254" rx="15" ry="8"/><ellipse cx="80" cy="254" rx="15" ry="8"/>')}
${z('chest', '<path d="M38 76q26-10 52 0l-3 34H41z"/>')}${z('tummy', '<path d="M41 111h46l2 28H39z"/>')}${z('hips', '<path d="M39 140h50l3 24q-28 12-56 0z"/>')}
${z('neck', '<path d="M57 54h14v12q14 2 24 12-31-9-62 0 10-10 24-12z"/>')}${z('head', '<circle cx="64" cy="34" r="23"/>')}
<path d="M41 32q0-24 23-24t23 24q-10-3-14-12-12 12-32 12z" fill="#5b3f63"/><g fill="#5b3f63"><circle cx="56" cy="36" r="2"/><circle cx="72" cy="36" r="2"/></g><path d="M59 44q5 4 10 0" stroke="#5b3f63" stroke-width="2" fill="none" stroke-linecap="round"/>
<g transform="translate(126 0)"><path d="M36 84q-14 34-16 72M92 84q14 34 16 72" stroke="#e6cbc4" stroke-width="15" stroke-linecap="round" fill="none"/><path d="M52 168v70M76 168v70" stroke="#e6cbc4" stroke-width="19" stroke-linecap="round"/><ellipse cx="48" cy="252" rx="13" ry="7" fill="#e6cbc4"/><ellipse cx="80" cy="252" rx="13" ry="7" fill="#e6cbc4"/><path d="M57 54h14v12q14 2 24 12-31-9-62 0 10-10 24-12z" fill="#e6cbc4"/>${z('back', '<path d="M36 78q28-12 56 0l-5 34H41z"/>')}${z('low', '<path d="M41 113h46l2 27H39z"/>')}<path d="M39 141h50l3 24q-28 12-56 0z" fill="#e6cbc4"/><circle cx="64" cy="34" r="23" fill="#5b3f63"/><path d="M50 48q-6 16-2 30 16 8 32 0 4-14-2-30z" fill="#5b3f63"/></g></svg>`;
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
    habit = tally.find(
      ([, ks]) => C.list.length > 1 && ks.length > 2 && ks.filter(near).length / ks.length >= 0.6,
    ),
    visits = Object.keys(S.body)
      .filter((k) => body(k).doc)
      .sort()
      .reverse(),
    top = tally[0]?.[1].length || 1;
  return `<div class="gtop"><div><h1>Body log</h1><p class="soft">All of it is optional. It stays with your lake, and never goes into a picture you share.</p></div><div class="daynav"><button data-a="move" data-v="-1" id="bp" aria-label="The day before">‹</button><b>${cur === T ? 'Today' : short(cur)}</b><button data-a="move" data-v="1" id="bn" aria-label="The day after" ${cur >= T ? 'disabled' : ''}>›</button></div></div>
  <div class="bodygrid"><section class="blog"><h2>Anything sore?</h2><p class="soft">Tap a place. Tap again for worse, and once more to clear it.</p><div class="who">${person()}<div class="aches">${Object.entries(
    ACHES,
  )
    .map(([k, t]) => {
      const n = b.pain?.[k] || 0;
      return `<button id="ac-${k}" data-a="ache" data-v="${k}" data-n="${n}" aria-label="${t}${n ? ', ' + HURT[n] : ''}" aria-pressed="${n > 0}"><span>${t}</span><i></i><i></i><i></i></button>`;
    })
    .join('')}</div></div>
  <h2>Period</h2><div class="flow" role="group" aria-label="Period">${FLOW.map(
    (t, i) =>
      `<button id="fl-${i}" data-a="flow" data-v="${i}" style="--z:${[14, 14, 19, 25, 31][i]}px" aria-pressed="${(b.flow || 0) === i}">${dropSvg}<span>${t}</span></button>`,
  ).join('')}</div>
  <h2>And also</h2><div class="also2"><button class="where" id="sick" style="--k:#8fb7ea" data-a="sick" aria-pressed="${!!b.sick}">Sick day</button><button class="where" id="doc" style="--k:#7fcab8" data-a="doc" aria-pressed="${!!b.doc}">${b.doc ? 'Saw ' + esc(b.doc) : 'Saw a doctor'}</button></div>${b.note ? `<p class="soft" style="margin-top:10px;white-space:pre-line">${esc(b.note)}</p>` : ''}</section>
  <section class="bstat"><h2>Your cycle</h2>${
    C.long
      ? `<div class="cyc">${ringOf(C)}<dl><div><dt>Usually</dt><dd>${pl(C.long, 'day')}</dd>${C.known.length > 1 && C.low !== C.high ? `<span>between ${C.low} and ${C.high}</span>` : ''}</div><div><dt>Lasts</dt><dd>about ${pl(C.lasts, 'day')}</dd></div><div><dt>Next one</dt><dd>${C.next < T ? 'any day' : 'around ' + short(C.next)}</dd></div></dl></div><div class="bars" role="img" aria-label="The last cycles were ${C.known.map((p) => p.gap).join(', ')} days">${C.known.map((p) => `<div><b>${p.gap}</b><i style="height:${Math.round((p.gap / Math.max(...C.known.map((q) => q.gap))) * 84)}px"></i><span>${short(p.start)}</span></div>`).join('')}</div>`
      : `<p class="soft">${C.list.length ? `One period so far, from ${short(C.list[0].start)}. After the next one I can show how long your cycle is.` : 'Mark two periods and this turns into your cycle: how long it is, how long it lasts and when the next may come. You can go back and fill in old dates too.'}</p>`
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
  <p class="soft sm" style="margin-top:22px">These are sums from the days you marked, so dates ahead are guesses. They aren't medical advice and shouldn't be used to plan or prevent a pregnancy. If something is new, very painful or worrying, please see a doctor.</p></section></div>`;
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
  flow(v) {
    editBody(cur, (b) => (b.flow = b.flow === +v ? 0 : +v));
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
  quiet() {
    put('settings', 'main', { ...set(), quiet: set().quiet ? 0 : 1 });
  },
});
