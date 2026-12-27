// What the outside of the Noon Train is made of, in the houses' paint (../houses/mesh.js): things turned round a lying line (a boiler,
// a lamp), spoked wheels on their axles, trucks, rods, rails, ladders, letters. Metal is painted the way a poster paints it: a light
// band where the sky lies on it, one bright streak, a dark line where the land begins, a warm one under it.
// A car's own metres: x across (east is +), y up from the ground, z along, its front at -z. Plain arrays, no three.js.   Virgil, AD, 2026-12-27.
import { Mesh, hex, dim } from '../houses/mesh.js';
import WORDS from './words.js';
export { Mesh, hex, dim };
const { PI, sin, cos, max, min, abs, hypot, round } = Math;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const mix = (a, b, t) => { const p = hex(a), q = hex(b); return p.map((v, i) => v + (q[i] - v) * t); };
/** The colours of the railway: Rio Seco & Western. */
export const C = { green: '#3b6249', deep: '#2c4a39', cream: '#e2d3a8', gold: '#d9aa4c', ochre: '#dfb05c', wood: '#8a643a', dark: '#5d4330', russia: '#6b7f92', black: '#37373d', soot: '#29282c', iron: '#4a4b52', steel: '#a9b0b3', tin: '#a9aea2', seam: '#8d9388', plank: '#cdb58e' };

/** A row of [up to this angle, colour]; the angle is from straight up, plus towards the east. */
export const bands = (list) => (a) => { for (const [to, c] of list) if (a <= to) return c; return list[list.length - 1][1]; };
/** A round thing of polished or painted metal lying along the train: c its own colour, k how bright its streak is. */
export const sheen = (c, k = 1, warm = '#7a5a40') => bands([[-150, mix(dim(c, 0.62), warm, 0.35)], [-112, dim(c, 0.55)], [-92, dim(c, 0.42)], [-68, dim(c, 0.92)], [-56, mix(dim(c, 1.25), '#cfe0dc', 0.25 * k)], [-40, mix(c, '#fff3d8', 0.78 * k)], [-10, mix(dim(c, 1.3), '#bcd6da', 0.34 * k)], [28, mix(dim(c, 1.12), '#a9c6cc', 0.24 * k)], [66, dim(c, 0.95)], [92, dim(c, 0.72)], [114, dim(c, 0.46)], [150, dim(c, 0.55)], [181, mix(dim(c, 0.62), warm, 0.35)]]);
/** The same for a thing that stands up: the angle goes round from the south (0) towards the east (90). */
export const stand = (c, k = 1) => bands([[-150, dim(c, 0.62)], [-118, dim(c, 0.8)], [-78, dim(c, 1.02)], [-58, mix(c, '#fff3d8', 0.75 * k)], [-20, mix(dim(c, 1.2), '#d5e2da', 0.22 * k)], [30, dim(c, 1.04)], [70, dim(c, 0.82)], [125, dim(c, 0.6)], [181, dim(c, 0.55)]]);

const AXES = { x: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], y: [[0, 1, 0], [0, 0, 1], [1, 0, 0]], z: [[0, 0, 1], [0, 1, 0], [1, 0, 0]] };
/**
 * Something turned about a line through c along `axis`. prof: [r, h] with h along the axis. o: tint a colour or (angle, step) => colour, tints: one for
 * each step, flat (no rounding in the light), a0 / a1 (only a part of the way round, degrees), closed ends: capA, capB (a colour), inside: seen from within.
 */
