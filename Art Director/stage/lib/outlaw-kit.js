// What the three outlaws are made with: a skeleton that stands with its weight on one leg and holds a revolver up at the
// player, skins drawn over it (rings along a limb, rings round a body), real hands from the studio's sculpted hand, a
// small revolver, and a pile that joins everything into one mesh for each paint. Metres, y up, he faces +z, the origin
// on the ground; his right is -x. Every skin is worked out from where the joints are, so bones can take it later.
// Virgil, AD, 2026-12-24.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { BIND, BONES, makeJoints, poseJoints } from './handbones.js';
import * as SCULPT from './handsculpt.js';

export const DEG = Math.PI / 180, TAU = Math.PI * 2, MM = 0.001;
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (x, a = 0, b = 1) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const lerp = (a, b, t) => a + (b - a) * t;
const spow = (x, e) => Math.sign(x) * Math.abs(x) ** e;

/** Reads a table of rows by its first column, smoothly. */
export function table(rows, x) {
  if (x <= rows[0][0]) return rows[0].slice(1);
  const n = rows.length; if (x >= rows[n - 1][0]) return rows[n - 1].slice(1);
  let i = 1; while (rows[i][0] < x) i++;
  const a = rows[i - 1], b = rows[i], p = rows[Math.max(0, i - 2)], q = rows[Math.min(n - 1, i + 1)], h = b[0] - a[0], t = (x - a[0]) / h;
  return a.slice(1).map((v, k) => {
    const A = v, B = b[k + 1], ma = i - 2 < 0 ? (B - A) : ((B - p[k + 1]) / (b[0] - p[0])) * h, mb = i + 1 > n - 1 ? (B - A) : ((q[k + 1] - A) / (q[0] - a[0])) * h;
    const lim = (m) => ((B - A) === 0 ? 0 : clamp(m / (B - A), 0, 2.6) * (B - A)); // no overshoot
    const t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * A + (t3 - 2 * t2 + t) * lim(ma) + (-2 * t3 + 3 * t2) * B + (t3 - t2) * lim(mb);
  });
}

// ------------------------------------------------------------------------------------------------ places and turns

export class Frame {
  constructor(o, q = new THREE.Quaternion()) { this.o = o; this.q = q; }
  static turned(o, yaw = 0, pitch = 0, roll = 0) { return new Frame(o, new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch * DEG, yaw * DEG, roll * DEG, 'YXZ'))); }
  /** y and z ways given; x follows. */
  static ways(o, z, y) { const Z = z.clone().normalize(), X = y.clone().cross(Z).normalize(), Y = Z.clone().cross(X); return new Frame(o, new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z))); }
  at(x, y, z) { return V(x, y, z).applyQuaternion(this.q).add(this.o); }
  dir(x, y, z) { return V(x, y, z).applyQuaternion(this.q); }
  matrix(s = 1) { return new THREE.Matrix4().compose(this.o, this.q, V(s, s, s)); }
}

/** Two bones from a to c, the joint between them pushed towards `hint`. */
function ik(a, c, l1, l2, hint) {
  const d = c.clone().sub(a), L = Math.min(d.length(), (l1 + l2) * 0.9995), way = d.normalize(), k = (l1 * l1 + L * L - l2 * l2) / (2 * l1 * L);
  const h = hint.clone().addScaledVector(way, -hint.dot(way)).normalize();
  return { a, b: a.clone().addScaledVector(way, l1 * k).addScaledVector(h, l1 * Math.sqrt(Math.max(0, 1 - k * k))), c: a.clone().addScaledVector(way, L), hint: h };
}

// ---- the grip of the studio's six-shooter (stage/lib/sixgun.js), in the gun's own space, mm
const GRIP = { k: [-31.7, -77, -76], yaw: -14, rake: 17, f: [[24.5, 81.3, 41.5, -0.4], [71, 89, 47, 0], [71, 89, 47, 1], [28, 61, 62, 5]] };
const TRIGGER_HAND = { f: [GRIP.f[0], GRIP.f[1], GRIP.f[2], [68, 86, 50, 3]], t: [33.7, 3.1, -124.2, 20.8, 7.2] };
const gripQ = (() => {
  const r = GRIP.rake * DEG, q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, Math.cos(r), Math.sin(r)), V(-1, 0, 0), V(0, -Math.sin(r), Math.cos(r))));
  return q.premultiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), GRIP.yaw * DEG));
})();
const gripWrist = V(...GRIP.k).sub(V(-1, 0, 98).applyQuaternion(gripQ));

