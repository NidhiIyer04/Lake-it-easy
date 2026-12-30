/* ---------- post office: every application is a letter ---------- */
const STAGES = [
  ['todo', 'To send', '#e8b04a'],
  ['sent', 'Sent', '#5aa0d8'],
  ['talk', 'Writing back', '#e27d60'],
  ['offer', 'Offers', '#6fae7c'],
  ['closed', 'Put away', '#a99b86'],
];
const STAMPS = ['#d6413f', '#2f6f9f', '#3f8f6b', '#b5527e', '#d98324', '#6a55b3'];
const post = { tab: 'todo', q: '', open: '', more: 0 };
const letters = () => vals(S.jobs, (a, b) => (b.at || 0) - (a.at || 0));
const stageOf = (j) => (STAGES.some((s) => s[0] === j.stage) ? j.stage : 'todo');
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
    show = list.slice(0, 12 + post.more);
  if (!all.length)
    return `<header class="pohead"><h1>The post office</h1><p>Every application is a letter. Write one, send it, and see who writes back.</p></header><div class="poempty">${stamp({ company: 'You' }, 92)}<h2>No letters yet</h2><p>Add a role you like the look of, or paste a list you already keep in a spreadsheet.</p><button class="big" id="po-new" data-a="ponew">Add a role</button><button class="quiet" id="po-paste" data-a="popaste">Paste from a spreadsheet</button></div>`;
  const line = (x) => {
    const k = stageOf(x),
      u = web(x.link),
      op = post.open === x.id;
    return `<li class="env ${op ? 'open' : ''}"><button id="po-${esc(x.id)}" data-a="poopen" data-v="${esc(x.id)}" aria-expanded="${op}">${stamp(x, 44)}<span><b>${esc(x.company)}</b><span>${esc(x.role)}</span><small>${[esc(x.place), x.by ? 'by ' + pretty(x.by) : ''].filter(Boolean).join(' · ')}</small></span></button>${op ? `<div class="inside">${x.next ? `<p><b>Next</b> ${esc(x.next)}</p>` : ''}${x.who ? `<p><b>Knows someone</b> ${esc(x.who)}</p>` : ''}${x.sent ? `<p><b>Sent</b> ${pretty(x.sent)}</p>` : ''}${x.notes ? `<p>${esc(x.notes)}</p>` : ''}<label for="ps-${esc(x.id)}">Where is this letter?</label><select id="ps-${esc(x.id)}" data-job="${esc(x.id)}">${STAGES.map(([a, b]) => `<option value="${a}" ${a === k ? 'selected' : ''}>${b}</option>`).join('')}</select><div class="acts">${u ? `<a href="${esc(u)}" target="_blank" rel="noopener">Open the posting</a>` : ''}<button id="pe-${esc(x.id)}" data-a="ponew" data-v="${esc(x.id)}">Edit</button></div></div>` : ''}</li>`;
  };
  return `<header class="pohead"><h1>The post office</h1><p>${n('sent') + n('talk') + n('offer') ? pl(n('sent') + n('talk') + n('offer'), 'letter') + ' out in the world.' : 'Nothing sent yet. One is a good start.'}</p></header>
  ${j ? `<section class="letter"><p class="polabel">Today's letter</p>${stamp(j)}<h2>${esc(j.company)}</h2><p class="role">${esc(j.role)}</p><p class="where">${[esc(j.place), esc(j.kind)].filter(Boolean).join(' · ')}</p>${j.next ? `<p class="nextup">${esc(j.next)}${j.by ? ', by ' + pretty(j.by) : ''}</p>` : ''}<div class="acts">${web(j.link) ? `<a class="big" id="po-go" href="${esc(web(j.link))}" target="_blank" rel="noopener">Open the posting</a>` : ''}<button class="${web(j.link) ? 'quiet' : 'big'}" id="po-sent" data-a="posent" data-v="${esc(j.id)}">I sent it</button></div><div class="acts small"><button id="po-later" data-a="polater" data-v="${esc(j.id)}">Not today</button><button id="po-away" data-a="poaway" data-v="${esc(j.id)}">Not for me</button></div></section>` : `<section class="letter done">${mark(dt(T).getDate() + ' ' + MON[dt(T).getMonth()].slice(0, 3).toUpperCase())}<h2>Nothing to send today</h2><p>The rest can wait.</p></section>`}
  <input id="po-q" type="search" placeholder="Find a letter" aria-label="Find a letter by company, role or place" value="${esc(post.q)}">
  <div class="shelves" role="group" aria-label="Shelves">${STAGES.map(([k, t, c]) => `<button id="pt-${k}" data-a="potab" data-v="${k}" aria-pressed="${!q && post.tab === k}" style="--c:${c}"><b>${n(k)}</b><span>${t}</span></button>`).join('')}</div>
  ${list.length ? `<ul class="envs">${show.map(line).join('')}</ul>${list.length > show.length ? `<button class="quiet wide" id="po-more" data-a="pomore">Show ${Math.min(12, list.length - show.length)} more</button>` : ''}` : `<p class="ponone">${q ? 'No letter matches that.' : 'This shelf is empty.'}</p>`}
  <div class="acts end"><button class="big" id="po-new" data-a="ponew">Add a role</button><button class="quiet" id="po-paste" data-a="popaste">Paste from a spreadsheet</button></div>`;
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
  company: /^(company|employer|organi[sz]ation)/i,
  role: /^(role$|job title|position|title|job$)/i,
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
    const j = S.jobs[v] || {};
    form(
      S.jobs[v] ? 'Edit this letter' : 'A new letter',
      [
        ['company', 'Company', 'text', j.company, 'required maxlength="80"'],
        ['role', 'Role', 'text', j.role, 'required maxlength="160"'],
        ['link', 'Link to the posting', 'url', j.link, 'placeholder="https://"'],
        ['place', 'Where', 'text', j.place, 'maxlength="80"'],
        ['next', 'Next step', 'text', j.next, 'maxlength="160"'],
        ['by', 'Do it by', 'date', j.by, ''],
        ['who', 'Someone who could refer you', 'text', j.who, 'maxlength="100"'],
        ['notes', 'Notes', 'area', j.notes],
      ],
      (r) => put('jobs', S.jobs[v] ? v : jobKey(r), { stage: 'todo', at: Date.now(), ...j, ...r }),
      S.jobs[v] && (() => remove('jobs', v, 'Thrown away')),
    );
  },
  popaste() {
    form(
      'Paste from a spreadsheet',
      [
        [
          't',
          'Copy the rows, with the headings, and paste them here. Roles you already have stay as they are.',
          'area',
          '',
          'required',
        ],
      ],
      (r) => {
        const got = readJobs(r.t);
        if (!got) {
          toast('I need a heading row with Company and Role');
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
