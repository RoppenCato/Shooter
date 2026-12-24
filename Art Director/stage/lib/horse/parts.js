// Everything a horse is put together from: his thinned skin (work/horse/thin.json, from tools/horse-net.mjs and
// horse-thin.py), hooves, eyes, ears, mane and tail, the dark strokes laid on his hide, and what he wears: blanket, saddle,
// bridle, halter, bedroll, bags, rifle, rope. Each shape carries which thing it is (its slot), how light, and its bones.
// Used by the studio only (stage/horses-export.html); the game reads the finished shapes from horses.glb.
// Virgil, AD, 2026-12-24.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { flesh, facing, alongNeck, inHead, fromHead, NECK } from './sculpt.js';
import { BONE, HOOF } from './rig.js';
import { SLOTS } from './coat.js';

const SLOT = Object.fromEntries(SLOTS.map((s, i) => [s, i])), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2, DEG = Math.PI / 180;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (x, a = 0, b = 1) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t;

// ------------------------------------------------------------------------------------- which bones carry a point of the skin
const norm = (o) => { const l = Object.entries(o).filter(([, w]) => w > 0.004).sort((a, b) => b[1] - a[1]).slice(0, 4), s = l.reduce((n, [, w]) => n + w, 0); return l.map(([n, w]) => [BONE[n], w / s]); };
export function skinOf(p) {
  const side = p.x >= 0 ? 'L' : 'R', x = Math.abs(p.x), o = {}; let left = 1; const give = (n, w) => { o[n] = (o[n] ?? 0) + left * w; left *= 1 - w; };
  const [t] = alongNeck(p.y, p.z), [u] = inHead(p.y, p.z), onHead = p.z > 0.75 && p.y > 1.05 ? smooth(u + (p.y - 1.45) * 0.10, -0.045, 0.055) : 0; give('head', onHead);
  if (p.z > 0.35 && p.y > 0.86) { const up = smooth(t, 0.42, 0.72), on = smooth(t, -0.12, 0.30); give('nape', up); give('neck', on); }
  if (p.z > 0) { const w = smooth(p.y, 1.04, 0.84) * smooth(x, 0.015, 0.075); if (p.y < 0.8 || w > 0) { const k = p.y < 0.80 ? 1 : w, h = smooth(p.y, 0.225, 0.178), s = smooth(p.y, 0.535, 0.425); give('hoofF' + side, k * h); give('shin' + side, p.y < 0.80 ? s : 0); give('arm' + side, k); } }
  else { const w = smooth(p.y, 1.32, 0.98) * smooth(x, 0.005, 0.09) * smooth(p.z, -0.26, -0.42), low = p.y < 0.80; if (w > 0) { give('hoofH' + side, low ? smooth(p.y, 0.225, 0.178) : 0); give('cannon' + side, low ? smooth(p.y, 0.655, 0.525) : 0); give('gaskin' + side, w * smooth(p.y, 1.00, 0.86)); give('thigh' + side, low ? 1 : w); } }
  give('chest', smooth(p.z, -0.08, 0.30)); give('hips', smooth(p.z, -0.02, -0.40)); give('body', 1); return norm(o);
}

/** A part being cut. */
class Part {
  constructor() { this.list = []; }
  /** c: a slot, [slot, lightness] or fn(middle, facing, triangle). by: bone names with their shares, or fn(point). o.smooth keeps the shape's own normals. */
  add(g, c, by, o = {}) {
    g = g.index ? g.toNonIndexed() : g.clone(); if (o.m) { g.applyMatrix4(o.m); if (o.m.determinant() < 0) flip(g); } if (!o.smooth || !g.attributes.normal) g.computeVertexNormals();
    const P = g.attributes.position, N = g.attributes.normal, n = P.count, col = new Float32Array(n * 4), si = new Uint8Array(n * 4), sw = new Float32Array(n * 4), p = V(), q = V();
    for (let i = 0; i < n; i += 3) {
      p.set(0, 0, 0); q.set(0, 0, 0); for (let k = 0; k < 3; k++) { p.add(V().fromBufferAttribute(P, i + k)); q.add(V().fromBufferAttribute(N, i + k)); } p.divideScalar(3); q.normalize();
      const w = typeof c === 'function' ? c(p, q, i / 3) : c, [slot, tone] = Array.isArray(w) ? w : [w, 1]; if (!(slot in SLOT)) throw new Error('no slot ' + slot);
      for (let k = 0; k < 3; k++) { col.set([SLOT[slot] / 255, tone / 2, slot === 'hide' ? 1 : 0, 1], (i + k) * 4); const l = typeof by === 'function' ? by(V().fromBufferAttribute(P, i + k)) : norm(by); l.forEach(([b, s], j) => { si[(i + k) * 4 + j] = b; sw[(i + k) * 4 + j] = s; }); }
    }
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal'].includes(k)) g.deleteAttribute(k);
    g.setAttribute('color', new THREE.BufferAttribute(col, 4)); g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); g.userData = { fine: !!o.fine }; this.list.push(g); return this;
  }
  build() { return this.list.length ? mergeGeometries(this.list, false) : null; }
  plain() { const l = this.list.filter((g) => !g.userData.fine); return l.length ? mergeGeometries(l, false) : null; }
}
function flip(g) { for (const a of Object.values(g.attributes)) { const n = a.itemSize; for (let i = 0; i < a.count; i += 3) for (let q = 0; q < n; q++) { const t = a.array[i * n + q]; a.array[i * n + q] = a.array[(i + 1) * n + q]; a.array[(i + 1) * n + q] = t; } } }
const mesh = (pos, tri) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos.flatMap((p) => (p.toArray ? p.toArray() : p)), 3)); g.setIndex(tri.flat()); return g; };
const MIRROR = new THREE.Matrix4().makeScale(-1, 1, 1);
/** Rings of points, one after another, joined into a skin; open or closed round; ends shut to a point. */
function loft(rings, { round = true, start = false, end = false } = {}) {
  const pos = rings.flat(), tri = [], n = rings[0].length, m = round ? n : n - 1;
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < m; j++) { const a = i * n + j, b = i * n + ((j + 1) % n), c = a + n, d = b + n; tri.push([a, b, d], [a, d, c]); }
  const cap = (i, turn) => { const c = V(); rings[i].forEach((p) => c.add(p)); c.divideScalar(n); pos.push(c); for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + ((j + 1) % n); tri.push(turn ? [pos.length - 1, b, a] : [pos.length - 1, a, b]); } };
  if (start) cap(0, true); if (end) cap(rings.length - 1, false); return mesh(pos, tri);
}
/** A pipe along a line of places; r: its thickness, one number or one for each place. */
function pipe(line, r, seg = 6, { ends = true, flat = 1, up = V(0, 1, 0) } = {}) {
  const rings = line.map((p, i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], z = b.clone().sub(a).normalize(), x = up.clone().cross(z); if (x.length() < 0.05) x.set(1, 0, 0).cross(z); x.normalize(); const y = z.clone().cross(x), R = Array.isArray(r) ? r[i] : r; return Array.from({ length: seg }, (_, j) => { const t = (j / seg) * TAU; return p.clone().addScaledVector(x, Math.cos(t) * R).addScaledVector(y, Math.sin(t) * R * flat); }); });
  return loft(rings, { start: ends, end: ends });
}
const box = (w, h, d, at = [0, 0, 0], r = [0, 0, 0]) => new THREE.BoxGeometry(w, h, d).applyMatrix4(new THREE.Matrix4().compose(V(...at), new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0] * DEG, r[1] * DEG, r[2] * DEG)), V(1, 1, 1)));

