// The rooms inside Wade, GD's houses, as somebody lives in them: paper and panels on the walls, beams under the ceiling, frames and curtains round the windows,
// a cook stove round the iron box, quilts on the beds, glass and a tin shade round the lamp, and on the free stretches of wall the shelves, pictures, coats,
// snowshoes and tools of those who live there. A thin skin over his walls, worked out from his plan (walls, holes, beds, lamps), so it goes with a house that is
// changed. Nothing to walk into, no door narrower, no cover moved, and no file to load: the paint is the houses' own.          Virgil, AD, 2026-12-29.
//   const rooms = makeRooms({ paint: houses.own, plans: CLIFF, looks: LOOKS }).build(level);      null where no house of the level has a look
//   group.add(rooms.group); rooms.update(eye); rooms.dispose();      a room's walls and curtains are drawn to 16 metres, what hangs and stands there to 8
import * as T from 'three';
import { Mesh, glow, dim, some, lerp, line, still, PI, TAU, sin, cos, abs, min, max, floor, hypot } from '../ranch/bits.js';
import { drawPiece, flames } from '../houses/furniture.js';
import { cut } from '../houses/layers.js';
import { SIZES } from '../houses/sizes.js';
import { LOOKS } from './roomlooks.js';

const SKIN = 0.012, LIFT = 0.006, SEE = { walls: 16, more: 8 }, SKY = 0.36; // his paint on a wall is 12 mm thick; mine lies 6 mm over it
const IRON = '#3a3d42', DARKIRON = '#25272b', NICKEL = '#aab0b2', BRASS = '#d0a552', COPPER = '#b87f55', LINEN = '#efe6d0', WHITE = '#f7f0df', LEAD = '#3b3a3c';
const W = (tint, o = {}) => ({ tint, ...o });
const pic = (m, name, x, y, z, w, h, o) => { const c = cut(name); m.card(x, y, z, w, h, c.L, c.sub, o); };

// ---- what his plan says
/** The inner side of every wall that is painted on, in stretches: { X, q, s, u0, u1, v0, v1, w }: the paint's own plane at q, looking to the side s. */
function stretches(p) {
  const out = []; for (const b of p.trim) { if (!Array.isArray(b) || !/^(cream|darkWood)$/.test(b[6])) continue; const tx = b[3] - b[0], tz = b[5] - b[2], t = min(tx, tz); if (t > 0.0125 || t < 0.0115) continue;
    const X = tz < tx, c = X ? (b[2] + b[5]) / 2 : (b[0] + b[3]) / 2, u0 = X ? b[0] : b[2], u1 = X ? b[3] : b[5], w = p.walls.find((e) => (e.axis === 'x') === X && abs(abs(e.c - c) - e.w / 2 - SKIN / 2) < 0.003 && u0 > e.a0 - 0.02 && u1 < e.a1 + 0.02 && b[1] > e.y0 - 0.02 && b[4] < e.y1 + 0.02); if (!w) continue; const s = Math.sign(c - w.c), q = w.c + s * (w.w / 2 + SKIN);
    let list = [[u0, u1]]; for (const o of p.walls) if (o.axis !== w.axis && q + s * 0.03 > o.a0 - 0.01 && q + s * 0.03 < o.a1 + 0.01 && o.y1 > b[1] + 0.05 && o.y0 < b[4] - 0.05) { const a = o.c - o.w / 2 - SKIN, e = o.c + o.w / 2 + SKIN; list = list.flatMap(([i, j]) => [[i, min(j, a)], [max(i, e), j]].filter(([k, l]) => l - k > 0.03)); }
    for (const [i, j] of list) out.push({ X, q, s, u0: i, u1: j, v0: b[1], v1: b[4], w }); }
  // his paper and his panels are two pieces one over the other: one stretch
  for (let i = 0; i < out.length; i++) for (let j = out.length - 1; j > i; j--) { const a = out[i], b = out[j]; if (a.w === b.w && a.s === b.s && abs(a.u0 - b.u0) < 0.01 && abs(a.u1 - b.u1) < 0.01 && (abs(a.v1 - b.v0) < 0.01 || abs(b.v1 - a.v0) < 0.01)) { a.v0 = min(a.v0, b.v0); a.v1 = max(a.v1, b.v1); out.splice(j, 1); } }
  return out;
}
/** The room between its walls. */
function inner(p, r) { const R = [...r.rect]; let top = 99; for (const w of p.walls) { if (w.y0 > r.y + 0.4 || w.y1 < r.y + 1.8) continue; const X = w.axis === 'x', i = X ? [1, 3] : [0, 2], o = X ? [0, 2] : [1, 3]; if (w.a1 < r.rect[o[0]] + 0.3 || w.a0 > r.rect[o[1]] - 0.3) continue; for (const [k, s] of [[i[0], 1], [i[1], -1]]) if (abs(w.c - r.rect[k]) < 0.32) { R[k] = s > 0 ? max(R[k], w.c + w.w / 2) : min(R[k], w.c - w.w / 2); top = min(top, w.y1); } } return { rect: R, y: r.y, top: top > 90 ? r.y + 2.7 : top, name: r.name }; }

/** Stands the mesh against a wall: x along it, y up, z out of it, 0 at his paint. fn gets at(u): x for a place u along the wall. */
export function on(m, f, fn) { m.push(f.X ? 0 : f.q, 0, f.X ? f.q : 0, f.X ? (f.s > 0 ? 0 : PI) : f.s > 0 ? PI / 2 : -PI / 2); fn((u) => (f.X ? f.s * u : -f.s * u)); m.pop(); }

// ---- the walls
function paper(m, f, r, K) {
  const y = r.y, dh = K.dado ? K.dado.h ?? 0.95 : 0, foot = abs(f.v0 - y) < 0.03, head = abs(f.v1 - r.top) < 0.06; on(m, f, (at) => {
    const a = min(at(f.u0), at(f.u1)), b = max(at(f.u0), at(f.u1)), z = LIFT, lay = (v0, v1, [L, tint], o = {}) => { if (v1 - v0 > 0.01) m.quad([a, v0, z], [b, v0, z], [b, v1, z], [a, v1, z], L, { tint, split: 0.75, uv: [a, v0 - y], ...o }); };
    const cutY = min(f.v1, max(f.v0, y + dh)); if (dh) { const g = K.dado.band ? min(cutY, max(f.v0, y + dh - K.dado.band[2])) : cutY; lay(f.v0, g, K.dado.wear); if (K.dado.band) lay(g, cutY, K.dado.band); } lay(cutY, f.v1, K.wall);
    if (dh && f.v0 < y + dh - 0.05 && f.v1 > y + dh + 0.05) { m.box(a, y + dh - 0.04, 0, b, y + dh + 0.03, 0.03, 'wood', W(K.wood, { faces: 'sud' })); m.box(a, y + dh + 0.03, 0, b, y + dh + 0.055, 0.05, 'wood', W(K.wood, { faces: 'sud' })); }
    if (foot) m.box(a, y, 0, b, y + 0.15, 0.026, 'wood', W(K.wood, { faces: 'su' }));
    if (head) { const t = r.top; m.box(a, t - 0.13, 0, b, t, 0.03, 'wood', W(K.wood, { faces: 'sd' })); m.box(a, t - 0.055, 0, b, t, 0.075, 'wood', W(K.wood, { faces: 'sd' })); }
  });
}
/** Boards nailed over a crack, and newspaper pasted where the wind comes in: here and there, never twice alike. */
function patches(m, f, seed) { const L = f.u1 - f.u0, h = f.v1 - f.v0; if (L < 0.9 || h < 1.8) return; on(m, f, (at) => { for (let u = f.u0 + 0.2 + 0.6 * some(seed, 1); u < f.u1 - 0.55; u += 1.0 + 1.5 * some(u, seed)) { const k = some(u * 3, seed + 2), w = 0.32 + 0.3 * some(u, seed + 3), t = 0.4 + 0.45 * some(u, seed + 4), y = f.v0 + 0.35 + (h - t - 0.6) * some(u, seed + 5), x = at(u + w / 2); m.push(x, y + t / 2, LIFT + 0.003, 0, 0, (some(u, seed + 6) - 0.5) * 0.14); if (k < 0.62) m.quad([-w / 2, -t / 2, 0], [w / 2, -t / 2, 0], [w / 2, t / 2, 0], [-w / 2, t / 2, 0], 'news', { tint: '#f0e4c8', edge: true }); else m.box(-w * 0.8, -0.07, 0, w * 0.8, 0.07, 0.02, 'wood', W('#857a6a')); m.pop(); } }); }

