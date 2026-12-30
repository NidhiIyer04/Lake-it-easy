/* ---------- watch: a small cinema with one thing on at a time ---------- */
const REELS = [
  {
    id: 'bright',
    name: 'Bright & curious',
    sub: 'more energy · pleasant',
    moods: ['excited', 'curious', 'inspired', 'playful', 'motivated'],
    note: 'Ride it: watch something that makes you want to build, then build for 15 minutes.',
    picks: [
      [
        "Andrej Karpathy: Let's build GPT, from scratch",
        'Video · about 2 h, in parts',
        'Code along and finally see every line of a language model.',
        'Explain to someone how a model guesses the next word.',
      ],
      [
        'Sebastian Lague: Coding Adventures',
        'Video · 20–40 min',
        'Whimsical builds: fluids, tiny computers, terrain.',
        'Retell the one trick he used that surprised you.',
      ],
      [
        'Veritasium',
        'Video · 15–25 min',
        'Science with a counterintuitive twist.',
        'Ask someone to guess the answer before you tell them.',
      ],
      [
        'Mark Rober',
        'Video · 15–25 min',
        'Huge, playful engineering projects.',
        'Describe the build in three steps.',
      ],
      [
        'AlphaGo',
        'Documentary · 1.5 h',
        'DeepMind takes on a Go champion.',
        'Tell the story of the move nobody expected.',
      ],
      ['Game Night', 'Comedy film · 1.5 h', 'A game night that turns into a real mystery.', ''],
    ],
  },
  {
    id: 'fired',
    name: 'Fired up & tense',
    sub: 'more energy · unpleasant',
    moods: ['frustrated', 'angry', 'anxious', 'restless', 'after a long day'],
    note: 'Put the energy into something gripping that needs your full attention.',
    picks: [
      [
        'Darknet Diaries',
        'Podcast · about 1 h',
        'True stories of real hacks and heists, told like thrillers.',
        'Retell the heist in three sentences at dinner.',
      ],
      [
        'TED-Ed riddles',
        'Video · 5 min',
        'Pause, solve, then check. Instant focus.',
        'Pose the riddle to someone else.',
      ],
      [
        'John Hammond',
        'Video · 20–40 min',
        'Watching real malware get taken apart.',
        'Explain how the attack got in.',
      ],
      [
        'Tim Urban: Inside the mind of a master procrastinator',
        'TED talk · 14 min',
        'Funny, oddly freeing, very relatable.',
        'Describe the "instant gratification monkey".',
      ],
      [
        'Cal Newport talks',
        'Video · 10–30 min',
        'Calm, practical career and focus advice.',
        'Pick one idea and try it tomorrow.',
      ],
      ['Murder Mystery', 'Comedy film · 1.5 h', 'A silly whodunnit on holiday.', ''],
    ],
  },
  {
    id: 'heavy',
    name: 'Low & heavy',
    sub: 'less energy · unpleasant',
    moods: ['tired', 'drained', 'sad', 'burnt out', 'lonely'],
    note: 'Be gentle. Comfort first, one small bit of wonder if you have it in you.',
    picks: [
      [
        'Kurzgesagt',
        'Video · 10 min',
        'Beautiful animated wonder about the brain and the universe.',
        'Share the one fact that stuck.',
      ],
      [
        'Randy Pausch: The Last Lecture',
        'Talk · 75 min',
        'Perspective on what matters, with humour.',
        'Note the one line you want to remember.',
      ],
      [
        'Steve Jobs: Stanford commencement',
        'Speech · 15 min',
        '"Connecting the dots" when you feel stuck.',
        '',
      ],
      ['The Holiday', 'Comfort film · 2 h', 'Christmas swap, all warmth.', ''],
      ['Set It Up', 'Comfort film · 1.5 h', 'Two assistants play matchmaker.', ''],
      ['Hitch', 'Comfort film · 2 h', 'A dating coach meets his match.', ''],
      ['The Proposal', 'Comfort film · 1.5 h', 'Boss and assistant, very funny.', ''],
      ['Love Hard', 'Comfort film · 1.5 h', 'A Christmas catfish comedy.', ''],
    ],
  },
  {
    id: 'calm',
    name: 'Calm & cozy',
    sub: 'less energy · pleasant',
    moods: ['content', 'relaxed', 'cozy', 'thoughtful', 'peaceful'],
    note: 'A good mood for slow curiosity: the mind, maths and quiet documentaries.',
    picks: [
      [
        'Vsauce: Mind Field',
        'Series · about 25 min an episode',
        'Real psychology experiments on isolation, conformity and choice.',
        'Describe the experiment and ask what they would do.',
      ],
      [
        'Huberman Lab: neuroplasticity',
        'Podcast · pick one topic',
        'How the brain rewires as you learn.',
        'Explain one way to learn faster.',
      ],
      [
        'Numberphile / Stand-up Maths',
        'Video · 10–20 min',
        'Maths puzzles with a sense of humour.',
        'Show someone the puzzle.',
      ],
      [
        'Two Minute Papers',
        'Video · 5 min',
        'The newest AI research, explained fast.',
        'Tell someone what AI can do now that it could not last year.',
      ],
      [
        'Computerphile',
        'Video · 10–15 min',
        'Clever, clear computer science and security.',
        'Explain the idea with a drawing.',
      ],
      [
        'The Thinking Game',
        'Documentary · 1.5 h',
        "DeepMind's quest for general AI.",
        'Share what surprised you about how they work.',
      ],
      ['Palm Springs', 'Comedy film · 1.5 h', 'A time-loop puzzle romance.', ''],
      ['Always Be My Maybe', 'Comedy film · 1.5 h', 'Childhood friends, very funny.', ''],
      ['Crazy, Stupid, Love', 'Comedy film · 2 h', 'Warm, witty, a great twist.', ''],
      ['Easy A', 'Comedy film · 1.5 h', 'Sharp and funny.', ''],
      ['Holidate', 'Christmas comedy · 1.5 h', 'Holiday plus-ones that become more.', ''],
    ],
  },
];
const SHORTS = {
  id: 'doom',
  name: 'Instead of scrolling',
  sub: 'short, finite, done',
  moods: ['bored', 'avoiding something', '"just five minutes"'],
  note: 'Pick one, finish it, then put the phone down. A finished small thing beats an hour of feed.',
  picks: [
    ['One TED-Ed riddle', 'Video · 5 min', 'Solve it before the reveal.', 'Pose it to someone.'],
    [
      'One Fireship video',
      'Video · about 2 min',
      'Fast, funny tech news.',
      'Explain the new thing in one line.',
    ],
    ['One Two Minute Papers video', 'Video · 5 min', 'A new AI result.', ''],
    ['One chess puzzle', 'Puzzle · 3 min', 'One position, one good idea.', ''],
    [
      'One system design bite',
      'Read · 5 min',
      'How something you use every day works.',
      'Tell someone how it works.',
    ],
  ],
};

