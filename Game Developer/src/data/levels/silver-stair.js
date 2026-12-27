// The town on a cliff in the snow. Robin, 2026-12-27: "Snow seems great!", "I like town on a cliff. Would be cool if you
// enter by going in on a cable cart up the mountain", "Also make the city be part of the mountain too, and have caves going
// in the mountain and connect to different places. I like the big beams under the houses making it look fragile yet
// well built.", "Would be cool with a cart that goes into the mountain also." The rest is Wade, GD's ("mine"), the steep wall and its sizes Virgil, AD's.
//
// How it lies, x east, z south, heights in metres: the cart starts in a station in thick cloud (2), comes out of it into
// the sunrise (12) and climbs north over the roofs to the wheel house on the rim (58). There is the square with the church
// and the mine's mouth. No stair goes down from it: one goes in by the mine, down through the mountain to the great hall
// where the stamps stand (40.8, with a gallery at 49.4), on foot or in the ore cart: that runs out over the roofs, turns
// back into the rock and comes out of the hall's wall (src/data/rail.js). And from there by tunnels out onto the three streets under the
// square: A (49.4), B (40.8), C (32.2). Stairs along the wall join A, B and C as well, so there are always two ways. Each
// street is a ledge in the rock with the houses' backs to it, and planks on beams out over the roofs below. Behind C lies
// the den of the trapper, and his lodge stands before it.
//
// The way a level is written is at the top of bitter-wells.js; the lifts and pulls: src/sim/lifts.js; the slide and the
// traps: src/sim/snow.js; the caves: src/data/land.js; the houses: src/data/cliff.js.

import { CART, ROPE, TOP } from '../cliff.js';
import { railWay } from '../rail.js';

const T = 58; // the square's height
const DECK = T + 0.06; // the wheel house's boards
const CLOUD = 12.4; // the cloud's top
const FOOT = 2; // the lower station
const LOWER = 121.2; // where that stands
const END = TOP.deck + 0.05 + CART.l; // how far south of the wheel house's middle the cart stops
const way = (x) => [
  [x, FOOT + 0.02, LOWER - 6.4 - 0.05 - CART.l],
  [x, CLOUD, 91],
  [x, 34.9, 52],
  [x, 57.4, 13],
  [x, DECK, END],
];
/** The towers the cable runs over: how far south, how high the rope is there. */
const towers = way(0).slice(1, -1).map(([, y, z]) => ({ z, y: y + ROPE.high, foot: z > 80 ? -30 : z > 30 ? 0 : 49.4 }));

// The cart: planks and iron, a gate at the end he gets out by.
const S = 0.09;
const cart = (end) => [
  [-CART.w, -0.16, -CART.l, CART.w, 0, CART.l, 'planks'],
  [-CART.w, 0, -CART.l, -CART.w + S, CART.side, CART.l, 'planks'],
  [CART.w - S, 0, -CART.l, CART.w, CART.side, CART.l, 'planks'],
  [-CART.w, 0, CART.l - S, CART.w, CART.side, CART.l, 'planks', end === 's' ? 'gate' : undefined],
  [-CART.w, 0, -CART.l, CART.w, CART.side, -CART.l + S, 'planks', end === 's' ? undefined : 'gate'],
  // Nobody climbs out on the way.
  [-CART.w, CART.side, -CART.l, -CART.w + S, 3.2, CART.l, 'edge', 'air'],
  [CART.w - S, CART.side, -CART.l, CART.w, 3.2, CART.l, 'edge', 'air'],
  [-CART.w, CART.side, CART.l - S, CART.w, 3.2, CART.l, 'edge', end === 's' ? 'gate' : 'air'],
  [-CART.w, CART.side, -CART.l, CART.w, 3.2, -CART.l + S, 'edge', end === 's' ? 'air' : 'gate'],
  // A box to duck behind.
  [0.35, 0, -CART.l + S, CART.w - S, 0.72, -CART.l + 0.75, 'wood'],
];

// ---- The streets: how high, where the rock's face is, where the ledge ends, how far the planks go out.
const A = { y: 49.4, z0: 2, z1: 10.2, out: 14.9 };
const B = { y: 40.8, z0: 10.2, z1: 18.4, out: 23.1 };
const C = { y: 32.2, z0: 18.4, z1: 26.6, out: 34 };
const W = 31; // half the town's width
const TOPDECK = 6; // the square's own planks, out over the houses of A