/** What stands round a door, an opening or a window, on the room's side; and what hangs before a window. h: his hole. */
function opening(m, w, s, h, r, K) {
  if (h.frame === false) return; const f = { X: w.axis === 'x', q: w.c + s * (w.w / 2 + SKIN), s }, win = !!h.glass; on(m, f, (at) => {
    const a = min(at(h.at - h.w / 2), at(h.at + h.w / 2)), b = a + h.w, y0 = h.y0, y1 = h.y1, c = K.wood, back = -(w.w / 2 + SKIN) + 0.032, lip = 0.016, z = 0.034;
    for (const [x0, x1] of [[a - 0.11, a + lip], [b - lip, b + 0.11]]) m.box(x0, win ? y0 - 0.06 : y0, 0, x1, y1 + 0.02, z, 'wood', W(c, { faces: 'sew', grain: 'y' }));
    m.box(a - 0.12, y1 - lip, 0, b + 0.12, y1 + 0.12, z + 0.012, 'wood', W(c, { faces: 'sewud' })); m.box(a - 0.16, y1 + 0.12, 0, b + 0.16, y1 + 0.155, 0.08, 'wood', W(c, { faces: 'sewud' }));
    // the cheeks, as deep as the glass
    const S = { tint: dim(c, 0.86) }; m.quad([a + lip, y0, z], [a + lip, y0, back], [a + lip, y1 - lip, back], [a + lip, y1 - lip, z], 'wood', { ...S, turn: true }); m.quad([b - lip, y0, back], [b - lip, y0, z], [b - lip, y1 - lip, z], [b - lip, y1 - lip, back], 'wood', { ...S, turn: true }); m.quad([a, y1 - lip, back], [b, y1 - lip, back], [b, y1 - lip, z], [a, y1 - lip, z], 'wood', { tint: dim(c, 0.7) });
    if (K.hood && win) { const c0 = (a + b) / 2, yh = y1 + 0.12, h1 = h.w * 0.55 + 0.1; m.tri([a - 0.1, yh, 0.012], [b + 0.1, yh, 0.012], [c0, yh + h1, 0.012], 'wood', { tint: dim(c, 1.15) }); for (const s1 of [-1, 1]) m.rod([c0 + s1 * (h.w / 2 + 0.15), yh + 0.02, 0.03], [c0, yh + h1 + 0.03, 0.03], 0.05, 0.05, 4, 'wood', W(c)); m.lathe(c0, yh + h1 * 0.22, 0.02, [[0.0, 0], [0.07, 0.07], [0.0, 0.14]], 6, 'metal', W(BRASS)); } // a pointed head over it
    if (!win) return;
    m.box(a - 0.15, y0 - 0.078, 0, b + 0.15, y0 + 0.018, 0.115, 'wood', W(c, { faces: 'sewud' })); m.box(a - 0.1, y0 - 0.17, 0, b + 0.1, y0 - 0.078, 0.028, 'wood', W(c, { faces: 'sewd' }));
    if (h.lit === s) (K.pane === 'leaded' ? leaded : blind)(m, a + lip, b - lip, y0 + 0.018, y1 - lip, -(w.w / 2 + SKIN) + 0.1, h.at);
    else if (K.curtain && !K.bare?.(w, h)) curtains(m, a, b, y0, y1, K, h.at + w.c);
  });
}
/** Two halves of cloth on a brass rod, drawn to the sides and tied. */
function curtains(m, a, b, y0, y1, K, seed) {
  const t = K.curtain, y = y1 + 0.07, w = b - a, low = K.long ? y0 - 0.5 : y0 - 0.02; m.rod([a - 0.2, y, 0.1], [b + 0.2, y, 0.1], 0.011, 0.011, 5, 'metal', W(BRASS)); for (const x of [a - 0.2, b + 0.2]) m.lathe(x, y - 0.025, 0.1, [[0, 0], [0.026, 0.025], [0, 0.05]], 6, 'metal', W(BRASS));
  for (const s of [-1, 1]) { const x0 = s < 0 ? a - 0.16 : b + 0.16, n = 5, rows = [[y - 0.005, 0.56], [lerp(low, y, 0.72), 0.44], [lerp(low, y, 0.4), 0.2], [lerp(low, y, 0.34), 0.19], [low + 0.03 * some(seed, s), 0.27]], P = (i, [h, k]) => [x0 - s * (w / 2 + 0.16) * k * (i / n) * (1 + 0.04 * some(i, seed)), h, (i % 2 ? 0.155 : 0.12) + 0.004 * i];
    for (let j = 0; j < 4; j++) for (let i = 0; i < n; i++) { const A = P(i, rows[j + 1]), B = P(i + 1, rows[j + 1]), C = P(i + 1, rows[j]), D = P(i, rows[j]), T0 = j === 2 ? dim(K.tie ?? t, 0.72) : dim(t, i % 2 ? 0.86 : 1.0); s < 0 ? m.sheet(A, B, C, D, 'cloth', { tint: T0 }) : m.sheet(B, A, D, C, 'cloth', { tint: T0 }); } }
  if (K.valance) { const n = 9; for (let i = 0; i < n; i++) { const p = lerp(a - 0.19, b + 0.19, i / n), q = lerp(a - 0.19, b + 0.19, (i + 1) / n), z = 0.165; m.quad([p, y - 0.17 - (i % 2) * 0.03, z], [q, y - 0.17 - ((i + 1) % 2) * 0.03, z], [q, y + 0.025, z - 0.01], [p, y + 0.025, z - 0.01], 'cloth', { tint: dim(K.valance, i % 2 ? 0.9 : 1) }); } }
}
/** A drawn blind of oiled paper with the light of day or a lamp behind it: brighter in its middle, the bars of the window dark through it. */
function blind(m, a, b, y0, y1, z) {
  const x = (a + b) / 2, y = (y0 + y1) / 2, e = 0.17, [lo, hi] = [y0, y1]; glow(m, 62, () => m.quad([a, lo, z], [b, lo, z], [b, hi, z], [a, hi, z], 'plaster', { tints: ['#c4a478', '#c4a478', '#d6b98c', '#d6b98c'], split: 0.4 })); glow(m, 84, () => m.quad([a + e, lo + e, z + 0.002], [b - e, lo + e, z + 0.002], [b - e, hi - e, z + 0.002], [a + e, hi - e, z + 0.002], 'plaster', { tints: ['#e0c08c', '#e0c08c', '#fbe6bb', '#fbe6bb'] }));
  glow(m, 46, () => { m.quad([x - 0.03, lo, z + 0.004], [x + 0.03, lo, z + 0.004], [x + 0.03, hi, z + 0.004], [x - 0.03, hi, z + 0.004], 'plaster', { tint: '#977a58' }); m.quad([a, y - 0.028, z + 0.004], [b, y - 0.028, z + 0.004], [b, y + 0.028, z + 0.004], [a, y + 0.028, z + 0.004], 'plaster', { tint: '#977a58' }); });
  m.rod([a, hi - 0.03, z + 0.03], [b, hi - 0.03, z + 0.03], 0.028, 0.028, 6, 'cloth', W('#d9b67c')); m.box(a, lo + 0.0, z + 0.006, b, lo + 0.03, z + 0.02, 'wood', W('#7a5a3e')); line(m, [x, lo + 0.02, z + 0.02], [x, lo - 0.0, z + 0.02], 0.006, { n: 1, tint: LINEN, L: 'cloth' });
}
/** Painted glass in lead: small panes, no two neighbours alike, a round one in the middle. */
const PANES = ['#ffbd58', '#4fa79c', '#f0a03e', '#86b45e', '#ffd37c', '#5f93b4', '#e68b3a'];
export function leaded(m, a, b, y0, y1, z, seed) {
  const nx = 3, ny = max(3, Math.round((y1 - y0) / 0.3)), X = (i) => lerp(a, b, i / nx), Y = (j) => lerp(y0, y1, j / ny), cx = (a + b) / 2, cy = lerp(y0, y1, 0.66), R = min(0.24, (b - a) * 0.36);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) glow(m, 82 + 40 * some(i + seed, j), () => m.quad([X(i), Y(j), z], [X(i + 1), Y(j), z], [X(i + 1), Y(j + 1), z], [X(i), Y(j + 1), z], 'plaster', { tint: i === 1 ? PANES[(j * 2) % 5 === 0 ? 4 : 0] : PANES[(i * 3 + j * 2 + floor(seed * 2)) % 7 < 0 ? 0 : abs(i * 3 + j * 2 + floor(seed * 2)) % 7] }));
  for (let i = 0; i <= nx; i++) m.rod([X(i), y0, z + 0.004], [X(i), y1, z + 0.004], 0.011, 0.011, 4, 'metal', W(LEAD)); for (let j = 0; j <= ny; j++) m.rod([a, Y(j), z + 0.004], [b, Y(j), z + 0.004], 0.011, 0.011, 4, 'metal', W(LEAD));
  const n = 14, C = (i, r) => [cx + cos((i / n) * TAU) * r, cy + sin((i / n) * TAU) * r, z + 0.012]; glow(m, 120, () => { for (let i = 0; i < n; i++) { m.quad(C(i, R), C(i + 1, R), C(i + 1, R * 0.5), C(i, R * 0.5), 'plaster', { tint: i % 2 ? '#4a8fa8' : '#78b49c' }); m.tri([cx, cy, z + 0.012], C(i, R * 0.5), C(i + 1, R * 0.5), 'plaster', { tint: '#ffdc94' }); } }); for (let i = 0; i < n; i++) for (const r of [R, R * 0.5]) m.rod(C(i, r), C(i + 1, r), 0.01, 0.01, 4, 'metal', W(LEAD)); for (let i = 0; i < n; i += 2) m.rod(C(i, R * 0.5), C(i, R), 0.007, 0.007, 3, 'metal', W(LEAD));
}

