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
  plain: { paper: [0.98, 0.95, 0.86], dado: null },
};
const ROOM_WEAR = ['teal', 'ochre', 'sage', 'sky'];

function plan(name, size, paint, build) {
  const p = { name, drawn: false, even: true, size, paint, boxes: [], trim: [], doors: [], hatches: [], ladders: [], panes: [], lamps: [], things: [], posts: [], rooms: [] };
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
      for (const r of cut([lo(x0, x1), lo(z0, z1), hi(x0, x1), hi(z0, z1)], holes)) t.box(r[0], top - thick, r[1], r[2], top, r[3], mat, null, tint);
    },
    /**
     * A flight of steps 0.2 m high in the rectangle, climbing `dir` (n, s, w, e) from y0 to y1. `base`: how far
     * down each step is solid (left out: a board a quarter of a metre thick, with room under the flight).
     */
    flight: (dir, x0, z0, x1, z1, y0, y1, o = {}) => {
      const n = Math.max(1, Math.round((y1 - y0) / 0.2));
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
            if (axis === 'x') t.trim(u0, q0, f, u1, q1, g, m, tint, 0.5);
            else t.trim(f, q0, u0, g, q1, u1, m, tint, 0.5);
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
          if (axis === 'x') t.trim(q0, r0, c - deep, q1, r1, c + deep, 'darkWood', edge);
          else t.trim(c - deep, r0, q0, c + deep, r1, q1, 'darkWood', edge);
        };
        if (h.frame === false) continue;
        fr(ha - 0.09, h.y0, ha, h.y1 + 0.09);
        fr(hb, h.y0, hb + 0.09, h.y1 + 0.09);
        fr(ha, h.y1, hb, h.y1 + 0.09);
        if (h.glass) {
          fr(ha - 0.12, h.y0 - 0.07, hb + 0.12, h.y0, half + 0.09);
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
 * looks. `kind`: 0 to 3 a landscape, 'man' a portrait.
 */
function picture(t, axis, face, at, y, w, h, out, kind = 0) {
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
  t.lamp(x, z, y, 'lamp', true);
  t.trim(x - 0.08, y - 0.13, z - 0.08, x + 0.08, y + 0.13, z + 0.08, 'glow', WARM, 1);
  t.trim(x - 0.1, y + 0.13, z - 0.1, x + 0.1, y + 0.17, z + 0.1, 'iron', BRASS);
  t.trim(x - 0.1, y - 0.17, z - 0.1, x + 0.1, y - 0.13, z + 0.1, 'iron', BRASS);
  if (hang > 0) t.pole(x, y + 0.17, y + 0.17 + hang, z, 0.012, 'iron', BRASS);
}

/** A chandelier: a ring of brass with lit glasses, hung on a chain. Its light is one lamp in the middle. */
function chandelier(t, x, z, y, r, top) {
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
  t.thing('roundtable', x, z, y);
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

// ---------------------------------------------------------------------------------------------------------
// The hotel. From the front: a veranda with the balcony over it, the lobby through all three floors with the
// grand stairs at its back, the dining room and the kitchen to the west, the saloon and the office to the east,
// the guests' rooms on two floors above, the owner's suite on the second floor to the east, a flat roof with a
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
  t.wall('z', X - CW / 2, -Z, Z, BF, G - SLAB, [hid('east', 6, 'stone', 'coal bunker')], stone);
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
  t.room('stores', -X, -Z, -9, Z, BF);
  t.room('wine cellar', -9, -Z, 9, Z, BF);
  t.room('boiler room', 9, -1, X, Z, BF);
  t.room('strongroom', 14, -Z, X, -1, BF);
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
  t.lamp(19.8, 8.9, BF + 0.9, 'fire');
  p.trim.push({ up: true, x: 19.8, y0: BF + 2.3, y1: cellarTop, z: 11.0, r: 0.3, r1: 0.3, mat: 'iron', tint: SOOT, sky: 0.2 });
  p.trim.push({ across: true, x0: 9.3, x1: 19.6, y: cellarTop - 0.45, z: 10.2, r: 0.09, mat: 'iron', tint: [0.5, 0.36, 0.26], sky: 0.2 });
  p.trim.push({ along: true, x: 12.0, y: cellarTop - 0.45, z0: -0.8, z1: 10.2, r: 0.07, mat: 'iron', tint: [0.5, 0.36, 0.26], sky: 0.2 });
  for (const [x, z, h] of [[21.6, 3.0, 0.7], [20.7, 2.4, 0.5], [21.7, 1.6, 0.9], [20.6, 1.2, 0.4], [21.8, 0.4, 0.6]]) t.box(x - 0.6, BF, z - 0.6, x + 0.6, BF + h, z + 0.6, 'iron', null, [0.16, 0.16, 0.17]);
  for (const x of [10.6, 12.4]) {
    t.box(x - 0.55, BF, 11.4, x + 0.55, BF + 0.75, 12.4, 'darkWood', null, PALE);
    t.trim(x - 0.47, BF + 0.7, 11.48, x + 0.47, BF + 0.72, 12.32, 'cream', [0.5, 0.62, 0.68], 0.2);
  }
  for (const x of [10.2, 11.2, 12.2, 13.2]) t.trim(x - 0.4, BF + 1.0, 7.99, x + 0.4, BF + 2.3, 8.01, 'cloth', LINEN, 0.3);
  p.trim.push({ across: true, x0: 9.3, x1: 14.2, y: BF + 2.32, z: 8.0, r: 0.012, mat: 'iron', tint: INK, sky: 0.2 });
  t.thing('crate', 16.4, 1.2, BF);
  t.thing('barrel', 15.2, 11.6, BF);
  t.thing('barrel', 16.0, 11.9, BF);

  // The strongroom: the safe, the strong boxes, shelves of ledgers; the ladder from the office comes down here.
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
  for (const x of [-9, 9]) lantern(t, x, Z + 0.35, G + 2.6);
  for (const x of [-1.9, 1.9]) lantern(t, x, Z + 0.3, G + 2.9);
  t.trim(-3.2, F1 + 1.05, pz - 0.03, 3.2, F1 + 1.75, pz + 0.03, 'darkWood', PALE);
  t.trim(-3.0, F1 + 1.13, pz + 0.03, 3.0, F1 + 1.67, pz + 0.04, 'cream', [0.3, 0.42, 0.42]);
  for (const x of [-16, -8, 8, 16]) t.thing('chair', x, Z + 1.4, F1, { rot: 0 });

  // ---- The lobby: the reception, through all three floors, with a gallery round it on each floor above.
  const lobby = WEAR.lobby;
  // Its side walls, floor by floor: the ways into the wings.
  for (const s of [-1, 1]) {
    const wing = (north, south) => (s < 0 ? { a: north, b: lobby } : { a: lobby, b: north });
    // Ground: an arch to the stair hall, a double door to the dining room or the saloon.
    t.wall('z', s * 9, -Z, -1, G, F1, [arch(G, -3.3, 1.6, 2.6)], wing(WEAR.hall));
    t.wall('z', s * 9, -1, Z, G, F1, [door(G, 6, { w: 2.0, h: 2.4, open: true })], s < 0 ? { a: WEAR.dining, b: lobby } : { a: lobby, b: WEAR.saloon });
    // Above: an arch to the stair hall, an arch to the corridor.
    for (const [y, top] of [[F1, F2], [F2, RF]]) t.wall('z', s * 9, -Z, Z, y, top, [arch(y, -3.3, 1.4, 2.3), arch(y, 0, 2.0, 2.4)], wing(WEAR.hall));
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
  for (const z of [1.6, 6.4]) {
    t.box(7.9, G, z - 1.0, 8.75, G + 0.46, z + 1.0, 'cloth', null, TEAL);
    t.box(8.55, G + 0.46, z - 1.0, 8.75, G + 1.0, z + 1.0, 'cloth', null, TEAL);
    t.thing('sidetable', 7.2, z + 1.5, G);
  }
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
    t.wall('x', -zs, s < 0 ? -13 : 9, s < 0 ? -9 : 13, G, RF, [pane(G, s * 11, 1.2, 2.9, 4.3), pane(F1, s * 11, 1.2, 2.5, 3.9), pane(F2, s * 11, 1.0, 1.2, 2.4)], { w: WO, b: hall });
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
  t.room('dining room', -X, -1, -9, Z, G);

  t.wall('x', -zs, -X, -13, G, F1, [door(G, -17, { id: 'kitchen', w: 1.1 }), pane(G, -20.5, 1.2, 1.2, 2.6)], { w: WO, b: WEAR.kitchen });
  t.wall('z', -xe, -Z, -1, G, F1, [pane(G, -11.2, 1.0, 1.4, 2.6)], { w: WO, b: WEAR.kitchen });
  // The range with its fire, the long table, the shelves, the pump.
  t.box(-16.4, G, -12.6, -13.6, G + 0.95, -11.7, 'iron', null, SOOT);
  t.trim(-15.6, G + 0.25, -11.7, -14.4, G + 0.6, -11.68, 'glow', [2.2, 1.0, 0.35], 1);
  t.lamp(-15.0, -11.2, G + 0.5, 'fire');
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
  t.thing('crate', -21.9, -11.9, G);
  for (const x of [-19.4, -18.6, -17.8]) {
    t.pole(x, F1 - SLAB - 0.9, F1 - SLAB, -9.0, 0.008, 'iron', INK);
    t.pole(x, F1 - SLAB - 1.15, F1 - SLAB - 0.9, -9.0, 0.13, 'iron', x === -18.6 ? BRASS : [0.3, 0.3, 0.31], 0.1);
  }
  lantern(t, -17.4, -5.8, F1 - 1.4, 0.9);
  t.room('kitchen', -X, -Z, -13, -1, G);
  // The steps down from the kitchen's door to the terrace behind the house.
  t.box(-18, 0, -Z - 0.5, -16, G, -Z, 'stone');
  t.box(-18, 0, -Z - 0.9, -16, 0.4, -Z - 0.5, 'stone');
  t.box(-18, 0, -Z - 1.3, -16, 0.2, -Z - 0.9, 'stone');

  // ---- The saloon and the office, east.
  t.wall('x', zs, 9, X, G, F1, [12.5, 16, 19.5].map((x) => pane(G, x, 1.6, 0.9, 3.3)), { w: WO, a: WEAR.saloon });
  t.wall('z', xe, -1, Z, G, F1, [3.5, 9].map((z) => pane(G, z, 1.6, 0.9, 3.3)), { w: WO, a: WEAR.saloon });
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
    t.thing('roundtable', x, z, G);
    t.thing('chair', x + 0.82, z, G, { rot: 270 });
    t.thing('chair', x - 0.82, z, G, { rot: 90 });
    t.thing('chair', x, z + 0.82, G, { rot: 0 });
    t.thing(x > 14 ? 'bottle' : 'glass', x + 0.1, z - 0.1, G + 0.77);
    t.thing('glass', x - 0.2, z + 0.15, G + 0.77);
  }
  rug(t, 10.0, 3.2, 20.4, 12.0, G, [0.44, 0.34, 0.22]);
  for (const [x, z] of [[14.5, 4.0], [14.5, 9.6]]) chandelier(t, x, z, F1 - 1.5, 0.7, F1 - SLAB);
  t.room('saloon', 9, -1, X, Z, G);

  t.wall('x', -zs, 13, X, G, F1, [], { w: WO, b: WEAR.plain });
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

  // ---- The two floors of rooms. A corridor runs down the middle of each wing from the gallery to a window at
  // its end; three rooms look south, two north beside the stair hall. On the second floor the whole south side
  // of the east wing is the owner's suite, behind a locked door.
  [[F1, F2], [F2, RF]].forEach(([y, top], floor) => {
    for (const s of [-1, 1]) {
      const suite = floor === 1 && s > 0;
      const lit = (k) => ((k + floor + (s > 0 ? 1 : 0)) % 3 ? 1 : 0);
      const xs = [9, 13.67, 18.33, 23];
      const hall = WEAR.hall;
      // The corridor's walls and its doors.
      const south = suite ? [door(y, s * 16, { id: 'suite', w: 1.3, locked: 'iron' })] : [0, 1, 2].map((k) => door(y, s * ((xs[k] + xs[k + 1]) / 2), { open: (k + floor) % 2 === 0 }));
      t.wall('x', 1.2, s < 0 ? -X : 9, s < 0 ? -9 : X, y, top, south, { a: hall, b: suite ? WEAR.suite : WEAR.plain });
      t.wall('x', -1.2, s < 0 ? -X : 9, s < 0 ? -9 : X, y, top, [arch(y, s * 11, 1.4, 2.3), door(y, s * 15.5, { open: floor === 0 }), door(y, s * 20.5)], { a: WEAR.plain, b: hall });
      // The outer walls and their windows.
      t.wall('x', zs, s < 0 ? -X : 9, s < 0 ? -9 : X, y, top, [0, 1, 2].map((k) => pane(y, s * ((xs[k] + xs[k + 1]) / 2), 1.3, 0.9, 2.5, lit(k) ? -1 : 0)), { w: WO, a: suite ? WEAR.suite : WEAR.plain });
      t.wall('x', -zs, s < 0 ? -X : 13, s < 0 ? -13 : X, y, top, [pane(y, s * 15.5, 1.3, 0.9, 2.5, lit(3) ? 1 : 0), pane(y, s * 20.5, 1.3, 0.9, 2.5, lit(4) ? 1 : 0)], { w: WO, b: WEAR.plain });
      t.wall('z', s * xe, -Z, Z, y, top, [pane(y, -7, 1.2, 0.9, 2.5, lit(5) ? -s : 0), pane(y, 0, 1.2, 0.9, 2.5), pane(y, 7, 1.2, 0.9, 2.5, lit(6) ? -s : 0)], { w: WO, ...(s < 0 ? { b: WEAR.plain } : { a: WEAR.plain }) });
      // The walls between the rooms, each room in its own paper.
      const wear = (k) => WEAR[ROOM_WEAR[(k + floor * 2 + (s > 0 ? 1 : 0)) % 4]];
      if (!suite) for (const k of [1, 2]) t.wall('z', s * xs[k], 1.2, Z, y, top, [], s < 0 ? { a: wear(k), b: wear(k - 1) } : { a: wear(k - 1), b: wear(k) });
      t.wall('z', s * 13, -Z, -1.2, y, top, [], s < 0 ? { a: wear(3), b: hall } : { a: hall, b: wear(3) });
      t.wall('z', s * 18, -Z, -1.2, y, top, [], s < 0 ? { a: wear(4), b: wear(3) } : { a: wear(3), b: wear(4) });
      // The floors.
      t.slab(s * 13, -Z, s * X, -1.2, y);
      t.slab(s * 9, -1.2, s * X, Z, y);
      rug(t, s * 9.4, -0.6, s * 22.4, 0.6, y, TEAL);
      for (const x of [12.5, 17, 21.5]) lantern(t, s * x, 0, y + 2.75, 0.3);
      t.room(`${floor ? 'second' : 'first'} floor, ${s < 0 ? 'west' : 'east'}`, s * 9, -Z, s * X, Z, y);
      // The rooms.
      const fit = (a, b) => [Math.max(Math.min(s * a, s * b) + 0.1, -X + WO + 0.04), Math.min(Math.max(s * a, s * b) - 0.1, X - WO - 0.04)];
      if (!suite) for (let k = 0; k < 3; k++) guestRoom(t, fit(xs[k], xs[k + 1])[0], 1.3, fit(xs[k], xs[k + 1])[1], Z - WO, y, 's', k + floor * 5 + (s > 0 ? 2 : 0));
      guestRoom(t, fit(13, 18)[0], -Z + WO, fit(13, 18)[1], -1.3, y, 'n', 3 + floor * 5 + (s > 0 ? 2 : 0));
      guestRoom(t, fit(18, X)[0], -Z + WO, fit(18, X)[1], -1.3, y, 'n', 4 + floor * 5 + (s > 0 ? 2 : 0));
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
  picture(t, 'z', 22.7, 6.25, G + 2.0, 1.5, 1.0, -1, 0);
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

  // ---- The roof: flat, with a low wall round it, a glass lantern over the lobby, a tower at each corner and
  // four chimneys.
  const hatchHole = [-12.85, -3.8, -11.85, -2.8];
  const skyHole = [-4.5, -1.0, 4.5, 8.0];
  t.slab(-X, -Z, X, Z, RF, [hatchHole, skyHole], 'roof', SLAB);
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
      t.box(x - 1.9, RF, z - 1.9, x + 1.9, RF + 3.2, z + 1.9, 'planks');
      t.trim(x - 2.05, RF + 3.2, z - 2.05, x + 2.05, RF + 3.4, z + 2.05, 'darkWood', PALE);
      p.trim.push({ up: true, x, y0: RF + 3.4, y1: RF + 7.6, z, r: 2.75, r1: 0.05, mat: 'roof', tint: [0.8, 0.8, 0.85], sky: 1 });
      t.pole(x, RF + 7.6, RF + 8.6, z, 0.03, 'iron', BRASS);
      for (const [dx, dz] of [[sx, 0], [0, sz]]) t.trim(x + dx * 1.9 - (dx ? 0.02 : 0.5), RF + 1.2, z + dz * 1.9 - (dz ? 0.02 : 0.5), x + dx * 1.9 + (dx ? 0.02 : 0.5), RF + 2.5, z + dz * 1.9 + (dz ? 0.02 : 0.5), 'glow', WARM, 1);
    }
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
  t.post('first room', -11.4, 8.5, 0, F1);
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
  t.lamp(2.2, 1.6, FL + 0.5, 'fire');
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
  t.lamp(1.6, -4.0, FL + 0.5, 'fire');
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
export const GRAND = { 'grand-hotel': hotel, 'grand-gatehouse': gatehouse, 'grand-stable': stable, 'grand-baths': baths, 'grand-chapel': chapel, 'grand-pavilion': pavilion };

/** How deep under the mesa the tunnels' floor lies, and how high a small house's floor is over it. */
export const UNDER = { tunnel: TUN, floor: FL };

/** Where each small house's shaft comes down, in the plan's own metres: the tunnels are dug to these. */
export const SHAFTS = { 'grand-gatehouse': [2.3, -1.9], 'grand-stable': [-4.2, -5.6], 'grand-baths': [3.9, -4.2], 'grand-chapel': [2.9, -5.2], 'grand-pavilion': [1.8, 0.2] };

/** The hotel's hidden cellar doors, in its own metres: where each tunnel starts. */
export const CELLAR_DOORS = { north: [0, -Z], south: [5, Z], west: [-X, 2], east: [X, 6] };
