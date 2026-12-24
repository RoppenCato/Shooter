// The flesh of a horse as one closed shape: how far any point is from its skin (negative inside). A trunk, a neck and a
// head laid out in cross-sections along a line, with the big muscles, the bones of the legs and the joints melted on.
// Measured from a public domain plate (M. H. Hayes, Points of the Horse, frontispiece) and set to 1.50 m at the withers.
// Metres, y up, he faces +z, his left is +x, the origin on the ground under the middle. Standing square, the head carried
// easily: the pose he is built in (rig.js has its joints). The hooves, ears, eyes, mane and tail are cut apart (parts.js).
//   flesh(x, y, z)   the distance     facing(x, y, z)   the way the skin looks there     net(size)   the skin as points and triangles
// Virgil, AD, 2026-12-24.
const { abs, min, max, sqrt, hypot, cos, sin, PI } = Math;
const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };
const smax = (a, b, k) => -smin(-a, -b, k);
const D = PI / 180;

/** How far (a, b) is from a rounded box of half sizes w, h; e: 2 is an ellipse, more is squarer, less is keener. */
function ring(a, b, w, h, e) {
  const A = abs(a) / w, B = abs(b) / h, k = (A ** e + B ** e) ** (1 / e); if (k < 1e-4) return -min(w, h);
  return (k - 1) / hypot((A / k) ** (e - 1) / w, (B / k) ** (e - 1) / h);
}
/** Rows of numbers read between, softly: rows sorted by their first. */
function read(rows, t, o) {
  const n = rows.length; if (t <= rows[0][0]) { for (let j = 1; j < rows[0].length; j++) o[j - 1] = rows[0][j]; return; }
  if (t >= rows[n - 1][0]) { for (let j = 1; j < rows[0].length; j++) o[j - 1] = rows[n - 1][j]; return; }
  let i = 0; while (rows[i + 1][0] < t) i++; const a = rows[i], b = rows[i + 1], f = (t - a[0]) / (b[0] - a[0]), P = rows[max(0, i - 1)], Q = rows[min(n - 1, i + 2)], L = b[0] - a[0];
  for (let j = 1; j < a.length; j++) { const m0 = i ? ((b[j] - P[j]) / (b[0] - P[0])) * L : b[j] - a[j], m1 = i < n - 2 ? ((Q[j] - a[j]) / (Q[0] - a[0])) * L : b[j] - a[j], f2 = f * f, f3 = f2 * f; o[j - 1] = (2 * f3 - 3 * f2 + 1) * a[j] + (f3 - 2 * f2 + f) * m0 + (3 * f2 - 2 * f3) * b[j] + (f3 - f2) * m1; }
}

// ---- the trunk: z, its top, its underside, half its width, how high it is widest, how round above and below
const TRUNK = [
  [-0.80, 1.300, 1.050, 0.085, 1.16, 2, 2], [-0.74, 1.385, 0.980, 0.165, 1.18, 2, 2], [-0.60, 1.462, 0.930, 0.232, 1.20, 2, 2.1], [-0.42, 1.505, 0.935, 0.250, 1.21, 2, 2.1],
  [-0.24, 1.478, 0.912, 0.262, 1.17, 2, 2.1], [-0.05, 1.432, 0.850, 0.290, 1.13, 2.1, 2.1], [0.14, 1.420, 0.822, 0.288, 1.11, 2, 2.1], [0.28, 1.452, 0.812, 0.255, 1.10, 1.75, 2.1],
  [0.42, 1.500, 0.815, 0.205, 1.09, 1.6, 2], [0.54, 1.450, 0.832, 0.190, 1.08, 1.7, 2], [0.64, 1.310, 0.868, 0.165, 1.06, 2, 2], [0.72, 1.190, 0.925, 0.120, 1.05, 2, 2], [0.76, 1.120, 0.975, 0.070, 1.05, 2, 2],
];
const T = new Float64Array(8);
function trunk(x, y, z) {
  read(TRUNK, z, T); const up = y > T[3], d = ring(x, y - T[3], T[2], up ? T[0] - T[3] : T[3] - T[1], up ? T[4] : T[5]), over = max(z - 0.76, -0.80 - z);
  return over > 0 ? hypot(max(d, 0), over) : max(d, over * 1);
}

