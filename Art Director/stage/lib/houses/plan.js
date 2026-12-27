// A house as a plan: floors with rooms, walls on their middle lines with doors and windows in them, stairs, rails, roofs,
// ladders, hatches and furniture. finish() turns it into plain data: the boxes a body and a ball feel, and what the
// picture (houses.js) needs. Metres; the front looks south (+z); the middle of the house stands on (0, 0), the ground is 0.
// Virgil, AD, 2026-12-24.
import { SIZES } from './sizes.js';

const r3 = (v) => Math.round(v * 1000) / 1000;
const DOOR_H = 2.15;
export const D = (at, o = {}) => ({ hole: 'door', at, w: o.w ?? 1.2, y0: 0, y1: o.h ?? DOOR_H, kind: 'panel', ...o });
export const W = (at, o = {}) => ({ hole: 'window', at, w: o.w ?? 1.1, y0: o.sill ?? 0.65, y1: o.top ?? 2.2, kind: 'sash', ...o });
export const A = (at, o = {}) => ({ hole: 'arch', at, w: o.w ?? 1.6, y0: o.sill ?? 0, y1: o.top ?? 2.4, kind: 'arch', ...o });

export class Plan {
  constructor(id, o = {}) {
    Object.assign(this, { id, name: o.name ?? id, look: o, ext: o.ext ?? 0.22, int: o.int ?? 0.14, mat: o.mat ?? 'planks', floors: [], walls: [], slabs: [], flights: [], rails: [], roofs: [], ladders: [], hatches: [], posts: [], lamps: [], things: [], pieces: [], solids: [], people: [], signs: [], extra: [] });
  }
  /** A storey: y is its floor, h how high its rooms are. rooms: { name: [x0, z0, x1, z1, { wall, dado, floor, ceil, lamp }] } on the walls' middle lines. */
  floor(y, h, rooms) {
    const n = this.floors.length; this.floors.push({ y, h });
    this.floors[n].rooms = Object.entries(rooms).map(([name, [x0, z0, x1, z1, o = {}]]) => ({ name, x0, z0, x1, z1, y, h: o.h ?? h, f: n, ...o }));
    for (const r of this.floors[n].rooms) if (r.lamp !== false) this.lamps.push({ x: r.lampAt?.[0] ?? (r.x0 + r.x1) / 2, y: y + r.h - (r.lampDrop ?? 0.75), z: r.lampAt?.[1] ?? (r.z0 + r.z1) / 2, kind: 'lamp', hang: r.lampDrop ?? 0.75, room: r.name, f: n });
    return n;
  }
  room(f, name) { const r = this.floors[f].rooms.find((q) => q.name === name); if (!r) throw new Error(`${this.id}: no room "${name}" on floor ${f}`); return r; }
  wx(f, z, x0, x1, holes = [], o = {}) { this.walls.push({ ax: 'x', f, at: z, u0: x0, u1: x1, holes, t: o.t ?? (o.ext ? this.ext : this.int), y0: this.floors[f].y, y1: this.floors[f].y + (o.h ?? this.floors[f].h), ...o }); return this; }
  wz(f, x, z0, z1, holes = [], o = {}) { this.walls.push({ ax: 'z', f, at: x, u0: z0, u1: z1, holes, t: o.t ?? (o.ext ? this.ext : this.int), y0: this.floors[f].y, y1: this.floors[f].y + (o.h ?? this.floors[f].h), ...o }); return this; }
  /** The four outer walls of a rectangle. */
  shell(f, x0, z0, x1, z1, { n = [], s = [], w = [], e = [] } = {}, o = {}) { const q = { ext: true, ...o }; this.wx(f, z0, x0, x1, n, q); this.wx(f, z1, x0, x1, s, q); this.wz(f, x0, z0, z1, w, q); this.wz(f, x1, z0, z1, e, q); return this; }
  /** A floor or a flat roof: top is where the feet stand. r: [x0, z0, x1, z1] its outer edges; holes: the same, left out. */
  slab(top, t, r, holes = [], o = {}) { this.slabs.push({ y0: top - t, y1: top, r, holes, ...o }); return this; }
  /** Stairs from (x, z), the middle of the foot, climbing towards dir (n, s, w, e), from height y, up `rise` over `run`. rail: 'l', 'r' or 'lr', seen by one who climbs. */
  stair(x, z, dir, y, rise, run, width, o = {}) { this.flights.push({ x, z, dir, y, rise, run, width, n: o.n ?? Math.round(rise / 0.25), ...o }); return this; }
  /** A rail between two points on one height; o.kind: 'turned', 'plain', 'iron'. */
  rail(x0, z0, x1, z1, y, o = {}) { this.rails.push({ x0, z0, x1, z1, y, ...o }); return this; }
  ladder(x, z, side, y0, y1, o = {}) { this.ladders.push({ x, z, side, y0, y1, ...o }); return this; }
  hatch(x, z, w, d, y, o = {}) { this.hatches.push({ x, z, w, d, y, ...o }); return this; }
  /** A barred door that stands in a cage of bars, not in a wall: (x, z) its middle, along: the way the bars run. */
  barDoor(f, x, z, along, o = {}) { (this.barDoors ??= []).push({ x, z, y: this.floors[f].y, w: o.w ?? 1.2, h: o.h ?? 2.15, along, kind: 'bars', locked: o.lock ?? null, open: !!o.open, swing: o.swing ?? 1, hinge: o.hinge ?? 0 }); return this; }
  /** Any other solid box: [x0, y0, z0, x1, y1, z1], what it is made of, and how it is drawn (null: drawn by something else). */
  solid(b, mat, skin = mat) { this.solids.push({ b, mat, skin }); return this; }
  roof(o) { this.roofs.push(o); return this; }
  post(f, x, z, face, o = {}) { this.posts.push({ x, y: typeof f === 'number' ? this.floors[f].y : f.y, z, face, ...o }); return this; }
  lamp(x, y, z, o = {}) { this.lamps.push({ x, y, z, kind: 'lamp', hang: 0, ...o }); return this; }
  /** Furniture anywhere: rot in degrees, 0 with its front to the south, 90 east, 180 north, 270 west. */
  at(f, kind, x, z, rot = 0, o = {}) {
    const S = SIZES[kind]; if (!S) throw new Error(`${this.id}: no piece "${kind}"`);
    const y = (typeof f === 'number' ? this.floors[f].y : f.y) + (o.up ?? S.wall ?? 0);
    const e = { kind, x: r3(x), y: r3(y), z: r3(z), rot: ((rot % 360) + 360) % 360, ...o }; delete e.up;
    if (S.long) { e.w ??= S.w; e.d ??= S.d; }
    if (S.thing || S.fixed) this.things.push(e); if (!S.thing) this.pieces.push(e);
    return e;
  }
  /** Furniture with its back to a wall of a room: side n, s, w, e; u is where its middle comes along that wall (x or z). */
  put(f, room, kind, side, u, o = {}) {
    const r = this.room(f, room), S = SIZES[kind], d = o.d ?? S.d, gap = o.gap ?? (S.wall ? 0 : 0.02), half = (s) => this.wallAt(r, s, u) / 2, rot = { n: 0, w: 90, s: 180, e: 270 }[side];
    const q = side === 'n' ? r.z0 + half('n') + d / 2 + gap : side === 's' ? r.z1 - half('s') - d / 2 - gap : side === 'w' ? r.x0 + half('w') + d / 2 + gap : r.x1 - half('e') - d / 2 - gap;
    return side === 'n' || side === 's' ? this.at(f, kind, u, q, rot, o) : this.at(f, kind, q, u, rot, o);
  }
  wallAt(r, side, u) { const ax = side === 'n' || side === 's' ? 'x' : 'z', at = { n: r.z0, s: r.z1, w: r.x0, e: r.x1 }[side], w = this.walls.find((q) => q.f === r.f && q.ax === ax && Math.abs(q.at - at) < 0.02 && u >= q.u0 - 0.01 && u <= q.u1 + 0.01); return w ? w.t : this.int; }
  /** Small things on the top of a piece: list of [kind, along, deep], measured from its middle, turned with it. */
  on(e, ...list) { const S = SIZES[e.kind], a = (e.rot * Math.PI) / 180, top = list[0] && typeof list[0] === 'number' ? list.shift() : S.h; for (const [kind, u, v, o = {}] of list) { const x = e.x + u * Math.cos(a) + v * Math.sin(a), z = e.z - u * Math.sin(a) + v * Math.cos(a); const q = { kind, x: r3(x), y: r3(e.y + top), z: r3(z), rot: o.rot ?? 0, ...o }; if (kind === 'bottle' || kind === 'glass' || SIZES[kind].thing) this.things.push(q); else this.pieces.push(q); } return e; }
  /** Crates, barrels, chairs, bottles: the things the game has. */
  thing(f, kind, x, z, o = {}) { this.things.push({ kind, x: r3(x), y: r3((typeof f === 'number' ? this.floors[f].y : f.y) + (o.up ?? 0)), z: r3(z), rot: o.rot ?? 0, ...(o.holds ? { holds: o.holds } : {}) }); return this; }
  /** Chairs round a table e: each side a list of how far along. */
  chairs(e, sides = 'ns', o = {}) { const S = SIZES[e.kind], turned = e.rot % 180 !== 0, w = turned ? S.d : S.w, d = turned ? S.w : S.d, g = o.gap ?? 0.12; for (const s of sides) { const along = s === 'n' || s === 's' ? w : d, us = along > 1.3 ? [-along / 4, along / 4] : [0]; for (const u of us) { const [x, z, rot] = s === 'n' ? [e.x + u, e.z - d / 2 - g, 0] : s === 's' ? [e.x + u, e.z + d / 2 + g, 180] : s === 'w' ? [e.x - w / 2 - g, e.z + u, 90] : [e.x + w / 2 + g, e.z + u, 270]; this.things.push({ kind: 'chair', x: r3(x), y: e.y, z: r3(z), rot: (rot + ((this.things.length * 37) % 23) - 11 + 360) % 360 }); } } return e; }

