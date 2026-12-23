// The flesh of the hand, as one closed shape: a distance to its surface at any point (negative inside), made of soft
// blends of bones, muscles and pads round the joints of handbones.js in their BIND pose. From it come the mesh (its
// points and the way they face), which bone moves what, and the paint. Used by stage/hand.html only; the finished hand
// is stage/assets/hand.json and hand.png.   Virgil, AD, 2026-12-23.
import * as THREE from 'three';
import { FINGERS, THUMB, BIND, makeJoints, poseJoints } from './handbones.js';

const MM = 0.001;

// ---- the bones in their bind pose, as plain numbers: each bone's place and its three ways, in mm
const parent = new THREE.Group(), joints = makeJoints(parent); poseJoints(joints, BIND); parent.updateMatrixWorld(true);
const frame = (o) => { const e = o.matrixWorld.elements; return { o: [e[12] / MM, e[13] / MM, e[14] / MM], x: [e[0], e[1], e[2]], y: [e[4], e[5], e[6]], z: [e[8], e[9], e[10]] }; };
export const FB = joints.f.map((c) => c.map(frame)), TB = joints.t.map(frame);
export const local = (F, p) => { const a = p[0] - F.o[0], b = p[1] - F.o[1], c = p[2] - F.o[2]; return [a * F.x[0] + b * F.x[1] + c * F.x[2], a * F.y[0] + b * F.y[1] + c * F.y[2], a * F.z[0] + b * F.z[1] + c * F.z[2]]; };
const out = (F, q) => [0, 1, 2].map((i) => F.o[i] + F.x[i] * q[0] + F.y[i] * q[1] + F.z[i] * q[2]);

const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
/** A cone with round ends from a to b, thickness ra to rb. */
function cone(px, py, pz, a, b, ra, rb) {
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], qx = px - a[0], qy = py - a[1], qz = pz - a[2];
  const l2 = bx * bx + by * by + bz * bz, t = Math.min(1, Math.max(0, (qx * bx + qy * by + qz * bz) / l2));
  const dx = qx - bx * t, dy = qy - by * t, dz = qz - bz * t;
  return Math.sqrt(dx * dx + dy * dy + dz * dz) - (ra + (rb - ra) * t);
}
function ball(px, py, pz, c, r) { const x = (px - c[0]) / r[0], y = (py - c[1]) / r[1], z = (pz - c[2]) / r[2], k = Math.sqrt(x * x + y * y + z * z); const g = Math.sqrt((x / r[0]) ** 2 + (y / r[1]) ** 2 + (z / r[2]) ** 2); return g < 1e-9 ? -Math.min(...r) : (k * (k - 1)) / g; }

/** A cone along z with flat-sided rings (a finger is squarer than a pipe). */
function shaft(x, y, z, len, ra, rb, rise = 0) {
  const t = Math.min(1, Math.max(0, z / len)), dz = z - len * t, Y = y - rise * Math.sin(Math.PI * t), e = 2.7;
  const flat = (Math.abs(x) ** e + Math.abs(Y) ** e) ** (1 / e);
  return Math.sqrt(flat * flat + dz * dz) - (ra + (rb - ra) * t);
}

/** One bone of a finger in its own space: a shaft narrower in the middle, a pad under it, the joint's knob on top. */
function phalanx(q, len, r0, r1, tip) {
  const [x, y, z] = q, Y = y / 0.93;
  let d;
  if (tip) {
    d = shaft(x, Y + 0.3 * (z / len), z, len * 0.74, r0 * 0.93, r1 * 0.9);
    d = smin(d, ball(x, y, z, [0, -r1 * 0.22, len * 0.6], [r1 * 0.98, r1 * 0.86, len * 0.52]), 3.5); // the soft pad of the tip
  } else {
    const t = Math.min(1, Math.max(0, z / len)), waist = 0.055 * (r0 + r1) * 0.5 * Math.sin(Math.PI * t);
    d = shaft(x, Y, z, len, r0 * 0.94, r1 * 0.95) + waist;
    d = smin(d, ball(x, y, z, [0, -r0 * 0.36, len * 0.5], [r0 * 0.78, r0 * 0.62, len * 0.36]), 4); // the pad between two joints
  }
  return smin(d, ball(x, y, z, [0, r0 * 0.3, 0], [r0 * 0.84, r0 * 0.72, r0 * 0.8]), 3);
}
export function finger(i, p) {
  const F = FINGERS[i], B = FB[i];
  let d = phalanx(local(B[0], p), F.len[0], F.r[0], F.r[1], false);
  d = smin(d, phalanx(local(B[1], p), F.len[1], F.r[1], F.r[2], false), 2.5);
  return smin(d, phalanx(local(B[2], p), F.len[2], F.r[2], F.r[3], true), 2.5);
}
export function thumb(p) {
  let d = cone(...((q) => [q[0], q[1] / 0.96, q[2]])(local(TB[0], p)), [0, 0, 0], [0, 0, THUMB.len[0]], THUMB.r[0], THUMB.r[1] * 0.95);
  d = smin(d, phalanx(local(TB[1], p), THUMB.len[1], THUMB.r[1], THUMB.r[2], false), 3);
  // the tip of the thumb is broad and a little flat
  const q = local(TB[2], p);
  return smin(d, phalanx([q[0] / 1.08, q[1] / 0.94, q[2]], THUMB.len[2], THUMB.r[2], THUMB.r[3], true) * 0.95, 2.5);
}