/**
 * The stance: his weight on his left leg, the right foot forward and out, the revolver held up at the player. All the
 * lengths can be changed; returns the joints. gun: where the bore is (front of the cylinder) and which way it points.
 */
export function stance(o = {}) {
  const P = {
    hipY: 0.93, hipW: 0.092, thigh: 0.44, shin: 0.43, ankle: 0.085, chestY: 1.27, shoulderW: 0.176, shoulderY: 1.415, upper: 0.295, fore: 0.262, neckY: 1.49, headY: 1.522, headZ: 0.012,
    pelvis: { x: 0.035, z: 0, yaw: -14, pitch: -5, roll: 4.5 }, chest: { x: 0.012, z: 0.0, yaw: -10, pitch: 2, roll: -4 }, head: { yaw: 3, pitch: 5, roll: -3 },
    footL: [0.105, -0.05, 16], footR: [-0.20, 0.17, -34], kneeR: [-0.45, 0, 1], kneeL: [0.22, 0, 1],
    gun: [-0.225, 1.42, 0.46], aim: [4, -3, 0], elbowR: [-0.75, -0.66, -0.1], handL: [0.31, 0.83, 0.03], elbowL: [0.55, 0, -0.8], fingersL: [-0.12, -1, 0.22], backL: [0.66, 0, 0.75], palmL: { f: [[34, 44, 24, 2], [40, 50, 28, 0], [46, 54, 30, -2], [52, 58, 32, -4]], t: [14, 5, 0, 20, 26] },
    ...o,
  };
  const J = { P };
  J.pelvis = Frame.turned(V(P.pelvis.x, P.hipY - 0.004, P.pelvis.z), P.pelvis.yaw, P.pelvis.pitch, P.pelvis.roll);
  J.chest = Frame.turned(V(P.chest.x, P.chestY, P.chest.z), P.chest.yaw, P.chest.pitch, P.chest.roll);
  // a place on the body as he stands straight, carried to where the pose has it: the spine bends between hips and ribs
  const pelvis0 = V(0, P.hipY, 0), chest0 = V(0, P.chestY, 0);
  J.body = (x, y, z) => { const w = smooth(y, P.hipY + 0.03, P.chestY - 0.03); return J.pelvis.at(x, y - pelvis0.y, z).lerp(J.chest.at(x, y - chest0.y, z), w); };
  J.bodyDir = (x, y, z, h) => { const w = smooth(h, P.hipY + 0.03, P.chestY - 0.03); return J.pelvis.dir(x, y, z).lerp(J.chest.dir(x, y, z), w).normalize(); };
  J.neck = J.chest.at(0, P.neckY - P.chestY, -0.012);
  const hq = new THREE.Quaternion().setFromEuler(new THREE.Euler(P.head.pitch * DEG, P.head.yaw * DEG, P.head.roll * DEG, 'YXZ'));
  J.head = new Frame(J.chest.at(0, P.headY - P.chestY, P.headZ), hq); // the head's origin is under the chin's height, over the neck
  // legs: from the ankles up
  const hipL = J.pelvis.at(P.hipW, 0, 0), hipR = J.pelvis.at(-P.hipW, 0, 0);
  J.footL = Frame.turned(V(P.footL[0], 0, P.footL[1]), P.footL[2]); J.footR = Frame.turned(V(P.footR[0], 0, P.footR[1]), P.footR[2]);
  J.legL = ik(hipL, J.footL.at(0, P.ankle, -0.035), P.thigh, P.shin, V(...P.kneeL)); J.legR = ik(hipR, J.footR.at(0, P.ankle, -0.035), P.thigh, P.shin, V(...P.kneeR));
  // the gun, the hand on it, the arm to that hand
  J.gun = Frame.turned(V(...P.gun), P.aim[0], P.aim[1], P.aim[2]);
  J.handR = new Frame(J.gun.at(gripWrist.x * MM, gripWrist.y * MM, gripWrist.z * MM), J.gun.q.clone().multiply(gripQ));
  const shR = J.chest.at(-P.shoulderW - 0.0, P.shoulderY - P.chestY + 0.012, 0.012), shL = J.chest.at(P.shoulderW, P.shoulderY - P.chestY, -0.008);
  J.armR = ik(shR, J.handR.o, P.upper, P.fore, V(...P.elbowR)); J.armR.r = J.chest.at(-P.shoulderW + 0.10, P.shoulderY - P.chestY + 0.004, -0.012);
  J.handL = Frame.ways(V(...P.handL), V(...P.fingersL), V(...P.backL));
  J.armL = ik(shL, J.handL.o, P.upper, P.fore, V(...P.elbowL));
  J.handL.o.copy(J.armL.c); J.armL.r = J.chest.at(P.shoulderW - 0.10, P.shoulderY - P.chestY + 0.010, -0.014);
  return J;
}