const houses = [
  { id: 'station', plan: 'cliff-lower', at: [0, LOWER], front: 's', y: FOOT },
  { id: 'wheel', plan: 'cliff-wheelhouse', at: [0, 0], front: 's', y: DECK },
  { id: 'church', plan: 'cliff-church', at: [-21, -14.6], front: 's', y: T },
  { id: 'bunks', plan: 'cliff-bunks', at: [23, -18.8], front: 's', y: T },
  { id: 'stamps', plan: 'cliff-stamps', at: [1.6, -11.4], front: 's', y: B.y },
  // The back doors of three of them lead into the mountain.
  { id: 'a1', plan: 'cliff-cottage', at: [-15.25, 6], front: 's', y: A.y },
  { id: 'store', plan: 'cliff-store', at: [-5.4, 6.4], front: 's', y: A.y },
  { id: 'school', plan: 'cliff-school', at: [8.6, 6.4], front: 's', y: A.y },
  { id: 'a4', plan: 'cliff-green', at: [25.4, 6], front: 's', y: A.y },
  { id: 'b1', plan: 'cliff-green', at: [-21.4, 14.2], front: 's', y: B.y },
  { id: 'bakery', plan: 'cliff-bakery', at: [-8.6, 14.8], front: 's', y: B.y },
  { id: 'b3', plan: 'cliff-long', at: [5.95, 14.8], front: 's', y: B.y },
  { id: 'b4', plan: 'cliff-bunks', at: [17.7, 14.2], front: 's', y: B.y },
  { id: 'lodge', plan: 'cliff-lodge', at: [-10.4, 24.2], front: 's', y: C.y },
  { id: 'c2', plan: 'cliff-cottage', at: [2.6, 22.4], front: 's', y: C.y },
  { id: 'c3', plan: 'cliff-bunks', at: [13.4, 22.4], front: 's', y: C.y },
  { id: 'c4', plan: 'cliff-green', at: [25.2, 22.4], front: 's', y: C.y },
];

// ---- Inside the mountain.
const HALL = [-15, -22, 15, -4];
// The pit in the middle of the square, railed off: one looks down into the hall, and the day and the snow fall in (Virgil, AD).
const PIT = [-4.2, -17, 4.2, -12.2];
const run = (rect, y, top, more = {}) => ({ rect, y, top, ...more });
const caves = [
  // From the mine's mouth in the square down the timbered stair to the hall's gallery.
  run([13.4, -31, 16.6, -24], T, T + 2.9, { wood: true }),
  run([9.6, -31, 13.4, -28.4], T - 3.3, T + 2.6),
  run([5.8, -31, 9.6, -28.4], T - 6.4, T - 0.4),
  run([2.4, -31, 5.8, -28.4], A.y, T - 3.0),
  run([-0.8, -31, 2.4, -22], A.y, A.y + 2.9, { wood: true }),
  run(HALL, B.y, T - 3.6, { hall: true }),
  run(PIT, T - 3.8, T),
  // To A: behind the first cottage, and from the ledge over the frozen fall.
  run([-14.6, -4, -12, A.z0], A.y, A.y + 2.6, { wood: true }),
  run([15, -16.4, 20, -10.8], A.y, A.y + 3.2),
  run([17, -10.8, 19.4, A.z0], A.y, A.y + 2.6, { wood: true }),
  // To B: behind the long house.
  run([8, -4, 10.6, B.z0], B.y, B.y + 2.7, { wood: true }),
  // To C: down a second stair, past the den, and out on the street or in at the lodge's kitchen.
  run([-20.2, -9.4, -15, -6.4], B.y, B.y + 2.8, { wood: true }),
  run([-20.2, -6.4, -17.4, -2.6], B.y - 3.2, B.y + 2.6),
  run([-20.2, -2.6, -17.4, 1.2], B.y - 6.2, B.y - 0.6),
  run([-20.2, 1.2, -17.4, 5.2], C.y, B.y - 3.4),
  run([-20.2, 5.2, -17.4, C.z0], C.y, C.y + 2.7, { wood: true }),
  run([-17.4, 7.2, -4.4, 14], C.y, C.y + 3.9, { hall: true }),
  run([-7.4, 14, -5, C.z0], C.y, C.y + 2.6, { wood: true }),
];

