// The village by the lake and its works, for level 5. Robin, 2026-12-27: "create a new map. And get creative! I
// want the theme to be: cozy big village by a big lake. Connected over some small island in the lake, with
// bridges. Some type of working facility going on (theme of the place)."
//
// The works is a brewery: Wade, GD's choice ("mine"), and so is every plan and number here. The bridges, the fair
// on its island, the village's houses, the coopers' yard, and the brewery, which works downhill floor by floor as
// a brewery of the time did: the malt loft at the top, the mash floor under it, the coppers, the fermenting
// floor, and the cold cellars dug into the island's hill.
//
// The plans' form is src/data/houses.js; the tool that writes them is src/data/grand.js. All of it stands in
// until Virgil, AD's houses and the look Robin picks (his three are in Art Director\out\concepts-lake).

import { plan, door, arch, pane, bed, rug, climbRail, lantern, laid } from './grand.js';

const FL = 0.3; // a house's floor over its ground
const WO = 0.28; // an outer wall of boards
const WI = 0.16; // a wall between rooms

// Tints, each over its material's own colour.
const INK = [0.2, 0.2, 0.21];
const BRASS = [1.1, 0.8, 0.3];
const COPPER = [1.5, 0.74, 0.4];
const BRICK = [1.02, 0.66, 0.52];
const BRICK_DARK = [0.8, 0.5, 0.4];
const TIMBER = [0.62, 0.48, 0.38];
const PALE = [1.3, 1.2, 1.05];
const WHITE = [1.06, 1.03, 0.96];
const SOOT = [0.3, 0.3, 0.32];
const LINEN = [1.08, 1.06, 1.0];
const HOP = [0.42, 0.6, 0.3];
const STRAW = [1.15, 0.98, 0.6];
const SACK = [0.92, 0.8, 0.58];
const WARM = [1.9, 1.45, 0.8];
const TEAL = [0.3, 0.52, 0.52];
const SLATE = [0.5, 0.54, 0.58];
const ICE = [0.86, 1.02, 1.12];
const FLAGS = [[1.1, 0.86, 0.4], [0.36, 0.56, 0.56], [1.05, 1.0, 0.9], [0.5, 0.62, 0.36]];

/** What a room's walls wear on the inside (as in grand.js). */
const WEAR = {
  home: { paper: [1.0, 0.93, 0.78], dado: [1.05, 0.9, 0.75] },
  blue: { paper: [0.64, 0.76, 0.82], dado: [1.08, 0.94, 0.8] },
  green: { paper: [0.62, 0.74, 0.6], dado: [1.05, 0.9, 0.75] },
  ochre: { paper: [0.98, 0.8, 0.5], dado: [1.0, 0.86, 0.7] },
  plain: { paper: [1.02, 0.99, 0.9], dado: null },
  brick: { paper: [0.92, 0.7, 0.58], dado: null },
  cold: { paper: [0.66, 0.7, 0.7], dado: null },
};

/** A roof with a ridge: along x (its gable ends east and west) or along z. For the eye; the slab under it stops a ball. */
function gable(t, x0, z0, x1, z1, y, rise, ridge = 'x', o = {}) {
  const over = o.over ?? 0.45;
  const [a, b, c, d] = [x0 - over, z0 - over, x1 + over, z1 + over];
  t.box(a, y, b, c, y + 0.14, d, 'roof', null, o.tint ?? null);
  t.p.trim.push({ hip: [a, b, c, d], y0: y + 0.14, y1: y + 0.14 + rise, in: ridge === 'x' ? [0, (d - b) / 2] : [(c - a) / 2, 0], mat: 'roof', tint: o.tint ?? undefined, sky: 1, end: { mat: 'planks', tint: o.end ?? ['coat', 0.94] } });
}

/** A roof that comes to a point or a short ridge on all four sides. */
function hipped(t, x0, z0, x1, z1, y, rise, o = {}) {
  const over = o.over ?? 0.4;
  const [a, b, c, d] = [x0 - over, z0 - over, x1 + over, z1 + over];
  t.box(a, y, b, c, y + 0.14, d, 'roof', null, o.tint ?? null);
  const half = Math.min(c - a, d - b) / 2;
  t.p.trim.push({ hip: [a, b, c, d], y0: y + 0.14, y1: y + 0.14 + rise, in: [half, half], mat: 'roof', tint: o.tint ?? undefined, sky: 1 });
}

/** A house's foot of stone and its floor of boards. */
function base(t, x0, z0, x1, z1, floor = 'floor') {
  t.box(x0 - 0.1, -0.7, z0 - 0.1, x1 + 0.1, FL - 0.05, z1 + 0.1, 'stone');
  t.box(x0, FL - 0.05, z0, x1, FL, z1, floor);
}

/**
 * Four outer walls round a rectangle. `holes`: { n, s, w, e } lists of doors, windows and ways through (each "at"
 * is along its wall: x for the north and south walls, z for the west and east ones). `o`: w, mat, tint, wear.
 */
function shell(t, x0, z0, x1, z1, y0, y1, holes = {}, o = {}) {
  const w = o.w ?? WO;
  const h = w / 2;
  const more = { w, ...(o.mat ? { mat: o.mat } : {}), ...(o.tint ? { tint: o.tint } : {}), ...(o.frame ? { frame: o.frame } : {}) };
  const wear = o.wear ?? null;
  t.wall('x', z0 + h, x0, x1, y0, y1, holes.n ?? [], { ...more, ...(wear ? { b: wear } : {}) });
  t.wall('x', z1 - h, x0, x1, y0, y1, holes.s ?? [], { ...more, ...(wear ? { a: wear } : {}) });
  t.wall('z', x0 + h, z0 + w, z1 - w, y0, y1, holes.w ?? [], { ...more, ...(wear ? { b: wear } : {}) });
  t.wall('z', x1 - h, z0 + w, z1 - w, y0, y1, holes.e ?? [], { ...more, ...(wear ? { a: wear } : {}) });
}

/** Dark timbers on a plastered house, for the eye: posts at the corners, a rail at the sill and under the eaves. */
function timbers(t, x0, z0, x1, z1, y0, y1, tint = TIMBER) {
  const e = 0.03;
  for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) t.trim(x - 0.1 - e, y0, z - 0.1 - e, x + 0.1 + e, y1, z + 0.1 + e, 'darkWood', tint);
  for (const y of [y0 + 0.02, y1 - 0.2]) {
    t.trim(x0 - e, y, z0 - e, x1 + e, y + 0.16, z0, 'darkWood', tint);
    t.trim(x0 - e, y, z1, x1 + e, y + 0.16, z1 + e, 'darkWood', tint);
    t.trim(x0 - e, y, z0, x0, y + 0.16, z1, 'darkWood', tint);
    t.trim(x1, y, z0, x1 + e, y + 0.16, z1, 'darkWood', tint);
  }
}

/** A box of flowers under a window in a wall along x whose outer face is at z = face (out: +1 south, -1 north). */
function flowers(t, at, face, y, out, k = 0) {
  t.trim(at - 0.55, y + 0.62, face, at + 0.55, y + 0.8, face + out * 0.2, 'darkWood', TIMBER);
  for (let i = 0; i < 4; i++) t.trim(at - 0.48 + i * 0.26, y + 0.8, face + out * 0.03, at - 0.3 + i * 0.26, y + 0.94 + ((i + k) % 2) * 0.06, face + out * 0.17, 'cloth', [[1.15, 0.86, 0.36], [1.05, 1.0, 0.9], [0.4, 0.56, 0.3]][(i + k) % 3], 0.6);
}

/** An iron stove with its pipe up through the ceiling, and its fire. */
function stove(t, x, z, y, top) {
  t.box(x - 0.36, y, z - 0.3, x + 0.36, y + 0.86, z + 0.3, 'iron', null, SOOT);
  t.pole(x, y + 0.86, top, z, 0.07, 'iron', SOOT);
  t.trim(x - 0.16, y + 0.3, z + 0.3, x + 0.16, y + 0.56, z + 0.32, 'glow', WARM, 1);
  t.lamp(x, z + 0.55, y + 0.6, 'lamp', true);
}

/** A cask lying on its side, its heads east and west (or north and south): for the eye; its rack stops a man. */
function cask(t, x, z, y, alongX = true, r = 0.46, long = 1.2) {
  if (alongX) {
    t.cross(x - long / 2, x + long / 2, y + r, z, r, 'darkWood', [0.92, 0.72, 0.5]);
    for (const k of [-0.36, 0.36]) t.cross(x + k * long - 0.03, x + k * long + 0.03, y + r, z, r + 0.015, 'iron', INK);
  } else {
    t.bar(x, y + r, z - long / 2, z + long / 2, r, 'darkWood', [0.92, 0.72, 0.5]);
    for (const k of [-0.36, 0.36]) t.bar(x, y + r, z + k * long - 0.03, z + k * long + 0.03, r + 0.015, 'iron', INK);
  }
}

/** A row of casks on a rack, two high: a block that stops a man and a ball. From (x0, z0) to (x1, z1) on the floor y. */
function caskRow(t, x0, z0, x1, z1, y, tiers = 2) {
  const alongZ = z1 - z0 > x1 - x0; // the row runs north and south: the casks lie east and west
  const high = tiers * 0.98 + 0.12;
  t.box(x0 + 0.08, y, z0 + 0.08, x1 - 0.08, y + high - 0.2, z1 - 0.08, 'darkWood', 'hid');
  const n = Math.max(1, Math.floor(((alongZ ? z1 - z0 : x1 - x0) + 0.02) / 1.02));
  const step = (alongZ ? z1 - z0 : x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < tiers; k++) {
      const a = (alongZ ? z0 : x0) + (i + 0.5) * step;
      if (alongZ) cask(t, (x0 + x1) / 2, a, y + 0.1 + k * 0.98, true, 0.46, Math.min(1.3, x1 - x0 - 0.1));
      else cask(t, a, (z0 + z1) / 2, y + 0.1 + k * 0.98, false, 0.46, Math.min(1.3, z1 - z0 - 0.1));
    }
  }
  // The rack's rails.
  if (alongZ) for (const x of [x0 + 0.2, x1 - 0.2]) t.trim(x - 0.05, y, z0, x + 0.05, y + 0.12, z1, 'darkWood', TIMBER);
  else for (const z of [z0 + 0.2, z1 - 0.2]) t.trim(x0, y, z - 0.05, x1, y + 0.12, z + 0.05, 'darkWood', TIMBER);
}

/** A stack of sacks: cover that does not break. */
function sacks(t, x0, z0, x1, z1, y, high = 1.0, tint = SACK) {
  t.box(x0, y, z0, x1, y + high, z1, 'cloth', null, tint);
  t.trim(x0 + 0.1, y + high, z0 + 0.12, x1 - 0.25, y + high + 0.22, z1 - 0.1, 'cloth', tint.map((v) => v * 0.92), 0.6);
}

/** A string of small flags between two points on one line (along x or along z), for the eye. */
function bunting(t, x0, z0, x1, z1, y) {
  const alongX = Math.abs(x1 - x0) > Math.abs(z1 - z0);
  const n = Math.max(2, Math.round((alongX ? Math.abs(x1 - x0) : Math.abs(z1 - z0)) / 0.7));
  if (alongX) t.trim(x0, y, z0 - 0.008, x1, y + 0.016, z0 + 0.008, 'iron', INK);
  else t.trim(x0 - 0.008, y, z0, x0 + 0.008, y + 0.016, z1, 'iron', INK);
  for (let i = 1; i < n; i++) {
    const a = i / n;
    const sag = 0.28 * Math.sin(Math.PI * a);
    const x = x0 + (x1 - x0) * a;
    const z = z0 + (z1 - z0) * a;
    if (alongX) t.trim(x - 0.1, y - sag - 0.22, z - 0.006, x + 0.1, y - sag, z + 0.006, 'cloth', FLAGS[i % FLAGS.length], 1);
    else t.trim(x - 0.006, y - sag - 0.22, z - 0.1, x + 0.006, y - sag, z + 0.1, 'cloth', FLAGS[i % FLAGS.length], 1);
  }
}

/** A lamp on a post out of doors. */
function lampPost(t, x, z, y, high = 2.9) {
  t.box(x - 0.07, y, z - 0.07, x + 0.07, y + high - 0.25, z + 0.07, 'post');
  lantern(t, x, z, y + high);
}

// ---------------------------------------------------------------------------------------------------------------
// The bridges. Each is written lying east and west, its road at y 0 (the land's height) and the water under it.