/** From outside towards `to` until the skin: the place, lifted by `up`. */
function onto(from, to, up = 0) { const d = to.clone().sub(from).normalize(), p = from.clone(); for (let i = 0; i < 90; i++) { const f = flesh(p.x, p.y, p.z); if (f < 0.0004) break; p.addScaledVector(d, f * 0.8); } const n = V(...facing(p.x, p.y, p.z)); return { p: p.addScaledVector(n, up), n }; }
/** The place on the trunk at z, a degrees round from the top to his left. */
const round = (z, a, up = 0, mid = 1.13) => { const s = Math.sin(a * DEG), c = Math.cos(a * DEG); return onto(V(s * 0.9, mid + c * 0.9, z), V(0, mid, z), up); };
/** A flat dark shape or a strap laid on the skin along places near it (found from the side: x is set by the skin). */
function laid(points, wide, up = 0.003, { side = 1, thick = 0, taper = true, inward = null } = {}) {
  const at = points.map((p) => { const q = p.p ? p : onto(V(side * 0.6, p[0], p[1]), V(0, p[0], p[1]), up); return q; }), L = [], R = [], pos = [], tri = [], n = at.length;
  at.forEach((q, i) => { const a = at[Math.max(0, i - 1)].p, b = at[Math.min(n - 1, i + 1)].p, d = b.clone().sub(a).normalize(), s = d.cross(q.n).normalize(), w = (Array.isArray(wide) ? wide[i] : taper ? wide * Math.sin(Math.PI * clamp((i + 0.25) / (n - 0.5))) : wide) / 2; L.push(q.p.clone().addScaledVector(s, w)); R.push(q.p.clone().addScaledVector(s, -w)); });
  const down = (list) => list.map((p, i) => p.clone().addScaledVector(at[i].n, -thick)); pos.push(...L, ...R); if (thick) pos.push(...down(L), ...down(R));
  for (let i = 0; i < n - 1; i++) { tri.push([i, i + 1, n + i + 1], [i, n + i + 1, n + i]); if (thick) tri.push([2 * n + i, i + 1, i], [2 * n + i, 2 * n + i + 1, i + 1], [n + i, n + i + 1, 3 * n + i + 1], [n + i, 3 * n + i + 1, 3 * n + i]); }
  const g = mesh(pos, tri), t = g.index.array, P = pos, m = V().subVectors(P[t[1]], P[t[0]]).cross(V().subVectors(P[t[2]], P[t[0]])); if (m.dot(at[0].n) < 0) for (let i = 0; i < t.length; i += 3) [t[i], t[i + 1]] = [t[i + 1], t[i]]; return g;
}

