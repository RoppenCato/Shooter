// Turns one of Wade, GD's plans for the lake (his src\data\lake.js) into a house of my painter's (../houses/shell.js), and holds the pieces the village
// is dressed with. Every wall, floor, stair, door, window and thing to stand behind is where his plan has it; the look is laid over them. What no
// dress claims is drawn all the same, plainly, so nothing that stops a body is ever unseen.                              Virgil, AD, 2026-12-27.
import { stack } from '../houses/sacks.js';
import { buildHouse } from '../houses/shell.js';
import { Mesh } from '../houses/mesh.js';
import { drawPiece, flames } from '../houses/furniture.js';
import { cut, LAYER } from '../houses/layers.js';
import { glow, still } from '../queen/build.js';
import { roof, gableWall, lantern, chimney, beam, window as win, dim, pick, IRON, BRASS, COPPER } from './parts.js';
import { PI, TAU, sin, cos, abs, min, max, some, lerp, hypot } from './bits.js';
export { Mesh, drawPiece, flames, cut, glow, still, roof, gableWall, lantern, chimney, beam, win, dim, pick, IRON, BRASS, COPPER };
export const TR = '#efe3c6', PILE = '#8a7560', DARK = '#6f5c4c', DECK = '#c9b08c', VOID = '#1a2632', PINE = '#c2a274', LINEN = '#e9dfc8';
export const ROOF = ['#c4bfd0', '#d8c8bc', '#b4c2c8'];
const r3 = (v) => Math.round(v * 1000) / 1000, wood = (tint, o = {}) => ({ tint, ...o });
export const piece = (m, kind, o = {}, s = 1, x = 0, y = 0, z = 0, r = 0) => { m.push(x, y, z, r, 0, 0, s); drawPiece(m, { kind, ...o }); m.pop(); };
const BARE = { wall: ['boards', '#cdb088'], dado: null, floor: ['plank', '#c4a784'], ceil: ['boards', '#b1946f'], wood: '#8f6f50', beam: '#8d7050', beams: true };
const FACE = { n: 0, w: PI / 2, s: PI, e: -PI / 2 };

