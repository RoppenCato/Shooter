// The picture of a train under way: the land that runs past it, the track, and the iron the cars' plans do not
// carry (wheels, couplings, hand rails, the engine's boiler, stack and domes). In the rules the train stands still
// (src/data/cars.js, src/sim/game.js); here the land moves south at the train's speed and comes round again.
// All of it is a stand-in made in code until Virgil, AD's train and land; every number is Wade, GD's ("mine").

import { drawGable } from './gable.js';
import * as THREE from 'three';
import { Batch, rgb } from './batch.js';
import { clumpGeometry, BUSH } from './props.js';
import { makeRng, next, range, hash } from '../sim/rand.js';
import { PALETTE } from '../data/skies.js';
import { CAR, CARS, ENGINE } from '../data/cars.js';
import { STEP } from '../sim/game.js';

/** period: the land is the same again after this many metres. reach: how far it is drawn. far: the mesas' period. */
export const LAND = { period: 480, reach: 900, far: 1920 };

const DIRT = PALETTE.dirt.map((c) => rgb(c, 1.18));
const GRASS = PALETTE.grass.map((c) => rgb(c, 1.18));
const GRAVEL = rgb('#8a8072');
const TOP = 0.07; // the top of the bank of gravel the track lies on

function sstep(a, b, x) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

