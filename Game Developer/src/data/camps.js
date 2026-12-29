// Pieces that stand by the way: a watch walk of timber in a gully, a cabin that was burnt down, a gold digger's sluice, racks of
// drying hay, a coach, a wagon packed in a hurry, a loft full of hops. Robin, 2026-12-28: "Go through the levels one by one and see
// what improvements you can make to the art and layouts". Each stands where tools/walk.mjs found nothing to hide behind, nothing
// to look at or only one way through. What they are, every size and every place is Wade, GD's ("mine"); the look stands in until
// Virgil, AD's.
//
// They are plans in the form of the houses with rooms (src/data/houses.js) with no walls to speak of; a level sets one down under
// `houses`. In a plan: x east, y up, z south, in metres, the origin on the ground in the middle.

import { plan, climbRail, lantern } from './grand.js';

const TIMBER = [0.74, 0.6, 0.46];
const GREY = [0.66, 0.62, 0.56]; // wood that has stood in the weather
const SOOT = [0.2, 0.19, 0.19];
const CHAR = [0.34, 0.27, 0.24];
const IRON = [0.34, 0.34, 0.36];
const HAY = [0.8, 0.7, 0.56];
const SACK = [0.9, 0.84, 0.74];
const WET = [0.42, 0.56, 0.6];
const HOPS = [0.56, 0.66, 0.34];
const RED = [0.56, 0.2, 0.15];

const paint = { coat: '#8f7352', post: [0.8, 0.66, 0.5] };

/** Legs under a walk, two and two with a beam across and boards nailed over them. */
function legs(t, along, at, c0, c1, top) {
  for (const c of [c0 + 0.12, c1 - 0.12]) {
    if (along === 'x') t.box(at - 0.1, 0, c - 0.1, at + 0.1, top, c + 0.1, 'post');
    else t.box(c - 0.1, 0, at - 0.1, c + 0.1, top, at + 0.1, 'post');
  }
  if (along === 'x') t.trim(at - 0.07, top - 0.22, c0 - 0.12, at + 0.07, top, c1 + 0.12, 'post', TIMBER);
  else t.trim(c0 - 0.12, top - 0.22, at - 0.07, c1 + 0.12, top, at + 0.07, 'post', TIMBER);
}

/** One full sack lying along x: round, a little pinched at its ends. */
function sack(t, x0, x1, y, z, r, tint) {
  const e = Math.min(0.07, (x1 - x0) * 0.2);
  t.cross(x0 + e, x1 - e, y + r, z, r, 'cloth', tint);
  t.cross(x0, x1, y + r, z, r * 0.72, 'cloth', tint.map((v) => v * 0.86));
}

/** Sandbags laid like bricks along x, two deep: something to kneel behind. */
function sacks(t, x0, x1, z, y, rows = 2) {
  const R = 0.14;
  t.box(x0, y, z - 0.24, x1, y + rows * R * 1.7, z + 0.24, 'cloth', 'hid');
  const n = Math.max(1, Math.round((x1 - x0) / 0.5));
  const w = (x1 - x0) / n;
  for (let r = 0; r < rows; r++) for (let i = 0; i < n - (r % 2); i++) for (const s of [-1, 1]) {
    const x = x0 + w * (i + (r % 2) * 0.5);
    const k = 0.62 + ((i * 7 + r * 5 + s) % 5) * 0.05;
    sack(t, x + 0.01, x + w - 0.01, y + r * R * 1.7, z + s * 0.12, R, SACK.map((v) => v * k));
  }
}

