// What the old mission is built with: walls cut round Wade, GD's own holes, thick lime-washed mud with worn corners, floors of burnt clay,
// round beams, candles. In the plan's own metres: x east, z south, y up.   Virgil, AD, 2026-12-28.
import { Mesh, hex, dim } from '../houses/mesh.js';
import { cutRects } from '../houses/shell.js';
import { arch, glow } from '../queen/build.js';
export { Mesh, hex, dim, cutRects, arch, glow };
export const { PI, sin, cos, abs, min, max, floor, hypot, sqrt, round } = Math, TAU = 2 * PI;
export const lerp = (a, b, t) => a + (b - a) * t, some = (a, b = 0) => { const s = (round(sin(a * 127.1 + b * 311.7 + 7.3) * 1e10) / 1e10) * 43758.5453; return s - floor(s); /* rounded: browsers differ in the last digit of a sine, and the light is matched by the count of corners */ }, pick = (l, a, b = 0) => l[floor(some(a, b) * l.length) % l.length];
export const mix = (a, b, t) => { const p = hex(a), q = hex(b); return p.map((v, i) => lerp(v, q[i], t)); };
export const smooth = (a, b, v) => { const t = max(0, min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Soft noise over space, 0 to 1. */
export function cloud(x, y, z) { const f = (v) => { const i = floor(v), t = v - i; return [i, t * t * (3 - 2 * t)]; }, [i, a] = f(x), [j, b] = f(y), [k, c] = f(z), h = (p, q, r) => some(p * 1.31 + r * 7.7, q * 2.17 - r * 3.1); let s = 0; for (const [p, u] of [[0, 1 - a], [1, a]]) for (const [q, v] of [[0, 1 - b], [1, b]]) for (const [r, w] of [[0, 1 - c], [1, c]]) s += h(i + p, j + q, k + r) * u * v * w; return s; }

export const COL = { lime: '#dccaa6', west: '#b3a486', white: '#e4dcc8', mud: '#c78d5c', mud2: '#a86f45', brick: '#b0633f', brick2: '#8f5136', tile: ['#b8714c', '#a8623f', '#c58259', '#9c5a3b', '#b36a45', '#bd7a55'], teal: '#4d8583', teal2: '#79a39a', deep: '#2f5a5e', ochre: '#cf9a45', gold: '#e2b152', gold2: '#b57f2f', rose: '#b0694e', dark: '#4b372c', beam: '#7a5a40', beam2: '#94704e', iron: '#3b3a3c', linen: '#f3ead6', cream: '#e9dab4', green: '#7d8a4e' };
const TURN = { s: 0, n: PI, e: PI / 2, w: -PI / 2 };
/** Where on the painted surface a piece of a lime-washed wall lies: the brush's long strokes, three times their size, so that a wall is calm. They turn round
 *  every TALL metres, so the picture's own edge is never on a wall: no piece may reach over such a height. */
export const TALL = 3.9; const up = (y) => { const t = ((y / TALL) % 2 + 2) % 2; return 0.03 + 0.94 * (t > 1 ? 2 - t : t); };
export const lime = (x0, y0, x1, y1, L = 'cloth') => { if (L !== 'cloth') return { uv: [x0, y0] }; const k = floor((y0 + y1) / 2 / TALL) * TALL, a = up(k + 1e-6) < 0.5 ? 1 : -1, v = (y) => (a > 0 ? 0.03 : 0.97) + (a * 0.94 * (y - k)) / TALL; return { sub: [x0 / 4.1, v(y0), x1 / 4.1, v(y1)] }; };
/** A lime-washed wall over a round opening, seen from both sides, d thick, with the opening's own vault: from the spring line ys up to y1. */
export function vault(m, x0, x1, ys, y1, z, d, tint, o = {}) { const c = (x0 + x1) / 2, r = (x1 - x0) / 2, k = o.k ?? 1, n = o.n ?? 12, P = (i) => { const a = PI - (PI * i) / n; return [c + cos(a) * r, ys + sin(a) * r * k]; }, S = lime(0, ys, 0, y1).sub, V = (y) => S[1] + ((S[3] - S[1]) * (y - ys)) / (y1 - ys);
  for (let i = 0; i < n; i++) { const A = P(i), B = P(i + 1), f = (a, b, zz) => { const y = [a[1], b[1]], put = (p, u) => m.vert([p[0], p[1], zz], [0, 0, zz === z ? 1 : -1], u[0], u[1], 5, hex(tint), [15, 15, 15, 15]); const i0 = put(a, [a[0] / 4.1, V(y[0])]), i1 = put(b, [b[0] / 4.1, V(y[1])]), i2 = put([b[0], y1], [b[0] / 4.1, V(y1)]), i3 = put([a[0], y1], [a[0] / 4.1, V(y1)]); m.idx.push(i0, i1, i2, i0, i2, i3); }; if (y1 - min(A[1], B[1]) > 0.004) { f(A, B, z); if (d) f(B, A, z - d); } if (d) m.quad([A[0], A[1], z - d], [B[0], B[1], z - d], [B[0], B[1], z], [A[0], A[1], z], 'plaster', { tint: o.under ?? dim(tint, 0.9) }); } }
/** Turns the mesh so that the face at (x, z) looks out to `side`: local x runs to the right as one looks at it, +z comes out of the wall. */
export const facing = (m, side, x, y, z, fn) => { m.push(x, y, z, TURN[side]); fn(m); m.pop(); return m; };
/** World place along a wall to the face's own x. */
export const local = (side, c, u) => (side === 's' || side === 'w' ? u - c : c - u);
/** The holes in the wall whose face stands at q and looks out to `side`, from a to b; x along the face from its middle. */
export function holesOn(plan, side, q, a, b, y0 = -1, y1 = 99) {
  const X = side === 's' || side === 'n', dir = side === 's' || side === 'e' ? 1 : -1, c = (a + b) / 2, out = [];
  for (const w of plan.walls) { if (w.axis !== (X ? 'x' : 'z') || abs(w.c + (dir * w.w) / 2 - q) > 0.07) continue; for (const h of w.holes) if (h.at > a - 0.01 && h.at < b + 0.01 && h.y1 > y0 && h.y0 < y1) out.push({ x: local(side, c, h.at), y0: h.y0, y1: h.y1, w: h.w, glass: !!h.glass, door: h.door, t: w.w, at: h.at }); }
  return out;
}
/** The parts of [a, b] left free by the holes that reach into the heights y0 to y1. */
export function free(a, b, H, y0, y1, pad = 0) { let L = [[a, b]]; for (const h of H) if (h.y0 < y1 - 0.001 && h.y1 > y0 + 0.001) L = L.flatMap(([p, q]) => { const l = h.x - h.w / 2 - pad, r = h.x + h.w / 2 + pad; return r <= p || l >= q ? [[p, q]] : [[p, l], [r, q]].filter(([u, v]) => v - u > 0.01); }); return L; }

/**
 * One face of a wall: at q, looking out to `side`, from a to b along it. rows: [[y0, y1, surface, tint, split], ..]. o.holes: other holes than the plan's;
 * o.inset [left, right]: the corners that a round strip takes over; o.splay: how far a window opens into the room; o.reveal: the tint of the thickness;
 * o.on(m, half, holes): what is painted or set on it, in the face's own metres. Draws the wall's thickness up to its middle.
 */
export function face(m, plan, side, q, a, b, rows, o = {}) {
  const X = side === 's' || side === 'n', c = (a + b) / 2, half = (b - a) / 2, H = o.holes ?? holesOn(plan, side, q, a, b, rows[0][0], rows[rows.length - 1][1]), [il, ir] = o.inset ?? [0, 0], sp = o.splay ?? 0;
  facing(m, side, X ? c : q, 0, X ? q : c, () => {
    const cuts = H.map((h) => { const s = h.glass ? sp : 0; return [h.x - h.w / 2 - s, h.y0 - s * 1.4, h.x + h.w / 2 + s, h.y1 + s * 0.6]; });
    for (const [y0, y1, L, tint, split] of rows) for (const [x0, v0, x1, v1] of cutRects([-half + il, y0, half - ir, y1], cuts)) m.quad([x0, v0, 0], [x1, v0, 0], [x1, v1, 0], [x0, v1, 0], L, { tint, split: split ?? o.split ?? 1.1, ...lime(x0 + c, v0, x1 + c, v1, L) });
    for (const h of H) { if (h.round) continue; const s = h.glass ? sp : 0, d = -(o.deep ?? h.t / 2), t = o.reveal ?? rows[rows.length - 1][3], l = h.x - h.w / 2, r = h.x + h.w / 2, y0 = h.y0, y1 = h.y1, L = o.revealL ?? 'plaster', k = { tint: t, split: 1.2 }, u = { tint: dim(t, 0.94) };
      m.quad([l - s, y0 - s * 1.4, 0], [l, y0, d], [l, y1, d], [l - s, y1 + s * 0.6, 0], L, k); m.quad([r, y0, d], [r + s, y0 - s * 1.4, 0], [r + s, y1 + s * 0.6, 0], [r, y1, d], L, k); m.quad([l, y1, d], [r, y1, d], [r + s, y1 + s * 0.6, 0], [l - s, y1 + s * 0.6, 0], L, u); if (h.glass) m.quad([l - s, y0 - s * 1.4, 0], [r + s, y0 - s * 1.4, 0], [r, y0, d], [l, y0, d], L, k); }
    o.on?.(m, half, H);
  });
  return m;
}
/** Runs a cross-section along a path. path: [[x, z, nx, nz], ..], going so that out is to the right hand's side (south wall to the east, east wall to the north); prof: [[out, y, nOut, nUp, tint?], ..] from the foot up. */
export function sweep(m, path, prof, L, o = {}) {
  let s = 0; for (let i = 0; i < path.length - 1; i++) { const A = path[i], B = path[i + 1], w = hypot(B[0] - A[0], B[1] - A[1]); if (w < 1e-5 && !o.fan) { continue; } let r = 0;
    for (let j = 0; j < prof.length - 1; j++) { const p = prof[j], q = prof[j + 1], P = (V, e) => [V[0] + V[2] * e[0], e[1] + (o.wave ? o.wave(V[0], V[1], e[1]) : 0), V[1] + V[3] * e[0]], N = (V, e) => { const l = hypot(e[2], e[3]) || 1; return [(V[2] * e[2]) / l, e[3] / l, (V[3] * e[2]) / l]; }, h = hypot(q[0] - p[0], q[1] - p[1]);
      m.quad(P(A, p), P(B, p), P(B, q), P(A, q), L, { tint: q[4] ?? o.tint, normals: [N(A, p), N(B, p), N(B, q), N(A, q)], uv: [s, r], split: o.split }); r += h; }
    s += w; }
  return m;
}
/** A rectangle's outline with round corners, as a path for `sweep`. sides: which of them ('senw', in this order); step: no piece longer than this. */
export function outline(x0, z0, x1, z1, r = 0.12, o = {}) {
  const n = o.n ?? 3, S = o.sides ?? 'senw', st = o.step ?? 2, out = [], K = { s: [[x0 + r, z1], [x1 - r, z1], [0, 1], [x1 - r, z1 - r]], e: [[x1, z1 - r], [x1, z0 + r], [1, 0], [x1 - r, z0 + r]], n: [[x1 - r, z0], [x0 + r, z0], [0, -1], [x0 + r, z0 + r]], w: [[x0, z0 + r], [x0, z1 - r], [-1, 0], [x0 + r, z1 - r]] }, all = S.length === 4;
  [...S].forEach((k, i) => { let [A, B] = K[k]; const [, , N, C] = K[k]; if (!all && i === 0) A = { s: [x0, z1], e: [x1, z1], n: [x1, z0], w: [x0, z0] }[k]; if (!all && i === S.length - 1) B = { s: [x1, z1], e: [x1, z0], n: [x0, z0], w: [x0, z1] }[k];
    const l = hypot(B[0] - A[0], B[1] - A[1]), c = max(1, Math.ceil(l / st)); for (let j = 0; j <= c; j++) out.push([lerp(A[0], B[0], j / c), lerp(A[1], B[1], j / c), ...N]);
    if (all || i < S.length - 1) { const a0 = { s: 0, e: 1, n: 2, w: 3 }[k]; for (let j = 1; j < n; j++) { const a = ((a0 + j / n) * PI) / 2, nx = sin(a), nz = cos(a); out.push([C[0] + nx * r, C[1] + nz * r, nx, nz]); } if (all && i === 3) out.push([...K.s[0], 0, 1]); } });
  return out;
}
/** A block of mud: round corners, and rows of paint [[y, out, tint], ..] from its foot to its top. o.lid: closed on top. */
export function block(m, x0, z0, x1, z1, rows, o = {}) {
  const r = o.r ?? 0.1, P = outline(x0, z0, x1, z1, r, { n: o.n ?? 2, step: o.step ?? 3 }), L = o.L ?? 'plaster';
  for (let i = 0; i < rows.length - 1; i++) { const [ya, da] = rows[i], [yb, db, t] = rows[i + 1], w = yb - ya, d = db - da, l = hypot(w, d); if (l < 1e-6) continue; sweep(m, P, [[da, ya, w / l, -d / l], [db, yb, w / l, -d / l]], L, { tint: t ?? rows[i][2] ?? o.tint, split: o.split }); }
  if (o.lid !== false) { const [y, d, t] = rows[rows.length - 1], q = P.map((p) => [p[0] + p[2] * d, y, p[1] + p[3] * d]), c = [(x0 + x1) / 2, y, (z0 + z1) / 2]; for (let i = 0; i < q.length - 1; i++) if (hypot(q[i][0] - q[i + 1][0], q[i][2] - q[i + 1][2]) > 1e-4) m.tri(c, q[i], q[i + 1], L, { tint: o.lidTint ?? t }); }
  return m;
}
/** A floor of burnt clay, tile by tile, none quite like the next. */
export function clay(m, x0, z0, x1, z1, y, size = 0.6, o = {}) { const nx = max(1, round((x1 - x0) / size)), nz = max(1, round((z1 - z0) / size)), a = (x1 - x0) / nx, b = (z1 - z0) / nz, T = o.tints ?? COL.tile; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = x0 + i * a, z = z0 + j * b; if (o.skip?.(x + a / 2, z + b / 2)) continue; const worn = o.worn ? o.worn(x + a / 2, z + b / 2) : 0; m.quad([x, y, z + b], [x + a, y, z + b], [x + a, y, z], [x, y, z], 'plaster', { tint: mix(dim(pick(T, x * 3.1, z * 1.7), 0.92 + 0.16 * some(z, x)), '#dcae84', worn), edge: true }); } return m; }
/** A flat lid seen from below (a ceiling), or from above with o.up. */
export const lid = (m, x0, z0, x1, z1, y, L, tint, o = {}) => (o.up ? m.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], L, { tint, split: o.split ?? 1.4, turn: o.turn }) : m.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], L, { tint, split: o.split ?? 1.4, turn: o.turn }));
/** A peeled trunk as a roof beam. */
export const viga = (m, p, q, r = 0.12, k = 0, n = 6) => m.rod(p, q, r * (0.94 + 0.14 * some(k, 2)), r * (0.9 + 0.14 * some(k, 5)), n, 'wood', { tint: dim(k % 3 ? COL.beam : COL.beam2, 0.92 + 0.16 * some(k)), caps: true, capTint: '#c39a6b' });
/** A bracket under a beam's end, sawn in two curls: against a wall behind it (local z 0), w wide. */
export function corbel(m, w = 0.2, len = 0.62, h = 0.34, tint = COL.beam2, paint = COL.teal) { const P = [[0, 0], [len, 0], [len, -h * 0.24], [len * 0.8, -h * 0.5], [len * 0.55, -h * 0.5], [len * 0.36, -h * 0.95], [0, -h]], a = w / 2; for (let i = 1; i < P.length - 1; i++) { const A = P[0], B = P[i], C = P[i + 1]; m.tri([a, A[1], A[0]], [a, C[1], C[0]], [a, B[1], B[0]], 'wood', { tint }); m.tri([-a, A[1], A[0]], [-a, B[1], B[0]], [-a, C[1], C[0]], 'wood', { tint }); } for (let i = 1; i < P.length - 1; i++) { const B = P[i], C = P[i + 1]; m.quad([-a, C[1], C[0]], [a, C[1], C[0]], [a, B[1], B[0]], [-a, B[1], B[0]], 'wood', { tint: i % 2 ? paint : tint, edge: 'lr' }); } }
/** A row of teeth painted along a face, between y and y + h (h below 0: hanging). */
export function teeth(m, a, b, y, h, step, tint, H = [], z = 0.008) { const n = max(1, round((b - a) / step)), s = (b - a) / n; for (let i = 0; i < n; i++) { const x = a + i * s; if (H.some((q) => q.y0 - 0.2 < max(y, y + h) && q.y1 + 0.12 > min(y, y + h) && x + s > q.x - q.w / 2 - 0.05 && x < q.x + q.w / 2 + 0.05)) continue; if (h > 0) m.tri([x, y, z], [x + s, y, z], [x + s / 2, y + h, z], 'plaster', { tint }); else m.tri([x + s, y, z], [x, y, z], [x + s / 2, y + h, z], 'plaster', { tint }); } }
/** Lozenges painted along a face. */
export function gems(m, a, b, y, r, step, tints, H = [], z = 0.008) { const n = max(1, round((b - a) / step)), s = (b - a) / n; for (let i = 0; i < n; i++) { const x = a + (i + 0.5) * s; if (H.some((q) => q.y0 < y + r && q.y1 > y - r && x + r > q.x - q.w / 2 && x - r < q.x + q.w / 2)) continue; m.quad([x - r * 0.72, y, z], [x, y - r, z], [x + r * 0.72, y, z], [x, y + r, z], 'plaster', { tint: tints[i % tints.length] }); } }
/** A line painted along a face, stopped by the holes. */
export function stripe(m, a, b, y0, y1, tint, H = [], z = 0.006, pad = 0) { for (const [p, q] of free(a, b, H, y0, y1, pad)) m.quad([p, y0, z], [q, y0, z], [q, y1, z], [p, y1, z], 'plaster', { tint, split: 1.6 }); }
/** Where the lime has fallen: a field of mud bricks with a broken edge, on a face. */
export function bare(m, x, y, w, h, seed = 0) {
  const bh = 0.125, bw = 0.36, n = max(2, round(h / bh)); for (let j = 0; j < n; j++) { const t = (j + 0.5) / n, e = sqrt(max(0.05, 1 - (2 * t - 1) ** 2)), a = x - (w / 2) * e * (0.75 + 0.45 * some(seed, j)), b = x + (w / 2) * e * (0.75 + 0.45 * some(seed, j + 40)), y0 = y + j * bh; let u = a - bw * some(seed, j + 80);
    while (u < b) { const l = max(a, u), r = min(b, u + bw * (0.85 + 0.3 * some(u, j))); if (r - l > 0.05) m.quad([l, y0, 0.007], [r, y0, 0.007], [r, y0 + bh, 0.007], [l, y0 + bh, 0.007], 'plaster', { tint: dim(pick(['#b98254', '#a87348', '#c39062', '#9d6a43'], u * 3, j), 0.95 + 0.1 * some(u, j + 3)), edge: true }); u = r + 0.001; if (r >= b) break; } } }
