/* ---------- actions ---------- */
function saveNote() {
  if (!noteT) return;
  clearTimeout(noteT);
  noteT = 0;
  const v = $(view === 'page' ? 'jnote' : 'note').value;
  if (v !== (day(cur).note || '')) {
    edit(cur, (d) => (d.note = v));
    const w = S.wins['d' + cur];
    if (w)
      v.trim() ? put('wins', 'd' + cur, { ...w, text: v.trim() }) : put('wins', 'd' + cur, null);
  }
}
$('note').addEventListener('input', () => {
  clearTimeout(noteT);
  noteT = setTimeout(saveNote, 900);
});
$('note').addEventListener('blur', saveNote);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) saveNote();
  else tickDay();
});
function tickDay() {
  const t = now();
  if (t !== seenToday) {
    saveNote();
    if (cur === seenToday) cur = t;
    seenToday = t;
  }
  draw();
}
const to = (h) => {
  if (location.hash === '#' + h) route();
  else location.hash = h;
};
const A = {
  log() {
    A.day(now());
  },
  day(v) {
    saveNote();
    cur = v;
    to('home');
  },
  move(v) {
    saveNote();
    const k = add(cur, +v);
    if (k <= now()) {
      cur = k;
      sel = -1;
      draw();
    }
  },
  to,
  close() {
    $('dlg').close();
  },
  quip() {
    nudge++;
    $('place').textContent = hello();
  },
  hab(v) {
    const h = habits().find((x) => x.id === v);
    if (!h) return;
    const c = h.kind === 'count';
    edit(cur, (d) => {
      d.h[v] = c ? (d.h[v] || 0) + 1 : d.h[v] ? 0 : 1;
      if (d.energy === 'rest' && d.h[v]) d.energy = '';
    });
    if (val(h, cur) > 0) cheer(v);
  },
  less(v) {
    edit(cur, (d) => (d.h[v] = Math.max(0, (d.h[v] || 0) - 1)));
  },
  rest() {
    const r = day(cur).energy === 'rest',
      o = S.days[cur];
    if (
      edit(cur, (d) => {
        d.energy = r ? '' : 'rest';
        if (!r) d.h = {};
      }) &&
      !r
    )
      toast('Rest well', () => put('days', cur, o || null));
  },
  another() {
    skip++;
    draw();
  },
  didstep() {
    const o = offer();
    if (!o) return;
    const g = structuredClone(S.goals[o[0].id]),
      s = g.steps[o[1]];
    s.d = true;
    s.on = now();
    const was = S.goals[o[0].id];
    if (put('goals', o[0].id, g)) {
      release();
      toast('One window just got brighter', () => put('goals', o[0].id, was));
    }
  },
  mood(v) {
    edit(cur, (d) => (d.mood = d.mood === +v ? 0 : +v));
  },
  proud() {
    saveNote();
    const t = (day(cur).note || '').trim(),
      k = 'd' + cur;
    if (S.wins[k]) return put('wins', k, null);
    if (!t) {
      $('note').focus();
      return toast('Write the line first');
    }
    put('wins', k, { text: t, date: cur, at: dt(cur).getTime() + 432e5 });
  },
  cal(v) {
    cal = mshift(cal, +v);
    sel = -1;
    draw();
  },
  week(v) {
    arg = v;
    to('week-' + v);
  },
  wkt(v, b) {
    const k = b.dataset.k;
    edit(k, (d) => {
      if (v === '_rest') d.energy = d.energy === 'rest' ? '' : 'rest';
      else {
        d.h[v] = d.h[v] ? 0 : 1;
        if (d.energy === 'rest') d.energy = '';
      }
    });
  },
  letter(v) {
    to('letter-' + v);
  },
  span(v) {
    span = v;
    draw();
  },
  habitview(v) {
    to('habit-' + v);
  },
  focus(v) {
    form(
      'For ' + mname(v),
      [['t', 'One thing to lean into', 'text', set().focus?.[v], 'maxlength="140"']],
      (r) => put('settings', 'main', { ...set(), focus: { ...set().focus, [v]: r.t } }),
    );
  },
  goal(v) {
    to('goal-' + v);
  },
  step(v) {
    const g = structuredClone(S.goals[arg]),
      s = g.steps[+v];
    s.d = !s.d;
    if (s.d) s.on = now();
    else delete s.on;
    if (put('goals', arg, g) && s.d) toast('The light came up a little');
  },
  editgoal(v) {
    const g = S.goals[v] || { steps: [], order: Date.now() };
    form(
      S.goals[v] ? 'Edit this window' : 'A new window',
      [
        ['title', 'What do you want?', 'text', g.title, 'required maxlength="100"'],
        ['why', 'Why it matters', 'text', g.why, 'maxlength="160"'],
        ['steps', 'Small steps, one on each line', 'area', g.steps.map((s) => s.t).join('\n')],
      ],
      (r) => {
        const o = new Map(g.steps.map((s) => [s.t, s]));
        return put('goals', S.goals[v] ? v : id(), {
          ...g,
          title: r.title,
          why: r.why,
          steps: r.steps
            .split('\n')
            .map((t) => t.trim())
            .filter(Boolean)
            .map((t) => o.get(t) || { t, d: false }),
        });
      },
      S.goals[v] &&
        (() => {
          remove('goals', v, 'Removed');
          to('vision');
        }),
    );
  },
  newgoal() {
    A.editgoal('');
  },
  page(v) {
    const b = S.books[v];
    form(
      b.title,
      [
        ['page', 'What page are you on?', 'number', b.page || '', 'min="0" inputmode="numeric"'],
        [
          'pages',
          'Pages in your copy (optional)',
          'number',
          b.pages || '',
          'min="0" inputmode="numeric"',
        ],
      ],
      (r) => put('books', v, { ...b, page: +r.page || 0, pages: +r.pages || 0 }),
    );
  },
  startbook(v) {
    put('books', v, { ...S.books[v], status: 'now' });
  },
  book(v) {
    const b = S.books[v] || { status: 'next' };
    form(
      v ? 'Edit book' : 'Add a book',
      [
        ['title', 'Title', 'text', b.title, 'required maxlength="120"'],
        ['author', 'Author', 'text', b.author, 'maxlength="80"'],
        [
          'status',
          'Where is it?',
          'sel',
          b.status,
          [
            ['now', 'Reading now'],
            ['next', 'Want to read'],
            ['done', 'Finished'],
          ],
        ],
        [
          'pages',
          'Pages in your copy (optional)',
          'number',
          b.pages || '',
          'min="0" inputmode="numeric"',
        ],
        ['thoughts', 'Favourite moments', 'area', b.thoughts || ''],
      ],
      (r) =>
        put('books', v || id(), {
          ...b,
          ...r,
          pages: +r.pages || 0,
          at: b.at || Date.now(),
          finished: r.status === 'done' ? b.finished || now() : '',
        }),
      v && (() => remove('books', v, 'Book removed')),
    );
  },
  newwin() {
    form(
      'Something I did',
      [
        ['t', 'What was it?', 'text', '', 'required maxlength="300"'],
        ['d', 'When', 'date', now(), `required max="${now()}"`],
      ],
      (r) => put('wins', id(), { text: r.t, date: r.d, at: dt(r.d).getTime() + 432e5 }),
    );
  },
  newdate() {
    form(
      'Add a date',
      [
        ['title', 'What is it?', 'text', '', 'required maxlength="100"'],
        ['date', 'When', 'date', '', 'required'],
      ],
      (r) => put('dates', id(), r),
    );
  },
  newspend() {
    form(
      'Add spending',
      [
        ['amt', 'Amount', 'number', '', 'required min="0.01" step="any" inputmode="decimal"'],
        ['what', 'What for', 'text', '', 'maxlength="80"'],
        [
          'cat',
          'Kind',
          'sel',
          'Food',
          ['Food', 'Travel', 'Shopping', 'Learning', 'Fun', 'Bills', 'Gifts', 'Other'].map((c) => [
            c,
            c,
          ]),
        ],
      ],
      (r) =>
        put('spends', id(), { amt: +r.amt, what: r.what, cat: r.cat, date: now(), at: Date.now() }),
    );
  },
  limit() {
    form(
      'Monthly limit',
      [['limit', 'Amount', 'number', set().limit || '', 'min="0" inputmode="numeric"']],
      (r) => put('settings', 'main', { ...set(), limit: +r.limit || 0 }),
    );
  },
  habit(v) {
    const h = S.habits[v] || { kind: 'tick', order: Date.now(), target: 1, tinyTarget: 1 };
    form(
      v ? 'Edit' : 'Something new',
      [
        ['name', 'Name', 'text', h.name, 'required maxlength="40"'],
        [
          'kind',
          'How do you track it?',
          'sel',
          h.kind,
          [
            ['tick', 'Did it or not'],
            ['count', 'Count it, like glasses'],
          ],
        ],
        [
          'target',
          'If you count it, how many a day?',
          'number',
          h.target || 1,
          'min="1" inputmode="numeric"',
        ],
        [
          'need',
          'How much energy does it need?',
          'sel',
          String(needH(h)),
          [
            ['1', 'A little'],
            ['2', 'Some'],
            ['3', 'A lot'],
          ],
        ],
        [
          'mins',
          'Minutes on a normal day (0 keeps it out of your plan)',
          'number',
          mins(h)[0],
          'min="0" inputmode="numeric"',
        ],
        ['tmins', 'Minutes on a tired day', 'number', mins(h)[1], 'min="0" inputmode="numeric"'],
      ],
      (r) =>
        put('habits', v || id(), {
          ...h,
          ...r,
          target: +r.target || 1,
          need: +r.need || 2,
          mins: +r.mins || 0,
          tmins: Math.min(+r.mins || 0, +r.tmins || 0),
        }),
      v &&
        (() => {
          if (put('habits', v, { ...h, gone: true })) toast('Let go', () => put('habits', v, h));
        }),
    );
  },
  name() {
    form(
      'Your name',
      [['name', 'What should the lake call you?', 'text', set().name, 'maxlength="30"']],
      (r) => put('settings', 'main', { ...set(), name: r.name }),
    );
  },
  breathe,
  del(v, b) {
    remove(b.dataset.c, v);
  },
  restore() {
    form(
      'Bring in a backup',
      [
        ['file', 'Choose a backup file', 'file', '', 'accept=".json,application/json"'],
        ['t', 'Or paste the backup you copied', 'area', ''],
        ...(set().start
          ? [
              [
                'how',
                'What about the lake that’s here now?',
                'sel',
                'add',
                [
                  ['add', 'Keep it and add this to it'],
                  ['swap', 'Replace it with this'],
                ],
              ],
            ]
          : []),
      ],
      (r) => {
        const c = clean(r.t);
        if (!c) {
          toast('That doesn’t look like a lake backup');
          return false;
        }
        const old = structuredClone(S),
          swap = (o) => {
            for (const n of NAMES) {
              for (const k of Object.keys(S[n])) if (!o[n]?.[k]) put(n, k, null);
              for (const [k, v] of Object.entries(o[n] || {})) put(n, k, v);
            }
          };
        swap(r.how === 'add' ? combine(old, c) : c);
        toast(r.how === 'add' ? 'The two lakes are one now' : 'Your lake is back', () => swap(old));
      },
    );
    $('f-file').onchange = async (e) => {
      const f = e.target.files[0];
      if (f && f.size < 5e6) $('f-t').value = await f.text();
    };
  },
  empty() {
    sheet(
      'Empty this lake?',
      `<p class="soft" style="margin:12px 0 20px">Every day, goal, book and sticker here goes, for good.</p><button class="go" id="ey" data-a="emptyyes">Yes, empty it</button>`,
    );
  },
  emptyyes() {
    for (const n of NAMES) for (const k of Object.keys(S[n])) put(n, k, null);
    // and the bits kept outside the database: a half-written untangle, old copies
    try {
      for (const k of Object.keys(localStorage))
        if (k === 'mess' || k.startsWith('lantern-lake')) localStorage.removeItem(k);
    } catch {
      // nothing was kept there
    }
    $('mess').value = '';
    $('dlg').close();
    to('home');
    draw();
  },
  backedup() {
    if (S.settings.main) put('settings', 'main', { ...set(), backup: now() });
  },
  async savefile() {
    const blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' });
    const said = await saveBlob(blob, 'lake-it-easy-backup-' + now() + '.json');
    if (said) A.backedup();
    toast(said ? 'Backup saved' : 'It couldn’t be saved here. Copy a backup instead.');
  },
  async copy() {
    try {
      await navigator.clipboard.writeText(JSON.stringify(S, null, 1));
      A.backedup();
      toast('Backup copied');
    } catch {
      sheet(
        'Backup',
        `<p class="soft">Select all and copy.</p><textarea id="bk" rows="10" readonly>${esc(JSON.stringify(S))}</textarea>`,
      );
    }
  },
};
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-a]');
  if (b && !b.disabled) A[b.dataset.a](b.dataset.v, b);
});
document.addEventListener('change', (e) => {
  const n = e.target.dataset?.n,
    v = e.target.value;
  if (n) {
    e.target.blur();
    put('settings', 'main', {
      ...set(),
      [n]: n === 'wx' ? (v === 'auto' ? null : { k: now(), v }) : v,
    });
  }
});
function route() {
  const h = location.hash.slice(1);
  const m = h.match(/^(week|letter|goal|habit)-(.+)$/);
  view = m ? m[1] : ROOMS[h.split('/')[0]] ? h.split('/')[0] : !VIEWS[h] && !ST[h] ? 'home' : h;
  sel = -1;
  if (!ST[view]) deco = false;
  arg = m ? m[2] : '';
  if (
    (view === 'letter' &&
      (arg.length === 4 ? arg + '-12-31' : /^\d{4}-\d\d$/.test(arg) ? opens(arg) : '9') > now()) ||
    (view === 'week' && !/^\d{4}-\d\d-\d\d$/.test(arg))
  )
    view = 'letters';
  $('page').style.animation = 'none';
  void $('page').offsetWidth;
  $('page').style.animation = '';
  scrollTo(0, 0);
  render();
}
addEventListener('hashchange', () => {
  saveNote();
  route();
});
