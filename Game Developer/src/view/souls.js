// The picture of the graveyard, of everything built under it and of the cathedral over it. Robin, 2026-12-28: "Very dark and creepy",
// "should be dark and scary. Good crypts and big dungeon." The rules know plain boxes (src/data/souls.js); here the rooms get walls of
// cut stone with ribs and sloping vaults, the graves their stones, the cathedral its arches, roofs and spires. Wade, GD's stand-in
// until Virgil, AD's.
//
// buildSouls(...) gives back what buildMountain does ({ group, shape, site, dispose }) and an update(g, dt, t, camera).

import * as THREE from 'three';
import { Batch, chill, skyLit } from './batch.js';
import { cut, landBoxes } from '../data/land.js';
import { GRAVES, CHURCH as C, COFFINS, LID, OPEN, G, U, HILL, NAVE, PELL, WATER, DROWNED, HALL, MOONWELL, L as LOW } from '../data/souls.js';

const fract = (v) => v - Math.floor(v);
const luck = (x, y = 0, z = 0) => fract(Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453);
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function noise(x, z) {
  const [xi, zi] = [Math.floor(x), Math.floor(z)];
  const [fx, fz] = [x - xi, z - zi];
  const [u, v] = [fx * fx * (3 - 2 * fx), fz * fz * (3 - 2 * fz)];
  const a = luck(xi, 3, zi), b = luck(xi + 1, 3, zi), c = luck(xi, 3, zi + 1), d = luck(xi + 1, 3, zi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

const STONE = [0.72, 0.76, 0.84];
const OLD = [0.56, 0.6, 0.68];
const DARK = [0.4, 0.43, 0.5];
const PALE = [0.92, 0.94, 0.98];
const IRON = [0.24, 0.25, 0.28];
const SLATE = [0.34, 0.37, 0.44];
const BARK = [0.4, 0.38, 0.38];
const EBONY = [0.34, 0.27, 0.24];

/** A square of any shape, turned to look the way `to` says, straight into a batch's list of a material. */
const [E1, E2, N] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
function quad(batch, mat, a, b, c, d, to, tint, sky, scale = 2) {
  const p = batch.part(mat);
  E1.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  E2.set(d[0] - a[0], d[1] - a[1], d[2] - a[2]);
  N.crossVectors(E1, E2);
  if (N.lengthSq() < 1e-9) N.crossVectors(E1.set(c[0] - b[0], c[1] - b[1], c[2] - b[2]), E2.set(d[0] - b[0], d[1] - b[1], d[2] - b[2]));
  N.normalize();
  if (N.x * to[0] + N.y * to[1] + N.z * to[2] < 0) {
    [b, d] = [d, b];
    N.negate();
  }
  const [ax, ay, az] = [Math.abs(N.x), Math.abs(N.y), Math.abs(N.z)];
  for (const v of [a, b, c, a, c, d]) {
    p.pos.push(v[0], v[1], v[2]);
    p.nor.push(N.x, N.y, N.z);
    if (ax >= ay && ax >= az) p.uv.push(v[2] / scale, v[1] / scale);
    else if (ay >= az) p.uv.push(v[0] / scale, v[2] / scale);
    else p.uv.push(v[0] / scale, v[1] / scale);
    const k = v[3] ?? 1; // a corner may be darker than the rest
    p.col.push(tint[0] * k, tint[1] * k, tint[2] * k);
    p.sky.push(sky);
  }
}

/** The curve of a pointed arch: 1 at the point (t 0), 0 where it springs (t 1). */
const K = 0.55;
const point = (t) => Math.sqrt(Math.max(0, 1 - ((t + K) / (1 + K)) ** 2)) / Math.sqrt(1 - (K / (1 + K)) ** 2);

/** The wall over a pointed arch: from a0 to a1 along `axis` at `c`, springing at yS, its point at yA, filled up to yT. */
function archWall(batch, axis, c, a0, a1, yS, yA, yT, thick, tint, sky, n = 14) {
  const [m, h] = [(a0 + a1) / 2, (a1 - a0) / 2];
  const at = (u, y, d) => (axis === 'x' ? [u, y, c + d] : [c + d, y, u]);
  const out = (s) => (axis === 'x' ? [0, 0, s] : [s, 0, 0]);
  for (let i = 0; i < n; i++) {
    const [u0, u1] = [a0 + ((a1 - a0) * i) / n, a0 + ((a1 - a0) * (i + 1)) / n];
    const [y0, y1] = [u0, u1].map((u) => yS + (yA - yS) * point(Math.min(1, Math.abs(u - m) / h)));
    for (const s of [-1, 1]) {
      const d = (s * thick) / 2;
      quad(batch, 'stone', at(u0, y0, d), at(u1, y1, d), at(u1, yT, d), at(u0, yT, d), out(s), tint, sky);
      // A moulding round the arch, a hand proud.
      const e = d + s * 0.09;
      quad(batch, 'stone', at(u0, y0, e), at(u1, y1, e), at(u1, y1 + 0.24, e), at(u0, y0 + 0.24, e), out(s), tint.map((v) => v * 1.2), sky);
    }
    const e = thick / 2 + 0.09;
    quad(batch, 'stone', at(u0, y0, -e), at(u1, y1, -e), at(u1, y1, e), at(u0, y0, e), [0, -1, 0], tint.map((v) => v * 0.8), sky);
  }
}

/** A pointed vault along `axis`, from l0 to l1, between a0 and a1, with ribs at the places in `ribs`. */
function vault(batch, axis, l0, l1, a0, a1, yS, yA, tint, sky, ribs = [], n = 14) {
  const [m, h] = [(a0 + a1) / 2, (a1 - a0) / 2];
  const at = (l, u, y, k) => (axis === 'z' ? [u, y, l, k] : [l, y, u, k]);
  const cells = Math.max(1, Math.round((l1 - l0) / 2.4));
  const y = (u) => yS + (yA - yS) * point(Math.min(1, Math.abs(u - m) / h));
  for (let i = 0; i < n; i++) {
    const [u0, u1] = [a0 + ((a1 - a0) * i) / n, a0 + ((a1 - a0) * (i + 1)) / n];
    for (let j = 0; j < cells; j++) {
      const [p, q] = [l0 + ((l1 - l0) * j) / cells, l0 + ((l1 - l0) * (j + 1)) / cells];
      const k = 0.82 + 0.3 * luck(i, j, Math.round(l0));
      quad(batch, 'stone', at(p, u0, y(u0)), at(p, u1, y(u1)), at(q, u1, y(u1)), at(q, u0, y(u0)), axis === 'z' ? [m - (u0 + u1) / 2, -2, 0] : [0, -2, m - (u0 + u1) / 2], tint.map((v) => v * k), sky);
    }
    for (const r of ribs) {
      const [e0, e1] = [y(u0) - 0.34, y(u1) - 0.34];
      quad(batch, 'stone', at(r - 0.2, u0, e0), at(r - 0.2, u1, e1), at(r + 0.2, u1, e1), at(r + 0.2, u0, e0), axis === 'z' ? [m - (u0 + u1) / 2, -2, 0] : [0, -2, m - (u0 + u1) / 2], tint.map((v) => v * 1.25), sky);
      for (const s of [-1, 1]) quad(batch, 'stone', at(r + s * 0.2, u0, e0), at(r + s * 0.2, u1, e1), at(r + s * 0.2, u1, y(u1) + 0.05), at(r + s * 0.2, u0, y(u0) + 0.05), axis === 'z' ? [0, 0, s] : [s, 0, 0], tint, sky);
    }
  }
}

const UP = new THREE.Vector3(0, 1, 0);
const tube = new Map();
/** A round piece from one point to another, thinner at its end. */
function limb(batch, mat, a, b, r0, r1, o, sides = 5) {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = d.length();
  const key = `${(r1 / r0).toFixed(2)},${sides}`;
  if (!tube.has(key)) tube.set(key, new THREE.CylinderGeometry(r1 / r0, 1, 1, sides, 1, true));
  batch.add(mat, tube.get(key), new THREE.Matrix4().compose(new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), new THREE.Quaternion().setFromUnitVectors(UP, d.normalize()), new THREE.Vector3(r0, len, r0)), o);
}

/** A dead tree: every branch forks and thins, and leans the way the wind has blown for a hundred years. */
function tree(batch, x, y, z, high, seed, deep = 4) {
  let n = seed * 17;
  const next = () => luck(n++, seed);
  const grow = (p, way, len, r, k) => {
    // A branch is two pieces with a bend in it.
    const mid = [p[0] + way[0] * len * 0.5, p[1] + way[1] * len * 0.5, p[2] + way[2] * len * 0.5];
    const w2 = [way[0] + (next() - 0.5) * 0.7 + 0.08, way[1] + (next() - 0.4) * 0.4, way[2] + (next() - 0.5) * 0.7];
    const l = Math.hypot(...w2);
    const end = [mid[0] + (w2[0] / l) * len * 0.5, mid[1] + (w2[1] / l) * len * 0.5, mid[2] + (w2[2] / l) * len * 0.5];
    const o = { tint: BARK, sky: 0.8 };
    limb(batch, 'bark', p, mid, r, r * 0.82, o, k > 2 ? 7 : 4);
    limb(batch, 'bark', mid, end, r * 0.82, r * 0.6, o, k > 2 ? 7 : 4);
    if (!k) return;
    const forks = k === deep ? 4 : 2 + (next() > 0.5 ? 1 : 0);
    for (let i = 0; i < forks; i++) {
      const a = (i / forks) * Math.PI * 2 + next() * 1.6;
      const out = 0.55 + next() * 0.6;
      const w = [w2[0] / l + Math.cos(a) * out, w2[1] / l * 0.8 + 0.1 + (next() - 0.5) * 0.5, w2[2] / l + Math.sin(a) * out];
      const q = Math.hypot(...w);
      grow(end, w.map((v) => v / q), len * (0.62 + next() * 0.2), r * 0.52, k - 1);
    }
  };
  grow([x, y - 0.2, z], [0.06, 1, 0.04], high * 0.36, high * 0.034, deep);
  for (let i = 0; i < 5; i++) limb(batch, 'bark', [x, y + 0.5, z], [x + Math.cos(i * 1.3) * high * 0.09, y - 0.1, z + Math.sin(i * 1.3) * high * 0.09], high * 0.026, high * 0.01, { tint: BARK, sky: 0.7 }, 5);
}

const M = new THREE.Matrix4();
const Q = new THREE.Quaternion();
const EU = new THREE.Euler();
/** A thing in its own metres, set down at a place, turned and leaning. */
function placed(batch, x, y, z, rot = 0, lean = 0, tip = 0) {
  const all = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), Q.setFromEuler(EU.set(tip, (rot * Math.PI) / 180, lean)), new THREE.Vector3(1, 1, 1));
  return (mat, geometry, at, o = {}, turn = null) => batch.add(mat, geometry, M.multiplyMatrices(all, new THREE.Matrix4().compose(new THREE.Vector3(...at), turn ? new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)) : new THREE.Quaternion(), new THREE.Vector3(1, 1, 1))), { flat: true, ...o });
}
const boxes = new Map();
const cube = (w, h, d) => {
  const key = `${w.toFixed(2)},${h.toFixed(2)},${d.toFixed(2)}`;
  if (!boxes.has(key)) boxes.set(key, new THREE.BoxGeometry(w, h, d));
  return boxes.get(key);
};
/** A headstone: straight sides and a round or a pointed head. */
function headstone(w, h, d, pointed) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, -0.15);
  s.lineTo(w / 2, -0.15);
  if (pointed) {
    s.lineTo(w / 2, h - w * 0.62);
    s.quadraticCurveTo(w * 0.44, h - w * 0.2, 0, h);
    s.quadraticCurveTo(-w * 0.44, h - w * 0.2, -w / 2, h - w * 0.62);
  } else {
    s.lineTo(w / 2, h - w * 0.5);
    s.absarc(0, h - w * 0.5, w / 2, 0, Math.PI, false);
  }
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 5 });
  g.translate(0, 0, -d / 2);
  return g;
}

