// The hotel in the mountains and the small houses round it, as plans in the form of the houses with rooms
// (src/data/houses.js). Robin, 2026-12-26: "Now i want you to make a level, which is a massive hotel in the
// mountains... The hotel should have a big basement, and some smaller houses around. Secret tunnels connecting.
// There should be a grand reception and big grand stairs." Which rooms there are, every size and what stands in
// them is Wade, GD's ("mine"); how it all looks is a stand-in until Virgil, AD's.
//
// A plan's own metres: x east, y up from the mesa's top, z south; the front is to +z (the level sets every one
// down with "front": "s" and says how high the mesa lies with "y"). The words on a box ("see", "rail", "bars",
// "air", "hid"), the tint in its ninth place and `trim` (for the eye alone) are the cars' (src/data/cars.js).
// More here: a door of kind "secret" (a hidden door, with its "look" and "name"), and `even`: the picture paints
// every box of the plan alike, so a wall cut round its windows is one wall.

import { cut } from './land.js';

/** The hotel's sizes: half its width and depth, the tops of its floors, the veranda's depth. */
export const HOTEL = { X: 23, Z: 13, BF: -3.2, G: 0.6, F1: 5.0, F2: 8.6, RF: 12.2, porch: 3 };

const { X, Z, BF, G, F1, F2, RF } = HOTEL;
const WO = 0.3; // an outer wall
const WI = 0.2; // a wall between rooms
const SLAB = 0.25;

// Tints, each over its material's own colour. No red on a wall, a seat or a carpet (Virgil, AD, 2026-12-26).
const INK = [0.2, 0.2, 0.21];
const BRASS = [1.1, 0.8, 0.3];
const TEAL = [0.26, 0.5, 0.5];
const OCHRE = [0.86, 0.62, 0.28];
const BROWN = [0.5, 0.34, 0.22];
const GREEN = [0.34, 0.48, 0.34];
const SAGE = [0.62, 0.72, 0.6];
const SKY = [0.62, 0.74, 0.82];
const LINEN = [1.08, 1.06, 1.0];
const WARM = [1.9, 1.45, 0.8]; // a lamp's glass, a lit blind
const PALE = [1.3, 1.2, 1.05]; // light wood, over the dark wood
const CEIL = [1.0, 0.97, 0.88];
const SOOT = [0.3, 0.3, 0.32];
const MARBLE = [1.05, 1.02, 0.95];
const SLATE = [0.42, 0.44, 0.46];
const GOLD = [1.0, 0.84, 0.5];

/** What a room's walls wear on the inside: paper over a dado of wood. `dado: null` is a plain painted wall. */
const WEAR = {
  lobby: { paper: [1.0, 0.88, 0.62], dado: [1.15, 0.95, 0.75] },
  dining: { paper: [0.5, 0.7, 0.68], dado: [1.1, 0.95, 0.8] },
  saloon: { paper: [0.92, 0.7, 0.36], dado: [0.9, 0.75, 0.6] },
  office: { paper: [0.46, 0.58, 0.44], dado: [1.0, 0.85, 0.7] },
  kitchen: { paper: [1.0, 0.98, 0.9], dado: null },
  hall: { paper: [0.96, 0.9, 0.74], dado: [1.1, 0.95, 0.8] },
  teal: { paper: [0.56, 0.74, 0.72], dado: [1.1, 0.95, 0.8] },
  ochre: { paper: [0.96, 0.78, 0.46], dado: [1.1, 0.95, 0.8] },
  sage: { paper: SAGE, dado: [1.1, 0.95, 0.8] },
  sky: { paper: SKY, dado: [1.1, 0.95, 0.8] },
  suite: { paper: [0.36, 0.5, 0.5], dado: [0.85, 0.7, 0.55] },
  ball: { paper: [1.08, 1.0, 0.8], dado: [1.25, 1.1, 0.9] },
  ballTop: { paper: [1.08, 1.0, 0.8], dado: null },
  games: { paper: [0.36, 0.52, 0.42], dado: [0.82, 0.64, 0.5] },
  smoke: { paper: [0.62, 0.46, 0.32], dado: [0.72, 0.54, 0.42] },
  library: { paper: [0.3, 0.42, 0.36], dado: [0.7, 0.52, 0.4] },
  shut: { paper: [0.6, 0.6, 0.55], dado: [0.6, 0.5, 0.42] },
  garden: { paper: [1.05, 1.05, 0.98], dado: null },
  plain: { paper: [0.98, 0.95, 0.86], dado: null },
};
const ROOM_WEAR = ['teal', 'ochre', 'sage', 'sky'];
const GILT = [1.25, 0.95, 0.45];
const GX = 18.2; // on the first floor east: where the games room ends and the smoking lounge begins
const BALC = 4.4; // how far south the band's balcony reaches over the ballroom
const KERB = 0.12; // the coal yard's ground over the mesa
const ENGINE_BOX = [14.4, 3.2, 16.8, 4.4]; // the steam engine in the cellar: x0, z0, x1, z1
/** The coal chute: the crawl's middle line and the shaft's middle; and the ground in the yard that is the plan's own. */
const CHUTE = { z: 1.7, shaft: 26.4 };
export const COAL_YARD = [CHUTE.shaft - 1.6, CHUTE.z - 1.5, CHUTE.shaft + 2.2, CHUTE.z + 1.5];

function plan(name, size, paint, build) {
  const p = { name, drawn: false, even: true, size, paint, boxes: [], trim: [], doors: [], hatches: [], ladders: [], panes: [], lamps: [], things: [], posts: [], rooms: [], walls: [], slabs: [], flights: [], beds: [], pictures: [], rugs: [], hangs: [], seats: [], drapes: [], palms: [], cases: [], sheets: [], nailed: [], greens: [] };
  const lo = Math.min;
  const hi = Math.max;
  const t = {
    p,
    box: (x0, y0, z0, x1, y1, z1, mat, how = null, tint = null) => {
      const b = [lo(x0, x1), y0, lo(z0, z1), hi(x0, x1), y1, hi(z0, z1), mat];
      if (how || tint) b.push(how);
      if (tint) b.push(tint);
      p.boxes.push(b);
    },
    trim: (x0, y0, z0, x1, y1, z1, mat, tint = null, sky) => p.trim.push([lo(x0, x1), y0, lo(z0, z1), hi(x0, x1), y1, hi(z0, z1), mat, tint, sky]),
    /** A round bar standing up; `r1` its radius at the top (0: a cone). */
    pole: (x, y0, y1, z, r, mat = 'iron', tint = INK, r1 = r, sky) => p.trim.push({ up: true, x, y0, y1, z, r, r1, mat, tint, sky }),
    /** A round bar lying north to south, and one lying east to west. */
    bar: (x, y, z0, z1, r, mat = 'iron', tint = INK, sky) => p.trim.push({ along: true, x, y, z0, z1, r, mat, tint, sky }),
    cross: (x0, x1, y, z, r, mat = 'iron', tint = INK, sky) => p.trim.push({ across: true, x0, x1, y, z, r, mat, tint, sky }),
    /** A hand rail, and the air over it so that nobody jumps onto it and walks off (src/data/cars.js). */
    rail: (x0, z0, x1, z1, y, high = 1.0) => {
      const a = [lo(x0, x1), lo(z0, z1), hi(x0, x1), hi(z0, z1)];
      if (a[2] - a[0] < 0.08) a[2] = a[0] + 0.08;
      if (a[3] - a[1] < 0.08) a[3] = a[1] + 0.08;
      p.boxes.push([a[0], y, a[1], a[2], y + high, a[3], 'wood', 'rail']);
      p.boxes.push([a[0], y + high, a[1], a[2], y + high + 0.65, a[3], 'wood', 'air']);
    },
    thing: (kind, x, z, y, more = {}) => p.things.push({ kind, x, y, z, ...more }),
    post: (name, x, z, face, y) => p.posts.push({ name, x, y, z, face }),
    lamp: (x, z, y, kind = 'lamp', own = false) => p.lamps.push(own ? { x, y, z, kind, own: true } : { x, y, z, kind }),
    room: (name, x0, z0, x1, z1, y) => p.rooms.push({ name, rect: [lo(x0, x1), lo(z0, z1), hi(x0, x1), hi(z0, z1)], y }),
    /** A floor: a slab with its top at `top`, with holes cut in it. */
    slab: (x0, z0, x1, z1, top, holes = [], mat = 'floor', thick = SLAB, tint = null) => {
      p.slabs.push({ r: [lo(x0, x1), lo(z0, z1), hi(x0, x1), hi(z0, z1)], y1: top, y0: top - thick, holes, mat });
      for (const r of cut([lo(x0, x1), lo(z0, z1), hi(x0, x1), hi(z0, z1)], holes)) { t.box(r[0], top - thick, r[1], r[2], top, r[3], mat, null, tint); p.boxes.at(-1).by = 'slab'; }
    },
    /**
     * A flight of steps 0.2 m high in the rectangle, climbing `dir` (n, s, w, e) from y0 to y1. `base`: how far
     * down each step is solid (left out: a board a quarter of a metre thick, with room under the flight).
     */
    flight: (dir, x0, z0, x1, z1, y0, y1, o = {}) => {
      const n = Math.max(1, Math.round((y1 - y0) / 0.2));
      p.flights.push({ dir, x0: lo(x0, x1), z0: lo(z0, z1), x1: hi(x0, x1), z1: hi(z0, z1), y0, y1, n, base: o.base ?? null, mat: o.mat ?? 'floor' });
      const b0 = p.boxes.length;
      queueMicrotask(() => { for (let i = b0; i < b0 + n; i++) p.boxes[i].by = 'flight'; });
      for (let i = 0; i < n; i++) {
        const a = i / n;
        const b = (i + 1) / n;
        const top = y0 + ((i + 1) * (y1 - y0)) / n;
        const foot = o.base ?? top - 0.26;
        const mat = o.mat ?? 'floor';
        if (dir === 'n') t.box(x0, foot, z1 - (z1 - z0) * b, x1, top, z1 - (z1 - z0) * a, mat, null, o.tint ?? null);
        else if (dir === 's') t.box(x0, foot, z0 + (z1 - z0) * a, x1, top, z0 + (z1 - z0) * b, mat, null, o.tint ?? null);
        else if (dir === 'w') t.box(x1 - (x1 - x0) * b, foot, z0, x1 - (x1 - x0) * a, top, z1, mat, null, o.tint ?? null);
        else t.box(x0 + (x1 - x0) * a, foot, z0, x0 + (x1 - x0) * b, top, z1, mat, null, o.tint ?? null);
      }
    },
    /**
     * A wall along x at z = c (axis "x") or along z at x = c (axis "z"), from a0 to a1 and y0 to y1, with holes:
     * [{ at, w, y0, y1, door: {...} | undefined, glass }]. `o`: mat, w (how thick), tint, and what its two faces wear
     * inside a room: `a` the face to the north or the west, `b` the one to the south or the east (WEAR).
     */
    wall: (axis, c, a0, a1, y0, y1, holes = [], o = {}) => {
      p.walls.push({ axis, c, a0: lo(a0, a1), a1: hi(a0, a1), y0, y1, holes, w: o.w ?? WI, mat: o.mat ?? 'planks' });
      const n0 = p.boxes.length;
      const w = o.w ?? WI;
      const half = w / 2;
      const mat = o.mat ?? 'planks';
      const put = (u0, u1, v0, v1) => {
        if (u1 - u0 < 0.02 || v1 - v0 < 0.02) return;
        if (axis === 'x') t.box(u0, v0, c - half, u1, v1, c + half, mat, null, o.tint ?? null);
        else t.box(c - half, v0, u0, c + half, v1, u1, mat, null, o.tint ?? null);
        for (const [side, wear] of [[-1, o.a], [1, o.b]]) {
          if (!wear) continue;
          const f = c + side * half;
          const g = f + side * 0.012;
          const cutY = wear.dado ? Math.min(v1, Math.max(v0, y0 + 0.95)) : v0;
          const face = (q0, q1, m, tint) => {
            if (q1 - q0 < 0.02) return;
            const [e0, e1] = [u0 === a0 ? 0.004 : 0, u1 === a1 ? 0.004 : 0]; // not quite to the wall's own end, which shows outside
            if (axis === 'x') t.trim(u0 + e0, q0, f, u1 - e1, q1, g, m, tint, 0.5);
            else t.trim(f, q0, u0 + e0, g, q1, u1 - e1, m, tint, 0.5);
          };
          face(cutY, v1, 'cream', wear.paper);
          if (wear.dado) face(v0, cutY, 'darkWood', wear.dado);
        }
      };
      let u = a0;
      for (const h of [...holes].sort((q, r) => q.at - r.at)) {
        const ha = h.at - h.w / 2;
        const hb = h.at + h.w / 2;
        put(u, ha, y0, y1);
        put(ha, hb, y0, h.y0);
        put(ha, hb, h.y1, y1);
        u = hb;
        const x = axis === 'x' ? h.at : c;
        const z = axis === 'x' ? c : h.at;
        if (h.door) p.doors.push({ x, y: h.y0, z, w: h.w, h: h.y1 - h.y0, along: axis, ...h.door });
        if (h.glass) p.panes.push({ x, y: h.y0, z, w: h.w, h: h.y1 - h.y0, along: axis });
        // The frame round the hole, a little proud of both faces; a window has a sill and a cross of bars.
        const out = half + 0.035;
        const edge = o.frame ?? PALE;
        const fr = (q0, r0, q1, r1, deep = out) => {
          if (axis === 'x') t.trim(q0, r0, c - deep, q1, r1, c + deep, o.frameMat ?? 'darkWood', edge);
          else t.trim(c - deep, r0, q0, c + deep, r1, q1, o.frameMat ?? 'darkWood', edge);
        };
        if (h.frame === false) continue;
        const lip = 0.012; // into the hole, over the wall's own end: two faces in one place flicker (Virgil, AD)
        fr(ha - 0.09, h.y0, ha + lip, h.y1 + 0.09);
        fr(hb - lip, h.y0, hb + 0.09, h.y1 + 0.09);
        fr(ha, h.y1 - lip, hb, h.y1 + 0.09);
        if (h.glass) {
          fr(ha - 0.12, h.y0 - 0.07, hb + 0.12, h.y0 + lip, half + 0.09);
          fr(h.at - 0.02, h.y0, h.at + 0.02, h.y1, 0.03);
          fr(ha, (h.y0 + h.y1) / 2 - 0.02, hb, (h.y0 + h.y1) / 2 + 0.02, 0.03);
          // A blind drawn down inside, lit from the room: the window glows at dusk.
          if (h.lit) {
            const inside = h.lit;
            if (axis === 'x') t.trim(ha, h.y0, c + inside * 0.07, hb, h.y1, c + inside * 0.085, 'glow', WARM, 1);
            else t.trim(c + inside * 0.07, h.y0, ha, c + inside * 0.085, h.y1, hb, 'glow', WARM, 1);
          }
        }
      }
      put(u, a1, y0, y1);
      for (let i = n0; i < p.boxes.length; i++) p.boxes[i].by = 'wall';
    },
  };
  build(t);
  return p;
}

/** A door in a wall whose floor is at y. */
const door = (y, at, o = {}) => ({ at, w: o.w ?? 1.05, y0: y, y1: y + (o.h ?? 2.15), ...(o.kind === 'secret' ? { frame: false } : {}), door: { ...(o.id ? { id: o.id } : {}), ...(o.open ? { open: true } : {}), ...(o.locked ? { locked: o.locked } : {}), ...(o.kind ? { kind: o.kind, look: o.look, name: o.name } : {}) } });
/** A way through with no door in it. */
const arch = (y, at, w = 1.4, h = 2.4) => ({ at, w, y0: y, y1: y + h });
/** A window: glass from `sill` to `top` over the floor. `lit`: a lit blind on the side the room is (-1 or 1). */
const pane = (y, at, w = 1.2, sill = 1.0, top = 2.4, lit = 0) => ({ at, w, y0: y + sill, y1: y + top, glass: true, lit });

/** A bed with its head to `head` (n, s, w, e): cover that does not break. */
function bed(t, x, z, y, head, wide = 1.4, tint = LINEN) {
  const alongZ = head === 'n' || head === 's';
  const hx = alongZ ? wide / 2 : 1.02;
  const hz = alongZ ? 1.02 : wide / 2;
  t.box(x - hx, y, z - hz, x + hx, y + 0.46, z + hz, 'darkWood');
  t.trim(x - hx + 0.04, y + 0.46, z - hz + 0.04, x + hx - 0.04, y + 0.6, z + hz - 0.04, 'cloth', tint);
  const s = head === 'n' || head === 'w' ? -1 : 1;
  t.p.beds.push({ x, z, y, head, wide });
  if (alongZ) {
    t.box(x - hx, y, z + s * (hz - 0.08), x + hx, y + 1.15, z + s * hz, 'darkWood');
    t.trim(x - hx + 0.15, y + 0.6, z + s * (hz - 0.55), x + hx - 0.15, y + 0.72, z + s * (hz - 0.14), 'cloth', LINEN);
    t.trim(x - hx + 0.02, y + 0.58, z - s * (hz - 0.02), x + hx - 0.02, y + 0.63, z + s * (hz - 0.7), 'cloth', TEAL);
  } else {
    t.box(x + s * (hx - 0.08), y, z - hz, x + s * hx, y + 1.15, z + hz, 'darkWood');
    t.trim(x + s * (hx - 0.55), y + 0.6, z - hz + 0.15, x + s * (hx - 0.14), y + 0.72, z + hz - 0.15, 'cloth', LINEN);
    t.trim(x - s * (hx - 0.02), y + 0.58, z - hz + 0.02, x + s * (hx - 0.7), y + 0.63, z + hz - 0.02, 'cloth', TEAL);
  }
}

/** A carpet or a runner: for the eye alone. */
const rug = (t, xa, za, xb, zb, y, tint, edge = GOLD) => {
  t.p.rugs.push([Math.min(xa, xb), Math.min(za, zb), Math.max(xa, xb), Math.max(za, zb), y]);
  const [x0, x1] = [Math.min(xa, xb), Math.max(xa, xb)];
  const [z0, z1] = [Math.min(za, zb), Math.max(za, zb)];
  t.trim(x0, y, z0, x1, y + 0.012, z1, 'cloth', edge, 0.4);
  t.trim(x0 + 0.14, y + 0.012, z0 + 0.14, x1 - 0.14, y + 0.02, z1 - 0.14, 'cloth', tint, 0.4);
};

/** A hand rail up the side of a flight, in pieces that climb with it: from a0 (the foot, at y0) to a1 (the head, at y1). */
function climbRail(t, axis, c, a0, a1, y0, y1, pieces = 4) {
  for (let k = 0; k < pieces; k++) {
    const u0 = a0 + ((a1 - a0) * k) / pieces;
    const u1 = a0 + ((a1 - a0) * (k + 1)) / pieces;
    const base = y0 + ((y1 - y0) * k) / pieces;
    const high = (y1 - y0) / pieces + 1.0;
    if (axis === 'z') t.rail(c - 0.04, u0, c + 0.04, u1, base, high);
    else t.rail(u0, c - 0.04, u1, c + 0.04, base, high);
  }
}

const PAINTED = [
  // sky, far land, near land: a mesa at dusk, a valley by day, a river at night, a storm over the plain
  [[1.0, 0.72, 0.48], [0.62, 0.3, 0.2], [0.42, 0.3, 0.2]],
  [[0.62, 0.78, 0.9], [0.42, 0.52, 0.36], [0.7, 0.6, 0.38]],
  [[0.16, 0.2, 0.32], [0.1, 0.12, 0.16], [0.3, 0.36, 0.42]],
  [[0.5, 0.5, 0.52], [0.34, 0.32, 0.3], [0.62, 0.52, 0.3]],
];
/**
 * A picture in a gilt frame on a wall (for the eye only). `axis` 'x': the wall runs east and west and its face is
 * at z = `face`, the picture's middle at x = `at`; 'z' the other way round. `out`: +1 or -1, the way the wall
 * looks. `kind`: 0 to 3 a landscape, 'man' a portrait, 'glass' a mirror.
 */
function picture(t, axis, face, at, y, w, h, out, kind = 0) {
  t.p.pictures.push({ axis, face, at, y, w, h, out, kind });
  const put = (a0, y0, a1, y1, d0, d1, mat, tint) => {
    const f0 = face + out * d0;
    const f1 = face + out * d1;
    if (axis === 'x') t.trim(at + a0, y + y0, f0, at + a1, y + y1, f1, mat, tint, 0.3);
    else t.trim(f0, y + y0, at + a0, f1, y + y1, at + a1, mat, tint, 0.3);
  };
  const b = 0.07; // the frame's width
  const gilt = [1.25, 0.95, 0.45];
  put(-w / 2, 0, w / 2, b, 0, 0.06, 'darkWood', gilt);
  put(-w / 2, h - b, w / 2, h, 0, 0.06, 'darkWood', gilt);
  put(-w / 2, b, -w / 2 + b, h - b, 0, 0.06, 'darkWood', gilt);
  put(w / 2 - b, b, w / 2, h - b, 0, 0.06, 'darkWood', gilt);
  const ih = h - 2 * b;
  if (kind === 'glass') {
    put(-w / 2 + b, b, w / 2 - b, h - b, 0, 0.02, 'cream', [0.6, 0.72, 0.8]);
    return;
  }
  if (kind === 'man') {
    put(-w / 2 + b, b, w / 2 - b, h - b, 0, 0.02, 'cream', [0.24, 0.19, 0.15]);
    put(-w * 0.26, b, w * 0.26, b + ih * 0.42, 0.02, 0.026, 'cream', [0.1, 0.1, 0.12]); // his coat
    put(-w * 0.12, b + ih * 0.42, w * 0.12, b + ih * 0.72, 0.02, 0.026, 'cream', [0.82, 0.62, 0.48]); // his face
    put(-w * 0.2, b + ih * 0.72, w * 0.2, b + ih * 0.78, 0.02, 0.03, 'cream', [0.12, 0.1, 0.09]); // his hat's brim
    put(-w * 0.12, b + ih * 0.78, w * 0.12, b + ih * 0.9, 0.02, 0.03, 'cream', [0.12, 0.1, 0.09]);
    return;
  }
  const [sky, far, near] = PAINTED[kind % PAINTED.length];
  put(-w / 2 + b, b + ih * 0.5, w / 2 - b, h - b, 0, 0.02, 'cream', sky);
  put(-w / 2 + b, b + ih * 0.28, w / 2 - b, b + ih * 0.5, 0, 0.024, 'cream', far);
  put(-w / 2 + b, b, w / 2 - b, b + ih * 0.28, 0, 0.028, 'cream', near);
  // A butte or a hill standing into the sky, off the middle.
  const s = kind % 2 ? -1 : 1;
  put(s * w * 0.08, b + ih * 0.5, s * w * 0.3, b + ih * 0.68, 0, 0.024, 'cream', far);
}