const ROOT = [[14, 0, 4], [5, 1.5, 2], [-5, 1.5, 2], [-14, -0.5, 4]];
const WEBS = [0, 1, 2].map((i) => { const a = out(FB[i][0], [0, -1.5, 15]), b = out(FB[i + 1][0], [0, -1.5, 15]); return a.map((v, k) => (v + b[k]) / 2); });
const ta = TB[0], webA = out(ta, [-3, -1, 40]), webM = [33, -4, 66], webB = [28, -3, 84];
export function palm(p) {
  const [x, y, z] = p;
  let d = 1e9;
  for (let i = 0; i < 4; i++) { const K = FINGERS[i].at; d = smin(d, cone(x, y / 0.98, z, ROOT[i], [K[0], K[1] - 1.2, K[2] - 3], 13.2, 12.2 - (i === 3 ? 1.6 : 0)), 13); }
  d = smin(d, cone(x / 1.42, y, z, [0, -1, -90], [0, -0.5, -12], 21.5, 17.2), 5); // the forearm, narrow at the wrist
  d = smin(d, cone(x / 1.42, y, z, [0, -0.5, -12], [0, -1, 6], 17.2, 17.0), 9);
  d = smin(d, ball(x, y, z, [23, -12.5, 34], [15, 12.5, 29]), 10); // the ball of the thumb
  d = smin(d, ball(x, y, z, [-23, -10.5, 36], [11.5, 11.5, 31]), 11); // the heel of the hand on the little finger's side
  d = smin(d, ball(x, y, z, [0, -9.5, 84], [33, 7, 11]), 8); // the pad under the knuckles
  for (const w of WEBS) d = smin(d, ball(x, y, z, w, [6, 5.5, 7]), 6);
  let web = smin(cone(x, y, z, webA, webM, 7, 5.2), cone(x, y, z, webM, webB, 5.2, 8), 6); // the web between thumb and first finger
  web = smin(web, cone(x, y, z, out(ta, [-4, 0, 20]), [27, -4, 52], 9, 8), 10);
  d = smin(d, web, 9);
  for (let i = 0; i < 4; i++) {
    const K = FINGERS[i].at, W = ROOT[i];
    d = smin(d, ball(x, y, z, [K[0], K[1] + 4.9, K[2] + 0.5], [7.2, 6.8, 9]), 4.5); // the four knuckles
    d = smin(d, cone(x, y, z, [W[0] * 0.8, W[1] + 13.2, W[2] + 16], [K[0], K[1] + 8.6, K[2] - 6], 1.6, 2.6), 9); // the tendons that run to them, only just raised
  }
  return d;
}
/** The whole hand: every finger melts into the palm, and only touches its neighbour. */
export function hand(p) {
  const P = palm(p);
  let d = smin(P, thumb(p), 9);
  for (let i = 0; i < 4; i++) d = smin(d, smin(P, finger(i, p), 6.5), 1.2);
  return d;
}
export function normal(p, e = 0.35) {
  const f = (a, b, c) => hand([p[0] + a, p[1] + b, p[2] + c]);
  const n = [f(e, 0, 0) - f(-e, 0, 0), f(0, e, 0) - f(0, -e, 0), f(0, 0, e) - f(0, 0, -e)], l = Math.hypot(...n) || 1;
  return n.map((v) => v / l);
}
export function onSkin(p) { let q = p.slice(); for (let i = 0; i < 4; i++) { const d = hand(q), n = normal(q); q = q.map((v, k) => v - n[k] * d * 0.9); if (Math.abs(d) < 0.01) break; } return q; }

