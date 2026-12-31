/* ---------- what's in the picture house ---------- */
/* title | kind and length | why | what to tell someone | moods | likes | flags | length
   moods: b bright, f fired up, h heavy, c calm, d nearly scrolling. Lengths: s short, e an episode, f a film.
   The letters for likes and flags are in LIKES and SKIPS. */
const FILMS = `
Andrej Karpathy: Let's build GPT, from scratch|Video · about 2 h, in parts|Code along and finally see every line of a language model.|Explain to someone how a model guesses the next word.|b|k||f
Sebastian Lague: Coding Adventures|Video · 20–40 min|Whimsical builds: fluids, tiny computers, terrain.|Retell the one trick he used that surprised you.|b|ke||e
Veritasium|Video · 15–25 min|Science with a counterintuitive twist.|Ask someone to guess the answer before you tell them.|b|e||s
Mark Rober|Video · 15–25 min|Huge, playful engineering projects.|Describe the build in three steps.|b|ek||s
AlphaGo|Documentary · 1.5 h|DeepMind takes on a Go champion.|Tell the story of the move nobody expected.|b|kt||f
Game Night|Comedy film · 1.5 h|A game night that turns into a real mystery.||b|cm|v|f
Darknet Diaries|Podcast · about 1 h|True stories of real hacks and heists, told like thrillers.|Retell the heist in three sentences at dinner.|f|kt||e
TED-Ed riddles|Video · 5 min|Pause, solve, then check. Instant focus.|Pose the riddle to someone else.|f|em||s
John Hammond|Video · 20–40 min|Watching real malware get taken apart.|Explain how the attack got in.|f|k||e
Tim Urban: Inside the mind of a master procrastinator|TED talk · 14 min|Funny, oddly freeing, very relatable.|Describe the "instant gratification monkey".|f|ic||s
Cal Newport talks|Video · 10–30 min|Calm, practical career and focus advice.|Pick one idea and try it tomorrow.|f|i||s
Murder Mystery|Comedy film · 1.5 h|A silly whodunnit on holiday.||f|cm|v|f
Kurzgesagt|Video · 10 min|Beautiful animated wonder about the brain and the universe.|Share the one fact that stuck.|h|en||s
Randy Pausch: The Last Lecture|Talk · 75 min|Perspective on what matters, with humour.|Note the one line you want to remember.|h|i|d|e
Steve Jobs: Stanford commencement|Speech · 15 min|"Connecting the dots" when you feel stuck.||h|i||s
The Holiday|Comfort film · 2 h|Christmas swap, all warmth.||h|rc|r|f
Set It Up|Comfort film · 1.5 h|Two assistants play matchmaker.||h|rc|r|f
Hitch|Comfort film · 2 h|A dating coach meets his match.||h|rc|r|f
The Proposal|Comfort film · 1.5 h|Boss and assistant, very funny.||h|rc|r|f
Love Hard|Comfort film · 1.5 h|A Christmas catfish comedy.||h|rc|r|f
Vsauce: Mind Field|Series · about 25 min an episode|Real psychology experiments on isolation, conformity and choice.|Describe the experiment and ask what they would do.|c|e||s
Huberman Lab: neuroplasticity|Podcast · pick one topic|How the brain rewires as you learn.|Explain one way to learn faster.|c|e||f
Numberphile / Stand-up Maths|Video · 10–20 min|Maths puzzles with a sense of humour.|Show someone the puzzle.|c|e||s
Two Minute Papers|Video · 5 min|The newest AI research, explained fast.|Tell someone what AI can do now that it could not last year.|c|ke||s
Computerphile|Video · 10–15 min|Clever, clear computer science and security.|Explain the idea with a drawing.|c|k||s
The Thinking Game|Documentary · 1.5 h|DeepMind's quest for general AI.|Share what surprised you about how they work.|c|kt||f
Palm Springs|Comedy film · 1.5 h|A time-loop puzzle romance.||c|rcf|r|f
Always Be My Maybe|Comedy film · 1.5 h|Childhood friends, very funny.||c|rc|r|f
Crazy, Stupid, Love|Comedy film · 2 h|Warm, witty, a great twist.||c|rc|r|f
Easy A|Comedy film · 1.5 h|Sharp and funny.||c|c||f
Holidate|Christmas comedy · 1.5 h|Holiday plus-ones that become more.||c|rc|r|f
One TED-Ed riddle|Video · 5 min|Solve it before the reveal.|Pose it to someone.|d|em||s
One Fireship video|Video · about 2 min|Fast, funny tech news.|Explain the new thing in one line.|d|k||s
One Two Minute Papers video|Video · 5 min|A new AI result.||d|ke||s
One chess puzzle|Puzzle · 3 min|One position, one good idea.||d|mk||s
One system design bite|Read · 5 min|How something you use every day works.|Tell someone how it works.|d|k||s
Paddington 2|Film · 1.75 h|A very polite bear goes to prison and improves it.||bhc|cn||f
School of Rock|Comedy film · 1.75 h|A fake teacher starts a real band.|Which song would your class play?|bf|cu||f
The Princess Bride|Film · 1.5 h|Sword fights, true love and very good jokes.||bhc|carf||f
Knives Out|Mystery film · 2.25 h|A clever whodunnit with an excellent jumper.|Say when you first suspected them.|bf|mc|v|f
Chef|Comedy film · 2 h|A cook starts again with a food truck.|Describe the sandwich.|bhc|co||f
The Intern|Comedy film · 2 h|A retired gentleman joins a start-up.||hc|c||f
Zindagi Na Milegi Dobara|Film · 2.5 h|Three friends, one road trip across Spain.|Which of the three dares would you do?|bhc|coa||f
English Vinglish|Film · 2.25 h|A quiet woman learns English and finds her voice.||hc|cto||f
Queen|Comedy film · 2.5 h|A honeymoon for one turns into an adventure.||bh|co||f
Amélie|Film · 2 h|Small secret kindnesses in Paris.|Plan one secret kindness.|hc|cr||f
My Neighbor Totoro|Animated film · 1.5 h|Two sisters, a forest and a very large friend.||hc|nf||f
Kiki's Delivery Service|Animated film · 1.75 h|A young witch finds her feet in a new town.||hc|nf||f
Spirited Away|Animated film · 2 h|A bathhouse for spirits, and a girl who is braver than she thinks.|Describe your favourite guest.|bc|nfa|s|f
Your Name|Animated film · 1.75 h|Two strangers keep waking up as each other.||bh|nrf|d|f
Spider-Man: Into the Spider-Verse|Animated film · 2 h|Comic pages come alive.||bf|naf|v|f
Ratatouille|Animated film · 2 h|A rat who cooks better than anyone in Paris.||bhc|noc||f
Coco|Animated film · 1.75 h|A boy, a guitar and his very lively ancestors.|Ask someone for a story about a great-grandparent.|h|nu|d|f
The Lunchbox|Film · 1.75 h|A lunch goes to the wrong desk, and letters follow.||hc|ro||f
Before Sunrise|Film · 1.75 h|Two strangers talk all night in Vienna.|Ask someone one of their questions.|hc|r|r|f
Pride & Prejudice|Film, 2005 · 2 h|Good coats, bad first impressions.||hc|rh|r|f
About Time|Film · 2 h|A man who can redo his days learns not to.||h|rf|dr|f
Hidden Figures|Film · 2 h|The mathematicians who got rockets home.|Name one of them to someone who hasn't heard of her.|bf|the||f
The Martian|Film · 2.25 h|One man, one planet, a lot of potatoes.|Explain how he made water.|bf|fea||f
Arrival|Film · 2 h|A linguist is asked to talk to visitors.||c|fe|d|f
Inception|Film · 2.5 h|A heist inside a dream inside a dream.|Draw the layers for someone.|bf|fam|v|f
The Truman Show|Film · 1.75 h|A man suspects his town is a set.||bfc|cf||f
Edge of Tomorrow|Film · 2 h|The same battle, over and over, a little better each time.||f|fa|v|f
Sing Street|Film · 1.75 h|A boy in Dublin starts a band to impress a girl.||bh|ur||f
Mamma Mia!|Musical film · 1.75 h|A Greek island and every ABBA song you know.||bh|urc|r|f
Singin' in the Rain|Musical film · 1.75 h|Hollywood learns to talk, and then to dance.||bhc|uc||f
Free Solo|Documentary · 1.75 h|A climber, a very high wall and no rope.|Explain how he practised.|f|tna||f
My Octopus Teacher|Documentary · 1.5 h|A diver visits the same octopus every day.|Tell someone her best trick.|hc|wt|d|f
Jiro Dreams of Sushi|Documentary · 1.25 h|Seventy years of making one thing well.||c|ot||f
Planet Earth II|Series · 50 min an episode|The world at its most astonishing.|Do an impression of one animal.|hc|w||e
Blue Planet II|Series · 50 min an episode|Everything going on under the waves.|Tell someone about the strangest fish.|hc|w||e
Cosmos: A Spacetime Odyssey|Series · 45 min an episode|The universe, explained like a story.|Share one number that sounds made up.|bc|e||e
Abstract: The Art of Design|Series · 45 min an episode|How designers actually think.|Point out one well-designed thing at home.|bc|ku||e
Chef's Table|Series · 50 min an episode|Beautiful, slow portraits of people who cook.||c|ot||e
The Great British Bake Off|Series · 1 h an episode|Kind people, wobbly cakes.|Vote on what you'd have baked.|hc|oc||e
Taskmaster|Series · 45 min an episode|Comedians take silly tasks far too seriously.|Set someone a task.|bfh|c||e
Only Murders in the Building|Series · 35 min an episode|Three neighbours and one podcast.|Name your suspect.|bf|mc|v|e
Brooklyn Nine-Nine|Series · 22 min an episode|A police station run by large children.||bfh|c||s
Parks and Recreation|Series · 22 min an episode|Small-town government, enormous hearts.||bh|c||s
The Good Place|Series · 22 min an episode|A comedy about being good, with twists.|Argue about the trolley.|bhc|cf||s
Avatar: The Last Airbender|Animated series · 23 min an episode|Four nations, one boy, a flying bison.||bh|naf||s
Over the Garden Wall|Animated series · 11 min an episode|Two brothers lost in an autumn wood.||c|nfm|s|s
Bluey|Animated series · 7 min an episode|A dog family playing, and somehow very moving.|Play one of their games.|hbd|nc||s
Tom Scott|Video · 5–10 min|Odd places and the reasons behind them.|Retell it in two lines.|bcd|ek||s
CGP Grey|Video · 5–10 min|Flags, borders and other rabbit holes.|Explain the oddest rule.|bcd|eh||s
Primitive Technology|Video · 10–15 min|One man, no words, tools made from mud.||hcd|kw||s
Tasting History with Max Miller|Video · 15–25 min|Old recipes and the people who ate them.|Describe the worst ingredient.|bc|ho||s
Overly Sarcastic Productions|Video · 10–20 min|Myths and history with drawings and jokes.|Retell the myth.|bfc|hc||s
NPR Tiny Desk Concerts|Video · 15–25 min|Big musicians behind a small desk.|Send the song to someone.|bhcd|u||s
Every Frame a Painting|Video · 5–10 min|Why good film scenes work.|Spot the trick in your next film.|bcd|uk||s
99% Invisible|Podcast · 30–40 min|The design you never notice.|Find one example on your street.|bc|kh||e
The Rest Is History|Podcast · about 1 h|Two historians enjoying themselves.|Retell one scene.|bfc|h||e`
  .trim()
  .split('\n')
  .map((r) => {
    const [t, kind, why, tell, moods, likes, flags, len] = r.split('|');
    return { t, kind, why, tell, moods, likes, flags, len };
  });
