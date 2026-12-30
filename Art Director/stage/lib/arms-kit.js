// What every gun but the six-shooter is made with: a painted picture of its own, its parts, the two hands on it, and
// clips that are functions of time. A gun is one file (arms-rifle.js, arms-shotgun.js, arms-longrifle.js,
// arms-knife.js) that says its shapes, its paint, where hands hold it and what its clips do; the rest is here.
//
//   import { makeRig, poseClip } from './arms-kit.js';
//   const root = makeRig(def);                  // metres, y up, the muzzle towards +z, the origin where the right hand holds it
//   poseClip(root, 'fire', 0.12);               // the pose of that clip 0.12 s in
//
// Everything is drawn in millimetres in "gun space": x to the shooter's left, y up, z forward, the bore along z at
// x = 0, y = 0. def.hold is the spot of it that becomes the model's origin.
//
// Hands are closed on the gun by measuring (stage/arms-grip.html); what it finds lies in stage/assets/grips.json.
// Virgil, AD, 2026-12-24.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { WEAR, LIGHT as METAL, loft, squircle, isLow } from './gun.js';
import { STEEL } from './gunpicture.js';
import { stepPaint } from './steppaint.js';
import { buildHand, poseHand, mixPose, aimArm, handMaterials } from './hands.js';
import { elbowFor, shoulderOf, frameOf } from './armbend.js';
import { findTurns, turnAbout, turnAt } from './armtwist.js';
import { rng } from './boot.js';

export const MM = 0.001, DEG = Math.PI / 180, TAU = Math.PI * 2;
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const GRIPS = await fetch('/stage/assets/grips.json').then((r) => (r.ok ? r.json() : {})).catch(() => ({}));

// -------------------------------------------------------------------------------------------------- the painted sheet

const h2 = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
export function noise(x, y) { const X = Math.floor(x), Y = Math.floor(y), f = (t) => t * t * (3 - 2 * t), u = f(x - X), v = f(y - Y), l = (a, b, t) => a + (b - a) * t; return l(l(h2(X, Y), h2(X + 1, Y), u), l(h2(X, Y + 1), h2(X + 1, Y + 1), u), v); }

