// The cars of a train, as plans in the form of the houses with rooms (src/data/houses.js): a level sets them down
// in a row, and the door every level comes through (src/sim/level.js) builds their boxes, doors, ladders and glass.
// Robin, 2026-12-26: "Build a train level. A moving train that you are on. You need to progress all the way ti the
// front to take down the leader of the train." And the same day, of the first build: "The train looks too small and
// needs a lot more details. It should also have different kinds of carts. Some with seats and rooms. Now it looks
// too thin and empty." So a car is 5 m wide and 2.8 m high inside, and there are eleven kinds. Which cars there
// are and every size here is Wade, GD's ("mine"); how they look is a stand-in until Virgil, AD's.
//
// A car's own metres: x across the train (east is +), y up from the ground, z along it. Its front, the end towards
// the engine, is at -z, so a train set down with "front": "s" runs north. Every deck is 1.2 m up.
//
// More words on a box than a house's plan has: "rail" stops a body and lets a ball and a look through, and the
// picture draws it as a hand rail; "bars" is the same, drawn as iron bars; "hid" is felt and not drawn (the
// picture has a shape of its own there). A ninth place on a box is its colour, as a tint over its material.
//
// `trim` is for the eye alone, and the rules never read it: panelling, frames, curtains, cushions, lamps, iron.
// Each piece is a box [x0, y0, z0, x1, y1, z1, material, tint, sky] or a round bar ({ up | along | across, ... }).
// A tint of ['coat', k] is the car's own paint, k times as bright.
//
// There is a way through every car that the outlaws can find, at least one body wide: down the middle, or along
// the side corridor of the dining and sleeping cars and past the cage of the express car. The things that stand
// about are kept out of it (test/train.test.js holds it).

export const CAR = {
  floor: 1.2, // the top of every deck
  half: 2.5, // half a car's width
  wall: 0.14,
  top: 4.0, // the top of the walls
  roof: 4.15, // the top of the roof: where a man stands up there
  porch: 0.8, // the open platform at each end of a closed car
  gap: 0.5, // between two cars: too narrow to fall through, and a plate lies over it
  door: 1.2,
  doorHigh: 2.15,
  rail: 0.95, // how high a hand rail stands over its deck
  rise: 0.4, // the raised strip along the middle of a passenger car's roof: how high over the roof
  riseHalf: 1.1, // and half its width
  gauge: 1.0, // half the way between the two rails, as the picture draws them
};

/** The engine's own sizes, for the plan here, the picture (src/view/train.js) and the sound. */
export const ENGINE = {
  half: 2.2,
  boiler: { r: 1.15, y: 3.0, z0: -5.4, z1: 3.3 }, // a round boiler: its middle's height, from the smoke box to the cab
  stack: { z: -4.45, r: 0.3, top: 6.1 },
  domes: [
    { z: -1.9, r: 0.42, top: 4.85 }, // sand
    { z: 1.4, r: 0.44, top: 5.0 }, // steam
  ],
  bell: -0.3,
  cab: { z0: 3.3, z1: 6.3, top: 4.45 },
};

const C = CAR;
const F = C.floor;
const H = C.half;
const W = C.wall;
const IN = H - W; // the inner face of a side wall
const D = C.door / 2;
const LINTEL = F + C.doorHigh;

// Tints, each over its material's own colour.
const INK = [0.2, 0.2, 0.21];
const BRASS = [1.1, 0.8, 0.3];
// No red on a seat, a runner or a wall (Virgil, AD, 2026-12-26: "The one red belongs to the outlaws' neckerchiefs
// and to blood; mine are teal, ochre and brown").
const TEAL = [0.2, 0.46, 0.46];
const OCHRE = [0.82, 0.58, 0.24];
const BROWN = [0.46, 0.31, 0.2];
const GREEN = [0.27, 0.43, 0.3];
const BLUE = [0.3, 0.4, 0.6];
const LINEN = [1.08, 1.06, 1.0];
const BURLAP = [0.95, 0.8, 0.56];
const GLASS = [0.5, 0.72, 0.85];
const WARM = [1.7, 1.35, 0.8];
const PALE = [1.3, 1.2, 1.05]; // light wood, over the dark wood
const CEIL = [1.0, 0.97, 0.88];

/** Virgil, AD's rooms (assets/models/train): he draws all that stands inside the walls of these five, the game the rest. */
const ROOMS = ['coach', 'diner', 'sleeper', 'saloon', 'express'];

/** Does a box, a piece of trim or a bar stand inside its car's walls, under its roof? */
function within(p, q) {
  const e = 0.004;
  const z = p.len / 2 - C.porch - W + e;
  const [x0, y0, z0, x1, y1, z1] = Array.isArray(q) ? q : q.up ? [q.x, q.y0, q.z, q.x, q.y1, q.z] : q.along ? [q.x, q.y, q.z0, q.x, q.y, q.z1] : [q.x0, q.y, q.z, q.x1, q.y, q.z];
  return x0 > -IN - e && x1 < IN + e && z0 > -z && z1 < z && y0 > F - e && y1 < C.top + e;
}

function plan(car, name, len, paint, build) {
  const p = { name, car, len, paint, drawn: false, size: [H * 2, C.roof, len], boxes: [], trim: [], doors: [], ladders: [], panes: [], lamps: [], things: [], posts: [], rooms: [], rattle: [], piano: null };
  const lo = Math.min;
  const hi = Math.max;
  const t = {
    p,
    h: len / 2,
    box: (x0, y0, z0, x1, y1, z1, mat, how = null, tint = null) => {
      const b = [lo(x0, x1), y0, lo(z0, z1), hi(x0, x1), y1, hi(z0, z1), mat];
      if (how || tint) b.push(how);
      if (tint) b.push(tint);
      p.boxes.push(b);
    },
    trim: (x0, y0, z0, x1, y1, z1, mat, tint = null, sky) => p.trim.push([lo(x0, x1), y0, lo(z0, z1), hi(x0, x1), y1, hi(z0, z1), mat, tint, sky]),
    /** A round bar standing up; `r1` its radius at the top. */
    pole: (x, y0, y1, z, r, mat = 'iron', tint = INK, r1 = r, sky) => p.trim.push({ up: true, x, y0, y1, z, r, r1, mat, tint, sky }),
    /** A round bar along the train. */
    bar: (x, y, z0, z1, r, mat = 'iron', tint = INK, sky) => p.trim.push({ along: true, x, y, z0, z1, r, mat, tint, sky }),
    /** A round bar across the train. */
    cross: (x0, x1, y, z, r, mat = 'iron', tint = INK, sky) => p.trim.push({ across: true, x0, x1, y, z, r, mat, tint, sky }),
    // A hand rail, and the air over it ('air': it stops a body and nothing else, and nobody draws it). A jump is
    // 1.05 m and a rail 0.95: without the air a man who jumps at a rail lands on it and walks off the train.
    rail: (x0, z0, x1, z1, y = F, high = C.rail) => {
      p.boxes.push([lo(x0, x1), y, lo(z0, z1), hi(x0, x1), y + high, hi(z0, z1), 'iron', 'rail']);
      p.boxes.push([lo(x0, x1), y + high, lo(z0, z1), hi(x0, x1), y + high + 0.6, hi(z0, z1), 'iron', 'air']);
    },
    thing: (kind, x, z, y = F, more = {}) => p.things.push({ kind, x, y, z, ...more }),
    post: (name, x, z, face = 180, y = F) => p.posts.push({ name, x, y, z, face }),
    lamp: (x, z, y = C.top - 0.25, kind = 'lamp') => p.lamps.push({ x, y, z, kind }),
  };
  build(t);
  // The whole car is Virgil, AD's to draw (assets/models/train); `inner`: which of its boxes are its room.
  p.drawn = true;
  if (ROOMS.includes(car)) p.inner = new Set(p.boxes.filter((b) => within(p, b)));
  return p;
}

/** A hole for glass in a side wall, from a to b along the car. */
const win = (a, b, y0 = F + 0.95, y1 = F + 1.95) => ({ a, b, y0, y1, glass: true });

/** The deck, and the plate that lies over the gap to the car ahead. */
function deck(t, half = H, mat = 'floor', plate = true) {
  t.box(-half, 0.85, -t.h, half, F, t.h, mat);
  if (plate) t.box(-1.1, F - 0.14, -t.h - C.gap, 1.1, F, -t.h, 'iron');
}

/** Hand rails round an open piece of deck from z0 to z1, with the middle of the end at `end` left open to cross. */
function porchRails(t, z0, z1, end, half = H) {
  t.rail(-half, z0, -half + 0.06, z1);
  t.rail(half - 0.06, z0, half, z1);
  const e = end < 0 ? z0 : z1 - 0.06;
  t.rail(-half, e, -1.1, e + 0.06);
  t.rail(1.1, e, half, e + 0.06);
}

/**
 * A closed car: an open platform at each end, a wall with a door at each end, side walls with the holes the car
 * asks for (`holes(side)`: [{ a, b (along z), y0, y1, glass }], side -1 west and 1 east), a roof to walk on and a
 * ladder up to it at each end. `raised`: the strip along the middle of a passenger car's roof.
 */