/** Every stone of the yard. */
function buildGraves(batch) {
  const stones = [headstone(0.72, 1, 0.16, false), headstone(0.72, 1, 0.16, true), headstone(0.6, 1, 0.14, false)];
  const shaft = new THREE.CylinderGeometry(0.13, 0.27, 1, 4, 1);
  const tip = new THREE.ConeGeometry(0.19, 0.3, 4);
  for (const g of GRAVES) {
    const k = 0.72 + 0.4 * luck(g.n, 5);
    const moss = luck(g.n, 9) * 0.16;
    const tint = [0.78 * k - moss * 0.4, 0.82 * k, 0.86 * k - moss];
    const o = { tint, sky: 0.8 };
    const put = placed(batch, g.x, g.y, g.z, g.rot, g.lean, (luck(g.n, 2) - 0.5) * 0.24);
    if (g.kind === 'stone') {
      batch.add('stone', stones[g.n % 3], new THREE.Matrix4().compose(new THREE.Vector3(g.x, g.y, g.z), Q.setFromEuler(EU.set((luck(g.n, 2) - 0.5) * 0.24, (g.rot * Math.PI) / 180, g.lean)), new THREE.Vector3(1, g.h, 1)), o);
      for (let i = 0; i < 3; i++) put('stone', cube(0.36 - i * 0.06, 0.035, 0.01), [0, g.h * 0.62 - i * 0.11, 0.085], { tint: tint.map((v) => v * 0.45), sky: 0.6 });
      put('ground', cube(0.8, 0.16, 1.7), [0, 0.0, 1.0], { tint: [0.2, 0.18, 0.15], sky: 0.8 }); // the mound
    } else if (g.kind === 'cross') {
      put('stone', cube(0.6, 0.2, 0.42), [0, 0.1, 0], o);
      put('stone', cube(0.17, g.h, 0.15), [0, g.h / 2, 0], o);
      put('stone', cube(0.66, 0.16, 0.15), [0, g.h * 0.72, 0], o);
    } else if (g.kind === 'board') {
      put('darkWood', cube(0.1, g.h, 0.06), [0, g.h / 2, 0], { tint: [0.8, 0.74, 0.7], sky: 0.8 });
      put('darkWood', cube(0.5, 0.1, 0.05), [0, g.h * 0.74, 0.04], { tint: [0.8, 0.74, 0.7], sky: 0.8 }, [0, 0, g.lean * 1.5]);
      put('ground', cube(0.7, 0.24, 1.6), [0, 0.02, 0.95], { tint: [0.22, 0.17, 0.13], sky: 0.8 });
    } else if (g.kind === 'chest') {
      put('stone', cube(1.05, 0.14, 2.0), [0, 0.07, 0], { ...o, tint: tint.map((v) => v * 0.8) });
      put('stone', cube(0.85, 0.68, 1.8), [0, 0.46, 0], o);
      put('stone', cube(1.02, 0.13, 1.98), [0, 0.87, 0], { ...o, tint: tint.map((v) => v * 1.15) }, [0, (luck(g.n, 4) - 0.7) * 0.14, 0]);
    } else if (g.kind === 'obelisk') {
      put('stone', cube(0.9, 0.3, 0.9), [0, 0.15, 0], o);
      put('stone', cube(0.66, 0.5, 0.66), [0, 0.55, 0], o);
      batch.add('stone', shaft, new THREE.Matrix4().compose(new THREE.Vector3(g.x, g.y + 0.8 + (g.h - 1.1) / 2, g.z), new THREE.Quaternion().setFromAxisAngle(UP, Math.PI / 4), new THREE.Vector3(1.2, g.h - 1.1, 1.2)), { ...o, flat: true });
      batch.add('stone', tip, new THREE.Matrix4().compose(new THREE.Vector3(g.x, g.y + g.h - 0.18, g.z), new THREE.Quaternion().setFromAxisAngle(UP, Math.PI / 4), new THREE.Vector3(0.84, 0.9, 0.84)), { ...o, flat: true });
    } else if (g.kind === 'broken') {
      put('stone', cube(0.7, 0.62, 0.17), [0, 0.18, 0], o, [0, 0, 0.12]);
      put('stone', cube(0.7, 0.13, 0.6), [0.1, 0.08, 0.72], o, [0.08, 0.5, 0.04]);
    } else if (g.kind === 'new') {
      batch.add('stone', stones[0], new THREE.Matrix4().compose(new THREE.Vector3(g.x, g.y, g.z), Q.identity(), new THREE.Vector3(1.1, g.h, 1)), { tint: [1.15, 1.15, 1.12], sky: 0.9 });
    } else if (g.kind === 'tree') tree(batch, g.x, g.y, g.z, g.h, g.n);
    else if (g.kind === 'house') mausoleum(batch, g);
  }
  // The earth out of the open graves, with a spade in one of them.
  for (const q of OPEN) {
    const z = (q[1] + q[3]) / 2;
    const heap = new THREE.SphereGeometry(1, 9, 6, 0, Math.PI * 2, 0, Math.PI / 2);
    batch.add('ground', heap, new THREE.Matrix4().compose(new THREE.Vector3(q[2] + 1.2, G - 0.05, z), new THREE.Quaternion(), new THREE.Vector3(0.95, 0.8, 1.25)), { tint: [0.26, 0.2, 0.15], sky: 0.9 });
    limb(batch, 'darkWood', [q[2] + 0.9, G + 0.6, z + 0.5], [q[2] + 0.7, G + 1.7, z + 0.7], 0.025, 0.022, { tint: [0.8, 0.7, 0.6], sky: 0.9 });
  }
}

/** A tomb as big as a shed: steps, a door that is never opened, a gable with a cross. */
function mausoleum(batch, g) {
  const deg = { s: 0, e: 90, n: 180, w: 270 }[g.face];
  const [w, d] = deg % 180 ? [g.d, g.w] : [g.w, g.d];
  const k = 0.66 + 0.26 * luck(g.n, 5);
  const o = { tint: [0.84 * k, 0.88 * k, 0.94 * k], sky: 0.75 };
  const put = placed(batch, g.x, g.y, g.z, deg);
  put('stone', cube(w + 0.3, 0.3, d + 0.3), [0, 0.15, 0], o);
  put('stone', cube(w - 0.3, 2.5, d - 0.4), [0, 1.55, -0.05], o);
  for (const s of [-1, 1]) {
    for (const z of [-1, 1]) put('stone', cube(0.42, 2.5, 0.42), [s * (w / 2 - 0.2), 1.55, z * (d / 2 - 0.2)], { ...o, tint: o.tint.map((v) => v * 1.15) });
    put('stone', cube(0.05, 1.1, 0.4), [s * (w / 2 - 0.14), 1.8, 0], { tint: [0.05, 0.06, 0.07], sky: 0.2 });
  }
  put('stone', cube(w + 0.36, 0.26, d + 0.36), [0, 2.9, 0], { ...o, tint: o.tint.map((v) => v * 1.12) });
  put('iron', cube(1.05, 1.95, 0.08), [0, 1.27, d / 2 - 0.2], { tint: [0.2, 0.24, 0.24], sky: 0.4 });
  for (const s of [-1, 1]) put('stone', cube(0.2, 2.1, 0.2), [s * 0.65, 1.35, d / 2 - 0.16], o);
  put('stone', cube(1.6, 0.22, 0.26), [0, 2.42, d / 2 - 0.14], o);
  // The roof: two slopes and a gable at each end.
  const s = new THREE.Shape([new THREE.Vector2(-w / 2 - 0.1, 0), new THREE.Vector2(w / 2 + 0.1, 0), new THREE.Vector2(0, w * 0.42)]);
  const roof = new THREE.ExtrudeGeometry(s, { depth: d + 0.2, bevelEnabled: false });
  roof.translate(0, 0, -(d + 0.2) / 2);
  put('stone', roof, [0, 3.03, 0], { ...o, tint: o.tint.map((v) => v * 0.85) });
  put('stone', cube(0.13, 0.9, 0.13), [0, 3.0 + w * 0.42 + 0.4, d / 2 - 0.1], o);
  put('stone', cube(0.5, 0.13, 0.13), [0, 3.0 + w * 0.42 + 0.5, d / 2 - 0.1], o);
}

