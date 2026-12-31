/* ---------- post office: every application is a letter ---------- */
/* What the letters are about. Everyone can pick one of these and then rename any of it. */
const KINDS_ = {
  jobs: {
    t: 'Jobs',
    a: 'Company',
    b: 'Role',
    who: 'Someone who could refer you',
    link: 'the posting',
    add: 'Add a role',
    shelves: ['To send', 'Sent', 'Writing back', 'Offers', 'Put away'],
  },
  study: {
    t: 'Courses',
    a: 'School or university',
    b: 'Course',
    who: 'Someone who studied there',
    link: 'the course page',
    add: 'Add a course',
    shelves: ['To send', 'Sent', 'Writing back', 'Places offered', 'Put away'],
  },
  clients: {
    t: 'Clients',
    a: 'Client',
    b: 'Project',
    who: 'Who introduced you',
    link: 'the brief',
    add: 'Add a project',
    shelves: ['To pitch', 'Pitched', 'Talking', 'Won', 'Put away'],
  },
  homes: {
    t: 'A home',
    a: 'Address or area',
    b: 'What it is',
    who: 'Agent or owner',
    link: 'the listing',
    add: 'Add a place',
    shelves: ['To ask about', 'Asked', 'Viewing', 'Said yes', 'Put away'],
  },
  other: {
    t: 'Something else',
    a: 'Who to',
    b: 'What about',
    who: 'Someone who can help',
    link: 'the page',
    add: 'Add a letter',
    shelves: ['To send', 'Sent', 'Writing back', 'Yes', 'Put away'],
  },
};
const SHELF = [
  ['todo', '#e8b04a'],
  ['sent', '#5aa0d8'],
  ['talk', '#e27d60'],
  ['offer', '#6fae7c'],
  ['closed', '#a99b86'],
];
const office = () => S.settings.post || {};
const words_ = () => {
  const o = office(),
    k = KINDS_[o.kind] || KINDS_.jobs,
    own = (v, d) => (typeof v === 'string' && v.trim()) || d;
  return {
    ...k,
    a: own(o.a, k.a),
    b: own(o.b, k.b),
    shelves: k.shelves.map((d, i) => own(o['shelf' + i], d)),
  };
};
const stages = () => words_().shelves.map((t, i) => [SHELF[i][0], esc(t), SHELF[i][1]]);
const STAMPS = ['#d6413f', '#2f6f9f', '#3f8f6b', '#b5527e', '#d98324', '#6a55b3'];
const post = { tab: 'todo', q: '', open: '', more: 0 };
const letters = () => vals(S.jobs, (a, b) => (b.at || 0) - (a.at || 0));
const stageOf = (j) => (SHELF.some((s) => s[0] === j.stage) ? j.stage : 'todo');
const web = (u) => (/^https:\/\/[^\s"<>]+$/i.test(u || '') ? u : '');
/* the letter to send today: the nearest deadline still ahead, then the newest, skipping ones set aside */
function todaysLetter() {
  const T = now();
  return letters()
    .filter((j) => stageOf(j) === 'todo' && !(j.later > T))
    .sort(
      (a, b) =>
        (a.by >= T ? a.by : '9').localeCompare(b.by >= T ? b.by : '9') || (b.at || 0) - (a.at || 0),
    )[0];
}
const stamp = (j, w = 62) => {
  const c = STAMPS[Math.floor(hash(j.company || '?') * STAMPS.length)],
    l = (j.company || '?')[0].toUpperCase();
  return `<svg class="stampy" viewBox="0 0 62 74" width="${w}" aria-hidden="true"><path d="M3 3h56v68H3z" fill="#fffaf0" stroke="#fffaf0" stroke-width="6" stroke-dasharray="0 7.100" stroke-linecap="round"/><path d="M7 7h48v60H7z" fill="${c}"/><circle cx="31" cy="33" r="18" fill="#fff" opacity=".22"/><text x="31" y="44" text-anchor="middle" font-family="Caprasimo,serif" font-size="30" fill="#fffaf0">${esc(l)}</text></svg>`;
};
const mark = (t) =>
  `<svg class="mark" viewBox="0 0 130 60" aria-hidden="true"><g fill="none" stroke="#1d3557" stroke-width="2"><circle cx="30" cy="30" r="25"/><circle cx="30" cy="30" r="19"/><path d="M58 16q12-7 24 0t24 0 24 0M58 26q12-7 24 0t24 0 24 0M58 36q12-7 24 0t24 0 24 0M58 46q12-7 24 0t24 0 24 0"/></g><text x="30" y="34" text-anchor="middle" font-family="Gabarito,sans-serif" font-weight="700" font-size="11" fill="#1d3557">${esc(t)}</text></svg>`;
function postRoom() {
  const all = letters(),
    T = now(),
    n = (k) => all.filter((j) => stageOf(j) === k).length,
    j = todaysLetter(),
    q = post.q.toLowerCase(),
    hit = (x) =>
      !q || [x.company, x.role, x.place, x.kind, x.notes].join(' ').toLowerCase().includes(q),
    list = all.filter((x) => (q ? hit(x) : stageOf(x) === post.tab)),
    show = list.slice(0, 12 + post.more),
    W = words_();
  if (!all.length)
    return `<header class="pohead"><h1>The post office</h1><p>Every application is a letter. Write one, send it, and see who writes back.</p></header>${about()}<div class="poempty">${stamp({ company: 'You' }, 92)}<h2>No letters yet</h2><p>Add the first one, or paste a list you already keep in a spreadsheet.</p><button class="big" id="po-new" data-a="ponew">${esc(W.add)}</button><button class="quiet" id="po-paste" data-a="popaste">Paste from a spreadsheet</button></div>${finder()}${mineToo()}`;
  const line = (x) => {
    const k = stageOf(x),
      u = web(x.link),
      op = post.open === x.id;
    return `<li class="env ${op ? 'open' : ''}"><button id="po-${esc(x.id)}" data-a="poopen" data-v="${esc(x.id)}" aria-expanded="${op}">${stamp(x, 44)}<span><b>${esc(x.company)}</b><span>${esc(x.role)}</span><small>${[esc(x.place), x.by ? 'by ' + pretty(x.by) : ''].filter(Boolean).join(' · ')}</small></span></button>${
      op
        ? `<div class="inside">${x.next ? `<p><b>Next</b> ${esc(x.next)}</p>` : ''}${x.who ? `<p><b>Knows someone</b> ${esc(x.who)}</p>` : ''}${x.sent ? `<p><b>Sent</b> ${pretty(x.sent)}</p>` : ''}${x.notes ? `<p>${esc(x.notes)}</p>` : ''}<label for="ps-${esc(x.id)}">Where is this letter?</label><select id="ps-${esc(x.id)}" data-job="${esc(x.id)}">${stages()
            .map(([a, b]) => `<option value="${a}" ${a === k ? 'selected' : ''}>${b}</option>`)
            .join(
              '',
            )}</select><div class="acts">${u ? `<a href="${esc(u)}" target="_blank" rel="noopener">Open ${W.link}</a>` : ''}<button id="pe-${esc(x.id)}" data-a="ponew" data-v="${esc(x.id)}">Edit</button></div></div>`
        : ''
    }</li>`;
  };
  return `<header class="pohead"><h1>The post office</h1><p>${n('sent') + n('talk') + n('offer') ? pl(n('sent') + n('talk') + n('offer'), 'letter') + ' out in the world.' : 'Nothing sent yet. One is a good start.'}</p></header>
  ${j ? `<section class="letter"><p class="polabel">Today's letter</p>${stamp(j)}<h2>${esc(j.company)}</h2><p class="role">${esc(j.role)}</p><p class="where">${[esc(j.place), esc(j.kind)].filter(Boolean).join(' · ')}</p>${j.next ? `<p class="nextup">${esc(j.next)}${j.by ? ', by ' + pretty(j.by) : ''}</p>` : ''}<div class="acts">${web(j.link) ? `<a class="big" id="po-go" href="${esc(web(j.link))}" target="_blank" rel="noopener">Open ${W.link}</a>` : ''}<button class="${web(j.link) ? 'quiet' : 'big'}" id="po-sent" data-a="posent" data-v="${esc(j.id)}">I sent it</button></div><div class="acts small"><button id="po-later" data-a="polater" data-v="${esc(j.id)}">Not today</button><button id="po-away" data-a="poaway" data-v="${esc(j.id)}">Not for me</button></div></section>` : `<section class="letter done">${mark(dt(T).getDate() + ' ' + MON[dt(T).getMonth()].slice(0, 3).toUpperCase())}<h2>Nothing to send today</h2><p>The rest can wait.</p></section>`}
  <input id="po-q" type="search" placeholder="Find a letter" aria-label="Find a letter by company, role or place" value="${esc(post.q)}">
  <div class="shelves" role="group" aria-label="Shelves">${stages()
    .map(
      ([k, t, c]) =>
        `<button id="pt-${k}" data-a="potab" data-v="${k}" aria-pressed="${!q && post.tab === k}" style="--c:${c}"><b>${n(k)}</b><span>${t}</span></button>`,
    )
    .join('')}</div>
  ${list.length ? `<ul class="envs">${show.map(line).join('')}</ul>${list.length > show.length ? `<button class="quiet wide" id="po-more" data-a="pomore">Show ${Math.min(12, list.length - show.length)} more</button>` : ''}` : `<p class="ponone">${q ? 'No letter matches that.' : 'This shelf is empty.'}</p>`}
  <div class="acts end"><button class="big" id="po-new" data-a="ponew">${esc(W.add)}</button><button class="quiet" id="po-paste" data-a="popaste">Paste from a spreadsheet</button></div>${finder()}${mineToo()}`;
}
const about = () =>
  `<h2 class="poask">What are your letters about?</h2><div class="pokinds" role="group" aria-label="What your letters are about">${Object.entries(
    KINDS_,
  )
    .map(
      ([k, x]) =>
        `<button id="pk-${k}" data-a="pokind" data-v="${k}" aria-pressed="${(office().kind || 'jobs') === k}">${x.t}</button>`,
    )
    .join('')}</div>`;
const mineToo = () =>
  '<p class="pomine"><button class="link" id="po-mine" data-a="pomine">Change what this room is for, or rename the shelves</button></p>';
/* ---- looking for new postings: the answers become a search on someone else's site */
const LEVELS = [
    ['', 'Any level'],
    ['1', 'Internship'],
    ['2', 'First job or entry level'],
    ['3', 'A few years in'],
    ['4', 'Senior'],
  ],
  WHERE = [
    ['', 'Anywhere is fine'],
    ['2', 'Remote'],
    ['3', 'Partly from home'],
    ['1', 'On site'],
  ];
function finder() {
  const k = office().kind || 'jobs',
    f = office().find || {};
  if (k !== 'jobs' && k !== 'study') return '';
  const jobs = k === 'jobs';
  if (!f.what)
    return `<section class="pofind"><h2>Find new ${jobs ? 'postings' : 'courses'}</h2><p>Answer ${jobs ? 'four' : 'two'} short questions and get searches made for you.</p><button class="quiet" id="po-find" data-a="pofind">Set it up</button></section>`;
  const say = (l, v) => (v ? l.find((x) => x[0] === v)?.[1].toLowerCase() || '' : ''),
    level = say(LEVELS, f.lv),
    how = say(WHERE, f.how),
    q = [
      level.replace('first job or ', '').replace('a few years in', ''),
      f.what,
      how === 'remote' ? 'remote' : '',
    ]
      .filter(Boolean)
      .join(' '),
    P = (o) => new URLSearchParams(Object.entries(o).filter((x) => x[1])).toString(),
    L = jobs
      ? [
          [
            'LinkedIn',
            'https://www.linkedin.com/jobs/search/?' +
              P({ keywords: f.what, location: f.where, f_E: f.lv, f_WT: f.how }),
          ],
          ['Indeed', 'https://www.indeed.com/jobs?' + P({ q, l: f.where })],
          [
            'Google',
            'https://www.google.com/search?' + P({ q: `${q} jobs ${f.where || ''}`.trim() }),
          ],
        ]
      : [
          [
            'Google',
            'https://www.google.com/search?' + P({ q: `${f.what} course ${f.where || ''}`.trim() }),
          ],
        ];
  return `<section class="pofind"><h2>Find new ${jobs ? 'postings' : 'courses'}</h2><p>${esc(cap([f.what, f.where && 'in ' + f.where, level, how].filter(Boolean).join(', ')))}</p><div class="acts">${L.map(([t, u]) => `<a class="quiet" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${t}</a>`).join('')}<button id="po-find" data-a="pofind">Change</button></div><small>These open another site, which will see the search. Copy anything good back here.</small></section>`;
}
/* reads rows copied from a spreadsheet: tabs between cells, quotes around cells with line breaks */
function sheetRows(t) {
  const out = [[]];
  let c = '',
    q = false;
  for (let i = 0; i < t.length; i++) {
    const x = t[i];
    if (q) {
      if (x === '"' && t[i + 1] === '"') {
        c += '"';
        i++;
      } else if (x === '"') q = false;
      else c += x;
    } else if (x === '"' && !c) q = true;
    else if (x === '\t') {
      out.at(-1).push(c.trim());
      c = '';
    } else if (x === '\n') {
      out.at(-1).push(c.trim());
      c = '';
      out.push([]);
    } else if (x !== '\r') c += x;
  }
  out.at(-1).push(c.trim());
  return out.filter((r) => r.some(Boolean));
}
const COLS = {
  company:
    /^(company|employer|organi[sz]ation|school|university|college|client|address|area|who to)/i,
  role: /^(role$|job title|position|title|job$|course|program|project|what )/i,
  stage: /^(status|stage)/i,
  who: /referral|contact/i,
  sent: /(date applied|applied on|date sent)/i,
  by: /(next step date|deadline|due|follow.?up date)/i,
  next: /^(next step|next action)$/i,
  kind: /^(role type|type|category)/i,
  place: /^(location|city|place)/i,
  link: /^(link|url|posting)/i,
  notes: /^notes?/i,
};
const toStage = (t = '') =>
  /offer/i.test(t) && !/not/i.test(t)
    ? 'offer'
    : /interview|screen|assessment|talk/i.test(t)
      ? 'talk'
      : /reject|withdraw|not |closed|declin/i.test(t)
        ? 'closed'
        : /^(applied|sent|submitted)/i.test(t)
          ? 'sent'
          : 'todo';
const toDate = (t) => {
  if (/^\d{4}-\d\d-\d\d/.test(t || '')) return t.slice(0, 10);
  const d = t && /\d{4}|[a-z]{3}/i.test(t) ? new Date(t) : null;
  return d && !isNaN(d) ? key(d) : '';
};
function readJobs(t) {
  const [head, ...body] = sheetRows(t),
    at = {};
  (head || []).forEach((h, i) => {
    // the names they gave the two main columns always count
    const l = h.toLowerCase();
    if (!('company' in at) && l === words_().a.toLowerCase()) return (at.company = i);
    if (!('role' in at) && l === words_().b.toLowerCase()) return (at.role = i);
    for (const k in COLS) if (!(k in at) && COLS[k].test(h)) return (at[k] = i);
  });
  if (!('company' in at) || !('role' in at)) return null;
  return body
    .map((r) => {
      const g = (k) => (k in at ? r[at[k]] || '' : '');
      return {
        company: g('company'),
        role: g('role'),
        stage: toStage(g('stage')),
        who: g('who'),
        sent: toDate(g('sent')),
        next: g('next'),
        by: toDate(g('by')),
        kind: g('kind'),
        place: g('place'),
        link: web((g('link').match(/https:\/\/[^\s)]+/) || [''])[0]),
        notes: g('notes'),
      };
    })
    .filter((j) => j.company && j.role);
}
const jobKey = (j) =>
  slug(j.company + ' ' + j.role + ' ' + (j.place || '')).slice(0, 50) +
  '-' +
  Math.floor(hash(j.company + j.role + (j.link || '')) * 1e6).toString(36);
Object.assign(A, {
  potab(v) {
    Object.assign(post, { tab: v, q: '', open: '', more: 0 });
    draw();
  },
  poopen(v) {
    post.open = post.open === v ? '' : v;
    draw();
  },
  pomore() {
    post.more += 12;
    draw();
  },
  posent(v) {
    const j = S.jobs[v];
    if (put('jobs', v, { ...j, stage: 'sent', sent: now() }))
      toast('Posted. Well done', () => put('jobs', v, j));
  },
  polater(v) {
    const j = S.jobs[v];
    if (put('jobs', v, { ...j, later: add(now(), 3) }))
      toast('Set aside for three days', () => put('jobs', v, j));
  },
  poaway(v) {
    const j = S.jobs[v];
    if (put('jobs', v, { ...j, stage: 'closed' })) toast('Put away', () => put('jobs', v, j));
  },
  ponew(v) {
    const j = S.jobs[v] || {},
      W = words_();
    form(
      S.jobs[v] ? 'Edit this letter' : 'A new letter',
      [
        ['company', esc(W.a), 'text', j.company, 'required maxlength="80"'],
        ['role', esc(W.b), 'text', j.role, 'required maxlength="160"'],
        ['link', 'Link to ' + W.link, 'url', j.link, 'placeholder="https://"'],
        ['place', 'Where', 'text', j.place, 'maxlength="80"'],
        ['next', 'Next step', 'text', j.next, 'maxlength="160"'],
        ['by', 'Do it by', 'date', j.by, ''],
        ['who', W.who, 'text', j.who, 'maxlength="100"'],
        ['notes', 'Notes', 'area', j.notes],
      ],
      (r) => put('jobs', S.jobs[v] ? v : jobKey(r), { stage: 'todo', at: Date.now(), ...j, ...r }),
      S.jobs[v] && (() => remove('jobs', v, 'Thrown away')),
    );
  },
  pokind(v) {
    if (KINDS_[v]) put('settings', 'post', { find: office().find, kind: v });
    draw();
  },
  pomine() {
    const o = office(),
      W = words_();
    form(
      'Make this room yours',
      [
        [
          'kind',
          'What are your letters about?',
          'sel',
          o.kind || 'jobs',
          Object.entries(KINDS_).map(([k, x]) => [k, x.t]),
        ],
        ['a', 'First line of each letter', 'text', W.a, 'maxlength="30"'],
        ['b', 'Second line', 'text', W.b, 'maxlength="30"'],
        ...W.shelves.map((t, i) => ['shelf' + i, 'Shelf ' + (i + 1), 'text', t, 'maxlength="18"']),
      ],
      (r) => {
        // names that were left alone follow the kind of letter
        const same = KINDS_[o.kind] || KINDS_.jobs,
          was = {
            a: same.a,
            b: same.b,
            ...Object.fromEntries(same.shelves.map((t, i) => ['shelf' + i, t])),
          },
          out = { find: o.find, kind: r.kind };
        for (const k in was) if (r[k] && r[k] !== was[k]) out[k] = r[k];
        put('settings', 'post', out);
      },
    );
  },
  pofind() {
    const f = office().find || {},
      jobs = (office().kind || 'jobs') === 'jobs';
    form(
      jobs ? 'What kind of job?' : 'What do you want to study?',
      [
        [
          'what',
          jobs ? 'Role or skill' : 'Subject',
          'text',
          f.what || '',
          'required maxlength="80"',
        ],
        ['where', 'City or country (optional)', 'text', f.where || '', 'maxlength="60"'],
        ...(jobs
          ? [
              ['lv', 'Level', 'sel', f.lv || '', LEVELS],
              ['how', 'Where you work', 'sel', f.how || '', WHERE],
            ]
          : []),
      ],
      (r) => put('settings', 'post', { ...office(), find: r }),
    );
  },
  popaste() {
    form(
      'Paste from a spreadsheet',
      [
        [
          't',
          'Copy the rows, with the headings, and paste them here. Ones you already have stay as they are.',
          'area',
          '',
          'required',
        ],
      ],
      (r) => {
        const got = readJobs(r.t);
        if (!got) {
          toast(`I need a heading row with ${words_().a} and ${words_().b}`);
          return false;
        }
        const T = Date.now(),
          fresh = got.filter((j) => !S.jobs[jobKey(j)]);
        fresh.forEach((j, i) => put('jobs', jobKey(j), { ...j, at: T + i }));
        toast(
          fresh.length
            ? pl(fresh.length, 'new letter') + ' on the shelves'
            : 'You already have all of those',
        );
      },
    );
  },
});
document.addEventListener('input', (e) => {
  if (e.target.id !== 'po-q') return;
  post.q = e.target.value;
  draw();
});
document.addEventListener('change', (e) => {
  const v = e.target.dataset?.job,
    j = S.jobs[v];
  if (j)
    put('jobs', v, {
      ...j,
      stage: e.target.value,
      sent: e.target.value === 'sent' && !j.sent ? now() : j.sent || '',
    });
});
