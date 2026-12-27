// The picture of each thing that stands about in a level (src/data/props.js says what the body and the bullet
// feel of it). Everything is put together from boxes, drums and lumps in code: Wade, GD's stand-ins until
// Virgil, AD delivers models. A thing is measured from its own middle on the ground, x along its width.

import * as THREE from 'three';
import { makeRng, next, range, hash } from '../sim/rand.js';
import { PALETTE } from '../data/skies.js';
import { rgb } from './batch.js';

const UNIT_BOX = new THREE.BoxGeometry(1, 1, 1).toNonIndexed();
const P = new THREE.Vector3();
const Q = new THREE.Quaternion();
const SC = new THREE.Vector3();
const EU = new THREE.Euler();

/** A handful of helpers that put shapes into the batch, in the thing's own space. */
class Kit {
  constructor(batch, base, sky, tone) {
    this.batch = batch;
    this.base = base;
    this.sky = sky;
    this.tone = tone;
  }

  m(x, y, z, o = {}, sx = 1, sy = 1, sz = 1) {
    return new THREE.Matrix4().compose(P.set(x, y, z), Q.setFromEuler(EU.set(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0, 'YXZ')), SC.set(sx, sy, sz)).premultiply(this.base);
  }

  opts(o, flat) {
    const k = this.tone * (o.k ?? 1);
    const t = o.tint ?? [1, 1, 1];
    return { sky: this.sky, tint: [t[0] * k, t[1] * k, t[2] * k], scale: o.scale, flat };
  }

  /** A box: its middle on the ground (cx, cz), its foot (y0), then wide, high, deep. */
  box(mat, cx, y0, cz, w, h, d, o = {}) {
    this.batch.add(mat, UNIT_BOX, this.m(cx, y0 + h / 2, cz, o, w, h, d), this.opts(o, true));
  }

  /** A drum or a cone standing on y0: r0 at the foot, r1 at the top. */
  cyl(mat, cx, y0, cz, r0, r1, h, o = {}) {
    const g = new THREE.CylinderGeometry(r1, r0, h, o.seg ?? 10, 1, !!o.open);
    this.batch.add(mat, g, this.m(cx, y0 + h / 2, cz, o), this.opts(o, !!o.flat));
    g.dispose();
  }

  /** A lump: a rough ball, squashed as asked. */
  ball(mat, cx, cy, cz, r, o = {}) {
    const g = new THREE.IcosahedronGeometry(r, o.detail ?? 0);
    this.batch.add(mat, g, this.m(cx, cy, cz, o, o.sx ?? 1, o.sy ?? 1, o.sz ?? 1), this.opts(o, true));
    g.dispose();
  }

  geo(mat, g, o = {}) {
    this.batch.add(mat, g, this.m(o.x ?? 0, o.y ?? 0, o.z ?? 0, o), this.opts(o, o.flat !== false));
  }
}