/** The stone bridge from the village to the first island: two piers in the water, a wall to each side. */
const stoneBridge = plan('The stone bridge', [14, 6.5, 4.8], { coat: null }, (t) => {
  const L = 7;
  const W = 1.9;
  t.box(-L, -0.4, -W - 0.4, L, 0, W + 0.4, 'stone', null, [0.94, 0.92, 0.88]);
  for (const s of [-1, 1]) {
    t.box(-L, 0, s * W, L, 0.95, s * (W + 0.4), 'stone');
    t.trim(-L, 0.95, s * (W - 0.05), L, 1.04, s * (W + 0.45), 'stone', [1.1, 1.08, 1.02]);
    for (const e of [-1, 1]) {
      t.box(e * (L - 0.3) - 0.3, 0.95, s * (W + 0.2) - 0.3, e * (L - 0.3) + 0.3, 1.35, s * (W + 0.2) + 0.3, 'stone');
      t.pole(e * (L - 0.3), 1.35, 2.75, s * (W + 0.2), 0.05, 'iron', INK);
      lantern(t, e * (L - 0.3), s * (W + 0.2), 2.9);
    }
  }
  // The piers, with a point up the water and down it, and the stones that carry the road from pier to pier.
  for (const x of [-2.5, 2.5]) {
    t.box(x - 0.75, -4, -W - 0.4, x + 0.75, -0.4, W + 0.4, 'stone');
    for (const s of [-1, 1]) t.trim(x - 0.4, -4, s * (W + 0.4), x + 0.4, -0.9, s * (W + 1.0), 'stone', [0.9, 0.9, 0.88]);
    for (const e of [-1, 1]) {
      t.trim(x + e * 0.75, -0.75, -W - 0.4, x + e * 1.2, -0.4, W + 0.4, 'stone', [0.92, 0.9, 0.86]);
      t.trim(x + e * 1.2, -0.56, -W - 0.4, x + e * 1.6, -0.4, W + 0.4, 'stone', [0.92, 0.9, 0.86]);
    }
  }
  for (const e of [-1, 1]) {
    t.trim(e * L, -0.75, -W - 0.4, e * (L - 0.5), -0.4, W + 0.4, 'stone', [0.92, 0.9, 0.86]);
    t.trim(e * (L - 0.5), -0.56, -W - 0.4, e * (L - 0.95), -0.4, W + 0.4, 'stone', [0.92, 0.9, 0.86]);
  }
  t.thing('crate', 3.4, -1.2, 0);
  t.thing('barrel', -3.6, 1.3, 0);
  t.post('mid', 1.2, 0.5, 90, 0);
  t.post('east', 5.6, -0.8, 90, 0);
});

/** The covered bridge from the fair to the coopers: a roofed way of timber, with long openings to look out of. */
const coveredBridge = plan('The covered bridge', [11.5, 5.6, 5.2], { coat: '#8a6248' }, (t) => {
  const L = 5.75;
  const W = 1.9;
  t.box(-L, -0.4, -W - 0.14, L, 0, W + 0.14, 'floor');
  for (const s of [-1, 1]) {
    const c = s * (W + 0.07);
    t.wall('x', c, -L, L, 0, 2.7, [-3.7, 0, 3.7].map((at) => ({ at, w: 2.4, y0: 1.1, y1: 1.95, frame: false })), { w: 0.14 });
    for (const x of [-L + 0.1, -1.85, 1.85, L - 0.1]) t.trim(x - 0.1, 0, c - 0.11, x + 0.1, 2.7, c + 0.11, 'darkWood', TIMBER);
    t.trim(-L, 1.02, c - 0.1, L, 1.12, c + 0.1, 'darkWood', TIMBER);
  }
  gable(t, -L - 0.3, -W - 0.14, L + 0.3, W + 0.14, 2.7, 1.5, 'x', { over: 0.35, end: [0.7, 0.52, 0.4] });
  for (const e of [-1, 1]) t.trim(e * L - 0.09, 2.25, -W, e * L + 0.09, 2.7, W, 'darkWood', TIMBER);
  lantern(t, 0, 0, 2.2, 0.45);
  lantern(t, -L - 0.2, 0, 2.05, 0.2);
  lantern(t, L + 0.2, 0, 2.05, 0.2);
  // The bents that carry it: two posts and a tie, twice.
  for (const x of [-2.6, 2.6]) {
    for (const s of [-1, 1]) t.box(x - 0.16, -4, s * 1.5 - 0.16, x + 0.16, -0.4, s * 1.5 + 0.16, 'wood');
    t.trim(x - 0.1, -1.3, -1.5, x + 0.1, -1.1, 1.5, 'darkWood', TIMBER);
    t.trim(x - 0.1, -0.62, -W, x + 0.1, -0.4, W, 'darkWood', TIMBER);
  }
  t.thing('barrel', 3.9, -1.3, 0);
  t.thing('crate', -1.6, 1.25, 0);
  t.post('mid', 0.6, 0.3, 90, 0);
  t.post('east', 4.6, 0.9, 90, 0);
});

/** The trestle to the brewery: a deck on timber legs, a rail for the brewery's cart, no roof and one hand rail. */
const trestle = plan('The trestle', [16.5, 5.4, 3.6], { coat: null }, (t) => {
  const L = 8.25;
  const W = 1.5;
  t.box(-L, -0.3, -W, L, 0, W, 'floor', null, [0.92, 0.86, 0.78]);
  t.rail(-L, -W - 0.04, L, -W + 0.04, 0, 1.0);
  t.box(-L, 0, W - 0.14, L, 0.16, W, 'wood');
  for (const z of [-0.5, 0.5]) t.trim(-L, 0, z - 0.03, L, 0.05, z + 0.03, 'iron', INK);
  for (let x = -L + 0.4; x < L; x += 0.8) t.trim(x - 0.06, 0, -0.72, x + 0.06, 0.02, 0.72, 'darkWood', TIMBER);
  for (const x of [-6.2, -2.1, 2.1, 6.2]) {
    for (const s of [-1, 1]) t.box(x - 0.15, -4, s * 1.2 - 0.15, x + 0.15, -0.3, s * 1.2 + 0.15, 'wood');
    t.trim(x - 0.1, -1.5, -1.2, x + 0.1, -1.3, 1.2, 'darkWood', TIMBER);
    t.trim(x - 0.12, -0.52, -W - 0.2, x + 0.12, -0.3, W + 0.2, 'darkWood', TIMBER);
  }
  for (const z of [-1.2, 1.2]) t.trim(-L, -0.5, z - 0.1, L, -0.3, z + 0.1, 'darkWood', TIMBER);
  t.thing('cart', 2.6, 0, 0);
  t.thing('barrel', -5.2, 1.0, 0);
  t.thing('crate', 6.4, -0.9, 0);
  t.post('mid', -1.2, 0.2, 90, 0);
  t.post('east', 6.9, 0.6, 90, 0);
});

// ---------------------------------------------------------------------------------------------------------------
// The fair on the first island: a bandstand, the tables of a harvest feast left in a hurry, two stalls, lamps.

const fair = plan('The harvest fair', [18.4, 6.2, 17.4], { coat: '#ece6d6', post: WHITE }, (t) => {
  const R = 2.7;
  const B = 0.8; // the bandstand's floor
  const top = B + 2.7;
  t.box(-R, 0, -R, R, B - 0.06, R, 'stone', null, [1.06, 1.04, 1.0]);
  t.box(-R - 0.1, B - 0.06, -R - 0.1, R + 0.1, B, R + 0.1, 'floor');
  t.flight('e', -R - 1.2, -0.8, -R - 0.1, 0.8, 0, B, { base: 0, mat: 'stone' });
  t.flight('w', R + 0.1, -0.8, R + 1.2, 0.8, 0, B, { base: 0, mat: 'stone' });
  for (const [x, z] of [[-R, -R], [R, -R], [-R, R], [R, R], [0, -R], [0, R], [-R, -1.05], [-R, 1.05], [R, -1.05], [R, 1.05]]) {
    t.box(x - 0.07, B, z - 0.07, x + 0.07, top, z + 0.07, 'post');
    t.trim(x - 0.11, top - 0.22, z - 0.11, x + 0.11, top, z + 0.11, 'cream', WHITE);
  }
  t.rail(-R, -R - 0.04, R, -R + 0.04, B, 0.9);
  t.rail(-R, R - 0.04, R, R + 0.04, B, 0.9);
  for (const s of [-1, 1]) {
    t.rail(s * R - 0.04, -R, s * R + 0.04, -1.05, B, 0.9);
    t.rail(s * R - 0.04, 1.05, s * R + 0.04, R, B, 0.9);
  }
  hipped(t, -R, -R, R, R, top, 1.7, { over: 0.5, tint: [0.62, 0.86, 0.84] });
  t.pole(0, top + 1.84, top + 2.5, 0, 0.05, 'iron', BRASS);
  lantern(t, 0, 0, top - 0.5, 0.36);
  for (const [x, z, rot] of [[-1.2, -1.3, 180], [0, -1.6, 180], [1.2, -1.3, 180], [1.5, 0.6, 270]]) t.thing('chair', x, z, B, { rot });
  t.thing('stool', -1.4, 1.2, B);
  t.pole(0.3, B, B + 0.62, 1.3, 0.3, 'darkWood', [1.1, 0.9, 0.62], 0.3); // a drum
  t.trim(-0.72, B, 0.5, -0.68, B + 1.2, 0.54, 'iron', INK); // a music stand
  t.trim(-0.95, B + 1.05, 0.46, -0.45, B + 1.4, 0.5, 'darkWood', PALE);
  // The feast: tables as they were left, benches, the casks on their stand.
  laid(t, -5.6, 4.4, 0);
  laid(t, -5.9, -3.0, 0, 3);
  laid(t, 5.4, -4.9, 0);
  laid(t, 3.6, 5.6, 0, 2);
  t.thing('bench', -2.6, 6.2, 0);
  t.thing('bench', 0.4, -6.3, 0);
  t.thing('chair', 4.4, 4.5, 0, { rot: 90 });
  t.box(-0.9, 0, 5.2, 1.1, 0.5, 6.0, 'darkWood', null, TIMBER);
  cask(t, -0.3, 5.6, 0.5, false, 0.36, 0.9);
  cask(t, 0.6, 5.6, 0.5, false, 0.36, 0.9);
  t.thing('barrel', 1.7, 5.7, 0);
  t.thing('glass', -0.6, 5.3, 0.5);
  t.thing('glass', 0.9, 5.95, 0.5);
  // Two stalls: a counter under a striped cloth.
  for (const [sx, sz, k] of [[-6.6, -6.6, 0], [6.6, 6.2, 1]]) {
    t.box(sx - 1.3, 0, sz - 0.45, sx + 1.3, 0.95, sz + 0.45, 'planks');
    for (const [dx, dz] of [[-1.35, -0.9], [1.35, -0.9], [-1.35, 0.9], [1.35, 0.9]]) t.trim(sx + dx - 0.05, 0, sz + dz - 0.05, sx + dx + 0.05, 2.3, sz + dz + 0.05, 'darkWood', PALE);
    for (let i = 0; i < 6; i++) t.trim(sx - 1.5 + i * 0.5, 2.3, sz - 1.05, sx - 1.0 + i * 0.5, 2.36, sz + 1.05, 'cloth', (i + k) % 2 ? LINEN : FLAGS[k], 1);
    t.thing('bottle', sx - 0.6, sz, 0.95);
    t.thing('jug', sx + 0.3, sz + 0.1, 0.95);
    t.thing('glass', sx + 0.8, sz - 0.15, 0.95);
    t.thing('crate', sx + (k ? -2.1 : 2.1), sz, 0);
  }
  // Two beer tents with their canvas backs to the village, either side of the way in from the stone bridge. They
  // hide the fair from the shore: a man on the green is not shot at by the whole fair across the water, and the
  // fair opens before him as he comes off the bridge (mine, 2026-12-27; the bot was killed from the bandstand).
  for (const [za, zb, k] of [[-7.6, -2.0, 0], [2.0, 7.6, 1]]) {
    t.box(-8.95, 0, za, -8.83, 2.5, zb, 'cloth', null, LINEN);
    for (let i = 0; i < 7; i++) t.trim(-8.97, 0.1, za + ((zb - za) * i) / 7, -8.95, 2.5, za + ((zb - za) * (i + 0.5)) / 7, 'cloth', FLAGS[k], 0.6);
    for (const z of [za + 0.1, (za + zb) / 2, zb - 0.1]) {
      t.box(-8.96, 0, z - 0.06, -8.82, 2.62, z + 0.06, 'post');
      t.trim(-6.72, 0, z - 0.05, -6.62, 2.1, z + 0.05, 'darkWood', PALE);
    }
    // The roof falls from the back to the poles in front, in stripes.
    for (let i = 0; i < 8; i++) {
      const z0 = za + ((zb - za) * i) / 8;
      const z1 = za + ((zb - za) * (i + 1)) / 8;
      for (let s = 0; s < 4; s++) t.trim(-8.9 + s * 0.57, 2.5 - s * 0.1 - 0.1, z0, -8.9 + (s + 1) * 0.57, 2.5 - s * 0.1 - 0.06, z1, 'cloth', (i + k) % 2 ? LINEN : FLAGS[k], 1);
    }
    t.thing('bench', -8.3, (za + zb) / 2, 0, { rot: 90 });
    t.thing('barrel', -8.3, k ? zb - 0.6 : za + 0.6, 0);
  }
  bunting(t, -8.9, -2.0, -8.9, 2.0, 3.1);
  // Lamps on posts, and flags strung between them.
  const P = [[-8.2, -7.4], [8.2, -7.4], [-8.2, 7.4], [8.2, 7.4]];
  for (const [x, z] of P) lampPost(t, x, z, 0, 3.3);
  bunting(t, -8.2, -7.4, 8.2, -7.4, 3.0);
  bunting(t, -8.2, 7.4, 8.2, 7.4, 3.0);
  bunting(t, -8.2, -7.4, -8.2, 7.4, 3.0);
  bunting(t, 8.2, -7.4, 8.2, 7.4, 3.0);
  t.room('bandstand', -R, -R, R, R, B);
  t.post('band', 0.4, -0.4, 90, B);
  t.post('west', -6.4, 1.6, 90, 0);
  t.post('east', 6.6, -2.2, 90, 0);
  t.post('stall', 6.4, 4.6, 0, 0);
  t.post('table', -4.2, -4.6, 90, 0);
});

