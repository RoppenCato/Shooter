// The dead under All Souls: skulls, those who lie in their shrouds, and coffins. Wade, GD says where each lies (src/data/souls.js: a trim piece with "lies"); here is how it looks.
//   const dead = makeDead({ dress })                      dress(material, uniform): the game's fill light (skyLit)
//   const them = dead.build(level, plans, { sky })        null where none lie.   them.group   them.update(eye)   them.dispose()
//   a piece: { lies: 'skull' | 'dead' | 'coffin' | 'lid' | 'spade' | 'heap', x, y, z, turn, tint, loose, lid, size, wide, seed }   turn 0: a skull looks to +z; the head of one who lies there, and of a coffin, is at -z
// Each kind is drawn as instances, by squares of ten metres, with a simple shape far off. Nothing here stops a man or a ball: the boxes are his.
// It belongs to none of Robin's three looks only.   Virgil, AD, 2026-12-29.
import * as THREE from 'three';
const { sin, cos, PI, abs, min, max, floor, hypot, sign, round } = Math, TAU = PI * 2;
const some = (a, b = 0) => { const s = sin(a * 127.1 + b * 311.7 + 7.3) * 43758.5453; return s - floor(s); }, lerp = (a, b, t) => a + (b - a) * t, step = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const rgb = (h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; }, mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t)), dim = (a, k) => a.map((v) => v * k);
const BONE = rgb('#e2cfa4'), TAN = rgb('#b08a58'), DEEP = rgb('#6f4f35'), HOLE = rgb('#1b1318'), CLOTH = rgb('#cfc3a6'), FOLD = rgb('#7f6f60'), CORD = rgb('#7a5a38'), WOOD = rgb('#716c60'), GAP = rgb('#23181a'), IRON = rgb('#3d4144'), LINEN = rgb('#b9a98c');

/** A small mesh: corners, one normal to a face or one to a corner, one colour to a corner. */
class Clay {
  constructor() { this.pos = []; this.nor = []; this.col = []; this.at = [new THREE.Matrix4()]; }
  push(x, y, z, rx = 0, ry = 0, rz = 0, k = 1) { const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(k, k, k)); this.at.push(this.at.at(-1).clone().multiply(m)); }
  pop() { this.at.pop(); }
  tri(a, b, c, t, n = null) {
    const M = this.at.at(-1), P = [a, b, c].map((p) => new THREE.Vector3(...p).applyMatrix4(M)), F = new THREE.Vector3().crossVectors(P[1].clone().sub(P[0]), P[2].clone().sub(P[0])); if (F.lengthSq() < 1e-14) return; F.normalize();
    for (let i = 0; i < 3; i++) { const q = n ? new THREE.Vector3(...n[i]).transformDirection(M).multiplyScalar(0.62).addScaledVector(F, 0.38).normalize() : F, c0 = Array.isArray(t[0]) ? t[i] : t; this.pos.push(P[i].x, P[i].y, P[i].z); this.nor.push(q.x, q.y, q.z); this.col.push(...c0); }
  }
  quad(a, b, c, d, t, n = null) { const many = Array.isArray(t[0]); this.tri(a, b, c, many ? [t[0], t[1], t[2]] : t, n && [n[0], n[1], n[2]]); this.tri(a, c, d, many ? [t[0], t[2], t[3]] : t, n && [n[0], n[2], n[3]]); }
  /** A bone or a stick from p to q, thicker at its ends where knob is given. */
  rod(p, q, r0, r1, n, t, knob = 0) {
    const A = new THREE.Vector3(...p), B = new THREE.Vector3(...q), D = B.clone().sub(A).normalize(), U = new THREE.Vector3(abs(D.y) > 0.9 ? 1 : 0, abs(D.y) > 0.9 ? 0 : 1, 0).cross(D).normalize(), V = D.clone().cross(U), ring = (o, r) => Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU; return A.clone().lerp(B, o).addScaledVector(U, cos(a) * r).addScaledVector(V, sin(a) * r).toArray(); });
    const rows = knob ? [[0, r0 * knob], [0.13, r0], [0.87, r1], [1, r1 * knob]] : [[0, r0], [1, r1]], R = rows.map(([o, r]) => ring(o, r)); for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < n; i++) { const e = (i + 1) % n; this.quad(R[j][i], R[j][e], R[j + 1][e], R[j + 1][i], t); }
    if (knob) for (const [r, back] of [[R[0], true], [R.at(-1), false]]) for (let i = 1; i < n - 1; i++) back ? this.tri(r[0], r[i + 1], r[i], t) : this.tri(r[0], r[i], r[i + 1], t);
  }
  box(x0, y0, z0, x1, y1, z1, t, foot = 1) { const c = (y) => dim(t, y ? 1 : foot), a = c(1), b = c(0); this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [b, b, a, a]); this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [b, b, a, a]); this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], a); this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [b, b, a, a]); this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [b, b, a, a]); }
  shape() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3)); g.computeBoundingSphere(); return g; }
}