// ---- pieces
/** A cask lying along x, its middle at the place: r thick, len long. One lathe, its hoops in it. */
export function cask(m, x, y, z, turn, r, len, tint = '#a5876a', n = 9) { m.push(x, y, z, turn, 0, -PI / 2); const h = '#4a4a4c', q = [[0.84, 0], [0.87, 0.07], [0.94, 0.22], [0.955, 0.3], [1, 0.5], [0.955, 0.7], [0.94, 0.78], [0.87, 0.93], [0.84, 1]], T = [h, tint, h, tint, tint, h, tint, h]; m.lathe(0, -len / 2, 0, q.map(([a, b]) => [a * r, b * len]), n, 'boards', { tints: T, tint }); for (const s of [-1, 1]) m.disc(0, s * (len / 2 - 0.03), 0, r * 0.84, n, 'boards', { tint: dim(tint, 1.12), down: s < 0 }); m.pop(); }
/** A tub or a vat standing: staves, hoops, what is in it. */
export function vat(m, x, y, z, r0, r1, h, o = {}) { const n = o.n ?? (r0 > 0.8 ? 16 : 10), t = o.tint ?? '#b08d68', i = '#50504e'; m.push(x, y, z); m.lathe(0, 0, 0, [[r0, 0], [r1, h]], n, 'boards', { tint: t }); for (const k of o.hoops ?? [0.12, 0.5, 0.86]) { const r = lerp(r0, r1, k) + 0.012; m.lathe(0, h * k - 0.03, 0, [[r, 0], [r, 0.06]], n, 'metal', { tint: i }); } if (o.lid) m.disc(0, h, 0, r1, n, 'boards', { tint: dim(t, 1.1) }); else { m.lathe(0, h * 0.72, 0, [[r1 * 0.93, 0], [r1 * 0.93, h * 0.28], [r1, h * 0.281]].reverse().map(([a, b]) => [a, b]), n, 'boards', { tint: dim(t, 0.8) }); m.disc(0, h * 0.8, 0, r1 * 0.93, n, 'plaster', { tint: o.full ?? '#4d6a74' }); } m.pop(); }
/** Flowers and leaves in a box, from x0 to x1 along x. */
export function flowers(m, x0, x1, y, z, k = 1, seed = 0) { const n = max(2, Math.round((x1 - x0) / 0.24)); for (let i = 0; i < n; i++) { const x = lerp(x0, x1, (i + 0.5) / n), r = (0.13 + 0.05 * some(i, seed)) * k, g = pick(['#5b7a48', '#6d8c52', '#4c6b46'], i, seed); m.lathe(x, y, z, [[0, -r * 0.3], [r, r * 0.35], [r * 0.7, r * 1.05], [0, r * 1.3]], 5, 'plaster', { tint: g }); for (let j = 0; j < 3; j++) { const a = some(i, j + seed) * TAU, c = pick(['#f2c94c', '#fff0d0', '#e8a35a', '#c9b0e0'], i + j, seed), p = [x + cos(a) * r * 0.7, y + r * (0.7 + 0.5 * some(j, i)), z + abs(sin(a)) * r * 0.8], s = 0.045 * k; m.tri([p[0] - s, p[1] - s, p[2] + 0.03], [p[0] + s, p[1] - s * 0.4, p[2] + 0.03], [p[0], p[1] + s, p[2] + 0.02], 'plaster', { tint: c }); m.tri([p[0] - s, p[1] + s * 0.6, p[2] + 0.034], [p[0] - s * 0.2, p[1] - s, p[2] + 0.034], [p[0] + s, p[1] + s * 0.6, p[2] + 0.03], 'plaster', { tint: c }); } } }
/** Logs against a wall, their heads to +z: w wide, h high, their middle at x 0. */
export function logs(m, w, h, d = 0.5, r = 0.125) { const st = r * 1.76; for (let j = 0; r + j * st < h - r * 0.4; j++) for (let i = 0; i < (w - (j % 2) * r) / (r * 2.05) - 0.4; i++) { const a = -w / 2 + r + i * r * 2.05 + (j % 2) * r, b = r + j * st, R = r * (0.86 + 0.18 * some(i, j)), e = d / 2 - 0.06 * some(j, i), n = 6; m.rod([a, b, -d / 2], [a, b, e], R, R, n, 'wood', { tint: '#7f614a' }); for (let k = 1; k < n - 1; k++) { const P = (q) => [a + cos(((q + 0.5) / n) * TAU) * R, b + sin(((q + 0.5) / n) * TAU) * R, e]; m.tri(P(0), P(k), P(k + 1), 'wood', { tint: dim('#e0b680', 0.85 + 0.25 * some(i * 3, j)) }); } } }
/** A lantern on an iron arm out of a wall that lies at z = 0. */
export function bracket(m, x, y, z = 0.32, k = 1.1) { m.rod([x, y + 0.42, 0], [x, y + 0.42, z], 0.018, 0.018, 4, 'metal', { tint: IRON }); m.rod([x, y + 0.14, 0], [x, y + 0.42, z * 0.7], 0.014, 0.014, 4, 'metal', { tint: IRON }); lantern(m, x, y, z, k, { power: 185 }); }
/** A pile, a little out of the upright, from its foot to its head. */
export const pile = (m, x, z, y0, y1, r = 0.16, k = 0) => m.rod([x + (some(x, z + k) - 0.5) * 0.12, y0, z + (some(z, x + k) - 0.5) * 0.12], [x, y1, z], r, r * 0.92, 7, 'wood', { tint: dim(PILE, 0.85 + 0.3 * some(x + k, z)), caps: true, capTint: '#a08a70' });
/** Boards across a way from z0 to z1, each its own. */
export const boards = (m, x0, x1, z0, z1, y, o = {}) => { const s = o.step ?? 0.3; for (let z = z0, i = 0; z < z1 - 0.02; z += s, i++) m.box(x0 - 0.05 * some(i, 1 + x0), y - (o.thick ?? 0.07), z + 0.008, x1 + 0.05 * some(i, 2 + x1), y + 0.004 * (i % 3), min(z1, z + s) - 0.008, 'plank', { tint: dim(DECK, 0.86 + 0.26 * some(i, z0 + x1)), faces: 'usnew', grain: 'x' }); };
/** Posts and rods beside a way: from a to b, both [x, z], on y. */
export function rail(m, ax, az, bx, bz, y, h = 0.95, o = {}) { const L = hypot(bx - ax, bz - az), n = max(1, Math.round(L / (o.gap ?? 1.7))), t = o.tint ?? TR; for (let k = 0; k <= n; k++) { const x = lerp(ax, bx, k / n), z = lerp(az, bz, k / n); m.box(x - 0.055, y, z - 0.055, x + 0.055, y + h, z + 0.055, 'wood', { tint: t, faces: 'nsewu' }); if (k < n) { const u = lerp(ax, bx, (k + 1) / n), v = lerp(az, bz, (k + 1) / n); m.rod([x, y + h - 0.04, z], [u, y + h - 0.04, v], 0.045, 0.045, 5, 'wood', { tint: t }); m.rod([x, y + h * 0.52, z], [u, y + h * 0.52, v], 0.032, 0.032, 4, 'wood', { tint: t }); if (o.cross !== false) { m.rod([x, y + 0.1, z], [u, y + h - 0.08, v], 0.022, 0.022, 4, 'wood', { tint: t }); m.rod([x, y + h - 0.08, z], [u, y + 0.1, v], 0.022, 0.022, 4, 'wood', { tint: t }); } } } }
/** An iron stove, its door to +z, its pipe up to `top`. */
export function stove(m, top) { piece(m, 'potbelly', {}, 0.98); m.rod([0, 1.1, 0], [0, top, 0], 0.07, 0.07, 8, 'metal', { tint: '#3c4044' }); }
export const rug = (m, name, w, d, tint = '#ffffff') => { const C = cut(name); m.quad([-w / 2, 0.014, d / 2], [w / 2, 0.014, d / 2], [w / 2, 0.014, -d / 2], [-w / 2, 0.014, -d / 2], C.L, { sub: C.sub, tint, split: 1.2 }); };
export const sacks = (m, w, d, h, seed = 0) => stack(m, w, d, h, '#d2bb8f', Math.floor(some(seed, 3) * 997));

