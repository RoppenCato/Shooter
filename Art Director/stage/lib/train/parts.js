// The pieces a train is made of, in the houses' paint (stage\lib\houses\mesh.js): things turned round a lying line (a boiler, a
// wheel, a lamp), spoked wheels, trucks, truss rods, couplers. Metal is painted the way a poster paints it: a light band where the
// sky lies on it, one bright streak, a dark line where the land begins, a warm one under it.
// A car's own metres: x across (east is +), y up from the ground, z along, its front at -z.   Virgil, AD, 2026-12-26.
import { Mesh, hex, dim } from '../houses/mesh.js';
export { Mesh, hex, dim };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const mix = (a, b, t) => { const p = hex(a), q = hex(b); return p.map((v, i) => v + (q[i] - v) * t); };

/** A row of [up to this angle, colour]; the angle is from straight up, plus towards the east. */
export const bands = (list) => (a) => { for (const [to, c] of list) if (a <= to) return c; return list[list.length - 1][1]; };
/** A round thing of polished or painted metal lying along the train: c its own colour, k how bright its streak is. */
export const sheen = (c, k = 1, warm = '#7a5a40') => bands([[-150, mix(dim(c, 0.62), warm, 0.35)], [-112, dim(c, 0.55)], [-92, dim(c, 0.42)], [-68, dim(c, 0.92)], [-56, mix(dim(c, 1.25), '#cfe0dc', 0.25 * k)], [-40, mix(c, '#fff3d8', 0.78 * k)], [-10, mix(dim(c, 1.3), '#bcd6da', 0.34 * k)], [28, mix(dim(c, 1.12), '#a9c6cc', 0.24 * k)], [66, dim(c, 0.95)], [92, dim(c, 0.72)], [114, dim(c, 0.46)], [150, dim(c, 0.55)], [181, mix(dim(c, 0.62), warm, 0.35)]]);
/** The same for a thing that stands up: the angle goes round from the south (0) towards the east (90). */
export const stand = (c, k = 1) => bands([[-150, dim(c, 0.62)], [-118, dim(c, 0.8)], [-78, dim(c, 1.02)], [-58, mix(c, '#fff3d8', 0.75 * k)], [-20, mix(dim(c, 1.2), '#d5e2da', 0.22 * k)], [30, dim(c, 1.04)], [70, dim(c, 0.82)], [125, dim(c, 0.6)], [181, dim(c, 0.55)]]);

const AXES = { x: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], y: [[0, 1, 0], [0, 0, 1], [1, 0, 0]], z: [[0, 0, 1], [0, 1, 0], [1, 0, 0]] };
/**
 * Something turned about a line through c along `axis`. prof: [r, h] with h along the axis. o: tint a colour or (angle, step) => colour,
 * flat (no rounding in the light), a0 / a1 (only a part of the way round, degrees), closed ends: capA, capB (a colour).
 */
