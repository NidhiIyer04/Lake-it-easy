/* ---------- tonight's spark ---------- */
const SPARKS = `c|Stars twinkle because of our air. Seen from space, they hold perfectly still.
m|What if a page showed only the notes you wrote on rainy days?
p|Ask someone at home for a story from before you were born.
h|Draw the view from your window with your other hand.
c|Auroras make faint crackling sounds that a few people have recorded.
m|Build a tiny page that does one silly thing beautifully.
p|Tell one person exactly what they did that helped you.
h|Hum a song until you find a second tune that fits with it.
c|A day on Venus is longer than its year.
m|What would a door in your portfolio open onto, if it only opened at night?
p|Do one chore tonight before anyone asks.
h|Fold any scrap of paper into something that can stand up.
c|Saturn would float, if you could find a bathtub big enough.
m|Take one thing you use daily and sketch the version you wish existed.
p|Send an old photo to the person who is in it.
h|Read one page aloud, in a voice that isn’t yours.
c|Your brain rewires a little each time you practise. It is doing it now.
m|What if a loading screen told you a story, one line at a time?
p|Teach someone older one thing on their phone, slowly.
h|Paint or draw one square in the colour of today.
c|There are more ways to shuffle a deck of cards than atoms on Earth.
m|Make a map of somewhere that only exists in your head. Then code one corner of it.
p|Sit with someone for ten minutes with both phones face down.
h|Learn to say goodnight in a language you’ve never tried.
c|Light from the North Star left it centuries before you were born.
m|Pick two apps you like. What is their child?
p|Make a cup of something warm for whoever looks most tired.
h|Write four lines that rhyme badly on purpose.
c|A teaspoon of rich soil can hold around a billion bacteria.
m|What is the smallest useful thing you could finish in one evening?
p|Ask someone what they wanted to be at your age.
h|Look up one constellation, then find it.
c|Neutron stars can spin hundreds of times a second.
m|Look under one thing tonight. How does a search box guess the next word?
p|Bring home one small treat for everybody.
h|Dance to one song in the kitchen.
c|Sealed honey hardly ever goes bad.
m|What would you build if nobody ever had to see it?
p|Write three lines to a friend in another city.
h|Braid something. Hair, thread, dough.
c|The Moon drifts nearly four centimetres further from us every year.
m|Turn a childhood game into something that fits on one screen.
p|Let someone else choose tonight, happily.
h|Start a list of words you like the sound of.
c|Sharks were swimming before there were trees.
m|This lake began as one sentence. What would yours be?
p|Notice one thing your parents do every day without being thanked.
h|Bake, mix or stir something just to see what happens.
c|Voyager 1 is still travelling, with a golden record of music on board.
m|What puzzle would you leave in a website for someone curious to find?
p|Offer an hour of help to someone this week.
h|Do a puzzle in pencil, so it doesn’t matter.
c|Pearl clouds form so high up that sunlight still finds them after dark, and tiny ice crystals split it into colours.`
  .split('\n')
  .map((l) => ({ k: l[0], t: l.slice(2) }));
const KIND = {
  c: 'Did you know?',
  m: 'What if you made it?',
  p: 'For someone you love',
  h: 'For your hands',
};
const spark = (k) => {
  const n = gap_('2026-12-30', k),
    i = ((n % SPARKS.length) + SPARKS.length) % SPARKS.length;
  return SPARKS[i];
};

/* ---------- the spark jar: things you found, thought of or heard ---------- */
const MINE = {
  learnt: ['Learnt', 'What did you learn?', 'Where from? (optional)'],
  hole: ['Rabbit hole', 'What did you fall into?', 'A link, if you have one'],
  idea: ['Fun idea', 'What if…', 'What set it off? (optional)'],
  talk: ['Conversation', 'What was said, or what stayed with you?', 'Who with? (optional)'],
  quote: ['Quote', 'The words', 'Whose words? (optional)'],
  any: ['Anything', 'Go on', 'Anything to add? (optional)'],
};
let sparkKind = 'learnt',
  shelfOf = '';
const jarful = () =>
  vals(S.sparks, (a, b) => (b.date + (b.at || 0)).localeCompare(a.date + (a.at || 0)));
const kindName = (k) => MINE[k]?.[0] || KIND[k] || '';
const srcOf = (t) =>
  !t
    ? ''
    : /^https:\/\/[^\s"<>]+$/i.test(t)
      ? `<a href="${esc(t)}" target="_blank" rel="noopener">${esc(new URL(t).hostname.replace(/^www\./, ''))}</a>`
      : esc(t);
/* one firefly for each spark in the jar */
const jarSvg = (n) =>
  `<svg viewBox="0 0 90 112"><path d="M24 20h42v9q17 7 17 26v35q0 16-16 16H23Q7 106 7 90V55q0-19 17-26z" fill="#fff" opacity=".13"/><path d="M24 20h42v9q17 7 17 26v35q0 16-16 16H23Q7 106 7 90V55q0-19 17-26z" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2"/><rect x="20" y="8" width="50" height="13" rx="4" fill="#d9a878"/><path d="M15 58q0-15 12-20" stroke="#fff" stroke-opacity=".6" stroke-width="3" fill="none" stroke-linecap="round"/>${Array.from({ length: Math.min(24, n) }, (_, i) => `<g class="fly" style="--d:${(hash('fd' + i) * 5).toFixed(1)}s"><circle cx="${(18 + hash('fx' + i) * 54).toFixed(1)}" cy="${(44 + hash('fy' + i) * 54).toFixed(1)}" r="7" fill="#ffd98c" opacity=".28"/><circle cx="${(18 + hash('fx' + i) * 54).toFixed(1)}" cy="${(44 + hash('fy' + i) * 54).toFixed(1)}" r="2.500" fill="#fff0b8"/></g>`).join('')}</svg>`;
const sparkItem = (q, more = '') =>
  `<li class="k-${q.kind}"><small>${kindName(q.kind)}</small><p>${esc(q.text)}</p>${q.src ? `<span>${srcOf(q.src)}</span>` : ''}${more}</li>`;
const sparkTools = (q, more = '') =>
  `<div>${more}${btn('editspark', q.id, 'Edit')}${del('sparks', q.id)}</div>`;
function jar() {
  const all = jarful(),
    mine = all.filter((q) => q.date === cur);
  html('jarpic', jarSvg(all.length));
  $('jarsay').textContent = mine.length
    ? pl(mine.length, 'spark') +
      (cur === now() ? ' today' : ' that day') +
      ', ' +
      all.length +
      ' in the jar'
    : all.length
      ? pl(all.length, 'spark') + ' in the jar'
      : 'Learnt something? Fell down a rabbit hole? Catch it before it flies off.';
  html(
    'kinds',
    Object.entries(MINE)
      .map(
        ([k, [t]]) =>
          `<button id="sk_${k}" class="k-${k}" data-a="sparkkind" data-v="${k}" aria-pressed="${k === sparkKind}">${t}</button>`,
      )
      .join(''),
  );
  $('sparkl').textContent = MINE[sparkKind][1];
  $('sparks_').placeholder = MINE[sparkKind][2];
  $('sparks_').setAttribute('aria-label', MINE[sparkKind][2]);
  html('jarlist', mine.map((q) => sparkItem(q, sparkTools(q))).join(''));
}