export const SIZE = 1024;
/** One picture for one gun: each region is a drawing of a part seen from its side, in the gun's own millimetres. */
export class Sheet {
  constructor(seed, swatches = {}) {
    this.c = document.createElement('canvas'); this.c.width = this.c.height = SIZE; this.g = this.c.getContext('2d'); this.R = rng(seed); this.at = {};
    this.g.fillStyle = STEEL.blue; this.g.fillRect(0, 0, SIZE, SIZE);
    // the strip of plain steel along the bottom, from black (-1) through blued (0) to worn bright (1); above it the small plain colours
    const grad = this.g.createLinearGradient(0, 0, SIZE, 0), at = (w) => 0.02 + 0.96 * (w * 0.5 + 0.5);
    for (const [w, k] of [[-1, '#0c0e12'], [-0.5, STEEL.black], [0, STEEL.blue], [0.5, '#56636c'], [1, STEEL.worn]]) grad.addColorStop(at(w), k);
    this.g.fillStyle = grad; this.g.fillRect(0, SIZE - 24, SIZE, 24);
    this.sw = { case: '#a68a58', rim: '#86693f', primer: '#a9674a', lead: '#8d939a', leadDark: '#5f656e', dark: '#17151a', bright: '#b9c2c4', brass: '#8d7550', brassDark: '#66513d', brassWorn: '#a5906a', paper: '#9a7f4e', paperDark: '#7c6540', horn: '#2b2420', ...swatches };
    Object.values(this.sw).forEach((k, i) => { this.g.fillStyle = k; this.g.fillRect(i * 40, SIZE - 56, 40, 32); });
  }
  /** z: [back, front] and y: [bottom, top] in mm; px: [x, y, w, h] on the picture; draw(g, R, box) paints in mm, y up. */
  region(name, z, y, px, draw, fold = true) {
    this.at[name] = { z, y, px, fold };
    const g = this.g; g.save(); g.beginPath(); g.rect(...px); g.clip();
    g.translate(px[0], px[1] + px[3]); g.scale(px[2] / (z[1] - z[0]), -px[3] / (y[1] - y[0])); g.translate(-z[0], -y[0]);
    draw(g, this.R, { z0: z[0], z1: z[1], y0: y[0], y1: y[1], w: z[1] - z[0], h: y[1] - y[0] }); g.restore();
    return this;
  }
  uv(name, z, y) {
    const r = this.at[name], k = (v, [a, b]) => Math.min(0.996, Math.max(0.004, (v - a) / (b - a)));
    return [(r.px[0] + k(z, r.z) * r.px[2]) / SIZE, 1 - (r.px[1] + (1 - k(y, r.y)) * r.px[3]) / SIZE];
  }
  strip(w) { return [0.02 + 0.96 * (Math.min(1, Math.max(-1, w)) * 0.5 + 0.5), 12 / SIZE]; }
  swatch(name) { return [(Object.keys(this.sw).indexOf(name) * 40 + 20) / SIZE, 40 / SIZE]; }
  texture() { const t = new THREE.CanvasTexture(this.c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.name = 'gun'; return t; }
}

const blob = (g, x, y, r, rough = 0.3, n = 11, sx = 1) => { g.beginPath(); for (let i = 0; i <= n; i++) { const a = (i / n) * TAU, k = r * (1 - rough / 2 + rough * h2(i % n, x * 3.1 + y)); const X = x + Math.cos(a) * k * sx, Y = y + Math.sin(a) * k; if (i) g.lineTo(X, Y); else g.moveTo(X, Y); } g.fill(); };
/** The painters: each fills a region. Flat shapes, firm edges. */
export const PAINT = {
  /** Wood with the grain along z. line(z): the height of the wood's middle there, so the grain follows a stock down. */
  wood(g, R, b, k, o = {}) {
    const line = o.line ?? (() => 0), top = b.y1 - b.y0;
    g.fillStyle = k.base; g.fillRect(b.z0, b.y0, b.w, b.h);
    const n = o.n ?? 60;
    for (let i = 0; i < n; i++) {
      const off = (i / n - 0.5) * top * 1.3 + R.range(-1, 1), a = b.z0 + R.range(-0.1, 0.5) * b.w, e = a + R.range(0.25, 0.9) * b.w, ph = R() * 9;
      g.strokeStyle = R() < 0.6 ? k.dark : k.light; g.globalAlpha = R.range(0.35, 0.85); g.lineWidth = R.range(0.35, 1.6); g.beginPath();
      for (let j = 0; j <= 24; j++) { const z = a + ((e - a) * j) / 24, y = line(z) + off + 1.6 * Math.sin(z * 0.022 + off * 0.16) + 0.6 * Math.sin(z * 0.07 + ph); if (j) g.lineTo(z, y); else g.moveTo(z, y); } g.stroke();
    }
    if (o.curl) for (let z = b.z0; z < b.z1; z += R.range(5, 12)) { // the stripes across a figured stock
      g.globalAlpha = R.range(0.16, 0.34); g.fillStyle = R() < 0.6 ? k.dark : k.light; g.beginPath(); const w = R.range(2, 5.5); g.moveTo(z, b.y0); g.quadraticCurveTo(z + 7, (b.y0 + b.y1) / 2, z + 2, b.y1); g.lineTo(z + 2 + w, b.y1); g.quadraticCurveTo(z + 7 + w * 1.4, (b.y0 + b.y1) / 2, z + w, b.y0); g.fill();
    }
    g.globalAlpha = 1;
  },
  /** Blued steel: a few long cooler patches, worn at the front end. */
  blued(g, R, b, o = {}) {
    g.fillStyle = o.base ?? STEEL.blue; g.fillRect(b.z0, b.y0, b.w, b.h);
    g.fillStyle = o.light ?? '#495664'; for (let i = 0; i < (o.n ?? 16); i++) { g.globalAlpha = 0.45; blob(g, R.range(b.z0, b.z1), R.range(b.y0, b.y1), R.range(1.5, 5), 0.5, 11, 6); }
    g.globalAlpha = 1;
    if (o.muzzle) { const z = b.z1; g.fillStyle = '#55636c'; g.beginPath(); g.moveTo(z, b.y1); g.lineTo(z, b.y0); g.lineTo(z - 26, b.y0); g.lineTo(z - 14, b.y0 + b.h * 0.25); g.lineTo(z - 34, b.y0 + b.h * 0.5); g.lineTo(z - 16, b.y0 + b.h * 0.7); g.lineTo(z - 28, b.y1); g.fill(); g.fillStyle = STEEL.worn; g.fillRect(z - 9, b.y0, 9, b.h); }
  },
  /** Case-hardened steel: a warped noise cut into flat colours that run softly into each other. */
  cased(g, R, b, o = {}) {
    const col = o.colors ?? ['#3d505b', '#4a5e69', '#6b6352', '#544d52'], s = o.size ?? 34, st = o.step ?? 0.7, seed = R() * 50;
    for (let y = b.y0; y < b.y1; y += st) for (let z = b.z0; z < b.z1; z += st) {
      const X = z / s + seed, Y = y / s, v = noise(X + noise(X * 1.1 + 3, Y * 1.1) * 1.4, Y * 1.3 + noise(X * 1.1, Y * 1.1 + 9) * 1.4);
      g.fillStyle = v < 0.34 ? col[0] : v < 0.5 ? col[1] : v < 0.66 ? col[2] : col[3]; g.fillRect(z, y, st * 1.15, st * 1.15);
    }
  },
  brass(g, R, b, o = {}) {
    g.fillStyle = o.base ?? '#80694a'; g.fillRect(b.z0, b.y0, b.w, b.h);
    for (let i = 0; i < (o.n ?? 40); i++) { g.fillStyle = R() < 0.55 ? '#6d5740' : '#8d7550'; g.globalAlpha = R.range(0.2, 0.42); blob(g, R.range(b.z0, b.z1), R.range(b.y0, b.y1), R.range(1.2, 6), 0.7, 9); }
    g.globalAlpha = 1;
  },
  /** Barrels of twisted steel, browned: slanting bands that curl. */
  twist(g, R, b) {
    g.fillStyle = '#4d423d'; g.fillRect(b.z0, b.y0, b.w, b.h);
    for (let z = b.z0 - 20; z < b.z1 + 20; z += 5.4) { g.strokeStyle = h2(z, 3) < 0.5 ? '#5e5148' : '#3d3534'; g.globalAlpha = 0.75; g.lineWidth = R.range(1.1, 2.1); g.beginPath(); for (let j = 0; j <= 10; j++) { const y = b.y0 + (b.h * j) / 10, Z = z + j * 1.5 + 1.1 * Math.sin(j * 1.9 + z); if (j) g.lineTo(Z, y); else g.moveTo(Z, y); } g.stroke(); }
    g.globalAlpha = 1;
  },
  /** One scroll of an engraver's vine: a curl with leaves. */
  scroll(g, x, y, r, dir, ink, w = 0.55) {
    g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = w; g.lineCap = 'round'; g.beginPath();
    for (let i = 0; i <= 40; i++) { const t = i / 40, a = dir * (t * TAU * 1.55) + 0.6, k = r * (1 - 0.86 * t); const X = x + Math.cos(a) * k, Y = y + Math.sin(a) * k; if (i) g.lineTo(X, Y); else g.moveTo(X, Y); } g.stroke();
    for (let i = 0; i < 7; i++) { const a = dir * i * 0.72 + 0.6, k = r * (1 - 0.07 * i); g.save(); g.translate(x + Math.cos(a) * k, y + Math.sin(a) * k); g.rotate(a + dir * 0.9); g.beginPath(); g.ellipse(r * 0.13, 0, r * 0.2, r * 0.075, 0, 0, TAU); g.fill(); g.restore(); }
  },
  checks(g, b, step, ink, w = 0.5, slope = 0.7) { g.strokeStyle = ink; g.lineWidth = w; for (const s of [1, -1]) for (let z = b[0] - 80; z < b[1] + 80; z += step) { g.beginPath(); g.moveTo(z, b[2]); g.lineTo(z + (s * (b[3] - b[2])) / slope, b[3]); g.stroke(); } },
  /** Straps wound round something that runs along z. */
  wrap(g, R, b, k, o = {}) {
    g.fillStyle = k.base; g.fillRect(b.z0, b.y0, b.w, b.h); const w = o.width ?? 13;
    for (let z = b.z0 - w; z < b.z1 + w; z += w) { g.fillStyle = h2(z, 1) < 0.5 ? k.base : k.light; g.beginPath(); g.moveTo(z, b.y0); g.lineTo(z + w * 0.7, b.y1); g.lineTo(z + w * 1.7, b.y1); g.lineTo(z + w, b.y0); g.fill(); g.strokeStyle = k.dark; g.lineWidth = 1.5; g.beginPath(); g.moveTo(z, b.y0); g.lineTo(z + w * 0.7, b.y1); g.stroke(); g.strokeStyle = k.worn; g.lineWidth = 0.6; g.beginPath(); g.moveTo(z + 1.6, b.y0); g.lineTo(z + w * 0.7 + 1.6, b.y1); g.stroke(); }
  },
  blob,
};
export const WOODS = {
  red: { base: '#532f22', dark: '#361d17', light: '#6b3f2d', worn: '#83543c' },
  dark: { base: '#43302a', dark: '#2a1d1b', light: '#584038', worn: '#755645' },
  honey: { base: '#6e4a2c', dark: '#4a2f1d', light: '#8a6340', worn: '#a07a50' },
};
export const HIDE = { base: '#5b4534', dark: '#33251d', light: '#6d5541', worn: '#8a6f55' };
export const RAW = { base: '#a0906e', dark: '#6e5f47', light: '#b3a381', worn: '#c6b895' };

// ------------------------------------------------------------------------------------------------------- the shapes

export { mixPose };
export { side, extrude, turned, loft, tube, spline, arc, inset, along, paint, squircle, isLow } from './gun.js';

/** A long body along a line in the middle of the gun. stations: [z, y, half its height, half its width, squareness, x]. */
export function limb(st, o = {}) {
  const N = isLow() ? 7 : o.sides ?? 12, n = st.length;
  const rings = st.map(([z, y, h, w, e = 2.6, x = 0], i) => {
    const a = st[Math.max(0, i - 1)], b = st[Math.min(n - 1, i + 1)], T = V(0, b[1] - a[1], b[0] - a[0]).normalize();
    if (o.upright) T.set(0, 0, Math.sign(b[0] - a[0]) || 1);
    const v = V(0, Math.abs(T.z), -T.y * Math.sign(T.z || 1)).normalize(); if (Math.abs(T.z) < 1e-3) v.set(0, 0, 1);
    const u = V().crossVectors(v, T);
    return Array.from({ length: N }, (_, j) => { const [p, q] = squircle(((j + (o.turn ?? 0.5)) / N) * TAU, e); return V(x, y, z).addScaledVector(u, p * w).addScaledVector(v, q * h); });
  });
  return loft(rings, { startFlat: !o.open, endFlat: !o.open, ...o });
}
/** A plain box of the gun: from [x, y, z] to [x, y, z]. */
export function block(a, b) { const g = new THREE.BoxGeometry(...a.map((v, i) => Math.abs(b[i] - v))); g.translate(...a.map((v, i) => (v + b[i]) / 2)); return g; }
/** Says which drawing of the sheet a shape wears: a region, 'steel' (its wear picks the grey) or a swatch, '#dark'. */
export const wears = (part, g) => { for (const x of Array.isArray(g) ? g : [g]) x.userData.part = part; return g; };

/** Joins shapes that share a paint into one mesh, laid on the gun's sheet. */
export function piece(sheet, name, material, geos, pivot = [0, 0, 0]) {
  const list = geos.flat().map((g0) => {
    const g = g0.index ? g0.toNonIndexed() : g0, part = g0.userData.part ?? 'steel', n = g.attributes.position.count;
    if (!g.attributes.normal) g.computeVertexNormals();
    const pos = g.attributes.position, nor = g.attributes.normal, col = g.attributes.color, uv = new Float32Array(n * 2), r = sheet.at[part];
    for (let i = 0; i < n; i++) {
      const own = g0.userData.lay, c = col ? col.getX(i) : 1, w = c >= 1 ? (c - 1) / (WEAR[0] - 1) : c - 1;
      let at;
      if (part[0] === '#') at = sheet.swatch(part.slice(1));
      else if (own && !(material.name === 'steel' && Math.abs(w) > 0.3)) at = sheet.uv(part, ...own(pos.getX(i), pos.getY(i), pos.getZ(i), g.attributes.uv?.getX(i), g.attributes.uv?.getY(i))); // the shape says itself where it lies on its drawing (a cylinder unrolled)
      else if (part === 'steel' || (material.name === 'steel' && Math.abs(w) > 0.3)) at = sheet.strip(w);
      else { // seen from the side; over the top and round the ends the drawing folds on, so it never smears into stripes
        const x = pos.getX(i), ny = Math.abs(nor.getY(i)), nz = Math.abs(nor.getZ(i)), sideOn = !r.fold || Math.abs(nor.getX(i)) >= Math.max(ny, nz) * 0.8;
        at = sheet.uv(part, pos.getZ(i) + (!sideOn && nz > ny ? x : 0), pos.getY(i) + (!sideOn && ny >= nz ? (nor.getY(i) > 0 ? -1 : 1) * (Math.abs(x) - 12) : 0));
      }
      uv.set(at, i * 2);
    }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', pos.clone()); out.setAttribute('normal', nor.clone()); out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    return out;
  });
  const g = list.length > 1 ? mergeGeometries(list, false) : list[0];
  g.translate(-pivot[0], -pivot[1], -pivot[2]); g.scale(MM, MM, MM); g.computeBoundingSphere();
  const m = new THREE.Mesh(g, material); m.name = name; return m;
}

/** The gun being built: a group in gun space and the way to hang parts on it. */
export function bench(sheet) {
  const map = sheet.texture(), mats = {}; for (const k of ['steel', 'brass', 'walnut']) mats[k] = stepPaint({ name: k, map, ...METAL[k] });
  const gun = new THREE.Group(); gun.name = 'gun';
  const B = {
    sheet, mats, gun, pivots: { gun: [0, 0, 0] }, nodes: { gun },
    /** A part that moves: a group with its pivot at its own origin. */
    node(name, pivot, parent = 'gun') { const g = new THREE.Group(), p = B.pivots[parent]; g.name = name; g.position.set((pivot[0] - p[0]) * MM, (pivot[1] - p[1]) * MM, (pivot[2] - p[2]) * MM); B.nodes[parent].add(g); B.nodes[name] = g; B.pivots[name] = pivot; return g; },
    /** Shapes of one paint ('steel', 'brass', 'walnut') on a part. */
    add(node, mat, ...geos) { const m = piece(sheet, `${node}-${mat}${B.nodes[node].children.length}`, mats[mat], geos, B.pivots[node]); B.nodes[node].add(m); return m; },
    /** A thing drawn about its own origin (a cartridge), hung anywhere. */
    loose(name, mat, ...geos) { const g = new THREE.Group(); g.name = name; g.add(piece(sheet, `${name}-${mat}`, mats[mat], geos)); return g; },
  };
  return B;
}

// -------------------------------------------------------------------------------------------------- the tools of time

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const EASE = {
  lin: (u) => u, smooth: (u) => u * u * (3 - 2 * u), out: (u) => 1 - (1 - u) ** 3, snap: (u) => 1 - (1 - u) ** 5, in2: (u) => u * u, in3: (u) => u * u * u,
  back: (u) => { const t = u - 1, s = 2.0; return 1 + t * t * ((s + 1) * t + s); },
};
export const mix = (a, b, w) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * w) : a + (b - a) * w);
/** The value of a list of keys [time, value, how it arrives] at a time. */
export function K(t, keys) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const [t0, v0] = keys[i - 1], [t1, v1, e = 'out'] = keys[i]; return mix(v0, v1, EASE[e]((t - t0) / (t1 - t0))); }
  return keys[keys.length - 1][1];
}
export const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** A bump: 0 until t0, 1 at t1, 0 again at t2. */
export const bump = (t, t0, t1, t2, up = 'snap', down = 'smooth') => K(t, [[t0, 0], [t1, 1, up], [t2, 0, down]]);
export const ring = (t, t0, hz, dies) => (t < t0 ? 0 : Math.sin((t - t0) * hz * TAU) * Math.exp(-(t - t0) * dies));
const E = new THREE.Euler(), Q = new THREE.Quaternion();
/** yaw to the left, pitch with the muzzle up, roll with the top of the gun to the left, in degrees. */
export const turnQ = (yaw, pitch, roll) => new THREE.Quaternion().setFromEuler(E.set(-pitch * DEG, yaw * DEG, -roll * DEG, 'YXZ'));