// ---- A skull, looking to +z, a little larger than life so that it reads at five metres.  [height, half its width, how far to the front, to the back]
const HEAD = [[0.0, 0.040, 0.078, 0.030], [0.034, 0.047, 0.094, 0.052], [0.062, 0.081, 0.086, 0.082], [0.094, 0.075, 0.081, 0.106], [0.124, 0.078, 0.100, 0.118], [0.158, 0.079, 0.090, 0.116], [0.190, 0.063, 0.060, 0.090], [0.207, 0.034, 0.022, 0.050]];
/** The point of the skin at angle a (0: the front) and height y. */
function skin(a, y, out = 0) {
  let j = 0; while (j < HEAD.length - 2 && y > HEAD[j + 1][0]) j++; const A = HEAD[j], B = HEAD[j + 1], t = min(1, max(0, (y - A[0]) / (B[0] - A[0]))), [w, f, b] = [1, 2, 3].map((k) => lerp(A[k], B[k], t)), s = sin(a), c = cos(a), n = 2.35, k = (abs(s) ** n + abs(c) ** n) ** (-1 / n), l = c > 0 ? f : b;
  return [s * k * (w + out), y, c * k * (l + out)];
}
function skull(m, v = 0, far = false) {
  const n = far ? 8 : 16, rows = far ? [0, 0.062, 0.124, 0.18, 0.208] : HEAD.map((r) => r[0]), P = rows.map((y) => Array.from({ length: n }, (_, i) => skin(((i + 0.5) / n) * TAU, y))), mid = [0, 0.1, -0.012];
  const tone = (a, y) => { const front = max(0, cos(a)); let t = mix(DEEP, TAN, step(-0.01, 0.05, y)); t = mix(t, BONE, step(0.03, 0.135, y)); if (y > 0.05 && y < 0.09 && abs(sin(a)) > 0.75) t = mix(t, DEEP, 0.38); if (y < 0.05 && front > 0.5) t = mix(t, BONE, 0.45); return dim(t, 0.92 + 0.13 * some(round(a * 9), round(y * 200) + v)); };
  const out = (p) => { const q = [p[0] - mid[0], (p[1] - mid[1]) * 0.9, p[2] - mid[2]], l = hypot(...q); return q.map((x) => x / l); };
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < n; i++) { const e = (i + 1) % n, a0 = ((i + 0.5) / n) * TAU, a1 = ((i + 1.5) / n) * TAU, q = [P[j][i], P[j][e], P[j + 1][e], P[j + 1][i]]; m.quad(...q, [tone(a0, rows[j]), tone(a1, rows[j]), tone(a1, rows[j + 1]), tone(a0, rows[j + 1])], q.map(out)); }
  const top = P.at(-1), apex = [0, 0.213, -0.012]; for (let i = 0; i < n; i++) m.tri(top[i], top[(i + 1) % n], apex, BONE, [out(top[i]), out(top[(i + 1) % n]), [0, 1, 0]]);
  // a patch on the skin: corners [angle, height], the middle first; it follows the skin's own facets closely enough at this lift
  const patch = (list, t, lift, middle) => { const c = skin(middle[0], middle[1], lift), Q = list.map(([a, y]) => skin(a, y, lift)); for (let i = 0; i < Q.length; i++) m.tri(c, Q[i], Q[(i + 1) % Q.length], t, [c, Q[i], Q[(i + 1) % Q.length]].map(out)); };
  const ring = (a, y, w, h, k, lean = 0) => Array.from({ length: k }, (_, i) => { const q = (i / k) * TAU, x = cos(q), z = sin(q), s = sign(a); return [a + x * w + z * lean * s, y + z * h * (z > 0 ? 0.86 : 1.06) - x * s * h * 0.26]; });
  if (far) { for (const s of [-1, 1]) patch(ring(s * 0.46, 0.094, 0.32, 0.028, 6), HOLE, 0.016, [s * 0.46, 0.094]); patch([[-0.12, 0.048], [0.12, 0.048], [0, 0.08]], HOLE, 0.012, [0, 0.058]); return; }
  for (const s of [-1, 1]) { patch(ring(s * 0.46, 0.095, 0.365, 0.031, 9, 0.05), DEEP, 0.0035, [s * 0.46, 0.095]); patch(ring(s * 0.46, 0.094, 0.29, 0.0245, 9, 0.05), HOLE, 0.0055, [s * 0.46, 0.094]); // the sockets: a brown rim, and nothing
    patch([[s * 1.30, 0.040], [s * 1.62, 0.052], [s * 1.55, 0.062], [s * 1.12, 0.056]].slice()[s > 0 ? 'slice' : 'reverse'](), HOLE, 0.003, [s * 1.4, 0.052]); } // under the cheekbone
  patch([[-0.15, 0.047], [0, 0.052], [0.15, 0.047], [0.09, 0.066], [0, 0.083], [-0.09, 0.066]], HOLE, 0.0045, [0, 0.060]); // the nose
  const TEETH = 7; for (let i = 0; i < TEETH; i++) { if (v === 2 && (i === 1 || i === 2 || i === 5)) continue; const a = (i - (TEETH - 1) / 2) * 0.17, w = 0.064, y1 = 0.023, y0 = -0.007 + 0.004 * some(i, v); patch([[a - w, y0], [a + w, y0], [a + w, y1], [a - w, y1]], dim(BONE, 0.95 + 0.12 * some(i, v + 4)), 0.004, [a, 0.009]); }
  patch([[-0.62, -0.004], [0.62, -0.004], [0.62, 0.024], [-0.62, 0.024]], DEEP, 0.0012, [0, 0.01]); // the dark between them
  if (v === 1) { const C = [[0.30, 0.200], [0.42, 0.176], [0.24, 0.158], [0.40, 0.136]]; for (let i = 0; i < C.length - 1; i++) { const [a, y] = C[i], [b, z] = C[i + 1], w = 0.028 * (1 - i * 0.25); patch([[b - w * 0.6, z], [b + w * 0.6, z], [a + w, y], [a - w, y]], HOLE, 0.004, [(a + b) / 2, (y + z) / 2]); } } // cracked by a blow
  if (v === 0) { const J = (a, y, o = 0) => { const s = sin(a), c = cos(a); return [s * (0.056 - o), y, c > 0 ? 0.012 + c * (0.076 - o) : 0.012]; }, N = 8, at = (i) => lerp(-PI / 2, PI / 2, i / N); for (let i = 0; i < N; i++) { const a = at(i), b = at(i + 1), h = (q) => -0.004 - 0.010 * cos(q), f = (q) => -0.030 - 0.010 * cos(q) ** 2; m.quad(J(a, f(a)), J(b, f(b)), J(b, h(b)), J(a, h(a)), [DEEP, DEEP, TAN, TAN]); m.quad(J(a, h(a)), J(b, h(b)), J(b, h(b), 0.014), J(a, h(a), 0.014), BONE); } // the jaw, still with him
    for (const s of [-1, 1]) m.quad(...(s > 0 ? [[0.056, -0.034, 0.016], [0.056, -0.030, -0.014], [0.062, 0.046, -0.018], [0.060, 0.046, 0.010]] : [[-0.056, -0.030, -0.014], [-0.056, -0.034, 0.016], [-0.060, 0.046, 0.010], [-0.062, 0.046, -0.018]]), [DEEP, DEEP, TAN, TAN]); }
}

