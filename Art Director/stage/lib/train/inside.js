// What every room on wheels shares: the shell of a car at Wade, GD's sizes of 2026-12-26 (5 m wide, 2.8 m high inside, a raised strip
// along the roof with little windows in its sides), its panelling, windows with blinds and curtains, racks, and the small things
// people carry. All in the houses' paint (stage\lib\houses).   Virgil, AD, 2026-12-26.
//
// A car's own metres: x across (east is +), y up from the ground, z along, its front at -z. Every piece that stands against a wall is
// drawn in the wall's own frame: x along it, z into the room, y from the ground.
import { Mesh, hex, dim, mix, turn } from './parts.js';
import { drawPiece, lampBody, doorLeaf } from '../houses/furniture.js';
import { SIZES } from '../houses/sizes.js';
import { cut } from '../houses/layers.js';
export { Mesh, hex, dim, mix, turn, drawPiece, lampBody, SIZES, cut };

export const F = 1.2, H = 2.5, WALL = 0.14, IN = H - WALL, TOP = 4.0, ROOF = 4.15, CL = 1.1, CH = 4.47, PORCH = 0.8, DOOR = { w: 1.2, h: 2.15 };
export const T = { walnut: '#6a452e', dark: '#7a553a', oak: '#b08250', pine: '#cda672', cream: '#eadcb9', linen: '#efe6d0', iron: '#4a484d', brass: '#d0a552', steel: '#8f9498', leather: '#7d5a40', glass: '#c4d6cc', teal: '#4f7a80', ochre: '#c0995a', sage: '#7f9474' };
const FACE = { s: 0, e: Math.PI / 2, n: Math.PI, w: -Math.PI / 2 };
/** Numbers that are the same every time, one row for each car. */
export const row = (seed) => { let i = seed * 101; return (n = 1) => { i += 1; const v = Math.sin(i * 91.713 + 17.1) * 43758.5453; return (v - Math.floor(v)) * n; }; };

/** A car being furnished: its mesh, and the boxes and lamps its still light is worked out from. */
export class Car {
  constructor(name, len) { this.name = name; this.len = len; this.h = len / 2; this.z0 = -len / 2 + PORCH + WALL; this.z1 = len / 2 - PORCH - WALL; this.m = new Mesh(); this.hard = []; this.soft = []; this.lamps = []; this.r = row(name.length * 7 + len); }
  /** What the light is worked out from: whole walls first, furniture after. */
  get plan() { return { boxes: [...this.hard, ...this.soft], look: { hard: this.hard.length }, size: [2 * H + 0.4, 5.2, this.len], lamps: this.lamps, things: [], rooms: [{ rect: [-H, -this.h, H, this.h], y: F, h: 3.4, floor: 0 }] }; }
  wall(...b) { this.hard.push(b); return this; }
  /** A piece of furniture of the houses, its foot at (x, z), its front towards `face`. */
  put(kind, x, z, face = 's', o = {}, y = F) { const m = this.m, s = SIZES[kind], a = typeof face === 'number' ? face : FACE[face]; m.push(x, y, z, a, 0, 0, o.s ?? 1); drawPiece(m, { kind, ...o }); m.pop(); if (s && !s.soft) { const k = o.s ?? 1, w = ((o.w ?? s.w) * k) / 2, d = ((o.d ?? s.d) * k) / 2, side = Math.abs(Math.sin(a)) > 0.7, [p, q] = side ? [d, w] : [w, d]; this.soft.push([x - p, y, z - q, x + p, y + s.h * k, z + q]); } return this; }
  /** Draws in a frame of its own: at (x, z), looking towards `face`. */
  at(x, z, face, draw, y = 0) { this.m.push(x, y, z, typeof face === 'number' ? face : FACE[face]); draw(this.m); this.m.pop(); return this; }
  /** The same against a side wall: s -1 west, 1 east; its frame's z runs into the room. */
  side(s, z, draw) { return this.at(s * IN, z, s < 0 ? 'e' : 'w', draw); }
  lamp(x, y, z, hang) { this.lamps.push({ x, y, z, kind: 'lamp', power: 0.42 }); // by day the windows do the work
     this.m.push(x, y, z); lampBody(this.m, hang); this.m.pop(); return this; }
}