// ---------------------------------------------------------------------------------------------------------------
// The village's houses. A cottage is one floor under a steep roof: a room to live in, a small room behind it.

/**
 * A cottage `w` wide and `d` deep, its door to the front (+z). `o`: coat (its plaster's colour), wear, door (where
 * along the front), lit (its windows glow), kind ('home', 'bakery', 'school'), back (false: no back door).
 */
function cottage(name, w, d, o = {}) {
  const top = FL + 2.75;
  const kind = o.kind ?? 'home';
  return plan(name, [w + 1.2, top + 0.14 + d * 0.5 + 1.2, d + 1.2], { coat: o.coat ?? '#e2d9c2', post: [0.52, 0.42, 0.34] }, (t) => {
    const [x0, x1, z0, z1] = [-w / 2, w / 2, -d / 2, d / 2];
    const wear = o.wear ?? WEAR.home;
    const dx = o.door ?? 0;
    const lit = !!o.lit;
    const back = o.back !== false;
    const split = kind === 'home' && d >= 6.2 ? z0 + 2.5 : null; // the wall between the room and the small room behind it
    base(t, x0, z0, x1, z1);
    const win = (at, inside, on = lit) => pane(FL, at, 1.0, 0.95, 2.15, on ? inside : 0);
    const front = [door(FL, dx, { id: 'door', w: 1.2, h: 2.05 })];
    for (const at of [dx - 2.0, dx + 2.0]) if (at > x0 + 0.9 && at < x1 - 0.9) front.push(win(at, -1));
    const rear = [];
    const bx = x1 - 1.25;
    if (back) rear.push(door(FL, bx, { id: 'back', w: 1.2, h: 2.0 }));
    if (bx - 2.2 > x0 + 0.9) rear.push(win(x0 + 1.4, 1, false));
    shell(t, x0, z0, x1, z1, FL, top, { s: front, n: rear, w: [win(z1 - 1.5, 1)], e: [win(z1 - 1.5, -1, false)] }, { wear });
    timbers(t, x0, z0, x1, z1, FL, top);
    for (const h of front) if (h.glass) flowers(t, h.at, z1, FL, 1, Math.round(h.at * 3));
    t.box(dx - 0.7, 0, z1, dx + 0.7, FL - 0.14, z1 + 0.5, 'stone');
    if (split !== null) t.wall('x', split, x0 + WO, x1 - WO, FL, top, [arch(FL, x0 + 1.5, 1.2, 2.05)], { w: WI, a: WEAR.plain, b: wear });
    gable(t, x0, z0, x1, z1, top, d * 0.46, 'x');
    // The chimney up the east gable.
    t.box(x1 - 0.05, 0, 0.2, x1 + 0.5, top + d * 0.46 + 0.9, 1.0, 'stone');
    lantern(t, 0, z1 - 2.0, top - 0.5, 0.3);
    lantern(t, dx + 0.75, z1 + 0.14, FL + 2.0);
    const fz = split ?? z0; // the room's back
    if (kind === 'bakery') {
      // The oven in the back corner, the counter before it, the bread.
      t.box(x0 + WO, FL, z0 + WO, x0 + 2.2, FL + 1.7, z0 + 1.9, 'stone', null, BRICK);
      t.trim(x0 + 0.9, FL + 0.5, z0 + 1.9, x0 + 1.7, FL + 1.0, z0 + 1.94, 'glow', WARM, 1);
      t.lamp(x0 + 1.3, z0 + 1.99, FL + 0.92, 'fire');
      t.box(x0 + 1.0, FL, 0.3, x1 - 1.6, FL + 0.95, 0.85, 'planks');
      for (let i = 0; i < 5; i++) t.trim(x0 + 1.25 + i * 0.6, FL + 0.95, 0.42, x0 + 1.6 + i * 0.6, FL + 1.08, 0.72, 'cloth', [1.05, 0.78, 0.46], 0.5);
      t.trim(x1 - WO - 0.4, FL + 1.3, z0 + 0.6, x1 - WO, FL + 1.34, z0 + 2.6, 'darkWood', PALE);
      for (let i = 0; i < 4; i++) t.trim(x1 - WO - 0.34, FL + 1.34, z0 + 0.8 + i * 0.45, x1 - WO - 0.06, FL + 1.46, z0 + 1.1 + i * 0.45, 'cloth', [1.0, 0.72, 0.42], 0.5);
      sacks(t, x1 - 1.5, z0 + 2.9, x1 - WO - 0.05, z0 + 3.9, FL, 0.7, [1.05, 1.02, 0.94]);
      t.thing('jug', x0 + 1.4, 0.55, FL + 0.95);
    } else if (kind === 'school') {
      // Rows of benches with their desks, the teacher's table, the board, the stove.
      for (const z of [z1 - 2.0, z1 - 3.3, z1 - 4.6]) {
        if (z < z0 + 1.6) continue;
        for (const x of [-1.9, 1.9]) {
          if (Math.abs(x - dx) < 0.3) continue;
          t.thing('bench', x, z, FL);
          t.box(x - 0.75, FL, z - 0.75, x + 0.75, FL + 0.7, z - 0.4, 'darkWood', null, PALE);
        }
      }
      t.thing('table', 0, z0 + 1.25, FL);
      t.thing('chair', 0, z0 + 0.65, FL, { rot: 180 });
      t.thing('jug', 0.4, z0 + 1.2, FL + 0.77);
      t.trim(-1.5, FL + 1.0, z0 + WO, 1.5, FL + 2.1, z0 + WO + 0.04, 'iron', [0.24, 0.3, 0.28], 0.4);
      stove(t, x0 + 0.9, z0 + 1.0, FL, top);
      // The bell in its little house on the ridge.
      t.trim(-0.4, top + d * 0.46 - 0.1, -0.4, 0.4, top + d * 0.46 + 0.8, 0.4, 'cream', WHITE);
      t.p.trim.push({ hip: [-0.6, -0.6, 0.6, 0.6], y0: top + d * 0.46 + 0.8, y1: top + d * 0.46 + 1.5, in: [0.6, 0.6], mat: 'roof', sky: 1 });
    } else {
      // A home: the table, the stove on the east wall, a dresser, a seat by the window; a bed in the small room.
      // The table stands to the side of the door, never before it: a table a step inside a door shuts the
      // house to every outlaw (the way-finder found no way round it: 2026-12-27).
      const tx = dx <= 0 ? dx + 2.1 : dx - 2.1;
      t.thing('table', tx, (fz + z1) / 2 + 0.3, FL);
      t.thing('chair', tx, (fz + z1) / 2 + 1.0, FL);
      t.thing('chair', tx + (tx > dx ? 1.0 : -1.0), (fz + z1) / 2 + 0.3, FL, { rot: 90 });
      t.thing('bottle', tx + 0.2, (fz + z1) / 2 + 0.35, FL + 0.77);
      t.thing('plate', tx - 0.3, (fz + z1) / 2 + 0.2, FL + 0.77);
      stove(t, x1 - 0.75, fz + 0.75, FL, top);
      t.thing('dresser', x0 + 0.62, (fz + z1) / 2 - 0.2, FL, { rot: 90 });
      t.thing('jug', x0 + 0.62, (fz + z1) / 2 - 0.2, FL + 0.95);
      rug(t, -1.5, (fz + z1) / 2 - 0.5, 1.2, z1 - 0.8, FL, o.rug ?? TEAL, [1.0, 0.84, 0.5]);
      if (split !== null) {
        bed(t, x0 + 1.3, z0 + 1.25, FL, 'w', 1.2, LINEN);
        t.thing('trunk', x1 - 2.6, z0 + 0.7, FL);
        t.thing('washstand', 0.4, z0 + 0.6, FL);
      } else {
        bed(t, x0 + 1.3, z0 + 1.0, FL, 'w', 1.0, LINEN);
        t.thing('trunk', x1 - 1.4, z0 + 2.4, FL);
      }
    }
    // Out of doors: a bench by the door, wood stacked against the west wall, a barrel for the rain.
    if (dx + 1.4 < x1 - 0.2 && !front.some((h) => h.glass && Math.abs(h.at - dx - 2.0) < 0.3)) t.thing('bench', dx + 1.9, z1 + 0.35, 0);
    t.box(x0 - 0.62, 0, z0 + 0.6, x0 - 0.06, 1.05, z0 + 2.6, 'wood', null, [1.2, 1.0, 0.8]);
    t.thing('barrel', x1 + 0.45, z0 + 0.6, 0);
    t.room(kind === 'home' ? 'room' : kind, x0, fz, x1, z1, FL);
    if (split !== null) t.room('small room', x0, z0, x1, split, FL);
    t.post('door', dx, z1 + 1.3, 180, 0);
    t.post('room', kind === 'home' ? (dx <= 0 ? dx - 1.4 : dx + 1.4) : 0.9, z1 - 1.5, 180, FL);
    t.post('back', bx, z0 - 1.3, 0, 0);
    t.post('side', x0 - 1.6, 0.4, 90, 0);
  });
}