function body(t, holes = () => [], o = {}) {
  const p = t.p;
  const z0 = -t.h + C.porch;
  const z1 = t.h - C.porch;
  const edge = p.paint.trim ?? PALE;
  for (const [zw, id, out] of [[z0, 'front', -1], [z1 - W, 'rear', 1]]) {
    t.box(-H, F, zw, -D, C.top, zw + W, 'planks');
    t.box(D, F, zw, H, C.top, zw + W, 'planks');
    t.box(-D, LINTEL, zw, D, C.top, zw + W, 'planks');
    p.doors.push({ id, x: 0, y: F, z: zw + W / 2, w: C.door, h: C.doorHigh, along: 'x' });
    // On the platform: the door's frame, and a lantern beside it.
    const face = out < 0 ? zw : zw + W;
    for (const s of [-1, 1]) t.trim(s * D, F, face, s * (D + 0.09), LINTEL + 0.09, face + out * 0.04, 'cream', edge);
    t.trim(-D - 0.09, LINTEL, face, D + 0.09, LINTEL + 0.09, face + out * 0.04, 'cream', edge);
    t.trim(-D - 0.55, F + 1.7, face, -D - 0.37, F + 2.0, face + out * 0.16, 'cream', WARM, 1);
    t.trim(-D - 0.58, F + 2.0, face, -D - 0.34, F + 2.06, face + out * 0.19, 'iron', INK);
    t.trim(-D - 0.58, F + 1.64, face, -D - 0.34, F + 1.7, face + out * 0.19, 'iron', INK);
  }
  for (const s of [-1, 1]) {
    const xa = s < 0 ? -H : H - W;
    const xb = xa + W;
    let z = z0;
    for (const o2 of [...holes(s)].sort((m, n) => m.a - n.a)) {
      if (o2.a > z) t.box(xa, F, z, xb, C.top, o2.a, 'planks');
      if (o2.y0 - F > 0.02) t.box(xa, F, o2.a, xb, o2.y0, o2.b, 'planks');
      if (C.top - o2.y1 > 0.02) t.box(xa, o2.y1, o2.a, xb, C.top, o2.b, 'planks');
      if (o2.glass) p.panes.push({ x: s * (H - W / 2), y: o2.y0, z: (o2.a + o2.b) / 2, w: o2.b - o2.a, h: o2.y1 - o2.y0, along: 'z' });
      z = o2.b;
    }
    if (z1 > z) t.box(xa, F, z, xb, C.top, z1, 'planks');
  }
  // The roof ends flush with the end walls, so a man on a ladder has nothing over his head.
  if (!o.raised) t.box(-H - 0.12, C.top, z0 + 0.02, H + 0.12, C.roof, z1 - 0.02, 'roof');
  else {
    // The raised strip is open from inside, with a roof of its own (Virgil, AD).
    const a = z0 + 1.3;
    const b = z1 - 1.3;
    const r = C.riseHalf;
    const y = C.roof + C.rise;
    t.box(-H - 0.12, C.top, z0 + 0.02, H + 0.12, C.roof, a, 'roof');
    t.box(-H - 0.12, C.top, b, H + 0.12, C.roof, z1 - 0.02, 'roof');
    for (const s of [-1, 1]) {
      t.box(s * r, C.top, a, s * (H + 0.12), C.roof, b, 'roof');
      t.box(s * (r - 0.06), C.top, a, s * r, y - 0.06, b, 'roof');
    }
    t.box(-r, C.top, a, r, y - 0.06, a + 0.06, 'roof');
    t.box(-r, C.top, b - 0.06, r, y - 0.06, b, 'roof');
    t.box(-r, y - 0.06, a, r, y, b, 'roof');
    t.trim(-C.riseHalf - 0.12, C.roof + C.rise, a - 0.12, C.riseHalf + 0.12, C.roof + C.rise + 0.03, b + 0.12, 'roof', [0.8, 0.8, 0.8]);
    // The little panes in its sides.
    for (const s of [-1, 1]) {
      t.trim(s * C.riseHalf, C.roof, a, s * (C.riseHalf + 0.012), C.roof + C.rise, b, 'cream', edge);
      for (let z = a + 0.25; z + 0.95 < b; z += 1.2) t.trim(s * C.riseHalf, C.roof + 0.09, z, s * (C.riseHalf + 0.02), C.roof + 0.31, z + 0.95, 'cream', GLASS, 1);
    }
  }
  porchRails(t, -t.h, z0, -1);
  porchRails(t, z1, t.h, 1);
  // The ladders stand in the corners, well clear of the doors: a man who means the door does not find himself climbing.
  p.ladders.push({ id: 'rear', x: H - 0.5, z: z1, y0: F, y1: C.roof, face: 'n', w: 0.5 }, { id: 'front', x: -H + 0.5, z: z0, y0: F, y1: C.roof, face: 's', w: 0.5 });
  return { z0, z1 };
}

/**
 * The outside of a closed car, for the eye: the beam along its foot, the corner posts, the eaves, the ribs of the
 * roof, frames round the glass; then by kind: "coach" a belt under the glass and a letter board over it, "freight"
 * battens down the boards.
 */
function outside(t, holes, kind = 'coach') {
  const z0 = -t.h + C.porch;
  const z1 = t.h - C.porch;
  const edge = t.p.paint.trim ?? PALE;
  for (const s of [-1, 1]) {
    const x = s * H;
    const out = (d) => x + s * d;
    t.trim(x, 0.8, -t.h, out(0.05), F + 0.07, t.h, 'darkWood', [0.5, 0.48, 0.46]);
    for (const z of [z0, z1 - 0.13]) t.trim(x, F + 0.07, z, out(0.045), C.top, z + 0.13, 'cream', edge);
    t.trim(x, C.top - 0.13, z0, out(0.1), C.top, z1, 'darkWood', [0.6, 0.56, 0.52]);
    const list = holes(s);
    if (kind === 'coach') {
      t.trim(x, F + 0.82, z0 + 0.13, out(0.035), F + 0.91, z1 - 0.13, 'cream', edge);
      t.trim(x, C.top - 0.52, z0 + 0.13, out(0.03), C.top - 0.16, z1 - 0.13, 'cream', t.p.paint.board ?? edge);
    } else if (kind === 'freight') {
      for (let z = z0 + 0.55; z < z1 - 0.3; z += 0.62) {
        if (list.some((h) => z + 0.07 > h.a - 0.1 && z < h.b + 0.1)) continue;
        t.trim(x, F + 0.07, z, out(0.03), C.top - 0.13, z + 0.07, 'planks', ['coat', 0.78]);
      }
      t.trim(x, F + 1.5, z0 + 0.13, out(0.035), F + 1.6, z1 - 0.13, 'planks', ['coat', 0.7]);
    }
    for (const h of list) {
      if (!h.glass) continue;
      t.trim(x, h.y0 - 0.08, h.a - 0.08, out(0.045), h.y0, h.b + 0.08, 'cream', edge);
      t.trim(x, h.y1, h.a - 0.08, out(0.045), h.y1 + 0.08, h.b + 0.08, 'cream', edge);
      t.trim(x, h.y0, h.a - 0.08, out(0.045), h.y1, h.a, 'cream', edge);
      t.trim(x, h.y0, h.b, out(0.045), h.y1, h.b + 0.08, 'cream', edge);
    }
  }
  // The ribs of the roof; under a raised strip that is open from inside they stop at its sides.
  const open = t.p.boxes.some((b) => b[6] === 'roof' && b[4] === C.roof + C.rise);
  for (let z = z0 + 0.9; z < z1 - 0.5; z += 1.6) {
    const over = open && z > z0 + 1.2 && z < z1 - 1.3;
    for (const s of over ? [-1, 1] : [0]) t.trim(s ? s * C.riseHalf : -H - 0.12, C.roof, z, (s || 1) * (H + 0.12), C.roof + 0.02, z + 0.07, 'roof', [0.72, 0.72, 0.72]);
  }
}

/**
 * The inside of a car with rooms, for the eye: dark panelling to the hip, a rail, paper to a cornice, a pale
 * ceiling with ribs, frames and curtains at the glass, a runner on the floor. Its holes are all above the rail.
 */
function lining(t, holes, o = {}) {
  const z0 = -t.h + C.porch + W;
  const z1 = t.h - C.porch - W;
  const paper = o.paper ?? [1.0, 0.93, 0.76];
  const dado = o.dado ?? [0.85, 0.72, 0.62];
  const railY = F + 0.86;
  const bot = railY + 0.07;
  const top = C.top - 0.3;
  for (const s of [-1, 1]) {
    const xi = s * IN;
    const slab = (y0, y1, za, zb, mat, tint, thick = 0.02) => t.trim(xi, y0, za, xi - s * thick, y1, zb, mat, tint);
    slab(F, railY, z0, z1, 'darkWood', dado);
    slab(railY, bot, z0, z1, 'darkWood', PALE, 0.045);
    slab(top, top + 0.08, z0, z1, 'darkWood', PALE, 0.05);
    slab(top + 0.08, C.top - 0.035, z0, z1, 'cream', CEIL);
    let z = z0;
    for (const h of [...holes(s)].sort((m, n) => m.a - n.a)) {
      if (h.a > z) slab(bot, top, z, h.a, 'cream', paper);
      if (h.y0 > bot + 0.01) slab(bot, h.y0, h.a, h.b, 'cream', paper);
      if (top > h.y1 + 0.01) slab(h.y1, top, h.a, h.b, 'cream', paper);
      z = h.b;
      if (!h.glass) continue;
      // The frame, the sill, and a curtain drawn back at each side under its rail.
      slab(h.y0 - 0.07, h.y0, h.a - 0.07, h.b + 0.07, 'darkWood', PALE, 0.09);
      slab(h.y1, h.y1 + 0.07, h.a - 0.07, h.b + 0.07, 'darkWood', PALE, 0.045);
      slab(h.y0, h.y1, h.a - 0.07, h.a, 'darkWood', PALE, 0.045);
      slab(h.y0, h.y1, h.b, h.b + 0.07, 'darkWood', PALE, 0.045);
      if (o.curtain) {
        const wide = Math.min(0.24, (h.b - h.a) * 0.22);
        t.trim(xi - s * 0.05, h.y0 - 0.1, h.a - 0.06, xi - s * 0.085, h.y1 + 0.06, h.a + wide, 'cloth', o.curtain);
        t.trim(xi - s * 0.05, h.y0 - 0.1, h.b - wide, xi - s * 0.085, h.y1 + 0.06, h.b + 0.06, 'cloth', o.curtain);
        t.trim(xi - s * 0.04, h.y1 + 0.06, h.a - 0.1, xi - s * 0.11, h.y1 + 0.2, h.b + 0.1, 'cloth', o.curtain.map((v) => v * 0.75));
      }
    }
    if (z1 > z) slab(bot, top, z, z1, 'cream', paper);
  }
  for (const [z, dir] of [[z0, 1], [z1, -1]]) {
    for (const [xa, xb] of [[-IN, -D - 0.09], [D + 0.09, IN]]) {
      t.trim(xa, F, z, xb, railY, z + dir * 0.02, 'darkWood', dado);
      t.trim(xa, railY, z, xb, bot, z + dir * 0.045, 'darkWood', PALE);
      t.trim(xa, bot, z, xb, C.top - 0.035, z + dir * 0.02, 'cream', paper);
    }
    t.trim(-D - 0.09, LINTEL + 0.09, z, D + 0.09, C.top - 0.035, z + dir * 0.02, 'cream', paper);
    for (const s of [-1, 1]) t.trim(s * D, F, z, s * (D + 0.09), LINTEL + 0.09, z + dir * 0.05, 'darkWood', PALE);
    t.trim(-D, LINTEL, z, D, LINTEL + 0.09, z + dir * 0.05, 'darkWood', PALE);
  }
  t.trim(-IN, C.top - 0.035, z0, IN, C.top, z1, 'cream', CEIL);
  for (let z = z0 + 1.2; z < z1 - 0.6; z += 1.8) t.trim(-IN, C.top - 0.11, z, IN, C.top - 0.035, z + 0.08, 'darkWood', dado);
  if (o.runner) t.trim(-o.runner[0], F, z0 + 0.15, o.runner[0], F + 0.012, z1 - 0.15, 'cloth', o.runner[1]);
}