// ---- One who lies there, his head to -z: the bones are one shape, the shroud another, so that the shroud has its own colour.  v: how much is left of the cloth
const LONG = (z) => { const k = [[-0.52, 0.02], [-0.44, 0.150], [-0.26, 0.172], [-0.05, 0.128], [0.14, 0.120], [0.36, 0.135], [0.52, 0.112], [0.76, 0.092], [0.92, 0.118], [0.97, 0.03]]; let j = 0; while (j < k.length - 2 && z > k[j + 1][0]) j++; return lerp(k[j][1], k[j + 1][1], step(k[j][0], k[j + 1][0], z)); }; // how high the cloth lies on him
function shroud(m, v, far = false) {
  const from = v === 0 ? -0.50 : v === 1 ? -0.08 : 0.06, to = v === 2 ? 0.66 : 0.95, nz = far ? 4 : 13, nx = far ? 4 : 9, w = (z) => 0.215 - 0.06 * step(0.3, 0.95, z) + 0.02 * sin(z * 9 + v);
  const P = (i, j) => { const u = (i / nx) * 2 - 1; let z = lerp(from, to, j / nz); if (!far && (j === 0 || j === nz) && v) z += (some(i, v + j) - 0.5) * 0.13; const legs = z > 0.12 ? 0.022 * step(0.12, 0.3, z) * (1 - step(0, 0.35, abs(u))) : 0, h = LONG(z) * (1 - abs(u) ** 2.6) ** 0.62 - legs + (far ? 0 : 0.011 * sin(z * 34 + u * 5 + v * 2) * (1 - abs(u)) + 0.009 * (some(i + 3, j + v) - 0.5)); return [u * w(z) + (abs(u) > 0.99 ? 0.02 * some(j, i) * sign(u) : 0), max(0.004, h + 0.006), z]; };
  const t = (i, j) => { const u = abs((i / nx) * 2 - 1); return dim(mix(CLOTH, FOLD, 0.75 * u ** 2 + 0.35 * (0.5 + 0.5 * sin(P(i, j)[2] * 34 + ((i / nx) * 2 - 1) * 5 + v * 2 + PI)) * (far ? 0 : 1)), 0.86 + 0.26 * some(i * 3 + v, j)); };
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { m.quad(P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), P(i, j), [t(i, j + 1), t(i + 1, j + 1), t(i + 1, j), t(i, j)]); }
  if (v === 0 && !far) for (const z of [-0.30, 0.02, 0.40, 0.72]) { const n = 7, Q = (i, o) => { const u = (i / n) * 2 - 1; return [u * (w(z) + 0.004), max(0.004, LONG(z) * (1 - abs(u) ** 2.6) ** 0.62 + 0.017), z + o]; }; for (let i = 0; i < n; i++) m.quad(Q(i, 0.016), Q(i + 1, 0.016), Q(i + 1, -0.016), Q(i, -0.016), dim(CORD, 0.8 + 0.4 * some(i, z))); } // tied with cord
}
function bones(m, v, far = false) {
  m.push(0, 0.085, -0.60, -PI / 2 + 0.42, 0, 0); m.push(0, -0.10, -0.02, 0, (v - 1) * 0.55, 0, 0.94); skull(m, v, far); m.pop(); m.pop(); const B = (k) => dim(mix(BONE, TAN, 0.35), 0.9 + 0.2 * some(k, v)); if (far) { if (v) m.box(-0.13, 0.02, -0.40, 0.13, 0.13, -0.04, mix(TAN, DEEP, 0.5)); return; }
  if (v) { // ribs, the breastbone, the back, the shoulders and arms
    m.rod([0, 0.03, -0.46], [0, 0.03, 0.10], 0.022, 0.022, 4, mix(TAN, DEEP, 0.4)); m.rod([0, 0.155, -0.36], [0, 0.140, -0.14], 0.016, 0.012, 4, B(1));
    for (let i = 0; i < 6; i++) { const z = -0.375 + i * 0.056, r = 0.108 + 0.026 * sin(((i + 1) / 7) * PI), hi = 0.150 - i * 0.004, gone = (s) => some(i * 5 + s, v + 2) > 0.86; for (const s of [-1, 1]) { if (gone(s)) continue; const Q = [[s * 0.012, hi, z + 0.02], [s * r * 0.72, hi * 0.90, z + 0.022], [s * r, hi * 0.5, z + 0.004], [s * r * 0.62, 0.022, z - 0.02]]; for (let k = 0; k < 3; k++) m.rod(Q[k], Q[k + 1], 0.0095, 0.009, 4, dim(B(i + k), k === 2 ? 0.7 : 1)); } }
    for (const s of [-1, 1]) { m.rod([s * 0.02, 0.150, -0.385], [s * 0.165, 0.130, -0.42], 0.011, 0.012, 4, B(2)); m.rod([s * 0.180, 0.105, -0.41], [s * 0.205, 0.050, -0.12], 0.014, 0.013, 5, B(3 + s), 1.6); }
    const over = v === 1 ? 1 : 0.2; for (const s of [-1, 1]) { const y = 0.170 + 0.02 * s, hand = over === 1 ? [-s * 0.05, y, -0.20 + 0.03 * s] : [s * 0.13, 0.135, 0.09]; m.rod([s * 0.205, 0.055, -0.11], hand, 0.011, 0.009, 4, B(6 + s), 1.5); m.rod([s * 0.195, 0.045, -0.095], [hand[0], hand[1] - 0.014, hand[2] + 0.022], 0.008, 0.007, 4, B(8 + s)); for (let f = 0; f < 4; f++) { const d = over === 1 ? [-s * 0.075, -0.012, (f - 1.5) * 0.017] : [(f - 1.5) * 0.016, -0.012, 0.085]; m.rod(hand, [hand[0] + d[0], hand[1] + d[1], hand[2] + d[2]], 0.006, 0.004, 3, B(f)); } }
  }
  if (v === 2) for (const s of [-1, 1]) { m.rod([s * 0.075, 0.06, 0.60], [s * 0.07, 0.034, 0.93], 0.017, 0.013, 5, B(10 + s), 1.7); m.rod([s * 0.098, 0.05, 0.62], [s * 0.092, 0.028, 0.92], 0.008, 0.007, 3, B(12 + s)); m.box(s * 0.07 - 0.028, 0, 0.92, s * 0.07 + 0.028, 0.085, 0.965, B(13 + s), 0.7); for (let f = 0; f < 4; f++) m.rod([s * 0.07 + (f - 1.5) * 0.013, 0.07, 0.955], [s * 0.075 + (f - 1.5) * 0.02, 0.115 + 0.012 * some(f, s), 0.985], 0.007, 0.005, 3, B(f)); }
}