/** A wheel that stands along z, its axle along x: tyre, spokes seen as a paler ring, hub. */
function wheel(t, x, y, z, r, out) {
  t.cross(x - 0.045, x + 0.045, y, z, r, 'darkWood', [0.5, 0.4, 0.32]);
  t.cross(x + out * 0.03 - 0.02, x + out * 0.03 + 0.02, y, z, r - 0.07, 'darkWood', [0.13, 0.11, 0.1]);
  for (const [dy, dz] of [[1, 0], [0, 1]]) t.trim(x + out * 0.05 - 0.015, y - dy * (r - 0.08) - dz * 0.035, z - dz * (r - 0.08) - dy * 0.035, x + out * 0.05 + 0.015, y + dy * (r - 0.08) + dz * 0.035, z + dz * (r - 0.08) + dy * 0.035, 'planks', [1.05, 0.84, 0.58]);
  t.cross(x - 0.09, x + 0.09, y, z, 0.13, 'iron', IRON);
}

/**
 * The gang's watch walk: a stair up, a walk of planks along the rock 3 m over the gully, a roof of canvas half way, a second stair
 * down at its other end. He who takes it comes out over the men at the fire instead of in front of them.
 */
const H = 3;
const watchWalk = plan('The watch walk', [36, 6, 5], paint, (t) => {
  // From the east: the stair, the long walk (z -2 to 0), a corner to the north, the short walk (z 1 to 3), the stair down.
  t.flight('w', 13.4, -1.9, 18, -0.3, 0, H, { mat: 'planks', tint: GREY });
  climbRail(t, 'x', -0.24, 18, 13.4, 0, H);
  t.box(-3.2, H - 0.16, -2, 13.4, H, 0, 'planks', null, TIMBER);
  t.box(-5.2, H - 0.16, -2, -3.2, H, 3, 'planks', null, TIMBER);
  t.box(-14, H - 0.16, 1, -5.2, H, 3, 'planks', null, TIMBER);
  t.flight('e', -18.6, 1.1, -14, 2.7, 0, H, { mat: 'planks', tint: GREY });
  climbRail(t, 'x', 2.76, -18.6, -14, 0, H);
  for (const x of [13.2, 9.6, 6, 2.4, -1.2]) legs(t, 'x', x, -2, 0, H - 0.16);
  for (const x of [-5.0, -8.2, -11.2, -13.8]) legs(t, 'x', x, 1, 3, H - 0.16);
  // Rails to the open side, with a gap where a man climbs down onto the crates.
  t.rail(-3.2, -0.08, 2.2, 0, H, 0.95);
  t.rail(3.8, -0.08, 9.0, 0, H, 0.95);
  t.rail(10.2, -0.08, 13.4, 0, H, 0.95);
  t.rail(-3.28, 0, -3.2, 3, H, 0.95);
  t.rail(-8.6, 2.92, -3.2, 3, H, 0.95);
  t.rail(-14, 2.92, -10.4, 3, H, 0.95);
  t.rail(-14, 1, -5.2, 1.08, H, 0.95);
  sacks(t, 2.3, 3.7, -0.24, H, 3);
  sacks(t, -10.3, -8.7, 2.76, H, 3);
  // The watchman's corner under a sheet of canvas.
  for (const [x, z] of [[-1.2, -1.9], [-1.2, -0.1], [2.0, -1.9], [2.0, -0.1]]) t.pole(x, H, H + 2.25 - (z > -1 ? 0.3 : 0), z, 0.05, 'post', TIMBER);
  t.box(-1.4, H + 2.25, -2, 2.2, H + 2.3, -0.9, 'cloth', null, [0.78, 0.82, 0.92]);
  t.box(-1.4, H + 2.08, -0.9, 2.2, H + 2.13, 0.3, 'cloth', null, [0.72, 0.76, 0.86]);
  t.thing('stool', 0.2, -1.4, H);
  t.thing('crate', 1.4, -1.5, H, { holds: 'ammo-rifle' });
  t.thing('bottle', 1.3, -1.4, H + 0.9);
  t.thing('bedroll', -0.7, -1.5, H, { rot: 90 });
  t.thing('barrel', 8.9, -1.6, H);
  t.thing('bucket', 7.9, -1.6, H);
  t.thing('barrel', -12.6, 1.4, H);
  lantern(t, 2.0, -0.2, H + 1.75);
  lantern(t, -13.6, 1.3, H + 1.5);
  t.pole(-13.6, H, H + 1.9, 1.16, 0.05, 'post', TIMBER);
  // On the ground below, what they hauled it up with.
  t.thing('crate', 3.0, 0.62, 0);
  t.thing('crate', 2.05, 0.7, 0);
  t.thing('crate', 2.6, 0.66, 0.9);
  t.thing('firewood', 7.4, -1.2, 0);
  t.thing('firewood', 6.3, -1.3, 0);
  t.post('watch', 0.6, -0.8, 180, H);
  t.post('corner', -4.2, 1.6, 180, H);
});