// ------------------------------------------------------------------------------------------------------------------ the horse
function hide(P, thin) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(thin.pos, 3)); g.setIndex(thin.tri.flat()); const N = [];
  for (let i = 0; i < thin.pos.length; i += 3) { const n = facing(thin.pos[i], thin.pos[i + 1], thin.pos[i + 2]); if (thin.pos[i] === 0) { n[0] = 0; const l = Math.hypot(n[1], n[2]) || 1; n[1] /= l; n[2] /= l; } N.push(...n); } g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  P.add(g, 'hide', skinOf, { smooth: true });
}
function hooves(P, seg = 8) {
  for (const [n, at] of Object.entries(HOOF)) {
    const hind = n[0] === 'H', bone = 'hoof' + n, shape = (y, r, len, z) => Array.from({ length: seg }, (_, j) => { const t = (j / seg) * TAU + TAU / seg / 2, s = Math.sin(t), c = Math.cos(t), back = c < -0.6 ? 0.80 : 1; return V(at[0] + s * r, y, at[2] + z + c * len * back); });
    const k = hind ? 0.94 : 1, a = shape(0.098, 0.045 * k, 0.050, -0.022), b = shape(0.080, 0.050 * k, 0.056, -0.012), c = shape(0.012, 0.064 * k, 0.074, 0.010), d = shape(0, 0.063 * k, 0.073, 0.011);
    P.add(face4(loft([a, b])), ['hoof', 1.35], { [bone]: 1 }); P.add(face4(loft([b, c, d])), (p, q, i) => (p.y < 0.011 ? ['iron', 0.8] : ['hoof', [1, 1, 0.9, 0.9][i % 4]]), { [bone]: 1 });
  }
}
const headAt = (x, u, v, up) => { const [y, z] = fromHead(u, v); return onto(V(Math.sign(x) * 0.5, y, z), V(0, y, z), up); };
function face(P) {
  for (const s of [1, -1]) {
    const by = { head: 1 }, eye = (r) => { const c = headAt(s, 0.180, -0.020, -0.012), y = V(0, ...fromHead(0.18, 1)).sub(V(0, ...fromHead(0.18, 0))).normalize(), z = c.n.clone(), x = y.clone().cross(z).normalize(); return { c: c.p, x, y: z.clone().cross(x), z, r }; }, e = eye(0.021);
    const dome = [[1, 0], [0.82, 0.55], [0.42, 0.9]].map(([r, h]) => Array.from({ length: 8 }, (_, j) => { const t = (j / 8) * TAU; return e.c.clone().addScaledVector(e.x, Math.cos(t) * e.r * r * 1.25).addScaledVector(e.y, Math.sin(t) * e.r * r * 0.92).addScaledVector(e.z, h * e.r * 0.95); }));
    P.add(loft(dome, { end: true }), 'eye', by); // the eye
    const gl = e.c.clone().addScaledVector(e.z, e.r * 1.02).addScaledVector(e.y, e.r * 0.40).addScaledVector(e.x, e.r * 0.30); P.add(mesh([gl.clone().addScaledVector(e.x, -0.0055), gl.clone().addScaledVector(e.y, -0.005), gl.clone().addScaledVector(e.x, 0.0055), gl.clone().addScaledVector(e.y, 0.005)], [[0, 1, 2], [0, 2, 3]]), 'glint', by, { fine: true });
    const line = (pts, w, o = {}) => laid(pts.map(([u, v]) => headAt(s, u, v, o.up ?? 0.0022)), w, 0, o);
    P.add(line([[0.128, -0.018], [0.150, 0.006], [0.182, 0.010], [0.212, -0.006], [0.232, -0.026]], [0.004, 0.013, 0.015, 0.011, 0.003], { up: 0.005 }), 'dark', by); // the lid over it
    P.add(line([[0.138, -0.034], [0.172, -0.048], [0.215, -0.040]], [0.003, 0.008, 0.003]), 'dark', by, { fine: true });
    P.add(line([[0.518, 0.004], [0.532, -0.010], [0.550, -0.022], [0.562, -0.036]], [0.006, 0.022, 0.024, 0.008], { up: 0.003 }), 'dark', by); // the nostril
    P.add(line([[0.585, -0.066], [0.555, -0.074], [0.520, -0.080], [0.488, -0.076], [0.462, -0.068]], [0.006, 0.0075, 0.008, 0.007, 0.002]), 'dark', by); // the mouth
    P.add(line([[0.060, -0.112], [0.075, -0.165], [0.115, -0.205], [0.170, -0.222], [0.225, -0.205], [0.262, -0.178]], [0.002, 0.009, 0.013, 0.013, 0.008, 0.002]), 'stroke', by); // under the cheek
    P.add(line([[0.245, -0.040], [0.310, -0.052], [0.375, -0.058], [0.430, -0.060]], [0.002, 0.009, 0.007, 0.002]), 'stroke', by, { fine: true }); // the ridge of the cheekbone
    ear(P, s);
  }
}
function ear(P, s) {
  const by = { [s > 0 ? 'earL' : 'earR']: 1 }, up = V(s * 0.24, 0.93, 0.13).normalize(), out = V(s * 0.72, -0.10, 0.68).normalize(), side = up.clone().cross(out).normalize(), at = V(s * 0.050, 1.782, 1.058);
  const row = [[0, 0.027, 0.024], [0.045, 0.035, 0.022], [0.092, 0.024, 0.012], [0.132, 0.002, 0.002]];
  const back = row.map(([h, w, d]) => [-1, -0.62, 0, 0.62, 1].map((k) => at.clone().addScaledVector(up, h).addScaledVector(side, k * w).addScaledVector(out, -Math.sqrt(1 - Math.min(1, k * k)) * d + 0.006 - h * 0.05)));
  const g = loft(back, { round: false }), inner = loft(row.map(([h, w, d]) => [1, 0, -1].map((k) => at.clone().addScaledVector(up, h).addScaledVector(side, k * w).addScaledVector(out, (k ? 0 : -d * 0.45) + 0.006 - h * 0.05))), { round: false });
  const face = (g, w) => { const t = g.index.array, p = g.attributes.position, a = V().fromBufferAttribute(p, t[0]), b = V().fromBufferAttribute(p, t[1]), c = V().fromBufferAttribute(p, t[2]); if (b.sub(a).cross(c.sub(a)).dot(w) < 0) for (let i = 0; i < t.length; i += 3) [t[i], t[i + 1]] = [t[i + 1], t[i]]; return g; };
  P.add(face(g, side.clone().multiplyScalar(-1).addScaledVector(out, -1)), 'hide', by); P.add(face(inner, out), 'inner', by);
}
/** One lock of hair: a flat wedge from a wide root to a point. places: its line; wide, thick at the root; face: which way its broad side looks. */
function lock(line, wide, thick, faceWay, shape = [0.86, 1, 0.95, 0.75, 0.5, 0]) {
  const n = line.length, rings = line.map((p, i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(n - 1, i + 1)], d = b.clone().sub(a).normalize(), s = d.clone().cross(faceWay).normalize(), f = s.clone().cross(d).normalize(), k = shape[Math.round((i / (n - 1)) * (shape.length - 1))], w = (wide / 2) * Math.max(0.03, k), t = (thick / 2) * Math.max(0.15, k); return [p.clone().addScaledVector(s, w), p.clone().addScaledVector(f, t), p.clone().addScaledVector(s, -w), p.clone().addScaledVector(f, -t)]; });
  return loft(rings, { end: false, start: true });
}
const hair = (p, n, i) => ['hair', n.y > 0.35 ? 1.25 : [1, 1, 0.80, 0.80, 1.12, 1.12, 0.9, 0.9][i % 8]];
/** The top line of the neck: 0 at the withers, 1 at the poll. */
const crest = (t) => { const w = 1 - t, { a, c, b } = NECK, y = w * w * a[0] + 2 * w * t * c[0] + t * t * b[0], z = w * w * a[1] + 2 * w * t * c[1] + t * t * b[1], dy = 2 * w * (c[0] - a[0]) + 2 * t * (b[0] - c[0]), dz = 2 * w * (c[1] - a[1]) + 2 * t * (b[1] - c[1]), L = Math.hypot(dy, dz), up = V(0, dz / L, -dy / L); return { ...onto(V(0, y, z).addScaledVector(up, 0.6), V(0, y, z), 0), way: V(0, dy / L, dz / L) }; };
/** The mane from afar: one jagged sheet. */
function maneFar(P, { side = -1, long = 0.27 } = {}) {
  const top = [], low = [], n = 6; for (let i = 0; i <= n; i++) { const c = crest(0.08 + (i / n) * 0.95), L = long * (i % 2 ? 1.1 : 0.7), y = c.p.y - L; top.push(c.p.clone().addScaledVector(c.n, 0.034)); low.push(onto(V(side * 0.6, y, c.p.z + 0.04), V(0, y, c.p.z + 0.04), 0.03).p); }
  const back = top.map((p, i) => onto(V(-side * 0.6, p.y - 0.07, p.z), V(0, p.y - 0.07, p.z), 0.004).p), g = loft([low, top, back], { round: false }); P.add(side < 0 ? g : turnAll(g), ['hair', 1], skinOf);
}
const turnAll = (g) => { const t = g.index.array; for (let i = 0; i < t.length; i += 3) [t[i], t[i + 1]] = [t[i + 1], t[i]]; return g; };
function mane(P, { side = -1, long = 0.27, count = 9 } = {}) {
  const ridge = []; for (let i = 0; i <= 6; i++) { const c = crest(0.08 + (i / 6) * 0.95); ridge.push(c); }
  P.add(loft(ridge.map((c, i) => { const w = 0.017 + 0.007 * Math.sin((i / 6) * Math.PI), h = 0.024 + 0.014 * Math.sin((i / 6) * Math.PI); return [c.p.clone().add(V(w, 0, 0)).addScaledVector(c.n, -0.012), c.p.clone().add(V(-side * 0.004, 0, 0)).addScaledVector(c.n, h), c.p.clone().add(V(-w, 0, 0)).addScaledVector(c.n, -0.012)].sort((a, b) => b.x - a.x); }), { round: false }), hair, skinOf);
  for (let i = 0; i < count; i++) {
    const t = 0.13 + (i / (count - 1)) * 0.85, c = crest(t), k = 0.82 + 0.36 * ((i * 7) % 5) / 4, L = long * k * (0.72 + 0.4 * Math.sin(t * 2.6)), lean = 0.10 + 0.05 * ((i * 3) % 4), line = [];
    for (let j = 0; j < 4; j++) { const f = j / 3, y = c.p.y + 0.008 - L * f, z = c.p.z + (lean * f * f - 0.03 * f) * 0.9, q = onto(V(side * 0.6, y, z), V(0, y, z), 0.020 + 0.012 * Math.sin(f * 3) + (i % 2) * 0.008); line.push(j === 0 ? c.p.clone().addScaledVector(c.n, 0.020).add(V(side * 0.004, 0, 0)) : q.p); }
    P.add(lock(line, 0.112 * (0.85 + 0.3 * ((i * 5) % 3) / 2), 0.020, V(side, 0.1, 0)), hair, skinOf);
  }
  for (let i = 0; i < 3; i++) { const x = (i - 1) * 0.024, line = [0, 1, 2, 3].map((j) => { const f = j / 3, u = 0.005 + 0.185 * f * (i === 1 ? 1.15 : 0.86), [y, z] = fromHead(u, 0.4), [y0, z0] = fromHead(u, 0); return onto(V(x + (i - 1) * 0.012 * f + side * -0.006 * f, y, z), V(x, y0, z0), 0.012 * (1 - f * 0.5)).p; }); P.add(lock(line, 0.042, 0.018, V(0, 0.6, 0.8)), hair, { head: 1 }); } // the forelock
}
function tail(P) {
  const line = [[1.392, -0.750], [1.362, -0.850], [1.230, -0.925], [1.030, -0.962], [0.800, -0.972], [0.580, -0.955], [0.360, -0.920]].map(([y, z]) => V(0, y, z)), R = [0.030, 0.038, 0.054, 0.084, 0.094, 0.072, 0.006], n = 8;
  const by = (p) => { const o = {}, a = smooth(p.y, 1.26, 1.08), b = smooth(p.y, 0.98, 0.72); o.tuft = b; o.tail = (1 - b) * a; o.dock = (1 - b) * (1 - a); return norm(o); };
  const rings = line.map((p, i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], d = b.clone().sub(a).normalize(), s = V(1, 0, 0), f = s.clone().cross(d); return Array.from({ length: n }, (_, j) => { const t = (j / n) * TAU, k = R[i] * (1 + (i > 1 ? 0.16 : 0) * Math.cos(t * 3 + 0.6 + i * 0.12)); return p.clone().addScaledVector(s, Math.cos(t) * k * 0.92).addScaledVector(f, Math.sin(t) * k * 0.78); }); });
  const g = loft(rings, { start: true }), t = g.index.array; for (let i = 0; i < t.length; i += 3) [t[i], t[i + 1]] = [t[i + 1], t[i]]; P.add(g, (p, q, i) => ['hair', [1, 0.82, 1.14, 0.9][(Math.floor(i / 2) % 8) % 4]], by);
  for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + 0.4, y0 = 0.80 - 0.10 * (i % 3), L = 0.36 + 0.07 * ((i * 5) % 3), pts = [0, 1, 2].map((j) => { const f = j / 2, r = 0.070 * (1 - 0.6 * f); return V(Math.cos(a) * r, y0 - L * f, -0.966 + Math.sin(a) * r * 0.8 + 0.035 * f); }); P.add(lock(pts, 0.066, 0.026, V(Math.cos(a), 0, Math.sin(a))), hair, by, { fine: true }); }
}
/** The strokes of the brush: where one great muscle lies over the next. */
function strokes(P) {
  const S = [ // [y, z] along the stroke, and its width there
    [[[1.395, 0.300], [1.270, 0.335], [1.140, 0.335], [1.020, 0.300], [0.920, 0.290]], [0.002, 0.010, 0.016, 0.018, 0.003]], // behind the shoulder and the elbow
    [[[1.120, 0.640], [1.060, 0.560], [0.985, 0.520]], [0.002, 0.012, 0.002]],
    [[[1.130, -0.300], [1.030, -0.310], [0.960, -0.330], [0.905, -0.385]], [0.002, 0.012, 0.020, 0.003]], // the fold of the flank
    [[[1.270, -0.690], [1.120, -0.690], [0.980, -0.665], [0.860, -0.655]], [0.002, 0.009, 0.010, 0.002]], // down the thigh
    [[[0.800, -0.715], [0.720, -0.735], [0.650, -0.755]], [0.002, 0.010, 0.002]], // before the big sinew
    [[[0.430, 0.436], [0.330, 0.434], [0.235, 0.432]], [0.002, 0.007, 0.002]], [[0.500, -0.742], [0.370, -0.730], [0.240, -0.720]].length && [[[0.500, -0.742], [0.370, -0.730], [0.240, -0.720]], [0.002, 0.008, 0.002]],
  ];
  for (const s of [1, -1]) for (const [pts, w] of S) P.add(laid(pts, w, 0.0025, { side: s }), 'stroke', skinOf, { fine: true });
}