  finish() {
    const boxes = [], box = (x0, y0, z0, x1, y1, z1, mat) => { if (x1 - x0 > 0.005 && y1 - y0 > 0.005 && z1 - z0 > 0.005) boxes.push([x0, y0, z0, x1, y1, z1].map(r3).concat(mat)); };
    const doors = [], panes = [], walls = [];
    // the walls: ends met on the middle lines are closed up, then the holes are cut out
    for (const w of this.walls) {
      const end = (u, sign) => { // how far this wall's end runs past (or stops before) the middle line it ends on
        for (const o of this.walls) { if (o === w || o.f !== w.f || o.ax === w.ax || Math.abs(o.at - u) > 0.03 || w.at < o.u0 - 0.03 || w.at > o.u1 + 0.03) continue; const corner = Math.abs(w.at - o.u0) < 0.03 || Math.abs(w.at - o.u1) < 0.03; return corner && w.ax === 'x' ? (sign * o.t) / 2 : (-sign * o.t) / 2; }
        return 0;
      };
      const u0 = w.u0 + end(w.u0, -1), u1 = w.u1 + end(w.u1, 1), a0 = w.at - w.t / 2, a1 = w.at + w.t / 2, mat = w.mat ?? (w.ext ? this.mat : 'planks'), y = this.floors[w.f].y;
      const put = (p0, p1, v0, v1) => (w.ax === 'x' ? box(p0, v0, a0, p1, v1, a1, mat) : box(a0, v0, p0, a1, v1, p1, mat));
      const holes = w.holes.map((h) => ({ ...h, u0: h.at - h.w / 2, u1: h.at + h.w / 2, y0: y + h.y0, y1: y + h.y1 })).sort((p, q) => p.at - q.at);
      let u = u0, low = w.low ?? w.y0;
      for (const h of holes) {
        if (h.u0 < u - 0.001 || h.u1 > u1 + 0.001) throw new Error(`${this.id}: a ${h.hole} at ${h.at} does not fit its wall (${w.ax} ${w.at}, floor ${w.f})`);
        put(u, h.u0, low, w.y1); put(h.u0, h.u1, low, h.y0); put(h.u0, h.u1, h.y1, w.y1); u = h.u1;
        const mid = { [w.ax]: r3(h.at), [w.ax === 'x' ? 'z' : 'x']: r3(w.at) };
        if (h.hole === 'door') doors.push({ x: mid.x, y: r3(h.y0), z: mid.z, w: h.w, h: r3(h.y1 - h.y0), along: w.ax, kind: h.kind === 'bars' ? 'bars' : 'door', locked: h.lock ?? null, open: !!h.open, leaf: h.kind, swing: h.swing ?? 1, hinge: h.hinge ?? 0, ...(w.ext ? { outer: true } : {}) });
        else if (h.hole === 'window' && h.kind !== 'bars') panes.push({ x: mid.x, y: r3(h.y0), z: mid.z, w: h.w, h: r3(h.y1 - h.y0), along: w.ax });
        if (h.kind === 'bars' && h.hole === 'window') for (const v of [0.12, 0.5, 0.88]) put(h.u0, h.u1, h.y0 + (h.y1 - h.y0) * v - 0.02, h.y0 + (h.y1 - h.y0) * v + 0.02);
      }
      put(u, u1, low, w.y1);
      walls.push({ ax: w.ax, f: w.f, at: r3(w.at), u0: r3(u0), u1: r3(u1), y0: r3(low), y1: r3(w.y1), t: w.t, ext: !!w.ext, mat, ...(w.skin ? { skin: w.skin } : {}), ...(w.style ? { style: w.style } : {}), holes: holes.map((h) => ({ hole: h.hole, kind: h.kind, u0: r3(h.u0), u1: r3(h.u1), y0: r3(h.y0), y1: r3(h.y1), ...(h.curtain ? { curtain: h.curtain } : {}), ...(h.shutters ? { shutters: h.shutters } : {}) })) });
    }
    // a cage of bars: flat cross straps stop a body, balls and looks go between
    for (const c of this.extra.filter((q) => q.cage)) for (const [x0, z0, x1, z1] of c.runs) for (const v of [0.12, 0.95, 1.85, c.h - 0.06]) box(Math.min(x0, x1) - 0.025, c.y + v - 0.03, Math.min(z0, z1) - 0.025, Math.max(x0, x1) + 0.025, c.y + v + 0.03, Math.max(z0, z1) + 0.025, 'iron');
    const cut = (r, holes) => holes.reduce((list, [a, b, c, d]) => list.flatMap(([x0, z0, x1, z1]) => (a >= x1 || c <= x0 || b >= z1 || d <= z0 ? [[x0, z0, x1, z1]] : [[x0, z0, x1, Math.max(z0, b)], [x0, Math.min(z1, d), x1, z1], [x0, Math.max(z0, b), Math.max(x0, a), Math.min(z1, d)], [Math.min(x1, c), Math.max(z0, b), x1, Math.min(z1, d)]].filter(([p, q, s, t]) => s - p > 0.004 && t - q > 0.004))), [r]);
    const slabs = this.slabs.map((s) => { const parts = cut(s.r, s.holes); for (const [x0, z0, x1, z1] of parts) box(x0, s.y0, z0, x1, s.y1, z1, s.mat ?? 'floor'); return { ...s, parts: parts.map((p) => p.map(r3)) }; });
    // stairs: every step a slab of its own, so there is room under them; the rail over them in short level pieces
    const flights = this.flights.map((s) => {
      const tread = s.run / s.n, up = s.rise / s.n, thick = s.solid ? null : up + 0.14, steps = [];
      const on = (a, b, c0, c1, y0, y1, mat) => { const [x, z] = [s.x, s.z]; return s.dir === 'n' ? box(x + c0, y0, z - b, x + c1, y1, z - a, mat) : s.dir === 's' ? box(x + c0, y0, z + a, x + c1, y1, z + b, mat) : s.dir === 'w' ? box(x - b, y0, z + c0, x - a, y1, z + c1, mat) : box(x + a, y0, z + c0, x + b, y1, z + c1, mat); };
      for (let i = 0; i < s.n; i++) { const top = s.y + (i + 1) * up; on(i * tread, (i + 1) * tread, -s.width / 2, s.width / 2, thick === null ? s.y : Math.max(s.y, top - thick), top, s.mat ?? 'floor'); steps.push(top); }
      // left and right as seen by one who climbs, in the box's own axes
      const flip = s.dir === 'n' || s.dir === 'e' ? 1 : -1;
      for (const side of s.rail ?? '') { const c = (side === 'l' ? -1 : 1) * flip * (s.width / 2 - 0.04); for (let i = 0; i < s.n; i += 2) { const y = s.y + (Math.min(i + 1, s.n - 1) + 0.5) * up; on(i * tread, Math.min(s.n, i + 2) * tread, c - 0.035, c + 0.035, y + 0.84, y + 0.94, 'wood'); } }
      return { x: s.x, z: s.z, dir: s.dir, y: r3(s.y), rise: r3(s.rise), run: s.run, width: s.width, n: s.n, rail: s.rail ?? '', skin: s.skin ?? 'stair', ...(s.outside ? { outside: true } : {}) };
    });
    for (const q of this.rails) { const [x0, x1] = [Math.min(q.x0, q.x1), Math.max(q.x0, q.x1)], [z0, z1] = [Math.min(q.z0, q.z1), Math.max(q.z0, q.z1)], mat = q.kind === 'iron' ? 'iron' : 'wood'; box(x0 - 0.04, q.y + 0.86, z0 - 0.04, x1 + 0.04, q.y + 0.96, z1 + 0.04, mat); const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 1.9)); for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n, z = z0 + ((z1 - z0) * i) / n; box(x - 0.05, q.y, z - 0.05, x + 0.05, q.y + 0.86, z + 0.05, mat); } }
    for (const s of this.solids) box(...s.b, s.mat);
    // a pitched roof is felt as low steps, seen as two slopes
    const roofs = this.roofs.map((o) => { if (o.kind === 'gable') { const [x0, z0, x1, z1] = o.r, along = o.ridge === 'x', half = (along ? z1 - z0 : x1 - x0) / 2, mid = along ? (z0 + z1) / 2 : (x0 + x1) / 2, n = Math.ceil(o.rise / 0.24); for (let i = 0; i < n; i++) { const w = half * (1 - (i + 0.5) / n), y0 = o.y + (o.rise * i) / n, y1 = o.y + (o.rise * (i + 1)) / n; if (along) box(x0, y0, mid - w, x1, y1, mid + w, 'roof'); else box(mid - w, y0, z0, mid + w, y1, z1, 'roof'); } } return o; });
    const hard = boxes.length; // from here on: furniture
    this.things.forEach((t, i) => { if (SIZES[t.kind]?.fixed) t.no = i; });
    for (const p of this.pieces) { const S = SIZES[p.kind]; if (S.soft) continue; if (S.fixed) p.boxes = []; const w = p.w ?? S.w, d = p.d ?? S.d, h = p.h ?? S.h, k = Math.round(p.rot / 90) % 4, list = S.boxes && !p.w ? S.boxes : [[-w / 2, 0, -d / 2, w / 2, h, d / 2]]; for (const [a, y0, b, c, y1, e] of list) { const t = k === 0 ? [a, b, c, e] : k === 1 ? [b, -c, e, -a] : k === 2 ? [-c, -e, -a, -b] : [-e, a, -b, c]; if (S.fixed) p.boxes.push([p.x + t[0], p.y + y0, p.z + t[1], p.x + t[2], p.y + y1, p.z + t[3]].map(r3)); else box(p.x + t[0], p.y + y0, p.z + t[1], p.x + t[2], p.y + y1, p.z + t[3], S.mat); } }
    let [x0, z0, x1, z1, y1] = [1e9, 1e9, -1e9, -1e9, 0]; for (const b of boxes.concat(this.pieces.flatMap((p) => p.boxes ?? []))) { x0 = Math.min(x0, b[0]); z0 = Math.min(z0, b[2]); x1 = Math.max(x1, b[3]); z1 = Math.max(z1, b[5]); y1 = Math.max(y1, b[4]); }
    for (const d of this.barDoors ?? []) doors.push({ ...d, y: r3(d.y), leaf: 'bars' });
    const xyz = (e) => ({ ...e, x: r3(e.x), y: r3(e.y), z: r3(e.z) });
    return {
      name: this.name, drawn: false, size: [r3(2 * Math.max(-x0, x1)), r3(y1), r3(2 * Math.max(-z0, z1))], reach: [x0, z0, x1, z1].map(r3), boxes,
      doors: doors.map((d, i) => ({ id: `door${i + 1}`, ...d })), hatches: this.hatches.map((h, i) => ({ id: h.id ?? `hatch${i + 1}`, open: false, ...xyz(h) })), ladders: this.ladders.map((l) => ({ x: r3(l.x), z: r3(l.z), y0: r3(l.y0), y1: r3(l.y1), face: l.side, w: l.w ?? 0.5 })),
      panes, lamps: this.lamps.map(xyz), things: this.things.map((t) => ({ ...xyz(t), rot: Math.round(t.rot ?? 0) })), posts: this.posts.map(xyz),
      rooms: this.floors.flatMap((f) => f.rooms.map((r) => ({ name: r.name, rect: [r.x0, r.z0, r.x1, r.z1], y: r3(r.y), h: r.h, floor: r.f, paint: { wall: r.wall ?? null, dado: r.dado ?? null, floor: r.floor ?? null, ceil: r.ceil ?? null } }))),
      look: { ...this.look.paint, walls, slabs, flights, rails: this.rails, roofs, pieces: this.pieces, solids: this.solids.filter((s) => s.skin), signs: this.signs, extra: this.extra, hard },
    };
  }
}
