// The silver mine between the gang's diggings and the hollow where Silas Varn has his cabin: a part of the second level
// since 2026-12-28 (Robin: "Make the other levels longer. THis was a great change."). A hill of rock with its tunnels
// left open in it. Which tunnels there are, every size and what stands in them is Wade, GD's ("mine"); how it looks is a
// stand-in until Virgil, AD's.
//
// The form is src/data/houses.js, the tool that writes it src/data/grand.js. Its own metres: x east, z south, the mouth to
// +z. From the mouth a tunnel to the station, where the carts were turned; west of it the stope, a high room dug out
// after the silver, with a stage of timber; east of it a drift to the powder store. The way on, north, is where the rock
// has come down (the level's gate `fall`). Behind that the hall, whose roof stands on pillars of rock left there, and
// the back way out.

import { plan, lantern } from './grand.js';
import { cut } from './land.js';

export const MINE_SIZE = { x: 26, z: 24, top: 13 };

/** What is dug out: [west, north, east, south, how high]. */
const DUG = {
  mouth: [-1.7, 8, 1.7, 24, 2.9],
  station: [-7, -2, 7, 8, 4.3],
  westLow: [-12, 3.4, -7, 6.4, 2.7],
  westHigh: [-12, -1.6, -7, 1.0, 2.5],
  stope: [-23, -7, -12, 7.4, 6.6],
  east: [7, 2.4, 14, 5.6, 2.7],
  drift: [14, -8, 17.2, 8.6, 2.8],
  sill: [17.2, -3.65, 18.4, -2.35, 2.2],
  powder: [18.4, -6, 24.2, 0.4, 2.8],
  fall: [-1.7, -10, 1.7, -2, 2.9],
  hall: [-19, -22, 9, -10, 5.6],
  back: [-17.1, -24, -13.9, -22, 2.8],
};
/** The pillars left standing in the hall. */
const PILLARS = [[-11.6, -17.8, 2.4, 2.2], [-4.6, -14.4, 2.0, 2.6], [2.4, -18.2, 2.5, 2.0]];

/** What was broken out and left lying, waist high or higher: [x, z, width, height, depth]. Cover. */
const HEAPS = [
  [-13.4, 2.2, 1.6, 1.3, 1.5], [-18.6, 2.0, 2.6, 1.5, 1.8], [-21.6, 5.6, 2.0, 1.9, 2.4], [-15.4, 6.7, 2.4, 1.1, 1.2], // the stope
  [-7.4, -20.9, 2.6, 1.2, 1.6], [6.9, -12.0, 2.4, 1.6, 2.2], [-17.6, -12.2, 2.0, 1.8, 2.6], [6.6, -20.6, 2.6, 2.2, 2.0], [-0.8, -21.2, 1.8, 0.9, 1.2], // the hall
];

const TIMBER = [0.86, 0.74, 0.6];
const PALE = [1.25, 1.1, 0.9];
const RUST = [0.62, 0.42, 0.32];
const BURLAP = [0.95, 0.8, 0.56];
const ROCK = [0.92, 0.86, 0.82];

/** Two posts and a cap across a tunnel that runs north ('z') or east ('x'), at `at`, from a to b across. */
function set(t, runs, at, a, b, high) {
  const p = 0.13;
  for (const u of [a + 0.16, b - 0.16]) {
    if (runs === 'z') t.box(u - p, 0, at - p, u + p, high - 0.26, at + p, 'darkWood', null, TIMBER);
    else t.box(at - p, 0, u - p, at + p, high - 0.26, u + p, 'darkWood', null, TIMBER);
  }
  if (runs === 'z') t.box(a, high - 0.28, at - 0.15, b, high - 0.02, at + 0.15, 'darkWood', null, TIMBER);
  else t.box(at - 0.15, high - 0.28, a, at + 0.15, high - 0.02, b, 'darkWood', null, TIMBER);
}

/** A track for the ore carts, for the eye: two rails on sleepers. */
function track(t, runs, at, a, b) {
  for (const s of [-0.38, 0.38]) {
    if (runs === 'z') t.bar(at + s, 0.075, a, b, 0.035, 'iron', RUST);
    else t.cross(a, b, 0.075, at + s, 0.035, 'iron', RUST);
  }
  for (let u = a + 0.3; u < b; u += 0.75) {
    if (runs === 'z') t.trim(at - 0.62, 0, u - 0.08, at + 0.62, 0.04, u + 0.08, 'darkWood', TIMBER);
    else t.trim(u - 0.08, 0, at - 0.62, u + 0.08, 0.04, at + 0.62, 'darkWood', TIMBER);
  }
}