// --------------------------------------------------------------------------------------------------- making skins

/** The points round a ring: c the middle, u and v the two ways across, ru/rb along +u/-u, rv/rw along +v/-v, n how square. */
export function ring(c, u, v, r, N, fold = null) {
  const [ru, rb, rv, rw, n = 2] = r, e = 2 / n, out = [];
  for (let j = 0; j < N; j++) {
    const a = (j / N) * TAU, x = spow(Math.cos(a), e), y = spow(Math.sin(a), e), f = fold ? fold(a) : 0, l = Math.hypot(x, y) || 1;
    out.push(c.clone().addScaledVector(u, x * (x > 0 ? ru : rb) + (f * x) / l).addScaledVector(v, y * (y > 0 ? rv : rw) + (f * y) / l));
  }
  return out;
}

/**
 * A skin over rings (lists of the same number of points). uv: the picture's rectangle [u0, v0, u1, v1] the skin wears
 * (round, along). capA, capB: closes an end (true, or a point). open: the ring is not closed. flat: hard planes.
 */
export function skin(rings, o = {}) {
  const N = rings[0].length, M = rings.length, W = o.open ? N : N + 1, pos = [], uv = [], idx = [], R = o.uv ?? [0, 0, 0, 0];
  for (let i = 0; i < M; i++) for (let j = 0; j < W; j++) {
    const p = rings[i][j % N]; pos.push(p.x, p.y, p.z);
    uv.push(lerp(R[0], R[2], j / (W - 1)), lerp(R[1], R[3], o.along ? o.along[i] : i / (M - 1)));
  }
  for (let i = 0; i < M - 1; i++) for (let j = 0; j < W - 1; j++) { const a = i * W + j, b = a + 1, c = a + W, d = c + 1; if (o.skip && o.skip(i, j)) continue; idx.push(a, b, c, b, d, c); }
  let n = M * W;
  const cap = (i, at, end) => {
    const c = at === true ? rings[i].reduce((s, p) => s.add(p), V()).multiplyScalar(1 / N) : at;
    pos.push(c.x, c.y, c.z); uv.push(lerp(R[0], R[2], 0.5), lerp(R[1], R[3], end ? 1 : 0)); const k = n++;
    for (let j = 0; j < W - 1; j++) { const a = i * W + j; if (end) idx.push(a, a + 1, k); else idx.push(a + 1, a, k); }
  };
  if (o.capA) cap(0, o.capA, false);
  if (o.capB) cap(M - 1, o.capB, true);
  // which way is out: away from the middle of its own ring
  if (!o.open && !o.keep) {
    let s = 0; const A = V(), B = V(), C = V(), m = V();
    for (let i = 0; i < M - 1; i++) { m.set(0, 0, 0); rings[i].forEach((p) => m.add(p)); m.multiplyScalar(1 / N); for (let j = 0; j < N; j++) { A.copy(rings[i][j]); B.copy(rings[i][(j + 1) % N]).sub(A); C.copy(rings[i + 1][j]).sub(A); s += B.cross(C).dot(A.sub(m)); } }
    if (s < 0) turnOver(idx);
  }
  if (o.over) turnOver(idx);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  if (o.flat) return cut(g);
  if (o.crease) return toCreasedNormals(g, o.crease * DEG);
  g.computeVertexNormals();
  if (!o.open) { const nor = g.attributes.normal, a = V(), b = V(); for (let i = 0; i < M; i++) { a.fromBufferAttribute(nor, i * W); b.fromBufferAttribute(nor, i * W + N); a.add(b).normalize(); nor.setXYZ(i * W, a.x, a.y, a.z); nor.setXYZ(i * W + N, a.x, a.y, a.z); } }
  return g;
}
function turnOver(idx) { for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = t; } }
/** Hard planes: every triangle faces its own way. */
export function cut(g) { const f = g.index ? g.toNonIndexed() : g; f.computeVertexNormals(); return f; }