// ---- A coffin of boards, its head to -z, two metres long and as high as a knee. In Wade, GD's box: 0.72 wide, 2.0 long, 0.46 high
const SIDES = [[0.205, -1.0], [0.355, -0.50], [0.215, 1.0]], HIGH = 0.46;
function coffin(m, lid = true, far = false, alone = false) {
  const R = [...SIDES, ...[...SIDES].reverse().map(([x, z]) => [-x, z])], y1 = HIGH - 0.05, n = R.length, seen = (x) => dim(WOOD, 0.84 + 0.3 * some(x * 3, 5)), cut = (k) => R.map(([x, z]) => [x * k - (k < 1 ? 0 : 0), z - sign(z) * (1 - k) * 0.35]);
  if (!alone) for (let i = 0; i < n; i++) { const a = R[i], b = R[(i + 1) % n], rows = far ? [[0, y1]] : [[0, 0.198], [0.206, y1]]; for (const [k, [lo, hi]] of rows.entries()) { const t = seen(i * 2 + k); m.quad([b[0], lo, b[1]], [a[0], lo, a[1]], [a[0], hi, a[1]], [b[0], hi, b[1]], [dim(t, k ? 0.86 : 0.55), dim(t, k ? 0.86 : 0.55), t, t]); } if (!far) m.quad([b[0], 0.198, b[1]], [a[0], 0.198, a[1]], [a[0], 0.206, a[1]], [b[0], 0.206, b[1]], GAP); }
  if (lid) {
    const L = R.map(([x, z]) => [x + sign(x) * 0.026, z + (abs(z) > 0.9 ? sign(z) * 0.026 : 0)]), I = R.map(([x, z]) => [x - sign(x) * 0.035, z - (abs(z) > 0.9 ? sign(z) * 0.035 : 0)]), t = dim(WOOD, 1.1);
    for (let i = 0; i < n; i++) { const e = (i + 1) % n; m.quad([L[e][0], y1, L[e][1]], [L[i][0], y1, L[i][1]], [L[i][0], y1 + 0.024, L[i][1]], [L[e][0], y1 + 0.024, L[e][1]], dim(t, 0.82)); m.quad([L[e][0], y1 + 0.024, L[e][1]], [L[i][0], y1 + 0.024, L[i][1]], [I[i][0], HIGH, I[i][1]], [I[e][0], HIGH, I[e][1]], dim(t, 1.04)); }
    // the lid's own boards, along it
    const half = (z) => { const [a, b, c] = SIDES; return (z < b[1] ? lerp(a[0], b[0], (z - a[1]) / (b[1] - a[1])) : lerp(b[0], c[0], (z - b[1]) / (c[1] - b[1]))) - 0.035; }, Z = [-0.965, -0.5, 0.965], cols = far ? [[-1, 1]] : [[-1, -0.32], [-0.30, 0.34], [0.36, 1]]; for (const [k, [u, w]] of cols.entries()) for (let j = 0; j < 2; j++) { const q = seen(k + 20); m.quad([half(Z[j + 1]) * u, HIGH, Z[j + 1]], [half(Z[j + 1]) * w, HIGH, Z[j + 1]], [half(Z[j]) * w, HIGH, Z[j]], [half(Z[j]) * u, HIGH, Z[j]], [dim(q, 1.06), dim(q, 0.98), dim(q, 1.12), dim(q, 1.02)]); }
    if (!far) { for (const u of [-0.31, 0.35]) for (let j = 0; j < 2; j++) m.quad([half(Z[j + 1]) * u - 0.005, HIGH + 0.0015, Z[j + 1]], [half(Z[j + 1]) * u + 0.005, HIGH + 0.0015, Z[j + 1]], [half(Z[j]) * u + 0.005, HIGH + 0.0015, Z[j]], [half(Z[j]) * u - 0.005, HIGH + 0.0015, Z[j]], GAP);
      const T = mix(IRON, BONE, 0.22), y = HIGH + 0.003; m.box(-0.024, HIGH, -0.72, 0.024, y + 0.008, -0.10, T); m.box(-0.135, HIGH, -0.57, 0.135, y + 0.007, -0.52, dim(T, 0.94)); for (const [x, z] of [[-0.16, -0.94], [0.16, -0.94], [-0.29, -0.5], [0.29, -0.5], [-0.235, 0.2], [0.235, 0.2], [-0.15, 0.93], [0.15, 0.93]]) m.box(x - 0.011, HIGH, z - 0.011, x + 0.011, HIGH + 0.006, z + 0.011, IRON); }
  } else {
    const J = cut(0.93), t = dim(WOOD, 0.6); for (let i = 0; i < n; i++) { const e = (i + 1) % n; m.quad([R[e][0], y1, R[e][1]], [R[i][0], y1, R[i][1]], [J[i][0], y1, J[i][1]], [J[e][0], y1, J[e][1]], dim(WOOD, 1.3)); m.quad([J[i][0], 0.05, J[i][1]], [J[e][0], 0.05, J[e][1]], [J[e][0], y1, J[e][1]], [J[i][0], y1, J[i][1]], [dim(LINEN, 0.35), dim(LINEN, 0.35), dim(LINEN, 0.85), dim(LINEN, 0.85)]); }
    for (let i = 1; i < n - 1; i++) m.tri([J[0][0], 0.05, J[0][1]], [J[i + 1][0], 0.05, J[i + 1][1]], [J[i][0], 0.05, J[i][1]], dim(LINEN, 0.4)); void t;
    if (!far) { m.push(0, 0.05, -0.76); m.box(-0.17, 0, -0.10, 0.17, 0.07, 0.10, dim(LINEN, 0.8), 0.6); m.pop(); }
  }
  if (!far && !alone) for (const s of [-1, 1]) for (const z of [-0.25, 0.25, 0.68]) { const x = lerp(SIDES[1][0], SIDES[2][0], (z + 0.5) / 1.5), a = [s * (x + 0.002), 0.30, z - 0.075], b = [s * (x + 0.002), 0.30, z + 0.075], c = [s * (x + 0.032), 0.252, z + 0.06], d = [s * (x + 0.032), 0.252, z - 0.06]; for (const [p, q] of [[a, d], [d, c], [c, b]]) m.rod(p, q, 0.0085, 0.0085, 4, IRON); }
}