// ---- The ore cart's track: from the square out over the roofs of all three streets and on over the cloud, a wide bend back (so
// that he sees the whole town from its side: Virgil, AD, 2026-12-27), into the rock, round under the square and out of the
// hall's east wall, down to its floor. The way is that of the cart's floor, RAIL over the rails.
const RAIL = 0.42;
const EAST = A.y + 2.5; // the rock east of A, low enough for the track to pass over
const track = railWay([24, 0.6], 180, [['on', 24], ['left', 8, 180], ['on', 38.6], ['left', 6, 180], ['on', 2.2], ['right', 6, 90], ['on', 30.6]], [[0, T + 0.5], [5.5, T + 0.5], [71.7, 53.5], [141, B.y + 0.5], [150, B.y + 0.5]]);
const onTrack = (k) => {
  const i = Math.max(0, Math.min(track.way.length - 2, Math.floor((k / track.length) * (track.way.length - 1))));
  const [a, b] = [track.way[i], track.way[i + 1]];
  return { x: a[0], y: a[1], z: a[2], yaw: Math.atan2(a[0] - b[0], a[2] - b[2]) };
};
for (let k = 73.3; k < 125.4; k += 1.6) {
  const p = onTrack(k);
  const rect = [Math.floor(p.x - 1.6), Math.floor(p.z - 1.6), Math.ceil(p.x + 1.6), Math.min(2, Math.ceil(p.z + 1.6))];
  const under = rect[0] < 19.4 && rect[2] > 17 && rect[3] > -10.8; // the way to A lies over it here
  caves.push(run(rect, Math.floor((p.y - 1.2) * 2) / 2, Math.min(under ? A.y - 0.5 : Infinity, Math.ceil((p.y + 3.1) * 2) / 2)));
}
/** What the track stands on: [metres along], each a frame of two legs down to what is under it. */
const under = (x, z) => {
  if (z < A.z0) return x < 15 ? B.y : T;
  if (x < W) return z < A.out ? A.y : z < B.out ? B.y : z < C.out ? C.y : -30;
  return z < A.z1 ? EAST : z < B.z1 ? B.y + 4 : z < C.z1 ? C.y + 3 : -30;
};
const bents = [11.4, 13.7, 19, 22, 27.5, 31, 34.5, 38, 41.5, 45, 48.4, 51.7, 54.8, 58.2, 61.2, 64.7, 68.2, 126.4, 128.8, 132.8, 135.8, 138.8].map((k) => {
  const p = onTrack(k);
  const foot = under(p.x, p.z);
  return { ...p, y: p.y - RAIL - 0.33, foot, spread: foot < 0 ? 3 : 0.5 };
});

/** Where a cave opens in the face of the rock. */
const mouth = (x0, x1, z, y, top) => ({ rect: [x0, z - 0.6, x1, z + 0.6], y0: y, y1: top });

const land = {
  low: -8, // who comes lower has fallen into the valley
  deep: -70,
  flats: [
    { rect: [-9, 111.4, 9, 134], y: FOOT }, // the lower station, on a shoulder of the mountain
    { rect: [-32, -24, 32, A.z0], y: T }, // the square
    ...[A, B, C].map((s) => ({ rect: [-W, s.z0, W, s.z1], y: s.y })),
  ],
  rock: [
    { rect: [-46, -62, 46, -24], top: T + 22 },
    { rect: [-46, -24, -32, 2], top: T + 11 },
    { rect: [32, -24, 46, 2], top: T + 9 },
    // The mountain goes on, steep, on both sides of the town.
    ...[-1, 1].flatMap((d) => [A, B, C].map((s, i) => ({ rect: d < 0 ? [-46, s.z0, -W, s.z1] : [W, s.z0, 46, s.z1], top: d > 0 && !i ? EAST : s.y + 5 - i }))),
  ],
  sheer: [{ rect: [-46, -62, 46, C.z1], margin: 0 }, { rect: [-9, 111.4, 9, 134], margin: 0.4 }],
  caves,
  cuts: [PIT],
  mouths: [
    mouth(13.4, 16.6, -24, T, T + 2.9),
    { ...mouth(38, 42, A.z0, 52, 57), track: true },
    { rect: PIT, y0: T - 0.05, y1: T + 1, up: true },
    mouth(-14.6, -12, A.z0, A.y, A.y + 2.6),
    mouth(17, 19.4, A.z0, A.y, A.y + 2.6),
    mouth(8, 10.6, B.z0, B.y, B.y + 2.7),
    mouth(-20.2, -17.4, C.z0, C.y, C.y + 2.7),
    mouth(-7.4, -5, C.z0, C.y, C.y + 2.6),
  ],
  // What stands on beams, for the picture: [west, north, east, south], its height, where the rock's face under it is.
  decks: [
    { rect: [-W, A.z0, -6.3, TOPDECK], y: T, back: A.z0, low: A.y },
    { rect: [6.3, A.z0, W, TOPDECK], y: T, back: A.z0, low: A.y },
    { rect: [-W, A.z1, W, A.out], y: A.y, back: A.z1, low: B.y },
    { rect: [-W, B.z1, W, B.out], y: B.y, back: B.z1, low: C.y },
    { rect: [-W, C.z1, W, C.out], y: C.y, back: C.z1, low: -30, tall: true },
  ],
};