/** An angel on her plinth, 2.7 m, looking towards +z: one shape for all of them. */
function angelShape(mats) {
  const b = new Batch(() => 0.8);
  const o = { tint: [0.8, 0.85, 0.92], sky: 0.8 };
  const put = placed(b, 0, 0, 0);
  put('stone', cube(0.95, 0.3, 0.95), [0, 0.15, 0], o);
  put('stone', cube(0.72, 0.55, 0.72), [0, 0.56, 0], o);
  const round = (r0, r1, h, y, z = 0, sides = 9) => b.add('stone', new THREE.CylinderGeometry(r1, r0, h, sides), M.makeTranslation(0, y, z), o);
  round(0.36, 0.2, 1.0, 1.32);
  round(0.21, 0.24, 0.42, 1.98);
  b.add('stone', new THREE.SphereGeometry(0.135, 9, 7), M.makeTranslation(0, 2.36, 0.07), o);
  for (const s of [-1, 1]) {
    // Her hands before her face, and her wings.
    limb(b, 'stone', [s * 0.23, 2.12, 0], [s * 0.2, 1.88, 0.24], 0.065, 0.055, o, 6);
    limb(b, 'stone', [s * 0.2, 1.88, 0.24], [s * 0.05, 2.32, 0.23], 0.055, 0.045, o, 6);
    for (let i = 0; i < 5; i++) put('stone', cube(0.17, 1.35 - i * 0.17, 0.05), [s * (0.17 + i * 0.125), 2.02 - i * 0.02, -0.24 - i * 0.03], { ...o, tint: o.tint.map((v) => v * (1 - i * 0.05)) }, [0.12, 0, -s * (0.1 + i * 0.09)]);
  }
  return b.build(mats)[0].geometry;
}

/** The rooms under the ground: every face of their air that has stone behind it, laid in courses. */
function buildRooms(batch, land) {
  const solid = landBoxes(land);
  const isSolid = (x, y, z) => solid.some((b) => x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1 && z > b.z0 && z < b.z1);
  const list = land.caves;
  const inAir = (x, y, z) => list.some((c) => x > c.rect[0] && x < c.rect[2] && z > c.rect[1] && z < c.rect[3] && y > c.y && y < c.top);
  const marks = [0, 1, 2].map((k) => [...new Set(list.flatMap((c) => (k === 1 ? [c.y, c.top] : k === 0 ? [c.rect[0], c.rect[2]] : [c.rect[1], c.rect[3]])))]);
  const cuts = (lo, hi, k, step) => {
    const at = [lo, hi, ...marks[k].filter((v) => v > lo + 0.02 && v < hi - 0.02)].sort((a, b) => a - b).filter((v, i, all) => !i || v - all[i - 1] > 0.02);
    const out = [];
    for (let i = 0; i < at.length - 1; i++) {
      const n = Math.max(1, Math.round((at[i + 1] - at[i]) / step));
      for (let j = 0; j < n; j++) out.push(at[i] + ((at[i + 1] - at[i]) * j) / n);
    }
    out.push(hi);
    return out;
  };
  const COLOUR = { crypt: STONE, door: STONE, stair: OLD, hall: STONE, vault: OLD, great: STONE, cell: OLD, drowned: [0.44, 0.55, 0.52], shaft: [0.46, 0.55, 0.54], hole: DARK, none: OLD, grave: [0.42, 0.34, 0.26] };
  for (const c of list) {
    const lo = [c.rect[0], c.y, c.rect[1]];
    const hi = [c.rect[2], c.top, c.rect[3]];
    const base = COLOUR[c.look] ?? OLD;
    const earth = c.look === 'grave' || c.look === 'hole';
    const mat = earth ? 'rock' : 'stone';
    // How much of the sky's soft light gets in: only by the doors of the crypts.
    const day = (x, y, z) => (y > 14 && z > 0 ? 0.04 + 0.4 * Math.exp(-(land.face - z) / 1.6) : c.look === 'grave' ? 0.5 : 0.03);
    for (const axis of [0, 1, 2]) {
      const [u, v] = axis === 1 ? [0, 2] : axis === 0 ? [2, 1] : [0, 1];
      const us = cuts(lo[u], hi[u], u, axis === 1 ? 1.25 : 1.1);
      const vs = cuts(lo[v], hi[v], v, axis === 1 ? 1.25 : 0.62);
      for (const side of [-1, 1]) {
        const at = side < 0 ? lo[axis] : hi[axis];
        const to = [0, 0, 0];
        to[axis] = -side;
        for (let i = 0; i < us.length - 1; i++) for (let j = 0; j < vs.length - 1; j++) {
          const mid = [0, 0, 0];
          mid[axis] = at + side * 0.04;
          mid[u] = (us[i] + us[i + 1]) / 2;
          mid[v] = (vs[j] + vs[j + 1]) / 2;
          if (!isSolid(...mid) || inAir(...mid)) continue;
          const k = 0.76 + 0.42 * luck(mid[0] * 3.1, mid[1] * 2.3, mid[2] * 2.7);
          const wall = axis !== 1;
          const floor = axis === 1 && side < 0;
          const P = (a, b) => {
            const p = [0, 0, 0, 1];
            p[axis] = at;
            p[u] = a;
            p[v] = b;
            // Damp at the foot of the walls, soot under the roof.
            if (wall) p[3] = 0.55 + 0.45 * smooth(0, 0.9, p[1] - c.y) - 0.2 * smooth(0.8, 0, c.top - p[1]);
            return p;
          };
          const tint = floor ? base.map((q, n) => q * k * [0.82, 0.78, 0.74][n]) : base.map((q) => q * k * (wall ? 1 : 0.62));
          quad(batch, mat, P(us[i], vs[j]), P(us[i + 1], vs[j]), P(us[i + 1], vs[j + 1]), P(us[i], vs[j + 1]), to, tint, day(...mid), earth ? 3 : 1.7);
        }
      }
    }
    // The slope between wall and roof, and a rib across every few metres.
    const size = { vault: 0.75, crypt: 0.9, hall: 1.1, great: 2.8, drowned: 1.7, cell: 0.5, stair: 0.42 }[c.look];
    if (!size) continue;
    const [w, d] = [hi[0] - lo[0], hi[2] - lo[2]];
    for (const axis of [0, 2]) {
      const v = 2 - axis; // it runs along v
      if (c.look !== 'great' && c.look !== 'hall' && c.look !== 'crypt' && c.look !== 'drowned' && (axis === 0 ? w > d : d > w)) continue; // a passage: its long sides alone
      const s = Math.min(size, (hi[axis] - lo[axis]) * 0.3);
      const vs = cuts(lo[v], hi[v], v, 1.3);
      for (const side of [-1, 1]) for (let i = 0; i < vs.length - 1; i++) {
        const m = (vs[i] + vs[i + 1]) / 2;
        const wall = side < 0 ? lo[axis] : hi[axis];
        const test = (a, y) => (axis === 0 ? isSolid(a, y, m) : isSolid(m, y, a));
        if (!test(wall + side * 0.05, hi[1] - s * 0.6) || !test(wall - side * s * 0.5, hi[1] + 0.05)) continue;
        const P = (a, y, b, q) => (axis === 0 ? [a, y, b, q] : [b, y, a, q]);
        const k = 0.7 + 0.35 * luck(i, side, wall);
        quad(batch, 'stone', P(wall, hi[1] - s, vs[i]), P(wall, hi[1] - s, vs[i + 1]), P(wall - side * s, hi[1], vs[i + 1], 0.75), P(wall - side * s, hi[1], vs[i], 0.75), axis === 0 ? [-side, -1, 0] : [0, -1, -side], base.map((q) => q * k), 0.03, 1.7);
      }
    }
    if (c.look === 'vault' || c.look === 'crypt') {
      const alongX = w > d;
      const [a0, a1] = alongX ? [lo[0], hi[0]] : [lo[2], hi[2]];
      const [b0, b1] = alongX ? [lo[2], hi[2]] : [lo[0], hi[0]];
      const n = Math.round((a1 - a0) / 3.4);
      const s = Math.min(size, (b1 - b0) * 0.3);
      for (let i = 0; i < n; i++) {
        const a = a0 + ((i + 0.5) * (a1 - a0)) / n;
        const o = { tint: base.map((q) => q * 1.12), sky: 0.04, scale: 1.7 };
        const put = (p0, y0, p1, y1, t) => (alongX ? batch.box('stone', a - t, y0, p0, a + t, y1, p1, o) : batch.box('stone', p0, y0, a - t, p1, y1, a + t, o));
        for (const side of [-1, 1]) {
          const b = side < 0 ? b0 : b1;
          const there = alongX ? isSolid(a, c.y + 1, b + side * 0.05) : isSolid(b + side * 0.05, c.y + 1, a);
          if (!there) continue;
          put(Math.min(b, b - side * 0.16), c.y, Math.max(b, b - side * 0.16), hi[1] - s, 0.2);
          const P = (q, y, e) => (alongX ? [a + e, y, q] : [q, y, a + e]);
          const [p, r] = [b - side * 0.12, b - side * (s + 0.05)];
          quad(batch, 'stone', P(p, hi[1] - s - 0.12, -0.2), P(p, hi[1] - s - 0.12, 0.2), P(r, hi[1] - 0.14, 0.2), P(r, hi[1] - 0.14, -0.2), alongX ? [0, -1, -side] : [-side, -1, 0], o.tint, 0.04, 1.7);
        }
        put(b0 + s, hi[1] - 0.15, b1 - s, hi[1] + 0.02, 0.2);
      }
    }
  }
  // The great hall: arches from pillar to pillar and to the walls, both ways.
  const top = LOW + 10.8;
  const zs = [HALL[1] + 2.9, -33.6, -27.6, -21.6, HALL[3]];
  for (const x of [-9.6, 9.6]) for (let i = 0; i < zs.length - 1; i++) archWall(batch, 'z', x, zs[i] + (i ? 0.9 : 0), zs[i + 1] - (i < 3 ? 0.9 : 0), LOW + 6.6, LOW + 9.6, top, 1.0, STONE, 0.04);
  for (const z of [-33.6, -27.6, -21.6]) for (const [a, b] of [[HALL[0], -10.5], [-8.7, 8.7], [10.5, HALL[2]]]) archWall(batch, 'x', z, a, b, LOW + 6.6, LOW + (b - a > 10 ? 10.4 : 9.4), top, 1.0, STONE, 0.04, b - a > 10 ? 18 : 12);
}

