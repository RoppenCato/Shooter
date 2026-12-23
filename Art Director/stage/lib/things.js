// The things that can be handled, as shapes: crate, barrel, chair, cart and its wheel, three bottles, a drinking glass,
// and what they break into. Each fills its box exactly (the game's src\data\things.js), stands on the ground under its
// middle, and wears one picture (thingspaint.js). Metres, y up, the front towards +z.   Virgil, AD, 2026-12-23.
import * as THREE from 'three';
import { rng } from './boot.js';
import { BOARD, PINE, GREY, DARK, OAK, AREA, GLASSAREA } from './thingspaint.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const M4 = () => new THREE.Matrix4();
const place = (x, y, z, rx = 0, ry = 0, rz = 0) => M4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), V(1, 1, 1));

/** Gathers flat faces: places, the way they look, where they lie in the picture, and a shade painted on the corners. */
class Shape {
  constructor(size = 1024) { this.p = []; this.n = []; this.t = []; this.c = []; this.size = size; this.at = M4(); }
  /** Corners against the clock seen from outside; uv [u0, v0, u1, v1] in the picture's units: a at (u0, v1), b (u1, v1), c (u1, v0), d (u0, v0). */
  quad(a, b, c, d, uv, shade = 1, o = {}) {
    const [u0, v0, u1, v1] = uv, t = o.uvs ?? (o.up ? [[u0, v1], [u0, v0], [u1, v0], [u1, v1]] : [[u0, v1], [u1, v1], [u1, v0], [u0, v0]]);
    this.tri(a, b, c, [t[0], t[1], t[2]], shade, o.normals && [o.normals[0], o.normals[1], o.normals[2]]);
    this.tri(a, c, d, [t[0], t[2], t[3]], shade, o.normals && [o.normals[0], o.normals[2], o.normals[3]]);
  }
  tri(a, b, c, t, shade = 1, normals = null) {
    const P = [a, b, c].map((v) => v.clone().applyMatrix4(this.at)), n = V().crossVectors(P[1].clone().sub(P[0]), P[2].clone().sub(P[0])).normalize();
    if (!Number.isFinite(n.x) || n.lengthSq() < 0.5) return;
    P.forEach((v, i) => { this.p.push(v.x, v.y, v.z); const m = normals ? normals[i].clone().transformDirection(this.at) : n; this.n.push(m.x, m.y, m.z); this.t.push(t[i][0] / this.size, t[i][1] / this.size); const s = Array.isArray(shade) ? shade[i] : shade; this.c.push(s, s, s); });
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    for (const [k, a, n] of [['position', this.p, 3], ['normal', this.n, 3], ['uv', this.t, 2], ['color', this.c, 3]]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(a), n));
    g.computeBoundingBox(); g.computeBoundingSphere();
    return g;
  }
}
const PX = BOARD.long / BOARD.metres; // picture units to a metre of board
/** A stretch of board i, from `off` metres along it, `len` long; v0 to v1 across it (0 to 1). */
const cut = (i, off, len, v0 = 0, v1 = 1) => [Math.min(off, BOARD.metres - len) * PX, (i + v0) * 64, (Math.min(off, BOARD.metres - len) + len) * PX, (i + v1) * 64];
/** A framed board, nailed at both ends (the dark boards carry two of them). */
const nailed = (i, k = 0) => [k * 384 + 2, i * 64, k * 384 + 382, (i + 1) * 64];
const inner = (uv, a = 0.2, b = 0.45) => [uv[0], uv[1] + (uv[3] - uv[1]) * a, uv[2], uv[1] + (uv[3] - uv[1]) * b]; // a narrow face: no gap lines on it

/** A board: long along x, wide along y, thick along z, about its own middle. faces: which to draw. */
function board(s, L, W, T, uv, o = {}) {
  const x = L / 2, y = W / 2, z = T / 2, f = o.faces ?? 'fbudlr', e = AREA.end, k = o.shade ?? 1, tp = o.taper ?? 0, side = inner(uv);
  const [a, b, c, d] = [V(-x, -y + tp, z), V(x, -y, z), V(x, y, z), V(-x, y - tp, z)], [A, B, C, D] = [a, b, c, d].map((v) => V(v.x, v.y, -z));
  if (f.includes('f')) s.quad(a, b, c, d, uv, k);
  if (f.includes('b')) s.quad(B, A, D, C, uv, k * (o.back ?? 1));
  if (f.includes('u')) s.quad(d, c, C, D, side, k * 1.06);
  if (f.includes('d')) s.quad(A, B, b, a, side, k * 0.8);
  if (f.includes('r')) s.quad(b, B, C, c, e, k);
  if (f.includes('l')) s.quad(A, a, d, D, e, k);
}
const boardAt = (s, m, ...rest) => { const keep = s.at.clone(); s.at.multiply(m); board(s, ...rest); s.at.copy(keep); };

