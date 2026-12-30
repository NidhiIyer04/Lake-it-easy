// The eight buildings. Each returns the walls and roofs, the windows, and any parts that turn.
import { Color } from 'three';
import { ball, box, cone, cyl, dome, join, mixed, part, puff, ring, rnd } from './kit.js';

const CREAM = '#fff0dc',
  STONE = '#cbb7c4',
  WOOD = '#8b5a4f',
  DARK = '#4a2f4d',
  LEAF = '#6fa77a';
const PI = Math.PI;

// a round roof in overlapping rows of tiles
const tiles = (c, r, h, y, n = 5, x = 0, z = 0) =>
  Array.from({ length: n }, (_, i) => {
    const a = 1 - i / n,
      b = 1 - (i + 1) / n;
    return part(
      cyl(r * b + 0.01, r * a + 0.035, h / n, 22),
      mixed(c, i % 2 ? '#ffffff' : DARK, i % 2 ? 0.1 : 0.08),
      [x, y + ((i + 0.5) * h) / n, z],
    );
  });
const bush = (x, z, r, c, i = 1) =>
  part(puff(r, i), [mixed(c, DARK, 0.4), mixed(c, '#ffffff', 0.2)], [x, r * 0.75 + 0.1, z]);

const arch = (x, y, z, w = 0.2, h = 0.32, turn = 0) => [
  part(box(w, h, 0.05), '#fff', [x, y, z], [0, turn, 0]),
  part(cyl(w / 2, w / 2, 0.05, 10), '#fff', [x, y + h / 2, z], [PI / 2, 0, turn]),
];
const door = (x, z, c = WOOD, h = 0.42) => [
  part(box(0.3, h, 0.06), c, [x, h / 2 + 0.1, z]),
  part(cyl(0.15, 0.15, 0.06, 10), c, [x, h + 0.1, z], [PI / 2, 0, 0]),
];
const plinth = (r = 0.95) => part(cyl(r, r * 1.05, 0.12, 18), STONE, [0, 0.06, 0]);
// windows all the way round a tower
const around = (n, r, y, w, h, from = 0) =>
  Array.from({ length: n }, (_, i) => {
    const a = from + (i / n) * PI * 2;
    return arch(Math.sin(a) * r, y, Math.cos(a) * r, w, h, a);
  });

const water = (c) => ({
  body: [
    plinth(0.9),
    ...[-0.5, 0.5].flatMap((x) =>
      [-0.5, 0.5].map((z) => part(cyl(0.06, 0.08, 0.8, 6), WOOD, [x, 0.5, z])),
    ),
    part(box(1.25, 0.07, 0.07), WOOD, [0, 0.55, 0.5]),
    part(box(1.25, 0.07, 0.07), WOOD, [0, 0.55, -0.5]),
    part(cyl(0.86, 0.86, 0.1, 20), mixed(c, DARK, 0.35), [0, 0.94, 0]),
    part(ring(0.8, 0.045, 24), mixed(c, DARK, 0.35), [0, 2.04, 0], [PI / 2, 0, 0]),
    ...tiles(c, 0.96, 0.54, 2.05),
    part(ball(0.09), CREAM, [0, 2.6, 0]),
  ],
  win: [],
  tank: { r: 0.76, y: 1, h: 1.02 },
  top: 2.7,
});

const study = (c) => ({
  body: [
    plinth(),
    part(cyl(0.64, 0.76, 1.35, 16), CREAM, [0, 0.75, 0]),
    part(cyl(0.78, 0.78, 0.12, 18), mixed(c, DARK, 0.25), [0, 1.46, 0]),
    ...door(0, 0.74),
    part(box(0.5, 0.5, 0.5), CREAM, [0.78, 0.36, 0.1]),
    ...tiles(c, 0.4, 0.36, 0.6, 3, 0.78, 0.1),
  ],
  win: [...around(5, 0.71, 1.02, 0.17, 0.24, 0.63), arch(0.78, 0.36, 0.36, 0.14, 0.16)],
  turns: [
    {
      parts: [
        part(dome(0.72, 18, 8), c, [0, 0, 0]),
        part(box(0.2, 0.62, 0.5), DARK, [0, 0.42, 0.42], [-0.75, 0, 0]),
        part(cyl(0.12, 0.09, 1, 12), CREAM, [0, 0.58, 0.5], [0.86, 0, 0]),
        part(cyl(0.15, 0.15, 0.12, 12), mixed(c, DARK, 0.3), [0, 0.88, 0.85], [0.86, 0, 0]),
      ],
      at: [0, 1.52, 0],
      sway: 0.55,
    },
  ],
  top: 2.6,
});