/** The inn on the green: a taproom and a kitchen below, three rooms above, a balcony over its porch. */
const inn = plan('The inn', [13, 11.6, 12], { coat: '#d9c79c', post: WHITE }, (t) => {
  const p = t.p;
  const [x0, x1, z0, z1] = [-6, 6, -4.5, 4.5];
  const F1 = FL + 3.0;
  const top = F1 + 2.75;
  const PZ = z1 + 1.9; // how far the porch comes out
  base(t, x0, z0, x1, z1);
  t.box(x0, 0, z1, x1, FL, PZ, 'floor');
  // Every way a man walks is 1.2 m wide or more (a door, a stair, the gap round a bar): the outlaws' way-finder
  // walks from the middle of one half-metre square to the next, and a narrower way has no middle to stand in.
  const stairs = [-4.0, -4.22, 0.5, -2.88]; // the hole the stair comes up through
  // Below.
  shell(t, x0, z0, x1, z1, FL, F1 - 0.25, {
    s: [door(FL, -1.5, { id: 'door', w: 1.3, h: 2.2, open: true }), pane(FL, -4.2, 1.3, 0.9, 2.2), pane(FL, 1.2, 1.3, 0.9, 2.2), pane(FL, 4.0, 1.3, 0.9, 2.2)],
    n: [door(FL, 4.2, { id: 'kitchen door', w: 1.2, h: 2.0 }), pane(FL, 2.6, 0.8, 1.1, 2.1)],
    w: [pane(FL, 1.6, 1.2, 0.9, 2.2)],
    e: [pane(FL, 2.4, 1.2, 0.9, 2.2), pane(FL, -2.6, 0.9, 1.1, 2.1)],
  }, { wear: WEAR.ochre });
  t.wall('x', -0.6, 1.5, x1 - WO, FL, F1 - 0.25, [door(FL, 2.6, { id: 'kitchen', w: 1.2, h: 2.05, open: true })], { w: WI, a: WEAR.plain, b: WEAR.ochre });
  t.wall('z', 1.5, z0 + WO, -0.6, FL, F1 - 0.25, [], { w: WI, a: WEAR.ochre, b: WEAR.plain });
  t.flight('w', -4.0, -4.2, 0.1, -2.9, FL, F1);
  climbRail(t, 'x', -2.86, 0.1, -4.0, FL, F1);
  // The bar along the east side of the taproom, its shelf behind it, the fire in the west wall.
  t.box(2.0, FL, 0.9, 2.55, FL + 1.1, 3.6, 'darkWood');
  t.trim(1.95, FL + 1.1, 0.85, 2.6, FL + 1.15, 3.65, 'darkWood', PALE);
  for (const y of [FL + 1.2, FL + 1.75]) t.trim(x1 - WO - 0.3, y, 0.4, x1 - WO, y + 0.04, 3.7, 'darkWood', PALE, 0.4);
  for (let i = 0; i < 5; i++) t.thing('bottle', x1 - WO - 0.16, 0.7 + i * 0.6, FL + 1.24);
  t.thing('bottle', 2.25, 1.3, FL + 1.15);
  t.thing('glass', 2.3, 1.9, FL + 1.15);
  t.thing('glass', 2.2, 2.8, FL + 1.15);
  cask(t, 5.0, 0.1, FL + 0.5, false, 0.4, 0.9);
  t.box(4.5, FL, -0.42, 5.5, FL + 0.5, 0.55, 'darkWood', null, TIMBER);
  t.box(x0 + WO, FL, 2.3, x0 + WO + 0.7, FL + 1.5, 4.1, 'stone');
  t.trim(x0 + WO + 0.7, FL + 0.15, 2.7, x0 + WO + 0.74, FL + 0.95, 3.7, 'glow', WARM, 1);
  t.lamp(x0 + WO + 0.8, 3.2, FL + 0.57, 'fire');
  laid(t, -3.4, 0.4, FL);
  laid(t, -0.4, 2.7, FL, 3);
  laid(t, -3.2, -1.9, FL, 2);
  t.thing('stool', 1.4, 1.2, FL);
  t.thing('stool', 1.4, 2.6, FL);
  rug(t, -2.6, 3.1, -0.4, 4.2, FL, TEAL);
  lantern(t, -2.2, 1.2, F1 - 0.8, 0.3);
  lantern(t, 0.6, 3.0, F1 - 0.8, 0.3);
  // The kitchen.
  stove(t, x1 - 0.8, -3.6, FL, F1 - 0.25);
  t.thing('table', 3.4, -2.3, FL);
  t.thing('plate', 3.2, -2.3, FL + 0.77);
  t.thing('jug', 3.8, -2.2, FL + 0.77);
  t.thing('crate', 2.0, -3.9, FL);
  t.thing('barrel', 5.3, -1.3, FL);
  lantern(t, 3.6, -2.4, F1 - 0.8, 0.3);
  // Above: the landing in the north-west corner, a passage along the north side, three rooms to the south.
  t.slab(x0, z0, x1, z1, F1, [stairs], 'floor');
  shell(t, x0, z0, x1, z1, F1, top, {
    s: [door(F1, 0, { id: 'balcony', w: 1.2, h: 2.05 }), pane(F1, -4.0, 1.1, 0.9, 2.1, -1), pane(F1, 4.0, 1.1, 0.9, 2.1, -1)],
    n: [pane(F1, -5.0, 0.8, 1.0, 2.1), pane(F1, 3.0, 1.0, 1.0, 2.1)],
    w: [pane(F1, 2.2, 1.0, 0.9, 2.1, 1)],
    e: [pane(F1, 2.2, 1.0, 0.9, 2.1), pane(F1, -2.8, 0.8, 1.0, 2.1)],
  }, { wear: WEAR.home });
  t.rail(-4.0, -2.9, 0.5, -2.82, F1, 0.95);
  t.rail(0.42, -4.2, 0.5, -2.9, F1, 0.95);
  t.wall('x', -0.9, x0 + WO, x1 - WO, F1, top, [door(F1, -4.6, { id: 'room 1', w: 1.2, h: 2.0 }), door(F1, 0.2, { id: 'room 2', w: 1.2, h: 2.0, open: true }), door(F1, 4.6, { id: 'room 3', w: 1.2, h: 2.0 })], { w: WI, a: WEAR.home, b: WEAR.blue });
  for (const x of [-2.1, 2.1]) t.wall('z', x, -0.9, z1 - WO, F1, top, [], { w: WI, a: WEAR.blue, b: WEAR.blue });
  bed(t, -4.6, 3.1, F1, 's', 1.2);
  t.thing('trunk', -2.9, 0.1, F1, { rot: 90 });
  t.thing('washstand', -5.3, 1.0, F1, { rot: 90 });
  bed(t, 0.9, 2.0, F1, 'e', 1.2);
  t.thing('sidetable', -1.6, 3.6, F1);
  t.thing('lamp', -1.6, 3.6, F1 + 0.66);
  bed(t, 4.6, 3.1, F1, 's', 1.2);
  t.thing('wardrobe', 5.3, 0.1, F1, { rot: 270 });
  t.thing('chair', 2.8, 1.0, F1, { rot: 90 });
  t.thing('trunk', 3.0, 3.7, F1);
  lantern(t, -1.2, -2.0, top - 0.5, 0.3);
  // The porch and the balcony over it.
  for (const x of [x0 + 0.1, -3.0, 0, 3.0, x1 - 0.1]) t.box(x - 0.08, FL, PZ - 0.2, x + 0.08, F1 - 0.2, PZ - 0.04, 'post');
  t.box(x0, F1 - 0.2, z1, x1, F1, PZ, 'floor');
  t.rail(x0, PZ - 0.08, x1, PZ, F1, 0.95);
  t.rail(x0, z1, x0 + 0.08, PZ, F1, 0.95);
  t.rail(x1 - 0.08, z1, x1, PZ, F1, 0.95);
  t.thing('chair', -3.6, z1 + 0.9, F1);
  t.thing('bench', 3.4, z1 + 0.5, FL);
  t.thing('barrel', -5.4, z1 + 1.2, FL);
  lantern(t, -0.6, PZ - 0.3, F1 - 0.6);
  lantern(t, 3.2, PZ - 0.3, F1 - 0.6);
  timbers(t, x0, z0, x1, z1, FL, top);
  gable(t, x0, z0, x1, z1, top, 3.4, 'x', { over: 0.5 });
  t.box(x0 - 0.5, 0, 2.6, x0 + 0.05, top + 4.2, 3.8, 'stone');
  p.rooms.push({ name: 'taproom', rect: [x0, -0.6, x1, z1], y: FL }, { name: 'kitchen', rect: [1.5, z0, x1, -0.6], y: FL }, { name: 'rooms', rect: [x0, z0, x1, z1], y: F1 });
  t.post('door', -1.5, PZ + 1.4, 180, 0);
  t.post('bar', 3.4, 2.0, 90, FL);
  t.post('tap', -2.0, 1.6, 180, FL);
  t.post('kitchen', 3.9, -3.2, 180, FL);
  t.post('landing', -5.0, -2.2, 180, F1);
  t.post('room', 0.2, 1.6, 180, F1);
  t.post('balcony', 0.4, z1 + 1.0, 180, F1);
  t.post('back', 4.2, z0 - 1.4, 0, 0);
});

/** The church: a white nave, a tower over its door with the bell in an open loft, reached by a ladder. */
const church = plan('The church', [8.4, 14.4, 15.4], { coat: '#ebe6da', post: WHITE }, (t) => {
  const p = t.p;
  const [x0, x1, z0, z1] = [-3.6, 3.6, -7, 4];
  const [a0, a1, c1] = [-1.9, 1.9, 7.4]; // the tower, before the nave's south wall
  const top = FL + 4.2;
  const BELL = 6.8; // the loft's floor
  const TT = 9.4; // the tower's top
  base(t, x0, z0, x1, z1);
  base(t, a0, z1, a1, c1);
  shell(t, x0, z0, x1, z1, FL, top, {
    s: [arch(FL, 0, 1.5, 2.5)],
    n: [door(FL, 2.3, { id: 'vestry', w: 1.2, h: 2.0 })],
    w: [-5, -2, 1].map((at) => pane(FL, at, 0.9, 1.3, 3.5, 1)),
    e: [-5, -2, 1].map((at) => pane(FL, at, 0.9, 1.3, 3.5, -1)),
  }, { wear: WEAR.plain });
  gable(t, x0, z0, x1, z1, top, 2.6, 'z', { over: 0.4, tint: SLATE });
  // The tower: its foot is the porch, with the ladder to the bell.
  t.wall('x', c1 - 0.14, a0, a1, FL, BELL - 0.25, [door(FL, 0, { id: 'door', w: 1.3, h: 2.3, open: true })], { w: WO, b: null, a: WEAR.plain });
  t.wall('z', a0 + 0.14, z1, c1 - WO, FL, BELL - 0.25, [pane(FL, 5.7, 0.6, 3.0, 4.4)], { w: WO, b: WEAR.plain });
  t.wall('z', a1 - 0.14, z1, c1 - WO, FL, BELL - 0.25, [pane(FL, 5.7, 0.6, 3.0, 4.4)], { w: WO, a: WEAR.plain });
  t.wall('x', z1 + 0.14, a0, a1, top + 0.1, BELL - 0.25, [], { w: WO });
  const hole = [-1.62, 4.6, -0.6, 5.6];
  t.slab(a0, z1, a1, c1, BELL, [hole], 'floor');
  p.ladders.push({ id: 'bell', x: -1.57, z: 5.1, y0: FL, y1: BELL, face: 'w' });
  // The loft: a low wall, a pier at each corner, the bell, a steep cap.
  for (const [u0, w0, u1, w1] of [[a0, z1, a1, z1 + 0.25], [a0, c1 - 0.25, a1, c1], [a0, z1, a0 + 0.25, c1], [a1 - 0.25, z1, a1, c1]]) t.box(u0, BELL, w0, u1, BELL + 0.95, w1, 'planks');
  for (const [x, z] of [[a0, z1], [a1 - 0.4, z1], [a0, c1 - 0.4], [a1 - 0.4, c1 - 0.4]]) t.box(x, BELL + 0.95, z, x + 0.4, TT, z + 0.4, 'planks');
  // Shutters over the half of the loft's front towards the brewery: the lookout sees the fair and the stone
  // bridge, not the islands beyond (from up here a rifle reached the coopers' yard, 68 m off: 2026-12-27).
  t.box(a0 + 0.4, BELL + 0.95, c1 - 0.2, 0.35, TT, c1 - 0.08, 'darkWood', null, TIMBER);
  for (let i = 0; i < 7; i++) t.trim(a0 + 0.4, BELL + 1.1 + i * 0.22, c1 - 0.08, 0.35, BELL + 1.18 + i * 0.22, c1 - 0.03, 'darkWood', PALE, 0.5);
  hipped(t, a0, z1, a1, c1, TT, 3.2, { over: 0.25, tint: SLATE });
  t.pole(0, TT + 3.3, TT + 4.3, (z1 + c1) / 2, 0.04, 'iron', BRASS);
  t.pole(0.4, BELL + 1.5, BELL + 2.1, (z1 + c1) / 2 + 0.3, 0.42, 'iron', BRASS, 0.16);
  t.trim(a0 + 0.3, BELL + 2.1, (z1 + c1) / 2 + 0.24, a1 - 0.3, BELL + 2.22, (z1 + c1) / 2 + 0.36, 'darkWood', TIMBER);
  // The nave: benches either side of the way up to the table, candles.
  for (const z of [-3.8, -2.4, -1.0, 0.4, 1.8]) for (const x of [-1.9, 1.9]) t.thing('bench', x, z, FL);
  rug(t, -0.55, -5.0, 0.55, 3.4, FL, [0.34, 0.46, 0.5]);
  t.box(-1.0, FL, -6.3, 1.0, FL + 0.95, -5.6, 'darkWood', null, PALE);
  t.trim(-1.08, FL + 0.95, -6.36, 1.08, FL + 0.99, -5.54, 'cloth', LINEN);
  for (const x of [-0.7, 0.7]) {
    t.trim(x - 0.03, FL + 0.99, -5.98, x + 0.03, FL + 1.3, -5.92, 'cream', WHITE);
    t.lamp(x, -5.95, FL + 1.4, 'lamp', true);
    t.trim(x - 0.02, FL + 1.3, -5.97, x + 0.02, FL + 1.38, -5.93, 'glow', WARM, 1);
  }
  t.box(-2.6, FL, -5.2, -2.0, FL + 1.2, -4.7, 'darkWood', null, PALE);
  lantern(t, 0, -1.0, top - 0.6, 0.6);
  lantern(t, 0, 5.7, 3.2, 0.3);
  t.thing('trunk', 2.98, -4.9, FL, { rot: 90 }); // under the window: it stood in the way of the vestry's door
  p.rooms.push({ name: 'church', rect: [x0, z0, x1, z1], y: FL }, { name: 'bell loft', rect: [a0, z1, a1, c1], y: BELL });
  t.post('door', 0, c1 + 1.6, 180, 0);
  t.post('aisle', 0.2, -0.6, 180, FL);
  t.post('altar', 0.6, -4.8, 180, FL);
  t.post('bell', 0.9, 6.2, 180, BELL);
  t.post('back', 2.3, z0 - 1.4, 0, 0);
});