/** Where a limb runs: s from 0 at its root over 1 at the joint to 2 at its end; the corner at the joint is rounded. */
export function limb(L, soft = 0.2) {
  const p0 = L.a.clone().lerp(L.b, 1 - soft), p2 = L.b.clone().lerp(L.c, soft);
  const at = (s) => { if (s <= 1 - soft) return L.a.clone().lerp(L.b, s); if (s >= 1 + soft) return L.b.clone().lerp(L.c, s - 1); const t = (s - 1 + soft) / (2 * soft); return p0.clone().multiplyScalar((1 - t) ** 2).addScaledVector(L.b, 2 * t * (1 - t)).addScaledVector(p2, t * t); };
  const far = at;
  const pt = !L.r ? far : (s) => { // from inside the chest over the shoulder: a rounded corner there too
    const k = 0.24; if (s >= k) return far(s); const A = L.a.clone().lerp(L.r, 0.85), Z = far(k); if (s <= -0.85) return L.a.clone().lerp(L.r, -s);
    const t = (s + 0.85) / (0.85 + k); return A.multiplyScalar((1 - t) ** 2).addScaledVector(L.a, 2 * t * (1 - t)).addScaledVector(Z, t * t); };
  return (s) => { const at = pt, T = at(s + 0.02).sub(at(s - 0.02)).normalize(), u = L.hint.clone().addScaledVector(T, -L.hint.dot(T)).normalize(); return { c: at(s), T, u, v: T.clone().cross(u) }; };
}
/** A skin along a limb. rows: [s, out, in, side, side, square]; out is the elbow's or the knee's way. fold(angle, s) in metres. */
export function sleeve(L, rows, N, o = {}) {
  const at = limb(L, o.soft);
  const list = o.s ?? rows.map((r) => r[0]);
  const rings = list.map((s) => { const f = at(s), r = table(rows, s); return ring(f.c.addScaledVector(f.u, o.shift ? o.shift(s) : 0), f.u, f.v, r, N, o.fold ? (a) => o.fold(a, s) : null); });
  return skin(rings, o);
}

/** A flat outline given thickness, its edge slanted. In its own space x, y; z is the thickness. */
export function plate(outline, thick, bevel = 0, holes = []) {
  const s = new THREE.Shape(outline.map((p) => new THREE.Vector2(p[0], p[1])));
  for (const h of holes) s.holes.push(new THREE.Path(h.map((p) => new THREE.Vector2(p[0], p[1]))));
  const g = new THREE.ExtrudeGeometry(s, { depth: thick - 2 * bevel, steps: 1, curveSegments: 1, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 1 });
  g.translate(0, 0, -(thick - 2 * bevel) / 2);
  return g;
}
export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
export const pipe = (r0, r1, len, seg = 8, open = false) => new THREE.CylinderGeometry(r0, r1, len, seg, 1, open);

/** A band laid along a line of places on the body, `wide` across, lifted off it. pts: [place, out] pairs. */
export function strap(pts, wide, thick, o = {}) {
  const rings = pts.map(([p, out], i) => {
    const a = pts[(i + pts.length - 1) % pts.length][0], b = pts[(i + 1) % pts.length][0], first = i === 0 && !o.loop, last = i === pts.length - 1 && !o.loop;
    const T = (last ? p : b).clone().sub(first ? p : a).normalize(), n = out.clone().addScaledVector(T, -out.dot(T)).normalize(), s = T.clone().cross(n), w = (typeof wide === 'function' ? wide(i / (pts.length - 1)) : wide) / 2;
    return [p.clone().addScaledVector(s, -w), p.clone().addScaledVector(s, -w).addScaledVector(n, thick), p.clone().addScaledVector(s, w).addScaledVector(n, thick), p.clone().addScaledVector(s, w)];
  });
  if (o.loop) rings.push(rings[0].map((p) => p.clone()));
  return skin(rings, { crease: 30, capA: !o.loop, capB: !o.loop, ...o });
}

// ------------------------------------------------------------------------------------------------------ the pile

