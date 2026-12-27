// The silver town on a cliff in the snow, as plans in the form of the houses with rooms (src/data/houses.js). Robin,
// 2026-12-27: "I like town on a cliff. Would be cool if you enter by going in on a cable cart up the mountain". What stands
// in the town, every size and every plan is Wade, GD's ("mine"); how it all looks stands in until Virgil, AD's.
//
// The two stations of the cable, the store, the stamps in the hall inside the mountain, the
// bunkhouse at the mine. The church and the trapper's lodge are built to two of the lake village's plans.

import { plan, door, arch, pane, bed, lantern, laid } from './grand.js';
import { LAKE } from './lake.js';

const FL = 0.2; // a house's floor over its ledge
const WO = 0.28;
const INK = [0.2, 0.2, 0.21];
const TIMBER = [0.62, 0.48, 0.38];
const PALE = [1.3, 1.2, 1.05];
const WARM = [1.9, 1.45, 0.8];
const SOOT = [0.3, 0.3, 0.32];
const STONE = [0.78, 0.82, 0.9];
const PLAIN = { paper: [0.92, 0.86, 0.74], dado: [0.9, 0.76, 0.62] };
const BARE = { paper: [0.8, 0.72, 0.6], dado: null };

/** A steep roof: snow does not lie for ever on it. Along x or z; its ends boarded. */
function steep(t, x0, z0, x1, z1, y, rise, ridge = 'x', over = 0.55) {
  const [a, b, c, d] = [x0 - over, z0 - over, x1 + over, z1 + over];
  t.box(a, y, b, c, y + 0.16, d, 'roof');
  t.p.trim.push({ hip: [a, b, c, d], y0: y + 0.16, y1: y + 0.16 + rise, in: ridge === 'x' ? [0, (d - b) / 2] : [(c - a) / 2, 0], mat: 'roof', sky: 1, end: { mat: 'planks', tint: ['coat', 0.94] } });
  icicles(t, a, b, c, d, y);
}

/** Icicles along the eaves, long and short. */
function icicles(t, x0, z0, x1, z1, y) {
  let k = 0;
  const hang = (x, z) => {
    k += 1;
    const long = 0.14 + 0.34 * Math.abs(Math.sin(k * 2.17)) * Math.abs(Math.cos(k * 0.71));
    t.pole(x, y - long, y + 0.02, z, 0.006, 'cream', [0.8, 1.02, 1.2], 0.03, 1);
  };
  for (let x = x0 + 0.2; x < x1; x += 0.34 + 0.22 * Math.abs(Math.sin(x * 5))) {
    hang(x, z0 + 0.03);
    hang(x, z1 - 0.03);
  }
  for (let z = z0 + 0.3; z < z1; z += 0.42 + 0.2 * Math.abs(Math.sin(z * 7))) {
    hang(x0 + 0.03, z);
    hang(x1 - 0.03, z);
  }
}

function shell(t, x0, z0, x1, z1, y0, y1, holes = {}, wear = null, mat = 'planks') {
  const h = WO / 2;
  const o = { w: WO, mat };
  t.wall('x', z0 + h, x0, x1, y0, y1, holes.n ?? [], { ...o, ...(wear ? { b: wear } : {}) });
  t.wall('x', z1 - h, x0, x1, y0, y1, holes.s ?? [], { ...o, ...(wear ? { a: wear } : {}) });
  t.wall('z', x0 + h, z0 + WO, z1 - WO, y0, y1, holes.w ?? [], { ...o, ...(wear ? { b: wear } : {}) });
  t.wall('z', x1 - h, z0 + WO, z1 - WO, y0, y1, holes.e ?? [], { ...o, ...(wear ? { a: wear } : {}) });
}

function stove(t, x, z, y, top) {
  t.box(x - 0.36, y, z - 0.3, x + 0.36, y + 0.86, z + 0.3, 'iron', null, SOOT);
  t.pole(x, y + 0.86, top + 1.6, z, 0.08, 'iron', SOOT);
  t.trim(x - 0.16, y + 0.3, z + 0.3, x + 0.16, y + 0.56, z + 0.32, 'glow', WARM, 1);
  t.lamp(x, z + 0.55, y + 0.6, 'lamp', true);
}