function h2(a, b) {
  let h = (Math.imul(a, 374761393) ^ Math.imul(b, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Smooth noise in [0, 1) that is the same again after `wrap` whole steps of z. */
function pnoise(x, z, wrap) {
  const xi = Math.floor(x);
  const zi = Math.floor(z);
  const fx = x - xi;
  const fz = z - zi;
  const u = fx * fx * (3 - 2 * fx);
  const v = fz * fz * (3 - 2 * fz);
  const z0 = ((zi % wrap) + wrap) % wrap;
  const z1 = (z0 + 1) % wrap;
  const a = h2(xi, z0);
  const b = h2(xi + 1, z0);
  const c = h2(xi, z1);
  const d = h2(xi + 1, z1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

/** How high the land is beside the track: flat where the rules have ground, rolling further out, hills far off. */
export function landHeight(x, z) {
  const ax = Math.abs(x);
  const bank = ax <= 2.0 ? TOP : ax < 3.2 ? TOP * (1 - (ax - 2.0) / 1.2) : 0;
  if (ax < 13) return bank;
  const swell = pnoise(x * 0.018 + 3, z / 80, LAND.period / 80) * 7 - 2.4 + pnoise(x * 0.07 + 11, z / 20, LAND.period / 20) * 1.4;
  const hills = sstep(150, 700, ax) * (pnoise(x * 0.006 + 7, z / 160, LAND.period / 160) * 46 + 6);
  return sstep(13, 80, ax) * swell + hills;
}

/** The ground: one sheet, long enough that it can slide a whole period and still reach the haze both ways. */
function buildGround(mats) {
  const xs = [0];
  for (const x of [2.0, 3.2, 4.2, 6, 9, 13, 17, 22, 28, 35, 43, 53, 65, 79, 96, 116, 140, 170, 210, 260, 320, 400, 500, 620, 760, 900]) xs.push(x), xs.unshift(-x);
  const step = 3;
  const half = LAND.reach + LAND.period / 2;
  const nz = Math.round((half * 2) / step) + 1;
  const nx = xs.length;
  const pos = new Float32Array(nx * nz * 3);
  const col = new Float32Array(nx * nz * 3);
  const uv = new Float32Array(nx * nz * 2);
  const sky = new Float32Array(nx * nz).fill(1);
  let i = 0;
  for (let iz = 0; iz < nz; iz++) {
    const z = -half + iz * step;
    for (let ix = 0; ix < nx; ix++, i++) {
      const x = xs[ix];
      const ax = Math.abs(x);
      pos[i * 3] = x;
      pos[i * 3 + 1] = landHeight(x, z);
      pos[i * 3 + 2] = z;
      uv[i * 2] = x / 3.2;
      uv[i * 2 + 1] = z / 3.2;
      const n1 = pnoise(x * 0.045 + 11, z / 24, LAND.period / 24);
      const n2 = pnoise(x * 0.19 + 9, z / 6, LAND.period / 6);
      const n3 = pnoise(x * 0.8, z / 3, LAND.period / 3);
      const g = sstep(0.36, 0.6, n1 + 0.22 - (ax < 9 ? (9 - ax) * 0.07 : 0));
      const stones = 1 - sstep(1.6, 2.7, ax);
      const shade = 0.9 + 0.2 * n3;
      const hi = sstep(0.62, 0.95, n3) * 0.5 * g;
      for (let c = 0; c < 3; c++) {
        const dirt = DIRT[1][c] + (DIRT[0][c] - DIRT[1][c]) * n2;
        let grass = GRASS[2][c] + (GRASS[0][c] - GRASS[2][c]) * n2;
        grass += (GRASS[3][c] - grass) * hi;
        let v = dirt + (grass - dirt) * g;
        v += (GRAVEL[c] * (0.86 + 0.28 * n2) - v) * stones;
        col[i * 3 + c] = v * shade;
      }
    }
  }
  const index = new Uint32Array((nx - 1) * (nz - 1) * 6);
  let t = 0;
  for (let iz = 0; iz < nz - 1; iz++) {
    for (let ix = 0; ix < nx - 1; ix++) {
      const a = iz * nx + ix;
      const b = a + 1;
      const c = a + nx;
      const d = c + 1;
      index[t++] = a;
      index[t++] = c;
      index[t++] = b;
      index[t++] = b;
      index[t++] = c;
      index[t++] = d;
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setAttribute('skyVis', new THREE.BufferAttribute(sky, 1));
  g.setIndex(new THREE.BufferAttribute(index, 1));
  g.computeVertexNormals();
  const mesh = new THREE.Mesh(g, mats.ground);
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  mesh.name = 'ground';
  return mesh;
}

/** One period of what stands on the land: the sleepers, a fence, the telegraph poles, brush, rock and cactus. */
function buildStrip(mats, quality) {
  const batch = new Batch(() => 1);
  const rng = makeRng(hash('train-land'));
  const P = LAND.period;
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const at = new THREE.Vector3();
  const sc = new THREE.Vector3();
  const put = (x, y, z, sx, sy, sz, turn = 0, lean = 0) => m.compose(at.set(x, y, z), q.setFromEuler(e.set(lean, turn, 0)), sc.set(sx, sy, sz));

  // The sleepers under the rails.
  for (let z = 0.3; z < P; z += 0.6) {
    const k = 0.5 + 0.25 * h2(Math.round(z * 10), 3);
    batch.box('darkWood', -1.7, TOP - 0.02, z - 0.12, 1.7, TOP + 0.1, z + 0.12, { sky: 1, tint: [k, k, k] });
  }
  // A fence along the west side: a post every few steps and two rails.
  for (let z = 1.6; z < P; z += 3.2) batch.box('post', -11.06, 0, z - 0.06, -10.94, 1.15, z + 0.06, { sky: 1 });
  for (const y of [0.5, 0.92]) batch.box('post', -11.03, y, 0, -10.97, y + 0.09, P, { sky: 1, tint: [1.25, 1.2, 1.1] });
  // The telegraph: a pole every sixty metres on the east side (the wires are drawn once, standing still).
  for (let z = 30; z < P; z += 60) {
    batch.box('post', 8.39, 0, z - 0.11, 8.61, 7.2, z + 0.11, { sky: 1 });
    batch.box('post', 7.7, 6.6, z - 0.06, 9.3, 6.72, z + 0.06, { sky: 1 });
    for (const x of [7.8, 9.2]) batch.box('cream', x - 0.04, 6.72, z - 0.04, x + 0.04, 6.84, z + 0.04, { sky: 1, tint: [0.5, 0.7, 0.62] });
  }

  const sage = [0, 1, 2, 3].map((i) => clumpGeometry(hash(`train-sage:${i}`), { ...BUSH.sage, lumps: 3 }));
  const chamisa = [0, 1, 2].map((i) => clumpGeometry(hash(`train-chamisa:${i}`), { ...BUSH.chamisa, lumps: 3 }));
  const stone = new THREE.DodecahedronGeometry(1, 0);
  const trunk = new THREE.CylinderGeometry(0.2, 0.25, 1, 7);
  const arm = new THREE.CylinderGeometry(0.11, 0.12, 1, 6);
  const CACTUS = PALETTE.cactus.map((c) => rgb(c));
  const pick = (list) => list[Math.floor(next(rng) * list.length) % list.length];
  // Where: a thing's own luck picks the side and how far out; more of them near the track, bigger ones far off.
  const place = (lo, hi) => {
    const x = (next(rng) < 0.5 ? -1 : 1) * (lo + (hi - lo) * next(rng) ** 1.6);
    const z = next(rng) * P;
    return [x, landHeight(x, z), z];
  };
  const k = quality?.scatter ?? 1;
  const bush = (n, lo, hi, s0, s1) => {
    for (let i = 0; i < n * k; i++) {
      const [x, y, z] = place(lo, hi);
      // Nothing grows on the track, on the fence or under the wires' poles.
      if (Math.abs(x) < 3.4 || Math.abs(x + 11) < 0.7) continue;
      const s = range(rng, s0, s1);
      const dry = next(rng) < 0.3;
      const t = range(rng, 0.85, 1.12);
      put(x, y - 0.03, z, s, s * range(rng, 0.8, 1.15), s, next(rng) * 6.3);
      batch.add('plant', pick(dry ? chamisa : sage), m, { sky: 1, flat: true, tint: dry ? [t, t, t] : [t * 0.92, t * 1.06, t * 0.8] });
    }
  };
  bush(240, 3.4, 16, 0.7, 1.3);
  bush(420, 16, 80, 0.9, 1.9);
  bush(380, 80, 330, 1.8, 3.6);
  const rock = (n, lo, hi, s0, s1) => {
    for (let i = 0; i < n * k; i++) {
      const [x, y, z] = place(lo, hi);
      if (Math.abs(x) < 3.6 || Math.abs(x + 11) < 1) continue;
      const s = range(rng, s0, s1);
      const t = range(rng, 0.8, 1.1);
      put(x, y + s * 0.12, z, s * range(rng, 0.8, 1.4), s * range(rng, 0.45, 0.8), s * range(rng, 0.8, 1.3), next(rng) * 6.3, range(rng, -0.2, 0.2));
      batch.add('rock', stone, m, { sky: 1, flat: true, tint: [t, t, t], scale: 3 });
    }
  };
  rock(70, 3.6, 30, 0.2, 0.6);
  rock(50, 30, 200, 0.7, 2.4);
  for (let i = 0; i < 34 * k; i++) {
    const [x, y, z] = place(7, 260);
    if (Math.abs(x) < 7 || Math.abs(x + 11) < 1.5 || Math.abs(x - 8.5) < 1.5) continue;
    const high = range(rng, 2.6, 5.2);
    const tint = pick(CACTUS);
    put(x, y + high / 2 - 0.05, z, 1, high, 1);
    batch.add('plant', trunk, m, { sky: 1, flat: true, tint });
    const arms = Math.floor(next(rng) * 3);
    for (let a = 0; a < arms; a++) {
      const way = next(rng) * 6.3;
      const up = high * range(rng, 0.35, 0.6);
      const out = range(rng, 0.45, 0.7);
      const tall = range(rng, 0.7, 1.5);
      put(x + (Math.cos(way) * out) / 2, y + up, z + (Math.sin(way) * out) / 2, out, 1, 1, -way, 0);
      m.multiply(new THREE.Matrix4().makeRotationZ(Math.PI / 2));
      batch.add('plant', arm, m, { sky: 1, flat: true, tint });
      put(x + Math.cos(way) * out, y + up + tall / 2 - 0.06, z + Math.sin(way) * out, 1, tall, 1);
      batch.add('plant', arm, m, { sky: 1, flat: true, tint });
    }
  }
  for (const g of [...sage, ...chamisa, stone, trunk, arm]) g.dispose();
  return batch.build(mats);
}

/** The tint of a car's boards over the bare boards (`base`: their colour bare), or null. The paint is the plan's. */
export function carCoat(level, building, base) {
  const house = level.view.houses.find((h) => h.id === building);
  const hex = house ? CARS[house.plan]?.paint?.coat : null;
  if (!hex) return null;
  const a = rgb(hex);
  const b = rgb(base.planks);
  const wall = a.map((v, i) => v / b[i]);
  return { wall, trim: wall };
}

const IRON = [0.42, 0.42, 0.44];
const BLACK = [0.2, 0.2, 0.21];
const BRASS = [1.1, 0.8, 0.3];
const G = CAR.gauge;
const RAIL = TOP + 0.2; // the top of the rail

/** A round thing lying along the train. */
function along(batch, mat, r0, r1, x, y, z0, z1, o, sides = 14) {
  const g = new THREE.CylinderGeometry(r0, r1, Math.abs(z1 - z0), sides);
  const m = new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(x, y, (z0 + z1) / 2);
  batch.add(mat, g, m, o);
  g.dispose();
}

/** A round thing standing up: r0 at its foot, r1 at its top. */
function upright(batch, mat, r0, r1, x, y0, y1, z, o, sides = 12) {
  const g = new THREE.CylinderGeometry(r1, r0, y1 - y0, sides);
  batch.add(mat, g, new THREE.Matrix4().setPosition(x, (y0 + y1) / 2, z), o);
  g.dispose();
}

/** A round thing lying across the train. */
function across(batch, mat, r, x0, x1, y, z, o, sides = 12) {
  const g = new THREE.CylinderGeometry(r, r, Math.abs(x1 - x0), sides);
  const m = new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition((x0 + x1) / 2, y, z);
  batch.add(mat, g, m, o);
  g.dispose();
}

/** A wheel on the rail, with its boss: its axle across the train. */
function wheel(batch, x, z, r, paint = null) {
  if (paint) {
    // A painted wheel (the engine's): its iron tyre, the painted centre, the hub.
    across(batch, 'iron', r, x - 0.06, x + 0.06, RAIL + r, z, { sky: 0.8, tint: IRON }, 18);
    across(batch, 'cream', r * 0.86, x - 0.07, x + 0.07, RAIL + r, z, { sky: 0.8, tint: paint }, 18);
    across(batch, 'iron', r * 0.26, x - 0.1, x + 0.1, RAIL + r, z, { sky: 0.8, tint: IRON }, 10);
    return;
  }
  across(batch, 'iron', r, x - 0.06, x + 0.06, RAIL + r, z, { sky: 0.5, tint: IRON }, 16);
  across(batch, 'iron', r * 0.3, x - 0.09, x + 0.09, RAIL + r, z, { sky: 0.5, tint: BLACK }, 10);
}

/** What a plan carries for the eye alone (src/data/cars.js, `trim`), set down where its car stands, `up` metres high. */
export function drawTrim(batch, plan, x, z, coat, up = 0, turn = 0) {
  // `turn`: quarter turns, as the level's door turns a plan (src/sim/level.js, frame): 1 its front to the east.
  const k = ((turn % 4) + 4) % 4;
  const pt0 = (px, pz) => (k === 0 ? [px, pz] : k === 1 ? [pz, -px] : k === 2 ? [-px, -pz] : [-pz, px]);
  const pt = (px, pz) => {
    const q = pt0(px, pz);
    return [x + q[0], z + q[1]];
  };
  for (const p of plan.trim ?? []) {
    const raw = Array.isArray(p) ? p[7] : p.tint;
    const o = {};
    if (Array.isArray(raw) && raw[0] === 'coat') o.tint = coat?.wall ? coat.wall.map((v) => v * raw[1]) : [raw[1], raw[1], raw[1]];
    else if (raw) o.tint = raw;
    const sky = Array.isArray(p) ? p[8] : p.sky;
    if (sky !== undefined && sky !== null) o.sky = sky;
    if (Array.isArray(p)) {
      const a = pt(p[0], p[2]);
      const b = pt(p[3], p[5]);
      batch.box(p[6], Math.min(a[0], b[0]), up + p[1], Math.min(a[1], b[1]), Math.max(a[0], b[0]), up + p[4], Math.max(a[1], b[1]), o);
    } else if (p.up) {
      const [qx, qz] = pt(p.x, p.z);
      upright(batch, p.mat, p.r, p.r1, qx, up + p.y0, up + p.y1, qz, { ...o, at: [qx, up + p.y1 + 0.05, qz] }, p.sides ?? 10);
    } else if (p.along || p.across) {
      // A round bar lying north and south (along) or east and west (across); a quarter turn makes one the other.
      const a = p.along ? pt(p.x, p.z0) : pt(p.x0, p.z);
      const b = p.along ? pt(p.x, p.z1) : pt(p.x1, p.z);
      const at = [(a[0] + b[0]) / 2, up + p.y + p.r + 0.05, (a[1] + b[1]) / 2];
      if (!!p.along === (k % 2 === 0)) along(batch, p.mat, p.r, p.r, a[0], up + p.y, Math.min(a[1], b[1]), Math.max(a[1], b[1]), { ...o, at }, p.sides ?? (p.along ? 10 : 12));
      else across(batch, p.mat, p.r, Math.min(a[0], b[0]), Math.max(a[0], b[0]), up + p.y, a[1], { ...o, at }, p.sides ?? (p.along ? 10 : 12));
    } else if (p.window) {
      // A painted window: { window: n | s | e | w (the way it faces), c (its wall), at, y0, y1, w, lit, k: which of the four }
      const n = p.window;
      const [h, out] = [p.w / 2, n === 's' || n === 'e' ? 1 : -1];
      const at = (a, y) => {
        const [qx, qz] = n === 's' || n === 'n' ? pt(p.at + a, p.c + out * 0.02) : pt(p.c + out * 0.02, p.at + a);
        return [qx, up + y, qz];
      };
      const r = (n === 's' || n === 'w' ? 1 : -1) * h; // to the right for who stands before it
      const v = p.lit ? 0.5 : 0;
      batch.picture('window', [at(-r, p.y0), at(r, p.y0), at(r, p.y1), at(-r, p.y1)], [p.k / 4 + 0.002, v + 0.004, (p.k + 1) / 4 - 0.002, v + 0.496], { tint: p.lit ? [1.12, 1.06, 1] : [0.8, 0.84, 0.92] });
    } else if (p.gable) drawGable(batch, p, x, z, up, coat); // only for houses with their front to the south
    else if (p.hip) {
      if (k === 0) hip(batch, p, x, z, up, o, coat);
      else {
        const a = pt0(p.hip[0], p.hip[1]);
        const b = pt0(p.hip[2], p.hip[3]);
        hip(batch, { ...p, hip: [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])], in: k % 2 ? [p.in[1], p.in[0]] : p.in }, x, z, up, o, coat);
      }
    }
  }
}

const SAME = new THREE.Matrix4();
/**
 * A roof that slopes: from the rect `hip` [x0, z0, x1, z1] at y0 up to the same rect drawn in by `in` [x, z] at y1.
 * Drawn in by half its width it comes to a ridge or a point; by nothing on one side, that side is a gable's end
 * (`end`: { mat, tint } for it). `open`: no top (a skirt round a flat roof).
 */
function hip(batch, p, x, z, up, o, coat) {
  const [x0, z0, x1, z1] = [x + p.hip[0], z + p.hip[1], x + p.hip[2], z + p.hip[3]];
  const y0 = up + p.y0;
  const y1 = up + p.y1;
  const mx = (x0 + x1) / 2;
  const mz = (z0 + z1) / 2;
  const a0 = Math.min(x0 + p.in[0], mx);
  const a1 = Math.max(x1 - p.in[0], mx);
  const c0 = Math.min(z0 + p.in[1], mz);
  const c1 = Math.max(z1 - p.in[1], mz);
  const A = [x0, y0, z0];
  const B = [x1, y0, z0];
  const C = [x1, y0, z1];
  const D = [x0, y0, z1];
  const a = [a0, y1, c0];
  const b = [a1, y1, c0];
  const c = [a1, y1, c1];
  const d = [a0, y1, c1];
  const lists = { roof: [], end: [] };
  const face = (pts, out, which) => {
    const P = lists[which];
    for (const [q, r, s] of pts.length === 4 ? [[pts[0], pts[1], pts[2]], [pts[0], pts[2], pts[3]]] : [pts]) {
      const n = [(r[1] - q[1]) * (s[2] - q[2]) - (r[2] - q[2]) * (s[1] - q[1]), (r[2] - q[2]) * (s[0] - q[0]) - (r[0] - q[0]) * (s[2] - q[2]), (r[0] - q[0]) * (s[1] - q[1]) - (r[1] - q[1]) * (s[0] - q[0])];
      if (Math.hypot(n[0], n[1], n[2]) < 1e-7) continue;
      if (n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0) P.push(...q, ...s, ...r);
      else P.push(...q, ...r, ...s);
    }
  };
  face([A, B, b, a], [0, 0.3, -1], p.in[1] === 0 ? 'end' : 'roof');
  face([D, C, c, d], [0, 0.3, 1], p.in[1] === 0 ? 'end' : 'roof');
  face([A, D, d, a], [-1, 0.3, 0], p.in[0] === 0 ? 'end' : 'roof');
  face([B, C, c, b], [1, 0.3, 0], p.in[0] === 0 ? 'end' : 'roof');
  if (!p.open && a1 - a0 > 0.01 && c1 - c0 > 0.01) face([a, b, c, d], [0, 1, 0], 'roof');
  for (const which of ['roof', 'end']) {
    if (!lists[which].length) continue;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(lists[which], 3));
    g.computeVertexNormals();
    const end = which === 'end' && p.end;
    const raw = end ? p.end.tint : null;
    const tint = Array.isArray(raw) && raw[0] === 'coat' ? (coat?.wall ? coat.wall.map((v) => v * raw[1]) : [raw[1], raw[1], raw[1]]) : raw;
    batch.add(end ? p.end.mat : p.mat, g, SAME, { ...o, ...(tint ? { tint } : {}), flat: true, sky: o.sky ?? 1 });
    g.dispose();
  }
}

/** A truck of four wheels under a car, its middle at (x, z). */
function truck(batch, x, z, r = 0.42) {
  const under = { sky: 0.4, tint: BLACK };
  for (const s of [-1, 1]) {
    batch.box('iron', x + s * (G + 0.17) - 0.05, 0.44, z - 1.3, x + s * (G + 0.17) + 0.05, 0.72, z + 1.3, under);
    for (const w of [-0.82, 0.82]) {
      wheel(batch, x + s * G, z + w, r);
      batch.box('iron', x + s * (G + 0.17) - 0.1, 0.5, z + w - 0.15, x + s * (G + 0.17) + 0.1, 0.82, z + w + 0.15, { sky: 0.5, tint: IRON });
    }
    // The springs between the wheels.
    for (const w of [-0.2, 0, 0.2]) upright(batch, 'iron', 0.07, 0.07, x + s * (G + 0.17), 0.72, 0.9, z + w, { sky: 0.4, tint: IRON }, 8);
  }
  for (const w of [-0.82, 0.82]) across(batch, 'iron', 0.07, x - G, x + G, RAIL + r, z + w, under, 8);
  batch.box('darkWood', x - G - 0.3, 0.52, z - 0.2, x + G + 0.3, 0.86, z + 0.2, under);
}

/** What the plans leave out, built into the level's own batch of things that never move. */
function dressCars(batch, level, bare) {
  const cars = level.view.houses.map((h) => ({ h, plan: CARS[h.plan] })).filter((c) => c.plan);
  const far = LAND.reach;
  // The rails, the same all the way, so they may stand still while the sleepers run under them.
  for (const s of [-1, 1]) {
    batch.box('iron', s * G - 0.04, TOP + 0.08, -far, s * G + 0.04, RAIL, far, { sky: 1, tint: [0.75, 0.72, 0.7] });
    batch.box('iron', s * G - 0.07, TOP + 0.06, -far, s * G + 0.07, TOP + 0.09, far, { sky: 1, tint: [0.45, 0.4, 0.36] });
  }
  // The telegraph's two wires.
  for (const x of [7.8, 9.2]) batch.box('iron', x - 0.012, 6.86, -far, x + 0.012, 6.885, far, { sky: 1, tint: BLACK });

  cars.forEach(({ h, plan }, i) => {
    const [x, z] = h.at;
    const half = plan.len / 2;
    const wide = plan.car === 'engine' ? ENGINE.half : plan.car === 'tender' ? 2.3 : CAR.half;
    const under = { sky: 0.35, tint: BLACK };
    const coat = bare ? carCoat(level, h.id, bare) : null;
    drawTrim(batch, plan, x, z, coat);
    const closed = plan.ladders.length > 0;
    if (plan.car !== 'engine') {
      // The frame under the floor, the beams at its ends, a truck at each end.
      for (const s of [-1, 1]) batch.box('darkWood', x + s * 0.9 - 0.12, 0.6, z - half + 0.15, x + s * 0.9 + 0.12, 0.86, z + half - 0.15, under);
      for (const e of [-1, 1]) {
        batch.box('darkWood', x - wide, 0.62, z + e * half - (e > 0 ? 0.14 : 0), x + wide, 0.86, z + e * half + (e > 0 ? 0 : 0.14), { sky: 0.6, tint: [0.5, 0.48, 0.46] });
        truck(batch, x, z + e * (half - (plan.len < 11 ? 2.0 : 2.6)));
      }
      if (plan.len >= 12) {
        // The rods that hold a long car's back straight, on their posts.
        for (const s of [-1, 1]) {
          along(batch, 'iron', 0.025, 0.025, x + s * 1.5, 0.46, z - half * 0.36, z + half * 0.36, under, 6);
          for (const e of [-1, 1]) batch.box('iron', x + s * 1.5 - 0.03, 0.46, z + e * half * 0.36 - 0.03, x + s * 1.5 + 0.03, 0.86, z + e * half * 0.36 + 0.03, under);
        }
      }
    }
    if (closed || plan.car === 'flat') {
      for (const e of [-1, 1]) {
        const zc = z + e * (half - CAR.porch / 2);
        if (closed) {
          // The steps down from each platform, either side.
          for (const s of [-1, 1]) {
            for (const [out, y] of [[0.34, 0.78], [0.4, 0.42]]) batch.box('darkWood', x + s * wide, y, zc - 0.32, x + s * (wide + out), y + 0.05, zc + 0.32, { sky: 1, tint: [0.7, 0.66, 0.6] });
            for (const dz of [-0.32, 0.3]) batch.box('iron', x + s * (wide + 0.3), 0.42, zc + dz, x + s * (wide + 0.33), 1.1, zc + dz + 0.02, { sky: 1, tint: BLACK });
          }
        }
        // The brake wheel on its staff, in the corner away from the ladder.
        const bx = x - e * 1.6;
        const bz = z + e * (half - 0.12);
        upright(batch, 'iron', 0.022, 0.022, bx, CAR.floor, CAR.floor + 1.42, bz, { sky: 1, tint: BLACK }, 6);
        upright(batch, 'iron', 0.2, 0.2, bx, CAR.floor + 1.42, CAR.floor + 1.45, bz, { sky: 1, tint: BLACK }, 12);
      }
    }
    // The coupling to the car behind: a link between two pockets.
    if (i < cars.length - 1) {
      batch.box('iron', x - 0.14, 0.58, z + half - 0.35, x + 0.14, 0.84, z + half + 0.08, under);
      batch.box('iron', x - 0.14, 0.58, z + half + CAR.gap - 0.08, x + 0.14, 0.84, z + half + CAR.gap + 0.35, under);
      batch.box('iron', x - 0.05, 0.68, z + half, x + 0.05, 0.74, z + half + CAR.gap, under);
    }
    if (plan.car === 'engine') {
      const B = ENGINE.boiler;
      const S = ENGINE.stack;
      // Her paint, as an engine of the 1870s wore it: the boiler's jacket of blue-grey planished iron, the smoke
      // box and the stack black, the wheels red, the bands and the domes brass (Wade, GD's, until Virgil, AD's).
      const o = { sky: 1, tint: [0.3, 0.3, 0.32] };
      const jacket = { sky: 1, tint: [0.36, 0.45, 0.55] };
      const RED = [0.62, 0.15, 0.11];
      const shine = { sky: 1, tint: BRASS };
      const top = B.y + B.r;
      // The boiler on its saddle, the smoke box at its front with its door and number, brass bands round it.
      batch.box('iron', x - 0.75, CAR.floor, z + B.z0 + 0.15, x + 0.75, B.y - B.r + 0.3, z + B.z1, { sky: 0.5, tint: BLACK });
      along(batch, 'cream', B.r, B.r, x, B.y, z + B.z0, z + B.z1 + 0.05, jacket, 22);
      along(batch, 'iron', B.r + 0.07, B.r + 0.07, x, B.y, z + B.z0 - 0.06, z + B.z0 + 1.15, o, 22);
      along(batch, 'iron', B.r * 0.72, B.r * 0.72, x, B.y, z + B.z0 - 0.1, z + B.z0 - 0.05, { sky: 1, tint: [0.3, 0.3, 0.31] }, 18);
      along(batch, 'cream', 0.2, 0.2, x, B.y, z + B.z0 - 0.13, z + B.z0 - 0.1, shine, 12);
      for (const bz of [-3.9, -2.9, -0.8, 0.5, 2.4]) along(batch, 'cream', B.r + 0.015, B.r + 0.015, x, B.y, z + bz - 0.04, z + bz + 0.04, shine, 22);
      // The stack, wide at the top to catch the sparks of a wood fire.
      upright(batch, 'iron', S.r, S.r, x, top - 0.1, S.top - 1.1, z + S.z, o);
      upright(batch, 'iron', S.r, S.r + 0.36, x, S.top - 1.1, S.top - 0.34, z + S.z, o);
      upright(batch, 'iron', S.r + 0.36, S.r + 0.16, x, S.top - 0.34, S.top, z + S.z, o);
      upright(batch, 'cream', S.r + 0.05, S.r + 0.05, x, top - 0.1, top + 0.05, z + S.z, shine);
      // The two domes, in brass.
      for (const d of ENGINE.domes) {
        upright(batch, 'cream', d.r, d.r, x, top - 0.1, d.top - 0.2, z + d.z, shine, 14);
        upright(batch, 'cream', d.r, d.r * 0.4, x, d.top - 0.2, d.top, z + d.z, shine, 14);
        upright(batch, 'cream', d.r + 0.05, d.r + 0.05, x, top - 0.1, top - 0.02, z + d.z, shine, 14);
      }
      // The lamp on the smoke box, the bell in its yoke.
      const lz = z + B.z0;
      batch.box('iron', x - 0.34, top - 0.05, lz - 0.55, x + 0.34, top + 0.07, lz + 0.1, o);
      batch.box('iron', x - 0.3, top + 0.07, lz - 0.5, x + 0.3, top + 0.72, lz + 0.05, { sky: 1, tint: [0.5, 0.12, 0.1] });
      batch.box('cream', x - 0.22, top + 0.16, lz - 0.525, x + 0.22, top + 0.62, lz - 0.5, { sky: 1, tint: [1.7, 1.45, 0.9] });
      upright(batch, 'iron', 0.07, 0.05, x, top + 0.72, top + 0.86, lz - 0.22, o, 8);
      const bell = z + ENGINE.bell;
      for (const s of [-1, 1]) batch.box('iron', x + s * 0.28 - 0.025, top - 0.05, bell - 0.03, x + s * 0.28 + 0.025, top + 0.55, bell + 0.03, o);
      across(batch, 'iron', 0.02, x - 0.3, x + 0.3, top + 0.52, bell, o, 6);
      upright(batch, 'cream', 0.22, 0.08, x, top + 0.2, top + 0.5, bell, shine, 12);
      // Hand rails along the boiler, the sand pipes down its sides.
      for (const s of [-1, 1]) {
        along(batch, 'cream', 0.02, 0.02, x + s * (B.r + 0.1), B.y + 0.35, z + B.z0 + 1.2, z + B.z1, shine, 6);
        batch.box('iron', x + s * (B.r - 0.02), B.y - 0.9, z + ENGINE.domes[0].z - 0.02, x + s * (B.r + 0.02), top - 0.3, z + ENGINE.domes[0].z + 0.02, o);
      }
      // The frame, the cylinders, the four small wheels in front and the four drivers with their rods and covers.
      batch.box('iron', x - G - 0.1, 0.5, z - half + 0.1, x + G + 0.1, 0.86, z + half - 0.1, under);
      for (const s of [-1, 1]) {
        along(batch, 'iron', 0.4, 0.4, x + s * (G + 0.55), 0.95, z + B.z0 + 0.1, z + B.z0 + 1.35, { sky: 0.8, tint: BLACK }, 14);
        for (const e of [0.1, 1.35]) along(batch, 'cream', 0.42, 0.42, x + s * (G + 0.55), 0.95, z + B.z0 + e - 0.03, z + B.z0 + e + 0.03, shine, 14);
        batch.box('iron', x + s * 0.7, 0.86, z + B.z0 + 0.2, x + s * (G + 0.55), CAR.floor, z + B.z0 + 1.25, under);
        for (const wz of [-5.9, -4.75]) wheel(batch, x + s * G, z + wz, 0.36, RED);
        for (const wz of [-0.4, 1.9]) {
          wheel(batch, x + s * G, z + wz, 0.74, RED);
          batch.box('iron', x + s * (G - 0.14), RAIL + 1.3, z + wz - 0.86, x + s * (G + 0.14), RAIL + 1.54, z + wz + 0.86, { sky: 0.8, tint: [0.3, 0.3, 0.32] });
          batch.box('cream', x + s * (G + 0.14), RAIL + 1.46, z + wz - 0.86, x + s * (G + 0.16), RAIL + 1.54, z + wz + 0.86, shine);
        }
        batch.box('iron', x + s * (G + 0.14), RAIL + 0.68, z - 0.75, x + s * (G + 0.2), RAIL + 0.8, z + 2.25, { sky: 0.7, tint: IRON });
        batch.box('iron', x + s * (G + 0.2), RAIL + 0.7, z + B.z0 + 1.3, x + s * (G + 0.5), RAIL + 0.78, z - 0.4, { sky: 0.7, tint: IRON });
      }
      // The cow catcher: a wedge of bars out in front.
      const nose = z - half;
      const p = [
        [x, 0.3, nose - 1.7],
        [x - 2.0, 0.22, nose],
        [x + 2.0, 0.22, nose],
        [x + 2.0, 1.15, nose],
        [x - 2.0, 1.15, nose],
      ];
      const tri = [0, 2, 1, 0, 3, 2, 0, 4, 3, 0, 1, 4];
      const wedge = new THREE.BufferGeometry();
      wedge.setAttribute('position', new THREE.Float32BufferAttribute(tri.flatMap((k) => p[k]), 3));
      batch.add('iron', wedge, new THREE.Matrix4(), { sky: 1, tint: [0.5, 0.13, 0.1], flat: true });
      wedge.dispose();
      batch.box('darkWood', x - 2.05, 1.0, nose - 0.02, x + 2.05, 1.22, nose + 0.16, { sky: 1, tint: [0.5, 0.13, 0.1] });
      for (const s of [-1, 1]) {
        upright(batch, 'iron', 0.02, 0.02, x + s * 1.7, CAR.floor, CAR.floor + 1.5, nose + 0.1, o, 6);
        batch.box('cloth', x + s * 1.7 - 0.01, CAR.floor + 1.15, nose + 0.1, x + s * 1.7 + 0.01, CAR.floor + 1.5, nose + 0.6, { sky: 1, tint: s < 0 ? [0.7, 0.16, 0.14] : [1.1, 1.1, 1.05] });
      }
    }
  });

  for (const b of level.world.boxes) {
    if (b.bars && !b.his) {
      // Iron bars a hand apart between flat bars at the foot, the hip and the top.
      const alongZ = b.z1 - b.z0 > b.x1 - b.x0;
      const cx = (b.x0 + b.x1) / 2;
      const cz = (b.z0 + b.z1) / 2;
      const len = alongZ ? b.z1 - b.z0 : b.x1 - b.x0;
      const n = Math.max(1, Math.round(len / 0.13));
      const o = { tint: [0.34, 0.34, 0.36], at: [cx, b.y1 - 0.3, cz] };
      for (let k = 0; k <= n; k++) {
        const f = k / n;
        upright(batch, 'iron', 0.013, 0.013, alongZ ? cx : b.x0 + len * f, b.y0, b.y1, alongZ ? b.z0 + len * f : cz, o, 6);
      }
      for (const y of b.y1 - b.y0 > 1.5 ? [b.y0, b.y0 + 1.05, b.y1 - 0.06] : [b.y0, b.y1 - 0.06]) {
        if (alongZ) batch.box('iron', cx - 0.025, y, b.z0, cx + 0.025, y + 0.06, b.z1, { tint: [0.34, 0.34, 0.36] });
        else batch.box('iron', b.x0, y, cz - 0.025, b.x1, y + 0.06, cz + 0.025, { tint: [0.34, 0.34, 0.36] });
      }
      continue;
    }
    // The hand rails: a bar on posts wherever the plans put a rail, and a plank where the rail is a plank.
    if (!b.rail) continue;
    const high = b.y1 - b.y0;
    if (high < 0.3) {
      batch.box('darkWood', b.x0, b.y0, b.z0, b.x1, b.y1, b.z1, { sky: 1 });
      continue;
    }
    const o = { sky: 1, tint: BLACK };
    const alongZ = b.z1 - b.z0 > b.x1 - b.x0;
    const cx = (b.x0 + b.x1) / 2;
    const cz = (b.z0 + b.z1) / 2;
    const t = 0.022;
    for (const y of [b.y1 - 0.045, b.y0 + high * 0.5]) {
      if (alongZ) batch.box('iron', cx - t, y, b.z0, cx + t, y + 0.045, b.z1, o);
      else batch.box('iron', b.x0, y, cz - t, b.x1, y + 0.045, cz + t, o);
    }
    const len = alongZ ? b.z1 - b.z0 : b.x1 - b.x0;
    const n = Math.max(1, Math.round(len / 1.3));
    for (let k = 0; k <= n; k++) {
      const f = k / n;
      const px = alongZ ? cx : b.x0 + t + (b.x1 - b.x0 - 2 * t) * f;
      const pz = alongZ ? b.z0 + t + (b.z1 - b.z0 - 2 * t) * f : cz;
      batch.box('iron', px - t, b.y0, pz - t, px + t, b.y1, pz + t, o);
    }
  }
}

/**
 * The train's picture. `batch`: the level's batch of things that never move, which takes the wheels and the
 * iron. `mesas(place)`: a mesh of mesas, each set down where place(i, count, rng) says [x, z, how far off].
 * Returns { group (the land, to be added to the level's group), info (for the smoke and the sound), update(g, t,
 * alpha), dispose }.
 */
export function buildTrain(level, mats, batch, quality, mesas, bare = null) {
  const group = new THREE.Group();
  group.name = 'train-land';
  dressCars(batch, level, bare);

  // What slides: the ground with all that stands on it, drawn as many times as the eye can reach.
  const near = new THREE.Group();
  near.add(buildGround(mats));
  const strip = buildStrip(mats, quality);
  const owned = strip.map((s) => s.geometry);
  for (let k = -2; k <= 1; k++) {
    for (const s of strip) {
      const copy = k === -2 ? s : new THREE.Mesh(s.geometry, s.material);
      copy.position.z = k * LAND.period;
      copy.castShadow = quality?.bushShadows !== false || !s.name.endsWith('plant');
      copy.receiveShadow = true;
      copy.name = `land:${s.name}`;
      near.add(copy);
    }
  }
  // The mesas, far off on both sides: they slide too, and slowly, as far things do from a train.
  const far = new THREE.Group();
  const rock = mesas((i, count, rng) => {
    const x = (i % 2 ? 1 : -1) * range(rng, 400, 900);
    return [x, ((i + range(rng, 0.15, 0.85)) / count) * LAND.far, Math.abs(x)];
  });
  owned.push(rock.geometry);
  rock.frustumCulled = false;
  far.add(rock);
  const twin = new THREE.Mesh(rock.geometry, rock.material);
  twin.position.z = -LAND.far;
  twin.frustumCulled = false;
  far.add(twin);
  group.add(near, far);

  const engine = level.view.houses.find((h) => CARS[h.plan]?.car === 'engine');
  const wrap = (s, p) => ((((s + p / 2) % p) + p) % p) - p / 2;
  return {
    group,
    /** For the smoke, the sound and the marks: how fast, how low the land is, where the stack's mouth is. */
    info: { speed: level.train.speed, floor: level.train.floor, rail: level.train.rail, stack: engine ? [engine.at[0], ENGINE.stack.top + 0.05, engine.at[1] + ENGINE.stack.z] : null, engine: engine ? [engine.at[0], ENGINE.boiler.y, engine.at[1]] : null },
    /** `g`: the game, or null on the menu. The land is where the game's own clock puts it, between two of its steps. */
    update(g, t, alpha = 1) {
      const s = level.train.speed * (g ? Math.max(0, g.t - (1 - alpha) * STEP) : t);
      near.position.z = wrap(s, LAND.period);
      far.position.z = wrap(s, LAND.far);
    },
    dispose() {
      for (const g of owned) g.dispose();
    },
  };
}