const col = new THREE.Color();
export class Pile {
  constructor() { this.by = {}; }
  /** Adds a shape in a paint. color: a hex, or fn(place, facing, point's index) giving one. m: a matrix or a Frame. */
  add(paint, g, color = '#ffffff', m = null) {
    g = g.index ? g.toNonIndexed() : g.clone();
    if (m) { const M = m instanceof Frame ? m.matrix() : m; g.applyMatrix4(M); if (M.determinant() < 0) { for (const k of Object.keys(g.attributes)) { const a = g.attributes[k], s = a.itemSize; for (let i = 0; i < a.count; i += 3) for (let c = 0; c < s; c++) { const t = a.array[i * s + c]; a.array[i * s + c] = a.array[(i + 1) * s + c]; a.array[(i + 1) * s + c] = t; } } } }
    if (!g.attributes.normal) g.computeVertexNormals();
    const pos = g.attributes.position, nor = g.attributes.normal, n = pos.count, c = new Float32Array(n * 3), p = V(), q = V();
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(n * 2), 2));
    if (typeof color === 'function') for (let i = 0; i < n; i += 3) { // one colour for a triangle, so edges stay firm
      p.set(0, 0, 0); q.set(0, 0, 0); for (let k = 0; k < 3; k++) { p.x += pos.getX(i + k) / 3; p.y += pos.getY(i + k) / 3; p.z += pos.getZ(i + k) / 3; q.x += nor.getX(i + k); q.y += nor.getY(i + k); q.z += nor.getZ(i + k); }
      col.set(color(p, q.normalize(), i / 3)); for (let k = 0; k < 3; k++) c.set([col.r, col.g, col.b], (i + k) * 3);
    } else { col.set(color); for (let i = 0; i < n; i++) c.set([col.r, col.g, col.b], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) g.deleteAttribute(k);
    g.clearGroups(); g.morphAttributes = {};
    (this.by[paint] ??= []).push(g); if (this.tag) this.counts = { ...this.counts, [this.tag]: (this.counts?.[this.tag] ?? 0) + n / 3 };
    return this;
  }
  /** One mesh for each paint. */
  build(paints, name) {
    const root = new THREE.Group(); root.name = name; let tris = 0, points = 0;
    for (const [k, list] of Object.entries(this.by)) {
      const g = mergeVertices(mergeGeometries(list, false), 1e-5); g.computeBoundingSphere();
      const m = new THREE.Mesh(g, paints[k]); m.name = k; m.castShadow = m.receiveShadow = true; root.add(m);
      tris += g.index.count / 3; points += g.attributes.position.count;
    }
    root.userData = { triangles: tris, points, draws: root.children.length, parts: this.counts };
    return root;
  }
}

// ------------------------------------------------------------------------------------------------------ the hands