/** A jetty out over the water (to +z), its deck at y 0, with a ladder down at its end and a boat tied to it. */
const jetty = plan('A jetty', [5, 4.4, 9], { coat: null }, (t) => {
  const p = t.p;
  t.box(-1.0, -0.22, 0, 1.0, 0, 8.6, 'floor', null, [0.9, 0.84, 0.76]);
  for (const z of [1.2, 4.4, 8.2]) for (const s of [-1, 1]) t.box(s * 0.9 - 0.1, -4, z - 0.1, s * 0.9 + 0.1, z === 8.2 ? 0.7 : -0.22, z + 0.1, 'wood');
  p.ladders.push({ id: 'ladder', x: 0, z: 8.65, y0: -3.2, y1: 0, face: 'n' });
  // The boat: it lies low beside the deck, and a man can step down into it.
  const [bx0, bx1, bz0, bz1] = [1.25, 2.65, 3.4, 7.2];
  // (The lake stands 0.6 under the deck: the boat's floor is a hand over the water, its keel in it.)
  t.box(bx0, -0.85, bz0, bx1, -0.5, bz1, 'planks', null, [0.8, 0.7, 0.58]);
  for (const [u0, w0, u1, w1] of [[bx0, bz0, bx0 + 0.1, bz1], [bx1 - 0.1, bz0, bx1, bz1], [bx0, bz0, bx1, bz0 + 0.1], [bx0, bz1 - 0.1, bx1, bz1]]) t.box(u0, -0.5, w0, u1, -0.2, w1, 'planks', null, [0.62, 0.74, 0.72]);
  t.trim(bx0 + 0.1, -0.36, 4.6, bx1 - 0.1, -0.3, 4.9, 'darkWood', PALE);
  t.trim(bx0 + 0.1, -0.36, 6.0, bx1 - 0.1, -0.3, 6.3, 'darkWood', PALE);
  t.bar(bx0 + 0.3, -0.26, 3.9, 6.6, 0.025, 'darkWood', PALE); // an oar
  t.trim(1.0, -0.14, 4.0, 1.3, -0.1, 4.04, 'iron', INK); // its rope
  t.thing('crate', -0.4, 2.0, 0);
  t.thing('barrel', 0.55, 5.0, 0);
  lampPost(t, -0.9, 0.4, 0, 2.6);
  t.post('end', -0.2, 7.3, 180, 0);
});

// ---------------------------------------------------------------------------------------------------------------
// The coopers' island: where the casks are made.

/** The cooperage: a long shed open to the front, benches, staves, hoops, casks half made, a fire to bend them over. */
const cooperage = plan('The cooperage', [11.6, 6.6, 8.2], { coat: '#8f7358' }, (t) => {
  const [x0, x1, z0, z1] = [-5.2, 5.2, -3.3, 3.3];
  const top = FL + 3.0;
  t.box(x0 - 0.1, -0.7, z0 - 0.1, x1 + 0.1, FL, z1 + 0.1, 'stone');
  t.wall('x', z0 + 0.14, x0, x1, FL, top, [pane(FL, -2.6, 1.2, 1.1, 2.3), door(FL, 3.6, { id: 'back', w: 1.2, h: 2.05 })], { w: WO });
  t.wall('z', x0 + 0.14, z0 + WO, z1, FL, top, [pane(FL, 0.4, 1.2, 1.1, 2.3)], { w: WO });
  t.wall('z', x1 - 0.14, z0 + WO, z1, FL, top, [door(FL, 1.2, { id: 'side', w: 1.2, h: 2.05, open: true })], { w: WO });
  for (const x of [x0 + 0.1, -1.7, 1.7, x1 - 0.1]) t.box(x - 0.1, FL, z1 - 0.2, x + 0.1, top, z1, 'post');
  t.trim(x0, top - 0.3, z1 - 0.22, x1, top, z1 + 0.02, 'darkWood', TIMBER);
  gable(t, x0, z0, x1, z1, top, 2.2, 'x', { over: 0.5 });
  // The work: a block and a bench, staves leaning, hoops on the wall, casks standing in their stages.
  t.thing('table', -3.4, -1.9, FL);
  t.box(-0.5, FL, -2.6, 0.9, FL + 0.8, -2.0, 'darkWood', null, PALE);
  for (let i = 0; i < 6; i++) t.trim(x0 + WO, FL, 1.2 + i * 0.16, x0 + WO + 0.12, FL + 1.5 + (i % 3) * 0.12, 1.3 + i * 0.16, 'darkWood', PALE, 0.5);
  for (const [y, r] of [[FL + 1.5, 0.42], [FL + 1.6, 0.34], [FL + 1.7, 0.26]]) t.bar(1.6, y + 0.4, z0 + WO + 0.01, z0 + WO + 0.05, r, 'iron', INK);
  for (const [x, z, h, r] of [[-2.2, 0.9, 0.95, 0.36], [-0.9, 1.6, 0.95, 0.36], [2.6, -1.6, 0.6, 0.38]]) {
    t.box(x - r + 0.04, FL, z - r + 0.04, x + r - 0.04, FL + h - 0.04, z + r - 0.04, 'darkWood', 'hid');
    t.pole(x, FL, FL + h, z, r * 0.9, 'darkWood', [0.98, 0.8, 0.56], r);
    t.pole(x, FL + h * 0.5, FL + h * 0.56, z, r + 0.01, 'iron', INK, r + 0.02);
  }
  t.box(0.9, FL, 0.3, 1.7, FL + 0.3, 1.1, 'stone');
  t.lamp(1.3, 0.7, FL + 0.72, 'fire');
  t.thing('barrel', 3.9, 2.4, FL);
  t.thing('barrel', 4.5, -2.4, FL);
  t.thing('crate', -4.4, 2.3, FL);
  t.thing('stool', -3.2, -1.1, FL);
  lantern(t, -1.8, 0, top - 0.6, 0.4);
  lantern(t, 2.6, 0, top - 0.6, 0.4);
  t.room('cooperage', x0, z0, x1, z1, FL);
  t.post('bench', -2.6, -0.6, 180, FL);
  t.post('fire', 2.4, 0.9, 180, FL);
  t.post('front', 0.4, z1 + 1.6, 180, 0);
  t.post('back', 3.6, z0 - 1.4, 0, 0);
});

/** Casks stacked in the open, three rows of them: cover in a yard. */
const caskYard = plan('The cask yard', [7, 3, 5.6], { coat: null }, (t) => {
  caskRow(t, -3.2, -2.6, -1.8, 2.6, 0, 2);
  caskRow(t, -0.7, -2.6, 0.7, 1.4, 0, 2);
  caskRow(t, 1.8, -1.6, 3.2, 2.6, 0, 1);
  t.thing('barrel', 0, 2.2, 0);
  t.thing('barrel', 2.5, -2.2, 0);
  t.post('yard', -1.25, 0, 180, 0);
});

// ---------------------------------------------------------------------------------------------------------------
// The brewery.

const BW = { G: FL, F1: 3.3, F2: 6.3, F3: 9.3, top: 12.3, hill: 3, X: 8, Z: 9 };

/** A copper: a brick furnace with its fire door, the kettle's round shoulder above it, its pipe up through the floor. */
function copper(t, x, z, y, top, fire = 's') {
  t.box(x - 1.2, y, z - 1.2, x + 1.2, y + 1.15, z + 1.2, 'stone', null, BRICK);
  t.box(x - 0.95, y + 1.15, z - 0.95, x + 0.95, y + 2.0, z + 0.95, 'iron', 'hid');
  t.p.trim.push({ up: true, x, y0: y + 1.15, y1: y + 2.0, z, r: 1.12, r1: 1.12, mat: 'iron', tint: COPPER, sides: 16 });
  t.p.trim.push({ up: true, x, y0: y + 2.0, y1: y + 2.75, z, r: 1.12, r1: 0.34, mat: 'iron', tint: COPPER, sides: 16 });
  t.pole(x, y + 2.75, top, z, 0.2, 'iron', COPPER);
  t.p.trim.push({ up: true, x, y0: y + 1.13, y1: y + 1.2, z, r: 1.17, r1: 1.17, mat: 'iron', tint: BRASS, sides: 16 });
  const s = fire === 's' ? 1 : -1;
  t.trim(x - 0.35, y + 0.2, z + s * 1.2, x + 0.35, y + 0.7, z + s * 1.24, 'glow', WARM, 1);
  t.trim(x - 0.42, y + 0.14, z + s * 1.2, x + 0.42, y + 0.2, z + s * 1.27, 'iron', INK);
  t.lamp(x, z + s * 1.3, y + 0.62, 'fire');
}

/** An open tub of staves, hooped: a fermenting vat or a mash tun. A man can stand behind it, and on it. */
function vat(t, x, z, y, r, high, froth = true) {
  t.box(x - r * 0.8, y, z - r * 0.8, x + r * 0.8, y + high - 0.03, z + r * 0.8, 'darkWood', 'hid');
  t.p.trim.push({ up: true, x, y0: y, y1: y + high, z, r: r * 0.94, r1: r, mat: 'darkWood', tint: [0.95, 0.76, 0.54], sides: 14 });
  for (const k of [0.2, 0.75]) t.p.trim.push({ up: true, x, y0: y + high * k, y1: y + high * k + 0.07, z, r: r + 0.015, r1: r + 0.02, mat: 'iron', tint: INK, sides: 14 });
  if (froth) t.p.trim.push({ up: true, x, y0: y + high - 0.06, y1: y + high + 0.02, z, r: r * 0.9, r1: r * 0.86, mat: 'cream', tint: [1.06, 1.0, 0.86], sides: 14 });
}

/**
 * The brewhouse: a brick tower of four floors, its back half dug into the island's hill. It works downhill: the
 * malt loft at the top, the mash floor, the coppers, and at the bottom the fermenting floor with the cold cellars
 * behind it under the hill. The yard is at y 0 before its front (+z); the hill's top is at y 3 behind it.
 */