export function turn(m, axis, c, prof, n = 16, L = 'metal', o = {}) {
  const [w, u, v] = AXES[axis], a0 = o.a0 ?? 0, a1 = o.a1 ?? 360, full = a1 - a0 >= 359.9, off = full ? 180 / n : 0;
  const at = (i, r, h) => { const a = ((a0 + off + ((a1 - a0) * i) / n) * PI) / 180, A = cos(a), B = sin(a); return [0, 1, 2].map((k) => c[k] + w[k] * h + (u[k] * A + v[k] * B) * r); };
  const nrm = (i, nr, nh) => { const a = ((a0 + off + ((a1 - a0) * i) / n) * PI) / 180, A = cos(a), B = sin(a); return [0, 1, 2].map((k) => w[k] * nh + (u[k] * A + v[k] * B) * nr); };
  const put = (p, q, r, s, N, t) => { const flip = dot(cross(sub(q, p), sub(s, p)), N[0].map((x, k) => x + N[1][k])) < 0, uv = [m.any(1), m.any(1)], T = { tint: t, uv, edge: o.edge }; if (flip) m.quad(q, p, s, r, L, { ...T, normals: o.flat ? undefined : [N[1], N[0], N[3], N[2]] }); else m.quad(p, q, r, s, L, { ...T, normals: o.flat ? undefined : N }); };
  const tri = (p, q, r, N, t) => { if (dot(cross(sub(q, p), sub(r, p)), N) < 0) [q, r] = [r, q]; m.tri(p, q, r, L, { tint: t }); };
  const wrap = (a) => (((a + 180) % 360) + 360) % 360 - 180, col = (i, k) => { const a = wrap(a0 + off + ((a1 - a0) * (i + 0.5)) / n), t = o.tints?.[k] ?? o.tint; return typeof t === 'function' ? t(a, k) : t; };
  for (let k = 0; k < prof.length - 1; k++) {
    const [r0, h0] = prof[k], [r1, h1] = prof[k + 1], l = hypot(r1 - r0, h1 - h0); if (l < 1e-6) continue; let nr = (h1 - h0) / l, nh = (r0 - r1) / l; if (o.inside) { nr = -nr; nh = -nh; }
    for (let i = 0; i < n; i++) { const A = at(i, r0, h0), B = at(i + 1, r0, h0), Q = at(i + 1, r1, h1), D = at(i, r1, h1), N0 = nrm(i, nr, nh), N1 = nrm(i + 1, nr, nh), t = col(i, k);
      if (r0 < 1e-5) tri(A, Q, D, nrm(i + 0.5, nr, nh), t); else if (r1 < 1e-5) tri(A, B, Q, nrm(i + 0.5, nr, nh), t); else put(A, B, Q, D, [N0, N1, N1, N0], t); }
  }
  for (const [cap, e, s] of [[o.capA, prof[0], -1], [o.capB, prof[prof.length - 1], 1]]) if (cap) { const N = w.map((x) => x * s); for (let i = 0; i < n; i++) tri(at(0, 0, e[1]), at(i, e[0], e[1]), at(i + 1, e[0], e[1]), N, typeof cap === 'function' ? cap(i) : cap); }
  return m;
}
/** A band round something, r wide outside and d thick. */
export const hoop = (m, axis, c, r, h, wide, d, tint, n = 16, o = {}) => turn(m, axis, c, [[r, h - wide / 2], [r + d, h - wide / 2], [r + d, h + wide / 2], [r, h + wide / 2]], n, 'metal', { tint, ...o });
/** Rivets in a row from p to q, their heads towards n: small squares. */
export function rivets(m, p, q, n, every = 0.16, tint = '#6b6a70', size = 0.018) { const d = sub(q, p), N = max(1, round(hypot(...d) / every)), up = abs(n[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0], u = cross(up, n), k = hypot(...u), U = u.map((v) => (v / k) * size), V = cross(n, U); for (let i = 0; i <= N; i++) { const c = p.map((v, j) => v + (d[j] * i) / N + n[j] * 0.012), P = (a, b) => c.map((v, j) => v + U[j] * a + V[j] * b); m.quad(P(-1, -1), P(1, -1), P(1, 1), P(-1, 1), 'metal', { tint, normal: n }); } }

// ---- the running gear. The rail's top, and half the way between the rails (cars.js: CAR.gauge)
export const RAIL = 0.27, GAUGE = 1.0;
/** One wheel at x (its middle), turning about the line through (y, z) = 0; out: which way its face looks (-1 west, 1 east). */
function wheel(m, x, r, out, o) {
  const { spokes = 12, tyre = '#80858b', body = C.ochre, wide = 0.13, n = 24, weight = null, at = 0 } = o, rim = r * 0.875, hub = max(0.08, r * 0.19), w = wide / 2, c = [x, 0, 0];
  turn(m, 'x', c, [[rim, w * out], [r, w * out], [r, -w * out]], n, 'metal', { tints: [dim(tyre, 1.25), tyre], inside: out > 0 }); // the tyre
  turn(m, 'x', c, [[r, -w * out], [r + 0.045, -w * out], [r + 0.04, -(w + 0.035) * out], [rim * 0.9, -(w + 0.035) * out]], n, 'metal', { tint: dim(tyre, 0.62), inside: out > 0 }); // its flange
  turn(m, 'x', c, [[rim * 0.88, w * 0.72 * out], [rim, w * 0.82 * out]], n, 'metal', { tint: body, inside: out > 0 }); turn(m, 'x', c, [[rim * 0.88, w * 0.72 * out], [rim * 0.88, -w * out]], n, 'metal', { tint: dim(body, 0.74), inside: out < 0 });
  turn(m, 'x', c, [[hub, -w * out], [hub, w * 1.25 * out], [hub * 0.55, w * 1.5 * out], [0, w * 1.5 * out]], 10, 'metal', { tints: [dim(body, 0.86), dim(body, 1.1), dim(tyre, 1.3)], inside: out < 0 });
  for (let i = 0; i < spokes; i++) { m.push(x, 0, 0, 0, at + (i / spokes) * PI * 2); const s = r * 0.05; m.box(-w * 0.45, hub * 0.8, -s, w * 0.6, rim * 0.92, s, 'metal', { tint: i % 2 ? body : dim(body, 1.06), faces: out > 0 ? 'ens' : 'wns', edge: false }); m.pop(); }
  if (weight !== null) { const N = 5, F = w * 0.86 * out; for (let i = 0; i < N; i++) { const a = (k) => weight + (k / N - 0.5) * 1.5, P = (k, q) => [x + F, cos(a(k)) * q, sin(a(k)) * q], q = [P(i, rim * 0.56), P(i + 1, rim * 0.56), P(i + 1, rim * 0.94), P(i, rim * 0.94)]; m.quad(...(out > 0 ? [q[1], q[0], q[3], q[2]] : q), 'metal', { tint: dim(body, 0.82) }); } }
}
/** Two wheels on their axle, the axle's middle at 0: turned about x by the picture. weight: [west, east], where each side's counterweight lies. */
export function axle(r, o = {}) { const m = new Mesh(); for (const s of [-1, 1]) wheel(m, s * GAUGE, r, s, { ...o, weight: o.weight ? o.weight[s < 0 ? 0 : 1] : null, at: o.weight ? o.weight[s < 0 ? 0 : 1] : 0 }); m.rod([-GAUGE, 0, 0], [GAUGE, 0, 0], o.thick ?? 0.07, o.thick ?? 0.07, 6, 'metal', { tint: '#3b3a40' }); return m; }
/** A car's cast wheels: a plate with three windows in it, so one sees it turn. */
export function carAxle(r, tint = '#b98f4c') {
  const m = new Mesh(), n = 18, iron = '#7d8288';
  for (const s of [-1, 1]) { const c = [s * GAUGE, 0, 0], q = s > 0; turn(m, 'x', c, [[r * 0.85, 0.06 * s], [r, 0.06 * s], [r, -0.06 * s], [r + 0.04, -0.06 * s], [r + 0.035, -0.1 * s], [0, -0.1 * s]], n, 'metal', { tints: [dim(iron, 1.3), dim(iron, 0.8), '#4b4d54', '#45444a', '#3a393f'], inside: q });
    const win = (a) => { const k = (((a + 60) % 120) + 120) % 120 - 60; return abs(k) < 31; }; turn(m, 'x', c, [[r * 0.85, 0.06 * s], [r * 0.76, 0.015 * s], [r * 0.4, 0.03 * s], [r * 0.32, 0.1 * s], [0, 0.11 * s]], n, 'metal', { tints: [dim(tint, 0.72), (a) => (win(a) ? '#3b3532' : tint), dim(tint, 1.12), dim(iron, 1.15)], inside: !q }); }
  m.rod([-GAUGE, 0, 0], [GAUGE, 0, 0], 0.065, 0.065, 6, 'metal', { tint: '#3b3a40' }); return m;
}
export const WHEELS = { r: 0.43, base: 1.7 };
/** Where the trucks of a car stand along it: their middles. */
export const trucksOf = (plan) => { const z = plan.len / 2 - (plan.len < 11 ? 2.0 : 2.6); return [-z, z]; };
/** A truck's frame, its middle at z: beams, boxes, springs. The wheels are apart: they turn. */
export function truck(m, z, o = {}) {
  const { wood = '#6b5240', iron = C.iron } = o, y = RAIL + WHEELS.r, h = WHEELS.base / 2, X = GAUGE + 0.2;
  for (const s of [-1, 1]) { for (const e of [-1, 1]) { m.box(s * X - 0.08, y - 0.12, z + e * h - 0.12, s * X + 0.08, y + 0.13, z + e * h + 0.12, 'metal', { tint: iron }); m.box(s * (X + 0.08), y - 0.07, z + e * h - 0.08, s * (X + 0.11), y + 0.07, z + e * h + 0.08, 'metal', { tint: C.gold }); }
    m.box(s * X - 0.06, y + 0.1, z - h - 0.28, s * X + 0.06, y + 0.24, z + h + 0.28, 'wood', { tint: wood }); m.box(s * X - 0.035, y - 0.17, z - 0.44, s * X + 0.035, y - 0.11, z + 0.44, 'metal', { tint: iron }); for (const e of [-1, 1]) m.rod([s * X, y - 0.13, z + e * 0.42], [s * X, y + 0.1, z + e * (h - 0.13)], 0.026, 0.026, 4, 'metal', { tint: iron });
    for (const e of [-0.15, 0, 0.15]) turn(m, 'y', [s * X, y - 0.11, z + e], [[0.06, 0], [0.06, 0.2]], 6, 'metal', { tint: '#8f9399' }); }
  m.box(-X - 0.05, y - 0.05, z - 0.17, X + 0.05, y + 0.15, z + 0.17, 'wood', { tint: dim(wood, 0.75), faces: 'nsewd' });
}
/** The iron rods under a long car that keep its back straight, on their posts. */
export function truss(m, z0, z1, xs, iron = '#5a5b60') { const L = z1 - z0, a = z0 + L * 0.36, b = z0 + L * 0.64; for (const s of [-1, 1]) for (const k of xs) { const y0 = 0.86, y1 = 0.44, t = { tint: iron }; m.rod([s * k, y0, z0 + 0.7], [s * k, y1, a], 0.024, 0.024, 4, 'metal', t); m.rod([s * k, y1, a], [s * k, y1, b], 0.024, 0.024, 4, 'metal', t); m.rod([s * k, y1, b], [s * k, y0, z1 - 0.7], 0.024, 0.024, 4, 'metal', t); for (const z of [a, b]) m.box(s * k - 0.05, y1, z - 0.05, s * k + 0.05, 0.86, z + 0.05, 'metal', t); } }
/** Half of the link and pin between two cars, at the end z of a car; e: which end (-1 the front). The rear one carries the link. */
export function coupler(m, z, e) { const t = '#55565c'; m.box(-0.14, 0.6, z - e * 0.3, 0.14, 0.86, z + e * 0.02, 'metal', { tint: t }); m.box(-0.19, 0.56, z + e * 0.02, 0.19, 0.9, z + e * 0.1, 'metal', { tint: dim(t, 1.25) }); m.rod([0, 0.96, z + e * 0.06], [0, 0.52, z + e * 0.06], 0.028, 0.028, 6, 'metal', { tint: '#8f9399' }); if (e > 0) for (const x of [-0.07, 0.07]) m.box(x - 0.02, 0.7, z + 0.04, x + 0.02, 0.75, z + 0.46, 'metal', { tint: '#8f9399' }); }
/** A brake wheel on its staff. */
export function brake(m, x, z, y0, y1, tint = '#55565c') { const r = 0.22; m.rod([x, y0, z], [x, y1, z], 0.022, 0.022, 6, 'metal', { tint }); turn(m, 'y', [x, y1, z], [[r - 0.03, -0.02], [r, -0.02], [r, 0.02], [r - 0.03, 0.02], [r - 0.03, -0.02]], 12, 'metal', { tint: dim(tint, 1.3) }); for (let i = 0; i < 5; i++) { const a = (i / 5) * PI * 2; m.rod([x, y1 - 0.01, z], [x + cos(a) * r, y1, z + sin(a) * r], 0.012, 0.012, 4, 'metal', { tint: dim(tint, 1.1) }); } m.lathe(x, y0, z, [[0.07, 0], [0.03, 0.05]], 7, 'metal', { tint }); }

/** The hand rails, where the plan has them: a round bar, a thin one at half its height, posts with a ball on each. */
export function rails(m, plan, tint, post = tint, o = {}) {
  for (const [x0, y0, z0, x1, y1, z1, , how] of plan.boxes) { if (how !== 'rail') continue; const high = y1 - y0; if (high < 0.3) { m.box(x0, y0, z0, x1, y1, z1, 'wood', { tint: o.plank ?? C.wood }); continue; }
    const long = z1 - z0 > x1 - x0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, y = y1 - 0.025, p = long ? [cx, y, z0 + 0.02] : [x0 + 0.02, y, cz], q = long ? [cx, y, z1 - 0.02] : [x1 - 0.02, y, cz], L = long ? z1 - z0 : x1 - x0, n = max(1, round(L / (o.every ?? 1.25))), at = (t, h) => [p[0] + (q[0] - p[0]) * t, h, p[2] + (q[2] - p[2]) * t];
    m.rod(p, q, 0.026, 0.026, 6, 'metal', { tint: dim(tint, 1.08) }); if (!o.bare) m.rod(at(0, y0 + high * 0.5), at(1, y0 + high * 0.5), 0.015, 0.015, 4, 'metal', { tint: dim(tint, 0.86) });
    for (let i = 0; i <= n; i++) { const a = at(i / n, y0), b = at(i / n, y); m.rod(a, b, 0.02, 0.018, 5, 'metal', { tint: post }); turn(m, 'y', [b[0], y, b[2]], [[0, -0.045], [0.042, 0], [0, 0.045]], 6, 'metal', { tint }); } }
}
/** The ladders of a plan, iron, their sides running on over the roof's edge as grips. */
export function ladders(m, plan, tint) { for (const l of plan.ladders) { const f = l.face === 'n' ? 1 : -1, z = l.z + f * 0.07, w = l.w / 2; for (const s of [-1, 1]) { m.box(l.x + s * w - 0.028, l.y0, z - 0.022, l.x + s * w + 0.028, l.y1 + 0.1, z + 0.022, 'metal', { tint }); m.rod([l.x + s * w, l.y1 + 0.1, z], [l.x + s * w, l.y1 + 0.1, z - f * 0.34], 0.022, 0.022, 5, 'metal', { tint }); m.rod([l.x + s * w, l.y1 + 0.1, z - f * 0.34], [l.x + s * w, l.y1, z - f * 0.36], 0.022, 0.022, 5, 'metal', { tint }); } for (let y = l.y0 + 0.3; y < l.y1 + 0.05; y += 0.3) m.rod([l.x - w, y, z], [l.x + w, y, z], 0.018, 0.018, 5, 'metal', { tint: dim(tint, 1.18) }); } }

/**
 * A painted word, flat on a face: its middle at (x, y, z), h high, no wider than w. face: 1 east, -1 west, 'n', 's' or a yaw. shade: a dark one behind it.
 * The letters are our own (../signs/letters.js), cut into triangles beforehand by tools/train-words.mjs.
 */
export function word(m, name, x, y, z, h, w, face, tint, o = {}) {
  const W = WORDS[name]; if (!W) throw new Error(`no painted word "${name}": tools/train-words.mjs`); const wide = min(w, W.w * h), sx = wide / W.w, yaw = face === 'n' ? PI : face === 's' ? 0 : typeof face === 'number' && abs(face) === 1 ? (face * PI) / 2 : face; m.push(x, y, z, yaw);
  const lay = (dx, dy, d, t) => { const P = (i) => [(W.p[i * 2] / 500) * sx - wide / 2 + dx, h * (0.5 - W.p[i * 2 + 1] / 500) + dy, d]; for (let i = 0; i < W.t.length; i += 3) m.tri(P(W.t[i]), P(W.t[i + 1]), P(W.t[i + 2]), 'cloth', { tint: t, uvs: [[0.3, 0.3], [0.31, 0.3], [0.3, 0.31]] }); };
  if (o.shade) lay(h * 0.05, -h * 0.05, 0.004, o.shade); lay(0, 0, o.shade ? 0.012 : 0.006, tint); m.pop(); return wide;
}