/** Banks of shovelled snow: [x, z, wide, deep, height of the ground]. */
const BANKS = [
  [-11.6, -2.8, 4.2, 1.1, T], [10.8, -11.2, 1.5, 3.4, T], [18.4, -5.2, 4.4, 1.2, T], [-13.4, -20.6, 1.3, 3.6, T], [27.5, -9.6, 3.6, 1.3, T], [-27, -3.6, 4.6, 1.2, T],
  [-19.6, 9.4, 1.2, 2.2, A.y], [4, 13.6, 2.6, 1.1, A.y], [27.6, 10.4, 1.4, 2.4, A.y],
  [-24, 18.8, 3, 1.2, B.y], [2.6, 21.9, 2.8, 1, B.y], [20.6, 21.8, 2.6, 1, B.y],
  [-24.6, 31.6, 3.4, 1.3, C.y], [2.2, 29.6, 1.3, 3, C.y], [26, 28.2, 3.6, 1.3, C.y], [16.6, 32.4, 3.2, 1.2, C.y],
];

land.tunnels = caves.filter((c) => c.wood).map((c) => ({ rect: c.rect, y0: c.y, y1: c.top })); // for the picture: where the timbers go

const box = (x0, z0, x1, z1, y0, y1, mat, how) => ({ at: [(x0 + x1) / 2, (z0 + z1) / 2], size: [x1 - x0, y1 - y0, z1 - z0], y: y0, mat, ...(how ? { how } : {}) });
const deck = (x0, z0, x1, z1, y) => box(x0, z0, x1, z1, y - 0.25, y, 'planks');
const rail = (x0, z0, x1, z1, y, h = 1.05) => box(x0, z0, x1, z1, y, y + h, 'wood', 'rail');
const air = (x0, z0, x1, z1, y, h = 3) => box(x0, z0, x1, z1, y, y + h, 'edge', 'air');
/** An open stair of planks along the wall: from (x0, high) to (x1, low), its middle line at `z`. */
function flight(x0, x1, z, high, low, wide = 1.7) {
  const out = [];
  const n = Math.ceil((high - low) / 0.26);
  const d = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const [a, b] = [x0 + d * i, x0 + d * (i + 1)];
    const y = high - ((high - low) * (i + 1)) / n;
    out.push(box(Math.min(a, b), z - wide / 2, Math.max(a, b), z + wide / 2, Math.max(low, y - 0.3), y, 'planks'));
    for (const s of i % 2 ? [] : [-1, 1]) out.push(rail(Math.min(a, b + d), z + s * (wide / 2) - 0.05, Math.max(a, b + d), z + s * (wide / 2) + 0.05, y - (high - low) / n, 1.2));
  }
  return out;
}