/** A cabin that was burnt: the chimney stands, and as much of the walls as a man can kneel behind. */
const burntCabin = plan('The burnt cabin', [8, 5, 7], { coat: '#4a3d36', post: CHAR }, (t) => {
  t.box(-3.3, 0, -2.7, 3.3, 0.12, 2.7, 'floor', null, [0.4, 0.36, 0.34]);
  // The chimney and its hearth, of field stone.
  t.box(-3.5, 0, -0.95, -2.5, 1.5, 0.95, 'stone', null, [0.62, 0.58, 0.55]);
  t.box(-3.4, 1.5, -0.65, -2.6, 3.9, 0.65, 'stone', null, [0.56, 0.52, 0.5]);
  t.trim(-3.52, 3.9, -0.78, -2.48, 4.08, 0.78, 'stone', [0.44, 0.42, 0.4]);
  t.trim(-2.52, 0.12, -0.55, -2.47, 1.05, 0.55, 'darkWood', SOOT);
  t.trim(-2.55, 1.18, -1.05, -2.3, 1.3, 1.05, 'darkWood', CHAR);
  // Walls: logs burnt off at their own heights.
  const wall = (x0, z0, x1, z1, highs) => {
    const n = highs.length;
    for (let i = 0; i < n; i++) {
      const [a, b] = [i / n, (i + 1) / n];
      const q = x1 - x0 > z1 - z0 ? [x0 + (x1 - x0) * a, z0, x0 + (x1 - x0) * b, z1] : [x0, z0 + (z1 - z0) * a, x1, z0 + (z1 - z0) * b];
      if (highs[i]) t.box(q[0], 0, q[1], q[2], highs[i], q[3], 'darkWood', null, i % 2 ? CHAR : SOOT);
    }
  };
  wall(-3.3, -2.8, 3.3, -2.56, [1.9, 1.7, 1.2, 1.25, 0.9, 1.0, 1.5, 1.7]);
  wall(3.06, -2.7, 3.3, 2.7, [1.6, 1.0, 0.95, 0.5, 0, 0, 1.1]);
  wall(-3.3, 2.56, 3.3, 2.8, [1.3, 1.1, 0, 0, 0.95, 1.0, 1.2, 1.4]);
  wall(-3.3, 0.95, -3.06, 2.7, [1.1, 1.0]);
  wall(-3.3, -2.7, -3.06, -0.95, [1.5, 1.2]);
  // What fell: the ridge beam over the back wall, rafters, a door.
  t.box(-1.7, 0.12, -2.56, -1.46, 0.4, 1.7, 'darkWood', null, SOOT);
  t.box(0.4, 0.12, 0.5, 2.9, 0.34, 0.72, 'darkWood', null, CHAR);
  t.trim(0.9, 0.12, -1.6, 1.08, 0.3, 0.4, 'darkWood', SOOT);
  t.trim(-0.9, 0.12, 3.0, 0.15, 0.18, 4.9, 'planks', [0.42, 0.36, 0.33]);
  // An iron stove and an iron bed are what a fire leaves.
  t.box(1.9, 0.12, -2.3, 2.7, 0.95, -1.7, 'iron', null, SOOT);
  t.pole(2.3, 0.95, 2.2, -2.0, 0.08, 'iron', SOOT);
  for (const [x, z] of [[-0.9, -2.3], [0.5, -2.3], [-0.9, -2.15], [0.5, -2.15]]) t.pole(x, 0.12, z < -2.2 ? 1.1 : 0.6, z, 0.025, 'iron', IRON);
  t.cross(-0.9, 0.5, 1.1, -2.3, 0.025, 'iron', IRON);
  t.cross(-0.9, 0.5, 0.6, -2.15, 0.025, 'iron', IRON);
  t.thing('pot', -2.0, 0.9, 0.12);
  t.thing('bucket', 2.4, 2.0, 0.12);
  t.thing('trunk', 1.0, 1.9, 0.12);
  lantern(t, -2.36, 0.7, 1.46); // somebody still lights it
});

