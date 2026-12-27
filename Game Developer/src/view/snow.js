// The picture of a town on a cliff in the snow (a level's "snow"): the beams its streets stand on, the cable with its towers
// and wheels, the carts, the sea of cloud under it all and the thick of it, the flakes in the air, the snow that comes
// down, the traps, the ice. Robin, 2026-12-27: "I like town on a cliff. Would be cool if you enter by going in on a cable
// cart up the mountain", "I like the big beams under the houses making it look fragile yet well built." All of it is
// Wade, GD's stand-in until Virgil, AD's.

import * as THREE from 'three';
import { Batch, stepLit } from './batch.js';
import { beam } from './beam.js';
import { signTexture } from './paint.js';
import { buildOreCart, buildRails } from './rails.js';
import { SLIDE } from '../data/snow.js';
import { slideFloor } from '../sim/snow.js';
import { makeRng, range, next } from '../sim/rand.js';

const BEAM = [1.3, 0.86, 0.6];
const DARK = [0.98, 0.64, 0.46];
const SLANT = 0.56; // the sky a slanting timber sees: so little that no snow lies on it (batch.js, snowOn)
const IRON = [1.5, 1.5, 1.7];

/** Under a street's planks: joists, two long beams, braces down to the rock's face. */
function joists(batch, d, rng) {
  const [x0, z0, x1, z1] = d.rect;
  const y = d.y - 0.25;
  const out = z1 - 0.45;
  const w = 'darkWood';
  for (let x = x0 + 0.5; x < x1; x += 1.05) beam(batch, w, [x, y - 0.12, z0], [x, y - 0.12, z1 + 0.14 + 0.1 * next(rng)], 0.16, 0.22, DARK);
  for (const z of [out, (z0 + out) / 2]) beam(batch, w, [x0, y - 0.42, z], [x1, y - 0.42, z], 0.3, 0.36, BEAM);
  const reach = Math.min(5, (d.y - d.low) * 0.55);
  const step = 3.1;
  for (let x = x0 + 0.6; x < x1; x += step) {
    const lean = 0.12 * (next(rng) - 0.5);
    beam(batch, w, [x, y - 0.6, out], [x + lean, y - reach, d.back + 0.05], 0.28, 0.32, BEAM);
    beam(batch, w, [x, y - 0.6, (z0 + out) / 2], [x + lean, y - reach * 0.55, d.back + 0.05], 0.22, 0.24, BEAM);
    beam(batch, w, [x + 0.1, y - reach * 0.52, d.back + (out - d.back) * 0.46], [x + 0.1, y - 0.6, d.back + (out - d.back) * 0.2], 0.16, 0.18, DARK);
  }
}

/** What a house stands on that hangs out over the edge: legs under its front, crossed, and long braces back under the street. */
function stilts(batch, q) {
  const w = 'darkWood';
  const top = q.y - 0.28;
  const [a, b] = [q.x - q.w / 2 + 0.3, q.x + q.w / 2 - 0.3];
  const mid = q.w > 5.9 && q.foot < 10 ? [(a + b) / 2] : [];
  const z = q.z1 - 0.83; // under the balcony's edge
  const inner = q.z1 - 3.9;
  const tall = q.foot < 10;
  for (const x of [a, ...mid, b]) {
    beam(batch, w, [x, top, q.z0 - 0.4], [x, top, q.z1], 0.26, 0.34, BEAM);
    beam(batch, w, [x, top, z], [x, q.foot, z + (tall ? 1.2 : 0)], 0.34, 0.34, BEAM, 0.9);
    if (tall) beam(batch, w, [x, top, inner], [x, q.foot, inner + 0.3], 0.32, 0.32, BEAM, 0.85);
    beam(batch, w, [x, top - (tall ? 5 : 3.4), q.z0 - 0.6], [x, top - 0.2, z - 0.3], 0.24, 0.26, DARK);
  }
  for (const s of [z, inner]) beam(batch, w, [a - 0.5, top - 0.3, s], [b + 0.5, top - 0.3, s], 0.26, 0.3, BEAM);
  const bay = tall ? 4.2 : 3.4;
  for (let y = top - 0.5, i = 0; y - bay > q.foot - 1; y -= bay, i++) {
    const lean = tall ? (1.2 * (top - y)) / (top - q.foot) : 0;
    const zz = z + lean + 0.18;
    beam(batch, w, [a - 0.2, y - bay, zz], [b + 0.2, y - bay, zz], 0.18, 0.22, DARK, 0.9);
    beam(batch, w, [i % 2 ? b : a, y, zz], [i % 2 ? a : b, y - bay, zz], 0.13, 0.18, BEAM, SLANT);
    beam(batch, w, [i % 2 ? a : b, y, zz + 0.02], [i % 2 ? b : a, y - bay, zz + 0.02], 0.11, 0.15, DARK, SLANT);
    if (tall) for (const x of [a, b]) {
      beam(batch, w, [x, y, inner], [x, y - bay, zz], 0.13, 0.16, DARK, SLANT);
      beam(batch, w, [x, y - bay, inner], [x, y - bay, zz], 0.16, 0.2, DARK, 0.85);
    }
  }
}