/** The inside of a freight car, for the eye: studs up the walls and a girt along them. */
function studs(t, holes = () => []) {
  const z0 = -t.h + C.porch + W;
  const z1 = t.h - C.porch - W;
  for (const s of [-1, 1]) {
    const xi = s * IN;
    const list = holes(s);
    for (let z = z0 + 0.05; z < z1; z += 1.25) {
      if (list.some((h) => z + 0.09 > h.a && z < h.b)) continue;
      t.trim(xi, F, z, xi - s * 0.07, C.top, z + 0.09, 'darkWood', [0.9, 0.85, 0.8]);
    }
    let z = z0;
    for (const h of [...list].sort((m, n) => m.a - n.a)) {
      if (h.a > z) t.trim(xi, F + 1.35, z, xi - s * 0.05, F + 1.47, h.a, 'darkWood', [0.9, 0.85, 0.8]);
      z = h.b;
    }
    if (z1 > z) t.trim(xi, F + 1.35, z, xi - s * 0.05, F + 1.47, z1, 'darkWood', [0.9, 0.85, 0.8]);
  }
  for (let z = z0 + 0.6; z < z1 - 0.3; z += 1.25) t.trim(-IN, C.top - 0.12, z, IN, C.top, z + 0.1, 'darkWood', [0.9, 0.85, 0.8]);
}

/** A walk of boards along a plain roof. */
function roofWalk(t) {
  const z0 = -t.h + C.porch;
  const z1 = t.h - C.porch;
  t.box(-0.4, C.roof, z0 + 0.3, 0.4, C.roof + 0.05, z1 - 0.3, 'planks');
  for (let z = z0 + 0.6; z < z1 - 0.5; z += 1.1) t.trim(-0.48, C.roof, z, 0.48, C.roof + 0.035, z + 0.1, 'darkWood', [0.8, 0.8, 0.8]);
}

/** A stove on its feet, its pipe up through the roof with a cap on it. */
function stove(t, x, z) {
  t.box(x - 0.32, F + 0.1, z - 0.32, x + 0.32, F + 1.05, z + 0.32, 'iron');
  t.box(x - 0.08, F + 1.05, z - 0.08, x + 0.08, C.roof + 0.6, z + 0.08, 'iron');
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) t.trim(x + a * 0.3, F, z + b * 0.3, x + a * 0.2, F + 0.1, z + b * 0.2, 'iron', INK);
  t.trim(x - 0.38, F, z - 0.38, x + 0.38, F + 0.015, z + 0.38, 'iron', [0.6, 0.6, 0.62]);
  t.trim(x - 0.18, F + 0.35, z - 0.34, x + 0.18, F + 0.7, z - 0.32, 'cream', WARM, 1);
  t.trim(x - 0.18, F + 0.35, z + 0.32, x + 0.18, F + 0.7, z + 0.34, 'cream', WARM, 1);
  t.pole(x, C.roof + 0.6, C.roof + 0.68, z, 0.2, 'iron', INK, 0.06);
}

/** A fixed seat for two or three, its back towards `back` (-1 the front of the car, 1 the rear), an arm at the aisle. */
function seat(t, x0, x1, z, back, cloth) {
  const za = back > 0 ? z : z + 0.1;
  const zb = za + 0.5;
  const zk = back > 0 ? zb : z;
  const aisle = Math.abs(x0) < Math.abs(x1) ? x0 : x1;
  const into = aisle === x0 ? 1 : -1;
  t.box(x0, F, za, x1, F + 0.36, zb, 'darkWood');
  t.box(x0 + 0.02, F + 0.36, za + 0.01, x1 - 0.02, F + 0.47, zb - 0.01, 'cloth', null, cloth);
  t.box(x0, F, zk, x1, F + 1.12, zk + 0.1, 'darkWood');
  t.trim(x0 + 0.05, F + 0.5, back > 0 ? zk - 0.035 : zk + 0.1, x1 - 0.05, F + 1.06, back > 0 ? zk : zk + 0.135, 'cloth', cloth);
  t.box(aisle, F, za, aisle + into * 0.07, F + 0.7, zb, 'darkWood');
  t.trim(aisle - into * 0.01, F + 0.7, za - 0.02, aisle + into * 0.09, F + 0.75, zb + 0.02, 'darkWood', PALE);
}

/** A bed against a wall, and one over it if asked: the pillow at its `head` end (-1 or 1 along its length). */
function bunk(t, x0, x1, z0, z1, cloth, upper = true, head = -1) {
  const alongZ = Math.abs(z1 - z0) > Math.abs(x1 - x0);
  for (const y of upper ? [F, F + 1.4] : [F]) {
    if (y === F) t.box(x0, F, z0, x1, F + 0.4, z1, 'darkWood');
    else t.box(x0, y, z0, x1, y + 0.1, z1, 'darkWood');
    const top = y === F ? F + 0.4 : y + 0.1;
    t.box(x0 + 0.03, top, z0 + 0.03, x1 - 0.03, top + 0.1, z1 - 0.03, 'cloth', null, LINEN);
    const m = top + 0.1;
    const lowX = Math.min(x0, x1);
    const highX = Math.max(x0, x1);
    const lowZ = Math.min(z0, z1);
    const highZ = Math.max(z0, z1);
    if (alongZ) {
      const len = highZ - lowZ;
      const pa = head < 0 ? lowZ + 0.06 : highZ - 0.42;
      t.trim(lowX + 0.12, m, pa, highX - 0.12, m + 0.09, pa + 0.36, 'cream', LINEN);
      t.trim(lowX + 0.02, m, head < 0 ? lowZ + len * 0.36 : lowZ + 0.03, highX - 0.02, m + 0.035, head < 0 ? highZ - 0.03 : highZ - len * 0.36, 'cloth', cloth);
    } else {
      const len = highX - lowX;
      const pa = head < 0 ? lowX + 0.06 : highX - 0.42;
      t.trim(pa, m, lowZ + 0.12, pa + 0.36, m + 0.09, highZ - 0.12, 'cream', LINEN);
      t.trim(head < 0 ? lowX + len * 0.36 : lowX + 0.03, m, lowZ + 0.02, head < 0 ? highX - 0.03 : highX - len * 0.36, m + 0.035, highZ - 0.02, 'cloth', cloth);
    }
  }
  if (upper) {
    for (const x of [x0, x1]) for (const z of [z0, z1]) t.trim(x - 0.035, F + 0.4, z - 0.035, x + 0.035, F + 1.4, z + 0.035, 'darkWood', PALE);
  }
}

/** A sack lying down: it stops a man. */
const sack = (t, x, z, y = F, turn = false) => t.box(x - (turn ? 0.24 : 0.38), y, z - (turn ? 0.38 : 0.24), x + (turn ? 0.24 : 0.38), y + 0.3, z + (turn ? 0.38 : 0.24), 'cloth', null, BURLAP);

/** A picture in a frame on a side wall (s: -1 west, 1 east). */
function picture(t, s, z, y, w, h, tint) {
  const xi = s * IN - s * 0.02;
  t.trim(xi, y - 0.05, z - w / 2 - 0.05, xi - s * 0.03, y + h + 0.05, z + w / 2 + 0.05, 'cream', BRASS);
  t.trim(xi - s * 0.03, y, z - w / 2, xi - s * 0.04, y + h, z + w / 2, 'cream', tint);
}

/** A lamp on a bracket on a side wall: it glows, and gives no light of its own. */
function sconce(t, s, z, y = F + 1.75) {
  const xi = s * IN - s * 0.02;
  t.trim(xi, y - 0.03, z - 0.03, xi - s * 0.2, y, z + 0.03, 'cream', BRASS);
  t.pole(xi - s * 0.2, y, y + 0.06, z, 0.07, 'cream', BRASS);
  t.pole(xi - s * 0.2, y + 0.06, y + 0.26, z, 0.05, 'cream', WARM, 0.035, 1);
}

// --- the caboose ---------------------------------------------------------------------------------------------

const caboose = plan('caboose', 'The caboose', 10, { coat: '#7c2f24', trim: [1.0, 0.84, 0.42] }, (t) => {
  deck(t);
  const holes = () => [win(-3.0, -2.0), win(2.0, 3.0)];
  body(t, holes);
  outside(t, holes);
  lining(t, holes, { paper: [0.82, 0.8, 0.62], dado: [0.8, 0.62, 0.5] });
  // The lookout on the roof, glass all round.
  t.box(-1.25, C.roof, -1.3, 1.25, C.roof + 0.85, 1.3, 'planks');
  t.box(-1.4, C.roof + 0.85, -1.45, 1.4, C.roof + 0.97, 1.45, 'roof');
  for (const s of [-1, 1]) {
    t.trim(s * 1.25, C.roof + 0.3, -0.95, s * 1.27, C.roof + 0.72, 0.95, 'cream', GLASS, 1);
    t.trim(-0.9, C.roof + 0.3, s * 1.3, 0.9, C.roof + 0.72, s * 1.32, 'cream', GLASS, 1);
  }
  stove(t, 1.9, -3.3); // away from the front ladder: its pipe stands on the roof
  // The crew's bunks, one over the other, and their lockers.
  bunk(t, 1.45, IN, 1.1, 3.1, OCHRE);
  t.thing('wardrobe', -2.02, 3.3, F, { rot: 90 });
  t.thing('trunk', -1.85, 2.1, F, { rot: 90 });
  // The conductor's desk under the glass, with his lamp and his bottle.
  t.thing('table', -1.9, -2.5, F, { rot: 90 });
  t.thing('chair', -1.2, -2.5);
  t.thing('lamp', -2.0, -2.9, F + 0.77);
  t.thing('bottle', -1.8, -2.2, F + 0.77);
  t.thing('glass', -1.7, -2.45, F + 0.77);
  t.thing('stool', 1.2, -2.3);
  t.thing('crate', 1.85, -1.6);
  t.thing('barrel', 1.9, 0.2);
  t.thing('crate', -1.85, 0.2);
  t.thing('crate', -1.85, 0.25, F + 0.9);
  t.thing('jug', 1.9, 0.2, F + 0.95);
  // Coats on their pegs, a flag in its rack, the tail lamps outside.
  t.trim(-IN + 0.015, F + 1.93, 0.6, -IN + 0.04, F + 2.0, 2.4, 'darkWood', PALE);
  for (const z of [0.9, 1.3, 1.7, 2.1]) t.trim(-IN + 0.04, F + 1.95, z - 0.012, -IN + 0.1, F + 1.975, z + 0.012, 'cream', BRASS);
  for (const z of [0.9, 1.3]) {
    const cloth = z === 1.3 ? BLUE : [0.5, 0.42, 0.32];
    t.trim(-IN + 0.03, F + 1.72, z - 0.17, -IN + 0.1, F + 1.94, z + 0.17, 'cloth', cloth); // the shoulders
    t.trim(-IN + 0.03, F + 1.05, z - 0.13, -IN + 0.085, F + 1.72, z + 0.13, 'cloth', cloth.map((v) => v * 0.9));
    t.trim(-IN + 0.03, F + 1.3, z - 0.21, -IN + 0.07, F + 1.72, z - 0.13, 'cloth', cloth.map((v) => v * 0.8)); // a sleeve
  }
  t.trim(-IN + 0.03, F + 1.86, 1.94, -IN + 0.3, F + 1.88, 2.26, 'cloth', [0.32, 0.25, 0.18]); // a hat: its brim
  t.trim(-IN + 0.07, F + 1.88, 2.01, -IN + 0.24, F + 1.99, 2.19, 'cloth', [0.36, 0.28, 0.2]);
  for (const s of [-1, 1]) {
    t.trim(s * (H - 0.5), F + 1.9, t.h - C.porch, s * (H - 0.26), F + 2.2, t.h - C.porch + 0.2, 'cream', [1.6, 0.25, 0.2], 1);
    t.trim(s * (H - 0.53), F + 2.2, t.h - C.porch, s * (H - 0.23), F + 2.26, t.h - C.porch + 0.23, 'iron', INK);
  }
  t.lamp(0, -1.8);
  t.lamp(0, 2.4);
  t.post('start', 0, 2.6, 0);
});