/** Beams under the ceiling, across the short way, clear of the stove's pipe. */
function beams(m, r, K, pipes) { const [x0, z0, x1, z1] = r.rect, along = x1 - x0 > z1 - z0, L = along ? x1 - x0 : z1 - z0, n = max(2, Math.round(L / (K.gap ?? 1.35))), t = K.beam, h = K.deep ?? 0.15; for (let i = 0; i < n; i++) { let u = (along ? x0 : z0) + ((i + 0.5) * L) / n; for (const q of pipes) { const c = along ? q.x : q.z; if (abs(u - c) < 0.2) u = c + (u < c ? -0.22 : 0.22); } const y0 = r.top - h, y1 = r.top; along ? m.box(u - 0.075, y0, z0, u + 0.075, y1, z1, 'wood', W(t, { faces: 'ewd', split: 0.9 })) : m.box(x0, y0, u - 0.075, x1, y1, u + 0.075, 'wood', W(t, { faces: 'nsd', split: 0.9 })); } }
/** hole: [x0, z0, x1, z1], where something goes up through it. */
function ceiling(m, r, [L, tint], hole) { const [X0, Z0, X1, Z1] = r.rect, y = r.top - 0.012, H = hole, list = H ? [[X0, Z0, X1, H[1]], [X0, H[3], X1, Z1], [X0, H[1], H[0], H[3]], [H[2], H[1], X1, H[3]]] : [r.rect]; for (const [x0, z0, x1, z1] of list) if (x1 - x0 > 0.02 && z1 - z0 > 0.02) m.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], L, { tint, split: 1.0, uv: [x0, z0] }); }

