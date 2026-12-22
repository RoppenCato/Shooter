// The outlaw: a hired gun of 1880, standing his ground in the street. Built in code, one body with weight, the coat
// as one hanging shape, the limbs as chains of groups turned at the joints. Original; no figure of a film or a game.
// Metres, y up, he faces +z, the origin on the ground between his feet. 1.75 m to the top of the head; the hat adds.
//
//   buildOutlaw({ pose: 'stand' | 'aim', hat, coat, kerchief, shirt, trousers })   returns a THREE.Group
//
// Materials are found by name: hat, coat, kerchief, shirt, vest, trousers, boots, leather, skin, hair, steel.
// Groups are found by name: hips, chest, head, armL, armR, legL, legR, gun (and coat, hat, elbowL/R, handL/R,
// kneeL/R, footL/R). His right is -x. For Virgil, AD, 2026-12-22.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const DEG = Math.PI / 180;
const TAU = Math.PI * 2;
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

export const OUTLAW_COLOURS = {
  hat: '#3a2a1e',
  coat: '#4b3d30',
  kerchief: '#a03a2c',
  shirt: '#c7bea0',
  vest: '#332f2d',
  trousers: '#3f3a36',
  boots: '#2e2019',
  leather: '#52301f',
  skin: '#8a6450',
  hair: '#231812',
  steel: '#2a2f36',
};

// The skeleton, as he stands straight ("the drawing"): where each joint is before a pose turns it.
const HIPS = [0, 0.94, 0];
const WAIST = [0, 1.06, -0.01];
const NECK = [0, 1.527, -0.008];
const SHOULDER = [0.19, 1.42, -0.015];
const HIP = [0.095, 0.93, 0];
const UPPER = 0.30, FORE = 0.255;
const THIGH = 0.442, SHIN = 0.418, ANKLE = 0.085;

// The poses: a pose is a set of turns at the joints, and where the feet are planted. Degrees.
export const OUTLAW_POSES = {
  // The showdown: feet apart, weight even, the left foot a little forward, the gun low at his right side.
  stand: {
    hips: { y: 0.943, z: 0.022, yaw: -10, pitch: -4, roll: -1.5 },
    chest: { yaw: -5, pitch: 7, roll: 3 },
    head: { yaw: 13, pitch: 8, roll: -3 },
    armR: { abduct: 30, flex: -4, twist: 42, bend: 22, pron: 36, wrist: 17 },
    armL: { abduct: 16, flex: -4, twist: 42, bend: 22, pron: 0, wrist: 0 },
    footL: { x: 0.21, z: 0.085, yaw: 8 },
    footR: { x: -0.225, z: -0.045, yaw: -24 },
  },
  // Side-on, the gun arm out at shoulder height towards the front and his right, so the arm and the gun show.
  aim: {
    hips: { y: 0.94, yaw: 50, roll: 1 },
    chest: { yaw: -5, pitch: 1, roll: -2 },
    head: { yaw: -78, pitch: 3, roll: 4 },
    armR: { abduct: 87, flex: 0, twist: -88, bend: 5, pron: 0, wrist: 0 },
    armL: { abduct: 9, flex: -10, twist: 20, bend: 22, pron: 20, wrist: 0 },
    footL: { x: 0.15, z: -0.14, yaw: 52 },
    footR: { x: -0.16, z: 0.15, yaw: -28 },
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Making shapes

/**
 * A point on a ring. A ring lies flat at its height `y`, centred on (x, z):
 *   rx: half the width; rz: half the depth to the front; rzB: to the back (if it differs)
 *   n: how square the ring is (2 is an ellipse); drop: how far its sides hang below its middle (a shoulder's slope)
 *   tiltX, tiltZ: the ring leans; wave, waveK: folds round the ring
 * The angle runs from the front (+z) towards his left (+x).
 */
function ringPoint(r, th, grow = 0) {
  const rx = r.rx, rf = r.rz ?? r.rx, rb = r.rzB ?? rf;
  const e = 2 / (r.n ?? 2);
  const s = Math.sin(th), c = Math.cos(th);
  let f = 1 + grow;
  if (r.wave) f += r.wave * Math.cos((r.waveK ?? 6) * th + (r.waveAt ?? 0));
  const px = rx * Math.sign(s) * Math.abs(s) ** e * f;
  const pz = (c >= 0 ? rf : rb) * Math.sign(c) * Math.abs(c) ** e * f;
  const py = (r.y ?? 0) - (r.drop ?? 0) * Math.abs(px / rx) ** (r.dropP ?? 2) + (r.tiltX ?? 0) * px + (r.tiltZ ?? 0) * pz;
  return [(r.x ?? 0) + px, py, (r.z ?? 0) + pz];
}

/**
 * A skin stretched over rings, like cloth over hoops. gap, gapL, gapR on a ring leave it open at the front by that
 * angle on each side. opts: capStart, capEnd (true or a bulge in metres); axis 'z' lays the rings along z instead
 * (their front then looks down).
 */
function loft(rings, seg, o = {}) {
  const open = o.open ?? rings.some((r) => r.gap || r.gapL || r.gapR);
  const cols = open ? seg + 1 : seg;
  const pos = [];
  for (const r of rings) {
    const gl = r.gapL ?? r.gap ?? 0, gr = r.gapR ?? r.gap ?? 0;
    for (let j = 0; j < cols; j++) {
      const t = j / seg;
      pos.push(...ringPoint(r, open ? gl + t * (TAU - gl - gr) : t * TAU));
    }
  }
  const n = rings.length;
  const idx = [];
  let down = rings[0].y > rings[n - 1].y;
  if (o.flip) down = !down;
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < seg; j++) {
      const a = i * cols + j, b = i * cols + ((j + 1) % cols), c = (i + 1) * cols + j, d = (i + 1) * cols + ((j + 1) % cols);
      if (down) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c);
    }
  }
  const cap = (ringAt, bulge, first) => {
    const base = ringAt * cols;
    let cx = 0, cy = 0, cz = 0;
    for (let j = 0; j < cols; j++) { cx += pos[(base + j) * 3]; cy += pos[(base + j) * 3 + 1]; cz += pos[(base + j) * 3 + 2]; }
    const out = (first ? 1 : -1) * (down ? 1 : -1) * (typeof bulge === 'number' ? bulge : 0);
    const centre = pos.length / 3;
    pos.push(cx / cols, cy / cols + out, cz / cols);
    for (let j = 0; j < seg; j++) {
      const a = base + j, b = base + ((j + 1) % cols);
      if (first === down) idx.push(centre, a, b); else idx.push(centre, b, a);
    }
  };
  if (o.capStart) cap(0, o.capStart, true);
  if (o.capEnd) cap(n - 1, o.capEnd, false);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  if (o.axis === 'z') g.rotateX(Math.PI / 2); // (x, y, z) becomes (x, -z, y)
  g.computeVertexNormals();
  return g;
}