// ---- the neck: a bent line from the breast to behind the ears; how far along, half its depth, half its width above and below the line
export const NECK = { a: [1.205, 0.55], c: [1.375, 0.86], b: [1.640, 1.030] };
const THICK = [[0, 0.330, 0.165], [0.25, 0.284, 0.138], [0.5, 0.232, 0.110], [0.75, 0.187, 0.088], [1, 0.160, 0.078]];
const at = (t) => { const u = 1 - t, { a, c, b } = NECK; return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]; };
const way = (t) => { const u = 1 - t, { a, c, b } = NECK; return [2 * u * (c[0] - a[0]) + 2 * t * (b[0] - c[0]), 2 * u * (c[1] - a[1]) + 2 * t * (b[1] - c[1])]; };
/** How far along the neck a place is (0 the breast, 1 the poll; it runs on past both ends) and how high above its line. */
export function alongNeck(y, z) {
  let t = min(1, max(0, ((y - NECK.a[0]) * 0.44 + (z - NECK.a[1]) * 0.48) / 0.42));
  for (let i = 0; i < 6; i++) { const p = at(t), w = way(t); t = min(1, max(0, t + ((y - p[0]) * w[0] + (z - p[1]) * w[1]) / (w[0] * w[0] + w[1] * w[1]))); }
  const p = at(t), w = way(t), L = hypot(w[0], w[1]), ey = y - p[0], ez = z - p[1]; return [t + (ey * w[0] + ez * w[1]) / (L * L), (ey * w[1] - ez * w[0]) / L];
}
const N = new Float64Array(4);
function neck(x, y, z) {
  if (z < 0.2 || y < 0.7 || z > 1.35) return 9; const [t, v] = alongNeck(y, z); read(THICK, min(1, max(0, t)), N);
  const d = ring(x, v, v > 0 ? N[1] * 0.98 : N[1], N[0], v > 0 ? 1.72 : 1.95), over = max(t - 1, -t) * 0.62; return over > 0 ? hypot(max(d, 0), over) : d;
}

// ---- the head, in its own ways: u from the poll down the face, v out of the forehead
export const HEAD = { o: [1.765, 1.055], pitch: 50 };
const CP = cos(HEAD.pitch * D), SP = sin(HEAD.pitch * D);
export const inHead = (y, z) => { const a = y - HEAD.o[0], b = z - HEAD.o[1]; return [-a * SP + b * CP, a * CP + b * SP]; };
export const fromHead = (u, v) => [HEAD.o[0] - u * SP + v * CP, HEAD.o[1] + u * CP + v * SP];
const SKULL = [ // u, top, underside, half its width, how high it is widest, roundness above and below
  [-0.03, 0.000, -0.130, 0.040, -0.06, 2, 2], [0.04, 0.036, -0.180, 0.070, -0.055, 2.2, 1.9], [0.11, 0.050, -0.222, 0.088, -0.050, 2.6, 1.7], [0.18, 0.054, -0.236, 0.094, -0.040, 2.9, 1.65], [0.25, 0.047, -0.222, 0.082, -0.035, 2.8, 1.7],
  [0.32, 0.037, -0.172, 0.064, -0.035, 2.6, 1.9], [0.40, 0.031, -0.134, 0.053, -0.040, 2.4, 2.1], [0.48, 0.030, -0.118, 0.052, -0.040, 2.3, 2.3], [0.545, 0.024, -0.116, 0.056, -0.040, 2.2, 2.4], [0.592, -0.002, -0.100, 0.046, -0.045, 2.1, 2.3],
];
const S = new Float64Array(8);
function head(x, y, z) {
  if (z < 0.75 || y < 1.05) return 9; const [u, v] = inHead(y, z); read(SKULL, u, S); const up = v > S[3];
  let d = ring(x, v - S[3], S[2], up ? S[0] - S[3] : S[3] - S[1], up ? S[4] : S[5]); const over = max(u - 0.592, -0.03 - u); d = over > 0 ? hypot(max(d, 0), over) : d;
  d = smin(d, egg(x, u, v, 0.068, 0.165, -0.128, 0.030, 0.100, 0.088), 0.018); // the flat round cheek
  d = smin(d, egg(x, u, v, 0.080, 0.150, 0.012, 0.024, 0.050, 0.022), 0.016); // the brow over the eye
  d = smin(d, egg(x, u, v, 0.056, 0.275, -0.052, 0.016, 0.105, 0.013), 0.020); // the ridge of the cheekbone, to the muzzle
  d = smax(d, -egg(x, u, v, 0.108, 0.180, -0.022, 0.022, 0.034, 0.022), 0.014); // where the eye sits
  d = smin(d, egg(x, u, v, 0.043, 0.535, -0.014, 0.020, 0.044, 0.032), 0.024); // the wing of the nostril
    d = smin(d, egg(x, u, v, 0, 0.545, -0.112, 0.034, 0.036, 0.022), 0.022); // the chin
  return d;
}

