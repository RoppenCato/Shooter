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
const CREAM = [1.02, 0.97, 0.88]; // the pale boards round every window, door and gable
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
const wheelhouse = plan('The wheel house', [13, 10, 15], { coat: '#a5573c', post: [0.5, 0.36, 0.28] }, (t) => {
  const [x0, x1] = [-6, 6];
  const [z0, z1] = [TOP.back, TOP.front];
  const top = 5.4;
  // The deck runs out over the edge; two docks at its end, a rail where no cart stands.
  t.box(x0, -0.35, z0, x1, 0, TOP.deck, 'floor'); // ('planks' would get the red paint of the house's outside)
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
  t.lamp(1.9, TOP.wheel + 0.5, 0.8, 'lamp', true); // the glow of its firebox (a camp's fire here stood as tall as a man)
  for (const [x, z] of [[-4.9, -6.9], [-3.8, -7.0], [4.7, 0.9]]) t.thing('crate', x, z, 0);
  t.thing('crate', -4.9, -6.9, 0.9);
  t.thing('barrel', 4.8, -7.0, 0);
  t.thing('barrel', 4.0, -7.1, 0);
  t.thing('bench', -4.9, 1.1, 0, { rot: 90 });
  lantern(t, -3.4, 0.6, top - 0.6, 0.5);
  lantern(t, 3.4, 0.6, top - 0.6, 0.5);
  lantern(t, 0, z0 - 0.35, 3.6);
  t.p.trim.push({ gable: [x0, z0, x1, z1], y: top, rise: 3.4, over: 0.6, ridge: 'z', snow: 0.34, end: ['coat', 0.96], trim: CREAM });
  for (let i = 0; i < 3; i++) t.box(-6.6 + i * 2, top + i * 1.13, z0 - 0.4, 6.6 - i * 2, top + (i + 1) * 1.13, z1 + 0.4, 'roof', 'hid');
  for (const x of [x0, x1]) for (const z of [z0, TOP.deck]) t.trim(x - 0.13, 0, z - 0.13, x + 0.13, top, z + 0.13, 'cream', CREAM);
  t.room('hall', x0, z0, x1, TOP.deck, 0);
  t.post('engine', 3.4, -4.6, 180, 0);
  t.post('dock', 0, 0.8, 180, 0);
  t.post('door', 0, z0 - 1.4, 180, 0);
});

