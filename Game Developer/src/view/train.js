// A train under way: its clock (how much land has run past) and the mesas far off. In the rules the train stands still
// (src/data/cars.js, src/sim/game.js). The train itself and the land beside it are Virgil, AD's (assets/models/train).
// Also here: a car's coat, and the bars and roofs a plan carries for the eye alone (`trim`), which other pictures borrow.

import { drawGable } from './gable.js';
import * as THREE from 'three';
import { rgb } from './batch.js';
import { range } from '../sim/rand.js';
import { PALETTE } from '../data/skies.js';
import { CARS, ENGINE } from '../data/cars.js';
import { STEP } from '../sim/game.js';

/** far: the mesas are the same again after this many metres. */
export const LAND = { far: 1920 };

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
    } else if (p.gable) {
      const [a, b] = [pt0(p.gable[0], p.gable[1]), pt0(p.gable[2], p.gable[3])];
      drawGable(batch, { ...p, gable: [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])], ridge: k % 2 ? (p.ridge === 'x' ? 'z' : 'x') : p.ridge }, x, z, up, coat);
    }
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

/**
 * The far land of a train's level and its clock. The cars, the wheels, the track, the near land and the smoke are Virgil, AD's
 * (assets/models/train); `info.gone` tells his picture how many metres of land have run past. `mesas(place)`: a mesh of mesas, each
 * set down where place(i, count, rng) says [x, z, how far off]. Returns { group, info, update(g, t, alpha), dispose }.
 */
export function buildTrain(level, mesas) {
  const group = new THREE.Group();
  group.name = 'train-land';
  // The mesas, far off on both sides: they slide too, and slowly, as far things do from a train.
  const far = new THREE.Group();
  const rock = mesas((i, count, rng) => {
    const x = (i % 2 ? 1 : -1) * range(rng, 400, 900);
    return [x, ((i + range(rng, 0.15, 0.85)) / count) * LAND.far, Math.abs(x)];
  });
  rock.frustumCulled = false;
  far.add(rock);
  const twin = new THREE.Mesh(rock.geometry, rock.material);
  twin.position.z = -LAND.far;
  twin.frustumCulled = false;
  far.add(twin);
  group.add(far);

  const engine = level.view.houses.find((h) => CARS[h.plan]?.car === 'engine');
  const wrap = (s, p) => ((((s + p / 2) % p) + p) % p) - p / 2;
  /** For the sound, the marks and the picture: how fast, how low the land is, how much of it has run past. */
  const info = { speed: level.train.speed, floor: level.train.floor, rail: level.train.rail, gone: 0, engine: engine ? [engine.at[0], ENGINE.boiler.y, engine.at[1]] : null };
  return {
    group,
    info,
    /** `g`: the game, or null on the menu. The land is where the game's own clock puts it, between two of its steps. */
    update(g, t, alpha = 1) {
      info.gone = level.train.speed * (g ? Math.max(0, g.t - (1 - alpha) * STEP) : t);
      far.position.z = wrap(info.gone, LAND.far);
    },
    dispose() {
      rock.geometry.dispose();
    },
  };
}