export function turn(m, axis, c, prof, n = 16, L = 'metal', o = {}) {
  const [w, u, v] = AXES[axis], a0 = o.a0 ?? 0, a1 = o.a1 ?? 360, full = a1 - a0 >= 359.9, off = full ? 180 / n : 0;
  const at = (i, r, h) => { const a = ((a0 + off + ((a1 - a0) * i) / n) * Math.PI) / 180, C = Math.cos(a), S = Math.sin(a); return [0, 1, 2].map((k) => c[k] + w[k] * h + (u[k] * C + v[k] * S) * r); };
  const nrm = (i, nr, nh) => { const a = ((a0 + off + ((a1 - a0) * i) / n) * Math.PI) / 180, C = Math.cos(a), S = Math.sin(a); return [0, 1, 2].map((k) => w[k] * nh + (u[k] * C + v[k] * S) * nr); };
  const put = (p, q, r, s, N, t, k) => { const T = o.grad ? { tints: [o.grad(k), o.grad(k), o.grad(k + 1), o.grad(k + 1)] } : { tint: t }; const flip = dot(cross(sub(q, p), sub(s, p)), N[0].map((x, k) => x + N[1][k])) < 0, uv = [m.any(1), m.any(1)], plain = o.plain ? { sub: [0.5, 0.5, 0.5, 0.5] } : {}; if (flip) m.quad(q, p, s, r, L, { ...T, normals: o.flat ? undefined : [N[1], N[0], N[3], N[2]], uv, edge: o.edge, ...plain }); else m.quad(p, q, r, s, L, { ...T, normals: o.flat ? undefined : N, uv, edge: o.edge, ...plain }); };
  const tri = (p, q, r, N, t) => { if (dot(cross(sub(q, p), sub(r, p)), N) < 0) [q, r] = [r, q]; m.tri(p, q, r, L, { tint: t, uvs: o.plain ? [[0.5, 0.5], [0.5, 0.5], [0.5, 0.5]] : undefined }); };
  const col = (i, k) => { let a = a0 + off + ((a1 - a0) * (i + 0.5)) / n; a = ((a + 180) % 360 + 360) % 360 - 180; return typeof o.tint === 'function' ? o.tint(a, k) : o.tints?.[k] ?? o.tint; };
  for (let k = 0; k < prof.length - 1; k++) {
    const [r0, h0] = prof[k], [r1, h1] = prof[k + 1], l = Math.hypot(r1 - r0, h1 - h0); if (l < 1e-6) continue; let nr = (h1 - h0) / l, nh = (r0 - r1) / l; if (o.inside) { nr = -nr; nh = -nh; }
    for (let i = 0; i < n; i++) { const A = at(i, r0, h0), B = at(i + 1, r0, h0), C = at(i + 1, r1, h1), D = at(i, r1, h1), N0 = nrm(i, nr, nh), N1 = nrm(i + 1, nr, nh), t = o.tints?.[k] && typeof o.tints[k] === 'function' ? o.tints[k](((a0 + off + ((a1 - a0) * (i + 0.5)) / n + 180) % 360 + 360) % 360 - 180, k) : col(i, k);
      if (r0 < 1e-5) tri(A, C, D, nrm(i + 0.5, nr, nh), o.grad ? o.grad(k + 0.6) : t); else if (r1 < 1e-5) tri(A, B, C, nrm(i + 0.5, nr, nh), o.grad ? o.grad(k + 0.4) : t); else put(A, B, C, D, [N0, N1, N1, N0], t, k); }
  }
  for (const [cap, e, s] of [[o.capA, prof[0], -1], [o.capB, prof[prof.length - 1], 1]]) if (cap) { const N = w.map((x) => x * s); for (let i = 0; i < n; i++) tri(at(0, 0, e[1]), at(i, e[0], e[1]), at(i + 1, e[0], e[1]), N, typeof cap === 'function' ? cap(i) : cap); }
  return m;
}
/** A band round something, r wide outside and d thick. */
export const hoop = (m, axis, c, r, h, wide, d, tint, n = 16, o = {}) => turn(m, axis, c, [[r, h - wide / 2], [r + d, h - wide / 2], [r + d, h + wide / 2], [r, h + wide / 2]], n, 'metal', { tint, ...o });