// ---- the mesh: one point in every small cube the surface runs through, moved onto it (surface nets)
export function mesh(step = 1.6) {
  const lo = [-52, -98, -64], hi = [86, 32, 180], n = lo.map((v, i) => Math.ceil((hi[i] - v) / step) + 1);
  const D = new Float32Array(n[0] * n[1] * n[2]), id = (i, j, k) => i + n[0] * (j + n[1] * k);
  for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) { const p = [lo[0] + i * step, lo[1] + j * step, lo[2] + k * step]; D[id(i, j, k)] = Math.max(hand(p), -(p[2] + 60)); } // cut flat inside the cuff
  const pos = [], cell = new Int32Array(D.length).fill(-1), tri = [];
  for (let k = 0; k < n[2] - 1; k++) for (let j = 0; j < n[1] - 1; j++) for (let i = 0; i < n[0] - 1; i++) {
    let c = 0, s = [0, 0, 0];
    const v = []; for (let b = 0; b < 8; b++) v.push(D[id(i + (b & 1), j + ((b >> 1) & 1), k + (b >> 2))]);
    for (let a = 0; a < 8; a++) for (const e of [1, 2, 4]) { const b = a | e; if (b === a) continue; if ((v[a] < 0) !== (v[b] < 0)) { const t = v[a] / (v[a] - v[b]); for (let m = 0; m < 3; m++) { const A = (a >> m) & 1, B = (b >> m) & 1; s[m] += A + (B - A) * t; } c++; } }
    if (!c) continue;
    cell[id(i, j, k)] = pos.length / 3;
    pos.push(lo[0] + (i + s[0] / c) * step, lo[1] + (j + s[1] / c) * step, lo[2] + (k + s[2] / c) * step);
  }
  const quad = (a, b, c, d, f) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (f) tri.push([a, b, c], [a, c, d]); else tri.push([a, c, b], [a, d, c]); };
  for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < n[0] - 1; i++) {
    const v = D[id(i, j, k)] < 0;
    if (v !== D[id(i + 1, j, k)] < 0) quad(cell[id(i, j - 1, k - 1)], cell[id(i, j, k - 1)], cell[id(i, j, k)], cell[id(i, j - 1, k)], v);
    if (v !== D[id(i, j + 1, k)] < 0) quad(cell[id(i - 1, j, k - 1)], cell[id(i - 1, j, k)], cell[id(i, j, k)], cell[id(i, j, k - 1)], v);
    if (v !== D[id(i, j, k + 1)] < 0) quad(cell[id(i - 1, j - 1, k)], cell[id(i, j - 1, k)], cell[id(i, j, k)], cell[id(i - 1, j, k)], v);
  }
  return { pos, tri };
}

// ---- which bone moves what
const step01 = (x, a, b) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** How far past a joint a point lies, measured square to the bend. A and B: the frames before and after it. */
function past(A, B, p) { const n = [0, 1, 2].map((i) => A.z[i] + B.z[i]), l = Math.hypot(...n); return ((p[0] - B.o[0]) * n[0] + (p[1] - B.o[1]) * n[1] + (p[2] - B.o[2]) * n[2]) / l; }
const HAND = { o: [0, 0, 0], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
export function weights(p) {
  const w = new Float64Array(17), d = [palm(p), finger(0, p), finger(1, p), finger(2, p), finger(3, p), thumb(p)];
  const lo = Math.min(...d), share = d.map((v) => Math.exp(-(v - lo) / 1.3)), sum = share.reduce((a, b) => a + b, 0);
  const chain = (s, base, frames, from, soft) => {
    const r = soft, t0 = step01(past(from, frames[0], p), -r[0], r[0] * 0.9), t1 = step01(past(frames[0], frames[1], p), -r[1], r[1]), t2 = step01(past(frames[1], frames[2], p), -r[2], r[2]);
    w[base + 2] += s * t0 * t1 * t2; w[base + 1] += s * t0 * t1 * (1 - t2); w[base] += s * t0 * (1 - t1); w[0] += s * (1 - t0);
  };
  w[0] += share[0] / sum;
  for (let i = 0; i < 4; i++) { const r = FINGERS[i].r; chain(share[i + 1] / sum, 2 + i * 3, FB[i], HAND, [r[0] * 1.0, r[1] * 0.7, r[2] * 0.7]); }
  chain(share[5] / sum, 14, TB, TB[0], [16, 8.5, 7.5]);
  // the ball of the thumb and the web go part of the way with the thumb
  const q = local(TB[0], p), near = step01(24 - Math.hypot(q[0] * 0.8, q[1] * 0.8), 0, 16) * step01(q[2], 2, 30) * step01(54 - q[2], 0, 12);
  const give = w[0] * near * 0.6; w[0] -= give; w[14] += give;
  // the wrist: the forearm takes over behind it
  const a = step01(-p[2], -8, 20); const m = w[0] * a; w[0] -= m; w[1] += m;
  return w;
}