// ------------------------------------------------------------------------------------------------------------- what he wears
const trunkBy = (p) => norm({ chest: smooth(p.z, -0.05, 0.30), hips: smooth(p.z, -0.05, -0.40), body: 1 - smooth(p.z, -0.05, 0.30) - smooth(p.z, -0.05, -0.40) });
/** A cloth or a leather laid over his back: from z0 to z1, down to `down` degrees each side, with a thick edge. */
function draped(z0, z1, down, up, thick, nz, na, edge = null) {
  const top = [], n = na * 2 + 1; for (let i = 0; i <= nz; i++) { const row = []; for (let j = 0; j < n; j++) { const f = i / nz, a = (j - na) / na, z = lerp(z0, z1, f), D = typeof down === 'function' ? down(f) : down, q = round(z, a * D, up); row.push(q); } top.push(row); }
  const flatten = (k) => top.map((r) => r.map((q) => q.p.clone().addScaledVector(q.n, -k))), A = flatten(0), B = flatten(thick), pos = [...A.flat(), ...B.flat()], N = A.flat().length, tri = [], id = (i, j) => i * n + j;
  for (let i = 0; i < nz; i++) for (let j = 0; j < n - 1; j++) { const a = id(i, j), b = id(i, j + 1), c = id(i + 1, j), d = id(i + 1, j + 1); tri.push([a, c, d], [a, d, b]); }
  const rim = []; for (let j = 0; j < n; j++) rim.push(id(0, j)); for (let i = 1; i <= nz; i++) rim.push(id(i, n - 1)); for (let j = n - 2; j >= 0; j--) rim.push(id(nz, j)); for (let i = nz - 1; i > 0; i--) rim.push(id(i, 0));
  const m = tri.length; for (let k = 0; k < rim.length; k++) { const a = rim[k], b = rim[(k + 1) % rim.length]; tri.push([a, b, b + N], [a, b + N, a + N]); } const g = mesh(pos, tri); g.userData.tops = m; return g;
}
function blanket(P) {
  const g = draped(-0.345, 0.385, 66, 0.024, 0.016, 9, 4), m = g.userData.tops;
  P.add(g, (p, q, i) => { if (i >= m) return ['cloth', 0.72]; const row = Math.floor(i / 16); return [['stripe', 1], ['cloth', 1], ['stripe2', 1], ['cloth', 1], ['cloth', 1], ['cloth', 1], ['stripe2', 1], ['cloth', 1], ['stripe', 1]][row]; }, trunkBy);
}
/** The saddle from afar: the skirts, the seat, two flaps of leather. */
function saddleFar(P) {
  const by = { chest: 0.45, body: 0.55 }; P.add(draped(-0.270, 0.300, 52, 0.036, 0.016, 1, 2), ['leather', 0.94], trunkBy);
  const row = [[0.250, 1.500, 0.10], [0.200, 1.590, 0.155], [0.060, 1.490, 0.14], [-0.120, 1.520, 0.188], [-0.200, 1.605, 0.150], [-0.224, 1.500, 0.16]]; P.add(face3(loft(row.map(([z, y, w]) => [V(w, y - 0.09, z), V(w * 0.6, y, z), V(-w * 0.6, y, z), V(-w, y - 0.09, z)]), { round: false })), ['leather', 1.05], by); P.add(face4(box(0.05, 0.11, 0.05, [0, 1.60, 0.24])), 'leather2', by);
  for (const s of [1, -1]) { P.add(laid([round(0.085, s * 50, 0.06), round(0.085, s * 103, 0.066)], 0.15, 0, { taper: false }), ['leather', 0.98], by); const e = round(0.085, s * 103, 0.066).p; P.add(face4(box(0.05, 0.15, 0.13, [e.x + s * 0.01, e.y - 0.10, e.z])), 'wood', by); }
}
function saddle(P) {
  const by = { chest: 0.45, body: 0.55 }, L = (k) => ['leather', k];
  const sk = draped(-0.270, 0.300, (f) => 47 + 9 * Math.sin(f * Math.PI), 0.036, 0.016, 3, 3), m = sk.userData.tops; P.add(sk, (p, q, i) => (i >= m ? ['leather2', 0.8] : ['leather', 0.94]), trunkBy); // the skirts
  // the seat, from the swells in front to the cantle behind: cross-sections from left to right
  const row = [[0.258, 1.500, 0.075, 0.03], [0.222, 1.565, 0.152, 0.075], [0.180, 1.572, 0.158, 0.08], [0.140, 1.518, 0.130, 0.075], [0.020, 1.486, 0.155, 0.080], [-0.110, 1.510, 0.188, 0.095], [-0.170, 1.572, 0.178, 0.125], [-0.205, 1.600, 0.148, 0.140], [-0.224, 1.500, 0.165, 0.07]];
  const seat = loft(row.map(([z, y, w, h]) => [-1, -0.92, -0.55, 0, 0.55, 0.92, 1].map((k) => V(k * w, y - (Math.abs(k) > 0.95 ? h + 0.02 : Math.abs(k) > 0.8 ? h * 0.45 : Math.abs(k) > 0.3 ? 0.012 : 0.02), z)).reverse()), { round: false, start: false }); const t = seat.index.array; P.add(face3(seat), (p, q) => ['leather', p.z > 0.13 ? 1 : q.y > 0.8 ? 1.14 : 1.02], by);
  P.add(loft([0, 1, 2, 3].map((i) => { const [y, r, z] = [[1.540, 0.030, 0.222], [1.580, 0.022, 0.236], [1.612, 0.021, 0.246], [1.624, 0.036, 0.250]][i]; return ring8(V(0, y, z), r, 6); }).concat([ring8(V(0, 1.640, 0.252), 0.036, 6)]), { end: true }), (p, q) => ['leather2', p.y > 1.62 ? 1.35 : 1], by); // the horn
  for (const s of [1, -1]) {
    const fen = [[50, 0.055, 0.115], [62, 0.060, 0.150], [76, 0.066, 0.170], [90, 0.068, 0.150], [103, 0.064, 0.095]].map(([a, up, w]) => { const q = round(0.085, s * a, up); return [q, w]; }), pts = fen.map(([q]) => q); // the leather down to the stirrup
    P.add(laid(pts, fen.map(([, w]) => w), 0, { thick: 0.010 }), (p, q, i) => ['leather', i % 6 < 2 ? 0.98 : 0.6], by);
    const e = pts[4].p, x = e.x + s * 0.012, y = e.y, z = e.z; // the stirrup: a bent wooden hoop with a flat tread
    P.add(pipe([V(x, y + 0.04, z), V(x, y - 0.03, z)], 0.020, 4, { flat: 1, ends: false }), 'leather2', by, { fine: true });
    const hoop = [[0.030, -0.030], [0.058, -0.075], [0.070, -0.150], [0.062, -0.178], [-0.062, -0.178], [-0.070, -0.150], [-0.058, -0.075], [-0.030, -0.030]].map(([a, b]) => V(x, y + b, z + a)); P.add(ribbon(hoop, 0.056, 0.012, V(1, 0, 0), true), 'wood', by);
    const cin = [60, 84, 108, 132, 156, 181].map((a) => round(0.265, s * a, 0.010)); P.add(laid(cin, 0.062, 0, { taper: false, thick: 0.006 }), (p, q, i) => (p.y > 1.02 ? ['leather2', 1] : ['rope', [1, 0.9][Math.floor(i / 6) % 2]]), trunkBy); // the cinch
    P.add(pipe(circle(round(0.265, s * 84, 0.020), 0.034, 6), 0.0065, 3, { ends: false }), 'brass', by, { fine: true });
    for (const z0 of [0.215, -0.170]) { const q = round(z0, s * 30, 0.050); P.add(new THREE.CylinderGeometry(0.017, 0.022, 0.009, 6, 1, true).applyMatrix4(facingFrame(q)), 'brass', by, { fine: true }); const st = [0, 1].map((i) => round(z0 - 0.036 * i, s * (30 + i * 17), 0.050 + 0.010 * i)); P.add(laid(st, 0.012, 0, { taper: false }), 'leather2', by, { fine: true }); } // the strings
  }
}
const ring8 = (c, r, n) => Array.from({ length: n }, (_, j) => { const t = (j / n) * TAU; return V(c.x + Math.sin(t) * r, c.y, c.z + Math.cos(t) * r); });
const facingFrame = (q) => new THREE.Matrix4().compose(q.p, new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), q.n), V(1, 1, 1));
const circle = (q, r, n) => { const x = V(0, 1, 0).cross(q.n).normalize(), y = q.n.clone().cross(x); return Array.from({ length: n + 1 }, (_, j) => { const t = (j / n) * TAU; return q.p.clone().addScaledVector(x, Math.cos(t) * r).addScaledVector(y, Math.sin(t) * r); }); };
/** Turns every triangle of an open shell to look away from the horse's middle. */
function face3(g) { const t = g.index.array, p = g.attributes.position, a = V(), b = V(), c = V(); for (let i = 0; i < t.length; i += 3) { a.fromBufferAttribute(p, t[i]); b.fromBufferAttribute(p, t[i + 1]); c.fromBufferAttribute(p, t[i + 2]); const m = a.clone().add(b).add(c).divideScalar(3).sub(V(0, 1.28, 0.02)); if (b.sub(a).cross(c.sub(a)).dot(m) < 0) [t[i], t[i + 1]] = [t[i + 1], t[i]]; } return g; }
/** A flat band bent along places; wide goes along `across`. */
function ribbon(line, wide, thick, across, closed = false) {
  const pts = closed ? [...line, line[0]] : line, c = V(); line.forEach((p) => c.add(p)); c.divideScalar(line.length); const rings = pts.map((p) => { const o = p.clone().sub(c).normalize(), s = across.clone().multiplyScalar(wide / 2); return [p.clone().add(s), p.clone().sub(s), p.clone().sub(s).addScaledVector(o, thick), p.clone().add(s).addScaledVector(o, thick)]; }); const g = loft(rings, {}), t = g.index.array, q = g.attributes.position, a = V(), b = V(), d = V(); // turned to look outwards
  for (let i = 0; i < t.length; i += 3) { a.fromBufferAttribute(q, t[i]); b.fromBufferAttribute(q, t[i + 1]); d.fromBufferAttribute(q, t[i + 2]); const seg = Math.floor(i / 24), m = rings[seg].concat(rings[seg + 1]).reduce((s, p) => s.add(p), V()).divideScalar(8), mid = a.clone().add(b).add(d).divideScalar(3).sub(m); if (b.sub(a).cross(d.sub(a)).dot(mid) < 0) [t[i], t[i + 1]] = [t[i + 1], t[i]]; } return g;
}