const move = (c) => ({
  body: [
    plinth(),
    part(cyl(0.42, 0.78, 1.85, 8), CREAM, [0, 1, 0]),
    part(cyl(0.62, 0.62, 0.08, 8), WOOD, [0, 0.95, 0]),
    ...tiles(c, 0.54, 0.62, 1.9, 4),
    ...door(0, 0.74),
    part(cyl(0.05, 0.05, 0.5, 6), DARK, [0, 1.7, 0.5], [PI / 2, 0, 0]),
  ],
  win: [
    arch(0, 1.3, 0.58, 0.18, 0.24),
    arch(0.42, 0.62, 0.55, 0.15, 0.2, 0.7),
    arch(-0.42, 0.62, 0.55, 0.15, 0.2, -0.7),
  ],
  turns: [
    {
      parts: [0, 1, 2, 3]
        .flatMap((i) => {
          const a = (i * PI) / 2,
            s = Math.sin(a),
            k = Math.cos(a);
          return [
            part(box(0.05, 0.9, 0.04), WOOD, [s * 0.45, k * 0.45, 0], [0, 0, -a]),
            part(
              box(0.25, 0.68, 0.03),
              CREAM,
              [s * 0.54 + k * 0.15, k * 0.54 - s * 0.15, 0.02],
              [0, 0, -a],
            ),
          ];
        })
        .concat(part(ball(0.1), c, [0, 0, 0.05])),
      at: [0, 1.7, 0.76],
      spin: [0, 0, 0.5],
    },
  ],
  top: 2.6,
});

const read = (c) => ({
  body: [
    plinth(),
    part(box(1.5, 0.44, 1.1), mixed(c, '#b5476a', 0.7), [0, 0.34, 0], [0, 0.05, 0]),
    part(box(1.4, 0.3, 1.12), CREAM, [0.08, 0.34, 0.03], [0, 0.05, 0]),
    part(box(1.3, 0.4, 1.02), mixed(c, '#3f8f9b', 0.75), [0.05, 0.76, 0], [0, -0.09, 0]),
    part(box(1.2, 0.27, 1.04), CREAM, [0.12, 0.76, 0.03], [0, -0.09, 0]),
    part(box(1.14, 0.38, 0.94), c, [-0.04, 1.15, 0], [0, 0.07, 0]),
    part(box(1.05, 0.25, 0.96), CREAM, [0.03, 1.15, 0.03], [0, 0.07, 0]),
    // an open book for a roof
    part(box(0.86, 0.07, 1.15), c, [-0.4, 1.56, 0], [0, 0, -0.42]),
    part(box(0.86, 0.07, 1.15), c, [0.4, 1.56, 0], [0, 0, 0.42]),
    part(box(0.78, 0.09, 1.05), CREAM, [-0.37, 1.64, 0], [0, 0, -0.42]),
    part(box(0.78, 0.09, 1.05), CREAM, [0.37, 1.64, 0], [0, 0, 0.42]),
    ...door(0, 0.6, DARK, 0.36),
  ],
  win: [
    arch(-0.45, 0.74, 0.56, 0.17, 0.14),
    arch(0.5, 0.74, 0.56, 0.17, 0.14),
    arch(0, 1.14, 0.53, 0.2, 0.14),
  ],
  top: 2.05,
});

