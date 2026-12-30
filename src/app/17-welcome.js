/* ---------- a new lake ---------- */
const FIRST = {
  water: ['Drink water', { kind: 'count', target: 8, unit: 'glasses' }],
  study: ['Study or practise', { how: '15 minutes', tiny: 'Five minutes' }],
  move: ['Move gently', { how: '10 minutes', tiny: 'One stretch' }],
  read: ['Read', { how: 'A few pages', tiny: 'One page' }],
  care: ['Look after myself', { how: 'The full routine', tiny: 'Just wash my face' }],
  make: ['Make something', { how: '20 minutes on anything', tiny: 'Save one idea' }],
  quiet: [
    'A quiet moment',
    { how: '10 minutes with no screen', tiny: 'Three slow breaths', mins: 10, tmins: 2, need: 1 },
  ],
  people: ['Someone I like', { how: 'A call or a proper message', tiny: 'Send one reply' }],
};
const HOPES = {
  job: [
    'Work I love',
    ['Write down what a good day looks like', 'Update my resume', 'Talk to one person who does it'],
  ],
  tech: [
    'Build my own thing',
    ['Pick the smallest version', 'Make something that works', 'Show it to one person'],
  ],
  drive: [
    'Learn to drive',
    ['Find out what I need', 'Book a first lesson', 'Drive somewhere on my own'],
  ],
  rooms: [
    'Meet new people',
    ['Go to one event', 'Say hello to two people', 'Follow up with someone'],
  ],
  strong: [
    'Feel strong',
    ['Move twice in a week', 'Notice one thing getting easier', 'Try something new'],
  ],
  calm: [
    'Better friendships',
    ['Plan one call', 'Meet someone in person', 'Start a small tradition'],
  ],
  spark: ['Get my spark back', ['Make one thing by hand', 'Try a new hobby', 'Finish a book']],
  home: [
    'Be there for my people',
    ['Take over one chore', 'Plan an evening together', 'Ask for a family story'],
  ],
};
const hs_ = new Set(['water', 'study', 'move', 'read']),
  gs_ = new Set();
function drawHello() {
  html(
    'hb1',
    Object.entries(FIRST)
      .map(
        ([k, [n]]) =>
          `<button type="button" id="hh-${k}" data-a="pickh" data-v="${k}" aria-pressed="${hs_.has(k)}">${icoS(KIN[k]).replace('<svg', `<svg`)}<span>${n}</span></button>`,
      )
      .join(''),
  );
  html(
    'hb2',
    Object.entries(HOPES)
      .map(
        ([k, [n]]) =>
          `<button type="button" id="hg-${k}" data-a="pickg" data-v="${k}" aria-pressed="${gs_.has(k)}">${win({ id: k, title: n, steps: gs_.has(k) ? [{ d: 1 }, {}] : [{}] })}<span>${n}</span></button>`,
      )
      .join(''),
  );
}
Object.assign(A, {
  pickh(v) {
    hs_.has(v) ? hs_.delete(v) : hs_.add(v);
    draw();
  },
  pickg(v) {
    gs_.has(v) ? gs_.delete(v) : gs_.add(v);
    draw();
  },
  begin() {
    if (!hs_.size) return toast('Choose at least one building');
    let o = 0;
    for (const k in FIRST)
      if (hs_.has(k)) {
        const [name, x] = FIRST[k];
        put('habits', k, {
          name,
          kind: 'tick',
          how: '',
          tiny: '',
          target: 1,
          tinyTarget: 1,
          unit: '',
          order: o++,
          ...x,
        });
      }
    o = 0;
    for (const k in HOPES)
      if (gs_.has(k)) {
        const [title, s] = HOPES[k];
        put('goals', k, { title, why: '', steps: s.map((t) => ({ t, d: false })), order: o++ });
      }
    put('settings', 'main', { ...set(), name: $('hn').value.trim(), start: now(), bookGoal: 12 });
    if (local) keepSafe();
    view = 'home';
    to('home');
    setTimeout(release, 900);
  },
});
$('hello').addEventListener('submit', (e) => {
  e.preventDefault();
  A.begin();
});