/** The shell. bays: how many along each side; win(s, i): { w, y0, y1 } or null for a blank bay; look: the colours of the room. */
export function shell(c, { bays = 9, win = () => ({ w: 1.05, y0: 2.12, y1: 3.02 }), look, strip = true, drape = 'tied', ends = true }) {
  const m = c.m, h = c.h, za = -h + PORCH, zb = h - PORCH, L = (c.z1 - c.z0) / bays, mid = (i) => c.z0 + (i + 0.5) * L, K = look;
  // the floor and what is under it
  m.box(-H, F - 0.12, -h, H, F, h, 'plank', { tint: K.floor ?? '#c9b08a', grain: 'z', split: 1.1, faces: 'u', edge: false }); m.box(-H, F - 0.3, -h, H, F - 0.005, h, 'wood', { tint: '#5a3f2c', faces: 'nsewd' }); c.wall(-H, 0.85, -h, H, F, h);
  const body = (x0, y0, z0, x1, y1, z1, o = {}) => { m.box(x0, y0, z0, x1, y1, z1, 'bead', { tint: K.out ?? '#7b7466', world: true, edge: false, split: 1.3, ...o }); c.wall(x0, y0, z0, x1, y1, z1); };
  for (const s of [-1, 1]) {
    const xa = s < 0 ? -H : IN, xb = xa + WALL;
    for (let i = 0; i < bays; i++) { const z = mid(i), w = win(s, i), e0 = i ? z - L / 2 : za, e1 = i < bays - 1 ? z + L / 2 : zb;
      if (!w) { body(xa, F, e0, xb, TOP, e1); } else { body(xa, F, e0, xb, w.y0, e1); body(xa, w.y1, e0, xb, TOP, e1); body(xa, w.y0, e0, xb, w.y1, z - w.w / 2); body(xa, w.y0, z + w.w / 2, xb, w.y1, e1); }
      c.side(s, z, () => bay(m, L, w, K, c.r, drape, s * i + 40)); }
  }
  // the ends: a wall with a door in it
  for (const e of [-1, 1]) { const zw = e < 0 ? za : zb - WALL, d = DOOR.w / 2, lint = F + DOOR.h; body(-H, F, zw, -d, TOP, zw + WALL); body(d, F, zw, H, TOP, zw + WALL); body(-d, lint, zw, d, TOP, zw + WALL);
    if (ends) c.at(0, e < 0 ? c.z0 : c.z1, e < 0 ? 's' : 'n', () => { for (const s of [-1, 1]) { const a = d + 0.1, b = IN, x0 = s < 0 ? -b : a, x1 = s < 0 ? -a : b; panels(m, x0, x1, F + 0.18, 2.1, K, 1); board(m, x0, F, x1, F + 0.16, 0.035, K.trim); board(m, x0, 2.1, x1, 2.17, 0.05, K.trim); field(m, x0, x1, 2.2, 3.68, K, 1); board(m, x0, 3.68, x1, 3.76, 0.06, K.trim); board(m, x0, 3.76, x1, TOP, 0.035, K.cream); m.box(s * (d + 0.05) - 0.06, F, 0, s * (d + 0.05) + 0.06, lint + 0.06, 0.06, 'wood', { tint: K.trim, grain: 'y' }); }
      board(m, -d - 0.14, lint, d + 0.14, lint + 0.13, 0.08, K.trim); board(m, -d - 0.1, lint + 0.13, d + 0.1, TOP, 0.03, K.cream);
      m.push(-d + 0.01, F, -WALL / 2, 0); doorLeaf(m, K.door ?? 'glazed', DOOR.w - 0.02, DOOR.h - 0.01, { tint: K.leaf ?? K.trim }); m.pop(); }); }
  // the ceiling, low along the sides and high in the middle
  const E = strip ? CL : 0, B = 'bead', rib = K.rib ?? K.trim;
  for (const s of [-1, 1]) { const x0 = s < 0 ? -IN : E, x1 = s < 0 ? -E : IN; for (let i = 0; i < bays; i++) { const z = c.z0 + i * L; m.quad([x0, TOP, z], [x1, TOP, z], [x1, TOP, z + L], [x0, TOP, z + L], B, { tint: K.cream, turn: true, split: 0.9, uv: [x0, z] }); m.box(x0, TOP - 0.05, z - 0.035, x1, TOP, z + 0.035, 'wood', { tint: rib }); } m.box(s * (IN - 0.09), TOP - 0.12, c.z0, s * IN, TOP, c.z1, 'wood', { tint: K.trim }); c.wall(s < 0 ? -H - 0.08 : E, TOP, za, s < 0 ? -E : H + 0.08, ROOF, zb); m.box(s < 0 ? -H - 0.08 : E, TOP + 0.02, za, s < 0 ? -E : H + 0.08, ROOF, zb, 'metal', { tint: '#8d9088', faces: 'nsewu' }); }
  if (strip) {
    const w = 0.46 * L, y0 = 4.17, y1 = 4.4, t = 0.06;
    for (const s of [-1, 1]) { const xa = s < 0 ? -CL - t : CL, xb = xa + t, side = (a, b, p, q) => { m.box(xa, a, p, xb, b, q, 'wood', { tint: K.cream, faces: 'nsewud', edge: false }); c.wall(xa, a, p, xb, b, q); };
      side(TOP, y0, c.z0, c.z1); side(y1, CH + 0.05, c.z0, c.z1); m.box(s * CL - s * 0.03, TOP - 0.07, c.z0, s * CL + s * 0.02, TOP + 0.05, c.z1, 'wood', { tint: rib });
      for (let i = 0; i < bays; i++) { const z = mid(i), g = 0.09; side(y0, y1, z - L / 2, z - w); side(y0, y1, z + w, z + L / 2); side(y0, y1, z - g, z + g); for (const k of [-w, -g, g, w]) m.box(xa - 0.012, y0, z + k - 0.018, xb + 0.012, y1, z + k + 0.018, 'wood', { tint: rib }); } }
    for (let i = 0; i < bays; i++) { const z = c.z0 + i * L, P = [[-CL, CH - 0.05], [-0.6, CH], [0.6, CH], [CL, CH - 0.05]]; for (let k = 0; k < 3; k++) m.quad([P[k][0], P[k][1], z], [P[k + 1][0], P[k + 1][1], z], [P[k + 1][0], P[k + 1][1], z + L], [P[k][0], P[k][1], z + L], B, { tint: K.ceil ?? K.cream, turn: true, split: 0.9 }); m.box(-CL, CH - 0.09, z - 0.03, CL, CH, z + 0.03, 'wood', { tint: rib }); }
    m.box(-CL - 0.12, CH + 0.01, c.z0 - 0.05, CL + 0.12, 4.55, c.z1 + 0.05, 'metal', { tint: '#8d9088', faces: 'nsewu' }); c.wall(-CL - 0.12, CH, c.z0 - 0.05, CL + 0.12, 4.55, c.z1 + 0.05); for (const z of [c.z0, c.z1]) c.wall(-CL, TOP, z - 0.03, CL, CH, z + 0.03), m.box(-CL, TOP, z - 0.03, CL, CH, z + 0.03, 'wood', { tint: K.cream });
  }
  return { L, mid };
}
const board = (m, x0, y0, x1, y1, d, tint, L = 'wood') => m.box(x0, y0, 0, x1, y1, d, L, { tint, faces: 'nsewud' });
/** Raised panels in a row, their foot at y0. */
function panels(m, x0, x1, y0, y1, K, n) { m.quad([x0, y0, 0.012], [x1, y0, 0.012], [x1, y1, 0.012], [x0, y1, 0.012], 'wood', { tint: dim(K.wood, 0.9), split: 0.9 }); const w = (x1 - x0) / n; for (let i = 0; i < n; i++) m.quad([x0 + i * w + 0.035, y0 + 0.02, 0.02], [x0 + (i + 1) * w - 0.035, y0 + 0.02, 0.02], [x0 + (i + 1) * w - 0.035, y1 - 0.03, 0.02], [x0 + i * w + 0.035, y1 - 0.03, 0.02], 'panel', { sub: [0.08, 0.08, 0.92, 0.92], tint: K.wood, edge: true }); }
/** The wall over the panels: paper, or painted boards. */
function field(m, x0, x1, y0, y1, K) { m.quad([x0, y0, 0.01], [x1, y0, 0.01], [x1, y1, 0.01], [x0, y1, 0.01], K.paper ?? 'bead', { tint: K.field, uv: [x0, y0], split: 0.9 }); }
/** One bay of a side wall from the floor to the ceiling, with its window. */
function bay(m, L, w, K, r, drape, i) {
  const a = -L / 2, b = L / 2, sill = w ? w.y0 : 2.12; board(m, a, F, b, F + 0.15, 0.04, K.trim); board(m, a, F + 0.15, b, F + 0.18, 0.055, dim(K.trim, 1.15)); panels(m, a, b, F + 0.19, sill - 0.1, K, 2); board(m, a, sill - 0.1, b, sill - 0.03, 0.055, K.trim);
  board(m, a, 3.68, b, 3.76, 0.07, K.trim); board(m, a, 3.76, b, TOP - 0.1, 0.03, K.cream); m.box(a - 0.05, 2.02, 0, a + 0.05, 3.68, 0.035, 'wood', { tint: K.wood, grain: 'y' }); m.box(b - 0.05, 2.02, 0, b + 0.05, 3.68, 0.035, 'wood', { tint: K.wood, grain: 'y' });
  if (!w) { field(m, a, b, 2.09, 3.68, K); return; }
  const h = w.w / 2, f = 0.075, W0 = { tint: K.trim }; field(m, a, -h, 2.09, 3.68, K); field(m, h, b, 2.09, 3.68, K); field(m, -h, h, w.y1, 3.68, K);
  for (const s of [-1, 1]) m.box(s * h - (s < 0 ? f : 0), w.y0 - 0.02, -0.1, s * h + (s > 0 ? f : 0), w.y1 + f, 0.045, 'wood', { ...W0, grain: 'y' }); m.box(-h, w.y1, -0.1, h, w.y1 + f, 0.045, 'wood', W0); m.box(-h - 0.12, w.y0 - 0.05, -0.12, h + 0.12, w.y0, 0.09, 'wood', { tint: dim(K.trim, 1.2) }); // the frame
  const my = (w.y0 + w.y1) / 2; m.box(-h, my - 0.02, -0.075, h, my + 0.02, -0.04, 'wood', W0); for (const s of [-1, 1]) m.box(s * (h - 0.018) - 0.018, w.y0, -0.075, s * (h - 0.018) + 0.018, w.y1, -0.04, 'wood', W0); m.box(-h, w.y0, -0.075, h, w.y0 + 0.04, -0.04, 'wood', W0);
  const down = [0.12, 0.3, 0.12, 0.45, 0.2, 0.12, 0.62][Math.floor(r(7))] * (w.y1 - w.y0); m.quad([-h + 0.03, w.y1 - down, -0.02], [h - 0.03, w.y1 - down, -0.02], [h - 0.03, w.y1, -0.02], [-h + 0.03, w.y1, -0.02], 'cloth', { tint: K.blind ?? '#d9c79c' }); m.quad([h - 0.03, w.y1 - down, -0.024], [-h + 0.03, w.y1 - down, -0.024], [-h + 0.03, w.y1, -0.024], [h - 0.03, w.y1, -0.024], 'cloth', { tint: '#b9a67e' }); m.box(-h + 0.03, w.y1 - down - 0.02, -0.03, h - 0.03, w.y1 - down + 0.012, -0.01, 'wood', W0); m.rod([0, w.y1 - down, -0.015], [0, w.y1 - down - 0.1, -0.015], 0.006, 0.006, 4, 'metal', { tint: T.brass });
  if (drape && K.drape) { const y = w.y1 + 0.13; m.rod([-h - 0.16, y, 0.09], [h + 0.16, y, 0.09], 0.014, 0.014, 6, 'metal', { tint: T.brass }); for (const s of [-1, 1]) { m.lathe(s * (h + 0.18), y - 0.025, 0.09, [[0, 0], [0.028, 0.025], [0, 0.05]], 6, 'metal', { tint: T.brass }); curtain(m, s * (h + 0.13), s * (h - 0.16), y, w.y0 - 0.12, 0.09, K.drape, drape === 'tied' ? 0.42 : 1); } }
}
/** A hanging curtain from x0 (its fixed edge) to x1, in folds; tie: how wide it is where it is tied, 1 for not tied. */
export function curtain(m, x0, x1, y1, y0, z, tint, tie = 1, n = 5) {
  const yt = y0 + (y1 - y0) * 0.36, rows = tie < 1 ? [[y1, 1], [y0 + (y1 - y0) * 0.62, 0.72], [yt, tie], [y0 + (y1 - y0) * 0.16, 0.62], [y0, 0.72]] : [[y1, 1], [(y0 + y1) / 2, 1.0], [y0, 1.02]], P = (k, i) => { const [y, w] = rows[k]; return [x0 + (x1 - x0) * w * (i / (2 * n)), y, z + (i % 2 ? 0.035 : -0.012) * (k === 0 ? 0.7 : 1)]; };
  for (let k = 0; k < rows.length - 1; k++) for (let i = 0; i < 2 * n; i++) { const q = dim(tint, i % 2 ? 0.8 : 1.06), A = [P(k + 1, i), P(k + 1, i + 1), P(k, i + 1), P(k, i)]; if (x1 < x0) A.splice(0, 4, A[1], A[0], A[3], A[2]); m.quad(...A, 'cloth', { tint: q }); m.quad(A[1], A[0], A[3], A[2], 'cloth', { tint: dim(q, 0.82) }); }
  if (tie < 1) { const w = (x1 - x0) * tie; m.box(Math.min(x0, x0 + w) - 0.01, yt - 0.025, z - 0.03, Math.max(x0, x0 + w) + 0.01, yt + 0.025, z + 0.05, 'cloth', { tint: T.brass }); }
}