/** What a street stands on: joists, two long beams, braces down to the rock's face, and under the lowest the tall legs. */
function trestle(batch, d, rng) {
  const [x0, z0, x1, z1] = d.rect;
  const y = d.y - 0.25;
  const out = z1 - 0.45;
  const w = 'darkWood';
  if (!d.legs) joists(batch, d, rng);
  if (!d.tall) return;
  // The long legs: each leans out a little, girt every few metres and crossed between, down into the cloud.
  const foot = d.foot ?? 3;
  const legs = [];
  const n = Math.round((x1 - x0) / 6.4);
  for (let i = 0; i <= n; i++) legs.push(x0 + 0.5 + ((x1 - x0 - 1) * i) / n);
  const zAt = (row, yy) => (row ? out + 0.12 * (y - yy) * 0.55 : (z0 + out) / 2 - 0.2 + 0.02 * (y - yy));
  const levels = [];
  for (let yy = y - 0.6; yy > foot; yy -= 6.6) levels.push(yy);
  for (const row of [0, 1]) {
    for (const x of legs) beam(batch, w, [x, y - 0.6, zAt(row, y - 0.6)], [x, foot, zAt(row, foot)], 0.36, 0.36, BEAM, 0.85);
    for (let i = 1; i < levels.length; i++) {
      const yy = levels[i];
      beam(batch, w, [x0 + 0.2, yy, zAt(row, yy) + 0.2], [x1 - 0.2, yy, zAt(row, yy) + 0.2], 0.2, 0.28, DARK, 0.85);
      for (let k = 0; k < legs.length - 1; k++) {
        const up = levels[i - 1];
        const flip = (k + i) % 2;
        if ((k + i * 2 + row) % 3 === 2) continue; // not every bay is crossed
        beam(batch, w, [legs[k + (flip ? 1 : 0)], up, zAt(row, up) + 0.16], [legs[k + (flip ? 0 : 1)], yy, zAt(row, yy) + 0.16], 0.16, 0.2, BEAM, SLANT);
        if ((k + i) % 5 === 0) beam(batch, w, [legs[k + (flip ? 0 : 1)], up, zAt(row, up) + 0.1], [legs[k + (flip ? 1 : 0)], yy, zAt(row, yy) + 0.1], 0.14, 0.18, DARK, SLANT);
      }
      for (const x of legs) if (!row) beam(batch, w, [x, yy, zAt(0, yy)], [x, yy, zAt(1, yy)], 0.18, 0.22, DARK, 0.85);
    }
  }
}

/** A tower of the cable: four legs that come together, crossed on every side, and the arms the ropes run over. */
function tower(batch, t, ropes) {
  const w = 'darkWood';
  const foot = Math.max(t.foot, 2);
  const top = t.y + 0.7;
  const half = (y) => 0.55 + 0.035 * Math.min(40, top - y);
  const at = (sx, sz, y) => [sx * half(y), y, t.z + sz * half(y)];
  const S = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  for (const [sx, sz] of S) beam(batch, w, at(sx, sz, foot), at(sx, sz, top), 0.24, 0.24, BEAM, 0.9);
  for (let y = top - 0.4, k = 0; y > foot; y -= 3.1, k++) {
    const low = Math.max(foot, y - 3.1);
    for (let i = 0; i < 4; i++) {
      const [a, b] = [S[i], S[(i + 1) % 4]];
      beam(batch, w, at(...a, y), at(...b, y), 0.14, 0.18, DARK, 0.9);
      beam(batch, w, at(...(k % 2 ? a : b), y), at(...(k % 2 ? b : a), low), 0.12, 0.14, BEAM, SLANT);
    }
  }
  for (const z of [-0.45, 0.45]) beam(batch, w, [ropes[0] - 0.7, t.y + 0.22, t.z + z], [ropes[1] + 0.7, t.y + 0.22, t.z + z], 0.22, 0.28, BEAM, 0.95);
  for (const x of ropes) {
    beam(batch, w, [Math.sign(x) * 0.6, t.y - 1.8, t.z], [x * 0.92, t.y + 0.1, t.z], 0.16, 0.18, DARK, 0.9);
    batch.add('iron', new THREE.CylinderGeometry(0.3, 0.3, 0.12, 14).rotateZ(Math.PI / 2), new THREE.Matrix4().setPosition(x, t.y - 0.28, t.z), { tint: IRON, sky: 0.95 });
  }
}