// ---------------------------------------------------------------------------------------------------------- the hands

/** How a hand is turned: which way its fingers run and which way its back faces, in gun space. */
export function handQ(fingers, back, roll = 0) {
  const z = V(...fingers).normalize(), y = V(...back); y.addScaledVector(z, -y.dot(z)).normalize();
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V().crossVectors(y, z), y, z));
  return q.multiply(Q.setFromAxisAngle(V(0, 0, 1), roll * DEG));
}
export const KNUCKLES = { R: V(-1, 0, 98), L: V(1, 0, 98) }; // the middle of the row of knuckles, from the wrist
/** A grip as the rig uses it: the numbers of the gun's file with what the solver found laid over them. */
export function gripOf(def, name) { const own = def.grips[name], g = { ...(own.like ? def.grips[own.like] : {}), ...own }, s = GRIPS[`${g.solved ?? def.solved ?? def.id}.${own.like ?? name}`]; return { on: 'gun', ...g, ...(s && !own.fixed ? { k: s.k, pose: s.pose } : {}) }; }

export function makeRig(def, o = {}) {
  if (def.make) return def.make(def, o); // a gun with a rig of its own (arms-six.js: one gun in each hand)
  const root = new THREE.Group(); root.name = def.id;
  const group = (parent, name) => { const g = new THREE.Group(); g.name = name; parent.add(g); return g; };
  const aim = group(root, 'aim'), B = def.build(o), gun = B.gun; aim.add(gun);
  const toModel = (p) => V(p[0] - def.hold[0], p[1] - def.hold[1], p[2] - def.hold[2]).multiplyScalar(MM);
  const pivot = toModel(def.pivot ?? def.hold); aim.position.copy(pivot); gun.position.copy(toModel([0, 0, 0])).sub(pivot);
  const marks = {}; for (const [name, [node, at]] of Object.entries(def.marks)) { const g = group(B.nodes[node], name), p = B.pivots[node]; g.position.set((at[0] - p[0]) * MM, (at[1] - p[1]) * MM, (at[2] - p[2]) * MM); marks[name] = g; }
  const mats = handMaterials({}), hands = {};
  for (const s of def.hands ?? ['R', 'L']) { hands[s] = buildHand(s, mats); root.add(hands[s]); }
  // where each hold lies on the part it goes with, the gun standing still
  root.updateMatrixWorld(true);
  const grips = {};
  for (const name of Object.keys(def.grips)) {
    const g = gripOf(def, name); let q, wrist;
    if (g.pinch) [q, wrist] = pinchFrame(g.side ?? 'R', g.pinch); else { q = handQ(g.fingers, g.back, g.roll); wrist = V(...g.k).sub(KNUCKLES[g.side ?? 'R'].clone().applyQuaternion(q)); }
    const m = new THREE.Matrix4().compose(wrist.multiplyScalar(MM), q, V(1, 1, 1)), still = B.nodes[g.on].matrixWorld.clone().invert().multiply(gun.matrixWorld);
    grips[name] = { ...g, still, local: still.clone().multiply(m) };
  }
  /** To try a hold: every hand that holds a round is turned to `spin` degrees about it. */
  const trySpin = (spin) => { for (const g of Object.values(grips)) if (g.pinch) { const [q, w] = pinchFrame(g.side ?? 'R', { ...g.pinch, spin }); g.local = g.still.clone().multiply(new THREE.Matrix4().compose(w.multiplyScalar(MM), q, V(1, 1, 1))); } };
  // the loose things: some ride in a hand, some fly
  const props = {};
  for (const [name, p] of Object.entries(def.props?.(B) ?? {})) {
    p.node.name = name; (p.hand ? hands[p.hand].userData.flip : p.on ? B.nodes[p.on] : root).add(p.node); p.node.scale.setScalar(0.001);
    if (p.at) p.node.position.set(p.at[0] * MM, p.at[1] * MM, p.at[2] * MM);
    if (p.way) p.node.quaternion.setFromUnitVectors(V(0, 0, 1), V(...p.way).normalize());
    props[name] = p;
  }
  const rig = { def, root, aim, gun, rev: gun, nodesByName: B.nodes, marks, hands, R: hands.R, L: hands.L, grips, props, pivot, sheet: B.sheet, trySpin };
  const bones = Object.values(hands).flatMap((h) => [h, h.userData.arm, ...h.userData.joints.f.flat(), ...h.userData.joints.t]);
  const moving = Object.entries(B.nodes).filter(([n]) => n !== 'gun').map(([, g]) => g);
  rig.nodes = [aim, ...moving, ...bones, ...Object.values(props).map((p) => p.node)];
  root.userData.rig = rig; root.userData.rest = def.rest;
  poseClip(root, o.clip ?? 'idle', Number(o.t ?? 0));
  return root;
}

