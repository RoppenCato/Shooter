// What every room on wheels shares, built on Wade, GD's own plans (the game's src\data\cars.js): the lining of a car (panelling, windows
// with blinds and curtains, the ends with their doors, the ceiling with the open raised strip along its middle), the walls inside it,
// racks, stoves, and the small things people carry. All in the houses' paint (../houses).   Virgil, AD, 2026-12-26.
//
// A car's own metres: x across (east is +), y up from the ground, z along, its front at -z. What stands against a wall is drawn in the
// wall's own frame: x along it, z into the room, y from the ground. The outside of a car is not in here: the plan's boxes are drawn by the game.
import { Mesh, hex, dim } from '../houses/mesh.js';
import { drawPiece, lampBody, sconce, flames } from '../houses/furniture.js';
import { SIZES } from '../houses/sizes.js';
import { cut } from '../houses/layers.js';
export { Mesh, hex, dim, drawPiece, lampBody, sconce, flames, SIZES, cut };
export const mix = (a, b, t) => { const p = hex(a), q = hex(b); return p.map((v, i) => v + (q[i] - v) * t); };

export const F = 1.2, H = 2.5, WALL = 0.14, IN = H - WALL, TOP = 4.0, ROOF = 4.15, CL = 1.04, CH = 4.47, PORCH = 0.8, DOOR = { w: 1.2, h: 2.15 }, DADO = 2.12;
export const T = { walnut: '#6a452e', dark: '#7a553a', oak: '#b08250', pine: '#cda672', cream: '#eadcb9', linen: '#efe6d0', iron: '#4a484d', brass: '#d0a552', steel: '#8f9498', leather: '#7d5a40', glass: '#c4d6cc', teal: '#4f7a80', ochre: '#c0995a', sage: '#7f9474' };
const FACE = { s: 0, e: Math.PI / 2, n: Math.PI, w: -Math.PI / 2 }, ALONG = { s: 1, n: -1, e: -1, w: 1 };
/** Numbers that are the same every time, one row for each car. */
export const row = (seed) => { let i = seed * 101; return (n = 1) => { i += 1; const v = Math.sin(i * 91.713 + 17.1) * 43758.5453; return (v - Math.floor(v)) * n; }; };

/** Does this box of a plan stand inside the car's walls? The plan says (cars.js: `inner`). Those are drawn here; the rest is the outside, the game's. */
export const inside = (plan, b) => plan.inner.has(b);