// --- the stock car -------------------------------------------------------------------------------------------

const stock = plan('stock', 'The stock car', 13, { coat: '#6b3b2a', trim: [0.9, 0.8, 0.6] }, (t) => {
  deck(t);
  const lo = F + 0.9;
  const hi = C.top - 0.4;
  const holes = () => [{ a: -5.2, b: 5.2, y0: lo, y1: hi }];
  body(t, holes);
  outside(t, holes, 'stock');
  // Boards with a hand's width of air between them, on posts.
  for (const s of [-1, 1]) {
    const xa = s < 0 ? -H : H - W;
    for (let y = lo + 0.1; y < hi - 0.1; y += 0.3) t.box(xa + 0.03, y, -5.2, xa + W - 0.03, y + 0.2, 5.2, 'planks');
    for (let z = -3.9; z < 4.5; z += 1.3) t.box(xa, lo, z - 0.06, xa + W, hi, z + 0.06, 'planks');
  }
  studs(t, holes);
  roofWalk(t);
  // Stalls down the west side, with straw in them; a horse stands in two (the level puts them there).
  for (const z of [-4.7, -2.4, -0.1, 2.2, 4.5]) {
    t.box(-IN, F, z - 0.04, -0.75, F + 1.35, z + 0.04, 'wood');
    t.trim(-0.83, F, z - 0.07, -0.69, F + 1.45, z + 0.07, 'darkWood', PALE);
  }
  for (const z of [-3.55, -1.25, 1.05, 3.35]) {
    t.trim(-IN + 0.02, F, z - 1.05, -0.8, F + 0.05, z + 1.05, 'hay');
    t.box(-IN, F + 0.75, z - 0.6, -IN + 0.35, F + 1.0, z + 0.6, 'wood'); // the manger
    t.trim(-IN + 0.03, F + 1.0, z - 0.55, -IN + 0.32, F + 1.08, z + 0.55, 'hay');
  }
  // Down the east side: hay, feed, water, and the tack on its rail.
  t.box(1.35, F, -4.9, 2.3, F + 0.5, -3.9, 'hay');
  t.box(1.35, F, -3.8, 2.3, F + 0.5, -2.8, 'hay');
  t.box(1.4, F + 0.5, -4.6, 2.3, F + 1.0, -3.6, 'hay');
  t.box(1.45, F, 2.6, 2.3, F + 0.5, 3.6, 'hay');
  t.box(1.5, F, 0.3, 2.3, F + 0.5, 2.1, 'wood'); // the water trough
  t.trim(1.56, F + 0.44, 0.36, 2.24, F + 0.46, 2.04, 'cream', [0.35, 0.5, 0.6]);
  sack(t, 1.85, -1.9);
  sack(t, 1.9, -1.2);
  sack(t, 1.85, -1.55, F + 0.3);
  t.thing('barrel', 1.95, -0.5);
  t.thing('barrel', 1.95, 4.4);
  t.thing('crate', 1.85, 5.0);
  t.thing('stool', 1.2, 3.9);
  t.bar(IN - 0.25, F + 1.5, 2.3, 4.9, 0.03, 'darkWood', PALE);
  for (const z of [2.7, 3.5, 4.3]) {
    t.trim(IN - 0.45, F + 1.5, z - 0.22, IN - 0.05, F + 1.62, z + 0.22, 'darkWood', [0.75, 0.5, 0.35]); // a saddle
    t.trim(IN - 0.34, F + 1.2, z - 0.2, IN - 0.3, F + 1.5, z + 0.2, 'darkWood', [0.6, 0.4, 0.3]);
  }
  t.lamp(0, -2.5);
  t.lamp(0, 3.0);
  t.post('stalls', 0.3, -3.2, 180);
  t.post('roof', 0, 2.0, 180, C.roof + 0.05);
});

// --- the box car ---------------------------------------------------------------------------------------------

const box = plan('box', 'The box car', 13, { coat: '#6e4a36', trim: [0.92, 0.82, 0.6] }, (t) => {
  deck(t);
  // Its east door stands open on the land going by; a bar across it at the hip keeps a man in.
  const holes = (s) => (s > 0 ? [{ a: -1.4, b: 1.4, y0: F, y1: F + 2.3 }] : []);
  body(t, holes);
  outside(t, holes, 'freight');
  studs(t, holes);
  roofWalk(t);
  t.rail(H - 0.06, -1.4, H, 1.4, F + 0.82, 0.14);
  t.box(H, F + 0.05, 1.45, H + 0.07, F + 2.3, 4.25, 'planks'); // the door, slid back along the wall
  t.trim(H + 0.07, F + 1.1, 1.5, H + 0.1, F + 1.2, 4.2, 'iron', INK);
  t.trim(H, F + 2.3, -1.6, H + 0.12, F + 2.38, 4.4, 'iron', INK); // its rail
  // Freight, stacked along both walls.
  t.box(-IN, F, 3.6, -1.1, F + 0.85, 5.2, 'hay');
  t.box(-IN, F + 0.85, 4.1, -1.5, F + 1.4, 5.2, 'hay');
  for (const [x, z, y] of [[-1.85, -4.9, F], [-1.85, -3.95, F], [-1.85, -4.4, F + 0.9], [-1.85, -3.0, F], [1.85, -4.9, F], [1.85, -3.95, F], [1.85, -4.9, F + 0.9], [1.85, 4.9, F], [1.85, 3.95, F], [-0.9, -4.9, F]]) t.thing('crate', x, z, y);
  t.thing('crate', 1.85, 2.9, F, { holds: 'ammo-shotgun' });
  for (const [x, z] of [[-1.95, 0.4], [-1.95, 1.15], [-1.3, 0.75], [1.95, -2.6], [-1.95, 2.6]]) t.thing('barrel', x, z);
  sack(t, -1.9, -1.2);
  sack(t, -1.9, -1.9);
  sack(t, -1.85, -1.55, F + 0.3);
  sack(t, -1.2, -1.6, F, true);
  t.thing('trunk', 1.85, 2.0, F, { rot: 90 });
  t.lamp(0, -3.2);
  t.lamp(0, 3.2);
  t.post('door', 1.5, -0.4, 270);
  t.post('back', -0.2, -3.9, 180);
  t.post('roof', 0, -2.5, 180, C.roof + 0.05);
});

// --- the flat car --------------------------------------------------------------------------------------------

const flat = plan('flat', 'The flat car', 13, { coat: null, trim: PALE }, (t) => {
  deck(t);
  // Low boards round it: a man does not walk off it, he can jump off it.
  t.box(-H, F, -t.h, -H + 0.08, F + 0.45, t.h, 'planks');
  t.box(H - 0.08, F, -t.h, H, F + 0.45, t.h, 'planks');
  for (const e of [-t.h, t.h - 0.08]) {
    t.box(-H, F, e, -1.1, F + 0.45, e + 0.08, 'planks');
    t.box(1.1, F, e, H, F + 0.45, e + 0.08, 'planks');
  }
  for (let z = -6.0; z <= 6.0; z += 2.0) for (const x of [-H, H - 0.1]) t.box(x, F + 0.45, z - 0.05, x + 0.1, F + 1.25, z + 0.05, 'post');
  for (const s of [-1, 1]) t.trim(s * H, 0.8, -t.h, s * (H + 0.05), F + 0.07, t.h, 'darkWood', [0.5, 0.48, 0.46]);
  // Sawn timber in four stacks, chained down; a load under a tarpaulin.
  const stacks = [
    [-2.3, -4.6, -0.5, -1.0, 1.0],
    [0.5, 0.6, 2.3, 4.8, 1.25],
    [-2.3, 1.4, -1.0, 5.2, 0.55],
    [0.9, -5.4, 2.3, -2.4, 0.85],
  ];
  stacks.forEach(([x0, z0, x1, z1, high], k) => {
    // A bar on stakes beside each load: a man who has climbed on a load does not walk off the car's side from it.
    const side = x0 < 0 ? -1 : 1;
    t.rail(side * H, z0 - 0.4, side * (H - 0.06), z1 + 0.4, F + 0.45, high + 0.15);
    if (k === 3) {
      t.box(x0, F, z0, x1, F + high, z1, 'cloth', null, [0.62, 0.6, 0.5]);
      t.trim(x0 - 0.03, F, z0 - 0.03, x1 + 0.03, F + 0.12, z1 + 0.03, 'cloth', [0.5, 0.48, 0.4]);
      return;
    }
    t.box(x0, F, z0, x1, F + high, z1, 'wood');
    for (let y = F + 0.25; y < F + high - 0.05; y += 0.25) t.trim(x0 - 0.01, y, z0 - 0.012, x1 + 0.01, y + 0.02, z1 + 0.012, 'darkWood', [0.55, 0.5, 0.45]);
    for (const z of [z0 + 0.5, z1 - 0.5]) t.trim(x0 - 0.02, F, z - 0.03, x1 + 0.02, F + high + 0.02, z + 0.03, 'iron', INK);
  });
  // Between the loads on the east side the deck is open to its low boards: the place to go over the side from.
  for (const [x, z] of [[1.9, -1.95], [1.95, 0.22], [-1.9, 0.5]]) t.thing('barrel', x, z);
  t.thing('crate', -1.2, 0.3);
  t.thing('crate', -1.2, 0.3, F + 0.9);
  t.thing('crate', -1.85, -5.6);
  t.post('timber', -0.9, -5.5, 180);
});