/** A faceted solid from points and faces; every face is turned to look away from `inside` (a point, or a
 *  function that gives the point for a face). */
function poly(points, faces, inside) {
  const P = points.map((p) => V3(...p));
  const pos = [];
  for (const f of faces) {
    for (let k = 1; k < f.length - 1; k++) {
      const A = P[f[0]];
      let Bp = P[f[k]], C = P[f[k + 1]];
      const c = typeof inside === 'function' ? V3(...inside(A)) : V3(...inside);
      const nrm = Bp.clone().sub(A).cross(C.clone().sub(A));
      if (nrm.dot(A.clone().sub(c)) < 0) [Bp, C] = [C, Bp];
      pos.push(A.x, A.y, A.z, Bp.x, Bp.y, Bp.z, C.x, C.y, C.z);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

const at = (p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) =>
  new THREE.Matrix4().compose(V3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0] * DEG, r[1] * DEG, r[2] * DEG)), V3(...s));
const ball = (w = 8, h = 6) => new THREE.SphereGeometry(1, w, h);
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const rod = (r0, r1, len, seg = 6) => new THREE.CylinderGeometry(r0, r1, len, seg); // along y

/** Collects the pieces of each group by material, and makes one mesh of each at the end. */
class Builder {
  constructor(mats) { this.mats = mats; this.buckets = new Map(); this.abs = new Map(); }
  group(name, parent, abs) {
    const g = new THREE.Group();
    g.name = name;
    const pa = this.abs.get(parent) ?? [0, 0, 0];
    g.position.set(abs[0] - pa[0], abs[1] - pa[1], abs[2] - pa[2]);
    this.abs.set(g, abs);
    parent.add(g);
    return g;
  }
  /** A piece in the group's own space; `m` moves it first. */
  add(group, mat, geo, m) {
    if (m) geo.applyMatrix4(m);
    const g = geo.index ? geo.toNonIndexed() : geo;
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    if (!this.buckets.has(group)) this.buckets.set(group, new Map());
    const b = this.buckets.get(group);
    if (!b.has(mat)) b.set(mat, []);
    b.get(mat).push(g);
  }
  /** A piece drawn where it is on the straight-standing figure; it is moved into the group's space. */
  addAbs(group, mat, geo, m) {
    if (m) geo.applyMatrix4(m);
    const a = this.abs.get(group);
    geo.translate(-a[0], -a[1], -a[2]);
    this.add(group, mat, geo);
  }
  finish() {
    for (const [group, b] of this.buckets) {
      for (const [mat, list] of b) {
        const mesh = new THREE.Mesh(list.length > 1 ? mergeGeometries(list) : list[0], this.mats[mat]);
        mesh.name = group.name + ':' + mat;
        group.add(mesh);
      }
    }
  }
}

function makeMaterials(opts) {
  const mats = {};
  for (const [name, colour] of Object.entries(OUTLAW_COLOURS)) {
    const given = opts[name];
    const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(given != null && given !== '' ? given : colour), roughness: 0.92, metalness: 0 });
    m.name = name;
    mats[name] = m;
  }
  mats.coat.side = THREE.DoubleSide; // the coat hangs open: its inside shows
  mats.leather.roughness = 0.8;
  mats.boots.roughness = 0.8;
  mats.steel.roughness = 0.6;
  mats.steel.metalness = 0.25;
  return mats;
}

// ---------------------------------------------------------------------------------------------------------------
// The parts