/** An egg shape at c with half sizes r, straight. */
function egg(x, y, z, cx, cy, cz, rx, ry, rz) { const X = (x - cx) / rx, Y = (y - cy) / ry, Z = (z - cz) / rz, k = sqrt(X * X + Y * Y + Z * Z), g = sqrt((X / rx) ** 2 + (Y / ry) ** 2 + (Z / rz) ** 2); return g < 1e-9 ? -min(rx, ry, rz) : (k * (k - 1)) / g; }
/** A muscle: an egg lying from one place towards another in the side view, [x, y, z] to [y, z]; long, deep, thick. */
const lay = (c, way, r, k) => { const L = hypot(way[0], way[1]); return { c, s: way[0] / L, t: way[1] / L, r, k }; };
function muscle(m, x, y, z) { const a = y - m.c[1], b = z - m.c[2]; return egg(x, a * m.s + b * m.t, a * m.t - b * m.s, m.c[0], 0, 0, m.r[2], m.r[0], m.r[1]); }
/** A bone: a cone with round ends; deep: how much deeper it is from front to back than from side to side. */
function bone(x, y, z, a, b, ra, rb, deep = 1) {
  const bx = b[0] - a[0], by = b[1] - a[1], bz = (b[2] - a[2]) / deep, qx = x - a[0], qy = y - a[1], qz = (z - a[2]) / deep, t = min(1, max(0, (qx * bx + qy * by + qz * bz) / (bx * bx + by * by + bz * bz)));
  return hypot(qx - bx * t, qy - by * t, qz - bz * t) - (ra + (rb - ra) * t);
}

const FRONT = [
  lay([0.112, 1.205, 0.525], [-0.42, 0.25], [0.300, 0.130, 0.078], 0.060), // the shoulder blade
  lay([0.150, 1.035, 0.455], [0.16, 0.20], [0.180, 0.130, 0.078], 0.040), // above the elbow
  lay([0.070, 1.000, 0.665], [1, 0.1], [0.150, 0.095, 0.084], 0.050), // the breast
];
const BACK = [
  lay([0.120, 1.300, -0.480], [-0.26, -0.44], [0.300, 0.165, 0.130], 0.060), // over the hip
  lay([0.140, 1.085, -0.590], [-0.40, 0.14], [0.320, 0.185, 0.120], 0.110), // the thigh
  lay([0.112, 1.050, -0.725], [-0.40, -0.02], [0.290, 0.115, 0.092], 0.040), // behind it, to the seat
  lay([0.150, 0.960, -0.455], [-0.30, 0.06], [0.125, 0.085, 0.060], 0.080), // the stifle
];
function legs(x, y, z) {
  if (z > 0) { // the fore leg
    if (y > 1.02) return 9;
    let d = bone(x, y, z, [0.128, 0.900, 0.455], [0.110, 0.530, 0.455], 0.074, 0.040, 1.22);
    d = smin(d, egg(x, y, z, 0.128, 0.775, 0.488, 0.046, 0.150, 0.050), 0.03); d = smin(d, egg(x, y, z, 0.120, 0.800, 0.405, 0.044, 0.140, 0.045), 0.03);
    d = smin(d, egg(x, y, z, 0.108, 0.480, 0.462, 0.044, 0.068, 0.047), 0.026); d = smin(d, egg(x, y, z, 0.108, 0.500, 0.418, 0.022, 0.035, 0.022), 0.02); // the knee and the knob behind it
    d = smin(d, bone(x, y, z, [0.108, 0.460, 0.458], [0.108, 0.215, 0.452], 0.0275, 0.0265), 0.02); d = smin(d, bone(x, y, z, [0.108, 0.440, 0.424], [0.108, 0.215, 0.420], 0.0175, 0.018), 0.020); // the cannon bone and the sinew
    d = smin(d, egg(x, y, z, 0.108, 0.198, 0.441, 0.036, 0.041, 0.044), 0.018); return smin(d, bone(x, y, z, [0.108, 0.180, 0.452], [0.108, 0.082, 0.505], 0.030, 0.043), 0.022);
  }
  if (y > 1.05) return 9;
  let d = bone(x, y, z, [0.142, 0.930, -0.525], [0.128, 0.610, -0.712], 0.112, 0.045, 1.15);
  d = smin(d, egg(x, y, z, 0.140, 0.810, -0.640, 0.064, 0.150, 0.092), 0.04); d = smin(d, bone(x, y, z, [0.124, 0.840, -0.725], [0.126, 0.640, -0.782], 0.034, 0.021), 0.035); // the big sinew to the hock
  d = smin(d, egg(x, y, z, 0.126, 0.575, -0.716, 0.043, 0.075, 0.050), 0.024); d = smin(d, egg(x, y, z, 0.126, 0.622, -0.776, 0.023, 0.040, 0.030), 0.024); // the hock and its point
  d = smin(d, bone(x, y, z, [0.126, 0.540, -0.716], [0.126, 0.220, -0.702], 0.0315, 0.0285), 0.022); d = smin(d, bone(x, y, z, [0.126, 0.560, -0.760], [0.126, 0.220, -0.734], 0.020, 0.018), 0.022);
  d = smin(d, egg(x, y, z, 0.126, 0.200, -0.712, 0.037, 0.042, 0.046), 0.018); return smin(d, bone(x, y, z, [0.126, 0.182, -0.700], [0.126, 0.082, -0.645], 0.031, 0.044), 0.022);
}