/** A sluice: water runs down a trough on trestles over bars that catch the gold. Chest high at its head, knee high at its foot. */
const sluice = plan('The sluice', [12, 3, 3], paint, (t) => {
  const n = 5;
  for (let i = 0; i < n; i++) {
    const [x0, x1] = [-5 + i * 2, -5 + (i + 1) * 2];
    const y = 1.3 - i * 0.16;
    t.box(x0, y, -0.42, x1, y + 0.08, 0.42, 'planks', null, GREY);
    for (const s of [-1, 1]) t.box(x0, y, s * 0.42 - 0.04, x1, y + 0.36, s * 0.42 + 0.04, 'planks', null, i % 2 ? GREY : TIMBER);
    t.trim(x0, y + 0.08, -0.38, x1, y + 0.17, 0.38, 'cream', WET, 0.9);
    for (const u of [0.35, 0.95, 1.55]) t.trim(x0 + u, y + 0.08, -0.38, x0 + u + 0.07, y + 0.2, 0.38, 'darkWood', GREY);
    for (const z of [-0.36, 0.36]) t.box(x0 + 0.1, 0, z - 0.06, x0 + 0.22, y, z + 0.06, 'post');
    t.trim(x0 + 0.08, y * 0.45, -0.46, x0 + 0.24, y * 0.45 + 0.12, 0.46, 'post', TIMBER);
  }
  // The head box the water comes into, and the tub it leaves by.
  t.box(-6.1, 0, -0.62, -5, 1.9, 0.62, 'planks', null, GREY);
  t.trim(-6.0, 1.86, -0.52, -5.1, 1.915, 0.52, 'cream', WET, 0.9);
  for (const y of [0.4, 1.4]) t.trim(-6.14, y, -0.66, -4.98, y + 0.1, 0.66, 'iron', IRON);
  t.box(5.05, 0, -0.55, 6.0, 0.55, 0.55, 'planks', null, TIMBER);
  t.trim(5.12, 0.48, -0.48, 5.93, 0.5, 0.48, 'cream', WET, 0.9);
  t.thing('bucket', 5.4, 1.0, 0);
  t.thing('bucket', -4.2, 0.9, 0);
  t.thing('sacks', 1.6, 1.0, 0);
  t.thing('stool', 3.4, 1.0, 0);
  t.thing('barrel', -5.4, 1.25, 0);
  t.pole(3.0, 0, 2.1, -0.75, 0.05, 'post', TIMBER);
  lantern(t, 3.0, -0.6, 1.8);
});

/** Hay as it stands in every mountain meadow: heaped round a pole, fat at the hip and drawn in to a cap. Three of them, no two alike. */
const hayStooks = plan('The hay stooks', [7, 3, 5], paint, (t) => {
  for (const [x, z, h, r, k] of [[-2.1, 0.7, 2.5, 1.12, 1], [0.5, -1.0, 2.0, 0.98, 0.9], [2.5, 1.0, 2.25, 1.04, 1.06]]) {
    const hue = (v) => HAY.map((q) => q * k * v);
    t.pole(x, 0, h * 0.16, z, r * 0.86, 'hay', hue(0.8), r);
    t.pole(x, h * 0.16, h * 0.5, z, r, 'hay', hue(0.92), r * 0.9);
    t.pole(x, h * 0.5, h * 0.78, z, r * 0.9, 'hay', hue(1), r * 0.56);
    t.pole(x, h * 0.78, h, z, r * 0.56, 'hay', hue(1.1), 0.1);
    t.pole(x, h * 0.9, h + 0.45, z, 0.045, 'post', TIMBER);
    t.box(x - r * 0.78, 0, z - r * 0.78, x + r * 0.78, h * 0.74, z + r * 0.78, 'hay', 'hid');
  }
  // The forks are left standing in the last one.
  t.pole(3.75, 0, 1.6, 0.5, 0.025, 'post', TIMBER);
  t.trim(3.6, 1.55, 0.485, 3.9, 1.59, 0.515, 'iron', IRON);
  for (const x of [3.6, 3.74, 3.88]) t.trim(x, 1.57, 0.49, x + 0.02, 1.95, 0.51, 'iron', IRON);
  t.thing('firewood', -0.6, 1.9, 0);
  t.thing('bucket', 1.3, 0.6, 0);
});