/** A strap round the head: places in the head's own ways [across, u, v], laid on the skin from outside. */
const strap = (P, list, wide, slot, up = 0.006) => { const q = list.map(([x, u, v, fu = u, fv = v]) => { const [y, z] = fromHead(u, v), [y0, z0] = fromHead(fu, fv); return onto(V(x, y, z), V(0, y0, z0), up); }); P.add(laid(q, wide, 0, { taper: false, thick: 0.005 }), slot, { head: 1 }); };
function halter(P, { bridle = false } = {}) {
  const lea = bridle ? 'leather2' : 'rope';
  for (const s of [1, -1]) {
    strap(P, [[0, 0.340, 0.5, 0.340, -0.06], [s * 0.4, 0.342, 0.30, 0.342, -0.06], [s * 0.5, 0.345, -0.08], [s * 0.35, 0.350, -0.42, 0.348, -0.08], [0, 0.352, -0.5, 0.350, -0.08]], 0.026, lea); // round the nose
    strap(P, [[s * 0.5, 0.345, -0.066], [s * 0.5, 0.235, -0.074], [s * 0.5, 0.130, -0.076], [s * 0.5, 0.045, -0.020], [s * 0.3, 0.018, 0.25, 0.020, -0.03], [0, 0.012, 0.5, 0.014, 0]], 0.022, lea); // up the cheek, behind the ears
    strap(P, [[s * 0.5, 0.045, -0.026], [s * 0.5, 0.100, 0.018], [s * 0.35, 0.120, 0.32, 0.120, 0], [0, 0.122, 0.5, 0.122, 0]], 0.022, lea); // the brow
    strap(P, [[s * 0.5, 0.062, -0.050], [s * 0.5, 0.100, -0.120], [s * 0.5, 0.150, -0.180]], 0.016, lea); // towards the throat
    const c = headAt(s, 0.345, -0.066, 0.011); P.add(pipe(circle(c, 0.018, 6), 0.0045, 3, { ends: false }), 'brass', { head: 1 }, { fine: true });
    if (bridle) { strap(P, [[s * 0.5, 0.345, -0.066], [s * 0.5, 0.420, -0.072], [s * 0.5, 0.475, -0.072]], 0.018, lea); const b = headAt(s, 0.478, -0.072, 0.010); P.add(pipe([0, 1].map((i) => b.p.clone().add(V(s * 0.003, ...sub2(fromHead(0.476 + 0.022 * i, -0.055 - 0.060 * i), fromHead(0.478, -0.072))))), 0.0065, 4), 'iron', { head: 1 }, { fine: true }); }
  }
}
const sub2 = (a, b) => [a[0] - b[0], a[1] - b[1]];
/** Where the rein or the rope leaves him, as built, on the head bone. */
export const TIE = (() => { const [y, z] = fromHead(0.355, -0.165); return [0, y, z]; })();
function bedroll(P) {
  const by = { body: 0.6, hips: 0.4 }, y = 1.560, z = -0.300, line = [-0.33, -0.31, 0, 0.31, 0.33].map((x) => V(x, y - Math.abs(x) * 0.16, z)); P.add(pipe(line, [0.066, 0.078, 0.083, 0.078, 0.066], 8), (p, q) => (Math.abs(q.x) > 0.85 ? ['canvas', 0.8] : ['canvas', 1]), by);
  for (const x of [-0.17, 0.17]) P.add(pipe(circleX(V(x, y - 0.026, z), 0.086, 7), 0.009, 3, { ends: false }), 'leather2', by, { fine: true });
}
const circleX = (c, r, n) => Array.from({ length: n + 1 }, (_, j) => { const t = (j / n) * TAU; return V(c.x, c.y + Math.cos(t) * r, c.z + Math.sin(t) * r); });
function bags(P) {
  const by = { hips: 0.7, body: 0.3 }; P.add(draped(-0.440, -0.280, 40, 0.026, 0.012, 1, 3), ['leather2', 1], trunkBy);
  for (const s of [1, -1]) {
    const q = round(-0.370, s * 57, 0.045), m = q.n, dn = V(0, -1, 0).addScaledVector(m, m.y).normalize(), al = V(0, 0, 1), c = (a, b, d) => q.p.clone().addScaledVector(al, a).addScaledVector(dn, b).addScaledVector(m, d), rings = [[-0.085, 0.030, 0.086], [-0.045, 0.044, 0.105], [0.090, 0.050, 0.112], [0.135, 0.034, 0.096]].map(([b, d, w]) => [c(-w, b, -0.03), c(-w * 0.9, b, d), c(w * 0.9, b, d), c(w, b, -0.03)]);
    P.add(face4(loft(rings, { start: true, end: true })), ['leather', 0.9], by); P.add(face4(loft([[-0.092, 0.038, 0.100], [-0.050, 0.055, 0.112], [0.020, 0.060, 0.104], [0.052, 0.056, 0.060]].map(([b, d, w]) => [c(-w, b, d - 0.012), c(-w, b, d), c(w, b, d), c(w, b, d - 0.012)]), { start: true, end: true })), ['leather', 1.12], by); // the flap
    P.add(face4(box(0.03, 0.03, 0.008).applyMatrix4(new THREE.Matrix4().makeBasis(al, dn, m).setPosition(c(0, 0.050, 0.064)))), 'brass', by, { fine: true });
  }
}
function face4(g) { g = g.index ? g : mergeIndex(g); const t = g.index.array, p = g.attributes.position, m = V(), a = V(), b = V(), c = V(); for (let i = 0; i < p.count; i++) m.add(a.fromBufferAttribute(p, i)); m.divideScalar(p.count); for (let i = 0; i < t.length; i += 3) { a.fromBufferAttribute(p, t[i]); b.fromBufferAttribute(p, t[i + 1]); c.fromBufferAttribute(p, t[i + 2]); const o = a.clone().add(b).add(c).divideScalar(3).sub(m); if (b.sub(a).cross(c.sub(a)).dot(o) < 0) [t[i], t[i + 1]] = [t[i + 1], t[i]]; } return g; }
const mergeIndex = (g) => { g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i)); return g; };
function rifle(P) { // in its scabbard on his right, the butt up behind the rider's leg
  const by = { body: 0.6, chest: 0.4 }, a = V(-0.335, 1.235, -0.250), b = V(-0.350, 0.860, 0.330), d = b.clone().sub(a).normalize(), at = (t) => a.clone().addScaledVector(d, t), L = a.distanceTo(b);
  P.add(pipe([at(0), at(0.03), at(L * 0.5), at(L)], [0.048, 0.056, 0.044, 0.026], 6, { flat: 0.5, up: V(1, 0, 0) }), (p) => ['leather', 0.96], by); const st = [at(-0.02), at(-0.07), at(-0.13), at(-0.22), at(-0.31)].map((p, i) => p.add(V(0, [0, -0.004, -0.014, -0.040, -0.066][i], [0, 0, 0, 0, 0][i])));
  P.add(pipe(st, [0.024, 0.021, 0.024, 0.036, 0.044], 6, { flat: 0.55, up: V(1, 0, 0) }), 'wood', by); P.add(pipe([at(-0.02), at(0.05)], 0.027, 6, { flat: 0.6, up: V(1, 0, 0) }), 'iron', by);
}
function lariat(P) { // a coil of rope by the horn, on his right
  const by = { chest: 0.7, body: 0.3 }, q = round(0.225, -54, 0.082); for (let k = 0; k < 2; k++) { const r = 0.125 + 0.014 * k, up = V(0, 1, 0).addScaledVector(q.n, -q.n.y).normalize(), al = up.clone().cross(q.n); P.add(pipe(Array.from({ length: 11 }, (_, j) => { const t = (j / 10) * TAU; return q.p.clone().addScaledVector(al, Math.sin(t) * r * 0.86).addScaledVector(up, Math.cos(t) * r - 0.09 - 0.01 * k).addScaledVector(q.n, 0.012 * k + 0.006 * Math.sin(t * 2 + k)); }), 0.012, 4, { ends: false }), ['rope', [1, 0.86, 1.1][k]], by, k ? { fine: true } : {}); }
}
function canteen(P) { const by = { chest: 0.6, body: 0.4 }, q = round(0.215, 60, 0.075); P.add(new THREE.CylinderGeometry(0.088, 0.088, 0.060, 12).applyMatrix4(facingFrame(q)), (p, n) => (n.dot(q.n) > 0.8 ? ['canvas', 0.92] : ['leather2', 1]), by); P.add(new THREE.CylinderGeometry(0.012, 0.014, 0.036, 6).translate(0, 0, 0).applyMatrix4(new THREE.Matrix4().makeTranslation(q.p.x, q.p.y + 0.095, q.p.z)), 'iron', by, { fine: true }); }