// --- the passenger car ---------------------------------------------------------------------------------------

const coach = plan('coach', 'The passenger car', 18, { coat: '#70683f', trim: [1.0, 0.86, 0.5], board: [0.55, 0.2, 0.16] }, (t) => {
  deck(t);
  const rows = [0, 1, 2, 3, 4, 5, 6, 7];
  const zOf = (k) => -6.9 + k * 1.7;
  const holes = () => rows.map((k) => win(zOf(k) - 0.45, zOf(k) + 0.65));
  body(t, holes, { raised: true });
  outside(t, holes);
  lining(t, holes, { paper: [0.66, 0.75, 0.6], curtain: OCHRE, runner: [0.5, BROWN] });
  // Seats for three each side of the aisle, their backs high enough to crouch behind; a rack for bags over them.
  // Each is a thing that breaks (Robin, 2026-12-26), drawn by Virgil, AD's room: its low half and its back.
  for (const k of rows)
    for (const s of [-1, 1]) {
      const [a, b] = s > 0 ? [0.7, IN - 0.02] : [-IN + 0.02, -0.7];
      const z = zOf(k);
      t.thing('seat', s * 1.49, z + 0.25, F, { boxes: [[a, F, z, b, F + 0.47, z + 0.5], [a, F, z + 0.5, b, F + 1.12, z + 0.6]] });
    }
  // What the passengers left: on the racks, on the seats and beside them. All of it can be picked up and thrown.
  const LEFT = [
    ['bag', 'case', 'hatbox', 'bedroll', 'case', 'bag', 'basket', 'case', 'bag', 'hatbox'],
    ['case', 'bedroll', 'bag', 'case', 'basket', 'hatbox', 'case', 'bag', 'bedroll', 'case'],
  ];
  LEFT.forEach((row, n) => row.forEach((kind, i) => t.thing(kind, (n ? 1 : -1) * (IN - 0.25), -7.1 + i * 1.32 + ((i * 7 + n * 3) % 5) * 0.07, C.top - 0.63, { rot: 90, shelved: true })));
  for (const [kind, s, k, x] of [['bag', -1, 0, 1.9], ['hat', 1, 1, 1.2], ['basket', -1, 2, 1.1], ['hat', -1, 3, 1.95], ['bedroll', 1, 3, 1.7], ['hatbox', 1, 5, 1.95], ['hat', -1, 5, 1.3], ['bag', 1, 6, 1.2], ['basket', 1, 7, 1.9]]) t.thing(kind, s * x, zOf(k) + 0.24, F + 0.47);
  for (const [kind, s, k] of [['case', 1, 0], ['bag', -1, 1], ['case', -1, 4], ['bag', 1, 4], ['case', 1, 6], ['case', -1, 7]]) t.thing(kind, s * 1.95, zOf(k) - 0.42, F);
  t.thing('case', 1.1, -7.75, F);
  for (const s of [-1, 1]) {
    const xi = s * IN;
    t.trim(xi, C.top - 0.66, -7.6, xi - s * 0.42, C.top - 0.63, 6.0, 'darkWood', PALE);
    t.bar(xi - s * 0.42, C.top - 0.56, -7.6, 6.0, 0.016, 'cream', BRASS);
    for (let z = -7.4; z < 6.0; z += 1.7) t.trim(xi, C.top - 0.63, z, xi - s * 0.42, C.top - 0.56, z + 0.03, 'cream', BRASS);
    // What the passengers left up there.
    for (const [z, w, h, tint] of s < 0 ? [[-6.0, 0.7, 0.26, [0.5, 0.33, 0.22]], [-2.2, 0.5, 0.2, GREEN], [1.4, 0.8, 0.3, [0.42, 0.28, 0.2]], [4.3, 0.45, 0.22, BURLAP]] : [[-4.4, 0.6, 0.24, BURLAP], [-0.6, 0.75, 0.28, [0.45, 0.3, 0.2]], [3.0, 0.5, 0.2, BLUE]]) t.trim(xi - s * 0.05, C.top - 0.63, z, xi - s * 0.38, C.top - 0.63 + h, z + w, 'cloth', tint);
    sconce(t, s, -7.75);
    sconce(t, s, 6.3);
  }
  stove(t, -1.9, 7.3);
  t.thing('barrel', 1.95, 7.4); // the water
  t.thing('jug', 1.95, 7.4, F + 0.95);
  t.thing('trunk', 1.8, 6.4, F, { rot: 90 });
  t.thing('trunk', 1.8, 6.4, F + 0.56, { rot: 90 });
  t.thing('crate', -1.85, 6.2);
  t.thing('bottle', 1.4, -3.3, F + 0.47);
  t.thing('bottle', -1.2, 1.9, F + 0.47);
  t.lamp(0, -5.6);
  t.lamp(0, 0);
  t.lamp(0, 5.6);
  t.post('aisle', 0, 1.2, 180);
  t.post('front', 0, -5.9, 180);
  t.post('roof', 0, 4.4, 180, C.roof + C.rise);
});

// --- the dining car ------------------------------------------------------------------------------------------

const diner = plan('diner', 'The dining car', 18, { coat: '#3f5140', trim: [1.0, 0.86, 0.5], board: [0.2, 0.26, 0.2] }, (t) => {
  deck(t);
  const tables = [-6.7, -4.4, -2.1, 0.2, 2.5];
  const holes = (s) => [...tables.map((z) => win(z - 0.65, z + 0.65)), s < 0 ? win(5.1, 5.9, F + 1.3, F + 1.95) : win(5.0, 6.2)];
  body(t, holes, { raised: true });
  outside(t, holes);
  lining(t, holes, { paper: [1.0, 0.9, 0.7], curtain: GREEN, runner: [0.5, GREEN] });
  // Tables for four, two chairs each side of them (Virgil, AD, 2026-12-26: chairs, "they break and fly; a bench
  // does not"); the east side stops one short to leave the way to the corridor.
  for (const s of [-1, 1]) {
    for (const z of s > 0 ? tables.slice(0, 4) : tables) {
      t.thing('table', s * 1.55, z, F, { look: s > 0 ? 'laid-east' : 'laid-west' });
      t.p.rattle.push([s * 1.55, z]); // the glasses on a laid table are heard (src/audio/sound.js)
      for (const x of [1.2, 1.9]) {
        t.thing('chair', s * x, z - 0.66, F, { rot: 180, look: 'bentwood' });
        t.thing('chair', s * x, z + 0.66, F, { rot: 0, look: 'bentwood' });
      }
      // Laid for dinner.
      t.trim(s * 0.84, F + 0.772, z - 0.4, s * 2.26, F + 0.778, z + 0.4, 'cream', LINEN);
      t.thing('plate', s * 1.2, z - 0.2, F + 0.78);
      t.thing('plate', s * 1.9, z + 0.2, F + 0.78);
      t.thing('glass', s * 1.35, z + 0.25, F + 0.78);
      t.thing('glass', s * 1.75, z - 0.25, F + 0.78);
      t.thing(z === -2.1 || z === 2.5 ? 'jug' : 'bottle', s * 2.1, z, F + 0.78);
    }
  }
  for (const s of [-1, 1]) for (const z of s > 0 ? tables.slice(0, 4) : tables) if (!((s < 0 && z === -4.4) || (s > 0 && z === -2.1))) t.thing('jug', s * 1.55, z, F + 0.78, { look: 'vase' });
  t.thing('lamp', -1.55, -4.4, F + 0.78);
  t.thing('lamp', 1.55, -2.1, F + 0.78);
  // The kitchen, across the rear of the car, with a hatch to hand the plates through; the corridor passes it.
  t.box(-IN, F, 4.5, -1.7, C.top, 4.6, 'planks');
  t.box(-0.3, F, 4.5, 1.04, C.top, 4.6, 'planks');
  t.box(-1.7, F, 4.5, -0.3, F + 1.05, 4.6, 'planks');
  t.box(-1.7, F + 1.95, 4.5, -0.3, C.top, 4.6, 'planks');
  t.trim(-1.75, F + 1.02, 4.42, -0.25, F + 1.07, 4.68, 'darkWood', PALE);
  t.box(0.9, F, 4.6, 1.04, C.top, 5.2, 'planks');
  t.box(0.9, F + 2.05, 5.2, 1.04, C.top, 6.1, 'planks');
  t.box(0.9, F, 6.1, 1.04, C.top, 6.84, 'planks');
  t.p.doors.push({ id: 'kitchen', x: 0.97, y: F, z: 5.65, w: 0.9, h: 2.05, along: 'z' });
  t.box(-IN, F, 6.7, 0.9, C.top, 6.84, 'planks');
  // The range with its pipe, the dresser, the block and what hangs over them.
  t.box(-IN, F, 5.9, -1.5, F + 0.92, 6.7, 'iron');
  t.box(-2.0, F + 0.92, 6.4, -1.84, C.roof + 0.6, 6.56, 'iron');
  t.pole(-1.92, C.roof + 0.6, C.roof + 0.68, 6.48, 0.2, 'iron', INK, 0.06);
  t.trim(-2.2, F + 0.3, 5.88, -1.7, F + 0.7, 5.9, 'cream', WARM, 1);
  t.box(-1.4, F, 6.1, 0.2, F + 0.92, 6.7, 'wood');
  t.trim(-1.43, F + 0.92, 6.07, 0.23, F + 0.96, 6.7, 'darkWood', PALE);
  t.thing('plate', -0.9, 6.4, F + 0.96);
  t.thing('plate', -0.5, 6.4, F + 0.96);
  t.thing('jug', -0.05, 6.4, F + 0.96);
  t.thing('bottle', -1.2, 6.45, F + 0.96);
  t.thing('barrel', -1.95, 5.0);
  t.thing('pot', -2.05, 6.15, F + 0.94);
  t.thing('pot', -1.72, 6.2, F + 0.94);
  t.thing('bucket', -1.15, 5.75, F);
  t.thing('sack', 0.5, 4.95, F);
  t.thing('sack', 0.02, 4.9, F);
  for (const [x, r] of [[-2.1, 0.13], [-1.75, 0.1], [-1.45, 0.15]]) {
    t.trim(x - 0.008, C.top - 0.95, 6.58, x + 0.008, C.top - 0.4, 6.6, 'iron', INK);
    t.cross(x - 0.02, x + 0.02, C.top - 1.0, 6.59, r, 'cream', [0.75, 0.42, 0.25]);
  }
  t.trim(-IN, C.top - 0.42, 6.55, 0.2, C.top - 0.38, 6.68, 'darkWood', PALE);
  // In the dining room: a sideboard, and the stove in the corner by the kitchen.
  t.thing('dresser', 2.08, 2.4, F, { rot: 90 });
  t.thing('bottle', 2.1, 2.2, F + 0.95);
  t.thing('bottle', 2.05, 2.5, F + 0.95);
  t.thing('glass', 2.1, 2.75, F + 0.95);
  picture(t, 1, 2.4, F + 1.45, 0.7, 0.5, [0.45, 0.55, 0.4]);
  for (const s of [-1, 1]) sconce(t, s, -7.75);
  sconce(t, 1, 3.7);
  // In the rear vestibule.
  t.thing('crate', -1.85, 7.45);
  t.thing('barrel', -1.0, 7.5);
  t.lamp(0, -5.5);
  t.lamp(0, -0.9);
  t.lamp(0, 3.3);
  t.lamp(-0.9, 5.6, C.top - 0.3);
  t.post('tables', 0, -1.2, 180);
  t.post('far', 0, -6.0, 180);
  t.post('kitchen', -0.5, 5.4, 270);
  t.post('roof', 0, 3.0, 180, C.roof + C.rise);
});