/** Where the two ropes hang, across a station's middle, and how high the rope runs over a cart's floor. */
export const ROPE = { west: -2.5, east: 2.5, high: 3.5, wheel: 2.5 };
/** The carts: half as wide and half as long, how high their sides are. */
export const CART = { w: 1.3, l: 1.7, side: 1.02 };
/** The upper station: where its deck ends, south of its middle, and where its wheel stands. */
export const TOP = { deck: 2.4, wheel: -3.2, back: -8, front: 6.4 };

/** The station at the top: a boarded hall with the great wheel under its roof, open to the south where the carts come in. */
const wheelhouse = plan('The wheel house', [13, 10, 15], { coat: '#7d4a35', post: [0.5, 0.36, 0.28] }, (t) => {
  const [x0, x1] = [-6, 6];
  const [z0, z1] = [TOP.back, TOP.front];
  const top = 5.4;
  // The deck runs out over the edge; two docks at its end, a rail where no cart stands.
  t.box(x0, -0.35, z0, x1, 0, TOP.deck, 'planks');
  const h = WO / 2;
  t.wall('x', z0 + h, x0, x1, 0, top, [arch(0, 0, 3.4, 3.2), pane(0, -4.1, 1.3, 1.1, 2.5, 1), pane(0, 4.1, 1.3, 1.1, 2.5, 1)], { w: WO, b: BARE });
  t.wall('z', x0 + h, z0 + WO, TOP.deck, 0, top, [door(0, -5.6, { id: 'west', w: 1.2 }), pane(0, -2.6, 1.5, 1.0, 2.4), pane(0, 0.6, 1.5, 1.0, 2.4)], { w: WO, b: BARE });
  t.wall('z', x1 - h, z0 + WO, TOP.deck, 0, top, [door(0, -5.6, { id: 'east', w: 1.2 }), pane(0, -2.6, 1.5, 1.0, 2.4), pane(0, 0.6, 1.5, 1.0, 2.4)], { w: WO, a: BARE });
  // Over the docks: posts from the cliff up and beams that carry the roof out.
  for (const x of [x0 + 0.15, 0, x1 - 0.15]) {
    t.box(x - 0.15, -9, z1 - 0.45, x + 0.15, top, z1 - 0.15, 'darkWood', null, TIMBER);
    t.trim(x - 0.13, top - 0.5, TOP.deck, x + 0.13, top - 0.1, z1, 'darkWood', TIMBER);
  }
  for (const [a, b] of [[x0, x1]]) t.trim(a, -1.9, z1 - 0.42, b, -1.6, z1 - 0.18, 'darkWood', TIMBER);
  // Rails along the deck's end: gaps where the cart comes in to the west rope.
  t.rail(x0 + WO, TOP.deck - 0.08, ROPE.west - CART.w - 0.05, TOP.deck, 0);
  t.rail(ROPE.west + CART.w + 0.05, TOP.deck - 0.08, x1 - WO, TOP.deck, 0);
  // Under the wheel: its engine, a block to stand behind.
  t.box(-1.3, 0, TOP.wheel - 1.2, 1.3, 1.25, TOP.wheel + 1.2, 'iron', null, [0.5, 0.52, 0.55]);
  t.pole(0, 1.25, top, TOP.wheel, 0.16, 'iron', INK);
  t.cross(-1.9, -1.3, 0.7, TOP.wheel, 0.42, 'iron', SOOT);
  t.pole(1.9, 0, top + 1.8, TOP.wheel - 0.6, 0.22, 'iron', SOOT);
  t.box(1.45, 0, TOP.wheel - 1.1, 2.4, 1.5, TOP.wheel, 'iron', null, SOOT);
  t.trim(1.6, 0.4, TOP.wheel, 2.2, 0.8, TOP.wheel + 0.02, 'glow', WARM, 1);
  t.lamp(1.9, TOP.wheel + 0.4, 0.8, 'fire');
  for (const [x, z] of [[-4.9, -6.9], [-3.8, -7.0], [4.7, 0.9]]) t.thing('crate', x, z, 0);
  t.thing('crate', -4.9, -6.9, 0.9);
  t.thing('barrel', 4.8, -7.0, 0);
  t.thing('barrel', 4.0, -7.1, 0);
  t.thing('bench', -4.9, 1.1, 0, { rot: 90 });
  lantern(t, -3.4, 0.6, top - 0.6, 0.5);
  lantern(t, 3.4, 0.6, top - 0.6, 0.5);
  lantern(t, 0, z0 - 0.35, 3.6);
  steep(t, x0, z0, x1, z1, top, 3.4, 'z', 0.7);
  t.room('hall', x0, z0, x1, TOP.deck, 0);
  t.post('engine', 3.4, -4.6, 180, 0);
  t.post('dock', 0, 0.8, 180, 0);
  t.post('door', 0, z0 - 1.4, 180, 0);
});