/** A stick from p to q with n sides, r0 thick at p and r1 at q. */
function stick(s, p, q, r0, r1, n, uv, o = {}) {
  const w = V().subVectors(q, p).normalize(), u = V().crossVectors(Math.abs(w.y) > 0.9 ? V(0, 0, 1) : V(0, 1, 0), w).normalize(), v = V().crossVectors(w, u);
  const ring = (c, r) => Array.from({ length: n }, (_, i) => { const a = ((i + 0.5) / n) * Math.PI * 2; return c.clone().addScaledVector(u, Math.cos(a) * r).addScaledVector(v, Math.sin(a) * r); });
  const A = ring(p, r0), B = ring(q, r1), side = inner(uv, 0.15, 0.85);
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; s.quad(A[i], A[j], B[j], B[i], side, o.shade ?? 1, { up: true, uvs: [[side[0], side[1]], [side[0], side[3]], [side[2], side[3]], [side[2], side[1]]] }); }
  const cap = (R, flip) => { for (let i = 1; i < n - 1; i++) { const t = [[AREA.end[0] + 4, AREA.end[1] + 4], [AREA.end[2] - 4, AREA.end[1] + 4], [AREA.end[2] - 4, AREA.end[3] - 4]]; if (flip) s.tri(R[0], R[i + 1], R[i], t); else s.tri(R[0], R[i], R[i + 1], t); } };
  if (o.foot) cap(A, true);
  if (o.top) cap(B, false);
}

/** Makes a shape fill its box to the hair, its foot on the ground and its middle over the origin. */
function stand(g, w, h, d) {
  g.computeBoundingBox(); const b = g.boundingBox; g.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2); g.scale(w / (b.max.x - b.min.x), h / (b.max.y - b.min.y), d / (b.max.z - b.min.z));
  g.computeBoundingBox(); g.computeBoundingSphere(); return g;
}

// ---- the crate: a frame of dark nailed boards round panels of pale upright ones. Two sides are stencilled, two braced
export function crate() {
  const s = new Shape(), R = rng(7), H = 0.45, F = 0.088, T = 0.034, C = 0.009, y0 = -H + C, y1 = H - C, i0 = -H + F, i1 = H - F, up = V(0, H, 0);
  const faces = [[0, 0, 'A'], [0, Math.PI / 2, 'brace'], [0, Math.PI, 'B'], [0, -Math.PI / 2, 'ecarb'], [-Math.PI / 2, 0, 'lid'], [Math.PI / 2, 0, 'lid']];
  faces.forEach(([rx, ry, kind], fi) => {
    s.at = place(up.x, up.y, up.z, rx, ry, 0);
    const d = DARK[fi % 2], e = DARK[(fi + 1) % 2];
    for (const q of [-1, 1]) { // two uprights the whole height, two rails between them
      const a = q < 0 ? y0 : i1, b = q < 0 ? i0 : y1;
      s.quad(V(a, y0, H), V(b, y0, H), V(b, y1, H), V(a, y1, H), nailed(d, q < 0 ? 0 : 1), 1, { up: true, uvs: ((u) => [[u[2], u[1]], [u[2], u[3]], [u[0], u[3]], [u[0], u[1]]])(nailed(d, q < 0 ? 0 : 1)) });
      s.quad(V(i0, a, H), V(i1, a, H), V(i1, b, H), V(i0, b, H), nailed(e, q < 0 ? 1 : 0), 1.12);
    }
    const z = H - T, rim = cut(DARK[0], 0.3, 0.7, 0.3, 0.6);
    s.quad(V(i0, i0, z), V(i0, i1, z), V(i0, i1, H), V(i0, i0, H), rim, 0.6); s.quad(V(i1, i0, H), V(i1, i1, H), V(i1, i1, z), V(i1, i0, z), rim, 0.6);
    s.quad(V(i0, i1, z), V(i1, i1, z), V(i1, i1, H), V(i0, i1, H), rim, 0.42); s.quad(V(i0, i0, H), V(i1, i0, H), V(i1, i0, z), V(i0, i0, z), rim, 0.8);
    if (kind === 'A' || kind === 'B') s.quad(V(i0, i0, z), V(i1, i0, z), V(i1, i1, z), V(i0, i1, z), kind === 'A' ? AREA.stencilA : AREA.stencilB);
    else {
      const w = (i1 - i0) / 5, mend = kind === 'ecarb' ? 3 : kind === 'lid' ? 1 : -1;
      for (let i = 0; i < 5; i++) { const x = i0 + i * w, uv = cut(i === mend ? GREY : R.pick(PINE), R.range(0, 1.6), i1 - i0); s.quad(V(x, i0, z), V(x + w, i0, z), V(x + w, i1, z), V(x, i1, z), uv, 1, { uvs: [[uv[2], uv[1]], [uv[2], uv[3]], [uv[0], uv[3]], [uv[0], uv[1]]] }); }
      if (kind !== 'lid') { const q = kind === 'brace' ? 1 : -1, L = Math.hypot(i1 - i0, i1 - i0) - F * 0.72; boardAt(s, place(0, 0, z + 0.013, 0, 0, (q * Math.PI) / 4), L, F, 0.026, nailed(DARK[1], kind === 'brace' ? 0 : 1), { faces: 'fud', shade: 1.15 }); }
    }
  });
  // the worn corners: a narrow slant that catches the light
  s.at = place(0, H, 0);
  const wear = cut(PINE[2], 0.2, 0.9, 0.4, 0.6), h = H - C;
  for (const [ax, bx, cx] of [[0, 1, 2], [1, 2, 0], [2, 0, 1]]) for (const p of [-1, 1]) for (const q of [-1, 1]) {
    const mk = (a, b, c) => { const v = [0, 0, 0]; v[ax] = a; v[bx] = b; v[cx] = c; return V(...v); };
    const Q = [mk(-h, p * H, q * h), mk(h, p * H, q * h), mk(h, p * h, q * H), mk(-h, p * h, q * H)]; if (V().crossVectors(Q[1].clone().sub(Q[0]), Q[2].clone().sub(Q[0])).dot(Q[0].clone().add(Q[2])) < 0) Q.reverse(); s.quad(...Q, wear, 0.95);
  }
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) { const T3 = [V(x * H, y * h, z * h), V(x * h, y * H, z * h), V(x * h, y * h, z * H)]; if (x * y * z < 0) T3.reverse(); s.tri(...T3, [[10, 160], [20, 160], [20, 170]], 0.95); }
  return s.geometry();
}