/** The mountain meadow's own small things: a row of beehives on a bench, and a stone trough. */
const beehives = plan('The beehives', [4.4, 1.6, 1.2], paint, (t) => {
  t.box(-2.1, 0.35, -0.35, 2.1, 0.45, 0.35, 'planks', null, GREY);
  for (const x of [-1.9, 0, 1.9]) t.box(x - 0.08, 0, -0.3, x + 0.08, 0.35, 0.3, 'post');
  [[0.4, 0.62, 0.62], [0.9, 0.74, 0.4], [0.66, 0.5, 0.52], [0.52, 0.62, 0.42]].forEach((hue, i) => {
    const x = -1.55 + i * 1.03;
    t.box(x - 0.32, 0.45, -0.28, x + 0.32, 1.05, 0.28, 'cream', null, hue);
    t.trim(x - 0.4, 1.05, -0.36, x + 0.4, 1.13, 0.36, 'darkWood', TIMBER);
    t.trim(x - 0.16, 0.5, 0.28, x + 0.16, 0.54, 0.36, 'planks', TIMBER);
    t.trim(x - 0.1, 0.54, 0.28, x + 0.1, 0.57, 0.285, 'darkWood', SOOT);
  });
});

/** A mail coach with its trunks on the roof: high cover in the middle of an open place. */
const coach = plan('The coach', [2.6, 3.2, 5.4], paint, (t) => {
  t.box(-0.72, 0.86, -1.25, 0.72, 2.3, 1.15, 'planks', null, RED);
  t.trim(-0.78, 0.8, -1.32, 0.78, 0.92, 1.22, 'darkWood', [0.8, 0.6, 0.3]);
  t.trim(-0.86, 2.3, -1.42, 0.86, 2.38, 1.32, 'darkWood', [0.42, 0.34, 0.3]);
  for (const s of [-1, 1]) {
    // Its door with a window, two windows more, and gold lines.
    for (const [z0, z1] of [[-1.05, -0.62], [-0.22, 0.24], [0.6, 1.0]]) t.trim(s * 0.72, 1.55, z0, s * 0.735, 2.08, z1, 'darkWood', SOOT);
    for (const z of [-0.36, 0.36]) t.trim(s * 0.72, 0.94, z - 0.015, s * 0.74, 2.2, z + 0.015, 'cream', [1.0, 0.76, 0.32]);
    t.trim(s * 0.72, 1.38, -1.22, s * 0.74, 1.42, 1.12, 'cream', [1.0, 0.76, 0.32]);
    t.trim(s * 0.76, 0.5, -0.24, s * 1.02, 0.55, 0.24, 'iron', IRON);
    wheel(t, s * 0.98, 0.7, 1.35, 0.7, s);
    wheel(t, s * 0.92, 0.54, -1.5, 0.54, s);
    t.box(s * 0.98 - 0.06, 0, 0.65, s * 0.98 + 0.06, 1.35, 2.05, 'wood', 'hid');
    t.box(s * 0.92 - 0.06, 0, -2.04, s * 0.92 + 0.06, 1.05, -0.96, 'wood', 'hid');
  }
  // The driver's seat and its boot in front, the baggage boot behind.
  t.box(-0.62, 0.7, -2.05, 0.62, 1.5, -1.25, 'darkWood', null, [0.5, 0.38, 0.3]);
  t.trim(-0.66, 1.5, -1.95, 0.66, 1.62, -1.45, 'cloth', [0.4, 0.26, 0.2]);
  t.trim(-0.62, 0.92, -2.3, 0.62, 1.0, -2.02, 'planks', TIMBER);
  t.box(-0.6, 0.8, 1.15, 0.6, 1.55, 1.85, 'darkWood', null, [0.42, 0.32, 0.26]);
  t.trim(-0.05, 0.55, -4.4, 0.05, 0.65, -2.0, 'post', TIMBER); // its pole, the horses are in the stable
  // Trunks under a net on the roof.
  t.box(-0.6, 2.38, -0.9, 0.05, 2.84, 0.1, 'darkWood', null, [0.62, 0.42, 0.3]);
  t.box(0.12, 2.38, -0.7, 0.6, 2.72, 0.35, 'darkWood', null, [0.36, 0.42, 0.42]);
  t.box(-0.5, 2.38, 0.25, 0.1, 2.68, 1.0, 'cloth', null, SACK);
  for (const s of [-1, 1]) t.trim(s * 0.8 - 0.02, 2.38, -1.3, s * 0.8 + 0.02, 2.56, 1.2, 'iron', IRON);
  for (const s of [-1, 1]) {
    t.trim(s * 0.84 - 0.07, 1.7, -1.42, s * 0.84 + 0.07, 1.94, -1.28, 'glow', [1.9, 1.45, 0.8], 1);
    t.trim(s * 0.84 - 0.09, 1.94, -1.44, s * 0.84 + 0.09, 1.99, -1.26, 'iron', IRON);
  }
  t.lamp(0, -1.9, 1.8, 'lamp', true);
  t.thing('trunk', 1.7, 0.9, 0, { rot: 90 });
  t.thing('case', 1.65, 0.0, 0);
  t.thing('hatbox', 1.7, 0.9, 0.56);
  t.thing('bag', 1.4, -0.7, 0);
});