/** A long bone, lying along x. */
function limb(m, v, far) { const t = mix(BONE, TAN, 0.3); m.rod([-0.2, 0.02, 0], [0.2, 0.024, 0], 0.015, 0.014, far ? 3 : 5, t, far ? 0 : 1.7); if (!far) { m.rod([-0.205, 0.024, 0.004], [-0.225, 0.034, 0.038], 0.017, 0.02, 5, BONE); m.rod([0.2, 0.022, -0.016], [0.214, 0.022, 0.02], 0.02, 0.02, 5, BONE); } }
/** What a heap lies on: earth and splinters, dark, one metre wide and one high. */
function mound(m, v, far) { const n = far ? 5 : 9, k = far ? 2 : 4, P = (i, j) => { const u = (i / n) * 2 - 1, w = j / k; return [u * 0.5, max(0, (1 - abs(u) ** 1.5) * (1 - w) ** 0.8 * (0.86 + 0.2 * some(i, j))), -0.3 + w * 0.62]; }; for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) m.quad(P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), P(i, j), dim(DEEP, 0.26 + 0.2 * some(i, j + 3))); }
/** A heap against a wall as single skulls and bones: it looks to +z, each row a little farther back than the one under it. */
function heapOf(p) {
  const out = [], s = p.seed ?? 1, wide = p.wide ?? 2, a = p.turn ?? 0, put = (u, y, w, o) => out.push({ ...o, x: p.x + u * cos(a) + w * sin(a), y: p.y + y, z: p.z - u * sin(a) + w * cos(a), turn: a + (o.turn ?? 0) });
  out.push({ lies: 'mound', x: p.x, y: p.y, z: p.z, turn: a, wide: wide * 0.98, high: 0.62 });
  for (let r = 0; r < 5; r++) { const half = (wide / 2) * (1 - r / 5.4), n = max(1, floor((half * 2) / 0.176)); for (let i = 0; i < n; i++) { const k = i * 5 + r * 31 + s * 7, u = (i + 0.5 - n / 2) * 0.176 + (some(k, 1) - 0.5) * 0.05; put(u, r * 0.142 + 0.02 * some(k, 2), 0.25 - r * 0.085 - 0.07 * (abs(u) / half) ** 2 + (some(k, 3) - 0.5) * 0.06, { lies: 'skull', loose: true, turn: (some(k, 4) - 0.5) * 1.3, size: 0.96 }); } }
  for (let i = 0; i < wide * 6; i++) { const k = i * 3 + s * 11, low = i % 2 === 0, u = (some(k, 5) - 0.5) * wide * (low ? 1.15 : 0.7); put(u, low ? 0.004 : 0.10 + 0.34 * some(k, 6), low ? 0.40 + 0.14 * some(k, 7) : 0.27 - 0.12 * some(k, 6), { lies: 'limb', turn: some(k, 8) * TAU, tip: low ? 0 : (some(k, 9) - 0.5) * 1.1 }); }
  return out;
}