const G = A.y; // the gallery round the hall
const boxes = [
  ...towers.map((t) => ({ at: [0, t.z], size: [1.2, t.y + 0.9 - t.foot, 1.2], y: t.foot, mat: 'darkWood', how: 'hid' })),
  // The lookout's stand on the middle one.
  { at: [0, towers[1].z], size: [2.1, 0.12, 2.1], y: towers[1].y + 0.9, mat: 'planks' },
  ...[-1, 1].map((s) => rail(s - 0.05, towers[1].z - 1.05, s + 0.05, towers[1].z + 1.05, towers[1].y + 1.02, 0.9)),
  // The lower station: nobody walks off its shoulder in the cloud.
  air(-9, 111.4, 9, 111.6, FOOT), air(-9, 111.4, -8.8, 134, FOOT), air(8.8, 111.4, 9, 134, FOOT), air(-9, 133.6, 9, 133.8, FOOT),

  // The square's planks. Whoever climbs the rail drops onto the roofs of A: that is allowed.
  deck(-W, A.z0, -6.3, TOPDECK, T), deck(6.3, A.z0, W, TOPDECK, T),
  rail(-W, TOPDECK - 0.1, -6.3, TOPDECK, T), rail(6.3, TOPDECK - 0.1, 22.9, TOPDECK, T), rail(25.1, TOPDECK - 0.1, W, TOPDECK, T),
  rail(-6.4, A.z0, -6.3, TOPDECK, T), rail(6.3, A.z0, 6.4, TOPDECK, T),
  air(-W, A.z0, -W + 0.2, TOPDECK, T), air(W - 0.2, A.z0, W, TOPDECK, T),
  // Round the pit.
  rail(PIT[0] - 0.3, PIT[1] - 0.3, PIT[2] + 0.3, PIT[1] - 0.2, T), rail(PIT[0] - 0.3, PIT[3] + 0.2, PIT[2] + 0.3, PIT[3] + 0.3, T),
  rail(PIT[0] - 0.3, PIT[1] - 0.2, PIT[0] - 0.2, PIT[3] + 0.2, T), rail(PIT[2] + 0.2, PIT[1] - 0.2, PIT[2] + 0.3, PIT[3] + 0.2, T),
  // The ore cart's track: its planks, a step at a time, and its legs.
  ...track.way.filter((_, i) => i % 2 === 0).map(([x, y, z]) => box(x - 0.75, z - 0.75, x + 0.75, z + 0.75, y - RAIL - 0.33, y - RAIL - 0.08, 'planks', 'hid')),
  ...bents.flatMap((b) => [-1, 1].map((s) => {
    const [x, z] = [b.x + s * 0.8 * Math.cos(b.yaw), b.z - s * 0.8 * Math.sin(b.yaw)];
    return box(x - 0.16, z - 0.16, x + 0.16, z + 0.16, b.foot, b.y, 'darkWood', 'hid');
  })),
  box(-11.2, -6.9, -10.8, -4.7, B.y, B.y + 0.8, 'darkWood'), // the timber it stops before
  // The streets' planks and their rails; at the lowest there is nothing under it but cloud, and nobody climbs that one.
  deck(-W, A.z1, W, A.out, A.y), deck(-W, B.z1, W, B.out, B.y), deck(-W, C.z1, W, C.out, C.y),
  rail(-W, A.out - 0.1, 18.2, A.out, A.y), rail(20, A.out - 0.1, W, A.out, A.y),
  rail(-W, B.out - 0.1, -20, B.out, B.y), rail(-18.2, B.out - 0.1, W, B.out, B.y),
  rail(-W, C.out - 0.1, W, C.out, C.y), air(-W, C.out - 0.1, W, C.out, C.y),
  ...[A, B, C].flatMap((s) => [-1, 1].flatMap((d) => [air(d < 0 ? -W : W - 0.2, s.z0, d < 0 ? -W + 0.2 : W, s.out, s.y), rail(d < 0 ? -W : W - 0.1, s.z1, d < 0 ? -W + 0.1 : W, s.out, s.y)])),
  // The stairs along the wall: A to B in the east, B to C in the west, each from a landing outside the rail.
  deck(18.2, A.out, 20, A.out + 1.8, A.y), rail(18.1, A.out, 18.2, A.out + 1.8, A.y), rail(18.2, A.out + 1.7, 20, A.out + 1.8, A.y),
  ...flight(20, 30, A.out + 0.9, A.y, B.y),
  deck(-20, B.out, -18.2, B.out + 1.8, B.y), rail(-18.2, B.out, -18.1, B.out + 1.8, B.y), rail(-20, B.out + 1.7, -18.2, B.out + 1.8, B.y),
  ...flight(-20, -30, B.out + 0.9, B.y, C.y),

  // Inside. The mine's stair down to the gallery, the gallery on its posts, the stair to the hall's floor.
  ...flight(13.4, 2.6, -29.7, T, G, 2.2),
  deck(HALL[0], HALL[1], 2.6, -19.5, G), deck(HALL[0], -19.5, -12, HALL[3], G),
  rail(-12, -19.5, 2.6, -19.4, G), rail(-12.1, -19.4, -12, HALL[3], G),
  ...flight(2.6, 13.4, -20.7, G, B.y, 2),
  ...[[-12.2, -19.7], [-7.4, -19.7], [-2.6, -19.7], [2.3, -19.7], [-12.2, -13.6], [-12.2, -8.2]].map(([x, z]) => box(x - 0.16, z - 0.16, x + 0.16, z + 0.16, B.y, G - 0.25, 'darkWood')),
  // At the ledge over the fall a rail, open where the ice comes up.
  rail(15, -16.4, 15.1, -15, G), rail(15, -12.2, 15.1, -10.8, G),
  // The second stair, to C.
  box(-20.2, -6.5, -17.4, -6.4, B.y - 3.2, B.y, 'stone', 'hid'),
  ...[...Array(33)].map((_, i) => box(-20.2, -6.4 + i * 0.345, -17.4, -6.4 + (i + 1) * 0.345, B.y - (i + 1) * 0.2606 - 0.5, B.y - (i + 1) * 0.2606, 'planks')),

  // Banks of shovelled snow, to stand behind.
  ...BANKS.map(([x, z, w, d, y]) => ({ at: [x, z], size: [w, 1.05, d], y, mat: 'snow', how: 'hid' })),
];

