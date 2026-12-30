/* ---------- the twelve secret constellations ---------- */
const ZOO = [
  [
    'whale',
    'Humpback songs can travel for many kilometres under water.',
    '30,2 24,-8 10,-12 -6,-10 -18,-4 -27,-13 -35,-12 -28,-2 -35,5 -20,4 -4,10 16,10',
  ],
  [
    'turtle',
    'Sea turtles find their way home by sensing the Earth’s magnetic field.',
    '28,-7 31,-2 26,2 16,3 15,17 6,5 -8,6 -14,15 -17,3 -25,4 -18,-3 -12,-12 0,-16 12,-11 18,-4',
  ],
  [
    'manta ray',
    'Mantas have the largest brain of any fish.',
    '26,0 14,-5 3,-20 -8,-26 -10,-7 -20,-1 -42,3 -20,3 -10,8 -8,26 3,20 14,6',
  ],
  [
    'octopus',
    'An octopus has three hearts, and most of its nerve cells are in its arms.',
    '22,-4 17,-15 6,-17 -1,-7 -14,-14 -8,-4 -25,-7 -10,2 -28,5 -9,8 -20,16 2,9 15,6',
  ],
  [
    'seahorse',
    'Seahorses hold on with their tails so the current can’t carry them off.',
    '22,-19 12,-16 11,-6 13,3 7,13 3,21 9,25 4,29 -3,24 -1,14 -6,6 -13,1 -5,-4 -2,-14 2,-23 10,-25',
  ],
  [
    'jellyfish',
    'Jellyfish have been drifting through the sea for more than 500 million years.',
    '15,-5 9,-17 -3,-21 -14,-16 -19,-5 -11,-3 -14,11 -9,23 -6,0 -3,14 1,27 3,0 8,13 9,-2',
  ],
  [
    'otter',
    'Sea otters sometimes hold paws while they sleep, so they don’t drift apart.',
    '31,-5 25,-10 16,-6 0,-9 -14,-5 -36,-1 -16,3 -20,11 -9,4 6,5 9,13 14,4 25,1',
  ],
  [
    'narwhal',
    'A narwhal’s tusk is really a tooth that grows in a spiral.',
    '48,-10 28,-3 20,-10 4,-13 -14,-6 -27,-13 -23,-2 -31,6 -14,4 0,9 4,17 10,8 24,5',
  ],
  [
    'river dragon',
    'Nobody has any facts about this one. It came because you did.',
    '40,-7 31,-12 25,-21 23,-10 12,-4 0,-10 -12,-3 -24,-9 -36,-3 -48,-9 -38,4 -24,-2 -12,5 0,-3 12,5 26,-1 34,-2',
  ],
  [
    'fox',
    'A fox can hear a mouse moving under the snow.',
    '40,-6 34,-12 33,-20 27,-14 22,-12 10,-8 -8,-9 -20,-7 -34,-16 -48,-12 -38,-4 -22,0 -24,14 -19,15 -14,2 4,2 8,16 13,16 14,1 24,-3 34,-2',
  ],
  [
    'hare',
    'A hare sleeps in a small hollow in the grass, called a form.',
    '28,-10 24,-17 8,-32 14,-17 2,-22 14,-10 4,-6 -12,-10 -24,-2 -30,0 -27,6 -22,14 -4,14 -8,8 8,8 12,15 18,15 16,2 24,-4',
  ],
  [
    'elephant',
    'Elephants can hear each other’s low rumbles from kilometres away.',
    '36,12 40,10 36,-2 32,-14 22,-20 12,-18 -6,-20 -24,-16 -30,-4 -34,6 -28,0 -27,18 -18,18 -16,4 4,4 5,18 14,18 15,2 24,2 30,0 32,8',
  ],
  [
    'crane',
    'Fold a thousand paper cranes, the old Japanese story goes, and you get a wish.',
    '48,-4 30,-8 18,-4 8,-8 2,-28 -12,-34 -6,-14 -8,-5 -24,-2 -48,6 -24,3 -6,5 4,16 14,14 10,4 20,0 31,-5',
  ],
].map(([n, f, o]) => ({ n, f, o: o.split(' ').map((q) => q.split(',').map(Number)) }));
const YR = () => {
  const y = now().slice(0, 4);
  return y < '2027' ? '2027' : y;
};
const TURN = [6, 9, 2, 10, 1, 11, 5, 0, 4, 7, 3, 8],
  secret = (m) =>
    m === '2026-12' ? 12 : TURN[(+m.slice(5) - 1 + (+m.slice(0, 4) - 2027) * 5 + 60) % 12];
const the = (n) => (/^[aeiou]/.test(n) ? 'an ' : 'a ') + n;
function shape(m) {
  const ds = mdays(m),
    p = ZOO[secret(m)].o.map((q) => [...q]);
  while (p.length < ds.length) {
    let b = 0,
      l = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[(i + 1) % p.length],
        d = Math.hypot(p[i][0] - q[0], p[i][1] - q[1]);
      if (d > l) {
        l = d;
        b = i;
      }
    }
    const q = p[(b + 1) % p.length];
    p.splice(b + 1, 0, [(p[b][0] + q[0]) / 2, (p[b][1] + q[1]) / 2]);
  }
  const x = p.map((q) => q[0]),
    y = p.map((q) => q[1]),
    a = Math.min(...x),
    b = Math.max(...x),
    c = Math.min(...y),
    d = Math.max(...y),
    k = Math.min(142 / (b - a), 104 / (d - c)),
    o = ds.map((_, i) => i).sort((i, j) => hash(m + 's' + i) - hash(m + 's' + j)),
    P = p.map((q) => [100 + (q[0] - (a + b) / 2) * k, 100 + (q[1] - (c + d) / 2) * k]);
  return { P, of: o, ds };
}
function plate(m, open, anim) {
  const { P, of, ds } = shape(m);
  let g = '';
  for (let i = 0; i < 26; i++) {
    const a = hash('pa' + m + i) * 6.3,
      r = Math.sqrt(hash('pb' + m + i)) * 88;
    g += `<circle cx="${(100 + Math.cos(a) * r).toFixed(1)}" cy="${(100 + Math.sin(a) * r).toFixed(1)}" r=".7" fill="#7fa39f"/>`;
  }
  if (open)
    g += `<path ${anim ? 'class="draw"' : ''} pathLength="1" d="M${P.map((q) => q.map((v) => v.toFixed(1)).join(' ')).join('L')}Z" fill="#f4cc8d" fill-opacity=".07" stroke="#f4dcb0" stroke-opacity=".75" stroke-width="1"/>`;
  ds.forEach((k, i) => {
    const q = P[of[i]],
      s = state(k);
    if (s === 'blank' && !open) return;
    const lit = s === 'lit',
      x = q[0].toFixed(1),
      y = q[1].toFixed(1);
    if (lit) g += `<circle cx="${x}" cy="${y}" r="6.500" fill="#f4cc8d" opacity=".2"/>`;
    g += `<circle cx="${x}" cy="${y}" r="${lit ? 2.6 : 1.5}" fill="${lit ? '#fff3d2' : '#9dbab4'}"/>`;
  });
  return `<svg class="plate" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="96" fill="none" stroke="#31565d"/>${g}</svg>`;
}