// ---- the barrel: fourteen staves of oak, four hoops, the heads sunk under the rim. The same upside down
export function barrel() {
  const s = new Shape(), R = rng(21), n = 14, H = 0.95, r = (y) => { const t = Math.abs(y - H / 2) / (H / 2); return 0.33 - 0.062 * t * t; };
  const ys = [0, 0.15, 0.33, 0.62, 0.8, H], P = (i, q, y) => { const a = (i / n) * Math.PI * 2; return V(Math.cos(a) * q, y, -Math.sin(a) * q); };
  for (let i = 0; i < n; i++) {
    const b = R.pick(OAK), off = R.range(0, 1.4), uv = cut(b, off, H), at = (y) => uv[0] + (y / H) * (uv[2] - uv[0]);
    for (let k = 0; k < ys.length - 1; k++) s.quad(P(i, r(ys[k]), ys[k]), P(i + 1, r(ys[k]), ys[k]), P(i + 1, r(ys[k + 1]), ys[k + 1]), P(i, r(ys[k + 1]), ys[k + 1]), uv, 1, { uvs: [[at(ys[k]), uv[1]], [at(ys[k]), uv[3]], [at(ys[k + 1]), uv[3]], [at(ys[k + 1]), uv[1]]] });
  }
  const [ix0, iy0, ix1, iy1] = AREA.iron;
  [[0.055, 0.105], [0.265, 0.31], [0.64, 0.685], [0.845, 0.895]].forEach(([a, b], h) => { for (let i = 0; i < n; i++) { const u = i === (h * 4) % n ? ix0 : ix0 + 60 + ((i * 37) % 130); s.quad(P(i, r(a) + 0.0085, a), P(i + 1, r(a) + 0.0085, a), P(i + 1, r(b) + 0.0085, b), P(i, r(b) + 0.0085, b), [u, iy0, Math.min(ix1, u + 60), iy1]); } });
  const rim = r(H), low = 0.03, q = rim - 0.024, head = AREA.head, cx = (head[0] + head[2]) / 2, cy = (head[1] + head[3]) / 2, uvh = (v) => [cx + (v.x / q) * 124, cy + (v.z / q) * 124];
  for (const top of [true, false]) {
    const y = top ? H : 0, yi = top ? H - low : low, W = cut(OAK[1], 0.5, 0.2, 0.3, 0.7), D = cut(DARK[1], 0.5, 0.2, 0.3, 0.7);
    for (let i = 0; i < n; i++) {
      const [a, b, c, d] = [P(i, rim, y), P(i + 1, rim, y), P(i + 1, q, y), P(i, q, y)], [e, f] = [P(i + 1, q, yi), P(i, q, yi)];
      if (top) { s.quad(a, b, c, d, W, 1.25); s.quad(d, c, e, f, D, 0.7); } else { s.quad(b, a, d, c, W, 0.9); s.quad(c, d, f, e, D, 0.7); }
      if (i > 0 && i < n - 1) { const t = [P(0, q, yi), P(i, q, yi), P(i + 1, q, yi)]; if (!top) t.reverse(); s.tri(...t, t.map(uvh), top ? 1 : 0.9); }
    }
  }
  const g = s.geometry(); // fourteen sides do not reach the box by a hair: they do now
  g.computeBoundingBox(); const b = g.boundingBox; g.scale(0.66 / (b.max.x - b.min.x), 1, 0.66 / (b.max.z - b.min.z)); g.computeBoundingBox();
  return g;
}