/** A lamp on the wall or hanging: the light, and its glass and iron for the eye. */
function lantern(t, x, z, y, hang = 0) {
  t.p.hangs.push({ x, y, z, hang });
  t.lamp(x, z, y, 'lamp', true);
  t.trim(x - 0.08, y - 0.13, z - 0.08, x + 0.08, y + 0.13, z + 0.08, 'glow', WARM, 1);
  t.trim(x - 0.1, y + 0.13, z - 0.1, x + 0.1, y + 0.17, z + 0.1, 'iron', BRASS);
  t.trim(x - 0.1, y - 0.17, z - 0.1, x + 0.1, y - 0.13, z + 0.1, 'iron', BRASS);
  if (hang > 0) t.pole(x, y + 0.17, y + 0.17 + hang, z, 0.012, 'iron', BRASS);
}

/** A chandelier: a ring of brass with lit glasses, hung on a chain. Its light is one lamp in the middle. */
function chandelier(t, x, z, y, r, top) {
  t.p.hangs.push({ x, y, z, r, top });
  t.lamp(x, z, y, 'lamp', true);
  t.pole(x, y + 0.1, top, z, 0.02, 'iron', BRASS);
  t.pole(x, y - 0.05, y + 0.05, z, r, 'iron', BRASS, r);
  t.pole(x, y - 0.03, y + 0.07, z, r - 0.07, 'iron', INK, r - 0.07);
  t.pole(x, y + 0.3, y + 0.38, z, r * 0.55, 'iron', BRASS, r * 0.55);
  const n = Math.max(6, Math.round(r * 9));
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2;
    const cx = x + Math.cos(a) * r;
    const cz = z + Math.sin(a) * r;
    t.trim(cx - 0.05, y + 0.05, cz - 0.05, cx + 0.05, y + 0.24, cz + 0.05, 'glow', WARM, 1);
  }
}

/** A table laid for a meal with chairs round it. */
function laid(t, x, z, y, chairs = 4) {
  t.thing('roundtable', x, z, y, { look: 'laid-round' });
  t.trim(x - 0.5, y + 0.77, z - 0.5, x + 0.5, y + 0.785, z + 0.5, 'cloth', LINEN);
  const at = [[0.82, 0, 270], [-0.82, 0, 90], [0, 0.82, 0], [0, -0.82, 180]];
  for (let k = 0; k < chairs; k++) t.thing('chair', x + at[k][0], z + at[k][1], y, { rot: at[k][2] });
  t.thing('plate', x + 0.28, z + 0.05, y + 0.79);
  t.thing('plate', x - 0.28, z - 0.05, y + 0.79);
  t.thing('glass', x + 0.05, z + 0.3, y + 0.79);
  t.thing('bottle', x - 0.02, z - 0.02, y + 0.79);
}

/** A guest room: a bed by the window, a wardrobe, a washstand with its jug and mirror, a trunk, a table and chair. */
function guestRoom(t, x0, z0, x1, z1, y, far, k) {
  // `far`: the outer wall the window is in (n or s); the door is in the other.
  const s = far === 's' ? 1 : -1;
  const zf = far === 's' ? z1 : z0; // the window's wall
  const zn = far === 's' ? z0 : z1; // the corridor's wall
  const cx = (x0 + x1) / 2;
  bed(t, x0 + 0.95, zf - s * 1.5, y, far, 1.4, k % 2 ? LINEN : [1.0, 0.95, 0.8]);
  t.thing('sidetable', x0 + 2.05, zf - s * 0.55, y);
  t.thing('lamp', x0 + 2.05, zf - s * 0.55, y + 0.66);
  t.thing('wardrobe', x1 - 0.48, zf - s * 4.0, y, { rot: 90 });
  t.thing('washstand', x1 - 0.42, zf - s * 6.0, y, { rot: 90 });
  t.thing('jug', x1 - 0.42, zf - s * 6.0, y + 0.8);
  t.thing('mirror', x1 - 0.14, zf - s * 6.0, y + 1.25, { rot: 90 });
  t.thing('trunk', x0 + 0.62, zf - s * 3.2, y, { rot: 90 });
  t.thing(k % 3 === 0 ? 'roundtable' : 'table', x0 + 1.1, zn + s * 2.6, y);
  t.thing('chair', x0 + 1.1, zn + s * 3.5, y, { rot: s > 0 ? 0 : 180 });
  t.thing('chair', x0 + 2.15, zn + s * 2.6, y, { rot: 270 });
  if (k % 2) t.thing('screen', cx + 0.4, zf - s * 3.4, y);
  rug(t, x0 + 1.9, zf - s * 3.0, x1 - 1.2, zf - s * 0.9, y, ROOM_WEAR[k % 4] === 'teal' ? TEAL : ROOM_WEAR[k % 4] === 'ochre' ? OCHRE : GREEN);
  lantern(t, cx, (z0 + z1) / 2, y + 2.75, 0.3);
}

/** A palm in a tub: the tub stops a man, the leaves are for the eye. */
function palm(t, x, z, y) {
  t.p.palms.push({ x, z, y });
  t.box(x - 0.3, y, z - 0.3, x + 0.3, y + 0.55, z + 0.3, 'darkWood', null, [0.7, 0.5, 0.4]);
  for (let k = 0; k < 7; k++) {
    const a = k * 0.9;
    t.trim(x + Math.cos(a) * 0.1 - 0.05, y + 0.55, z + Math.sin(a) * 0.1 - 0.05, x + Math.cos(a) * 0.55 + 0.05, y + 1.3 + (k % 3) * 0.3, z + Math.sin(a) * 0.55 + 0.05, 'cloth', [0.36, 0.5, 0.32], 0.5);
  }
}

/** A case of books against a wall or standing free: along `axis`, its back at `back` and its front at `front`. Cover that does not break. */
function bookcase(t, axis, back, front, a0, a1, y, h = 2.6) {
  t.p.cases.push({ axis, back, front, a0, a1, y, h });
  const wood = [0.9, 0.75, 0.6];
  if (axis === 'x') t.box(a0, y, back, a1, y + h, front, 'darkWood', null, wood);
  else t.box(back, y, a0, front, y + h, a1, 'darkWood', null, wood);
  const out = front > back ? 1 : -1;
  const n = Math.floor((a1 - a0 - 0.1) / 0.2);
  for (let r = 0; r * 0.48 + 0.7 < h; r++) {
    for (let k = 0; k < n; k++) {
      const u = a0 + 0.08 + k * 0.2;
      const y0 = y + 0.2 + r * 0.48;
      const y1 = y0 + 0.3 + ((k + r) % 3) * 0.04;
      const tint = [GREEN, BROWN, TEAL, OCHRE][(k * 7 + r * 3) % 4];
      if (axis === 'x') t.trim(u, y0, front, u + 0.15, y1, front + out * 0.03, 'cloth', tint, 0.4);
      else t.trim(front, y0, u, front + out * 0.03, y1, u + 0.15, 'cloth', tint, 0.4);
    }
  }
}

/** Something left under a dust sheet: cover that does not break. */
function sheeted(t, x0, z0, x1, z1, y, h) {
  t.p.sheets.push({ x0, z0, x1, z1, y, h });
  t.box(x0, y, z0, x1, y + h, z1, 'cloth', null, [0.82, 0.8, 0.74]);
  t.trim(x0 - 0.06, y, z0 - 0.06, x1 + 0.06, y + h * 0.45, z1 + 0.06, 'cloth', [0.72, 0.7, 0.64], 0.4);
}

/** A window or a door nailed shut with boards, for the eye: on a wall along `axis` whose face is at `face`. */
function boarded(t, axis, face, at, y, w, h, out) {
  t.p.nailed.push({ axis, face, at, y, w, h, out });
  const put = (a0, y0, a1, y1, d, mat, tint) => {
    if (axis === 'x') t.trim(at + a0, y + y0, face, at + a1, y + y1, face + out * d, mat, tint, 0.5);
    else t.trim(face, y + y0, at + a0, face + out * d, y + y1, at + a1, mat, tint, 0.5);
  };
  put(-w / 2, 0, w / 2, h, 0.02, 'darkWood', [0.45, 0.4, 0.36]);
  for (const [k, lift] of [[0.16, 0.03], [0.48, -0.02], [0.78, 0.04]]) put(-w / 2 - 0.12, h * k + lift, w / 2 + 0.12, h * k + lift + 0.16, 0.05, 'planks', [0.8, 0.74, 0.62]);
}

/** A bed of green in a stone kerb: the kerb stops a man, the leaves are for the eye. */
function plantBed(t, x0, z0, x1, z1, y, n = 3) {
  t.p.greens.push({ x0, z0, x1, z1, y, n });
  t.box(x0, y, z0, x1, y + 0.45, z1, 'stone');
  t.trim(x0 + 0.06, y + 0.45, z0 + 0.06, x1 - 0.06, y + 0.5, z1 - 0.06, 'cloth', [0.3, 0.22, 0.16], 0.5);
  const long = x1 - x0 > z1 - z0;
  for (let k = 0; k < n; k++) {
    const a = (k + 0.5) / n;
    const cx = long ? x0 + (x1 - x0) * a : (x0 + x1) / 2;
    const cz = long ? (z0 + z1) / 2 : z0 + (z1 - z0) * a;
    const high = 0.5 + ((k * 5) % 4) * 0.28;
    const r = 0.26 + (k % 2) * 0.08;
    t.trim(cx - r, y + 0.5, cz - r, cx + r, y + 0.5 + high, cz + r, 'cloth', [[0.3, 0.46, 0.28], [0.38, 0.52, 0.3], [0.26, 0.4, 0.3]][k % 3], 0.5);
    t.trim(cx - r * 0.6, y + 0.5 + high, cz - r * 0.6, cx + r * 0.6, y + 0.72 + high, cz + r * 0.6, 'cloth', [0.42, 0.56, 0.3], 0.5);
    if (k % 2) t.trim(cx - 0.1, y + 0.7 + high, cz - 0.1, cx + 0.1, y + 0.86 + high, cz + 0.1, 'cloth', [[1.1, 0.8, 0.4], [1.0, 0.95, 0.85]][(k >> 1) % 2], 0.5);
  }
}

/** Curtains either side of a window or a door, under a pelmet (for the eye). As `picture`; `h` is from `y` up. */
function drape(t, axis, face, at, y, w, h, out, tint = [0.24, 0.42, 0.44]) {
  t.p.drapes.push({ axis, face, at, y, w, h, out });
  const put = (a0, y0, a1, y1, d0, d1, c) => {
    const f0 = face + out * d0;
    const f1 = face + out * d1;
    if (axis === 'x') t.trim(at + a0, y + y0, f0, at + a1, y + y1, f1, 'cloth', c, 0.4);
    else t.trim(f0, y + y0, at + a0, f1, y + y1, at + a1, 'cloth', c, 0.4);
  };
  put(-w / 2 - 0.32, 0.05, -w / 2 + 0.02, h, 0.045, 0.12, tint);
  put(w / 2 - 0.02, 0.05, w / 2 + 0.32, h, 0.045, 0.12, tint);
  put(-w / 2 - 0.38, h - 0.04, w / 2 + 0.38, h + 0.28, 0.045, 0.16, GOLD);
}

/** A stuffed seat `w` wide, an armchair or a sofa, its back to `back` (n, s, w, e): cover that does not break. */
function seat(t, x, z, y, back, w = 0.8, tint = BROWN) {
  t.p.seats.push({ x, z, y, back, w });
  const s = back === 'n' || back === 'w' ? -1 : 1;
  const hw = w / 2;
  const d = 0.42; // half its depth
  const arm = [tint[0] * 0.8, tint[1] * 0.8, tint[2] * 0.8];
  if (back === 'w' || back === 'e') {
    t.box(x - d, y, z - hw, x + d, y + 0.44, z + hw, 'cloth', null, tint);
    t.box(x + s * (d - 0.2), y + 0.44, z - hw, x + s * d, y + 1.0, z + hw, 'cloth', null, tint);
    for (const e of [-1, 1]) t.trim(x - d, y + 0.44, z + e * (hw - 0.14), x + d, y + 0.68, z + e * hw, 'cloth', arm, 0.4);
  } else {
    t.box(x - hw, y, z - d, x + hw, y + 0.44, z + d, 'cloth', null, tint);
    t.box(x - hw, y + 0.44, z + s * (d - 0.2), x + hw, y + 1.0, z + s * d, 'cloth', null, tint);
    for (const e of [-1, 1]) t.trim(x + e * (hw - 0.14), y + 0.44, z - d, x + e * hw, y + 0.68, z + d, 'cloth', arm, 0.4);
  }
}

/** A small room for one: a narrow bed, a washstand, a trunk, a chair, pegs on the wall. The window is north. */
function smallRoom(t, x0, z0, x1, z1, y) {
  bed(t, x0 + 0.62, z0 + 1.2, y, 'n', 1.0, [0.95, 0.9, 0.78]);
  t.thing('sidetable', x0 + 1.5, z0 + 0.45, y);
  t.thing('lamp', x0 + 1.5, z0 + 0.45, y + 0.66);
  t.thing('trunk', x0 + 0.62, z0 + 2.75, y);
  t.thing('washstand', x1 - 0.42, z0 + 3.6, y, { rot: 90 });
  t.thing('jug', x1 - 0.42, z0 + 3.6, y + 0.8);
  t.thing('mirror', x1 - 0.14, z0 + 3.6, y + 1.25, { rot: 90 });
  t.thing('chair', x1 - 0.5, z0 + 5.4, y, { rot: 270 });
  // Pegs on the wall with a coat and a hat.
  t.trim(x0, y + 1.6, z0 + 5.0, x0 + 0.03, y + 1.68, z0 + 6.6, 'darkWood', PALE, 0.3);
  t.trim(x0 + 0.03, y + 0.75, z0 + 5.3, x0 + 0.12, y + 1.62, z0 + 5.75, 'cloth', [0.3, 0.3, 0.34], 0.3);
  t.trim(x0 + 0.03, y + 1.3, z0 + 6.1, x0 + 0.2, y + 1.42, z0 + 6.45, 'cloth', BROWN, 0.3);
  picture(t, 'z', x1, z0 + 7.6, y + 1.5, 0.8, 0.6, -1, 3);
  rug(t, x0 + 1.25, z0 + 1.0, x1 - 1.0, z0 + 3.0, y, SKY);
  lantern(t, (x0 + x1) / 2, (z0 + z1) / 2, y + 2.75, 0.3);
}

/** A big room: a wide bed, two wardrobes, a dresser with its mirror, a sofa and a table by the door, a desk. */
function bigRoom(t, x0, z0, x1, z1, y) {
  const bx = x0 + 2.3;
  bed(t, bx, z0 + 1.2, y, 'n', 1.9, [0.62, 0.72, 0.6]);
  for (const s of [-1, 1]) {
    t.thing('sidetable', bx + s * 1.3, z0 + 0.45, y);
    t.thing('lamp', bx + s * 1.3, z0 + 0.45, y + 0.66);
  }
  t.thing('trunk', bx - 0.5, z0 + 2.75, y);
  t.thing('trunk', bx + 0.55, z0 + 2.75, y);
  t.thing('wardrobe', x1 - 0.48, z0 + 3.4, y, { rot: 90 });
  t.thing('wardrobe', x1 - 0.48, z0 + 4.8, y, { rot: 90 });
  t.thing('washstand', x1 - 0.42, z0 + 0.9, y, { rot: 90 });
  t.thing('jug', x1 - 0.42, z0 + 0.9, y + 0.8);
  t.thing('screen', x1 - 1.5, z0 + 1.9, y);
  t.thing('dresser', x0 + 0.4, z0 + 4.6, y, { rot: 90 });
  t.thing('mirror', x0 + 0.14, z0 + 4.6, y + 1.3, { rot: 90 });
  t.thing('jug', x0 + 0.4, z0 + 4.3, y + 0.95);
  // By the door: a sofa against the wall, a round table and two chairs; a desk under a picture.
  seat(t, x0 + 0.47, z1 - 3.6, y, 'w', 2.0, SAGE);
  t.thing('roundtable', x0 + 2.0, z1 - 3.6, y);
  t.thing('chair', x0 + 2.82, z1 - 3.6, y, { rot: 270 });
  t.thing('chair', x0 + 2.0, z1 - 2.78, y, { rot: 0 });
  t.thing('bottle', x0 + 2.1, z1 - 3.7, y + 0.77);
  t.thing('glass', x0 + 1.8, z1 - 3.5, y + 0.77);
  t.thing('table', x1 - 0.55, z1 - 2.6, y, { rot: 90 });
  t.thing('chair', x1 - 1.3, z1 - 2.6, y, { rot: 90 });
  t.thing('lamp', x1 - 0.5, z1 - 2.2, y + 0.77);
  picture(t, 'z', x1, z1 - 2.6, y + 1.5, 1.0, 0.7, -1, 1);
  picture(t, 'z', x0, z1 - 3.6, y + 1.6, 1.4, 0.9, 1, 0);
  rug(t, x0 + 1.0, z0 + 2.4, x1 - 1.3, z1 - 1.6, y, GREEN);
  lantern(t, bx, z0 + 4.2, y + 2.75, 0.3);
  lantern(t, (x0 + x1) / 2, z1 - 3.2, y + 2.75, 0.3);
}

/** A room with two narrow beds, for the children of the family next door: a rocking horse, blocks on the floor. */
function twinRoom(t, x0, z0, x1, z1, y) {
  for (const x of [x0 + 0.62, x1 - 0.62]) bed(t, x, z0 + 1.2, y, 'n', 1.0, [1.0, 0.92, 0.7]);
  t.thing('sidetable', (x0 + x1) / 2, z0 + 0.45, y);
  t.thing('lamp', (x0 + x1) / 2, z0 + 0.45, y + 0.66);
  t.thing('trunk', x0 + 0.62, z0 + 2.75, y);
  t.thing('trunk', x1 - 0.62, z0 + 2.75, y);
  t.thing('washstand', x1 - 0.42, z0 + 4.6, y, { rot: 90 });
  t.thing('jug', x1 - 0.42, z0 + 4.6, y + 0.8);
  t.thing('mirror', x1 - 0.14, z0 + 4.6, y + 1.25, { rot: 90 });
  t.thing('wardrobe', x1 - 0.48, z0 + 6.4, y, { rot: 90 });
  t.thing('roundtable', x1 - 1.4, z1 - 2.2, y);
  t.thing('stool', x1 - 2.25, z1 - 2.2, y);
  t.thing('stool', x1 - 1.4, z1 - 3.05, y);
  // The rocking horse.
  const hx = x0 + 1.3;
  const hz = z0 + 5.2;
  t.trim(hx - 0.42, y + 0.42, hz - 0.11, hx + 0.3, y + 0.66, hz + 0.11, 'darkWood', [1.2, 1.05, 0.85], 0.3);
  t.trim(hx + 0.2, y + 0.6, hz - 0.07, hx + 0.36, y + 0.95, hz + 0.07, 'darkWood', [1.2, 1.05, 0.85], 0.3);
  t.trim(hx + 0.26, y + 0.86, hz - 0.07, hx + 0.56, y + 1.0, hz + 0.07, 'darkWood', [1.2, 1.05, 0.85], 0.3);
  for (const dx of [-0.32, 0.2]) for (const dz of [-0.1, 0.1]) t.pole(hx + dx, y + 0.07, y + 0.44, hz + dz, 0.025, 'darkWood', PALE);
  for (const dz of [-0.13, 0.13]) t.trim(hx - 0.6, y, hz + dz - 0.025, hx + 0.6, y + 0.07, hz + dz + 0.025, 'darkWood', TEAL, 0.3);
  t.trim(hx - 0.2, y + 0.66, hz - 0.12, hx + 0.08, y + 0.7, hz + 0.12, 'cloth', OCHRE, 0.3);
  for (const [dx, dz, c] of [[1.0, 0.5, OCHRE], [1.2, 0.3, TEAL], [1.15, 0.75, LINEN], [0.8, 0.9, SAGE]]) t.trim(hx + dx, y, hz + dz, hx + dx + 0.1, y + 0.1, hz + dz + 0.1, 'darkWood', c, 0.3);
  picture(t, 'z', x1, z1 - 2.2, y + 1.5, 0.8, 0.6, -1, 1);
  rug(t, x0 + 1.4, z0 + 1.2, x1 - 1.4, z0 + 4.2, y, OCHRE);
  lantern(t, (x0 + x1) / 2, (z0 + z1) / 2, y + 2.75, 0.3);
}

// ---------------------------------------------------------------------------------------------------------
// The hotel. From the front: a veranda with the balcony over it, the lobby through all three floors with the
// grand stairs at its back, the dining room and the kitchen to the west, the saloon and the office to the east,
// above them a ballroom two floors high, rooms for cards and for smoking, bedrooms of more sizes than one, and
// the owner's suite on the second floor to the east; a flat roof with a
// glass lantern over the lobby and a tower at each corner. Under all of it the cellar.
// ---------------------------------------------------------------------------------------------------------