const brewhouse = plan('The brewhouse', [BW.X * 2, 20.2, BW.Z * 2 + 2.6], { coat: '#a98b6a', post: [0.5, 0.4, 0.34] }, (t) => {
  const p = t.p;
  const { G, F1, F2, F3, top, hill, X, Z } = BW;
  const T = 0.45; // a wall of brick
  const brick = { w: T, mat: 'stone', tint: BRICK };
  const MID = 1; // the hill's edge: north of it the lowest floor is under the ground
  const NOOK = -Z - 2.4; // the far end of the brewer's own vault, behind the cellars
  const stair1 = [6.25, 2.2, X - T, 7.1]; // up from the fermenting floor, along the east wall
  const stair2 = [-X + T, -6.4, -6.25, -1.5]; // up from the coppers, along the west wall
  const stair3 = [6.25, -2.0, X - T, 2.9]; // up from the mash floor
  // The ground it stands on, and the lowest floor.
  t.box(-X, -0.7, -Z, X, G - 0.05, Z, 'stone');
  t.box(-X + T, G - 0.05, MID, X - T, G, Z - T, 'stone', null, [0.86, 0.84, 0.8]);
  t.box(-X + T, G - 0.05, NOOK, X - T, G, MID, 'stone', null, [0.7, 0.72, 0.72]);
  t.box(-1.9, -0.7, NOOK - T, 1.9, G - 0.05, -Z, 'stone');
  const tall = (y, at, inside = 0) => pane(y, at, 1.2, 0.9, 2.3, inside);
  // ---- The fermenting floor (south) and the cold cellars (north, under the hill).
  t.wall('x', Z - T / 2, -X, X, G, F1 - 0.25, [door(G, 0, { id: 'gate', w: 2.4, h: 2.6, open: true }), tall(G, -4.6), tall(G, 4.6)], { ...brick, a: WEAR.brick });
  t.wall('z', -X + T / 2, MID, Z - T, G, F1 - 0.25, [tall(G, 5.2)], { ...brick, b: WEAR.brick });
  t.wall('z', X - T / 2, MID, Z - T, G, F1 - 0.25, [door(G, 8.0, { id: 'side', w: 1.2, h: 2.1 })], { ...brick, a: WEAR.brick });
  t.wall('z', -X + T / 2, -Z, MID, G, F1 - 0.25, [], { ...brick, tint: BRICK_DARK, b: WEAR.cold });
  t.wall('z', X - T / 2, -Z, MID, G, F1 - 0.25, [], { ...brick, tint: BRICK_DARK, a: WEAR.cold });
  t.wall('x', -Z + T / 2, -X + T, X - T, G, F1 - 0.25, [door(G, 0, { id: 'rack', w: 1.2, h: 2.0, kind: 'secret', look: 'rack', name: 'bottle rack' })], { ...brick, tint: BRICK_DARK, b: WEAR.cold });
  t.wall('x', MID, -X + T, X - T, G, F1 - 0.25, [door(G, -3.2, { id: 'cellar', w: 1.4, h: 2.2 }), arch(G, 4.0, 1.5, 2.3)], { w: 0.4, mat: 'stone', tint: BRICK_DARK, a: WEAR.cold, b: WEAR.brick });
  t.flight('n', stair1[0], stair1[1], stair1[2], 6.7, G, F1, { mat: 'planks' });
  climbRail(t, 'z', 6.2, 6.7, 2.2, G, F1);
  vat(t, -4.9, 3.4, G, 1.3, 1.5);
  vat(t, -4.9, 6.6, G, 1.3, 1.5);
  vat(t, -1.7, 3.4, G, 1.3, 1.5);
  vat(t, 2.6, 3.3, G, 1.15, 1.4);
  t.thing('barrel', 4.6, 7.7, G);
  t.thing('barrel', 5.3, 7.9, G);
  t.thing('crate', -1.9, 7.6, G);
  t.thing('stool', 3.4, 6.0, G);
  t.thing('jug', 3.0, 5.6, G);
  for (const [x, z] of [[-3.2, 5.0], [0.6, 5.2], [4.4, 5.0]]) lantern(t, x, z, F1 - 0.9, 0.35);
  // The cellars: casks on their racks down both sides, a wall with a way through half way, the ice at the far end.
  caskRow(t, -X + T + 0.1, -4.2, -X + T + 1.6, 0.4, G, 2);
  caskRow(t, X - T - 1.6, -4.2, X - T - 0.1, -0.2, G, 2);
  t.wall('x', -4.6, -X + T, X - T, G, F1 - 0.25, [arch(G, 0.6, 1.6, 2.3)], { w: 0.4, mat: 'stone', tint: BRICK_DARK, a: WEAR.cold, b: WEAR.cold });
  caskRow(t, -X + T + 0.1, -8.3, -X + T + 1.6, -5.2, G, 2);
  caskRow(t, X - T - 1.6, -8.3, X - T - 0.1, -5.2, G, 2);
  caskRow(t, -4.2, -8.4, -2.0, -7.0, G, 1);
  t.box(2.2, G, -8.4, 4.6, G + 0.9, -7.2, 'glass', null, ICE);
  t.trim(2.3, G + 0.9, -8.3, 3.6, G + 1.4, -7.4, 'glass', ICE, 0.3);
  t.box(1.2, G, -8.2, 2.1, G + 0.5, -7.4, 'hay');
  t.thing('barrel', -2.4, -1.4, G);
  t.thing('barrel', 2.2, -3.4, G);
  t.thing('crate', 4.8, -6.0, G);
  lantern(t, 0, -2.0, F1 - 0.8, 0.3);
  lantern(t, 0.6, -6.6, F1 - 0.8, 0.3);
  // The brewer's own vault behind the bottle rack: his best, and what he kept from the gang.
  t.wall('z', -1.9 + T / 2, NOOK, -Z, G, hill - 0.3, [], { ...brick, tint: BRICK_DARK, b: WEAR.cold });
  t.wall('z', 1.9 - T / 2, NOOK, -Z, G, hill - 0.3, [], { ...brick, tint: BRICK_DARK, a: WEAR.cold });
  t.wall('x', NOOK - T / 2, -1.9, 1.9, G, hill - 0.3, [], { ...brick, tint: BRICK_DARK });
  // Its roof is the hill's own ground: nothing shows above.
  t.box(-1.9, hill - 0.3, NOOK - T, 1.9, hill - 0.04, -Z, 'stone', null, BRICK_DARK);
  t.box(-2.0, hill - 0.04, NOOK - T - 0.1, 2.0, hill, -Z, 'ground');
  t.box(-1.45, G - 0.05, NOOK, 1.45, G, -Z, 'stone', null, [0.7, 0.72, 0.72]);
  cask(t, -0.75, NOOK + 0.75, G + 0.1, false, 0.42, 1.0);
  t.box(-1.2, G, NOOK + 0.2, -0.3, G + 0.9, NOOK + 1.3, 'darkWood', 'hid');
  t.thing('trunk', 0.75, NOOK + 0.5, G);
  t.thing('bottle', 0.6, NOOK + 0.5, G + 0.56);
  lantern(t, 0, NOOK + 1.1, hill - 0.75, 0.2);
  // ---- The coppers: one floor up, level with the hill's top behind.
  t.slab(-X, -Z, X, Z, F1, [stair1], 'floor');
  shell(t, -X, -Z, X, Z, F1, F2 - 0.25, {
    s: [tall(F1, -5.0), tall(F1, -1.8), tall(F1, 1.8), tall(F1, 5.0)],
    n: [door(F1, -4.4, { id: 'hill', w: 1.6, h: 2.3, open: true }), tall(F1, 0.4), tall(F1, 4.4)],
    w: [tall(F1, 4.4), tall(F1, 7.0)],
    e: [tall(F1, -6.4), tall(F1, -3.0)],
  }, { ...brick, wear: WEAR.brick });
  t.rail(6.17, 2.2, 6.25, 7.1, F1, 0.95);
  t.rail(6.25, 7.02, X - T, 7.1, F1, 0.95);
  copper(t, -3.4, -2.6, F1, F2 - 0.25);
  copper(t, 0, -2.6, F1, F2 - 0.25);
  copper(t, 3.4, -2.6, F1, F2 - 0.25);
  t.flight('s', stair2[0], -6.0, stair2[2], stair2[3], F1, F2, { mat: 'planks' });
  climbRail(t, 'z', -6.2, -6.0, -1.5, F1, F2);
  // The cooler: a wide shallow tray on legs, where the wort stands.
  t.box(-4.8, F1 + 0.75, 3.6, -0.4, F1 + 1.0, 6.6, 'iron', null, COPPER);
  for (const [x, z] of [[-4.7, 3.7], [-0.5, 3.7], [-4.7, 6.5], [-0.5, 6.5]]) t.trim(x - 0.06, F1, z - 0.06, x + 0.06, F1 + 0.75, z + 0.06, 'darkWood', TIMBER);
  sacks(t, 1.6, 6.8, 3.8, 8.2, F1, 0.9, HOP);
  sacks(t, 1.9, 5.7, 3.3, 6.8, F1, 0.5, HOP);
  t.thing('barrel', -6.6, 7.6, F1);
  t.thing('barrel', -5.8, 7.9, F1);
  t.thing('crate', 5.2, -7.4, F1);
  t.thing('table', 4.6, 0.6, F1, { rot: 90 });
  t.thing('jug', 4.6, 0.4, F1 + 0.77);
  t.thing('stool', 3.7, 0.9, F1);
  for (const [x, z] of [[-3.4, 1.4], [3.0, 3.6], [0, -6.4], [-5.2, -7.2]]) lantern(t, x, z, F2 - 0.9, 0.35);
  // ---- The mash floor.
  t.slab(-X, -Z, X, Z, F2, [stair2], 'floor');
  shell(t, -X, -Z, X, Z, F2, F3 - 0.25, {
    s: [tall(F2, -5.0), tall(F2, -1.8), tall(F2, 1.8), tall(F2, 5.0)],
    n: [tall(F2, -4.4), tall(F2, 0), tall(F2, 4.4)],
    w: [tall(F2, 2.6), tall(F2, 6.4)],
    e: [tall(F2, -5.6), tall(F2, 5.6)],
  }, { ...brick, wear: WEAR.brick });
  t.rail(-6.25, -6.4, -6.17, -1.5, F2, 0.95);
  t.rail(-X + T, -6.48, -6.25, -6.4, F2, 0.95);
  vat(t, -1.6, 4.0, F2, 1.5, 1.4, false);
  vat(t, 2.6, -5.2, F2, 1.5, 1.4, false);
  // The grist comes down a wooden spout from the loft into each tun.
  for (const [x, z] of [[-1.6, 4.0], [2.6, -5.2]]) {
    t.trim(x - 0.3, F2 + 2.0, z - 0.3, x + 0.3, F3 - 0.25, z + 0.3, 'darkWood', PALE);
    t.trim(x - 0.16, F2 + 1.5, z - 0.16, x + 0.16, F2 + 2.0, z + 0.16, 'darkWood', PALE);
  }
  t.flight('n', stair3[0], stair3[1], stair3[2], 2.5, F2, F3, { mat: 'planks' });
  climbRail(t, 'z', 6.2, 2.5, -2.0, F2, F3);
  sacks(t, -7.3, 3.0, -5.6, 5.4, F2, 1.1);
  sacks(t, -4.0, -8.3, -1.6, -7.0, F2, 0.8);
  t.thing('barrel', 5.0, 7.4, F2);
  t.thing('crate', -6.8, 7.6, F2);
  t.thing('crate', 6.6, -7.6, F2);
  t.thing('stool', 0.8, 0.6, F2);
  for (const [x, z] of [[-3.6, 0], [2.4, 2.0], [0, -7.0]]) lantern(t, x, z, F3 - 0.9, 0.35);
  // ---- The malt loft, under the roof: sacks in stacks, the mill, the hoist's door over the yard.
  t.slab(-X, -Z, X, Z, F3, [stair3], 'floor');
  shell(t, -X, -Z, X, Z, F3, top, {
    s: [{ at: -3.6, w: 1.5, y0: F3, y1: F3 + 2.2 }, tall(F3, 1.6), tall(F3, 5.2)],
    n: [tall(F3, -4.4), tall(F3, 4.4)],
    w: [tall(F3, -3.0), tall(F3, 4.0)],
    e: [tall(F3, -6.0), tall(F3, 6.0)],
  }, { ...brick, wear: WEAR.brick });
  t.rail(6.17, -2.0, 6.25, 2.9, F3, 0.95);
  t.rail(6.25, 2.82, X - T, 2.9, F3, 0.95);
  sacks(t, -7.3, -8.3, -4.6, -6.4, F3, 1.3);
  sacks(t, -7.3, -6.4, -5.8, -4.6, F3, 0.8);
  sacks(t, -1.0, -3.4, 1.4, -1.8, F3, 1.1);
  sacks(t, 2.6, 5.4, 4.8, 7.2, F3, 1.0);
  sacks(t, -6.9, 4.6, -5.2, 7.6, F3, 0.9);
  t.box(-0.9, F3, 2.2, 0.9, F3 + 1.5, 3.8, 'darkWood', null, PALE); // the mill
  t.trim(-0.6, F3 + 1.5, 2.5, 0.6, F3 + 2.2, 3.5, 'darkWood', TIMBER);
  t.p.trim.push({ along: true, x: 1.0, y: F3 + 0.9, z0: 2.7, z1: 2.9, r: 0.55, mat: 'iron', tint: INK, sides: 14 });
  t.thing('table', 4.2, -5.4, F3);
  t.thing('chair', 4.2, -6.1, F3, { rot: 180 });
  t.thing('bottle', 4.4, -5.4, F3 + 0.77);
  t.thing('trunk', 6.6, -7.9, F3);
  t.thing('barrel', -2.0, 7.9, F3);
  t.thing('crate', 0.6, 7.8, F3);
  for (const [x, z] of [[-3.0, 2.0], [3.4, -2.6], [0, -7.0], [3.0, 6.0]]) lantern(t, x, z, top - 0.9, 0.35);
  // The hoist: a beam out over the yard with its rope, and a ladder up the wall to the door it serves.
  t.trim(-3.75, F3 + 2.4, Z - 0.2, -3.45, F3 + 2.62, Z + 1.7, 'darkWood', TIMBER);
  t.pole(-3.6, F3 + 0.4, F3 + 2.4, Z + 1.4, 0.02, 'iron', INK);
  t.trim(-3.9, F3 - 0.4, Z + 1.1, -3.3, F3 + 0.4, Z + 1.7, 'cloth', SACK);
  p.ladders.push({ id: 'hoist', x: -3.6, z: Z + 0.05, y0: 0, y1: F3, face: 'n' });
  // The roof: steep, of slate, with a lantern on its ridge to let the steam out.
  hipped(t, -X, -Z, X, Z, top, 4.2, { over: 0.5, tint: SLATE });
  t.box(-1.4, top + 0.14, -1.4, 1.4, top + 5.4, 1.4, 'planks', 'hid');
  t.trim(-1.5, top + 3.2, -1.5, 1.5, top + 5.4, 1.5, 'cream', WHITE);
  for (const s of [-1, 1]) {
    t.trim(-1.1, top + 4.5, s * 1.5, 1.1, top + 5.1, s * 1.53, 'iron', SOOT);
    t.trim(s * 1.5, top + 4.5, -1.1, s * 1.53, top + 5.1, 1.1, 'iron', SOOT);
  }
  t.p.trim.push({ hip: [-1.9, -1.9, 1.9, 1.9], y0: top + 5.4, y1: top + 6.8, in: [1.9, 1.9], mat: 'iron', tint: [0.5, 0.82, 0.7], sky: 1 });
  t.pole(0, top + 6.8, top + 7.8, 0, 0.04, 'iron', BRASS);
  // Stone courses and a band under the eaves, for the eye.
  for (const y of [F1 - 0.12, F2 - 0.12, F3 - 0.12, top - 0.3]) {
    if (y > hill) t.trim(-X - 0.05, y, -Z - 0.05, X + 0.05, y + 0.18, -Z, 'stone', [1.1, 1.06, 0.98]);
    t.trim(-X - 0.05, y, Z, X + 0.05, y + 0.18, Z + 0.05, 'stone', [1.1, 1.06, 0.98]);
    t.trim(-X - 0.05, y, -Z, -X, y + 0.18, Z, 'stone', [1.1, 1.06, 0.98]);
    t.trim(X, y, -Z, X + 0.05, y + 0.18, Z, 'stone', [1.1, 1.06, 0.98]);
  }
  lantern(t, -1.9, Z + 0.16, G + 2.6);
  lantern(t, 1.9, Z + 0.16, G + 2.6);
  lantern(t, -3.0, -Z - 0.16, F1 + 2.3);
  p.rooms.push(
    { name: 'fermenting floor', rect: [-X, MID, X, Z], y: G },
    { name: 'cold cellars', rect: [-X, -Z, X, MID], y: G },
    { name: "the brewer's vault", rect: [-1.9, NOOK, 1.9, -Z], y: G },
    { name: 'copper hall', rect: [-X, -Z, X, Z], y: F1 },
    { name: 'mash floor', rect: [-X, -Z, X, Z], y: F2 },
    { name: 'malt loft', rect: [-X, -Z, X, Z], y: F3 },
  );
  t.post('gate', 0, Z + 2.2, 180, 0);
  t.post('vats', 0.6, 6.4, 180, G);
  t.post('vats west', -3.3, 8.0, 90, G);
  t.post('cellar', 0, -1.6, 180, G);
  t.post('cellar deep', 0.6, -6.4, 180, G);
  t.post('coppers', -1.7, 1.0, 180, F1);
  t.post('coppers east', 5.0, -5.6, 90, F1);
  t.post('hill door', -4.4, -7.4, 0, F1);
  t.post('mash', 0.6, -0.6, 180, F2);
  t.post('mash west', -4.6, 6.6, 90, F2);
  t.post('loft', 2.4, 0.6, 180, F3);
  t.post('loft north', -2.6, -5.4, 180, F3);
  t.post('hoist', -3.6, 7.4, 180, F3);
  t.post('boss', 4.2, -3.9, 180, F3);
});