// ---- what no dress claims, plainly
const PLAIN = { stone: ['stone', '#dccfb8'], floor: ['plank', DECK], planks: ['boards', '#cdb088'], roof: ['shingle', ROOF[0]], wood: ['wood', '#8f795f'], post: ['wood', TR], darkWood: ['wood', '#84694f'], cloth: ['cloth', '#e2d6b8'], iron: ['metal', '#45494c'], hay: ['cloth', '#d0b060'], ground: ['plaster', '#8a7a60'], cream: ['wood', TR], plant: ['cloth', '#6f8a52'], glass: ['plaster', '#8fb0ae'] };
export function plain(m, q) {
  if (Array.isArray(q)) { const [x0, y0, z0, x1, y1, z1, mat] = q; if (mat === 'glow') return glow(m, 170, () => m.box(x0, y0, z0, x1, y1, z1, 'plaster', { tint: '#ffc56e', edge: false })); const [L, t] = PLAIN[mat] ?? PLAIN.wood; return m.box(x0, y0, z0, x1, y1, z1, L, { tint: t, world: L === 'stone', split: 1.6 }); }
  const [L, t] = PLAIN[q.mat] ?? PLAIN.iron; if (q.up) return q.mat === 'glow' ? null : m.lathe(q.x, q.y0, q.z, [[q.r, 0], [q.r1 ?? q.r, q.y1 - q.y0]], q.r > 0.3 ? 14 : 7, L === 'wood' ? 'boards' : L, { tint: t, cap: q.r > 0.05 });
  if (q.along) return m.rod([q.x, q.y, q.z0], [q.x, q.y, q.z1], q.r, q.r, q.r > 0.2 ? 12 : 6, L, { tint: t, caps: q.r > 0.06 }); if (q.across) return m.rod([q.x0, q.y, q.z], [q.x1, q.y, q.z], q.r, q.r, q.r > 0.2 ? 12 : 6, L, { tint: t, caps: q.r > 0.06 });
}

// ---- his plan in my painter's words
const wallHas = (p, b, k = 0.2) => p.walls.some((w) => { const X = w.axis === 'x', c0 = X ? b[2] : b[0], c1 = X ? b[5] : b[3], a0 = X ? b[0] : b[2], a1 = X ? b[3] : b[5]; return c0 > w.c - w.w / 2 - k && c1 < w.c + w.w / 2 + k && a0 > w.a0 - 0.25 && a1 < w.a1 + 0.25 && b[1] > w.y0 - 0.15 && b[4] < w.y1 + 0.15; });
/** One step of one of his flights: his own mark on it (`by`) is only set a moment after his file is read, and the first level is built before that. */
const step = (p, b) => p.flights.some((s) => { const NS = s.dir === 'n' || s.dir === 's', across = NS ? b[0] < s.x0 + 0.02 && b[3] > s.x1 - 0.02 : b[2] < s.z0 + 0.02 && b[5] > s.z1 - 0.02, lo = NS ? b[2] : b[0], hi = NS ? b[5] : b[3], a = NS ? s.z0 : s.x0, c = NS ? s.z1 : s.x1; return across && lo > a - 0.05 && hi < c + 0.05 && hi - lo < 0.55 && b[4] > s.y0 + 0.05 && b[4] < s.y1 + 0.02 && b[6] === s.mat; });
/** Everything of the plan that is no wall, floor or stair, in a bag: `take` gives what a test says yes to and takes it out. */
/**
 * No floor twice at one height, or the two fight dot by dot (Wade, GD, 2026-12-29). What lies level with a room's floor and is not that floor goes two
 * centimetres down, and what lies level with the land (a bridge's end, a jetty's) one and a half up. Every corner stays, so the stored light fits.
 */