/** The sexton's spade, standing on its blade. */
function spade(m, v, far) { const n = far ? 3 : 6; m.rod([0, 0.3, 0], [0, 1.14, 0], 0.019, 0.017, n, mix(BONE, WOOD, 0.45)); m.rod([-0.065, 1.15, 0], [0.065, 1.15, 0], 0.017, 0.017, n, mix(BONE, WOOD, 0.45)); m.rod([0, 0.26, 0], [0, 0.44, 0], 0.03, 0.022, n, IRON); m.box(-0.1, 0.03, -0.007, 0.1, 0.3, 0.007, mix(IRON, BONE, 0.2)); m.box(-0.085, 0, -0.005, 0.085, 0.03, 0.005, mix(IRON, BONE, 0.42)); m.box(-0.11, 0.295, -0.014, 0.11, 0.31, 0.014, mix(IRON, BONE, 0.3)); }

const DRAW = { spade, lid: (m, v, far) => coffin(m, true, far, true), limb, mound, skull, bones, shroud, coffin: (m, v, far) => coffin(m, true, far), open: (m, v, far) => coffin(m, false, far) }, KINDS = { spade: 1, lid: 1, limb: 1, mound: 1, skull: 3, bones: 3, shroud: 3, coffin: 1, open: 1 };
/** One of them alone, for the stage and a count of its triangles. */
export function deadShape(kind, v = 0, far = false) { const m = new Clay(); DRAW[kind](m, v, far); return m.shape(); }