const care = (c) => ({
  body: [
    plinth(),
    part(cyl(0.8, 0.84, 0.28, 16), CREAM, [0, 0.26, 0]),
    ...Array.from({ length: 8 }, (_, i) =>
      part(ring(0.8, 0.028, 14, PI / 2), mixed(c, CREAM, 0.35), [0, 0.7, 0], [0, (i * PI) / 4, 0]),
    ),
    part(ring(0.8, 0.032, 26), mixed(c, CREAM, 0.35), [0, 0.7, 0], [PI / 2, 0, 0]),
    ...Array.from({ length: 8 }, (_, i) =>
      part(cyl(0.028, 0.028, 0.34, 5), mixed(c, CREAM, 0.35), [
        Math.cos((i * PI) / 4) * 0.8,
        0.54,
        Math.sin((i * PI) / 4) * 0.8,
      ]),
    ),
    part(cone(0.13, 0.3, 8), c, [0, 1.62, 0]),
    part(cyl(0.05, 0.07, 0.5, 6), WOOD, [0, 0.6, 0]),
    part(puff(0.36, 1), LEAF, [0, 0.98, 0]),
    part(puff(0.22, 2), c, [-0.4, 0.55, 0.25]),
    part(puff(0.2, 3), '#f08fa3', [0.4, 0.53, 0.28]),
    part(puff(0.17, 4), '#f7c873', [0.05, 0.5, 0.52]),
    part(puff(0.2, 5), LEAF, [0.3, 0.6, -0.35]),
  ],
  win: [],
  glass: { r: 0.79, y: 0.7 },
  top: 1.85,
});

const make = (c) => ({
  body: [
    plinth(),
    part(box(1.5, 0.95, 1), CREAM, [0, 0.58, 0]),
    ...[-0.5, 0, 0.5].flatMap((x) => [
      part(box(0.06, 0.42, 1.04), c, [x + 0.22, 1.24, 0]),
      part(box(0.6, 0.06, 1.04), c, [x - 0.01, 1.24, 0], [0, 0, 0.76]),
      part(box(0.44, 0.2, 0.96), CREAM, [x + 0.02, 1.08, 0]),
    ]),
    part(cyl(0.12, 0.15, 1.3, 10), mixed(c, DARK, 0.3), [-0.56, 1.35, -0.28]),
    part(cyl(0.17, 0.17, 0.1, 10), CREAM, [-0.56, 2, -0.28]),
    ...door(0.45, 0.52),
  ],
  win: [arch(-0.05, 0.6, 0.52, 0.2, 0.26), arch(0.79, 0.6, 0.1, 0.2, 0.26, PI / 2)],
  turns: [
    {
      parts: [
        part(cyl(0.24, 0.24, 0.07, 16), mixed(c, DARK, 0.25), [0, 0, 0], [PI / 2, 0, 0]),
        ...Array.from({ length: 8 }, (_, i) =>
          part(box(0.09, 0.62, 0.06), mixed(c, DARK, 0.25), [0, 0, 0], [0, 0, (i * PI) / 8]),
        ).slice(0, 4),
        part(cyl(0.09, 0.09, 0.1, 10), CREAM, [0, 0, 0.01], [PI / 2, 0, 0]),
      ],
      at: [-0.47, 0.62, 0.54],
      spin: [0, 0, 0.6],
    },
  ],
  smoke: [-0.56, 2.1, -0.28],
  top: 2.2,
});

const quiet = (c) => ({
  body: [
    plinth(),
    part(ball(0.8, 3), c, [0, 0.82, 0], [0, 0, 0], [1, 0.9, 1]),
    part(cyl(0.44, 0.5, 0.1, 16), CREAM, [0, 1.48, 0]),
    part(dome(0.45, 16, 6), mixed(c, DARK, 0.18), [0, 1.52, 0], [0, 0, 0], [1, 0.6, 1]),
    part(ball(0.11, 2), CREAM, [0, 1.87, 0]),
    part(ring(0.36, 0.085, 16, PI), CREAM, [0.68, 0.86, 0], [0, 0, -PI / 2]),
    part(cyl(0.09, 0.19, 0.78, 10), c, [-0.92, 0.96, 0], [0, 0, 0.8]),
    ...door(0, 0.78, CREAM),
  ],
  win: [arch(-0.42, 0.92, 0.66, 0.18, 0.2, -0.55), arch(0.42, 0.92, 0.66, 0.18, 0.2, 0.55)],
  smoke: [-1.2, 1.35, 0],
  top: 2.05,
});