function buildHat(B, hat) {
  const seg = 20, a = 0.088, b = 0.102, H = 0.132;
  const smooth = (e0, e1, x) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
  const mesh = (pos, idx) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  };
  // The crown: pinched and a little lower at the front, a shallow crease along the top.
  const crownAt = (th, y, k) => {
    const s = Math.sin(th), c = Math.cos(th);
    const t = y / H;
    const front = Math.max(0, c);
    const x = a * k * s * (1 - 0.22 * front * t * t);
    const z = b * k * c;
    const crease = 0.016 * Math.exp(-((x / 0.04) ** 2)) * smooth(0.8, 1, t) * (0.5 + 0.5 * smooth(-0.9, 0.5, z / b));
    return [x, y * (1 - 0.12 * (Math.max(0, z / b) ** 1.4) * t) - crease, z];
  };
  const levels = [[0, 1], [0.045, 0.985], [0.088, 0.955], [0.115, 0.88], [0.128, 0.70], [0.132, 0.40]];
  let pos = [], idx = [];
  for (const [y, k] of levels) for (let j = 0; j < seg; j++) pos.push(...crownAt((j / seg) * TAU, y, k));
  for (let i = 0; i < levels.length - 1; i++) for (let j = 0; j < seg; j++) {
    const p = i * seg + j, q = i * seg + ((j + 1) % seg), r = (i + 1) * seg + j, s = (i + 1) * seg + ((j + 1) % seg);
    idx.push(p, q, r, q, s, r);
  }
  const top = pos.length / 3;
  pos.push(...crownAt(0, H, 0));
  for (let j = 0; j < seg; j++) idx.push(top, (levels.length - 1) * seg + j, (levels.length - 1) * seg + ((j + 1) % seg));
  B.add(hat, 'hat', mesh(pos, idx));

  // The brim: wide and nearly flat, a slow roll up at the sides, dipping at the front to shade the face.
  // A top, an underside and an edge with thickness, so the edge catches the sun.
  const thick = 0.018;
  const brimAt = (th, rho, dy) => {
    const s = Math.sin(th), c = Math.cos(th);
    const x = (a + rho * 0.124) * s, z = (b + rho * (c >= 0 ? 0.130 : 0.112)) * c;
    const y = 0.024 * rho * rho * s * s - (c >= 0 ? 0.018 : 0.012) * rho * c * c - 0.004 * rho + dy;
    return [x, y, z];
  };
  const rhos = [-0.12, 0.35, 0.72, 1];
  const sheet = (dy, up) => {
    const p = [], ix = [];
    for (const rho of rhos) for (let j = 0; j < seg; j++) p.push(...brimAt((j / seg) * TAU, rho, dy));
    for (let i = 0; i < rhos.length - 1; i++) for (let j = 0; j < seg; j++) {
      const A = i * seg + j, Bq = i * seg + ((j + 1) % seg), C = (i + 1) * seg + j, D = (i + 1) * seg + ((j + 1) % seg);
      if (up) ix.push(A, C, Bq, Bq, C, D); else ix.push(A, Bq, C, Bq, D, C);
    }
    return mesh(p, ix);
  };
  B.add(hat, 'hat', sheet(thick / 2, true));
  B.add(hat, 'hat', sheet(-thick / 2, false));
  pos = []; idx = [];
  for (const dy of [thick / 2, -thick / 2]) for (let j = 0; j < seg; j++) pos.push(...brimAt((j / seg) * TAU, 1, dy));
  for (let j = 0; j < seg; j++) { const A = j, Bq = (j + 1) % seg, C = seg + j, D = seg + ((j + 1) % seg); idx.push(A, C, Bq, Bq, C, D); }
  B.add(hat, 'hat', mesh(pos, idx));

  // The band round the foot of the crown.
  B.add(hat, 'leather', loft([
    { y: 0.036, rx: a + 0.003, rz: b + 0.003 },
    { y: 0.008, rx: a + 0.006, rz: b + 0.006 },
  ], seg));
}