/** A spoked wheel standing at (x, y, z), its axle across; out: which way its face looks (-1 west, 1 east). */
export function wheel(m, x, y, z, r, o = {}) {
  const { out = 1, spokes = 12, tyre = '#5b5f66', body = '#c79a50', wide = 0.12, n = 22, weight = 0, turnBy = 0 } = o, rim = r * 0.88, hub = Math.max(0.07, r * 0.2), w = wide / 2, dk = dim(body, 0.8);
  turn(m, 'x', [x, y, z], [[rim, w * out], [r, w * out], [r, -w * out]], n, 'metal', { tints: [dim(tyre, 1.35), dim(tyre, 0.8)], inside: out > 0 });
  turn(m, 'x', [x, y, z], [[r, -w * out], [r + 0.035, -w * out], [r + 0.03, -(w + 0.03) * out], [rim * 0.9, -(w + 0.03) * out]], n, 'metal', { tint: dim(tyre, 0.6), inside: out > 0 });
  turn(m, 'x', [x, y, z], [[rim * 0.9, w * 0.7 * out], [rim, w * 0.8 * out]], n, 'metal', { tint: body, inside: out > 0 }); turn(m, 'x', [x, y, z], [[rim * 0.9, w * 0.7 * out], [rim * 0.9, -w * out]], n, 'metal', { tint: dk, inside: out < 0 });
  turn(m, 'x', [x, y, z], [[hub, -w * out], [hub, w * 1.25 * out], [hub * 0.5, w * 1.4 * out]], 10, 'metal', { tint: body, inside: out < 0, }); turn(m, 'x', [x + w * 1.4 * out, y, z], out > 0 ? [[hub * 0.5, 0], [0, 0.001]] : [[0, -0.001], [hub * 0.5, 0]], 8, 'metal', { tint: dim(tyre, 1.3) });
  for (let i = 0; i < spokes; i++) { m.push(x, y, z, 0, (i / spokes) * Math.PI * 2 + turnBy); const s = r * 0.045; m.box(-w * 0.45, hub * 0.8, -s, w * 0.6, rim * 0.92, s, 'metal', { tint: body, faces: out > 0 ? 'ens' : 'wns', edge: false }); m.pop(); }
  if (weight) { const N = 5; for (let i = 0; i < N; i++) { const a = (k) => turnBy + weight + (k / N - 0.5) * 1.5, P = (k, q) => [x + w * 0.75 * out, y + Math.cos(a(k)) * q, z + Math.sin(a(k)) * q], q = [P(i, rim * 0.62), P(i + 1, rim * 0.62), P(i + 1, rim * 0.93), P(i, rim * 0.93)]; m.quad(...(out > 0 ? [q[1], q[0], q[3], q[2]] : q), 'metal', { tint: dim(body, 0.9) }); } }
}
/** A plain cast wheel of a car's truck. */
export function disk(m, x, y, z, r, out, tint = '#6a5a4c') {
  turn(m, 'x', [x, y, z], [[r * 0.84, 0.05 * out], [r, 0.05 * out], [r, -0.06 * out], [r + 0.03, -0.06 * out], [r + 0.03, -0.09 * out], [0, -0.09 * out]], 16, 'metal', { tints: [dim('#7c8087', 1.2), '#4b4d54', '#3b3a40', '#3b3a40', '#3b3a40'], inside: out > 0 });
  turn(m, 'x', [x, y, z], [[r * 0.84, 0.05 * out], [r * 0.74, 0.0], [r * 0.34, 0.03 * out], [r * 0.3, 0.09 * out], [0, 0.1 * out]], 16, 'metal', { tints: [dim(tint, 0.6), tint, dim(tint, 1.15), dim(tint, 0.9)], inside: out < 0 });
}
export const RAIL = 0.12, GAUGE = 0.75;
/** A car's truck: four wheels in a wooden or an iron frame, its middle at z. */
export function truck(m, z, o = {}) {
  const { r = 0.41, base = 1.5, wood = '#5a4638', iron = '#45444a' } = o, y = RAIL + r;
  for (const s of [-1, 1]) { for (const e of [-1, 1]) { disk(m, s * GAUGE, y, z + (e * base) / 2, r, s, o.wheel); turn(m, 'x', [s * 0.93, y, z + (e * base) / 2], [[0.1, -0.05], [0.1, 0.05]], 8, 'metal', { tint: iron, capB: s > 0 ? dim(iron, 1.4) : iron, capA: s < 0 ? dim(iron, 1.4) : iron }); m.box(s * 0.93 - 0.07, y - 0.11, z + (e * base) / 2 - 0.11, s * 0.93 + 0.07, y + 0.13, z + (e * base) / 2 + 0.11, 'metal', { tint: iron }); }
    m.box(s * 0.93 - 0.06, y + 0.08, z - base / 2 - 0.22, s * 0.93 + 0.06, y + 0.24, z + base / 2 + 0.22, 'wood', { tint: wood }); m.box(s * 0.93 - 0.035, y - 0.13, z - 0.42, s * 0.93 + 0.035, y - 0.08, z + 0.42, 'metal', { tint: iron });
    for (const e of [-1, 1]) m.rod([s * 0.93, y - 0.1, z + e * 0.4], [s * 0.93, y + 0.1, z + (e * base) / 2 - e * 0.1], 0.025, 0.025, 5, 'metal', { tint: iron });
    for (const e of [-0.13, 0, 0.13]) turn(m, 'y', [s * 0.93, y - 0.08, z + e], [[0.055, 0], [0.055, 0.16]], 7, 'metal', { tint: '#7d7f86' }); // the springs
  }
  m.box(-1.02, y - 0.04, z - 0.16, 1.02, y + 0.16, z + 0.16, 'wood', { tint: dim(wood, 0.8) });
  for (const e of [-1, 1]) m.rod([-GAUGE, y, z + (e * base) / 2], [GAUGE, y, z + (e * base) / 2], 0.06, 0.06, 6, 'metal', { tint: '#3b3a40' });
}
/** The iron rods under a wooden car that keep its back straight, with their two queen posts. */
export function truss(m, z0, z1, x = 1.25, o = {}) { const L = z1 - z0, a = z0 + L * 0.36, b = z0 + L * 0.64, iron = o.iron ?? '#4d4c52'; for (const s of [-1, 1]) for (const k of o.two ? [x, x - 0.45] : [x]) { const y0 = 0.86, y1 = 0.5; m.rod([s * k, y0, z0 + 0.6], [s * k, y1, a], 0.022, 0.022, 5, 'metal', { tint: iron }); m.rod([s * k, y1, a], [s * k, y1, b], 0.022, 0.022, 5, 'metal', { tint: iron }); m.rod([s * k, y1, b], [s * k, y0, z1 - 0.6], 0.022, 0.022, 5, 'metal', { tint: iron }); for (const z of [a, b]) m.box(s * k - 0.05, y1, z - 0.05, s * k + 0.05, 0.86, z + 0.05, 'metal', { tint: iron }); } }
/** The link and pin between two cars, at the end z of a car; e: which end (-1 the front). */
export function coupler(m, z, e, o = {}) { const t = o.iron ?? '#4a4950'; m.box(-0.13, 0.66, z - e * 0.25, 0.13, 0.9, z + e * 0.16, 'metal', { tint: t }); m.box(-0.18, 0.62, z + e * 0.16, 0.18, 0.94, z + e * 0.22, 'metal', { tint: dim(t, 1.2) }); m.rod([0, 0.98, z + e * 0.19], [0, 0.6, z + e * 0.19], 0.025, 0.025, 6, 'metal', { tint: '#7d7f86' }); }
/** A brake wheel on its post at the end of a car. */
export function brake(m, x, z, y0, y1, o = {}) { const t = o.iron ?? '#4a4950', r = 0.2; m.rod([x, y0, z], [x, y1, z], 0.02, 0.02, 6, 'metal', { tint: t }); turn(m, 'y', [x, y1, z], [[r - 0.025, -0.02], [r, -0.02], [r, 0.02], [r - 0.025, 0.02], [r - 0.025, -0.02]], 14, 'metal', { tint: dim(t, 1.2) }); for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; m.rod([x, y1 - 0.01, z], [x + Math.cos(a) * r, y1, z + Math.sin(a) * r], 0.012, 0.012, 4, 'metal', { tint: t }); } }
/** Rivets in a row from p to q, their heads towards n. Small squares: they are seen close by only. */
export function rivets(m, p, q, n, every = 0.16, tint = '#6b6a70', size = 0.018) { const d = sub(q, p), l = Math.hypot(...d), N = Math.max(1, Math.round(l / every)), up = Math.abs(n[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0], u = cross(up, n), k = Math.hypot(...u), U = u.map((v) => (v / k) * size), V = cross(n, U); for (let i = 0; i <= N; i++) { const c = p.map((v, j) => v + (d[j] * i) / N + n[j] * 0.012), P = (a, b) => c.map((v, j) => v + U[j] * a + V[j] * b); m.quad(P(-1, -1), P(1, -1), P(1, 1), P(-1, 1), 'metal', { tint, normal: n }); } }
/** Every painted metal of a style in one place. */
export const METAL = { russia: '#65788a', brass: '#c9973a', iron: '#3d4149', black: '#2b2a2d', steel: '#8b9197', rust: '#7a5138', copper: '#a5673c' };