export default {
  id: 'silver-stair',
  name: 'Silver Stair',
  brief: 'A silver town hangs on a cliff over the clouds, and Abel Marten has had it since the first snow. The cable still runs. Take the cart up, and mind where you put your feet.',
  sky: 'alpine',
  rails: { ore: { under: RAIL, bents } },
  // `falls`: ice to look at, `pit`: where the day comes down into the hall.
  snow: { falls: [{ x: -6.4, z: -22, y0: B.y, y1: T - 3.7, nx: 0, nz: -1, w: 3.4 }], pit: { rect: PIT, y0: B.y, y1: T }, cloud: CLOUD, thick: 0.085, ropes: [ROPE.west, ROPE.east], high: ROPE.high, towers, banks: BANKS, wheels: [{ x: 0, y: DECK + ROPE.high, z: TOP.wheel, r: ROPE.wheel }, { x: 0, y: FOOT + ROPE.high, z: LOWER + 1.4, r: ROPE.wheel }] },
  seed: 1886,
  par: 720,
  sounds: ['wave-11-snow'], // this level's own set of sound: fetched when it starts, not with the first load
  bounds: [-46, -62, 46, 134],
  spawn: { at: [ROPE.west, way(0)[0][2] + 0.6], y: FOOT + 0.02, yaw: 0, then: [ROPE.west, 1.4, DECK] },
  front: { at: [ROPE.west, 60], y: 32, yaw: 0, pitch: 12 },
  goal: { type: 'boss', enemy: 'marten', said: 'Shoots once, then has to load. When the snow flies he is somewhere else, and there is a trap where he stood.' },
  land,
  houses,
  lifts: [
    { id: 'cart', look: 'cart', way: way(ROPE.west), speed: 2.8, fast: 6, wait: 2.2, sag: 1.1, boxes: cart('n') },
    { id: 'other', look: 'cart', way: way(ROPE.east), sag: 1.1, twin: 'cart', boxes: cart('s') },
    { id: 'ore', look: 'ore', rail: true, way: track.way, speed: 2.4, fast: 9, boxes: [
      [-0.62, -0.2, -0.95, 0.62, 0, 0.95, 'iron'],
      [-0.65, 0, -0.95, -0.57, 0.62, 0.95, 'iron'],
      [0.57, 0, -0.95, 0.65, 0.62, 0.95, 'iron'],
      [-0.65, 0, 0.87, 0.65, 0.62, 0.95, 'iron'],
      [-0.65, 0, -0.95, 0.65, 0.62, -0.87, 'iron', 'gate'],
    ] },
  ],
  pulls: [
    { id: 'brake', on: 'cart', at: [-0.95, -1.35], y: 1.05, text: 'Let off the brake', fast: 'cart' },
    { id: 'ride', on: 'ore', at: [0, 0], y: 0.5, text: 'Get in the ore cart', seat: 'ore' },
    { id: 'bell', in: 'church', at: [0.9, 6.0], y: 1.5, text: 'Ring the bell', slide: 'square', sound: 'bell', again: true },
  ],
  slides: [{ id: 'square', x: [6.6, 31], way: [[-24, TOPDECK, T], [TOPDECK, A.out, A.y], [A.out, B.out, B.y], [B.out, C.out, C.y]], text: 'The snow is coming down! Get under a roof.' }],
  traps: [
    { at: [12, -7.5], y: T }, { at: [-9.5, -13], y: T },
    { at: [-1.6, 12.8], y: A.y }, { at: [-24, 12], y: A.y },
    { at: [-14.6, 20.6], y: B.y }, { at: [24, 20.4], y: B.y },
    { at: [7.8, 30.4], y: C.y }, { at: [-23, 30.6], y: C.y }, { at: [19.6, 28.6], y: C.y }, { at: [-18.8, 10.4], y: C.y },
  ],
  ice: [{ at: [15, -13.6], y0: B.y, y1: A.y, face: 'e', wide: 2.6 }],
  boxes,
  props: [
    // The square.
    { kind: 'wagon', at: [-13.5, -8.8], y: T, rot: 24 },
    { kind: 'cart', at: [11.6, -15.2], y: T, rot: 62 },
    { kind: 'well', at: [-8.8, -18.6], y: T },
    { kind: 'lamppost', at: [-6.4, -11.4], y: T }, { kind: 'lamppost', at: [8.8, -3.4], y: T }, { kind: 'lamppost', at: [-28.4, -10], y: T },
    { kind: 'crate', at: [8.6, -22.4], y: T }, { kind: 'crate', at: [9.6, -22.6], y: T }, { kind: 'crate', at: [9.0, -22.5], y: T + 0.9 },
    { kind: 'barrel', at: [-14.6, -6.2], y: T }, { kind: 'barrel', at: [27.9, -13.4], y: T },
    { kind: 'hay', at: [-29.4, -20.6], y: T, rot: 12 }, { kind: 'hitch', at: [-10.6, -9.6], y: T, rot: 90 },
    { kind: 'rock', at: [-2.6, -20.6], y: T, size: [2.6, 1.5, 2] }, { kind: 'rock', at: [29.2, -3.4], y: T, size: [2.2, 1.6, 2.4] },
    { kind: 'campfire', at: [18.6, -10.2], y: T },
    { kind: 'crate', at: [3.0, LOWER + 6.8], y: FOOT }, { kind: 'lamppost', at: [-3.4, LOWER + 8], y: FOOT },
    // In the mountain: a lamp at every turn, the hall's fire, what the miners left.
    ...[[16.2, -30.6, T], [2.0, -30.6, G], [-0.4, -23, G], [-14.6, -21.4, G], [-14.6, -5, G], [-19.8, -9, B.y], [-17.8, 6, C.y], [-19.8, 17, C.y], [10.2, 4, B.y], [19.6, -11.4, G], [17.4, -2, G], [-7, 16.8, C.y]].map(([x, z, y]) => ({ kind: 'lantern', at: [x, z], y: y + 1.9 })),
    // Lamps along the ore cart's track, on the outer side of the bend.
    ...[77, 87, 97, 107, 117].map((k) => onTrack(k)).map((p) => ({ kind: 'lantern', at: [p.x + 1.35 * Math.cos(p.yaw), p.z - 1.35 * Math.sin(p.yaw)], y: p.y + 1.5 })),
    { kind: 'campfire', at: [-7.4, -9.6], y: B.y }, { kind: 'lamppost', at: [7, -9], y: B.y }, { kind: 'lamppost', at: [12, -17.4], y: B.y }, { kind: 'lamppost', at: [-9.6, -16.8], y: B.y },
    { kind: 'cart', at: [-4.6, -16.6], y: B.y, rot: 80 }, { kind: 'crate', at: [12.2, -9.4], y: B.y }, { kind: 'crate', at: [13.2, -9.6], y: B.y }, { kind: 'crate', at: [12.6, -9.5], y: B.y + 0.9 },
    { kind: 'barrel', at: [-14.2, -5.4], y: B.y }, { kind: 'barrel', at: [-13.4, -5.0], y: B.y }, { kind: 'rock', at: [-9.8, -12.8], y: B.y, size: [2.4, 1.3, 1.6] }, { kind: 'rock', at: [8.6, -13.2], y: B.y, size: [1.8, 1.4, 2.2] },
    { kind: 'campfire', at: [-11, 10.6], y: C.y }, { kind: 'bedroll', at: [-13.4, 9], y: C.y, rot: 70 }, { kind: 'crate', at: [-5.2, 8], y: C.y }, { kind: 'barrel', at: [-14.6, 13.2], y: C.y }, { kind: 'crate', at: [-15.6, 13.2], y: C.y },
    // The streets.
    { kind: 'barrel', at: [-10.8, 11], y: A.y }, { kind: 'crate', at: [1.4, 9.4], y: A.y }, { kind: 'crate', at: [2.4, 9.2], y: A.y }, { kind: 'cart', at: [14.6, 11.4], y: A.y, rot: 8 }, { kind: 'barrel', at: [21.2, 10], y: A.y }, { kind: 'barrel', at: [-22.4, 6], y: A.y }, { kind: 'hay', at: [-26, 5], y: A.y, rot: 20 },
    ...[[-20.4, 14.3], [-1.4, 14.3], [16.4, 14.3]].map(([x, z]) => ({ kind: 'lamppost', at: [x, z], y: A.y })),
    { kind: 'cart', at: [-16.4, 19.6], y: B.y, rot: 96 }, { kind: 'crate', at: [-3.4, 18.2], y: B.y }, { kind: 'crate', at: [-3.2, 17.2], y: B.y }, { kind: 'barrel', at: [11.6, 18.8], y: B.y }, { kind: 'crate', at: [24.4, 18.7], y: B.y }, { kind: 'barrel', at: [-27, 15], y: B.y },
    ...[[-25, 22.4], [-3.6, 22.4], [13, 22.4], [27, 22.4]].map(([x, z]) => ({ kind: 'lamppost', at: [x, z], y: B.y })),
    { kind: 'wagon', at: [7.4, 28.4], y: C.y, rot: 4 }, { kind: 'crate', at: [-1.6, 27.4], y: C.y }, { kind: 'crate', at: [-1.4, 28.6], y: C.y }, { kind: 'barrel', at: [20, 26.4], y: C.y }, { kind: 'cart', at: [21.6, 30.2], y: C.y, rot: 80 }, { kind: 'barrel', at: [-23.6, 27], y: C.y }, { kind: 'hay', at: [-27.6, 21], y: C.y, rot: 70 },
    ...[[-21.6, 33.2], [0, 33.2], [12, 33.2], [27, 33.2]].map(([x, z]) => ({ kind: 'lamppost', at: [x, z], y: C.y })),
  ],

  enemies: [
    // The ride.
    { id: 'lookout', type: 'rifleman', at: [0, towers[1].z], y: towers[1].y + 1.02, face: 180, hold: true },
    { id: 'down1', type: 'gunman', on: 'other', at: [-0.5, 0.7], face: 180 },
    { id: 'down2', type: 'shotgunner', on: 'other', at: [0.5, 0.2], face: 180 },
    // The square.
    { id: 'wheel1', type: 'gunman', post: 'wheel/dock', face: 180, hold: true },
    { id: 'square1', type: 'gunman', at: [-7.2, -7], y: T, face: 90, patrol: [[-16, -4, T]] },
    { id: 'square2', type: 'shotgunner', at: [13.6, -4.2], y: T, face: 90, patrol: [[24, -5, T]] },
    { id: 'square3', type: 'gunman', at: [19.8, -11.6], y: T, face: 180 },
    { id: 'tower', type: 'rifleman', post: 'church/bell', hold: true },
    { id: 'bunk', type: 'gunman', post: 'bunks/table' },
    // The mountain.
    { id: 'gallery', type: 'rifleman', at: [-13.4, -12], y: G, face: 90, hold: true },
    { id: 'hall1', type: 'gunman', at: [-5.6, -8.2], y: B.y, face: 0 },
    { id: 'hall2', type: 'shotgunner', at: [6.4, -16.6], y: B.y, face: 0, patrol: [[-6, -14.6, B.y]] },
    // A.
    { id: 'a1', type: 'gunman', at: [-9.4, 12.6], y: A.y, face: 270, patrol: [[-24, 12.8, A.y]] },
    { id: 'a2', type: 'shotgunner', post: 'store/stove' },
    { id: 'a3', type: 'rifleman', at: [22.4, 12.4], y: A.y, face: 90 },
    // B.
    { id: 'b1', type: 'gunman', at: [-12, 20.8], y: B.y, face: 90 },
    { id: 'b2', type: 'gunman', at: [9.8, 20.8], y: B.y, face: 270, patrol: [[1, 20.6, B.y]] },
    { id: 'b3', type: 'shotgunner', post: 'b4/table' },
    { id: 'b4', type: 'rifleman', at: [28, 21], y: B.y, face: 90 },
    // C, and the trapper's own.
    { id: 'c1', type: 'shotgunner', at: [-17.8, 29.6], y: C.y, face: 90 },
    { id: 'c2', type: 'gunman', at: [13.6, 30.4], y: C.y, face: 90, patrol: [[24.6, 30.8, C.y]] },
    { id: 'c3', type: 'gunman', post: 'lodge/bar' },
    { id: 'den', type: 'gunman', at: [-14.8, 9.4], y: C.y, face: 90 },
    { id: 'marten', type: 'boss', name: 'Abel Marten', bounty: 250, at: [-7.4, 11], y: C.y, face: 90, fight: { kind: 'snow', posts: [
      { at: [-25.6, 29.8], y: C.y, face: 270 }, { at: [4.2, 31.6], y: C.y, face: 90 }, { at: [28.4, 29.4], y: C.y, face: 90 }, { at: [16.4, 28.4], y: C.y, face: 90 }, { at: [-8.4, 9.2], y: C.y, face: 90 }, { at: [-14, 32], y: C.y, face: 270 }] } },
  ],
  pickups: [
    { kind: 'weapon-axe', in: 'bunks', at: [3.6, 2.4] },
    { kind: 'ammo-revolver', at: [2.8, LOWER + 1.4], y: FOOT + 0.02 },
    { kind: 'ammo-revolver', at: [3.8, -6.4], y: DECK },
    { kind: 'tonic', at: [-3.4, 1.2], y: DECK },
    { kind: 'canteen', at: [-29.6, -18], y: T },
    { kind: 'ammo-shotgun', post: 'church/aisle' },
    { kind: 'tonic', in: 'bunks', at: [-1.2, 0.2] },
    { kind: 'ammo-revolver', at: [0.8, -24], y: G },
    { kind: 'tonic', at: [-13.4, -20.6], y: G },
    { kind: 'ammo-rifle', at: [7.8, -11], y: B.y },
    { kind: 'ammo-dynamite', at: [13.4, -19], y: B.y },
    { kind: 'ammo-revolver', post: 'store/shelf' },
    { kind: 'canteen', at: [16, 9.6], y: A.y },
    { kind: 'tonic', at: [-25.4, 9], y: A.y },
    { kind: 'ammo-shotgun', at: [29, 14], y: B.y },
    { kind: 'ammo-revolver', at: [-14.4, 17.6], y: B.y },
    { kind: 'tonic', at: [0.2, 17.6], y: B.y },
    { kind: 'ammo-longrifle', at: [-29, 25.4], y: C.y },
    { kind: 'ammo-revolver', at: [-0.8, 24], y: C.y },
    { kind: 'tonic', at: [19.6, 24], y: C.y },
    { kind: 'canteen', at: [-16.4, 8.4], y: C.y },
  ],
  stars: [
    { post: 'church/altar', where: 'In the church' },
    { at: [18.6, -15.2], y: G, where: 'Over the frozen fall' },
    { at: [29.6, 25], y: C.y, where: 'At the far end of the lowest street' },
  ],
  secrets: [{ id: 'fall', at: [17.6, -13.6], size: [4.6, 5], y: G, name: 'The ledge over the frozen fall' }],
  scatter: {},
};