export function makeDead({ dress = (m) => m, cell = 10, near = 9, reach = 46 } = {}) {
  const shapes = new Map(), shape = (k, v, far) => { const id = `${k}${v}${far ? 'f' : ''}`; if (!shapes.has(id)) shapes.set(id, deadShape(k, v, far)); return shapes.get(id); };
  function build(level, plans, { sky = () => 0.04 } = {}) {
    const list = []; for (const h of level.view.houses ?? []) { const p = plans[h.plan]; if (!p || p.drawn) continue; const a = ((h.deg ?? 0) * PI) / 180, s = sin(a), c = cos(a); for (const t of p.trim ?? []) if (t.lies) { const q = { ...t, x: h.at[0] + t.x * c + t.z * s, y: (h.y ?? 0) + t.y, z: h.at[1] - t.x * s + t.z * c, turn: (t.turn ?? 0) + a }; if (t.lies === 'heap') list.push(...heapOf(q)); else list.push(q); } } if (!list.length) return null;
    const cells = new Map(), put = (c, kind, v, M, tint, open) => { const id = `${kind}|${v}|${open < 0.2 ? 0 : 1}`; if (!c.parts.has(id)) c.parts.set(id, { kind, v, open: 0, list: [] }); const q = c.parts.get(id); q.list.push([M, tint]); q.open += open; };
    for (const p of list) {
      const key = [floor(p.x / cell), floor(p.y / 5), floor(p.z / cell)].join(); if (!cells.has(key)) cells.set(key, { parts: new Map(), x: 0, y: 0, z: 0, n: 0 }); const c = cells.get(key); c.x += p.x; c.y += p.y; c.z += p.z; c.n++;
      const r = (k) => some(p.x * 3.17 + p.y * 1.31, p.z * 2.23 + k), open = sky(p.x, p.y + 0.5, p.z), at = (y, rx, ry, rz, k) => new THREE.Matrix4().compose(new THREE.Vector3(p.x, y, p.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(k, k, k)), tone = (p.tint ?? [1, 1, 1]).map((v) => v ** 0.6 * (0.9 + 0.2 * r(9))), age = p.lies === 'coffin' ? 0 : r(10) ** 2, old = (t) => [t[0] * (1 - 0.22 * age), t[1] * (1 - 0.34 * age), t[2] * (1 - 0.46 * age)]; // the older, the browner
      if (p.lies === 'skull') { let v = floor(r(1) * 3), y = p.y; const k = (p.size ?? 1) * (0.93 + 0.14 * r(2)); if (v === 0) y += p.loose ? 0.038 * k : 0; if (!p.loose && v === 0) v = 1 + floor(r(6) * 2); const fallen = p.loose && r(3) < 0.2, rz = fallen ? (r(4) < 0.5 ? -1 : 1) * 1.35 : p.loose ? (r(4) - 0.5) * 0.3 : 0; put(c, 'skull', v, at(fallen ? p.y + 0.082 * k : y, p.loose && !fallen ? (r(5) - 0.6) * 0.3 : 0, p.turn + (p.loose ? (r(7) - 0.5) * 0.5 : 0), rz, k), old(tone), open); }
      else if (p.lies === 'limb') put(c, 'limb', 0, at(p.y, 0, p.turn, p.tip ?? 0, 0.9 + 0.25 * r(2)), old(tone), open);
      else if (p.lies === 'mound') put(c, 'mound', 0, at(p.y, 0, p.turn, 0, 1).multiply(new THREE.Matrix4().makeScale(p.wide, p.high, 1)), tone, open);
      else if (p.lies === 'lid') put(c, 'lid', 0, at(p.y - HIGH + 0.075, 0, p.turn, 0.02, 1), tone, open);
      else if (p.lies === 'spade') put(c, 'spade', 0, at(p.y, p.tip ?? 0, p.turn, 0.05, 1), [1, 1, 1], open);
      else if (p.lies === 'dead') { const v = floor(r(1) * 3), M = at(p.y, 0, p.turn, 0, p.size ?? 1); put(c, 'bones', v, M, old([1, 1, 1].map((q) => q * (0.9 + 0.16 * r(8)))), open); put(c, 'shroud', v, M, tone, open); }
      else put(c, p.lid === false ? 'open' : 'coffin', 0, at(p.y, 0, p.turn, 0, p.size ?? 1), tone, open);
    }
    const group = new THREE.Group(), own = [], sets = []; group.name = 'dead'; let triangles = 0;
    const paints = new Map(), paint = (open) => { const k = round(open * 12) / 12; if (!paints.has(k)) paints.set(k, dress(new THREE.MeshLambertMaterial({ vertexColors: true }), { value: max(0.035, k) })); return paints.get(k); };
    for (const c of cells.values()) {
      const set = { x: c.x / c.n, y: c.y / c.n, z: c.z / c.n, near: [], far: [] }; sets.push(set);
      const simple = new Map(); for (const q of c.parts.values()) { const id = `${q.kind}|${q.open / q.list.length < 0.2}`; if (!simple.has(id)) simple.set(id, { kind: q.kind, v: 1, open: 0, list: [] }); const f = simple.get(id); f.list.push(...q.list); f.open += q.open; } // far off all of a kind are one form, and one draw
      for (const [far, parts] of [[false, c.parts], [true, simple]]) for (const q of parts.values()) { const o = new THREE.InstancedMesh(shape(q.kind, q.v, far), paint(q.open / q.list.length), q.list.length); q.list.forEach(([M, t], i) => { o.setMatrixAt(i, M); o.setColorAt(i, new THREE.Color(t[0], t[1], t[2])); }); o.computeBoundingSphere(); o.name = `dead:${q.kind}`; o.receiveShadow = true; o.castShadow = !far && q.open / q.list.length > 0.2; o.matrixAutoUpdate = false; o.visible = false; group.add(o); own.push(o); set[far ? 'far' : 'near'].push(o); if (!far) triangles += (o.geometry.attributes.position.count / 3) * q.list.length; }
    }
    return { group, triangles, count: list.length, update(eye) { for (const s of sets) { const d = hypot(s.x - eye.x, s.z - eye.z), on = abs(s.y - eye.y) < 9 && d < reach, by = d < near + cell * 0.6; for (const o of s.near) o.visible = on && by; for (const o of s.far) o.visible = on && !by; } }, dispose() { for (const o of own) o.dispose(); for (const m of paints.values()) m.dispose(); group.clear(); } };
  }
  return { build, KINDS };
}
