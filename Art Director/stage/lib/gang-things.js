// What a wanted man takes in his hands in a fight of his own: a stick of dynamite, a full cask, a sabre, a mallet, a
// whistle. Made in code, one shape and one draw each, no file.
//   thing(kind)            the shape: position, normal, colour (rgb and what it is: 0 as cloth, 0.25 burns by itself)
//   plainThing(kind)       the same with plain colours, for a material of the game's own
//   TIP[kind]              where its fuse burns or its blade ends, in its own metres
//   HOME[name]             what he wears at his hip till he takes it, and where
// Its long side is y (the fuse, the blade, the mallet's head are up), the origin where a hand holds it.
// Virgil, AD, 2026-12-27.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { V, Frame } from './gang-frame.js';

const tube = (r0, r1, len, seg, open = false) => new THREE.CylinderGeometry(r1, r0, len, seg, 1, open), { PI, sin, cos } = Math;
function build(fn) {
  const list = [], k = new THREE.Color(), add = (g, c, burns = 0) => {
    g = g.index ? g.toNonIndexed() : g; g.computeVertexNormals(); const P = g.attributes.position, N = g.attributes.normal, n = P.count, col = new Float32Array(n * 4);
    for (let i = 0; i < n; i += 3) { const m = V(), f = V(N.getX(i), N.getY(i), N.getZ(i)); for (let j = 0; j < 3; j++) m.add(V(P.getX(i + j), P.getY(i + j), P.getZ(i + j)).divideScalar(3)); k.set(typeof c === 'function' ? c(m, f, i / 3) : c); for (let j = 0; j < 3; j++) col.set([k.r, k.g, k.b, burns], (i + j) * 4); }
    for (const a of Object.keys(g.attributes)) if (!['position', 'normal'].includes(a)) g.deleteAttribute(a); g.setAttribute('color', new THREE.BufferAttribute(col, 4)); g.clearGroups(); list.push(g);
  };
  fn(add); const out = mergeGeometries(list, false); out.computeBoundingSphere(); return out;
}
const bent = (pts, r, seg, add, c) => { for (let i = 0; i < pts.length - 1; i++) { const a = V(...pts[i]), b = V(...pts[i + 1]), d = b.clone().sub(a), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); add(tube(r, r, d.length() * 1.06, seg, true).applyQuaternion(q).translate(...a.lerp(b, 0.5).toArray()), typeof c === 'function' ? c(i) : c); } };
/** A flat bar with two edges ground on it, along a line in the y-z plane: rows [y, z of its middle, half its width]. */
function blade(rows, thick, add, c) { const quad = (a, b, d, e, col) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...d, ...d, ...b, ...e], 3)); add(g, col); }; for (let i = 0; i < rows.length - 1; i++) { const [y0, z0, w0] = rows[i], [y1, z1, w1] = rows[i + 1]; for (const s of [1, -1]) { const A = [s * thick, y0, z0 - w0 * 0.35], B = [s * thick, y1, z1 - w1 * 0.35], E = [0, y0, z0 + w0], F = [0, y1, z1 + w1], G = [0, y0, z0 - w0], H = [0, y1, z1 - w1]; if (s > 0) { quad(A, B, E, F, c[0]); quad(G, H, A, B, c[1]); } else { quad(E, F, A, B, c[0]); quad(A, B, G, H, c[1]); } } } }