function buildHead(B, head) {
  // Skull and jaw as one form, crown to chin. The pivot is where the skull sits on the neck.
  B.add(head, 'skin', loft([
    { y: 0.215, rx: 0.036, rz: 0.046, z: -0.012 },
    { y: 0.195, rx: 0.059, rz: 0.076, z: -0.012 },
    { y: 0.158, rx: 0.073, rz: 0.094, z: -0.010 },
    { y: 0.118, rx: 0.077, rz: 0.098, z: -0.008 },
    { y: 0.080, rx: 0.075, rz: 0.096, rzB: 0.090, z: -0.006 },
    { y: 0.044, rx: 0.071, rz: 0.092, rzB: 0.072, z: -0.004, n: 2.3 },
    { y: 0.012, rx: 0.060, rz: 0.088, rzB: 0.046, z: -0.002, n: 2.5 },
    { y: -0.010, rx: 0.042, rz: 0.080, rzB: 0.012, z: 0, n: 2.4 },
  ], 12, { capStart: 0.008, capEnd: 0.002 }));
  // The brow: a ledge that keeps the eyes in shadow, and dark brows under it.
  B.add(head, 'skin', box(0.118, 0.02, 0.03), at([0, 0.124, 0.078], [12, 0, 0]));
  B.add(head, 'hair', box(0.042, 0.012, 0.016), at([0.031, 0.114, 0.089], [10, 0, 9]));
  B.add(head, 'hair', box(0.042, 0.012, 0.016), at([-0.031, 0.114, 0.089], [10, 0, -9]));
  // The eyes: two dark slits under the brow; he is squinting into the sun.
  B.add(head, 'hair', box(0.026, 0.008, 0.008), at([0.031, 0.101, 0.089], [0, 12, 4]));
  B.add(head, 'hair', box(0.026, 0.008, 0.008), at([-0.031, 0.101, 0.089], [0, -12, -4]));
  // The nose: a wedge.
  B.add(head, 'skin', poly(
    [[0, 0.114, 0.088], [0, 0.066, 0.124], [0.018, 0.058, 0.088], [-0.018, 0.058, 0.088]],
    [[0, 2, 1], [0, 1, 3], [2, 3, 1]], [0, 0.08, 0.07]));
  // The moustache: heavy, drooping past the corners of the mouth.
  B.add(head, 'hair', ball(8, 5), at([0.024, 0.043, 0.09], [0, 12, -30], [0.036, 0.016, 0.017]));
  B.add(head, 'hair', ball(8, 5), at([-0.024, 0.043, 0.09], [0, -12, 30], [0.036, 0.016, 0.017]));
  // Ears, and the hair at the back and sides, down to the collar.
  B.add(head, 'skin', ball(6, 4), at([0.077, 0.088, -0.012], [0, 0, 0], [0.012, 0.028, 0.02]));
  B.add(head, 'skin', ball(6, 4), at([-0.077, 0.088, -0.012], [0, 0, 0], [0.012, 0.028, 0.02]));
  B.add(head, 'hair', loft([
    { y: 0.175, rx: 0.077, rz: 0.098, z: -0.010, gap: 76 * DEG },
    { y: 0.115, rx: 0.082, rz: 0.102, z: -0.010, gap: 84 * DEG },
    { y: 0.055, rx: 0.079, rz: 0.095, z: -0.012, gap: 108 * DEG },
    { y: 0.000, rx: 0.064, rz: 0.080, z: -0.016, gap: 120 * DEG },
  ], 10));
}

/** A folded band along one front edge of the coat: the facing and the lapel, raised so its fold catches light. */
function coatFacing(rings, side, widths) {
  const pts = [], faces = [];
  rings.forEach((r, i) => {
    const g = side > 0 ? (r.gapL ?? r.gap ?? 0) : (r.gapR ?? r.gap ?? 0);
    const th0 = side > 0 ? g : TAU - g;
    const dth = side * (widths[i] / ((r.rx + (r.rz ?? r.rx)) / 2));
    const lift = i < 8 ? 0.065 : 0.04; // a lapel on the chest, a plain turned edge down the skirt
    pts.push(ringPoint(r, th0 - side * 0.012, 0.025), ringPoint(r, th0 + dth * 0.45, lift), ringPoint(r, th0 + dth, 0.012));
  });
  for (let i = 0; i < rings.length - 1; i++) {
    const a = i * 3, b = (i + 1) * 3;
    faces.push([a, a + 1, b + 1, b], [a + 1, a + 2, b + 2, b + 1]);
  }
  return poly(pts, faces, (A) => [0, A.y, -0.02]);
}