/** A wagon packed by people who were told the water is coming: their house on four wheels, and what they could not take beside it. */
const leaving = plan('The packed wagon', [6, 3.4, 5.4], paint, (t) => {
  t.box(-0.95, 0.78, -2.1, 0.95, 0.94, 2.1, 'planks', null, TIMBER);
  for (const s of [-1, 1]) t.box(s * 0.95 - 0.04, 0.94, -2.1, s * 0.95 + 0.04, 1.3, 2.1, 'planks', null, GREY);
  t.box(-0.95, 0.94, 2.06, 0.95, 1.3, 2.14, 'planks', null, GREY);
  for (const s of [-1, 1]) {
    wheel(t, s * 1.12, 0.62, 1.35, 0.62, s);
    wheel(t, s * 1.12, 0.52, -1.35, 0.52, s);
    t.box(s * 1.12 - 0.06, 0, 0.8, s * 1.12 + 0.06, 1.2, 1.9, 'wood', 'hid');
    t.box(s * 1.12 - 0.06, 0, -1.85, s * 1.12 + 0.06, 1.0, -0.85, 'wood', 'hid');
  }
  t.trim(-0.05, 0.55, -4.0, 0.05, 0.66, -2.1, 'post', TIMBER);
  // The load: a cupboard on its back, a table with its legs in the air, bedding, the good clock.
  t.box(-0.8, 0.94, 0.4, 0.7, 1.55, 1.95, 'darkWood', null, [0.66, 0.48, 0.36]);
  t.box(-0.72, 1.55, 0.6, 0.6, 1.64, 1.8, 'planks', null, TIMBER);
  for (const [x, z] of [[-0.62, 0.7], [0.5, 0.7], [-0.62, 1.7], [0.5, 1.7]]) t.trim(x - 0.04, 1.64, z - 0.04, x + 0.04, 2.36, z + 0.04, 'planks', TIMBER);
  t.box(-0.85, 0.94, -1.95, 0.85, 1.5, -0.5, 'cloth', null, [0.86, 0.84, 0.76]);
  t.trim(-0.88, 1.2, -1.3, 0.88, 1.53, -0.95, 'cloth', [0.3, 0.46, 0.46]);
  t.box(-0.3, 1.5, -1.8, 0.4, 1.86, -0.8, 'cloth', null, [0.56, 0.3, 0.24]);
  t.thing('chair', 0.1, -0.12, 0.94);
  t.thing('chair', -0.55, -0.1, 0.94, { rot: 90 });
  // Left beside the road.
  t.thing('clock', 2.3, -1.5, 0, { rot: 270 });
  t.thing('trunk', 2.0, 0.2, 0, { rot: 90 });
  t.thing('basket', 2.1, 1.1, 0);
  t.thing('chair', 2.3, 2.1, 0, { rot: 200 });
  t.thing('sofa', -2.4, 0.4, 0, { rot: 90 });
  t.thing('mirror', -1.02, -0.6, 1.0, { rot: 90 });
  t.thing('case', -1.7, -1.4, 0);
});

