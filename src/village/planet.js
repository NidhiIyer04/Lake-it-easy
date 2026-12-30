// A small planet for the garden. A path winds from pole to pole, one step for each day of the year,
// and whatever grew that day stands beside it.
import {
  AdditiveBlending,
  CanvasTexture,
  Color,
  DirectionalLight,
  Group,
  HemisphereLight,
  IcosahedronGeometry,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Quaternion,
  Scene,
  SRGBColorSpace,
  Sprite,
  SpriteMaterial,
  Vector3,
  WebGLRenderer,
  BufferAttribute,
} from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { ball, box, cone, cyl, join, mixed, part, puff, rnd } from './kit.js';
import { plan } from './buildings.js';
import { clay, mood } from './paint.js';

const R = 3,
  TURNS = 7,
  UP = new Vector3(0, 1, 0);
const LIGHT = {
  night: ['#d6dcff', 2.7, '#a9b1ff', '#5a5488', 2.3, '#b9c2ff', 0.45],
  dusk: ['#ffdcbc', 2.8, '#d3c4ff', '#8f7396', 2.2, '#ffd2ab', 0.5],
  dawn: ['#fff0da', 2.5, '#e6ebff', '#b3a5bd', 1.9, '#fff0e2', 0.4],
  day: ['#fff6e2', 2.7, '#e4f4ff', '#a9b3a4', 1.9, '#fffdf0', 0.3],
};
// the ground changes with the seasons along the path, January at the top
const GROUND =
  '#a9c9cc #b9d3b4 #a6d58f #98d083 #8fca74 #7cc282 #66b893 #66b893 #7fbf83 #b9bd72 #c8b672 #b3ccd2'.split(
    ' ',
  );
const TREES =
  '#dbe7ee #cfe0d2 #f8bdd0 #f5a9c0 #7dbd74 #6fb873 #4b9d83 #58a888 #8fb765 #eca25c #dc7354 #dbe7ee'.split(
    ' ',
  );

// where a day stands, as a direction from the middle of the planet
const along = (t) => {
  const y = 1 - 2 * (0.045 + 0.91 * t),
    r = Math.sqrt(1 - y * y),
    a = t * TURNS * Math.PI * 2;
  return new Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
};

