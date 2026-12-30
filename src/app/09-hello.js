/* ---------- the line under the greeting ---------- */
/* One for each part of the day, a different one tomorrow. Tap it for another. */
const HELLO = {
  dawn: `The sun is up. No need to compete with it.
The teapot woke up first and is being smug about it.
You're awake. The cat would like a round of applause for also being awake.
Birds have been in a meeting since five. No decisions were made.
Your blanket has filed a missing person report.
The windmill did its stretches. It says you may skip yours.
Today is fresh out of the box. Mind the bubble wrap.
Good news: nobody has asked you for anything yet.
The lake is flat, calm and not checking its email.
One sock on is still progress.`,
  day: `Somewhere, a cat is getting paid nothing to do exactly this.
Officially halfway to pyjamas.
The clouds are also just winging it.
Lunch is a meeting with your favourite person. It's food.
The windmill has gone round 400 times and still got nowhere. Happy, though.
You blinked and that counted as a break.
The library is quiet. The books are gossiping, very softly.
Your tabs miss you. Let them.
A biscuit is a small round holiday.
The water tower would like a word. The word is "sip".
Looking busy next to a lake is a real skill.
The teapot thinks you're doing great. It's biased, but still.`,
  dusk: `The sun clocked out. So can you.
The sky is showing off again. Somebody clap.
Work is over. Please return your serious face to the counter.
Golden hour: everyone looks like they have a good skincare routine.
The cat has lit the fire. Do not ask how.
Shoes off. That's the whole plan.
The lamps are coming on, one tiny drama at a time.
Your chair at home has been thinking about you.
The boat waited. The boat is very sweet like that.
Today is nearly soup.`,
  night: `The moon came out just to see how you are.
Pyjamas are formal wear here.
The cat saved you a spot by the fire. Most of a spot.
The stars are on. No need to jiggle anything.
You survived a whole day, on purpose or otherwise.
The owl has questions, but they can wait till morning.
Teapot's asleep. We're whispering now.
Your pillow called. It sounded soft.
A very small round of applause for you. It's late.
The lake says shhh, but kindly.
Nothing left to fix tonight, except maybe your blanket.
Brain, please close some tabs.`,
  late: `It's late. Even the owl is pretending not to look.
The moon and you, last two at the party.
Nothing good was ever decided at this hour, except snacks.
Bed is only a short walk, and it's all downhill.
The cat went to sleep hours ago. The cat is wise.`,
  done: `Every window is lit. The electricity bill is imaginary.
All done. The cat is telling everyone.
Full village! The teapot is crying a little. Tea, mostly.
Eight out of eight. The moon asked for your autograph.`,
  rest: `Resting. The cat has accepted you as one of its own.
Doing nothing, and doing it beautifully.
Today's achievement: horizontal.
Out of office. Out of socks. Out like a light.`,
  past: `Time travel to %. No licence needed.
Back in %. Try not to step on any butterflies.
% kept your seat warm.
Visiting %. It says you look well.`,
  saturn: `Saturn came over without texting first.
Saturn is here and wore the big ring.`,
  comet: `A comet is passing. It never calls, but it does visit.
That's a comet. It has better hair than any of us.`,
  meteors: `Falling stars tonight. Wish responsibly.
The sky is dropping things again. Make a wish before it tidies up.`,
  moonrise: `The moon had a big dinner.
Extra large moon tonight, same price.`,
  lanterns: `Someone let all the lanterns out. Nobody is sorry.
Lanterns everywhere. The moon is a bit jealous.`,
  milky: `Somebody spilled the Milky Way. Leave it, it's pretty.
The galaxy is out tonight. You live there, by the way.`,
  pearl: `The clouds have been at the glitter again.
Pearl clouds tonight. The sky is wearing its good earrings.`,
  rain: `Raining. The lake is getting refills.
Perfect weather for being a person indoors.`,
  snow: `Snow! The roofs are all wearing little hats.
The village has been lightly iced, like a cake.`,
};
let nudge = 0;
function hello() {
  const h = new Date().getHours(),
    L = habits(),
    n = gap_('2026-12-30', cur),
    list = (k) => HELLO[k].split('\n'),
    ev = special().replace(/\d+$/, ''),
    part =
      h >= 5 && h < 11
        ? 'dawn'
        : h >= 11 && h < 17
          ? 'day'
          : h >= 17 && h < 20
            ? 'dusk'
            : h < 5
              ? 'late'
              : 'night';
  let lines = list(part);
  if (cur !== now()) lines = list('past');
  else if (day(cur).energy === 'rest') lines = list('rest');
  else if (L.length > 2 && L.every((q) => val(q, cur) >= (q.target || 1))) lines = list('done');
  else {
    // the sky or the weather gets the first word every other day, and is in the pile when you tap
    const more = [...(HELLO[ev] ? list(ev) : []), ...(HELLO[wx()] ? list(wx()) : [])];
    lines = n % 2 ? [...lines, ...more] : [...more.slice(0, 1), ...lines, ...more.slice(1)];
    if (!(n % 2) && more.length) return lines[nudge % lines.length];
  }
  const i = (((n * 7 + nudge) % lines.length) + lines.length) % lines.length;
  return lines[i].replace('%', dt(cur).getDate() + ' ' + MON[dt(cur).getMonth()]);
}