const hotel = plan('The grand hotel', [X * 2, 21, 34.4], { coat: '#cdb98f', post: [1.0, 0.97, 0.9] }, (t) => {
  const p = t.p;
  const zs = Z - WO / 2; // the middle of the south wall
  const xe = X - WO / 2;

  // ---- The cellar: stone, under the whole house. Four hidden doors lead out of it into the tunnels.
  const CW = 0.5;
  const stone = { mat: 'stone', w: CW };
  const hid = (id, at, look, name) => door(BF, at, { id, w: 1.2, h: 2.0, kind: 'secret', look, name });
  t.slab(-X, -Z, X, Z, BF, [], 'stone', 0.3);
  t.wall('x', -Z + CW / 2, -X, X, BF, G - SLAB, [hid('north', 0, 'rack', 'wine rack')], stone);
  t.wall('x', Z - CW / 2, -X, X, BF, G - SLAB, [hid('south', 5, 'stone', 'loose stones')], stone);
  t.wall('z', -X + CW / 2, -Z, Z, BF, G - SLAB, [hid('west', 2, 'shelf', 'shelf')], stone);
  t.wall('z', X - CW / 2, -Z, Z, BF, G - SLAB, [hid('east', 6, 'stone', 'coal bunker'), { at: CHUTE.z, w: 0.9, y0: BF, y1: BF + 1.2, frame: false }], stone);
  // Its rooms: the stores under the kitchen and the dining room, the wine cellar under the lobby, the boiler room
  // under the saloon, and under the office the strongroom behind its bars.
  const cellarTop = G - SLAB;
  t.wall('z', -9, -Z + CW, Z - CW, BF, cellarTop, [door(BF, 4, { w: 1.3, open: true })], { mat: 'stone', w: 0.3 });
  t.wall('z', 9, -Z + CW, Z - CW, BF, cellarTop, [door(BF, 4, { w: 1.3, open: true }), arch(BF, -7, 1.4, 2.2)], { mat: 'stone', w: 0.3 });
  t.wall('x', -1, 9.15, X - CW, BF, cellarTop, [], { mat: 'stone', w: 0.3 });
  // The strongroom's front of bars, with its door.
  t.box(13.96, BF, -Z + CW, 14.04, BF + 2.5, -7.6, 'iron', 'bars');
  t.box(13.96, BF, -6.4, 14.04, BF + 2.5, -1.15, 'iron', 'bars');
  t.box(13.9, BF + 2.5, -Z + CW, 14.1, cellarTop, -1.15, 'stone');
  p.doors.push({ id: 'cage', x: 14, y: BF, z: -7, w: 1.2, h: 2.5, along: 'z', kind: 'bars' });
  t.room('storage', -X, -Z, -9, Z, BF);
  t.room('wine cellar', -9, -Z, 9, Z, BF);
  t.room('engine room', 9, -1, X, Z, BF);
  t.room('vault', 14, -Z, X, -1, BF);
  // Stone piers under the lobby's columns, and beams under the floor.
  for (const s of [-1, 1]) for (const z of [9.5, 3.5, -2.5]) t.box(s * 6.5 - 0.35, BF, z - 0.35, s * 6.5 + 0.35, cellarTop, z + 0.35, 'stone');
  for (let x = -21; x <= 21; x += 3) t.trim(x - 0.1, cellarTop - 0.22, -Z + CW, x + 0.1, cellarTop, Z - CW, 'darkWood', null, 0.2);

  // The stores: crates, barrels, sacks, shelves of jars; a cold room in the corner.
  for (const [x, z] of [[-20.5, 10.6], [-19.5, 10.7], [-20.4, 9.6], [-12.4, -11.2], [-11.4, -11.4], [-16.5, 3.1], [-15.5, 3.0]]) t.thing('crate', x, z, BF);
  t.thing('crate', -20.45, 10.65, BF + 0.9);
  t.thing('crate', -11.9, -11.3, BF + 0.9);
  for (const [x, z] of [[-10.2, 9.8], [-10.3, 10.7], [-11.1, 10.4], [-17.6, -11.6], [-16.8, -11.5], [-21.5, 4.3], [-13.6, -4.6]]) t.thing('barrel', x, z, BF);
  for (const z of [-2, 7]) {
    t.box(-16.6, BF, z - 0.25, -12.2, BF + 1.9, z + 0.25, 'darkWood', null, PALE);
    for (let k = 0; k < 5; k++) t.thing(k % 2 ? 'jug' : 'bottle', -16.2 + k * 0.9, z, BF + 1.9);
    for (const y of [0.55, 1.2]) t.trim(-16.62, BF + y, z - 0.27, -12.18, BF + y + 0.05, z + 0.27, 'darkWood', [0.8, 0.7, 0.6]);
  }
  for (const [x, z] of [[-18.8, -5.2], [-18.2, -5.0], [-18.5, -4.4]]) t.box(x - 0.4, BF, z - 0.3, x + 0.4, BF + 0.45, z + 0.3, 'cloth', null, [0.95, 0.8, 0.56]);
  t.wall('x', 5.2, -X + CW, -17.2, BF, cellarTop, [door(BF, -19.6, { w: 1.0 })], { mat: 'stone', w: 0.3 });
  t.wall('z', -17.2, 5.2, Z - CW, BF, cellarTop, [], { mat: 'stone', w: 0.3 });
  for (const [x, z] of [[-22.0, 12.0], [-21.1, 12.0], [-22.0, 11.1], [-18.0, 12.0]]) t.box(x - 0.4, BF, z - 0.4, x + 0.4, BF + 0.6, z + 0.4, 'cream', null, [0.8, 0.95, 1.05]);
  for (const x of [-21.5, -20.2, -18.9]) {
    t.pole(x, cellarTop - 0.5, cellarTop - 0.2, 7.4, 0.01, 'iron', INK);
    t.trim(x - 0.14, cellarTop - 1.05, 7.3, x + 0.14, cellarTop - 0.5, 7.5, 'cloth', [0.75, 0.42, 0.34], 0.2);
  }

  // The wine cellar: racks of bottles in rows, great tuns along the north wall.
  for (const x of [-6.4, -3.6, 3.6, 6.4]) {
    for (const [z0, z1] of [[-8.6, -4.4], [0.4, 2.6], [5.4, 8.4]]) {
      if (Math.abs(x) === 6.4 && z0 > 0) continue; // the piers stand there
      t.box(x - 0.28, BF, z0, x + 0.28, BF + 1.35, z1, 'darkWood', null, [0.9, 0.8, 0.7]);
      for (let z = z0 + 0.3; z < z1 - 0.1; z += 0.75) t.thing('bottle', x + (Math.round(z * 4) % 2 ? 0.08 : -0.08), z, BF + 1.35);
      for (const y of [0.3, 0.65, 1.0]) for (let z = z0 + 0.2; z < z1 - 0.05; z += 0.3) for (const s of [-1, 1]) t.trim(x + s * 0.28, BF + y - 0.06, z - 0.05, x + s * 0.3, BF + y + 0.06, z + 0.05, 'iron', [0.25, 0.34, 0.22], 0.2);
    }
  }
  for (const x of [-7, -4.2, 4.2, 7]) {
    t.box(x - 1.0, BF, -Z + CW, x + 1.0, BF + 2.1, -10.6, 'darkWood', 'hid');
    p.trim.push({ along: true, x, y: BF + 1.12, z0: -Z + CW + 0.02, z1: -10.62, r: 1.0, mat: 'darkWood', tint: [1.0, 0.85, 0.7], sky: 0.2 });
    for (const z of [-12.1, -11.0]) p.trim.push({ along: true, x, y: BF + 1.12, z0: z - 0.04, z1: z + 0.04, r: 1.03, mat: 'iron', tint: INK, sky: 0.2 });
    t.trim(x - 0.9, BF, -12.2, x + 0.9, BF + 0.2, -10.9, 'darkWood');
  }
  t.thing('table', 0, 6.5, BF);
  t.thing('bottle', -0.3, 6.5, BF + 0.77);
  t.thing('glass', 0.2, 6.6, BF + 0.77);
  t.thing('glass', 0.4, 6.35, BF + 0.77);
  t.thing('stool', 0, 7.4, BF);
  for (const [x, z] of [[-1.6, 11.6], [-0.8, 11.8], [1.4, 11.7]]) t.thing('barrel', x, z, BF);

  // The boiler room: the furnace with its fire, the coal, the wash tubs, the pipes.
  t.box(18.2, BF, 9.6, 21.4, BF + 2.3, 12.4, 'iron', null, SOOT);
  t.trim(19.2, BF + 0.5, 9.5, 20.4, BF + 1.2, 9.6, 'glow', [2.2, 1.0, 0.35], 1);
  t.lamp(19.8, 9.9, BF + 0.7, 'fire');
  p.trim.push({ up: true, x: 19.8, y0: BF + 2.3, y1: cellarTop, z: 11.0, r: 0.3, r1: 0.3, mat: 'iron', tint: SOOT, sky: 0.2 });
  p.trim.push({ across: true, x0: 9.3, x1: 19.6, y: cellarTop - 0.45, z: 10.2, r: 0.09, mat: 'iron', tint: [0.5, 0.36, 0.26], sky: 0.2 });
  p.trim.push({ along: true, x: 12.0, y: cellarTop - 0.45, z0: -0.8, z1: 10.2, r: 0.07, mat: 'iron', tint: [0.5, 0.36, 0.26], sky: 0.2 });
  for (const [x, z, h] of [[21.7, 4.3, 0.7], [20.7, 3.0, 0.5], [21.6, 3.2, 0.9], [20.5, 0.5, 0.4], [21.8, 0.2, 0.6]]) t.box(x - 0.6, BF, z - 0.6, x + 0.6, BF + h, z + 0.6, 'iron', null, [0.16, 0.16, 0.17]);
  for (const x of [10.6, 12.4]) {
    t.box(x - 0.55, BF, 11.4, x + 0.55, BF + 0.75, 12.4, 'darkWood', null, PALE);
    t.trim(x - 0.47, BF + 0.7, 11.48, x + 0.47, BF + 0.72, 12.32, 'cream', [0.5, 0.62, 0.68], 0.2);
  }
  for (const x of [10.2, 11.2, 12.2, 13.2]) t.trim(x - 0.4, BF + 1.0, 7.99, x + 0.4, BF + 2.3, 8.01, 'cloth', LINEN, 0.3);
  p.trim.push({ across: true, x0: 9.3, x1: 14.2, y: BF + 2.32, z: 8.0, r: 0.012, mat: 'iron', tint: INK, sky: 0.2 });
  t.thing('crate', 16.4, 1.2, BF);
  t.thing('barrel', 15.2, 11.6, BF);
  t.thing('barrel', 16.0, 11.9, BF);

  // The steam engine beside the boiler (Robin, 2026-12-27: "basement + engine room"): it turns the shaft under
  // the ceiling that drives the pump and the wash house. The box is what stops a man; the rest is for the eye,
  // a stand-in (Virgil, AD draws the engine into this box: 2.4 by 1.2 by 1.4 m).
  {
    const [x0, z0, x1, z1] = ENGINE_BOX;
    const zc = (z0 + z1) / 2;
    const grey = [0.7, 0.7, 0.72];
    t.box(x0, BF, z0, x1, BF + 1.4, z1, 'iron', 'hid');
    t.trim(x0, BF, z0, x1, BF + 0.3, z1, 'stone', grey, 0.2);
    p.trim.push({ across: true, x0: x0 + 0.2, x1: x0 + 1.2, y: BF + 0.72, z: zc, r: 0.3, mat: 'iron', tint: [0.24, 0.34, 0.3], sky: 0.2 });
    for (const x of [x0 + 0.2, x0 + 1.2]) p.trim.push({ across: true, x0: x - 0.04, x1: x + 0.04, y: BF + 0.72, z: zc, r: 0.34, mat: 'iron', tint: BRASS, sky: 0.2 });
    p.trim.push({ across: true, x0: x0 + 1.2, x1: x1 - 0.4, y: BF + 0.72, z: zc, r: 0.035, mat: 'iron', tint: grey, sky: 0.2 });
    p.trim.push({ along: true, x: x1 - 0.4, y: BF + 0.95, z0: z0 + 0.1, z1: z0 + 0.22, r: 0.62, mat: 'iron', tint: SOOT, sky: 0.2 });
    p.trim.push({ along: true, x: x1 - 0.4, y: BF + 0.95, z0: z0 + 0.06, z1: z0 + 0.26, r: 0.12, mat: 'iron', tint: BRASS, sky: 0.2 });
    p.trim.push({ along: true, x: x1 - 0.4, y: BF + 0.95, z0: z0 + 0.1, z1: z1 - 0.1, r: 0.05, mat: 'iron', tint: grey, sky: 0.2 });
    for (const z of [zc - 0.25, z1 - 0.2]) t.trim(x1 - 0.55, BF + 0.3, z - 0.08, x1 - 0.25, BF + 0.98, z + 0.08, 'iron', [0.24, 0.34, 0.3], 0.2);
    t.pole(x0 + 0.7, BF + 1.02, BF + 1.5, zc, 0.02, 'iron', BRASS);
    for (const s of [-1, 1]) t.pole(x0 + 0.7 + s * 0.14, BF + 1.3, BF + 1.4, zc, 0.05, 'iron', BRASS, 0.05, 0.2);
    // The belt up to the shaft, and the steam pipe from the boiler.
    t.trim(x1 - 0.44, BF + 1.5, z0 + 0.13, x1 - 0.36, cellarTop - 0.3, z0 + 0.19, 'cloth', BROWN, 0.2);
    p.trim.push({ across: true, x0: 9.3, x1: x1 + 0.2, y: cellarTop - 0.3, z: z0 + 0.16, r: 0.04, mat: 'iron', tint: [0.5, 0.36, 0.26], sky: 0.2 });
    t.pole(x0 + 0.35, BF + 0.9, cellarTop - 0.45, z1 - 0.15, 0.05, 'iron', [0.5, 0.36, 0.26]);
    p.trim.push({ along: true, x: x0 + 0.35, y: cellarTop - 0.45, z0: z1 - 0.15, z1: 10.2, r: 0.05, mat: 'iron', tint: [0.5, 0.36, 0.26], sky: 0.2 });
    t.thing('barrel', x0 - 0.6, z1 - 0.3, BF);
    t.trim(x1 + 0.3, BF, z0 + 0.2, x1 + 0.75, BF + 0.34, z0 + 0.6, 'iron', [0.3, 0.42, 0.26], 0.2);
  }

  // The coal chute (Robin, 2026-12-27: "Hidden places you crawl through"): a hole in the wall behind the coal,
  // 1.2 m high, so only a crouched man gets in (Ctrl). It runs under the yard to a shaft with a ladder, and the
  // shaft comes up under a hatch in the yard east of the house. The outlaws do not use it.
  {
    const z = CHUTE.z;
    const xs = CHUTE.shaft;
    t.box(X, BF - 0.3, z - 0.85, xs + 0.85, BF, z + 0.85, 'stone');
    t.box(X, BF, z - 0.75, xs - 0.55, -0.8, z - 0.45, 'stone');
    t.box(X, BF, z + 0.45, xs - 0.55, -0.8, z + 0.75, 'stone');
    t.box(X, BF + 1.2, z - 0.45, xs - 0.55, -0.8, z + 0.45, 'stone');
    t.box(xs - 0.55, BF, z - 0.85, xs + 0.85, -0.8, z - 0.55, 'stone');
    t.box(xs - 0.55, BF, z + 0.55, xs + 0.85, -0.8, z + 0.85, 'stone');
    t.box(xs + 0.55, BF, z - 0.55, xs + 0.85, -0.8, z + 0.55, 'stone');
    // The yard's ground round the shaft's mouth, a hand higher than the mesa, and what the coal man left.
    for (const r of cut(COAL_YARD, [[xs - 0.55, z - 0.55, xs + 0.55, z + 0.55]])) t.box(r[0], -0.8, r[1], r[2], KERB, r[3], 'stone');
    p.ladders.push({ id: 'coal', x: xs + 0.5, z, y0: BF, y1: KERB, face: 'e' });
    p.hatches.push({ id: 'coal', x: xs, y: KERB, z, w: 1.1, d: 1.1 });
    for (const [dx, dz, h] of [[1.55, -0.85, 0.5], [1.7, 0.1, 0.32]]) t.box(xs + dx - 0.45, KERB, z + dz - 0.45, xs + dx + 0.45, KERB + h, z + dz + 0.45, 'iron', null, [0.16, 0.16, 0.17]);
    for (const [dx, dz] of [[-1.15, 1.0], [-0.5, 1.12]]) t.box(xs + dx - 0.3, KERB, z + dz - 0.2, xs + dx + 0.3, KERB + 0.42, z + dz + 0.2, 'cloth', null, [0.5, 0.42, 0.32]);
    t.thing('barrel', xs + 1.5, z + 1.05, KERB);
  }

  // The vault: the safe, the strong boxes, shelves of ledgers; the ladder from the office comes down here.
  t.box(21.2, BF, -6.4, 22.4, BF + 1.7, -5.2, 'iron', null, [0.3, 0.32, 0.34]);
  t.trim(21.14, BF + 0.75, -5.95, 21.2, BF + 0.95, -5.65, 'iron', BRASS);
  for (const [x, z] of [[16.2, -11.8], [17.4, -11.9], [16.7, -11.75]]) t.thing('trunk', x, z, x === 16.7 ? BF + 0.56 : BF);
  t.box(15.0, BF, -1.7, 19.5, BF + 1.9, -1.2, 'darkWood', null, PALE);
  for (const y of [0.5, 1.0, 1.45]) t.trim(15.05, BF + y, -1.74, 19.45, BF + y + 0.3, -1.7, 'cloth', y === 1.0 ? BROWN : GREEN, 0.2);
  t.thing('table', 18.0, -4.6, BF);
  t.thing('stool', 18.0, -3.8, BF);
  t.thing('lamp', 18.3, -4.6, BF + 0.77);
  // Lamps down here are few.
  for (const [x, z] of [[-16, -6], [-14, 9], [0, -3], [0, 9], [11.5, -7], [18.5, -8], [13, 4]]) lantern(t, x, z, cellarTop - 0.65, 0.3);

  // ---- The ground floor's slab, with the holes down to the cellar: the kitchen's stair, the hatch behind the
  // bar, the ladder in the office's closet.
  const stairHole = [-X + WO, -9.84, -21.3, -3.0];
  const barHole = [19.5, -0.85, 20.5, 0.15];
  const closetHole = [21.5, -Z + WO, X - WO, -11.4];
  t.slab(-X, -Z, X, Z, G, [stairHole, barHole, closetHole], 'floor', SLAB);
  t.flight('s', -X + CW, -9.84, -21.3, -3.0, BF, G, { base: BF, mat: 'stone' });
  t.box(-21.3, BF, -9.84, -21.1, G, -3.0, 'stone');
  t.rail(-21.3, -9.84, -21.22, -3.0, G);
  t.rail(-X + WO, -9.92, -21.22, -9.84, G);
  p.hatches.push({ id: 'bar', x: 20, y: G, z: -0.35, w: 1.0, d: 1.0 });
  p.ladders.push({ id: 'bar', x: 20, z: -0.8, y0: BF, y1: G, face: 'n' });
  p.ladders.push({ id: 'closet', x: 22.1, z: -Z + CW + 0.05, y0: BF, y1: G, face: 'n' });

  // ---- The veranda along the front, the steps up to it, and the balcony over it on its columns.
  const pz = Z + HOTEL.porch;
  t.box(-X, -0.8, Z, X, G - SLAB, pz, 'stone');
  t.slab(-X, Z, X, pz, G, [], 'floor', SLAB);
  for (const [k, top] of [[2, 0.2], [1, 0.4]]) t.box(-4.5, 0, pz, 4.5, top, pz + k * 0.4, 'stone');
  t.slab(-X, Z, X, pz, F1, [], 'floor', SLAB);
  for (const x of [-22.7, -18.2, -13.7, -9.2, -4.7, 4.7, 9.2, 13.7, 18.2, 22.7]) {
    t.box(x - 0.16, G, pz - 0.42, x + 0.16, F1 - SLAB, pz - 0.1, 'post');
    t.trim(x - 0.24, G, pz - 0.5, x + 0.24, G + 0.25, pz - 0.02, 'darkWood', PALE);
    t.trim(x - 0.24, F1 - SLAB - 0.3, pz - 0.5, x + 0.24, F1 - SLAB, pz - 0.02, 'darkWood', PALE);
  }
  for (const s of [-1, 1]) {
    t.rail(s * 4.7, pz - 0.3, s * X, pz - 0.22, G, 0.95);
    t.rail(s * X - s * 0.08, Z, s * X, pz - 0.22, G, 0.95);
    t.rail(s * X - s * 0.08, Z, s * X, pz, F1, 1.0);
  }
  t.rail(-X, pz - 0.08, X, pz, F1, 1.0);
  for (const x of [-18, -13, 13, 18]) {
    t.thing('bench', x, Z + 0.5, G);
    t.thing('sidetable', x + 1.2, Z + 0.5, G);
  }
  // Tables to sit at on the veranda (Robin, 2026-12-27: "Outdoor areas to sit").
  for (const x of [-20.9, -7.2, 7.2, 20.9]) {
    t.thing('roundtable', x, Z + 1.5, G);
    t.thing('chair', x - 0.82, Z + 1.5, G, { rot: 90 });
    t.thing('chair', x + 0.82, Z + 1.5, G, { rot: 270 });
    t.thing(x > 0 ? 'bottle' : 'jug', x + 0.1, Z + 1.45, G + 0.77);
    t.thing('glass', x - 0.2, Z + 1.6, G + 0.77);
  }
  for (const x of [-9, 9]) lantern(t, x, Z + 0.35, G + 2.6);
  for (const x of [-1.9, 1.9]) lantern(t, x, Z + 0.3, G + 2.9);
  t.trim(-3.2, F1 + 1.05, pz - 0.03, 3.2, F1 + 1.75, pz + 0.03, 'darkWood', PALE);
  t.trim(-3.0, F1 + 1.13, pz + 0.03, 3.0, F1 + 1.67, pz + 0.04, 'cream', [0.3, 0.42, 0.42]);
  for (const x of [-19, -13, -8.5, 8, 14.5, 17.5]) t.thing('chair', x, Z + 1.4, F1, { rot: 0 });
  for (const x of [-18.2, 15.3]) t.thing('sidetable', x, Z + 1.4, F1);

  // ---- The lobby: the reception, through all three floors, with a gallery round it on each floor above.
  const lobby = WEAR.lobby;
  // Its side walls, floor by floor: the ways into the wings.
  for (const s of [-1, 1]) {
    const wing = (north, south) => (s < 0 ? { a: north, b: lobby } : { a: lobby, b: north });
    // Ground: an arch to the stair hall, a double door to the dining room or the saloon.
    t.wall('z', s * 9, -Z, -1, G, F1, [arch(G, -3.3, 1.6, 2.6)], wing(WEAR.hall));
    t.wall('z', s * 9, -1, Z, G, F1, [door(G, 6, { w: 2.0, h: 2.4, open: true })], s < 0 ? { a: WEAR.dining, b: lobby } : { a: lobby, b: WEAR.saloon });
    // Above: an arch to the stair hall, an arch to the corridor.
    for (const [y, top] of [[F1, F2], [F2, RF]]) {
      t.wall('z', s * 9, -Z, 1.3, y, top, [arch(y, -3.3, 1.4, 2.3), arch(y, 0, 2.0, 2.4)], wing(WEAR.hall));
      // South of the corridor: the ballroom on both floors (west); the games room, and over it the suite (east).
      const room = s < 0 ? (y === F1 ? WEAR.ball : WEAR.ballTop) : y === F1 ? WEAR.games : WEAR.suite;
      t.wall('z', s * 9, 1.3, Z, y, top, y === F1 ? [s < 0 ? door(y, 11.6, { id: 'dance side', open: true }) : door(y, 8.6, { open: true })] : [], wing(room));
    }
  }
  // Its front wall: the great door, tall windows, the balcony's door above.
  t.wall('x', zs, -9, 9, G, F1, [door(G, 0, { id: 'front', w: 2.4, h: 2.7 }), pane(G, -5.2, 1.8, 0.9, 3.5), pane(G, 5.2, 1.8, 0.9, 3.5)], { w: WO, a: lobby });
  t.wall('x', zs, -9, 9, F1, F2, [door(F1, 0, { id: 'balcony', w: 1.6, h: 2.3 }), pane(F1, -4.6, 1.4, 0.9, 2.6, -1), pane(F1, 4.6, 1.4, 0.9, 2.6, -1)], { w: WO, a: lobby });
  t.wall('x', zs, -9, 9, F2, RF, [pane(F2, -4.6, 1.4, 0.9, 2.6), pane(F2, 0, 1.4, 0.9, 2.6, -1), pane(F2, 4.6, 1.4, 0.9, 2.6)], { w: WO, a: lobby });
  // Its back wall: three tall windows over the stairs' landing, looking north over the canyon.
  t.wall('x', -zs, -9, 9, G, RF, [-2.1, 0, 2.1].map((x) => ({ at: x, w: 1.5, y0: 4.3, y1: 8.2, glass: true })), { w: WO, b: lobby });

  // The floor of black and white stone, and the carpet from the door to the stairs.
  for (let x = -9; x < 9; x += 1.5) for (let z = -1.5; z < Z - WO; z += 1.5) t.trim(x + 0.01, G, z + 0.01, Math.min(8.9, x + 1.49), G + 0.008, Math.min(Z - WO, z + 1.49), 'cream', (Math.round(x / 1.5) + Math.round(z / 1.5)) % 2 === 0 ? SLATE : MARBLE, 0.5);
  rug(t, -1.5, -1.3, 1.5, 12.2, G + 0.008, TEAL);

  // Six columns carry the galleries.
  for (const s of [-1, 1]) {
    for (const z of [9.5, 3.5, -2.5]) {
      const x = s * 6.5;
      t.box(x - 0.24, G, z - 0.24, x + 0.24, RF - SLAB, z + 0.24, 'post');
      for (const y of [G, F1, F2]) {
        t.trim(x - 0.32, y, z - 0.32, x + 0.32, y + 0.3, z + 0.32, 'darkWood', PALE);
        t.trim(x - 0.34, (y === G ? F1 : y === F1 ? F2 : RF) - SLAB - 0.34, z - 0.34, x + 0.34, (y === G ? F1 : y === F1 ? F2 : RF) - SLAB, z + 0.34, 'darkWood', PALE);
      }
    }
  }

  // The grand stairs: one broad flight up to a landing under the windows, then a flight to each side up to the
  // first floor's gallery.
  const LAND = 3.0;
  const stairTint = [1.05, 0.95, 0.8];
  t.flight('n', -3, -7.5, 3, -1.5, G, LAND, { base: G, tint: stairTint });
  t.box(-3, G, -Z + WO, 3, LAND, -7.5, 'floor', null, stairTint);
  for (const s of [-1, 1]) {
    t.flight(s < 0 ? 'w' : 'e', s < 0 ? -8 : 3, -Z + WO, s < 0 ? -3 : 8, -9.7, LAND, F1, { base: G, tint: stairTint });
    // Along the first flight and the landing's open edges, and down the side flights.
    climbRail(t, 'z', s * 2.96, -1.7, -7.5, G, LAND, 4);
    t.rail(s * 3, -9.7, s * 3 - s * 0.08, -7.5, LAND, 1.0);
    climbRail(t, 'x', -9.66, s * 3, s * 8, LAND, F1, 4);
    // The newel posts at the foot.
    t.box(s * 3 - 0.16, G, -1.7, s * 3 + 0.16, G + 1.35, -1.38, 'darkWood', null, PALE);
    t.trim(s * 3 - 0.2, G + 1.35, -1.74, s * 3 + 0.2, G + 1.43, -1.34, 'darkWood', PALE);
    lantern(t, s * 3, -1.54, G + 1.62);
  }
  rug(t, -1.5, -12.5, 1.5, -1.5, LAND + 0.004, TEAL);
  for (let i = 0; i < 12; i++) t.trim(-1.5, G + (i + 1) * 0.2, -1.5 - (i + 1) * 0.5, 1.5, G + (i + 1) * 0.2 + 0.012, -1.5 - i * 0.5, 'cloth', TEAL, 0.5);

  // The galleries: a strip along each side and across the front on both floors above, and across the back on
  // the second; where the side flights come up there is a corner of floor on the first.
  for (const s of [-1, 1]) {
    t.slab(s * 9, -9.7, s * 6.3, Z, F1);
    t.slab(s * 9, -Z, s * 8, -9.7, F1);
    t.slab(s * 9, -Z, s * 6.3, Z, F2);
    t.rail(s * 6.38, -9.7, s * 6.3, 10.3, F1);
    t.rail(s * 6.38, -10.3, s * 6.3, 10.3, F2);
  }
  t.slab(-6.3, 10.3, 6.3, Z, F1);
  t.slab(-6.3, 10.3, 6.3, Z, F2);
  t.slab(-6.3, -Z, 6.3, -10.3, F2);
  t.rail(-6.3, 10.3, 6.3, 10.38, F1);
  t.rail(-6.3, 10.3, 6.3, 10.38, F2);
  t.rail(-6.3, -10.38, 6.3, -10.3, F2);
  for (const y of [F1, F2]) for (const s of [-1, 1]) rug(t, s * 8.6, -9.0, s * 6.8, 12.4, y, OCHRE);

  // The reception desk under the west gallery, with the board of keys behind it; seats under the east one.
  t.box(-6.9, G, 0.4, -6.4, G + 1.1, 7.6, 'darkWood', null, [1.15, 0.95, 0.75]);
  t.box(-8.85, G, 7.1, -6.4, G + 1.1, 7.6, 'darkWood', null, [1.15, 0.95, 0.75]);
  t.trim(-7.0, G + 1.1, 0.3, -6.3, G + 1.15, 7.7, 'darkWood', PALE);
  t.trim(-8.84, G + 1.3, 2.0, -8.8, G + 2.3, 5.6, 'darkWood', PALE);
  for (let k = 0; k < 18; k++) t.trim(-8.8, G + 1.45 + Math.floor(k / 6) * 0.28, 2.25 + (k % 6) * 0.6, -8.78, G + 1.57 + Math.floor(k / 6) * 0.28, 2.31 + (k % 6) * 0.6, 'iron', BRASS);
  t.trim(-6.8, G + 1.15, 2.2, -6.55, G + 1.19, 2.7, 'cloth', LINEN);
  t.trim(-6.72, G + 1.15, 3.4, -6.58, G + 1.25, 3.54, 'iron', BRASS);
  t.thing('lamp', -6.65, 6.6, G + 1.1);
  t.thing('stool', -7.8, 3.4, G);
  t.thing('trunk', -8.2, 0.9, G, { rot: 90 });
  for (const z of [1.6, 6.4]) t.thing('sidetable', 7.2, z + 1.5, G);
  // What Virgil, AD draws in the lobby and a man must not walk through (his list, assets/models/queen/NOTES.md):
  // felt and not drawn here. The hearth under the east gallery, the easy chairs before it and by the door, two
  // chairs under sheets, the trunks before the desk, the globe, a small table, a bookcase on either side wall.
  // No seat stands across the saloon's door any more (he draws none there).
  for (const [x0, y0, z0, x1, y1, z1, mat] of [
    [8.3, 0.6, 0.05, 8.9, 2.6, 3.15, 'stone'],
    [5.45, 0.6, -0.15, 6.35, 1.6, 0.75, 'cloth'], [5.35, 0.6, 2.45, 6.25, 1.6, 3.35, 'cloth'], [-5.05, 0.6, 10.75, -4.15, 1.6, 11.65, 'cloth'],
    [4.2, 0.6, 9.9, 5.2, 1.8, 10.9, 'cloth'], [7.2, 0.6, 10.4, 8.2, 1.8, 11.4, 'cloth'],
    [-6.0, 0.6, 0.9, -5.0, 1.3, 1.5, 'darkWood'], [-5.9, 0.6, 2.1, -5.3, 1.2, 2.5, 'darkWood'],
    [-5.3, 0.6, -0.7, -4.5, 2.0, 0.1, 'darkWood'], [6.6, 0.6, -0.2, 7.2, 1.3, 0.4, 'darkWood'],
    [8.6, 0.6, -7.65, 9.0, 2.7, -5.75, 'darkWood'], [-9.0, 0.6, -7.65, -8.6, 2.7, -5.75, 'darkWood'],
  ]) t.box(x0, y0, z0, x1, y1, z1, mat, 'hid');
  t.thing('roundtable', 7.0, 4.0, G);
  t.thing('chair', 6.0, 4.0, G, { rot: 90 });
  t.thing('lamp', 7.0, 4.0, G + 0.77);
  // A round table with a great vase in the middle of the floor.
  t.thing('roundtable', 0, 5.0, G);
  t.pole(0, G + 0.77, G + 1.25, 5.0, 0.12, 'cream', [0.5, 0.66, 0.7], 0.2);
  for (let k = 0; k < 7; k++) t.pole(Math.cos(k * 0.9) * 0.14, G + 1.2, G + 1.75 + (k % 3) * 0.1, 5.0 + Math.sin(k * 0.9) * 0.14, 0.02, 'cloth', k % 2 ? [0.5, 0.62, 0.4] : [0.9, 0.78, 0.4], 0.01);
  // Pictures, a clock, palms in tubs.
  for (const [x, z] of [[-8.88, -6.5], [8.88, -6.5]]) t.trim(x - 0.02, G + 1.7, z - 0.9, x + 0.02, G + 2.9, z + 0.9, 'darkWood', [0.7, 0.62, 0.5]);
  for (const [x, z] of [[-8.2, 12.0], [8.2, 12.0], [-3.9, -1.9], [3.9, -1.9]]) {
    t.box(x - 0.3, G, z - 0.3, x + 0.3, G + 0.55, z + 0.3, 'darkWood', null, [0.7, 0.5, 0.4]);
    for (let k = 0; k < 7; k++) {
      const a = k * 0.9;
      t.trim(x + Math.cos(a) * 0.1 - 0.05, G + 0.55, z + Math.sin(a) * 0.1 - 0.05, x + Math.cos(a) * 0.55 + 0.05, G + 1.3 + (k % 3) * 0.3, z + Math.sin(a) * 0.55 + 0.05, 'cloth', [0.36, 0.5, 0.32], 0.5);
    }
  }
  // The great chandelier, and lamps under the galleries.
  chandelier(t, 0, 3.5, F2 - 0.6, 1.5, RF + 3.0);
  for (const s of [-1, 1]) for (const z of [0.5, 6.5]) lantern(t, s * 7.8, z, F1 - SLAB - 0.55, 0.25);
  for (const y of [F1, F2]) for (const s of [-1, 1]) for (const z of [-6.5, 0.5, 6.5]) lantern(t, s * 8.75, z, y + 2.2);
  t.room('lobby', -9, -Z, 9, Z, G);

  // ---- The two stair halls, one in each wing behind the lobby: a stair of two flights from floor to floor.
  for (const s of [-1, 1]) {
    const xi0 = s * 9.1; // towards the lobby
    const xi1 = s * 10.9;
    const xo0 = s * 11.1;
    const xo1 = s * 12.9;
    const hall = WEAR.hall;
    const well = [Math.min(xi0, xo1), -Z + WO, Math.max(xi0, xo1), -5.5];
    // Ground to first: up the inner half to a landing at the back wall, back down the hall on the outer half.
    t.flight('n', xi0, -8.8, xi1, -5.5, G, 2.8, { base: G });
    t.slab(xi0, -Z + WO, xo1, -8.8, 2.8);
    t.flight('s', xo0, -8.8, xo1, -5.5, 2.8, F1);
    t.flight('n', xi0, -8.2, xi1, -5.5, F1, 6.8);
    t.slab(xi0, -Z + WO, xo1, -8.2, 6.8);
    t.flight('s', xo0, -8.2, xo1, -5.5, 6.8, F2);
    t.box(xi1, G, -8.8, xo0, F2 + 1.0, -5.5, 'planks', null, [1.0, 0.92, 0.78]);
    t.rail(xi0, -5.58, xi1, -5.5, F2);
    // The halls' floors above, round the well.
    for (const y of [F1, F2]) t.slab(s * 9, -Z, s * 13, -1.2, y, [well]);
    // Walls: to the kitchen or the office on the ground floor, to a guest's room above; the back wall's windows.
    t.wall('z', s * 13, -Z, -1, G, F1, [door(G, -3.0)], s < 0 ? { a: WEAR.kitchen, b: hall } : { a: hall, b: WEAR.office });
    t.wall('x', -1, s < 0 ? -13 : 9, s < 0 ? -9 : 13, G, F1, [], s < 0 ? { a: hall, b: WEAR.dining } : { a: hall, b: WEAR.saloon });
    // The back wall in three pieces, a window to each of the upper two (the tool cuts one hole in a column of
    // wall). Under the landing a door to the wing behind (Robin, 2026-12-27: "multiple entrances").
    const back = (y0, y1, holes, o) => t.wall('x', -zs, s < 0 ? -13 : 9, s < 0 ? -9 : 13, y0, y1, holes, { w: WO, ...o });
    back(G, F1 - SLAB, [door(G, s * 12.2, { id: s < 0 ? 'west wing' : 'east wing', w: 1.0, h: 1.9 })], { b: hall, a: s < 0 ? WEAR.library : WEAR.garden });
    back(F1 - SLAB, 9.3, [pane(F1, s * 11, 1.2, 2.5, 3.9)], { b: { paper: hall.paper, dado: null } });
    back(9.3, RF, [pane(F2, s * 11, 1.0, 1.2, 2.4)], { b: { paper: hall.paper, dado: null } });
    for (const y of [G, F1, F2]) lantern(t, s * 11, -3.2, y + (y === G ? 3.2 : 2.6), 0.3);
    t.room(s < 0 ? 'west stairs' : 'east stairs', s * 9, -Z, s * 13, -1, G);
  }
  // The ladder to the roof, in the west hall on the top floor, and its hatch.
  p.ladders.push({ id: 'roof', x: -12.76, z: -3.3, y0: F2, y1: RF, face: 'w' });
  p.hatches.push({ id: 'roof', x: -12.35, y: RF, z: -3.3, w: 0.95, d: 1.0 });

  // ---- The dining room and the kitchen, west.
  t.wall('x', zs, -X, -9, G, F1, [-19.5, -16, -12.5].map((x) => pane(G, x, 1.6, 0.9, 3.3)), { w: WO, a: WEAR.dining });
  t.wall('z', -xe, -1, Z, G, F1, [3.5, 9].map((z) => pane(G, z, 1.6, 0.9, 3.3)), { w: WO, b: WEAR.dining });
  t.wall('x', -1, -X, -13, G, F1, [door(G, -18, { w: 1.1, open: true })], { a: WEAR.kitchen, b: WEAR.dining });
  for (const [x, z] of [[-19.5, 2.6], [-15.5, 2.6], [-11.8, 2.9], [-19.5, 6.6], [-15.5, 6.6], [-19.5, 10.4], [-15.5, 10.4]]) laid(t, x, z, G);
  t.thing('dresser', -11.6, 12.3, G);
  t.thing('jug', -11.9, 12.3, G + 0.95);
  t.thing('plate', -11.3, 12.3, G + 0.95);
  t.thing('dresser', -22.35, 6.2, G, { rot: 90 });
  t.thing('bottle', -22.35, 6.0, G + 0.95);
  t.thing('glass', -22.35, 6.5, G + 0.95);
  rug(t, -21.2, 0.6, -10.4, 11.6, G, [0.3, 0.44, 0.42]);
  for (const [x, z] of [[-17.5, 2.6], [-17.5, 8.5]]) chandelier(t, x, z, F1 - 1.5, 0.7, F1 - SLAB);
  t.trim(-22.68, G + 1.6, -0.2, -22.66, G + 3.0, 1.8, 'darkWood', [0.7, 0.62, 0.5]);
  t.room('restaurant', -X, -1, -9, Z, G);

  t.wall('x', -zs, -X, -13, G, F1, [], { w: WO, b: WEAR.kitchen }); // the library stands behind it
  t.wall('z', -xe, -Z, -1, G, F1, [door(G, -11.4, { id: 'kitchen', w: 1.1 })], { w: WO, b: WEAR.kitchen });
  // The range with its fire, the long table, the shelves, the pump.
  t.box(-16.4, G, -12.6, -13.6, G + 0.95, -11.7, 'iron', null, SOOT);
  t.trim(-15.6, G + 0.25, -11.7, -14.4, G + 0.6, -11.68, 'glow', [2.2, 1.0, 0.35], 1);
  t.lamp(-15.0, -12.1, G + 0.5, 'fire');
  p.trim.push({ up: true, x: -15.0, y0: G + 0.95, y1: F1 - SLAB, z: -12.3, r: 0.16, r1: 0.16, mat: 'iron', tint: SOOT, sky: 0.2 });
  for (const x of [-16.0, -15.2, -14.2]) p.trim.push({ up: true, x, y0: G + 0.95, y1: G + 1.15, z: -12.1, r: 0.16, r1: 0.18, mat: 'iron', tint: x === -15.2 ? BRASS : INK, sky: 0.2 });
  t.thing('table', -17.4, -6.6, G, { rot: 90 });
  t.thing('table', -17.4, -5.0, G, { rot: 90 });
  for (const [x, z, k] of [[-17.5, -6.9, 'jug'], [-17.3, -6.2, 'plate'], [-17.5, -5.2, 'bottle'], [-17.2, -4.6, 'plate']]) t.thing(k, x, z, G + 0.77);
  t.box(-14.3, G, -8.6, -13.15, G + 1.9, -4.6, 'darkWood', null, PALE);
  for (let k = 0; k < 5; k++) t.thing(k % 2 ? 'plate' : 'jug', -13.75, -8.2 + k * 0.8, G + 1.9);
  for (const y of [0.6, 1.25]) t.trim(-14.32, G + y, -8.62, -13.15, G + y + 0.05, -4.58, 'darkWood', [0.8, 0.7, 0.6]);
  t.thing('barrel', -13.7, -1.75, G);
  t.thing('barrel', -19.6, -12.2, G);
  t.thing('crate', -20.7, -12.1, G);
  for (const x of [-19.4, -18.6, -17.8]) {
    t.pole(x, F1 - SLAB - 0.9, F1 - SLAB, -9.0, 0.008, 'iron', INK);
    t.pole(x, F1 - SLAB - 1.15, F1 - SLAB - 0.9, -9.0, 0.13, 'iron', x === -18.6 ? BRASS : [0.3, 0.3, 0.31], 0.1);
  }
  lantern(t, -17.4, -5.8, F1 - 1.4, 0.9);
  t.room('kitchen', -X, -Z, -13, -1, G);
  // The kitchen's door is in the west wall (the back wall is where the west wing will stand): steps down to the yard.
  t.box(-X - 0.5, 0, -12.4, -X, G, -10.4, 'stone');
  t.box(-X - 0.9, 0, -12.4, -X - 0.5, 0.4, -10.4, 'stone');
  t.box(-X - 1.3, 0, -12.4, -X - 0.9, 0.2, -10.4, 'stone');

  // ---- The saloon and the office, east.
  t.wall('x', zs, 9, X, G, F1, [12.5, 16, 19.5].map((x) => pane(G, x, 1.6, 0.9, 3.3)), { w: WO, a: WEAR.saloon });
  t.wall('z', xe, -1, Z, G, F1, [pane(G, 3.5, 1.6, 0.9, 3.3), door(G, 6.25, { id: 'side', w: 1.1 }), pane(G, 9, 1.6, 0.9, 3.3)], { w: WO, a: WEAR.saloon });
  // A side door out to the east yard (Robin, 2026-12-27: "multiple entrances"), and its steps.
  t.box(X, 0, 5.25, X + 0.5, G, 7.25, 'stone');
  t.box(X + 0.5, 0, 5.25, X + 0.9, 0.4, 7.25, 'stone');
  t.box(X + 0.9, 0, 5.25, X + 1.3, 0.2, 7.25, 'stone');
  t.wall('x', -1, 13, X, G, F1, [], { a: WEAR.office, b: WEAR.saloon });
  // The bar along the back wall, the shelves of bottles behind it, the hatch to the cellar at its end.
  t.box(10.6, G, 1.3, 19.0, G + 1.12, 1.85, 'darkWood', null, [1.15, 0.95, 0.75]);
  t.box(10.6, G, -0.3, 11.1, G + 1.12, 1.3, 'darkWood', null, [1.15, 0.95, 0.75]);
  t.trim(10.5, G + 1.12, 1.2, 19.1, G + 1.17, 1.95, 'darkWood', PALE);
  p.trim.push({ across: true, x0: 10.7, x1: 18.9, y: G + 0.22, z: 1.98, r: 0.025, mat: 'iron', tint: BRASS, sky: 0.3 });
  t.box(11.4, G, -0.88, 18.6, G + 1.0, -0.5, 'darkWood', null, PALE);
  t.box(11.4, G + 1.0, -0.88, 18.6, G + 2.5, -0.74, 'darkWood', null, PALE);
  for (const y of [1.0, 1.5, 2.0]) {
    t.trim(11.4, G + y, -0.74, 18.6, G + y + 0.04, -0.5, 'darkWood', PALE);
    if (y === 1.0) for (let x = 11.8; x < 18.4; x += 0.55) t.thing(Math.round(x * 20) % 3 ? 'bottle' : 'glass', x, -0.62, G + 1.04);
    else for (let x = 11.7; x < 18.4; x += 0.4) t.trim(x - 0.035, G + y + 0.04, -0.66, x + 0.035, G + y + 0.3, -0.59, 'iron', Math.round(x * 10) % 3 ? [0.3, 0.42, 0.26] : [0.6, 0.4, 0.2], 0.4);
  }
  t.trim(13.5, G + 1.55, -0.895, 16.5, G + 2.45, -0.885, 'cream', [0.6, 0.72, 0.8], 0.5);
  for (const x of [12.0, 14.5, 17.0]) {
    t.thing('bottle', x, 1.55, G + 1.12);
    t.thing('glass', x + 0.5, 1.6, G + 1.12);
    t.thing('stool', x + 0.2, 2.5, G);
  }
  // The piano, the card tables, a round of seats by the windows.
  t.box(20.9, G, 9.2, 22.6, G + 1.3, 11.9, 'darkWood', null, [0.55, 0.4, 0.3]);
  t.trim(20.6, G + 0.72, 9.4, 20.9, G + 0.8, 11.7, 'cream', [1.2, 1.18, 1.1]);
  t.thing('stool', 20.2, 10.5, G);
  for (const [x, z] of [[12.2, 5.6], [16.0, 5.0], [19.6, 5.8], [12.4, 10.2], [16.2, 9.8]]) {
    t.thing('roundtable', x, z, G, { look: 'cards-round' });
    t.thing('chair', x + 0.82, z, G, { rot: 270 });
    t.thing('chair', x - 0.82, z, G, { rot: 90 });
    t.thing('chair', x, z + 0.82, G, { rot: 0 });
    t.thing(x > 14 ? 'bottle' : 'glass', x + 0.1, z - 0.1, G + 0.77);
    t.thing('glass', x - 0.2, z + 0.15, G + 0.77);
  }
  rug(t, 10.0, 3.2, 20.4, 12.0, G, [0.44, 0.34, 0.22]);
  for (const [x, z] of [[14.5, 4.0], [14.5, 9.6]]) chandelier(t, x, z, F1 - 1.5, 0.7, F1 - SLAB);
  t.room('saloon', 9, -1, X, Z, G);

  // The winter garden stands behind it, and low in it a hole only a crouched man gets through: the second
  // crawl (Robin, 2026-12-27: "Hidden places you crawl through"), into the passage behind the bookcases.
  t.wall('x', -zs, 13, X, G, F1, [{ at: 15.2, w: 0.9, y0: G, y1: G + 1.2, frame: false }], { w: WO, b: WEAR.plain, a: WEAR.garden });
  t.wall('z', xe, -Z, -1, G, F1, [pane(G, -6, 1.4, 1.0, 2.8)], { w: WO, a: WEAR.office });
  // A wall of bookcases along the back, and one of them is a door: behind it a passage runs to a ladder down
  // into the strongroom.
  t.wall('x', -11.3, 13.1, X - WO, G, F1, [door(G, 20.8, { id: 'bookcase', w: 1.2, h: 2.1, kind: 'secret', look: 'books', name: 'bookcase' })], { a: WEAR.plain, b: WEAR.office });
  for (const [x, half] of [[14.0, 0.8], [15.7, 0.8], [17.4, 0.8], [19.25, 0.9], [22.05, 0.6]]) {
    t.box(x - half, G, -11.2, x + half, G + 2.1, -10.86, 'darkWood', null, [0.9, 0.75, 0.6]);
    for (const y of [0.2, 0.68, 1.16, 1.64]) for (let k = 0; k < Math.floor((half * 2 - 0.1) / 0.16); k++) t.trim(x - half + 0.08 + k * 0.16, G + y, -10.86, x - half + 0.2 + k * 0.16, G + y + 0.3 + (k % 3) * 0.04, -10.83, 'cloth', [GREEN, BROWN, OCHRE, TEAL][(k + Math.round(y * 4)) % 4], 0.4);
  }
  t.thing('table', 17.0, -6.0, G);
  t.thing('chair', 17.0, -7.0, G, { rot: 180 });
  t.thing('chair', 16.4, -4.9, G, { rot: 0 });
  t.thing('lamp', 17.5, -6.1, G + 0.77);
  t.trim(16.5, G + 0.77, -6.3, 17.1, G + 0.79, -5.8, 'cloth', LINEN);
  t.box(21.5, G, -3.2, 22.6, G + 1.5, -2.1, 'iron', null, [0.3, 0.32, 0.34]);
  t.trim(21.44, G + 0.65, -2.8, 21.5, G + 0.85, -2.5, 'iron', BRASS);
  t.thing('trunk', 14.0, -2.0, G);
  t.thing('sidetable', 13.6, -9.4, G);
  t.thing('bottle', 13.6, -9.4, G + 0.66);
  rug(t, 14.6, -8.6, 20.0, -3.6, G, GREEN);
  lantern(t, 17.0, -6.0, F1 - 1.4, 0.9);
  t.room('office', 13, -Z, X, -1, G);

  // ---- The two floors above. A corridor runs down the middle of each wing from the gallery to a window at
  // its end. North of it, beside the stair hall, the bedrooms, of more sizes than one (Robin, 2026-12-27:
  // "different size bedrooms"): on the first floor a small one and a big one west, two joined by a door for a
  // family east; on the second two alike on each side. South of it the big rooms: west the ballroom, two
  // floors high, with the band's balcony where the second floor would be; east on the first floor the room for
  // cards and billiards and the smoking lounge beyond it, and over them, behind a locked door, the owner's
  // suite. (The ballroom, the split at x 18.2 and the bedrooms' sizes are Virgil, AD's, 2026-12-27.)
  [[F1, F2], [F2, RF]].forEach(([y, top], floor) => {
    for (const s of [-1, 1]) {
      const suite = floor === 1 && s > 0;
      const ball = s < 0;
      const games = floor === 0 && s > 0;
      const odd = floor === 0 && s < 0; // a small bedroom and a big one
      const lit = (k) => ((k + floor + (s > 0 ? 1 : 0)) % 3 ? 1 : 0);
      const xs = [9, 13.67, 18.33, 23];
      const mid = (k) => s * ((xs[k] + xs[k + 1]) / 2);
      const [xa, xb] = s < 0 ? [-X, -9] : [9, X];
      const hall = WEAR.hall;
      const big = ball ? (floor ? WEAR.ballTop : WEAR.ball) : suite ? WEAR.suite : WEAR.smoke; // what the room at the wing's end wears
      const win = (k) => pane(y, mid(k), 1.3, 0.9, 2.5, lit(k) ? -1 : 0);
      // The corridor's south wall and its doors; the front wall, its windows and the doors onto the balcony.
      if (games) {
        t.wall('x', 1.2, 9, GX, y, top, [door(y, 11.5, { open: true })], { a: hall, b: WEAR.games });
        t.wall('x', 1.2, GX, X, y, top, [door(y, 20.6)], { a: hall, b: WEAR.smoke });
        t.wall('x', zs, 9, GX, y, top, [win(0), win(1)], { w: WO, a: WEAR.games });
        t.wall('x', zs, GX, X, y, top, [door(y, 20.6, { id: 'lounge', w: 1.4, h: 2.3 })], { w: WO, a: WEAR.smoke });
        t.wall('z', GX, 1.2, Z, y, top, [door(y, 10.6, { open: true })], { a: WEAR.games, b: WEAR.smoke });
      } else {
        const way = suite ? door(y, 16, { id: 'suite', w: 1.3, locked: 'iron' }) : floor ? door(y, -16, { id: 'band', open: true }) : door(y, -16, { id: 'dance', w: 2.0, h: 2.4, open: true });
        t.wall('x', 1.2, xa, xb, y, top, [way], { a: hall, b: big });
        t.wall('x', zs, xa, xb, y, top, [0, 1, 2].map((k) => (ball && floor === 0 && k === 1 ? door(y, -16, { id: 'ballroom', w: 1.6, h: 2.3 }) : win(k))), { w: WO, a: big });
      }
      // The corridor's north wall: the way to the stairs, the bedrooms' doors; the back wall and their windows.
      const nd = odd ? [-16.2, -21.2] : [s * 15.5, s * 20.5];
      const split = odd ? -19.4 : s * 18;
      t.wall('x', -1.2, xa, xb, y, top, [arch(y, s * 11, 1.4, 2.3), door(y, nd[0], { open: floor === 0 }), door(y, nd[1])], { a: WEAR.plain, b: hall });
      t.wall('x', -zs, s < 0 ? -X : 13, s < 0 ? -13 : X, y, top, nd.map((x, k) => pane(y, x, 1.3, 0.9, 2.5, lit(3 + k) ? 1 : 0)), { w: WO, b: WEAR.plain });
      // The wing's end wall.
      const inside = (w) => (s < 0 ? { b: w } : { a: w });
      t.wall('z', s * xe, -Z, 1.3, y, top, [pane(y, -7, 1.2, 0.9, 2.5, lit(5) ? -s : 0), pane(y, 0, 1.2, 0.9, 2.5)], { w: WO, ...inside(WEAR.plain) });
      t.wall('z', s * xe, 1.3, Z, y, top, [pane(y, 7, 1.2, 0.9, 2.5, lit(6) ? -s : 0)], { w: WO, ...inside(big) });
      // The walls between the bedrooms, each room in its own paper; the family's two rooms have a door between.
      const wear = (k) => WEAR[ROOM_WEAR[(k + floor * 2 + (s > 0 ? 1 : 0)) % 4]];
      t.wall('z', s * 13, -Z, -1.2, y, top, [], s < 0 ? { a: wear(3), b: hall } : { a: hall, b: wear(3) });
      t.wall('z', split, -Z, -1.2, y, top, games ? [door(y, -2.4)] : [], s < 0 ? { a: wear(4), b: wear(3) } : { a: wear(3), b: wear(4) });
      // The floors: over the ballroom only the corridor and the band's balcony have one.
      t.slab(s * 13, -Z, s * X, -1.2, y);
      t.slab(s * 9, -1.2, s * X, ball && floor ? BALC : Z, y);
      rug(t, s * 9.4, -0.6, s * 22.4, 0.6, y, TEAL);
      for (const x of [12.5, 17, 21.5]) lantern(t, s * x, 0, y + 2.75, 0.3);
      t.room(`${floor ? 'second' : 'first'} floor, ${s < 0 ? 'west' : 'east'}`, s * 9, -Z, s * X, Z, y);
      // The bedrooms.
      const fit = (a, b) => [Math.max(Math.min(s * a, s * b) + 0.1, -X + WO + 0.04), Math.min(Math.max(s * a, s * b) - 0.1, X - WO - 0.04)];
      if (odd) {
        smallRoom(t, -X + WO + 0.04, -Z + WO, -19.5, -1.3, y);
        bigRoom(t, -19.3, -Z + WO, -13.1, -1.3, y);
      } else {
        guestRoom(t, fit(13, 18)[0], -Z + WO, fit(13, 18)[1], -1.3, y, 'n', 3 + floor * 5 + (s > 0 ? 2 : 0));
        if (games) twinRoom(t, fit(18, X)[0], -Z + WO, fit(18, X)[1], -1.3, y);
        else guestRoom(t, fit(18, X)[0], -Z + WO, fit(18, X)[1], -1.3, y, 'n', 4 + floor * 5 + (s > 0 ? 2 : 0));
      }
    }
  });

  // The owner's suite: a great bed, a desk, sofas by the windows, a table for his maps.
  bed(t, 21.4, 10.6, F2, 'e', 1.9, [0.4, 0.54, 0.52]);
  t.thing('sidetable', 22.2, 8.9, F2);
  t.thing('lamp', 22.2, 8.9, F2 + 0.66);
  t.thing('wardrobe', 22.3, 3.0, F2, { rot: 90 });
  t.thing('dresser', 19.4, 12.4, F2);
  t.thing('mirror', 19.4, 12.62, F2 + 1.3);
  t.thing('jug', 19.2, 12.4, F2 + 0.95);
  t.thing('table', 13.0, 8.0, F2, { rot: 90 });
  t.thing('chair', 12.1, 8.0, F2, { rot: 90 });
  t.thing('chair', 13.9, 8.0, F2, { rot: 270 });
  t.thing('bottle', 13.0, 7.6, F2 + 0.77);
  t.thing('glass', 13.1, 8.3, F2 + 0.77);
  t.trim(12.7, F2 + 0.77, 7.75, 13.3, F2 + 0.785, 8.6, 'cloth', [0.9, 0.82, 0.6]);
  for (const x of [10.6, 15.8]) {
    t.box(x - 1.0, F2, 11.75, x + 1.0, F2 + 0.46, 12.6, 'cloth', null, TEAL);
    t.box(x - 1.0, F2 + 0.46, 12.4, x + 1.0, F2 + 1.0, 12.6, 'cloth', null, TEAL);
  }
  t.thing('roundtable', 13.2, 11.6, F2);
  t.thing('trunk', 9.7, 3.0, F2, { rot: 90 });
  t.thing('trunk', 9.7, 4.2, F2, { rot: 90 });
  t.thing('screen', 18.6, 6.2, F2);
  rug(t, 11.0, 3.0, 20.6, 11.2, F2, [0.3, 0.42, 0.4]);
  chandelier(t, 15.5, 7.0, RF - 1.25, 0.8, RF - SLAB);
  t.room('suite', 9, 1.2, X, Z, F2);

  // ---- The ballroom, west on the first floor and two floors high (the room is Virgil, AD's idea, 2026-12-27;
  // Robin the same day: "bars", "lounges"). Under the band's balcony a bar and a buffet; a stair up to the
  // balcony along the lobby's wall; doors to the corridor, to the lobby's gallery and out onto the balcony over
  // the veranda, and from the band's balcony to the second floor's corridor: one walks in rings.
  {
    const y = F1;
    const wallS = Z - WO; // the front wall's face
    const wallW = -X + WO;
    // The balcony's posts and rail, and the stair up to it.
    for (const x of [-20.8, -17.6, -14.4, -11.4]) {
      t.box(x - 0.13, y, BALC - 0.36, x + 0.13, F2 - SLAB, BALC - 0.1, 'post');
      t.trim(x - 0.2, y, BALC - 0.43, x + 0.2, y + 0.22, BALC - 0.03, 'darkWood', PALE);
      t.trim(x - 0.2, F2 - SLAB - 0.25, BALC - 0.43, x + 0.2, F2 - SLAB, BALC - 0.03, 'darkWood', PALE);
    }
    t.rail(wallW, BALC - 0.08, -10.4, BALC, F2);
    t.trim(wallW, F2 - SLAB - 0.03, BALC - 0.02, -9.1, F2 + 0.03, BALC + 0.05, 'darkWood', GILT, 0.5);
    t.flight('n', -10.3, BALC, -9.1, 10.2, y, F2);
    climbRail(t, 'z', -10.34, 10.2, BALC, y, F2, 6);
    t.box(-10.46, y, 10.2, -10.22, y + 1.3, 10.44, 'darkWood', null, PALE);
    // The dance floor: a dark band round it and a star of pale wood in the middle.
    const [dx0, dz0, dx1, dz1] = [-21.4, 5.0, -11.0, 11.7];
    for (const [a, b, c, d] of [[dx0, dz0, dx1, dz0 + 0.18], [dx0, dz1 - 0.18, dx1, dz1], [dx0, dz0, dx0 + 0.18, dz1], [dx1 - 0.18, dz0, dx1, dz1]]) t.trim(a, y, b, c, y + 0.006, d, 'darkWood', [0.6, 0.45, 0.35], 0.4);
    t.pole(-16.2, y, y + 0.006, 8.35, 1.5, 'darkWood', PALE, 1.5, 0.4);
    t.pole(-16.2, y + 0.006, y + 0.01, 8.35, 0.9, 'darkWood', [0.6, 0.45, 0.35], 0.9, 0.4);
    t.pole(-16.2, y + 0.01, y + 0.014, 8.35, 0.35, 'iron', BRASS, 0.35, 0.4);
    // The bar under the balcony: the counter, the shelves of bottles behind it, the stools.
    t.box(-22.7, y, 2.9, -18.2, y + 1.12, 3.4, 'darkWood', null, [1.15, 0.95, 0.75]);
    t.trim(-22.7, y + 1.12, 2.8, -18.1, y + 1.17, 3.5, 'darkWood', PALE);
    p.trim.push({ across: true, x0: -22.6, x1: -18.3, y: y + 0.22, z: 3.53, r: 0.025, mat: 'iron', tint: BRASS, sky: 0.3 });
    t.box(-22.6, y, 1.3, -18.6, y + 1.0, 1.68, 'darkWood', null, PALE);
    t.box(-22.6, y + 1.0, 1.3, -18.6, y + 2.5, 1.44, 'darkWood', null, PALE);
    for (const h of [1.0, 1.5, 2.0]) {
      t.trim(-22.6, y + h, 1.44, -18.6, y + h + 0.04, 1.68, 'darkWood', PALE);
      if (h === 1.0) for (let x = -22.3; x < -18.8; x += 0.5) t.thing(Math.round(x * 20) % 3 ? 'bottle' : 'glass', x, 1.56, y + 1.04);
      else for (let x = -22.4; x < -18.7; x += 0.4) t.trim(x - 0.035, y + h + 0.04, 1.52, x + 0.035, y + h + 0.3, 1.59, 'iron', Math.round(x * 10) % 3 ? [0.3, 0.42, 0.26] : [0.6, 0.4, 0.2], 0.4);
    }
    for (const x of [-21.4, -20.2, -18.9]) t.thing('stool', x, 4.0, y);
    t.thing('bottle', -21.0, 3.15, y + 1.12);
    t.thing('glass', -20.4, 3.2, y + 1.12);
    t.thing('glass', -19.3, 3.1, y + 1.12);
    // The buffet: two tables under one cloth, a bowl of punch, plates and glasses.
    t.thing('table', -13.6, 1.95, y, { look: 'buffet-bowl' });
    t.thing('table', -12.1, 1.95, y, { look: 'buffet' });
    t.trim(-14.4, y + 0.77, 1.5, -11.3, y + 0.782, 2.4, 'cloth', LINEN);
    t.pole(-12.9, y + 0.782, y + 0.98, 1.95, 0.16, 'cream', [0.6, 0.72, 0.8], 0.26, 0.3);
    for (const [x, z, k] of [[-14.0, 1.8, 'plate'], [-13.5, 2.1, 'glass'], [-13.3, 1.75, 'glass'], [-12.3, 2.1, 'glass'], [-12.0, 1.8, 'plate'], [-11.7, 2.05, 'bottle']]) t.thing(k, x, z, y + 0.79);
    // Seats along the walls, mirrors between the windows, curtains, palms.
    seat(t, -22.26, 9.6, y, 'w', 2.0, TEAL);
    seat(t, -22.26, 5.3, y, 'w', 1.6, TEAL);
    for (const x of [-21.2, -19.6, -19.0, -17.4, -14.6, -13.0, -12.4]) t.thing('chair', x, 12.3, y, { rot: 0 });
    for (const x of [-18.33, -13.67]) picture(t, 'x', wallS, x, y + 0.5, 1.0, 2.5, -1, 'glass');
    for (const x of [-20.665, -11.335]) drape(t, 'x', wallS, x, y, 1.3, 2.9, -1);
    drape(t, 'x', wallS, -16, y, 1.6, 2.9, -1);
    for (const x of [-20.665, -16, -11.335]) drape(t, 'x', wallS, x, F2 + 0.5, 1.3, 2.4, -1);
    drape(t, 'z', wallW, 7, y, 1.2, 2.9, 1);
    drape(t, 'z', wallW, 7, F2 + 0.5, 1.2, 2.4, 1);
    palm(t, -22.25, 12.25, y);
    palm(t, -11.2, 12.25, y);
    // A gilt band where the second floor would be, and one under the ceiling.
    for (const [y0, y1] of [[F2 - 0.18, F2 + 0.06], [RF - SLAB - 0.3, RF - SLAB]]) {
      t.trim(wallW, y0, wallS - 0.08, -9.1, y1, wallS, 'darkWood', GILT, 0.5);
      t.trim(wallW, y0, BALC, wallW + 0.08, y1, wallS, 'darkWood', GILT, 0.5);
      t.trim(-9.18, y0, BALC, -9.1, y1, wallS, 'darkWood', GILT, 0.5);
    }
    picture(t, 'z', -9.1, 6.6, F2 + 0.7, 1.7, 1.2, -1, 0);
    picture(t, 'z', -9.1, 9.8, F2 + 0.7, 1.7, 1.2, -1, 2);
    picture(t, 'x', 1.3, -11.6, F2 + 1.4, 1.0, 1.3, 1, 'man');
    // The light: two great chandeliers over the floor, lamps under the balcony.
    for (const x of [-19.0, -13.4]) chandelier(t, x, 8.35, F2 + 0.5, 1.15, RF - SLAB);
    for (const [x, z] of [[-20.4, 2.3], [-16, 2.9], [-12.7, 3.1]]) lantern(t, x, z, F2 - SLAB - 0.45, 0.25);
    // The band's balcony: the piano, chairs and music stands, a bass in the corner, a drum.
    t.box(-21.8, F2, 1.3, -20.2, F2 + 1.25, 1.95, 'darkWood', null, [0.55, 0.4, 0.3]);
    t.trim(-21.7, F2 + 0.7, 1.95, -20.3, F2 + 0.76, 2.2, 'cream', [1.2, 1.18, 1.1]);
    t.thing('stool', -21.0, 2.6, F2);
    for (const [x, z] of [[-18.6, 2.3], [-17.3, 3.0], [-14.6, 3.0], [-13.2, 2.3]]) {
      t.thing('chair', x, z, F2, { rot: 180 });
      t.pole(x, F2, F2 + 1.08, z + 0.75, 0.012, 'iron', INK);
      t.trim(x - 0.2, F2 + 1.05, z + 0.73, x + 0.2, F2 + 1.32, z + 0.77, 'darkWood', PALE, 0.3);
      t.trim(x - 0.15, F2 + 1.1, z + 0.72, x + 0.15, F2 + 1.3, z + 0.73, 'cream', LINEN, 0.3);
    }
    t.trim(-10.25, F2 + 0.15, 1.4, -9.75, F2 + 1.25, 1.62, 'darkWood', [0.9, 0.6, 0.4], 0.3);
    t.trim(-10.05, F2 + 1.25, 1.47, -9.95, F2 + 1.95, 1.55, 'darkWood', INK, 0.3);
    p.trim.push({ along: true, x: -11.6, y: F2 + 0.42, z0: 1.5, z1: 1.9, r: 0.4, mat: 'cream', tint: LINEN, sky: 0.3 });
    for (const z of [1.5, 1.9]) p.trim.push({ along: true, x: -11.6, y: F2 + 0.42, z0: z - 0.02, z1: z + 0.02, r: 0.42, mat: 'iron', tint: BRASS, sky: 0.3 });
    palm(t, -22.3, 3.9, F2);
    lantern(t, -16, 2.8, RF - SLAB - 1.0, 0.8);
    t.room('ballroom', -X, 1.2, -9, Z, F1);
    t.room("band's balcony", -X, 1.2, -9, BALC, F2);
  }

  // ---- Cards and billiards, east on the first floor (Robin, 2026-12-27: "a cards/games rooms of the time").
  // Doors to the corridor, to the lobby's gallery and to the smoking lounge.
  {
    const y = F1;
    const green = [0.2, 0.46, 0.3];
    // The billiard table under its long lamp, the rack of cues, the board to keep the score.
    const [bx0, bz0, bx1, bz1] = [10.6, 5.2, 13.4, 6.7];
    t.box(bx0, y, bz0, bx1, y + 0.8, bz1, 'darkWood', null, [0.7, 0.5, 0.36]);
    t.trim(bx0 + 0.1, y + 0.8, bz0 + 0.1, bx1 - 0.1, y + 0.812, bz1 - 0.1, 'cloth', green, 0.5);
    for (const [a, b, c, d] of [[bx0, bz0, bx1, bz0 + 0.1], [bx0, bz1 - 0.1, bx1, bz1], [bx0, bz0, bx0 + 0.1, bz1], [bx1 - 0.1, bz0, bx1, bz1]]) t.trim(a, y + 0.8, b, c, y + 0.86, d, 'darkWood', PALE);
    for (const x of [bx0 + 0.1, (bx0 + bx1) / 2, bx1 - 0.1]) for (const z of [bz0 + 0.1, bz1 - 0.1]) t.pole(x, y + 0.812, y + 0.865, z, 0.07, 'iron', INK, 0.07, 0.3);
    for (const [dx, dz, c] of [[0.6, 0.5, LINEN], [1.9, 0.7, OCHRE], [2.0, 0.9, [0.2, 0.3, 0.5]], [2.1, 0.62, INK], [1.4, 1.1, BRASS]]) t.pole(bx0 + dx, y + 0.812, y + 0.87, bz0 + dz, 0.03, 'cream', c, 0.03, 0.3);
    p.trim.push({ across: true, x0: bx0 + 0.3, x1: bx0 + 1.7, y: y + 0.83, z: bz0 + 0.32, r: 0.012, mat: 'darkWood', tint: PALE, sky: 0.3 });
    t.lamp(12.0, 5.95, y + 1.85, 'lamp', true);
    t.trim(11.0, y + 1.9, 5.6, 13.0, y + 2.06, 6.3, 'iron', [0.2, 0.36, 0.26], 0.3);
    t.trim(11.1, y + 1.88, 5.7, 12.9, y + 1.9, 6.2, 'glow', WARM, 1);
    for (const x of [11.3, 12.7]) t.pole(x, y + 2.06, F2 - SLAB, 5.95, 0.012, 'iron', BRASS);
    t.trim(12.5, y + 0.95, 1.3, 13.7, y + 1.9, 1.34, 'darkWood', PALE, 0.3);
    for (let k = 0; k < 5; k++) t.pole(12.7 + k * 0.2, y + 0.3, y + 1.75, 1.38, 0.012, 'darkWood', k % 2 ? PALE : [0.9, 0.7, 0.5]);
    t.trim(9.1, y + 1.4, 3.6, 9.13, y + 1.9, 4.8, 'darkWood', INK, 0.3);
    for (const dy of [0.12, 0.3]) for (let k = 0; k < 8; k++) t.trim(9.13, y + 1.4 + dy, 3.7 + k * 0.13, 9.15, y + 1.47 + dy, 3.76 + k * 0.13, 'cream', k < 5 ? LINEN : OCHRE, 0.3);
    // Two round tables for poker: cards, chips, a bottle and glasses.
    for (const [x, z, k] of [[15.9, 4.0, 0], [15.6, 10.2, 1]]) {
      t.thing('roundtable', x, z, y, { look: 'cards-round' });
      t.pole(x, y + 0.77, y + 0.776, z, 0.46, 'cloth', green, 0.46, 0.4);
      t.thing('chair', x + 0.82, z, y, { rot: 270 });
      t.thing('chair', x - 0.82, z, y, { rot: 90 });
      t.thing('chair', x, z + 0.82, y, { rot: 0 });
      t.thing('chair', x, z - 0.82, y, { rot: 180 });
      for (let i = 0; i < 5; i++) t.trim(x - 0.3 + i * 0.075, y + 0.776, z + 0.2, x - 0.24 + i * 0.075, y + 0.779, z + 0.29, 'cream', LINEN, 0.4);
      for (let i = 0; i < 3; i++) t.trim(x + 0.12 + i * 0.07, y + 0.776, z - 0.34, x + 0.18 + i * 0.07, y + 0.779, z - 0.25, 'cream', i === 1 && k ? [0.3, 0.4, 0.6] : LINEN, 0.4);
      for (const [dx, dz, h, c] of [[-0.05, -0.05, 0.05, BRASS], [0.03, 0.04, 0.03, [0.3, 0.4, 0.6]], [-0.1, 0.06, 0.02, LINEN], [0.25, 0.12, 0.04, BRASS]]) t.pole(x + dx, y + 0.776, y + 0.776 + h, z + dz, 0.022, 'cream', c, 0.022, 0.3);
      t.thing(k ? 'bottle' : 'jug', x - 0.3, z - 0.2, y + 0.78);
      t.thing('glass', x + 0.3, z + 0.28, y + 0.78);
      t.thing('glass', x - 0.12, z + 0.36, y + 0.78);
      lantern(t, x, z, y + 2.2, 1.1);
    }
    // The faro table by the window: thirteen cards laid out on the cloth, the dealer's box, the case keeper.
    t.thing('table', 11.6, 11.3, y, { look: 'faro' });
    t.trim(10.9, y + 0.77, 10.92, 12.3, y + 0.776, 11.68, 'cloth', green, 0.4);
    for (let i = 0; i < 13; i++) t.trim(10.98 + i * 0.097, y + 0.776, i % 2 ? 11.08 : 11.22, 11.045 + i * 0.097, y + 0.779, i % 2 ? 11.18 : 11.32, 'cream', LINEN, 0.4);
    t.trim(12.0, y + 0.776, 11.45, 12.14, y + 0.82, 11.56, 'iron', BRASS, 0.3);
    t.trim(11.0, y + 0.776, 11.5, 11.4, y + 0.98, 11.54, 'darkWood', PALE, 0.3);
    t.thing('chair', 11.6, 12.15, y, { rot: 0 });
    t.thing('stool', 11.1, 10.5, y);
    t.thing('stool', 12.1, 10.45, y);
    // A table for chess by the wall, a sideboard with the bottles.
    t.thing('roundtable', 17.2, 7.2, y, { look: 'chess-round' });
    t.trim(16.9, y + 0.77, 6.9, 17.5, y + 0.776, 7.5, 'cream', LINEN, 0.4);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2 === 0) t.trim(16.9 + i * 0.15, y + 0.776, 6.9 + j * 0.15, 17.05 + i * 0.15, y + 0.778, 7.05 + j * 0.15, 'cream', INK, 0.4);
    for (const [dx, dz, c] of [[0.07, 0.07, LINEN], [0.22, 0.37, INK], [0.52, 0.22, LINEN], [0.37, 0.52, INK]]) t.pole(16.9 + dx, y + 0.778, y + 0.84, 6.9 + dz, 0.02, 'cream', c, 0.012, 0.3);
    t.thing('chair', 17.2, 6.38, y, { rot: 180 });
    t.thing('chair', 17.2, 8.02, y, { rot: 0 });
    t.thing('dresser', 15.4, 1.62, y);
    for (const [x, k] of [[15.05, 'bottle'], [15.3, 'bottle'], [15.55, 'glass'], [15.75, 'glass']]) t.thing(k, x, 1.6, y + 0.95);
    for (const [x, z] of [[9.5, 2.0], [17.6, 12.2]]) t.pole(x, y, y + 0.22, z, 0.1, 'iron', BRASS, 0.14);
    picture(t, 'x', 1.3, 16.9, y + 1.5, 1.1, 1.4, 1, 'man');
    picture(t, 'z', 9.1, 11.2, y + 1.6, 1.5, 1.0, 1, 3);
    picture(t, 'z', GX - WI / 2, 3.6, y + 1.6, 1.5, 1.0, -1, 1);
    rug(t, 14.3, 2.6, 17.6, 5.5, y, GREEN);
    rug(t, 14.0, 8.9, 17.4, 11.8, y, GREEN);
    t.room('cards and billiards', 9, 1.2, GX, Z, F1);
  }

  // ---- The smoking lounge beyond it (Robin, 2026-12-27: "lounges"): a fire, deep chairs, a door out onto the
  // balcony over the veranda.
  {
    const y = F1;
    const fx = GX + WI / 2; // the face of the wall to the games room
    // The fire: a chimney breast of stone, the grate, the mantel with a bottle and a lamp on it.
    t.box(fx, y, 5.5, fx + 0.5, y + 1.15, 5.95, 'stone');
    t.box(fx, y, 7.05, fx + 0.5, y + 1.15, 7.5, 'stone');
    t.box(fx, y + 1.15, 5.5, fx + 0.5, F2 - SLAB, 7.5, 'stone');
    t.box(fx, y, 5.95, fx + 0.12, y + 1.15, 7.05, 'stone', null, SOOT);
    t.box(fx, y + 1.15, 5.38, fx + 0.66, y + 1.23, 7.62, 'darkWood', null, PALE);
    t.trim(fx + 0.14, y + 0.04, 6.2, fx + 0.3, y + 0.28, 6.8, 'glow', [1.7, 0.75, 0.28], 1);
    for (const dz of [-0.2, 0.15]) p.trim.push({ along: true, x: fx + 0.3, y: y + 0.1, z0: 6.2 + dz, z1: 6.75 + dz, r: 0.07, mat: 'darkWood', tint: INK, sky: 0.2 });
    t.lamp(fx + 0.32, 6.5, y + 0.1, 'lamp', true); // a small fire: a lamp's light, low in the grate
    t.trim(fx + 0.5, y, 5.4, fx + 1.05, y + 0.02, 7.6, 'stone', [0.8, 0.8, 0.8], 0.3);
    t.thing('bottle', fx + 0.4, 5.75, y + 1.23);
    t.thing('lamp', fx + 0.4, 7.25, y + 1.23);
    picture(t, 'z', fx + 0.5, 6.5, y + 1.55, 1.1, 1.3, 1, 'man');
    // Deep chairs before the fire, a low table between them; a sofa by the window; a glass on every table.
    seat(t, 20.75, 5.5, y, 'e', 0.85);
    seat(t, 20.75, 7.5, y, 'e', 0.85);
    t.thing('sidetable', 19.9, 6.5, y);
    t.thing('glass', 19.85, 6.45, y + 0.66);
    t.thing('bottle', 20.0, 6.6, y + 0.66);
    seat(t, 22.26, 10.3, y, 'e', 2.0);
    t.thing('sidetable', 22.35, 8.85, y);
    t.thing('lamp', 22.35, 8.85, y + 0.66);
    seat(t, 19.2, 12.2, y, 's', 0.85);
    // The cabinet of cigars and bottles, a case of books, a globe, a stand for the ash.
    t.thing('dresser', 19.2, 1.62, y);
    for (const [x, k] of [[18.9, 'jug'], [19.2, 'bottle'], [19.5, 'glass']]) t.thing(k, x, 1.6, y + 0.95);
    t.box(22.34, y, 2.0, X - WO, y + 2.1, 4.6, 'darkWood', null, [0.9, 0.75, 0.6]);
    for (const h of [0.2, 0.68, 1.16, 1.64]) for (let k = 0; k < 15; k++) t.trim(22.31, y + h, 2.1 + k * 0.16, 22.34, y + h + 0.3 + (k % 3) * 0.04, 2.22 + k * 0.16, 'cloth', [GREEN, BROWN, TEAL, OCHRE][(k + Math.round(h * 10)) % 4], 0.3);
    t.pole(18.85, y, y + 0.75, 12.15, 0.03, 'darkWood', PALE);
    t.pole(18.85, y + 0.75, y + 1.2, 12.15, 0.24, 'cream', [0.4, 0.55, 0.6], 0.24, 0.3);
    for (const [x, z] of [[21.4, 6.5], [20.2, 11.6]]) {
      t.pole(x, y, y + 0.62, z, 0.015, 'iron', BRASS);
      t.pole(x, y + 0.62, y + 0.66, z, 0.1, 'iron', BRASS, 0.12, 0.3);
    }
    drape(t, 'z', X - WO, 7, y, 1.2, 2.9, -1, [0.3, 0.24, 0.18]);
    drape(t, 'x', Z - WO, 20.6, y, 1.4, 2.9, -1, [0.3, 0.24, 0.18]);
    rug(t, fx + 1.1, 4.9, 21.4, 8.1, y, BROWN);
    lantern(t, 20.5, 3.4, y + 2.75, 0.3);
    lantern(t, 20.5, 10.2, y + 2.75, 0.3);
    t.room('smoking lounge', GX, 1.2, X, Z, F1);
  }

  // ---- The long-case clock in the lobby, against the east wall between the saloon's door and the front
  // (Hank, SD, 2026-12-27: its tick has a place; the level's `air.clock` says where).
  t.box(8.5, G, 8.3, 8.9, G + 2.25, 8.9, 'darkWood', null, [0.8, 0.6, 0.45]);
  t.trim(8.44, G, 8.24, 8.9, G + 0.16, 8.96, 'darkWood', PALE);
  t.trim(8.44, G + 2.25, 8.24, 8.9, G + 2.4, 8.96, 'darkWood', PALE);
  t.trim(8.47, G + 1.72, 8.4, 8.5, G + 2.12, 8.8, 'cream', [1.1, 1.05, 0.9], 0.3); // its face
  t.trim(8.455, G + 1.9, 8.59, 8.47, G + 2.06, 8.61, 'iron', INK, 0.3); // the hands
  t.trim(8.455, G + 1.9, 8.59, 8.47, G + 1.92, 8.72, 'iron', INK, 0.3);
  t.trim(8.47, G + 0.5, 8.47, 8.5, G + 1.5, 8.73, 'glass', [0.3, 0.26, 0.22], 0.3); // the door's glass, the weights behind it
  t.trim(8.46, G + 0.62, 8.57, 8.47, G + 0.86, 8.63, 'iron', BRASS, 0.3); // the pendulum's bob

  // ---- Pictures on the walls (Robin, 2026-12-26: "Make sure its not so square and empty").
  // The lobby: the founders, large, either side; a landscape by each door.
  for (const s of [-1, 1]) {
    picture(t, 'z', s * 8.9, 1.2, G + 2.0, 1.3, 1.7, -s, 'man');
    picture(t, 'z', s * 8.9, 3.4, G + 2.3, 1.5, 1.0, -s, s < 0 ? 0 : 1);
    picture(t, 'z', s * 8.9, -6.6, G + 2.0, 1.6, 1.1, -s, s < 0 ? 2 : 3);
  }
  // The dining room: along the kitchen's wall, over the dresser, and by the door to the lobby.
  picture(t, 'x', -0.9, -21.0, G + 1.7, 1.5, 1.0, 1, 1);
  picture(t, 'x', -0.9, -15.2, G + 1.6, 2.2, 1.3, 1, 0);
  picture(t, 'x', -0.9, -11.0, G + 1.7, 1.2, 1.5, 1, 'man');
  picture(t, 'z', -22.7, 6.25, G + 1.9, 1.5, 1.0, 1, 3);
  picture(t, 'z', -22.7, 11.6, G + 1.7, 1.0, 1.3, 1, 2);
  picture(t, 'z', -9.1, 2.4, G + 1.7, 1.6, 1.1, -1, 2);
  picture(t, 'z', -9.1, 10.0, G + 1.7, 1.6, 1.1, -1, 1);
  // The saloon: over the piano, and by the door to the lobby.
  picture(t, 'z', 22.7, 11.6, G + 1.7, 1.0, 1.3, -1, 'man');
  picture(t, 'z', 9.1, 3.4, G + 1.7, 1.4, 1.0, 1, 3);
  picture(t, 'z', 9.1, 10.0, G + 1.7, 1.6, 1.1, 1, 0);
  // The corridors upstairs: a small one between every two doors.
  for (const s of [-1, 1]) {
    for (const [y, floor] of [[F1, 0], [F2, 1]]) {
      const suite = floor === 1 && s > 0;
      for (const [k, x] of (suite ? [12.4, 19.6] : [13.67, 18.33]).entries()) picture(t, 'x', 1.1, s * x, y + 1.5, 0.8, 0.6, -1, k + floor + (s > 0 ? 2 : 0));
    }
  }
  // The colonel's rooms: himself, over the bed's wall.
  picture(t, 'x', 1.3, 14.0, F2 + 1.6, 1.3, 1.7, 1, 'man');

  // ---- The two wings behind the house and the court between them (Virgil, AD's map, 2026-12-27; Robin the same
  // day: "connected hallways and multiple entrances", "Hidden places you crawl through", "Outdoor areas to sit").
  // One floor high, no cellar under them, flat roofs to sit on. A door under each back stair leads in. West the
  // library, and behind one of its bookcases the rooms that were shut up; east the winter garden, all glass, and
  // from it a hole behind the leaves into the passage behind the office.
  const WN = -27; // the wings' north wall
  const WC = 11; // their faces to the court
  const WT = F1; // their roofs
  const wtop = WT - SLAB;
  const wz = WN + WO / 2;
  const wx = WC + WO / 2;
  const SH = -20.4; // between the library and the shut rooms
  const LZ = -25.4; // the ladders from the court up to the roofs
  const skylight = [-22.65, -25.1, -21.65, -24.1];
  for (const s of [-1, 1]) {
    t.box(s * WC, 0, WN, s * X, G - SLAB, -Z, 'stone');
    t.slab(s * WC, WN, s * X, -Z, G, [], s < 0 ? 'floor' : 'stone', SLAB);
    t.slab(s * WC, WN, s * X, -Z, WT, s < 0 ? [skylight] : [], 'roof', SLAB);
    t.trim(s * WC - s * 0.08, WT - 0.3, WN - 0.08, s * X + s * 0.08, WT - 0.12, -Z, 'darkWood', PALE);
    // The roofs' rails, open where the ladder comes up.
    t.rail(s * WC, WN, s * X, WN + 0.08, WT);
    t.rail(s * X - s * 0.08, WN, s * X, -Z, WT);
    t.rail(s * WC, WN, s * WC + s * 0.08, LZ - 0.6, WT);
    t.rail(s * WC, LZ + 0.6, s * WC + s * 0.08, -Z, WT);
    p.ladders.push({ id: s < 0 ? 'west terrace' : 'east terrace', x: s * (WC - 0.05), z: LZ, y0: 0, y1: WT, face: s < 0 ? 'w' : 'e' });
  }
  // The library and the shut rooms, west.
  t.wall('x', wz, -X, -WC, G, wtop, [], { w: WO, b: WEAR.shut });
  t.wall('z', -xe, WN, SH, G, wtop, [], { w: WO, b: WEAR.shut });
  t.wall('z', -xe, SH, -Z, G, wtop, [pane(G, -18.2, 1.4, 0.9, 3.2), pane(G, -15.2, 1.4, 0.9, 3.2)], { w: WO, b: WEAR.library });
  t.wall('z', -wx, WN, SH, G, wtop, [], { w: WO, a: WEAR.shut });
  t.wall('z', -wx, SH, -Z, G, wtop, [pane(G, -19.0, 1.2, 0.9, 3.2), door(G, -16.5, { id: 'library', w: 1.2 })], { w: WO, a: WEAR.library });
  t.wall('x', SH, -X + WO, -WC - WO, G, wtop, [door(G, -21.2, { id: 'case', w: 1.2, h: 2.1, kind: 'secret', look: 'books', name: 'tall bookcase' })], { a: WEAR.shut, b: WEAR.library });
  bookcase(t, 'x', -Z, -Z - 0.38, -22.6, -13.2, G, 3.1);
  bookcase(t, 'x', SH + 0.1, SH + 0.48, -20.5, -11.45, G, 3.1);
  bookcase(t, 'x', SH + 0.1, SH + 0.48, -22.65, -21.9, G, 3.1);
  bookcase(t, 'z', -X + WO, -X + WO + 0.38, -17.4, -16.0, G, 3.1);
  for (const x of [-18.6, -15.4]) {
    bookcase(t, 'z', x, x - 0.36, -18.6, -15.6, G, 2.3);
    bookcase(t, 'z', x, x + 0.36, -18.6, -15.6, G, 2.3);
    t.trim(x - 0.42, G + 2.3, -18.66, x + 0.42, G + 2.36, -15.54, 'darkWood', PALE);
  }
  // A door that was: nailed up, in the wall to the shut rooms.
  boarded(t, 'x', SH + 0.1, -16.0, G, 1.1, 2.15, 1);
  t.thing('table', -13.2, -18.4, G, { rot: 90 });
  t.thing('chair', -14.0, -18.4, G, { rot: 90 });
  t.thing('chair', -12.4, -18.4, G, { rot: 270 });
  t.thing('lamp', -13.2, -18.0, G + 0.77);
  for (const [dz, h, c] of [[-0.5, 0.1, GREEN], [-0.2, 0.16, BROWN], [0.5, 0.07, TEAL]]) t.trim(-13.4, G + 0.77, -18.4 + dz - 0.1, -13.1, G + 0.77 + h, -18.4 + dz + 0.1, 'cloth', c, 0.4);
  seat(t, -21.5, -15.2, G, 'w', 0.85, GREEN);
  seat(t, -21.5, -18.2, G, 'w', 0.85, GREEN);
  t.thing('sidetable', -21.6, -16.7, G);
  t.thing('glass', -21.6, -16.6, G + 0.66);
  t.thing('bottle', -21.5, -16.85, G + 0.66);
  // The globe.
  t.box(-17.25, G, -14.5, -16.75, G + 0.7, -14.0, 'darkWood', null, PALE);
  p.trim.push({ up: true, x: -17.0, y0: G + 0.8, y1: G + 1.06, z: -14.25, r: 0.13, r1: 0.27, mat: 'cloth', tint: SKY, sky: 0.4 });
  p.trim.push({ up: true, x: -17.0, y0: G + 1.06, y1: G + 1.32, z: -14.25, r: 0.27, r1: 0.13, mat: 'cloth', tint: SKY, sky: 0.4 });
  p.trim.push({ up: true, x: -17.0, y0: G + 0.7, y1: G + 0.78, z: -14.25, r: 0.12, r1: 0.2, mat: 'iron', tint: BRASS, sky: 0.3 });
  rug(t, -14.7, -19.7, -11.7, -14.0, G, GREEN);
  rug(t, -22.3, -19.6, -19.3, -14.0, G, [0.44, 0.34, 0.22]);
  chandelier(t, -17.0, -17.1, G + 3.3, 0.6, wtop);
  lantern(t, -13.2, -15.2, G + 2.9, wtop - G - 3.07);
  lantern(t, -20.9, -16.7, G + 2.9, wtop - G - 3.07);
  for (const z of [-18.2, -15.2]) drape(t, 'z', -X + WO, z, G + 0.7, 1.4, 2.8, 1, [0.3, 0.4, 0.34]);
  picture(t, 'z', -WC - WO, -14.4, G + 1.6, 1.1, 0.9, -1, 'man');
  t.room('library', -X, SH, -WC, -Z, G);
  // The shut rooms: what the old owner left, under sheets. A way down from the roof, where a skylight was.
  t.wall('z', -16.6, WN + WO, -23.2, G, wtop, [], { a: WEAR.shut, b: WEAR.shut });
  p.ladders.push({ id: 'skylight', x: -22.56, z: -24.6, y0: G, y1: WT, face: 'w' });
  p.hatches.push({ id: 'skylight', x: -22.15, y: WT, z: -24.6, w: 0.95, d: 1.0 });
  sheeted(t, -20.4, -26.55, -18.2, -25.65, G, 0.95);
  sheeted(t, -19.2, -22.0, -17.3, -21.3, G, 1.3);
  sheeted(t, -22.62, -23.2, -22.36, -22.2, G, 1.9);
  t.thing('trunk', -17.4, -26.0, G);
  t.thing('trunk', -17.4, -25.0, G, { rot: 90 });
  t.thing('chair', -19.8, -23.6, G, { rot: 40 });
  t.thing('chair', -20.3, -22.9, G, { rot: 200 });
  sheeted(t, -14.7, -26.55, -12.2, -24.9, G, 0.7);
  t.thing('wardrobe', -11.75, -22.2, G, { rot: 270 });
  t.thing('crate', -15.8, -26.0, G);
  t.thing('crate', -15.8, -24.9, G);
  t.thing('barrel', -12.0, -23.8, G);
  t.bar(-13.4, G + 0.14, -24.4, -21.4, 0.14, 'cloth', [0.5, 0.3, 0.25]);
  t.trim(-16.48, G, -22.9, -16.4, G + 0.9, -21.9, 'darkWood', GOLD);
  t.trim(-16.4, G, -22.7, -16.33, G + 0.7, -21.95, 'darkWood', BROWN);
  t.pole(-14.2, G + 0.03, G + 0.12, -22.3, 0.5, 'iron', BRASS, 0.5);
  t.pole(-14.2, G + 0.12, G + 0.2, -22.3, 0.3, 'iron', INK, 0.3);
  for (const x of [-19.6, -14.0]) {
    boarded(t, 'x', WN + WO, x, G + 0.9, 1.3, 1.7, 1);
    boarded(t, 'x', WN, x, G + 0.9, 1.3, 1.7, -1);
    t.trim(x - 0.5, G + 1.5, WN + WO + 0.02, x + 0.5, G + 1.52, WN + WO + 0.03, 'glow', [0.7, 0.5, 0.3], 1);
  }
  boarded(t, 'z', -X, -23.6, G + 0.9, 1.3, 1.7, -1);
  boarded(t, 'z', -WC, -22.6, G + 0.9, 1.3, 1.7, 1);
  lantern(t, -20.8, -24.4, G + 1.9);
  t.box(-21.0, G, -24.6, -20.6, G + 1.7, -24.2, 'darkWood', 'hid');
  t.thing('crate', -20.8, -24.4, G, { rot: 10 });
  t.room('shut rooms', -X, WN, -WC, SH, G);

  // The winter garden, east: glass to three sides, beds of green, a basin, seats among the palms.
  const GLASS = [0.85, 0.9, 0.85];
  t.wall('x', wz, WC, X, G, wtop, [13.7, 17.0, 20.3].map((x) => pane(G, x, 2.4, 0.5, 3.6)), { w: WO, b: WEAR.garden, frame: GLASS });
  t.wall('z', xe, WN, -Z, G, wtop, [-24.6, -21.5, -18.4, -15.3].map((z) => pane(G, z, 2.2, 0.5, 3.6)), { w: WO, a: WEAR.garden, frame: GLASS });
  t.wall('z', wx, WN, -Z, G, wtop, [pane(G, -22.2, 2.2, 0.5, 3.6), door(G, -18.7, { id: 'garden', w: 1.6, h: 2.4 }), pane(G, -15.4, 2.2, 0.5, 3.6)], { w: WO, b: WEAR.garden, frame: GLASS });
  for (const x of [14.6, 19.4]) for (const z of [-23.4, -16.4]) t.pole(x, G, wtop, z, 0.07, 'iron', GLASS);
  for (const z of [-25.0, -22.5, -20.0, -17.5, -15.0]) t.cross(WC + WO, X - WO, wtop - 0.1, z, 0.04, 'iron', GLASS);
  for (const x of [13.4, 18.2]) t.trim(x, wtop - 0.015, -25.4, x + 2.4, wtop, -14.4, 'glow', [0.42, 0.5, 0.7], 1);
  plantBed(t, 11.5, -26.6, 16.4, -25.9, G, 5);
  plantBed(t, 17.6, -26.6, 22.6, -25.9, G, 5);
  plantBed(t, 21.9, -25.7, 22.6, -19.8, G, 5);
  plantBed(t, 21.9, -18.6, 22.6, -13.2, G, 5);
  plantBed(t, 16.3, -13.75, 21.7, -13.05, G, 5);
  // The leaves before the hole in the wall (for the eye: a man goes through them).
  for (let k = 0; k < 5; k++) t.trim(14.5 + k * 0.26, G, -13.42 + (k % 2) * 0.08, 14.72 + k * 0.26, G + 0.95 + (k % 3) * 0.22, -13.14, 'cloth', [[0.3, 0.46, 0.28], [0.38, 0.52, 0.3], [0.26, 0.4, 0.3]][k % 3], 0.5);
  t.trim(14.4, G, -13.5, 16.0, G + 0.22, -13.05, 'darkWood', [0.7, 0.5, 0.4]);
  // The basin in the middle, with its bowl.
  t.box(15.8, G, -21.1, 18.2, G + 0.5, -20.8, 'stone');
  t.box(15.8, G, -19.0, 18.2, G + 0.5, -18.7, 'stone');
  t.box(15.8, G, -20.8, 16.1, G + 0.5, -19.0, 'stone');
  t.box(17.9, G, -20.8, 18.2, G + 0.5, -19.0, 'stone');
  t.box(16.1, G, -20.8, 17.9, G + 0.3, -19.0, 'stone');
  t.trim(16.1, G + 0.36, -20.8, 17.9, G + 0.4, -19.0, 'glow', [0.3, 0.42, 0.46], 0.6);
  t.pole(17.0, G + 0.3, G + 1.1, -19.9, 0.06, 'stone', null);
  p.trim.push({ up: true, x: 17.0, y0: G + 1.1, y1: G + 1.22, z: -19.9, r: 0.4, r1: 0.52, mat: 'stone', tint: null, sky: 0.5 });
  palm(t, 14.0, -24.3, G);
  palm(t, 20.2, -24.3, G);
  palm(t, 20.6, -16.2, G);
  seat(t, 12.2, -23.9, G, 'w', 0.85, [0.8, 0.68, 0.45]);
  seat(t, 12.2, -22.3, G, 'w', 0.85, [0.8, 0.68, 0.45]);
  t.thing('roundtable', 13.7, -23.1, G);
  t.thing('jug', 13.6, -23.2, G + 0.77);
  t.thing('glass', 13.9, -23.0, G + 0.77);
  laid(t, 14.2, -15.6, G, 2);
  t.thing('bench', 19.2, -21.9, G);
  t.pole(18.9, G, G + 1.5, -23.3, 0.025, 'iron', BRASS);
  t.trim(18.7, G + 1.5, -23.5, 19.1, G + 2.0, -23.1, 'iron', BRASS);
  for (const [x, z] of [[13.5, -19.9], [20.4, -19.9], [17.0, -24.4]]) {
    t.pole(x, wtop - 1.0, wtop, z, 0.01, 'iron', INK);
    t.trim(x - 0.25, wtop - 1.35, z - 0.25, x + 0.25, wtop - 1.0, z + 0.25, 'cloth', [0.34, 0.5, 0.3], 0.5);
  }
  lantern(t, 17.0, -23.0, G + 2.9, wtop - G - 3.07);
  lantern(t, 17.0, -16.4, G + 2.9, wtop - G - 3.07);
  t.room('winter garden', WC, WN, X, -Z, G);

  // The court: paths, a sundial with benches round it, tables, green under the lobby's windows; open to the north.
  t.box(-WC, 0, -17.4, -WC + 0.6, G, -15.6, 'stone');
  t.box(-WC + 0.6, 0, -17.4, -WC + 1.0, 0.4, -15.6, 'stone');
  t.box(-WC + 1.0, 0, -17.4, -WC + 1.4, 0.2, -15.6, 'stone');
  t.box(WC - 0.6, 0, -19.7, WC, G, -17.7, 'stone');
  t.box(WC - 1.0, 0, -19.7, WC - 0.6, 0.4, -17.7, 'stone');
  t.box(WC - 1.4, 0, -19.7, WC - 1.0, 0.2, -17.7, 'stone');
  const PAVE = [0.92, 0.86, 0.76];
  t.trim(-1.1, 0, WN, 1.1, 0.035, -22.6, 'stone', PAVE, 0.7);
  t.trim(-2.6, 0, -22.6, 2.6, 0.035, -21.6, 'stone', PAVE, 0.7);
  t.trim(-2.6, 0, -18.4, 2.6, 0.035, -17.4, 'stone', PAVE, 0.7);
  t.trim(-2.6, 0, -21.6, -1.6, 0.035, -18.4, 'stone', PAVE, 0.7);
  t.trim(1.6, 0, -21.6, 2.6, 0.035, -18.4, 'stone', PAVE, 0.7);
  t.trim(-WC + 1.4, 0, -17.0, -2.6, 0.035, -16.0, 'stone', PAVE, 0.7);
  t.trim(-3.4, 0, -17.6, -2.6, 0.035, -16.0, 'stone', PAVE, 0.7);
  t.trim(2.6, 0, -19.2, WC - 1.4, 0.035, -18.2, 'stone', PAVE, 0.7);
  t.box(-0.3, 0, -20.3, 0.3, 0.95, -19.7, 'stone');
  t.trim(-0.4, 0.95, -20.4, 0.4, 1.02, -19.6, 'stone', [0.9, 0.9, 0.9]);
  t.trim(-0.02, 1.02, -20.25, 0.02, 1.3, -19.9, 'iron', BRASS);
  t.thing('bench', -4.4, -20.0, 0, { rot: 90 });
  t.thing('bench', 4.4, -20.0, 0, { rot: 90 });
  t.thing('bench', -6.0, -26.2, 0);
  t.thing('bench', 6.0, -26.2, 0);
  laid(t, -6.6, -23.0, 0, 3);
  laid(t, 6.8, -15.4, 0, 3);
  plantBed(t, -7.5, -13.9, -2.5, -13.1, 0, 5);
  plantBed(t, 2.5, -13.9, 7.5, -13.1, 0, 5);
  t.rail(-WC, WN, -1.9, WN + 0.14, 0, 0.9);
  t.rail(1.9, WN, WC, WN + 0.14, 0, 0.9);
  for (const s of [-1, 1]) {
    t.box(s * 1.4, 0, WN - 0.1, s * 1.9, 1.3, WN + 0.4, 'stone');
    lantern(t, s * 1.65, WN + 0.15, 1.5);
  }
  t.room('court', -WC, WN, WC, -Z, 0);
  // On the roofs: tables, a bench, a glass to look across the canyon with.
  laid(t, -17.0, -17.6, WT, 2);
  t.thing('bench', -14.0, -26.3, WT);
  t.thing('crate', -19.6, -21.2, WT);
  t.thing('barrel', -12.6, -14.2, WT);
  laid(t, 16.8, -21.6, WT, 2);
  t.thing('bench', 18.6, -26.3, WT);
  t.thing('crate', 13.2, -15.0, WT);
  t.thing('crate', 14.2, -15.1, WT);
  t.pole(21.6, WT, WT + 1.3, -26.1, 0.03, 'darkWood', PALE);
  t.bar(21.6, WT + 1.36, -26.7, -25.7, 0.05, 'iron', BRASS);

  // ---- The roof: flat, with a low wall round it, a glass lantern over the lobby, a tower at each corner and
  // four chimneys.
  const hatchHole = [-12.85, -3.8, -11.85, -2.8];
  const skyHole = [-4.5, -1.0, 4.5, 8.0];
  const towerHole = [19.45, 9.9, 20.45, 10.9]; // in the tower room's floor: the way down into the owner's rooms
  t.slab(-X, -Z, X, Z, RF, [hatchHole, skyHole, towerHole], 'roof', SLAB);
  // His two hearths upstairs (the colonel's, the smoking lounge's) and the trunk and the heap under a sheet in the
  // loft: felt and not drawn, as in the lobby.
  for (const [x0, y0, z0, x1, y1, z1, mat] of [
    [9.0, 8.6, 5.1, 9.65, 10.6, 7.7, 'stone'], [18.3, 5.0, 5.4, 18.95, 7.0, 7.6, 'stone'],
    [21.96, 12.2, 1.27, 22.34, 12.9, 2.42, 'darkWood'], [21.77, 12.2, -2.14, 22.64, 13.05, -0.65, 'cloth'],
  ]) t.box(x0, y0, z0, x1, y1, z1, mat, 'hid');
  // Virgil, AD's steep roofs, felt and not drawn: a man walks round them, and into the loft under the east one by its
  // doorway (x 15.3, z 2.4 to 3.6). The west roof and the brick tower; the front ones; the middle gable; the loft.
  for (const [x0, z0, x1, z1, y0, y1] of [
    [-X, -Z, -15.2, Z, 0, 6.8], [-15.6, 8, -7.8, Z, 0, 4.4], [7.8, 8, 15.3, Z, 0, 4.4], [-4.9, 8.1, 4.9, 13.3, 0, 6.8],
    [15.2, -Z, X, -9.2, 0, 6.8], [15.3, -9.2, 15.6, 2.4, 0, 2.7], [15.3, 3.6, 15.6, 9.2, 0, 2.7], [15.3, 2.4, 15.6, 3.6, 2.1, 2.7], [15.3, 9.2, 19.2, Z, 0, 6.8],
  ]) t.box(x0, RF + y0, z0, x1, RF + y1, z1, 'planks', 'hid');
  for (const s of [-1, 1]) {
    t.box(s * X, RF, -Z, s * X - s * 0.3, RF + 0.9, Z, 'planks');
    t.box(-X, RF, s * Z, X, RF + 0.9, s * Z - s * 0.3, 'planks');
    t.box(s * X, RF + 0.9, -Z, s * X - s * 0.3, RF + 1.6, Z, 'planks', 'air');
    t.box(-X, RF + 0.9, s * Z, X, RF + 1.6, s * Z - s * 0.3, 'planks', 'air');
  }
  t.trim(-X - 0.25, RF - 0.1, -Z - 0.25, X + 0.25, RF + 0.08, Z + 0.25, 'darkWood', PALE);
  t.trim(-X - 0.12, RF + 0.9, -Z - 0.12, X + 0.12, RF + 0.98, -Z + 0.42, 'darkWood', PALE);
  t.trim(-X - 0.12, RF + 0.9, Z - 0.42, X + 0.12, RF + 0.98, Z + 0.12, 'darkWood', PALE);
  for (const s of [-1, 1]) t.trim(s * X - s * 0.42, RF + 0.9, -Z, s * X + s * 0.12, RF + 0.98, Z, 'darkWood', PALE);
  // The lantern: glass all round, so the lobby has the sky's light.
  const LT = RF + 3.0;
  t.wall('x', -1.0, -4.5, 4.5, RF, LT, [-2.25, 2.25].map((x) => ({ at: x, w: 3.6, y0: RF + 0.5, y1: LT - 0.3, glass: true })), { w: 0.2 });
  t.wall('x', 8.0, -4.5, 4.5, RF, LT, [-2.25, 2.25].map((x) => ({ at: x, w: 3.6, y0: RF + 0.5, y1: LT - 0.3, glass: true })), { w: 0.2 });
  t.wall('z', -4.5, -1.0, 8.0, RF, LT, [1.25, 5.75].map((z) => ({ at: z, w: 3.6, y0: RF + 0.5, y1: LT - 0.3, glass: true })), { w: 0.2 });
  t.wall('z', 4.5, -1.0, 8.0, RF, LT, [1.25, 5.75].map((z) => ({ at: z, w: 3.6, y0: RF + 0.5, y1: LT - 0.3, glass: true })), { w: 0.2 });
  t.box(-4.9, LT, -1.4, 4.9, LT + 0.2, 8.4, 'roof');
  p.trim.push({ hip: [-4.9, -1.4, 4.9, 8.4], y0: LT + 0.2, y1: LT + 2.0, in: [4.9, 3.6], mat: 'roof', tint: [0.8, 0.8, 0.85], sky: 1 });
  // A steep skirt of slates round the flat roof, as the grand houses of the day had, and a gable over the door.
  p.trim.push({ hip: [-X - 0.6, -Z - 0.6, X + 0.6, Z + 0.6], y0: RF - 0.02, y1: RF + 1.45, in: [0.85, 0.85], open: true, mat: 'roof', tint: [0.8, 0.8, 0.85], sky: 1 });
  p.trim.push({ hip: [-6.2, Z - 5.5, 6.2, Z + 0.75], y0: RF + 1.3, y1: RF + 4.4, in: [6.2, 0], mat: 'roof', tint: [0.8, 0.8, 0.85], sky: 1, end: { mat: 'planks', tint: ['coat', 1] } });
  t.trim(-5.6, RF + 0.9, Z - 0.3, 5.6, RF + 1.32, Z + 0.72, 'planks', ['coat', 1]);
  t.trim(-0.75, RF + 1.9, Z + 0.74, 0.75, RF + 3.1, Z + 0.78, 'glow', WARM, 1);
  t.trim(-0.9, RF + 1.78, Z + 0.72, 0.9, RF + 1.9, Z + 0.82, 'darkWood', PALE);
  // Dormers in the skirt, front and back: a lit window under a little roof of its own.
  for (const sz of [-1, 1]) {
    for (const x of [-17.5, -12.5, 12.5, 17.5]) {
      const zf = sz * (Z + 0.5);
      t.trim(x - 0.75, RF + 0.1, Math.min(zf, zf - sz * 0.9), x + 0.75, RF + 1.5, Math.max(zf, zf - sz * 0.9), 'planks', ['coat', 1]);
      t.trim(x - 0.45, RF + 0.35, zf - (sz > 0 ? 0 : 0.04), x + 0.45, RF + 1.3, zf + (sz > 0 ? 0.04 : 0), 'glow', WARM, 1);
      p.trim.push({ hip: [x - 0.95, Math.min(zf + sz * 0.15, zf - sz * 1.1), x + 0.95, Math.max(zf + sz * 0.15, zf - sz * 1.1)], y0: RF + 1.5, y1: RF + 2.2, in: [0.95, 0], mat: 'roof', tint: [0.8, 0.8, 0.85], sky: 1, end: { mat: 'planks', tint: ['coat', 1] } });
    }
  }
  t.pole(0, LT + 1.8, LT + 5.2, 3.5, 0.04, 'iron', INK);
  t.trim(0.04, LT + 4.3, 3.49, 1.4, LT + 5.1, 3.51, 'cloth', TEAL, 1);
  // The towers and their pointed roofs.
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const x = sx * (X - 1.9);
      const z = sz * (Z - 1.9);
      const room = sx > 0 && sz > 0; // the one over the owner's rooms is a room; the others are shut
      if (!room) t.box(x - 1.9, RF, z - 1.9, x + 1.9, RF + 3.2, z + 1.9, 'planks');
      t.trim(x - 2.05, RF + 3.2, z - 2.05, x + 2.05, RF + 3.4, z + 2.05, 'darkWood', PALE);
      p.trim.push({ up: true, x, y0: RF + 3.4, y1: RF + 7.6, z, r: 2.75, r1: 0.05, mat: 'roof', tint: [0.8, 0.8, 0.85], sky: 1 });
      t.pole(x, RF + 7.6, RF + 8.6, z, 0.03, 'iron', BRASS);
      if (!room) for (const [dx, dz] of [[sx, 0], [0, sz]]) t.trim(x + dx * 1.9 - (dx ? 0.02 : 0.5), RF + 1.2, z + dz * 1.9 - (dz ? 0.02 : 0.5), x + dx * 1.9 + (dx ? 0.02 : 0.5), RF + 2.5, z + dz * 1.9 + (dz ? 0.02 : 0.5), 'glow', WARM, 1);
    }
  }
  // The tower room, over the owner's rooms (Robin, 2026-12-27: "Hidden places"; the room is Virgil, AD's idea):
  // a door from the roof, a glass to watch the bridge with, and under a hatch a ladder down beside his bed.
  {
    const [x0, z0, x1, z1] = [X - 3.8, Z - 3.8, X, Z];
    const top = RF + 3.2;
    t.wall('x', z0 + 0.1, x0, x1, RF, top, [door(RF, 21.7, { id: 'tower room', w: 0.95, h: 2.0 })], { w: 0.2, b: WEAR.plain });
    t.wall('x', z1 - 0.1, x0, x1, RF, top, [pane(RF, 21.1, 1.2, 1.0, 2.3)], { w: 0.2, a: WEAR.plain });
    t.wall('z', x0 + 0.1, z0 + 0.2, z1 - 0.2, RF, top, [], { w: 0.2, b: WEAR.plain });
    t.wall('z', x1 - 0.1, z0 + 0.2, z1 - 0.2, RF, top, [pane(RF, 11.1, 1.2, 1.0, 2.3)], { w: 0.2, a: WEAR.plain });
    t.box(x0, top - 0.2, z0, x1, top, z1, 'planks');
    p.ladders.push({ id: 'tower', x: 19.54, z: 10.4, y0: F2, y1: RF, face: 'w' });
    p.hatches.push({ id: 'tower', x: 19.95, y: RF, z: 10.4, w: 0.95, d: 1.0 });
    // The glass on its legs at the east window, a table with his bottle, a trunk, a chair, maps on the wall.
    t.pole(22.1, RF, RF + 1.35, 11.1, 0.03, 'darkWood', PALE);
    t.cross(21.6, 22.6, RF + 1.42, 11.1, 0.05, 'iron', BRASS);
    t.thing('sidetable', 21.9, 12.2, RF);
    t.thing('bottle', 21.85, 12.25, RF + 0.66);
    t.thing('glass', 22.05, 12.1, RF + 0.66);
    t.thing('chair', 21.0, 12.1, RF, { rot: 300 });
    t.thing('trunk', 19.9, 12.3, RF);
    picture(t, 'z', x0 + 0.2, 11.9, RF + 1.3, 0.9, 0.7, 1, 1);
    rug(t, 20.6, 9.6, 22.5, 11.6, RF, [0.3, 0.42, 0.4]);
    lantern(t, 21.0, 11.0, RF + 2.4, 0.4);
    t.room('tower room', x0, z0, x1, z1, RF);
    t.post('tower', 21.5, 10.4, 180, RF);
  }
  for (const [x, z] of [[-16, -6], [16, -6], [-14, 6], [14, 6]]) {
    t.box(x - 0.6, RF, z - 0.6, x + 0.6, RF + 2.6, z + 0.6, 'stone');
    t.trim(x - 0.7, RF + 2.6, z - 0.7, x + 0.7, RF + 2.8, z + 0.7, 'stone', [0.8, 0.8, 0.8]);
  }
  t.thing('crate', -8.5, -8.0, RF);
  t.thing('barrel', 9.0, 9.5, RF);

  // ---- The outside, for the eye: bands at each floor, the name over the door.
  for (const y of [F1, F2]) {
    t.trim(-X - 0.06, y - 0.2, -Z - 0.06, X + 0.06, y, -Z, 'darkWood', PALE);
    t.trim(-X - 0.06, y - 0.2, Z, X + 0.06, y, Z + 0.06, 'darkWood', PALE);
    for (const s of [-1, 1]) t.trim(s * X, y - 0.2, -Z, s * X + s * 0.06, y, Z, 'darkWood', PALE);
  }

  // ---- Where a man may stand.
  t.post('library', -13.4, -15.0, 90, G);
  t.post('reader', -20.6, -19.3, 180, G);
  t.post('shut', -13.4, -22.6, 180, G);
  t.post('garden', 16.8, -17.4, 180, G);
  t.post('palms', 20.4, -22.4, 90, G);
  t.post('court', 2.4, -23.6, 0, 0);
  t.post('court west', -8.4, -20.4, 270, 0);
  t.post('west roof', -15.4, -22.0, 0, WT);
  t.post('east roof', 16.4, -24.6, 0, WT);
  t.post('steps', 2.5, Z + 1.6, 180, G);
  t.post('porch west', -14, Z + 1.5, 180, G);
  t.post('porch east', 15, Z + 1.6, 180, G);
  t.post('balcony', -6, Z + 1.6, 180, F1);
  t.post('balcony east', 12, Z + 1.7, 180, F1);
  t.post('lobby', 2.4, 1.0, 180, G);
  t.post('desk', -7.8, 4.6, 270, G);
  t.post('stairs', 0, -10.5, 180, LAND);
  t.post('gallery west', -7.6, 4.0, 270, F1);
  t.post('gallery east', 7.6, 8.0, 90, F1);
  t.post('gallery top', 0, 11.6, 0, F2);
  t.post('dining', -17.5, 4.6, 90, G);
  t.post('kitchen', -18.8, -8.6, 180, G);
  t.post('bar', 15.0, 0.5, 180, G);
  t.post('cards', 17.8, 7.6, 90, G);
  t.post('office', 18.6, -8.0, 180, G);
  t.post('stores', -14.0, 0.5, 270, BF);
  t.post('wine', 0, 0.2, 180, BF);
  t.post('boiler', 15.5, 5.0, 90, BF);
  t.post('strongroom', 18.5, -8.5, 90, BF);
  t.post('first west', -16, 0, 270, F1);
  t.post('first east', 16, 0, 90, F1);
  t.post('ballroom', -15.5, 8.4, 0, F1);
  t.post('band', -13.6, 3.6, 180, F2);
  t.post('games', 14.8, 8.6, 90, F1);
  t.post('lounge', 20.4, 9.0, 0, F1);
  t.post('second west', -17, 0, 270, F2);
  t.post('second hall', 11, -3.0, 180, F2);
  t.post('suite door', 13.4, 0, 90, F2);
  t.post('suite', 15.5, 5.2, 0, F2);
  t.post('suite window', 11.2, 10.2, 0, F2);
  t.post('roof', 6, -8, 180, RF);
});