const base = () => ({ gp: [0, 0, 0], yaw: 0, pitch: 0, roll: 0, part: {}, R: null, L: null, elbR: [0, 0, 0], elbL: [0, 0, 0], squeeze: 0, loose: 0, ripple: [0, 0, 0, 0], show: {}, fly: {} });

/** Where a hand is for one of its jobs: a hold by name, { g: name, off, turn, pose, open }, or a free place { eye, q, pose }. */
function place(rig, side, spec, s) {
  if (typeof spec === 'string') spec = { g: spec };
  if (spec.eye) return { p: V(...spec.eye), q: spec.quat ?? turnQ(...spec.q), pose: spec.pose };
  const g = rig.grips[spec.g], m = new THREE.Matrix4().copy(rig.root.matrixWorld).invert().multiply(rig.nodesByName[g.on].matrixWorld).multiply(g.local);
  const p = V(), q = new THREE.Quaternion(); m.decompose(p, q, V());
  const G = rig.aim.quaternion;
  if (spec.off) p.add(V(...spec.off).multiplyScalar(MM).applyQuaternion(G));
  if (spec.turn) { // turned about the knuckles, in the gun's own ways
    const c = KNUCKLES[side].clone().multiplyScalar(MM), at = c.clone().applyQuaternion(q).add(p), t = G.clone().multiply(turnQ(...spec.turn)).multiply(G.clone().invert());
    q.premultiply(t); p.copy(at).sub(c.applyQuaternion(q));
  }
  let pose = spec.pose ?? g.pose;
  if (spec.to) pose = mixPose(pose, spec.to[0], clamp(spec.to[1]));
  const loose = (spec.open ?? 0) + (side === 'R' ? s.loose : 0), rip = side === 'R' ? s.ripple : [0, 0, 0, 0], sq = side === 'R' && g.trigger ? s.squeeze : 0;
  if (loose || sq || rip.some(Boolean)) pose = { f: pose.f.map((x, k) => { const l = loose * (k ? 1 : 0.5) + rip[k]; return [x[0] - 7 * l + (k ? 0 : 3 * sq), x[1] - 12 * l + (k ? 0 : 7 * sq), x[2] - 6 * l + (k ? 0 : 9 * sq), ...x.slice(3)]; }), t: pose.t };
  return { p, q, pose };
}

