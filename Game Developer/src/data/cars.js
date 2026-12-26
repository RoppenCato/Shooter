// The cars of a train, as plans in the form of the houses with rooms (src/data/houses.js): a level sets them down
// in a row, and the door every level comes through (src/sim/level.js) builds their boxes, doors, ladders and glass.
// Robin, 2026-12-26: "Build a train level. A moving train that you are on. You need to progress all the way ti the
// front to take down the leader of the train." Which cars there are and every size here is Wade, GD's ("mine");
// how they look is a stand-in until Virgil, AD's.
//
// A car's own metres: x across the train (east is +), y up from the ground, z along it. Its front, the end towards
// the engine, is at -z, so a train set down with "front": "s" runs north. Every deck is 1.2 m up.
//
// Two more words on a box than a house's plan has: "rail" stops a body and lets a ball and a look through, and
// the picture draws it as a hand rail; "hid" is felt and not drawn (the picture has a shape of its own there).
//
// The middle of every car is kept free from end to end, 0.4 m either side of x = 0, of walls and of the things that
// stand about: the outlaws find their way along it, and so does the test's bot (test/train.test.js holds it).

export const CAR = {
  floor: 1.2, // the top of every deck
  half: 1.8, // half a car's width
  wall: 0.12,
  top: 3.5, // the top of the walls
  roof: 3.65, // the top of the roof: where a man stands up there
  porch: 0.8, // the open platform at each end of a closed car
  gap: 0.5, // between two cars: too narrow to fall through, and a plate lies over it
  door: 1.1,
  doorHigh: 2.1,
  rail: 0.95, // how high a hand rail stands over its deck
};

const C = CAR;
const F = C.floor;
const H = C.half;

function plan(car, name, len, build) {
  const p = { name, car, len, drawn: false, size: [H * 2, C.roof, len], boxes: [], doors: [], ladders: [], panes: [], lamps: [], things: [], posts: [], rooms: [] };
  const t = {
    p,
    h: len / 2,
    box: (x0, y0, z0, x1, y1, z1, mat, how) => p.boxes.push(how ? [x0, y0, z0, x1, y1, z1, mat, how] : [x0, y0, z0, x1, y1, z1, mat]),
    rail: (x0, z0, x1, z1, y = F, high = C.rail) => p.boxes.push([x0, y, z0, x1, y + high, z1, 'iron', 'rail']),
    thing: (kind, x, z, y = F, more = {}) => p.things.push({ kind, x, y, z, ...more }),
    post: (name, x, z, face = 180, y = F) => p.posts.push({ name, x, y, z, face }),
    lamp: (x, y, z, kind = 'lamp') => p.lamps.push({ x, y, z, kind }),
  };
  build(t);
  return p;
}

/** The deck, and the plate that lies over the gap to the car ahead. */
function deck(t, half = H, mat = 'floor', plate = true) {
  t.box(-half, 0.85, -t.h, half, F, t.h, mat);
  if (plate) t.box(-1, F - 0.14, -t.h - C.gap, 1, F, -t.h, 'iron');
}

/** Hand rails round an open piece of deck from z0 to z1, with the middle of the end at `end` left open to cross. */
function porchRails(t, z0, z1, end, half = H) {
  t.rail(-half, z0, -half + 0.06, z1);
  t.rail(half - 0.06, z0, half, z1);
  const e = end < 0 ? z0 : z1 - 0.06;
  t.rail(-half, e, -1, e + 0.06);
  t.rail(1, e, half, e + 0.06);
}

/**
 * A closed car: an open platform at each end, a wall with a door at each end, side walls with the holes the car
 * asks for (`holes(side)`: [{ a, b (along z), y0, y1, glass }], side -1 west and 1 east), a roof to walk on and a
 * ladder up to it at each end.
 */