function buildChest(B, chest, coat) {
  const d = DEG;
  // The body under the clothes: a shirt, and a vest over it cut to a V.
  const torso = [
    { y: 1.50, rx: 0.060, rz: 0.062, z: -0.014 },
    { y: 1.47, rx: 0.125, rz: 0.086, z: -0.014, drop: 0.02 },
    { y: 1.43, rx: 0.178, rz: 0.104, z: -0.012, drop: 0.03 },
    { y: 1.34, rx: 0.182, rz: 0.126, rzB: 0.112, z: -0.006 },
    { y: 1.30, rx: 0.178, rz: 0.126, rzB: 0.108, z: -0.005 },
    { y: 1.20, rx: 0.171, rz: 0.121, rzB: 0.104, z: -0.004 },
    { y: 1.10, rx: 0.166, rz: 0.118, rzB: 0.102, z: -0.004 },
    { y: 0.975, rx: 0.168, rz: 0.118, z: -0.002 },
  ];
  B.addAbs(chest, 'shirt', loft(torso, 14));
  const vee = [0, 60, 40, 14, 0, 0, 0, 0];
  B.addAbs(chest, 'vest', loft(torso.slice(1).map((r, i) => ({ ...r, rx: r.rx + 0.007, rz: r.rz + 0.008, rzB: (r.rzB ?? r.rz) + 0.007, gap: vee[i + 1] * d })), 16, { open: true }));
  // The neck: thick, set forward.
  B.addAbs(chest, 'skin', loft([
    { y: 1.56, rx: 0.054, rz: 0.060, z: -0.004 },
    { y: 1.46, rx: 0.060, rz: 0.064, z: -0.018 },
  ], 10));
  // The neckerchief: the one red thing. A roll round the neck and a point hanging on the chest.
  B.addAbs(chest, 'kerchief', loft([
    { y: 1.522, rx: 0.059, rz: 0.066, rzB: 0.062, z: -0.006, tiltZ: -0.12 },
    { y: 1.506, rx: 0.069, rz: 0.082, rzB: 0.066, z: -0.008, tiltZ: -0.10 },
    { y: 1.484, rx: 0.074, rz: 0.093, rzB: 0.064, z: -0.010 },
    { y: 1.462, rx: 0.070, rz: 0.097, rzB: 0.058, z: -0.010 },
  ], 12));
  B.addAbs(chest, 'kerchief', poly(
    [[0.078, 1.488, 0.045], [0, 1.50, 0.094], [-0.078, 1.488, 0.045], [0.048, 1.428, 0.114], [0, 1.432, 0.136], [-0.048, 1.428, 0.114], [0, 1.352, 0.146]],
    [[0, 3, 4, 1], [1, 4, 5, 2], [3, 6, 4], [4, 6, 5]], [0, 1.42, 0]));
  B.addAbs(chest, 'kerchief', ball(6, 4), at([0, 1.476, 0.098], [0, 0, 0], [0.024, 0.02, 0.018]));

  // The coat: one hanging shape from the shoulders to the calf, open at the front, held back behind the holster
  // on his right, the skirt flaring with heavy folds. The shoulders run out over the sleeves' heads.
  const rings = [
    { y: 1.526, rx: 0.072, rz: 0.068, z: -0.020, gap: 66 * d },
    { y: 1.514, rx: 0.125, rz: 0.090, z: -0.017, drop: 0.012, gap: 50 * d, n: 2.2 },
    { y: 1.500, rx: 0.185, rz: 0.108, z: -0.014, drop: 0.028, gap: 36 * d, n: 2.3 },
    { y: 1.480, rx: 0.238, rz: 0.122, z: -0.012, drop: 0.040, gap: 28 * d, n: 2.5 },
    { y: 1.440, rx: 0.250, rz: 0.132, z: -0.010, drop: 0.045, gap: 24 * d, n: 2.5 },
    { y: 1.340, rx: 0.236, rz: 0.140, rzB: 0.130, z: -0.008, gap: 22 * d, n: 2.3 },
    { y: 1.220, rx: 0.226, rz: 0.142, rzB: 0.128, z: -0.008, gap: 22 * d, n: 2.2 },
    { y: 1.080, rx: 0.218, rz: 0.140, rzB: 0.130, z: -0.012, gapL: 25 * d, gapR: 30 * d },
    { y: 0.950, rx: 0.222, rz: 0.146, rzB: 0.144, z: -0.020, gapL: 32 * d, gapR: 62 * d, wave: 0.012 },
    { y: 0.800, rx: 0.242, rz: 0.166, rzB: 0.164, z: -0.028, gapL: 44 * d, gapR: 88 * d, wave: 0.028 },
    { y: 0.580, rx: 0.280, rz: 0.200, rzB: 0.184, x: 0.006, z: -0.040, gapL: 54 * d, gapR: 84 * d, wave: 0.055 },
    { y: 0.345, rx: 0.320, rz: 0.236, rzB: 0.202, x: 0.016, z: -0.048, gapL: 58 * d, gapR: 77 * d, wave: 0.085 },
  ];
  B.addAbs(coat, 'coat', loft(rings, 32));
  // The skirt's lining: its own surface, looking inwards, so the inside of the open coat takes light and shadow
  // properly; and a turned hem joining the two.
  const thin = (r) => ({ ...r, rx: r.rx - 0.012, rz: r.rz - 0.012, rzB: (r.rzB ?? r.rz) - 0.012 });
  const skirt = rings.slice(7);
  B.addAbs(coat, 'coat', loft(skirt.map(thin), 32, { flip: true }));
  const hem = rings[rings.length - 1];
  B.addAbs(coat, 'coat', loft([hem, { ...thin(hem), y: hem.y - 0.004 }], 32));
  const widths = [0.02, 0.036, 0.056, 0.072, 0.076, 0.066, 0.052, 0.038, 0.03, 0.026, 0.026, 0.026];
  B.addAbs(coat, 'coat', coatFacing(rings, 1, widths));
  B.addAbs(coat, 'coat', coatFacing(rings, -1, widths));
  // The collar: it stands at the back of the neck and folds down onto the shoulders.
  B.addAbs(coat, 'coat', loft([
    { y: 1.512, rx: 0.074, rz: 0.070, rzB: 0.078, z: -0.020, gap: 60 * d },
    { y: 1.556, rx: 0.086, rz: 0.074, rzB: 0.092, z: -0.022, gap: 60 * d },
    { y: 1.508, rx: 0.112, rz: 0.090, rzB: 0.112, z: -0.022, drop: 0.014, gap: 52 * d },
  ], 12));
}

