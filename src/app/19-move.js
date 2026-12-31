/* ---------- move: one gentle session for how you feel ---------- */
const MOVES = {
  bridge: [
    'Glute bridge',
    'Lie on your back, knees bent. Squeeze your bum and lift your hips, pause 2 seconds, lower slowly.',
  ],
  clam: [
    'Clamshell',
    'Lie on your side, knees bent, heels together. Open the top knee like a book, then close slowly.',
  ],
  sidelift: [
    'Side-lying leg lift',
    'Top leg straight, toes facing forward. Lift slowly, lower slower.',
  ],
  deadbug: [
    'Dead bug',
    'On your back, arms up, knees over hips. Lower opposite arm and leg, keep your lower back pressed down.',
  ],
  hug: ['Knees-to-chest hug', 'Hug both knees and rock gently side to side.'],
  twist: ['Lying twist', 'Drop both knees to one side, look the other way, breathe.'],
  fig4: [
    'Figure-4 hip stretch',
    'Cross one ankle over the other knee and gently pull that thigh in.',
  ],
  chin: ['Chin tucks', 'Glide your chin straight back (a proud double chin), hold 3 seconds.'],
  roll: ['Shoulder rolls', 'Big, slow circles backwards.'],
  ear: [
    'Ear-to-shoulder stretch',
    'Tilt your ear to one shoulder, let the other shoulder drop. Hold, then swap.',
  ],
  breath: ['Slow breaths', 'Breathe in for 4, out for 6. Let your belly rise, not your shoulders.'],
  child: ["Child's pose", 'Knees wide, sit back on your heels, arms forward, forehead down.'],
  catcow: [
    'Cat–cow',
    'On hands and knees, round your back up, then let your belly drop. Move with your breath.',
  ],
  squat: [
    'Squat to a chair',
    'Sit back until you just touch the chair, then stand up tall through your heels.',
  ],
  kpush: [
    'Knee push-up',
    'Knees down, hands under shoulders, lower your chest to the floor in one line.',
  ],
  wpush: [
    'Wall push-up',
    'Hands on the wall at shoulder height, step back, bend your elbows to bring your chest in.',
  ],
  lunge: [
    'Reverse lunge',
    'Hold a chair for balance. Step one foot back and lower gently, push back up.',
  ],
  bird: [
    'Bird dog',
    'On hands and knees, reach one arm forward and the opposite leg back. Pause, swap.',
  ],
  plank: ['Knee plank', 'Forearms and knees down, body in a straight line, belly button in.'],
  calf: ['Calf raises', 'Rise onto your toes, pause, lower slowly. Hold a wall if needed.'],
  march: ['March in place', 'Knees up, arms swinging. Easy pace.'],
  sit: ['Sit-to-stand', 'From a chair, stand up without using your hands, sit back down slowly.'],
  door: ['Doorway chest stretch', 'Forearms on a door frame, step forward until your chest opens.'],
  angel: [
    'Wall angels',
    'Back against a wall, slide your arms up and down like a slow snow angel.',
  ],
  legsup: [
    'Legs up the wall',
    'Lie with your legs resting up the wall or headboard. Just breathe.',
  ],
};
const VIDEOS = {
  fullbody: ['2Z9g-AZinUc', '20-min full body, no jumping', 'MadFit · small space, no equipment'],
  aerobics: ['DMAxIrCAAZ0', '20-min cardio to the beat', 'MadFit · all standing, low impact'],
  fastwalk: ['NlVndT8-B5U', '15-min fast indoor walk', 'growwithjo · low impact, upbeat'],
  beginner: ['VWj8ZxCxrYk', '15-min beginner cardio', 'MadFit · basic, low impact'],
  partner: ['7NZXMDqqJ9c', '15-min walk at home', 'growwithjo · easy, feel-good'],
  bedtime: ['v7SN-d4qXx0', '20-min bedtime yoga', 'Yoga With Adriene · slow and gentle'],
  anxiety: ['bJJWArRfKa0', '20-min yoga for anxiety', 'Yoga With Adriene · low to the ground'],
  neck: ['SedzswEwpPw', 'Yoga for neck and shoulder relief', 'Yoga With Adriene'],
  neck10: ['X3-gKPNyrTA', '10-min neck, shoulders, upper back', 'Yoga With Adriene'],
};
const SESSIONS = {
  spark: {
    bed: {
      t: 'Bed burner',
      m: '8 min',
      w: 'Wakes up your hips and core without leaving the bed.',
      r: '2 rounds',
      x: [
        ['bridge', '15'],
        ['clam', '15 each side'],
        ['sidelift', '12 each side'],
        ['deadbug', '8 each side'],
      ],
    },
    mat: {
      t: 'Strength circuit',
      m: '18 min',
      w: 'Your energy is up: use it to build strength.',
      r: '3 rounds, rest 1 min between',
      x: [
        ['squat', '12'],
        ['kpush', '8'],
        ['lunge', '8 each side'],
        ['bridge', '15'],
        ['bird', '8 each side'],
        ['plank', '25 sec'],
      ],
      v: ['fullbody', 'aerobics'],
    },
    floor: {
      t: 'Standing sweat',
      m: '15 min',
      w: 'All standing, no floor needed.',
      r: '3 rounds',
      x: [
        ['march', '1 min, fast'],
        ['squat', '12'],
        ['wpush', '12'],
        ['lunge', '8 each side'],
        ['calf', '20'],
      ],
      v: ['aerobics', 'fastwalk'],
    },
    out: {
      t: 'Sneaky strength',
      m: '7 min',
      w: 'Nobody will even notice. Legs, arms and heart, standing up.',
      r: '2 rounds',
      x: [
        ['sit', '12'],
        ['wpush', '10'],
        ['calf', '20'],
        ['march', '1 min'],
      ],
    },
  },
  okay: {
    bed: {
      t: 'The 5-minute fallback',
      m: '5 min',
      w: 'Your everyday minimum: neck, hips and glutes.',
      x: [
        ['chin', '5'],
        ['roll', '5'],
        ['ear', '20 sec each side'],
        ['bridge', '10'],
        ['clam', '10 each side'],
        ['hug', '30 sec'],
      ],
    },
    mat: {
      t: 'Gentle strength',
      m: '15 min',
      w: 'The session that builds strength over time.',
      r: '2 rounds, rest 1 min between',
      x: [
        ['squat', '10'],
        ['kpush', '8'],
        ['lunge', '6 each side'],
        ['bridge', '12'],
        ['bird', '6 each side'],
        ['plank', '20 sec'],
      ],
      v: ['beginner', 'partner'],
    },
    floor: {
      t: 'Easy legs and arms',
      m: '10 min',
      w: "Standing strength that's kind to a tired body.",
      r: '2 rounds',
      x: [
        ['squat', '10'],
        ['wpush', '10'],
        ['lunge', '6 each side'],
        ['calf', '15'],
        ['march', '1 min'],
      ],
      v: ['partner', 'beginner'],
    },
    out: {
      t: 'Desk reset',
      m: '6 min',
      w: 'Undo the sitting before it turns into neck pain.',
      x: [
        ['chin', '8'],
        ['roll', '8'],
        ['door', '30 sec'],
        ['sit', '10'],
        ['calf', '15'],
        ['march', '1 min'],
      ],
    },
  },
  tired: {
    bed: {
      t: 'Lazy minimum',
      m: '4 min',
      w: 'Tired days count too. This keeps the habit alive.',
      x: [
        ['bridge', '10'],
        ['clam', '8 each side'],
        ['hug', '30 sec'],
        ['twist', '30 sec each side'],
      ],
    },
    mat: {
      t: 'Low-battery flow',
      m: '8 min',
      w: 'Moving gently gives you more energy than scrolling does.',
      x: [
        ['catcow', '8 slow'],
        ['child', '1 min'],
        ['bridge', '10'],
        ['twist', '30 sec each side'],
        ['legsup', '2 min'],
      ],
      v: ['bedtime'],
    },
    floor: {
      t: 'Three-minute wake-up',
      m: '3 min',
      w: 'Just enough to say you moved today.',
      x: [
        ['march', '1 min'],
        ['squat', '8, slow'],
        ['roll', '8'],
        ['door', '30 sec'],
      ],
    },
    out: {
      t: 'Two-minute top-up',
      m: '2 min',
      w: 'Just enough to say you moved today.',
      x: [
        ['march', '1 min'],
        ['sit', '8'],
        ['chin', '5'],
        ['roll', '5'],
      ],
    },
  },
  stress: {
    bed: {
      t: 'Wind down',
      m: '7 min',
      w: "Long out-breaths tell your body it's safe to switch off.",
      x: [
        ['breath', '6 breaths'],
        ['hug', '1 min, rocking'],
        ['twist', '45 sec each side'],
        ['legsup', '2 min'],
        ['fig4', '30 sec each side'],
      ],
    },
    mat: {
      t: 'Slow it down',
      m: '10 min',
      w: 'Calm movement and long breaths settle a busy head.',
      x: [
        ['breath', '6 breaths'],
        ['catcow', '10 slow'],
        ['child', '1 min'],
        ['fig4', '45 sec each side'],
        ['twist', '45 sec each side'],
      ],
      v: ['anxiety', 'partner'],
    },
    floor: {
      t: 'Walk it off indoors',
      m: '10 min',
      w: 'Steady rhythm is one of the fastest ways to settle a busy head.',
      x: [
        ['march', '4 min, steady'],
        ['roll', '8'],
        ['door', '30 sec'],
        ['calf', '15'],
        ['breath', '5 breaths'],
      ],
      v: ['partner', 'fastwalk'],
    },
    out: {
      t: 'Reset in place',
      m: '5 min',
      w: 'Shake the stress out, then breathe it down.',
      x: [
        ['march', '2 min'],
        ['roll', '8'],
        ['calf', '15'],
        ['breath', '5 breaths'],
      ],
    },
  },
  achy: {
    bed: {
      t: 'Neck and cramp relief',
      m: '6 min',
      w: 'Slow and small, for a stiff neck or a crampy tummy.',
      x: [
        ['chin', '5, very gentle'],
        ['ear', '20 sec each side'],
        ['hug', '1 min, rocking'],
        ['twist', '30 sec each side'],
        ['breath', '5 breaths'],
      ],
    },
    mat: {
      t: 'Ease it out',
      m: '10 min',
      w: 'Loosens your neck, shoulders and lower back.',
      x: [
        ['chin', '8'],
        ['ear', '20 sec each side'],
        ['catcow', '8 slow'],
        ['child', '1 min'],
        ['twist', '30 sec each side'],
      ],
      v: ['neck', 'neck10'],
    },
    floor: {
      t: 'Standing neck rescue',
      m: '5 min',
      w: 'Quietly undoes an afternoon of hunching.',
      x: [
        ['chin', '8'],
        ['roll', '8'],
        ['ear', '20 sec each side'],
        ['door', '30 sec'],
        ['angel', '8'],
      ],
    },
    out: {
      t: 'Desk neck rescue',
      m: '4 min',
      w: 'Quietly undoes an afternoon of hunching.',
      x: [
        ['chin', '8'],
        ['roll', '8'],
        ['ear', '20 sec each side'],
        ['door', '30 sec'],
        ['angel', '8'],
      ],
    },
  },
};
const FEELS = [
  ['spark', 'Energised', '#ff9a5c', '#ffd9b0'],
  ['okay', 'Okay', '#ffc94d', '#fff0c2'],
  ['tired', 'Drained', '#8fc3f2', '#dcedfb'],
  ['stress', 'Stressed', '#b7a2f2', '#e8e0fd'],
  ['achy', 'Achy', '#ff9fb4', '#ffe0e6'],
];
const PLACES = [
  ['bed', 'In bed', '<path d="M8 20v44M8 46h84v18M92 46v18M8 34h20a8 8 0 0 1 8 8v4" />'],
  ['mat', 'On a mat', '<path d="M12 62h64a9 9 0 1 0-9-9v9M12 62l10-22h45" />'],
  [
    'floor',
    'Standing',
    '<circle cx="50" cy="16" r="8"/><path d="M50 26v24M50 32L34 46M50 32l16 14M50 50L38 74M50 50l12 24" />',
  ],
  ['out', 'Out or at a desk', '<path d="M12 36h76M20 36v38M80 36v38M34 36V18h32v18" />'],
];
/* The figure is drawn from angles, so arms and legs keep their length as it moves.
   0 points right, 90 down. Each move is two poses that it eases between. */