/** The weather over what was drawn since corner v0: mud splashed up its foot, the lime gone yellow and thin in clouds, dark under the eaves. */
export function weather(m, v0, o = {}) {
  const foot = hex(o.foot ?? COL.mud), old = hex(o.old ?? '#ddb988'), up = o.up ?? 1.25, y0 = o.y0 ?? 0, much = o.much ?? 0.75; const plaster = m.plasterI ??= 4;
  for (let i = v0; i < m.verts; i++) { if (m.layer[i] !== plaster && m.layer[i] !== 5) continue; const x = m.pos[i * 3], y = m.pos[i * 3 + 1] - y0, z = m.pos[i * 3 + 2], c = cloud(x * 0.42 + 3, y * 0.5, z * 0.42 + 9), d = cloud(x * 1.3, y * 1.1 + 4, z * 1.3), f = much * (1 - smooth(0.05, up * (0.55 + 0.9 * d), y)), g = (o.clouds ?? 0.5) * smooth(0.46, 0.78, c); for (let k = 0; k < 3; k++) { let v = m.tint[i * 3 + k]; v = lerp(v, (v * old[k]) / 232, g); v = lerp(v, foot[k], f); m.tint[i * 3 + k] = v; } }
  return m;
}
/** Candles on a flat place, burning. */
export function candle(m, x, y, z, h = 0.2, r = 0.022) { m.lathe(x, y, z, [[r * 1.15, 0], [r, h * 0.3], [r, h]], 5, 'plaster', { tint: COL.linen, cap: true }); glow(m, 235, () => m.lathe(x, y + h, z, [[0.003, 0], [0.013, 0.02], [0.009, 0.045], [0, 0.075]], 5, 'plaster', { tint: '#ffd37a' })); }
/** A stick of turned brass for one tall candle. */
export function candlestick(m, x, y, z, h = 0.42) { m.lathe(x, y, z, [[0.085, 0], [0.08, 0.02], [0.025, 0.05], [0.02, h * 0.35], [0.042, h * 0.42], [0.02, h * 0.5], [0.018, h * 0.86], [0.05, h * 0.94], [0.045, h]], 7, 'metal', { tint: COL.gold }); candle(m, x, y + h, z, 0.26, 0.02); }
/** A lantern of pierced tin; its light at (0, 0, 0), `hang` the iron over it. */
export function tin(m, x, y, z, hang) { m.mark('lamp', () => { m.push(x, y, z); m.lathe(0, -0.2, 0, [[0.03, 0], [0.12, 0.03], [0.13, 0.05]], 6, 'metal', { tint: '#6a5e4c', smooth: false, foot: true }); glow(m, 150, () => m.lathe(0, -0.15, 0, [[0.105, 0], [0.12, 0.13], [0.105, 0.27]], 6, 'plaster', { tint: '#ffbf66', smooth: false })); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + PI / 6; m.rod([cos(a) * 0.122, -0.16, sin(a) * 0.122], [cos(a) * 0.122, 0.13, sin(a) * 0.122], 0.009, 0.009, 4, 'metal', { tint: '#4c453c' }); } m.lathe(0, 0.12, 0, [[0.15, 0], [0.05, 0.12], [0.02, 0.16], [0.02, 0.2]], 6, 'metal', { tint: '#6a5e4c', smooth: false }); m.pop(); }); if (hang > 0.2) m.rod([x, y + 0.3, z], [x, y + hang + 0.02, z], 0.008, 0.008, 4, 'metal', { tint: COL.iron }); }
/** Letters of straight strokes, for a board. */
const GLYPH = { N: [0.08, 0, 0.08, 1, 0.08, 1, 0.92, 0, 0.92, 0, 0.92, 1], I: [0.5, 0, 0.5, 1], W: [0, 1, 0.25, 0, 0.25, 0, 0.5, 0.75, 0.5, 0.75, 0.75, 0, 0.75, 0, 1, 1], A: [0, 0, 0.5, 1, 0.5, 1, 1, 0, 0.22, 0.36, 0.78, 0.36], T: [0, 1, 1, 1, 0.5, 1, 0.5, 0], E: [0.1, 0, 0.1, 1, 0.1, 1, 0.9, 1, 0.1, 0.52, 0.75, 0.52, 0.1, 0, 0.9, 0], R: [0.1, 0, 0.1, 1, 0.1, 1, 0.8, 0.95, 0.8, 0.95, 0.8, 0.55, 0.8, 0.55, 0.1, 0.48, 0.45, 0.5, 0.9, 0], C: [0.9, 0.85, 0.5, 1, 0.5, 1, 0.1, 0.8, 0.1, 0.8, 0.1, 0.2, 0.1, 0.2, 0.5, 0, 0.5, 0, 0.9, 0.15], U: [0.1, 1, 0.1, 0.2, 0.1, 0.2, 0.5, 0, 0.5, 0, 0.9, 0.2, 0.9, 0.2, 0.9, 1], P: [0.1, 0, 0.1, 1, 0.1, 1, 0.85, 0.95, 0.85, 0.95, 0.85, 0.5, 0.85, 0.5, 0.1, 0.45], D: [0.1, 0, 0.1, 1, 0.1, 1, 0.6, 0.95, 0.6, 0.95, 0.9, 0.7, 0.9, 0.7, 0.9, 0.3, 0.9, 0.3, 0.6, 0.05, 0.6, 0.05, 0.1, 0], O: [0.5, 1, 0.1, 0.75, 0.1, 0.75, 0.1, 0.25, 0.1, 0.25, 0.5, 0, 0.5, 0, 0.9, 0.25, 0.9, 0.25, 0.9, 0.75, 0.9, 0.75, 0.5, 1], L: [0.15, 1, 0.15, 0, 0.15, 0, 0.85, 0], 1: [0.25, 0.8, 0.5, 1, 0.5, 1, 0.5, 0], ' ': [] };
export function words(m, text, x, y, h, tint, z = 0.004, o = {}) { const w = h * (o.wide ?? 0.62), gap = h * 0.24, t = h * (o.thick ?? 0.16), W = text.length * w + (text.length - 1) * gap; let u = x - W / 2; [...text].forEach((c, k) => { const G = GLYPH[c] ?? [], lean = (some(k, h * 10) - 0.5) * 0.05 * h; for (let i = 0; i < G.length; i += 4) { const A = [u + G[i] * w, y + G[i + 1] * h + lean], B = [u + G[i + 2] * w, y + G[i + 3] * h + lean], l = hypot(B[0] - A[0], B[1] - A[1]), dx = ((B[0] - A[0]) / l) * t * 0.5, dy = ((B[1] - A[1]) / l) * t * 0.5, a = [A[0] - dx * 0.6, A[1] - dy * 0.6], b = [B[0] + dx * 0.6, B[1] + dy * 0.6]; m.quad([a[0] + dy, a[1] - dx, z], [b[0] + dy, b[1] - dx, z], [b[0] - dy, b[1] + dx, z], [a[0] - dy, a[1] + dx, z], 'plaster', { tint }); } u += w + gap; }); }