function buildHips(B, hips) {
  B.addAbs(hips, 'trousers', loft([
    { y: 1.06, rx: 0.156, rz: 0.110, z: -0.004 },
    { y: 1.00, rx: 0.168, rz: 0.116, z: -0.002 },
    { y: 0.94, rx: 0.180, rz: 0.076, rzB: 0.132 },
    { y: 0.88, rx: 0.150, rz: 0.070, rzB: 0.126 },
    { y: 0.835, rx: 0.070, rz: 0.066, rzB: 0.094 },
  ], 14, { capEnd: 0.012 }));
  // The gun belt, slung low: it drops towards the holster on his right.
  const tilt = 0.26;
  B.addAbs(hips, 'leather', loft([
    { y: 0.990, rx: 0.186, rz: 0.130, rzB: 0.136, tiltX: tilt },
    { y: 0.982, rx: 0.197, rz: 0.142, rzB: 0.148, tiltX: tilt },
    { y: 0.930, rx: 0.199, rz: 0.144, rzB: 0.150, tiltX: tilt },
    { y: 0.920, rx: 0.188, rz: 0.132, rzB: 0.138, tiltX: tilt },
  ], 16));
  B.addAbs(hips, 'steel', box(0.056, 0.062, 0.012), at([0.0, 0.956, 0.144]));
}

function buildLeg(B, s, leg, knee, foot) {
  // Wool trousers with room in them.
  B.add(leg, 'trousers', loft([
    { y: 0.05, rx: 0.078, rz: 0.094, x: -s * 0.012, n: 2.6 },
    { y: 0.0, rx: 0.098, rz: 0.108, x: -s * 0.012, n: 3 },
    { y: -0.07, rx: 0.095, rz: 0.105, x: -s * 0.006, n: 2.7 },
    { y: -0.15, rx: 0.089, rz: 0.099, n: 2.3 },
    { y: -0.30, rx: 0.077, rz: 0.085 },
    { y: -THIGH, rx: 0.068, rz: 0.073 },
    { y: -THIGH - 0.03, rx: 0.060, rz: 0.064 },
    { y: -THIGH - 0.05, rx: 0.040, rz: 0.044 },
  ], 10, { capStart: true, capEnd: true }));
  B.add(knee, 'trousers', loft([
    { y: 0.05, rx: 0.040, rz: 0.044 },
    { y: 0.03, rx: 0.060, rz: 0.064 },
    { y: 0.0, rx: 0.068, rz: 0.073 },
    { y: -0.05, rx: 0.069, rz: 0.075, z: -0.004 },
    { y: -0.10, rx: 0.060, rz: 0.066, z: -0.006 },
  ], 10, { capStart: true }));
  // Tall boots: a straight shaft to just under the knee, higher in front, the trousers pushed into it.
  B.add(knee, 'boots', loft([
    { y: -0.060, rx: 0.062, rz: 0.068, z: -0.006, tiltZ: 0.3 },
    { y: -0.068, rx: 0.072, rz: 0.079, z: -0.006, tiltZ: 0.3 },
    { y: -0.120, rx: 0.068, rz: 0.076, z: -0.008 },
    { y: -0.220, rx: 0.063, rz: 0.072, z: -0.012 },
    { y: -0.330, rx: 0.055, rz: 0.063, z: -0.008 },
    { y: -SHIN, rx: 0.052, rz: 0.062, z: 0.0 },
    { y: -SHIN - 0.035, rx: 0.050, rz: 0.060, z: 0.004 },
  ], 10));
  // The foot: heel to toe along z, a heel under it and a lifted arch, the sole flat on the ground.
  const sole = -ANKLE;
  const ring = (z, rx, top, bottom = sole, n = 2.6) => ({ y: z, rx, rz: (top - bottom) / 2, z: -(top + bottom) / 2, n });
  B.add(foot, 'boots', loft([
    ring(-0.080, 0.030, -0.036),
    ring(-0.058, 0.045, -0.004),
    ring(-0.016, 0.052, 0.026),
    ring(0.006, 0.052, 0.028, sole + 0.020),
    ring(0.056, 0.053, -0.002, sole + 0.012),
    ring(0.100, 0.056, -0.028),
    ring(0.154, 0.050, -0.044),
    ring(0.188, 0.036, -0.052),
    ring(0.204, 0.020, -0.058, sole + 0.004),
  ], 10, { capStart: true, capEnd: true, axis: 'z' }));
  if (s < 0) {
    // The holster low on his right thigh, hanging from the belt; empty, the gun is in his hand.
    B.add(leg, 'leather', loft([
      { y: -0.030, rx: 0.026, rz: 0.050, x: -0.108, z: 0.010 },
      { y: -0.050, rx: 0.036, rz: 0.058, x: -0.112, z: 0.012 },
      { y: -0.150, rx: 0.034, rz: 0.050, x: -0.106, z: 0.020 },
      { y: -0.250, rx: 0.028, rz: 0.036, x: -0.098, z: 0.030 },
      { y: -0.300, rx: 0.019, rz: 0.024, x: -0.092, z: 0.035 },
    ], 8, { capStart: -0.02, capEnd: 0.012 }));
    // the strap that carries it from the belt
    B.add(leg, 'leather', box(0.016, 0.10, 0.07), at([-0.118, 0.0, 0.008], [0, 0, -4]));
  }
}