function apart(c, rooms) {
  const floors = rooms.filter((r) => Array.isArray(r.paint?.floor)).map((r) => ({ y: r.y, rect: r.rect, L: LAYER[r.paint.floor[0]].i }));
  for (const m of Object.values(c)) { const P = m.pos, N = m.nor, down = new Set(), up = new Set();
    for (let t = 0; t < m.idx.length; t += 3) { const [i, j, k] = [m.idx[t], m.idx[t + 1], m.idx[t + 2]], y = P[i * 3 + 1]; if (N[i * 3 + 1] < 0.99 || abs(P[j * 3 + 1] - y) > 0.001 || abs(P[k * 3 + 1] - y) > 0.001) continue;
      if (abs(y) < 0.001) { up.add(i).add(j).add(k); continue; } const x = (P[i * 3] + P[j * 3] + P[k * 3]) / 3, z = (P[i * 3 + 2] + P[j * 3 + 2] + P[k * 3 + 2]) / 3;
      if (floors.some((f) => abs(f.y - y) < 0.001 && m.layer[i] !== f.L && x > f.rect[0] && x < f.rect[2] && z > f.rect[1] && z < f.rect[3])) down.add(i).add(j).add(k); }
    for (const i of down) P[i * 3 + 1] -= 0.02; for (const i of up) P[i * 3 + 1] += 0.015; }
}
function bagOf(p) {
  const near = (q, l) => abs((q[0] + q[3]) / 2 - l.x) < 0.14 && abs((q[2] + q[5]) / 2 - l.z) < 0.14 && abs((q[1] + q[4]) / 2 - l.y) < 0.3, list = [...p.boxes.filter((b) => !b.by && !step(p, b) && !['rail', 'air', 'hid', 'see', 'bars'].includes(b[7])), ...p.trim.filter((q) => (Array.isArray(q) ? !(wallHas(p, q) && q[6] !== 'glow') && !(p.hangs ?? []).some((l) => near(q, l)) && !/cream/.test(q[6]) : !(q.up && q.r < 0.012)))], C = (q) => (Array.isArray(q) ? { x: (q[0] + q[3]) / 2, y: (q[1] + q[4]) / 2, z: (q[2] + q[5]) / 2, w: q[3] - q[0], h: q[4] - q[1], d: q[5] - q[2], x0: q[0], y0: q[1], z0: q[2], x1: q[3], y1: q[4], z1: q[5], mat: q[6], box: true } : q.hip ? { hip: true, x: (q.hip[0] + q.hip[2]) / 2, y: q.y0, z: (q.hip[1] + q.hip[3]) / 2, w: q.hip[2] - q.hip[0], d: q.hip[3] - q.hip[1], h: q.y1 - q.y0, in: q.in, mat: q.mat } : q.up ? { up: true, x: q.x, y: (q.y0 + q.y1) / 2, y0: q.y0, y1: q.y1, h: q.y1 - q.y0, z: q.z, r: q.r, r1: q.r1 ?? q.r, mat: q.mat } : q.along ? { along: true, x: q.x, y: q.y, z: (q.z0 + q.z1) / 2, z0: q.z0, z1: q.z1, d: q.z1 - q.z0, r: q.r, mat: q.mat } : { across: true, x: (q.x0 + q.x1) / 2, x0: q.x0, x1: q.x1, y: q.y, z: q.z, w: q.x1 - q.x0, r: q.r, mat: q.mat });
  let bag = list.map((q) => ({ q, ...C(q) })); return { take(f) { const got = bag.filter(f); bag = bag.filter((e) => !got.includes(e)); return got; }, get left() { return bag; } };
}
export function flightsOf(p) {
  const rails = p.boxes.filter((b) => b[7] === 'rail');
  return p.flights.map((s) => { const NS = s.dir === 'n' || s.dir === 's', cx = (s.x0 + s.x1) / 2, cz = (s.z0 + s.z1) / 2, flip = s.dir === 'n' || s.dir === 'e' ? 1 : -1; let rail = ''; for (const [e, u] of [[-1, NS ? s.x0 : s.z0], [1, NS ? s.x1 : s.z1]]) if (rails.some((b) => { const q = NS ? (b[0] + b[3]) / 2 : (b[2] + b[5]) / 2, a = NS ? (b[2] + b[5]) / 2 : (b[0] + b[3]) / 2; return abs(q - u) < 0.25 && a > (NS ? s.z0 : s.x0) && a < (NS ? s.z1 : s.x1) && b[1] > s.y0 - 0.1 && b[1] < s.y1 + 0.1; })) rail += e * flip < 0 ? 'l' : 'r'; return { x: NS ? cx : s.dir === 'e' ? s.x0 : s.x1, z: NS ? (s.dir === 'n' ? s.z1 : s.z0) : cz, dir: s.dir, y: s.y0, rise: r3(s.y1 - s.y0), run: NS ? s.z1 - s.z0 : s.x1 - s.x0, width: NS ? s.x1 - s.x0 : s.z1 - s.z0, n: s.n, rail, skin: 'stair' }; });
}
export function railsOf(p) {
  const on = (b) => p.flights.some((s) => { const cx = (b[0] + b[3]) / 2, cz = (b[2] + b[5]) / 2; return cx > s.x0 - 0.2 && cx < s.x1 + 0.2 && cz > s.z0 - 0.2 && cz < s.z1 + 0.2 && b[1] > s.y0 - 0.1 && b[1] < s.y1 - 0.05; });
  return p.boxes.filter((b) => b[7] === 'rail' && !on(b)).map((b) => { const X = b[3] - b[0] > b[5] - b[2], cx = (b[0] + b[3]) / 2, cz = (b[2] + b[5]) / 2; return { ax: X ? b[0] : cx, az: X ? cz : b[2], bx: X ? b[3] : cx, bz: X ? cz : b[5], y: b[1], h: b[4] - b[1] }; });
}
/** The frame of a wall's outer side: x along it, +z outwards, the wall's face at z 0. at(u) gives x for a place u along the wall. */
export function onWall(m, w, s, fn) { const X = w.ax === 'x', q = w.at + (s * w.t) / 2; m.push(X ? 0 : q, 0, X ? q : 0, X ? (s > 0 ? 0 : PI) : s > 0 ? PI / 2 : -PI / 2); fn((u) => (X ? s * u : -s * u)); m.pop(); }

