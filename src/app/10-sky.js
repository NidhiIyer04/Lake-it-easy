/* ---------- sky, season, weather ---------- */
const WXS = ['clear', 'mist', 'rain', 'snow'],
  season = () => {
    const v = set().season;
    if (v && v !== 'auto') return v;
    const m = new Date().getMonth();
    if (MONSOON)
      return [
        'winter',
        'winter',
        'spring',
        'summer',
        'summer',
        'monsoon',
        'monsoon',
        'monsoon',
        'monsoon',
        'autumn',
        'autumn',
        'winter',
      ][m];
    return ['winter', 'spring', 'summer', 'autumn'][
      Math.floor((((SOUTH ? m + 6 : m) + 1) % 12) / 3)
    ];
  };
const wx = () => {
  const v = set().wx;
  if (v?.k === now() && WXS.includes(v.v)) return v.v;
  const r = hash(now() + 'wx');
  return season() === 'monsoon'
    ? r < 0.5
      ? 'rain'
      : r < 0.7
        ? 'mist'
        : 'clear'
    : season() === 'winter'
      ? r < 0.3
        ? 'mist'
        : 'clear'
      : r < 0.12
        ? 'mist'
        : r < 0.18
          ? 'rain'
          : 'clear';
};
const sky = () => {
  const s = set().sky || 'auto';
  if (s !== 'auto') return s;
  const h = new Date().getHours();
  return h >= 5 && h < 9 ? 'dawn' : h >= 9 && h < 16 ? 'day' : h >= 16 && h < 19 ? 'dusk' : 'night';
};
/* a different sky each night */
const SKIES = ['pearl', 'lanterns', 'milky', 'saturn', 'comet', 'moonrise', 'meteors', 'pearl2'],
  skyNo = () => {
    const n = gap_('2026-12-30', now());
    return SKIES[(((n * 3) % 8) + 8) % 8];
  };
const SKYN = {
  pearl: 'Pearl clouds tonight',
  pearl2: 'A mother-of-pearl sky tonight',
  lanterns: 'A lantern night',
  milky: 'The Milky Way is out',
  saturn: 'A ringed planet is close tonight',
  comet: 'A comet is passing',
  moonrise: 'A great big moon tonight',
  meteors: 'Shooting stars tonight',
};
const LEAF = {
  winter: '#8fa6b4',
  spring: '#d9a5ac',
  summer: '#cf8a63',
  monsoon: '#5f9a80',
  autumn: '#cf9a5a',
};
const PAL = {
  night: {
    s: ['#0b2430', '#17434e', '#3f7277', '#a3b699'],
    h: ['#376468', '#21505a', '#143a45'],
    w: ['#24545c', '#0c2731'],
    m: '#fff3d6',
    st: 1,
  },
  dusk: {
    s: ['#2b636b', '#6b9e99', '#b7c9b0', '#f2dcb6'],
    h: ['#8aada0', '#548480', '#2c5c64'],
    w: ['#7ea79c', '#12333c'],
    m: '#fff2d2',
    st: 0.45,
  },
  dawn: {
    s: ['#9cc5c0', '#cfdcc6', '#f3e5c8', '#f7d3b2'],
    h: ['#b2cabb', '#84aaa1', '#4c7e80'],
    w: ['#cfd8c4', '#4c7e80'],
    m: '#fffaea',
    st: 0,
  },
  day: {
    s: ['#83b8bd', '#b5d5cd', '#dfe8d3', '#f7eed4'],
    h: ['#a6cab9', '#74a69a', '#437678'],
    w: ['#b9d6cb', '#437678'],
    m: '#fffdf2',
    st: 0,
  },
};
/* the page below the lake takes its colour from the hour: plum at night, mulberry at dusk */
const GROUND = {
  night: ['#271c3d', '#1b132c', '#c6b8d8', '#45386a'],
  dusk: ['#4a2541', '#381a31', '#e0c1cf', '#6d4164'],
  dawn: ['#4d3357', '#3a2542', '#dac5df', '#6b4d77'],
  day: ['#1e4a4d', '#16383b', '#b4d0c8', '#356669'],
};
function tint() {
  const [bg, deep, soft, line] = ROOMS[view]?.[0] || GROUND[sky()],
    r = document.documentElement.style;
  if (r.getPropertyValue('--bg') === bg) return;
  for (const [k, v] of Object.entries({ bg, deep, soft, line })) r.setProperty('--' + k, v);
}
let pk = '',
  pv = null;
const pal = () => {
  const k = [sky(), season(), wx()].join();
  if (k === pk) return pv;
  pk = k;
  const b = PAL[sky()],
    g = wx() === 'rain' ? 0.26 : wx() === 'mist' ? 0.14 : 0,
    G = b.st ? '#2e4a54' : '#c3cfcb',
    f = (c, a) => mix(mix(c, LEAF[season()], a), G, g);
  return (pv = {
    ...b,
    s: b.s.map((c, i) => f(c, [0, 0.04, 0.07, 0.05][i])),
    h: b.h.map((c, i) => (wx() === 'snow' ? mix(c, '#eef1ea', 0.34 - 0.1 * i) : f(c, 0.09))),
  });
};
/* the lake moves somewhere new every Monday */
const week = () => Math.floor(gap_('2026-12-28', now()) / 7),
  PL = [
    'Miller’s',
    'Stargazer’s',
    'Windmill',
    'Library',
    'Glasshouse',
    'Tinker’s',
    'Teapot',
    'Lamplight',
  ],
  PR = ['Cove', 'Bend', 'Landing', 'Reach', 'Shallows', 'Hollow', 'Point', 'Quay'];
const cast = () => {
    const w = week(),
      r = ((w % 8) + 8) % 8;
    return [
      [6, 1, 4, 3],
      [1, 3, 7, 0],
      [2, 5, 6, 7],
      [3, 4, 0, 1],
      [4, 6, 2, 5],
      [5, 7, 1, 6],
      [0, 2, 3, 4],
      [7, 0, 5, 2],
    ][r];
  },
  placeName = () => PL[cast()[0]] + ' ' + PR[(((week() * 3) % 8) + 8) % 8];
const guest = () => {
  const m = secret(now().slice(0, 7));
  let i = Math.floor(hash(now() + 'g') * 13);
  return i === m ? (i + 4) % 13 : i;
};