function buildArm(B, s, arm, elbow, hand, holding) {
  // The sleeve: loose canvas, its head under the coat's shoulder so no joint shows.
  B.add(arm, 'coat', loft([
    { y: 0.028, rx: 0.040, rz: 0.050, x: -s * 0.012 },
    { y: 0.0, rx: 0.064, rz: 0.072 },
    { y: -0.10, rx: 0.064, rz: 0.070 },
    { y: -0.21, rx: 0.060, rz: 0.064 },
    { y: -UPPER, rx: 0.060, rz: 0.061 },
    { y: -UPPER - 0.03, rx: 0.058, rz: 0.058 },
    { y: -UPPER - 0.046, rx: 0.038, rz: 0.038 },
  ], 10, { capStart: 0.008, capEnd: true }));
  // the forearm starts inside the upper sleeve, so the elbow is a fold of cloth
  B.add(elbow, 'coat', loft([
    { y: 0.040, rx: 0.034, rz: 0.034 },
    { y: 0.015, rx: 0.051, rz: 0.051 },
    { y: -0.025, rx: 0.056, rz: 0.057 },
    { y: -0.13, rx: 0.054, rz: 0.056 },
    { y: -FORE + 0.02, rx: 0.049, rz: 0.051 },
    { y: -FORE + 0.004, rx: 0.050, rz: 0.052 },
    { y: -FORE - 0.008, rx: 0.034, rz: 0.038 },
  ], 10, { capStart: true, capEnd: true }));
  const m = -s; // towards the body
  if (holding) {
    // A fist round the grip.
    B.add(hand, 'skin', loft([
      { y: 0.012, rx: 0.023, rz: 0.030 },
      { y: -0.035, rx: 0.028, rz: 0.044 },
      { y: -0.085, rx: 0.031, rz: 0.048 },
      { y: -0.112, rx: 0.024, rz: 0.040 },
    ], 8, { capStart: true, capEnd: 0.008 }));
  } else {
    // A loose hand, the fingers curling in.
    B.add(hand, 'skin', loft([
      { y: 0.012, rx: 0.022, rz: 0.030 },
      { y: -0.040, rx: 0.019, rz: 0.040, z: 0.004 },
      { y: -0.090, rx: 0.018, rz: 0.043, z: 0.004, x: m * 0.004 },
      { y: -0.125, rx: 0.017, rz: 0.040, x: m * 0.016 },
      { y: -0.152, rx: 0.014, rz: 0.036, x: m * 0.034, z: -0.002 },
      { y: -0.162, rx: 0.010, rz: 0.030, x: m * 0.050, z: -0.002 },
    ], 8, { capStart: true, capEnd: 0.004 }));
    B.add(hand, 'skin', ball(6, 4), at([m * 0.012, -0.075, 0.05], [-22, 0, 0], [0.013, 0.04, 0.016]));
  }
}

function buildGun(B, gun) {
  // A single-action revolver, drawn heavy so it holds at a distance. The barrel runs along +z, up is +y.
  const z = (g) => g.rotateX(Math.PI / 2);
  B.add(gun, 'steel', z(rod(0.012, 0.012, 0.145, 6)), at([0, 0, 0.122]));             // barrel
  B.add(gun, 'steel', z(rod(0.008, 0.008, 0.10, 5)), at([0.003, -0.018, 0.102]));     // the ejector under it
  B.add(gun, 'steel', z(rod(0.0225, 0.0225, 0.044, 8)), at([0, -0.005, 0.027]));      // cylinder
  B.add(gun, 'steel', box(0.014, 0.008, 0.066), at([0, 0.020, 0.024]));               // top strap
  B.add(gun, 'steel', box(0.016, 0.016, 0.080), at([0, -0.032, 0.018]));              // the frame under the cylinder
  B.add(gun, 'steel', box(0.034, 0.048, 0.013), at([0, -0.004, -0.004]));             // the shield behind it
  B.add(gun, 'steel', box(0.016, 0.036, 0.010), at([0, -0.010, 0.054]));              // the frame in front
  B.add(gun, 'steel', box(0.010, 0.028, 0.013), at([0, 0.028, -0.020], [-35, 0, 0])); // hammer
  B.add(gun, 'steel', box(0.008, 0.028, 0.050), at([0, -0.050, 0.000]));              // trigger guard
  B.add(gun, 'leather', loft([
    { y: -0.008, rx: 0.014, rz: 0.019, z: -0.028 },
    { y: -0.055, rx: 0.015, rz: 0.020, z: -0.046 },
    { y: -0.095, rx: 0.017, rz: 0.024, z: -0.064 },
  ], 8, { capStart: true, capEnd: 0.004 }));
}

// ---------------------------------------------------------------------------------------------------------------
// The pose

function basisQuat(up, fwd) {
  const Y = up.clone().normalize();
  const Z = fwd.clone().sub(Y.clone().multiplyScalar(fwd.dot(Y))).normalize();
  const X = new THREE.Vector3().crossVectors(Y, Z);
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z));
}