// ---- what stands in them
/** A cook stove, drawn round his iron box (0.72 wide, 0.86 high, 0.6 deep); its front to +z, the pipe in its middle up to `top`. */
function stove(m, top, v = 0) {
  const x = 0.375, h = 0.88, z0 = -0.315, z1 = 0.335, I = W(IRON), D = W(DARKIRON), N = W(NICKEL);
  m.box(-0.58, 0, -0.42, 0.58, 0.022, 0.72, 'flags', W('#5e5a55')); m.box(-x, 0.02, z0, x, h, z1, 'metal', I); m.box(-x - 0.035, h, z0 - 0.02, x + 0.035, h + 0.035, z1 + 0.06, 'metal', W(dim(IRON, 1.25)));
  for (const e of [-1, 1]) { m.box(e * x - (e > 0 ? 0.05 : -0.05), 0.02, z1, e * x, 0.16, z1 + 0.05, 'metal', D); m.disc(e * 0.21, h + 0.038, 0.17, 0.105, 12, 'metal', { tint: dim(IRON, 0.8) }); m.box(e * (x + 0.002), 0.3, -0.2, e * (x + 0.014), 0.7, 0.22, 'metal', W(dim(IRON, 1.2))); }
  // the fire behind its bars
  m.box(-0.235, 0.25, z1, 0.235, 0.61, z1 + 0.018, 'metal', W(NICKEL)); m.quad([-0.2, 0.28, z1 + 0.02], [0.2, 0.28, z1 + 0.02], [0.2, 0.58, z1 + 0.02], [-0.2, 0.58, z1 + 0.02], 'plaster', { tint: '#2a1410' }); glow(m, 110, () => m.quad([-0.19, 0.28, z1 + 0.022], [0.19, 0.28, z1 + 0.022], [0.17, 0.4, z1 + 0.022], [-0.17, 0.4, z1 + 0.022], 'plaster', { tints: ['#ff9d38', '#ff9d38', '#8a2f10', '#8a2f10'] })); flames(m, 0, 0.29, z1 + 0.026, 0.34, 0.24, 4); m.shine = 0; for (let i = -2; i <= 2; i++) m.box(i * 0.075 - 0.008, 0.28, z1 + 0.03, i * 0.075 + 0.008, 0.58, z1 + 0.042, 'metal', D);
  // the ash drawer, the oven's door, the towel rail
  m.box(-0.28, 0.07, z1, 0.28, 0.21, z1 + 0.02, 'metal', W(dim(IRON, 1.25))); m.box(-0.05, 0.13, z1 + 0.02, 0.05, 0.15, z1 + 0.045, 'metal', N); m.box(-0.33, 0.65, z1, 0.33, 0.85, z1 + 0.02, 'metal', W(dim(IRON, 1.25))); pic(m, 'stove', 0, 0.75, z1 + 0.022, 0.4, 0.17);
  m.rod([-0.38, 0.83, z1 + 0.085], [0.38, 0.83, z1 + 0.085], 0.013, 0.013, 6, 'metal', N); for (const e of [-0.34, 0.34]) m.rod([e, 0.83, z1], [e, 0.83, z1 + 0.085], 0.009, 0.009, 4, 'metal', N); const t = ['#6f98a0', '#d6a452', '#8aa07a'][v % 3]; m.sheet([0.1, 0.46, z1 + 0.105], [0.3, 0.5, z1 + 0.105], [0.3, 0.845, z1 + 0.1], [0.1, 0.845, z1 + 0.1], 'cloth', W(LINEN)); m.quad([0.1, 0.52, z1 + 0.108], [0.3, 0.56, z1 + 0.108], [0.3, 0.6, z1 + 0.108], [0.1, 0.56, z1 + 0.108], 'cloth', W(t));
  // the pipe with its bands and its damper
  m.lathe(0, h + 0.03, 0, [[0.13, 0], [0.093, 0.05], [0.093, top - h - 0.08], [0.16, top - h - 0.05], [0.16, top - h - 0.03]], 9, 'metal', W('#4a4d52')); for (const y of [1.25, 1.85]) m.lathe(0, y, 0, [[0.099, 0], [0.104, 0.02], [0.099, 0.04]], 9, 'metal', N); m.rod([0.09, 1.5, 0], [0.17, 1.5, 0], 0.008, 0.008, 4, 'metal', N); m.lathe(0.17, 1.48, 0, [[0.012, 0], [0.02, 0.02], [0.012, 0.04]], 6, 'metal', N);
  if (v % 2) { m.lathe(-0.21, h + 0.036, 0.17, [[0.1, 0], [0.115, 0.05], [0.09, 0.13], [0.04, 0.16], [0, 0.18]], 10, 'metal', W(COPPER)); m.rod([-0.12, h + 0.09, 0.2], [-0.02, h + 0.17, 0.25], 0.022, 0.012, 5, 'metal', W(COPPER)); for (let i = 0; i < 5; i++) { const a = PI * (i / 5), b = PI * ((i + 1) / 5), P = (q) => [-0.21 + cos(q) * 0.085, h + 0.15 + sin(q) * 0.11, 0.17]; m.rod(P(a), P(b), 0.008, 0.008, 4, 'metal', D); } }
  else { m.lathe(-0.21, h + 0.036, 0.17, [[0.095, 0], [0.11, 0.04], [0.11, 0.15]], 10, 'metal', W('#5b7f90')); m.lathe(-0.21, h + 0.186, 0.17, [[0.115, 0], [0.06, 0.03], [0.015, 0.04], [0.015, 0.06]], 10, 'metal', W('#4a6b7c', { cap: true })); }
  m.lathe(0.21, h + 0.036, 0.17, [[0.09, 0], [0.12, 0.03]], 10, 'metal', D); m.disc(0.21, h + 0.044, 0.17, 0.095, 10, 'metal', { tint: DARKIRON }); m.rod([0.3, h + 0.062, 0.25], [0.46, h + 0.075, 0.4], 0.012, 0.014, 4, 'metal', D);
  // its wood, and the shovel
  for (let i = 0; i < 6; i++) m.rod([-0.62 - (i % 3) * 0.1 + (i > 2 ? -0.05 : 0), 0.055 + (i > 2 ? 0.09 : 0), -0.3 + 0.03 * some(i, v)], [-0.62 - (i % 3) * 0.1 + (i > 2 ? -0.05 : 0), 0.055 + (i > 2 ? 0.09 : 0), 0.12 + 0.05 * some(i, v + 3)], 0.05, 0.048, 6, 'wood', W(['#7d6248', '#8b6e50', '#6f5641'][i % 3], { caps: true, capTint: '#c4a67c' }));
}
/** A made bed, drawn round his (its middle at 0, its head to -z). wide: his; kind: how it is made. */
function bed(m, wide, v, K = {}) {
  const hx = wide / 2, t = K.bed ?? '#82694f', rough = K.rough, L = rough ? 'boards' : 'wood', q = rough ? 'blanket' : ['quilt', 'quilt', 'blanket', 'quilt'][v % 4], tint = rough ? ['#d8c6a4', '#b8c4c0', '#d2b48c'][v % 3] : ['#ffffff', '#d6e0e6', '#f0e2c6', '#f2d8b8'][v % 4];
  // the frame
  m.box(-hx - 0.03, 0.0, -0.96, hx + 0.03, 0.3, 1.03, rough ? 'boards' : 'panel', W(dim(t, 1.15), { faces: 'ew' })); for (const [z, h, d] of [[-0.985, 1.18, 0.07], [1.06, 0.74, 0.05]]) { m.box(-hx - 0.02, 0, z - d, hx + 0.02, h, z + d, L, W(dim(t, 1.05), { grain: 'x' })); if (!rough) { m.box(-hx + 0.1, 0.66, z + d, hx - 0.1, h - 0.08, z + d + 0.012, 'panel', W(dim(t, 1.3), { faces: 'sewu' })); m.box(-hx - 0.05, h, z - d - 0.02, hx + 0.05, h + 0.04, z + d + 0.02, 'wood', W(dim(t, 1.2))); }
    for (const x of [-hx - 0.02, hx + 0.02]) { m.box(x - 0.045, 0, z - d - 0.012, x + 0.045, h + 0.08, z + d + 0.012, 'wood', W(t, { grain: 'y' })); if (!rough) m.lathe(x, h + 0.08, z, [[0.03, 0], [0.052, 0.04], [0.04, 0.085], [0, 0.105]], 7, 'wood', W(dim(t, 1.25))); } }
  // the linen and the quilt that hangs over its sides
  m.cushion(-hx - 0.012, 0.3, -0.92, hx + 0.012, 0.65, 0.1, 0.05, 'cloth', W(LINEN)); const n = 4, z0 = -0.36, z1 = 1.0; m.cushion(-hx + 0.0, 0.5, z0, hx - 0.0, 0.7, z1, 0.06, q, W(tint));
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const a = lerp(z0, z1, i / n), b = lerp(z0, z1, (i + 1) / n), D = (k) => 0.2 + 0.07 * some(k + v, s + 3), O = (k) => 0.05 + (k % 2) * 0.018, x = (o) => s * (hx + o), A = [x(O(i)), D(i), a], B = [x(O(i + 1)), D(i + 1), b], C = [x(0.03), 0.6, b], E = [x(0.03), 0.6, a], F = [x(-0.06), 0.695, b], G = [x(-0.06), 0.695, a]; for (const Q of [[A, B, C, E], [E, C, F, G]]) m.quad(...(s < 0 ? Q : [Q[1], Q[0], Q[3], Q[2]]), q, { tint: dim(tint, i % 2 ? 0.93 : 1) }); }
  m.cushion(-hx - 0.045, 0.42, -0.5, hx + 0.045, 0.72, -0.33, 0.05, 'cloth', W(WHITE)); m.cushion(-hx + 0.08, 0.6, -0.9, hx - 0.08, 0.81, -0.48, 0.07, 'cloth', W(WHITE, { all: true }));
  if (v % 2 === 0) m.cushion(-hx + 0.02, 0.69, 0.55, hx - 0.02, 0.76, 0.95, 0.03, 'blanket', W(rough ? '#c9d0c4' : '#e2c792'));
}
/** The glass, the cage and the shade of a hanging lamp: his light is the block in its middle. up: how far to the ceiling. */
function lamp(m, up, tint = '#5f8088') {
  const B = W(BRASS), n = 8; glow(m, 132, () => m.lathe(0, 0, 0, [[0.125, -0.14], [0.136, -0.05], [0.136, 0.05], [0.125, 0.14]], n, 'plaster', { tints: ['#fbac4a', '#ffc265', '#ffd488'], tint: '#ffbe5e' })); for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.39, c = cos(a) * 0.148, s = sin(a) * 0.148; m.rod([c, -0.16, s], [c, 0.18, s], 0.008, 0.008, 4, 'metal', B); }
  m.lathe(0, -0.21, 0, [[0, 0], [0.06, 0.005], [0.15, 0.04], [0.156, 0.07], [0.13, 0.075]], n, 'metal', B); m.lathe(0, 0.13, 0, [[0.155, 0], [0.155, 0.025], [0.1, 0.045]], n, 'metal', B);
  m.lathe(0, 0.17, 0, [[0.34, 0], [0.33, 0.012], [0.09, 0.13], [0.05, 0.19], [0.02, 0.21]], 12, 'metal', W(tint)); glow(m, 40, () => m.lathe(0, 0.165, 0, [[0.09, 0.12], [0.335, 0]], 12, 'metal', W('#f0dcae'))); if (up > 0.42) { m.rod([0, 0.36, 0], [0, up, 0], 0.014, 0.014, 5, 'metal', B); m.lathe(0, up - 0.05, 0, [[0.03, 0], [0.085, 0.05]], 8, 'metal', B); }
}
/** A lantern on the wall out of doors, his block in its middle; the wall is at z = -back. */
function porchLamp(m, back) { const I = W('#2f3438'), n = 6; glow(m, 140, () => m.lathe(0, 0, 0, [[0.12, -0.14], [0.142, 0.02], [0.125, 0.14]], n, 'plaster', { tint: '#ffc25e', smooth: false })); m.lathe(0, -0.21, 0, [[0.03, 0], [0.15, 0.04], [0.155, 0.075]], n, 'metal', I); m.lathe(0, 0.13, 0, [[0.19, 0], [0.17, 0.03], [0.05, 0.14], [0.02, 0.2]], n, 'metal', I); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + PI / 6; m.rod([cos(a) * 0.145, -0.15, sin(a) * 0.145], [cos(a) * 0.15, 0.14, sin(a) * 0.15], 0.009, 0.009, 3, 'metal', I); } m.rod([0, 0.32, 0], [0, 0.4, 0], 0.012, 0.012, 4, 'metal', I); m.rod([0, 0.4, 0.02], [0, 0.4, -back], 0.016, 0.016, 5, 'metal', I); m.rod([0, 0.36, -0.03], [0, 0.12, -back], 0.012, 0.012, 4, 'metal', I); }