function apply(rig, s) {
  const { def, aim, root, hands } = rig;
  aim.position.set(rig.pivot.x + s.gp[0], rig.pivot.y + s.gp[1], rig.pivot.z + s.gp[2]); aim.quaternion.copy(turnQ(s.yaw, s.pitch, s.roll)); if (s.q) aim.quaternion.premultiply(s.q); // s.q: a whole turn given by the clip (the knife)
  for (const [name, fn] of Object.entries(def.move)) fn(rig.nodesByName, s.part[name] ?? 0);
  root.updateWorldMatrix(true, true);
  for (const side of Object.keys(hands)) { // each hand from one of its jobs to the next, on a curve
    const keys = s[side] ?? [[0, def.start[side]]], h = hands[side]; let k = 0, a;
    while (k < keys.length - 1 && s.t > keys[k + 1][0]) k++;
    if (k === keys.length - 1 || s.t <= keys[0][0]) a = place(rig, side, keys[s.t <= keys[0][0] ? 0 : k][1], s);
    else {
      const [t0, A] = keys[k], [t1, C, e = 'smooth', arc] = keys[k + 1], w = EASE[e]((s.t - t0) / (t1 - t0)), x = place(rig, side, A, s), y = place(rig, side, C, s);
      a = { p: x.p.lerp(y.p, w), q: x.q.slerp(y.q, w), pose: mixPose(x.pose, y.pose, clamp(w)) };
      if (arc) a.p.add(V(...arc).multiplyScalar(Math.sin(Math.PI * clamp(w))));
    }
    if (def.turns?.includes(side) && rig.turnsOf?.[s.clip]) turnAbout(rig, a, turnAt(rig, side, s.clip, s.t)); // a hand that turns about the shaft (armtwist.js)
    h.position.copy(a.p); h.quaternion.copy(a.q); poseHand(h, a.pose);
  }
  root.updateWorldMatrix(true, true);
  for (const [name, p] of Object.entries(rig.props)) {
    const f = s.fly[name];
    if (p.move) p.move(p.node, s.show[name], s);
    if (!p.fly) { p.node.scale.setScalar(Math.max(0.001, typeof s.show[name] === 'number' ? s.show[name] : s.show[name] ? 1 : 0)); continue; }
    const from = root.worldToLocal(rig.marks[p.fly].getWorldPosition(V())), gq = aim.quaternion;
    if (!f || f.t < 0 || f.t > (f.life ?? 0.5)) { p.node.scale.setScalar(0.001); p.node.position.copy(from); p.node.quaternion.copy(gq); continue; }
    p.node.position.copy(from).add(V(...f.v).applyQuaternion(gq).multiplyScalar(f.t)).add(V(0, -4.9 * f.t * f.t, 0));
    p.node.quaternion.copy(gq).multiply(Q.setFromAxisAngle(V(...(f.axis ?? [1, 0.2, 0.3])).normalize(), f.t * (f.spin ?? 18))); p.node.scale.setScalar(1);
  }
  root.updateWorldMatrix(true, true);
  aimArm(hands.R, def.rest.whole ? elbowFor(hands.R, root.localToWorld(shoulderOf(def.rest, def.leadR ?? 0, 'R').add(V(...s.elbR))), { frame: frameOf(def.rest, root) }) : root.localToWorld(V(...def.elbow.R).add(V(...s.elbR))));
  if (hands.L) aimArm(hands.L, elbowFor(hands.L, root.localToWorld(shoulderOf(def.rest, def.lead ?? 0.1).add(V(...s.elbL))), { frame: frameOf(def.rest, root) })); // the left arm hangs from its shoulder (armbend.js)
  root.updateWorldMatrix(true, true);
}