/**
 * The hop loft, on the brewery's upper floor (the plan's ground is that floor): sacks in heaps with a way between them, frames of
 * drying hops, a press with an iron screw.
 */
const hopLoft = plan('The hop loft', [13, 3, 15], paint, (t) => {
  // Frames: three trays over one another, green with hops.
  const frame = (x, z, long) => {
    for (const s of [-1, 1]) for (const u of [-1, 1]) t.box(x + s * 0.5 - 0.05, 0, z + u * (long / 2 - 0.05) - 0.05, x + s * 0.5 + 0.05, 1.75, z + u * (long / 2 - 0.05) + 0.05, 'post');
    for (const [k, y] of [0.35, 0.95, 1.55].entries()) {
      t.box(x - 0.58, y, z - long / 2, x + 0.58, y + 0.12, z + long / 2, 'planks', null, TIMBER);
      for (let i = 0; i < Math.round(long / 0.42); i++) t.trim(x - 0.5, y + 0.12, z - long / 2 + 0.06 + i * 0.42, x + 0.5, y + 0.2 + ((i * 3 + k) % 3) * 0.05, z - long / 2 + 0.46 + i * 0.42, 'cloth', HOPS.map((v) => v * (0.8 + ((i + k) % 4) * 0.12)));
    }
  };
  frame(-3.6, 4.4, 3.4);
  frame(-3.6, -2.4, 3.0);
  frame(3.2, 2.6, 3.4);
  // Heaps of sacks to stand behind.
  const heap = (x, z, w, d, rows) => {
    const R = 0.23;
    t.box(x - w / 2, 0, z - d / 2, x + w / 2, rows * R * 1.72, z + d / 2, 'cloth', 'hid');
    for (let r = 0; r < rows; r++) {
      const n = Math.max(1, Math.round(w / 0.85));
      for (let i = 0; i < n; i++) for (const s of r % 2 ? [0] : [-1, 1]) {
        const at = x - w / 2 + ((r % 2) * 0.1 * w) / n;
        const k = 0.72 + ((i * 3 + r * 5 + s + 1) % 4) * 0.08;
        sack(t, at + (w * i) / n + 0.02, at + (w * (i + 1)) / n - 0.02, r * R * 1.72, z + s * 0.21, R, SACK.map((v) => v * k));
      }
    }
  };
  heap(0.3, 5.9, 2.6, 0.9, 3);
  heap(0.2, 1.0, 1.8, 0.9, 2);
  heap(-0.6, -3.6, 2.6, 0.9, 3);
  heap(4.4, -2.2, 1.7, 0.9, 2);
  // The press: a frame, a box of slats, the screw with its arms.
  const [px, pz] = [5.5, -5.4];
  for (const s of [-1, 1]) t.box(px + s * 0.72 - 0.1, 0, pz - 0.15, px + s * 0.72 + 0.1, 2.3, pz + 0.15, 'post');
  t.box(px - 0.85, 2.1, pz - 0.2, px + 0.85, 2.35, pz + 0.2, 'darkWood', null, TIMBER);
  t.box(px - 0.55, 0, pz - 0.55, px + 0.55, 1.05, pz + 0.55, 'planks', null, GREY);
  for (const y of [0.2, 0.8]) t.trim(px - 0.58, y, pz - 0.58, px + 0.58, y + 0.08, pz + 0.58, 'iron', IRON);
  t.pole(px, 1.05, 2.6, pz, 0.07, 'iron', IRON);
  t.cross(px - 0.65, px + 0.65, 1.62, pz, 0.035, 'iron', IRON);
  t.trim(px - 0.45, 1.05, pz - 0.45, px + 0.45, 1.14, pz + 0.45, 'darkWood', CHAR);
  t.thing('sack', 0.9, -5.2, 0);
  t.thing('sack', -2.2, 1.6, 0);
  t.thing('basket', -2.4, 2.4, 0);
  t.thing('bucket', 1.8, 4.2, 0);
  t.thing('stool', 4.2, -4.0, 0);
  lantern(t, -0.4, 3.2, 2.05, 0.6);
  lantern(t, 0.8, -1.6, 2.05, 0.6);
});