// ---- what hangs on their walls (its foot at 0, its back at z 0)
export const HANG = {
  /** Two snowshoes, crossed. */
  snowshoes: { w: 0.95, y: 1.3, h: 1.0, d: 0.06, draw(m, v) { for (const s of [-1, 1]) { m.push(0, 0.46, 0.022 + (s > 0 ? 0.03 : 0), 0, 0, s * 0.42); const E = [[0, -0.52], [0.045, -0.3], [0.13, -0.05], [0.16, 0.18], [0.12, 0.36], [0, 0.46]], P = [...E, ...E.slice(1, -1).reverse().map(([x, y]) => [-x, y])]; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; m.rod([a[0], a[1], 0], [b[0], b[1], 0], 0.019, 0.019, 5, 'wood', W('#a98f68')); } for (const [y, w] of [[-0.1, 0.11], [0.2, 0.155]]) m.box(-w, y - 0.018, -0.008, w, y + 0.018, 0.012, 'wood', W('#8a7050')); const net = (a, b) => m.rod([a[0], a[1], 0], [b[0], b[1], 0], 0.006, 0.006, 3, 'cloth', W('#e6d3a4')), half = (y) => (y < 0.18 ? lerp(0.05, 0.155, (y + 0.3) / 0.48) : lerp(0.155, 0.04, (y - 0.18) / 0.27)); for (let y = -0.27; y < 0.36; y += 0.09) { net([-half(y), y], [half(y + 0.09), y + 0.09]); net([half(y), y], [-half(y + 0.09), y + 0.09]); } m.pop(); } } },
  /** A pick, a shovel and a coil of rope: a miner's. */
  tools: { w: 1.15, y: 1.0, h: 1.2, d: 0.12, draw(m) { m.box(-0.55, 1.05, 0, 0.55, 1.15, 0.03, 'wood', W('#6b5a49')); for (const x of [-0.4, -0.05, 0.36]) m.rod([x, 1.1, 0.02], [x, 1.13, 0.1], 0.012, 0.012, 4, 'metal', W(IRON)); m.rod([-0.4, 1.16, 0.06], [-0.36, 0.2, 0.05], 0.018, 0.022, 5, 'wood', W('#b98d5c')); for (const s of [-1, 1]) m.rod([-0.4, 1.12, 0.06], [-0.4 + s * 0.3, 1.0, 0.06], 0.026, 0.008, 5, 'metal', W('#5d636a')); m.rod([-0.05, 1.1, 0.05], [-0.03, 0.36, 0.05], 0.017, 0.017, 5, 'wood', W('#a87e50')); m.quad([-0.14, 0.1, 0.05], [0.08, 0.1, 0.05], [0.07, 0.4, 0.06], [-0.13, 0.4, 0.06], 'metal', W('#70767c', { edge: true })); for (let k = 0; k < 3; k++) for (let i = 0; i < 9; i++) { const P = (j) => { const a = (j / 9) * TAU; return [0.36 + sin(a) * (0.13 + 0.012 * k), 0.93 - 0.17 + cos(a) * (0.17 + 0.012 * k), 0.035 + 0.02 * k]; }; m.rod(P(i), P(i + 1), 0.012, 0.012, 3, 'cloth', W(dim('#c9ad78', 0.9 + 0.08 * k))); } } },
  /** A line with the wash on it. */
  wash: { w: 1.5, y: 1.35, h: 0.95, d: 0.1, draw(m, v) { for (const x of [-0.74, 0.74]) m.lathe(x, 0.86, 0.06, [[0.012, 0], [0.02, 0.02], [0.012, 0.04]], 5, 'metal', W(IRON)); line(m, [-0.74, 0.88, 0.07], [0.74, 0.88, 0.07], 0.006, { n: 6, sag: 0.05, L: 'cloth', tint: '#d9c69a' }); const y = (x) => 0.83 + 0.05 * (x / 0.74) ** 2, z = 0.075, S = (x, w, h, t) => m.sheet([x - w / 2, y(x) - h, z], [x + w / 2, y(x) - h, z], [x + w / 2, y(x), z], [x - w / 2, y(x), z], 'cloth', W(t)); for (const [x, t] of [[-0.6, '#d9a24e'], [-0.47, '#d9a24e'], [0.52, '#6f8f98'], [0.64, '#6f8f98']]) { S(x, 0.075, 0.24, t); m.sheet([x - 0.037, y(x) - 0.3, z], [x + 0.11, y(x) - 0.3, z], [x + 0.09, y(x) - 0.235, z], [x - 0.037, y(x) - 0.235, z], 'cloth', W(dim(t, 0.86))); } S(-0.08, 0.4, 0.42, '#efe6d0'); for (const s of [-1, 1]) { S(-0.08 + s * 0.27, 0.15, 0.36, '#e6dcc4'); m.sheet([-0.08 + s * 0.11 - 0.08, y(0) - 0.8, z], [-0.08 + s * 0.11 + 0.08, y(0) - 0.8, z], [-0.08 + s * 0.1 + 0.095, y(0) - 0.41, z], [-0.08 + s * 0.1 - 0.095, y(0) - 0.41, z], 'cloth', W('#e9dfc8')); } for (let i = 0; i < 3; i++) m.box(-0.09, y(0) - 0.1 - i * 0.1, z, -0.07, y(0) - 0.08 - i * 0.1, z + 0.006, 'wood', W('#5f4f42')); } },
  /** A rack with plates and cups. */
  plates: { w: 1.1, y: 1.42, h: 0.75, d: 0.14, draw(m, v) { const t = ['#5f8088', '#8a7258', '#7f9474'][v % 3]; m.box(-0.55, 0, 0, 0.55, 0.72, 0.012, 'bead', W(dim(t, 1.05))); for (const s of [-1, 1]) m.box(s * 0.55 - 0.018, -0.03, 0, s * 0.55 + 0.018, 0.75, 0.13, 'wood', W(t)); for (const y of [0.0, 0.36]) { m.box(-0.55, y, 0, 0.55, y + 0.022, 0.13, 'wood', W(dim(t, 1.15))); m.box(-0.55, y + 0.085, 0.108, 0.55, y + 0.1, 0.122, 'wood', W(dim(t, 1.15))); } m.box(-0.59, 0.74, 0, 0.59, 0.775, 0.15, 'wood', W(dim(t, 1.15))); for (let k = 0; k < 2; k++) for (let i = 0; i < 4; i++) { const x = -0.4 + i * 0.266, y = 0.155 + k * 0.36, c = ['#efe6d0', '#8fb0b8', '#e6c98a', '#efe6d0'][(i + k + v) % 4]; m.push(x, y, 0.05, 0, PI / 2 - 0.16); m.lathe(0, 0, 0, [[0.05, 0.03], [0.085, 0.012], [0.125, 0.026]].reverse(), 12, 'plaster', W(c, { smooth: false })); m.disc(0, 0.012, 0, 0.085, 12, 'plaster', { tint: dim(c, 1.06) }); m.pop(); } for (let i = 0; i < 4; i++) { const x = -0.4 + i * 0.266; m.rod([x, -0.0, 0.07], [x, -0.03, 0.07], 0.006, 0.006, 3, 'metal', W(BRASS)); m.lathe(x, -0.11, 0.07, [[0.03, 0], [0.042, 0.035], [0.042, 0.08]], 8, 'plaster', W(['#8fb0b8', '#efe6d0'][i % 2])); } } },
  /** A sampler: the alphabet in thread, a house and two trees, framed. */
  sampler: { w: 0.62, y: 1.5, h: 0.5, d: 0.03, draw(m) { m.box(-0.31, 0, 0, 0.31, 0.5, 0.022, 'wood', W('#6f5a48')); m.quad([-0.275, 0.035, 0.024], [0.275, 0.035, 0.024], [0.275, 0.465, 0.024], [-0.275, 0.465, 0.024], 'cloth', W('#efe4c6')); const Q = (x0, y0, x1, y1, t) => m.quad([x0, y0, 0.026], [x1, y0, 0.026], [x1, y1, 0.026], [x0, y1, 0.026], 'cloth', W(t)); for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const x = -0.235 + i * 0.054, y = 0.395 - r * 0.062; Q(x, y, x + 0.01, y + 0.036, ['#3f6f78', '#8a5a3a', '#5f7a4c'][r]); if ((i * 7 + r) % 3) Q(x + 0.01, y + 0.026, x + 0.03, y + 0.036, ['#3f6f78', '#8a5a3a', '#5f7a4c'][r]); if ((i + r) % 2) Q(x + 0.02, y, x + 0.03, y + 0.036, ['#3f6f78', '#8a5a3a', '#5f7a4c'][r]); } Q(-0.08, 0.07, 0.08, 0.16, '#c99a4c'); m.tri([-0.1, 0.16, 0.026], [0.1, 0.16, 0.026], [0, 0.225, 0.026], 'cloth', W('#5f4f42')); Q(-0.015, 0.07, 0.015, 0.12, '#3f6f78'); for (const x of [-0.18, 0.18]) { m.tri([x - 0.045, 0.09, 0.026], [x + 0.045, 0.09, 0.026], [x, 0.21, 0.026], 'cloth', W('#5f7a4c')); Q(x - 0.008, 0.07, x + 0.008, 0.09, '#5f4f42'); } } },
  /** A looking glass over a small shelf with a brush and a bowl. */
  glass: { w: 0.62, y: 1.18, h: 0.95, d: 0.2, draw(m) { m.box(-0.31, 0, 0, 0.31, 0.03, 0.2, 'wood', W('#7f6a54')); for (const s of [-1, 1]) m.box(s * 0.24 - 0.012, -0.12, 0, s * 0.24 + 0.012, 0, 0.12, 'wood', W('#6f5a48')); m.lathe(-0.1, 0.03, 0.1, [[0.05, 0], [0.11, 0.05], [0.12, 0.075]], 10, 'plaster', W('#f0ead8')); m.disc(-0.1, 0.09, 0.1, 0.1, 10, 'plaster', { tint: '#cfdcd8' }); m.lathe(0.17, 0.03, 0.09, [[0.03, 0], [0.036, 0.05], [0.036, 0.08]], 7, 'plaster', W('#8fb0b8')); m.rod([0.17, 0.08, 0.09], [0.21, 0.2, 0.08], 0.008, 0.012, 4, 'wood', W('#c79a62')); drawPiece((m.push(0, 0.28, 0.025, 0, 0, 0, 0.8), m), { kind: 'mirror' }); m.pop(); } },
  /** Small things kept: a horseshoe, open side up. */
  shoe: { w: 0.24, y: 1.75, h: 0.24, d: 0.03, draw(m) { const P = (i) => { const a = PI * 0.82 + (i / 8) * PI * 1.36; return [cos(a) * 0.085, 0.11 + sin(a) * 0.1, 0.016]; }; for (let i = 0; i < 8; i++) m.rod(P(i), P(i + 1), 0.016, 0.016, 4, 'metal', W('#7d858c')); } },
  /** A calendar, a bill and a letter on nails. */
  papers: { w: 0.85, y: 1.4, h: 0.8, d: 0.02, draw(m, v) { const o = ['notices', 'timetable', 'notices'][v % 3]; pic(m, o, -0.14, 0.42, 0.01, 0.5, 0.5, { edge: true }); m.push(0.28, 0.5, 0.012, 0, 0, 0.05); m.quad([-0.1, -0.14, 0], [0.1, -0.14, 0], [0.1, 0.14, 0], [-0.1, 0.14, 0], 'plaster', W('#efe4c6', { edge: true })); for (let i = 0; i < 5; i++) m.quad([-0.075, 0.08 - i * 0.045, 0.002], [0.075 - 0.05 * some(i, v), 0.08 - i * 0.045, 0.002], [0.075 - 0.05 * some(i, v), 0.092 - i * 0.045, 0.002], [-0.075, 0.092 - i * 0.045, 0.002], 'plaster', W('#6b5a48')); m.pop(); } },
  /** The map of the land, framed. */
  map: { w: 1.3, y: 1.35, h: 1.0, d: 0.03, draw(m) { m.box(-0.65, 0, 0, 0.65, 1.0, 0.02, 'wood', W('#5f4f42')); pic(m, 'map', 0, 0.5, 0.023, 1.22, 0.92); } },
  books: { w: 1.1, y: 1.4, h: 0.72, d: 0.2, draw(m, v) { const t = '#6f5a48'; m.box(-0.55, 0, 0, 0.55, 0.72, 0.02, 'wood', W(dim(t, 0.8))); for (const s of [-1, 1]) m.box(s * 0.55 - 0.02, 0, 0, s * 0.55 + 0.02, 0.72, 0.2, 'wood', W(t)); for (const y of [0, 0.35, 0.7]) m.box(-0.57, y - 0.012, 0, 0.57, y + 0.012, 0.21, 'wood', W(dim(t, 1.15))); m.quad([-0.53, 0.012, 0.15], [0.53, 0.012, 0.15], [0.53, 0.33, 0.15], [-0.53, 0.33, 0.15], 'books', { sub: [0.05, 0.02, 1.0, 0.49] }); m.quad([-0.53, 0.362, 0.15], [0.53, 0.362, 0.15], [0.53, 0.68, 0.15], [-0.53, 0.68, 0.15], 'books', { sub: [0.0, 0.52, 0.95, 0.99] }); } },
  wanted: { w: 0.5, y: 1.4, h: 0.62, d: 0.01, draw(m) { pic(m, 'wanted', 0, 0.31, 0.008, 0.46, 0.58, { edge: true }); } },
  tins: { w: 1.5, y: 1.3, h: 0.95, d: 0.24, draw(m, v) { const t = '#7f6a54'; for (const [k, y] of [0, 0.46].entries()) { m.box(-0.75, y, 0, 0.75, y + 0.028, 0.24, 'wood', W(t)); for (const s of [-1, 0, 1]) m.box(s * 0.62 - 0.014, y - 0.14, 0, s * 0.62 + 0.014, y, 0.16, 'wood', W(dim(t, 0.82))); const c = cut('tins'), n = 8; for (let i = 0; i < n; i++) { const x = -0.66 + i * 0.187, j = (i * 5 + k * 3 + v) % 11, u0 = c.sub[0] + j / 11.4, h = [0.2, 0.26, 0.23, 0.2, 0.22][(i + k) % 5]; m.box(x - 0.062, y + 0.028, 0.05, x + 0.062, y + 0.028 + h, 0.17, 'metal', W(['#7f9474', '#c79a50', '#5f8088', '#c9b48a'][(i + k) % 4], { faces: 'ewu' })); m.quad([x - 0.062, y + 0.028, 0.171], [x + 0.062, y + 0.028, 0.171], [x + 0.062, y + 0.028 + h, 0.171], [x - 0.062, y + 0.028 + h, 0.171], c.L, { sub: [u0 + 0.008, c.sub[1] + 0.012, u0 + 0.078, c.sub[1] + 0.13] }); } } } },
};
for (const k of ['picture', 'shelf', 'pans', 'pegs', 'deer']) { const S = SIZES[k]; HANG[k] = { w: S.w, y: k === 'deer' ? 1.55 : S.wall, h: S.h, d: S.d, draw(m, v) { m.push(0, 0, S.d / 2 + 0.004); drawPiece(m, { kind: k, v }); m.pop(); } }; }