function h3(s, a, b, c) {
  let h = (s ^ Math.imul(a, 374761393) ^ Math.imul(b, 668265263) ^ Math.imul(c, 1274126177)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** A rock or a cliff that fills its box: flat on top (a man can stand there), rough and leaning in at the sides. */
export function rockGeometry(w, h, d, seed, grain = 1.4, rough = 0.22) {
  const g = new THREE.BoxGeometry(w, h, d, Math.max(2, Math.round(w / grain)), Math.max(2, Math.round(h / grain)), Math.max(2, Math.round(d / grain))).toNonIndexed();
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const ox = pos.getX(i);
    const oy = pos.getY(i) + h / 2;
    const oz = pos.getZ(i);
    const a = Math.round(ox * 16);
    const b = Math.round(oy * 16);
    const c = Math.round(oz * 16);
    const top = oy / h;
    const lean = 1.04 - 0.1 * top * top;
    const side = Math.abs(ox) > w / 2 - 0.01 || Math.abs(oz) > d / 2 - 0.01 ? 1 : 0.35;
    const x = ox * lean + (h3(seed, a, b, c) - 0.5) * rough * 2 * side;
    const z = oz * lean + (h3(seed + 7, a, b, c) - 0.5) * rough * 2 * side;
    const y = top > 0.99 || top < 0.01 ? oy : oy + (h3(seed + 13, a, b, c) - 0.5) * rough * 1.6;
    pos.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals();
  return g;
}

const SAGE = PALETTE.sage.map((c) => rgb(c));
const LEAVES = PALETTE.leaves.map((c) => rgb(c));
const CACTUS = PALETTE.cactus.map((c) => rgb(c));
/** The colours bottles come in: brown, green, blue, red, and the pale of a drinking glass last. */
export const GLASS = [rgb('#7a4a1c'), rgb('#3f5c3a'), rgb('#2d4c6a'), rgb('#8a2f22'), rgb('#c7bea0')];

const BUILD = {
  barrel(k) {
    k.cyl('darkWood', 0, 0, 0, 0.27, 0.33, 0.475, { seg: 12, scale: 1.1 });
    k.cyl('darkWood', 0, 0.475, 0, 0.33, 0.27, 0.475, { seg: 12, scale: 1.1 });
    for (const y of [0.1, 0.46, 0.82]) {
      const r = 0.27 + 0.06 * (1 - Math.abs(y + 0.02 - 0.475) / 0.475) + 0.008;
      k.cyl('iron', 0, y, 0, r, r, 0.04, { seg: 12 });
    }
  },
  crate(k) {
    k.box('planks', 0, 0.02, 0, 0.84, 0.86, 0.84, { scale: 1.1 });
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.box('darkWood', sx * 0.41, 0, sz * 0.41, 0.08, 0.9, 0.08);
    for (const y of [0, 0.82]) {
      k.box('darkWood', 0, y, -0.41, 0.9, 0.08, 0.08);
      k.box('darkWood', 0, y, 0.41, 0.9, 0.08, 0.08);
      k.box('darkWood', -0.41, y, 0, 0.08, 0.08, 0.9);
      k.box('darkWood', 0.41, y, 0, 0.08, 0.08, 0.9);
    }
  },
  trough(k) {
    k.box('darkWood', 0, 0.1, 0, 2.0, 0.07, 0.7);
    k.box('darkWood', 0, 0.1, -0.32, 2.0, 0.45, 0.06);
    k.box('darkWood', 0, 0.1, 0.32, 2.0, 0.45, 0.06);
    k.box('darkWood', -0.97, 0.1, 0, 0.06, 0.45, 0.7);
    k.box('darkWood', 0.97, 0.1, 0, 0.06, 0.45, 0.7);
    k.box('water', 0, 0.42, 0, 1.88, 0.04, 0.58);
    k.box('darkWood', -0.75, 0, 0, 0.1, 0.1, 0.8);
    k.box('darkWood', 0.75, 0, 0, 0.1, 0.1, 0.8);
  },
  hitch(k) {
    k.box('darkWood', -1.15, 0, 0, 0.13, 1.0, 0.13);
    k.box('darkWood', 1.15, 0, 0, 0.13, 1.0, 0.13);
    k.cyl('darkWood', 0, 0.88 - 1.3, 0, 0.05, 0.05, 2.6, { rz: Math.PI / 2, seg: 8 });
  },
  hay(k) {
    k.box('hay', 0, 0, 0, 1.3, 0.8, 0.8, { scale: 1.2 });
    k.box('darkWood', -0.35, 0, 0, 0.03, 0.81, 0.82);
    k.box('darkWood', 0.35, 0, 0, 0.03, 0.81, 0.82);
  },
  wagon(k) {
    k.box('planks', 0, 0.72, 0, 3.2, 0.1, 1.4, { scale: 1.4 });
    k.box('planks', 0, 0.82, -0.68, 3.2, 0.5, 0.06, { scale: 1.4 });
    k.box('planks', 0, 0.82, 0.68, 3.2, 0.5, 0.06, { scale: 1.4 });
    k.box('planks', -1.58, 0.82, 0, 0.06, 0.5, 1.4, { scale: 1.4 });
    k.box('planks', 1.58, 0.82, 0, 0.06, 0.62, 1.4, { scale: 1.4 });
    k.box('darkWood', 1.2, 1.3, 0, 0.5, 0.06, 1.4); // the seat
    for (const [x, r] of [[-1.1, 0.6], [1.15, 0.48]]) {
      for (const z of [-0.84, 0.84]) {
        k.cyl('darkWood', x, r - 0.04, z, r, r, 0.08, { rx: Math.PI / 2, seg: 14 });
        k.cyl('iron', x, r - 0.05, z, r + 0.015, r + 0.015, 0.1, { rx: Math.PI / 2, seg: 14, open: true });
        k.cyl('iron', x, r - 0.07, z, 0.09, 0.09, 0.14, { rx: Math.PI / 2, seg: 8 });
      }
      k.cyl('darkWood', x, r - 0.9, 0, 0.05, 0.05, 1.8, { rx: Math.PI / 2, seg: 6 });
    }
    k.cyl('darkWood', 2.75, 0.5 - 1.2, 0, 0.045, 0.045, 2.4, { rz: Math.PI / 2 - 0.12, seg: 6 }); // the tongue
  },
  well(k) {
    k.cyl('stone', 0, 0, 0, 0.86, 0.84, 0.9, { seg: 12, flat: true, scale: 1.2 });
    k.cyl('iron', 0, 0.9, 0, 0.66, 0.66, 0.012, { seg: 12, k: 0.4 }); // the dark of the shaft
    k.box('darkWood', -0.78, 0.9, 0, 0.12, 1.25, 0.12);
    k.box('darkWood', 0.78, 0.9, 0, 0.12, 1.25, 0.12);
    k.cyl('darkWood', 0, 1.9 - 0.85, 0, 0.05, 0.05, 1.7, { rz: Math.PI / 2, seg: 8 });
    k.box('roof', 0, 2.2, -0.38, 1.9, 0.05, 0.95, { rx: -0.5 });
    k.box('roof', 0, 2.2, 0.38, 1.9, 0.05, 0.95, { rx: 0.5 });
    k.cyl('darkWood', 0.2, 1.25, 0, 0.11, 0.13, 0.26, { seg: 8 }); // the bucket
    k.box('iron', 0.2, 1.5, 0, 0.012, 0.42, 0.012);
  },
  privy(k) {
    k.box('planks', 0, 0, 0, 1.3, 2.25, 1.3, { scale: 1.6 });
    k.box('roof', 0, 2.2, 0, 1.6, 0.07, 1.7, { rx: 0.16 });
    k.box('door', 0, 0.05, 0.66, 0.7, 1.85, 0.04, { k: 0.85 });
  },
  // The bottles and glasses on a table, a bar and a shelf are things of their own (src/view/loose.js).
  table(k) {
    k.box('planks', 0, 0.72, 0, 1.3, 0.06, 0.9, { scale: 1.2 });
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.box('darkWood', sx * 0.56, 0, sz * 0.37, 0.07, 0.72, 0.07);
  },
  bottle(k) {
    k.cyl('glass', 0, 0, 0, 0.04, 0.04, 0.17, { seg: 7 });
    k.cyl('glass', 0, 0.17, 0, 0.04, 0.016, 0.05, { seg: 7 });
    k.cyl('glass', 0, 0.22, 0, 0.016, 0.016, 0.07, { seg: 7 });
    k.cyl('glass', 0, 0.285, 0, 0.021, 0.021, 0.015, { seg: 7 });
  },
  glass(k) {
    k.cyl('glass', 0, 0, 0, 0.03, 0.038, 0.11, { seg: 7 });
  },
  // A hand cart: a deep box on two wheels, with two shafts to push it by. It rolls along its length (x).
  cart(k) {
    k.box('planks', 0, 0.5, 0, 2.0, 0.07, 1.0, { scale: 1.3 });
    k.box('planks', 0, 0.57, -0.47, 2.0, 0.68, 0.06, { scale: 1.3 });
    k.box('planks', 0, 0.57, 0.47, 2.0, 0.68, 0.06, { scale: 1.3 });
    k.box('planks', -0.97, 0.57, 0, 0.06, 0.68, 1.0, { scale: 1.3 });
    k.box('planks', 0.97, 0.57, 0, 0.06, 0.68, 1.0, { scale: 1.3 });
    for (const x of [-0.7, 0.7]) for (const z of [-0.515, 0.515]) k.box('darkWood', x, 0.5, z, 0.08, 0.75, 0.03);
    // Two big spoked wheels that stand clear of the box.
    for (const z of [-0.6, 0.6]) {
      k.cyl('iron', 0, 0.56 - 0.04, z, 0.56, 0.56, 0.08, { rx: Math.PI / 2, seg: 16, open: true });
      k.cyl('darkWood', 0, 0.56 - 0.035, z, 0.53, 0.53, 0.07, { rx: Math.PI / 2, seg: 16, open: true, k: 0.8 });
      for (let i = 0; i < 4; i++) k.box('darkWood', 0, 0.56 - 0.035, z, 1.06, 0.07, 0.045, { rz: (i / 4) * Math.PI });
      k.cyl('iron', 0, 0.56 - 0.07, z, 0.09, 0.09, 0.14, { rx: Math.PI / 2, seg: 8 });
    }
    k.cyl('darkWood', 0, 0.56 - 0.62, 0, 0.04, 0.04, 1.24, { rx: Math.PI / 2, seg: 6 });
    // The shafts it is pushed by, out past each end, and the legs it stands on.
    for (const z of [-0.4, 0.4]) k.box('darkWood', 0, 0.86, z, 2.4, 0.06, 0.06);
    for (const x of [-1.17, 1.17]) k.box('darkWood', x, 0.86, 0, 0.06, 0.06, 0.86);
    for (const x of [-0.85, 0.85]) for (const z of [-0.4, 0.4]) k.box('darkWood', x, 0, z, 0.07, 0.5, 0.07);
    k.box('cloth', 0.3, 0.57, 0.05, 0.9, 0.34, 0.6, { scale: 1 }); // what is left of its load
  },
  bar(k, p) {
    const [w, h, d] = p.size ?? [1, 1.1, 1];
    k.box('darkWood', 0, 0, 0, w, h - 0.06, d, { scale: 1.6 });
    k.box('planks', 0, h - 0.06, 0, w + 0.1, 0.06, d + 0.1, { scale: 1.5, k: 1.15 });
  },
  shelf(k, p) {
    const [w, h, d] = p.size ?? [0.5, 2, 1];
    const alongX = w > d;
    const len = alongX ? w : d;
    const deep = alongX ? d : w;
    const put = (u, y, v, a, b, c, mat, o) => (alongX ? k.box(mat, u, y, v, a, b, c, o) : k.box(mat, v, y, u, c, b, a, o));
    const s = p.flip ? -1 : 1; // which side its back is on
    put(0, 0, s * (deep / 2 - 0.03), len, h, 0.05, 'darkWood', { scale: 1.6 });
    put(-len / 2 + 0.03, 0, 0, 0.06, h, deep, 'darkWood');
    put(len / 2 - 0.03, 0, 0, 0.06, h, deep, 'darkWood');
    for (let y = 0.08; y < h; y += 0.48) put(0, y, 0, len, 0.04, deep, 'planks', { scale: 1.3 });
  },
  piano(k) {
    k.box('darkWood', 0, 0, -0.08, 1.5, 1.28, 0.5, { scale: 1.7, k: 0.8 });
    k.box('darkWood', 0, 0.62, 0.22, 1.5, 0.1, 0.24, { k: 0.8 });
    k.box('cream', 0, 0.72, 0.24, 1.3, 0.02, 0.14);
    k.box('darkWood', -0.7, 0, 0.26, 0.08, 0.62, 0.08, { k: 0.8 });
    k.box('darkWood', 0.7, 0, 0.26, 0.08, 0.62, 0.08, { k: 0.8 });
  },
  fence(k, p) {
    const [w, h, d] = p.size ?? [3, 1.1, 0.12];
    const alongX = w >= d;
    const len = alongX ? w : d;
    const posts = Math.max(2, Math.round(len / 2.2) + 1);
    for (let i = 0; i < posts; i++) {
      const u = -len / 2 + 0.06 + (i / (posts - 1)) * (len - 0.12);
      if (alongX) k.box('darkWood', u, 0, 0, 0.12, h, 0.12);
      else k.box('darkWood', 0, 0, u, 0.12, h, 0.12);
    }
    for (const y of [h * 0.42, h - 0.13]) { // the upper one so high that a bottle stands on it
      if (alongX) k.box('planks', 0, y, 0, len, 0.11, 0.05, { scale: 1.3 });
      else k.box('planks', 0, y, 0, 0.05, 0.11, len, { scale: 1.3 });
    }
  },
  rock(k, p) {
    const [w, h, d] = p.size ?? [2, 1.5, 2];
    const g = rockGeometry(w, h, d, 1000 + p.seed * 31, 1.2, Math.min(0.3, Math.min(w, d) * 0.07));
    k.geo('rock', g, { scale: 2.6 });
    g.dispose();
  },
  cliff(k, p) {
    const [w, h, d] = p.size ?? [10, 10, 10];
    const g = rockGeometry(w, h, d, 5000 + p.seed * 17, 3.0, 0.55);
    k.geo('rock', g, { scale: 5 });
    g.dispose();
    // A core nobody sees, well inside: the light behind a cliff came through at its foot and in its corners, as a
    // bright line, since a shadow is thrown by the side that is turned from the light and starts a hand beyond it.
    k.box('rock', 0, -0.5, 0, w * 0.94 - 1.2, h, d * 0.94 - 1.2);
  },
  cactus(k, p, rng) {
    const tint = CACTUS[p.seed % CACTUS.length];
    const o = { seg: 8, tint };
    k.cyl('plant', 0, 0, 0, 0.2, 0.18, 2.6, o);
    k.ball('plant', 0, 2.6, 0, 0.18, { tint, detail: 1 });
    const arms = 1 + Math.floor(next(rng) * 2);
    for (let i = 0; i < arms; i++) {
      const s = i ? -1 : 1;
      const y = range(rng, 1.0, 1.6);
      const up = range(rng, 0.7, 1.2);
      k.cyl('plant', s * 0.34, y - 0.3, 0, 0.11, 0.11, 0.6, { ...o, rz: Math.PI / 2 });
      k.cyl('plant', s * 0.62, y, 0, 0.11, 0.1, up, o);
      k.ball('plant', s * 0.62, y + up, 0, 0.1, { tint, detail: 1 });
      k.ball('plant', s * 0.62, y, 0, 0.115, { tint, detail: 1 });
    }
  },
  tree(k, p, rng) {
    k.cyl('bark', 0, 0, 0, 0.3, 0.2, 3.3, { seg: 8, scale: 1.2 });
    k.cyl('bark', 0.35, 2.4, 0.1, 0.11, 0.07, 1.6, { seg: 6, rz: -0.6, scale: 1.2 });
    k.cyl('bark', -0.4, 2.2, -0.15, 0.12, 0.07, 1.7, { seg: 6, rz: 0.7, rx: 0.2, scale: 1.2 });
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + next(rng);
      const r = i === 0 ? 0 : range(rng, 0.9, 1.7);
      k.ball('plant', Math.cos(a) * r, range(rng, 3.6, 5.2), Math.sin(a) * r, range(rng, 1.1, 1.7), { tint: LEAVES[i % LEAVES.length], detail: 1, sy: 0.8, k: range(rng, 0.85, 1.15) });
    }
  },
  lamppost(k) {
    // The lamp's glass is the light's own fitting (src/view/world.js): here only the post and the lamp's frame.
    k.box('darkWood', 0, 0, 0, 0.13, 2.64, 0.13);
    k.box('iron', 0, 2.64, 0, 0.2, 0.04, 0.2);
    k.box('iron', 0, 2.92, 0, 0.24, 0.05, 0.24);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.box('iron', sx * 0.085, 2.68, sz * 0.085, 0.014, 0.24, 0.014);
  },
  // The board by his gate (Robin, 2026-12-27: "you go to a board outside to pick a level"): two posts, planks, a little
  // roof, and the bills of the wanted men pinned on it. Wade, GD's stand-in until Virgil, AD's.
  jobboard(k, p, rng) {
    for (const x of [-1.08, 1.08]) k.box('darkWood', x, 0, 0, 0.14, 2.5, 0.14);
    for (let i = 0; i < 6; i++) k.box('planks', 0, 0.86 + i * 0.225, 0.02, 2.04 + 0.05 * (i % 2), 0.215, 0.05, { scale: 1.3, k: 0.86 + 0.05 * (i % 3) });
    k.box('roof', 0, 2.42, 0.18, 2.6, 0.05, 0.52, { rx: 0.42 });
    k.box('roof', 0, 2.42, -0.18, 2.6, 0.05, 0.52, { rx: -0.42 });
    const at = [[-0.72, 1.5], [-0.08, 1.58], [0.62, 1.47], [-0.62, 1.0], [0.1, 0.96], [0.74, 0.98]];
    for (const [i, [x, y]] of at.entries()) {
      const rz = range(rng, -0.07, 0.07);
      k.box('cream', x, y, 0.055, 0.42, 0.5, 0.006, { rz, k: 0.95 });
      k.box('darkWood', x, y + 0.13, 0.06, 0.2, 0.22, 0.004, { rz, k: 0.75 }); // the man
      k.box('darkWood', x, y + 0.4, 0.06, 0.3, 0.05, 0.004, { rz, k: 0.6 });
      if (i % 2) k.box('darkWood', x, y + 0.05, 0.06, 0.26, 0.03, 0.004, { rz, k: 0.6 });
    }
  },
  gate(k) {
    for (const x of [-2.55, 2.55]) {
      k.cyl('darkWood', x, 0, 0, 0.17, 0.14, 4.3, { seg: 9 });
      k.box('rock', x, 0, 0, 0.6, 0.3, 0.6, { ry: 0.3 });
    }
    k.cyl('darkWood', 0, 3.9 - 2.95, 0, 0.13, 0.12, 5.9, { rz: Math.PI / 2, seg: 9 });
    k.box('planks', 0, 3.05, 0, 2.1, 0.46, 0.06, { scale: 1.3 });
    for (const x of [-0.8, 0.8]) k.box('iron', x, 3.5, 0, 0.03, 0.34, 0.03);
  },
  watertower(k) {
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.box('darkWood', sx * 1.4, 0, sz * 1.4, 0.26, 5.2, 0.26, { scale: 1.6 });
    for (const y of [1.6, 3.4]) {
      k.box('darkWood', 0, y, -1.4, 2.8, 0.14, 0.1);
      k.box('darkWood', 0, y, 1.4, 2.8, 0.14, 0.1);
      k.box('darkWood', -1.4, y, 0, 0.1, 0.14, 2.8);
      k.box('darkWood', 1.4, y, 0, 0.1, 0.14, 2.8);
    }
    for (const s of [-1, 1]) {
      k.box('darkWood', 0, 2.5, s * 1.4, 3.4, 0.1, 0.08, { rz: s * 0.56 });
      k.box('darkWood', s * 1.4, 2.5, 0, 0.08, 0.1, 3.4, { rx: s * 0.56 });
    }
    k.box('planks', 0, 5.08, 0, 3.7, 0.14, 3.7, { scale: 1.6 });
    k.cyl('floor', 0, 5.22, 0, 1.68, 1.72, 2.7, { seg: 16, scale: 1.4 });
    for (const y of [5.5, 6.5, 7.5]) k.cyl('iron', 0, y, 0, 1.74, 1.74, 0.07, { seg: 16, open: true });
    k.cyl('roof', 0, 7.92, 0, 1.95, 0.1, 0.95, { seg: 16, scale: 1.2 });
    k.box('iron', 1.9, 5.3, 0, 0.5, 0.1, 0.1, { rz: -0.5 });
  },
  tent(k) {
    const g = new THREE.BufferGeometry();
    const w = 1.3;
    const h = 1.7;
    const d = 1.5;
    // Two sloping sides and a shut back; the front is open.
    const v = [-w, 0, d, -w, 0, -d, 0, h, -d, -w, 0, d, 0, h, -d, 0, h, d, w, 0, -d, w, 0, d, 0, h, d, w, 0, -d, 0, h, d, 0, h, -d, w, 0, -d, 0, h, -d, -w, 0, -d];
    g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    g.computeVertexNormals();
    k.geo('cloth', g, { scale: 1.5 });
    g.dispose();
    k.cyl('darkWood', 0, 0, 1.5, 0.03, 0.03, 1.72, { seg: 5 });
    k.cyl('darkWood', 0, 0, -1.5, 0.03, 0.03, 1.72, { seg: 5 });
  },
  campfire(k, p, rng) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      k.ball('stone', Math.cos(a) * 0.5, 0.07, Math.sin(a) * 0.5, range(rng, 0.11, 0.17), { k: 0.8 });
    }
    for (let i = 0; i < 4; i++) k.cyl('bark', 0, 0.12 - 0.35, 0, 0.055, 0.045, 0.7, { seg: 6, rz: Math.PI / 2 - 0.25, ry: (i / 4) * Math.PI * 2 + 0.3, k: 0.55 });
  },
  lantern(k) {
    k.box('iron', 0, 0, 0, 0.16, 0.04, 0.16);
    k.box('iron', 0, 0.3, 0, 0.14, 0.05, 0.14);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.box('iron', sx * 0.065, 0.04, sz * 0.065, 0.012, 0.26, 0.012);
  },
  chair(k) {
    k.box('planks', 0, 0.44, 0, 0.42, 0.04, 0.42, { scale: 1 });
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.box('darkWood', sx * 0.18, 0, sz * 0.18, 0.045, sz < 0 ? 0.95 : 0.44, 0.045);
    k.box('planks', 0, 0.72, -0.18, 0.4, 0.2, 0.03, { scale: 1 });
  },
  bedroll(k, p) {
    k.box('cloth', 0, 0, 0, 0.75, 0.06, 1.85, { tint: p.seed % 2 ? rgb(PALETTE.red, 0.9) : rgb(PALETTE.blue, 1.1), scale: 1 });
    k.cyl('cloth', 0, 0.13 - 0.36, -0.85, 0.13, 0.13, 0.72, { rz: Math.PI / 2, seg: 8, scale: 1 });
  },
  pricklypear(k, p, rng) {
    for (let i = 0; i < 6; i++) {
      const a = next(rng) * Math.PI * 2;
      const r = range(rng, 0, 0.35);
      k.ball('plant', Math.cos(a) * r, range(rng, 0.18, 0.55), Math.sin(a) * r, range(rng, 0.16, 0.24), { tint: CACTUS[i % CACTUS.length], detail: 1, sz: 0.28, ry: a + 1, rz: range(rng, -0.4, 0.4) });
    }
  },
};