// ---------------------------------------------------------------------------------------------------------
// The small houses round the hotel. Each has a hatch in its floor and a ladder down to a tunnel.
// ---------------------------------------------------------------------------------------------------------

const TUN = BF; // the tunnels' floor, level with the cellar's
const FL = 0.3; // a small house's floor over the mesa

/** The ground a small house stands on, with the shaft down to the tunnel cut out; the shaft's walls; its ladder and hatch. */
function footing(t, x0, z0, x1, z1, shaft, face, mat = 'stone') {
  const [sx, sz] = shaft;
  const hole = [sx - 0.55, sz - 0.55, sx + 0.55, sz + 0.55];
  for (const r of cut([x0, z0, x1, z1], [hole])) t.box(r[0], -0.8, r[1], r[2], FL, r[3], mat);
  const p = t.p;
  const lx = face === 'w' ? sx - 0.5 : face === 'e' ? sx + 0.5 : sx;
  const lz = face === 'n' ? sz - 0.5 : face === 's' ? sz + 0.5 : sz;
  p.ladders.push({ id: 'shaft', x: lx, z: lz, y0: TUN, y1: FL, face });
  p.hatches.push({ id: 'shaft', x: sx, y: FL, z: sz, w: 1.1, d: 1.1 });
}

/** The gatehouse at the bridge's end: one stone room for the guard, a porch towards the road. */
const gatehouse = plan('The gatehouse', [7, 4.6, 6], { coat: null }, (t) => {
  const p = t.p;
  const wear = WEAR.plain;
  footing(t, -3.5, -3, 3.5, 3, [2.3, -1.9], 's');
  const top = FL + 3.0;
  const st = { mat: 'stone', w: 0.35 };
  t.wall('x', 2.83, -3.5, 3.5, FL, top, [pane(FL, -1.6, 1.1, 1.0, 2.2), pane(FL, 1.8, 1.1, 1.0, 2.2)], { ...st, a: wear });
  t.wall('x', -2.83, -3.5, 3.5, FL, top, [pane(FL, 0, 1.0, 1.0, 2.2)], { ...st, b: wear });
  t.wall('z', -3.33, -3, 3, FL, top, [door(FL, 0.6, { id: 'door', w: 1.1 })], { ...st, b: wear });
  t.wall('z', 3.33, -3, 3, FL, top, [pane(FL, 0.8, 1.0, 1.0, 2.2)], { ...st, a: wear });
  t.box(-3.8, top, -3.3, 3.8, top + 0.22, 3.3, 'roof');
  p.trim.push({ hip: [-3.8, -3.3, 3.8, 3.3], y0: top + 0.22, y1: top + 2.0, in: [3.3, 3.3], mat: 'roof', sky: 1 });
  t.box(1.9, top, 1.6, 2.7, top + 1.9, 2.4, 'stone');
  t.box(-4.4, 0, -0.2, -3.5, FL, 1.4, 'stone');
  t.thing('table', 0.2, 1.4, FL);
  t.thing('chair', 0.2, 0.5, FL, { rot: 180 });
  t.thing('chair', -1.0, 1.4, FL, { rot: 90 });
  t.thing('bottle', 0.4, 1.5, FL + 0.77);
  t.thing('glass', -0.1, 1.3, FL + 0.77);
  t.thing('trunk', -2.5, 2.2, FL);
  t.thing('crate', 0.3, -2.1, FL);
  bed(t, -1.2, -2.0, FL, 'w', 0.9);
  t.box(2.5, FL, 0.9, 3.1, FL + 0.9, 2.4, 'iron', null, SOOT);
  t.lamp(2.35, 1.6, FL + 0.5, 'lamp', true); // the glow of its firebox (a camp's fire stood on the floor beside it)
  lantern(t, 0, 0.3, top - 0.5, 0.3);
  lantern(t, -3.62, -0.55, FL + 2.2);
  t.room('guard room', -3.5, -3, 3.5, 3, FL);
  t.post('guard', -0.6, 0.2, 90, FL);
});