const LEG = [90, 90],
  ARM = [96, 84],
  STAND = { t: -90, a: ARM, b: ARM, l: LEG, m: LEG };
const POSES = {
  squat: [STAND, { t: -58, a: [0, -4], b: [0, -4], l: [8, 104], m: [8, 104] }, 'F', 96, 'chair'],
  sit: [
    { t: -84, a: [60, 20], b: [60, 20], l: [6, 96], m: [6, 96] },
    { ...STAND, a: [50, 20], b: [50, 20] },
    'F',
    100,
    'chair',
  ],
  kpush: [
    { t: -35, a: LEG, b: LEG, l: [145, 200], m: [145, 200] },
    { t: -14, a: [176, 62], b: [176, 62], l: [166, 200], m: [166, 200] },
    'K',
    62,
  ],
  wpush: [
    { t: -76, a: [0, 0], b: [0, 0], l: [104, 104], m: [104, 104] },
    { t: -63, a: [62, -36], b: [62, -36], l: [117, 117], m: [117, 117] },
    'F',
    74,
    'wall',
  ],
  lunge: [STAND, { t: -88, a: [70, 0], b: [70, 0], l: [8, 92], m: [112, 172] }, 'F', 112],
  bridge: [
    { t: 180, a: [2, 2], b: [2, 2], l: [-60, 60], m: [-60, 60] },
    { t: 155, a: [2, 2], b: [2, 2], l: [-22, 88], m: [-22, 88] },
    'F',
    142,
  ],
  clam: [
    { t: 180, a: [150, 205], b: [170, 190], l: [40, -40], m: [40, -40] },
    { t: 180, a: [150, 205], b: [170, 190], l: [-38, 42], m: [40, -40] },
    'P',
    104,
    'top',
  ],
  sidelift: [
    { t: 180, a: [30, 70], b: [180, 200], l: [0, 0], m: [2, 2] },
    { t: 180, a: [30, 70], b: [180, 200], l: [-38, -38], m: [2, 2] },
    'P',
    100,
  ],
  deadbug: [
    { t: 180, a: [-90, -90], b: [-90, -90], l: [-90, 2], m: [-90, 2] },
    { t: 180, a: [-90, -90], b: [-168, -168], l: [-12, -12], m: [-90, 2] },
    'P',
    100,
  ],
  hug: [
    { t: 182, a: [-32, -20], b: [-32, -20], l: [-122, 22], m: [-122, 22] },
    { t: 194, a: [-26, -12], b: [-26, -12], l: [-132, 10], m: [-132, 10] },
    'P',
    112,
  ],
  twist: [
    { t: 180, a: [-92, -92], b: [92, 92], l: [-8, 14], m: [8, -6] },
    { t: 180, a: [-92, -92], b: [92, 92], l: [62, 4], m: [66, 8] },
    'P',
    104,
    'top',
  ],
  fig4: [
    { t: 180, a: [-34, -20], b: [-34, -20], l: [-52, 196], m: [-92, 10] },
    { t: 184, a: [-30, -16], b: [-30, -16], l: [-74, 172], m: [-116, 0] },
    'P',
    108,
  ],
  chin: [{ ...STAND, h: 7 }, { ...STAND, h: -5 }, 'F', 100, 'close'],
  roll: [{ ...STAND, s: 3 }, { ...STAND, s: -7 }, 'F', 100, 'close'],
  ear: [{ ...STAND, n: -90 }, { ...STAND, n: -48 }, 'F', 100, 'close'],
  breath: [
    { t: 180, a: [-20, 60], b: [-20, 60], l: [-60, 60], m: [-60, 60], c: 0 },
    { t: 180, a: [-34, 48], b: [-34, 48], l: [-60, 60], m: [-60, 60], c: 4 },
    'P',
    100,
    'air',
  ],
  child: [
    { t: -76, a: [70, 30], b: [70, 30], l: [35, 180], m: [35, 180] },
    { t: 14, a: [6, 2], b: [6, 2], l: [35, 180], m: [35, 180], n: 24 },
    'P',
    78,
  ],
  catcow: [
    { t: -17, a: LEG, b: LEG, l: [90, 180], m: [90, 180], c: 13, n: 62 },
    { t: -17, a: LEG, b: LEG, l: [90, 180], m: [90, 180], c: -10, n: -48 },
    'K',
    78,
  ],
  bird: [
    { t: -17, a: LEG, b: LEG, l: [90, 180], m: [90, 180] },
    { t: -17, a: LEG, b: [-12, -12], l: [192, 186], m: [90, 180] },
    'P',
    86,
  ],
  plank: [
    { t: -17, a: [90, 0], b: [90, 0], l: [163, 196], m: [163, 196], c: 1 },
    { t: -17, a: [90, 0], b: [90, 0], l: [163, 196], m: [163, 196], c: 4 },
    'K',
    66,
  ],
  calf: [STAND, { ...STAND, f: 58 }, 'T', 108],
  march: [
    { t: -88, a: [130, 60], b: [50, -30], l: [4, 92], m: LEG },
    { t: -88, a: [50, -30], b: [130, 60], l: LEG, m: [4, 92] },
    'P',
    100,
  ],
  door: [
    { t: -90, a: [0, -90], b: ARM, l: LEG, m: LEG },
    { t: -84, a: [-122, -90], b: ARM, l: [70, 96], m: [108, 104], x: 24 },
    'P',
    78,
    'frame',
  ],
  angel: [
    { t: -90, a: [4, -88], b: [176, -92], l: [87, 87], m: [93, 93], z: 1 },
    { t: -90, a: [-58, -84], b: [-122, -96], l: [87, 87], m: [93, 93], z: 1 },
    'P',
    100,
    'back',
  ],
  legsup: [
    { t: 180, a: [14, 0], b: [14, 0], l: [-88, -88], m: [-84, -84], c: 0 },
    { t: 180, a: [14, 0], b: [14, 0], l: [-88, -88], m: [-84, -84], c: 4 },
    'P',
    124,
    'legwall',
  ],
};
function figure(k, e) {
  const [A0, B0, pin, px, prop] = POSES[k] || POSES.march,
    m = (a, b) => a + (b - a) * e,
    D = (x, y, a, r) => [
      x + Math.cos((a * Math.PI) / 180) * r,
      y + Math.sin((a * Math.PI) / 180) * r,
    ],
    g = (q, d = 0) => m(A0[q] ?? d, B0[q] ?? d),
    pr = (q) => [m(A0[q][0], B0[q][0]), m(A0[q][1], B0[q][1])],
    P = [0, 0],
    t = g('t'),
    N = D(...P, t, 38),
    sh = [N[0], N[1] + g('s')],
    n = m(A0.n ?? A0.t, B0.n ?? B0.t),
    H = D(...N, n, 17);
  H[0] += g('h');
  const limb = (o, q, r1, r2) => {
    const [a, b] = pr(q),
      j = D(...o, a, r1),
      f = D(...j, b, r2);
    return [o, j, f, b];
  };
  const a = limb(sh, 'a', 19, 18),
    b = limb(sh, 'b', 19, 18),
    l = limb(P, 'l', 26, 26),
    r = limb(P, 'm', 26, 26),
    up = g('f'),
    toe = (q) => D(...q[2], up ? up : q[3] > 60 && q[3] < 120 ? 0 : q[3] - 78, 8),
    tl = toe(l),
    tr = toe(r),
    all = [N, P, a[1], a[2], b[1], b[2], l[1], l[2], r[1], r[2], ...(up ? [tl] : [])],
    top = prop === 'top',
    low = top ? 0 : Math.max(...all.map((q) => q[1])),
    at = { F: l[2], K: r[1], P, T: tl }[pin],
    dx = px - at[0] + g('x'),
    dy = top ? 84 : 131 - low;
  const pt = (q) => (q[0] + dx).toFixed(1) + ' ' + (q[1] + dy).toFixed(1),
    line = (q, c, w) =>
      `<path d="M${pt(q[0])}L${pt(q[1])}L${pt(q[2])}" stroke="${c}" stroke-width="${w}"/>`,
    c = g('c'),
    mid = [
      (N[0] + P[0]) / 2 + Math.sin((t * Math.PI) / 180) * c * (t > 90 ? -1 : 1),
      (N[1] + P[1]) / 2 - Math.abs(Math.cos((t * Math.PI) / 180)) * c * 1.4,
    ],
    back = A0.z ? -90 : n - 110,
    bun = D(...H, back, 12);
  const face = D(...H, back + 180, A0.z ? 2 : 2.8),
    dot = (q, r, c) =>
      `<circle cx="${pt(q).split(' ')[0]}" cy="${pt(q).split(' ')[1]}" r="${r}" fill="${c}"/>`;
  const props = {
    chair:
      '<path d="M52 104h38M56 104v28M86 104v28M52 104V70" stroke="#2b1b3d" stroke-opacity=".28" stroke-width="6"/>',
    wall: '<path d="M144 10v122" stroke="#2b1b3d" stroke-opacity=".28" stroke-width="8"/>',
    frame: '<path d="M98 6v126" stroke="#2b1b3d" stroke-opacity=".28" stroke-width="7"/>',
    legwall: '<path d="M136 20v112" stroke="#2b1b3d" stroke-opacity=".28" stroke-width="8"/>',
    back: '<rect x="52" y="6" width="96" height="126" rx="6" fill="#2b1b3d" opacity=".1"/>',
    top: '<rect x="22" y="38" width="156" height="92" rx="12" fill="#fff" opacity=".55"/>',
    air: `<circle cx="84" cy="112" r="${(22 + e * 26).toFixed(1)}" fill="#fff" opacity=".38"/>`,
  };
  const close = prop === 'close';
  return `<svg viewBox="${close ? '62 12 76 60' : '4 2 192 142'}" aria-hidden="true">${top ? '' : '<ellipse cx="100" cy="137" rx="86" ry="6" fill="#2b1b3d" opacity=".13"/>'}${props[prop] || ''}<g fill="none" stroke-linecap="round" stroke-linejoin="round">${line(b, '#c07f57', 8.5)}${line(r, '#2f2350', 11)}<path d="M${pt(r[2])}L${pt(tr)}" stroke="#c07f57" stroke-width="7.5"/><path d="M${pt(P)}Q${pt(mid)} ${pt(N)}" stroke="#ef5d60" stroke-width="17"/>${line(l, '#43327a', 11.5)}<path d="M${pt(l[2])}L${pt(tl)}" stroke="#e0a074" stroke-width="7.5"/><path d="M${pt(N)}L${pt(H)}" stroke="#d9956a" stroke-width="8"/>${line(a, '#e0a074', 8.5)}<path d="M${pt(a[0])}L${pt([(a[0][0] + a[1][0]) / 2, (a[0][1] + a[1][1]) / 2])}" stroke="#ef5d60" stroke-width="11"/></g>${dot(bun, 6, '#3a2030')}${dot(H, 11, '#3a2030')}${dot(face, 9, '#e6a87c')}${A0.z ? dot([face[0] - 3, face[1]], 1.1, '#3a2030') + dot([face[0] + 3, face[1]], 1.1, '#3a2030') : dot(D(...face, back + 172, 4.5), 1.2, '#3a2030') + dot(D(...face, back + 215, 4), 1.9, '#f08a7a')}</svg>`;
}