/** The free stretches of wall in a room, longest first: where neither a hole nor anything tall stands. */
function free(p, r, faces, tall) {
  const out = []; for (const f of faces) { if (f.done || f.v0 > r.y + 0.1 || f.v1 < r.y + 2) continue; let list = [[f.u0 + 0.12, f.u1 - 0.12]];
    for (const h of f.w.holes) if (h.y0 < r.y + 2.3 && h.y1 > r.y + 1) list = list.flatMap(([a, b]) => { const c = h.at - h.w / 2 - 0.27, e = h.at + h.w / 2 + 0.27; return e <= a || c >= b ? [[a, b]] : [[a, c], [e, b]]; });
    for (const [x0, z0, x1, z1] of tall) { const n0 = f.X ? z0 : x0, n1 = f.X ? z1 : x1, near = f.s > 0 ? n0 - f.q : f.q - n1; if (near > 0.5 || (f.s > 0 ? n1 < f.q : n0 > f.q)) continue; const c = (f.X ? x0 : z0) - 0.08, e = (f.X ? x1 : z1) + 0.08; list = list.flatMap(([a, b]) => (e <= a || c >= b ? [[a, b]] : [[a, c], [e, b]])); }
    for (const [a, b] of list) if (b - a > 0.3) out.push({ f, a, b }); }
  return out.sort((a, b) => b.b - b.a - (a.b - a.a));
}
/** Hangs the pieces of a list one after the other on the free stretches: each where it fits, with air round it. */
function dressWalls(m, r, spans, list, seed, own = {}) {
  const kind = (k) => own[k] ?? HANG[k];
  const S = spans.map((q) => ({ ...q, at: q.a, n: 0 })), put = []; list.forEach((name, i) => { const [k, v] = Array.isArray(name) ? name : [name, i + seed], H = kind(k); const q = S.filter((e) => e.b - e.at >= H.w + (e.n ? 0.22 : 0.04)).sort((a, b) => a.n - b.n || b.b - b.at - (a.b - a.at))[0]; if (!q) return; const left = q.at + (q.n ? 0.22 : 0); put.push({ q, k, v, u: left, w: H.w }); q.at = left + H.w; q.n += 1; });
  for (const q of new Set(put.map((e) => e.q))) { const L = put.filter((e) => e.q === q), spare = max(0, q.b - q.at), g = spare / (L.length + 1); L.forEach((e, i) => { const H = kind(e.k), c = e.u + H.w / 2 + g * (i + 1); on(m, q.f, (at) => { m.push(at(c), r.y + H.y, LIFT + 0.002); H.draw(m, e.v); m.pop(); }); }); }
}