function body(t, holes = () => []) {
  const p = t.p;
  const z0 = -t.h + C.porch;
  const z1 = t.h - C.porch;
  const W = C.wall;
  const d = C.door / 2;
  const lintel = F + C.doorHigh;
  for (const [zw, id] of [[z0, 'front'], [z1 - W, 'rear']]) {
    t.box(-H, F, zw, -d, C.top, zw + W, 'planks');
    t.box(d, F, zw, H, C.top, zw + W, 'planks');
    t.box(-d, lintel, zw, d, C.top, zw + W, 'planks');
    p.doors.push({ id, x: 0, y: F, z: zw + W / 2, w: C.door, h: C.doorHigh, along: 'x' });
  }
  for (const s of [-1, 1]) {
    const xa = s < 0 ? -H : H - W;
    const xb = xa + W;
    let z = z0;
    for (const o of [...holes(s)].sort((m, n) => m.a - n.a)) {
      if (o.a > z) t.box(xa, F, z, xb, C.top, o.a, 'planks');
      if (o.y0 - F > 0.02) t.box(xa, F, o.a, xb, o.y0, o.b, 'planks');
      if (C.top - o.y1 > 0.02) t.box(xa, o.y1, o.a, xb, C.top, o.b, 'planks');
      if (o.glass) p.panes.push({ x: s * (H - W / 2), y: o.y0, z: (o.a + o.b) / 2, w: o.b - o.a, h: o.y1 - o.y0, along: 'z' });
      z = o.b;
    }
    if (z1 > z) t.box(xa, F, z, xb, C.top, z1, 'planks');
  }
  // The roof ends flush with the end walls, so a man on a ladder has nothing over his head.
  t.box(-H - 0.08, C.top, z0 + 0.02, H + 0.08, C.roof, z1 - 0.02, 'roof');
  porchRails(t, -t.h, z0, -1);
  porchRails(t, z1, t.h, 1);
  // The ladders stand in the corners, well clear of the doors: a man who means the door does not find himself climbing.
  p.ladders.push({ id: 'rear', x: 1.4, z: z1, y0: F, y1: C.roof, face: 'n', w: 0.5 }, { id: 'front', x: -1.4, z: z0, y0: F, y1: C.roof, face: 's', w: 0.5 });
  return { z0, z1 };
}

/** A stove with its pipe up through the roof. */
function stove(t, x, z) {
  t.box(x - 0.3, F, z - 0.3, x + 0.3, F + 1.0, z + 0.3, 'iron');
  t.box(x - 0.08, F + 1.0, z - 0.08, x + 0.08, C.roof + 0.55, z + 0.08, 'iron');
}

const caboose = plan('caboose', 'The caboose', 8, (t) => {
  deck(t);
  body(t, () => [
    { a: -2.0, b: -1.2, y0: 2.1, y1: 2.9, glass: true },
    { a: 1.2, b: 2.0, y0: 2.1, y1: 2.9, glass: true },
  ]);
  // The lookout on the roof.
  t.box(-0.9, C.roof, -1, 0.9, C.roof + 0.75, 1, 'planks');
  t.box(-1, C.roof + 0.75, -1.1, 1, C.roof + 0.85, 1.1, 'roof');
  stove(t, 1.3, -2.6); // on the side away from the front ladder: its pipe stands on the roof
  // The brakeman's bunk.
  t.box(0.75, F, 0.9, 1.66, F + 0.5, 2.9, 'wood');
  t.lamp(0, 3.2, 0);
  t.thing('crate', -1.15, -2.5);
  t.thing('stool', -1.2, -1.2);
  t.thing('sidetable', -1.4, 0.4);
  t.thing('lamp', -1.4, 0.4, F + 0.66);
  t.thing('barrel', -1.3, 2.6);
  t.post('start', 0, 2.2, 0);
});

const box = plan('box', 'The box car', 11.6, (t) => {
  deck(t);
  // Its east door stands open on the land going by; a bar across it at the hip keeps a man in.
  const { z0, z1 } = body(t, (s) => (s > 0 ? [{ a: -1.2, b: 1.2, y0: F, y1: F + C.doorHigh }] : []));
  t.rail(H - 0.06, -1.2, H, 1.2, F + 0.82, 0.14);
  t.box(H, F + 0.05, 1.25, H + 0.06, F + C.doorHigh, 3.65, 'planks'); // the door, slid back along the wall
  t.box(-0.3, C.roof, z0 + 0.3, 0.3, C.roof + 0.05, z1 - 0.3, 'planks'); // the walk along the roof
  t.box(-1.66, F, 3.5, -0.6, F + 0.8, 4.85, 'hay');
  t.thing('crate', -1.15, -4.2);
  t.thing('crate', -1.15, -3.3);
  t.thing('crate', -1.15, -3.75, F + 0.9);
  t.thing('crate', 1.15, 2.4, F, { holds: 'ammo-shotgun' });
  t.thing('crate', 1.15, 3.3);
  t.thing('barrel', -1.3, 1.6);
  t.thing('barrel', -1.25, 2.4);
  t.thing('barrel', 1.3, -3.2);
  t.thing('barrel', 1.25, -4.1);
  t.post('door', 0.95, -0.3, 270);
  t.post('back', -0.2, -3.6, 180);
  t.post('roof', 0, -2.5, 180, C.roof + 0.05);
});