/** The part that never moves goes into the level's own batch. */
export function buildSnowStill(level, batch) {
  const S = level.snow;
  const rng = makeRng(level.seed + 7);
  for (const d of level.land?.decks ?? []) trestle(batch, d, rng);
  for (const q of level.land?.stands ?? []) stilts(batch, q);
  for (const t of S.towers ?? []) tower(batch, t, S.ropes);
  buildRails(level, batch);
  // The ropes, from wheel to wheel.
  for (const l of level.lifts) {
    if (l.look !== 'cart') continue;
    const P = l.wayOf.points;
    const [first, last] = [P[0], P[P.length - 1]];
    const ends = [...S.wheels].sort((a, b) => b.z - a.z);
    const line = [[first.x, ends[0].y, ends[0].z], ...P.map((p) => [p.x, p.y + S.high, p.z]), [last.x, ends[1].y, ends[1].z]];
    for (let i = 1; i < line.length; i++) beam(batch, 'iron', line[i - 1], line[i], 0.055, 0.055, IRON, 0.9);
  }
  // A frame of great timbers where a cave opens.
  for (const m of level.land?.mouths ?? []) {
    if (m.track) continue;
    const [x0, , x1, z1] = m.rect;
    const z = (m.rect[1] + z1) / 2 + 0.12;
    for (const x of [x0 + 0.08, x1 - 0.08]) batch.box('darkWood', x - 0.2, m.y0, z - 0.22, x + 0.2, m.y1 + 0.1, z + 0.22, { tint: BEAM });
    batch.box('darkWood', x0 - 0.5, m.y1 - 0.08, z - 0.26, x1 + 0.5, m.y1 + 0.34, z + 0.26, { tint: BEAM });
  }
}

const WHITE = '#e9f0fa';
const snowy = (extra = {}) => stepLit(new THREE.MeshLambertMaterial({ color: WHITE, flatShading: true, ...extra }));

