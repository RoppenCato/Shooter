// The rock inside a mountain: the walls, roofs and floors of the rooms and runs cut into it (land.caves, src/data/land.js).
// Robin, 2026-12-27: "have caves going in the mountain and connect to different places". The rules know them as plain boxes
// of air; here their sides are broken up into rough stone that never leans farther in than a hand or two. Wade, GD's
// stand-in: Virgil, AD's stone (assets/models/alpine/mine.js) is drawn in its place, and only its lids are left of it.

import * as THREE from 'three';
import { chill, skyLit } from './batch.js';

const STEP = 1.15;
const UV = 5;

const fract = (v) => v - Math.floor(v);
const luck = (x, y, z) => fract(Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453);
/** Rough, and the same for every face that meets at a corner. */
const rough = (x, y, z, k) => luck(Math.round(x * 50) / 50 + k * 17.3, Math.round(y * 50) / 50, Math.round(z * 50) / 50) - 0.5;

/** The cuts along one way: its two ends, the ends of its neighbours, and enough between them. */
function cuts(lo, hi, others) {
  const marks = [lo, hi, ...others.filter((v) => v > lo + 0.02 && v < hi - 0.02)].sort((a, b) => a - b).filter((v, i, all) => !i || v - all[i - 1] > 0.02);
  const out = [];
  for (let i = 0; i < marks.length - 1; i++) {
    const n = Math.max(1, Math.round((marks[i + 1] - marks[i]) / STEP));
    for (let j = 0; j < n; j++) out.push(marks[i] + ((marks[i + 1] - marks[i]) * j) / n);
  }
  out.push(hi);
  return out;
}