// --- the sleeping car ----------------------------------------------------------------------------------------

const sleeper = plan('sleeper', 'The sleeping car', 18, { coat: '#a47f36', trim: [1.0, 0.9, 0.62], board: [0.36, 0.17, 0.12] }, (t) => {
  deck(t);
  const rooms = [-6.8, -3.4, 0, 3.4]; // where each room begins; each is 3.4 m long
  const holes = (s) => (s < 0 ? rooms.map((z) => win(z + 1.1, z + 2.3)) : [-5.95, -3.4, -0.85, 1.7, 4.25].map((z) => win(z - 0.55, z + 0.55)));
  body(t, holes, { raised: true });
  outside(t, holes);
  lining(t, holes, { paper: [0.92, 0.8, 0.6], curtain: BLUE });
  // The corridor down the east side, a runner on its floor; four rooms open off it.
  t.trim(1.2, F, -7.9, 2.2, F + 0.012, 7.9, 'cloth', TEAL);
  const blankets = [OCHRE, GREEN, BLUE, TEAL];
  rooms.forEach((z, k) => {
    const mid = z + 1.7;
    // The wall along the corridor, with the room's door in it, and the wall to the next room.
    t.box(0.9, F, z, 1.04, C.top, mid - 0.45, 'planks');
    t.box(0.9, F + 2.05, mid - 0.45, 1.04, C.top, mid + 0.45, 'planks');
    t.box(0.9, F, mid + 0.45, 1.04, C.top, z + 3.4, 'planks');
    t.p.doors.push({ id: `room${k + 1}`, x: 0.97, y: F, z: mid, w: 0.9, h: 2.05, along: 'z', open: k === 1 });
    t.box(-IN, F, z - 0.05, 1.04, C.top, z + 0.05, 'planks');
    for (const [a, b] of [[z, mid - 0.45], [mid + 0.45, z + 3.4]]) {
      t.trim(1.04, F, a, 1.06, F + 0.86, b, 'darkWood', [0.85, 0.72, 0.62]);
      t.trim(1.04, F + 0.86, a, 1.085, F + 0.93, b, 'darkWood', PALE);
      t.trim(1.04, F + 0.93, a, 1.06, C.top - 0.035, b, 'cream', [0.9, 0.72, 0.66]);
    }
    t.trim(1.04, F + 1.55, mid + 0.55, 1.07, F + 1.75, mid + 0.85, 'cream', BRASS); // the room's number
    // Two bunks along the wall to the room ahead, a washstand under the glass, a trunk, a chair, a small table.
    bunk(t, -2.3, -0.35, z + 0.08, z + 0.95, blankets[k], true, -1);
    t.thing('washstand', -1.9, z + 3.05);
    t.thing('jug', -1.9, z + 3.05, F + 0.8);
    t.trim(-2.2, F + 1.2, z + 3.33, -1.6, F + 1.9, z + 3.35, 'cream', [0.62, 0.72, 0.78]); // a looking glass
    t.trim(-2.25, F + 1.15, z + 3.32, -1.55, F + 1.95, z + 3.33, 'cream', BRASS);
    t.thing('trunk', -0.3, z + 3.0);
    t.thing('sidetable', 0.55, z + 1.0);
    t.thing(k % 2 ? 'bottle' : 'lamp', 0.55, z + 1.0, F + 0.66);
    t.thing('chair', -1.0, z + 2.0);
    t.thing(k % 2 ? 'case' : 'bag', -2.05, z + 1.35, F, { rot: 90 });
    t.thing('hat', -1.0, z + 2.0, F + 0.47, { shelved: true });
    t.trim(-1.9, F, z + 1.2, 0.2, F + 0.012, z + 2.9, 'cloth', blankets[(k + 2) % 4]); // a rug
    t.lamp(-0.7, mid, C.top - 0.3);
  });
  t.box(-IN, F, 6.75, 1.04, C.top, 6.85, 'planks');
  // In the vestibules: the porter's bench and his stove at the rear, linen and trunks at the front.
  t.thing('trunk', -1.8, -7.45);
  t.thing('trunk', -1.8, -7.45, F + 0.56);
  t.thing('crate', -0.8, -7.5);
  stove(t, -1.95, 7.5);
  t.thing('bench', -0.7, 7.04); // against the wall behind it: by the door it stood half in the doorway
  for (const z of [-4.7, -2.1, 0.45, 3.0, 5.5]) sconce(t, 1, z, F + 2.2);
  picture(t, 1, 6.6, F + 1.3, 0.5, 0.6, [0.5, 0.45, 0.35]);
  t.lamp(1.7, -4.0);
  t.lamp(1.7, 2.6);
  t.post('corridor', 1.6, -0.5, 180);
  t.post('room', -0.6, -1.5, 270); // in the second room, whose door stands open
  t.post('roof', 0, 3.0, 180, C.roof + C.rise);
});

// --- the saloon car ------------------------------------------------------------------------------------------