/** Every piece, near and far: { name: { near, far } }. thin: work/horse/thin.json. */
export function cutHorse(thin) {
  const out = {}, piece = (n, near, far = null) => { const P = new Part(), F = new Part(); near(P); if (far) far(F); out[n] = { near: P.build(), far: far ? F.build() : P.plain() }; };
  piece('horse', (P) => { hide(P, thin.near); hooves(P); face(P); strokes(P); }, (P) => { hide(P, thin.far); hooves(P, 4); for (const s of [1, -1]) ear(P, s); });
  for (const [n, o] of Object.entries({ mane: {}, 'mane-left': { side: 1, long: 0.22 }, 'mane-long': { long: 0.36 }, 'mane-roached': { long: 0.06 } })) piece(n, (P) => mane(P, o), (P) => maneFar(P, o));
  piece('tail', tail); piece('blanket', blanket, (P) => P.add(draped(-0.345, 0.385, 66, 0.024, 0.016, 2, 2), 'cloth', trunkBy)); piece('saddle', saddle, saddleFar); piece('bridle', (P) => halter(P, { bridle: true }), () => {}); piece('halter', (P) => halter(P), () => {});
  piece('bedroll', bedroll); piece('bags', bags); piece('rifle', rifle); piece('lariat', lariat, () => {}); piece('canteen', canteen, () => {}); return out;
}