/** Sets the whole rig to a clip at a time (seconds). A looping clip wraps; the others hold their last pose. */
export function poseClip(root, name, t) {
  const rig = root.userData.rig, c = rig.def.clips[name] ?? rig.def.clips.idle, tt = c.loop ? ((t % c.len) + c.len) % c.len : clamp(t, 0, c.len), s = (rig.base ?? base)(); s.t = tt; s.clip = rig.def.clips[name] ? name : 'idle'; rig.lastS = s;
  c.fn(s, tt);
  if (rig.def.turns && rig.turnsOf?.[s.clip] === undefined) { findTurns(rig, s.clip, (n, at) => poseClip(root, n, at)); return poseClip(root, name, t); }
  const up = root.parent; root.parent = null; (rig.apply ?? apply)(rig, s); root.parent = up; root.updateWorldMatrix(true, true);
  return root;
}
export function grab(root) { return root.userData.rig.nodes.map((n) => ({ p: n.position.clone(), q: n.quaternion.clone(), s: n.scale.clone() })); }
export function put(root, pose) { root.userData.rig.nodes.forEach((n, i) => { n.position.copy(pose[i].p); n.quaternion.copy(pose[i].q); n.scale.copy(pose[i].s); }); root.updateWorldMatrix(true, true); }
export function blend(a, b, w) { return a.map((x, i) => ({ p: x.p.clone().lerp(b[i].p, w), q: x.q.clone().slerp(b[i].q, w), s: x.s.clone().lerp(b[i].s, w) })); }