// ---- the saloon chair: splayed legs, a plank seat, a leaning ladder back
export function chair() {
  const s = new Shape(), h = 0.22, seat = 0.45, D = (i, o = 0.1) => cut(DARK[i % 2], 1.85, 0.5), dark = (i) => cut(DARK[i % 2], 1.82, 0.55), at = (p) => V(...p);
  for (const x of [-1, 1]) {
    stick(s, at([x * (h - 0.021), 0, h - 0.021]), at([x * 0.155, seat - 0.02, 0.15]), 0.0235, 0.029, 5, dark(0), { foot: true });
    const mid = at([x * 0.172, seat, -0.165]), top = at([x * 0.187, 0.93, -h + 0.02]);
    stick(s, at([x * (h - 0.026), 0, -h + 0.024]), mid, 0.023, 0.028, 5, dark(1), { foot: true }); stick(s, mid, top, 0.028, 0.019, 5, dark(1)); stick(s, top, at([x * 0.187, 0.95, -h + 0.02]), 0.026, 0.012, 5, dark(0), { top: true });
    for (const [y, k] of [[0.14, 0], [0.27, 1]]) { const t = y / seat; stick(s, at([x * (0.2 - 0.045 * t), y, 0.2 - 0.05 * t]), at([x * (0.196 - 0.02 * t), y, -0.196 + 0.03 * t]), 0.0125, 0.0125, 3, dark(k)); }
  }
  for (const y of [0.17, 0.29]) stick(s, at([-0.185, y, 0.183]), at([0.185, y, 0.183]), 0.014, 0.014, 4, dark(0));
  stick(s, at([-0.19, 0.22, -0.185]), at([0.19, 0.22, -0.185]), 0.0125, 0.0125, 3, dark(1));
  for (let i = 0; i < 3; i++) boardAt(s, place((i - 1) * 0.1385, seat, 0.012, -Math.PI / 2, 0, Math.PI / 2), 0.4 - (i === 1 ? 0 : 0.012), 0.1385, 0.036, cut([OAK[2], PINE[3], OAK[0]][i], [0.3, 1.0, 1.5][i], 0.4), { faces: i === 0 ? 'fbudlr' : 'fbudlr' });
  for (const [y, w, k] of [[0.585, 0.055, 0], [0.7, 0.065, 1], [0.84, 0.1, 2]]) { const t = (y - seat) / 0.48, z = -0.165 - 0.035 * t; boardAt(s, place(0, y, z, -0.08, 0, 0), 0.355 + 0.02 * t, w, 0.018, cut(OAK[k], 0.6 + k * 0.4, 0.38), { faces: 'fbud' }); }
  return stand(s.geometry(), 0.44, 0.95, 0.44);
}