/** The station at the bottom, in the cloud: a deck, a roof on posts, a lamp. The cart hangs at its north end. */
const lower = plan('The lower station', [11, 6, 13], { coat: '#6d5a48', post: [0.5, 0.36, 0.28] }, (t) => {
  t.box(-5, -0.3, -6.4, 5, 0.02, 5.5, 'planks');
  for (const x of [-4.6, 4.6]) for (const z of [-6, 0, 5.2]) t.box(x - 0.14, 0, z - 0.14, x + 0.14, 4.6, z + 0.14, 'darkWood', null, TIMBER);
  t.wall('x', 5.2, -5, 5, 0, 4.6, [arch(0, -2.4, 1.8, 2.5), pane(0, 2.2, 1.4, 1.0, 2.3, -1)], { w: WO });
  t.rail(-5, -6.4, ROPE.west - CART.w - 0.05, -6.32, 0.02);
  t.rail(ROPE.west + CART.w + 0.05, -6.4, ROPE.east - CART.w - 0.05, -6.32, 0.02);
  t.rail(ROPE.east + CART.w + 0.05, -6.4, 5, -6.32, 0.02);
  t.pole(0, 0, 4.6, 1.4, 0.16, 'iron', INK);
  t.thing('crate', 3.7, 3.9, 0.02);
  t.thing('crate', 3.7, 2.9, 0.02);
  t.thing('barrel', -4.0, 4.2, 0.02);
  t.thing('bench', 3.9, -2.2, 0.02, { rot: 90 });
  lantern(t, -4.0, -5.6, 3.4, 0.3);
  lantern(t, 4.0, -5.6, 3.4, 0.3);
  steep(t, -5, -6.4, 5, 5.4, 4.6, 2.6, 'z');
  t.post('deck', 0, -3, 0, 0.02);
});

