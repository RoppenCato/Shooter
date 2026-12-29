// What the three grand hotels are built with: walls cut round Wade, GD's own windows and doors, windows, arches, roofs, and a still light.
// Everything stands in the hotel's own metres (its middle at 0, the front at z 13 looking south, the mesa's top at y 0).   Virgil, AD, 2026-12-27.
import { Mesh, hex, dim } from '../houses/mesh.js';
import { cutRects } from '../houses/shell.js';
export { Mesh, hex, dim, cutRects };
export const { PI, sin, cos, abs, min, max, floor, hypot, sqrt } = Math, TAU = 2 * PI;
export const F = { G: 0.6, F1: 5.0, F2: 8.6, RF: 12.2 }, X = 23, Z = 13;
export const some = (a, b = 0) => { const s = sin(a * 127.1 + b * 311.7 + 7.3) * 43758.5453; return s - floor(s); };
/** The four sides of a house: name, where its wall's middle is, how it is turned, how long half of it is. */
export const sides = (hx, hz) => [['s', 0, hz, 0, hx], ['n', 0, -hz, PI, hx], ['e', hx, 0, PI / 2, hz], ['w', -hx, 0, -PI / 2, hz]];
/** The windows and doors in one outer wall, as seen from outside: x runs to the right. */
export function openings(plan, side, hx, hz) {
  const out = [], add = (q, door) => { const off = side === 's' ? hz - q.z : side === 'n' ? q.z + hz : side === 'e' ? hx - q.x : q.x + hx; if ((side === 's' || side === 'n') !== (q.along === 'x') || off < -0.05 || off > 0.45) return; out.push({ x: side === 's' ? q.x : side === 'n' ? -q.x : side === 'e' ? -q.z : q.z, y: q.y, w: q.w, h: q.h, door }); };
  for (const p of plan.panes) add(p, false); for (const p of plan.doors) if (p.y > -0.5 && p.kind !== 'secret') add(p, true); return out;
}
/** Works on one side at a time: fn(name, half, openings) with x along the wall and +z outwards. */
export function each(m, plan, hx, hz, fn) { for (const [n, x, z, r, half] of sides(hx, hz)) { m.push(x, 0, z, r); fn(n, half, openings(plan, n, hx, hz)); m.pop(); } }
/** A wall with its holes: floors [[y0, y1, surface, tint], ..]. */
export function wall(m, half, holes, floors, o = {}) { const H = holes.map((q) => [q.x - q.w / 2, q.y, q.x + q.w / 2, q.y + q.h]); for (const [y0, y1, L, tint, split] of floors) for (const [a, b, c, d] of cutRects([-half, y0, half, y1], H)) m.quad([a, b, 0], [c, b, 0], [c, d, 0], [a, d, 0], L, { tint, uv: [a, b], split: split ?? o.split ?? 2.4, turn: o.turn }); }
export const glow = (m, k, fn) => { const was = m.shine; m.shine = k; fn(); m.shine = was; };
/** The glass of a window, lit or not, with curtains; w by h, its foot at y; z: how deep it lies. */
export function glass(m, x, y, w, h, o = {}) {
  const z = o.z ?? -0.1, lit = o.lit ?? true, a = x - w / 2, b = x + w / 2, W = o.warm ?? ['#ff9f3c', '#ffd98a'], q = (p, t, k) => glow(m, k, () => m.quad(...p, 'plaster', { tints: t }));
  if (lit) { q([[a, y, z], [b, y, z], [b, y + h, z], [a, y + h, z]], [W[0], W[0], W[1], W[1]], o.power ?? 140); if (o.curtain !== false) for (const s of [-1, 1]) { const e = x + (s * w) / 2, c = '#c9772c'; glow(m, 100, () => (s < 0 ? m.quad([e, y, z + 0.02], [e + w * 0.16, y, z + 0.02], [e + w * 0.36, y + h, z + 0.02], [e, y + h, z + 0.02], 'cloth', { tint: c }) : m.quad([e - w * 0.16, y, z + 0.02], [e, y, z + 0.02], [e, y + h, z + 0.02], [e - w * 0.36, y + h, z + 0.02], 'cloth', { tint: c }))); } }
  else { q([[a, y, z], [b, y, z], [b, y + h, z], [a, y + h, z]], o.cold ?? ['#33474f', '#33474f', '#7d9ea0', '#7d9ea0'], 30); q([[a + w * 0.12, y + h * 0.1, z + 0.01], [a + w * 0.4, y + h * 0.1, z + 0.01], [a + w * 0.8, y + h * 0.95, z + 0.01], [a + w * 0.5, y + h * 0.95, z + 0.01]], ['#8fb0ae', '#8fb0ae', '#c4d6cc', '#c4d6cc'], 40); }
  const R = { tint: dim(o.frame ?? '#fffaf0', 0.72) }; m.quad([a, y, 0], [a, y, z], [a, y + h, z], [a, y + h, 0], 'wood', R); m.quad([b, y, z], [b, y, 0], [b, y + h, 0], [b, y + h, z], 'wood', R); m.quad([a, y + h, z], [b, y + h, z], [b, y + h, 0], [a, y + h, 0], 'wood', R); m.quad([a, y, 0], [b, y, 0], [b, y, z], [a, y, z], 'wood', R);
}
/** Sash bars: n across, k up. */
export function bars(m, x, y, w, h, tint, n = 2, k = 2, o = {}) { const z = o.z ?? -0.08, t = o.t ?? 0.035, f = o.f ?? 0.07, B = o.both ? 'n' : ''; m.box(x - w / 2, y, z, x - w / 2 + f, y + h, z + 0.05, 'wood', { tint, faces: B + 'se' }); m.box(x + w / 2 - f, y, z, x + w / 2, y + h, z + 0.05, 'wood', { tint, faces: B + 'sw' }); m.box(x - w / 2, y, z, x + w / 2, y + f, z + 0.05, 'wood', { tint, faces: B + 'su' }); m.box(x - w / 2, y + h - f, z, x + w / 2, y + h, z + 0.05, 'wood', { tint, faces: B + 'sd' }); for (let i = 1; i < n; i++) m.box(x - w / 2 + (w * i) / n - t / 2, y, z, x - w / 2 + (w * i) / n + t / 2, y + h, z + 0.04, 'wood', { tint, faces: B + 'sew' }); for (let i = 1; i < k; i++) m.box(x - w / 2, y + (h * i) / k - t / 2, z, x + w / 2, y + (h * i) / k + t / 2, z + 0.04, 'wood', { tint, faces: B + 'sud' }); }
/** A flat wall over an arch: from the spring line up to y1, between x0 and x1; round (k 1) or flatter; d: how thick (from z back). */
export function arch(m, x0, x1, ys, y1, z, d, L, tint, o = {}) {
  const c = (x0 + x1) / 2, r = (x1 - x0) / 2, k = o.k ?? 1, n = o.n ?? 12, P = (i) => { const a = PI - (PI * i) / n; return [c + cos(a) * r, ys + sin(a) * r * k]; };
  for (let i = 0; i < n; i++) { const [ax, ay] = P(i), [bx, by] = P(i + 1); if (o.band) { const q = (p) => [c + (p[0] - c) * (1 + o.band / r), ys + (p[1] - ys) * (1 + o.band / (r * k))], A = q([ax, ay]), B = q([bx, by]), e = z + (o.lip ?? 0.05); m.quad([ax, ay, e], [bx, by, e], [B[0], B[1], e], [A[0], A[1], e], o.bandL ?? L, { tint: some(i, x0) > 0.5 ? o.bandTint ?? tint : dim(o.bandTint ?? tint, 0.92), edge: 'lr' }); m.quad([A[0], A[1], e], [B[0], B[1], e], [B[0], B[1], z], [A[0], A[1], z], L, { tint: o.bandTint ?? tint }); }
    if (y1 > ys + r * k - 0.001 && !o.open) { m.quad([ax, ay, z], [bx, by, z], [bx, y1, z], [ax, y1, z], L, { tint, uv: [ax, ay] }); if (d) m.quad([bx, by, z - d], [ax, ay, z - d], [ax, y1, z - d], [bx, y1, z - d], L, { tint, uv: [-bx, by] }); } if (d) m.quad([ax, ay, z - d], [bx, by, z - d], [bx, by, z], [ax, ay, z], L, { tint: o.under ?? dim(tint, 0.8) }); }
}
/** The filled half circle of a window's head. */
export function fan(m, x, y, r, z, tint, k = 1, power = 140, n = 12, L = 'plaster') { glow(m, power, () => { for (let i = 0; i < n; i++) { const a = PI - (PI * i) / n, b = PI - (PI * (i + 1)) / n; m.tri([x, y, z], [x + cos(b) * r, y + sin(b) * r * k, z], [x + cos(a) * r, y + sin(a) * r * k, z], L, { tint }); } }); }
/** A roof of four slopes over a rectangle, up to a smaller one; flare: how far the eaves sweep out. */
export function hip(m, x0, z0, x1, z1, y0, y1, ix, iz, L, tint, o = {}) {
  const rows = o.flare ? [[-o.flare, y0], [ix * 0.16, y0 + (y1 - y0) * 0.13], [ix * 0.42, y0 + (y1 - y0) * 0.4], [ix, y1]] : [[0, y0], [ix, y1]], R = (k) => { const [i, y] = rows[k], f = iz / ix, j = i < 0 ? i : i * f; return [[x0 + i, y, z1 - j], [x1 - i, y, z1 - j], [x1 - i, y, z0 + j], [x0 + i, y, z0 + j]]; };
  for (let k = 0; k < rows.length - 1; k++) { const A = R(k), B = R(k + 1); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; if (o.skip?.includes('senw'[i])) continue; m.quad(A[i], A[j], B[j], B[i], L, { tint: k ? tint : o.eave ?? tint, split: o.split ?? 4, uv: [some(i, k) * 3, 0] }); } }
  const A = R(0), e = o.edge ?? 0.22; if (o.trim) for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; if (o.skip?.includes('senw'[i])) continue; const dn = (p) => [p[0], p[1] - e, p[2]]; m.quad(dn(A[i]), dn(A[j]), A[j], A[i], 'wood', { tint: o.trim, edge: 'b' }); m.quad(dn(A[j]), dn(A[i]), [...R(1)[i].slice(0, 1), y0 - e, R(1)[i][2]], [...R(1)[j].slice(0, 1), y0 - e, R(1)[j][2]], 'wood', { tint: dim(o.trim, 0.75) }); }
  if (o.lid) { const B = R(rows.length - 1); m.quad(B[0], B[1], B[2], B[3], L, { tint: o.lidTint ?? tint }); }
}
/** A roof with its gable towards +z: ridge along z from z0 (back) to z1; w wide at the eaves, h high. */
export function gable(m, x, z0, z1, y, w, h, L, tint, o = {}) {
  const v = o.over ?? 0.4, k = h / (w / 2), a = w / 2 + v, ye = y - v * k, top = y + h, t = o.thick ?? 0.16, zf = z1 + (o.out ?? 0.45), T = o.trim ?? '#fffaf0';
  for (const s of [-1, 1]) { const E = [x + s * a, ye], P = s > 0 ? [[E[0], E[1], zf], [E[0], E[1], z0], [x, top, z0], [x, top, zf]] : [[E[0], E[1], z0], [E[0], E[1], zf], [x, top, zf], [x, top, z0]]; m.quad(...P, L, { tint, split: 4 }); m.quad(...[P[1], P[0], P[3], P[2]].map((p) => [p[0], p[1] - t, p[2]]), 'wood', { tint: dim(T, 0.7), split: 4 });
    const b = o.board ?? 0.34, A = [E[0], E[1] - b, zf], B = [x, top - b * 1.1, zf], C = [x, top, zf], D = [E[0], E[1], zf]; if (s > 0) m.quad(B, A, D, C, 'wood', { tint: T, edge: 'bt' }); else m.quad(A, B, C, D, 'wood', { tint: T, edge: 'bt' }); }
  if (o.face) { const [FL, ft] = o.face; m.tri([x - w / 2, y, z1], [x + w / 2, y, z1], [x, top, z1], FL, { tint: ft }); }
}
/** Light laid by rule, for a still: under a roof less sky; near a lamp its warmth. shelters [x0, z0, x1, z1, y0, y1, sky 0..1], lamps [x, y, z, power, reach]. */
export function still(m, shelters = [], lamps = []) {
  const n = m.verts, L = new Uint8Array(n * 3); for (let i = 0; i < n; i++) { const x = m.pos[i * 3], y = m.pos[i * 3 + 1], z = m.pos[i * 3 + 2], nx = m.nor[i * 3], ny = m.nor[i * 3 + 1], nz = m.nor[i * 3 + 2]; let s = 1, l = 0; for (const [x0, z0, x1, z1, y0, y1, k] of shelters) if (x >= x0 && x <= x1 && z >= z0 && z <= z1 && y >= y0 && y <= y1) s = min(s, k + (1 - k) * 0.25 * max(0, 1 - (y - y0) / max(0.1, y1 - y0)));
    for (const [a, b, c, p, r = 6] of lamps) { const dx = a - x, dy = b - y, dz = c - z, d = Math.sqrt(dx * dx + dy * dy + dz * dz); if (d > r * 2.2) continue; const f = max(0, (dx * nx + dy * ny + dz * nz) / (d || 1)) * 0.8 + 0.2; l += (p * f) / (1 + (d / (r * 0.4)) ** 2); } L[i * 3] = s * 255; L[i * 3 + 1] = min(255, l * 255); L[i * 3 + 2] = 255; } return L;
}
/** A flag on a staff: strips of cloth in the wind. */
export function flag(m, x, y, z, h, w, tint, tint2, o = {}) { m.rod([x, y, z], [x, y + h, z], 0.05, 0.03, 6, 'metal', { tint: '#d9c08a' }); m.lathe(x, y + h, z, [[0, -0.02], [0.1, 0.06], [0.1, 0.14], [0, 0.22]], 8, 'metal', { tint: '#e8c25c' }); const H = o.high ?? w * 0.5, n = 7, P = (i, k) => [x + 0.05 + (w * i) / n, y + h - 0.15 - k * H * (1 - (o.taper ?? 0.0) * (i / n)) - 0.05 * i * i * 0.12, z + sin(i * 1.15) * 0.16 * (i / n) * w * 0.5]; for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) m.sheet(P(i, (k + 1) / 2), P(i + 1, (k + 1) / 2), P(i + 1, k / 2), P(i, k / 2), 'cloth', { tint: k ? tint2 : tint }); }
/** A wall of cut stone, every block its own colour: a wall (see wall) laid in rows. */
export function ashlar(m, half, holes, y0, y1, tints, o = {}) { const h = o.h ?? 0.52, w = o.w ?? 1.15, n = Math.max(1, Math.round((y1 - y0) / h)), st = (y1 - y0) / n, H = holes.map((q) => [q.x - q.w / 2, q.y, q.x + q.w / 2, q.y + q.h]), z = o.z ?? 0;
  for (let j = 0; j < n; j++) { const a = y0 + st * j, b = a + st; let x = -half - w * (0.5 * (j % 2) + 0.3 * some(j, half)); while (x < half) { const e = x + w * (0.72 + 0.56 * some(x * 3.1, j)), l = max(x, -half), r = min(e, half), t = tints[floor(some(x * 1.7 + 9, j * 2.3) * tints.length)], k = 0.93 + 0.13 * some(j, x); if (r - l > 0.02) for (const [p, q, u, v] of cutRects([l, a, r, b], H)) m.quad([p, q, z], [u, q, z], [u, v, z], [p, v, z], 'plaster', { tint: dim(t, k), edge: 'lrbt' }); x = e; } } }