// ---- the hand cart: high plank sides, a canvas lashed level over the load, a bar to push at each end. The wheels apart
export const WHEEL = { r: 0.56, at: [[0, 0.56, 0.605], [0, 0.56, -0.605]] };
export function cart() {
  const s = new Shape(), R = rng(44), y0 = 0.5, top = 1.235, X = 0.98, Z = 0.49;
  const hs = [0.17, 0.2, 0.18, 0.185];
  for (const q of [1, -1]) {
    let y = y0; // the long sides: four boards, no two the same length, one mended
    hs.forEach((h, i) => { const L = 2 * X + R.range(-0.03, 0.02), b = q > 0 && i === 2 ? GREY : PINE[(i * 2 + (q > 0 ? 0 : 1) + (i > 1 ? 1 : 0)) % 4]; boardAt(s, place(R.range(-0.012, 0.012), y + h / 2, q * (Z - 0.02 + (i % 2) * 0.007), 0, q > 0 ? 0 : Math.PI, 0), L, h, 0.04, cut(b, R.range(0, 0.4), L), { faces: 'flr' }); y += h; });
    for (const x of [-0.84, 0.84]) boardAt(s, place(x, (y0 + top) / 2 - 0.02, q * (Z + 0.022), 0, q > 0 ? 0 : Math.PI, Math.PI / 2), top - y0 + 0.02, 0.085, 0.03, nailed(DARK[0], q > 0 ? 0 : 1), { faces: 'fudlr' });
    boardAt(s, place(0, y0 - 0.035, q * 0.4, 0, 0, 0), 2 * X - 0.06, 0.07, 0.07, cut(DARK[1], 0.2, 1.9), { faces: 'fbdlr' }); // the beams under the bed
  }
  for (const q of [1, -1]) { // the ends
    let y = y0; [0.24, 0.26, 0.235].forEach((h, i) => { boardAt(s, place(q * (X - 0.03), y + h / 2, 0, 0, (q * Math.PI) / 2, 0), 2 * Z - 0.05, h, 0.04, cut(PINE[(i + (q > 0 ? 1 : 2)) % 4], R.range(0, 1.4), 0.93), { faces: 'f' }); y += h; });
    for (const z of [-0.36, 0.36]) { // the arms, and the bar worn pale by hands
      stick(s, V(q * 0.9, 0.56, z), V(q * 1.168, 0.93, z), 0.034, 0.028, 4, cut(DARK[0], 1.85, 0.5));
      stick(s, V(q * 0.86, y0, z * 1.05), V(q * 0.88, 0.055, z * 1.12), 0.036, 0.026, 4, cut(DARK[1], 1.85, 0.5), { foot: true });
    }
    stick(s, V(q * 1.1758, 0.93, -0.47), V(q * 1.1758, 0.93, 0.47), 0.028, 0.028, 6, cut(GREY, 0.2, 0.95), { foot: true, top: true });
  }
  boardAt(s, place(0, y0 - 0.002, 0, Math.PI / 2, 0, 0), 2 * X - 0.05, 2 * Z - 0.06, 0.03, cut(DARK[0], 0.2, 1.9), { faces: 'f', shade: 0.6 }); // the bed from below
  stick(s, V(0, WHEEL.r, -0.62), V(0, WHEEL.r, 0.62), 0.04, 0.04, 6, cut(DARK[1], 0.9, 1.2)); boardAt(s, place(0, 0.49, 0), 0.2, 0.12, 0.84, cut(DARK[0], 0.8, 0.2), { faces: 'fblrd' });
  // the canvas: level enough to stand on, a soft hem over the edges, three ropes
  const nx = 6, nz = 3, cx = X + 0.012, cz = Z + 0.006, c = AREA.canvas, pt = (i, j) => { const edge = i === 0 || i === nx || j === 0 || j === nz; return V(-cx + (2 * cx * i) / nx, edge ? 1.25 - (i % 2) * 0.004 : 1.236 + ((i * 7 + j * 5) % 3) * 0.005, -cz + (2 * cz * j) / nz); };
  const uv = (i, j) => [c[0] + 6 + ((c[2] - c[0] - 12) * i) / nx, c[1] + 4 + ((c[3] - c[1] - 8) * j) / nz];
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) s.quad(pt(i, j + 1), pt(i + 1, j + 1), pt(i + 1, j), pt(i, j), c, 1, { uvs: [uv(i, j + 1), uv(i + 1, j + 1), uv(i + 1, j), uv(i, j)] });
  const ringPts = []; for (let i = 0; i < nx; i++) ringPts.push(pt(i, nz)); for (let j = nz; j > 0; j--) ringPts.push(pt(nx, j)); for (let i = nx; i > 0; i--) ringPts.push(pt(i, 0)); for (let j = 0; j < nz; j++) ringPts.push(pt(0, j));
  const hem = ringPts.map((p, i) => V(p.x * (Math.abs(p.x) > cx - 0.01 ? 1.012 : 1), 1.25 - [0.15, 0.115, 0.17, 0.12, 0.14][i % 5], p.z * (Math.abs(p.z) > cz - 0.01 ? 1.03 : 1)));
  ringPts.forEach((p, i) => { const k = (i + 1) % ringPts.length; s.quad(hem[i], hem[k], ringPts[k], p, [c[0] + 10 + (i % 5) * 26, c[1] + 6, c[0] + 36 + (i % 5) * 26, c[3] - 6], i % 2 ? 0.92 : 1); });
  const rope = cut(PINE[2], 0.4, 0.9, 0.35, 0.5); // ropes: lying on the canvas, down to the beams
  for (const x of [-0.5, 0.06, 0.55]) for (const q of [1, -1]) { const w = 0.011, z = q * (cz + 0.02), a = [V(x - w, 1.2499, 0), V(x + w, 1.2499, 0), V(x + w, 1.25, z), V(x - w, 1.25, z)], b = [V(x - w, 1.25, z), V(x + w, 1.25, z), V(x + w + 0.02, y0, q * (Z + 0.012)), V(x - w + 0.02, y0, q * (Z + 0.012))]; for (const Q of [a, b]) { if (q > 0) Q.reverse(); s.quad(...(q > 0 ? [Q[0], Q[1], Q[2], Q[3]].reverse() : Q).slice(), rope, 0.72); } }
  return s.geometry();
}
export function wheel() { // about its hub, the axle along z
  const s = new Shape(), n = 18, r = WHEEL.r, z = 0.032, fel = 0.075, P = (i, q, zz) => { const a = (i / n) * Math.PI * 2; return V(Math.cos(a) * q, Math.sin(a) * q, zz); };
  const [ix0, iy0, , iy1] = AREA.iron;
  for (let i = 0; i < n; i++) {
    const w = cut(DARK[Math.floor(i / 3) % 2], 1.85, 0.2), k = 1.25;
    s.quad(P(i, r, z), P(i, r, -z), P(i + 1, r, -z), P(i + 1, r, z), [ix0 + 60, iy0, ix0 + 120, iy1]); // the iron tyre
    s.quad(P(i, r - 0.013, z), P(i + 1, r - 0.013, z), P(i + 1, r - 0.013, z), P(i, r - 0.013, z), w, k);
    s.quad(P(i, r, z), P(i + 1, r, z), P(i + 1, r - fel, z), P(i, r - fel, z), w, k); s.quad(P(i + 1, r, -z), P(i, r, -z), P(i, r - fel, -z), P(i + 1, r - fel, -z), w, k);
    s.quad(P(i, r - fel, z), P(i + 1, r - fel, z), P(i + 1, r - fel, -z), P(i, r - fel, -z), w, 0.7);
  }
  for (let i = 0; i < 9; i++) { const a = ((i + 0.25) / 9) * Math.PI * 2; stick(s, V(Math.cos(a) * 0.07, Math.sin(a) * 0.07, 0), V(Math.cos(a) * (r - fel + 0.004), Math.sin(a) * (r - fel + 0.004), 0), 0.03, 0.021, 4, cut(OAK[i % 3], 1.0, 0.45)); }
  stick(s, V(0, 0, -0.045), V(0, 0, 0.045), 0.095, 0.082, 8, cut(OAK[1], 1, 0.12), { foot: true, top: true, shade: 0.9 });
  return s.geometry();
}