export function openPlanet(canvas, picked) {
  const gl = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  gl.outputColorSpace = SRGBColorSpace;
  const scene = new Scene(),
    cam = new PerspectiveCamera(28, 1, 1, 60),
    sun = new DirectionalLight('#fff', 2),
    fill = new HemisphereLight('#fff', '#888', 1.6),
    globe = new Group(),
    sky = new Group(),
    skin = clay(),
    warm = clay();
  scene.add(sun, fill, globe, sky);
  sun.position.set(-6, 9, 9);

  const dot = document.createElement('canvas');
  dot.width = dot.height = 64;
  const g2 = dot.getContext('2d'),
    grd = g2.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, '#ffffffff');
  grd.addColorStop(0.3, '#ffffff77');
  grd.addColorStop(1, '#ffffff00');
  g2.fillStyle = grd;
  g2.fillRect(0, 0, 64, 64);
  const soft = new CanvasTexture(dot),
    glow = (c, s, o) => {
      const q = new Sprite(
        new SpriteMaterial({
          map: soft,
          color: c,
          transparent: true,
          opacity: o,
          depthWrite: false,
          blending: AdditiveBlending,
        }),
      );
      q.scale.setScalar(s);
      return q;
    };

  // ---- what can grow, each standing at the origin and pointing up
  const petals = (n, r, w, l, y, tilt = 0.35) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      return part(
        ball(1, 1),
        '#fff',
        [Math.cos(a) * r, y, Math.sin(a) * r],
        [0, -a, tilt],
        [l, w * 0.45, w],
      );
    });
  const heartPart = [
    part(ball(0.052, 2), '#fff', [-0.036, 0.3, 0]),
    part(ball(0.052, 2), '#fff', [0.036, 0.3, 0]),
    part(cone(0.088, 0.13, 14), '#fff', [0, 0.225, 0], [Math.PI, 0, 0], [1, 1, 0.6]),
  ];
  const SHAPES = {
    stem: join([
      part(cyl(0.011, 0.014, 0.24, 5), '#5fa877', [0, 0.12, 0]),
      part(ball(0.05, 1), '#74bd86', [0.045, 0.07, 0], [0, 0, 0.6], [1, 0.3, 0.6]),
      part(ball(0.05, 1), '#5fa877', [-0.045, 0.1, 0], [0, 0, -0.6], [1, 0.3, 0.6]),
    ]),
    daisy: join(petals(6, 0.058, 0.036, 0.05, 0.25)),
    tulip: join([
      ...petals(5, 0.026, 0.036, 0.06, 0.27, 1.25),
      part(ball(0.036, 1), '#fff', [0, 0.25, 0]),
    ]),
    pompom: join([
      ...petals(8, 0.045, 0.032, 0.036, 0.24, 0.3),
      ...petals(6, 0.025, 0.03, 0.034, 0.27, 0.8),
    ]),
    eye: join([part(ball(0.03, 1), '#fff1bd', [0, 0.268, 0], [0, 0, 0], [1, 0.6, 1])]),
    heart: join(heartPart),
    rest: join([
      part(cyl(0.028, 0.036, 0.1, 9), '#fff0dc', [0, 0.05, 0]),
      part(ball(0.085, 2), '#e2697d', [0, 0.1, 0], [0, 0, 0], [1, 0.62, 1]),
      part(ball(0.017, 1), '#fff0dc', [0.04, 0.143, 0.03]),
      part(ball(0.014, 1), '#fff0dc', [-0.04, 0.142, 0.02]),
      part(ball(0.013, 1), '#fff0dc', [0, 0.148, -0.04]),
    ]),
    grass: join(
      [-0.5, 0, 0.5].map((a, i) =>
        part(cone(0.014, 0.11, 4), '#7dbb82', [a * 0.05, 0.05, i % 2 ? 0.02 : 0], [0, 0, -a * 0.7]),
      ),
    ),
    tent: join([
      part(cone(0.13, 0.17, 6), '#fff', [0, 0.085, 0]),
      part(cone(0.045, 0.1, 3), '#4a2f4d', [0, 0.05, 0.085], [-0.35, 0, 0]),
      part(ball(0.014, 1), '#fff0dc', [0, 0.18, 0]),
    ]),
  };
  const m4 = new Matrix4(),
    q4 = new Quaternion(),
    spin = new Quaternion(),
    colour = new Color(),
    v = new Vector3();
  const stand = (n, h, yaw, s) => {
    q4.setFromUnitVectors(UP, n).multiply(spin.setFromAxisAngle(UP, yaw));
    return m4.compose(
      v.copy(n).multiplyScalar(h),
      q4,
      new Vector3(...(Array.isArray(s) ? s : [s, s, s])),
    );
  };
  const beside = (i, N, off) => {
    // a step to one side of the path
    const a = along((i + 0.5) / N),
      b = along((i + 0.9) / N),
      side = b.clone().sub(a).cross(a).normalize();
    return a.addScaledVector(side, off / R).normalize();
  };

  let S = null,
    W = 1,
    H = 1,
    cat = null,
    moon = null,
    clouds = [],
    here = [],
    turn = new Quaternion(),
    aim = null,
    vx = 0.0016,
    vy = 0,
    drag = null,
    ring = null;

  function build() {
    for (const o of [...globe.children, ...sky.children]) {
      o.parent.remove(o);
      o.traverse((c) => {
        c.dispose?.();
        if (c.geometry && !Object.values(SHAPES).includes(c.geometry)) c.geometry.dispose();
      });
    }
    clouds = [];
    const D = S.days,
      N = D.length,
      L = LIGHT[S.sky];
    sun.color.set(L[0]);
    sun.intensity = L[1];
    fill.color.set(L[2]);
    fill.groundColor.set(L[3]);
    fill.intensity = L[4];
    mood.rim.value.set(L[5]);
    mood.rimPower.value = L[6];
    // ---- the ground, coloured by the month that is nearest, with the path worn into it
    const land = mergeVertices(
        new IcosahedronGeometry(R, 62).deleteAttribute('uv').deleteAttribute('normal'),
      ),
      p = land.attributes.position,
      c = new Float32Array(p.count * 3),
      worn = new Color('#f3dfc0'),
      tone = new Color();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).normalize();
      const t = Math.min(1, Math.max(0, ((1 - v.y) / 2 - 0.045) / 0.91)),
        a = (Math.atan2(v.z, v.x) / (Math.PI * 2) + 1) % 1,
        k = Math.min(TURNS - 1, Math.max(0, Math.round(t * TURNS - a))),
        near = (k + a) / TURNS,
        off = Math.acos(Math.min(1, Math.max(-1, along(near).dot(v)))) * R,
        month = Math.min(11.99, Math.max(0, t * 12 + Math.sin(v.x * 5 + v.z * 4) * 0.35)),
        lump = Math.sin(v.x * 7 + 1) * Math.sin(v.y * 6 + 2) * Math.sin(v.z * 7);
      tone
        .set(GROUND[Math.floor(month)])
        .lerp(colour.set(GROUND[Math.min(11, Math.floor(month) + 1)]), (month % 1) ** 2);
      tone.multiplyScalar(
        1 + lump * 0.13 + Math.sin(v.x * 17 + v.y * 9) * Math.sin(v.z * 15) * 0.05,
      );
      const path = 1 - Math.min(1, Math.max(0, (off - 0.055) / 0.06));
      tone.lerp(worn, path * 0.9);
      c.set([tone.r, tone.g, tone.b], i * 3);
      v.multiplyScalar(R * (1 + lump * 0.014) - path * 0.012);
      p.setXYZ(i, v.x, v.y, v.z);
    }
    land.setAttribute('color', new BufferAttribute(c, 3));
    land.computeVertexNormals();
    globe.add(new Mesh(land, skin));

    // ---- one thing for each day
    here = D.map((d, i) => ({ ...d, n: beside(i, N, (i % 2 ? 1 : -1) * (0.17 + rnd(i) * 0.1)) }));
    const put = (shape, list, size, paint) => {
      if (!list.length) return;
      const m = new InstancedMesh(SHAPES[shape], paint ? skin : warm, list.length);
      list.forEach((d, i) => {
        m.setMatrixAt(i, stand(d.n, R - 0.012, rnd(d.i) * 6, size(d)));
        if (paint) m.setColorAt(i, colour.set(paint(d)));
      });
      m.instanceMatrix.needsUpdate = true;
      m.frustumCulled = false;
      globe.add(m);
    };
    here.forEach((d, i) => (d.i = i));
    const of = (k) => here.filter((d) => d.kind === k),
      lit = of('lit'),
      tall = (d) => 1.2 + d.much * 0.85;
    const plain = lit.filter((d) => !d.heart);
    put(
      'stem',
      here.filter((d) => d.kind === 'lit' || d.heart),
      tall,
    );
    ['daisy', 'tulip', 'pompom'].forEach((s, j) =>
      put(
        s,
        plain.filter((d) => d.shape === j),
        tall,
        (d) => d.hue,
      ),
    );
    put(
      'eye',
      plain.filter((d) => d.shape !== 1),
      tall,
    );
    put(
      'heart',
      here.filter((d) => d.heart),
      (d) => tall(d) * 1.25,
      () => '#f0566f',
    );
    put(
      'rest',
      of('rest').filter((d) => !d.heart),
      () => 1.25,
    );
    put(
      'grass',
      of('blank').filter((d) => !d.heart),
      (d) => 0.8 + rnd(d.i) * 0.5,
    );
    put(
      'tent',
      here
        .filter((d) => d.tent)
        .map((d) => ({ ...d, n: beside(d.i, N, (d.i % 2 ? -1 : 1) * 0.24) })),
      () => 1.2,
      (d) => d.tent,
    );

    // ---- wild grass and small flowers everywhere, so even the first of January is green
    const wild = Array.from({ length: 260 }, (_, i) => ({
      i: i + 900,
      n: beside(Math.floor(((i + 0.5) / 260) * N), N, (rnd(i * 3) - 0.5) * 1.25),
    }));
    put('grass', wild, (d) => 0.7 + rnd(d.i) * 0.6);
    put(
      'eye',
      wild.filter((d) => rnd(d.i * 7) > 0.7),
      () => 0.5,
    );
    // ---- trees and stones between the turns of the path, more where more days were kept
    const deco = [];
    for (let i = 0; i < 150; i++) {
      const at = (i + 0.5) / 150,
        k = Math.floor(at * N),
        n = beside(k, N, (i % 2 ? 1 : -1) * (0.42 + rnd(i) * 0.3)),
        mo = Math.min(11, Math.floor(at * 12)),
        week = here.slice(Math.max(0, k - 3), k + 4),
        kept = week.filter((d) => d.kind === 'lit' || d.kind === 'rest').length,
        s = 0.4 + kept * 0.045 + rnd(i + 5) * 0.12,
        q = [];
      if (i % 7 === 3)
        q.push(
          part(
            puff(0.13, i),
            [mixed('#8f8aa8', '#4a4568', 0.3), '#cfc8d6'],
            [0, 0.04, 0],
            [i, i, 0],
            [1.2, 0.7, 1],
          ),
        );
      else if (i % 3 === 0)
        for (let j = 0; j < 3; j++)
          q.push(
            part(
              cone(0.26 - j * 0.065, 0.34, 10),
              [mixed('#2f6a68', TREES[mo], 0.12), mixed('#6fae92', TREES[mo], 0.35)],
              [0, 0.32 + j * 0.19, 0],
            ),
          );
      else
        q.push(
          part(
            puff(0.25, i),
            [mixed(TREES[mo], '#4a2f6d', 0.3), mixed(TREES[mo], '#ffffff', 0.15)],
            [0, 0.52, 0],
          ),
          part(
            puff(0.17, i + 2),
            [mixed(TREES[mo], '#4a2f6d', 0.25), mixed(TREES[mo], '#ffffff', 0.2)],
            [0.17, 0.44, 0.06],
          ),
        );
      if (i % 7 !== 3) q.push(part(cyl(0.035, 0.05, 0.32, 6), '#7a5058', [0, 0.14, 0]));
      const one = join(q);
      one.applyMatrix4(stand(n, R - 0.02, rnd(i) * 6, s * 1.25));
      deco.push(one);
    }
    // a lamp where each month begins, lit if anything was kept in it
    for (let mo = 0; mo < 12; mo++) {
      const k = here.findIndex((d) => +d.k.slice(5, 7) === mo + 1),
        n = beside(k, N, 0),
        on = here.some((d) => +d.k.slice(5, 7) === mo + 1 && d.kind === 'lit'),
        q = join([
          part(cyl(0.012, 0.018, 0.3, 6), '#5b3f63', [0, 0.15, 0]),
          part(ball(0.042, 2), on ? '#ffe2a0' : '#8a83a8', [0, 0.33, 0]),
        ]);
      q.applyMatrix4(stand(n, R - 0.01, 0, 1.15));
      deco.push(q);
      if (on) {
        const s = glow('#ffbe6b', 0.62, S.sky === 'day' || S.sky === 'dawn' ? 0.35 : 0.8);
        s.position.copy(n).multiplyScalar(R + 0.37);
        globe.add(s);
      }
    }
    globe.add(new Mesh(join(deco), skin));
    // the observatory from the lake sits at the very top, where the year starts
    const home = plan(1, '#8d86dc'),
      top = new Group();
    top.add(
      new Mesh(home.body, warm),
      new Mesh(home.win, new MeshBasicMaterial({ color: '#ffd98c' })),
    );
    for (const t of home.turns) {
      const q = new Mesh(t.geometry, warm);
      q.position.set(...t.at);
      top.add(q);
    }
    top.scale.setScalar(0.24);
    top.position.y = R - 0.02;
    globe.add(top);

    // ---- the cat has walked as far as today
    cat = null;
    const today = here.findIndex((d) => d.k === S.today);
    if (today >= 0) {
      cat = new Group();
      cat.add(
        new Mesh(
          join([
            part(ball(0.1, 2), '#e9a06d', [0, 0.1, 0], [0, 0, 0], [0.85, 0.95, 1.25]),
            part(ball(0.078, 2), '#f0b080', [0, 0.2, 0.1]),
            part(cone(0.027, 0.06, 5), '#e9a06d', [-0.042, 0.28, 0.1]),
            part(cone(0.027, 0.06, 5), '#e9a06d', [0.042, 0.28, 0.1]),
            part(ball(0.011, 1), '#3a2340', [-0.03, 0.21, 0.172]),
            part(ball(0.011, 1), '#3a2340', [0.03, 0.21, 0.172]),
            part(cyl(0.018, 0.026, 0.2, 7), '#d98b58', [0, 0.2, -0.13], [-0.5, 0, 0]),
          ]),
          warm,
        ),
      );
      const n = beside(today, N, 0);
      stand(n, R - 0.005, 0, 1.45).decompose(cat.position, cat.quaternion, cat.scale);
      const lamp = glow('#ffd98c', 1.1, 0.4);
      lamp.position.y = 0.15;
      cat.add(lamp);
      globe.add(cat);
    }
    ring = new Mesh(
      join([part(cyl(0.16, 0.16, 0.012, 28), '#fff6dc', [0, 0, 0])]),
      new MeshBasicMaterial({
        color: '#fff2c4',
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      }),
    );
    ring.visible = false;
    globe.add(ring);

    // ---- a moon and a few clouds going round
    moon = new Group();
    moon.add(
      new Mesh(
        part(ball(0.34, 4), (x, y) =>
          Math.sin(x * 19) * Math.sin(y * 17) > 0.45 ? '#e9cf9f' : '#fbe9c2',
        ),
        new MeshBasicMaterial({ vertexColors: true }),
      ),
      glow('#ffe9bd', 1.7, 0.35),
    );
    sky.add(moon);
    for (let i = 0; i < 4; i++) {
      const q = new Group();
      q.add(
        new Mesh(
          join([
            part(puff(0.2, i), '#fff8f2', [0, 0, 0], [0, 0, 0], [1.3, 0.75, 0.9]),
            part(puff(0.15, i + 1), '#fff8f2', [0.23, -0.02, 0]),
            part(puff(0.13, i + 2), '#fff8f2', [-0.23, -0.03, 0.02]),
          ]),
          warm,
        ),
      );
      q.userData = { a: i * 1.7, y: [1.7, -0.6, 0.7, -1.9][i], s: 0.05 + rnd(i) * 0.03 };
      sky.add(q);
      clouds.push(q);
    }
  }

  const look = (n) => {
    // turn the planet so this place faces us, a little above the middle
    const to = new Vector3(0, 0.32, 1).normalize(),
      a = new Quaternion().setFromUnitVectors(n, to),
      north = UP.clone().applyQuaternion(a);
    // and keep the top of the planet up
    const flat = north.sub(to.clone().multiplyScalar(north.dot(to))).normalize(),
      want = UP.clone()
        .sub(to.clone().multiplyScalar(UP.dot(to)))
        .normalize(),
      by = Math.atan2(new Vector3().crossVectors(flat, want).dot(to), flat.dot(want));
    return new Quaternion().setFromAxisAngle(to, by).multiply(a);
  };

  let last = 0;
  function draw(t, still) {
    if (!S) return;
    const dt = still ? 1 : Math.min(0.07, Math.max(0, t - last));
    last = t;
    if (aim) {
      turn.slerp(aim, still ? 1 : 1 - Math.exp(-dt * 3.4));
      if (turn.angleTo(aim) < 0.004) aim = null;
      vx = vy = 0;
    } else if (!drag && !still) {
      const k = dt * 60;
      turn.premultiply(spin.setFromAxisAngle(UP, vx * k));
      turn.premultiply(spin.setFromAxisAngle(new Vector3(1, 0, 0), vy * k));
      vy *= 0.94 ** k;
      vx += ((ring?.visible ? 0 : 0.0016) - vx) * (1 - 0.96 ** k);
    }
    globe.quaternion.copy(turn);
    moon.position.set(
      Math.cos(t * 0.09 + 0.6) * 4.3,
      1.9 + Math.sin(t * 0.07) * 0.5,
      Math.sin(t * 0.09 + 0.6) * 4.3,
    );
    for (const c of clouds) {
      const { a, y, s } = c.userData,
        r = Math.sqrt(3.75 ** 2 - y * y),
        q = a + t * s;
      c.position.set(Math.cos(q) * r, y, Math.sin(q) * r);
      c.lookAt(0, y, 0);
    }
    if (cat) cat.children[0].scale.y = 1 + Math.sin(t * 2.2) * 0.035;
    if (ring.visible) ring.scale.setScalar(1 + Math.sin(t * 3) * 0.08);
    gl.render(scene, cam);
  }

  // ---- spinning and tapping
  canvas.addEventListener('pointerdown', (e) => {
    drag = { x: e.clientX, y: e.clientY, far: 0, id: e.pointerId };
    aim = null;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    drag.far += Math.abs(dx) + Math.abs(dy);
    Object.assign(drag, { x: e.clientX, y: e.clientY });
    vx = (dx / W) * 2.6;
    vy = e.pointerType === 'touch' ? 0 : (dy / H) * 1.8; // a finger moving up or down scrolls the page
    turn.premultiply(spin.setFromAxisAngle(UP, vx));
    turn.premultiply(spin.setFromAxisAngle(new Vector3(1, 0, 0), vy));
    picked.moved?.();
  });
  const drop = (e) => {
    const d = drag;
    drag = null;
    if (e.type !== 'pointerup' || !d || d.far > 9) return;
    const r = canvas.getBoundingClientRect(),
      x = e.clientX - r.left,
      y = e.clientY - r.top;
    let best = null,
      bd = 30;
    for (const q of here) {
      if (q.kind === 'none') continue;
      v.copy(q.n)
        .multiplyScalar(R + 0.18)
        .applyQuaternion(turn);
      if (v.z < 0.4) continue;
      v.project(cam);
      const dist = Math.hypot(((v.x + 1) / 2) * W - x, ((1 - v.y) / 2) * H - y);
      if (dist < bd) [best, bd] = [q, dist];
    }
    if (best) api.focus(best.k);
    picked.day(best?.k || '');
  };
  canvas.addEventListener('pointerup', drop);
  canvas.addEventListener('pointercancel', drop);

  let made = '';
  const api = {
    set(next) {
      S = next;
      const key = JSON.stringify(next);
      if (key === made) return;
      const first = !made || made.slice(0, 40) !== key.slice(0, 40);
      made = key;
      build();
      if (first) {
        const t = here.find((d) => d.k === S.today) || here[0];
        turn.copy(look(t.n));
      }
    },
    size(w, h, ratio) {
      W = w;
      H = h;
      gl.setPixelRatio(ratio);
      gl.setSize(w, h, false);
      cam.aspect = w / h;
      const d = 3.95 / Math.sin((cam.fov * Math.PI) / 360) / Math.min(1, w / h);
      cam.position.set(0, 0.25, d * 0.93);
      cam.lookAt(0, 0.08, 0);
      cam.updateProjectionMatrix();
    },
    draw,
    focus(k) {
      const q = here.find((d) => d.k === k);
      if (!q) return (ring.visible = false);
      aim = look(q.n);
      stand(q.n, R + 0.012, 0, 1).decompose(ring.position, ring.quaternion, ring.scale);
      ring.visible = true;
    },
  };
  return api;
}
window.openPlanet = openPlanet;