/** The malt house on the hill: a long low floor where the barley grows, and the kiln at its end with its tall cap. */
const malthouse = plan('The malt house', [15.4, 12.6, 8.2], { coat: '#b89a78', post: [0.5, 0.4, 0.34] }, (t) => {
  const [x0, x1, z0, z1] = [-7, 3, -3.3, 3.3];
  const [k0, k1] = [3, 7.2]; // the kiln
  const top = FL + 2.6;
  const KT = FL + 5.4;
  const brick = { w: 0.36, mat: 'stone', tint: BRICK };
  base(t, x0, z0, k1, z1, 'stone');
  shell(t, x0, z0, x1, z1, FL, top, {
    s: [door(FL, -4.6, { id: 'door', w: 1.3, h: 2.1, open: true }), pane(FL, -1.6, 1.0, 1.0, 2.0), pane(FL, 1.0, 1.0, 1.0, 2.0)],
    n: [pane(FL, -5.0, 1.0, 1.0, 2.0), pane(FL, -2.0, 1.0, 1.0, 2.0), pane(FL, 1.0, 1.0, 1.0, 2.0)],
    w: [door(FL, 0.8, { id: 'west', w: 1.2, h: 2.05 })],
    e: [arch(FL, -0.2, 1.2, 2.1)],
  }, { ...brick, wear: WEAR.plain });
  gable(t, x0, z0, x1, z1, top, 2.0, 'x', { over: 0.4 });
  // The growing floor: barley spread a hand deep, in beds, with the rakes and shovels.
  for (const [a, b] of [[-6.2, -3.4], [-2.6, 0.2]]) t.trim(a, FL, -2.6, b, FL + 0.08, 0.6, 'cloth', STRAW, 0.5);
  t.trim(-2.6, FL, 1.4, 2.0, FL + 0.08, 2.7, 'cloth', STRAW, 0.5);
  sacks(t, -6.5, 1.6, -5.2, 2.8, FL, 0.8);
  t.thing('barrel', 2.2, -2.5, FL);
  t.thing('crate', -3.0, 2.4, FL);
  for (const x of [-5.6, -2.0, 1.4]) lantern(t, x, 0.2, top - 0.5, 0.3);
  // The kiln: a square tower, the fire below, the malt on a floor of tiles above it, the cap that draws the smoke.
  shell(t, k0, z0 + 0.4, k1, z1 - 0.4, FL, KT, { s: [door(FL, 5.6, { id: 'kiln', w: 1.2, h: 2.0 })], e: [pane(FL, 1.9, 0.7, 1.4, 2.2)], w: [arch(FL, -0.2, 1.2, 2.1)] }, brick);
  t.box(k0 + 1.7, FL, -1.2, k1 - 0.6, FL + 1.1, 1.2, 'stone', null, BRICK_DARK);
  t.trim(k0 + 2.0, FL + 0.25, 1.2, k1 - 0.9, FL + 0.8, 1.24, 'glow', WARM, 1);
  t.lamp(k0 + 2.65, 1.29, FL + 0.67, 'fire');
  t.p.trim.push({ hip: [k0 - 0.3, z0 + 0.1, k1 + 0.3, z1 - 0.1], y0: KT + 0.14, y1: KT + 3.6, in: [1.7, 2.0], mat: 'roof', tint: SLATE, sky: 1 });
  t.box(k0 - 0.3, KT, z0 + 0.1, k1 + 0.3, KT + 0.14, z1 - 0.1, 'roof', null, SLATE);
  t.box((k0 + k1) / 2 - 0.5, KT + 0.14, -0.5, (k0 + k1) / 2 + 0.5, KT + 4.4, 0.5, 'planks', 'hid');
  t.trim((k0 + k1) / 2 - 0.55, KT + 3.4, -0.55, (k0 + k1) / 2 + 0.55, KT + 4.4, 0.55, 'cream', WHITE);
  t.p.trim.push({ hip: [(k0 + k1) / 2 - 0.8, -0.8, (k0 + k1) / 2 + 0.8, 0.8], y0: KT + 4.4, y1: KT + 5.2, in: [0.8, 0.8], mat: 'roof', tint: SLATE, sky: 1 });
  lantern(t, -4.6, z1 + 0.16, FL + 2.2);
  t.room('malt floor', x0, z0, x1, z1, FL);
  t.room('kiln', k0, z0 + 0.4, k1, z1 - 0.4, FL);
  t.post('door', -4.6, z1 + 1.5, 180, 0);
  t.post('floor', -1.0, -0.8, 180, FL);
  t.post('kiln', 5.0, 2.2, 180, FL);
  t.post('west', x0 - 1.4, 0.8, 90, 0);
});

/** The engine house: the boiler in its brick bed, the engine with its great wheel, the coal, and the tall chimney. */
const enginehouse = plan('The engine house', [12, 19, 10.2], { coat: '#a98b6a' }, (t) => {
  const [x0, x1, z0, z1] = [-4.5, 4.5, -3.5, 3.5];
  const top = FL + 3.6;
  const brick = { w: 0.4, mat: 'stone', tint: BRICK };
  base(t, x0, z0, x1, z1, 'stone');
  shell(t, x0, z0, x1, z1, FL, top, {
    s: [door(FL, -2.6, { id: 'door', w: 1.5, h: 2.3, open: true }), pane(FL, 1.6, 1.4, 0.9, 2.6)],
    n: [door(FL, -3.2, { id: 'coal', w: 1.2, h: 2.05 }), pane(FL, -0.6, 1.2, 0.9, 2.6)],
    w: [pane(FL, 0.6, 1.2, 0.9, 2.6)],
    e: [pane(FL, -1.0, 1.0, 0.9, 2.6)],
  }, { ...brick, wear: WEAR.brick });
  hipped(t, x0, z0, x1, z1, top, 2.0, { over: 0.4, tint: SLATE });
  // The boiler: a long drum in a bed of brick, its fire door to the south.
  t.box(1.3, FL, -2.9, 3.6, FL + 1.5, 1.4, 'stone', null, BRICK_DARK);
  t.p.trim.push({ along: true, x: 2.45, y: FL + 1.6, z0: -2.8, z1: 1.3, r: 0.8, mat: 'iron', tint: SOOT, sides: 14 });
  t.box(1.9, FL + 1.5, -2.7, 3.0, FL + 2.3, 1.2, 'iron', 'hid');
  t.trim(2.1, FL + 0.3, 1.4, 2.8, FL + 0.85, 1.44, 'glow', WARM, 1);
  t.lamp(2.45, 1.49, FL + 0.72, 'fire');
  t.pole(2.45, FL + 2.4, top, -2.2, 0.16, 'iron', SOOT);
  // The engine: a bed, a cylinder, and the wheel that takes its push.
  t.box(-3.4, FL, -1.6, -0.6, FL + 0.6, -0.5, 'stone', null, [0.8, 0.8, 0.8]);
  t.p.trim.push({ across: true, x0: -3.2, x1: -1.9, y: FL + 0.95, z: -1.05, r: 0.3, mat: 'iron', tint: [0.3, 0.44, 0.4], sides: 12 });
  t.cross(-1.9, -1.0, FL + 0.95, -1.05, 0.05, 'iron', BRASS);
  t.p.trim.push({ along: true, x: -0.95, y: FL + 1.25, z0: -0.72, z1: -0.56, r: 1.15, mat: 'iron', tint: INK, sides: 18 });
  t.p.trim.push({ along: true, x: -0.95, y: FL + 1.25, z0: -0.76, z1: -0.52, r: 0.18, mat: 'iron', tint: BRASS, sides: 10 });
  t.box(-1.3, FL + 0.6, -0.8, -0.6, FL + 2.3, -0.48, 'iron', 'hid');
  t.bar(-0.95, FL + 1.25, -1.6, -0.3, 0.06, 'iron', INK);
  // The coal, by the fire door (it lay behind the south door, which opened onto the heap).
  t.box(2.2, FL, 2.25, 4.25, FL + 0.8, 3.25, 'stone', null, SOOT);
  t.trim(2.5, FL + 0.8, 2.45, 3.95, FL + 1.1, 3.1, 'stone', SOOT);
  t.thing('crate', 0.2, 2.6, FL);
  t.thing('barrel', -0.4, -2.8, FL);
  t.thing('stool', 0.6, 0.4, FL);
  lantern(t, -1.2, 0.8, top - 0.6, 0.4);
  lantern(t, -2.6, z1 + 0.16, FL + 2.5);
  // The chimney at the north-east corner: a square foot, a round stack that thins as it climbs.
  const [cx, cz] = [x1 + 0.2, z0 - 0.3];
  t.box(cx - 1.1, 0, cz - 1.1, cx + 1.1, 3.2, cz + 1.1, 'stone', null, BRICK);
  t.box(cx - 0.7, 3.2, cz - 0.7, cx + 0.7, 17.6, cz + 0.7, 'stone', 'hid');
  t.p.trim.push({ up: true, x: cx, y0: 3.2, y1: 17.6, z: cz, r: 0.95, r1: 0.62, mat: 'stone', tint: BRICK, sides: 12 });
  t.p.trim.push({ up: true, x: cx, y0: 17.6, y1: 18.0, z: cz, r: 0.74, r1: 0.74, mat: 'stone', tint: BRICK_DARK, sides: 12 });
  t.room('engine house', x0, z0, x1, z1, FL);
  t.post('door', -2.6, z1 + 1.6, 180, 0);
  t.post('engine', -2.2, 0.6, 180, FL);
  t.post('boiler', 0.4, -1.4, 90, FL);
  t.post('coal', -3.2, z0 - 1.5, 0, 0);
});