const people = (c) => ({
  body: [
    plinth(),
    part(box(1.35, 1.5, 0.95), CREAM, [0, 0.86, 0]),
    part(box(1.5, 0.12, 1.1), mixed(c, DARK, 0.25), [0, 1.66, 0]),
    part(box(1.2, 0.34, 0.8), c, [0, 1.88, 0]),
    part(box(1.3, 0.08, 0.9), mixed(c, DARK, 0.25), [0, 2.07, 0]),
    ...Array.from({ length: 7 }, (_, i) =>
      part(box(0.2, 0.05, 0.5), i % 2 ? CREAM : c, [-0.6 + i * 0.2, 0.92, 0.66], [0.5, 0, 0]),
    ),
    ...door(0.36, 0.49),
    ...[-0.75, 0.82].flatMap((x) => [
      part(cyl(0.16, 0.16, 0.04, 10), CREAM, [x, 0.36, 0.72]),
      part(cyl(0.02, 0.02, 0.3, 5), DARK, [x, 0.2, 0.72]),
    ]),
  ],
  win: [
    part(box(0.6, 0.36, 0.05), '#fff', [-0.28, 0.5, 0.48]),
    arch(-0.4, 1.28, 0.48, 0.17, 0.2),
    arch(0, 1.28, 0.48, 0.17, 0.2),
    arch(0.4, 1.28, 0.48, 0.17, 0.2),
  ],
  top: 2.25,
});

const PLANS = [water, study, move, read, care, make, quiet, people];
// walls get darker near the ground and under the eaves, the way corners do
const shade = (g) => {
  const p = g.attributes.position,
    c = g.attributes.color;
  for (let i = 0; i < p.count; i++) {
    const k = 0.74 + 0.26 * Math.min(1, Math.max(0, p.getY(i) - 0.05) / 0.7);
    c.setXYZ(i, c.getX(i) * (0.9 * k + 0.1), c.getY(i) * k, c.getZ(i) * (0.94 * k + 0.06));
  }
  return g;
};
// a wooden frame a little larger than the window, set a little further in
const frame = (pane) => {
  const g = pane.clone(),
    c = new Color('#9a6a66');
  g.computeBoundingBox();
  const { min, max } = g.boundingBox,
    x = (min.x + max.x) / 2,
    y = (min.y + max.y) / 2,
    z = (min.z + max.z) / 2,
    far = Math.hypot(x, z) || 1;
  g.translate(-x, -y, -z);
  g.scale(1.32, 1.24, 1.05);
  g.translate(x - (x / far) * 0.022, y, z - (z / far) * 0.022);
  for (let i = 0; i < g.attributes.color.count; i++) g.attributes.color.setXYZ(i, c.r, c.g, c.b);
  return g;
};
export function plan(kind, c) {
  const p = PLANS[kind % PLANS.length](c),
    panes = p.win.map((w) => (Array.isArray(w) ? join(w) : w)),
    green = Array.from({ length: 5 }, (_, i) => {
      const a = [2.5, 2.9, 0.35, -0.1, 3.5][i];
      return bush(
        Math.cos(a) * 0.95,
        Math.sin(a) * 0.8,
        0.13 + rnd(i + kind) * 0.08,
        LEAF,
        i + kind,
      );
    });
  return {
    ...p,
    body: shade(join([...p.body, ...panes.map(frame), ...green])),
    win: panes.length ? join(panes) : null,
    turns: (p.turns || []).map((t) => ({ ...t, geometry: join(t.parts) })),
  };
}