function hash2(a, b) {
  let h = (Math.imul(a, 374761393) ^ Math.imul(b, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function soft(x, z) {
  const [xi, zi] = [Math.floor(x), Math.floor(z)];
  const [fx, fz] = [x - xi, z - zi];
  const [u, v] = [fx * fx * (3 - 2 * fx), fz * fz * (3 - 2 * fz)];
  const [a, b, c, d] = [hash2(xi, zi), hash2(xi + 1, zi), hash2(xi, zi + 1), hash2(xi + 1, zi + 1)];
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

/** The sea of cloud: heaped where one sees it near, wider and wider out to the peaks. */
function cloudSea(level) {
  const y0 = level.snow.cloud;
  const [, , , south] = level.bounds;
  const ring = [];
  for (let v = 0, s = 4; v < 3200; v += s, s = Math.min(130, s * 1.09)) ring.push(v);
  const line = [...ring.slice(1).reverse().map((v) => -v), ...ring];
  const n = line.length;
  const cz = south * 0.45;
  const pos = new Float32Array(n * n * 3);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const [x, z] = [line[i], line[j] + cz];
    const billow = (s, o) => 1 - Math.abs(soft(x / s + o, z / s + o * 1.7) * 2 - 1);
    const h = 4.2 * billow(34, 3.1) ** 1.5 + 2.1 * billow(13, 9.4) + 6 * soft(x / 120 + 5, z / 120 + 2) * Math.min(1, Math.hypot(x, z - cz) / 160);
    pos.set([x, y0 - 4.2 + h, z], (j * n + i) * 3);
  }
  const index = [];
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) {
    const a = j * n + i;
    index.push(a, a + n, a + 1, a + 1, a + n, a + n + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, stepLit(new THREE.MeshLambertMaterial({ color: '#f3f1f4', side: THREE.DoubleSide })));
  m.name = 'cloud-sea';
  m.frustumCulled = false;
  return m;
}

function buildCart(l, mats, high) {
  const group = new THREE.Group();
  const batch = new Batch(() => 1);
  const [x0, z0, x1, z1] = l.floor;
  const O = { sky: 1 };
  const IN = { sky: 0.5 }; // no snow lies in it
  const gates = new Batch(() => 1);
  for (const b of l.boxes) {
    if (b.how === 'air' || b.mat === 'edge') continue;
    const into = b.gate ? gates : batch;
    // Sides of three planks, each its own shade.
    const n = b.y1 > 0.9 ? 4 : 1;
    for (let i = 0; i < n; i++) {
      const [a, c] = [b.y0 + ((b.y1 - b.y0) * i) / n, b.y0 + ((b.y1 - b.y0) * (i + 1)) / n];
      const k = 0.82 + 0.26 * hash2(i * 7 + Math.round(b.x0 * 10), Math.round(b.z0 * 10));
      into.box(b.mat === 'wood' ? 'darkWood' : 'planks', b.x0, a, b.z0, b.x1, c, b.z1, { ...IN, tint: [k * 0.95, k * 0.8, k * 0.68], scale: 1.4 });
    }
    if (n > 1) into.box('iron', b.x0 - 0.02, b.y1 - 0.02, b.z0 - 0.02, b.x1 + 0.02, b.y1 + 0.05, b.z1 + 0.02, { ...O, tint: IRON });
  }
  for (const x of [x0, x1]) for (const z of [z0, z1]) batch.box('iron', x - 0.045, -0.2, z - 0.045, x + 0.045, 1.08, z + 0.045, { ...O, tint: IRON });
  for (const z of [z0 + 0.3, 0, z1 - 0.3]) batch.box('darkWood', x0 - 0.06, -0.34, z - 0.12, x1 + 0.06, -0.16, z + 0.12, { ...O, tint: DARK });
  // The hanger: a post at each corner, from them four arms up to the claw on the rope.
  for (const z of [z0 + 0.12, z1 - 0.12]) {
    for (const s of [-1, 1]) {
      beam(batch, 'iron', [s * (x1 + 0.03), -0.1, z], [s * (x1 + 0.03), 2.15, z], 0.05, 0.05, IRON, 1);
      beam(batch, 'iron', [s * (x1 + 0.03), 2.15, z], [s * 0.5, high - 0.12, z * 0.3], 0.05, 0.05, IRON, 1);
    }
  }
  for (const s of [-1, 1]) beam(batch, 'iron', [s * (x1 + 0.03), 2.1, z0 + 0.12], [s * (x1 + 0.03), 2.1, z1 - 0.12], 0.04, 0.05, IRON, 1);
  beam(batch, 'iron', [-0.55, high - 0.12, 0], [0.55, high - 0.12, 0], 0.08, 0.1, IRON, 1);
  batch.box('iron', -0.09, high - 0.13, -0.34, 0.09, high + 0.1, 0.34, { ...O, tint: IRON });
  // The brake on its post, and a lantern.
  batch.box('iron', -0.98, 0, z0 + 0.32, -0.92, 0.96, z0 + 0.38, { ...O, tint: IRON });
  beam(batch, 'iron', [-0.95, 0.94, z0 + 0.35], [-0.95, 1.34, z0 + 0.18], 0.05, 0.05, [0.7, 0.24, 0.16], 1);
  const lx = x1 - 0.1;
  beam(batch, 'iron', [x1, 1.7, z0 + 0.12], [lx - 0.25, 1.72, z0 + 0.12], 0.04, 0.04, IRON, 1);
  batch.box('glow', lx - 0.32, 1.36, z0 + 0.05, lx - 0.18, 1.58, z0 + 0.19, { ...O, tint: [2.2, 1.5, 0.75] });
  batch.box('iron', lx - 0.34, 1.58, z0 + 0.03, lx - 0.16, 1.64, z0 + 0.21, { ...O, tint: IRON });
  batch.box('iron', lx - 0.34, 1.31, z0 + 0.03, lx - 0.16, 1.36, z0 + 0.21, { ...O, tint: IRON });
  for (const m of batch.build(mats)) group.add(m);
  const gate = new THREE.Group();
  for (const m of gates.build(mats)) gate.add(m);
  group.add(gate);
  // The gate falls outwards about its foot when the cart has come.
  const gb = l.boxes.find((b) => b.gate);
  const hinge = new THREE.Group();
  const gz = gb ? (gb.z0 + gb.z1) / 2 : 0;
  hinge.position.z = gz;
  gate.position.z = -gz;
  group.remove(gate);
  hinge.add(gate);
  group.add(hinge);
  return { group, hinge, out: Math.sign(gz) };
}

function buildTrap() {
  const g = new THREE.Group();
  const mat = stepLit(new THREE.MeshLambertMaterial({ color: '#4b4744' }));
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.03, 10), mat);
  plate.position.y = 0.03;
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.03, 0.06), mat);
  bar.position.y = 0.02;
  g.add(plate, bar);
  const jaws = [-1, 1].map((s) => {
    const j = new THREE.Group();
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.022, 5, 16, Math.PI), mat);
    j.add(arch);
    for (let i = 1; i < 9; i++) {
      const a = (i / 9) * Math.PI;
      const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.075, 4), mat);
      tooth.position.set(Math.cos(a) * 0.275, Math.sin(a) * 0.275, 0);
      tooth.rotation.z = a + Math.PI / 2;
      j.add(tooth);
    }
    j.position.y = 0.035;
    j.userData.s = s;
    g.add(j);
    return j;
  });
  g.traverse((o) => { o.castShadow = o.isMesh; });
  g.userData.jaws = jaws;
  return g;
}