/** A car being furnished: its mesh, and what its still light is worked out from. */
export class Car {
  constructor(plan) { this.plan = plan; this.len = plan.len; this.h = plan.len / 2; this.z0 = -this.h + PORCH + WALL; this.z1 = -this.z0; this.m = new Mesh(); this.lit = []; this.lamps = []; this.ups = []; this.r = row(plan.name.length * 7 + plan.len + (plan.second ? 5 : 0)); this.rooms = [{ name: plan.car, rect: [-H, -this.h, H, this.h], y: F, h: 3.4, floor: 0 }]; this.raised = !plan.boxes.some((b) => b[0] < 0 && b[3] > 0 && b[2] < 0 && b[5] > 0 && b[1] >= TOP - 0.01 && b[1] < 4.3); }
  /** The boxes that stop the light: whole walls first, furniture after. The little panes along the roof are holes here. */
  get boxes() {
    const wall = [], soft = []; for (const b of this.plan.boxes) { if (['rail', 'air', 'bars', 'see'].includes(b[7])) continue; if (this.raised && b[4] > ROOF + 0.01 && b[6] === 'roof') continue; (b[6] === 'planks' || b[6] === 'roof' || b[6] === 'floor' ? wall : soft).push(b.slice(0, 6)); }
    if (this.raised) { const [a, b] = this.strip, P = panes(a, b); for (const s of [-1, 1]) { const x0 = s < 0 ? -1.1 : 1.04, x1 = x0 + 0.06, put = (y0, z0, y1, z1) => wall.push([x0, y0, z0, x1, y1, z1]); put(TOP, a, 4.2, b); put(4.42, a, 4.55, b); let z = a; for (const [p, q] of P) { put(4.2, z, 4.42, p); z = q; } put(4.2, z, 4.42, b); } wall.push([-1.1, 4.49, a, 1.1, 4.55, b], [-1.1, TOP, a, 1.1, 4.55, a + 0.06], [-1.1, TOP, b - 0.06, 1.1, 4.55, b]); }
    wall.push(...this.ups); for (const t of this.plan.things) if (t.boxes) soft.push(...t.boxes); return { wall, soft };
  }
  /** Where the raised strip begins and ends. */
  get strip() { return [-this.h + PORCH + 1.3, this.h - PORCH - 1.3]; }
  /** For bake.js: the light of day comes further in than in a house, for a car is all windows. */
  get light() { const { wall, soft } = this.boxes; return { boxes: [...wall, ...soft], look: { hard: wall.length, day: 5.4, base: 0.08 }, size: [2 * H + 0.4, 5.2, this.len], lamps: this.lamps, things: this.plan.things.filter((t) => !t.boxes), rooms: this.rooms }; }
  /** What is drawn in here wears this light and no other: [sky, lamp, corner], 0 to 255. */
  own(light, draw) { const a = this.m.verts; draw(this.m); this.lit.push([a, this.m.verts, light]); return this; }
  /** A piece of furniture of the houses, its foot at (x, z), its front towards `face`. */
  put(kind, x, z, face = 's', o = {}, y = F) { const m = this.m; m.push(x, y, z, typeof face === 'number' ? face : FACE[face], 0, 0, o.s ?? 1); drawPiece(m, { kind, ...o }); m.pop(); return this; }
  /** The number among the plan's things of the piece that stands at (x, z) for good (its boxes are the plan's): what is drawn as `m.mark(kind, .., { no })` breaks with it. */
  no(kind, x, z) { const i = this.plan.things.findIndex((t) => t.kind === kind && t.boxes && Math.hypot(t.x - x, t.z - z) < 0.6); if (i < 0) throw new Error(`${this.plan.car}: no ${kind} at ${x}, ${z}`); return i; }
  /** Draws in a frame of its own: at (x, z), looking towards `face`. */
  at(x, z, face, draw, y = 0) { this.m.push(x, y, z, typeof face === 'number' ? face : FACE[face]); draw(this.m); this.m.pop(); return this; }
  /** The same against a side wall: s -1 west, 1 east; its frame's z runs into the room. */
  side(s, z, draw) { return this.at(s * IN, z, s < 0 ? 'e' : 'w', draw); }
  /** The same against any upright face that looks towards `face` and stands at `at`: its frame's x is k times the car's own x or z. */
  face(face, at, draw) { const k = ALONG[face], X = face === 's' || face === 'n'; this.m.push(X ? 0 : at, 0, X ? at : 0, FACE[face]); draw(this.m, k); this.m.pop(); return this; }
  /** The plan's own lamps, each hung from the ceiling over it. */
  hang(power = 0.2) { const [a, b] = this.strip; for (const l of this.plan.lamps) { const top = this.raised && Math.abs(l.x) < CL && l.z > a && l.z < b ? CH : TOP; this.lamps.push({ x: l.x, y: l.y, z: l.z, kind: 'lamp', power }); this.m.push(l.x, l.y, l.z); lampBody(this.m, top - l.y - 0.02); this.m.pop(); } return this; }
  /** Panels, a rail, paper and a cornice on an upright face from u0 to u1 (the car's own x or z). hole: [u0, u1, y0, y1]. */
  clad(face, at, u0, u1, K, o = {}) { return this.face(face, at, (m, k) => { const [a, b] = k > 0 ? [u0, u1] : [-u1, -u0], h = o.hole && (k > 0 ? o.hole : [-o.hole[1], -o.hole[0], o.hole[2], o.hole[3]]); cladding(m, a, b, K, h); }); }
  /** The walls the plan puts inside the car, as plain boards: their faces are clad after. */
  parts(tint) { for (const b of this.plan.boxes) if (b[6] === 'planks' && !b[7] && inside(this.plan, b)) this.m.box(b[0] + 0.002, b[1], b[2] + 0.002, b[3] - 0.002, b[4], b[5] - 0.002, 'wood', { tint, grain: 'y', split: 1.3, faces: 'nsewd' }); return this; }
  /** The wall over a door inside the car: its opening from u0 to u1. */
  over(face, at, u0, u1, K) { return this.face(face, at, (m, k) => head(m, ...(k > 0 ? [u0, u1] : [-u1, -u0]), F + 2.17, K)); }
  /** A wall across the car runs on up into the raised strip: from z0 to z1, its two faces' colours. */
  up(z0, z1, a, b = a) { if (!this.raised) return this; this.ups.push([-CL, TOP, z0, CL, CH + 0.02, z1]); for (const [f, z, t] of [['n', z0 - 0.02, a], ['s', z1 + 0.02, b]]) this.face(f, z, (m) => { m.quad([-CL, TOP - 0.01, 0], [CL, TOP - 0.01, 0], [CL, CH, 0], [-CL, CH, 0], 'wood', { tint: t.cream, split: 1.2 }); m.box(-CL, TOP - 0.05, -0.02, CL, TOP + 0.02, 0.03, 'wood', { tint: t.rib, faces: 'sud' }); }); return this; }
  /** The frame of a door in a wall inside the car: along z, the wall's faces at x0 and x1. */
  frame(d, x0, x1, tint) { const m = this.m, w = d.w / 2, y = d.y + d.h; for (const s of [-1, 1]) m.box(x0 - 0.035, F, d.z + s * w - (s < 0 ? 0.09 : 0), x1 + 0.035, y + 0.02, d.z + s * w + (s < 0 ? 0 : 0.09), 'wood', { tint, grain: 'y' }); m.box(x0 - 0.045, y, d.z - w - 0.12, x1 + 0.045, y + 0.12, d.z + w + 0.12, 'wood', { tint }); return this; }
}
/** The little panes in the raised strip's sides, where the game draws them from outside: [from, to] along the car. */
const panes = (a, b) => { const out = []; for (let z = a + 0.25; z + 0.95 < b; z += 1.2) out.push([z, z + 0.95]); return out; };