// A round between thumb and first finger, in the right hand's space, mm (stage/pinch.html measured it): where its head is
// and which way it points; `far`: how far the thumb pushes it on. The poses of that hand.
const CURL = [[66, 78, 40, 1], [76, 88, 48, 2], [80, 90, 50, 5]];
export const PINCH = { head: [29.3, -60.3, 101.3], way: [0.937, -0.073, 0.341], far: 21,
  hold: { f: [[46.1, 55.1, 13.5, 8.9], ...CURL], t: [30.4, -2.8, -75.1, 6.3, -16] }, push: { f: [[46.1, 55.1, 13.5, 8.9], ...CURL], t: [25.9, -6, -155.1, 1, -28.2] }, open: { f: [[34, 48, 12, 9], ...CURL], t: [16, 10, -75, 4, -8] } };
// The other way to hold one: between the pads of the thumb and of two fingers, pointing on past them (stage/pinch-point.html).
// A shotgun's shell goes in like this, and the arm can come from behind the gun, where the shoulder is.
const REST2 = [[62, 74, 38, -2], [68, 78, 42, -5]];
export const POINT = { head: [25.4, -56.9, 92.8], way: [-0.018, -0.809, 0.587],
  hold: { f: [[60.3, 40.5, 15.5, -7], [45.9, 62, 18.5, 7], ...REST2], t: [35, 1.1, -74.9, 7.4, -17.8] }, push: { f: [[54.3, 32.5, 15.5, -5], [39.9, 54, 18.5, 5], ...REST2], t: [41.7, -22.3, -57.3, -3.5, -60.5] }, open: { f: [[44, 28, 12, -4], [32, 46, 16, 5], ...REST2], t: [16, 12, -72, 6, -8] } };