const saloon = plan('saloon', 'The saloon car', 18, { coat: '#5a2a26', trim: [1.0, 0.86, 0.5], board: [0.3, 0.14, 0.12] }, (t) => {
  deck(t);
  const holes = (s) => (s > 0 ? [-6.4, -4.0, -1.6, 0.8, 3.2].map((z) => win(z - 0.6, z + 0.6)) : [win(2.6, 3.8), win(5.0, 6.2), win(-7.5, -6.5)]);
  body(t, holes, { raised: true });
  outside(t, holes);
  lining(t, holes, { paper: [0.8, 0.6, 0.34], curtain: TEAL, runner: [0.6, [0.3, 0.2, 0.16]] });
  // The bar along the west wall, a brass rail at its foot; behind it the shelves and the long glass.
  t.box(-1.18, F, -5.6, -0.68, F + 1.1, 1.0, 'darkWood');
  t.box(-1.18, F, -5.6, -IN, F + 1.1, -5.5, 'darkWood'); // its closed end, towards the front
  t.trim(-1.25, F + 1.1, -5.68, -0.6, F + 1.15, 1.08, 'darkWood', PALE);
  t.bar(-0.56, F + 0.18, -5.5, 0.9, 0.025, 'cream', BRASS);
  for (const z of [-5.4, -3.3, -1.2, 0.8]) t.trim(-0.68, F + 0.15, z - 0.02, -0.56, F + 0.21, z + 0.02, 'cream', BRASS);
  for (let z = -5.2; z < 0.9; z += 0.75) t.trim(-0.68, F + 0.25, z, -0.665, F + 0.95, z + 0.55, 'darkWood', [0.8, 0.66, 0.55]);
  t.box(-IN, F, -5.4, -2.1, F + 0.95, 0.8, 'darkWood');
  for (const [a, b] of [[-5.4, -3.8], [-0.8, 0.8]]) {
    t.box(-IN, F + 1.45, a, -2.12, F + 1.49, b, 'darkWood');
    t.box(-IN, F + 1.95, a, -2.12, F + 1.99, b, 'darkWood');
  }
  t.trim(-IN + 0.02, F + 1.05, -3.6, -IN + 0.04, F + 2.35, -1.0, 'cream', [0.6, 0.7, 0.76]); // the long glass
  t.trim(-IN + 0.02, F + 0.98, -3.7, -IN + 0.03, F + 2.42, -0.9, 'cream', BRASS);
  for (let z = -5.2; z < 0.8; z += 0.42) {
    t.thing(Math.round(z * 10) % 3 ? 'bottle' : 'jug', -2.23, z, F + 0.95);
    if (z < -3.8 || z > -0.9) {
      t.thing('bottle', -2.24, z + 0.15, F + 1.49);
      if (z < 0.4) t.thing('bottle', -2.24, z + 0.32, F + 1.49);
      t.thing(Math.round(z * 10) % 2 ? 'glass' : 'bottle', -2.24, z, F + 1.99);
      if (z < 0.5) t.thing('bottle', -2.24, z + 0.2, F + 1.99);
    }
  }
  for (const [z, kind] of [[-4.8, 'bottle'], [-4.5, 'glass'], [-3.1, 'glass'], [-2.2, 'bottle'], [-1.9, 'glass'], [-0.4, 'glass'], [0.5, 'jug']]) t.thing(kind, -0.93, z, F + 1.15);
  for (const z of [-4.6, -3.2, -1.8, -0.4]) t.thing('stool', -0.4, z, F, { look: 'barstool' });
  // Card tables down the east side.
  for (const [z, deal] of [[-5.6, 0], [-3.0, 1], [-0.4, 2]]) {
    t.thing('roundtable', 1.6, z, F, { look: 'cardtable' });
    t.thing('chair', 1.6, z - 0.85, F, { look: 'bentwood2' });
    t.thing('chair', 1.6, z + 0.85, F, { rot: 180, look: 'bentwood2' });
    t.thing('chair', 0.78, z, F, { rot: 90, look: 'bentwood2' });
    t.thing(deal === 1 ? 'bottle' : 'glass', 1.45, z + 0.15, F + 0.77);
    t.thing('glass', 1.8, z - 0.2, F + 0.77);
    for (const [dx, dz] of [[0.1, 0.25], [-0.2, -0.15], [0.3, -0.05]]) t.trim(1.6 + dx - 0.045, F + 0.772, z + dz - 0.03, 1.6 + dx + 0.045, F + 0.776, z + dz + 0.03, 'cream', LINEN); // cards
    t.trim(1.52, F + 0.772, z - 0.08, 1.64, F + 0.79, z + 0.02, 'cream', BRASS); // the pot
  }
  // The rear of the car: a sofa and two easy chairs round a low table, the piano, the stove.
  t.thing('sofa', -1.94, 3.2, F, { boxes: [[-IN, F, 2.2, -1.6, F + 0.62, 4.2], [-IN, F + 0.62, 2.2, -2.18, F + 0.95, 4.2]] });
  for (const z of [1.9, 3.9]) t.thing('armchair', 1.09, z + 0.35, F, { boxes: [[0.75, F, z, 1.33, F + 0.5, z + 0.7], [1.2, F, z, 1.45, F + 0.92, z + 0.7]] });
  t.thing('sidetable', -1.15, 3.2);
  t.thing('lamp', -1.15, 3.2, F + 0.66);
  t.trim(-1.5, F, 1.9, 1.6, F + 0.012, 4.7, 'cloth', [0.42, 0.2, 0.2]);
  t.thing('piano', 1.95, 5.85, F, { boxes: [[1.75, F, 5.1, IN, F + 1.28, 6.6], [1.42, F, 5.15, 1.75, F + 0.78, 6.55]] });
  t.p.piano = [1.75, F, 5.1, IN, F + 1.28, 6.6]; // a ball into it is heard
  for (const z of [-4.6, -2.3, 0]) t.p.rattle.push([-0.93, z]); // the bottles and glasses along the bar
  t.trim(1.44, F + 0.76, 5.2, 1.72, F + 0.775, 6.5, 'cream', LINEN);
  for (let z = 5.26; z < 6.48; z += 0.105) t.trim(1.58, F + 0.775, z, 1.72, F + 0.785, z + 0.05, 'cream', INK);
  for (const z of [5.2, 6.5]) t.trim(1.45, F, z - 0.04, 1.53, F + 0.68, z + 0.04, 'darkWood', PALE);
  t.trim(1.74, F + 0.95, 5.5, 1.75, F + 1.2, 6.2, 'cream', LINEN); // the sheet of music
  t.thing('stool', 1.05, 5.85);
  t.thing('bottle', 2.0, 5.3, F + 1.28);
  stove(t, -1.95, 7.4);
  t.thing('barrel', -1.95, 6.3);
  t.thing('crate', 1.85, 7.45);
  t.thing('spittoon', -0.75, 1.5, F);
  t.thing('spittoon', 0.62, -4.3, F);
  t.thing('hat', -0.93, -3.7, F + 1.15);
  t.thing('hat', 1.35, -0.62, F + 0.77);
  t.thing('bag', -2.0, 5.0, F, { rot: 90 });
  // Pictures, lamps on the walls, and a brass ring of lamps over the tables.
  picture(t, 1, -5.2, F + 2.1, 0.5, 0.35, [0.45, 0.4, 0.3]);
  picture(t, -1, 1.7, F + 1.5, 0.6, 0.75, [0.5, 0.36, 0.3]);
  picture(t, -1, 4.4, F + 1.55, 0.45, 0.6, [0.36, 0.44, 0.4]);
  for (const z of [-5.2, -2.8, -0.4, 2.0, 4.4]) sconce(t, 1, z, F + 2.15);
  for (const z of [-2.9, 3.2]) {
    t.pole(0, C.top - 0.6, C.top - 0.035, z, 0.015, 'cream', BRASS);
    t.pole(0, C.top - 0.66, C.top - 0.6, z, 0.38, 'cream', BRASS, 0.38);
    for (const [dx, dz] of [[0.36, 0], [-0.36, 0], [0, 0.36], [0, -0.36]]) t.pole(dx, C.top - 0.6, C.top - 0.42, z + dz, 0.05, 'cream', WARM, 0.03, 1);
  }
  t.lamp(0, -5.6);
  t.lamp(0, -0.2);
  t.lamp(0, 5.6);
  t.post('bar', -1.6, -2.4, 270);
  t.post('tables', 0, -4.2, 180);
  t.post('piano', 0.2, 5.4, 180);
  t.post('roof', 0, 3.0, 180, C.roof + C.rise);
});

// --- the express car -----------------------------------------------------------------------------------------

const express = plan('express', 'The express car', 14, { coat: '#4c5a46', trim: [1.0, 0.86, 0.5] }, (t) => {
  deck(t);
  const holes = () => [win(-3.4, -2.6, F + 1.55, F + 2.05), win(2.6, 3.4, F + 1.55, F + 2.05)];
  body(t, holes);
  outside(t, holes, 'freight');
  studs(t, holes);
  roofWalk(t);
  // Bars over the small panes, and the sliding door in each side, shut and locked.
  for (const s of [-1, 1]) {
    for (const h of holes(s)) for (let z = h.a + 0.1; z < h.b; z += 0.15) t.pole(s * (H + 0.05), h.y0 - 0.05, h.y1 + 0.05, z, 0.012);
    t.trim(s * H, F + 0.1, -1.1, s * (H + 0.06), F + 2.3, 1.1, 'planks', ['coat', 0.85]);
    t.trim(s * (H + 0.06), F + 1.1, -0.2, s * (H + 0.1), F + 1.25, 0.2, 'iron', INK);
    t.trim(s * H, F + 2.3, -1.3, s * (H + 0.1), F + 2.38, 3.3, 'iron', INK);
  }
  // The cage across the front west of the car, the company's safe inside it; the way goes round it on the east.
  t.box(-IN, F, -4.8, 0.66, C.top, -4.74, 'iron', 'bars');
  t.box(-IN, F, -1.06, 0.66, C.top, -1.0, 'iron', 'bars');
  t.box(0.6, F, -4.8, 0.66, C.top, -3.35, 'iron', 'bars');
  t.box(0.6, F, -2.45, 0.66, C.top, -1.0, 'iron', 'bars');
  t.box(0.6, F + 2.05, -3.35, 0.66, C.top, -2.45, 'iron', 'bars');
  t.p.doors.push({ id: 'cage', x: 0.63, y: F, z: -2.9, w: 0.9, h: 2.05, along: 'z', kind: 'bars' });
  t.box(-IN, F, -4.6, -1.3, F + 1.6, -3.6, 'iron'); // the safe
  t.trim(-1.3, F + 0.1, -4.5, -1.27, F + 1.5, -3.7, 'iron', [0.55, 0.55, 0.58]);
  t.trim(-1.27, F + 0.3, -4.42, -1.26, F + 1.3, -3.78, 'cream', [0.3, 0.42, 0.3]);
  t.cross(-1.27, -1.22, F + 0.95, -4.1, 0.09, 'cream', BRASS);
  t.trim(-1.27, F + 0.6, -3.86, -1.2, F + 0.66, -3.8, 'cream', BRASS);
  t.trim(-1.27, F + 1.32, -4.4, -1.262, F + 1.42, -3.8, 'cream', BRASS);
  t.thing('trunk', -1.8, -1.6);
  t.thing('trunk', -1.8, -1.6, F + 0.56);
  t.thing('trunk', -0.6, -1.55);
  for (const [x, z] of [[-1.9, -2.55], [-1.42, -2.9], [-1.95, -3.12], [-0.9, -2.2]]) t.thing('sack', x, z, F); // the money
  for (let k = 0; k < 4; k++) t.trim(-0.5, F + 0.56 + k * 0.045, -1.75 + k * 0.02, -0.2, F + 0.6 + k * 0.045, -1.62 + k * 0.02, 'cream', BRASS); // bars of gold on a trunk
  // The mail: pigeon holes along the west wall, the sorting table, sacks; the clerk's counter across the east.
  t.box(-IN, F, 0.2, -1.95, F + 2.2, 4.6, 'wood');
  for (let y = F + 0.4; y < F + 2.2; y += 0.36) t.trim(-1.95, y, 0.2, -1.93, y + 0.03, 4.6, 'darkWood', PALE);
  for (let z = 0.2; z <= 4.61; z += 0.44) t.trim(-1.95, F + 0.4, z - 0.015, -1.93, F + 2.2, z + 0.015, 'darkWood', PALE);
  for (const [y, z, tint] of [[F + 0.8, 0.7, LINEN], [F + 1.16, 1.6, [0.9, 0.8, 0.6]], [F + 1.52, 2.9, LINEN], [F + 0.8, 3.8, [0.8, 0.7, 0.6]], [F + 1.88, 1.1, LINEN], [F + 1.16, 3.4, LINEN]]) t.trim(-1.95, y, z, -1.9, y + 0.2, z + 0.3, 'cream', tint);
  t.thing('table', -1.2, 2.2, F, { rot: 90, look: 'mailtable' });
  for (const [x, z, tint] of [[-1.3, 1.8, LINEN], [-1.1, 2.3, [0.9, 0.8, 0.6]], [-1.25, 2.7, LINEN]]) t.trim(x - 0.12, F + 0.772, z - 0.08, x + 0.12, F + 0.79, z + 0.08, 'cream', tint);
  t.thing('lamp', -1.3, 1.6, F + 0.77);
  sack(t, -1.8, 5.2);
  sack(t, -1.75, 5.6, F + 0.3, true);
  sack(t, -1.0, 5.5, F, true);
  t.box(0.6, F, 1.2, IN, F + 1.05, 1.7, 'wood');
  t.trim(0.55, F + 1.05, 1.15, IN, F + 1.09, 1.75, 'darkWood', PALE);
  t.thing('lamp', 1.9, 1.45, F + 1.09);
  t.thing('stool', 1.6, 2.4);
  t.thing('sack', -1.0, 4.85, F);
  t.thing('bag', 1.45, 1.45, F + 1.09);
  t.thing('bucket', -0.55, 5.2, F);
  t.thing('hat', -1.15, 2.95, F + 0.77);
  for (const [x, z, y] of [[1.85, 3.6, F], [1.85, 4.5, F], [1.85, 4.05, F + 0.9], [1.85, 5.5, F]]) t.thing('crate', x, z, y);
  t.thing('barrel', 1.95, -5.5);
  t.thing('crate', -1.85, -5.5);
  t.lamp(0, 3.0);
  t.lamp(1.5, -2.9);
  t.post('counter', 1.5, 2.5, 180);
  t.post('cage', 1.5, -3.0, 180);
  t.post('roof', 0, 2.0, 180, C.roof + 0.05);
});