/** The station at the bottom, in the cloud: a deck, a roof on posts, a lamp. The cart hangs at its north end. */
const lower = plan('The lower station', [11, 6, 13], { coat: '#6d5a48', post: [0.5, 0.36, 0.28] }, (t) => {
  t.box(-5, -0.3, -6.4, 5, 0.02, 5.5, 'planks');
  for (const x of [-4.6, 4.6]) for (const z of [-6, 0, 5.2]) t.box(x - 0.14, 0, z - 0.16, x + 0.14, 4.6, z + 0.16, 'darkWood', null, TIMBER);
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

/** A window that is only seen: a frame, a cross, curtains with a lamp behind them or dark glass. `n`: the way it faces. */
function sham(t, n, c, at, y0, y1, w, lit) {
  const s = n === 's' || n === 'e' ? 1 : -1;
  const put = (mat, a0, b0, a1, b1, out, tint, sky = 0.9) => {
    if (n === 's' || n === 'n') t.trim(at + a0, b0, c, at + a1, b1, c + s * out, mat, tint, sky);
    else t.trim(c, b0, at + a0, c + s * out, b1, at + a1, mat, tint, sky);
  };
  const h = w / 2;
  t.p.trim.push({ window: n, c, at, y0, y1, w, lit, k: Math.floor(Math.abs(Math.sin(at * 5.3 + c * 3.7 + y0) * 97)) % 4 });
  for (const q of [-1, 1]) put('cream', q * h - 0.055, y0 - 0.05, q * h + 0.055, y1 + 0.05, 0.075, CREAM);
  put('cream', -h - 0.08, y1, h + 0.08, y1 + 0.11, 0.09, CREAM);
  put('cream', -h - 0.12, y0 - 0.09, h + 0.12, y0, 0.16, CREAM);
  put('cream', -0.022, y0, 0.022, y1, 0.05, CREAM);
  put('cream', -h, (y0 + y1) / 2 - 0.022, h, (y0 + y1) / 2 + 0.022, 0.05, CREAM);
}

/**
 * A board house of the town on the cliff, after the first of Virgil, AD's pictures (Robin, 2026-12-27: "It should be more like
 * this look"): tall and narrow, a steep roof with snow, its gable to the valley, cream boards round everything, a balcony.
 *   w, d     its walls, from outside to outside       up       a second storey: seen, not entered
 *   lift     its floor over the street (steps up)     ridge    'z': the gable looks at the valley; 'x': the eave does
 *   door     where its front door is                  back     a door in its back wall, where a cave opens
 *   hang     it stands out over the edge on legs: its door is in the north, towards the street
 *   balcony  before the upper storey (or, of a hanging house, before the only one)
 *   inside   what is in it: (t, room) => ...
 */
function cabin(title, o) {
  const { w, d, coat, up = true, lift = 0.2, ridge = 'z', hang = false, high = 7.55 } = o;
  const [x0, x1, z0, z1] = [-w / 2, w / 2, -d / 2, d / 2];
  const floor = lift;
  const G1 = floor + 2.62;
  const top = up ? G1 + 2.05 : G1 + 0.2;
  const half = (ridge === 'z' ? w : d) / 2;
  const rise = Math.min(half * (o.pitch ?? 0.98), high - top);
  const name = o.id ?? 'door';
  return plan(title, [w + 1.2, top + rise + 0.5, d + 3], { coat, post: [1, 0.96, 0.88] }, (t) => {
    if (hang) t.box(x0 - 0.05, -0.28, z0 - 0.05, x1 + 0.05, floor - 0.05, z1 + 0.05, 'darkWood', null, TIMBER);
    else t.box(x0 - 0.08, -0.6, z0 - 0.08, x1 + 0.08, floor - 0.05, z1 + 0.08, 'stone', null, STONE);
    t.box(x0, floor - 0.05, z0, x1, floor, z1, 'floor');
    // The windows: in columns, where no door is.
    const cols = [];
    const n = Math.max(2, Math.round(w / 2.3));
    for (let i = 0; i < n; i++) cols.push(x0 + (w * (i + 0.5)) / n);
    const door0 = o.door ?? cols[0];
    const clear = (x, at) => at === undefined || Math.abs(x - at) > 1.35;
    const deep = [-d * 0.24, d * 0.24];
    const glass = (list, lit) => list.map((x) => pane(floor, x, 1.0, 0.85, 2.2, lit));
    const front = [door(floor, door0, { id: name, w: 1.25 }), ...glass(cols.filter((x) => clear(x, door0)), 0)];
    const rear = [...(o.back !== undefined ? [door(floor, o.back, { id: 'back', w: 1.2 })] : []), ...(o.look ?? [])];
    const wear = { w: WO, frame: CREAM, frameMat: 'cream' };
    const inside = o.paper ?? PLAIN;
    const h = WO / 2;
    const [N, S] = hang ? [front, rear.length ? rear : glass(cols, 0)] : [rear, front];
    t.wall('x', z0 + h, x0, x1, floor, G1, N, { ...wear, b: inside });
    t.wall('x', z1 - h, x0, x1, floor, G1, S, { ...wear, a: inside });
    t.wall('z', x0 + h, z0 + WO, z1 - WO, floor, G1, o.west ?? glass(deep, 0), { ...wear, b: inside });
    t.wall('z', x1 - h, z0 + WO, z1 - WO, floor, G1, o.east ?? glass(deep, 0), { ...wear, a: inside });
    t.box(x0, G1, z0, x1, G1 + 0.16, z1, 'planks', null, [0.9, 0.78, 0.66]);
    const lamplit = (k) => Math.abs(Math.sin(w * 7.7 + d * 3.1 + k * 2.3)) > 0.3;
    // Above: walls that nobody gets behind, windows that are only seen.
    if (up) {
      t.box(x0, G1 + 0.16, z0, x1, top, z1, 'planks');
      const y = G1 + 0.62;
      cols.forEach((x, i) => {
        sham(t, 's', z1, x, y, y + 1.2, 0.95, lamplit(i));
        if (hang) sham(t, 'n', z0, x, y, y + 1.2, 0.95, lamplit(i + 9));
      });
      deep.forEach((z, i) => {
        sham(t, 'w', x0, z, y, y + 1.2, 0.95, lamplit(i + 3));
        sham(t, 'e', x1, z, y, y + 1.2, 0.95, lamplit(i + 6));
      });
      for (const [a, b, c, e] of [[x0, z1, x1, z1 + 0.05], [x0, z0 - 0.05, x1, z0], [x0 - 0.05, z0, x0, z1], [x1, z0, x1 + 0.05, z1]]) t.trim(a, G1 - 0.02, b, c, G1 + 0.2, e, 'cream', CREAM);
    }
    for (const x of [x0, x1]) for (const z of [z0, z1]) t.trim(x - 0.13, floor - 0.1, z - 0.13, x + 0.13, top, z + 0.13, 'cream', CREAM);
    // The roof: what is seen (src/view/gable.js), and what stops a ball and holds a man who lands on it.
    const over = 0.5;
    t.p.trim.push({ gable: [x0, z0, x1, z1], y: top, rise, over, ridge, snow: 0.3, end: ['coat', 0.96], trim: CREAM, lit: lamplit(20) });
    for (let i = 0; i < 4; i++) {
      const k = half * (1 - (i + 0.35) / 4) + (i ? 0 : over);
      const [y0, y1] = [top + (rise * i) / 4, top + (rise * (i + 1)) / 4];
      if (ridge === 'z') t.box(-k, y0, z0 - (i ? 0.2 : over), k, y1, z1 + (i ? 0.2 : over), 'roof', 'hid');
      else t.box(x0 - (i ? 0.2 : over), y0, -k, x1 + (i ? 0.2 : over), y1, k, 'roof', 'hid');
    }
    // Icicles along the eaves.
    const eave = top - (rise / half) * over;
    const [e0, e1] = ridge === 'z' ? [z0 - over, z1 + over] : [x0 - over, x1 + over];
    for (const s of [-1, 1]) for (let u = e0 + 0.2, q = 0; u < e1; u += 0.3 + 0.3 * Math.abs(Math.sin(u * 5 + s)), q++) {
      const long = 0.12 + 0.42 * Math.abs(Math.sin(q * 2.17 + s)) * Math.abs(Math.cos(q * 0.71));
      const [x, z] = ridge === 'z' ? [s * (half + over - 0.03), u] : [u, s * (half + over - 0.03)];
      t.p.trim.push({ up: true, sides: 4, x, y0: eave - long, y1: eave + 0.04, z, r: 0.006, r1: 0.034, mat: 'cream', tint: [0.86, 1.12, 1.4], sky: 1 });
    }
    // The balcony towards the valley, on posts, cream rails round it.
    if (o.balcony ?? up) {
      const y = up ? G1 + 0.16 : floor;
      const out = z1 + 1.3;
      t.box(x0, y - 0.16, z1, x1, y, out, 'planks');
      const bar = (a, b, c, e) => {
        t.box(a, y, b, c, y + 0.95, e, 'wood', 'hid');
        t.trim(a, y + 0.86, b, c, y + 0.95, e, 'cream', CREAM);
        t.trim(a, y + 0.42, b + 0.01, c, y + 0.48, e - 0.01, 'cream', CREAM);
      };
      bar(x0, out - 0.08, x1, out);
      bar(x0, z1 + 0.05, x0 + 0.08, out);
      bar(x1 - 0.08, z1 + 0.05, x1, out);
      const posts = Math.max(2, Math.round(w / 1.5));
      for (let i = 0; i <= posts; i++) t.trim(x0 + ((w - 0.1) * i) / posts, y, out - 0.1, x0 + ((w - 0.1) * i) / posts + 0.1, y + 0.98, out, 'cream', CREAM);
      if (!hang) for (const x of [x0 + 0.09, x1 - 0.09]) t.box(x - 0.08, 0, out - 0.2, x + 0.08, y - 0.16, out - 0.04, 'darkWood', null, TIMBER);
    }
    // Steps up to a floor that lies higher than the street, and a lamp by the door.
    const face = hang ? z0 : z1;
    const s = hang ? -1 : 1;
    const steps = Math.max(1, Math.round(floor / 0.2) - 1);
    if (floor > 0.12) for (let i = 0; i < steps; i++) {
      const [a, b] = [face + s * 0.32 * i, face + s * 0.32 * (i + 1)];
      t.box(door0 - 0.8, 0, a, door0 + 0.8, floor - 0.12 - (i * (floor - 0.12)) / steps, b, 'planks', null, TIMBER);
    }
    lantern(t, door0 + (door0 > 0 ? -1.0 : 1.0), face + s * 0.14, floor + 1.95);
    o.inside?.(t, { x0, x1, z0, z1, floor, top: G1, ridge: top + rise });
    t.room('room', x0, z0, x1, z1, floor);
    t.post('door', door0, face + s * 1.6, hang ? 0 : 180, 0);
    t.post('room', 0, 0.3, hang ? 0 : 180, floor);
  });
}

/** Where the smoke leaves: the stove's pipe through the roof. */
function hearth(t, x, z, r) {
  stove(t, x, z, r.floor, r.ridge - 1.1);
  t.p.smokes = [...(t.p.smokes ?? []), [x, r.ridge + 0.6, z]];
}

/** What a small home holds: a bed in the corner, a table laid, a stove, a trunk. */
const home = (t, r) => {
  bed(t, r.x0 + 1.0, r.z0 + 1.35, r.floor, 'n', 1.2, [0.78, 0.6, 0.46]);
  laid(t, r.x1 - 1.6, 0.9, r.floor, 2);
  hearth(t, r.x1 - 0.95, r.z0 + 1.0, r);
  t.thing('trunk', r.x0 + 1.0, r.z0 + 3.0, r.floor);
  lantern(t, 0, 0.2, r.top - 0.5, 0.35);
};

const store = cabin('The store', { w: 9.6, d: 6.8, coat: '#d8c49a', up: false, door: 0, pitch: 0.72, high: 7.6, west: [pane(FL, 1.6, 1.1, 1.0, 2.2)], east: [door(FL, -2.0, { id: 'back', w: 1.2 })], inside: (t, r) => {
  const { x0, z1 } = r;
  // The counter along the west, the shelves behind it.
  t.box(-2.6, FL, -2.2, -2.0, FL + 1.0, 1.7, 'darkWood');
  t.trim(-2.68, FL + 1.0, -2.26, -1.92, FL + 1.05, 1.76, 'planks', PALE);
  t.box(x0 + WO, FL, -3.0, x0 + WO + 0.42, FL + 2.5, 0.8, 'darkWood', 'hid');
  for (let i = 0; i < 5; i++) t.trim(x0 + WO, FL + 0.2 + i * 0.52, -3.0, x0 + WO + 0.42, FL + 0.24 + i * 0.52, 0.8, 'darkWood', PALE);
  for (let i = 0; i < 4; i++) for (let k = 0; k < 7; k++) {
    const z = -2.9 + k * 0.52;
    const hue = [[1.05, 0.8, 0.4], [0.4, 0.6, 0.62], [1.0, 0.96, 0.86], [0.62, 0.46, 0.34]][(i * 3 + k) % 4];
    t.trim(x0 + WO + 0.06, FL + 0.24 + i * 0.52, z, x0 + WO + 0.36, FL + 0.48 + i * 0.52 + 0.08 * ((k + i) % 2), z + 0.4, 'cream', hue, 0.4);
  }
  hearth(t, 2.4, -1.0, r);
  laid(t, 2.4, 1.5, FL, 2);
  for (const [x, z] of [[4.1, 2.6], [0.4, -2.7]]) t.thing('barrel', x, z, FL);
  t.thing('crate', 1.4, -2.6, FL);
  t.thing('bottle', -2.3, -1.6, FL + 1.05);
  t.thing('jug', -2.3, 0.7, FL + 1.05);
  lantern(t, -0.6, -0.6, r.top - 0.5, 0.35);
  t.thing('bench', 2.7, z1 + 0.4, 0);
  t.post('counter', -3.4, -0.6, 270, FL);
  t.post('stove', 0.8, 0.4, 180, FL);
  t.post('shelf', 3.4, -1.9, 180, FL);
} });

/** Beds along the back wall, a table, a stove: the miners'. */
const beds = (t, r) => {
  const n = Math.floor((r.x1 - r.x0 - 1.2) / 2.1);
  for (let i = 0; i < n; i++) bed(t, r.x0 + 1.0 + i * 2.1, r.z0 + 1.35, r.floor, 'n', 1.0, [0.72, 0.62, 0.5]);
  laid(t, r.x1 - 2.4, 1.2, r.floor, 4);
  hearth(t, r.x1 - 0.8, r.z0 + 1.6, r);
  lantern(t, r.x1 - 2.4, 1.2, r.top - 0.5, 0.35);
  t.post('table', r.x0 + 2.2, 1.2, 180, r.floor);
};
const bunks = cabin('The bunkhouse', { w: 10.4, d: 6.8, coat: '#8b7a68', ridge: 'x', up: false, door: -2.6, pitch: 0.95, paper: BARE, inside: beds });

/** The school: benches in rows, the teacher's desk before a board. */
const school = cabin('The school', { w: 8.6, d: 6.6, coat: '#b9743f', door: 0, inside: (t, r) => {
  for (const z of [-0.6, 0.7]) for (const x of [-2.2, 1.6]) t.thing('bench', x, z, r.floor);
  t.box(-0.8, r.floor, r.z0 + 0.95, 0.8, r.floor + 0.78, r.z0 + 1.6, 'darkWood');
  t.trim(-1.8, r.floor + 1.0, r.z0 + WO, 1.8, r.floor + 2.1, r.z0 + WO + 0.04, 'cream', [0.2, 0.28, 0.27], 0.5);
  hearth(t, r.x1 - 0.95, r.z0 + 1.1, r);
  lantern(t, 0, 0.1, r.top - 0.5, 0.35);
} });

/** The bakery: an oven of brick, a long table, sacks of meal. */
const bakery = cabin('The bakery', { w: 7.6, d: 6.4, coat: '#c79a55', door: -1.9, inside: (t, r) => {
  t.box(r.x1 - 2.4, r.floor, r.z0 + WO, r.x1 - WO, r.floor + 2.0, r.z0 + 1.9, 'stone', null, [0.9, 0.72, 0.6]);
  t.trim(r.x1 - 1.8, r.floor + 0.8, r.z0 + 1.9, r.x1 - 0.9, r.floor + 1.3, r.z0 + 1.92, 'glow', WARM, 1);
  t.lamp(r.x1 - 1.35, r.z0 + 2.3, r.floor + 1.0, 'lamp', true);
  t.p.smokes = [[r.x1 - 1.4, r.ridge + 0.5, r.z0 + 1.1]];
  t.pole(r.x1 - 1.4, r.top, r.ridge + 0.4, r.z0 + 1.1, 0.24, 'stone', STONE);
  t.box(-2.4, r.floor, -0.4, 0.6, r.floor + 0.9, 0.4, 'planks');
  t.thing('jug', -1.8, 0, r.floor + 0.92);
  for (const [x, z] of [[-3.0, -2.4], [-2.2, -2.5]]) t.thing('barrel', x, z, r.floor);
  lantern(t, -0.8, 0, r.top - 0.5, 0.35);
} });

/** A house that stands out over the edge: what its windows look at is air. */
const out = (t, r) => {
  bed(t, r.x1 - 1.0, 0.2, r.floor, 'n', 1.1, [0.5, 0.62, 0.62]);
  t.thing('roundtable', r.x0 + 1.5, 0.5, r.floor);
  t.thing('chair', r.x0 + 1.5, -0.4, r.floor, { rot: 180 });
  t.thing('bottle', r.x0 + 1.5, 0.5, r.floor + 0.79);
  hearth(t, r.x0 + 0.9, r.z1 - 0.95, r);
  lantern(t, 0, 0, r.top - 0.5, 0.35);
  t.post('window', 0, r.z1 - 0.85, 0, r.floor);
};
const hanging = (w, coat, more = {}) => cabin('A house over the edge', { w, d: 5.6, coat, hang: true, lift: 0.06, inside: out, ...more });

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

/** One of the lake's houses, drawn by the game itself and not from Virgil, AD's files of that village. */
export const again = (p, coat) => ({ ...p, drawn: false, paint: { ...p.paint, coat } });

export const CLIFF = {
  'cliff-lower': lower,
  'cliff-wheelhouse': wheelhouse,
  'cliff-stamps': stamps,
  // (its spire, its cross and its bell are Virgil, AD's: assets/models/alpine/church.js)
  'cliff-church': (({ trim, ...p }) => ({ ...p, trim: trim.filter((q) => !((q.hip || q.up) && q.y0 > 8)) }))(again(LAKE['lake-church'], '#eee3cc')),
  'cliff-lodge': again(LAKE['lake-inn'], '#8a5a3c'),
  // The streets' houses, no two alike.
  'cliff-store': store,
  'cliff-bunks': bunks,
  'cliff-school': school,
  'cliff-bakery': bakery,
  'cliff-teal': cabin('A teal house', { w: 6.2, d: 6.4, coat: '#7f9a92', door: 1.5, lift: 0.6, inside: home }),
  'cliff-ochre': cabin('An ochre house', { w: 7.2, d: 6.4, coat: '#c79a55', door: -1.4, back: 2.2, inside: (t, r) => {
    bed(t, r.x0 + 1.0, r.z0 + 1.35, r.floor, 'n', 1.2, [0.78, 0.6, 0.46]);
    laid(t, r.x0 + 1.9, 1.5, r.floor, 2);
    hearth(t, r.x1 - 0.9, 1.6, r);
    lantern(t, 0.4, 0.2, r.top - 0.5, 0.35);
  } }),
  'cliff-blue': cabin('A blue house', { w: 6.6, d: 6.4, coat: '#6f8c98', door: -1.6, lift: 0.4, inside: home }),
  'cliff-green': cabin('A green house', { w: 6.6, d: 6.4, coat: '#8fa27c', door: -1.6, inside: home }),
  'cliff-cream': cabin('A cream house', { w: 6.6, d: 6.4, coat: '#dcc99f', door: 1.6, lift: 0.4, inside: home }),
  'cliff-small': cabin('A small house', { w: 4.6, d: 5.6, coat: '#9c6f4a', up: false, door: 0, pitch: 1.15, inside: (t, r) => {
    bed(t, r.x0 + 0.95, r.z0 + 1.35, r.floor, 'n', 1.0, [0.78, 0.6, 0.46]);
    hearth(t, r.x1 - 0.8, r.z0 + 0.9, r);
    lantern(t, 0, 0.2, r.top - 0.5, 0.35);
  } }),
  'cliff-long': cabin('The assay office', { w: 10.2, d: 6.4, coat: '#7f9a92', ridge: 'x', door: 0.6, back: 3.35, pitch: 0.85, inside: (t, r) => {
    t.box(-4.0, r.floor, -0.5, -0.9, r.floor + 1.0, 0.1, 'darkWood');
    t.trim(-4.06, r.floor + 1.0, -0.56, -0.84, r.floor + 1.05, 0.16, 'planks', PALE);
    t.thing('bottle', -1.08, -0.32, r.floor + 1.05); // clear of Virgil, AD's trays of ore
    hearth(t, -4.1, r.z0 + 1.0, r);
    t.thing('crate', -2.4, -2.4, r.floor);
    t.thing('barrel', 4.3, 2.2, r.floor);
    laid(t, 2.8, 1.2, r.floor, 2);
    lantern(t, 0.6, 0.2, r.top - 0.5, 0.35);
  } }),
  'cliff-miners': cabin('The miners\' house', { w: 7.4, d: 6.4, coat: '#a5673c', door: -2.2, paper: BARE, inside: beds }),
  'cliff-hang-ochre': hanging(6.2, '#d0a050'),
  'cliff-hang-orange': hanging(5.8, '#b9743f', { up: false, balcony: true, pitch: 1.1 }),
  'cliff-hang-teal': hanging(7.4, '#7f9a92', { ridge: 'x' }),
  'cliff-hang-cream': hanging(6.0, '#dcc99f'),
  'cliff-hang-red': hanging(6.4, '#a5673c'),
  // The lookout's: his window has no glass left in it.
  'cliff-hang-watch': hanging(5.8, '#8fa27c', { look: [arch(0.95, 0, 1.4, 1.3), pane(0.06, -1.9, 0.9, 0.85, 2.2), pane(0.06, 1.9, 0.9, 0.85, 2.2)] }),
};