const flat = plan('flat', 'The flat car', 11.6, (t) => {
  deck(t);
  // Low boards round it: a man does not walk off it, he can jump off it.
  t.box(-H, F, -t.h, -H + 0.08, F + 0.45, t.h, 'planks');
  t.box(H - 0.08, F, -t.h, H, F + 0.45, t.h, 'planks');
  for (const e of [-t.h, t.h - 0.08]) {
    t.box(-H, F, e, -1, F + 0.45, e + 0.08, 'planks');
    t.box(1, F, e, H, F + 0.45, e + 0.08, 'planks');
  }
  for (let z = -5.2; z <= 5.2; z += 2.6) for (const x of [-H, H - 0.08]) t.box(x, F + 0.45, z, x + 0.08, F + 0.95, z + 0.08, 'post');
  // Sawn timber, loaded in three stacks.
  t.box(-1.6, F, -3.6, -0.4, F + 1.0, -0.6, 'wood');
  t.box(0.4, F, 0.8, 1.6, F + 1.25, 4.0, 'wood');
  t.box(-1.6, F, 2.0, -0.8, F + 0.55, 4.6, 'wood');
  t.thing('barrel', 1.3, -3.6);
  t.thing('barrel', 1.35, -2.8);
  t.thing('crate', 1.0, -1.1);
  t.thing('crate', -1.1, 0.3);
  t.post('timber', -0.9, -4.5, 180);
});

const coach = plan('coach', 'The passenger car', 15.6, (t) => {
  deck(t);
  const rows = [0, 1, 2, 3, 4, 5, 6];
  body(t, () => rows.map((k) => ({ a: -5.9 + k * 1.8, b: -4.9 + k * 1.8, y0: 2.05, y1: 2.95, glass: true })));
  // Seats in pairs with the aisle between, their backs high enough to crouch behind.
  for (const k of rows) {
    const z = -6.3 + k * 1.8;
    for (const s of [-1, 1]) {
      const xa = s < 0 ? -1.66 : 0.62;
      t.box(xa, F, z, xa + 1.04, F + 0.45, z + 0.45, 'wood');
      t.box(xa, F, z + 0.45, xa + 1.04, F + 1.05, z + 0.53, 'darkWood');
    }
  }
  stove(t, -1.3, 6.0);
  t.lamp(0, 3.3, -3.2);
  t.lamp(0, 3.3, 3.2);
  t.thing('barrel', 1.3, 6.2);
  t.thing('trunk', 1.2, 5.45);
  t.post('aisle', 0, 1.0, 180);
  t.post('front', 0, -4.6, 180);
  t.post('roof', 0, 4.4, 180, C.roof);
});

const express = plan('express', 'The express car', 11.6, (t) => {
  deck(t);
  body(t, () => [
    { a: -2.85, b: -2.15, y0: 2.5, y1: 3.0, glass: true },
    { a: 2.15, b: 2.85, y0: 2.5, y1: 3.0, glass: true },
  ]);
  t.box(0.75, F, -4.7, 1.66, F + 1.5, -3.8, 'iron'); // the safe
  t.box(-1.66, F, 0.8, -1.25, F + 2.0, 4.2, 'wood'); // the racks for the mail
  t.box(0.45, F, -1.0, 1.66, F + 1.0, -0.5, 'wood'); // the counter, across the east side of the car
  t.lamp(0, 3.3, 0);
  t.thing('trunk', -1.15, -2.7);
  t.thing('trunk', -1.15, -1.9);
  t.thing('trunk', -1.15, -2.3, F + 0.56);
  t.thing('crate', 1.15, 2.6);
  t.thing('crate', 1.15, 3.5);
  t.thing('barrel', -1.25, -4.3);
  t.post('counter', 0.95, -1.9, 180);
  t.post('safe', 0.1, -4.0, 180);
});

