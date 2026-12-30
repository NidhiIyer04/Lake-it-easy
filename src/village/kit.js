// Small helpers for building things out of simple shapes with a colour on every corner.
import {
  BoxGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  Euler,
  IcosahedronGeometry,
  Matrix4,
  Quaternion,
  SphereGeometry,
  TorusGeometry,
  Vector3,
  BufferAttribute,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const colour = new Color(),
  from = new Color(),
  to = new Color();

// One coloured shape, moved into place. `c` is a colour, a pair (bottom, top) or a function of the point.
export function part(geometry, c, at = [0, 0, 0], turn = [0, 0, 0], size = [1, 1, 1]) {
  const g = geometry.index ? geometry.toNonIndexed() : geometry.clone();
  g.deleteAttribute('uv');
  g.applyMatrix4(
    new Matrix4().compose(
      new Vector3(...at),
      new Quaternion().setFromEuler(new Euler(...turn)),
      new Vector3(...(typeof size === 'number' ? [size, size, size] : size)),
    ),
  );
  const p = g.attributes.position,
    out = new Float32Array(p.count * 3);
  const blend = Array.isArray(c);
  let low = 0,
    tall = 1;
  if (blend) {
    g.computeBoundingBox();
    low = g.boundingBox.min.y;
    tall = g.boundingBox.max.y - low;
    from.set(c[0]);
    to.set(c[1]);
  } else if (typeof c === 'string') colour.set(c);
  for (let i = 0; i < p.count; i++) {
    if (blend) colour.lerpColors(from, to, (p.getY(i) - low) / tall);
    else if (typeof c === 'function') colour.set(c(p.getX(i), p.getY(i), p.getZ(i)));
    out.set([colour.r, colour.g, colour.b], i * 3);
  }
  g.setAttribute('color', new BufferAttribute(out, 3));
  return g;
}
export const join = (parts) => mergeGeometries(parts.flat());

// Shapes with few sides keep their hard edges; everything else is smooth.
const crisp = (g) => {
  const q = g.toNonIndexed();
  q.computeVertexNormals();
  return q;
};
export const box = (w, h, d) => {
  const least = Math.min(w, h, d);
  return least < 0.08
    ? new BoxGeometry(w, h, d)
    : new RoundedBoxGeometry(w, h, d, 2, Math.min(0.07, least * 0.3));
};
export const cyl = (top, bottom, h, n = 12) => {
  const g = new CylinderGeometry(top, bottom, h, n);
  return n < 9 && bottom > 0.2 ? crisp(g) : g;
};
export const cone = (r, h, n = 10) => {
  const g = new ConeGeometry(r, h, n);
  return n < 9 ? crisp(g) : g;
};
export const ball = (r, detail = 2) => new IcosahedronGeometry(r, detail);
// a ball of leaves
export const puff = (r, seed = 0) => {
  const g = new IcosahedronGeometry(1, 3),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i),
      k =
        r *
        (1 +
          0.085 * Math.sin(x * 5.1 + seed) * Math.sin(y * 5.7 + seed * 2) +
          0.075 * Math.sin(z * 6.3 + seed * 3 + x * 3));
    p.setXYZ(i, x * k, y * k, z * k);
  }
  return g;
};
export const dome = (r, w = 16, h = 8) =>
  new SphereGeometry(r, w, h, 0, Math.PI * 2, 0, Math.PI / 2);
export const ring = (r, t, n = 20, arc = Math.PI * 2) => new TorusGeometry(r, t, 6, n, arc);

// The same "random" number for the same seed, so the village looks the same every visit.
export function rnd(seed) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}
export const mixed = (a, b, t) => '#' + new Color(a).lerp(new Color(b), t).getHexString();