/** The stable and carriage house: four stalls, a carriage, a hay loft over the stalls. */
const stable = plan('The stable', [12, 7.4, 16], { coat: '#7a5a40' }, (t) => {
  const p = t.p;
  footing(t, -6, -8, 6, 8, [-4.2, -5.6], 'n', 'ground');
  const top = FL + 5.4;
  const LOFT = FL + 2.7;
  t.wall('x', 7.86, -6, 6, FL, top, [door(FL, 1.5, { id: 'big', w: 3.2, h: 2.9, open: true }), pane(FL, -3.6, 1.0, 1.3, 2.2)], { w: 0.28 });
  t.wall('x', -7.86, -6, 6, FL, top, [pane(FL, 1.5, 1.0, 1.3, 2.2), { at: -3.2, w: 1.2, y0: LOFT + 0.5, y1: LOFT + 1.8 }], { w: 0.28 });
  t.wall('z', -5.86, -8, 8, FL, top, [-4.5, -0.5, 3.5].map((z) => pane(FL, z, 0.8, 1.5, 2.2)), { w: 0.28 });
  t.wall('z', 5.86, -8, 8, FL, top, [door(FL, 4.5, { id: 'side', w: 1.1 }), pane(FL, -2, 1.0, 1.3, 2.2)], { w: 0.28 });
  t.box(-6.3, top, -8.3, 6.3, top + 0.2, 8.3, 'roof');
  p.trim.push({ hip: [-6.3, -8.3, 6.3, 8.3], y0: top + 0.2, y1: top + 3.0, in: [6.3, 0], mat: 'roof', sky: 1, end: { mat: 'planks', tint: ['coat', 0.9] } });
  // The stalls along the west wall, each with its hay; the hatch is under the straw of the last one.
  for (let k = 0; k <= 4; k++) {
    const z = -7.7 + k * 3.0;
    if (k > 0 && k < 4) t.box(-5.7, FL, z - 0.06, -2.6, FL + 1.5, z + 0.06, 'planks');
    t.box(-2.72, FL, z - 0.1, -2.5, LOFT - SLAB, z + 0.1, 'post');
  }
  for (let k = 0; k < 4; k++) {
    const z = -6.2 + k * 3.0;
    if (k > 0) t.box(-2.66, FL, z - 1.4, -2.56, FL + 1.3, z - 0.2, 'planks');
    t.trim(-5.7, FL, z - 1.4, -2.7, FL + 0.05, z + 1.4, 'hay');
    if (k > 0) t.box(-5.7, FL, z + 0.6, -5.0, FL + 0.6, z + 1.4, 'hay');
  }
  // The loft over the stalls, and its ladder.
  t.slab(-5.72, -7.72, -1.2, 4.3, LOFT);
  t.rail(-1.28, -7.7, -1.2, 3.2, LOFT);
  p.ladders.push({ id: 'loft', x: -0.9, z: 4.36, y0: FL, y1: LOFT, face: 'n' });
  t.slab(-1.5, 3.2, -0.3, 4.3, LOFT);
  for (const [x, z, h] of [[-4.6, -6.6, 1.0], [-3.2, -6.4, 0.6], [-4.8, -4.4, 0.6], [-4.4, 0.6, 1.0], [-2.9, 1.4, 0.5]]) t.box(x - 0.7, LOFT, z - 0.7, x + 0.7, LOFT + h, z + 0.7, 'hay');
  // The carriage, the tack, the feed.
  t.box(1.2, FL + 0.7, -5.6, 3.6, FL + 1.0, -1.6, 'darkWood');
  t.box(1.3, FL + 1.0, -5.5, 3.5, FL + 2.3, -3.2, 'darkWood', null, [0.5, 0.56, 0.5]);
  t.box(1.55, FL + 1.0, -3.2, 3.25, FL + 1.64, -2.75, 'darkWood', 'hid'); // the driver's seat, as Virgil, AD draws it
  for (const x of [1.15, 3.65]) for (const z of [-4.9, -2.3]) p.trim.push({ across: true, x0: x - 0.05, x1: x + 0.05, y: FL + 0.62, z, r: 0.62, mat: 'darkWood', tint: [0.7, 0.6, 0.5], sky: 0.4 });
  t.box(2.3, FL + 0.55, -1.6, 2.5, FL + 0.7, 1.0, 'darkWood');
  for (const z of [-7.2, -6.5]) t.thing('barrel', 4.9, z, FL);
  t.thing('crate', 4.9, -5.2, FL);
  t.thing('crate', 3.9, -7.1, FL);
  for (const z of [1.2, 2.4]) {
    p.trim.push({ along: true, x: 5.55, y: FL + 1.5, z0: z - 0.25, z1: z + 0.25, r: 0.2, mat: 'darkWood', tint: [0.6, 0.4, 0.3], sky: 0.4 });
    t.trim(5.5, FL + 1.0, z - 0.02, 5.7, FL + 1.5, z + 0.02, 'iron', INK);
  }
  t.thing('bench', 4.9, 6.9, FL);
  lantern(t, 1.5, 1.0, LOFT + 0.2, 0.4);
  lantern(t, 1.5, 8.2, FL + 2.6);
  t.room('stable', -6, -8, 6, 8, FL);
  t.post('groom', 1.0, 3.2, 180, FL);
  t.post('loft', -3.4, -2.4, 90, LOFT);
});