/** The store: a counter, shelves to the ceiling, a stove; what a silver town buys. */
const store = plan('The store', [10.4, 8, 7.8], { coat: '#a9b7a6', post: [0.5, 0.42, 0.34] }, (t) => {
  const [x0, x1, z0, z1] = [-4.8, 4.8, -3.4, 3.4];
  const top = FL + 3.1;
  t.box(x0 - 0.1, -0.6, z0 - 0.1, x1 + 0.1, FL - 0.05, z1 + 0.1, 'stone', null, STONE);
  t.box(x0, FL - 0.05, z0, x1, FL, z1, 'floor');
  shell(t, x0, z0, x1, z1, FL, top, { s: [door(FL, 0, { id: 'door', w: 1.3 }), pane(FL, -2.7, 2.0, 0.7, 2.3, -1), pane(FL, 2.7, 2.0, 0.7, 2.3, -1)], e: [door(FL, -2.0, { id: 'back', w: 1.2 })], w: [pane(FL, 1.6, 1.1, 1.0, 2.2)] }, PLAIN);
  t.box(-0.8, 0, z1, 0.8, FL - 0.1, z1 + 0.6, 'stone', null, STONE);
  // The counter along the west, the shelves behind it.
  t.box(-2.6, FL, -2.2, -2.0, FL + 1.0, 1.7, 'darkWood');
  t.trim(-2.68, FL + 1.0, -2.26, -1.92, FL + 1.05, 1.76, 'planks', PALE);
  t.box(x0 + WO, FL, -3.0, x0 + WO + 0.42, FL + 2.5, 2.0, 'darkWood', 'hid');
  for (let i = 0; i < 5; i++) t.trim(x0 + WO, FL + 0.2 + i * 0.52, -3.0, x0 + WO + 0.42, FL + 0.24 + i * 0.52, 2.0, 'darkWood', PALE);
  for (let i = 0; i < 4; i++) for (let k = 0; k < 9; k++) {
    const z = -2.9 + k * 0.54;
    const hue = [[1.05, 0.8, 0.4], [0.4, 0.6, 0.62], [1.0, 0.96, 0.86], [0.62, 0.46, 0.34]][(i * 3 + k) % 4];
    t.trim(x0 + WO + 0.06, FL + 0.24 + i * 0.52, z, x0 + WO + 0.36, FL + 0.48 + i * 0.52 + 0.08 * ((k + i) % 2), z + 0.4, 'cream', hue, 0.4);
  }
  t.trim(x0 + WO + 0.42, FL, -3.0, x0 + WO + 0.44, FL + 0.2, 2.0, 'darkWood', TIMBER);
  stove(t, 2.4, -1.0, FL, top);
  laid(t, 2.4, 1.5, FL, 2);
  for (const [x, z] of [[4.1, 2.6], [0.4, -2.7]]) t.thing('barrel', x, z, FL);
  t.thing('crate', 1.4, -2.6, FL);
  t.thing('bottle', -2.3, -1.6, FL + 1.05);
  t.thing('jug', -2.3, 0.7, FL + 1.05);
  lantern(t, -0.6, -0.6, top - 0.5, 0.35);
  lantern(t, 0.95, z1 + 0.14, FL + 2.1);
  // Out of doors: picks and shovels against the wall, a bench.
  t.thing('bench', 2.7, z1 + 0.4, 0);
  t.trim(-2.0, FL + 2.55, z1, 2.0, FL + 3.05, z1 + 0.08, 'cream', [0.95, 0.9, 0.78]);
  steep(t, x0, z0, x1, z1, top, 3.6, 'x');
  t.room('store', x0, z0, x1, z1, FL);
  t.post('counter', -3.4, -0.6, 270, FL);
  t.post('stove', 0.8, 0.4, 180, FL);
  t.post('door', 0, z1 + 1.6, 180, 0);
  t.post('shelf', 3.4, -1.9, 180, FL);
});

/**
 * The stamps: ten iron feet in a frame of great timbers that broke the ore small, the bin over them, the tables they washed
 * the silver on. No walls: they stand in the great hall inside the mountain.
 */
const stamps = plan('The stamps', [9, 8.6, 7.4], { coat: '#6d5a48', post: [0.46, 0.34, 0.27] }, (t) => {
  const up = 6.6;
  t.box(-3.4, -0.2, -0.9, 3.6, 0.5, 1.5, 'stone', null, STONE);
  t.box(-3.0, 0.5, 0.0, 3.2, 1.3, 1.3, 'darkWood', null, TIMBER);
  for (const x of [-3.0, 0.1, 3.2]) {
    t.box(x - 0.2, 0.5, 0.2, x + 0.2, up, 1.1, 'darkWood', null, TIMBER);
    t.box(x - 0.2, 0, -2.9, x + 0.2, up - 1.4, -2.5, 'darkWood', null, TIMBER);
    t.trim(x - 0.16, up - 1.8, -2.7, x + 0.16, up - 1.4, 0.3, 'darkWood', TIMBER);
  }
  for (const y of [up - 1.9, up - 0.3]) t.trim(-3.3, y, 0.3, 3.5, y + 0.36, 1.0, 'darkWood', TIMBER);
  for (let i = 0; i < 10; i++) {
    const x = -2.65 + i * 0.59 + (i > 4 ? 0.22 : 0);
    const lift = 0.12 + 0.3 * Math.abs(Math.sin(i * 1.9));
    t.pole(x, 1.3 + lift, up - 0.6, 0.65, 0.05, 'iron', INK);
    t.pole(x, 1.3 + lift, 1.95 + lift, 0.65, 0.14, 'iron', [0.45, 0.46, 0.5]);
  }
  t.cross(-3.6, 3.9, up - 1.3, 0.65, 0.11, 'iron', INK);
  t.cross(3.9, 4.2, up - 1.3, 0.65, 1.5, 'darkWood', TIMBER);
  // The bin behind, full of ore.
  t.box(-3.0, up - 3.4, -2.5, 3.2, up - 2.0, -0.2, 'darkWood', 'hid');
  t.trim(-3.0, up - 3.4, -2.5, 3.2, up - 1.8, -2.4, 'planks');
  t.trim(-3.0, up - 3.4, -0.3, 3.2, up - 1.8, -0.2, 'planks');
  t.trim(-3.0, up - 3.4, -2.4, -2.9, up - 1.8, -0.3, 'planks');
  t.trim(3.1, up - 3.4, -2.4, 3.2, up - 1.8, -0.3, 'planks');
  t.trim(-2.9, up - 2.0, -2.4, 3.1, up - 1.94, -0.3, 'stone', STONE);
  for (const x of [-2.0, 1.4]) {
    t.box(x - 1.1, 0, 1.9, x + 1.1, 0.75, 3.4, 'planks');
    t.trim(x - 1.0, 0.75, 1.95, x + 1.0, 0.78, 3.35, 'iron', [0.95, 1.0, 1.08], 0.6);
  }
  lantern(t, -3.0, 1.3, 3.2);
  lantern(t, 3.2, 1.3, 3.2);
});

