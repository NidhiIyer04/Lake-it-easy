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
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const colour = new Color();

// One coloured shape, moved into place. `c` is a colour or a function of the point.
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
  g.computeVertexNormals();
  const p = g.attributes.position,
    out = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    colour.set(typeof c === 'function' ? c(p.getX(i), p.getY(i), p.getZ(i)) : c);
    out.set([colour.r, colour.g, colour.b], i * 3);
  }
  g.setAttribute('color', new BufferAttribute(out, 3));
  return g;
}
export const join = (parts) => mergeGeometries(parts.flat());

export const box = (w, h, d) => new BoxGeometry(w, h, d);
export const cyl = (top, bottom, h, n = 12) => new CylinderGeometry(top, bottom, h, n);
export const cone = (r, h, n = 10) => new ConeGeometry(r, h, n);
export const ball = (r, detail = 1) => new IcosahedronGeometry(r, detail);
export const dome = (r, w = 16, h = 8) =>
  new SphereGeometry(r, w, h, 0, Math.PI * 2, 0, Math.PI / 2);
export const ring = (r, t, n = 20, arc = Math.PI * 2) => new TorusGeometry(r, t, 6, n, arc);

// The same "random" number for the same seed, so the village looks the same every visit.
export function rnd(seed) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}
export const mixed = (a, b, t) => '#' + new Color(a).lerp(new Color(b), t).getHexString();