/** Light laid by rule: the lamps, a little sky, and the corners of the room darker, in steps as everywhere (the material does that). */
function lit(T3, m, lamps, rooms) {
  const L = still(m, [[-999, -999, 999, 999, -999, 999, SKY]], lamps); for (let i = 0; i < m.verts; i++) { const x = m.pos[i * 3], y = m.pos[i * 3 + 1], z = m.pos[i * 3 + 2]; let r = null; for (const q of rooms) if (x > q.rect[0] - 0.05 && x < q.rect[2] + 0.05 && z > q.rect[1] - 0.05 && z < q.rect[3] + 0.05 && y > q.y - 0.05 && y < q.top + 0.1) r = q; if (!r) { L[i * 3] = 200; continue; }
    const dx = min(x - r.rect[0], r.rect[2] - x), dz = min(z - r.rect[1], r.rect[3] - z), c = 0.34 * max(0, 1 - hypot(max(0, dx), max(0, dz)) / 0.8) + 0.22 * max(0, 1 - (r.top - y) / 0.45) + 0.16 * max(0, 1 - (y - r.y) / 0.3); L[i * 3 + 2] = 255 * (1 - min(0.55, c)); }
  const k = m.pack(L), G = new T3.BufferGeometry(), a = (n, arr, c, norm) => G.setAttribute(n, new T3.BufferAttribute(arr, c, norm)); a('position', k.position, 3); a('normal', k.normal, 4, true); a('uv', k.uv, 2); a('paint', k.paint, 4); a('edge', k.edge, 4); a('still', k.light, 4); G.setIndex(new T3.BufferAttribute(k.index, 1)); G.computeBoundingSphere(); G.computeBoundingBox(); return G;
}