// ---- glass: round shapes with soft sides, so the glint runs clean down them
function turned(s, rows, n, square = 0) { // rows: [radius, y, picture area, how far up it (0 to 1)]
  const dir = Array.from({ length: n }, (_, i) => { const a = ((i + 0.5) / n) * Math.PI * 2; return V(Math.cos(a), 0, -Math.sin(a)); });
  for (let k = 0; k < rows.length - 1; k++) {
    const [r0, y0] = rows[k], [r1, y1, area = 'body'] = rows[k + 1]; if (y0 === y1 && r0 === r1) continue;
    const slope = Math.atan2(r0 - r1, y1 - y0), A = GLASSAREA[area.name ?? area];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, nr = (d) => V(d.x * Math.cos(slope), Math.sin(slope), d.z * Math.cos(slope)).normalize(), wrap = area.over ?? n, first = area.first ?? 0, inside = i >= first && i < first + wrap;
      const B = area.over && !inside ? GLASSAREA.body : A, u0 = B[0] + 2 + ((B[2] - B[0] - 4) * (inside && area.over ? (i - first) / wrap : i / n)), u1 = B[0] + 2 + ((B[2] - B[0] - 4) * (inside && area.over ? (i - first + 1) / wrap : (i + 1) / n));
      s.quad(dir[i].clone().multiplyScalar(r0).setY(y0), dir[j].clone().multiplyScalar(r0).setY(y0), dir[j].clone().multiplyScalar(r1).setY(y1), dir[i].clone().multiplyScalar(r1).setY(y1), [u0, B[1] + 1, u1, B[3] - 1], 1, square ? {} : { normals: [nr(dir[i]), nr(dir[j]), nr(dir[j]), nr(dir[i])] });
    }
  }
}
function lid(s, r, y, n, area, up = true, shade = 1) { const dir = Array.from({ length: n }, (_, i) => { const a = ((i + 0.5) / n) * Math.PI * 2; return V(Math.cos(a) * r, y, -Math.sin(a) * r); }), A = GLASSAREA[area], t = [[A[0] + 8, A[1] + 8], [A[2] - 8, A[1] + 8], [A[2] - 8, A[3] - 8]]; for (let i = 1; i < n - 1; i++) { const T = [dir[0], dir[i], dir[i + 1]]; if (!up) T.reverse(); s.tri(...T, t, shade); } }
const fit = (g, w, h, d) => { g.computeBoundingBox(); const b = g.boundingBox; g.scale(w / (b.max.x - b.min.x), h / (b.max.y - b.min.y), d / (b.max.z - b.min.z)); g.computeBoundingBox(); g.computeBoundingSphere(); return g; };
const paper = (name, first, over) => ({ name, first, over });
export function bottleRye() { const s = new Shape(256); turned(s, [[0.043, 0], [0.045, 0.055, 'body'], [0.045, 0.135, paper('rye', 4, 3)], [0.043, 0.175, 'body'], [0.016, 0.222, 'body'], [0.0145, 0.277, 'body'], [0.019, 0.278, 'body'], [0.018, 0.3, 'body']].filter((_, i) => i !== 6), 8); lid(s, 0.018, 0.3, 8, 'cork'); return fit(s.geometry(), 0.09, 0.3, 0.09); }
export function bottleTall() { const s = new Shape(256); turned(s, [[0.036, 0], [0.036, 0.05, 'body'], [0.036, 0.125, paper('bitters', 4, 3)], [0.034, 0.16, 'body'], [0.0125, 0.215, 'body'], [0.0115, 0.28, 'body'], [0.0165, 0.3, 'body']], 8); lid(s, 0.0165, 0.3, 8, 'cork'); return fit(s.geometry(), 0.074, 0.3, 0.074); }
export function bottleGin() { // a case bottle: four flat sides, wider at the shoulder
  const s = new Shape(256), q = Math.SQRT2; turned(s, [[0.036 * q, 0], [0.0385 * q, 0.06, 'body'], [0.042 * q, 0.15, paper('gin', 2, 1)], [0.0445 * q, 0.205, 'body']], 4, 1); turned(s, [[0.0445 * q, 0.205], [0.018, 0.238, 'body']], 4, 1);
  turned(s, [[0.0165, 0.236], [0.0155, 0.272, 'body'], [0.022, 0.276, 'body'], [0.021, 0.3, 'body']], 7); lid(s, 0.021, 0.3, 7, 'cork'); return fit(s.geometry(), 0.09, 0.3, 0.09);
}
export function glass() { // a short tumbler with a finger of whiskey in it
  const s = new Shape(256), n = 7, y = 0.045; turned(s, [[0.032, 0], [0.0345, y, 'whiskey'], [0.04, 0.11, 'tumbler']], n);
  const g2 = new Shape(256); turned(g2, [[0.04, 0.11], [0.032, y, 'body']], n); // the inside, seen over the rim
  s.p.push(...g2.p); s.n.push(...g2.n); s.t.push(...g2.t); s.c.push(...g2.c.map(() => 0.42));
  lid(s, 0.032, y, n, 'whiskey', true, 1.5); return fit(s.geometry(), 0.08, 0.11, 0.08);
}