// The same for a rifle's thin round; `far`: how far the thumb pushes it on.
export const TIP = { head: [20, -52.6, 98.1], way: [0.128, -0.809, 0.574], far: 12,
  hold: { f: [[49.5, 51.1, 15.2, -7], [43.2, 62, 24.4, 7], [62, 74, 38, -2], [68, 78, 42, -5]], t: [36.4, -14.3, -84.2, -4.1, -18] }, push: { f: [[43.5, 43.1, 15.2, -5], [37.2, 54, 24.4, 5], [62, 74, 38, -2], [68, 78, 42, -5]], t: [38.5, -18.5, -4.2, -1, -34.4] }, open: { f: [[35.5, 37.1, 12, -4], [30.200000000000003, 46, 18, 5], [62, 74, 38, -2], [68, 78, 42, -5]], t: [16, 8, -78, 4, -8] } };
const PALM = { head: V(-0.010, -0.038, 0.074), way: V(0.97, -0.05, 0.12).normalize() };
/** A round that rides in a hand: s.round = { at: mm pushed on by the thumb, from: 0 to 1 back in the palm, before it is rolled up }. `behind`: the head sits this much further back (a longer round). */
export const inFingers = (node, hand, behind = 0, key = 'round', by = PINCH) => { const HEAD = V(...by.head).multiplyScalar(MM), WAY = V(...by.way).normalize(); return { node, hand, move(n, v, s) {
  const r = s[key] ?? {}, w = 1 - (r.from ?? 0);
  n.position.copy(PALM.head).lerp(HEAD, w).addScaledVector(WAY, ((r.at ?? 0) - behind) * MM); n.quaternion.setFromUnitVectors(V(0, 0, 1), PALM.way).slerp(new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), WAY), w);
} }; };
/** Where the hand is when the round it holds lies at `head` (gun space) pointing along `way`; `spin`: turned about the round. */
export function pinchFrame(side, { head, way, spin = 0, by = PINCH }) {
  const m = side === 'L' ? -1 : 1, WAY = V(...by.way).normalize(), W = V(...way).normalize(), q = new THREE.Quaternion().setFromUnitVectors(V(WAY.x * m, WAY.y, WAY.z), W);
  q.premultiply(new THREE.Quaternion().setFromAxisAngle(W, spin * DEG));
  return [q, V(...head).sub(V(by.head[0] * m, by.head[1], by.head[2]).applyQuaternion(q))];
}

/** The hold every gun breathes in: a slow figure of eight, the fingers taking a fresh hold one after another. */
export const breathe = (len = 2.4, much = 1) => ({ len, loop: true, fn(s, t) {
  const a = (t / len) * TAU;
  s.gp = [0.0018 * much * Math.sin(a), much * (0.0022 * Math.sin(a * 2 + 0.5) + 0.0012 * Math.sin(a + 1)), 0.001 * Math.sin(a + 0.4)];
  s.pitch = 0.4 * much * Math.sin(a + 1.3); s.roll = 0.8 * much * Math.sin(a + 0.4); s.yaw = 0.35 * much * Math.sin(a - 0.5);
  const lift = (u) => K(t / len, [[u, 0], [u + 0.045, 1, 'smooth'], [u + 0.1, 0, 'back']]);
  s.ripple = [0.4 * lift(0.63), lift(0.54), lift(0.5), lift(0.46)];
  s.elbR = [0.003 * Math.sin(a - 0.4), 0.005 * Math.sin(a * 2), 0]; s.elbL = [0.003 * Math.sin(a + 0.6), 0.004 * Math.sin(a * 2 + 0.8), 0];
} });