/** The bath house over the hot spring: a stone pool, two rooms with tubs, the stove. */
const baths = plan('The bath house', [10, 5, 12], { coat: '#b9c0b0' }, (t) => {
  const p = t.p;
  const wear = WEAR.sky;
  footing(t, -5, -6, 5, 6, [3.9, -4.2], 'n');
  const top = FL + 3.3;
  t.wall('x', 5.86, -5, 5, FL, top, [door(FL, 0, { id: 'door', w: 1.2 }), pane(FL, -3, 1.0, 1.3, 2.3, -1), pane(FL, 3, 1.0, 1.3, 2.3, -1)], { w: 0.28, a: wear });
  t.wall('x', -5.86, -5, 5, FL, top, [pane(FL, -2.5, 1.0, 1.5, 2.3), pane(FL, 0, 1.0, 1.5, 2.3)], { w: 0.28, b: wear });
  t.wall('z', -4.86, -6, 6, FL, top, [pane(FL, 2.5, 1.0, 1.5, 2.3, 1), pane(FL, -2.5, 1.0, 1.5, 2.3)], { w: 0.28, b: wear });
  t.wall('z', 4.86, -6, 6, FL, top, [pane(FL, 2.5, 1.0, 1.5, 2.3), door(FL, -1.6, { id: 'back', w: 1.0 })], { w: 0.28, a: wear });
  t.box(-5.3, top, -6.3, 5.3, top + 0.2, 6.3, 'roof');
  p.trim.push({ hip: [-5.3, -6.3, 5.3, 6.3], y0: top + 0.2, y1: top + 2.3, in: [5.3, 4.2], mat: 'roof', sky: 1 });
  // The pool of the spring in the front room; two rooms with tubs behind, and the stove's corner.
  t.wall('x', -0.5, -4.72, 4.72, FL, top, [door(FL, -2.6, { open: true }), arch(FL, 2.6, 1.2, 2.2)], { a: wear, b: wear });
  t.wall('z', 0, -5.72, -0.6, FL, top, [], { a: wear, b: wear });
  for (const [x0, z0, x1, z1] of [[-3.2, 1.2, 3.2, 1.5], [-3.2, 4.3, 3.2, 4.6], [-3.2, 1.5, -2.9, 4.3], [2.9, 1.5, 3.2, 4.3]]) t.box(x0, FL, z0, x1, FL + 0.5, z1, 'stone');
  t.trim(-2.9, FL + 0.36, 1.5, 2.9, FL + 0.38, 4.3, 'cream', [0.36, 0.6, 0.62], 0.6);
  for (const x of [-3.2, -1.2]) {
    t.box(x - 0.42, FL, -4.9, x + 0.42, FL + 0.62, -3.2, 'iron', null, [0.75, 0.6, 0.4]);
    t.trim(x - 0.34, FL + 0.5, -4.82, x + 0.34, FL + 0.52, -3.28, 'cream', [0.4, 0.62, 0.64], 0.4);
  }
  t.thing('screen', -2.2, -1.6, FL);
  t.thing('stool', -3.9, -2.4, FL);
  t.thing('washstand', -4.3, -0.95, FL, { rot: 90 });
  t.thing('jug', -4.3, -0.95, FL + 0.8);
  t.thing('bench', 3.6, 0.2, FL);
  t.thing('bench', -3.6, 5.2, FL);
  t.box(1.0, FL, -5.5, 2.2, FL + 1.2, -4.6, 'iron', null, SOOT);
  t.lamp(1.6, -4.4, FL + 0.5, 'lamp', true); // the glow of its firebox
  p.trim.push({ up: true, x: 1.6, y0: FL + 1.2, y1: top + 1.2, z: -5.1, r: 0.14, r1: 0.14, mat: 'iron', tint: SOOT, sky: 0.5 });
  t.thing('screen', 3.0, -3.1, FL);
  t.thing('crate', 0.7, -1.3, FL);
  for (const [x, z] of [[-2.0, 0.3], [0, 0.3], [2.0, 0.3]]) t.trim(x - 0.35, FL + 1.3, z - 0.31, x + 0.35, FL + 2.0, z - 0.29, 'cloth', LINEN, 0.4);
  lantern(t, 0, 2.9, top - 0.6, 0.3);
  lantern(t, -2.4, -3.2, top - 0.6, 0.3);
  lantern(t, 0.7, 6.2, FL + 2.5);
  t.room('bath house', -5, -6, 5, 6, FL);
  t.post('pool', 0, 0.4, 180, FL);
});