export function buildCaves(land, map) {
  const caves = land.caves.map((c) => ({ lo: [c.rect[0], c.y, c.rect[1]], hi: [c.rect[2], c.top, c.rect[3]], hall: !!c.hall }));
  const mouths = (land.mouths ?? []).map((m) => ({ lo: [m.rect[0], m.y0, m.rect[1]], hi: [m.rect[2], m.y1, m.rect[3]] }));
  const inside = (v, p, e = 0) => p[0] > v.lo[0] - e && p[0] < v.hi[0] + e && p[1] > v.lo[1] - e && p[1] < v.hi[1] + e && p[2] > v.lo[2] - e && p[2] < v.hi[2] + e;
  const marks = [0, 1, 2].map((k) => [...caves, ...mouths].flatMap((v) => [v.lo[k], v.hi[k]]));
  /** How far a place is from the light of day. */
  const toDay = (p) => mouths.reduce((d, m) => Math.min(d, Math.hypot(...[0, 1, 2].map((k) => Math.max(m.lo[k] - p[k], 0, p[k] - m.hi[k])))), 99);
  /** How far aside of a pit that is open to the sky: under it the day falls all the way down. */
  const pits = (land.mouths ?? []).filter((m) => m.up);
  const toPit = (p) => pits.reduce((d, m) => Math.min(d, Math.hypot(Math.max(m.rect[0] - p[0], 0, p[0] - m.rect[2]), Math.max(m.rect[1] - p[2], 0, p[2] - m.rect[3]))), 99);
  const onFloor = (p) => caves.some((c) => Math.abs(p[1] - c.lo[1]) < 0.02 && inside(c, [p[0], c.lo[1] + 0.5, p[2]], 0.02));

  const pos = [];
  const nor = [];
  const uv = [];
  const col = [];
  const sky = [];
  const seen = new Map();
  /** A corner as it is drawn: moved a little, but not where the ground is walked nor at a mouth. */
  const corner = (p) => {
    const key = p.map((v) => Math.round(v * 100)).join(',');
    let q = seen.get(key);
    if (q) return q;
    const day = toDay(p);
    const big = caves.some((c) => c.hall && inside(c, p, 0.02)) ? 0.55 : 0.36;
    const k = big * Math.min(1, day / 1.4);
    const floor = onFloor(p);
    q = { at: [p[0] + rough(...p, 1) * k * (floor ? 0.5 : 1), p[1] + (floor ? 0 : rough(...p, 2) * k), p[2] + rough(...p, 3) * k * (floor ? 0.5 : 1)], sky: (big > 0.5 ? 0.2 : 0.09) + 0.5 * Math.exp(-day / 3) + (big > 0.5 ? 0.3 * Math.exp(-toPit(p) / 4) : 0), k: 0.8 + 0.3 * luck(p[0], p[1] * 0.7, p[2]) };
    seen.set(key, q);
    return q;
  };
  const e1 = new THREE.Vector3();
  const e2 = new THREE.Vector3();
  const n = new THREE.Vector3();
  const tri = (a, b, c, to, axis, floor) => {
    e1.set(b.at[0] - a.at[0], b.at[1] - a.at[1], b.at[2] - a.at[2]);
    e2.set(c.at[0] - a.at[0], c.at[1] - a.at[1], c.at[2] - a.at[2]);
    n.crossVectors(e1, e2).normalize();
    if (n.getComponent(axis) * to < 0) {
      [b, c] = [c, b];
      n.negate();
    }
    for (const v of [a, b, c]) {
      pos.push(...v.at);
      nor.push(n.x, n.y, n.z);
      uv.push(axis === 0 ? v.at[2] / UV : v.at[0] / UV, axis === 1 ? v.at[2] / UV : v.at[1] / UV);
      // Cold stone; the trodden floor paler and browner.
      const t = floor ? [0.92, 0.86, 0.82] : [0.8, 0.84, 0.98];
      col.push(t[0] * v.k, t[1] * v.k, t[2] * v.k);
      sky.push(v.sky);
    }
  };
  for (const c of caves) {
    for (const axis of [0, 1, 2]) {
      const [u, v] = [(axis + 1) % 3, (axis + 2) % 3];
      const us = cuts(c.lo[u], c.hi[u], marks[u]);
      const vs = cuts(c.lo[v], c.hi[v], marks[v]);
      for (const side of [-1, 1]) {
        const at = side < 0 ? c.lo[axis] : c.hi[axis];
        for (let i = 0; i < us.length - 1; i++) for (let j = 0; j < vs.length - 1; j++) {
          const mid = [0, 0, 0];
          mid[axis] = at + side * 0.05;
          mid[u] = (us[i] + us[i + 1]) / 2;
          mid[v] = (vs[j] + vs[j + 1]) / 2;
          if (caves.some((o) => o !== c && inside(o, mid)) || mouths.some((m) => inside(m, mid))) continue;
          const P = (a, b) => {
            const p = [0, 0, 0];
            p[axis] = at;
            p[u] = a;
            p[v] = b;
            return corner(p);
          };
          const [a, b, d, f] = [P(us[i], vs[j]), P(us[i + 1], vs[j]), P(us[i + 1], vs[j + 1]), P(us[i], vs[j + 1])];
          const floor = axis === 1 && side < 0;
          if ((i + j) % 2) {
            tri(a, b, d, -side, axis, floor);
            tri(a, d, f, -side, axis, floor);
          } else {
            tri(a, b, f, -side, axis, floor);
            tri(b, d, f, -side, axis, floor);
          }
        }
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('skyVis', new THREE.Float32BufferAttribute(sky, 1));
  g.computeBoundingSphere();
  const mesh = new THREE.Mesh(g, chill(skyLit(new THREE.MeshLambertMaterial({ map, vertexColors: true, side: THREE.DoubleSide }))));
  mesh.name = 'land-caves';
  mesh.receiveShadow = true;
  mesh.castShadow = true;
  // Round each hall a box that nobody sees and no sun gets through: a low sun found the seams of the roof.
  for (const c of caves) {
    if (!c.hall) continue;
    const m = 0.7;
    const [w, h, d] = [0, 1, 2].map((i) => c.hi[i] - c.lo[i] + 2 * m);
    const lid = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }));
    lid.position.set(...[0, 1, 2].map((i) => (c.hi[i] + c.lo[i]) / 2));
    lid.castShadow = true;
    mesh.add(lid);
  }
  return mesh;
}
