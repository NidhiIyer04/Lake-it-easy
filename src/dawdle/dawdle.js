/* Dawdle: a hotel where nobody can sleep. It lives in its own shadow root, so its styles and
   the rest of the site never meet, and it is only downloaded when someone opens the door. */
window.openDawdle = (root, host) => {
  /* ---------- helpers ---------- */
  const $ = (s, e = root) => e.querySelector(s),
    $$ = (s, e = root) => [...e.querySelectorAll(s)];
  const rngOf = (s) => () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const now = new Date(Date.now() - 5 * 36e5),
    day = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5);
  const int = (r, n) => Math.floor(r() * n),
    pick = (r, a) => a[int(r, a.length)],
    shuf = (r, a) => {
      a = [...a];
      for (let i = a.length - 1; i > 0; i--) {
        const j = int(r, i + 1);
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    };
  const ico = (d) => `<svg class="ic" viewBox="0 0 24 24">${d}</svg>`;
  const I = {
    heart: ico('<path d="M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z"/>'),
    save: ico('<path d="M6 4h12v17l-6-5-6 5z"/>'),
    share: ico('<path d="M21 4 3 11l7 3 3 7zM10 14 21 4"/>'),
    again: ico('<path d="M20 11a8 8 0 1 0-2 6M20 5v6h-6"/>'),
    x: ico('<path d="M6 6l12 12M18 6 6 18"/>'),
    l: ico('<path d="m15 5-7 7 7 7"/>'),
    r: ico('<path d="m9 5 7 7-7 7"/>'),
  };
  const S = Object.assign(
    { save: [], seen: {}, best: {}, plays: {}, night: 0, bed: [] },
    structuredClone(host.read() || {}),
  );
  const keep = () => host.write(structuredClone(S));
  /* keeps keyboard focus when a game redraws itself */
  const draw = (el, h) => {
    const a = root.activeElement,
      k = a && el.contains(a) && a.dataset.k;
    el.innerHTML = h;
    if (k) $(`[data-k="${k}"]`, el)?.focus({ preventScroll: true });
  };
  const tap = (el, f) =>
    (el.onclick = (e) => {
      const b = e.target.closest('[data-k]');
      if (b && !b.disabled) f(b.dataset.k);
    });
  const hsl = (h, s, l) => `hsl(${h} ${s}% ${l}%)`;

  /* ---------- things to read ---------- */
  const HOLES = [
    {
      t: 'The blue that was a mistake',
      s: 'Lucky blue',
      c: '#0f3f7d',
      k: '#fff',
      art: '<path fill="#f6e7c8" d="M0 0h200v200H0z"/><circle cx="148" cy="48" r="20" fill="#e2583e"/><path fill="#7fb2d9" d="M0 128q50-26 100-4t100-10v86H0z"/><path fill="#0f3f7d" d="M0 200V92q18-58 74-52 44 6 46 44-16-22-38-14 26 14 20 44-6 34 30 38 34 2 68-22v70z"/><path fill="#fff" d="M74 40q44 6 46 44-16-22-38-14-20-18-46-6 14-22 38-24zM36 64q30-12 46 6-26-4-46-6z"/><g fill="#fff"><circle cx="126" cy="92" r="4"/><circle cx="116" cy="98" r="3"/><circle cx="134" cy="80" r="3"/></g><path d="M0 172q40-20 80 0t120-6" stroke="#7fb2d9" stroke-width="5" fill="none"/>',
      p: [
        [
          'He was trying to make red',
          'Around 1705 in Berlin, a colour maker called Diesbach was brewing a red pigment. One of his ingredients was contaminated, and the pot turned a deep, strange blue.',
        ],
        [
          'Blue used to cost a fortune',
          'The best blue came from lapis lazuli, a stone carried from Afghanistan. The accident gave painters a strong blue that was cheap. It became known as Prussian blue.',
        ],
        [
          'Then it reached Japan',
          'Printmakers there loved how deep it went without fading. Hokusai used it for The Great Wave, around 1831. That famous wave is partly a Berlin lab mistake.',
        ],
        [
          'It has a second career',
          'Doctors now use a purified form of it to treat certain kinds of metal and radiation poisoning. It grips the harmful atoms so the body can get rid of them.',
        ],
      ],
    },
    {
      t: 'You can bottle the smell of rain',
      s: 'Rain smell',
      c: '#1f6f6b',
      k: '#fff',
      art: '<path fill="#8fc9c0" d="M0 0h200v200H0z"/><path fill="#5d6f86" d="M30 72a26 26 0 0 1 28-34 36 36 0 0 1 66-6 28 28 0 0 1 42 40q-4 12-18 12H46q-14 0-16-12z"/><path fill="#76899f" d="M58 38a36 36 0 0 1 66-6q-34 2-40 24-10-14-26-18z"/><g stroke="#fff" stroke-width="5" stroke-linecap="round"><path d="m56 98-6 18M86 98l-6 18M116 98l-6 18M146 98l-6 18M70 124l-5 15M130 124l-5 15"/></g><path fill="#a4532e" d="M0 160q100-24 200 0v40H0z"/><path fill="#7f3b1f" d="M0 178q100-18 200 4v18H0z"/><path fill="#2f8b4d" d="M96 158q-2-26-22-30 4 22 22 30 0-20 20-30 0 22-20 30z"/>',
      p: [
        [
          'It has a name',
          'Petrichor. Two scientists, Isabel Bear and Richard Thomas, coined it in 1964 for the smell of rain landing on dry ground.',
        ],
        [
          'Bacteria make part of it',
          'Soil microbes produce a molecule called geosmin. Falling drops trap tiny air bubbles, which pop and fling the scent up to your nose.',
        ],
        [
          'You are absurdly good at smelling it',
          'People can detect geosmin at just a few parts per trillion. For this one smell, we are astonishingly sensitive.',
        ],
        [
          'Kannauj worked it out long ago',
          'In this Indian perfume town, makers distil baked clay into sandalwood oil. The result, mitti attar, smells like the first rain after summer.',
        ],
      ],
    },
    {
      t: 'The experiment slower than you',
      s: 'Slow drip',
      c: '#ffc23d',
      k: '#2b1c05',
      art: '<path fill="#ffe3a0" d="M0 0h200v200H0z"/><path fill="#ffc23d" d="M0 164h200v36H0z"/><path fill="#fff" fill-opacity=".7" d="M46 164V60q0-40 54-40t54 40v104z"/><path fill="#f3f8fa" d="M66 52h68l-26 44v14H92V96z"/><path fill="#1d1613" d="M72 62h56l-21 35v11H93V97z"/><path fill="#1d1613" d="M97 106h6l1 14q8 14-4 16-12-2-4-16z"/><path fill="#cfe0e6" d="M74 142h52l-5 24H79z"/><path fill="#1d1613" d="M78 156h44l-2 10H80z"/><path d="M46 164V60q0-40 54-40t54 40v104" fill="none" stroke="#8b6a22" stroke-width="4"/>',
      p: [
        [
          'It drips about once a decade',
          'In 1927 a physicist in Queensland, Thomas Parnell, set out to show that pitch, which shatters if you hit it, is really a very thick liquid.',
        ],
        [
          'Everyone kept missing it',
          'In 1988 its keeper, John Mainstone, stepped out for a drink and missed the drop. In 2000 a camera was watching. The camera failed.',
        ],
        [
          'Nine drops so far',
          'The ninth one fell in 2014, more than eighty years after the funnel was first opened.',
        ],
        [
          'It is still going',
          'It holds the record for the longest-running lab experiment. You may feel better about how your week went.',
        ],
      ],
    },
    {
      t: 'An octopus mostly thinks with its arms',
      s: 'Eight arms',
      c: '#ff7a59',
      k: '#33100a',
      art: '<path fill="#1b6f8f" d="M0 0h200v200H0z"/><path fill="#15566f" d="M0 150q60-20 100 0t100-6v56H0z"/><g fill="none" stroke="#e85c3b" stroke-width="15" stroke-linecap="round"><path d="M78 112q-36 10-48-12t-8-24M84 122q-34 34-58 22M96 126q-10 44-34 48M108 126q8 46 36 46M118 122q32 30 58 14M124 112q36 6 46-16t2-28"/></g><path fill="#ff7a59" d="M62 78q0-54 40-54t40 54q0 30-18 46-22 14-44 0-18-16-18-46z"/><path fill="#ff9c80" d="M74 62q4-26 26-28-14 12-16 32z"/><circle cx="86" cy="94" r="11" fill="#fff"/><circle cx="118" cy="94" r="11" fill="#fff"/><path d="M79 94h14M111 94h14" stroke="#33100a" stroke-width="6" stroke-linecap="round"/><g fill="#7cc4d8"><circle cx="166" cy="40" r="6"/><circle cx="176" cy="24" r="4"/><circle cx="28" cy="46" r="5"/></g>',
      p: [
        [
          'Most of its neurons are not in its head',
          'Roughly two thirds of an octopus’s neurons sit in its arms. Each arm can sort out a lot of its own touching and grabbing.',
        ],
        [
          'Three hearts, blue blood',
          'Two hearts push blood through the gills and one serves the rest of the body. The blood is blue because it carries oxygen with copper instead of iron.',
        ],
        [
          'It is probably colour-blind',
          'Most octopuses have just one kind of light-sensing cell, yet they match coral and sand beautifully. How they manage it is still being worked out.',
        ],
      ],
    },
    {
      t: 'A twelve-year-old gave us vanilla',
      s: 'Vanilla',
      c: '#f4e6b4',
      k: '#33270b',
      art: '<path fill="#5c8f4e" d="M0 0h200v200H0z"/><path fill="#48783e" d="M0 0q60 40 40 200H0zM200 0q-50 60-30 200h30z"/><g transform="translate(100 82)"><g fill="#f7efc4"><ellipse cy="-38" rx="15" ry="36"/><ellipse cy="-38" rx="15" ry="36" transform="rotate(72)"/><ellipse cy="-38" rx="15" ry="36" transform="rotate(144)"/><ellipse cy="-38" rx="15" ry="36" transform="rotate(216)"/><ellipse cy="-38" rx="15" ry="36" transform="rotate(288)"/></g><path fill="#f0c33f" d="M-15-6q15-16 30 0l5 28q-20 14-40 0z"/><path fill="#c98d1c" d="M-7 0q7-8 14 0l2 16q-9 6-18 0z"/></g><g fill="none" stroke="#33200d" stroke-width="7" stroke-linecap="round"><path d="M56 188q18-34 78-36M76 194q24-26 76-26"/></g>',
      p: [
        [
          'The plant refused to cooperate',
          'Vanilla is an orchid from Mexico. When growers carried it to other warm places it flowered happily but almost never made pods.',
        ],
        [
          'Then came Edmond Albius',
          'In 1841 on the island of Réunion, Edmond, an enslaved boy of about twelve, found a way: lift a tiny flap with a sliver of wood and press two parts together with a thumb.',
        ],
        [
          'His thumb trick spread everywhere',
          'It takes seconds, and it built a whole industry. Edmond gained his freedom in 1848 but was never properly rewarded.',
        ],
        [
          'It is still done by hand',
          'Each flower opens for about a day, and nearly all vanilla still depends on someone doing Edmond’s trick, one flower at a time.',
        ],
      ],
    },
    {
      t: 'There is a mixtape leaving the solar system',
      s: 'Space tape',
      c: '#3a1f4d',
      k: '#ffe9c4',
      art: '<path fill="#25122f" d="M0 0h200v200H0z"/><g fill="#ffe9c4"><circle cx="22" cy="30" r="2"/><circle cx="60" cy="16" r="1.500"/><circle cx="176" cy="26" r="2"/><circle cx="186" cy="120" r="2"/><circle cx="14" cy="130" r="1.500"/><circle cx="40" cy="180" r="2"/><circle cx="160" cy="184" r="1.500"/></g><circle cx="100" cy="100" r="68" fill="#e0a636"/><path fill="#f3c766" d="M100 32a68 68 0 0 1 59 34l-59 34zM100 168a68 68 0 0 1-59-34l59-34z"/><g fill="none" stroke="#9c6a14" stroke-width="2"><circle cx="100" cy="100" r="58"/><circle cx="100" cy="100" r="49"/><circle cx="100" cy="100" r="40"/><circle cx="100" cy="100" r="31"/></g><circle cx="100" cy="100" r="22" fill="#d9573f"/><circle cx="100" cy="100" r="5" fill="#25122f"/>',
      p: [
        [
          'Two golden records, sent in 1977',
          'Each Voyager spacecraft carries a gold-plated copper disc, in case anybody ever finds it. Instructions for playing it are etched on the cover.',
        ],
        [
          'It says hello in 55 languages',
          'There are also 115 pictures, bird calls, whale song, a kiss, and about ninety minutes of music.',
        ],
        [
          'India is on the playlist',
          'Kesarbai Kerkar’s raga, Jaat Kahan Ho, is on there. The title means “where are you going?”, which is rather perfect.',
        ],
        [
          'No one is due to hear it soon',
          'Voyager 1 will take around 40,000 years to pass anywhere near another star.',
        ],
      ],
    },
    {
      t: 'Wombats do square poos',
      s: 'Cube poo',
      c: '#b9d86c',
      k: '#22300a',
      art: '<path fill="#dbeeb0" d="M0 0h200v200H0z"/><path fill="#8bb343" d="M0 146q100-22 200 0v54H0z"/><path fill="#8a6750" d="M28 126q0-56 66-56 70 0 74 44 2 34-22 38H46q-18-4-18-26z"/><path fill="#75543f" d="M28 126q0 26 18 26h100q14-2 19-16-70 14-137-10z"/><path fill="#8a6750" d="M126 74q2-18 14-16l4 12 16 2q4-14 14-8l-2 16q18 16 12 36-20 18-46 6z"/><circle cx="154" cy="92" r="4.500" fill="#1d120b"/><path fill="#2d1c13" d="M172 98h14q0 13-9 13t-5-13z"/><path fill="#5f4332" d="M52 148h22v14H52zM118 148h22v14h-22z"/><g fill="#4b3323"><path d="M14 154h16v16H14zM32 162h14v14H32zM18 138h13v13H18z"/></g><g fill="#6b4c36"><path d="m14 154 4-4h16l-4 4zM32 162l4-4h14l-4 4zM18 138l4-4h13l-4 4z"/></g>',
      p: [
        [
          'Yes, actual cubes',
          'They are the only animals known to do it. A wombat can leave dozens of neat little blocks in one night.',
        ],
        [
          'The shape is made inside',
          'Nothing square is involved. Parts of the gut wall are stiffer than others, so as it squeezes over and over, flat sides and corners form.',
        ],
        [
          'Why bother?',
          'They leave droppings on rocks and logs as messages. One popular idea is that cubes do not roll away.',
        ],
        [
          'Science was very proud',
          'The researchers who worked it out won an Ig Nobel Prize in 2019, the award for work that makes you laugh, then think.',
        ],
      ],
    },
    {
      t: 'The lunch network of Mumbai',
      s: 'Tiffin run',
      c: '#e8503a',
      k: '#fff',
      art: '<path fill="#ffd9a8" d="M0 0h200v200H0z"/><path fill="#f0a95e" d="M0 120V70h26V46h30v40h22V30h34v50h26V54h30v34h32v32z"/><path fill="#b9543c" d="M0 118h200v82H0z"/><g stroke="#3b2a28" stroke-width="5" fill="none"><circle cx="54" cy="158" r="24"/><circle cx="148" cy="158" r="24"/><path d="m54 158 26-38h46l22 38M80 120l24 38h44M104 158l24-46M120 108h16M72 112h20"/></g><g fill="#e6edf0" stroke="#3b2a28" stroke-width="2"><rect x="126" y="86" width="19" height="32" rx="4"/><rect x="148" y="86" width="19" height="32" rx="4"/><rect x="136" y="52" width="19" height="32" rx="4"/><path d="M126 97h19M126 107h19M148 97h19M148 107h19M136 63h19M136 73h19"/></g>',
      p: [
        [
          'Home food, at your desk',
          'Since around 1890, Mumbai’s dabbawalas have collected fresh lunches from homes, carried them to offices, then brought the empty boxes back.',
        ],
        [
          'By bicycle, train and foot',
          'At its height, about 5,000 people moved some 200,000 lunches each working day. A single box may pass through several hands.',
        ],
        [
          'The whole address is a doodle',
          'Boxes carry a short painted code of colours, letters and numbers: which station, which area, which building, which floor.',
        ],
        [
          'Business schools came to study it',
          'Harvard Business School wrote a case about how a system with so little technology stays so reliable.',
        ],
      ],
    },
    {
      t: 'The sticky note began as a failed glue',
      s: 'Bad glue',
      c: '#ffe45c',
      k: '#2f2703',
      art: '<path fill="#ef8fa8" d="M0 0h200v200H0z"/><path fill="#c9657f" d="m48 54 104-8 14 116-108 12z"/><path fill="#ffe45c" d="m40 44 106-6 8 84q-16 20-34 26l-72 4z"/><path fill="#e3bd1f" d="M120 148q-2-18 6-28 14 6 28 2-16 20-34 26z"/><g stroke="#7b6410" stroke-width="5" stroke-linecap="round"><path d="m60 72 66-5M62 90l58-4M64 108l36-3"/></g>',
      p: [
        [
          'Spencer Silver wanted super-strong',
          'In 1968 he was working on tough adhesives at 3M. He got one that barely stuck, and peeled off without leaving a mark.',
        ],
        [
          'For years nobody needed it',
          'He gave talks about his odd glue inside the company. People were polite. No product came of it.',
        ],
        [
          'A choir singer had an idea',
          'Art Fry was tired of paper bookmarks falling out of his hymn book. A bookmark that sticks gently? He remembered the talk.',
        ],
        [
          'Why yellow?',
          'By most accounts, the lab next door had some spare yellow paper. The notes went on sale across the US in 1980.',
        ],
      ],
    },
    {
      t: 'The world cannot agree what @ is',
      s: 'Snail sign',
      c: '#f7a6c1',
      k: '#3b0f20',
      art: '<path fill="#fbd3df" d="M0 0h200v200H0z"/><path fill="#8cbf6a" d="M0 160q100-16 200 0v40H0z"/><path fill="#e7b98a" d="M36 162q0-14 22-14h84q18-2 18-36-2-16 12-16 12 0 12 16 0 50-34 50z"/><g stroke="#e7b98a" stroke-width="5" stroke-linecap="round"><path d="m168 100-6-20M178 100l8-18"/></g><circle cx="161" cy="77" r="5" fill="#3b0f20"/><circle cx="187" cy="79" r="5" fill="#3b0f20"/><circle cx="96" cy="100" r="58" fill="#d9487a"/><path d="M118 100a22 22 0 1 0-8 17M118 78v30q2 14 14 12 14-6 8-32-10-30-44-30-42 2-42 42 4 40 42 42 16 0 26-6" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/>',
      p: [
        [
          'It got famous in 1971',
          'Ray Tomlinson needed something to put between a person and their computer. He looked at his keyboard and picked the symbol hardly anyone used.',
        ],
        [
          'Everybody sees something else',
          'Italians call it a snail. The Dutch say little monkey’s tail. In Hebrew it is often a strudel.',
        ],
        [
          'It is in a museum',
          'New York’s Museum of Modern Art added @ to its design collection in 2010. It cost nothing, because nobody owns it.',
        ],
      ],
    },
  ];

  const FACTS = [
    [
      'A day on Venus is longer than its year',
      'It spins so slowly that it finishes a lap of the Sun before it has turned once.',
    ],
    [
      'Bananas are berries. Strawberries are not.',
      'Botanists care where the seeds sit. By their rules, aubergines count as berries too.',
    ],
    [
      'Sharks are older than trees',
      'The first sharks turn up well over 400 million years ago. Proper trees came later.',
    ],
    [
      'A group of flamingos is a flamboyance',
      'Somebody got to name that, and did not waste the chance.',
    ],
    [
      'Oxford was teaching before the Aztecs built an empire',
      'Lessons were under way there by 1096. The Aztec capital was founded in the 1300s.',
    ],
    [
      'Cleopatra lived closer to the Moon landing than to the Great Pyramid',
      'The pyramid was already about 2,500 years old when she was born.',
    ],
    [
      'The dot on an i is called a tittle',
      'It is probably also where “to a T” comes from, though nobody is certain.',
    ],
    [
      'Nintendo started in 1889',
      'It sold hand-made playing cards in Kyoto, long before anybody jumped on a mushroom.',
    ],
    [
      'The Eiffel Tower is taller in summer',
      'Iron swells in the heat, adding up to about 15 centimetres.',
    ],
    [
      'Snakes and ladders came from India',
      'Early boards were lessons in how to live: ladders for virtues, snakes for vices.',
    ],
    [
      '“Shampoo” comes from Hindi',
      'From chāmpo, to press or knead. It first meant a head massage.',
    ],
    [
      'Butterflies taste with their feet',
      'Landing on a leaf tells them whether it would make good food for their caterpillars.',
    ],
    [
      'The first webcam watched a coffee pot',
      'Cambridge computer scientists set it up in 1991 to avoid walking to an empty jug.',
    ],
    [
      'Bubble wrap was meant to be wallpaper',
      'Two inventors sealed shower curtains together in 1957. Nobody wanted it on their walls.',
    ],
    ['Mangoes and cashews are cousins', 'Pistachios are in the same family. So is poison ivy.'],
    [
      'Scotland’s national animal is the unicorn',
      'It has been a royal symbol there for centuries.',
    ],
    [
      'Lego makes more tyres than any tyre company',
      'They are very small tyres, but hundreds of millions a year still counts.',
    ],
    [
      'Sea otters sometimes hold hands while they sleep',
      'It helps stop them drifting apart. They also wrap themselves in seaweed.',
    ],
    [
      'Sunlight is about eight minutes old',
      'That is how long the trip takes. When you see a sunset, it has technically already happened.',
    ],
    [
      'The Sun rises nearly two hours earlier in India’s far east than its far west',
      'Even so, the whole country shares one time zone.',
    ],
  ];

  const FIBS = [
    [
      'An ostrich’s eye is bigger than its brain.',
      1,
      'Each eye is about 5 cm across, the largest of any land animal.',
    ],
    [
      'You can see the Great Wall of China from the Moon.',
      0,
      'It is long but narrow. From the Moon you cannot make out any single building.',
    ],
    [
      'A goldfish forgets everything after three seconds.',
      0,
      'They can remember training for months.',
    ],
    [
      'The man who designed the Pringles can is partly buried in one.',
      1,
      'Fredric Baur asked for it. His family bought the can on the way to the funeral.',
    ],
    [
      'Lightning never strikes the same place twice.',
      0,
      'Tall buildings get hit many times a year.',
    ],
    [
      'Australia is wider than the Moon.',
      1,
      'Australia is about 4,000 km across. The Moon is about 3,475 km.',
    ],
    [
      'Red makes bulls angry.',
      0,
      'They cannot really see red. It is the waving that bothers them.',
    ],
    [
      'We only use ten percent of our brains.',
      0,
      'Scans show all of it in use, even while you sleep.',
    ],
    [
      'There is a village called Hell, and it freezes over.',
      1,
      'It is in Norway, and it happens most winters.',
    ],
    [
      'Chameleons change colour mainly to blend in.',
      0,
      'It is mostly about mood, temperature and showing off to each other.',
    ],
    [
      'Peanuts are not nuts.',
      1,
      'They are legumes, like peas and lentils, and they grow underground.',
    ],
    ['Bats are blind.', 0, 'All bats can see. Some fruit bats see very well.'],
    [
      'Some turtles can breathe through their backsides.',
      1,
      'It lets them take in oxygen while they sit out winter under water.',
    ],
    [
      'Vikings wore helmets with horns.',
      0,
      'That look was made famous by nineteenth-century opera costumes.',
    ],
    [
      'Under all that fur, polar bears have black skin.',
      1,
      'The hairs are not white either. They are see-through.',
    ],
    [
      'The Sahara is the largest desert on Earth.',
      0,
      'Antarctica is. A desert just has to be dry.',
    ],
    [
      'Water can boil and freeze at the same time.',
      1,
      'It takes one exact mix of temperature and very low pressure, called the triple point.',
    ],
    ['Sweet oranges are a hybrid fruit.', 1, 'They come from crossing mandarins and pomelos.'],
  ];

  const HUNCH = [
    [
      'How many bones does an adult have?',
      206,
      50,
      500,
      '',
      'Babies start with more. Many fuse as you grow.',
    ],
    ['How many keys are on a full-size piano?', 88, 40, 150, '', '52 white and 36 black.'],
    [
      'How tall is the Eiffel Tower, in metres?',
      330,
      100,
      800,
      ' m',
      'That includes the antenna on top.',
    ],
    [
      'How many countries are there in Africa?',
      54,
      20,
      90,
      '',
      'That is the number of UN members.',
    ],
    [
      'How many squares of every size are on a chessboard?',
      204,
      64,
      400,
      '',
      '64 small ones, plus all the bigger squares made from them.',
    ],
    [
      'How many months is an elephant pregnant?',
      22,
      4,
      40,
      ' months',
      'Nearly two years, the longest of any land mammal.',
    ],
    [
      'When did building start on the Taj Mahal?',
      1632,
      1400,
      1900,
      '',
      'It took around two decades.',
      1,
    ],
    [
      'How many elements are in the periodic table?',
      118,
      60,
      200,
      '',
      'The last four got their names in 2016.',
    ],
    ['How many dots are on a pair of dice?', 42, 16, 90, '', 'Each die has 21.'],
    [
      'How many bones are in a giraffe’s neck?',
      7,
      1,
      60,
      '',
      'The same as yours. They are just enormous.',
    ],
    [
      'How many hours long is a day on Jupiter?',
      10,
      2,
      80,
      ' hours',
      'The biggest planet spins the fastest.',
    ],
    [
      'How tall is the Burj Khalifa, in metres?',
      828,
      300,
      1500,
      ' m',
      'That is about two and a half Eiffel Towers.',
    ],
    [
      'How many Earth days are in a year on Mars?',
      687,
      200,
      1500,
      ' days',
      'So your next Martian birthday is a while off.',
    ],
    [
      'How many stars are on the flag of Europe?',
      12,
      4,
      40,
      '',
      'The number stands for unity. It was never a count of countries.',
    ],
    [
      'How high is Everest, in metres?',
      8849,
      5000,
      12000,
      ' m',
      'And it is still being pushed slowly upwards.',
    ],
    [
      'When did the first iPhone go on sale?',
      2007,
      1990,
      2020,
      '',
      'It had no app store for the first year.',
      1,
    ],
    [
      'How long is a big blue whale, in metres?',
      30,
      6,
      80,
      ' m',
      'About the length of three buses.',
    ],
  ];

  const PLACES = [
    [
      'Nepal',
      'Its calendar runs roughly 57 years ahead of the one on your phone.',
      'Its clocks are 45 minutes past the hour from Greenwich.',
      'Its flag is the only national one that is not a rectangle or square.',
      'Half of Everest’s summit is here.',
    ],
    [
      'Japan',
      'Fried chicken is a popular Christmas dinner here.',
      'It is made of thousands of islands.',
      'A train leaving a minute early can make the news.',
      'Mount Fuji watches over the capital on clear days.',
    ],
    [
      'Peru',
      'Farmers here grow thousands of kinds of potato.',
      'Giant animals are drawn across one of its deserts.',
      'Guinea pig is a traditional dish.',
      'Machu Picchu is in its mountains.',
    ],
    [
      'Egypt',
      'Cats were adored here thousands of years ago.',
      'One of its cities had a lighthouse that was a wonder of the world.',
      'Ships cut through it to avoid sailing around Africa.',
      'The Great Pyramid is here.',
    ],
    [
      'Kenya',
      'Tea is one of its biggest exports.',
      'Millions here were paying by text message by the late 2000s.',
      'Its long-distance runners win everywhere.',
      'Its capital, Nairobi, has a national park with lions.',
    ],
    [
      'Norway',
      'Its king’s guard has a penguin with a knighthood.',
      'It helped persuade Japan to put salmon on sushi.',
      'It has a road tunnel more than 24 km long.',
      'It is famous for its fjords.',
    ],
    [
      'New Zealand',
      'One of its hills has a name 85 letters long.',
      'In 1893, women here won the vote in national elections, a world first.',
      'Its only native land mammals are bats.',
      'People from here are nicknamed after a flightless bird.',
    ],
    [
      'Brazil',
      'It is named after a tree.',
      'It borders all but two of the other countries on its continent.',
      'It is the largest Portuguese-speaking country.',
      'Rio’s carnival is here.',
    ],
    [
      'Mexico',
      'Its capital is built on an old lake bed and is slowly sinking.',
      'A cactus, an eagle and a snake are on its flag.',
      'Chocolate was a drink here long before it was a bar.',
      'Families here celebrate the Day of the Dead.',
    ],
    [
      'Italy',
      'Two other countries sit entirely inside it.',
      'The espresso machine was born here.',
      'It is shaped like a boot.',
      'Venice is one of its cities.',
    ],
    [
      'Turkey',
      'It grows more hazelnuts than anywhere else.',
      'The real Saint Nicholas came from its coast.',
      'Its largest city sits on two continents.',
      'That city used to be Constantinople.',
    ],
    [
      'Sri Lanka',
      'The word “serendipity” comes from one of its old names.',
      'In 1960 it had the world’s first woman prime minister.',
      'True cinnamon is native here.',
      'It is a teardrop-shaped island near India.',
    ],
    [
      'Morocco',
      'One of its mountain towns is painted blue.',
      'Goats climb trees here to eat the fruit.',
      'A university in Fez traces its roots to the year 859.',
      'Marrakesh is one of its cities.',
    ],
    [
      'Canada',
      'It keeps an emergency reserve of syrup.',
      'It has the longest coastline of any country.',
      'Its two official languages are English and French.',
      'There is a leaf on its flag.',
    ],
    [
      'Ethiopia',
      'Its calendar has thirteen months.',
      'Many people here start counting the hours at dawn.',
      'The coffee plant comes from its forests.',
      'A famous fossil called Lucy was found here.',
    ],
    [
      'Vietnam',
      'A café favourite here is coffee topped with whipped egg.',
      'The largest known cave passage in the world is here.',
      'It exports more coffee than anywhere but Brazil.',
      'Its national dish might be phở.',
    ],
    [
      'Greece',
      'The poem behind its national anthem has 158 verses.',
      'It has thousands of islands, but people live on only a few hundred.',
      'The Olympic Games began here.',
      'The Acropolis looks over its capital.',
    ],
    [
      'Chile',
      'It is over 4,000 km long and mostly under 200 km wide.',
      'Some of the world’s best telescopes are here.',
      'One of its deserts is among the driest places on Earth.',
      'Easter Island belongs to it.',
    ],
    [
      'Netherlands',
      'It has more bicycles than people.',
      'About a quarter of it is below sea level.',
      'Its national colour is orange, but its flag has none.',
      'It is famous for tulips and windmills.',
    ],
    [
      'Thailand',
      'Its capital’s full ceremonial name is the longest of any city.',
      'New Year here is a giant water fight.',
      'It used to be called Siam.',
      'That capital is Bangkok.',
    ],
    [
      'Finland',
      'It has around three million saunas.',
      'It hosts the wife-carrying world championships.',
      'The Moomins come from here.',
      'So did Nokia phones.',
    ],
    [
      'Bhutan',
      'It measures national happiness.',
      'Television only arrived in 1999.',
      'There is a dragon on its flag.',
      'It is a small Himalayan kingdom.',
    ],
  ];

  const GROUPS = [
    ['Pasta', 'Penne', 'Fusilli', 'Orzo', 'Rigatoni'],
    ['Moons', 'Titan', 'Europa', 'Io', 'Ganymede'],
    ['Dances', 'Salsa', 'Tango', 'Waltz', 'Samba'],
    ['Keys on a keyboard', 'Shift', 'Escape', 'Tab', 'Return'],
    ['Things with teeth', 'Comb', 'Saw', 'Zip', 'Gear'],
    ['Blues', 'Navy', 'Teal', 'Cobalt', 'Azure'],
    ['Clouds', 'Cirrus', 'Stratus', 'Cumulus', 'Nimbus'],
    ['Breads', 'Naan', 'Pita', 'Focaccia', 'Baguette'],
    ['Chess pieces', 'Rook', 'Bishop', 'Pawn', 'Knight'],
    ['Spices', 'Cumin', 'Clove', 'Saffron', 'Cardamom'],
    ['Fonts', 'Arial', 'Georgia', 'Garamond', 'Courier'],
    ['Programming languages', 'Python', 'Kotlin', 'Rust', 'Swift'],
    ['Gems', 'Opal', 'Topaz', 'Garnet', 'Jade'],
    ['Birds', 'Heron', 'Wren', 'Finch', 'Magpie'],
    ['Units', 'Metre', 'Litre', 'Gram', 'Volt'],
    ['Parts of a book', 'Spine', 'Index', 'Preface', 'Chapter'],
    ['Fire ___', 'Fly', 'Work', 'Place', 'Wall'],
    ['Sun ___', 'Flower', 'Burn', 'Glasses', 'Rise'],
    ['Book ___', 'Worm', 'Mark', 'Shelf', 'Case'],
    ['Rain ___', 'Bow', 'Coat', 'Drop', 'Fall'],
    ['Fabrics', 'Denim', 'Silk', 'Linen', 'Velvet'],
    ['Hats', 'Fedora', 'Beret', 'Beanie', 'Turban'],
    ['Instruments', 'Sitar', 'Cello', 'Oboe', 'Harp'],
    ['Cheeses', 'Brie', 'Paneer', 'Gouda', 'Feta'],
    ['Dogs', 'Boxer', 'Poodle', 'Beagle', 'Pug'],
    ['Rivers', 'Nile', 'Amazon', 'Ganges', 'Danube'],
    ['Same backwards', 'Level', 'Civic', 'Noon', 'Radar'],
    ['Boats', 'Canoe', 'Ferry', 'Yacht', 'Gondola'],
    ['Card games', 'Rummy', 'Snap', 'Bridge', 'Whist'],
    ['Ways to do eggs', 'Poached', 'Scrambled', 'Fried', 'Boiled'],
    ['Metals', 'Tin', 'Zinc', 'Copper', 'Nickel'],
  ];

  const WORDS = [
    ['MANGO', 'The best argument for summer'],
    ['PILLOW', 'You may be lying on one'],
    ['LANTERN', 'A light with a handle'],
    ['BISCUIT', 'Dunk it, but not for too long'],
    ['PENGUIN', 'Formally dressed, cannot fly'],
    ['MONSOON', 'A season that arrives in wellies'],
    ['GALAXY', 'Yours is milky'],
    ['COCONUT', 'Hairy outside, holiday inside'],
    ['ORIGAMI', 'A crane made of nothing but creases'],
    ['WHISPER', 'How secrets travel'],
    ['COMPASS', 'It has a needle but cannot sew'],
    ['VOLCANO', 'A mountain with a temper'],
    ['NOODLE', 'Best when slurped'],
    ['SATURN', 'It liked it, so it put a ring on it'],
    ['MAGNET', 'Holds the drawings on the fridge'],
    ['POCKET', 'Where coins and tissues go to hide'],
    ['TURTLE', 'Never leaves home'],
    ['JIGSAW', 'There is always one bit missing'],
    ['CACTUS', 'Not a hugger'],
    ['BAMBOO', 'A panda’s entire menu'],
    ['SHADOW', 'It follows you, but only in good light'],
    ['THUNDER', 'Lightning’s late applause'],
    ['CINEMA', 'Dark room, expensive popcorn'],
    ['PEBBLE', 'A rock the sea has worked on'],
    ['HAMMOCK', 'A bed for people avoiding chairs'],
    ['BLANKET', 'The hero of any cold evening'],
    ['PICKLE', 'A cucumber with experience'],
    ['OCTOPUS', 'Would be excellent at the drums'],
  ];
  const CRIMES = [
    'Who ate the last samosa?',
    'Who finished the cake?',
    'Who let the cat out?',
    'Who spoiled the finale?',
    'Who took the good umbrella?',
    'Who used up the hot water?',
    'Who changed the Wi-Fi password?',
    'Who hid the TV remote?',
  ];

  /* ---------- games ---------- */
  const COL = ['#ef4b4b', '#ffc83d', '#3f8cf0', '#43b86b', '#a86be0'];
  const nextFrom = (P, key, b, r) => {
    const o = shuf(
      rngOf(key.length * 97 + b.length),
      b.map((_, i) => i),
    );
    if (P.n != null) return o[(day * 5 + P.n) % b.length];
    let i;
    do i = int(r, b.length);
    while (i === P.last && b.length > 1);
    return (P.last = i);
  };
  const tile = (b) => `<path d="${b}"/>`;
  const G = {
    pour: {
      n: 'Pour',
      cat: 'Puzzles',
      c: '#ffe0c2',
      k: '#46210f',
      how: 'Tap a tube, then another. Get every tube to a single colour.',
      i: '<path fill="#fff" d="M3 3h7v13a3.500 3.500 0 0 1-7 0zM14 3h7v13a3.500 3.500 0 0 1-7 0z"/><path fill="#ef4b4b" d="M3 9h7v7a3.500 3.500 0 0 1-7 0z"/><path fill="#3f8cf0" d="M14 12h7v4a3.500 3.500 0 0 1-7 0z"/><path fill="#ffc83d" d="M14 7h7v5h-7z"/>',
      make(el, r, P, done) {
        const ok = (t, a, b) =>
          a !== b &&
          t[a].length &&
          t[b].length < 4 &&
          (!t[b].length || t[b].at(-1) === t[a].at(-1));
        const move = (t, a, b) => {
          const c = t[a].at(-1);
          while (t[a].length && t[a].at(-1) === c && t[b].length < 4) t[b].push(t[a].pop());
        };
        const won = (t) =>
          t.every((x) => !x.length || (x.length === 4 && x.every((c) => c === x[0])));
        const solve = (s) => {
          const seen = new Set(),
            st = [s];
          let n = 0;
          while (st.length && n++ < 9000) {
            const t = st.pop();
            if (won(t)) return true;
            const k = t
              .map((x) => x.join(''))
              .sort()
              .join('|');
            if (seen.has(k)) continue;
            seen.add(k);
            for (let a = 0; a < t.length; a++)
              for (let b = 0; b < t.length; b++)
                if (ok(t, a, b) && !(!t[b].length && t[a].every((c) => c === t[a][0]))) {
                  const u = t.map((x) => [...x]);
                  move(u, a, b);
                  st.push(u);
                }
          }
          return false;
        };
        let T,
          start,
          sel = -1,
          m = 0,
          h = [],
          end = false;
        do {
          const a = shuf(
            r,
            [0, 1, 2, 3].flatMap((c) => [c, c, c, c]),
          );
          T = [0, 1, 2, 3].map((i) => a.slice(i * 4, i * 4 + 4)).concat([[], []]);
        } while (won(T) || !solve(T));
        start = JSON.stringify(T);
        const show = () =>
          draw(
            el,
            `<div class="tubes">${T.map((t, i) => `<button class="tube ${sel === i ? 'up' : ''}" data-k="${i}" aria-label="Tube ${i + 1}: ${t.map((c) => ['red', 'yellow', 'blue', 'green'][c]).join(', ') || 'empty'}">${t.map((c) => `<i style="--l:${COL[c]}">${'●▲■◆'[c]}</i>`).join('')}</button>`).join('')}</div><div class="row"><button class="btn" data-k="u" ${h.length && !end ? '' : 'disabled'}>Undo</button><button class="btn" data-k="r" ${h.length && !end ? '' : 'disabled'}>Start over</button></div>`,
          );
        tap(el, (k) => {
          if (end) return;
          if (k === 'u') ((T = JSON.parse(h.pop())), m--, (sel = -1));
          else if (k === 'r') ((T = JSON.parse(start)), (h = []), (m = 0), (sel = -1));
          else {
            k = +k;
            if (sel < 0) {
              if (T[k].length) sel = k;
            } else if (ok(T, sel, k)) {
              h.push(JSON.stringify(T));
              move(T, sel, k);
              m++;
              sel = -1;
            } else sel = sel === k || !T[k].length ? -1 : k;
          }
          if (won(T)) end = true;
          show();
          if (end) done(`Sorted in ${m} pours`, m, 1);
        });
        show();
      },
    },
    mix: {
      n: 'Mix',
      cat: 'Colour',
      c: '#263a8f',
      k: '#fff',
      how: 'Four drops make the mystery colour. You have five tries to find them.',
      i: '<circle cx="9" cy="9" r="6" fill="#ef4b4b"/><circle cx="15" cy="9" r="6" fill="#ffc83d" fill-opacity=".85"/><circle cx="12" cy="15" r="6" fill="#58b7ff" fill-opacity=".85"/>',
      make(el, r, P, done) {
        const p = [
            [222, 48, 60],
            [250, 205, 50],
            [40, 105, 215],
            [250, 248, 240],
            [52, 44, 50],
          ],
          nm = ['Red', 'Yellow', 'Blue', 'White', 'Black'],
          css = (a) => `rgb(${a.map(Math.round)})`;
        const mix = (d) =>
            [0, 1, 2].map((c) => Math.exp(d.reduce((s, i) => s + Math.log(p[i][c]), 0) / d.length)),
          tone = p.map(css);
        let goal;
        do goal = [0, 0, 0, 0].map(() => (int(r, 20) < 19 ? int(r, 4) : 4)).sort();
        while (new Set(goal).size < 2);
        const g = mix(goal);
        let d = [],
          tr = [],
          end = false;
        const score = (a) =>
          Math.max(0, Math.round(100 - Math.hypot(...a.map((v, i) => v - g[i])) / 2.4));
        const show = () =>
          draw(
            el,
            `<div class="two"><div style="--l:${css(g)}"><span>Mystery</span></div><div style="--l:${d.length ? css(mix(d)) : tr.length ? css(mix(tr.at(-1))) : '#ffffff22'}"><span>Yours</span></div></div><div class="dots" aria-label="${d.length} of 4 drops">${[0, 1, 2, 3].map((i) => `<i style="${d[i] != null ? `--l:${tone[d[i]]}` : ''}"></i>`).join('')}</div><div class="pal">${tone.map((c, i) => `<button data-k="${i}" style="--l:${c}" aria-label="${nm[i]}"></button>`).join('')}</div><button class="btn" data-k="u" ${d.length ? '' : 'disabled'}>Take one out</button><div class="tries">${tr.map((t) => `<span style="--l:${css(mix(t))}">${end && t.join() === goal.join() ? 100 : Math.min(99, score(mix(t)))}%</span>`).join('') || '<b class="sm">Order does not matter, only the drops.</b>'}</div>`,
          );
        tap(el, (k) => {
          if (end) return;
          if (k === 'u') d.pop();
          else {
            d.push(+k);
            if (d.length === 4) {
              d.sort();
              tr.push(d);
              const w = d.join() === goal.join();
              d = [];
              if (w || tr.length === 5) {
                end = true;
                show();
                return done(
                  w
                    ? `Matched in ${tr.length} of 5 tries`
                    : `So close. It was ${goal.map((i) => nm[i].toLowerCase()).join(', ')}`,
                  tr.length,
                  w,
                );
              }
            }
          }
          show();
        });
        show();
      },
    },
    sort: {
      n: 'Fade',
      cat: 'Colour',
      c: '#fff3ea',
      k: '#3a1a24',
      how: 'Tap two strips to swap them until the colour fades smoothly. The dotted ends stay put.',
      i: '<path fill="#e8416b" d="M3 4h5v16H3z"/><path fill="#f4826f" d="M8 4h4v16H8z"/><path fill="#fbb567" d="M12 4h4v16h-4z"/><path fill="#ffe07a" d="M16 4h5v16h-5z"/>',
      make(el, r, P, done) {
        const h = int(r, 360),
          dh = 60 + int(r, 90),
          l1 = 34 + int(r, 14),
          l2 = 74 + int(r, 10),
          N = 9,
          c = (i) => hsl((h + (dh * i) / (N - 1)) % 360, 72, l1 + ((l2 - l1) * i) / (N - 1));
        let o,
          sel = -1,
          m = 0,
          end = false;
        do
          o = [
            0,
            ...shuf(
              r,
              [...Array(N - 2)].map((_, i) => i + 1),
            ),
            N - 1,
          ];
        while (o.filter((v, i) => v === i).length > 4);
        const show = () =>
          draw(
            el,
            `<div class="strip">${o.map((v, i) => `<button data-k="${i}" class="${sel === i ? 'up' : ''} ${i % (N - 1) ? '' : 'fx'}" style="--l:${c(v)}" aria-label="Strip ${i + 1}" ${i % (N - 1) ? '' : 'disabled'}></button>`).join('')}</div><p class="sm">${m} swap${m === 1 ? '' : 's'}</p>`,
          );
        tap(el, (k) => {
          if (end) return;
          k = +k;
          if (sel < 0) sel = k;
          else {
            if (sel !== k) {
              [o[sel], o[k]] = [o[k], o[sel]];
              m++;
            }
            sel = -1;
          }
          end = o.every((v, i) => v === i);
          show();
          if (end) done(`Smooth, in ${m} swaps`, m, 1);
        });
        show();
      },
    },
    odd: {
      n: 'Odd tile',
      cat: 'Colour',
      c: '#1d1a1c',
      k: '#fff',
      how: 'One tile is a slightly different shade. It gets harder until you miss.',
      i: '<g fill="#5bc0b4"><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/></g><rect x="13" y="13" width="8" height="8" rx="2" fill="#a5e6dc"/>',
      make(el, r, P, done) {
        let n = 0,
          at,
          end = false;
        const show = () => {
          const z = Math.min(5, 2 + (n >> 1)),
            h = int(r, 360),
            l = 46 + int(r, 16),
            d = Math.max(2, 15 - n * 1.1);
          at = int(r, z * z);
          draw(
            el,
            `<p class="q">Round ${n + 1}</p><div class="gr" style="grid-template-columns:repeat(${z},1fr)">${[...Array(z * z)].map((_, i) => `<button data-k="${i}" aria-label="Tile ${i + 1}" style="--l:${hsl(h, 58, i === at ? l + d : l)}"></button>`).join('')}</div>`,
          );
        };
        tap(el, (k) => {
          if (end) return;
          if (+k === at) {
            n++;
            show();
          } else {
            end = true;
            $(`[data-k="${at}"]`, el).style.outline = '4px solid #fff';
            done(`Sharp eyes: ${n} round${n === 1 ? '' : 's'}`, n, n > 7);
          }
        });
        show();
      },
    },
    flood: {
      n: 'Flood',
      cat: 'Puzzles',
      c: '#d5f0f2',
      k: '#0c3f47',
      how: 'Start from the top left corner. Pick colours to flood the whole board before you run out of moves.',
      i: '<path fill="#3f8cf0" d="M3 3h12v6H9v6H3z"/><path fill="#ffc83d" d="M15 3h6v12h-6z"/><path fill="#ef4b4b" d="M3 15h12v6H3zM9 9h6v6H9z"/><path fill="#43b86b" d="M15 15h6v6h-6z"/>',
      make(el, r, P, done) {
        const N = 8;
        let b = [...Array(N * N)].map(() => int(r, 5)),
          m = 0,
          end = false;
        const fill = (b, c) => {
          const o = b[0];
          b = [...b];
          if (o === c) return b;
          const s = [0];
          while (s.length) {
            const i = s.pop();
            if (b[i] !== o) continue;
            b[i] = c;
            if (i % N) s.push(i - 1);
            if (i % N < N - 1) s.push(i + 1);
            if (i >= N) s.push(i - N);
            if (i < N * N - N) s.push(i + N);
          }
          return b;
        };
        const size = (b) => {
          const v = new Set(),
            s = [0];
          while (s.length) {
            const i = s.pop();
            if (v.has(i) || b[i] !== b[0]) continue;
            v.add(i);
            if (i % N) s.push(i - 1);
            if (i % N < N - 1) s.push(i + 1);
            if (i >= N) s.push(i - N);
            if (i < N * N - N) s.push(i + N);
          }
          return v.size;
        };
        let t = b,
          max = 2;
        while (size(t) < N * N) {
          let best = -1,
            bt;
          for (let c = 0; c < 5; c++)
            if (c !== t[0]) {
              const u = fill(t, c);
              if (size(u) === size(t)) continue;
              const z = Math.max(...[0, 1, 2, 3, 4].map((d) => size(fill(u, d))));
              if (z > best) ((best = z), (bt = u));
            }
          t = bt;
          max++;
        }
        const show = () =>
          draw(
            el,
            `<p class="q">${max - m} moves left</p><div class="gr" style="--g:0px;--r:0;--w:290px;grid-template-columns:repeat(${N},1fr);border-radius:16px;overflow:hidden">${b.map((c) => `<i style="--l:${COL[c]}"></i>`).join('')}</div><div class="pal">${COL.map((c, i) => `<button data-k="${i}" style="--l:${c}" aria-label="${['Red', 'Yellow', 'Blue', 'Green', 'Purple'][i]}"></button>`).join('')}</div>`,
          );
        tap(el, (k) => {
          if (end || +k === b[0]) return;
          b = fill(b, +k);
          m++;
          const w = size(b) === N * N;
          end = w || m >= max;
          show();
          if (end)
            done(w ? `Flooded with ${max - m} to spare` : 'Out of moves. Nearly had it.', m, w);
        });
        show();
      },
    },
    echo: {
      n: 'Echo',
      cat: 'Puzzles',
      c: '#5a2a6b',
      k: '#ffe3f1',
      how: 'Watch the tiles light up, then tap the same ones in the same order.',
      i: '<g fill="#fff" fill-opacity=".35"><rect x="3" y="3" width="5" height="5" rx="1"/><rect x="9.500" y="3" width="5" height="5" rx="1"/><rect x="3" y="9.500" width="5" height="5" rx="1"/><rect x="16" y="9.500" width="5" height="5" rx="1"/><rect x="9.500" y="16" width="5" height="5" rx="1"/><rect x="3" y="16" width="5" height="5" rx="1"/></g><g fill="#ffd35c"><rect x="16" y="3" width="5" height="5" rx="1"/><rect x="9.500" y="9.500" width="5" height="5" rx="1"/><rect x="16" y="16" width="5" height="5" rx="1"/></g>',
      make(el, r, P, done) {
        const seq = [];
        let at = 0,
          busy = true,
          msg = 'Ready when you are',
          end = false;
        draw(
          el,
          `<p class="q" aria-live="polite">${msg}</p><div class="gr" style="--l:#ffffff2e;--w:290px;grid-template-columns:repeat(4,1fr)">${[...Array(16)].map((_, i) => `<button data-k="${i}" aria-label="Tile ${i + 1}"></button>`).join('')}</div><button class="btn" data-k="go">Start</button>`,
        );
        const wait = (t) => new Promise((f) => setTimeout(f, t)),
          lit = async (i, t, c = '#ffd35c') => {
            const b = $(`[data-k="${i}"]`, el);
            if (b) {
              b.style.background = c;
              await wait(t);
              b.style.background = '';
            }
          };
        const play = async () => {
          busy = true;
          let n;
          do n = int(r, 16);
          while (n === seq.at(-1));
          seq.push(n);
          if (seq.length < 3) {
            do n = int(r, 16);
            while (n === seq.at(-1));
            seq.push(n);
          }
          $('.q', el).textContent = 'Watch';
          await wait(500);
          for (const s of seq) {
            if (!el.isConnected) return;
            await lit(s, 430);
            await wait(120);
          }
          at = 0;
          busy = false;
          $('.q', el).textContent = `Your turn: ${seq.length} tiles`;
        };
        tap(el, (k) => {
          if (k === 'go') {
            $('[data-k=go]', el).style.visibility = 'hidden';
            return play();
          }
          if (busy || end) return;
          if (+k === seq[at]) {
            lit(k, 160);
            if (++at === seq.length) {
              busy = true;
              $('.q', el).textContent = 'Yes!';
              setTimeout(play, 600);
            }
          } else {
            end = true;
            lit(seq[at], 1500);
            $('.q', el).textContent = 'It was that one';
            const n = seq.length - 1;
            done(
              n > 1 ? `Remembered ${n} in a row` : 'Slipped on the first one',
              n > 1 ? n : 0,
              n > 5,
            );
          }
        });
      },
    },
    who: {
      n: 'Whodunnit',
      cat: 'Puzzles',
      c: '#f2b632',
      k: '#33220a',
      how: 'Read what everyone says, then tap the culprit.',
      i: '<circle cx="10" cy="10" r="6.500" fill="#fff" stroke="#33220a" stroke-width="2"/><path d="m15 15 6 6" stroke="#33220a" stroke-width="3.500" stroke-linecap="round"/><path d="M7.500 10q2.500 3 5 0" stroke="#33220a" stroke-width="1.500" fill="none"/>',
      make(el, r, P, done) {
        const nm = shuf(r, [
            'Asha',
            'Ben',
            'Chloe',
            'Dev',
            'Ela',
            'Farah',
            'Gus',
            'Hana',
            'Ivo',
            'Juno',
          ]).slice(0, 4),
          sk = shuf(r, ['#f3c6a0', '#c98a5e', '#8d5a3b', '#e6a77c']),
          hr = shuf(r, ['#2b1a14', '#d9573f', '#3a2a6b', '#7a4a1e']),
          truths = pick(r, [1, 3]);
        let st,
          c,
          q = 0;
        do {
          c = int(r, 4);
          st = [0, 1, 2, 3].map((i) => {
            const o = shuf(
                r,
                [0, 1, 2, 3].filter((x) => x !== i),
              ),
              t = int(r, 4);
            return t === 0
              ? ['It was not me.', (x) => x !== i]
              : t === 1
                ? [`It was ${nm[o[0]]}.`, (x) => x === o[0]]
                : t === 2
                  ? [`It was not ${nm[o[0]]}.`, (x) => x !== o[0]]
                  : [`It was ${nm[o[0]]} or ${nm[o[1]]}.`, (x) => x === o[0] || x === o[1]];
          });
          q = [0, 1, 2, 3].filter((x) => st.filter((s) => s[1](x)).length === truths);
        } while (q.length !== 1 || q[0] !== c || new Set(st.map((s) => s[0])).size < 4);
        const face = (i) =>
          `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="20" fill="${hr[i]}33"/><path fill="${hr[i]}" d="M7 24Q5 5 20 5t13 19z"/><circle cx="20" cy="22" r="11" fill="${sk[i]}"/><path fill="${hr[i]}" d="M9 19Q12 9 20 10t11 9q-8 0-12-5-3 5-10 5z"/><path d="M16 22h.01M24 22h.01" stroke="#1d120b" stroke-width="3" stroke-linecap="round"/><path d="M16.500 27q3.500 2.500 7 0" stroke="#1d120b" stroke-width="1.500" fill="none"/></svg>`;
        draw(
          el,
          `<p class="q">${pick(r, CRIMES)}</p><p class="sm"><b>${truths === 1 ? 'Only one of them is telling the truth.' : 'Exactly one of them is lying.'}</b></p><div class="sus">${nm.map((n, i) => `<button data-k="${i}">${face(i)}<span><b>${n}</b>“${st[i][0]}”</span></button>`).join('')}</div>`,
        );
        let end = false;
        tap(el, (k) => {
          if (end) return;
          end = true;
          $$('.sus button', el).forEach((b, i) => b.classList.add(i === c ? 'hit' : 'no'));
          const w = +k === c;
          done(
            w ? `Case closed. It was ${nm[c]}.` : `${nm[+k]} is innocent. It was ${nm[c]}.`,
            w ? 1 : 0,
            w,
          );
        });
      },
    },
    threes: {
      n: 'Threes',
      cat: 'Words',
      c: '#ff9fb8',
      k: '#4a0d24',
      how: 'Nine words, three hidden groups of three. Tap three that belong together.',
      i: '<g fill="#fff"><rect x="2" y="4" width="6" height="4" rx="1"/><rect x="16" y="4" width="6" height="4" rx="1"/><rect x="9" y="10" width="6" height="4" rx="1"/><rect x="2" y="16" width="6" height="4" rx="1"/></g><g fill="#4a0d24"><rect x="9" y="4" width="6" height="4" rx="1"/><rect x="2" y="10" width="6" height="4" rx="1"/><rect x="16" y="10" width="6" height="4" rx="1"/></g><g fill="#d92f4b"><rect x="9" y="16" width="6" height="4" rx="1"/><rect x="16" y="16" width="6" height="4" rx="1"/></g>',
      make(el, r, P, done) {
        const g = shuf(r, GROUPS)
          .slice(0, 3)
          .map((a) => ({ t: a[0], w: shuf(r, a.slice(1)).slice(0, 3) }));
        let w = shuf(
            r,
            g.flatMap((x) => x.w),
          ),
          s = [],
          f = [],
          miss = 0,
          msg = '';
        const show = () =>
          draw(
            el,
            `${f.map((x) => `<div class="grp"><b>${x.t}</b>${x.w.join(', ')}</div>`).join('')}<div class="nine">${w.map((x) => `<button data-k="${x}" class="${s.includes(x) ? 'up' : ''}" aria-pressed="${s.includes(x)}">${x}</button>`).join('')}</div><p class="sm" aria-live="polite">${msg || 'Pick three'}</p>`,
          );
        tap(el, (k) => {
          msg = '';
          s = s.includes(k) ? s.filter((x) => x !== k) : [...s, k];
          if (s.length === 3) {
            const h = g.find((x) => s.every((y) => x.w.includes(y)));
            if (h) {
              f.push(h);
              w = w.filter((x) => !s.includes(x));
            } else {
              miss++;
              msg = g.some((x) => s.filter((y) => x.w.includes(y)).length === 2)
                ? 'Two of those belong together'
                : 'Not a group';
            }
            s = [];
          }
          show();
          if (!w.length && f.length === 3)
            done(
              miss ? `Solved with ${miss} slip${miss > 1 ? 's' : ''}` : 'Solved without a slip',
              miss,
              1,
            );
        });
        show();
      },
    },
    tumble: {
      n: 'Tumble',
      cat: 'Words',
      c: '#2f8f6b',
      k: '#f4ffe9',
      how: 'Tap the letters to spell the answer to the clue. Tap a placed letter to take it back.',
      i: '<rect x="2" y="9" width="9" height="9" rx="2" fill="#fff" transform="rotate(-14 6 13)"/><rect x="12" y="5" width="9" height="9" rx="2" fill="#ffe07a" transform="rotate(12 16 9)"/><path d="m4.500 16 1.500-5 2 4.500M15 12V7l3 5V7" stroke="#1d5b43" stroke-width="1.400" fill="none"/>',
      make(el, r, P, done) {
        const [a, cl] = WORDS[nextFrom(P, 'tumble', WORDS, r)];
        let L;
        do L = shuf(r, [...a]);
        while (L.join('') === a);
        let u = [],
          hint = 0,
          end = false,
          msg = '';
        const show = () =>
          draw(
            el,
            `<p class="q">${cl}</p><div class="let">${[...a].map((_, i) => `<button data-k="s${i}" class="${u[i] == null ? 'e' : ''}" aria-label="${u[i] == null ? 'Empty space' : 'Remove ' + L[u[i]]}">${u[i] == null ? '' : L[u[i]]}</button>`).join('')}</div><div class="let">${L.map((c, i) => `<button data-k="l${i}" class="${u.includes(i) ? 'u' : ''}" ${u.includes(i) ? 'disabled' : ''}>${c}</button>`).join('')}</div><p class="sm" aria-live="polite">${msg || ' '}</p><div class="row"><button class="btn" data-k="h">Hint</button><button class="btn" data-k="c">Clear</button></div>`,
          );
        tap(el, (k) => {
          if (end) return;
          msg = '';
          if (k === 'c') u = [];
          else if (k === 'h') {
            hint++;
            let i = 0;
            while (i < u.length && L[u[i]] === a[i]) i++;
            u = u.slice(0, i);
            const j = L.findIndex((c, x) => c === a[i] && !u.includes(x));
            if (j >= 0) u.push(j);
          } else if (k[0] === 's') u.splice(+k.slice(1), 1);
          else u.push(+k.slice(1));
          if (u.length === a.length) {
            end = u.map((i) => L[i]).join('') === a;
            if (!end) msg = 'Not quite. Shuffle a few around.';
          }
          show();
          if (end)
            done(
              hint ? `Got it with ${hint} hint${hint > 1 ? 's' : ''}` : 'Got it, no hints',
              hint,
              1,
            );
        });
        show();
      },
    },
    where: {
      n: 'Where am I?',
      cat: 'Places',
      c: '#4fa9e8',
      k: '#06263f',
      how: 'Guess the country. Each wrong guess gives you an easier clue.',
      i: '<circle cx="12" cy="12" r="9.500" fill="#dff1ff"/><path fill="#2f8f5a" d="M5 8q4-5 8-3-1 4-4 4t-1 4-4 1zM14 11q5-2 7 1-1 6-6 8-3-3-1-5t0-4z"/>',
      make(el, r, P, done) {
        const i = nextFrom(P, 'where', PLACES, r),
          p = PLACES[i],
          o = shuf(r, [
            p[0],
            ...shuf(
              r,
              PLACES.filter((x) => x !== p).map((x) => x[0]),
            ).slice(0, 5),
          ]);
        let n = 1,
          bad = [],
          end = false;
        const show = () =>
          draw(
            el,
            `<div class="clues" aria-live="polite">${p
              .slice(1, n + 1)
              .map((c) => `<p>${c}</p>`)
              .join(
                '',
              )}</div><div class="opt">${o.map((c) => `<button data-k="${c}" ${bad.includes(c) ? 'disabled' : ''} class="${end && c === p[0] ? 'hit' : ''}">${c}</button>`).join('')}</div>`,
          );
        tap(el, (k) => {
          if (end) return;
          const w = k === p[0];
          if (!w) {
            bad.push(k);
            if (n < 4) n++;
            else end = true;
          } else end = true;
          show();
          if (end) done(w ? `${p[0]}, on clue ${n}` : `It was ${p[0]}`, w ? n : 5, w);
        });
        show();
      },
    },
    hunch: {
      n: 'Hunch',
      cat: 'Trivia',
      c: '#ff7f3f',
      k: '#3a1303',
      how: 'Slide to your best guess, then lock it in.',
      i: '<path d="M3 14h18" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="14" cy="14" r="4.500" fill="#3a1303"/><path fill="#fff" d="M10 3h8v5h-3l-1 2-1-2h-3z"/>',
      make(el, r, P, done) {
        const q = HUNCH[nextFrom(P, 'hunch', HUNCH, r)],
          [t, a, lo, hi, un, note, yr] = q,
          f = (v) => (yr ? String(v) : Number(v).toLocaleString('en')) + un,
          mid = Math.round(lo + (hi - lo) * (0.3 + r() * 0.4));
        let end = false;
        el.innerHTML = `<p class="q">${t}</p><p class="big" style="font-size:56px" aria-live="polite">${f(mid)}</p><input type="range" min="${lo}" max="${hi}" value="${mid}" aria-label="Your guess"><button class="btn" data-k="go">Lock it in</button><p class="sm nt"></p>`;
        const R = $('input', el);
        R.oninput = () => ($('.big', el).textContent = f(R.value));
        tap(el, () => {
          if (end) return;
          end = true;
          R.disabled = true;
          const s = Math.max(0, Math.round(100 - (Math.abs(R.value - a) / (hi - lo)) * 200));
          $('.btn', el).hidden = true;
          $('.nt', el).textContent = note;
          $('.big', el).textContent = f(a);
          done(+R.value === a ? 'Spot on!' : `You said ${f(R.value)}. ${s}% close.`, s, s > 89);
        });
      },
    },
    fib: {
      n: 'True or fib',
      cat: 'Trivia',
      c: '#c7b5f2',
      k: '#26124d',
      how: 'Is it true, or is somebody making it up?',
      i: '<path fill="#fff" d="M2 5h12v9H8l-3 3v-3H2z"/><path fill="#26124d" d="M12 10h10v8h-2v3l-3-3h-5z"/>',
      make(el, r, P, done) {
        const f = FIBS[nextFrom(P, 'fib', FIBS, r)];
        let end = false;
        draw(
          el,
          `<p class="q" style="font-size:31px">${f[0]}</p><div class="opt"><button data-k="1">True</button><button data-k="0">Fib</button></div><p class="nt" style="min-height:4.500em;max-width:24em"></p>`,
        );
        tap(el, (k) => {
          if (end) return;
          end = true;
          $(`[data-k="${f[1]}"]`, el).classList.add('hit');
          $('.nt', el).textContent = f[2];
          const w = +k === f[1];
          done(
            w ? 'You called it' : `Fooled you. That one is ${f[1] ? 'true' : 'a fib'}.`,
            w ? 1 : 0,
            w,
          );
        });
      },
    },
    pop: {
      n: 'Pop',
      cat: 'Calm',
      c: '#f7bccb',
      k: '#5e1830',
      how: 'It is bubble wrap. You know what to do.',
      i: '<g fill="#e0708d"><circle cx="7" cy="7" r="4"/><circle cx="17" cy="7" r="4"/><circle cx="7" cy="17" r="4"/></g><circle cx="17" cy="17" r="4" fill="#fff"/>',
      make(el, r, P, done) {
        let n = 0;
        draw(
          el,
          `<div class="wrap">${[...Array(42)].map((_, i) => `<button data-k="${i}" aria-label="Bubble ${i + 1}"></button>`).join('')}</div>`,
        );
        tap(el, (k) => {
          const b = $(`[data-k="${k}"]`, el);
          if (b.classList.contains('p')) return;
          b.classList.add('p');
          try {
            navigator.vibrate?.(12);
          } catch (e) {}
          if (++n === 42) done('All 42 popped. Lovely.', 42, 1);
        });
      },
    },
    garden: {
      n: 'Garden',
      cat: 'Calm',
      c: '#1c4a45',
      k: '#fff3d6',
      how: 'Tap anywhere to plant something. There is no way to do it wrong.',
      i: '<path d="M12 22V12" stroke="#7ec48c" stroke-width="2.500"/><g fill="#ff9fb8"><circle cx="12" cy="5" r="3.300"/><circle cx="8" cy="8" r="3.300"/><circle cx="16" cy="8" r="3.300"/><circle cx="9.500" cy="12" r="3.300"/><circle cx="14.500" cy="12" r="3.300"/></g><circle cx="12" cy="8.700" r="2.600" fill="#ffd35c"/>',
      make(el, r, P, done) {
        el.innerHTML =
          '<svg class="gdn" viewBox="0 0 300 380" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A moonlit garden. Tap to plant flowers."><path fill="#1c4a45" d="M-200-200h700v700h-700z"/><circle cx="222" cy="70" r="30" fill="#fff3d6"/><circle cx="212" cy="63" r="26" fill="#1c4a45"/><g fill="#fff3d6"><circle cx="50" cy="50" r="2"/><circle cx="104" cy="92" r="1.500"/><circle cx="160" cy="34" r="2"/><circle cx="272" cy="130" r="1.500"/><circle cx="30" cy="140" r="1.500"/></g><path fill="#275f55" d="M-200 260q200-80 350-20t350-20v300h-700z"/><path fill="#337565" d="M-200 310q220-60 380-10t320-20v300h-700z"/></svg><p class="q" style="position:relative;pointer-events:none;margin-bottom:auto">Tap to plant</p>';
        const s = $('svg', el);
        let n = 0;
        const plant = (x, y) => {
          const h = 40 + r() * 70,
            c = pick(r, ['#ff9fb8', '#ffd35c', '#ff7f59', '#c7b5f2', '#fff3d6', '#7fd0e8']),
            k = 5 + int(r, 4),
            z = 7 + r() * 7,
            b = (r() - 0.5) * 24,
            g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
          g.innerHTML = `<path d="M${x} ${y}q${b} ${-h / 2} 0 ${-h}" stroke="#8fd19a" stroke-width="3" fill="none"/><path fill="#8fd19a" d="M${x + b / 3} ${y - h * 0.35}q14-14 24-6-8 12-24 6z"/>${[...Array(k)].map((_, i) => `<ellipse cx="${x}" cy="${y - h - z}" rx="${z * 0.62}" ry="${z}" fill="${c}" transform="rotate(${(360 / k) * i} ${x} ${y - h})"/>`).join('')}<circle cx="${x}" cy="${y - h}" r="${z * 0.5}" fill="${c === '#ffd35c' ? '#a4532e' : '#ffd35c'}"/>`;
          s.append(g);
          if (s.children.length > 90) s.children[6].remove();
        };
        for (const x of [46, 250, 132]) plant(x, 330 + r() * 30);
        el.onclick = (e) => {
          const m = s.getScreenCTM().inverse(),
            p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m);
          plant(p.x, Math.max(p.y, 250));
          $('.q', el).textContent = `${++n} planted`;
          if (n === 12) done('A proper little garden', 12, 1);
        };
      },
    },
  };
  const GK = Object.keys(G);
  const LOOK = [
    ['#e23d53', '#fff'],
    ['#ffd35c', '#33240a'],
    ['#1f5fae', '#fff'],
    ['#f7bccb', '#4a1024'],
    ['#1f7a5c', '#fff'],
    ['#ff8a4c', '#331204'],
  ];
  const DOOD = [
    '<circle cx="50" cy="50" r="34" fill="currentColor"/><path d="M4 62q46 24 92-24" stroke="currentColor" stroke-width="6" fill="none"/>',
    '<path fill="currentColor" d="M50 6q8 34 44 44-36 10-44 44-8-34-44-44 36-10 44-44z"/>',
    '<path fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" d="M50 54a4 4 0 1 1 6-6 14 14 0 1 1-20 0 26 26 0 1 1 32 34A38 38 0 0 1 14 62"/>',
    '<path fill="currentColor" d="M34 72q-14-10-14-28a30 30 0 0 1 60 0q0 18-14 28v8H34zM38 84h24v8H38z"/>',
  ];

  /* ---------- the guests ---------- */
  const CR = {
    cat: ['#f29a4a', '#ffe0bd', 'tri'],
    mouse: ['#a9b0bd', '#f3dfe2', 'big'],
    fox: ['#e2632f', '#fff', 'tri'],
    penguin: ['#2e4057', '#fff', 'none'],
    frog: ['#6fb04a', '#d8efb0', 'bump'],
    rabbit: ['#f6ece2', '#fff', 'long'],
    dog: ['#c58a52', '#f7e2c4', 'flop'],
    hog: ['#8c6547', '#f1d6b0', 'round'],
    bear: ['#8a5a3c', '#dcb48c', 'round'],
    owl: ['#8d6e97', '#f0dfe9', 'tuft'],
    pig: ['#f59ab0', '#ffc4d0', 'tri'],
    panda: ['#fff', '#fff', 'round'],
    koala: ['#93a1ad', '#e4e9ec', 'big'],
    coon: ['#8e8f98', '#ece8e4', 'tri'],
    duck: ['#ffd147', '#fff0b0', 'none'],
    mole: ['#5a4a5c', '#d8b9c0', 'none'],
  };
  const cr = (k, x, y, s = 1) => {
    const [c, l, e] = CR[k],
      d = '#2b1420',
      dk = k === 'panda' ? '#33272f' : c,
      fy = k === 'frog' ? -75 : -54,
      fx = k === 'frog' ? 12 : 9,
      big = k === 'owl';
    const ear = {
      tri: `<path fill="${c}" d="M-24-56-22-86-4-72zM24-56 22-86 4-72z"/><path fill="${l}" d="M-19-66-18-78-10-71zM19-66 18-78 10-71z"/>`,
      big: `<circle cx="-24" cy="-66" r="15" fill="${c}"/><circle cx="24" cy="-66" r="15" fill="${c}"/><circle cx="-24" cy="-66" r="8" fill="${l}"/><circle cx="24" cy="-66" r="8" fill="${l}"/>`,
      round: `<circle cx="-18" cy="-71" r="9" fill="${dk}"/><circle cx="18" cy="-71" r="9" fill="${dk}"/>`,
      long: `<g fill="${c}"><ellipse cx="-10" cy="-92" rx="8" ry="25" transform="rotate(-8 -10 -80)"/><ellipse cx="12" cy="-90" rx="8" ry="25" transform="rotate(14 12 -80)"/></g><g fill="#f5b5c0"><ellipse cx="-10" cy="-92" rx="3.500" ry="17" transform="rotate(-8 -10 -80)"/><ellipse cx="12" cy="-90" rx="3.500" ry="17" transform="rotate(14 12 -80)"/></g>`,
      bump: `<circle cx="-12" cy="-74" r="11" fill="${c}"/><circle cx="12" cy="-74" r="11" fill="${c}"/><circle cx="-12" cy="-75" r="7" fill="#fff"/><circle cx="12" cy="-75" r="7" fill="#fff"/>`,
      tuft: `<path fill="${c}" d="M-22-60-24-84-6-72zM22-60 24-84 6-72z"/>`,
      flop: '',
      none: '',
    }[e];
    const beak = ['penguin', 'owl', 'duck'].includes(k);
    return `<g transform="translate(${x} ${y}) scale(${s})"><g class="crit">${k === 'hog' ? '<path fill="#5a3f2c" d="m-40-22-6-14 8-4-4-15 10-2 0-15 11 3 5-13 11 7 9-10 8 11 12-6 3 14 11 0-1 14 9 5-5 13 7 9-10 26h-68z"/>' : ''}<ellipse cy="-19" rx="25" ry="21" fill="${dk}"/><ellipse cy="-16" rx="15" ry="15" fill="${l}"/><ellipse cx="-13" cy="-2" rx="10" ry="5" fill="${dk}"/><ellipse cx="13" cy="-2" rx="10" ry="5" fill="${dk}"/>${ear}<ellipse cy="-52" rx="27" ry="23" fill="${c}"/>
 ${k === 'penguin' ? '<path fill="#fff" d="M0-62q18-14 20 6 0 18-20 20-20-2-20-20 2-20 20-6z"/>' : ''}${k === 'panda' ? '<ellipse cx="-10" cy="-54" rx="8" ry="9" fill="#33272f"/><ellipse cx="10" cy="-54" rx="8" ry="9" fill="#33272f"/><circle cx="-9" cy="-54" r="4.500" fill="#fff"/><circle cx="9" cy="-54" r="4.500" fill="#fff"/>' : ''}${k === 'coon' ? '<path fill="#3a3640" d="M-26-54q12-12 26-2 14-10 26 2-4 12-14 10-8 0-12-7-4 7-12 7-10 2-14-10z"/><circle cx="-9" cy="-54" r="5" fill="#fff"/><circle cx="9" cy="-54" r="5" fill="#fff"/>' : ''}${big ? '<circle cx="-10" cy="-54" r="11" fill="#fff"/><circle cx="10" cy="-54" r="11" fill="#fff"/>' : ''}${k === 'flop' || e === 'flop' ? '<ellipse cx="-25" cy="-50" rx="8" ry="18" fill="#7d4f2a"/><ellipse cx="25" cy="-50" rx="8" ry="18" fill="#7d4f2a"/>' : ''}
 ${beak ? '<path fill="#f28c28" d="M-7-47h14l-7 9z"/>' : k === 'pig' ? '<ellipse cy="-45" rx="10" ry="7" fill="#e8708c"/><circle cx="-3.500" cy="-45" r="1.800" fill="#8c2f48"/><circle cx="3.500" cy="-45" r="1.800" fill="#8c2f48"/>' : k === 'frog' ? `<path d="M-13-48q13 10 26 0" stroke="${d}" stroke-width="2.500" fill="none" stroke-linecap="round"/>` : `<ellipse cy="-43" rx="12" ry="8" fill="${l}"/><ellipse cy="-47" rx="${k === 'koala' ? 6 : 4}" ry="${k === 'koala' ? 8 : 3}" fill="${k === 'mole' ? '#f27a94' : d}"/><path d="M-5-41q5 4 10 0" stroke="${d}" stroke-width="1.800" fill="none" stroke-linecap="round"/>`}
 ${k === 'cat' ? '<path d="M-30-50l14 3M-30-42l14-1M30-50l-14 3M30-42l-14-1" stroke="#7a4218" stroke-width="1.800" stroke-linecap="round"/><path d="M-7-74v8M0-75v9M7-74v8" stroke="#c96f22" stroke-width="3.500" stroke-linecap="round"/>' : ''}<g class="open" fill="${d}"><circle cx="${-fx}" cy="${fy}" r="${big ? 5 : 3.4}"/><circle cx="${fx}" cy="${fy}" r="${big ? 5 : 3.4}"/><g fill="#fff"><circle cx="${1.2 - fx}" cy="${fy - 1.2}" r="1.200"/><circle cx="${fx + 1.2}" cy="${fy - 1.2}" r="1.200"/></g></g><g class="shut" stroke="${d}" stroke-width="2.500" fill="none" stroke-linecap="round"><path d="M${-fx - 5} ${fy}q5 5 10 0M${fx - 5} ${fy}q5 5 10 0"/></g><circle cx="-19" cy="-45" r="4" fill="#ff7f8f" opacity=".55"/><circle cx="19" cy="-45" r="4" fill="#ff7f8f" opacity=".55"/></g></g>`;
  };
  const fl = (c, w = 200) =>
    `<path fill="${c}" d="M0 168h${w}v32H0z"/><path fill="#00000022" d="M0 168h${w}v5H0z"/>`;
  const lamp = (x, h, c = '#ffd35c') =>
    `<path d="M${x} 0v${h}" stroke="#2b1420" stroke-width="3"/><path fill="${c}" d="M${x - 18} ${h + 20}q2-20 18-20t18 20z"/><path fill="#fff6cf" opacity=".28" d="M${x - 18} ${h + 20}h36l36 ${148 - h}h-108z"/>`;
  const sock = (x, y, c) =>
    `<path fill="${c}" d="M${x} ${y}h13v18l11 7q3 9-6 9h-9q-9-2-9-12z"/><path fill="#fff" d="M${x} ${y}h13v5h-13z"/>`;
  /* key: guest, name, wall colour, wide, greeting, goodnight, scene */
  const R = {
    'game:garden': [
      'rabbit',
      'Clover',
      '#1c5a58',
      0,
      'My flowerbed is too empty to sleep next to.',
      `<circle cx="156" cy="52" r="22" fill="#fff1d6"/><path fill="none" stroke="#d8efe4" stroke-width="4" d="M0 60 100 8l100 52M100 8v160M50 34v134M150 34v134M0 104h200" opacity=".55"/><path fill="#2f7d5e" d="M0 168q50-22 100-8t100-6v46H0z"/><g stroke="#8fd19a" stroke-width="4"><path d="M30 172v-42M168 172v-52M142 176v-28"/></g><g fill="#ff9fb8"><circle cx="30" cy="118" r="7"/><circle cx="22" cy="126" r="7"/><circle cx="38" cy="126" r="7"/><circle cx="26" cy="134" r="7"/><circle cx="35" cy="134" r="7"/></g><g fill="#ffd35c"><circle cx="30" cy="127" r="5"/><circle cx="168" cy="112" r="13"/><circle cx="142" cy="144" r="10"/></g><circle cx="168" cy="112" r="6" fill="#a4532e"/><circle cx="142" cy="144" r="4" fill="#d9573f"/>${cr('rabbit', 90, 184, 1.05)}`,
    ],
    'hole:0': [
      'owl',
      'Professor Hoot',
      '#a8483c',
      1,
      'One bedtime story. Then I will put the light out, promise.',
      `<g fill="#6e2a24"><path d="M12 44h150v10H12zM12 100h150v10H12zM12 156h150v12H12zM250 44h138v10H250zM250 100h138v10H250zM250 156h138v12H250z"/></g>${[
        [16, 3],
        [256, 9],
        [16, 14],
        [256, 21],
      ]
        .map(([x, n], q) =>
          [...Array(9)]
            .map((_, i) => {
              const c = [
                  '#ffd35c',
                  '#4fa9e8',
                  '#f7bccb',
                  '#6fb04a',
                  '#fff1d6',
                  '#ff8a4c',
                  '#2f8f8b',
                ][(i * 3 + n) % 7],
                h = 30 + ((i * 7 + n) % 14),
                y = q < 2 ? 100 : 156;
              return `<path fill="${c}" d="M${x + i * 14} ${y - h}h11v${h}h-11z"/><path fill="#0003" d="M${x + i * 14} ${y - h + 6}h11v4h-11z"/>`;
            })
            .join(''),
        )
        .join(
          '',
        )}${fl('#7a332b', 400)}${lamp(206, 24)}<path fill="#2f8f8b" d="M158 176v-52q0-22 48-22t48 22v52z"/><path fill="#236f6c" d="M150 138h18v42h-18zM244 138h18v42h-18z"/>${cr('owl', 206, 176, 1.1)}<path fill="#fff" d="m206 158-26-7v18l26 7 26-7v-18z"/><path d="M206 158v18" stroke="#c9b9a4" stroke-width="2"/>`,
    ],
    'game:hunch': [
      'frog',
      'Madame Ribbit',
      '#5b2b52',
      0,
      'The crystal ball is blank tonight. Lend me a hunch.',
      `<path fill="#c2405f" d="M0 0h54q-4 90-54 130zM200 0h-54q4 90 54 130z"/><path fill="#a03050" d="M0 0h26q0 70-26 100zM200 0h-26q0 70 26 100z"/><path fill="#ffd35c" d="m100 14 4 9 10 1-7 7 2 9-9-5-9 5 2-9-7-7 10-1z"/>${fl('#3b1a36')}${cr('frog', 100, 150, 1.05)}<path fill="#2f8f8b" d="M26 200q4-52 22-54h104q18 2 22 54z"/><path fill="#ffd35c" d="M44 146h112v6H44z"/><path fill="#8a5a3c" d="M80 152h40l-6-14H86z"/><circle cx="100" cy="118" r="26" fill="#bfe9f2" fill-opacity=".9"/><path fill="#fff" d="M84 108q4-12 16-12-8 6-10 14z"/><path d="M98 118q0-7 6-6t2 8q-3 1-3 5M103 131h.01" stroke="#5b2b52" stroke-width="3.500" fill="none" stroke-linecap="round"/>`,
    ],
    'game:mix': [
      'cat',
      'Marmalade',
      '#cfe6ea',
      0,
      'I lost the recipe for this colour. Can you mix it?',
      `${fl('#b98a5c')}<g fill="none" stroke="#7a4e2a" stroke-width="6"><path d="m128 48-20 132M150 48l22 132M139 40v96"/></g><path fill="#fff" d="M106 44h76v72h-76z"/><circle cx="130" cy="74" r="17" fill="#ef4b4b"/><circle cx="154" cy="74" r="17" fill="#ffc83d" fill-opacity=".85"/><circle cx="142" cy="92" r="17" fill="#3f8cf0" fill-opacity=".8"/><g><circle cx="20" cy="186" r="9" fill="#ef4b4b"/><ellipse cx="96" cy="190" rx="14" ry="5" fill="#ffc83d"/><circle cx="174" cy="190" r="6" fill="#3f8cf0"/></g>${cr('cat', 62, 180, 1.15)}<path fill="#d9573f" d="M36 90q4-20 30-18 22 2 24 16-26-8-54 2z"/><path d="m90 150 20-26" stroke="#7a4e2a" stroke-width="5"/><path fill="#ef4b4b" d="m106 128 10-14 4 5-9 13z"/>`,
    ],
    'game:who': [
      'dog',
      'Inspector Biscuit',
      '#2d6e63',
      1,
      'Something has gone missing and I cannot rest until it is solved.',
      `<path fill="#d9a566" d="M30 40h160v96H30z"/><path fill="none" stroke="#7a4a24" stroke-width="7" d="M30 40h160v96H30z"/><g fill="#fff"><path d="m46 58 32-4 4 34-32 4zM96 84l32 3-3 32-32-3zM142 54l34 4-4 32-34-4z"/></g><g fill="#7d3047"><circle cx="64" cy="72" r="8"/><circle cx="110" cy="101" r="8"/><circle cx="157" cy="71" r="8"/></g><path d="m64 56 48 30 46-30" stroke="#ef4b4b" stroke-width="3" fill="none"/>${fl('#1c4a42', 400)}${lamp(262, 30)}<path fill="#7a4a24" d="M188 146h176v12H188zM202 158h12v34h-12zM338 158h12v34h-12z"/>${cr('dog', 262, 150, 1.1)}<path fill="#7a5a3a" d="M232 72q30-34 60 0l12 8h-84z"/><path fill="#5c4128" d="M232 72q30-10 60 0v6h-60z"/><g transform="rotate(24 318 118)"><circle cx="318" cy="112" r="20" fill="#d6f1f5" stroke="#2b1420" stroke-width="6"/><path d="M318 134v28" stroke="#2b1420" stroke-width="8" stroke-linecap="round"/></g><path fill="#fff" d="m200 146 4-14h26l4 14z"/>`,
    ],
    'game:sort': [
      'fox',
      'Rusty',
      '#a9d6c6',
      0,
      'Who folded these? I need my towels in order.',
      `<path d="M0 34q100 22 200 0" stroke="#7a4a24" stroke-width="3" fill="none"/>${['#e8416b', '#fbb567', '#ee6470', '#ffe07a', '#f4826f'].map((c, i) => `<path fill="${c}" d="M${12 + i * 36} ${40 + (i % 4 ? 5 : 0)}h31v${54 + (i % 2) * 8}h-31z"/><path fill="#fff" opacity=".45" d="M${12 + i * 36} ${80 + (i % 4 ? 5 : 0)}h31v5h-31z"/><path fill="#7a4a24" d="M${24 + i * 36} ${35 + (i % 4 ? 5 : 0)}h5v10h-5z"/>`).join('')}${fl('#d59a6a')}${cr('fox', 90, 184, 1)}<path fill="#c98a4e" d="M126 146h58l-7 40h-44z"/><path d="M128 158h54M131 171h48" stroke="#9a6230" stroke-width="3"/><path fill="#7fd0e8" d="M132 146q6-14 20-8 14-8 26 8z"/>`,
    ],
    'game:echo': [
      'panda',
      'DJ Bamboo',
      '#3b2160',
      0,
      'I have a beat stuck in my head. Tap it back to me?',
      `<g opacity=".3"><path fill="#ff9fb8" d="M100 20 0 168h70z"/><path fill="#7fd0e8" d="M100 20l100 148h-70z"/></g><circle cx="100" cy="24" r="18" fill="#dfe8f2"/><path d="M84 18h32M83 28h34M94 7v34M106 7v34" stroke="#8d9bb0" stroke-width="2"/><path fill="#1f1038" d="M0 160h200v40H0z"/><g class="blink">${[...Array(10)].map((_, i) => `<path fill="${['#ff6f91', '#ffd35c', '#58c7d8', '#a6dd6c'][(i * 3) % 4]}" d="M${(i % 5) * 40 + 2} ${162 + (i > 4) * 20}h36v16h-36z"/>`).join('')}</g><path fill="#1a1022" d="M8 96h34v64H8zM158 96h34v64h-34z"/><g fill="#58c7d8"><circle cx="25" cy="112" r="8"/><circle cx="25" cy="138" r="12"/><circle cx="175" cy="112" r="8"/><circle cx="175" cy="138" r="12"/></g>${cr('panda', 100, 180, 1.1)}<path d="M70 124q0-38 30-38t30 38" stroke="#ff6f91" stroke-width="6" fill="none"/><rect x="62" y="112" width="13" height="24" rx="6" fill="#ff6f91"/><rect x="125" y="112" width="13" height="24" rx="6" fill="#ff6f91"/>`,
    ],
    'game:odd': [
      'penguin',
      'Pip',
      '#8ed3cd',
      0,
      'One of my tiles is the wrong colour. It is driving me mad.',
      `<path fill="#fff" d="M0 0h200v168H0z"/>${[...Array(30)].map((_, i) => `<path fill="${i === 16 ? '#ffb3a0' : '#74c4bd'}" d="M${(i % 6) * 33 + 3} ${Math.floor(i / 6) * 33 + 3}h30v30h-30z"/>`).join('')}${fl('#e9f4f2')}<path fill="#fff" stroke="#b8cfd0" stroke-width="3" d="M116 122h74q0 40-28 42h-20q-26-2-26-42z"/><path fill="#d8e6e6" d="M144 164h20v22h-20z"/><path d="M152 122v-18q0-8 12-8" stroke="#8ba5a8" stroke-width="7" fill="none"/>${cr('penguin', 66, 186, 1.15)}<path fill="#ffd35c" d="M40 78q26-30 54 0z"/>`,
    ],
    'game:pop': [
      'pig',
      'Truffle',
      '#ffd0da',
      0,
      'I am not getting out until every bubble is popped.',
      `${fl('#e58fa4')}<path fill="#bfe9f2" stroke="#fff" stroke-width="6" d="M20 26h52v52H20z"/><path d="M46 26v52M20 52h52" stroke="#fff" stroke-width="4"/>${cr('pig', 104, 156, 1.15)}<g fill="#fff"><circle cx="50" cy="128" r="14"/><circle cx="72" cy="120" r="12"/><circle cx="138" cy="122" r="14"/><circle cx="160" cy="130" r="12"/><circle cx="104" cy="130" r="13"/><circle cx="86" cy="130" r="10"/><circle cx="122" cy="130" r="10"/></g><path fill="#fff1d6" d="M26 130h152q2 48-30 52H56q-32-4-30-52z"/><path fill="#ead7b0" d="M34 160q8 20 24 22h90q16-2 22-22-60 14-136 0z"/><g fill="none" stroke="#fff" stroke-width="3"><circle cx="164" cy="66" r="11"/><circle cx="182" cy="40" r="7"/><circle cx="148" cy="36" r="5"/><circle cx="28" cy="100" r="7"/></g>`,
    ],
    'game:threes': [
      'hog',
      'Bramble',
      '#f7c95a',
      0,
      'Everything I own is in the wrong pile. Help me group it.',
      `${fl('#b9793a')}<path fill="#8a4f28" d="M112 62h78v116h-78z"/><path fill="#a9683a" d="M118 70h66v28h-66zM118 104h66v28h-66zM118 138h66v32h-66z"/><g fill="#ffd35c"><circle cx="151" cy="84" r="4"/><circle cx="151" cy="118" r="4"/><circle cx="151" cy="154" r="4"/></g>${sock(118, 32, '#ef4b4b')}${sock(142, 32, '#ef4b4b')}${sock(166, 32, '#ef4b4b')}${sock(8, 30, '#3f8cf0')}${sock(34, 48, '#43b86b')}${sock(66, 26, '#3f8cf0')}${cr('hog', 58, 184, 1.1)}${sock(88, 164, '#43b86b')}`,
    ],
    'game:where': [
      'duck',
      'Captain Quack',
      '#56aee6',
      1,
      'I have forgotten where I am. I will describe it, you guess.',
      `<path fill="#cfeaf8" d="M24 40h170v104H24z"/><path fill="#6fb04a" d="M44 60q20-14 34 0 2 18-16 18-4 22-14 16-14-14-4-34zM104 56q34-14 66 2 14 16-8 24-24-6-26 14-2 26-18 26-10-14-4-32-22-10-10-34zM158 112q18-8 22 4-8 14-22 8z"/><path d="M62 92q30-40 88-6" stroke="#ef4b4b" stroke-width="3" stroke-dasharray="6 5" fill="none"/><path fill="none" stroke="#fff1d6" stroke-width="7" d="M24 40h170v104H24z"/>${fl('#3a6f96', 400)}${cr('duck', 258, 184, 1.2)}<path fill="#f3f7fa" d="M226 94q0-30 32-30t32 30z"/><path fill="#22394f" d="M222 94h74q0 9-37 9t-37-9z"/><circle cx="258" cy="80" r="6" fill="#ffd35c"/><path fill="#a4532e" d="M304 128h76v58h-76z"/><path fill="#7d3b1c" d="M316 128h8v58h-8zM360 128h8v58h-8zM330 118h24v10h-6v-4h-12v4h-6z"/><circle cx="342" cy="156" r="9" fill="#ffd35c"/><path fill="#7a4a24" d="M334 116h20v-8h-20z"/><circle cx="344" cy="80" r="28" fill="#dff1ff"/><g class="spin"><circle cx="344" cy="80" r="27" fill="#3f8cf0"/><path fill="#8bd06a" d="M324 68q14-16 24-8-2 12-14 14 0 12-8 8zM348 82q14-6 20 2-4 18-18 20-8-10-2-22z"/></g>`,
    ],
    'game:fib': [
      'coon',
      'Slick',
      '#8c1f38',
      0,
      'Would I lie to you? Maybe. Catch me if you can.',
      `<path fill="#ffe7a8" opacity=".5" d="M100-20 40 176h120z"/><path fill="#d8364f" d="M0 0h46q2 100-34 168H0zM200 0h-46q-2 100 34 168h12z"/><path fill="#b3263e" d="M0 0h20q4 96-12 168H0zM200 0h-20q-4 96 12 168h8z"/><path fill="#ffd35c" d="M0 0h200v18q-16 18-33 0-17 18-34 0-16 18-33 0-17 18-34 0-16 18-33 0-17 18-33 0z"/><path fill="#a4622e" d="M0 168h200v32H0z"/><path d="M0 180h200M60 168v12M130 180v20" stroke="#7d4520" stroke-width="2"/>${cr('coon', 100, 182, 1.15)}<path fill="#1d1216" d="M80 88h40v-34H80zM68 86h64v8H68z"/><path fill="#ffd35c" d="M80 78h40v8H80z"/><path d="M144 182v-56" stroke="#2b1420" stroke-width="4"/><circle cx="144" cy="122" r="7" fill="#2b1420"/>`,
    ],
    'game:pour': [
      'mouse',
      'Doctor Squeak',
      '#ffdcb4',
      1,
      'My potions got muddled. Pour them back, one colour each.',
      `<path fill="#b9793a" d="M24 72h140v9H24z"/><path fill="#8fd6c0" d="M40 72v-20l-8-0v-4h28v4h-8v20zM36 72h26v-14H36z"/><path fill="#ef6f8c" d="M84 72a16 16 0 1 1 20 0z"/><path fill="#fff" d="M89 30h10v14H89z"/><path fill="#a86be0" d="M126 72h24V44h-24z"/><path fill="#fff" d="M126 40h24v8h-24z"/>${fl('#c98a4e', 400)}${lamp(292, 22)}<path fill="#8a4f28" d="M172 136h208v12H172zM186 148h12v44h-12zM354 148h12v44h-12z"/>${cr('mouse', 110, 186, 1.25)}<circle cx="99" cy="118" r="12" fill="none" stroke="#2b1420" stroke-width="3.500"/><circle cx="121" cy="118" r="12" fill="none" stroke="#2b1420" stroke-width="3.500"/>${[
        [200, '#ef4b4b', '#ffc83d'],
        [236, '#3f8cf0', '#43b86b'],
        [272, '#ffc83d', '#3f8cf0'],
        [308, '#43b86b', '#ef4b4b'],
      ]
        .map(
          ([x, a, b]) =>
            `<path fill="#ffffffb0" d="M${x} 74h24v48q0 12-12 12t-12-12z"/><path fill="${a}" d="M${x + 3} 104h18v18q0 9-9 9t-9-9z"/><path fill="${b}" d="M${x + 3} 86h18v18h-18z"/><path fill="#fff" d="M${x - 2} 72h28v5h-28z"/>`,
        )
        .join(
          '',
        )}<path fill="#7fd0e8" d="M340 136l12-34v-16h14v16l12 34z"/><g fill="#7fd0e8"><circle cx="360" cy="72" r="5"/><circle cx="368" cy="58" r="7"/></g>`,
    ],
    'game:tumble': [
      'bear',
      'Bruno',
      '#a7d8b8',
      0,
      'My alphabet pyjamas came out all jumbled.',
      `${fl('#5c9a78')}<path fill="#fff" d="M98 62h94v120H98z"/><path fill="#dbe5ea" d="M98 62h94v22H98z"/><circle cx="112" cy="73" r="5" fill="#ef4b4b"/><circle cx="128" cy="73" r="5" fill="#8fa3ad"/><circle cx="145" cy="131" r="38" fill="#8fa3ad"/><circle cx="145" cy="131" r="30" fill="#2a5b78"/><g class="spin" font-family="Gabarito,sans-serif" font-weight="800" font-size="22" fill="#fff"><text x="126" y="126">A</text><text x="148" y="122" fill="#ffd35c" transform="rotate(24 148 122)">B</text><text x="136" y="152" fill="#ff9fb8" transform="rotate(-20 136 152)">Z</text></g>${cr('bear', 50, 186, 1.15)}<path fill="#c98a4e" d="M106 44h50l-5 18h-40z"/><path fill="#ff9fb8" d="M110 44q10-16 22-6 12-8 20 6z"/>`,
    ],
    'game:flood': [
      'mole',
      'Digby',
      '#e6d3a4',
      0,
      'Oh dear. I left the tap on. We may as well finish the job.',
      `<path fill="#c9a86a" d="M118 34h64v54h-64z"/><path fill="#8ed0f0" d="M124 40h52v42h-52z"/><path fill="#6fb04a" d="M124 82q24-26 52 0z"/><path d="M0 66h34v26" stroke="#8d9bb0" stroke-width="13" fill="none"/><path fill="#58b7e8" d="M27 92h14v60H27z"/><path fill="#d9573f" d="M8 48h18v8H8z"/><path fill="#7a4a24" d="M60 140h80l-8 26H68z"/>${cr('mole', 100, 152, 1.05)}<path fill="#ffd35c" d="M76 86q24-34 50 0l6 4H70z"/><path fill="#58b7e8" d="M0 146q25-10 50 0t50 0 50 0 50 0v54H0z"/><path fill="#3f97d0" d="M0 166q25-10 50 0t50 0 50 0 50 0v34H0z"/><path fill="#ffc83d" d="M152 146q2-14 14-12 10 2 8 12 14-6 14 4-2 12-20 12-20 0-22-12z"/><path fill="#ef6b2f" d="m148 140 8-3v7z"/><circle cx="162" cy="140" r="2" fill="#2b1420"/>`,
    ],
    'fact:0': [
      'koala',
      'Nightshift Kev',
      '#d8794f',
      0,
      'I have read the whole paper. Let me tell you three things.',
      `<path fill="#7d3b24" d="M116 24h70v64h-70z"/>${[...Array(9)].map((_, i) => `<path fill="${i % 4 === 1 ? '#7d3b24' : '#ffd35c'}" d="M${124 + (i % 3) * 21} ${32 + Math.floor(i / 3) * 18}h6v10h-6z"/>`).join('')}<circle cx="48" cy="46" r="20" fill="#fff1d6" stroke="#7d3b24" stroke-width="5"/><path d="M48 34v12l8 5" stroke="#2b1420" stroke-width="3" fill="none"/>${fl('#6d2f1e')}${cr('koala', 94, 148, 1.15)}<path fill="#8a4f28" d="M0 140h200v60H0z"/><path fill="#a9683a" d="M0 134h200v12H0z"/><path fill="#fff" d="M56 104h76v38H56z"/><path d="M94 104v38M62 112h26M62 120h26M62 128h26M100 124h26M100 132h26" stroke="#b9ab9c" stroke-width="3"/><path fill="#ef6f5a" d="M100 109h26v10h-26z"/><path fill="#ffd35c" d="M154 134a15 15 0 0 1 30 0zM166 114h6v6h-6z"/>`,
    ],
  };
  const ROOMS = [
    'game:garden',
    'hole:0',
    'game:hunch',
    'game:mix',
    'game:who',
    'game:sort',
    'game:echo',
    'game:odd',
    'game:pop',
    'game:threes',
    'game:where',
    'game:fib',
    'game:pour',
    'game:tumble',
    'game:flood',
    'fact:0',
  ];
  const nameOf = (k) =>
    k === 'hole:0' ? 'Story time' : k === 'fact:0' ? 'Late paper' : G[k.slice(5)].n;
  if (S.night !== day) {
    S.night = day;
    S.bed = [];
  }
  const asleep = (k) => S.bed.includes(k),
    awake = () => ROOMS.filter((k) => !asleep(k));

  /* ---------- small things ---------- */
  let toastT;
  const toast = (t) => {
    const e = $('#toast');
    e.textContent = t;
    e.hidden = false;
    clearTimeout(toastT);
    toastT = setTimeout(() => (e.hidden = true), 2200);
  };
  const copy = async (t) => {
    try {
      await navigator.clipboard.writeText(t);
      return true;
    } catch (e) {
      const a = document.createElement('textarea');
      a.value = t;
      a.style.cssText = 'position:fixed;opacity:0';
      document.body.append(a);
      a.select();
      let ok = false;
      try {
        ok = document.execCommand('copy');
      } catch (e) {}
      a.remove();
      return ok;
    }
  };
  const link = () => host.link();
  const send = async (t) =>
    toast((await copy(t + link())) ? 'Copied. Paste it to a friend.' : 'Could not copy here');

  /* ---------- the building ---------- */
  const FLOORS = [
    ['game:garden', 'game:hunch'],
    ['hole:0'],
    ['game:mix', 'game:sort'],
    ['game:who'],
    ['game:echo', 'game:odd'],
    ['game:pop', 'game:threes'],
    ['game:where'],
    ['game:fib', 'game:tumble'],
    ['game:pour'],
    ['game:flood', 'fact:0'],
  ];
  $('#rooms').innerHTML = FLOORS.map(
    (f, i) =>
      `<div class="floor"><b class="num" aria-hidden="true">${10 - i}</b>${f
        .map((k) => {
          const r = R[k];
          return `<button class="room" data-r="${k}" style="--w:${r[2]}"><svg viewBox="0 0 ${r[3] ? 400 : 200} 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${r[5]}</svg><span class="z" aria-hidden="true">Zzz</span><span class="tag">${nameOf(k)}</span><span class="sr"></span></button>`;
        })
        .join('')}</div>`,
  ).join('');
  function lights() {
    const n = awake().length;
    $$('.room').forEach((b) => {
      const k = b.dataset.r,
        z = asleep(k);
      b.classList.toggle('zz', z);
      $('.sr', b).textContent = `, with ${R[k][1]}, ${z ? 'asleep' : 'awake'}`;
    });
    $('#left').textContent = n || '☾';
    $('#lift').setAttribute(
      'aria-label',
      n
        ? `Take the lift to someone still awake. ${n} to go`
        : 'Everyone is asleep. Wake them all up',
    );
    $('#say2').textContent = n ? `${n} awake` : 'All asleep';
    $('#say').textContent =
      n === 16
        ? 'Nobody here can sleep. Play one small thing with a guest and they will nod off.'
        : n
          ? `Shh. ${16 - n} down, ${n} to go. Visit whoever you like.`
          : 'Every light is out. That is your cue too. Goodnight.';
  }
  $('#rooms').onclick = (e) => {
    const b = e.target.closest('.room');
    if (b) enter(b.dataset.r);
  };
  let moving = false;
  $('#lift').onclick = () => {
    if (moving) return;
    let a = awake();
    if (!a.length) {
      S.bed = [];
      keep();
      lights();
      return toast('Oops. They are all up again.');
    }
    const k = pick(Math.random, a),
      b = $(`[data-r="${k}"]`);
    moving = true;
    b.scrollIntoView({
      block: 'center',
      behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth',
    });
    b.classList.add('pickd');
    setTimeout(() => {
      b.classList.remove('pickd');
      moving = false;
      enter(k);
    }, 750);
  };
  $('#tell').onclick = () =>
    send(
      `Dawdle: I put ${16 - awake().length} of 16 guests to bed tonight\n` +
        [0, 1, 2, 3]
          .map((i) =>
            ROOMS.slice(i * 4, i * 4 + 4)
              .map((k) => (asleep(k) ? '🌙' : '🟨'))
              .join(''),
          )
          .join('\n'),
    );

  /* ---------- inside a room ---------- */
  const enter = (k) => {
    location.hash = 'dawdle/play-' + k.replace(':', '-');
  };
  let cur = null,
    back = null;
  function room(key) {
    const kind = key.split(':')[0];
    let id = key.split(':')[1];
    const rk = kind === 'game' ? key : kind + ':0',
      [g, nm, w, , hi] = R[rk],
      box = $('#play');
    let result = '',
      first = true,
      read = 0;
    if (kind === 'hole' && id === '0') id = String(day % HOLES.length);
    if (kind === 'fact' && id === '0') id = String((day * 3) % FACTS.length);
    box.setAttribute('aria-label', nameOf(rk));
    box.innerHTML = `<div class="in" style="--wall:${w}"><div class="who"><svg class="face" viewBox="-44 -112 88 82" aria-hidden="true">${cr(g, 0, 0)}</svg><div class="bub" aria-live="polite"></div><div class="scene"><svg viewBox="${R[rk][3] ? (g === 'mouse' ? '10 0 200 200' : g === 'owl' ? '106 0 200 200' : '160 0 200 200') : '0 0 200 200'}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${R[rk][5]}</svg></div></div>${kind === 'hole' ? `<div class="books" role="group" aria-label="Pick a book">${HOLES.map((h, i) => `<button data-b="${i}" style="--b:${h.c}" aria-label="${h.t}"></button>`).join('')}</div>` : ''}<div class="md"></div><div class="ft"><button class="pill" data-a="again">${kind === 'game' ? 'Again' : kind === 'hole' ? 'Next book' : 'Next bit'}</button><button class="pill" data-a="share">${kind === 'game' ? 'Tell a friend' : 'Copy'}</button>${kind === 'game' ? '' : '<button class="pill" data-a="keep"></button>'}<button class="pill y" data-a="bye">Leave</button></div></div>`;
    const I_ = $('.in', box),
      md = $('.md', box),
      bub = $('.bub', box),
      bye = $('[data-a=bye]', box),
      P = { n: 0 };
    const talk = (b, t) => {
      bub.innerHTML = '<b></b><span></span>';
      $('b', bub).textContent = b;
      $('span', bub).textContent = t;
    };
    const tuck = (b, t) => {
      talk(b, t);
      bye.textContent = 'Say goodnight';
      I_.classList.add('zz');
      if (!asleep(rk)) {
        S.bed.push(rk);
        keep();
        lights();
      }
    };
    const kept = () => {
      const b = $('[data-a=keep]', box);
      if (b) b.textContent = S.save.includes(kind + ':' + id) ? 'Kept' : 'Keep';
    };
    const mount = (r) => {
      result = '';
      I_.classList.remove('zz');
      bye.textContent = 'Leave';
      const tint = (c, k) => {
        I_.style.setProperty('--c', c);
        I_.style.setProperty('--k', k);
      };
      if (kind === 'game') {
        const q = G[id];
        tint(q.c, q.k);
        md.innerHTML = '<div class="gm"></div>';
        talk(first ? nm : q.n, first ? `${hi} ${q.how}` : q.how);
        let over = false;
        q.make($('.gm', md), r, P, (txt, score, win) => {
          if (over) return;
          over = true;
          result = txt;
          S.plays[id] = (S.plays[id] || 0) + 1;
          if (win) S.wins = (S.wins || 0) + 1;
          const low = ['pour', 'mix', 'sort', 'threes', 'tumble', 'where', 'flood'].includes(id),
            b = S.best[id];
          if ((low ? win : score > 0) && (b == null || (low ? score < b.s : score > b.s)))
            S.best[id] = { s: score, t: txt };
          keep();
          tuck(
            txt,
            win
              ? 'That was lovely. My eyes are closing already.'
              : 'Never mind, that was still fun. Yaaawn.',
          );
        });
      } else if (kind === 'fact') {
        const f = FACTS[id],
          l = LOOK[id % 6];
        tint(...l);
        read++;
        md.innerHTML = `<div class="gm fact"><svg viewBox="0 0 100 100" aria-hidden="true">${DOOD[id % 4]}</svg><p class="big">${f[0]}</p><p>${f[1]}</p></div>`;
        if (read >= 3) tuck('And that is the news', 'Three is plenty for one night. Goodnight.');
        else talk(nm, read === 1 ? hi : 'One more after this.');
      } else {
        const h = HOLES[id],
          N = h.p.length + 1;
        tint(h.c, h.k);
        talk(nm, first ? hi : 'Ooh, good pick.');
        $$('.books button', box).forEach((b) =>
          b.dataset.b === id
            ? b.setAttribute('aria-current', 'true')
            : b.removeAttribute('aria-current'),
        );
        md.innerHTML = `<div class="car" tabindex="0" role="region" aria-label="${h.t}"><div><div class="art"><svg viewBox="0 0 200 200" preserveAspectRatio="${id == 6 || id == 9 ? 'xMax' : 'xMid'}YMid slice" aria-hidden="true">${h.art}</svg></div><h3>${h.t}</h3></div>${h.p.map((p) => `<div class="tx"><p class="big">${p[0]}</p><p>${p[1]}</p></div>`).join('')}</div><div class="bars">${'<i></i>'.repeat(N)}</div><button class="arr" aria-label="Previous page">${I.l}</button><button class="arr n" aria-label="Next page">${I.r}</button>`;
        let fin = false;
        const c = $('.car', md),
          [pv, nx] = $$('.arr', md),
          at = () => Math.round(c.scrollLeft / (c.clientWidth || 1)),
          up = () => {
            const i = at();
            $$('.bars i', md).forEach((b, j) => b.classList.toggle('on', i === j));
            pv.disabled = !i;
            nx.disabled = i === N - 1;
            if (i === N - 1 && !fin) {
              fin = true;
              S.seen[id] = 1;
              keep();
              tuck('The end', 'And they all slept soundly. Me too, now.');
            }
          };
        const go = (d) =>
          c.scrollTo({
            left: (at() + d) * c.clientWidth,
            behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth',
          });
        c.onscroll = up;
        pv.onclick = () => go(-1);
        nx.onclick = () => go(1);
        c.onkeydown = (e) => {
          if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
            e.preventDefault();
            go(e.key === 'ArrowRight' ? 1 : -1);
          }
        };
        up();
      }
      kept();
      first = false;
    };
    box.onclick = (e) => {
      const b = e.target.closest('[data-a],[data-b]');
      if (e.target === box) return leave();
      if (!b) return;
      const a = b.dataset.a;
      if (b.dataset.b) {
        id = b.dataset.b;
        mount(Math.random);
      }
      if (a === 'again') {
        P.n = null;
        if (kind === 'hole') id = String((+id + 1) % HOLES.length);
        if (kind === 'fact') id = String((+id + 1) % FACTS.length);
        mount(Math.random);
      }
      if (a === 'bye') leave();
      if (a === 'keep') {
        const k = kind + ':' + id;
        S.save = S.save.includes(k) ? S.save.filter((x) => x !== k) : [k, ...S.save];
        keep();
        kept();
        toast(S.save.includes(k) ? 'Kept in the guest book' : 'Taken out of the guest book');
      }
      if (a === 'share')
        send(
          kind === 'game'
            ? `Dawdle, ${nameOf(rk)}: ${result || 'your turn'}`
            : kind === 'fact'
              ? `${FACTS[id][0]}. ${FACTS[id][1]}`
              : `${HOLES[id].t}. ${HOLES[id].p[0][1]}`,
        );
    };
    mount(rngOf(day * 7919 + ROOMS.indexOf(rk) * 101));
  }
  const leave = () => {
    location.hash = 'dawdle';
  };

  /* ---------- guest book ---------- */
  function book() {
    const row = (k, a, b) =>
        `<button class="li" data-g="${k}"><span>${a}</span><span>${b}</span></button>`,
      sv = S.save.filter((k) => k[0] !== 'g');
    $('#book').innerHTML =
      `<div><h2>Guest book</h2><p>Games played: ${Object.values(S.plays).reduce((a, b) => a + b, 0)}. Stories read: ${Object.keys(S.seen).length} of ${HOLES.length}. This stays on your own device.</p><h3>Your best nights</h3>${
        ROOMS.filter((k) => S.best[k.slice(5)] && k[0] === 'g')
          .map((k) => row(k, nameOf(k), S.best[k.slice(5)].t))
          .join('') || '<p>Play with a guest and they will sign here.</p>'
      }<h3>Things you kept</h3>${
        sv
          .map((k) => {
            const [t, i] = k.split(':');
            return row(k, t === 'hole' ? HOLES[i].t : FACTS[i][0], t === 'hole' ? 'Story' : 'Fact');
          })
          .join('') || '<p>Tap Keep on a story or a fact to save it here.</p>'
      }<button class="pill" data-g="x">Close</button></div>`;
  }
  $('#book').onclick = (e) => {
    const b = e.target.closest('[data-g]');
    if (e.target.id === 'book' || b?.dataset.g === 'x') return leave();
    if (b) enter(b.dataset.g);
  };
  $('#bookb').onclick = () => {
    location.hash = 'dawdle/guest-book';
  };

  function route() {
    const h = location.hash.slice(8),
      p = h.match(/^play-(game|hole|fact)-(\w+)$/),
      ok = p && (p[1] === 'game' ? G[p[2]] : (p[1] === 'hole' ? HOLES : FACTS)[p[2]]),
      bk = h === 'guest-book',
      open = ok || bk;
    if (open && !cur) back = root.activeElement;
    $('#play').hidden = !ok;
    $('#book').hidden = !bk;
    $('#play').replaceChildren();
    if (ok) {
      room(p[1] + ':' + p[2]);
      $('[data-a=bye]').focus({ preventScroll: true });
    }
    if (bk) {
      book();
      $('#book [data-g=x]').focus({ preventScroll: true });
    }
    document.body.style.overflow = open ? 'hidden' : '';
    $('#town').inert = !!open;
    if (!open && cur) {
      lights();
      back?.focus?.({ preventScroll: true });
    }
    cur = open ? h : null;
  }
  root.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && cur) leave();
  });
  lights();
  route();
  return route;
};