const LIKES = {
  c: 'Comedy',
  r: 'Romance',
  m: 'Mysteries',
  a: 'Adventure',
  f: 'Fantasy and sci-fi',
  n: 'Animation',
  t: 'True stories',
  h: 'History',
  e: 'Science',
  k: 'How things are made',
  w: 'Nature',
  o: 'Food and travel',
  u: 'Music and art',
  i: 'Talks and ideas',
};
const SKIPS = { s: 'Spooky bits', v: 'Violence', d: 'Sad parts', r: 'Romance' };
const LENGTHS = { s: 'Half an hour or less', e: 'One episode', f: 'A whole film' };
const SHELVES = [
  {
    id: 'bright',
    code: 'b',
    note: 'Ride it: watch something that makes you want to build, then build for 15 minutes.',
  },
  {
    id: 'fired',
    code: 'f',
    note: 'Put the energy into something gripping that needs your full attention.',
  },
  {
    id: 'heavy',
    code: 'h',
    note: 'Be gentle. Comfort first, one small bit of wonder if you have it in you.',
  },
  {
    id: 'calm',
    code: 'c',
    note: 'A good mood for slow curiosity: the mind, maths and quiet documentaries.',
  },
  {
    id: 'doom',
    code: 'd',
    note: 'Pick one, finish it, then put the phone down. A finished small thing beats an hour of feed.',
  },
];