const HANDS = {};
for (const [k, f] of [['full', 'outlaw-hand'], ['cut', 'outlaw-hand-cut']]) {
  const d = await (await fetch(`/stage/assets/${f}.json`)).json(), n = d.pos.length / 3, pts = [], nor = [], w = [];
  for (let i = 0; i < n; i++) { const p = k === 'full' ? SCULPT.onSkin(d.pos.slice(i * 3, i * 3 + 3)) : d.pos.slice(i * 3, i * 3 + 3); pts.push(V(...p)); nor.push(V(...SCULPT.normal(p))); w.push(SCULPT.weights(p)); }
  HANDS[k] = { pts, nor, w, tri: d.tri.flat() };
}
/** A hand with fingers in a pose, on the wrist of a Frame. which: 'full' (640 triangles) or 'cut' (330, for hard planes). */
export function hand(frame, pose, { left = false, which = 'full', elbow = null, size = 1, flat = false } = {}) {
  const H = HANDS[which], root = new THREE.Group(), j = makeJoints(root), arm = new THREE.Group(); root.add(arm);
  const by = { palm: root, arm }; j.f.forEach((c, i) => c.forEach((x, k) => { by[`f${i}${'abc'[k]}`] = x; })); j.t.forEach((x, k) => { by[`t${'abc'[k]}`] = x; });
  const bones = BONES.map((b) => by[b]);
  poseJoints(j, BIND); root.updateMatrixWorld(true); const inv = bones.map((b) => b.matrixWorld.clone().invert());
  poseJoints(j, pose);
  if (elbow) { const d = elbow.clone().sub(frame.o).applyQuaternion(frame.q.clone().invert()).normalize(); if (left) d.x *= -1; const q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, -1), d); arm.quaternion.slerp(q, 0.8); }
  root.updateMatrixWorld(true);
  const M = bones.map((b, i) => b.matrixWorld.clone().multiply(inv[i])), pos = [], nor = [], t = V();
  H.pts.forEach((p, i) => {
    const a = V(), n = V(); H.w[i].forEach((w, b) => { if (w > 0.001) { a.addScaledVector(t.copy(p).multiplyScalar(MM).applyMatrix4(M[b]), w); n.addScaledVector(t.copy(H.nor[i]).transformDirection(M[b]), w); } });
    n.normalize(); pos.push(a.x, a.y, a.z); nor.push(n.x, n.y, n.z);
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(H.tri);
  const out = flat ? cut(g) : g, S = new THREE.Matrix4().makeScale(left ? -size : size, size, size);
  return { g: out, m: frame.matrix().multiply(S) };
}
export { TRIGGER_HAND };

// --------------------------------------------------------------------------------------------------- the revolver

const lathe = (rows, seg) => { const g = new THREE.LatheGeometry(rows.map(([r, z]) => new THREE.Vector2(r, z)), seg); g.rotateX(Math.PI / 2); return g; };
/** Adds the revolver to a pile, at the gun's Frame. Drawn in mm: x to his left, y up, z along the barrel, the bore at 0. */
export function revolver(pile, paint, frame, C = {}) {
  const c = { steel: '#39424e', edge: '#7f8a96', dark: '#0e0c10', wood: '#5a3320', brass: '#a8803c', ...C }, m = frame.matrix(MM), S = (outline, w) => { const g = plate(outline, w, 0.8); g.rotateY(-Math.PI / 2); return cut(g); };
  const add = (g, k) => pile.add(paint, g, k, m);
  add(cut(lathe([[9.6, 0], [8.8, 160], [8.2, 165], [5.6, 165]], 8)), (p, n) => (n.z > 0.5 ? c.edge : c.steel));
  add(new THREE.CircleGeometry(5.7, 8).translate(0, 0, 164.2), c.dark);
  add(S([[146, 8], [149, 16], [154, 16], [160, 8]], 2.6), c.edge);
  { const g = cut(lathe([[4.8, 18], [4.8, 122], [0, 128]], 6)); g.translate(-9.4, -9, 0); add(g, c.steel); }
  { // the cylinder with its six flutes and the chambers' mouths
    const N = 12, R = 21, rg = (z, d) => Array.from({ length: N }, (_, j) => { const a = ((j + 0.5) / N) * TAU, r = R - (j % 2 ? d : 0); return V(r * Math.cos(a), r * Math.sin(a) - 13.5, z); });
    add(skin([rg(-41, 0), rg(-24, 0), rg(-18, 3.4), rg(0, 3.4)], { flat: true, capB: true }), (p, n) => c.steel);
    for (let k = 0; k < 6; k++) { const a = ((k + 0.5) / 6) * TAU, g = new THREE.CircleGeometry(4.6, 5); g.translate(13.4 * Math.cos(a), 13.4 * Math.sin(a) - 13.5, 0.4); add(g, c.dark); }
  }
  add(S([[18, 13], [-50, 13], [-62, 4], [-67, -15], [-61, -46], [-8, -46], [10, -39], [19, -24], [19, 13]], 15), c.steel);
  add(S([[-50, 15], [-60, 14], [-76, 19], [-83, 23], [-79, 15], [-67, 6], [-64, -8], [-52, -8]], 8), c.edge); // the hammer
  { const o = [[-58, -46], [-54, -64], [-40, -73], [-26, -64], [-22, -46]], i = [[-53, -48], [-50, -61], [-40, -68], [-30, -61], [-27, -48]]; const g = plate(o, 9, 0, [i]); g.rotateY(-Math.PI / 2); add(cut(g), c.brass); }
  add(S([[-62, -10], [-82, -26], [-94, -50], [-104, -80], [-117, -104], [-104, -114], [-72, -115], [-64, -110], [-71, -90], [-70, -72], [-64, -56], [-60, -44]], 26), c.wood);
}

// ------------------------------------------------------------------------------------------------------ the body

/** A body as rings from the hips to the neck, as he stands straight; the pose carries it. rows: [y, half width, front, back, square, middle z]. */
export class Body {
  constructor(J, rows) { this.J = J; this.rows = rows; }
  /** A spot on it: a in degrees from the front, his left positive; y the height; lift metres off it. */
  rest(a, y, lift = 0) {
    const [rx, rf, rb, n = 2.2, zc = 0] = table(this.rows, y), r = a * DEG, e = 2 / n, s = spow(Math.sin(r), e), c = spow(Math.cos(r), e), rz = c > 0 ? rf : rb;
    const nx = s / rx, nz = c / rz, l = Math.hypot(nx, nz) || 1;
    return { p: V(rx * s + (lift * nx) / l, y, zc + rz * c + (lift * nz) / l), n: V(nx / l, 0, nz / l) };
  }
  at(a, y, lift = 0) { const { p } = this.rest(a, y, lift); return this.J.body(p.x, p.y, p.z); }
  out(a, y) { const { n } = this.rest(a, y); return this.J.bodyDir(n.x, n.y, n.z, y); }
  /** A piece of cloth on it: angles as = a list, heights ys = a list; edge(t, y) may move a height; lift(a, y). */
  cloth(as, ys, o = {}) {
    const lift = typeof o.lift === 'function' ? o.lift : () => o.lift ?? 0, list = ys.map((y, i) => (typeof as === 'function' ? as(y, i) : as).map((a, j) => { const Y = o.bend ? o.bend(a, y, i) : y; return this.at(a, Y, lift(a, Y, i, j)); }));
    return skin(list, { open: true, ...o });
  }
}
export const steps = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => lerp(a, b, i / n));