/** A brass rack for bags over the windows, in the wall's frame, from x0 to x1. */
export function rack(m, x0, x1, y = 3.3, d = 0.44) { const B = { tint: T.brass }, n = Math.max(1, Math.round((x1 - x0) / 1.1)); for (const z of [0.1, 0.21, 0.32, d]) m.rod([x0, y, z], [x1, y, z], z === d ? 0.015 : 0.009, z === d ? 0.015 : 0.009, 5, 'metal', B); m.rod([x0, y + 0.1, d], [x1, y + 0.1, d], 0.011, 0.011, 5, 'metal', B); for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n; m.box(x - 0.012, y - 0.2, 0.02, x + 0.012, y + 0.02, 0.045, 'metal', B); m.rod([x, y - 0.19, 0.04], [x, y - 0.01, d], 0.012, 0.012, 5, 'metal', B); m.rod([x, y, 0.03], [x, y, d], 0.01, 0.01, 4, 'metal', B); m.rod([x, y, d], [x, y + 0.13, d], 0.011, 0.011, 5, 'metal', B); } }

// ---- what people carry and leave: each stands on (0, 0, 0)
export const small = {
  bag: (m, v = 0) => { const t = ['#8a6a4a', '#6f8f98', '#b08a52', '#77805e'][v % 4], w = 0.26; m.cushion(-w, 0, -0.13, w, 0.3, 0.13, 0.07, v % 2 ? 'blanket' : 'cloth', { tint: v % 2 ? '#d8cdb4' : t, all: true }); m.box(-w * 0.8, 0.27, -0.03, w * 0.8, 0.32, 0.03, 'metal', { tint: T.brass }); for (const s of [-1, 1]) { m.rod([s * 0.1, 0.31, 0], [s * 0.07, 0.4, 0], 0.012, 0.012, 5, 'cloth', { tint: T.leather }); } m.rod([-0.07, 0.4, 0], [0.07, 0.4, 0], 0.014, 0.014, 5, 'cloth', { tint: T.leather }); },
  case: (m, v = 0) => { const t = [T.leather, '#9a7a50', '#5d5348'][v % 3]; m.box(-0.32, 0, -0.1, 0.32, 0.4, 0.1, 'cloth', { tint: t }); for (const x of [-0.18, 0.18]) m.box(x - 0.02, -0.002, -0.104, x + 0.02, 0.404, 0.104, 'cloth', { tint: dim(t, 0.65) }); for (const x of [-0.18, 0.18]) m.box(x - 0.025, 0.3, 0.1, x + 0.025, 0.34, 0.112, 'metal', { tint: T.brass }); for (const x of [-0.3, 0.3]) for (const y of [0.03, 0.37]) m.box(x - 0.03, y - 0.03, -0.103, x + 0.03, y + 0.03, 0.103, 'cloth', { tint: dim(t, 0.75) }); m.rod([-0.08, 0.43, 0], [0.08, 0.43, 0], 0.013, 0.013, 5, 'cloth', { tint: dim(t, 0.6) }); },
  hatbox: (m, v = 0) => { const t = ['#c9b68e', '#7f9a9c', '#b9a27a'][v % 3]; m.lathe(0, 0, 0, [[0.19, 0], [0.19, 0.22]], 12, 'cloth', { tint: t }); m.lathe(0, 0.2, 0, [[0.2, 0], [0.2, 0.06]], 12, 'cloth', { tint: dim(t, 0.85), cap: true }); m.box(-0.2, 0.258, -0.012, 0.2, 0.264, 0.012, 'cloth', { tint: T.leather }); },
  roll: (m, v = 0) => { m.rod([-0.32, 0.1, 0], [0.32, 0.1, 0], 0.1, 0.1, 9, 'blanket', { tint: ['#e6d8c0', '#b8c8c8', '#d8c090'][v % 3], caps: true, capTint: '#a08c68' }); for (const x of [-0.17, 0.17]) m.rod([x - 0.02, 0.1, 0], [x + 0.02, 0.1, 0], 0.107, 0.107, 9, 'cloth', { tint: T.leather }); },
  hat: (m, v = 0) => { const t = ['#5a4636', '#c9b48a', '#3a3836', '#8a6f4e'][v % 4]; m.lathe(0, 0, 0, [[0.19, 0.018], [0.12, 0.0], [0.105, 0.02], [0.095, 0.12], [0.06, 0.13], [0, 0.105]], 12, 'cloth', { tint: t }); m.lathe(0, 0.02, 0, [[0.107, 0], [0.103, 0.028]], 12, 'cloth', { tint: dim(t, 0.55) }); },
  basket: (m) => { m.lathe(0, 0, 0, [[0.14, 0], [0.19, 0.16]], 10, 'boards', { tint: '#d9bd84', smooth: false }); m.disc(0, 0.13, 0, 0.17, 10, 'cloth', { tint: '#e9dcc0' }); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI, b = ((i + 1) / 6) * Math.PI; m.rod([Math.cos(a) * 0.18, 0.15 + Math.sin(a) * 0.17, 0], [Math.cos(b) * 0.18, 0.15 + Math.sin(b) * 0.17, 0], 0.012, 0.012, 4, 'wood', { tint: '#b08e56' }); } m.cushion(-0.09, 0.12, -0.06, 0.1, 0.2, 0.05, 0.03, 'cloth', { tint: '#c98f4a' }); },
  paper: (m) => { m.quad([-0.17, 0.006, 0.13], [0.17, 0.006, 0.13], [0.17, 0.012, -0.13], [-0.17, 0.012, -0.13], 'news', { edge: true }); m.quad([-0.12, 0.016, 0.16], [0.2, 0.02, 0.08], [0.14, 0.018, -0.12], [-0.17, 0.016, -0.05], 'news', { edge: true }); },
  book: (m, v = 0) => { m.box(-0.08, 0, -0.11, 0.08, 0.035, 0.11, 'cloth', { tint: [T.teal, T.leather, '#6d6f45'][v % 3] }); m.box(-0.074, 0.004, -0.106, 0.082, 0.031, 0.114, 'cloth', { tint: '#e9dfc6', faces: 'se' }); },
  bottle: (m, v = 0, h = 0.29) => { const t = ['#6f4f2a', '#3f5c44', '#8a6a34', '#b9c4b0', '#4d4a34'][v % 5]; m.lathe(0, 0, 0, [[0.036, 0], [0.038, h * 0.52], [0.014, h * 0.72], [0.013, h * 0.94], [0.017, h * 0.95], [0.017, h]], 7, 'metal', { tint: t, cap: true }); if (v % 3 !== 2) m.lathe(0, h * 0.14, 0, [[0.0385, 0], [0.0395, h * 0.27]], 7, 'cloth', { tint: '#e4d5ae' }); },
  glass: (m, full = 1) => { m.lathe(0, 0, 0, [[0.026, 0], [0.033, 0.085]], 8, 'metal', { tint: '#c9d8d0' }); m.disc(0, full ? 0.05 : 0.084, 0, 0.03, 8, 'metal', { tint: full ? '#b5772e' : '#a9bab4' }); },
  goblet: (m) => { m.lathe(0, 0, 0, [[0.032, 0], [0.008, 0.012], [0.007, 0.075], [0.034, 0.105], [0.036, 0.15]], 6, 'metal', { tint: '#cfdcd4' }); m.disc(0, 0.135, 0, 0.033, 6, 'metal', { tint: '#dfe8e0' }); },
  plate: (m, food = 0) => { m.lathe(0, 0, 0, [[0.07, 0], [0.125, 0.02], [0.125, 0.026]], 9, 'plaster', { tint: '#efe7d3' }); m.disc(0, 0.018, 0, 0.115, 9, 'plaster', { tint: '#f4eddb' }); m.lathe(0, 0.0195, 0, [[0.1, 0], [0.092, 0.001]], 9, 'plaster', { tint: '#5f7f8c' }); if (food === 1) { m.cushion(-0.06, 0.018, -0.03, 0.03, 0.05, 0.05, 0.015, 'cloth', { tint: '#8a5a34' }); for (const [x, z] of [[0.05, -0.02], [0.06, 0.02], [0.03, -0.05]]) m.lathe(x, 0.018, z, [[0.02, 0], [0.022, 0.014], [0, 0.028]], 6, 'cloth', { tint: '#d9b45c' }); } if (food === 2) { m.lathe(0, 0.02, 0, [[0.075, 0], [0.07, 0.03], [0, 0.05]], 9, 'cloth', { tint: '#c08a48' }); } if (food === 3) { m.push(0, 0.02, 0); m.lathe(0, 0, 0, [[0.05, 0], [0.028, 0.05], [0, 0.13]], 4, 'cloth', { tint: '#fbf5e6', smooth: false }); m.pop(); } },
  cutlery: (m) => { for (const [x, w] of [[-0.17, 0.011], [0.165, 0.009], [0.195, 0.013]]) { m.quad([x - 0.005, 0.004, 0.1], [x + 0.005, 0.004, 0.1], [x + 0.005, 0.004, -0.02], [x - 0.005, 0.004, -0.02], 'metal', { tint: '#8f979a' }); m.quad([x - w, 0.004, -0.02], [x + w, 0.004, -0.02], [x + w, 0.004, -0.09], [x - w, 0.004, -0.09], 'metal', { tint: '#8f979a' }); } },
  tablelamp: (m, t = '#e2c37c') => { m.lathe(0, 0, 0, [[0.07, 0], [0.065, 0.015], [0.018, 0.05], [0.016, 0.14], [0.045, 0.17], [0.03, 0.21]], 9, 'metal', { tint: T.brass }); m.shine = 0; m.lathe(0, 0.2, 0, [[0.15, 0], [0.12, 0.07], [0.06, 0.13]], 10, 'cloth', { tint: t }); m.lathe(0, 0.2, 0, [[0.055, 0.13], [0.115, 0.07], [0.145, 0]], 10, 'cloth', { tint: '#fff0c4' }); },
  flowers: (m) => { m.lathe(0, 0, 0, [[0.03, 0], [0.04, 0.05], [0.02, 0.1], [0.03, 0.13]], 8, 'plaster', { tint: '#6f94a0' }); for (let i = 0; i < 5; i++) { const a = i * 2.4, q = 0.05 + (i % 3) * 0.02, h = 0.22 + (i % 4) * 0.025; m.rod([0, 0.12, 0], [Math.cos(a) * q, h, Math.sin(a) * q], 0.004, 0.003, 3, 'cloth', { tint: '#6f8a5c' }); m.lathe(Math.cos(a) * q, h - 0.01, Math.sin(a) * q, [[0, 0], [0.026, 0.014], [0.012, 0.03], [0, 0.028]], 6, 'cloth', { tint: ['#e8c04e', '#f0e6cc', '#d99a3c'][i % 3] }); } },
  cards: (m, v = 0) => { const c = cut('cards'); for (let i = 0; i < 5; i++) { m.push((i - 2) * 0.034, 0.002 + i * 0.0012, Math.abs(i - 2) * 0.008, -(i - 2) * 0.16 + v); m.quad([-0.03, 0, 0.044], [0.03, 0, 0.044], [0.03, 0, -0.044], [-0.03, 0, -0.044], c.L, { sub: c.sub, edge: true }); m.pop(); } },
  chips: (m, v = 0) => { for (let i = 0; i < 3; i++) { const h = 0.02 + ((v + i * 2) % 4) * 0.014; m.lathe((i - 1) * 0.046, 0, (i % 2) * 0.03, [[0.02, 0], [0.02, h]], 8, 'cloth', { tint: ['#f0e6cc', '#4f7a80', '#d0a552'][(i + v) % 3], cap: true }); } },
  crate: (m, v = 0) => { const t = ['#c9a878', '#b8966a', '#d6b888'][v % 3]; m.box(-0.3, 0.02, -0.22, 0.3, 0.42, 0.22, 'boards', { tint: t, grain: 'x' }); for (const x of [-0.27, 0.27]) m.box(x - 0.035, 0, -0.235, x + 0.035, 0.44, 0.235, 'wood', { tint: dim(t, 0.72) }); },
  coat: (m, t = '#6d5a46') => { m.quad([-0.17, 0, 0.05], [0.17, 0, 0.05], [0.11, 0.85, 0.09], [-0.11, 0.85, 0.09], 'cloth', { tint: t }); m.quad([-0.23, 0.02, 0.01], [-0.17, 0, 0.05], [-0.11, 0.85, 0.09], [-0.15, 0.83, 0.02], 'cloth', { tint: dim(t, 0.75) }); m.quad([0.17, 0, 0.05], [0.23, 0.02, 0.01], [0.15, 0.83, 0.02], [0.11, 0.85, 0.09], 'cloth', { tint: dim(t, 0.85) }); for (const s of [-1, 1]) m.rod([s * 0.14, 0.78, 0.05], [s * 0.21, 0.26, 0.07], 0.055, 0.04, 6, 'cloth', { tint: dim(t, 0.92) }); m.quad([-0.012, 0, 0.056], [0.012, 0, 0.056], [0.012, 0.8, 0.094], [-0.012, 0.8, 0.094], 'cloth', { tint: dim(t, 0.55) }); },
};
/** A bentwood chair, its seat's middle over (0, 0), its back to -z. */
export function chair(m, t = T.dark, seat = '#c9a46a') {
  m.lathe(0, 0.44, 0, [[0.2, 0], [0.215, 0.012], [0.215, 0.03], [0.2, 0.04]], 9, 'wood', { tint: t, foot: true }); m.disc(0, 0.482, 0, 0.19, 9, 'cloth', { tint: seat });
  for (const [x, z] of [[-1, 1], [1, 1]]) m.rod([x * 0.15, 0.45, z * 0.14], [x * 0.2, 0, z * 0.2], 0.019, 0.014, 4, 'wood', { tint: t }); for (const s of [-1, 1]) { m.rod([s * 0.21, 0, -0.24], [s * 0.17, 0.46, -0.16], 0.014, 0.019, 4, 'wood', { tint: t }); m.rod([s * 0.17, 0.46, -0.16], [s * 0.165, 0.76, -0.22], 0.018, 0.016, 4, 'wood', { tint: t }); }
  for (const [r, w, y] of [[1, 0.165, 0.76], [0.62, 0.1, 0.68]]) for (let i = 0; i < 5; i++) { const P = (k) => { const a = (k / 5) * Math.PI; return [-Math.cos(a) * w, y + Math.sin(a) * 0.17 * r, -0.22 - Math.sin(a) * 0.025]; }; m.rod(P(i), P(i + 1), 0.016, 0.016, 4, 'wood', { tint: t }); } for (const s of [-1, 1]) m.rod([s * 0.1, 0.47, -0.17], [s * 0.1, 0.68, -0.22], 0.012, 0.012, 4, 'wood', { tint: t });
  m.lathe(0, 0.2, 0, [[0.165, 0], [0.175, 0.012], [0.165, 0.024]], 6, 'wood', { tint: t });
}
/** A bench for two of a passenger car, w wide, looking towards +z: plush on an iron frame, a wooden rail along its back. */
export function seat(m, w, t, k = 0) {
  const h = w / 2, I = { tint: T.iron }; m.box(-h + 0.05, 0.12, -0.2, h - 0.05, 0.28, 0.2, 'wood', { tint: T.dark }); m.cushion(-h + 0.03, 0.28, -0.25, h - 0.03, 0.47, 0.26, 0.055, 'cloth', { tint: t }); m.quad([-h + 0.09, 0.472, 0.19], [h - 0.09, 0.472, 0.19], [h - 0.09, 0.472, -0.2], [-h + 0.09, 0.472, -0.2], 'tuft', { tint: mix(t, '#ffffff', 0.18) });
  const lean = 0.1, y0 = 0.44, y1 = 1.04, Z = (y) => -0.24 - lean * ((y - y0) / (y1 - y0)), th = 0.055; // the back, both faces
  for (const [f, u] of [[1, 'tuft'], [-1, 'cloth']]) { const P = [[-h + 0.04, y0, Z(y0) + f * th], [h - 0.04, y0, Z(y0) + f * th], [h - 0.04, y1, Z(y1) + f * th], [-h + 0.04, y1, Z(y1) + f * th]]; if (f < 0) P.reverse(); m.quad(...(f > 0 ? P : [P[2], P[3], P[0], P[1]]), u, { tint: f > 0 ? mix(t, '#ffffff', 0.12) : dim(t, 0.82), edge: true, normal: [0, 0.1 * f, f] }); }
  for (const s of [-1, 1]) m.quad(...((p) => (s > 0 ? p : [p[1], p[0], p[3], p[2]]))([[s * (h - 0.04), y0, Z(y0) + th], [s * (h - 0.04), y0, Z(y0) - th], [s * (h - 0.04), y1, Z(y1) - th], [s * (h - 0.04), y1, Z(y1) + th]]), 'cloth', { tint: dim(t, 0.8) });
  m.rod([-h, y1 + 0.02, Z(y1)], [h, y1 + 0.02, Z(y1)], 0.05, 0.05, 8, 'wood', { tint: T.walnut, caps: true }); for (const s of [-1, 1]) m.lathe(s * (h - 0.0), y1 + 0.05, Z(y1), [[0.02, 0], [0.035, 0.025], [0, 0.06]], 7, 'metal', { tint: T.brass });
  for (const s of [-1, 1]) { const x = s * (h - 0.02); m.rod([x, 0, -0.24], [x, 0.3, -0.18], 0.022, 0.022, 5, 'metal', I); m.rod([x, 0, 0.24], [x, 0.3, 0.18], 0.022, 0.022, 5, 'metal', I); m.rod([x, 0.02, -0.24], [x, 0.02, 0.24], 0.018, 0.018, 5, 'metal', I); m.rod([x, 0.3, 0.2], [x, 0.66, 0.2], 0.02, 0.018, 5, 'metal', I); m.rod([x, 0.67, 0.23], [x, 0.69, -0.3], 0.028, 0.026, 6, 'wood', { tint: T.walnut }); for (let i = 0; i < 5; i++) { const a = i * 1.2, b = a + 1.2, r = 0.085; m.rod([x, 0.5 + Math.sin(a) * r, Math.cos(a) * r], [x, 0.5 + Math.sin(b) * r, Math.cos(b) * r], 0.012, 0.012, 4, 'metal', I); } }
}