/** Casks and crates in the middle of a great cellar, so that it is lanes and not a floor to run over (the plan's ground is its floor). */
const caskLanes = plan('Casks in the cellar', [12, 2, 3], paint, (t) => {
  // Three casks lying on a bed of beams, two on top of them.
  const lying = (x, z, y, r = 0.44) => {
    t.bar(x, y + r, z - 0.62, z + 0.62, r, 'planks', [0.66, 0.5, 0.36]);
    for (const d of [-0.5, -0.2, 0.2, 0.5]) t.bar(x, y + r, z + d - 0.03, z + d + 0.03, r + 0.012, 'iron', IRON);
    for (const s of [-1, 1]) t.bar(x, y + r, z + s * 0.62 - 0.012, z + s * 0.62 + 0.012, r - 0.05, 'darkWood', [0.7, 0.54, 0.4]);
  };
  for (const x0 of [-4.2, 3.0]) {
    for (const s of [-1, 1]) t.trim(x0 - 1.5, 0, s * 0.42 - 0.06, x0 + 1.5, 0.12, s * 0.42 + 0.06, 'post', TIMBER);
    for (let i = 0; i < 3; i++) lying(x0 - 0.95 + i * 0.95, 0, 0.12);
    for (let i = 0; i < 2; i++) lying(x0 - 0.48 + i * 0.95, 0, 0.94);
    t.box(x0 - 1.4, 0, -0.62, x0 + 1.4, 0.98, 0.62, 'wood', 'hid');
    t.box(x0 - 0.9, 0.98, -0.62, x0 + 0.9, 1.8, 0.62, 'wood', 'hid');
  }
  t.thing('crate', -0.9, 0.2, 0);
  t.thing('crate', 0.05, 0.1, 0);
  t.thing('crate', -0.4, 0.15, 0.9);
  t.thing('sacks', -1.9, -0.5, 0);
  t.thing('bucket', 5.0, 0.4, 0);
});

/** Every one of them: `rough`, its rails are bare timber and no painted ones (src/view/mountain.js). */
export const CAMPS = { 'watch-walk': watchWalk, 'burnt-cabin': burntCabin, sluice, 'hay-stooks': hayStooks, beehives, coach, leaving, 'hop-loft': hopLoft, 'cask-lanes': caskLanes };
for (const p of Object.values(CAMPS)) p.rough = true;
for (const p of [burntCabin, sluice, coach, leaving, hayStooks, beehives, hopLoft, caskLanes]) p.drawn = true; // Virgil, AD draws these (assets/models/yard/camps.js, stores.js); the boxes stay
