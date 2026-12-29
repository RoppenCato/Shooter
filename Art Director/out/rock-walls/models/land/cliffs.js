// The walls of the gulches: sandstone in hard and soft layers. The hard ones stand out as ledges, the soft ones lie back under them; the wall is split by
// cracks into blocks, its top is worn, dark streaks run down from the ledges where the water comes, and here and there somebody has pecked a sign into them.
// Wade, GD's boxes stop the man and the ball: up to 2.3 m the stone keeps to them (at most 17 cm out, 35 cm in); over his head it does as it likes.
//   buildCliffs(batch, level)      in buildWorld, in place of the props of kind `cliff`. Gives how many triangles.
// The layers run through the whole level at the same heights, so one wall goes on in the next.   Virgil, AD, 2026-12-28.
const { min, max, abs, floor, hypot, sin, cos, sqrt, PI } = Math, mix = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => min(b, max(a, v));
const some = (a, b = 0, c = 0) => { let h = (Math.imul(floor(a) | 0, 374761393) ^ Math.imul(floor(b) | 0, 668265263) ^ Math.imul(floor(c) | 0, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const soft = (x, z, s = 0) => { const i = floor(x), j = floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return mix(mix(some(i, j, s), some(i + 1, j, s), a), mix(some(i, j + 1, s), some(i + 1, j + 1, s), a), b); };

/** The layers from the ground up: [how high its top is, how far it stands out over his head (m), how rough it is, the tint over the rock's own paint]. */
const LAYERS = [
  [2.45, 0.02, 0.10, [1.04, 1.0, 0.95]], [3.25, 0.40, 0.24, [1.24, 1.18, 1.05]], [6.3, -0.35, 0.55, [1.02, 0.93, 0.86]], [7.2, 0.08, 0.34, [1.28, 1.24, 1.12]],
  [10.6, -0.65, 0.70, [1.10, 1.02, 0.94]], [11.5, -0.25, 0.40, [0.86, 0.74, 0.68]], [14.6, -1.0, 0.70, [1.12, 1.06, 0.98]], [99, -0.9, 0.6, [1.26, 1.20, 1.08]],
];
const LOW = [[0.62, -0.02, [0.86, 0.80, 0.78]], [1.02, 0.09, [1.20, 1.13, 1.02]], [1.78, -0.09, [0.98, 0.92, 0.86]], [2.45, 0.05, [1.08, 1.02, 0.95]]]; // the thin beds in the part he stands before: [top, how far out, tint]
const lift = (x, z) => 0.9 * (soft(x * 0.045 + 3, z * 0.045 + 8, 5) - 0.5) + 0.012 * x; // the beds are not level: they dip a little to the west

/** What the rock's wall is strewn with: dark drips, plates, old signs, fallen stones, roots. `tri` lays one triangle. (walls.js uses it too.) */
export function rockHand(tri) {
  const dark = (t, v) => [t[0] * v * 0.92, t[1] * v * 0.96, t[2] * v * 1.06];
  /** Dark drips on a flat three-cornered piece of wall: from its upper edge (p, q) down, thinning out. */
  function drips(T, p, q, seed, tint) {
    const M = floor(some(seed, 1, 51) * 2.3); if (!M) return; const [a, b, c] = T, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], N = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = hypot(...N) || 1, w = hypot(q[0] - p[0], q[2] - p[2]); if (w < 0.7) return;
    const low = T.find((k) => k !== p && k !== q), put = (s, d) => { const x = mix(p[0], q[0], s), y = mix(p[1], q[1], s), z = mix(p[2], q[2], s), low_ = low === undefined ? [x, y, z] : low, e = d; return [mix(x, low_[0], e) + N[0] / l * 0.03, mix(y, low_[1], e) + N[1] / l * 0.03, mix(z, low_[2], e) + N[2] / l * 0.03, 0.9]; };
    const near = low[0] === p[0] && low[2] === p[2] ? 0 : hypot(low[0] - p[0], low[2] - p[2]) < hypot(low[0] - q[0], low[2] - q[2]) ? 0 : 1; // it hangs straight only on the side where the low corner is
    for (let m = 0; m < M; m++) { const s = near ? 1 - 0.5 * some(seed, m, 52) : 0.5 * some(seed, m, 52), g = (0.05 + 0.12 * some(seed, m, 53)) / w, s0 = clamp(s - g, 0.01, 0.99), s1 = clamp(s + g, 0.01, 0.99), d = (0.35 + 0.5 * some(seed, m, 54)) * (1 - abs(s - near) * 0.9), t = dark(tint, 0.44 + 0.22 * some(seed, m, 55)); tri(put(s0, 0.004), put(mix(s, near, 0.15), d), put(s1, 0.004), t, t, t); }
  }
  /** A plate of stone on the wall: a crooked outline, a flat front, its edges sloping back into the wall. */
  function plate(F, X, Z, y, w, h, out, tint, seed, dark_ = 0.42) {
    const K = h < 0.3 ? 6 : 7, P = [], C = [0, 0]; for (let i = 0; i < K; i++) { const a = (i / K) * 2 * PI + 0.5 * some(seed, i, 61), r = 0.82 + 0.3 * some(seed, i, 62); let u = cos(a) * r, v = sin(a) * r; u = Math.sign(u) * abs(u) ** 0.6; v = Math.sign(v) * abs(v) ** 0.6; P.push([u * w / 2, max(0.02 - y + (F.y ?? -9), v * h / 2 + h / 2)]); }
    const at = (u, v, o, k = 0.32) => [X + F.ux * u + F.nx * o, y + v, Z + F.uz * u + F.nz * o, k], tilt = 0.05 * (some(seed, 7, 63) - 0.5), front = P.map(([u, v]) => at(u, v, min(0.17, out + tilt * (u / w) + 0.03 * (some(seed, v * 99, 64) - 0.5)))), back = P.map(([u, v]) => at(u * 1.12, h / 2 + (v - h / 2) * 1.16, -0.22, 0.25)), mid = at(0, h / 2, min(0.17, out + 0.01));
    for (let i = 0; i < K; i++) { const j = (i + 1) % K, up = P[i][1] + P[j][1] > h * 1.1, side = up ? [tint[0] * 1.2, tint[1] * 0.98, tint[2] * 0.72] : tint.map((v) => v * dark_); tri(front[i], front[j], mid, tint, tint, tint); tri(back[i], back[j], front[j], side, side, side); tri(back[i], front[j], front[i], side, side, side); }
  }
  /** An old sign, pecked into a dark plate by the people who were here first: a turning line, a sheep, a sun over steps, a file of men. All drawn here, after no real one. */
  function sign(F, X, Z, y, n) {
    const w = 1.55, h = 1.15; plate(F, X, Z, y, w, h, 0.11, [0.62, 0.55, 0.55], 4242 + n); const pale = [1.75, 1.62, 1.42], at = (u, v) => [X + F.ux * u + F.nx * 0.165, y + h / 2 + v, Z + F.uz * u + F.nz * 0.165, 0.4];
    const line = (Q, wide = 0.034) => { for (let i = 0; i < Q.length - 1; i++) { const [a, b] = [Q[i], Q[i + 1]], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, m = wide * (0.42 + 0.22 * some(n, i, 91)), px = -(b[1] - a[1]) / l * m, py = (b[0] - a[0]) / l * m, ex = (b[0] - a[0]) / l * 0.008, ey = (b[1] - a[1]) / l * 0.008, A = at(a[0] - px - ex, a[1] - py - ey), B1 = at(b[0] - px + ex, b[1] - py + ey), C = at(b[0] + px + ex, b[1] + py + ey), D = at(a[0] + px - ex, a[1] + py - ey); tri(A, B1, C, pale, pale, pale); tri(A, C, D, pale, pale, pale); } };
    const ring = (x, v, r, k = 9) => line(Array.from({ length: k + 1 }, (_, i) => [x + cos(i / k * 2 * PI) * r, v + sin(i / k * 2 * PI) * r]));
    if (n % 3 === 0) { line(Array.from({ length: 27 }, (_, i) => [-0.36 + cos(i * 0.62) * (0.03 + i * 0.0098), 0.06 + sin(i * 0.62) * (0.03 + i * 0.0098)])); for (let m = 0; m < 3; m++) { const x = 0.16 + m * 0.20, v = 0.02 - m * 0.05; ring(x, v + 0.17, 0.035, 6); line([[x, v + 0.13], [x, v - 0.06], [x - 0.05, v - 0.20]]); line([[x, v - 0.06], [x + 0.05, v - 0.20]]); line([[x - 0.08, v + 0.02], [x, v + 0.09], [x + 0.08, v + 0.02]], 0.026); } }
    else if (n % 3 === 1) { for (const [x, v, k] of [[-0.28, -0.06, 1], [0.30, 0.12, 0.72]]) { const S1 = (q) => line(q.map(([a, b]) => [x + a * k, v + b * k]), 0.036 * (0.6 + 0.4 * k)); S1([[-0.20, 0.06], [-0.08, 0.10], [0.12, 0.09], [0.20, 0.13], [0.27, 0.10]]); S1([[-0.20, 0.06], [-0.10, -0.03], [0.10, -0.03], [0.14, 0.09]]); for (const a of [-0.15, -0.09, 0.05, 0.11]) S1([[a, -0.02], [a + 0.01, -0.20]]); S1([[0.20, 0.13], [0.14, 0.27], [0.03, 0.27], [0.01, 0.19]]); } line([[0.05, -0.30], [0.55, -0.28]], 0.024); }
    else { ring(-0.05, 0.14, 0.13, 10); for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI; line([[-0.05 + cos(a) * 0.18, 0.14 + sin(a) * 0.18], [-0.05 + cos(a) * 0.26, 0.14 + sin(a) * 0.26]], 0.028); } line([[-0.55, -0.34], [-0.40, -0.34], [-0.40, -0.25], [-0.25, -0.25], [-0.25, -0.17], [0.10, -0.17], [0.10, -0.25], [0.25, -0.25], [0.25, -0.34], [0.45, -0.34]]); }
  }
  function stone(x, y, z, r, seed, tint = LAYERS[1][3]) {
    const K = 5, h = r * (0.7 + 0.7 * some(seed, 1, 71)), t = tint.map((v) => v * (0.7 + 0.45 * some(seed, 2, 71))), top = t.map((v) => v * 1.12), P = (i, k, yy) => { const a = (i / K) * 2 * PI + seed, q = r * k * (0.75 + 0.5 * some(seed, i % K, 72)); return [x + cos(a) * q, y + yy, z - sin(a) * q, 0.9]; }, c = [x, y + h * 1.06, z, 0.9];
    for (let i = 0; i < K; i++) { tri(P(i, 1, -0.02), P(i + 1, 1, -0.02), P(i + 1, 0.72, h * 0.9), t, t, t); tri(P(i, 1, -0.02), P(i + 1, 0.72, h * 0.9), P(i, 0.72, h * 0.9), t, t, t); tri(P(i, 0.72, h * 0.9), P(i + 1, 0.72, h * 0.9), c, top, top, top); }
  }
  /** Dry roots that hang over the ledge. */
  function roots(F, X, Z, y, seed) {
    for (let m = 0, M = 3 + floor(some(seed, 1, 81) * 4); m < M; m++) { let u = (some(seed, m, 82) - 0.5) * 0.9, o = 0.34 + 0.14 * some(seed, m, 83), v = 0.12; const L = 0.7 + 1.3 * some(seed, m, 84), S0 = 5, t = [0.62, 0.50, 0.42]; for (let i = 0; i < S0; i++) { const w = 0.030 * (1 - i / S0) + 0.006, u1 = u + (some(seed, m * 9 + i, 85) - 0.5) * 0.30, v1 = v - L / S0, o1 = i === 0 ? o + 0.10 : max(0.14, o - 0.07), w1 = 0.030 * (1 - (i + 1) / S0) + 0.004, at = (uu, vv, oo) => [X + F.ux * uu + F.nx * oo, y + vv, Z + F.uz * uu + F.nz * oo, 1]; tri(at(u - w, v, o), at(u1 - w1, v1, o1), at(u1 + w1, v1, o1), t, t, t); tri(at(u - w, v, o), at(u1 + w1, v1, o1), at(u + w, v, o), t, t, t); u = u1; v = v1; o = o1; } }
  }
  return { drips, plate, sign, stone, roots };
}

export function buildCliffs(batch, level) {
  const all = (level.view.props ?? []).filter((p) => p.kind === 'cliff'), B = all.map((p) => { const [w, h, d] = p.size ?? [10, 10, 10]; return { x0: p.x - w / 2, x1: p.x + w / 2, z0: p.z - d / 2, z1: p.z + d / 2, y: p.y ?? 0, h, thin: clamp((min(w, d) - 2.4) / 6, 0.08, 1), seed: p.seed ?? 1 }; });
  if (!B.length) return 0; const square = (x, z) => batch.part(`rock@${floor(x / 48)}/${floor(z / 48)}`); let n = 0; // in squares of 48 metres, so the rock behind him costs nothing
  const within = (x, y, z, m, but) => B.some((b) => b !== but && x > b.x0 + m && x < b.x1 - m && z > b.z0 + m && z < b.z1 - m && y < b.y + b.h - 1.4 && y > b.y - 1);
  const [w0, n0, e0, s0] = level.bounds ?? [-1e9, -1e9, 1e9, 1e9], beyond = (x, z) => x < w0 || x > e0 || z < n0 || z > s0; // what looks out of the level is seen by nobody
  // where he can stand: a flood over a grid of 1 metre from where he starts, stopped by the rock; then a place every five metres looks at each block of wall
  const seen = new Set(), eyes = []; { const st = level.spawn ?? {}, key = (i, j) => i * 4096 + j, free = (i, j) => { const x = i, z = j; return !beyond(x, z) && !B.some((b) => x > b.x0 - 0.1 && x < b.x1 + 0.1 && z > b.z0 - 0.1 && z < b.z1 + 0.1); };
    let i0 = floor(st.x ?? 0), j0 = floor(st.z ?? 0); for (let r = 0; r < 12 && !free(i0, j0); r++) j0++; if (level.bounds && free(i0, j0)) { const todo = [[i0, j0]]; seen.add(key(i0, j0)); while (todo.length) { const [i, j] = todo.pop(); if (i % 5 === 0 && j % 5 === 0) eyes.push([i, j]); for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!seen.has(key(i + a, j + c)) && free(i + a, j + c)) { seen.add(key(i + a, j + c)); todo.push([i + a, j + c]); } } } }
  const cut = (x, y, z, X, Y, Z, b) => { let t0 = 0, t1 = 1; for (const [o, d, lo, hi] of [[x, X - x, b.x0 + 2, b.x1 - 2], [z, Z - z, b.z0 + 2, b.z1 - 2], [y, Y - y, -9, b.y + b.h - 2.6]]) { if (lo >= hi) return false; if (abs(d) < 1e-6) { if (o < lo || o > hi) return false; continue; } const u = (lo - o) / d, v = (hi - o) / d; t0 = max(t0, min(u, v)); t1 = min(t1, max(u, v)); if (t0 >= t1) return false; } return true; };
  const looked = (x, y, z, nx, nz) => !eyes.length || eyes.some(([X, Z]) => (X - x) * nx + (Z - z) * nz > 0.2 && [[1.65, 2.2], [1.65, 7], [1.65, 12], [11, 8]].some(([e, t]) => !B.some((b) => cut(x, y + t, z, X, e, Z, b))));
  const S = 4.2, tri = (a, b, c, ta, tb, tc) => { // each corner: [x, y, z, how much sky]
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], N = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = hypot(...N); if (l < 1e-6) return; n++; const P = square((a[0] + b[0] + c[0]) / 3, (a[2] + b[2] + c[2]) / 3);
    const ax = abs(N[0]), ay = abs(N[1]), az = abs(N[2]); for (const [q, t] of [[a, ta], [b, tb], [c, tc]]) { P.pos.push(q[0], q[1], q[2]); P.nor.push(N[0] / l, N[1] / l, N[2] / l); if (ay > ax && ay > az) P.uv.push(q[0] / S, q[2] / S); else if (ax >= az) P.uv.push(q[2] / S, q[1] / S); else P.uv.push(q[0] / S, q[1] / S); P.col.push(t[0], t[1], t[2]); P.sky.push(q[3] ?? 1); }
  };
  const { drips, plate, sign, stone, roots } = rockHand(tri);
  const signs = []; buildCliffs.signs = signs; // (where they are, for whoever looks for them)
  for (const b of B) {
    const W = b.x1 - b.x0, D = b.z1 - b.z0, top = b.h, k = b.thin;
    // the columns round it: where the wall is split into blocks, by the world's own metres, two corners to each block, so that a crack can lie between them
    const cols = [], faces = [], side = (ax, az, bx, bz, nx, nz) => {
      const L = hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, cuts = []; let t = 1.3 + 0.8 * some(ax * 3, az * 3, 1); while (t < L - 1.6) { cuts.push(t); const X = ax + ux * t, Z = az + uz * t; t += 2.4 + 4.4 * some(X * 5, Z * 5, 2) ** 1.3; }
      const ends = [0.55, ...cuts, L - 0.55], put = (at, block, i) => cols.push({ x: ax + ux * at, z: az + uz * at, nx, nz, ux, uz, block, jog: i > 0 && i < ends.length - 1 ? 1 + floor(some(floor((ax + ux * ends[i]) * 7), floor((az + uz * ends[i]) * 7), 13) * 9999) : 0 }); faces.push({ ax, az, ux, uz, nx, nz, L }); cols.push({ x: ax, z: az, nx: 0, nz: 0, corner: true, dx: (nx + (ux ? -ux : 0)), dz: (nz + (uz ? -uz : 0)), block: some(ax, az, 7) });
      for (let i = 0; i < ends.length - 1; i++) { const at = (ends[i] + ends[i + 1]) / 2, from = cols.length, see = [at, ends[i] + 0.2, ends[i + 1] - 0.2].some((q) => looked(ax + ux * q + nx * 0.4, b.y, az + uz * q + nz * 0.4, nx, nz)), s = some(floor(ax * 7 + nz * 31), i, 3), g = 0.05 + 0.16 * some(i, floor(az * 5 + nx * 17), 4) ** 2; put(ends[i] + g, s, i); if (ends[i + 1] - ends[i] > 3.0) put(mix(ends[i], ends[i + 1], 0.35 + 0.3 * s), (s * 1.7 + 0.31) % 1); put(ends[i + 1] - g, (s + 0.24 * (some(i, 9, floor(ax)) - 0.5) + 1) % 1, i + 1); if (i < ends.length - 2) { const q = some(i, floor(ax + az), 5), lo = floor(q * 4.99), hi = lo + 1 + floor(some(i, floor(ax - az), 6) * 3.99); put(ends[i + 1], s, i + 1); Object.assign(cols[cols.length - 1], { from: lo < 2 ? 0 : lo, to: hi, wide: 0.6 + 0.4 * q }); } for (let c = from; c < cols.length; c++) cols[c].see = see; }
    };
    side(b.x0, b.z1, b.x1, b.z1, 0, 1); side(b.x1, b.z1, b.x1, b.z0, 1, 0); side(b.x1, b.z0, b.x0, b.z0, 0, -1); side(b.x0, b.z0, b.x0, b.z1, -1, 0);
    // the rows: foot, two at the height of his eyes, then each layer's lip and the hollow over it
    const rows = [{ y: -0.35, l: 0, f: 0, bed: 0 }]; LOW.forEach(([y], i) => { if (i) rows.push({ y: LOW[i - 1][0] + 0.015, l: 0, f: i * 2, bed: i, low: true }); if (i < LOW.length - 1) rows.push({ y, l: 0, f: i * 2 + 1, bed: i, high: true }); }); for (let l = 0; l < LAYERS.length; l++) { const y0 = l ? LAYERS[l - 1][0] : 0, y1 = LAYERS[l][0]; if (y0 > top - 1.0) break; const last = y1 > top - 1.0; if (l) rows.push({ y: y0 + 0.02, l, low: true }); if (l && y1 - y0 > 1.4) rows.push({ y: mix(y0, min(y1, top), 0.52), l, mid: true }); rows.push({ y: last ? top : y1, l, high: true, last }); if (last) break; }
    const place = (c, r) => { const open = c.wide && r.l >= c.from && r.l <= c.to ? c.wide : 0;
      const L = LAYERS[r.l], dip = r.f !== undefined || r.last ? 0 : lift(c.x, c.z), y = b.y + r.y + (r.f ? 0.13 * (some(c.x * 9, c.z * 9, r.f + (r.low ? -1 : 0)) - 0.5) + 0.35 * (soft(c.x * 0.16, c.z * 0.16, 31) - 0.5) : 0) + dip * min(1, r.y / 3) + (r.last ? 1.3 * (soft(c.x * 0.3, c.z * 0.3, 6) - 0.7) + 0.5 * (c.block - 0.5) - 0.5 * open : 0);
      const own = (c.block * 0.6 + 0.4 * some(c.block * 97, r.l, 21)), bay = 1.9 * (soft(c.x * 0.13 + 40, c.z * 0.13 + 9, 11) - 0.5) * clamp((r.y - 2.6) / 4) * k; let o = L[1] * (L[1] < 0 ? k : 1) + bay + L[2] * (own - 0.5) * 1.6 * min(1, k * 1.6) + (r.mid ? 0.12 : 0) - (r.last ? 0.28 : 0) + 0.12 * (some(c.x * 11, c.z * 11, r.l * 3 + (r.mid ? 1 : 0)) - 0.5); if (open) o -= (r.l ? 0.6 : 0.30) * open * min(1, k * 2);
      if (r.l === 0) o = clamp(o - 0.05 + LOW[r.bed ?? 3][1] * (0.6 + 0.8 * some(c.block * 77, r.bed ?? 3, 23)), -0.30, 0.13); else if (y - b.y < 2.75) o = min(o, 0.17); o = max(o, -min(1.9, min(W, D) * 0.36)); if (r.f === 0) o = max(o, -0.12) + 0.02;
      const go = c.jog ? (some(c.jog, r.f !== undefined ? floor((r.f + 1) / 2) : r.l * 2 + (r.mid ? 1 : 0), 17) - 0.5) * (r.l ? 1.15 : 0.55) : 0; const sky = (0.38 + 0.5 * clamp(r.y / top) ** 1.5) * (open ? 0.45 : 1) * (r.low && r.l && LAYERS[r.l - 1][1] < L[1] ? 0.55 : 1) * (r.f === 0 ? 0.75 : 1); return c.corner ? [c.x + c.dx * (o - 0.30), y, c.z + c.dz * (o - 0.30), sky] : [c.x + c.nx * o + (c.ux ?? 0) * go, y, c.z + c.nz * o + (c.uz ?? 0) * go, sky];
    };
    const net = rows.map((r) => cols.map((c) => place(c, r))), hue = (r, c, v) => { const T = r.l === 0 ? LOW[r.bed ?? 3][2] : LAYERS[r.l][3], t = v === 0.8 ? [T[0] * 1.25, T[1], T[2] * 0.7] : T, q = v * (0.95 + 0.10 * c.block) * (c.wide && r.l >= c.from && r.l <= c.to ? 0.62 : 1); return [t[0] * q, t[1] * q, t[2] * q]; };
    for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < cols.length; j++) {
      const j1 = (j + 1) % cols.length, a = net[i][j], e = net[i][j1], f = net[i + 1][j1], g = net[i + 1][j], mx = (a[0] + f[0]) / 2, my = (a[1] + f[1]) / 2, mz = (a[2] + f[2]) / 2; if ((i < rows.length - 4 && !(cols[j].see || cols[j1].see)) || within(mx, my, mz, 0.25, b) || beyond(mx + (cols[j].nx || cols[j1].nx) * 1.2, mz + (cols[j].nz || cols[j1].nz) * 1.2)) continue;
      const R = rows[i + 1], under = rows[i].high && R.low, foot = i === 0, v = under ? ((R.l ? LAYERS[R.l][1] - LAYERS[rows[i].l][1] : LOW[R.bed][1] - LOW[rows[i].bed][1]) > 0 ? 0.55 : 0.8) : 1, r0 = under ? R : rows[i], A = hue(r0, cols[j], v * (foot ? 0.80 : 1)), E = hue(r0, cols[j1], v * (foot ? 0.80 : 1)), F = hue(R, cols[j1], v), G = hue(R, cols[j], v);
      if (some(i, j, 3) < 0.5) { tri(a, e, f, A, E, F); tri(a, f, g, A, F, G); } else { tri(a, e, g, A, E, G); tri(e, f, g, E, F, G); }
      if (R.l && !under && !foot && (R.mid || R.high)) drips(some(i, j, 3) < 0.5 ? [a, f, g] : [e, f, g], g, f, R.l * 100 + j + b.seed * 31, LAYERS[R.l][3]);
    }
    // the part he stands before: plates that have not come off yet, small shelves, what has fallen, and a sign here and there
    for (const F of faces) for (let t = 0.8 + 1.5 * some(F.ax * 3, F.az * 3, 41), i = 0; t < F.L - 0.8; i++) {
      const q = (c) => some(floor((F.ax + F.ux * t) * 13), floor((F.az + F.uz * t) * 13), c), X = F.ax + F.ux * t, Z = F.az + F.uz * t, out = [X + F.nx * 0.7, Z + F.nz * 0.7]; t += 1.0 + 1.9 * q(1);
      if (within(out[0], b.y + 1, out[1], 0, null) || beyond(...out) || (seen.size && !seen.has(floor(X + F.nx * 1.5) * 4096 + floor(Z + F.nz * 1.5)) && !seen.has(floor(X + F.nx * 2.5) * 4096 + floor(Z + F.nz * 2.5)))) continue;
      if (signs.length < 4 && q(20) < 0.16 && t < F.L - 1.4 && !signs.some(([x, z]) => hypot(x - X, z - Z) < 34)) { sign(F, X, Z, b.y + 0.85, signs.length); signs.push([X, Z, F.nx, F.nz]); t += 0.8; continue; }
      const kind = q(2), tone = LAYERS[0][3].map((v) => v * (q(3) < 0.4 ? 0.72 : 1.12 + 0.25 * q(3)));
      if (kind < 0.40) plate(F, X, Z, b.y + 0.15 + 1.6 * q(4), 0.5 + 0.9 * q(5), 0.35 + 0.75 * q(6), 0.09 + 0.08 * q(7), tone, floor(q(8) * 9999)); // a plate
      else if (kind < 0.72) plate(F, X, Z, b.y + 0.35 + 1.5 * q(4), 0.9 + 1.7 * q(5), 0.12 + 0.16 * q(6), 0.13 + 0.04 * q(7), tone.map((v) => v * 1.12), floor(q(8) * 9999)); // a shelf of harder stone
      else if (kind < 0.86) plate(F, X, Z, b.y + 0.25, 0.7 + 0.8 * q(5), 0.55 + 0.7 * q(6), 0.16, tone, floor(q(8) * 9999)); // what leans at the foot
      if (q(9) < 0.75) for (let m = 0, M = 1 + floor(q(10) * 4); m < M; m++) { const r = 0.05 + 0.17 * some(q(11) * 999, m, 3) ** 2, u = 2.2 * (some(q(11) * 999, m, 4) - 0.5), off = 0.05 + r * 0.6 + 0.5 * some(q(11) * 999, m, 5) ** 2, x = X + F.ux * u + F.nx * off, z = Z + F.uz * u + F.nz * off; if (level.id !== 'bitter-wells' && !within(x, b.y + 0.5, z, -0.02, null)) stone(x, b.y, z, r, floor(q(12) * 9999) + m); }
      if (q(13) < 0.10) roots(F, X, Z, b.y + 3.15, floor(q(14) * 9999));
    }
    // the top: a ring further in and a little higher, then flat
    const rim = net[rows.length - 1], cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2, up = LAYERS[1][3], inner = rim.map((q, j) => { const d = hypot(q[0] - cx, q[2] - cz) || 1, m = min(2.2, min(W, D) * 0.22); return [q[0] - ((q[0] - cx) / d) * m, b.y + top + 0.25 + 0.5 * some(j, b.seed, 8), q[2] - ((q[2] - cz) / d) * m, 1]; }), mid = [cx, b.y + top + 0.5, cz, 1];
    for (let j = 0; j < cols.length; j++) { const j1 = (j + 1) % cols.length; if (!within(rim[j][0], rim[j][1] + 1.5, rim[j][2], 0.4, b)) { tri(rim[j], rim[j1], inner[j1], up, up, up); tri(rim[j], inner[j1], inner[j], up, up, up); } tri(inner[j], inner[j1], mid, up, up, up); }
    // a core well inside: no light comes through at the foot or in the corners
    const g = min(2.2, min(W, D) * 0.4); batch.box('rock', b.x0 + g, b.y - 0.5, b.z0 + g, b.x1 - g, b.y + top - 1.5, b.z1 - g, { sky: 0.3 });
  }
  return n;
}