/** The lining of a car: floor, side walls with the plan's own windows, ends, ceiling. look: the colours; pick(s, z): other colours at a place;
 * cuts: where the west wall changes; drape: 'tied', or null. */
export function lining(c, K, { pick = () => null, cuts = [], drape = 'tied', freight = false } = {}) {
  const m = c.m, len = c.z1 - c.z0;
  m.quad([-IN, F + 0.004, c.z1], [IN, F + 0.004, c.z1], [IN, F + 0.004, c.z0], [-IN, F + 0.004, c.z0], 'plank', { tint: K.floor, turn: true, split: 1.1 });
  for (const e of [-1, 1]) m.box(-DOOR.w / 2, F, e < 0 ? c.z0 - WALL : c.z1, DOOR.w / 2, F + 0.012, e < 0 ? c.z0 : c.z1 + WALL, 'wood', { tint: T.dark, faces: 'uns' }); // the sills of the doors
  for (const s of [-1, 1]) {
    const W = c.plan.panes.filter((p) => p.along === 'z' && Math.sign(p.x) === s).map((p) => ({ a: p.z - p.w / 2, b: p.z + p.w / 2, y0: p.y, y1: p.y + p.h })).sort((p, q) => p.a - q.a), edge = [c.z0, ...(s < 0 ? cuts : []), c.z1], cells = [];
    const free = (a, b) => edge.reduce(([p, q], e) => [e <= a + 0.01 ? Math.max(p, e) : p, e >= b - 0.01 ? Math.min(q, e) : q], [-99, 99]);
    W.forEach((w, i) => { const [p, q] = free(w.a, w.b), l = Math.max(p, W[i - 1]?.b ?? -99), r = Math.min(q, W[i + 1]?.a ?? 99), side = (g, wall) => (g < 0.62 ? (wall ? g : g / 2) : 0.3); cells.push([w.a - side(w.a - l, l === p), w.b + side(r - w.b, r === q), w]); });
    let z = c.z0; const all = []; const blank = (a, b) => { for (const [p, q] of edge.slice(0, -1).map((e, i) => [Math.max(a, e), Math.min(b, edge[i + 1])])) { if (q - p < 0.02) continue; const n = Math.ceil((q - p) / 1.9); for (let i = 0; i < n; i++) all.push([p + ((q - p) * i) / n, p + ((q - p) * (i + 1)) / n, null]); } };
    for (const cell of cells) { blank(z, cell[0]); all.push(cell); z = cell[1]; } blank(z, c.z1);
    c.face(s < 0 ? 'e' : 'w', s * IN, () => { for (const [a, b, w] of all) bay(m, ...(s > 0 ? [a, b] : [-b, -a]), w && (s > 0 ? w : { a: -w.b, b: -w.a, y0: w.y0, y1: w.y1 }), { ...K, ...pick(s, (a + b) / 2) }, c.r, drape); });
  }
  // the ends, each side of their doors
  for (const e of [-1, 1]) c.face(e < 0 ? 's' : 'n', e < 0 ? c.z0 : c.z1, () => { const d = DOOR.w / 2, y = F + DOOR.h; for (const s of [-1, 1]) { const a = d + 0.09; cladding(m, s < 0 ? -IN : a, s < 0 ? -a : IN, K); m.box(s * (d + 0.045) - 0.055, F, -0.02, s * (d + 0.045) + 0.055, y + 0.05, 0.06, 'wood', { tint: K.trim, grain: 'y' }); } board(m, -d - 0.14, y, d + 0.14, y + 0.12, 0.08, K.trim); head(m, -d - 0.1, d + 0.1, y + 0.12, K); });
  // the ceiling, low along the sides and high in the middle
  const rib = K.rib, [a, b] = c.strip, n = Math.round((b - a) / 1.5), L = (b - a) / n, y = TOP - 0.008, flat = (x0, z0, x1, z1) => m.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], 'bead', { tint: K.cream, turn: true, split: 1.0, uv: [x0, z0] }), beam = (z, x0, x1, h = 0.06) => m.box(x0, y - h, z - 0.04, x1, y + 0.004, z + 0.04, 'wood', { tint: rib, faces: 'nsd' });
  for (const s of [-1, 1]) m.box(s * (IN - 0.08), TOP - 0.13, c.z0, s * IN, TOP - 0.01, c.z1, 'wood', { tint: K.trim, faces: s < 0 ? 'ed' : 'wd' });
  if (!c.raised) { const k = Math.round(len / 1.5); flat(-IN, c.z0, IN, c.z1); for (let i = 1; i < k; i++) beam(c.z0 + (len * i) / k, -IN, IN, freight ? 0.14 : 0.07); return c; }
  flat(-IN, c.z0, IN, a + 0.06); flat(-IN, b - 0.06, IN, c.z1); for (const s of [-1, 1]) flat(s < 0 ? -IN : CL, a + 0.06, s < 0 ? -CL : IN, b - 0.06);
  for (let i = 0; i <= n; i++) { const z = a + i * L; for (const s of [-1, 1]) beam(z, s < 0 ? -IN : CL, s < 0 ? -CL : IN); if (i === 0 || i === n) beam(z, -CL, CL); }
  for (const s of [-1, 1]) {
    m.box(s * CL - (s > 0 ? 0.05 : -0.05), TOP - 0.09, a, s * CL, TOP + 0.03, b, 'wood', { tint: rib }); // the long beam it stands on
    c.face(s < 0 ? 'e' : 'w', s * CL, (_, k) => { const P = panes(a, b).map(([p, q]) => (k > 0 ? [p, q] : [-q, -p])).sort((p, q) => p[0] - q[0]), [z0, z1] = k > 0 ? [a, b] : [-b, -a], B = { tint: K.cream, uv: [0, 0] }, card = (x0, x1, y0, y1) => m.quad([x0, y0, 0.004], [x1, y0, 0.004], [x1, y1, 0.004], [x0, y1, 0.004], 'wood', { ...B, split: 1.6 });
      card(z0, z1, TOP, 4.2); card(z0, z1, 4.42, CH); let x = z0; for (const [p, q] of P) { card(x, p, 4.2, 4.42); x = q; } card(x, z1, 4.2, 4.42);
      for (const [p, q] of P) { c.own([255, 255, 255], () => m.quad([p, 4.2, 0], [q, 4.2, 0], [q, 4.42, 0], [p, 4.42, 0], 'plaster', { tints: ['#8cc4ff', '#8cc4ff', '#5aa4ff', '#5aa4ff'], sub: [0.5, 0.5, 0.501, 0.501] })); for (const u of [p, (p + q) / 2, q]) m.box(u - 0.018, 4.19, 0, u + 0.018, 4.43, 0.022, 'wood', { tint: rib, faces: 'sew' }); for (const v of [4.19, 4.41]) m.box(p, v, 0, q, v + 0.022, 0.018, 'wood', { tint: rib, faces: 'sud' }); } });
  }
  const V = [[-CL, CH - 0.04], [-0.55, CH], [0.55, CH], [CL, CH - 0.04]]; for (let i = 0; i < n; i++) { const z = a + i * L; for (let k = 0; k < 3; k++) m.quad([V[k][0], V[k][1], z], [V[k + 1][0], V[k + 1][1], z], [V[k + 1][0], V[k + 1][1], z + L], [V[k][0], V[k][1], z + L], 'bead', { tint: K.ceil ?? K.cream, turn: true, split: 0.9 }); if (i) m.box(-CL, CH - 0.09, z - 0.03, CL, CH, z + 0.03, 'wood', { tint: rib, faces: 'nsd' }); }
  c.face('s', a + 0.062, () => m.quad([-CL, TOP, 0], [CL, TOP, 0], [CL, CH, 0], [-CL, CH, 0], 'wood', { tint: K.cream })); c.face('n', b - 0.062, () => m.quad([-CL, TOP, 0], [CL, TOP, 0], [CL, CH, 0], [-CL, CH, 0], 'wood', { tint: K.cream }));
  return c;
}
const board = (m, x0, y0, x1, y1, d, tint, L = 'wood') => m.box(x0, y0, 0, x1, y1, d, L, { tint, faces: 'nsewud' });
const strip = (m, x0, y0, x1, y1, d, tint) => m.box(x0, y0, 0, x1, y1, d, 'wood', { tint, faces: 'sud' });
/** Raised panels in a row, their foot at y0. */
function panels(m, x0, x1, y0, y1, K, n) { m.quad([x0, y0, 0.012], [x1, y0, 0.012], [x1, y1, 0.012], [x0, y1, 0.012], 'wood', { tint: dim(K.wood, 0.9), split: 1.1 }); const w = (x1 - x0) / n; if (w < 0.16) return; for (let i = 0; i < n; i++) m.quad([x0 + i * w + 0.035, y0 + 0.02, 0.02], [x0 + (i + 1) * w - 0.035, y0 + 0.02, 0.02], [x0 + (i + 1) * w - 0.035, y1 - 0.03, 0.02], [x0 + i * w + 0.035, y1 - 0.03, 0.02], 'panel', { sub: [0.08, 0.08, 0.92, 0.92], tint: K.wood, edge: true }); }
/** The wall over the panels: paper, or painted boards; w: a hole in it { a, b, y0, y1 }. */
function field(m, x0, x1, y0, y1, K, w) {
  const f = (a, b, c, d) => { if (b - a > 0.01 && d - c > 0.01) m.quad([a, c, 0.01], [b, c, 0.01], [b, d, 0.01], [a, d, 0.01], K.paper ?? 'bead', { tint: K.field, uv: [a, c], split: 0.9 }); };
  if (!w) return f(x0, x1, y0, y1); f(x0, w.a, y0, y1); f(w.b, x1, y0, y1); f(w.a, w.b, y0, w.y0); f(w.a, w.b, w.y1, y1);
}
/** The wall over a door, with the cornice running on. */
function head(m, a, b, y, K) { field(m, a, b, y, 3.68, K); strip(m, a, 3.68, b, 3.76, 0.07, K.trim); m.quad([a, 3.76, 0.014], [b, 3.76, 0.014], [b, TOP, 0.014], [a, TOP, 0.014], 'wood', { tint: K.cream, split: 1.4 }); }
/** A stretch of wall from the floor to the ceiling, without a window. */
function cladding(m, a, b, K, hole = null) {
  const n = Math.max(1, Math.round((b - a) / 0.8)); strip(m, a, F, b, F + 0.15, 0.04, K.trim); panels(m, a, b, F + 0.16, DADO - 0.1, K, n); strip(m, a, DADO - 0.1, b, DADO - 0.03, 0.055, K.trim);
  field(m, a, b, DADO - 0.03, 3.68, K, hole && { a: hole[0], b: hole[1], y0: hole[2], y1: hole[3] }); strip(m, a, 3.68, b, 3.76, 0.07, K.trim); m.quad([a, 3.76, 0.014], [b, 3.76, 0.014], [b, TOP, 0.014], [a, TOP, 0.014], 'wood', { tint: K.cream, split: 1.4 });
}
/** One bay of a side wall from a to b, with its window. */
function bay(m, a, b, w, K, r, drape) {
  cladding(m, a, b, K, w && [w.a, w.b, w.y0, w.y1]); m.box(a - 0.045, DADO - 0.03, 0, a + 0.045, 3.68, 0.035, 'wood', { tint: K.wood, grain: 'y', faces: 'sew' }); if (!w) return;
  const h = (w.b - w.a) / 2, f = 0.075, tall = w.y1 - w.y0, W0 = { tint: K.trim }; m.push((w.a + w.b) / 2, 0, 0);
  for (const s of [-1, 1]) m.box(s * h - (s < 0 ? f : 0), w.y0 - 0.02, -0.13, s * h + (s > 0 ? f : 0), w.y1 + f, 0.045, 'wood', { ...W0, grain: 'y', faces: 'sew' }); m.box(-h, w.y1, -0.13, h, w.y1 + f, 0.045, 'wood', { ...W0, faces: 'sd' }); m.box(-h - 0.11, w.y0 - 0.05, -0.13, h + 0.11, w.y0, 0.09, 'wood', { tint: dim(K.trim, 1.2), faces: 'sewud' }); // the frame
  const sash = (x0, y0, x1, y1) => m.box(x0, y0, -0.062, x1, y1, -0.03, 'wood', { ...W0, faces: 'snewud' }); if (tall > 0.8) sash(-h, (w.y0 + w.y1) / 2 - 0.02, h, (w.y0 + w.y1) / 2 + 0.02); for (const s of [-1, 1]) sash(s * (h - 0.018) - 0.018, w.y0, s * (h - 0.018) + 0.018, w.y1); sash(-h, w.y0, h, w.y0 + 0.035);
  const down = [0.1, 0.2, 0.1, 0.26, 0.14][Math.floor(r(5))] * tall, x = h - 0.03, y = w.y1 - down; if (tall > 0.8) { m.quad([-x, y, -0.02], [x, y, -0.02], [x, w.y1, -0.02], [-x, w.y1, -0.02], 'cloth', { tint: K.blind ?? '#d9c79c' }); m.quad([x, y, -0.024], [-x, y, -0.024], [-x, w.y1, -0.024], [x, w.y1, -0.024], 'cloth', { tint: '#b9a67e' }); m.box(-x, y - 0.02, -0.028, x, y + 0.012, -0.012, 'wood', W0); m.rod([0, y, -0.015], [0, y - 0.1, -0.015], 0.006, 0.006, 4, 'metal', { tint: T.brass }); }
  if (drape && K.drape) { const q = w.y1 + 0.13; m.rod([-h - 0.16, q, 0.09], [h + 0.16, q, 0.09], 0.014, 0.014, 5, 'metal', { tint: T.brass }); for (const s of [-1, 1]) { m.lathe(s * (h + 0.18), q - 0.025, 0.09, [[0, 0], [0.028, 0.025], [0, 0.05]], 5, 'metal', { tint: T.brass }); curtain(m, s * (h + 0.13), s * (h - 0.16), q, w.y0 - 0.1, 0.09, K.drape, drape === 'tied' ? 0.42 : 1, 4); } }
  m.pop();
}
/** Dark blinds behind the glass, for when the room itself is not drawn. */
export function blinds(plan) { const m = new Mesh(); for (const p of plan.panes) { const s = Math.sign(p.x), x = s * (IN + 0.02), a = p.z - p.w / 2, b = p.z + p.w / 2, y1 = p.y + p.h, v = p.y + p.h * 0.45, q = (y0, y2, tint) => m.quad(...(s > 0 ? [[x, y0, b], [x, y0, a], [x, y2, a], [x, y2, b]] : [[x, y0, a], [x, y0, b], [x, y2, b], [x, y2, a]]), 'cloth', { tint }); q(p.y, v, '#4a3a2c'); q(v, y1, '#b39c70'); } return m; }