// ------------------------------------------------------------------------------------------- hats, boots, moustache

/** A hat in one skin, on the head's Frame. All in metres; see the callers for its numbers. */
export function hat(o) {
  const N = o.n ?? 22, rings = [], ringAt = (fn) => Array.from({ length: N }, (_, j) => { const a = (j / N) * TAU; return fn(a, Math.sin(a), Math.cos(a)); });
  const brim = (k, under) => ringAt((a, s, c) => { const wide = 1 + (o.reach(a) - 1) * k, x = o.rx * s * wide, z = o.rz * c * wide * (c > 0 ? 1 : 1); return V(x, o.lift(a, k) - (under ? 0.0045 : 0), z); });
  rings.push(ringAt((a, s, c) => V(o.rx * 0.8 * s, 0.012, o.rz * 0.8 * c)), brim(0, true), ...(o.under ?? [0.5]).map((k) => brim(k, true)), brim(1, true), brim(1, false), ...(o.over ?? [0.55]).map((k) => brim(k, false)), brim(0, false));
  const creaseAt = rings.length;
  for (const [h, sx, sz, dent = 0, z0 = 0] of o.crown) rings.push(ringAt((a, s, c) => {
    const pinch = 1 - (o.pinch ?? 0) * clamp(h / o.crown[o.crown.length - 1][0]) * Math.max(0, c) ** 2 * Math.abs(s) ** 0.5; // pressed in at the front by a thumb and a finger
    const x = o.rx * s * sx * pinch, z = o.rz * c * sz + z0; return V(x, o.lift(a, 0) * (1 - clamp(h / 0.05)) + h - dent * Math.exp(-((x / (o.rx * 0.42)) ** 2)) + (o.lean ?? 0) * z, z);
  }));
  const last = o.crown[o.crown.length - 1], g = skin(rings, { capB: V(0, last[0] - (o.pit ?? 0.03), last[4] ?? 0), crease: o.crease ?? 38, flat: o.flat, uv: o.uv });
  return { g, rings, creaseAt };
}