/** The chapel: benches, a pulpit, a bell tower with a ladder up to the bell. */
const chapel = plan('The chapel', [8, 12.4, 14], { coat: '#d9d2bd' }, (t) => {
  const p = t.p;
  const wear = WEAR.plain;
  footing(t, -4, -7, 4, 7, [2.9, -5.2], 'n');
  const top = FL + 4.4;
  const BELL = FL + 8.0;
  t.wall('x', 6.86, -4, 4, FL, top, [door(FL, 0, { id: 'door', w: 1.5, h: 2.4 })], { w: 0.28, a: wear });
  t.wall('x', -6.86, -4, 4, FL, top, [{ at: 0, w: 1.2, y0: FL + 1.6, y1: FL + 3.6, glass: true }], { w: 0.28, b: wear });
  for (const s of [-1, 1]) t.wall('z', s * 3.86, -7, 7, FL, top, [-3.5, 0, 3.5].map((z) => pane(FL, z, 0.8, 1.2, 3.0, z === 0 ? -s : 0)), { w: 0.28, ...(s < 0 ? { b: wear } : { a: wear }) });
  for (const r of cut([-4.3, -7.3, 4.3, 7.3], [[-1.55, 4.4, 1.55, 6.8]])) t.box(r[0], top, r[1], r[2], top + 0.2, r[3], 'roof');
  p.trim.push({ hip: [-4.3, -7.3, 4.3, 4.2], y0: top + 0.2, y1: top + 3.4, in: [4.3, 0], mat: 'roof', sky: 1, end: { mat: 'planks', tint: ['coat', 1] } });
  // The tower over the door: a ladder up to a loft, and a second up to the bell.
  const LOFT = FL + 3.2;
  t.rail(-1.6, 4.4, 0.4, 4.48, LOFT);
  t.slab(-1.6, 4.4, 1.6, 6.72, LOFT, [[0.5, 4.6, 1.5, 5.6]]);
  t.box(-1.75, LOFT - SLAB, 4.2, -1.6, top + 0.2, 6.72, 'planks');
  t.box(1.6, LOFT - SLAB, 4.2, 1.75, top + 0.2, 6.72, 'planks');
  p.ladders.push({ id: 'loft', x: 1.0, z: 4.52, y0: FL, y1: LOFT, face: 'n' });
  for (const s of [-1, 1]) {
    t.box(s * 1.75, top + 0.2, 4.2, s * 1.55, BELL + 2.2, 7.0, 'planks');
    t.box(-1.75, top + 0.2, s > 0 ? 7.0 : 4.2, 1.75, BELL - SLAB, s > 0 ? 6.8 : 4.4, 'planks');
    t.box(-1.75, BELL + 1.0, s > 0 ? 7.0 : 4.2, 1.75, BELL + 2.2, s > 0 ? 6.8 : 4.4, 'planks');
    t.rail(-1.55, s > 0 ? 6.72 : 4.4, 1.55, s > 0 ? 6.8 : 4.48, BELL, 1.0);
  }
  for (const s of [-1, 1]) {
    t.box(s * 1.75, BELL, 4.2, s * 1.55, BELL + 1.0, 4.6, 'planks');
    t.box(s * 1.75, BELL, 6.6, s * 1.55, BELL + 1.0, 7.0, 'planks');
  }
  t.slab(-1.55, 4.4, 1.55, 6.8, BELL, [[-1.5, 4.6, -0.5, 5.6]]);
  p.ladders.push({ id: 'bell', x: -1.0, z: 4.52, y0: LOFT, y1: BELL, face: 'n' });
  t.box(-2.0, BELL + 2.2, 3.95, 2.0, BELL + 2.4, 7.25, 'roof');
  p.trim.push({ up: true, x: 0, y0: BELL + 2.4, y1: BELL + 5.0, z: 5.6, r: 2.3, r1: 0.04, mat: 'roof', tint: [0.8, 0.8, 0.85], sky: 1 });
  p.trim.push({ up: true, x: 0, y0: BELL + 1.2, y1: BELL + 1.9, z: 5.6, r: 0.42, r1: 0.2, mat: 'iron', tint: BRASS, sky: 0.8 });
  t.trim(-1.5, BELL + 1.95, 5.56, 1.5, BELL + 2.05, 5.64, 'darkWood');
  t.pole(0, BELL + 5.0, BELL + 6.0, 5.6, 0.03, 'iron', INK);
  t.trim(-0.3, BELL + 5.55, 5.58, 0.3, BELL + 5.62, 5.62, 'iron', INK);
  // The benches, the pulpit, the table at the far end; the hatch is behind it.
  for (const z of [-2.6, -1.2, 0.2, 1.6, 3.0]) for (const s of [-1, 1]) t.thing('bench', s * 1.9, z, FL);
  t.box(-0.9, FL, -5.6, 0.9, FL + 1.0, -4.9, 'darkWood', null, PALE);
  t.trim(-1.0, FL + 1.0, -5.7, 1.0, FL + 1.03, -4.8, 'cloth', LINEN);
  t.thing('lamp', -0.6, -5.25, FL + 1.03);
  t.thing('lamp', 0.6, -5.25, FL + 1.03);
  t.box(-3.4, FL, -4.4, -2.5, FL + 1.2, -3.6, 'darkWood', null, PALE);
  t.thing('screen', 2.9, -4.1, FL);
  rug(t, -0.6, -4.4, 0.6, 4.2, FL, TEAL);
  lantern(t, 0, -1.0, top - 0.8, 0.5);
  lantern(t, 0, 7.2, FL + 2.9);
  t.room('chapel', -4, -7, 4, 7, FL);
  t.post('aisle', 0, 0.9, 180, FL);
  t.post('bell', 0.6, 5.9, 180, BELL);
});