// --- the tender ----------------------------------------------------------------------------------------------

const T = 2.3; // half the tender's width
export const TENDER_TOP = F + 1.56; // the top of its tank: where the firewood lies

const tender = plan('tender', 'The tender', 9, { coat: '#3c3a34', trim: [1.0, 0.8, 0.3] }, (t) => {
  deck(t, T);
  const TOP = TENDER_TOP;
  // The tank, a stair cut into it at each end.
  t.box(-T, F, -1.9, T, TOP, 1.9, 'planks');
  for (const [a, b] of [[1.9, 3.7], [-3.7, -1.9]]) {
    t.box(-T, F, a, -0.8, TOP, b, 'planks');
    t.box(0.8, F, a, T, TOP, b, 'planks');
  }
  for (let i = 0; i < 6; i++) t.box(-0.8, F, 3.7 - (i + 1) * 0.3, 0.8, F + (i + 1) * 0.26, 3.7 - i * 0.3, 'floor');
  for (let i = 0; i < 5; i++) t.box(-0.8, F, -1.9 - (i + 1) * 0.3, 0.8, TOP - (i + 1) * 0.26, -1.9 - i * 0.3, 'floor');
  // Boards along the top and across its ends, and the firewood stacked each side of the way over. No stack is a
  // step up (each is over 0.4 m), and the boards stand more than a step over every stack: nobody walks off the
  // top by mistake, not from the firewood either.
  t.box(-T, TOP, -3.7, -T + 0.08, TOP + 0.95, 3.7, 'planks');
  t.box(T - 0.08, TOP, -3.7, T, TOP + 0.95, 3.7, 'planks');
  for (const e of [-3.7, 3.62]) {
    t.box(-T, TOP, e, -0.8, TOP + 0.95, e + 0.08, 'planks');
    t.box(0.8, TOP, e, T, TOP + 0.95, e + 0.08, 'planks');
  }
  for (const [x0, z0, x1, z1, high] of [[-2.2, -1.6, -0.9, 0.7, 0.5], [0.9, -0.5, 2.2, 1.8, 0.46], [-2.2, 2.0, -0.9, 3.6, 0.45], [0.9, -3.6, 2.2, -2.1, 0.5], [0.9, 2.2, 2.2, 3.6, 0.45], [-2.2, -3.6, -0.9, -2.0, 0.48]]) {
    t.box(x0, TOP, z0, x1, TOP + high, z1, 'wood');
    // The ends of the logs.
    for (let y = TOP + 0.11; y < TOP + high; y += 0.2) for (let x = x0 + 0.12; x < x1; x += 0.22) t.cross(x - 0.005, x + 0.005, y, z0 - 0.012, 0.085, 'cream', [0.8, 0.62, 0.4]);
  }
  for (const s of [-1, 1]) {
    t.trim(s * T, 0.8, -t.h, s * (T + 0.05), F + 0.07, t.h, 'darkWood', [0.5, 0.48, 0.46]);
    t.trim(s * T, F + 0.07, -3.7, s * (T + 0.03), F + 0.16, 3.7, 'cream', BRASS);
    t.trim(s * T, TOP - 0.1, -3.7, s * (T + 0.03), TOP, 3.7, 'cream', BRASS);
    for (let z = -3.2; z < 3.5; z += 0.8) t.trim(s * T, F + 0.16, z, s * (T + 0.025), TOP - 0.1, z + 0.05, 'iron', [0.3, 0.3, 0.31]);
  }
  t.pole(-1.5, TOP, TOP + 0.07, 0.0, 0.3, 'iron', INK); // the water hatch, under the wood
  t.box(0.95, F, 3.75, 2.2, F + 0.5, 4.2, 'wood'); // the tool box
  t.trim(0.93, F + 0.5, 3.73, 2.22, F + 0.54, 4.22, 'iron', INK);
  porchRails(t, -t.h, -3.7, -1, T);
  porchRails(t, 3.7, t.h, 1, T);
  t.post('top', 0, -0.6, 180, TOP);
});

// --- the engine ----------------------------------------------------------------------------------------------

const E = ENGINE.half;

const engine = plan('engine', 'The engine', 14, { coat: '#4a2f27', trim: [1.0, 0.8, 0.3] }, (t) => {
  const B = ENGINE.boiler;
  const K = ENGINE.cab;
  deck(t, E, 'iron', false);
  // The boiler, with a walk along each side of it to the front; the picture draws it round.
  t.box(-1.1, F, B.z0, 1.1, B.y + B.r - 0.05, B.z1, 'iron', 'hid');
  t.box(-ENGINE.stack.r - 0.1, B.y + B.r - 0.05, ENGINE.stack.z - 0.4, ENGINE.stack.r + 0.1, ENGINE.stack.top, ENGINE.stack.z + 0.4, 'iron', 'hid');
  for (const d of ENGINE.domes) t.box(-d.r, B.y + B.r - 0.05, d.z - d.r, d.r, d.top, d.z + d.r, 'iron', 'hid');
  t.box(-1.1, F, K.z0, 1.1, K.top - 0.12, K.z0 + 0.12, 'iron'); // the boiler's back, with the fire door in it
  // The cab: a doorway onto each walk, glass to look out of in each side, open at the back.
  for (const s of [-1, 1]) {
    const xa = s < 0 ? -E : E - 0.1;
    t.box(xa, F, K.z0, xa + 0.1, K.top - 0.12, K.z0 + 0.7, 'planks');
    t.box(xa, F, K.z0 + 0.7, xa + 0.1, F + 1.0, K.z1 - 0.9, 'planks');
    t.box(xa, F + 1.95, K.z0 + 0.7, xa + 0.1, K.top - 0.12, K.z1 - 0.9, 'planks');
    t.box(xa, F, K.z1 - 0.9, xa + 0.1, K.top - 0.12, K.z1, 'planks');
    t.p.panes.push({ x: s * (E - 0.05), y: F + 1.0, z: (K.z0 + 0.7 + K.z1 - 0.9) / 2, w: K.z1 - K.z0 - 1.6, h: 0.95, along: 'z' });
    // The front of the cab beside the boiler: a doorway, and the wall over it.
    t.box(s * 1.1, F + 2.1, K.z0, s * E, K.top - 0.12, K.z0 + 0.1, 'planks');
    t.box(s * (E - 0.12), F, K.z0, s * E, F + 2.1, K.z0 + 0.1, 'planks');
    t.rail(xa + (s < 0 ? 0 : 0.04), K.z1, xa + (s < 0 ? 0.06 : 0.1), t.h);
    t.rail(xa + (s < 0 ? 0 : 0.04), -t.h, xa + (s < 0 ? 0.06 : 0.1), K.z0);
    // The driver's seat and the fireman's, the frames of the glass.
    t.box(s * 1.45, F, K.z1 - 1.0, s * (E - 0.1), F + 0.55, K.z1 - 0.35, 'darkWood');
    t.trim(s * 1.47, F + 0.55, K.z1 - 0.98, s * (E - 0.12), F + 0.62, K.z1 - 0.37, 'cloth', BROWN);
    for (const y of [F + 0.93, F + 1.95]) t.trim(s * E, y, K.z0 + 0.62, s * (E + 0.04), y + 0.07, K.z1 - 0.82, 'cream', BRASS);
  }
  t.rail(-E, -t.h, E, -t.h + 0.06);
  t.box(-E - 0.15, K.top - 0.12, K.z0 - 0.15, E + 0.15, K.top, K.z1 + 0.25, 'roof');
  // On the boiler's back: the fire door, the gauges, the levers.
  t.trim(-0.4, F + 0.35, K.z0 + 0.12, 0.4, F + 1.0, K.z0 + 0.15, 'iron', INK);
  t.trim(-0.3, F + 0.45, K.z0 + 0.15, 0.3, F + 0.9, K.z0 + 0.16, 'cream', WARM, 1);
  for (const [x, y, r] of [[-0.55, F + 1.9, 0.13], [0, F + 2.1, 0.16], [0.55, F + 1.9, 0.13]]) {
    t.bar(x, y, K.z0 + 0.12, K.z0 + 0.17, r, 'cream', BRASS);
    t.bar(x, y, K.z0 + 0.17, K.z0 + 0.175, r * 0.8, 'cream', LINEN);
  }
  for (const [x, len] of [[0.85, 0.9], [-0.85, 0.7]]) {
    t.trim(x - 0.02, F + 0.9, K.z0 + 0.12, x + 0.02, F + 0.94, K.z0 + 0.12 + len, 'iron', [0.6, 0.6, 0.62]);
    t.pole(x, F + 0.84, F + 1.02, K.z0 + 0.12 + len, 0.03, 'cream', BRASS);
  }
  t.bar(0.3, F + 1.45, K.z0 + 0.12, K.z0 + 0.5, 0.02, 'cream', BRASS);
  t.thing('crate', -1.6, K.z0 + 1.3);
  t.lamp(0, K.z0 + 0.35, F + 0.75, 'fire');
  t.post('cab', 0, K.z1 - 1.1, 180);
  t.post('front', 0, -6.2, 180);
});

/** The plans, by the name a level's "houses" asks for. */
export const CARS = {
  'car-caboose': caboose,
  'car-stock': stock,
  'car-box': box,
  'car-flat': flat,
  'car-coach': coach,
  'car-diner': diner,
  'car-sleeper': sleeper,
  'car-saloon': saloon,
  'car-express': express,
  'car-tender': tender,
  'car-engine': engine,
};

/**
 * A train set down in a level: the cars from the engine back, the middle of the train at (x, z), running north.
 * Returns the level's "houses" entries. `ids`: the name each car goes by in the level, in the same order.
 */
export function coupled(cars, ids, x = 0, z = 0) {
  const total = cars.reduce((sum, name) => sum + CARS[name].len, 0) + C.gap * (cars.length - 1);
  let front = z - total / 2;
  return cars.map((name, i) => {
    const len = CARS[name].len;
    const at = [x, Math.round((front + len / 2) * 1000) / 1000];
    front += len + C.gap;
    return { id: ids[i], plan: name, at, front: 's' };
  });
}