/** One house's rooms as two meshes: the walls with what is built in, and what hangs and stands. */
export function dress(p, K0, seed = 0) {
  const walls = new Mesh(), more = new Mesh(); walls.k = seed * 13; more.k = seed * 29; const rooms = [...(K0.as ?? p.rooms), ...(K0.extra ?? [])].map((r) => ({ ...inner(p, r), K: K0.rooms?.[r.name] ?? K0 })).filter((r) => r.K && r.K.wall), roomAt = (x, y, z) => { let b = null; for (const r of rooms) if (x > r.rect[0] - 0.02 && x < r.rect[2] + 0.02 && z > r.rect[1] - 0.02 && z < r.rect[3] + 0.02 && y > r.y - 0.1 && y < r.top + 0.05 && (!b || r.y > b.y || (r.y === b.y && r.rect[2] - r.rect[0] < b.rect[2] - b.rect[0]))) b = r; return b; };
  const faces = stretches(p); for (const f of faces) { const u = (f.u0 + f.u1) / 2, q = f.q + f.s * 0.15; f.r = f.X ? roomAt(u, f.v0 + 0.1, q) : roomAt(q, f.v0 + 0.1, u); } const stoves = p.boxes.filter((b) => b[6] === 'iron' && abs(b[3] - b[0] - 0.72) < 0.02 && abs(b[4] - b[1] - 0.86) < 0.02).map((b) => ({ x: (b[0] + b[3]) / 2, z: (b[2] + b[5]) / 2, y: b[1] }));
  faces.forEach((f, i) => { if (!f.r) return; paper(walls, f, f.r, f.r.K); if (f.r.K.patch) patches(walls, f, seed * 7 + i); });
  for (const w of p.walls) for (const h of w.holes) for (const s of [-1, 1]) { const q = w.c + s * (w.w / 2 + 0.2), r = w.axis === 'x' ? roomAt(h.at, h.y0 + 0.1, q) : roomAt(q, h.y0 + 0.1, h.at); if (r) opening(walls, w, s, h, r, r.K); }
  for (const r of rooms) { const pipes = stoves.filter((q) => abs(q.y - r.y) < 0.1); if (r.K.ceiling) ceiling(walls, r, r.K.ceiling, r.K.hole); if (r.K.beam) beams(walls, r, r.K, pipes); }
  stoves.forEach((q, i) => { const r = roomAt(q.x, q.y + 0.1, q.z); more.push(q.x, q.y, q.z); stove(more, (r?.top ?? q.y + 2.6) - q.y, seed + i); more.pop(); });
  p.beds.forEach((b, i) => { const r = roomAt(b.x, b.y + 0.1, b.z); if (!r) return; more.push(b.x, b.y, b.z, { n: 0, s: PI, w: PI / 2, e: -PI / 2 }[b.head]); bed(more, b.wide, seed + i, r.K); more.pop(); });
  const out = new Mesh(); for (const l of p.hangs) { const r = roomAt(l.x, l.y, l.z); if (r) { more.push(l.x, l.y, l.z); lamp(more, r.top - l.y, r.K.shade); more.pop(); } else { let best = null; for (const w of p.walls) { const X = w.axis === 'x', u = X ? l.x : l.z, d = (X ? l.z : l.x) - w.c; if (u < w.a0 || u > w.a1 || l.y < w.y0 || l.y > w.y1) continue; const g = abs(d) - w.w / 2; if (g > 0 && g < 0.6 && (!best || g < best.g)) best = { g, turn: X ? (d > 0 ? 0 : PI) : d > 0 ? PI / 2 : -PI / 2 }; } if (best) { out.push(l.x, l.y, l.z, best.turn); porchLamp(out, best.g); out.pop(); } } }
  const tall = [...stoves.map((q) => [q.x - 0.45, q.z - 0.4, q.x + 0.45, q.z + 0.4]), ...p.boxes.filter((b) => b.by !== 'wall' && b.by !== 'slab' && rooms.some((r) => b[1] < r.y + 1.3 && b[4] > r.y + 1.3 && b[4] - b[1] > 0.5 && b[0] < r.rect[2] && b[3] > r.rect[0] && b[2] < r.rect[3] && b[5] > r.rect[1])).map((b) => [b[0], b[2], b[3], b[5]]), ...(K0.keep ?? [])];
  for (const r of rooms) { const F = faces.filter((f) => f.r === r); if (r.K.hang) dressWalls(more, r, free(p, r, F, tall), r.K.hang, seed, r.K.own); }
  K0.more?.({ m: more, walls, p, rooms, faces, on, pic, W, seed });
  const lamps = p.lamps.map((l) => (l.kind === 'fire' ? [l.x, l.y + 0.3, l.z, 0.55, 4.5] : [l.x, l.y - 0.1, l.z, 0.85, 6.5]));
  return { walls, more, out, lamps, rooms };
}

export function makeRooms({ paint, plans, looks = LOOKS, name: called = 'alpine:rooms' }) {
  return { build(level) {
    const list = (level.view.houses ?? []).filter((h) => looks[h.plan] && plans[h.plan]); if (!list.length) return null; const group = new T.Group(), sets = [], parts = []; group.name = called; let triangles = 0;
    for (const [i, h] of list.entries()) {
      const p = plans[h.plan], K = looks[h.plan], root = new T.Group(), d = dress(p, Array.isArray(K) ? K[list.slice(0, i).filter((q) => q.plan === h.plan).length % K.length] : K, i + 1), set = { root, ways: [], own: [] }; root.position.set(h.at[0], h.y ?? 0, h.at[1]); root.rotation.y = ((h.deg ?? 0) * PI) / 180; root.updateMatrixWorld(true); group.add(root);
      for (const [name, far] of [['walls', SEE.walls], ['more', SEE.more], ['out', 40]]) { const m = d[name]; if (!m.idx.length) continue; const g = lit(T, m, name === 'out' ? [] : d.lamps, name === 'out' ? [] : d.rooms), o = new T.Mesh(g, paint); o.name = `rooms:${h.id}:${name}`; o.receiveShadow = true; o.visible = false; root.add(o); set.ways.push([o, far]); set.own.push(g); parts.push({ mesh: o }); triangles += g.index.count / 3; }
      const B = new T.Box3().setFromObject(root); set.box = B; sets.push(set);
    }
    return { group, parts, triangles, update(eye) { for (const s of sets) { const b = s.box, d = hypot(max(b.min.x - eye.x, 0, eye.x - b.max.x), 1.6 * max(b.min.y - eye.y, 0, eye.y - b.max.y), max(b.min.z - eye.z, 0, eye.z - b.max.z)); for (const [o, far] of s.ways) o.visible = d < far; } }, dispose() { for (const s of sets) for (const g of s.own) g.dispose(); group.clear(); group.removeFromParent(); } };
  } };
}
