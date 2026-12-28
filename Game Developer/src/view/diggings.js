// Rock with rooms dug out of it, as one sees it from inside: a plan's `dug` ({ open: [[west, north, east, south, how
// high]], pillars: [[x, z, width, depth, high]], heaps: [[x, z, width, high, depth]], fronts: [{ z, from, to, high,
// faces }] }, the plan's own metres). The rules know flat walls (src/data/mine.js); the picture is rough, a hand's
// breadth in and out of them. Every corner is moved by where it stands in the world, so two walls that meet keep meeting.
// Wade, GD, 2026-12-28; a stand-in until Virgil, AD's.

import * as THREE from 'three';
import { rockGeometry } from './props.js';

const STEP = 0.85; // metres between two corners
const DEEP = 0.17; // how far a corner may stand off the flat wall

const h3 = (a, b, c, s) => {
  let h = (s ^ Math.imul(a, 374761393) ^ Math.imul(b, 668265263) ^ Math.imul(c, 1274126177)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
/** A corner's own way off the wall, the same for every wall it belongs to. */
function off(x, y, z) {
  const [a, b, c] = [Math.round(x * 40), Math.round(y * 40), Math.round(z * 40)];
  const foot = y < 0.02 ? 0 : 1; // the foot of a wall stays on the ground
  return [(h3(a, b, c, 11) - 0.5) * 2 * DEEP, foot * (h3(a, b, c, 23) - 0.5) * 1.6 * DEEP, (h3(a, b, c, 37) - 0.5) * 2 * DEEP];
}

/** The lines the corners stand on between a and b: every STEP metres, and wherever something begins or ends. */
function lines(a, b, all) {
  const out = all.filter((v) => v > a + 1e-4 && v < b - 1e-4);
  return [a, ...out, b];
}
function grid(marks, from, to) {
  const m = [...new Set(marks.map((v) => Math.round(v * 1000) / 1000))].sort((p, q) => p - q);
  const out = [...m];
  for (let v = Math.ceil(from / STEP) * STEP; v < to; v += STEP) if (!m.some((q) => Math.abs(q - v) < 0.3)) out.push(v);
  return out.sort((p, q) => p - q);
}

/** Paints it into the batch. `place`: (x, z) → the world's [x, z]; `quarter`: how the plan is turned, in quarters; `up`: its floor. */
export function digOut(batch, dug, place, up = 0, tint = [1, 1, 1]) {
  const { open, pillars = [], heaps = [], fronts = [] } = dug;
  const all = [...open.map((r) => [r[0], r[2]]), ...pillars.map((p) => [p[0] - p[2] / 2, p[0] + p[2] / 2]), ...fronts.map((f) => [f.from, f.to])].flat();
  const deep = [...open.map((r) => [r[1], r[3]]), ...pillars.map((p) => [p[1] - p[3] / 2, p[1] + p[3] / 2]), ...fronts.map((f) => [f.z, f.z])].flat();
  const tall = [0, ...open.map((r) => r[4]), ...fronts.map((f) => f.high)];
  const [X, Z, Y] = [grid(all, Math.min(...all), Math.max(...all)), grid(deep, Math.min(...deep), Math.max(...deep)), grid(tall, 0, Math.max(...tall))];
  const pos = [];
  const col = [];
  const put = (p) => {
    const d = off(...p);
    const [x, z] = place(p[0] + d[0], p[2] + d[2]);
    pos.push(x, up + p[1] + d[1], z);
  };
  /** One field of a wall, its corners in turn as seen from the room; it is a little lighter or darker than the next. */
  const field = (a, b, c, d, n) => {
    const mid = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];
    for (const three of h3(...mid.map((v) => Math.round(v * 40)), 5) > 0.5 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]]) {
      for (const p of three) put(p);
      const k = 0.78 + 0.34 * h3(Math.round(three[0][0] * 40) + n, Math.round(three[1][1] * 40), Math.round(three[2][2] * 40), 71);
      const vein = 0.94 + 0.12 * Math.sin(mid[1] * 2.1 + mid[0] * 0.35 + mid[2] * 0.2); // the layers it lies in
      for (let i = 0; i < 3; i++) col.push(tint[0] * k * vein, tint[1] * k * vein, tint[2] * k * vein);
    }
  };
  /** An upright wall along x ('x', at z) or along z ('z', at x), seen from the side `see` (1: from the greater side). */
  const wall = (runs, at, a, b, y0, y1, see) => {
    const U = lines(a, b, runs === 'x' ? X : Z);
    const V = lines(y0, y1, Y);
    for (let i = 1; i < U.length; i++) for (let j = 1; j < V.length; j++) {
      const p = (u, v) => (runs === 'x' ? [u, v, at] : [at, v, u]);
      const q = [p(U[i - 1], V[j - 1]), p(U[i], V[j - 1]), p(U[i], V[j]), p(U[i - 1], V[j])];
      if ((runs === 'x') === (see > 0)) field(...q, i);
      else field(q[1], q[0], q[3], q[2], i);
    }
  };
  open.forEach((r, n) => {
    const [x0, z0, x1, z1, high] = r;
    for (const [runs, at, a, b, see] of [['x', z0, x0, x1, 1], ['x', z1, x0, x1, -1], ['z', x0, z0, z1, 1], ['z', x1, z0, z1, -1]]) {
      // Where another room begins on the other side of this line there is no wall, but what hangs over its lower roof.
      const doors = open.filter((o, m) => m !== n).map((o) => {
        const [lo, hi, from, to] = runs === 'x' ? [o[1], o[3], o[0], o[2]] : [o[0], o[2], o[1], o[3]];
        const beyond = see > 0 ? at - 0.02 : at + 0.02;
        return lo < beyond && hi > beyond ? [Math.max(a, from), Math.min(b, to), o[4]] : null;
      }).filter((q) => q && q[1] - q[0] > 0.01);
      const cuts = [...new Set([a, b, ...doors.flatMap((q) => [q[0], q[1]])])].sort((p, q) => p - q);
      for (let i = 1; i < cuts.length; i++) {
        const mid = (cuts[i - 1] + cuts[i]) / 2;
        const over = Math.max(0, ...doors.filter((q) => q[0] < mid && q[1] > mid).map((q) => q[2]));
        // The mouth and the way out: open to the air at a front's own line.
        if (over === 0 && runs === 'x' && fronts.some((f) => Math.abs(f.z - at) < 0.01)) continue;
        if (over < high) wall(runs, at, cuts[i - 1], cuts[i], over, high, see);
      }
    }
    const [U, V] = [lines(x0, x1, X), lines(z0, z1, Z)];
    for (let i = 1; i < U.length; i++) for (let j = 1; j < V.length; j++) field([U[i - 1], high, V[j - 1]], [U[i], high, V[j - 1]], [U[i], high, V[j]], [U[i - 1], high, V[j]], j);
  });
  for (const [x, z, w, d, high] of pillars) {
    wall('x', z + d / 2, x - w / 2, x + w / 2, 0, high, 1);
    wall('x', z - d / 2, x - w / 2, x + w / 2, 0, high, -1);
    wall('z', x + w / 2, z - d / 2, z + d / 2, 0, high, 1);
    wall('z', x - w / 2, z - d / 2, z + d / 2, 0, high, -1);
  }
  // The hill's outside where one sees it, with the hole in it.
  for (const f of fronts) {
    const hole = open.find((r) => Math.abs((f.faces === 's' ? r[3] : r[1]) - f.z) < 0.01);
    const see = f.faces === 's' ? 1 : -1;
    for (const [a, b, y] of [[f.from, hole[0], 0], [hole[0], hole[2], hole[4]], [hole[2], f.to, 0]]) wall('x', f.z, a, b, y, f.high, see);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  batch.add('rock', g, new THREE.Matrix4(), { scale: 4.4, flat: true, sky: 0.12 });
  g.dispose();
  heaps.forEach(([x, z, w, high, d], n) => {
    const s = rockGeometry(w * 1.05, high, d * 1.05, 900 + n * 13, 0.75, 0.13);
    const [wx, wz] = place(x, z);
    batch.add('rock', s, new THREE.Matrix4().makeTranslation(wx, up, wz), { scale: 3.4, flat: true, sky: 0.12, tint: tint.map((v) => v * (0.86 + 0.2 * h3(n, 3, 5, 9))) });
    s.dispose();
  });
}