const TOP = 2.5; // the top of the tender's load: firewood over the water tank

const tender = plan('tender', 'The tender', 8, (t) => {
  deck(t);
  // The tank with its load, a stair cut into it at each end.
  t.box(-H, F, -1.7, H, TOP, 1.7, 'planks');
  for (const [a, b] of [[1.7, 3.2], [-3.2, -1.7]]) {
    t.box(-H, F, a, -0.7, TOP, b, 'planks');
    t.box(0.7, F, a, H, TOP, b, 'planks');
  }
  for (let i = 0; i < 5; i++) t.box(-0.7, F, 3.2 - (i + 1) * 0.3, 0.7, F + (i + 1) * 0.26, 3.2 - i * 0.3, 'floor');
  for (let i = 0; i < 4; i++) t.box(-0.7, F, -1.7 - (i + 1) * 0.3, 0.7, TOP - (i + 1) * 0.26, -1.7 - i * 0.3, 'floor');
  // Boards along the top, and the firewood stacked on it.
  t.box(-H, TOP, -3.2, -H + 0.08, TOP + 0.45, 3.2, 'planks');
  t.box(H - 0.08, TOP, -3.2, H, TOP + 0.45, 3.2, 'planks');
  t.box(-1.6, TOP, -1.3, -0.5, TOP + 0.75, 0.2, 'wood');
  t.box(0.6, TOP, 0.3, 1.6, TOP + 0.6, 1.5, 'wood');
  porchRails(t, -t.h, -3.2, -1);
  porchRails(t, 3.2, t.h, 1);
  t.post('top', 0, -0.6, 180, TOP);
});

const E = 1.65; // half the engine's width

const engine = plan('engine', 'The engine', 11, (t) => {
  deck(t, E, 'iron', false);
  // The boiler, with a walk along each side of it to the front; the picture draws it round.
  t.box(-0.85, F, -3.9, 0.85, 3.1, 2.9, 'iron', 'hid');
  t.box(-0.32, 3.1, -3.3, 0.32, 4.6, -2.66, 'iron', 'hid'); // the stack
  t.box(-0.35, 3.1, -1.3, 0.35, 3.6, -0.6, 'iron', 'hid'); // the sand dome
  t.box(-0.35, 3.1, 0.9, 0.35, 3.7, 1.6, 'iron', 'hid'); // the steam dome
  t.box(-0.85, F, 2.9, 0.85, 3.2, 3.0, 'iron'); // the fire door's wall
  // The cab: open at the back, a hole to look out of in each side.
  for (const s of [-1, 1]) {
    const xa = s < 0 ? -E : E - 0.1;
    t.box(xa, F, 2.9, xa + 0.1, 3.3, 3.5, 'planks');
    t.box(xa, F, 4.5, xa + 0.1, 3.3, 5.1, 'planks');
    t.box(xa, F, 3.5, xa + 0.1, 2.2, 4.5, 'planks');
    t.box(xa, 3.0, 3.5, xa + 0.1, 3.3, 4.5, 'planks');
    t.rail(xa + (s < 0 ? 0 : 0.04), 5.1, xa + (s < 0 ? 0.06 : 0.1), 5.5);
    t.rail(xa + (s < 0 ? 0 : 0.04), -5.5, xa + (s < 0 ? 0.06 : 0.1), 2.9);
  }
  t.rail(-E, -5.5, E, -5.44);
  t.box(-E - 0.1, 3.3, 2.8, E + 0.1, 3.42, 5.6, 'roof');
  t.lamp(0, F + 0.7, 3.25, 'fire');
  t.post('cab', 0, 4.2, 180);
  t.post('front', 0, -4.7, 180);
});

/** The plans, by the name a level's "houses" asks for. */
export const CARS = { 'car-caboose': caboose, 'car-box': box, 'car-flat': flat, 'car-coach': coach, 'car-express': express, 'car-tender': tender, 'car-engine': engine };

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