/** A boot on a foot's Frame: heel, sole, vamp. size in metres from heel to toe. */
export function boot(o = {}) {
  const N = o.n ?? 10, L = o.len ?? 0.285, w = o.wide ?? 1, z0 = -0.085, sec = o.sections ?? [
    // along the foot: half the width, the top's height
    [0.0, 0.026, 0.085], [0.06, 0.036, 0.12], [0.22, 0.038, 0.135], [0.38, 0.039, 0.115], [0.55, 0.046, 0.086], [0.72, 0.049, 0.068], [0.87, 0.040, 0.054], [0.97, 0.020, 0.042]];
  const base = (t) => (t < 0.3 ? 0.034 : lerp(0.034, 0.014, smooth(t, 0.3, 0.5)) + 0.012 * smooth(t, 0.8, 1));
  const rings = sec.map(([t, h, top]) => { const b = base(t), z = z0 + t * L; return Array.from({ length: N }, (_, j) => { const a = (j / N) * TAU, c = Math.cos(a), s = Math.sin(a); return V(spow(s, 0.8) * h * w, b + (c > 0 ? c : 0) * (top - b) + (c < 0 ? 0.004 * c : 0), z); }); });
  const vamp = skin(rings, { capA: true, capB: true, flat: o.flat, crease: o.crease, uv: o.uv });
  const sole = [];
  for (const [t, h] of [[0.0, 0.022], [0.05, 0.035], [0.25, 0.037], [0.42, 0.038], [0.6, 0.050], [0.76, 0.052], [0.9, 0.040], [0.985, 0.018]]) sole.push([z0 + t * L, h * w, base(t)]);
  const heel = sole.slice(0, 3), sr = sole.map(([z, h, b]) => [V(-h, b + 0.002, z), V(h, b + 0.002, z), V(h, b - 0.010, z), V(-h, b - 0.010, z)]);
  const hr = heel.map(([z, h, b]) => [V(-h, b - 0.008, z + 0.004), V(h, b - 0.008, z + 0.004), V(h * 0.9, 0, z + 0.008), V(-h * 0.9, 0, z + 0.008)]);
  return { vamp, sole: skin(sr, { capA: true, capB: true, flat: true }), heel: skin(hr, { capA: true, capB: true, flat: true }) };
}

/** Half a moustache (or a lock of hair): a flattened tube through places in mm on the head, made of strands. side 1 left, -1 right. */
export function lock(pts, radii, side = 1, o = {}) {
  const c = new THREE.CatmullRomCurve3(pts.map((p) => V(side * p[0], p[1], p[2]))), n = o.steps ?? (pts.length - 1) * 2, N = o.n ?? 7, up = V(...(o.up ?? [0, 0.6, 1]));
  const rings = []; for (let i = 0; i <= n; i++) { const t = i / n, T = c.getTangent(t), u = up.clone().addScaledVector(T, -up.dot(T)).normalize(), v = T.clone().cross(u), [a, b] = table(radii, t); rings.push(ring(c.getPoint(t), u, v, [a, a * 0.6, b, b, 2], N, o.strands ? (x) => o.strands * Math.cos(x * 3 + i * 0.9) : null)); }
  const g = skin(rings, { capA: true, capB: true, flat: o.flat, crease: o.crease }); g.scale(MM, MM, MM); return g;
}

// ------------------------------------------------------------------------------------------------ a painted picture

/** One square picture shared by everything he wears. A corner of it stays white, for what is only one flat colour. */
export class Picture {
  constructor(size = 1024) { this.size = size; this.canvas = document.createElement('canvas'); this.canvas.width = this.canvas.height = size; this.g = this.canvas.getContext('2d'); this.g.fillStyle = '#fff'; this.g.fillRect(0, 0, size, size); }
  /** Paints a rectangle of it: draw(g, w, h) with 0,0 at the lower left, x round the body, y up along it. Returns its uv. */
  part([u0, v0, u1, v1], draw) { const S = this.size, g = this.g; g.save(); g.beginPath(); g.rect(u0 * S, (1 - v1) * S, (u1 - u0) * S, (v1 - v0) * S); g.clip(); g.setTransform(1, 0, 0, -1, u0 * S, (1 - v0) * S); draw(g, (u1 - u0) * S, (v1 - v0) * S); g.restore(); return [u0 + 2 / S, v0 + 2 / S, u1 - 2 / S, v1 - 2 / S]; }
  texture() { const t = new THREE.CanvasTexture(this.canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
}
/** A long flat leaf of colour: a fold, a crease, a rub. Bends to the side by `bow`. */
export function leaf(g, x0, y0, x1, y1, w, colour, bow = 0) {
  const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, mx = (x0 + x1) / 2 + nx * bow, my = (y0 + y1) / 2 + ny * bow;
  g.fillStyle = colour; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(mx + nx * w, my + ny * w, x1, y1); g.quadraticCurveTo(mx - nx * w, my - ny * w, x0, y0); g.fill();
}