const FLAKES = 900;
const ROOM = [34, 22, 34];

export function makeSnow(level, mats, probe) {
  const S = level.snow;
  const group = new THREE.Group();
  group.name = 'snow';
  const rng = makeRng(level.seed + 3);
  group.add(cloudSea(level));

  // In the thick of the cloud: a shell of its grey, 26 m round him. What is nearer stands before it.
  const shell = new THREE.Mesh(new THREE.SphereGeometry(26, 24, 14), new THREE.MeshBasicMaterial({ color: '#c6cfda', side: THREE.BackSide, transparent: true, opacity: 0, depthWrite: false, fog: false }));
  shell.renderOrder = -9;
  shell.frustumCulled = false;
  group.add(shell);

  // The carts, and the wheels the rope goes round.
  const carts = level.lifts.map((l) => {
    const c = l.rail ? buildOreCart(level.rails[l.id].under, mats) : buildCart(l, mats, S.high);
    group.add(c.group);
    return { ...c, open: 0 };
  });
  const wheels = S.wheels.map((w) => {
    const b = new Batch(() => 0.4);
    b.add('iron', new THREE.TorusGeometry(w.r, 0.1, 6, 40).rotateX(Math.PI / 2), new THREE.Matrix4(), { tint: IRON, sky: 0.4 });
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI;
      beam(b, 'darkWood', [-Math.cos(a) * w.r, 0, -Math.sin(a) * w.r], [Math.cos(a) * w.r, 0, Math.sin(a) * w.r], 0.2, 0.16, BEAM, 0.4);
    }
    b.add('iron', new THREE.CylinderGeometry(0.4, 0.4, 0.4, 12), new THREE.Matrix4(), { tint: IRON, sky: 0.4 });
    const m = new THREE.Group();
    for (const mesh of b.build(mats)) m.add(mesh);
    m.position.set(w.x, w.y, w.z);
    group.add(m);
    return { m, r: w.r };
  });

  // The two great wheels that stand up over the wheel house, in a frame of timber.
  for (const w of S.wheels) {
    if (!w.over) continue;
    const { y, z, r, foot } = w.over;
    const still = new Batch(() => 1);
    for (const x of S.ropes) {
      const b = new Batch(() => 1);
      b.add('iron', new THREE.TorusGeometry(r, 0.13, 6, 36).rotateY(Math.PI / 2), new THREE.Matrix4(), { tint: IRON, sky: 1 });
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI;
        beam(b, 'iron', [0, -Math.cos(a) * r, -Math.sin(a) * r], [0, Math.cos(a) * r, Math.sin(a) * r], 0.07, 0.07, IRON, 1);
      }
      b.add('iron', new THREE.CylinderGeometry(0.34, 0.34, 0.5, 10).rotateZ(Math.PI / 2), new THREE.Matrix4(), { tint: IRON, sky: 1 });
      const m = new THREE.Group();
      for (const mesh of b.build(mats)) m.add(mesh);
      m.position.set(x, y, z);
      group.add(m);
      wheels.push({ m, r, stands: true });
      for (const s of [-0.55, 0.55]) for (const d of [-1, 1]) beam(still, 'darkWood', [x + s, y + 0.2, z], [x + s, foot, z + d * 3], 0.28, 0.28, BEAM, 1);
      // The rope: over the wheel and down to where the carts come in.
      const end = level.lifts.find((l) => l.look === 'cart' && Math.abs(l.wayOf.points[0].x - x) < 0.1)?.wayOf.points.at(-1);
      if (end) beam(still, 'iron', [x, y + r * 0.3, z + r * 0.95], [x, end.y + S.high, end.z + 1.2], 0.05, 0.05, IRON, 0.9);
    }
    beam(still, 'darkWood', [S.ropes[0] - 0.9, y, z], [S.ropes[1] + 0.9, y, z], 0.24, 0.3, BEAM, 1);
    for (const d of [-1, 1]) beam(still, 'darkWood', [S.ropes[0] - 0.7, y - r * 0.9, z + d * 1.45], [S.ropes[1] + 0.7, y - r * 0.9, z + d * 1.45], 0.2, 0.24, BEAM, 1);
    for (const mesh of still.build(mats)) group.add(mesh);
  }

  for (const s of S.signs ?? []) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(s.w, s.h, 0.08), stepLit(new THREE.MeshLambertMaterial({ map: signTexture(s.text) })));
    m.position.set(...s.at);
    m.castShadow = true;
    group.add(m);
  }

  // Banks of shovelled snow, and the ice he can climb.
  const heap = snowy();
  for (const [x, z, w, d, y] of S.banks ?? []) {
    const g = new THREE.IcosahedronGeometry(1, 3);
    const P = g.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const [a, b, c] = [P.getX(i), P.getY(i), P.getZ(i)];
      const k = 1 + 0.16 * (soft(a * 2.3 + x, c * 2.3 + z) - 0.5) + 0.1 * (soft(a * 5 + z, b * 5 + x) - 0.5);
      const flat = (v) => Math.sign(v) * Math.abs(v) ** 0.62;
      P.setXYZ(i, flat(a) * k * (w / 2 + 0.16), Math.max(-0.05, b * k * 1.12), flat(c) * k * (d / 2 + 0.16));
    }
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, heap);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    group.add(m);
  }
  const ice = stepLit(new THREE.MeshLambertMaterial({ color: '#cfe6ee', emissive: '#2c5564', emissiveIntensity: 0.42, flatShading: true }));
  for (const l of [...level.world.ladders.filter((o) => o.ice), ...(level.snow.falls ?? [])]) {
    const side = [-l.nz, l.nx];
    // A sheet of it behind, so that no rock shows between.
    const sheet = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(side[0]) * (l.w + 0.5) + Math.abs(l.nx) * 0.3, l.y1 - l.y0, Math.abs(side[1]) * (l.w + 0.5) + Math.abs(l.nz) * 0.3), ice);
    sheet.position.set(l.x, (l.y0 + l.y1) / 2, l.z);
    group.add(sheet);
    for (let i = 0; i < 26; i++) {
      const k = (i / 25 - 0.5) * (l.w + 1.6);
      const edge = Math.max(0, Math.abs(k) - l.w / 2);
      const top = l.y1 + 0.15 - edge * range(rng, 0.2, 1.4);
      const low = l.y0 - 0.1;
      const r = range(rng, 0.16, 0.34);
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r * range(rng, 0.7, 1.2), r * range(rng, 0.9, 1.7), top - low, 6, 5), ice);
      const P = m.geometry.attributes.position;
      for (let q = 0; q < P.count; q++) {
        const n = 0.82 + 0.4 * hash2(Math.round(P.getY(q) * 9) + i * 31, Math.round(Math.atan2(P.getZ(q), P.getX(q)) * 4));
        P.setX(q, P.getX(q) * n);
        P.setZ(q, P.getZ(q) * n);
      }
      m.geometry.computeVertexNormals();
      const back = 0.14 + 0.14 * next(rng);
      m.position.set(l.x + side[0] * k + l.nx * back, (top + low) / 2, l.z + side[1] * k + l.nz * back);
      m.rotation.y = next(rng) * 6;
      group.add(m);
    }
  }

  // The day that falls through the pit in the square into the hall: a shaft of pale light, strongest at its top.
  const pit = level.snow.pit;
  if (pit) {
    const [x0, z0, x1, z1] = pit.rect;
    const high = pit.y1 - pit.y0;
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec2 vUv;
void main() {
  float side = smoothstep(0.0, 0.3, vUv.x) * smoothstep(1.0, 0.7, vUv.x);
  float down = smoothstep(0.02, 0.5, vUv.y) * (1.0 - smoothstep(0.72, 0.8, vUv.y));
  gl_FragColor = vec4(vec3(0.62, 0.78, 1.0) * side * down * 0.11, 1.0);
}`,
    });
    const [w, d] = [x1 - x0, z1 - z0];
    for (const [wide, turn, off] of [[w, 0, -0.25], [w, 0, 0.25], [d, Math.PI / 2, -0.25], [d, Math.PI / 2, 0.25], [Math.hypot(w, d) * 0.8, 0.52, 0], [Math.hypot(w, d) * 0.8, -0.52, 0]]) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(wide, high), mat);
      m.position.set((x0 + x1) / 2 + (turn > 1 ? off * w : 0), (pit.y0 + pit.y1) / 2, (z0 + z1) / 2 + (turn === 0 ? off * d : 0));
      m.rotation.y = turn;
      m.renderOrder = 3;
      group.add(m);
    }
  }

  // The traps: made as they are wanted (the trapper lays his own).
  const traps = [];

  // The flakes, in a room of air that goes with the eye.
  const at = new Float32Array(FLAKES * 3);
  for (let i = 0; i < FLAKES * 3; i++) at[i] = next(rng) * ROOM[i % 3];
  const fg = new THREE.BufferGeometry();
  fg.setAttribute('position', new THREE.BufferAttribute(at, 3));
  const flakes = new THREE.Points(fg, new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uEye: { value: new THREE.Vector3() }, uT: { value: 0 }, uMuch: { value: 1 }, uSize: { value: 1 } },
    vertexShader: `uniform vec3 uEye; uniform float uT; uniform float uSize; varying float vK;
void main() {
  vec3 room = vec3(${ROOM.map((v) => v.toFixed(1)).join(', ')});
  float s = fract(position.x * 7.13 + position.z * 3.7);
  vec3 p = position + vec3(uT * (0.9 + s) + sin(uT * 0.9 + s * 40.0) * 0.4, -uT * (0.9 + 0.7 * s), uT * 0.35 + cos(uT * 0.7 + s * 23.0) * 0.4);
  p = mod(p - uEye + room * 0.5, room) - room * 0.5 + uEye;
  vec4 v = viewMatrix * vec4(p, 1.0);
  float d = length(p - uEye);
  vK = smoothstep(0.5, 2.0, d) * (1.0 - smoothstep(12.0, 17.0, d));
  gl_Position = projectionMatrix * v;
  gl_PointSize = uSize * (0.022 + 0.026 * s) / max(0.4, -v.z);
}`,
    fragmentShader: `uniform float uMuch; varying float vK;
void main() {
  float d = length(gl_PointCoord - 0.5);
  gl_FragColor = vec4(1.0, 1.0, 1.0, smoothstep(0.5, 0.28, d) * vK * uMuch * 0.85);
}`,
  }));
  flakes.frustumCulled = false;
  flakes.renderOrder = 5;
  group.add(flakes);

  // The slide: a rolling front of lumps, and its dust from fx.
  const LUMPS = 150;
  const lumps = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), snowy(), LUMPS);
  lumps.frustumCulled = false;
  lumps.castShadow = true;
  lumps.visible = false;
  const seeds = Array.from({ length: LUMPS }, () => [next(rng), next(rng), next(rng), next(rng), next(rng)]);
  group.add(lumps);
  const M = new THREE.Matrix4();
  const Q = new THREE.Quaternion();
  const E3 = new THREE.Euler();
  const V = new THREE.Vector3();
  const SC = new THREE.Vector3();
  let much = 1;

  return {
    group,
    /** How deep in the cloud the eye is, 0 to 1. */
    thick(y) {
      const t = Math.min(1, Math.max(0, (S.cloud + 2.6 - y) / 4.6));
      return t * t * (3 - 2 * t);
    },
    update(g, alpha, dt, t, camera, open, fx, heightPx) {
      shell.position.copy(camera.position);
      shell.material.opacity = this.thick(camera.position.y);
      shell.visible = shell.material.opacity > 0.004;
      flakes.material.uniforms.uEye.value.copy(camera.position);
      flakes.material.uniforms.uT.value = t;
      flakes.material.uniforms.uSize.value = heightPx / (2 * Math.tan((camera.fov * Math.PI) / 360));
      much += ((open > 0.3 ? 1 : 0) - much) * Math.min(1, dt * 3);
      flakes.material.uniforms.uMuch.value = much;
      flakes.visible = much > 0.01;
      level.lifts.forEach((def, i) => {
        const l = g?.lifts[i];
        const c = carts[i];
        if (!l) {
          const p = def.wayOf.points[def.twin ? def.wayOf.points.length - 1 : 0];
          c.group.position.set(p.x, p.y, p.z);
          return;
        }
        c.group.position.set(l.px + (l.x - l.px) * alpha, l.py + (l.y - l.py) * alpha, l.pz + (l.z - l.pz) * alpha);
        if (def.rail) {
          c.group.rotation.y = l.pyaw + Math.atan2(Math.sin(l.yaw - l.pyaw), Math.cos(l.yaw - l.pyaw)) * alpha;
          c.group.rotation.x = -Math.atan(l.pfall + (l.fall - l.pfall) * alpha);
          for (const w of c.wheels) w.rotation.x = -l.k / c.r;
        }
        const gate = l.boxes.find((b) => b.gate);
        c.open += ((gate && !gate.solid ? 1 : 0) - c.open) * Math.min(1, dt * 4);
        c.hinge.rotation.x = c.out * c.open * 1.5;
      });
      const lead = g?.lifts.find((l) => !l.def.twin && !l.def.rail);
      if (lead) for (const w of wheels) w.m.rotation[w.stands ? 'x' : 'y'] = -lead.k / w.r;
      // Traps
      const list = g?.traps ?? [];
      while (traps.length < list.length) {
        const m = buildTrap();
        m.rotation.y = next(rng) * 6;
        traps.push(m);
        group.add(m);
      }
      traps.forEach((m, i) => {
        const q = list[i];
        m.visible = !!q;
        if (!q) return;
        m.position.set(q.x, q.y, q.z);
        const shut = q.set ? 0 : Math.min(1, q.t / 0.07);
        for (const j of m.userData.jaws) j.rotation.x = j.userData.s * (1.42 - 1.22 * shut);
      });
      // The slide
      const s = g?.slides.find((o) => o.state === 'running' || o.state === 'coming');
      lumps.visible = !!s && s.state === 'running';
      if (!s) return;
      if (s.state === 'coming') {
        if (dt > 0 && fx) for (let i = 0; i < 2; i++) fx.steam({ x: s.x[0] + (s.x[1] - s.x[0]) * Math.random(), y: s.way[0][2] + 9 * (1 - s.t / SLIDE.wait) + 6, z: s.way[0][0] - 1, r: 3, t: 0.2, time: 1 }, dt);
        return;
      }
      const front = s.front - SLIDE.speed * (1 - alpha) / 60;
      for (let i = 0; i < LUMPS; i++) {
        const [a, b, c, d, e] = seeds[i];
        const z = front - b * b * SLIDE.deep * 1.15;
        const y0 = slideFloor(s, z);
        const before = slideFloor(s, z - 4.5);
        const edge = s.way.find(([, z1]) => z >= z1 && z < z1 + 4.5);
        const fall = before > y0 && edge ? (before - y0) * (1 - ((z - edge[1]) / 4.5) ** 2) : 0;
        const roll = Math.abs(Math.sin((t * (2.2 + c * 2) + a * 9) * 1.4));
        const r = (0.35 + 1.15 * d ** 1.6) * (1 - 0.4 * b);
        V.set(s.x[0] + (s.x[1] - s.x[0]) * a, y0 + fall + r * 0.35 + roll * (0.5 + 1.5 * e) * (1 - b * 0.7), z);
        Q.setFromEuler(E3.set(t * (5 + 4 * c), a * 6, d * 6));
        lumps.setMatrixAt(i, M.compose(V, Q, SC.set(r, r * 0.86, r)));
      }
      lumps.instanceMatrix.needsUpdate = true;
      if (dt > 0 && fx) for (let i = 0; i < 5; i++) fx.steam({ x: s.x[0] + (s.x[1] - s.x[0]) * Math.random(), y: slideFloor(s, front) + 1.4, z: front - 1.5 * Math.random(), r: 3.4, t: 0.1, time: 1 }, dt);
    },
    dispose() {
      group.traverse((o) => o.geometry?.dispose());
      shell.material.dispose();
      flakes.material.dispose();
      heap.dispose();
      ice.dispose();
    },
  };
}