/** The ice house: thick walls and a low door, the lake's ice of last winter under straw, and what is kept cold. */
const icehouse = plan('The ice house', [6.2, 4.6, 6.2], { coat: null }, (t) => {
  const [x0, x1, z0, z1] = [-2.6, 2.6, -2.6, 2.6];
  const top = 2.5;
  t.box(x0, -0.7, z0, x1, 0.05, z1, 'stone');
  shell(t, x0, z0, x1, z1, 0.05, top, { w: [door(0.05, 0.4, { id: 'door', w: 1.2, h: 1.9 })] }, { w: 0.55, mat: 'stone', wear: WEAR.cold });
  hipped(t, x0, z0, x1, z1, top, 1.5, { over: 0.3 });
  for (const [a, b, h] of [[-1.9, -0.2, 1.0], [-0.2, 1.4, 0.7]]) {
    t.box(a, 0.05, -1.9, b, 0.05 + h, -0.5, 'glass', null, ICE);
    t.trim(a + 0.05, 0.05 + h, -1.85, b - 0.05, 0.05 + h + 0.12, -0.55, 'cloth', STRAW, 0.4);
  }
  t.box(0.3, 0.05, 0.9, 1.9, 0.75, 1.9, 'glass', null, ICE);
  t.thing('crate', -1.3, 1.3, 0.05);
  t.thing('bottle', -1.3, 1.3, 0.95);
  lantern(t, -0.4, 0.4, top - 0.4, 0.2);
  t.room('ice house', x0, z0, x1, z1, 0.05);
  t.post('door', x0 - 1.4, 0.4, 90, 0);
});

/** Where the great wheel hangs in the wheel house's own metres: its axle runs east and west. The level turns it. */
export const WHEEL = { x: -2.7, y: 0.2, r: 3.3, wide: 1.3 };

/** The wheel house on the bank of the race: the great wheel in the water beside it, that drives the pumps. */
const wheelhouse = plan('The wheel house', [9, 8, 6], { coat: '#8a6c52' }, (t) => {
  const [x0, x1, z0, z1] = [-1.0, 3.6, -2.2, 2.2];
  const top = FL + 2.9;
  base(t, x0, z0, x1, z1);
  shell(t, x0, z0, x1, z1, FL, top, { e: [door(FL, 0.6, { id: 'door', w: 1.2, h: 2.05 })], s: [pane(FL, 1.4, 1.0, 1.0, 2.1)], n: [pane(FL, 1.4, 1.0, 1.0, 2.1)] }, { wear: WEAR.plain });
  gable(t, x0, z0, x1, z1, top, 1.9, 'x', { over: 0.4 });
  // The wheel: its axle comes out of the west wall, and it stands in the race with its feet in the water.
  const { x: wx, y: wy, r: R, wide } = WHEEL;
  t.box(wx - wide / 2 - 0.1, wy - R, -R * 0.72, wx + wide / 2 + 0.1, wy + R, R * 0.72, 'wood', 'hid');
  t.box(wx - wide / 2 - 0.1, wy - R * 0.72, -R, wx + wide / 2 + 0.1, wy + R * 0.72, R, 'wood', 'hid');
  // Its far bearing, on a post in the water.
  t.box(-4.0, -4, -0.2, -3.7, wy + 0.3, 0.2, 'wood');
  // Inside: the shaft, a toothed wheel, the pump's beam.
  t.cross(x0 + 0.3, 2.2, FL + 0.9, 0, 0.1, 'iron', INK);
  t.p.trim.push({ across: true, x0: 1.2, x1: 1.4, y: FL + 0.9, z: 0, r: 0.75, mat: 'iron', tint: INK, sides: 14 });
  t.box(1.0, FL, -0.9, 1.6, FL + 1.7, 0.9, 'iron', 'hid');
  t.box(2.3, FL, -1.6, 3.1, FL + 1.3, -0.8, 'iron', null, [0.3, 0.44, 0.4]);
  t.thing('crate', 2.6, 1.5, FL);
  lantern(t, 1.9, 0.9, top - 0.6, 0.3);
  lantern(t, x1 + 0.16, 1.3, FL + 2.2);
  t.room('wheel house', x0, z0, x1, z1, FL);
  t.post('door', x1 + 1.4, 0.6, 270, 0);
});

/** The loading pier out from the brewery's quay (to +z): a crane, casks waiting, and the barge they go on. */
const pier = plan('The loading pier', [12, 7.4, 15], { coat: null }, (t) => {
  const p = t.p;
  const [x0, x1, z1] = [-2.4, 2.4, 14];
  t.box(x0, -0.3, 0, x1, 0, z1, 'floor', null, [0.9, 0.84, 0.76]);
  for (const z of [1.5, 5.5, 9.5, 13.6]) {
    for (const s of [-1, 1]) t.box(s * 2.15 - 0.14, -4, z - 0.14, s * 2.15 + 0.14, z === 13.6 ? 0.8 : -0.3, z + 0.14, 'wood');
    t.trim(x0 - 0.1, -0.52, z - 0.1, x1 + 0.1, -0.3, z + 0.1, 'darkWood', TIMBER);
  }
  t.rail(x0, 0, x0 + 0.08, 9.0, 0, 1.0);
  p.ladders.push({ id: 'ladder', x: -1.2, z: z1 + 0.05, y0: -3.2, y1: 0, face: 'n' });
  // The crane: a post, a jib out over the barge, a cask on its rope.
  t.box(1.6, 0, 6.4, 2.0, 4.2, 6.8, 'wood');
  t.trim(1.7, 3.9, 6.5, 5.6, 4.15, 6.7, 'darkWood', TIMBER);
  t.trim(1.75, 2.6, 6.55, 1.95, 2.8, 6.65, 'darkWood', TIMBER);
  t.pole(5.2, 1.9, 3.9, 6.6, 0.02, 'iron', INK);
  t.pole(5.2, 0.95, 1.9, 6.6, 0.33, 'darkWood', [0.95, 0.76, 0.54], 0.33);
  caskRow(t, -2.2, 9.6, -0.9, 12.7, 0, 2);
  caskRow(t, 0.4, 2.2, 1.7, 5.3, 0, 1);
  t.thing('barrel', 1.5, 10.6, 0);
  t.thing('barrel', 1.6, 11.5, 0);
  t.thing('crate', -1.6, 3.6, 0);
  lampPost(t, -2.1, 0.5, 0, 2.9);
  lampPost(t, 2.1, 13.5, 0, 2.9);
  // The barge, low in the water beside the pier: a deck with a hold open in the middle, a plank down to it.
  const [b0, b1, c0, c1] = [2.9, 6.3, 2.6, 12.6];
  const D = -0.15; // its deck (the lake stands 0.6 under the pier)
  const H = -0.5; // the floor of its hold, a hand over the water
  t.box(b0, -1.3, c0, b1, D, c0 + 2.4, 'planks', null, [0.74, 0.62, 0.5]);
  t.box(b0, -1.3, c1 - 2.4, b1, D, c1, 'planks', null, [0.74, 0.62, 0.5]);
  t.box(b0, -1.3, c0 + 2.4, b0 + 0.7, D, c1 - 2.4, 'planks', null, [0.74, 0.62, 0.5]);
  t.box(b1 - 0.7, -1.3, c0 + 2.4, b1, D, c1 - 2.4, 'planks', null, [0.74, 0.62, 0.5]);
  t.box(b0 + 0.7, -1.3, c0 + 2.4, b1 - 0.7, H, c1 - 2.4, 'planks', null, [0.6, 0.5, 0.42]);
  for (const [u0, w0, u1, w1] of [[b0, c0, b1, c0 + 0.12], [b0, c1 - 0.12, b1, c1], [b1 - 0.12, c0, b1, c1]]) t.box(u0, D, w0, u1, D + 0.4, w1, 'planks', null, [0.62, 0.74, 0.72]);
  t.flight('w', x1, 3.0, b0, 4.0, D, 0, { base: -0.75 });
  t.flight('n', b0 + 0.7, c0 + 2.4, b0 + 1.5, c0 + 3.0, H, D, { base: -1.3 });
  cask(t, 4.9, 6.9, H, false, 0.4, 1.0);
  cask(t, 4.9, 8.1, H, false, 0.4, 1.0);
  t.box(4.5, H, 6.4, 5.3, H + 0.7, 8.6, 'darkWood', 'hid');
  t.thing('crate', 4.4, 9.6, H);
  t.thing('barrel', 5.4, 11.4, D);
  t.thing('crate', 3.6, 11.6, D);
  t.pole(4.6, D, D + 3.4, 2.9, 0.06, 'darkWood', TIMBER);
  t.room('barge', b0, c0, b1, c1, D);
  t.post('pier', 0, 7.6, 180, 0);
  t.post('end', 0.6, 12.4, 0, 0);
  t.post('barge', 5.5, 4.0, 0, D);
});

/** Hops on their poles: one row, a wall of leaves a man cannot see through or walk through, with gaps to slip by. */
const hopRow = plan('A row of hops', [19, 4.4, 1.2], { coat: null }, (t) => {
  for (const [a, b] of [[-9, -3.6], [-2.4, 3.0], [4.2, 9]]) {
    t.box(a, 0, -0.28, b, 3.5, 0.28, 'plant', null, HOP);
    t.trim(a + 0.2, 3.5, -0.2, b - 0.2, 3.8, 0.2, 'plant', [0.5, 0.68, 0.34]);
    for (let x = a + 0.4; x < b; x += 1.3) t.trim(x - 0.14, 0.3 + ((x * 7) % 3) * 0.4, -0.36, x + 0.14, 2.6 + ((x * 5) % 3) * 0.3, 0.36, 'plant', [0.36, 0.52, 0.26]);
  }
  for (const x of [-9, -3, 3, 9]) t.trim(x - 0.05, 0, -0.05, x + 0.05, 4.1, 0.05, 'darkWood', TIMBER);
  t.trim(-9, 4.02, -0.02, 9, 4.06, 0.02, 'iron', INK);
});

/** Tables under lamps where the brewery's people sat of an evening. */
const beerGarden = plan('The beer garden', [14, 4, 9], { coat: null }, (t) => {
  laid(t, -4.4, -2.0, 0);
  laid(t, 0.2, 1.6, 0, 3);
  laid(t, 4.4, -1.8, 0, 2);
  t.thing('bench', -4.6, 2.6, 0);
  t.thing('bench', 4.2, 2.8, 0);
  t.box(-0.9, 0, -3.9, 0.9, 0.5, -3.2, 'darkWood', null, TIMBER);
  cask(t, 0, -3.55, 0.5, true, 0.36, 0.9);
  t.thing('glass', 0.7, -3.4, 0.5);
  const P = [[-6.6, -4.0], [6.6, -4.0], [-6.6, 4.0], [6.6, 4.0]];
  for (const [x, z] of P) lampPost(t, x, z, 0, 3.2);
  bunting(t, -6.6, -4.0, 6.6, -4.0, 2.9);
  bunting(t, -6.6, 4.0, 6.6, 4.0, 2.9);
  t.post('garden', -1.6, 0.2, 90, 0);
  t.post('garden east', 3.0, 0.6, 90, 0);
});

// ---------------------------------------------------------------------------------------------------------------

export const LAKE = {
  'lake-stone-bridge': stoneBridge,
  'lake-covered-bridge': coveredBridge,
  'lake-trestle': trestle,
  'lake-fair': fair,
  'lake-cottage': cottage('A cottage', 7.6, 6.4, { coat: '#e4dbc4', lit: true }),
  'lake-cottage-small': cottage('A small cottage', 6.4, 5.4, { coat: '#d6c6a4', wear: WEAR.green, door: -1.0, rug: [0.56, 0.4, 0.3] }),
  'lake-cottage-long': cottage('A long cottage', 9.2, 6.6, { coat: '#c9d1c4', wear: WEAR.blue, door: 1.2, lit: true, rug: [0.36, 0.44, 0.56] }),
  'lake-bakery': cottage('The bakery', 7.8, 6.6, { coat: '#e9dcb8', kind: 'bakery', wear: WEAR.plain, door: -1.6 }),
  'lake-school': cottage('The school', 8.6, 7.4, { coat: '#ead9c0', kind: 'school', wear: WEAR.plain, back: false }),
  'lake-brewers-house': cottage("The brewer's house", 9.6, 7.2, { coat: '#eee6d2', wear: WEAR.ochre, door: -1.4, lit: true, rug: [0.5, 0.3, 0.26] }),
  'lake-inn': inn,
  'lake-church': church,
  'lake-jetty': jetty,
  'lake-cooperage': cooperage,
  'lake-cask-yard': caskYard,
  'lake-brewhouse': brewhouse,
  'lake-malthouse': malthouse,
  'lake-enginehouse': enginehouse,
  'lake-icehouse': icehouse,
  'lake-wheelhouse': wheelhouse,
  'lake-pier': pier,
  'lake-hop-row': hopRow,
  'lake-beer-garden': beerGarden,
};

/** The brewhouse's own measures, for the level that sets it into the hill (the lake level in src/data/levels). */
export const BREWHOUSE = BW;

// Virgil, AD draws all of them (assets/models/lake/plans.js).
for (const p of Object.values(LAKE)) p.drawn = true;