const SHELVES = [...REELS, SHORTS];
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
  return `<svg viewBox="0 0 200 284" aria-hidden="true"><path d="M0 0h200v284H0z" fill="${bg}"/>${art}<path d="M0 170h200v114H0z" fill="#fff6e4"/>${L.map((x, i) => `<text x="100" y="${(227 - ((L.length - 1) * z * 1.12) / 2 + i * z * 1.12 + z * 0.3 - 8).toFixed(1)}" text-anchor="middle" font-family="Limelight,Georgia,serif" font-size="${z.toFixed(1)}" fill="#2b0a14">${esc(x)}</text>`).join('')}<text x="100" y="274" text-anchor="middle" font-family="Gabarito,sans-serif" font-weight="600" font-size="12" fill="#7a3a48">${esc(kind.split(' · ').at(-1))}</text></svg>`;
}
const wt = { shelf: '', at: 0 };
const seen = () => S.settings.watch?.seen || {};
function watchRoom() {
  if (!wt.shelf)
    wt.shelf = ['', 'heavy', 'heavy', 'calm', 'bright', 'bright'][day(now()).mood || 0] || 'calm';
  const q = SHELVES.find((s) => s.id === wt.shelf),
    gone = seen(),
    fresh = q.picks.filter((p) => !gone[slug(p[0])]),
    list = fresh.length ? fresh : q.picks,
    p = list[(Math.floor(hash(now() + q.id) * list.length) + wt.at) % list.length],
    [t, kind, why, tell] = p,
    was = gone[slug(t)];
  $('room').style.setProperty('--c', TIX[q.id]);
  return `<header class="wtsign"><p>Tonight at</p><h1>The Little Picture House</h1></header>
  <div class="wttix" role="group" aria-label="How do you feel?">${SHELVES.map((s) => `<button id="wt-${s.id}" data-a="wtshelf" data-v="${s.id}" aria-pressed="${s === q}" style="--c:${TIX[s.id]}">${TIXN[s.id]}</button>`).join('')}</div>
  <section class="wtstage"><div class="wtposter">${poster(t, kind)}${was ? '<b class="stamp">Seen it</b>' : ''}</div><div class="wtabout"><h2>${esc(t)}</h2><p class="kind">${esc(kind)}</p><p>${esc(why)}</p>${tell ? `<p class="tell"><b>Afterwards, tell someone</b>${esc(tell)}</p>` : ''}<div class="wtgo"><button class="big" id="wtn" data-a="wtnext">Something else</button><button id="wtd" data-a="wtseen" data-v="${slug(t)}" aria-pressed="${!!was}">${was ? 'Not seen yet' : 'I watched it'}</button></div></div></section>
  <h2 class="wtrow">Also showing</h2><div class="wtshelf">${q.picks
    .filter((x) => x !== p)
    .map(
      ([a, k]) =>
        `<button id="wp-${slug(a)}" data-a="wtpick" data-v="${slug(a)}">${poster(a, k)}<span class="sr">${esc(a)}, ${esc(k)}</span>${gone[slug(a)] ? '<b class="stamp">Seen</b>' : ''}</button>`,
    )
    .join('')}</div><p class="wtnote">${esc(q.note)}</p>`;
}
Object.assign(A, {
  wtshelf(v) {
    wt.shelf = v;
    wt.at = 0;
    draw();
  },
  wtnext() {
    wt.at++;
    draw();
  },
  wtpick(v) {
    const q = SHELVES.find((s) => s.id === wt.shelf),
      gone = seen(),
      fresh = q.picks.filter((p) => !gone[slug(p[0])]),
      list = fresh.length ? fresh : q.picks,
      i = list.findIndex((p) => slug(p[0]) === v);
    if (i < 0) return A.wtseen(v);
    wt.at = (i - Math.floor(hash(now() + q.id) * list.length) + list.length) % list.length;
    draw();
    $('room').scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth' });
  },
  wtseen(v) {
    const s = { ...seen() };
    if (s[v]) delete s[v];
    else s[v] = now();
    if (put('settings', 'watch', { seen: s })) toast(s[v] ? 'Stamped' : 'Back on the shelf');
  },
});