export function flesh(x, y, z) {
  x = abs(x); let d = trunk(x, y, z);
  if (z > 0.05) for (const m of FRONT) d = smin(d, muscle(m, x, y, z), m.k); else for (const m of BACK) d = smin(d, muscle(m, x, y, z), m.k);
  d = smin(d, neck(x, y, z), 0.045); d = smin(d, head(x, y, z), 0.020);
  if (y < 1.05) { const l = legs(x, y, z); d = smin(d, l, y > 0.7 ? 0.035 : 0.02); }
  return d;
}
const E = 0.0015;
export function facing(x, y, z) { const a = flesh(x + E, y, z) - flesh(x - E, y, z), b = flesh(x, y + E, z) - flesh(x, y - E, z), c = flesh(x, y, z + E) - flesh(x, y, z - E), l = hypot(a, b, c) || 1; return [a / l, b / l, c / l]; }

/** The skin as a net of small squares, each point then pulled onto the skin itself. size: metres a square. */
export function net(size = 0.014) {
  const nx = Math.ceil(0.36 / size) * 2 + 1, x0 = -((nx - 1) / 2) * size, y0 = 0.06, z0 = -0.92, ny = Math.ceil(1.80 / size), nz = Math.ceil(2.44 / size), F = new Float32Array(nx * ny * nz), at = (i, j, k) => i + nx * (j + ny * k), half = (nx - 1) / 2;
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = half; i < nx; i++) { const v = flesh(x0 + i * size, y0 + j * size, z0 + k * size); F[at(i, j, k)] = v; F[at(nx - 1 - i, j, k)] = v; }
  const id = new Int32Array(nx * ny * nz).fill(-1), pos = [], tri = [];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let mask = 0, n = 0, X = 0, Y = 0, Z = 0; const c = []; for (let q = 0; q < 8; q++) { c[q] = F[at(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2))]; if (c[q] < 0) mask |= 1 << q; } if (mask === 0 || mask === 255) continue;
    for (const [a, b] of EDGES) if ((c[a] < 0) !== (c[b] < 0)) { const t = c[a] / (c[a] - c[b]); X += (a & 1) + ((b & 1) - (a & 1)) * t; Y += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t; Z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++; }
    let p = [x0 + (i + X / n) * size, y0 + (j + Y / n) * size, z0 + (k + Z / n) * size]; for (let q = 0; q < 2; q++) { const d = flesh(...p), g = facing(...p); p = p.map((v, a) => v - g[a] * d * 0.9); }
    id[at(i, j, k)] = pos.length / 3; pos.push(...p);
  }
  const quad = (a, b, c, d, turn) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (turn) tri.push([a, c, b], [a, d, c]); else tri.push([a, b, c], [a, c, d]); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = F[at(i, j, k)] < 0;
    if (s !== F[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], !s);
    if (s !== F[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], !s);
    if (s !== F[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], !s);
  }
  return { pos, tri };
}
const EDGES = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