function applyPose(P, pose) {
  const turn = (g, e) => g.rotation.set((e.pitch ?? 0) * DEG, (e.yaw ?? 0) * DEG, (e.roll ?? 0) * DEG, 'YXZ');
  P.hips.position.set(pose.hips.x ?? 0, pose.hips.y, pose.hips.z ?? 0);
  turn(P.hips, pose.hips); turn(P.chest, pose.chest); turn(P.head, pose.head);
  for (const s of [1, -1]) {
    const k = s > 0 ? 'L' : 'R';
    const a = pose['arm' + k];
    // the sleeve first turns about its own length, then lifts out sideways, then swings forward
    P['arm' + k].rotation.set(-a.flex * DEG, -s * a.twist * DEG, s * a.abduct * DEG, 'XZY');
    P['elbow' + k].rotation.set(-a.bend * DEG, 0, 0);
    // the hand turns about the forearm's length (palm to the back), then cocks at the wrist
    P['hand' + k].rotation.set((a.wrist ?? 0) * DEG, -s * a.pron * DEG, 0, 'YXZ');

    // The legs reach for the planted feet: the hip, the knee and the ankle are worked out from where the foot is.
    const f = pose['foot' + k];
    const Qh = P.hips.quaternion.clone();
    const leg = P['leg' + k], knee = P['knee' + k], foot = P['foot' + k];
    const H = leg.position.clone().applyQuaternion(Qh).add(P.hips.position);
    const A = V3(f.x, ANKLE, f.z);
    const yaw = f.yaw * DEG;
    const pole = V3(Math.sin(yaw), 0, Math.cos(yaw));
    const dv = A.clone().sub(H);
    const dist = Math.min(dv.length(), THIGH + SHIN - 0.0005);
    const dn = dv.clone().normalize();
    const cosA = (THIGH * THIGH + dist * dist - SHIN * SHIN) / (2 * THIGH * dist);
    const alpha = Math.acos(Math.min(1, Math.max(-1, cosA)));
    const perp = pole.clone().sub(dn.clone().multiplyScalar(pole.dot(dn))).normalize();
    const K = H.clone().add(dn.clone().multiplyScalar(Math.cos(alpha) * THIGH)).add(perp.multiplyScalar(Math.sin(alpha) * THIGH));
    const A2 = H.clone().add(dn.clone().multiplyScalar(dist));
    const Qleg = basisQuat(H.clone().sub(K), pole);
    const Qshin = basisQuat(K.clone().sub(A2), pole);
    const Qfoot = new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), yaw);
    leg.quaternion.copy(Qh.clone().invert().multiply(Qleg));
    knee.quaternion.copy(Qleg.clone().invert().multiply(Qshin));
    foot.quaternion.copy(Qshin.clone().invert().multiply(Qfoot));
  }
}

// ---------------------------------------------------------------------------------------------------------------

export function buildOutlaw(opts = {}) {
  const mats = makeMaterials(opts);
  const B = new Builder(mats);
  const pose = OUTLAW_POSES[opts.pose] ?? OUTLAW_POSES.stand;

  const outlaw = new THREE.Group();
  outlaw.name = 'outlaw';
  const P = {};
  P.hips = B.group('hips', outlaw, HIPS);
  P.chest = B.group('chest', P.hips, WAIST);
  P.coat = B.group('coat', P.chest, WAIST);
  P.head = B.group('head', P.chest, NECK);
  P.hat = B.group('hat', P.head, [NECK[0], NECK[1] + 0.15, NECK[2] - 0.004]);
  P.hat.rotation.set(2 * DEG, 0, -2 * DEG);
  for (const s of [1, -1]) {
    const k = s > 0 ? 'L' : 'R';
    const sh = [s * SHOULDER[0], SHOULDER[1], SHOULDER[2]];
    P['arm' + k] = B.group('arm' + k, P.chest, sh);
    P['elbow' + k] = B.group('elbow' + k, P['arm' + k], [sh[0], sh[1] - UPPER, sh[2]]);
    P['hand' + k] = B.group('hand' + k, P['elbow' + k], [sh[0], sh[1] - UPPER - FORE, sh[2]]);
    const hp = [s * HIP[0], HIP[1], HIP[2]];
    P['leg' + k] = B.group('leg' + k, P.hips, hp);
    P['knee' + k] = B.group('knee' + k, P['leg' + k], [hp[0], hp[1] - THIGH, hp[2]]);
    P['foot' + k] = B.group('foot' + k, P['knee' + k], [hp[0], hp[1] - THIGH - SHIN, hp[2]]);
  }
  // The gun rides in the right hand: the barrel runs on down the line of the forearm, the hammer by the thumb.
  P.gun = new THREE.Group();
  P.gun.name = 'gun';
  P.gun.position.set(0, -0.128, 0.0665);
  P.gun.rotation.set(Math.PI / 2, 0, 0);
  P.gun.scale.setScalar(1.25);
  P.handR.add(P.gun);

  buildHips(B, P.hips);
  buildChest(B, P.chest, P.coat);
  buildHead(B, P.head);
  buildHat(B, P.hat);
  for (const s of [1, -1]) {
    const k = s > 0 ? 'L' : 'R';
    buildLeg(B, s, P['leg' + k], P['knee' + k], P['foot' + k]);
    buildArm(B, s, P['arm' + k], P['elbow' + k], P['hand' + k], s < 0);
  }
  buildGun(B, P.gun);
  B.finish();

  applyPose(P, pose);
  outlaw.userData.pose = opts.pose && OUTLAW_POSES[opts.pose] ? opts.pose : 'stand';
  return outlaw;
}