const MAKE = {
  dynamite: (add) => { // three sticks in waxed paper, tied twice; the fuse is seen in the dark
    for (const [x, z, t] of [[-0.0245, 0.0142, 0.2], [0.0245, 0.0142, -0.1], [0, -0.0283, 0.5]]) { add(tube(0.0245, 0.0245, 0.205, 7, true).rotateY(t).translate(x, 0, z), (p, n, i) => (i % 14 < 5 ? '#c04a30' : i % 14 < 10 ? '#a83a26' : '#8c2c22')); for (const s of [1, -1]) add(new THREE.CircleGeometry(0.0245, 7).rotateX(-s * PI / 2).translate(x, s * 0.1025, z), '#ecd3a0'); }
    for (const y of [-0.052, 0.046]) add(tube(0.0555, 0.0555, 0.016, 9, true).translate(0, y, 0), '#efdcae');
    bent([[0, 0.10, 0], [0.006, 0.150, 0.010], [0.030, 0.182, 0.018], [0.040, 0.225, 0.010]], 0.0058, 4, add, '#cdb98a'); add(new THREE.OctahedronGeometry(0.017, 0).translate(0.041, 0.238, 0.009), '#ffe2a0', 0.25); add(new THREE.OctahedronGeometry(0.011, 0).scale(1, 1.8, 1).translate(0.042, 0.258, 0.008), '#ff9a2c', 0.25);
  },
  cask: (add) => { // staves of four browns, four hoops, two heads let in
    const R = [[-0.31, 0.196], [-0.16, 0.250], [0, 0.268], [0.16, 0.250], [0.31, 0.196]], N = 14, wood = ['#a2703c', '#8a5a30', '#97663a', '#7c4f2c', '#9c6a38'];
    for (let r = 0; r < 4; r++) add(tube(R[r][1], R[r + 1][1], R[r + 1][0] - R[r][0], N, true).translate(0, (R[r][0] + R[r + 1][0]) / 2, 0), (p, n, i) => wood[(Math.floor(i / 2) * 3) % 5]);
    for (const s of [1, -1]) { add(new THREE.CircleGeometry(0.186, 12).rotateX(-s * PI / 2).translate(0, s * 0.288, 0), (p) => (Math.floor((p.x + 0.2) / 0.07) % 2 ? '#c2935a' : '#ad7f4a')); add(tube(s > 0 ? 0.186 : 0.196, s > 0 ? 0.196 : 0.186, 0.022, 12, true).scale(-1, 1, 1).translate(0, s * 0.299, 0), '#6a4326'); }
    for (const [y, a, b] of [[-0.255, 0.219, 0.232], [-0.125, 0.258, 0.264], [0.125, 0.264, 0.258], [0.255, 0.232, 0.219]]) add(tube(a, b, 0.036, N, true).translate(0, y, 0), (p, n, i) => (i % 9 < 2 ? '#5d6068' : '#3a3b43'));
    add(tube(0.02, 0.02, 0.02, 6).rotateX(PI / 2).translate(0, 0, 0.268), '#d9b071');
  },
  hilt: (add) => { add(tube(0.0135, 0.0125, 0.115, 6), '#4a2f22'); add(new THREE.OctahedronGeometry(0.019, 0).translate(0, -0.068, 0), '#cf9f3e'); add(tube(0.034, 0.024, 0.010, 8).translate(0, 0.063, 0.008), '#dcae4a'); bent([[0, 0.064, 0.030], [0, 0.030, 0.056], [0, -0.030, 0.050], [0, -0.068, 0.010]], 0.0062, 4, add, (i) => (i ? '#cf9f3e' : '#e6bc58')); },
  sabre: (add) => { MAKE.hilt(add); blade([[0.066, 0.002, 0.0150], [0.24, 0.006, 0.0145], [0.42, 0.002, 0.0138], [0.60, -0.014, 0.0130], [0.74, -0.036, 0.0115], [0.83, -0.056, 0.0012]], 0.0036, add, ['#eef1f2', '#9aa4b0']); },
  mallet: (add) => { add(tube(0.0165, 0.0145, 0.50, 6).translate(0, 0.10, 0), (p, n, i) => (i % 5 < 2 ? '#8f6438' : '#a37a4a')); add(tube(0.066, 0.066, 0.200, 9).rotateZ(PI / 2).translate(0, 0.345, 0), (p, n, i) => (Math.abs(p.x) > 0.098 ? '#b88a58' : i % 5 < 2 ? '#6e4a2a' : '#8a6038')); for (const s of [1, -1]) add(tube(0.0695, 0.0695, 0.020, 9, true).rotateZ(PI / 2).translate(s * 0.066, 0.345, 0), '#3c3d42'); },
  whistle: (add) => { add(tube(0.0085, 0.0085, 0.050, 6).translate(0, 0.018, 0), '#e6bc58'); add(tube(0.012, 0.012, 0.012, 6).translate(0, -0.012, 0), '#b8862f'); },
};
export const KINDS = Object.keys(MAKE), TIP = { dynamite: V(0.041, 0.245, 0.009), sabre: V(0, 0.83, -0.056) };
const made = new Map(); export const thing = (kind) => { if (!made.has(kind)) made.set(kind, build(MAKE[kind])); return made.get(kind); };
export function plainThing(kind) { const g = thing(kind).clone(), a = g.attributes.color, c = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) for (let j = 0; j < 3; j++) c[i * 3 + j] = a.getComponent(i, j); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; }

/** From the hips' middle: where it hangs. The sabre shows its hilt only: the blade is in the scabbard he wears. */
const hang = (o, long, out) => { const y = V(...long).normalize(); return Frame.ways(V(o[0], o[1] - 0.93, o[2]), V(...out).addScaledVector(y, -V(...out).dot(y)).normalize(), y); };
export const HOME = { rook: { kind: 'hilt', takes: 'sabre', at: hang([0.198, 1.030, 0.103], [0.213, -0.79, -0.57], [0.25, 0.45, 0.85]) }, shrike: { kind: 'mallet', takes: 'mallet', at: hang([0.262, 0.640, 0.000], [0.12, 1, 0.16], [1, 0, 0.1]) } };

const PALM = 0.078, UNDER = -0.024;
/** The place of a thing in his hand: by 'R', 'L' or 'both' (a cask between his palms). F: the frames of standing(). */
export function held(F, by) {
  if (by === 'both') { const a = F.handR.at(0, UNDER, 0.11), b = F.handL.at(0, UNDER, 0.11), y = b.clone().sub(a).normalize(), z = F.chest.dir(0, 0, 1); return Frame.ways(a.lerp(b, 0.5), z.addScaledVector(y, -z.dot(y)).normalize(), y); }
  const s = by === 'R' ? 1 : -1, H = F['hand' + by]; return Frame.ways(H.at(0, UNDER, PALM), H.dir(0, 0, 1), H.dir(s, 0, 0));
}
/** The wrist for a hand round something long: grip: the middle of the fist, long: which way it points, fingers: about where they go. */
export function round(by, grip, long, fingers) { const s = by === 'R' ? 1 : -1, x = V(...long).normalize().multiplyScalar(s), z = V(...fingers), Z = z.addScaledVector(x, -z.dot(x)).normalize(), Y = Z.clone().cross(x), o = V(...grip).addScaledVector(Z, -PALM).addScaledVector(Y, -UNDER); return { at: o.toArray(), fingers: Z.toArray(), back: Y.toArray() }; }
void sin; void cos;