/** One kind of thing alone, about its own middle on the ground, for the things that move (src/view/loose.js). */
export function buildKind(batch, kind) {
  if (!BUILD[kind]) return false;
  BUILD[kind](new Kit(batch, new THREE.Matrix4(), 1, 1), { seed: 0, shape: [] }, makeRng(hash(`kind:${kind}`)));
  return true;
}

/** Puts one thing of the level into the batch. Returns false for a kind that is drawn another way (the bushes). */
export function buildProp(batch, p) {
  const make = BUILD[p.kind];
  if (!make) return false;
  const rng = makeRng(hash(`prop:${p.kind}:${p.seed}`));
  const base = new THREE.Matrix4().makeRotationY(p.size ? 0 : (p.rot * Math.PI) / 180).setPosition(p.x, p.y, p.z);
  const tall = p.shape.length ? Math.max(...p.shape.map((s) => s.y + s.h)) : 0.6;
  const sky = batch.probe(p.x, p.y + Math.min(tall, 2.4) + 0.15, p.z);
  make(new Kit(batch, base, sky, range(rng, 0.88, 1.1)), p, rng);
  return true;
}

/** A bush as one small shape to be drawn many times: a few lumps, washed from a dark foot to a light top. */
export function clumpGeometry(seed, { lumps = 5, spread = 0.32, r = [0.2, 0.34], high = 0.5, foot, top, squash = 0.8 }) {
  const rng = makeRng(seed);
  const pos = [];
  const col = [];
  const m = new THREE.Matrix4();
  const v = new THREE.Vector3();
  for (let i = 0; i < lumps; i++) {
    const a = next(rng) * Math.PI * 2;
    const d = i === 0 ? 0 : range(rng, spread * 0.5, spread);
    const rad = range(rng, r[0], r[1]);
    const cy = range(rng, rad * 0.6, high);
    const g = new THREE.IcosahedronGeometry(rad, 0);
    m.compose(P.set(Math.cos(a) * d, cy, Math.sin(a) * d), Q.setFromEuler(EU.set(next(rng) * 3, next(rng) * 3, 0)), SC.set(1, squash, 1));
    const gp = g.attributes.position;
    for (let k = 0; k < gp.count; k++) {
      v.fromBufferAttribute(gp, k).applyMatrix4(m);
      if (v.y < 0) v.y = 0;
      pos.push(v.x, v.y, v.z);
      const t = Math.min(1, Math.max(0, v.y / (high + r[1] * squash)));
      const wash = t * t * (3 - 2 * t);
      col.push(foot[0] + (top[0] - foot[0]) * wash, foot[1] + (top[1] - foot[1]) * wash, foot[2] + (top[2] - foot[2]) * wash);
    }
    g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  out.computeVertexNormals();
  return out;
}

/** A tuft of dry grass: three upright cards crossed, all lit as if they faced the sky. */
export function tuftGeometry() {
  const pos = [];
  const uv = [];
  const nor = [];
  const col = [];
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI + 0.3;
    const cx = Math.cos(a) * 0.34;
    const cz = Math.sin(a) * 0.34;
    const quad = [
      [-cx, 0, -cz, 0, 0],
      [cx, 0, cz, 1, 0],
      [cx, 0.55, cz, 1, 1],
      [-cx, 0.55, -cz, 0, 1],
    ];
    for (const k of [0, 1, 2, 0, 2, 3]) {
      const q = quad[k];
      pos.push(q[0], q[1], q[2]);
      uv.push(q[3], q[4]);
      nor.push(0, 1, 0);
      const c = q[1] > 0 ? 1 : 0.62;
      col.push(c, c, c);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}

export const BUSH = {
  sage: { lumps: 5, spread: 0.36, r: [0.2, 0.34], high: 0.42, foot: rgb('#4f5753'), top: SAGE[2], squash: 0.78 },
  chamisa: { lumps: 6, spread: 0.34, r: [0.22, 0.36], high: 0.62, foot: rgb('#6f7040'), top: rgb(PALETTE.chamisa[0]), squash: 0.9 },
};