/** One of the small houses in the look's own coat: over the walls and roofs that stand there. */
export function coat(m, plan, P) {
  const [w, , d] = plan.size, hx = w / 2 + 0.03, hz = d / 2 + 0.03, top = plan.trim.filter((t) => t.hip).sort((a, b) => a.y0 - b.y0)[0], y1 = top ? top.y0 - 0.2 : 3, open = plan.name.includes('pavilion'); if (!open) each(m, plan, hx, hz, (n, half, H) => { P.small(m, half, H, -0.4, y1); for (const q of H) { const t = 0.13; if (!q.door) { glass(m, q.x, q.y, q.w, q.h, { z: -0.1, warm: P.warm, frame: P.trim, curtain: false }); bars(m, q.x, q.y, q.w, q.h, P.frame ?? P.trim, 2, 2); } for (const s of [-1, 1]) m.box(q.x + s * (q.w / 2 + t / 2) - t / 2, q.y - 0.05, 0, q.x + s * (q.w / 2 + t / 2) + t / 2, q.y + q.h, 0.09, 'wood', { tint: P.trim }); m.box(q.x - q.w / 2 - 0.25, q.y + q.h, 0, q.x + q.w / 2 + 0.25, q.y + q.h + 0.16, 0.13, 'wood', { tint: P.trim }); } m.box(-half, y1 - 0.24, 0, half, y1, 0.12, 'wood', { tint: P.trim }); });
  for (const t of plan.trim) if (t.hip) { const [x0, z0, x1, z1] = t.hip, [ix, iz] = t.in, e = 0.12, u = P.steep ?? 1.25, Y = t.y0 + (t.y1 - t.y0) * u; if (iz === 0) { const c = (x0 + x1) / 2; gable(m, c, z0 - e, z1 + e, t.y0 - 0.02, x1 - x0 + e, Y - t.y0, P.roofL, P.roof, { over: 0.25, out: 0.3, trim: P.trim, board: 0.24, face: [P.wallL === 'stone' ? 'plaster' : P.wallL, P.wall] }); m.push(0, 0, 0); m.tri([x1, t.y0, z0 - 0.05], [x0, t.y0, z0 - 0.05], [c, Y, z0 - 0.05], 'plaster', { tint: P.wall }); m.pop(); } else hip(m, x0 - e, z0 - e, x1 + e, z1 + e, t.y0 - 0.02, Y, ix + e, iz + e, P.roofL, P.roof, { flare: 0.3, trim: P.trim }); }
}