/* Moves to leave out for someone, and what can stand in for them in each place. */
const EASE = {
  knees: ['My knees', ['squat', 'lunge', 'kpush', 'child', 'catcow', 'bird', 'plank', 'sit']],
  wrists: ['My wrists', ['kpush', 'wpush', 'catcow', 'bird']],
  back: ['My lower back', ['twist', 'deadbug', 'bridge', 'plank', 'lunge', 'sidelift']],
  neck: ['My neck', ['chin', 'ear', 'bridge']],
};
const LIE = [
    ['breath', '5 breaths'],
    ['clam', '10 each side'],
    ['legsup', '1 min'],
    ['hug', '30 sec'],
    ['fig4', '30 sec each side'],
    ['sidelift', '8 each side'],
  ],
  UPRIGHT = [
    ['march', '1 min, easy'],
    ['calf', '12'],
    ['roll', '8'],
    ['door', '30 sec'],
    ['angel', '6'],
    ['wpush', '8'],
    ['breath', '5 breaths'],
  ];
const ease = () => [S.settings.move?.ease].flat().filter((k) => EASE[k]);
/* today's session, with anything they asked to go easy on swapped for something else */
const session = () => {
  const s = SESSIONS[mv.feel]?.[mv.place],
    no = new Set(ease().flatMap((k) => EASE[k][1]));
  if (!s || !no.size) return s;
  const x = s.x.filter(([k]) => !no.has(k));
  for (const o of mv.place === 'bed' || mv.place === 'mat' ? LIE : UPRIGHT)
    if (x.length < s.x.length && !no.has(o[0]) && !x.some(([k]) => k === o[0])) x.push(o);
  return { ...s, x, v: [] }; // the videos can't leave a move out
};
const mv = { feel: '', place: '', at: 0, on: false };
const moodFeel = () => ['', 'achy', 'tired', 'okay', 'okay', 'spark'][day(now()).mood || 0];
const moveLog = () => S.settings.move?.log || [];
function moveRoom() {
  if (!mv.feel) mv.feel = moodFeel();
  if (!mv.place) mv.place = S.settings.move?.place || '';
  const [id, , c, pale] = FEELS.find((f) => f[0] === mv.feel) || ['', '', '#ffb27a', '#ffe6cd'],
    s = id && mv.place ? session() : null,
    T = now(),
    log = moveLog(),
    did = log.includes(T),
    vids = s?.v?.map((k) => VIDEOS[k]) || [];
  const root = $('room');
  root.style.setProperty('--c', c);
  root.style.setProperty('--p', pale);
  if (mv.on && s) {
    const [k, reps] = s.x[mv.at] || [],
      n = s.x.length;
    return k
      ? `<div class="mvplay"><div class="mvbar">${s.x.map((_, i) => `<i class="${i <= mv.at ? 'on' : ''}"></i>`).join('')}</div><div class="mvfig" id="mvfig" data-k="${k}">${figure(k, 0)}</div><div class="mvtext"><p class="mvreps">${/^\d+$/.test(reps) ? reps + ' times' : reps}</p><h1>${MOVES[k][0]}</h1><p>${MOVES[k][1]}</p>${s.r && mv.at === 0 ? `<p class="mvnote">${s.r}. Go through the list, then start again.</p>` : ''}</div><div class="mvgo"><button id="mvb" data-a="mvstep" data-v="-1" aria-label="${mv.at ? 'The move before' : 'Back to the plan'}">‹</button><button class="big" id="mvn" data-a="mvstep" data-v="1">${mv.at === n - 1 ? 'Finish' : 'Next: ' + MOVES[s.x[mv.at + 1][0]][0]}</button></div></div>`
      : `<div class="mvplay end"><div class="mvfig" id="mvfig" data-k="angel">${figure('angel', 0)}</div><div class="mvtext"><h1>That counts.</h1><p>${S.habits.move && !S.habits.move.gone ? 'Your windmill is lit for today.' : 'You moved today.'} Doing half would have counted too.</p></div><div class="mvgo"><button class="big" id="mvx" data-a="mvend">Done</button></div></div>`;
  }
  const week = [6, 5, 4, 3, 2, 1, 0].map((i) => add(T, -i));
  return `<header class="mvhead"><h1>Move a little</h1><p>One session. No deciding.</p></header>
  <h2>How do you feel?</h2><div class="mvfeel">${FEELS.map(([k, n, col], i) => `<button id="mf-${k}" data-a="mvfeel" data-v="${k}" aria-pressed="${k === id}" style="--c:${col}"><svg viewBox="0 0 60 60" aria-hidden="true"><path d="${['M30 3l7 12 14-4-4 14 11 8-13 6 2 14-14-5-9 10-4-14-15 0 8-12L4 21l14-2z', 'M30 6a24 24 0 1 1 0 48 24 24 0 0 1 0-48z', 'M10 50q-8-16 4-28Q30 6 46 20q14 14 5 30-20 8-41 0z', 'M12 14q18-14 36 0 12 18 0 34-18 12-36 0-12-18 0-34z', 'M8 32Q6 8 32 8q26 6 20 30-8 18-28 16Q8 48 8 32z'][i]}" fill="${col}"/><path d="${['M21 27v4M39 27v4M20 37q10 9 20 0', 'M22 27v4M38 27v4M22 38q8 5 16 0', 'M18 32h7M35 32h7M24 42h12', 'M19 24l7 4M41 24l-7 4M22 41q4-5 8 0t8 0', 'M19 28l6 3-6 3M41 28l-6 3 6 3M24 43q6-5 12 0'][i]}" fill="none" stroke="#2b1b3d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg><span>${n}</span></button>`).join('')}</div>
  <h2>Where are you?</h2><div class="mvplace">${PLACES.map(([k, n, d]) => `<button id="mp-${k}" data-a="mvplace" data-v="${k}" aria-pressed="${k === mv.place}"><svg viewBox="0 0 100 80" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">${d}</g></svg><span>${n}</span></button>`).join('')}</div>
  ${s ? `<section class="mvplan"><div class="mvfig" id="mvfig" data-k="${s.x[0][0]}">${figure(s.x[0][0], 0)}</div><p class="mvtime">${s.m}</p><h2>${s.t}</h2><p>${s.w}</p><button class="big" id="mvs" data-a="mvstart">${did ? 'Go again' : 'Start'}</button>${vids.length ? `<p class="mvvid">Rather follow a video?</p>${vids.map((v) => `<a href="https://www.youtube.com/watch?v=${v[0]}" target="_blank" rel="noopener"><b>${v[1]}</b><span>${v[2]}</span></a>`).join('')}` : ''}${did ? '' : `<button class="link" id="mvd" data-a="mvdone">I already did it</button>`}</section>` : `<p class="mvwait">Pick one from each row and your session appears here.</p>`}
  <div class="mvweek"><div>${week.map((k) => `<i class="${log.includes(k) ? 'on' : ''}">${WD[dt(k).getDay()][0]}</i>`).join('')}</div><p>${week.some((k) => log.includes(k)) ? 'You moved on ' + pl(week.filter((k) => log.includes(k)).length, 'day') + ' this past week.' : 'Your week starts with one small go.'}</p></div>
  <h2>Go easy on anything?</h2><div class="mvease">${Object.entries(EASE)
    .map(
      ([k, [t]]) =>
        `<button id="me-${k}" data-a="mvease" data-v="${k}" aria-pressed="${ease().includes(k)}">${t}</button>`,
    )
    .join('')}</div>
  <p class="mvsafe">Moves that lean on it are swapped for others. It’s a simple swap, not medical advice. If something hurts sharply, stop that move, and if you have an injury or are pregnant, check with a doctor first.</p>`;
}
function moved() {
  const T = now();
  if (!moveLog().includes(T))
    put('settings', 'move', { ...S.settings.move, log: [...moveLog(), T].slice(-400) });
  if (S.habits.move && !S.habits.move.gone && !val({ id: 'move' }, T))
    edit(T, (d) => (d.h.move = 1));
}
let mvraf = 0;
function moveLoop(t) {
  const f = $('mvfig');
  if (view !== 'move' || !f) return (mvraf = 0);
  if (!document.hidden && t - (f._t || 0) > 33) {
    f._t = t;
    const u = (t / 1700) % 2,
      w = u < 1 ? u : 2 - u;
    f.innerHTML = figure(f.dataset.k, w * w * (3 - 2 * w));
  }
  mvraf = requestAnimationFrame(moveLoop);
}
Object.assign(A, {
  mvfeel(v) {
    mv.feel = v;
    draw();
  },
  mvplace(v) {
    mv.place = v;
    put('settings', 'move', { log: [], ...S.settings.move, place: v });
    draw();
  },
  mvease(v) {
    const l = ease();
    put('settings', 'move', {
      log: [],
      ...S.settings.move,
      ease: l.includes(v) ? l.filter((x) => x !== v) : [...l, v],
    });
    draw();
  },
  mvstart() {
    mv.on = true;
    mv.at = 0;
    scrollTo(0, 0);
    draw();
  },
  mvstep(v) {
    mv.at += +v;
    if (mv.at < 0) {
      mv.at = 0;
      mv.on = false;
    }
    if (mv.at === session().x.length) moved();
    draw();
  },
  mvdone() {
    moved();
    toast('Counted for today');
  },
  mvend() {
    mv.on = false;
    mv.at = 0;
    draw();
  },
});