/**
 * One plan of his as a plan of my painter's. o:
 *   style, tint, trim, door, roof (a tint) ; rooms: his list anew ([name, x0, z0, x1, z1, y, h, wear]) or `wear` by a room's name
 *   curtain, shutter, box: how the windows are dressed ; skin(w): a wall's outer paint ; shelters, near
 *   dress({ m, bag, plan, room, far, lamp, rooms }): draws what stands about; m the outside's mesh, room(name): that room's
 */
export function convert(id, p, o = {}) {
  const ys = [...new Set((o.rooms ?? p.rooms.map((r) => [r.name, ...r.rect, r.y])).map((r) => r[5]))].sort((a, b) => a - b), roofBoxes = p.boxes.filter((b) => b[6] === 'roof'), tops = [...p.slabs.map((s) => [s.r, s.y0]), ...roofBoxes.map((b) => [[b[0], b[2], b[3], b[5]], b[1]])];
  const list = o.rooms ?? p.rooms.map((r) => [r.name, ...r.rect, r.y]), rooms = list.map(([name, x0, z0, x1, z1, y, h, w]) => { const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, up = tops.filter(([r, t]) => t > y + 1.5 && cx > r[0] && cx < r[2] && cz > r[1] && cz < r[3]).map(([, t]) => t); return { name, rect: [x0, z0, x1, z1], y, h: h ?? r3((up.length ? min(...up) : y + 3) - y), floor: ys.indexOf(y) + 1, paint: w ?? o.wear?.[name] ?? o.wear?.any ?? BARE, base: o.base ?? 0.1 }; });
  const inside = (x, y, z) => rooms.some((r) => x > r.rect[0] && x < r.rect[2] && z > r.rect[1] && z < r.rect[3] && y >= r.y - 0.05 && y < r.y + r.h + 0.3), side = new Map();
  const walls = p.walls.map((w) => { const X = w.axis === 'x', free = [-1, 1].filter((s) => ![0.12, 0.35, 0.6, 0.88].some((t) => { const a = lerp(w.a0, w.a1, t), c = w.c + s * (w.w / 2 + 0.14); return inside(X ? a : c, w.y0 + 0.4, X ? c : a); })), ext = free.length > 0, f = max(1, ys.filter((y) => y <= w.y0 + 0.2).length), W = { ax: w.axis, f, at: w.c, u0: w.a0, u1: w.a1, y0: w.y0, y1: w.y1, t: w.w, ext, mat: w.mat, ...(o.skin?.(w) ? { skin: o.skin(w) } : {}), holes: w.holes.map((h, i) => ({ hole: h.door ? 'door' : h.glass ? 'window' : 'arch', kind: h.door ? 'panel' : h.glass ? 'sash' : 'arch', u0: r3(h.at - h.w / 2), u1: r3(h.at + h.w / 2), y0: h.y0, y1: h.y1, ...(h.glass ? { curtain: o.curtain ? pick(o.curtain, i, w.c) : 'none' } : {}) })) }; side.set(W, free); return W; });
  // the lowest walls of a wooden house get their sill board from floor number 0 (shell.js)
  if (o.style !== 'stone') for (const w of walls) if (w.y0 < 1 && w.ext && !w.skin) w.f = 0;
  const lamps = (p.hangs ?? []).map((l) => { const R = rooms.find((r) => l.x > r.rect[0] && l.x < r.rect[2] && l.z > r.rect[1] && l.z < r.rect[3] && l.y > r.y && l.y < r.y + r.h + 0.2); if (!R) return null; const near = [[l.x - R.rect[0], 'e'], [R.rect[2] - l.x, 'w'], [l.z - R.rect[1], 's'], [R.rect[3] - l.z, 'n']].sort((a, b) => a[0] - b[0])[0], wall = near[0] < 0.5; return { x: l.x, y: l.y, z: l.z, kind: 'lamp', room: R.name, power: (o.power ?? 1.25) * (wall ? 0.8 : 1), ...(wall ? { on: near[1] } : { hang: max(0.05, R.y + R.h - l.y - 0.1) }) }; }).filter(Boolean), open = (p.hangs ?? []).filter((l) => !lamps.some((q) => q.x === l.x && q.y === l.y && q.z === l.z));
  const fires = p.lamps.filter((l) => !(p.hangs ?? []).some((q) => q.x === l.x && q.z === l.z && abs(q.y - l.y) < 0.05)).map((l) => { const R = rooms.find((r) => l.x > r.rect[0] && l.x < r.rect[2] && l.z > r.rect[1] && l.z < r.rect[3] && l.y > r.y && l.y < r.y + r.h); return R ? { x: l.x, y: l.y + 0.1, z: l.z, kind: 'lamp', room: R.name, power: 0.9, unseen: true, fire: true } : null; }).filter(Boolean);
  const solid = p.boxes.filter((b) => !['see', 'rail', 'air', 'bars', 'hid'].includes(b[7])), outerLamps = open.map((l) => [l.x, l.y, l.z, o.lampPower ?? 1.3, 7.5]), tint = o.tint ? hexTo(o.tint) : null, hips = p.trim.filter((q) => q.hip && q.mat === 'roof');
  const slabs = [...p.slabs.map((s) => ({ ...s, hidden: true })), ...roofBoxes.map((b) => ({ r: [b[0], b[2], b[3], b[5]], y0: b[1], y1: b[4], holes: [], hidden: true }))];
  const look = { style: o.style ?? 'siding', grand: false, trim: o.trim ?? TR, wall: null, tint, corners: o.corners, blinds: false, lamp: ['#ffd2a0', 1.9], shine: 'own', day: 1.1, base: 0.1, door: o.door, walls, slabs, flights: flightsOf(p), rails: [], roofs: [], pieces: o.pieces ?? [], solids: [], signs: [], extra: [], draw: [] };
  const doors = p.doors.map((d, i) => { const R = inside(d.along === 'x' ? d.x : d.x + 0.4, d.y + 0.4, d.along === 'x' ? d.z + 0.4 : d.z) && inside(d.along === 'x' ? d.x : d.x - 0.4, d.y + 0.4, d.along === 'x' ? d.z - 0.4 : d.z), outer = !R; return { swing: 1, hinge: 0, ...d, id: d.id ?? `door${i + 1}`, outer, leaf: o.leaf?.(d, outer) ?? (outer ? 'panel' : 'plank'), tint: outer ? o.doorTint?.(d) ?? o.door : o.inner ?? '#a98a64' }; });
  const out = {}, me = { ...p, drawn: true, reach: o.reach ?? extent(p, walls), rooms, lamps: [...lamps, ...fires], doors, look, near: o.near ?? 20, cast: castOf(solid, hips, o), as: o.as };
  me.solid = solid; me.shelters = o.shelters ?? []; me.outer = outerLamps;
  me.build = () => {
    const c = rooms.length || walls.length ? buildHouse(me) : { out: new Mesh() }, m = (c.out ??= new Mesh()), bag = bagOf(p), room = (name) => { const r = rooms.find((q) => q.name === name) ?? rooms[0]; return (c[`f${r.floor}`] ??= new Mesh()); }, at = (x, y, z) => { const r = rooms.filter((q) => x > q.rect[0] && x < q.rect[2] && z > q.rect[1] && z < q.rect[3] && y >= q.y - 0.05 && y < q.y + q.h + 0.1).sort((a, b) => b.y - a.y)[0]; return r ? (c[`f${r.floor}`] ??= new Mesh()) : m; }, far = (f) => (c[`far${max(1, f)}`] ??= new Mesh());
    if (rooms.length) { bag.take((q) => q.box && q.mat === 'floor' && rooms.some((r) => abs(q.y1 - r.y) < 0.02 && q.x > r.rect[0] && q.x < r.rect[2] && q.z > r.rect[1] && q.z < r.rect[3])); }
    // the windows as they are seen from afar: warm, with their curtains; an open door shows the lamplight behind it
    for (const w of walls) for (const s of side.get(w)) if (w.ext) { const g = rooms.length ? far(ys.filter((y) => y <= w.y0 + 0.2).length || 1) : m; onWall(g, w, s, (at) => { for (const [i, h] of w.holes.entries()) { const a = min(at(h.u0), at(h.u1)), b = max(at(h.u0), at(h.u1)); if (h.hole === 'window') pane(g, a, b, h.y0, h.y1, -w.t / 2 - 0.05, some(h.u0 * 3 + w.at, i + w.y0) > (o.dark ?? 0.1), o.curtain && (b - a) < 1.6); else if (h.hole === 'door' && rooms.length) glow(g, 96, () => g.quad([a, h.y0, -w.t - 0.12], [b, h.y0, -w.t - 0.12], [b, h.y1, -w.t - 0.12], [a, h.y1, -w.t - 0.12], 'plaster', { tints: ['#d98238', '#d98238', '#a85f34', '#a85f34'] })); } }); }
    if (o.windows !== false) for (const w of walls) for (const s of side.get(w)) if (w.ext) onWall(m, w, s, (at) => { for (const [i, h] of w.holes.entries()) if (h.hole === 'window') dressWindow(m, min(at(h.u0), at(h.u1)), max(at(h.u0), at(h.u1)), h.y0, h.y1, o, i + w.at); });
    for (const r of railsOf(p)) { const i = inside((r.ax + r.bx) / 2, r.y + 0.3, (r.az + r.bz) / 2); rail(i ? at((r.ax + r.bx) / 2, r.y + 0.3, (r.az + r.bz) / 2) : m, r.ax, r.az, r.bx, r.bz, r.y, r.h, { tint: i ? '#9a7c58' : TR, cross: !i }); }
    o.dress?.({ m, bag, plan: p, me, room, at, far, rooms, walls, side, c });
    for (const l of open) if (!me.outer.some((q) => q.done && q[0] === l.x && q[1] === l.y && q[2] === l.z)) lantern(m, l.x, l.y - 0.08, l.z, 1.15, { power: 190 });
    for (const q of bag.left) plain(q.box || q.up || q.along || q.across ? at(q.x, q.y, q.z) : m, q.q);
    apart(c, rooms);
    for (const k of Object.keys(c)) if (!c[k].idx.length) delete c[k]; return c;
  };
  me.lit = { out: (m) => still(m, me.shelters, me.outer) }; return me;
}
const hexTo = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
function extent(p, walls) { let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; const add = (a, b, c, d) => { x0 = min(x0, a); z0 = min(z0, b); x1 = max(x1, c); z1 = max(z1, d); }; for (const w of walls) if (w.ax === 'x') add(w.u0, w.at, w.u1, w.at); else add(w.at, w.u0, w.at, w.u1); if (x1 < x0) for (const b of p.boxes) add(b[0], b[2], b[3], b[5]); return [x0, z0, x1, z1]; }
/** What throws the shadow: his boxes, and the roofs as blocks that lie inside their slopes. */
function castOf(solid, hips, o) { const L = solid.filter((b) => b[4] > 0.3 && !(b[4] - b[1] < 0.02)).map((b) => b.slice(0, 6)); for (const q of hips) { const [a, b, c, d] = q.hip, [ix, iz] = q.in, n = 4, h = (q.y1 - q.y0) * (o.steep ?? 1.05); for (let k = 0; k < n; k++) { const t = (k + 0.55) / n; L.push([a + ix * t + 0.3, q.y0 + (h * k) / n - 0.05, b + iz * t + 0.12, c - ix * t - 0.3, q.y0 + (h * (k + 1)) / n - 0.05, d - iz * t - 0.12]); } } return L.concat(o.cast ?? []); }
/** The pane of a window seen from outside when the room behind it is not drawn. */
export function pane(m, a, b, y0, y1, z, lit = true, curtain = true) { if (!lit) return glow(m, 34, () => m.quad([a, y0, z], [b, y0, z], [b, y1, z], [a, y1, z], 'plaster', { tints: ['#2f4456', '#2f4456', '#7f94ae', '#7f94ae'] })); glow(m, 128, () => m.quad([a, y0, z], [b, y0, z], [b, y1, z], [a, y1, z], 'plaster', { tints: ['#ff983c', '#ff983c', '#ffd48a', '#ffd48a'] })); if (!curtain) return; const w = b - a; glow(m, 92, () => { m.quad([a, y0, z + 0.015], [a + w * 0.15, y0, z + 0.015], [a + w * 0.34, y1, z + 0.015], [a, y1, z + 0.015], 'cloth', { tint: '#cf7f34' }); m.quad([b - w * 0.15, y0, z + 0.015], [b, y0, z + 0.015], [b, y1, z + 0.015], [b - w * 0.34, y1, z + 0.015], 'cloth', { tint: '#cf7f34' }); }); }
function dressWindow(m, a, b, y0, y1, o, k) { const w = b - a, h = y1 - y0; if (o.shutter && w < 1.7) for (const s of [-1, 1]) { const x = s < 0 ? a - 0.13 : b + 0.13, c = w * 0.46, t = o.shutter; m.box(min(x, x + s * c), y0 - 0.02, 0.02, max(x, x + s * c), y1 + 0.02, 0.06, 'boards', { tint: t, grain: 'y', faces: 'sewu' }); for (const v of [0.17, 0.83]) m.box(min(x, x + s * c) + 0.02, y0 + h * v - 0.04, 0.06, max(x, x + s * c) - 0.02, y0 + h * v + 0.04, 0.085, 'wood', { tint: dim(t, 0.8), faces: 'sud' }); } if (o.box && some(k, w) > 0.35) { m.box(a - 0.06, y0 - 0.33, 0.02, b + 0.06, y0 - 0.12, 0.24, 'wood', { tint: o.boxTint ?? '#8a6a4c', faces: 'sewud' }); flowers(m, a, b, y0 - 0.1, 0.13, 1, k); } }