/** The cathedral: what a box cannot be. */
function buildChurch(batch) {
  const F = C.floor;
  const IN = 0.03; // hardly any of the sky's light in here
  const slate = { tint: SLATE, sky: 0.9 };
  // Inside: the arches of the arcade, the vaults, the great arches round the crossing.
  const rows = [C.front - 0.9, ...C.pillars, C.cross];
  for (const s of [-1, 1]) {
    for (let i = 0; i < rows.length - 1; i++) archWall(batch, 'z', s * C.row, rows[i + 1] + (i < rows.length - 2 ? 0.72 : 0.4), rows[i] - (i ? 0.72 : 0), F + (i ? 5.4 : 6.8), F + 8.6, C.aisle, 0.9, STONE, IN);
    vault(batch, 'z', C.cross, C.front - 0.9, Math.min(s * 7.45, s * C.x), Math.max(s * 7.45, s * C.x), F + 6.8, C.aisle - 0.1, OLD, IN, C.pillars, 10);
    vault(batch, 'x', s < 0 ? -C.arms : C.quire, s < 0 ? -C.quire : C.arms, C.choir, C.cross, F + 12, C.top - 0.1, OLD, IN, [s * 14, s * 19.7]);
    archWall(batch, 'z', s * C.quire, C.choir, C.cross, F + 11, C.top - 0.9, C.top, 0.9, STONE, IN, 18);
  }
  const mid = C.row - 0.45;
  vault(batch, 'z', C.cross, C.front - 0.9, -mid, mid, F + 12.4, C.top - 0.1, OLD, IN, [-11, ...C.pillars]);
  vault(batch, 'z', C.end, C.choir, -C.quire, C.quire, F + 11, C.top - 0.1, OLD, IN, [-61, -66, -71, -76, -79.7]);
  archWall(batch, 'x', C.cross, -mid, mid, F + 11, C.top - 0.9, C.top, 0.9, STONE, IN, 18);
  archWall(batch, 'x', C.choir, -C.quire, C.quire, F + 11, C.top - 0.9, C.top, 0.9, STONE, IN, 18);
  quad(batch, 'stone', [-C.quire, C.top - 0.05, C.choir], [C.quire, C.top - 0.05, C.choir], [C.quire, C.top - 0.05, C.cross], [-C.quire, C.top - 0.05, C.cross], [0, -1, 0], DARK, IN);
  for (const [a, b] of [[-1, -1], [-1, 1]]) limb(batch, 'stone', [a * C.quire, C.top - 0.3, b < 0 ? C.choir : C.cross], [-a * C.quire, C.top - 0.3, b < 0 ? C.cross : C.choir], 0.3, 0.3, { tint: STONE, sky: IN }, 6);
  // Slim shafts up the walls of the nave, from pillar to rib.
  for (const s of [-1, 1]) for (const z of C.pillars) batch.box('stone', s < 0 ? -mid : mid - 0.2, C.aisle, z - 0.18, s < 0 ? -mid + 0.2 : mid, F + 12.4, z + 0.18, { tint: PALE, sky: IN });

  // Outside. The roofs: steep, and black against the sky.
  const slope = (a, b, c, d, to) => quad(batch, 'roof', a, b, c, d, to, SLATE, 0.9, 1.6);
  const gable = (x, z, h, y, rise, s) => quad(batch, 'stone', [x - h, y, z], [x + h, y, z], [x, y + rise, z], [x, y + rise, z], [0, 0, s], STONE, 0.8);
  const R = C.ridge;
  for (const s of [-1, 1]) {
    slope([s * 8.2, C.top - 0.3, C.cross], [s * 8.2, C.top - 0.3, C.front + 0.2], [0, R, C.front + 0.2], [0, R, C.cross], [s, 1, 0]);
    slope([s * 9.4, C.top - 0.3, C.end - 1], [s * 9.4, C.top - 0.3, C.choir], [0, R, C.choir], [0, R, C.end + 5], [s, 1, 0]);
    for (const q of [-1, 1]) slope([s * 21.2, C.top - 0.3, -50 + q * 7.2], [0, C.top - 0.3, -50 + q * 7.2], [0, R, -50], [s * 21.2, R, -50], [0, 1, q]);
    slope([s * 7.4, C.aisle + 3.2, C.cross], [s * 7.4, C.aisle + 3.2, C.front - 0.9], [s * 13.3, C.aisle + 0.4, C.front - 0.9], [s * 13.3, C.aisle + 0.4, C.cross], [s, 1, 0]);
    // The ends of the arms.
    quad(batch, 'stone', [s * 20.9, C.top - 0.3, -57], [s * 20.9, C.top - 0.3, -43], [s * 20.9, R, -50], [s * 20.9, R, -50], [s, 0, 0], STONE, 0.8);
  }
  slope([-9.4, C.top - 0.3, C.end - 1], [9.4, C.top - 0.3, C.end - 1], [0, R, C.end + 5], [0, R, C.end + 5], [0, 1, -1]);
  gable(0, C.front, 8.2, C.top - 0.3, R - C.top + 0.3, 1);
  // A slim spire over the crossing.
  batch.add('roof', new THREE.ConeGeometry(2.0, 15, 8), M.makeTranslation(0, R + 6.4, -50), { ...slate, flat: true });
  // Buttresses, and the arms they hold the nave with.
  for (const s of [-1, 1]) for (const z of [...C.pillars, -11]) {
    if (z === -11) continue;
    const o = { tint: STONE, sky: 0.7 };
    batch.box('stone', Math.min(s * 12.9, s * 15), HILL, z - 0.6, Math.max(s * 12.9, s * 15), F + 6, z + 0.6, o);
    batch.box('stone', Math.min(s * 13.3, s * 14.6), F + 6, z - 0.5, Math.max(s * 13.3, s * 14.6), F + 13, z + 0.5, o);
    batch.add('roof', new THREE.ConeGeometry(0.85, 3.4, 4), M.makeTranslation(s * 13.95, F + 14.7, z), { ...slate, flat: true });
    for (let i = 0; i < 6; i++) {
      const [t0, t1] = [i / 6, (i + 1) / 6];
      const y = (t) => F + 10.4 + 4.4 * Math.sin((t * Math.PI) / 2);
      const x = (t) => s * (13.4 - 5.95 * t);
      quad(batch, 'stone', [x(t0), y(t0), z - 0.3], [x(t1), y(t1), z - 0.3], [x(t1), y(t1), z + 0.3], [x(t0), y(t0), z + 0.3], [0, -1, 0], STONE, 0.6);
      for (const q of [-1, 1]) quad(batch, 'stone', [x(t0), y(t0), z + q * 0.3], [x(t1), y(t1), z + q * 0.3], [x(t1), F + 12 + t1 * 3.6, z + q * 0.3], [x(t0), F + 12 + t0 * 3.6, z + q * 0.3], [0, 0, q], STONE, 0.7);
      quad(batch, 'stone', [x(t0), F + 12 + t0 * 3.6, z - 0.3], [x(t1), F + 12 + t1 * 3.6, z - 0.3], [x(t1), F + 12 + t1 * 3.6, z + 0.3], [x(t0), F + 12 + t0 * 3.6, z + 0.3], [0, 1, 0], PALE, 0.9);
    }
  }
  // The towers: strips up their corners, bands round them, open belfries, spires.
  const T = C.tower;
  const cz = (T.z0 + T.z1) / 2;
  for (const s of [-1, 1]) {
    const cx = (s * (T.x0 + T.x1)) / 2;
    const [hx, hz] = [(T.x1 - T.x0) / 2 + 0.9, (T.z1 - T.z0) / 2 + 0.9];
    const o = { tint: STONE, sky: 0.8 };
    for (const a of [-1, 1]) for (const b of [-1, 1]) {
      const [x, z] = [cx + a * hx, cz + b * hz];
      batch.box('stone', x - 0.75, HILL, z - 0.75, x + 0.75, F + 16, z + 0.75, o);
      batch.box('stone', x - 0.55, F + 16, z - 0.55, x + 0.55, T.top + 1.6, z + 0.55, o);
      batch.add('roof', new THREE.ConeGeometry(0.95, 5.2, 4), new THREE.Matrix4().makeRotationY(Math.PI / 4).setPosition(x, T.top + 4.2, z), { ...slate, flat: true });
    }
    for (const y of [F + 9, F + 16.4, F + 24, T.top]) batch.box('stone', cx - hx - 0.25, y, cz - hz - 0.25, cx + hx + 0.25, y + 0.5, cz + hz + 0.25, { tint: PALE, sky: 0.8 });
    batch.add('roof', new THREE.ConeGeometry(4.3, T.spire - T.top, 8), new THREE.Matrix4().makeRotationY(Math.PI / 8).setPosition(cx, (T.spire + T.top) / 2 + 0.4, cz), { ...slate, flat: true });
    batch.box('iron', cx - 0.06, T.spire, cz - 0.06, cx + 0.06, T.spire + 2.4, cz + 0.06, { tint: IRON, sky: 1 });
    batch.box('iron', cx - 0.6, T.spire + 1.4, cz - 0.06, cx + 0.6, T.spire + 1.54, cz + 0.06, { tint: IRON, sky: 1 });
    // The bell's openings: black, with slats; and slits below.
    for (const [nx, nz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) for (const u of [-1.35, 1.35]) {
      const at = (d, a, y) => [cx + nx * (hx + d) + nz * (u + a), y, cz + nz * (hz + d) + nx * (u + a)];
      const face = (y0, y1, w, tint) => quad(batch, 'stone', at(0.04, -w, y0), at(0.04, w, y0), at(0.04, w, y1), at(0.04, -w, y1), [nx, 0, nz], tint, 0.3);
      const INK = [0.035, 0.045, 0.05];
      face(T.top - 8.4, T.top - 2.2, 0.85, INK);
      quad(batch, 'stone', at(0.04, -0.85, T.top - 2.2), at(0.04, 0.85, T.top - 2.2), at(0.04, 0, T.top - 0.7), at(0.04, 0, T.top - 0.7), [nx, 0, nz], INK, 0.3);
      for (let i = 0; i < 6; i++) quad(batch, 'stone', at(0.05, -0.85, T.top - 8 + i), at(0.05, 0.85, T.top - 8 + i), at(0.3, 0.85, T.top - 8.4 + i), at(0.3, -0.85, T.top - 8.4 + i), [nx, 1, nz], DARK, 0.6);
      face(F + 11, F + 14.6, 0.32, INK);
      face(F + 18, F + 22.4, 0.32, INK);
    }
  }
  // The front: the doorway in four steps, the rose over it, a row of kings, the gable's cross.
  for (let i = 0; i < 4; i++) {
    const [w, z] = [1.75 + i * 0.4, C.front + i * 0.28];
    for (const s of [-1, 1]) batch.box('stone', Math.min(s * w, s * (w + 0.42)), HILL, z, Math.max(s * w, s * (w + 0.42)), F + 4.4, z + 0.3, { tint: [PALE, STONE][i % 2], sky: 0.6 });
    archWall(batch, 'x', z + 0.15, -w, w, F + 4.4, F + 6.6 + i * 0.45, F + 6.9 + i * 0.45, 0.3, [PALE, STONE][i % 2], 0.6, 16);
  }
  const s3 = C.front + 1.12;
  quad(batch, 'stone', [-3.6, F + 8.2, s3], [3.6, F + 8.2, s3], [0, F + 12, s3 - 0.6], [0, F + 12, s3 - 0.6], [0, 0, 1], STONE, 0.7);
  rose(batch, C.front, 1, 1);
  rose(batch, C.front - 0.9, -1, 0.42);
  batch.box('stone', -8.2, F + 9.2, C.front, 8.2, F + 9.6, C.front + 0.35, { tint: PALE, sky: 0.7 });
  batch.box('stone', -8.2, C.top + 0.3, C.front, 8.2, C.top + 0.7, C.front + 0.35, { tint: PALE, sky: 0.7 });
  for (let i = 0; i < 11; i++) {
    const x = -7.5 + i * 1.5;
    if (Math.abs(x) < 3.9) continue;
    batch.box('stone', x - 0.42, F + 10.4, C.front - 0.02, x + 0.42, F + 13.4, C.front + 0.03, { tint: DARK, sky: 0.4 });
    batch.add('stone', new THREE.CylinderGeometry(0.17, 0.3, 1.9, 7), M.makeTranslation(x, F + 11.4, C.front + 0.2), { tint: PALE, sky: 0.7 });
    batch.add('stone', new THREE.SphereGeometry(0.17, 7, 5), M.makeTranslation(x, F + 12.5, C.front + 0.2), { tint: PALE, sky: 0.7 });
  }
  batch.box('stone', -0.16, R - 0.4, C.front, 0.16, R + 2.6, C.front + 0.3, { tint: PALE, sky: 1 });
  batch.box('stone', -0.85, R + 1.3, C.front, 0.85, R + 1.6, C.front + 0.3, { tint: PALE, sky: 1 });
}

/** The rose window: twelve petals round an eye. Somebody has light in there: it is what he sees from the gates. */
function rose(batch, z, out, k) {
  const { y, r } = C.rose;
  const G1 = [[1.5, 0.62, 0.16], [1.2, 0.2, 0.12], [0.34, 0.5, 0.9]];
  const e = z + out * 0.05;
  const P = (a, q, d = 0) => [Math.sin(a) * q, y + Math.cos(a) * q, e + out * d];
  const to = [0, 0, out];
  for (let i = 0; i < 12; i++) {
    const [a, b] = [(i / 12) * Math.PI * 2 + 0.05, ((i + 1) / 12) * Math.PI * 2 - 0.05];
    const m = (a + b) / 2;
    quad(batch, 'glow', P(a, 1.05), P(b, 1.05), P(b, 2.2), P(a, 2.2), to, G1[i % 2].map((v) => v * k), 1);
    quad(batch, 'glow', P(a + 0.02, 2.32), P(m, 2.32), P(m, r - 0.12), P(a + 0.02, r - 0.12), to, G1[(i + 1) % 2].map((v) => v * k * 0.8), 1);
    quad(batch, 'glow', P(m + 0.04, 2.32), P(b - 0.02, 2.32), P(b - 0.02, r - 0.12), P(m + 0.04, r - 0.12), to, G1[2].map((v) => v * k * 0.7), 1);
    quad(batch, 'glow', P(a, 0.1), P(b, 0.1), P(b, 0.92), P(a, 0.92), to, G1[0].map((v) => v * k * 1.2), 1);
    // The stone round them.
    const [c, d] = [(i / 12) * Math.PI * 2, ((i + 1) / 12) * Math.PI * 2];
    for (const [q0, q1, dd] of [[r - 0.1, r + 0.5, 0.22], [2.2, 2.32, 0.1], [0.92, 1.05, 0.1]]) quad(batch, 'stone', P(c, q0, dd), P(d, q0, dd), P(d, q1, dd), P(c, q1, dd), to, PALE, 0.7);
  }
}

export function buildSouls(level, mats, batch, probe, drawTrim, bare, dress) {
  const land = level.land;
  const group = new THREE.Group();
  group.name = 'souls';
  for (const m of [mats.ground, mats.rock, mats.stone]) chill(m);
  mats.stone.side = THREE.DoubleSide;
  dress(level, batch, probe, drawTrim, bare);

  // ---- The ground: dead grass, trodden earth, the pale gravel of the paths.
  const ways = [[0, 14, 0, 110, 2.6], [-32, 52.6, 32, 52.6, 1.5], [-30.6, 20, -30.6, 66, 1.2], [30.6, 20, 30.6, 66, 1.2], [-44, 17.6, 44, 17.6, 2.6], [0, 76.5, 9, 76.5, 1.2]];
  const path = (x, z) => ways.reduce((best, [x0, z0, x1, z1, w]) => {
    const l = (x1 - x0) ** 2 + (z1 - z0) ** 2;
    const t = Math.min(1, Math.max(0, ((x - x0) * (x1 - x0) + (z - z0) * (z1 - z0)) / l));
    return Math.max(best, 1 - smooth(w - 0.5, w + 0.7, Math.hypot(x - x0 - (x1 - x0) * t, z - z0 - (z1 - z0) * t) + (noise(x * 0.7, z * 0.7) - 0.5) * 1.1));
  }, 0);
  const colour = (x, z, walked) => {
    const n = noise(x * 0.16 + 9, z * 0.16);
    const f = noise(x * 1.1, z * 1.1);
    const way = walked ? path(x, z) : 0;
    const wild = [0.13 + 0.1 * n, 0.15 + 0.1 * n, 0.09 + 0.05 * n];
    const bare2 = [0.2, 0.165, 0.13];
    const g = smooth(0.32, 0.62, n);
    return [0, 1, 2].map((i) => ((bare2[i] + (wild[i] - bare2[i]) * g) * (1 - way) + [0.42, 0.41, 0.41][i] * way) * (0.78 + 0.44 * f));
  };
  const floor = (rects, y, step, walked) => {
    for (const r of rects) {
      const [nx, nz] = [Math.max(1, Math.round((r[2] - r[0]) / step)), Math.max(1, Math.round((r[3] - r[1]) / step))];
      const p = batch.part('ground');
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
        const [x0, x1] = [r[0] + ((r[2] - r[0]) * i) / nx, r[0] + ((r[2] - r[0]) * (i + 1)) / nx];
        const [z0, z1] = [r[1] + ((r[3] - r[1]) * j) / nz, r[1] + ((r[3] - r[1]) * (j + 1)) / nz];
        for (const [x, z] of [[x0, z1], [x1, z1], [x1, z0], [x0, z1], [x1, z0], [x0, z0]]) {
          p.pos.push(x, y, z);
          p.nor.push(0, 1, 0);
          p.uv.push(x / 3.2, z / 3.2);
          p.col.push(...colour(x, z, walked));
          p.sky.push(0.95);
        }
      }
    }
  };
  floor(cut([-land.edge, land.face, land.edge, land.gate], [...OPEN, land.stairs]), G, 1.6, true);
  floor([[-16, land.gate, 16, 112]], G, 1.6, true);
  floor([[-land.edge, -6, land.edge, land.face]], HILL, 1.6, false);
  floor([[-land.edge, -112, -21, -6], [21, -112, land.edge, -6], [-21, -112, 21, -81], [-21, -43, -15, -6], [15, -43, 21, -6], [-21, -81, -9, -57], [9, -81, 21, -57]], HILL, 3, false);
  // Round it all: ground that rolls away into the dark.
  const outer = (x, z) => {
    const dx = Math.max(Math.abs(x) - land.edge, 0);
    const dz = Math.max(z - land.gate, -112 - z, 0);
    const far = Math.hypot(dx, dz);
    const high = z < land.face ? HILL : G;
    const slope = z < land.face ? smooth(0, 16, far) * (z < land.face - 6 ? 8 : 6) : 0;
    return high - 0.05 - slope + (noise(x * 0.06, z * 0.06) - 0.5) * 5 * smooth(2, 26, far) - smooth(40, 130, far) * 9;
  };
  {
    const p = batch.part('ground');
    const S = 4;
    for (let x = -168; x < 168; x += S) for (let z = -212; z < 212; z += S) {
      const [mx, mz] = [x + S / 2, z + S / 2];
      if (Math.abs(mx) < land.edge && mz > -112 && mz < land.gate) continue;
      if (Math.abs(mx) < 16 && mz > 0 && mz < 112) continue;
      const q = [[x, z + S], [x + S, z + S], [x + S, z], [x, z + S], [x + S, z], [x, z]].map(([a, b]) => [a, (a === -land.edge || a === land.edge) && b <= land.gate && b >= -112 ? (b < land.face ? HILL : G) - 0.05 : Math.abs(a) <= 16 && b >= land.gate && b <= 112 ? G - 0.02 : outer(a, b), b]);
      for (let i = 0; i < 6; i += 3) {
        E1.set(q[i + 1][0] - q[i][0], q[i + 1][1] - q[i][1], q[i + 1][2] - q[i][2]);
        E2.set(q[i + 2][0] - q[i][0], q[i + 2][1] - q[i][1], q[i + 2][2] - q[i][2]);
        N.crossVectors(E1, E2).normalize();
        for (let k = 0; k < 3; k++) {
          const v = q[i + k];
          p.pos.push(...v);
          p.nor.push(N.x, N.y, N.z);
          p.uv.push(v[0] / 3.2, v[2] / 3.2);
          p.col.push(...colour(v[0], v[2], false).map((c) => c * 0.8));
          p.sky.push(1);
        }
      }
    }
  }

  // ---- The face of the hill, in great blocks, with the crypts' doors left open in it.
  {
    const doors = land.caves.filter((c) => c.look === 'door').map((c) => [c.rect[0], c.y, c.rect[2], c.top]);
    const z = land.face;
    for (const r of cut([-land.edge, G, land.edge, HILL], [...doors, [-4, G, 4, HILL]])) {
      const [nx, ny] = [Math.max(1, Math.round((r[2] - r[0]) / 1.5)), Math.max(1, Math.round((r[3] - r[1]) / 0.75))];
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
        const [x0, x1, y0, y1] = [r[0] + ((r[2] - r[0]) * i) / nx, r[0] + ((r[2] - r[0]) * (i + 1)) / nx, r[1] + ((r[3] - r[1]) * j) / ny, r[1] + ((r[3] - r[1]) * (j + 1)) / ny];
        const k = 0.66 + 0.4 * luck(x0 * 2.7, y0 * 3.3);
        const wet = (y) => 0.55 + 0.45 * smooth(G, G + 1.6, y);
        quad(batch, 'stone', [x0, y0, z, wet(y0)], [x1, y0, z, wet(y0)], [x1, y1, z, wet(y1)], [x0, y1, z, wet(y1)], [0, 0, 1], [STONE[0] * k, STONE[1] * k, STONE[2] * k], 0.6);
      }
    }
    for (let x = -46; x < 47; x += 6.2) if (Math.abs(x) > 5 && !doors.some((d) => x > d[0] - 1.6 && x < d[2] + 1.6)) batch.box('stone', x - 0.45, G, z, x + 0.45, HILL - 0.4, z + 0.55, { tint: OLD, sky: 0.6 });
    // The grand stair's steps, over the smooth ramp the rules walk on.
    const [x0, z0, x1, z1] = land.stairs;
    const n = 32;
    for (let i = 0; i < n; i++) {
      const [a, b] = [z1 - ((z1 - z0) * (i + 1)) / n, z1 - ((z1 - z0) * i) / n];
      const y = G + ((HILL - G) * (i + 0.5)) / n;
      batch.box('stone', x0, y - 0.3, a, x1, y, b + 0.03, { tint: STONE.map((v) => v * (0.72 + 0.4 * luck(i, 8))), sky: 0.8 });
    }
  }

  buildGraves(batch);
  buildRooms(batch, land);
  buildChurch(batch);

  // ---- Iron: on the walls round the yard, and before the terrace. The rules have a wall of air there.
  for (const b of level.world.boxes) {
    if (b.mat !== 'iron' || !b.see || b.building || b.bars) continue;
    const alongX = b.x1 - b.x0 > b.z1 - b.z0;
    const [a0, a1] = alongX ? [b.x0, b.x1] : [b.z0, b.z1];
    const c = alongX ? (b.z0 + b.z1) / 2 : (b.x0 + b.x1) / 2;
    const o = { tint: IRON, sky: 0.9 };
    const put = (u0, y0, u1, y1, t) => (alongX ? batch.box('iron', u0, y0, c - t, u1, y1, c + t, o) : batch.box('iron', c - t, y0, u0, c + t, y1, u1, o));
    const n = Math.round((a1 - a0) / 0.34);
    for (let i = 0; i <= n; i++) {
      const u = a0 + ((a1 - a0) * i) / n;
      put(u - 0.016, b.y0, u + 0.016, b.y0 + 1.75 + (i % 2) * 0.18, 0.016);
    }
    for (const y of [0.12, 1.5]) put(a0, b.y0 + y, a1, b.y0 + y + 0.05, 0.022);
    for (let u = a0; u <= a1 + 0.1; u += 6.4) {
      if (alongX) batch.box('stone', u - 0.32, b.y0 - 1.1, c - 0.36, u + 0.32, b.y0 + 2.1, c + 0.36, { tint: OLD, sky: 0.8 });
      else batch.box('stone', c - 0.36, b.y0 - 1.1, u - 0.32, c + 0.36, b.y0 + 2.1, u + 0.32, { tint: OLD, sky: 0.8 });
    }
  }
  // The gate's two posts: a ball on each, and the name over the way in.
  for (const s of [-1, 1]) {
    batch.box('stone', s * 2.5 - 0.65, G + 4.4, land.gate - 0.75, s * 2.5 + 0.65, G + 4.7, land.gate + 0.75, { tint: PALE, sky: 0.9 });
    batch.add('stone', new THREE.SphereGeometry(0.42, 10, 8), M.makeTranslation(s * 2.5, G + 5.1, land.gate), { tint: PALE, sky: 0.9 });
  }
  for (let i = 0; i < 16; i++) {
    const at = (t) => [-2 + t * 4, G + 4.5 + Math.sin(t * Math.PI) * 0.9, land.gate];
    for (const up of [0, 0.75]) limb(batch, 'iron', at(i / 16).map((v, k) => v + (k === 1 ? up : 0)), at((i + 1) / 16).map((v, k) => v + (k === 1 ? up : 0)), 0.03, 0.03, { tint: IRON, sky: 0.9 }, 5);
    limb(batch, 'iron', at(i / 16), at(i / 16).map((v, k) => v + (k === 1 ? 0.75 : 0)), 0.014, 0.014, { tint: IRON, sky: 0.9 }, 4);
  }

  // ---- What moves or stands many times over.
  const angels = GRAVES.filter((g) => g.kind === 'angel').map((g) => ({ ...g, yaw: g.x > 0 ? -Math.PI / 2 : Math.PI / 2, t: 0 }));
  const angelMesh = new THREE.InstancedMesh(angelShape(mats), mats.stone, angels.length);
  angelMesh.castShadow = angelMesh.receiveShadow = true;
  angelMesh.frustumCulled = false;
  const setAngel = (a, i) => angelMesh.setMatrixAt(i, M.compose(E1.set(a.x, a.y, a.z), Q.setFromAxisAngle(UP, a.yaw), E2.set(1, 1, 1)));
  angels.forEach(setAngel);
  group.add(angelMesh);

  // Trees beyond the wall, black on the sky.
  const far = new Batch(() => 0.8);
  tree(far, 0, 0, 0, 10, 3, 3);
  const farTrees = far.build(mats)[0].geometry;
  const spots = [];
  for (let i = 0; i < 150; i++) {
    const [x, z] = [(luck(i, 1) - 0.5) * 230, -150 + luck(i, 2) * 320];
    const out = Math.max(Math.abs(x) - land.edge, z - land.gate, -112 - z);
    if (out < 4 || out > 62 || (Math.abs(x) < 19 && z > 0)) continue;
    spots.push([x, outer(x, z), z, 0.8 + luck(i, 3) * 0.8, luck(i, 4) * 6.28]);
  }
  for (const [x, z] of [[-18.6, 95], [18.4, 98], [-19.5, 106], [19.2, 108]]) spots.push([x, G, z, 1.1, x]);
  const wood = new THREE.InstancedMesh(farTrees, mats.bark, spots.length);
  spots.forEach(([x, y, z, s, a], i) => wood.setMatrixAt(i, M.compose(E1.set(x, y, z), Q.setFromAxisAngle(UP, a), E2.set(s, s, s))));
  wood.castShadow = true;
  wood.frustumCulled = false;
  group.add(wood);

  // Dead grass, in tufts, between the stones.
  const blade = new Batch(() => 0.9);
  for (let i = 0; i < 6; i++) {
    const a = i * 1.05;
    const [dx, dz] = [Math.cos(a), Math.sin(a)];
    const tint = [0.3 + 0.1 * luck(i), 0.32, 0.2];
    quad(blade, 'plant', [dx * 0.05 - dz * 0.02, 0, dz * 0.05 + dx * 0.02], [dx * 0.05 + dz * 0.02, 0, dz * 0.05 - dx * 0.02], [dx * (0.16 + 0.05 * i % 0.1), 0.34 + luck(i, 2) * 0.22, dz * 0.18], [dx * (0.16 + 0.05 * i % 0.1), 0.34 + luck(i, 2) * 0.22, dz * 0.18], [0, 1, 0], tint, 0.9);
  }
  const tufts = [];
  for (let i = 0; i < 4200; i++) {
    const [x, z] = [(luck(i, 21) - 0.5) * 94, 20 + luck(i, 22) * 67];
    if (path(x, z) > 0.25 || OPEN.some((q) => x > q[0] - 0.2 && x < q[2] + 0.2 && z > q[1] - 0.2 && z < q[3] + 0.2)) continue;
    if (level.view.houses.some((h) => x > h.rect[0] - 0.4 && x < h.rect[2] + 0.4 && z > h.rect[1] - 0.4 && z < h.rect[3] + 0.4)) continue;
    tufts.push([x, z, 0.7 + luck(i, 23) * 1.1, luck(i, 24) * 6]);
  }
  const grassMat = skyLit(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  const grass = new THREE.InstancedMesh(blade.build({ plant: grassMat })[0].geometry, grassMat, tufts.length);
  tufts.forEach(([x, z, s, a], i) => grass.setMatrixAt(i, M.compose(E1.set(x, G, z), Q.setFromAxisAngle(UP, a), E2.set(s, s, s))));
  grass.frustumCulled = false;
  grass.receiveShadow = true;
  group.add(grass);

  // The black water.
  const waterMat = new THREE.MeshPhongMaterial({ color: '#060d0c', specular: '#5a5038', shininess: 60, transparent: true, opacity: 0.9 });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(DROWNED[2] - DROWNED[0], DROWNED[3] - DROWNED[1], 40, 60), waterMat);
  water.rotation.x = -Math.PI / 2;
  water.position.set((DROWNED[0] + DROWNED[2]) / 2, WATER, (DROWNED[1] + DROWNED[3]) / 2);
  group.add(water);

  // The lid over the founders' stair: it slides off to the side and leans there.
  const lidDoor = level.doors.findIndex((d) => d.look === 'lid');
  const solo = (build) => {
    const b = new Batch(() => 0.1);
    build(b);
    const g = new THREE.Group();
    for (const m of b.build(mats)) { m.castShadow = m.receiveShadow = true; g.add(m); }
    return g;
  };
  const lid = solo((b) => {
    const [w, d] = [LID[2] - LID[0] + 0.6, LID[3] - LID[1] + 0.3];
    b.box('stone', -w / 2, 0, -d / 2, w / 2, 0.16, d / 2, { tint: PALE, sky: 0.12 });
    b.box('stone', -w / 2 + 0.2, 0.16, -d / 2 + 0.2, w / 2 - 0.2, 0.24, d / 2 - 0.2, { tint: STONE, sky: 0.12 });
    b.box('stone', -0.12, 0.24, -d / 2 + 0.6, 0.12, 0.3, d / 2 - 0.6, { tint: PALE, sky: 0.12 });
    b.box('stone', -0.5, 0.24, -d / 2 + 1.2, 0.5, 0.3, -d / 2 + 1.45, { tint: PALE, sky: 0.12 });
  });
  const lidAt = [(LID[0] + LID[2]) / 2, G + 0.8, (LID[1] + LID[3]) / 2 - 0.1];
  const foot = solo((b) => b.box('stone', LID[0] - 0.28, 0, -0.14, LID[2] + 0.28, 0.8, 0.14, { tint: PALE, sky: 0.12 })); // the end he pushes away with it
  foot.position.set(0, G, LID[3] + 0.02);
  group.add(lid, foot);
  let lidA = 0;

  // The undertaker's coffins: open boxes on end, each with its lid on a hinge and a light behind it.
  const glowMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.3, 0.35) });
  const upright = COFFINS.map((q) => {
    const all = solo((b) => {
      const o = { tint: EBONY.map((v) => v * 0.6), sky: 0.05 };
      b.box('darkWood', -0.5, 0, -0.32, 0.5, 2.25, -0.26, o);
      for (const s of [-1, 1]) b.box('darkWood', s * 0.5 - (s > 0 ? 0.06 : 0), 0, -0.32, s * 0.5 + (s < 0 ? 0.06 : 0), 2.25, 0.24, { tint: EBONY, sky: 0.05 });
      b.box('darkWood', -0.5, 2.19, -0.32, 0.5, 2.25, 0.24, { tint: EBONY, sky: 0.05 });
      b.box('cloth', -0.44, 0.02, -0.26, 0.44, 2.19, -0.24, { tint: [0.24, 0.05, 0.06], sky: 0.05 });
    });
    all.position.set(q.x, PELL, q.z);
    all.rotation.y = (q.face === 90 ? 1 : q.face === 270 ? -1 : 0) * (Math.PI / 2);
    const hinge = new THREE.Group();
    hinge.position.set(-0.5, 0, 0.26);
    const leaf = solo((b) => {
      b.box('darkWood', 0, 0, 0, 1.0, 2.25, 0.07, { tint: EBONY.map((v) => v * 1.25), sky: 0.08 });
      b.box('iron', 0.44, 1.05, 0.07, 0.56, 1.85, 0.1, { tint: [0.9, 0.74, 0.4], sky: 0.2 });
      b.box('iron', 0.28, 1.5, 0.07, 0.72, 1.62, 0.1, { tint: [0.9, 0.74, 0.4], sky: 0.2 });
    });
    hinge.add(leaf);
    all.add(hinge);
    const light = new THREE.Mesh(new THREE.BoxGeometry(0.86, 2.1, 0.02), glowMat);
    light.position.set(0, 1.1, 0.2);
    light.visible = false;
    all.add(light);
    group.add(all);
    return { all, hinge, light, a: 0 };
  });
  const under = new THREE.PointLight('#ffb050', 0, 7, 1.6); // the light under the lid that creaks
  group.add(under);

  // The moon, down an old well into the great hall: a shaft one sees through, and its light on the floor.
  const [mx, mz, mr] = MOONWELL;
  const high = 10.8;
  const beamMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uT: { value: 0 } },
    vertexShader: 'varying vec3 vN; varying vec3 vV; varying float vY; varying vec3 vP;\nvoid main() { vY = uv.y; vP = position; vec4 p = modelViewMatrix * vec4( position, 1.0 ); vN = normalMatrix * normal; vV = - p.xyz; gl_Position = projectionMatrix * p; }',
    fragmentShader: 'uniform float uT; varying vec3 vN; varying vec3 vV; varying float vY; varying vec3 vP;\nvoid main() { float e = abs( dot( normalize( vN ), normalize( vV * vec3( 1.0, 0.0, 1.0 ) ) ) ); float s = 0.82 + 0.18 * sin( vP.x * 5.0 + vP.z * 3.0 + vP.y * 0.7 - uT * 0.5 ); float a = e * e * s * mix( 0.1, 0.34, vY ) * smoothstep( 0.0, 1.6, length( vV ) - 0.2 ); gl_FragColor = vec4( vec3( 0.34, 0.6, 0.86 ) * a, a ); }',
  });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(mr * 0.92, mr * 1.5, high, 28, 1, true), beamMat);
  beam.position.set(mx, LOW + high / 2, mz);
  const pool = (r, y, tint, soft) => {
    const g = new THREE.CircleGeometry(r, 32);
    const p = g.attributes.position;
    const c = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) c.set(tint.map((v) => (i ? v * soft : v)), i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    m.rotation.x = y > LOW + 5 ? Math.PI / 2 : -Math.PI / 2;
    m.position.set(mx, y, mz);
    return m;
  };
  // And through the five tall windows behind the altar, down over the choir and into the crossing, in the glass's own colours.
  const F = C.floor;
  const way = [0.2537, -0.3907, 0.8848]; // the way the moon shines (the sky's azimuth 344, height 23)
  const rays = { p: [], c: [] };
  const GLASS = [[0.5, 0.72, 0.9], [0.62, 0.6, 0.42], [0.42, 0.66, 0.6], [0.66, 0.44, 0.34]];
  const sheet = (a, b, c, d, tint, ks) => {
    for (const [q, k] of [[a, ks[0]], [b, ks[1]], [c, ks[2]], [a, ks[0]], [c, ks[2]], [d, ks[3]]]) {
      rays.p.push(...q);
      rays.c.push(...tint.map((v) => v * k));
    }
  };
  [-5, -2.5, 0, 2.5, 5].forEach((x, w) => {
    for (let i = 0; i < 9; i++) {
      const y = F + 5.5 + i;
      const long = Math.min((y - F - 0.1) / -way[1], 34);
      const tint = GLASS[(i + w) % 4];
      const N2 = 6;
      for (let j = 0; j < N2; j++) {
        const at = (t, u) => [x + u + way[0] * long * t, y + way[1] * long * t, C.end + 0.1 + way[2] * long * t];
        const k = (t) => 0.085 * (1 - t) ** 1.2 * Math.min(1, 0.35 + t * 3);
        for (const [u0, u1, e0, e1] of [[-0.75, 0, 0, 1], [0, 0.75, 1, 0]]) sheet(at(j / N2, u0), at(j / N2, u1), at((j + 1) / N2, u1), at((j + 1) / N2, u0), tint, [k(j / N2) * e0, k(j / N2) * e1, k((j + 1) / N2) * e1, k((j + 1) / N2) * e0]);
      }
    }
    // What of it reaches the crossing's floor.
    for (let i = 0; i < 6; i++) for (const s of [0, 1]) {
      const spot = (y) => (y - F) / -way[1];
      const [t0, t1] = [spot(F + 9.4 + i * 0.75), spot(F + 10.05 + i * 0.75)];
      const at = (t, u) => [x + u + way[0] * t, F + 0.025, C.end + way[2] * t];
      const tint = GLASS[(i * 3 + s + w) % 4];
      if (C.end + way[2] * t0 < C.choir + 0.2) continue;
      sheet(at(t0, -0.66 + s * 0.7), at(t0, -0.04 + s * 0.7), at(t1, -0.04 + s * 0.7), at(t1, -0.66 + s * 0.7), tint, [0.2, 0.2, 0.2, 0.2]);
    }
  });
  const rayGeo = new THREE.BufferGeometry();
  rayGeo.setAttribute('position', new THREE.Float32BufferAttribute(rays.p, 3));
  rayGeo.setAttribute('color', new THREE.Float32BufferAttribute(rays.c, 3));
  const rayMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
  const choirLight = new THREE.Mesh(rayGeo, rayMat);
  group.add(choirLight);

  const moonlight = [beam, pool(mr * 2.3, LOW + 0.012, [0.2, 0.33, 0.46], 0), pool(mr * 1.35, LOW + 0.014, [0.13, 0.2, 0.28], 0.75), pool(mr * 0.92, LOW + high - 0.015, [0.5, 0.78, 1.05], 0.9)];
  for (const m of moonlight) group.add(m);
  for (let i = 0; i < 20; i++) {
    // The well's rim, round its mouth in the vault.
    const [a, b] = [(i / 20) * Math.PI * 2, ((i + 1) / 20) * Math.PI * 2];
    const P = (q, r, y) => [mx + Math.cos(q) * r, y, mz + Math.sin(q) * r];
    const y = LOW + high - 0.3;
    const tint = STONE.map((v) => v * (0.8 + 0.4 * luck(i, 3)));
    quad(batch, 'stone', P(a, mr * 0.95, y), P(b, mr * 0.95, y), P(b, mr * 1.4, y), P(a, mr * 1.4, y), [0, -1, 0], tint, 0.5);
    quad(batch, 'stone', P(a, mr * 1.4, y), P(b, mr * 1.4, y), P(b, mr * 1.4, y + 0.3), P(a, mr * 1.4, y + 0.3), [Math.cos(a), 0, Math.sin(a)], tint, 0.12);
    quad(batch, 'stone', P(a, mr * 0.95, y), P(b, mr * 0.95, y), P(b, mr * 0.95, y + 0.3), P(a, mr * 0.95, y + 0.3), [-Math.cos(a), 0, -Math.sin(a)], tint, 1);
  }

  // ---- What lies far under the hill is not drawn from the hill, nor the hill from down there.
  const LOWEST = 14.6; // under it: the dungeons
  // (The chapel of bones is the highest of them, and the graves do not reach over it: its roof belongs to it.)
  // South of the hill's face too: the western gallery and the foot of the long stair reach under the yard (until 2026-12-28 their
  // south walls were drawn with the yard, and from the passage between them one saw the sky).
  const isDeep = (x, y, z) => (z < land.face + 1 || y < 9) && y < (z < -12 && z > -66 && Math.abs(x) > 7 ? 17.5 : LOWEST);
  const above = new THREE.Group();
  const deep = new THREE.Group();
  above.name = 'above';
  deep.name = 'deep';
  const shaft = new THREE.Group(); // the long stair: all that one sees of the dungeon from the cathedral
  shaft.name = 'shaft';
  const inShaft = (x, z) => Math.abs(x) < 3.4 && z > -19 && z < 21;
  for (const o of [...group.children]) (o === water || moonlight.includes(o) ? deep : above).add(o);
  group.add(above, deep, shaft);
  const flames = new Map(); // a lamp → the corners of its flames in the lit pictures: { p (positions), list: [[corner, x, y, z]] }
  /** The batch's pictures cut in two at that height; and which flame is whose, so that it can go out. */
  const finish = (meshes, lamps) => {
    for (const mesh of meshes) {
      const p = mesh.geometry.attributes.position;
      const of = [[], [], []];
      for (let i = 0; i < p.count; i += 3) {
        const [x, y, z] = [0, 1, 2].map((k) => (p.getComponent(i, k) + p.getComponent(i + 1, k) + p.getComponent(i + 2, k)) / 3);
        of[isDeep(x, y, z) ? (inShaft(x, z) ? 2 : 1) : 0].push(i);
      }
      of.forEach((list, side) => {
        if (!list.length) return;
        const g = new THREE.BufferGeometry();
        for (const [name, a] of Object.entries(mesh.geometry.attributes)) {
          const n = a.itemSize;
          const out = new Float32Array(list.length * 3 * n);
          list.forEach((i, k) => out.set(a.array.subarray(i * n, (i + 3) * n), k * 3 * n));
          g.setAttribute(name, new THREE.BufferAttribute(out, n));
        }
        g.computeBoundingSphere();
        const m = new THREE.Mesh(g, mesh.material);
        m.castShadow = !side;
        m.receiveShadow = !side;
        m.name = `${mesh.name}:${['above', 'deep', 'shaft'][side]}`;
        [above, deep, shaft][side].add(m);
        if (mesh.name !== 'batch:glow') return;
        const q = g.attributes.position;
        for (let i = 0; i < q.count; i += 3) {
          let best = null;
          let near = 0.75;
          for (const l of lamps) {
            const d = Math.hypot(l.x - q.getX(i), (l.y - q.getY(i)) * 0.8, l.z - q.getZ(i));
            if (d < near) [best, near] = [l, d];
          }
          if (!best) continue;
          if (!flames.has(best)) flames.set(best, []);
          for (let k = 0; k < 3; k++) flames.get(best).push([q, i + k, q.getX(i + k), q.getY(i + k), q.getZ(i + k)]);
        }
      });
      mesh.geometry.dispose();
    }
  };
  const byLid = (x, z) => x > -18 && x < -6.5 && z > -10 && z < 13.5; // the stair under the founders' lid
  const byStair = (x, z) => Math.abs(x) < 7 && z > -22 && z < 21; // the long stair up into the nave
  // From the rooms at the foot of the two stairs one sees up only where the eye looks in under the stair's roof: a wedge that grows with
  // the distance, and only while the stair is in the picture. Until 2026-12-29 the first hall, and the passage beside the long stair, always
  // drew the yard over them: 270 000 triangles nobody saw.
  const upLid = (x, y, z) => y > U && z > -12.6 && z < LID[3] + 0.5 && Math.abs(x - (LID[0] + LID[2]) / 2) < 1.1 + Math.max(0, -3.2 - z) / 3;
  const upStair = (x, z) => z > 0 && z < 24.3 && Math.abs(x) < 2.3 + (Math.max(0, z - 8) * 4) / 7;
  const STAIRS = [new THREE.Box3(new THREE.Vector3(LID[0] - 0.5, U, -3.7), new THREE.Vector3(LID[2] + 0.5, G + 2, LID[3] + 0.5)), new THREE.Box3(new THREE.Vector3(-2.5, LOW, -16.5), new THREE.Vector3(2.5, NAVE + 2, 18.5))];
  const sight = new THREE.Frustum();
  const sees = new THREE.Matrix4();
  let up = true; // does the eye see up out of the ground? Asked once a frame
  const seesUp = (x, y, z, camera) => {
    if (y > 13) return true;
    const stair = upLid(x, y, z) ? STAIRS[0] : upStair(x, z) ? STAIRS[1] : null;
    if (!stair) return false;
    return stair.containsPoint(camera.position) || sight.setFromProjectionMatrix(sees.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)).intersectsBox(stair);
  };
  const seesRooms = (x, y, z) => y < LOWEST || (y < 19 && (byLid(x, z) || byStair(x, z)));
  const seesShaft = (x, y, z) => y > 19 && Math.abs(x) < 12.5 && z > -40 && z < -4;
  const seesDeep = (x, y, z) => seesRooms(x, y, z) || seesShaft(x, y, z);
  const eye = { x: 0, y: 99, z: 0 };

  const height = (x, z) => (Math.abs(x) < land.edge && z > -112 && z < land.gate ? (z < land.face ? HILL : x > land.stairs[0] && x < land.stairs[2] && z < land.stairs[3] ? G + ((HILL - G) * (land.stairs[3] - z)) / (land.stairs[3] - land.stairs[1]) : G) : Math.abs(x) < 16 && z >= land.gate && z < 112 ? G : outer(x, z));
  const look = new THREE.Vector3();
  return {
    group,
    shape: { height },
    site: { grow: () => null }, // no sage here: his own dead grass stands in its place
    finish,
    /** How far under the ground the eye is, 0 to 1: how much of the sky's light, the mist and the haze is gone. */
    depth(x, y, z) {
      if (z < -56 && Math.abs(x) < 12 && y > 14 && y < 19.5) return 1; // Pell's vault
      if (y < 13.5) return 1;
      return y < 21 && z < land.face ? 0.8 * smooth(0, 3, land.face - z) : smooth(15.5, 13.5, y);
    },
    /** Is the eye in the cathedral, 0 to 1? The night comes in by a hundred windows: one sees how high it is. */
    nave: (x, y, z) => (y > 21 && z > C.end && z < C.front && Math.abs(x) < (z > C.cross ? 13 : z > C.choir ? C.arms : C.quire + 0.9) ? smooth(0, 3, C.front - z) : 0),
    /** Can what stands at that height be seen from where the eye is? */
    seen: (y) => (y < LOWEST ? seesDeep(eye.x, eye.y, eye.z) : up),
    /** Does that lamp light anything the eye sees? Its light would go through floors. */
    lit: (l) => Math.abs(l.y - eye.y) < (eye.y > 21 ? 13 : 7.5) && (l.y < LOWEST) === (eye.y < LOWEST),
    update(g, dt, t, camera) {
      eye.x = camera.position.x;
      eye.y = camera.position.y;
      eye.z = camera.position.z;
      above.visible = up = seesUp(eye.x, eye.y, eye.z, camera);
      choirLight.visible = eye.y > 20 && eye.z < C.front;
      deep.visible = seesRooms(eye.x, eye.y, eye.z);
      shaft.visible = seesDeep(eye.x, eye.y, eye.z);
      for (const [lamp, list] of flames) {
        if (!!lamp.out === !!lamp.dark) continue;
        lamp.dark = !!lamp.out;
        for (const [p, i, x, y, z] of list) {
          if (lamp.dark) p.setXYZ(i, lamp.x, lamp.y - 0.5, lamp.z);
          else p.setXYZ(i, x, y, z);
          p.needsUpdate = true;
        }
      }
      // The angels: they turn while nobody looks.
      camera.getWorldDirection(look);
      let turned = false;
      if (dt > 0 && camera.position.y > 14) angels.forEach((a, i) => {
        const [dx, dy, dz] = [a.x - camera.position.x, a.y + 1.6 - camera.position.y, a.z - camera.position.z];
        const d = Math.hypot(dx, dy, dz);
        if (d > 24 || d < 1.2) return;
        const seen = (dx * look.x + dy * look.y + dz * look.z) / d > 0.35;
        a.t = seen ? 0 : a.t + dt;
        if (a.t < 0.7) return;
        const want = Math.atan2(-dx, -dz);
        if (Math.abs(Math.atan2(Math.sin(want - a.yaw), Math.cos(want - a.yaw))) < 0.1) return;
        a.yaw = want;
        setAngel(a, i);
        turned = true;
      });
      if (turned) angelMesh.instanceMatrix.needsUpdate = true;
      if (camera.position.y < 9) {
        beamMat.uniforms.uT.value = t;
        const p = water.geometry.attributes.position;
        if (dt > 0) {
          for (let i = 0; i < p.count; i++) p.setZ(i, 0.012 * Math.sin(p.getX(i) * 2.1 + t * 0.9) + 0.01 * Math.sin(p.getY(i) * 2.7 - t * 0.7));
          p.needsUpdate = true;
          water.geometry.computeVertexNormals();
        }
      }
      const open = g?.doors[lidDoor]?.open ? 1 : 0;
      lidA = open ? Math.min(1, lidA + dt / 1.5) : 0;
      const e = smooth(0, 1, lidA);
      lid.position.set(lidAt[0] + e * 1.75, lidAt[1] - smooth(0.6, 1, lidA) * 0.36, lidAt[2] + e * 0.25);
      lid.rotation.set(0, e * 0.16, -smooth(0.6, 1, lidA) * 0.62);
      foot.visible = lidA < 0.02;
      // The coffins: one creaks and is lit from within, one has just let him out.
      const pell = g?.enemies.find((o) => o.fight?.kind === 'coffins');
      const f = pell?.fight;
      under.intensity = 0;
      upright.forEach((q, i) => {
        const creaks = f?.lid && f.lid.i === i;
        const his = f && f.at === i && pell.alive && (pell.act === 'step' || pell.act === 'enter');
        const want = creaks ? 0.12 + 0.05 * Math.sin(t * 31) : his ? 1 : 0;
        q.a += (want - q.a) * Math.min(1, dt * (creaks ? 14 : his ? 9 : 4));
        q.hinge.rotation.y = -q.a * 1.9;
        q.light.visible = !!creaks;
        if (creaks) {
          under.position.set(COFFINS[i].x * 0.9, PELL + 0.5, COFFINS[i].z + (COFFINS[i].face === 180 ? 0.9 : 0));
          under.intensity = 16;
        }
      });
    },
    dispose() {
      rayMat.dispose();
      waterMat.dispose();
      for (const m of moonlight) m.material.dispose();
      glowMat.dispose();
      grassMat.dispose();
    },
  };
}