// ---- what is left of a broken thing: under 40 triangles each, about its own middle, lying long along x
const jag = (s, L, W, T, uv, back = true) => { // a board snapped off: one end sawn, the other in three teeth
  const x = L / 2, y = W / 2, z = T / 2, e = [[x * 0.62, -y], [x, -y * 0.45], [x * 0.7, -y * 0.05], [x * 0.93, y * 0.42], [x * 0.55, y]], pts = [[-x, y], [-x, -y], ...e], u = (p) => [uv[0] + ((p[0] + x) / L) * (uv[2] - uv[0]), uv[3] - ((p[1] + y) / W) * (uv[3] - uv[1])], fresh = cut(PINE[2], 0.2, 0.05, 0.4, 0.6);
  for (const q of back ? [1, -1] : [1]) for (const [a, b, c] of [[0, 1, 2], [0, 2, 4], [0, 4, 6], [2, 3, 4], [4, 5, 6]]) { const t = [a, b, c].map((i) => pts[i]); if (q < 0) t.reverse(); s.tri(...t.map((p) => V(p[0], p[1], q * z)), t.map(u)); }
  for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; s.quad(V(a[0], a[1], -z), V(b[0], b[1], -z), V(b[0], b[1], z), V(a[0], a[1], z), i > 1 && i < 6 ? fresh : inner(uv), i > 1 && i < 6 ? 1.35 : 0.9); }
};
export const PIECES = {
  plank: () => { const s = new Shape(); jag(s, 0.42, 0.13, 0.024, cut(PINE[0], 0.3, 0.42)); return s.geometry(); },
  frame: () => { const s = new Shape(); jag(s, 0.5, 0.085, 0.034, cut(DARK[0], 0, 0.5)); return s.geometry(); },
  stave: () => { const s = new Shape(), n = 3, L = 0.6, f = (i) => -L / 2 + (L * i) / n, z = (i) => 0.05 * (1 - (2 * f(i) / L) ** 2); const uv = (i) => cut(OAK[0], 0.4 + f(i) + L / 2, L / n); for (let i = 0; i < n; i++) { const w0 = 0.05 + 0.014 * Math.sin((i / n) * Math.PI), w1 = 0.05 + 0.014 * Math.sin(((i + 1) / n) * Math.PI), T = 0.02, a = [V(f(i), -w0, z(i)), V(f(i + 1), -w1, z(i + 1)), V(f(i + 1), w1, z(i + 1)), V(f(i), w0, z(i))], b = a.map((v) => V(v.x, v.y, v.z - T)); s.quad(...a, uv(i)); s.quad(b[1], b[0], b[3], b[2], uv(i), 0.85); s.quad(a[3], a[2], b[2], b[3], inner(uv(i))); s.quad(b[0], b[1], a[1], a[0], inner(uv(i)), 0.85); } return s.geometry(); },
  hoop: () => { const s = new Shape(), n = 9, r = 0.32, a = (i) => (i / n) * Math.PI * 1.72, [u0, v0, , v1] = AREA.iron, P = (i, z) => V(Math.cos(a(i)) * r * (1 + 0.05 * Math.sin(i * 1.7)), Math.sin(a(i)) * r * 0.9, z); for (let i = 0; i < n; i++) { const q = [P(i, -0.022), P(i + 1, -0.022), P(i + 1, 0.022), P(i, 0.022)], uv = [u0 + 50 + i * 12, v0, u0 + 110 + i * 12, v1]; s.quad(...q, uv); s.quad(...q.reverse(), uv, 0.7); } return s.geometry(); },
  leg: () => { const s = new Shape(); stick(s, V(-0.2, 0, 0), V(0.14, 0.012, 0), 0.023, 0.028, 5, cut(DARK[1], 1.85, 0.4), { foot: true }); stick(s, V(0.14, 0.012, 0), V(0.23, 0.026, 0.008), 0.026, 0.004, 5, cut(PINE[2], 0.2, 0.1)); return s.geometry(); },
  slat: () => { const s = new Shape(); jag(s, 0.3, 0.09, 0.018, cut(OAK[2], 0.6, 0.3)); return s.geometry(); },
};
const jagged = (g0, rows, n) => { const s = new Shape(256); turned(s, rows, n); const last = rows[rows.length - 1], first = rows[0], P = (r, y, i) => { const a = ((i + 0.5) / n) * Math.PI * 2; return V(Math.cos(a) * r, y, -Math.sin(a) * r); }, J = GLASSAREA.jag, t = [[J[0] + 5, J[3] - 5], [J[2] - 5, J[3] - 5], [J[0] + 50, J[1] + 5]]; for (let i = 0; i < n; i++) { const h = g0 * [1, 0.35, 0.75, 0.2, 0.9, 0.5, 0.3][i % 7], r = g0 > 0 ? last[0] : first[0], y = g0 > 0 ? last[1] : first[1], tip = P(r, y + h, i + 0.5); const T = g0 > 0 ? [P(r, y, i), P(r, y, i + 1), tip] : [P(r, y, i + 1), P(r, y, i), tip]; s.tri(...T, t); s.tri(...T.reverse(), t, 0.8); } return s; };
export const GLASSPIECES = {
  foot: () => { const s = jagged(0.045, [[0.043, 0], [0.045, 0.035, 'body']], 7); lid(s, 0.044, 0.008, 7, 'body', true, 0.7); return s.geometry(); },
  neck: () => { const s = jagged(-0.03, [[0.034, 0.185], [0.0155, 0.222, 'body'], [0.018, 0.3, 'body']], 6); s.at = M4(); return s.geometry().translate(0, -0.23, 0); },
};
export const THINGS = { crate, barrel, chair, cart, 'cart-wheel': wheel };
export const GLASSES = { 'bottle-rye': bottleRye, 'bottle-tall': bottleTall, 'bottle-gin': bottleGin, glass };