/** A steep roof of shingles over one of his hips, with its gables; the hip is a gable when it runs in on one side only. o: tint, wall (the gable's paint), high. */
export function roofOver(m, q, o = {}) {
  const T = o.tint ?? ROOF[0], ov = o.lap ?? 0.45; if (q.in[0] && q.in[1]) { const n = 4, r = Math.SQRT2 * (q.w / 2); m.push(q.x, q.y - 0.14, q.z, PI / 4, 0, 0, 1); m.lathe(0, 0, 0, [[r * 1.08, -0.14], [r * 0.66, q.h * 0.34 * (o.high ?? 1.1)], [r * 0.3, q.h * 0.7 * (o.high ?? 1.1)], [0, q.h * (o.high ?? 1.1)]], n, 'shingle', { tint: T, smooth: false, a0: 0, turn: false }); m.lathe(0, -0.3, 0, [[r * 1.08, 0], [r * 1.08, 0.16]], n, 'wood', { tint: o.trim ?? TR, smooth: false, a0: 0 }); m.lathe(0, -0.16, 0, [[0, 0.14], [r * 1.06, 0]], n, 'boards', { tint: '#a08468', smooth: false, a0: 0 }); m.pop(); if (o.pole !== false) { m.rod([q.x, q.y + q.h * (o.high ?? 1.1) - 0.2, q.z], [q.x, q.y + q.h * (o.high ?? 1.1) + 0.7, q.z], 0.04, 0.02, 5, 'metal', { tint: BRASS }); m.lathe(q.x, q.y + q.h * (o.high ?? 1.1) + 0.25, q.z, [[0, -0.12], [0.12, 0], [0, 0.12]], 7, 'metal', { tint: BRASS }); } return; }
  const side = !!q.in[0], w = (side ? q.d : q.w) - 2 * ov, d = (side ? q.w : q.d) - 2 * ov, h = q.h * (o.high ?? 1.12), y = q.y - 0.13; m.push(q.x, 0, q.z, side ? PI / 2 : 0); if (o.gables !== false) for (const s of [1, -1]) { m.push((s * w) / 2, 0, 0, (s * PI) / 2); gableWall(m, d, y - 0.02, h, o.gableL ?? 'shingle', o.wall ?? '#cfc4a8'); m.box(-d / 2, y - 0.1, 0, d / 2, y + 0.06, 0.06, 'wood', { tint: o.trim ?? TR, faces: 'sud' }); if (o.eye !== false) win(m, 0, y + h * 0.16, min(1.0, d * 0.16), h * 0.3, { lit: true, frame: o.trim ?? TR, power: 168 }); m.pop(); if (o.pole !== false) m.rod([s * (w / 2 + (o.end ?? 0.5)), y + h - 0.15, 0], [s * (w / 2 + (o.end ?? 0.5)), y + h + 0.6, 0], 0.05, 0.03, 5, 'wood', { tint: o.trim ?? TR }); }
  roof(m, w, d, y, h, { over: 0.72, end: 0.5, tint: T, trim: TR, sag: 0.1, lift: 0.2, board: 0.26, nx: o.nx ?? 5, ...o.roof }); m.pop(); return { side, w, d, h, y };
}