const mine = plan('The mine', [MINE_SIZE.x * 2, MINE_SIZE.top, MINE_SIZE.z * 2], { coat: null }, (t) => {
  const { x: X, z: Z, top } = MINE_SIZE;
  const dug = Object.values(DUG);
  // Flat for the rules, and not drawn: the rough rock one sees is made from `dug` below (src/view/diggings.js)
  for (const r of cut([-X, -Z, X, Z], dug.map((d) => d.slice(0, 4)))) t.box(r[0], -0.3, r[1], r[2], top, r[3], 'rock', 'hid');
  for (const [x0, z0, x1, z1, high] of dug) t.box(x0, high, z0, x1, top, z1, 'rock', 'hid');
  for (const [x, z, w, d] of PILLARS) t.box(x - w / 2, 0, z - d / 2, x + w / 2, DUG.hall[4], z + d / 2, 'rock', 'hid');
  for (const [x, z, w, h, d] of HEAPS) t.box(x - w / 2, 0, z - d / 2, x + w / 2, h, z + d / 2, 'rock', 'hid');

  // The timbers that hold the roof
  for (const z of [23.6, 20.6, 17.4, 14.2, 11.0]) set(t, 'z', z, -1.7, 1.7, 2.9);
  for (const z of [-3.2, -5.6]) set(t, 'z', z, -1.7, 1.7, 2.9);
  for (const x of [-8.2, -10.9]) set(t, 'x', x, 3.4, 6.4, 2.7);
  set(t, 'x', -9.6, -1.6, 1.0, 2.5);
  for (const x of [8.4, 11.4]) set(t, 'x', x, 2.4, 5.6, 2.7);
  for (const z of [0.4, -6.4, 7.2]) set(t, 'z', z, 14, 17.2, 2.8);
  set(t, 'z', -22.6, -17.1, -13.9, 2.8);
  for (const z of [-0.4, 3, 6.4]) t.box(-7, 3.98, z - 0.15, 7, 4.28, z + 0.15, 'darkWood', null, TIMBER);
  for (const [x, z] of [[-6.7, -0.4], [6.7, -0.4], [-6.7, 6.4 + 0.9], [6.7, 6.4 + 0.9]]) t.box(x - 0.15, 0, z - 0.15, x + 0.15, 3.98, z + 0.15, 'darkWood', null, TIMBER);
  for (const x of [-15.2, -7.8, -1.0, 5.6]) t.box(x - 0.16, 5.26, -22, x + 0.16, 5.58, -10, 'darkWood', null, TIMBER);

  // The track: from the mill's side of the mouth to the station, and off to the stope and the drift
  track(t, 'z', 0, 1.6, 34);
  track(t, 'x', 4.6, -16, 0);
  track(t, 'x', 4.1, 0, 15.4);

  // ---- The station: where the carts were turned
  t.thing('crate', -5.9, 7.2, 0);
  t.thing('crate', -4.95, 7.3, 0);
  t.thing('crate', -5.5, 7.25, 0.9);
  t.thing('barrel', 5.9, 7.1, 0);
  t.thing('barrel', 5.2, 7.3, 0);
  t.thing('table', 4.6, -0.9, 0);
  t.thing('stool', 3.4, -0.9, 0);
  t.thing('stool', 5.8, -0.9, 0);
  t.thing('bottle', 4.4, -0.8, 0.77);
  t.thing('glass', 4.9, -1.0, 0.77);
  t.thing('firewood', -5.6, -1.3, 0);
  t.box(-3.9, 0, 0.6, -2.3, 1.05, 2.0, 'darkWood', null, TIMBER); // a cart off its track, on its side
  t.trim(-3.8, 1.05, 0.7, -2.4, 1.1, 1.9, 'iron', RUST);
  t.box(2.4, 0, 1.0, 4.0, 1.1, 2.0, 'darkWood', null, PALE); // a bench for the picks
  for (const z of [1.2, 1.5, 1.8]) t.cross(2.5, 3.6, 1.13, z, 0.025, 'darkWood', PALE);
  lantern(t, 0, 3.2, 3.2, 0.7);
  lantern(t, -6.6, 3.0, 2.1);
  lantern(t, 6.6, 1.2, 2.1);

  // ---- The mouth
  for (const z of [22.4, 12.6]) lantern(t, 1.45, z, 2.0);
  t.thing('barrel', -1.25, 16, 0);

  // ---- The stope: they followed the silver up, on a stage of timber
  const S = 2.7;
  t.slab(-23, -7, -12, -3.2, S, [], 'planks', 0.2);
  for (const x of [-21.8, -17.6, -13.2]) t.box(x - 0.14, 0, -3.5, x + 0.14, S - 0.2, -3.22, 'post', null, TIMBER);
  t.rail(-20.4, -3.28, -12, -3.2, S);
  t.flight('n', -22.7, -3.2, -20.9, 0.9, 0, S, { mat: 'planks' });
  // A vein in the back wall, for the eye: what all this was for
  for (const [x, y, w] of [[-20.6, 3.6, 1.6], [-19.2, 4.0, 1.9], [-17.4, 3.7, 1.5], [-16.1, 4.3, 1.7], [-14.6, 4.0, 1.4]]) t.trim(x, y, -7, x + w, y + 0.2, -6.96, 'cream', [0.95, 1.0, 1.05], 0.7);
  t.thing('barrel', -14.2, -5.9, S);
  t.thing('crate', -18.8, -6.2, S);
  t.thing('bucket', -16.6, -4.2, S);
  t.thing('crate', -13.0, -1.2, 0);
  t.thing('barrel', -13.2, -5.6, 0);
  t.thing('barrel', -14.0, -6.1, 0);
  lantern(t, -17.4, -2.0, 4.0, 2.4);
  lantern(t, -22.7, 3.4, 2.2);
  lantern(t, -12.35, -5.2, 1.7);

  // ---- The drift and the powder store
  t.p.doors.push({ id: 'powder', x: 17.8, y: 0, z: -3, w: 1.2, h: 2.15, along: 'z' });
  for (const [x, z, y] of [[23.5, -5.3, 0], [22.6, -5.4, 0], [23.4, -5.3, 0.95], [23.6, -4.4, 0]]) t.thing('barrel', x, z, y);
  t.thing('crate', 23.6, -0.4, 0, { holds: 'ammo-dynamite' });
  t.thing('crate', 22.6, -0.3, 0);
  t.thing('crate', 23.1, -0.35, 0.9, { holds: 'ammo-shotgun' });
  t.thing('table', 19.7, -5.2, 0);
  t.thing('stool', 19.6, -4.2, 0);
  // On the table the fuse cord, a coil of it, and three sticks
  for (const [x, z] of [[19.2, -5.3], [19.35, -5.1]]) t.trim(x - 0.13, 0.77, z - 0.05, x + 0.13, 0.86, z + 0.05, 'cream', [0.94, 0.76, 0.5]);
  for (const [a, b] of [[0.24, 0.05], [0.2, 0.1], [0.22, 0.15]]) t.pole(20.2, 0.75 + b, 0.8 + b, -5.2, a, 'cream', BURLAP);
  lantern(t, 21.4, -2.8, 2.1, 0.5);
  lantern(t, 14.35, 3.9, 2.0);
  lantern(t, 14.35, -5.2, 2.0);
  t.thing('crate', 16.5, 7.9, 0);
  t.thing('sack', 14.7, 8.0, 0);
  t.thing('barrel', 16.7, 2.0, 0);

  // ---- Where the roof came down: Varn's men have laid a charge against it (the level's gate draws it, `charge`, since it
  // goes up with the rock); its fuse runs back along the floor
  t.bar(0.0, 0.03, -5.6, -3.2, 0.012, 'cream', [0.3, 0.26, 0.22]);
  lantern(t, 1.4, -4.4, 1.9);
  lantern(t, -1.45, -9.4, 1.9);

  // ---- The hall under the hill
  t.thing('table', -8.2, -12.4, 0);
  t.thing('chair', -9.2, -12.4, 0, { rot: 90 });
  t.thing('chair', -7.2, -12.3, 0, { rot: 270 });
  t.thing('bottle', -8.5, -12.3, 0.77);
  t.thing('bottle', -8.0, -12.6, 0.77);
  t.thing('crate', 4.6, -12.0, 0);
  t.thing('crate', 4.6, -12.95, 0);
  t.thing('barrel', -1.6, -11.0, 0);
  t.thing('barrel', -13.0, -20.9, 0);
  t.thing('barrel', -12.3, -21.2, 0);
  t.thing('trunk', 7.9, -16.4, 0, { rot: 90 });
  lantern(t, -8.2, -13.6, 3.4, 2.0);
  lantern(t, 3.6, -14.8, 3.2, 2.2);
  lantern(t, -15.5, -18.4, 3.2, 2.2);
  lantern(t, -14.15, -23.2, 1.9);

  t.room('mouth', -1.7, 8, 1.7, 24, 0);
  t.room('station', -7, -2, 7, 8, 0);
  t.room('stope', -23, -7, -12, 7.4, 0);
  t.room('drift', 14, -8, 17.2, 8.6, 0);
  t.room('powder store', 18.4, -6, 24.2, 0.4, 0);
  t.room('hall', -19, -22, 9, -10, 0);

  t.post('station', 1.8, 0.2, 180, 0);
  t.post('table', 5.6, 0.6, 180, 0);
  t.post('stope', -16.4, 0.4, 270, 0);
  t.post('stage', -16.4, -4.6, 200, S);
  t.post('drift', 15.6, -4.6, 180, 0);
  t.post('powder', 21, -2.8, 90, 0);
  t.post('hall', -6.2, -16.6, 200, 0);
  t.post('hall east', 5.4, -16.0, 160, 0);
  t.post('hall west', -14.2, -14.4, 200, 0);
});

mine.dug = {
  open: Object.values(DUG),
  pillars: PILLARS.map((p) => [...p, DUG.hall[4]]),
  heaps: HEAPS,
  fronts: [{ z: MINE_SIZE.z, from: -5, to: 5, high: MINE_SIZE.top, faces: 's' }, { z: -MINE_SIZE.z, from: -19.5, to: -11, high: MINE_SIZE.top, faces: 'n' }],
  tint: ROCK,
};

mine.drawn = true; // Virgil, AD's (assets/models/mine/)

export const MINE = { mine };