/** A round stove with its pipe straight up through the roof: the pipe over the roof is the game's. */
export function stove(c, x, z, face = 's') {
  const m = c.m, I = { tint: T.iron }; c.at(x, z, face, () => { m.box(-0.38, 0, -0.38, 0.38, 0.02, 0.42, 'metal', { tint: T.steel }); for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; m.rod([Math.cos(a) * 0.27, 0.02, Math.sin(a) * 0.27], [Math.cos(a) * 0.18, 0.22, Math.sin(a) * 0.18], 0.02, 0.028, 5, 'metal', I); }
    m.lathe(0, 0.2, 0, [[0.14, 0], [0.24, 0.04], [0.24, 0.12], [0.18, 0.16], [0.26, 0.3], [0.31, 0.46], [0.27, 0.62], [0.19, 0.72], [0.26, 0.77], [0.26, 0.81], [0.12, 0.87]], 12, 'metal', I); m.lathe(0, 0.62, 0, [[0.315, 0], [0.315, 0.03]], 12, 'metal', { tint: T.brass }); m.box(-0.1, 0.5, 0.25, 0.1, 0.72, 0.325, 'metal', { tint: dim(T.iron, 1.25) }); m.box(-0.075, 0.53, 0.325, 0.075, 0.69, 0.327, 'metal', { tint: '#2a1c18', edge: false }); flames(m, 0, 0.54, 0.328, 0.12, 0.13, 2); for (const x0 of [-0.035, 0.0, 0.035]) m.box(x0 - 0.007, 0.52, 0.375, x0 + 0.007, 0.7, 0.385, 'metal', I);
    m.lathe(0, 1.05, 0, [[0.12, 0], [0.12, TOP - F - 1.05]], 9, 'metal', I); for (const y of [1.08, 1.75]) m.lathe(0, y, 0, [[0.135, 0], [0.135, 0.05]], 9, 'metal', { tint: T.steel }); m.lathe(0, TOP - F - 0.05, 0, [[0.12, 0], [0.24, 0.04]], 10, 'metal', { tint: T.steel }); }, F); return c;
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
// a ball takes each of them (../houses: BITS says as what)
for (const [k, kind] of Object.entries({ bag: 'cloth', case: 'box', hatbox: 'box', roll: 'cloth', hat: 'cloth', basket: 'box', paper: 'paper', book: 'paper', bottle: 'glass', glass: 'glass', goblet: 'glass', plate: 'china', tablelamp: 'lamp', flowers: 'china', crate: 'box', coat: 'cloth' })) { const f = small[k]; small[k] = (m, ...a) => m.mark(kind, () => f(m, ...a)); }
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