/** The pavilion on the rim: a roof on eight posts, benches, a view. The hatch is in the middle of its floor. */
const pavilion = plan('The pavilion', [8, 4.6, 8], { coat: '#d9d2bd' }, (t) => {
  const p = t.p;
  footing(t, -4, -4, 4, 4, [1.8, 0.2], 'e', 'floor');
  const top = FL + 3.0;
  for (const [x, z] of [[-3.7, -3.7], [0, -3.7], [3.7, -3.7], [-3.7, 0], [3.7, 0], [-3.7, 3.7], [0, 3.7], [3.7, 3.7]]) {
    t.box(x - 0.13, FL, z - 0.13, x + 0.13, top, z + 0.13, 'post');
    t.trim(x - 0.2, top - 0.3, z - 0.2, x + 0.2, top, z + 0.2, 'darkWood', PALE);
  }
  t.rail(-3.7, -3.78, 3.7, -3.7, FL);
  for (const s of [-1, 1]) t.rail(s * 3.7, -3.7, s * 3.78, 3.7, FL);
  for (const s of [-1, 1]) t.rail(s * 1.2, 3.7, s * 3.7, 3.78, FL);
  t.box(-4.3, top, -4.3, 4.3, top + 0.18, 4.3, 'roof');
  p.trim.push({ hip: [-4.3, -4.3, 4.3, 4.3], y0: top + 0.18, y1: top + 2.5, in: [4.3, 4.3], mat: 'roof', sky: 1 });
  t.pole(0, top + 1.7, top + 2.6, 0, 0.03, 'iron', BRASS);
  t.box(-4.5, 0, 3.9, 4.5, 0.15, 4.5, 'stone');
  for (const s of [-1, 1]) t.thing('bench', s * 2.2, -3.2, FL);
  t.thing('bench', -3.2, 0.6, FL, { rot: 90 });
  t.thing('sidetable', 3.1, 2.7, FL);
  t.thing('bottle', 3.1, 2.7, FL + 0.66);
  lantern(t, 0, -1.6, top - 0.5, 0.3);
  t.room('pavilion', -4, -4, 4, 4, FL);
  t.post('view', 2.0, -1.6, 0, FL);
});

/** The plans, by the name a level builds them by. */
// The tool and the small helpers, for other files of plans (src/data/lake.js).
export { plan, door, arch, pane, bed, rug, climbRail, picture, lantern, chandelier, laid, seat, plantBed, bookcase, boarded, drape };

hotel.drawn = true; // Virgil, AD's mansion (assets/models/queen/)
export const GRAND = { 'grand-hotel': hotel, 'grand-gatehouse': gatehouse, 'grand-stable': stable, 'grand-baths': baths, 'grand-chapel': chapel, 'grand-pavilion': pavilion };

/** How deep under the mesa the tunnels' floor lies, and how high a small house's floor is over it. */
export const UNDER = { tunnel: TUN, floor: FL };

/** Where each small house's shaft comes down, in the plan's own metres: the tunnels are dug to these. */
export const SHAFTS = { 'grand-gatehouse': [2.3, -1.9], 'grand-stable': [-4.2, -5.6], 'grand-baths': [3.9, -4.2], 'grand-chapel': [2.9, -5.2], 'grand-pavilion': [1.8, 0.2] };

/** The hotel's hidden cellar doors, in its own metres: where each tunnel starts. */
export const CELLAR_DOORS = { north: [0, -Z], south: [5, Z], west: [-X, 2], east: [X, 6] };
