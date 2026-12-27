// Scissors: shapes for cut paper, in metres, x right and y up, the foot at 0,0. A loop is a list of points; a part's
// `cut` is a list of loops, the first its outline and the rest holes through it (toPath writes it as the SVG path the
// game reads). Virgil, AD, 2026-12-27.
export const TAU = Math.PI * 2, { sin, cos, PI, hypot, atan2, abs, min, max } = Math;
const r3 = (v) => Math.round(v * 1000) / 1000;
/** A smooth closed line through the points; [x, y, 1] is a corner. n: how many pieces between two points. */
export function smooth(p, n = 6, closed = true) {
  const out = [], N = p.length, at = (i) => (closed ? p[(i + N) % N] : p[min(N - 1, max(0, i))]);
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const b = at(i), c = at(i + 1), a = b[2] ? b : at(i - 1), d = c[2] ? c : at(i + 2);
    const flat = b[2] && c[2]; for (let k = 0; k < (flat ? 1 : n); k++) { const t = k / n, t2 = t * t, t3 = t2 * t, w = [-0.5 * t3 + t2 - 0.5 * t, 1.5 * t3 - 2.5 * t2 + 1, -1.5 * t3 + 2 * t2 + 0.5 * t, 0.5 * t3 - 0.5 * t2]; out.push([a[0] * w[0] + b[0] * w[1] + c[0] * w[2] + d[0] * w[3], a[1] * w[0] + b[1] * w[1] + c[1] * w[2] + d[1] * w[3], ...(p[0].length > 3 || closed === 'w' ? [] : [])]); }
  }
  if (!closed) out.push(at(N - 1).slice(0, 2)); return out;
}
/** A limb, a trunk, a tail: a line of [x, y, width] with a round end. ends: [round at the start, round at the end] */
export function tube(line, n = 5, ends = [1, 1]) {
  const mid = smooth(line.map((q) => [q[0], q[1]]), n, false), wid = smooth(line.map((q, i) => [i, q[2]]), n, false).map((q) => max(0.004, q[1]) / 2), L = [], R = [];
  mid.forEach((q, i) => { const a = mid[max(0, i - 1)], b = mid[min(mid.length - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; L.push([q[0] + nx * wid[i], q[1] + ny * wid[i]]); R.push([q[0] - nx * wid[i], q[1] - ny * wid[i]]); });
  const cap = (q, from, w, k) => (k ? [1, 2, 3, 4].map((i) => { const a = from - (i / 5) * PI; return [q[0] + cos(a) * w * (k === 1 ? 1 : 1), q[1] + sin(a) * w]; }) : []);
  const e = mid.length - 1, dirE = atan2(L[e][1] - mid[e][1], L[e][0] - mid[e][0]), dirS = atan2(R[0][1] - mid[0][1], R[0][0] - mid[0][0]);
  return [...L, ...cap(mid[e], dirE, wid[e], ends[1]), ...R.reverse(), ...cap(mid[0], dirS, wid[0], ends[0])];
}
export const move = (loop, dx = 0, dy = 0, turn = 0, k = 1, ky = k) => { const c = cos(turn), s = sin(turn); return loop.map(([x, y]) => [dx + x * k * c - y * ky * s, dy + x * k * s + y * ky * c]); };
export const flip = (loop, x0 = 0) => loop.map(([x, y]) => [2 * x0 - x, y]).reverse();
export const area = (l) => l.reduce((k, a, i) => { const b = l[(i + 1) % l.length]; return k + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;
export const within = (l, [x, y]) => { let c = false; for (let i = 0, j = l.length - 1; i < l.length; j = i++) if (l[i][1] > y !== l[j][1] > y && x < ((l[j][0] - l[i][0]) * (y - l[i][1])) / (l[j][1] - l[i][1]) + l[i][0]) c = !c; return c; };
export const gap = (l, [x, y]) => { let d = 1e9; for (let i = 0, j = l.length - 1; i < l.length; j = i++) { const ax = l[j][0], ay = l[j][1], bx = l[i][0] - ax, by = l[i][1] - ay, t = min(1, max(0, ((x - ax) * bx + (y - ay) * by) / (bx * bx + by * by || 1))); d = min(d, hypot(x - ax - bx * t, y - ay - by * t)); } return d; };
/** Of these holes, those that lie wholly in the sheet, `m` from its edge and from each other. */
export function keep(outline, holes, m = 0.03, had = []) { const out = []; for (const h of holes) if (h.every((q) => within(outline, q) && gap(outline, q) > m) && ![...had, ...out].some((o) => within(o, h[0]) || within(h, o[0]) || h.some((q) => gap(o, q) < m * 0.8))) out.push(h); return out; }
/** The same outline drawn in by d (out, if below 0). */
export function inset(l, d) { const s = area(l) > 0 ? 1 : -1, N = l.length, o = l.map((q, i) => { const a = l[(i - 1 + N) % N], b = l[(i + 1) % N], k = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [q[0] - s * d * (b[1] - a[1]) / k, q[1] + s * d * (b[0] - a[0]) / k]; }); return d > 0 ? o.filter((q) => within(l, q) && gap(l, q) > d * 0.93) : o; }
// ---- the cuts
export const dot = (x, y, r, n = 9) => Array.from({ length: n }, (_, i) => [x + cos((i / n) * TAU) * r, y + sin((i / n) * TAU) * r]);
/** A drop: its point at x, y, its round end `len` away along `a` (radians). */
export const drop = (x, y, a, len, w = len * 0.42) => move(smooth([[0, 0, 1], [len * 0.55, -w * 0.42], [len * 0.9, -w * 0.36], [len, 0], [len * 0.9, w * 0.36], [len * 0.55, w * 0.42]], 3), x, y, a);
/** A leaf: pointed at both ends. bend: how much it curls. */
export const leaf = (x, y, a, len, w = len * 0.34, bend = 0) => move(smooth([[0, 0, 1], [len * 0.45, -w / 2 + bend * len], [len, 0, 1], [len * 0.45, w / 2 + bend * len]], 4), x, y, a);
export const star = (x, y, r, k = 5, inner = 0.42, a = PI / 2) => Array.from({ length: k * 2 }, (_, i) => { const q = a + (i * PI) / k, R = i % 2 ? r * inner : r; return [x + cos(q) * R, y + sin(q) * R]; });
export const diamond = (x, y, w, h = w, a = 0) => move([[0, h / 2], [-w / 2, 0], [0, -h / 2], [w / 2, 0]], x, y, a);
export const crescent = (x, y, r, a = 0, fat = 0.55) => { const o = []; for (let i = 0; i <= 12; i++) { const q = -PI * 0.62 + (i / 12) * PI * 1.24; o.push([cos(q) * r, sin(q) * r]); } const e = o[12], b = o[0], cx = r * (1 - fat) - r * 0.92; for (let i = 1; i < 10; i++) { const t = i / 10, y0 = e[1] + (b[1] - e[1]) * t; o.push([e[0] + (r * (1 - fat) - e[0]) * sin(t * PI), y0]); } return move(o, x, y, a); };
/** Many round a middle: f(x, y, outward angle, i). */
export const ring = (x, y, r, k, f, a0 = 0, a1 = TAU) => Array.from({ length: k }, (_, i) => { const a = a0 + ((a1 - a0) * i) / (abs(a1 - a0 - TAU) < 1e-6 ? k : max(1, k - 1)); return f(x + cos(a) * r, y + sin(a) * r, a, i); }).flatMap((q) => (typeof q[0]?.[0] === 'number' ? [q] : q));
export const flower = (x, y, r, k = 8, w = 0.42, heart = 0.2) => [dot(x, y, r * heart, 8), ...ring(x, y, r * (heart + 0.14), k, (a, b, q) => drop(a, b, q, r * (0.86 - heart), r * w))];
/** Many along a line: f(x, y, the line's angle, i, share of the way). */
export const along = (line, k, f, from = 0, to = 1) => { const d = [0]; for (let i = 1; i < line.length; i++) d.push(d[i - 1] + hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1])); const L = d.at(-1), out = []; for (let n = 0; n < k; n++) { const u = from + (to - from) * (k > 1 ? n / (k - 1) : 0.5), s = u * L; let i = 1; while (i < d.length - 1 && d[i] < s) i++; const t = (s - d[i - 1]) / (d[i] - d[i - 1] || 1), a = line[i - 1], b = line[i]; out.push(f(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, atan2(b[1] - a[1], b[0] - a[0]), n, u)); } return out.flatMap((q) => (typeof q[0]?.[0] === 'number' ? [q] : q)); };
/** A sprig: a stem's worth of leaves to both sides. */
export const sprig = (line, k, len, w = 0.36, open = 0.75) => along(smooth(line, 6, false), k, (x, y, a, i, u) => { const l = len * (1 - u * 0.5); return u > 0.96 ? [leaf(x, y, a, l, l * w)] : [leaf(x + cos(a + PI / 2) * len * 0.09, y + sin(a + PI / 2) * len * 0.09, a + open, l, l * w), leaf(x + cos(a - PI / 2) * len * 0.09, y + sin(a - PI / 2) * len * 0.09, a - open, l, l * w)]; });
/** A grid of cuts over a box: f(x, y, i, j), every second row pushed by half. */
export const field = (x0, y0, x1, y1, step, f, sy = step) => { const o = []; for (let j = 0, y = y0; y <= y1; y += sy, j++) for (let i = 0, x = x0 + (j % 2 ? step / 2 : 0); x <= x1; x += step, i++) o.push(f(x, y, i, j)); return o.flatMap((q) => (typeof q[0]?.[0] === 'number' ? [q] : q)); };
/** A cloth's lower edge: from [x0, y] to [x1, y] in k bows that hang by h. Points only, to be put in an outline. */
export const bows = (x0, y0, x1, y1, k, h, n = 5) => { const o = []; for (let i = 0; i < k; i++) for (let j = 0; j <= n; j++) { if (i && !j) continue; const u = (i + j / n) / k; o.push([x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - sin((j / n) * PI) * h]); } return o; };
export const box = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
/** Fewer points where the line is nearly straight: e is how far it may move. */
export function lean(l, e) { const go = (a, b) => { let far = 0, at = -1; const A = l[a], B = l[b % l.length]; for (let i = a + 1; i < b; i++) { const q = l[i], bx = B[0] - A[0], by = B[1] - A[1], t = min(1, max(0, ((q[0] - A[0]) * bx + (q[1] - A[1]) * by) / (bx * bx + by * by || 1e-9))), d = hypot(q[0] - A[0] - bx * t, q[1] - A[1] - by * t); if (d > far) { far = d; at = i; } } return far > e ? [...go(a, at), ...go(at, b)] : [A]; }; const h = l.length >> 1; const o = [...go(0, h), ...go(h, l.length)]; return o.length > 2 ? o : l; }
export const toPath = (cut) => cut.map((l) => 'M' + l.map((q) => q.map(r3).join(' ')).join('L') + 'Z').join('');