/** The miners' bunkhouse: beds along the wall, a table, a stove. */
const bunks = plan('The bunkhouse', [11.4, 7.6, 7.8], { coat: '#8f8a76', post: [0.5, 0.4, 0.32] }, (t) => {
  const [x0, x1, z0, z1] = [-5.2, 5.2, -3.4, 3.4];
  const top = FL + 2.8;
  t.box(x0 - 0.1, -0.6, z0 - 0.1, x1 + 0.1, FL - 0.05, z1 + 0.1, 'stone', null, STONE);
  t.box(x0, FL - 0.05, z0, x1, FL, z1, 'floor');
  shell(t, x0, z0, x1, z1, FL, top, { s: [door(FL, -2.6, { id: 'door', w: 1.25 }), pane(FL, 0.4, 1.1, 0.95, 2.1, -1), pane(FL, 3.2, 1.1, 0.95, 2.1, -1)], w: [door(FL, 1.0, { id: 'side', w: 1.2 })] }, BARE);
  for (const x of [-3.9, -1.3, 1.3, 3.9]) bed(t, x, z0 + 1.25, FL, 'n', 1.0, [0.72, 0.62, 0.5]);
  laid(t, 1.6, 1.6, FL, 4);
  stove(t, 4.3, 0.4, FL, top);
  t.thing('trunk', -4.6, -0.6, FL);
  lantern(t, 1.6, 1.6, top - 0.5, 0.35);
  lantern(t, -1.7, z1 + 0.14, FL + 2.0);
  t.box(x1 + 0.06, 0, -2.6, x1 + 0.6, 1.1, 0.6, 'wood', null, [1.2, 1.0, 0.8]);
  t.thing('bench', 1.8, z1 + 0.35, 0);
  steep(t, x0, z0, x1, z1, top, 3.0, 'x');
  t.room('bunks', x0, z0, x1, z1, FL);
  t.post('table', -0.6, 1.2, 180, FL);
  t.post('door', -2.6, z1 + 1.4, 180, 0);
});

/** One of the lake's houses, drawn by the game itself and not from Virgil, AD's files of that village. */
const again = (p, coat) => ({ ...p, drawn: false, paint: { ...p.paint, coat } });

export const CLIFF = {
  'cliff-lower': lower,
  'cliff-wheelhouse': wheelhouse,
  'cliff-store': store,
  'cliff-stamps': stamps,
  'cliff-bunks': bunks,
  'cliff-church': again(LAKE['lake-church'], '#d9dde0'),
  'cliff-lodge': again(LAKE['lake-inn'], '#7a5138'),
  'cliff-cottage': again(LAKE['lake-cottage-small'], '#a8765a'),
  'cliff-green': again(LAKE['lake-cottage-small'], '#7f9a8c'),
  'cliff-long': again(LAKE['lake-cottage-long'], '#c79a55'),
  'cliff-bakery': again(LAKE['lake-bakery'], '#d2bb8c'),
  'cliff-school': again(LAKE['lake-school'], '#8f4a38'),
};
