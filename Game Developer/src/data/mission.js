// The old mission above the first town, where its wells are: the last part of the first level since 2026-12-28 (Robin:
// "It felt like the levels were too small"). A long church of mud brick, and beside it a court with a covered walk round
// it, the padres' cells, the hall they ate in and the kitchen. Which rooms, every size and what stands in them is
// Wade, GD's ("mine"); how it looks stands in until Virgil, AD's.
//
// The form is src/data/houses.js, the tool that writes it src/data/grand.js. Its own metres: x east, z south, the front
// to +z. The church is x 1 to 12, z -14 to 12, with the vestry behind it; the court and its rooms x -22 to 1, z -15 to 9.

import { plan, door, arch, pane, bed, rug, lantern } from './grand.js';

const FL = 0.12; // the floor over the ground
const CH = 7.2; // the church's roof
const RF = 3.6; // the roof over the walk and the rooms
const IN = 3.3; // and what is under it

const LIME = [1.16, 1.12, 1.04]; // whitewash gone yellow, over the mud's own colour
const MUD = [1.0, 0.95, 0.88];
const TILE = [1.2, 0.8, 0.6]; // floor tiles of burnt clay
const VIGA = [0.66, 0.5, 0.4]; // the round beams
const GOLD = [1.25, 0.95, 0.45];
const LINEN = [1.08, 1.06, 1.0];
const WARM = [1.9, 1.45, 0.8];
const INK = [0.2, 0.2, 0.21];
const WASH = { paper: [1.0, 0.95, 0.84], dado: null }; // the walls inside
const NAVE = { paper: [1.02, 0.97, 0.86], dado: [0.95, 0.6, 0.45] };

/** The corners of a round arch, for the eye, in an opening `w` wide whose top is at y (axis and c as a wall's). */
function rounded(t, axis, c, at, w, y, half, tint = MUD) {
  const [n, high] = [9, Math.min(0.95, w * 0.45)];
  for (const s of [-1, 1]) for (let j = 0; j < n; j++) {
    const u0 = at + s * (w / 2);
    const u1 = at + s * (w / 2) * Math.sqrt(1 - ((j + 0.7) / n) ** 2);
    const [y0, y1] = [y - high + (j * high) / n, y - high + ((j + 1) * high) / n];
    if (axis === 'x') t.trim(u0, y0, c - half, u1, y1, c + half, 'adobe', tint);
    else t.trim(c - half, y0, u0, c + half, y1, u1, 'adobe', tint);
  }
}

/** The ends of the roof beams, out through a wall. */
function vigas(t, axis, face, a0, a1, y, out) {
  for (let u = a0 + 0.8; u < a1 - 0.4; u += 1.5) {
    if (axis === 'x') t.bar(u, y, face, face + out * 0.42, 0.09, 'darkWood', VIGA);
    else t.cross(face, face + out * 0.42, y, u, 0.09, 'darkWood', VIGA);
  }
}

/** A candle or three on a flat place, burning. */
function candles(t, x, z, y, n = 3) {
  for (let i = 0; i < n; i++) {
    const cx = x + (i - (n - 1) / 2) * 0.16;
    const high = 0.16 + ((i * 7) % 3) * 0.05;
    t.trim(cx - 0.025, y, z - 0.025, cx + 0.025, y + high, z + 0.025, 'cream', LINEN);
    t.trim(cx - 0.014, y + high, z - 0.014, cx + 0.014, y + high + 0.05, z + 0.014, 'glow', WARM, 1);
  }
  t.lamp(x, z, y + 0.35, 'lamp', true);
}

const mission = plan('The mission', [44, 12, 39], { coat: null }, (t) => {
  const p = t.p;
  const thick = { w: 0.7, mat: 'adobe', tint: LIME };
  const mud = { w: 0.5, mat: 'adobe', tint: LIME };
  const room = { w: 0.3, mat: 'adobe', tint: LIME, a: WASH, b: WASH };
  const bare = { frame: false };

  // The floors: tiles in the church and the walk, the court open to the ground.
  t.box(1, -0.3, -19.5, 12, FL, 12, 'stone', null, TILE);
  t.slab(-22, -15, 1, 9, FL, [[-14.25, -6.25, -2.45, 5.35]], 'stone', 0.42, TILE);
  t.box(3.6, -0.3, 12, 9.4, FL - 0.02, 13.6, 'stone', null, [1.0, 0.92, 0.82]); // the step before the church

  // ---- The church
  t.wall('x', 11.65, 1, 12, FL, 4, [door(FL, 6.5, { id: 'door', w: 2.2, h: 3.1 })], { ...thick, a: NAVE });
  t.wall('x', 11.65, 1, 12, 4, CH, [pane(4, 6.5, 1.5, 0.6, 2.2)], { ...thick, a: { paper: NAVE.paper, dado: null } });
  t.wall('x', -13.65, 1, 12, FL, CH, [door(FL, 9.7, { id: 'vestry', w: 1.2 })], { ...thick, b: NAVE });
  const high = [-10.5, -6, -1.5, 3, 7.5];
  t.wall('z', 1.35, -13.3, 11.3, FL, CH, [door(FL, -1.4, { id: 'side', w: 1.3, h: 2.3 }), ...high.filter((z) => z !== -1.5).map((z) => pane(FL, z, 0.9, 4.3, 6.1))], { ...thick, b: NAVE });
  t.wall('z', 11.65, -13.3, 11.3, FL, CH, high.map((z) => pane(FL, z, 0.9, 3.4, 5.6)), { ...thick, a: NAVE });
  t.box(1, CH - 0.5, -14, 12, CH - 0.25, 12, 'planks', null, [0.8, 0.68, 0.56]);
  t.box(1, CH - 0.25, -14, 12, CH, 12, 'adobe', null, MUD);
  for (let z = -12.4; z < 11.2; z += 1.6) t.cross(1.7, 11.3, CH - 0.62, z, 0.13, 'darkWood', VIGA);
  for (const s of [1, 12]) t.box(s === 1 ? 1 : 11.6, CH, -14, s === 1 ? 1.4 : 12, CH + 0.55, 11.3, 'adobe', null, LIME);
  t.box(1.4, CH, -14, 11.6, CH + 0.55, -13.6, 'adobe', null, LIME);
  vigas(t, 'z', 12, -13, 11, CH - 0.6, 1);
  // Buttresses, so that the long wall is no plain square.
  for (const z of [-12.6, -4, 5]) {
    t.box(12, 0, z - 0.7, 13.1, 3.4, z + 0.7, 'adobe', null, LIME);
    t.box(12, 3.4, z - 0.55, 12.6, 5.2, z + 0.55, 'adobe', null, LIME);
  }
  // The front, stepped up to the bell in its arch.
  t.wall('x', 11.65, 3.6, 9.4, CH, CH + 3.4, [{ at: 6.5, w: 1.7, y0: CH + 0.7, y1: CH + 2.7, frame: false }], thick);
  rounded(t, 'x', 11.65, 6.5, 1.7, CH + 2.7, 0.35, LIME);
  for (const s of [-1, 1]) {
    t.box(6.5 + s * 2.9, CH, 11.3, 6.5 + s * 4.3, CH + 1.7, 12, 'adobe', null, LIME);
    t.box(6.5 + s * 4.3, CH, 11.3, 6.5 + s * 5.5, CH + 0.8, 12, 'adobe', null, LIME);
    t.box(6.5 + s * 1.9, 0, 12, 6.5 + s * 2.6, 3.9, 12.45, 'adobe', null, LIME); // a pillar each side of the door
  }
  t.trim(3.6, 3.9, 12, 9.4, 4.25, 12.55, 'adobe', LIME);
  t.box(5.2, CH + 3.4, 11.3, 7.8, CH + 3.9, 12, 'adobe', null, LIME);
  t.trim(6.42, CH + 3.9, 11.58, 6.58, CH + 5.2, 11.72, 'darkWood', VIGA);
  t.trim(6.05, CH + 4.55, 11.58, 6.95, CH + 4.7, 11.72, 'darkWood', VIGA);
  p.trim.push({ up: true, x: 6.5, y0: CH + 1.35, y1: CH + 2.2, z: 11.65, r: 0.46, r1: 0.2, mat: 'iron', tint: [0.9, 0.7, 0.36], sky: 0.8 });
  t.trim(5.6, CH + 2.2, 11.58, 7.4, CH + 2.32, 11.72, 'darkWood', VIGA);
  // Six pillars, the benches between them, some thrown over.
  for (const x of [3.9, 9.1]) for (const z of [-6.2, -0.8, 4.6]) {
    t.box(x - 0.38, FL, z - 0.38, x + 0.38, CH - 0.5, z + 0.38, 'adobe', null, LIME);
    t.box(x - 0.48, FL, z - 0.48, x + 0.48, FL + 0.5, z + 0.48, 'adobe', null, [0.95, 0.66, 0.5]);
    t.trim(x - 0.8, CH - 0.95, z - 0.2, x + 0.8, CH - 0.7, z + 0.2, 'darkWood', VIGA);
  }
  for (const z of [-6.6, -4.9, -3.2, 0.2, 1.9, 3.6, 5.3]) for (const s of [-1, 1]) if (!(z === -3.2 && s === 1) && !(z === 3.6 && s === -1)) t.thing('bench', 6.5 + s * 1.62, z, FL);
  t.thing('crate', 8.6, -2.6, FL);
  t.thing('crate', 4.6, 3.3, FL);
  t.thing('barrel', 2.5, 0.8, FL);
  t.thing('barrel', 10.5, -4.4, FL);
  t.thing('trunk', 10.4, 1.6, FL, { rot: 90 });
  // The altar on its steps, the painted wall behind it, and Crane's money boxes.
  t.box(1.7, FL, -13.3, 11.3, FL + 0.2, -9.0, 'stone', null, TILE);
  // Before the vestry's door it stops half a metre short: two low steps, not one that he must jump.
  t.box(2.9, FL + 0.2, -13.3, 9.0, FL + 0.4, -10.0, 'stone', null, TILE);
  t.box(9.0, FL + 0.2, -12.7, 10.1, FL + 0.4, -10.0, 'stone', null, TILE);
  const al = FL + 0.4;
  t.box(5.2, al, -12.5, 7.8, al + 1.0, -11.7, 'adobe', null, LIME);
  t.trim(5.1, al + 1.0, -12.55, 7.9, al + 1.04, -11.62, 'cloth', LINEN);
  t.trim(5.1, al + 0.62, -11.62, 7.9, al + 1.0, -11.6, 'cloth', LINEN);
  candles(t, 5.6, -12.2, al + 1.04);
  candles(t, 7.4, -12.2, al + 1.04);
  t.trim(3.6, al, -13.3, 9.0, al + 4.4, -13.18, 'darkWood', [0.86, 0.5, 0.34]);
  for (const x of [3.6, 5.35, 7.1, 8.85]) t.trim(x - 0.08, al, -13.18, x + 0.12, al + 4.4, -13.08, 'darkWood', GOLD);
  for (const y of [1.5, 3.0, 4.3]) t.trim(3.5, al + y, -13.18, 9.1, al + y + 0.12, -13.06, 'darkWood', GOLD);
  for (const [i, x] of [4.52, 6.3, 8.05].entries()) for (const [k, y] of [1.66, 3.16].entries()) {
    t.trim(x - 0.5, al + y, -13.18, x + 0.5, al + y + 1.05, -13.14, 'cream', [[0.4, 0.56, 0.56], [0.8, 0.6, 0.34], [0.46, 0.5, 0.4]][(i + k) % 3]);
    t.trim(x - 0.2, al + y + 0.05, -13.14, x + 0.2, al + y + 0.66, -13.12, 'cream', [[0.62, 0.3, 0.22], [0.3, 0.34, 0.42]][(i + k) % 2]);
    t.trim(x - 0.1, al + y + 0.66, -13.14, x + 0.1, al + y + 0.86, -13.12, 'cream', [0.84, 0.62, 0.48]);
  }
  t.thing('trunk', 3.7, -10.9, al);
  t.thing('trunk', 4.0, -12.3, al, { rot: 90 });
  t.thing('crate', 8.6, -11.0, al);
  t.box(1.7, FL, -8.2, 2.7, FL + 1.3, -7.2, 'darkWood', null, VIGA); // the pulpit
  rug(t, 5.9, -8.8, 7.1, 9.8, FL, [0.5, 0.36, 0.28], GOLD);
  lantern(t, 6.5, -4, CH - 2.6, 1.9);
  lantern(t, 6.5, 4, CH - 2.6, 1.9);
  // The singers' loft over the door, its stair up the west wall: a man there sees the whole church, and the plaza.
  const LOFT = 3.5;
  t.slab(1.7, 7.2, 11.3, 11.3, LOFT);
  for (const x of [4.0, 9.0]) t.box(x - 0.13, FL, 7.3, x + 0.13, LOFT - 0.25, 7.56, 'post');
  t.flight('s', 1.7, 2.0, 2.9, 7.2, FL, LOFT);
  t.rail(2.95, 7.2, 11.3, 7.28, LOFT);
  t.thing('bench', 5.0, 9.4, LOFT);
  t.thing('bench', 8.4, 9.4, LOFT);

  // ---- The vestry, behind the altar
  t.wall('x', -19.25, 1, 12, FL, IN, [pane(FL, 4, 0.9, 1.2, 2.3), pane(FL, 9, 0.9, 1.2, 2.3)], { ...mud, b: WASH });
  t.wall('z', 1.25, -19, -14, FL, IN, [door(FL, -16.8, { id: 'back', w: 1.2 })], { ...mud, b: WASH });
  t.wall('z', 11.75, -19, -14, FL, IN, [pane(FL, -16.5, 0.9, 1.2, 2.3)], { ...mud, a: WASH });
  t.box(1, IN, -19.5, 12, RF, -14, 'adobe', null, MUD);
  for (const r of [[1, -19.5, 12, -19.1], [1, -19.1, 1.4, -14], [11.6, -19.1, 12, -14]]) t.box(r[0], RF, r[1], r[2], RF + 0.45, r[3], 'adobe', null, LIME);
  vigas(t, 'x', -19.5, 1, 12, IN - 0.2, -1);
  t.thing('wardrobe', 11.1, -18.0, FL, { rot: 90 });
  t.thing('dresser', 6.2, -18.7, FL);
  t.thing('trunk', 3.0, -18.5, FL);
  t.thing('table', 6.4, -16.3, FL);
  t.thing('chair', 6.4, -15.4, FL);
  t.thing('bottle', 6.0, -16.3, FL + 0.77);
  lantern(t, 6.4, -16.4, IN - 0.6, 0.35);

  // ---- The court: walls outside, the walk round it on arches, the rooms
  t.wall('x', 8.75, -22, 1, FL, IN, [door(FL, -8.4, { id: 'gate', w: 2.2, h: 2.8, open: true })], { ...mud, a: WASH });
  t.wall('x', -14.75, -22, 1, FL, IN, [door(FL, -2.2, { id: 'kitchen', w: 1.2 }), pane(FL, -9, 0.9, 1.3, 2.3), pane(FL, -13, 0.9, 1.3, 2.3), pane(FL, -19.4, 0.9, 1.3, 2.3)], { ...mud, b: WASH });
  t.wall('z', -21.75, -14.5, 8.5, FL, IN, [pane(FL, 5.6, 0.8, 1.3, 2.2), pane(FL, -0.4, 0.8, 1.3, 2.2), pane(FL, -6.4, 0.8, 1.3, 2.2)], { ...mud, b: WASH });
  t.slab(-22, -15, 1, 9, RF, [[-14.25, -6.25, -2.45, 5.35]], 'adobe', RF - IN, MUD);
  // The wall round the roof, with a gap where the ladder comes up.
  for (const r of [[-22, 8.6, 1, 9], [-22, -14.6, -21.6, 8.6], [-22, -15, -8.7, -14.6], [-7.3, -15, 1, -14.6]]) t.box(r[0], RF, r[1], r[2], RF + 0.55, r[3], 'adobe', null, LIME);
  t.box(-10.4, RF, 8.6, -6.4, RF + 1.3, 9, 'adobe', null, LIME); // higher over the gate
  vigas(t, 'x', 9, -22, 1, IN - 0.2, 1);
  vigas(t, 'x', -15, -22, 1, IN - 0.2, -1);
  vigas(t, 'z', -22, -15, 9, IN - 0.2, -1);
  p.ladders.push({ id: 'roof', x: -8, z: -15.12, y0: 0, y1: RF, face: 's' });
  const arches = { w: 0.5, mat: 'adobe', tint: LIME, ...bare };
  const span = (list) => list.map((at) => ({ ...arch(FL, at, 2.1, 2.5), frame: false }));
  const we = [-4.9, -1.9, 1.1, 4.0]; // the arches on the west and east sides, by z
  const ns = [-12.6, -9.8, -7.0, -4.1]; // on the north and south ones, by x
  t.wall('z', -14.5, -6.75, 5.85, FL, IN, span(we), arches);
  t.wall('z', -2.2, -6.75, 5.85, FL, IN, span(we), arches);
  t.wall('x', -6.5, -14.25, -2.45, FL, IN, span(ns), arches);
  t.wall('x', 5.6, -14.25, -2.45, FL, IN, span(ns), arches);
  for (const at of we) for (const c of [-14.5, -2.2]) rounded(t, 'z', c, at, 2.1, FL + 2.5, 0.25, LIME);
  for (const at of ns) for (const c of [-6.5, 5.6]) rounded(t, 'x', c, at, 2.1, FL + 2.5, 0.25, LIME);
  // Three cells and a store to the west, the hall and the kitchen to the north.
  t.wall('z', -17.1, -14.5, 8.5, FL, IN, [arch(FL, -12, 1.4, 2.3), door(FL, -6.2, { id: 'cell3', w: 1.1 }), door(FL, -0.4, { id: 'cell2', w: 1.1 }), door(FL, 5.4, { id: 'cell1', w: 1.1 })], room);
  for (const z of [-9.2, -3.3, 2.6]) t.wall('x', z, -21.5, -17.25, FL, IN, [], room);
  t.wall('x', -9.2, -16.95, 1, FL, IN, [door(FL, -11, { id: 'hall', w: 1.5, h: 2.3 }), door(FL, -0.8, { id: 'pantry', w: 1.1 })], room);
  t.wall('z', -6, -14.5, -9.35, FL, IN, [arch(FL, -12.4, 1.3, 2.3)], room);
  for (const [z, k] of [[5.55, 0], [-0.35, 1], [-6.25, 2]]) {
    bed(t, -20.7, z + 1.5, FL, 's', 0.95, [[0.86, 0.8, 0.66], [0.7, 0.72, 0.66], [0.9, 0.76, 0.58]][k]);
    t.thing('trunk', -20.9, z - 2.1, FL);
    t.thing('stool', -18.2, z + 2.1, FL);
    t.thing('sidetable', -19.6, z + 2.1, FL);
    candles(t, -19.6, z + 2.1, FL + 0.66, 1 + (k % 2));
    t.trim(-21.5, FL + 1.75, z - 0.05 - 0.9, -21.46, FL + 2.4, z + 0.05 - 0.9, 'darkWood', VIGA); // a cross on the wall
    t.trim(-21.5, FL + 2.12, z - 0.2 - 0.9, -21.46, FL + 2.22, z + 0.2 - 0.9, 'darkWood', VIGA);
  }
  for (const x of [-14.2, -11.6, -9.0]) {
    t.thing('table', x, -12.0, FL);
    t.thing('bench', x, -13.0, FL);
    t.thing('bench', x, -11.05, FL);
    t.thing('plate', x - 0.4, -12.1, FL + 0.77);
    t.thing('bottle', x + 0.3, -11.9, FL + 0.77);
    t.thing('glass', x + 0.05, -12.2, FL + 0.77);
  }
  lantern(t, -11.5, -12, IN - 0.7, 0.45);
  t.thing('crate', -20.8, -13.7, FL);
  t.thing('crate', -19.85, -13.7, FL);
  t.thing('barrel', -20.9, -10.4, FL);
  t.thing('sack', -18.2, -10.0, FL);
  // The kitchen: a fire under a hood, a table, water casks.
  t.box(0.0, FL, -13.9, 1.0, FL + 0.9, -11.9, 'adobe', null, LIME);
  t.box(0.0, FL + 1.8, -13.9, 1.0, IN, -11.9, 'adobe', null, LIME);
  t.trim(0.02, FL + 0.9, -13.4, 0.5, FL + 1.1, -12.4, 'glow', [1.6, 0.7, 0.24], 1);
  t.lamp(-0.4, -12.9, FL + 1.3, 'lamp', true);
  t.thing('table', -3.4, -12.2, FL);
  t.thing('pot', -3.7, -12.2, FL + 0.77);
  t.thing('barrel', -5.3, -14.0, FL);
  t.thing('barrel', -4.5, -14.0, FL);
  t.thing('jug', -3.0, -12.1, FL + 0.77);
  // The walk: lamps under its roof, a bench, what the gang has left about.
  for (const [x, z] of [[-15.8, -7.9], [-15.8, 7.1], [-0.6, -7.9], [-0.6, 7.1], [-8.4, 7.1]]) lantern(t, x, z, IN - 0.55, 0.3);
  t.thing('bench', -16.7, 1.9, FL, { rot: 90 });
  t.thing('barrel', -16.4, 7.8, FL);
  t.thing('crate', 0.2, 4.2, FL);
  t.thing('crate', 0.2, 5.15, FL);
  t.thing('barrel', -3.0, 7.9, FL);

  t.room('church', 1.7, -13.3, 11.3, 11.3, FL);
  t.room('vestry', 1.5, -19, 11.5, -14, FL);
  t.room('hall', -16.95, -14.5, -6.15, -9.35, FL);
  t.room('kitchen', -5.85, -14.5, 1, -9.35, FL);
  t.room('store', -21.5, -14.5, -17.25, -9.35, FL);
  for (const [k, z0] of [[1, 2.75], [2, -3.15], [3, -9.05]]) t.room(`cell ${k}`, -21.5, z0, -17.25, z0 + 5.7, FL);

  t.post('altar', 6.5, -10.7, 180, al);
  t.post('nave', 6.5, -1.6, 180, FL);
  t.post('loft', 8.0, 8.4, 0, LOFT);
  t.post('vestry', 4.4, -16.0, 90, FL);
  t.post('court', -11.2, 2.8, 180, 0);
  t.post('walk', -15.9, -3.2, 180, FL);
  t.post('walk east', -0.7, 1.2, 180, FL);
  t.post('cell1', -18.6, 4.2, 270, FL);
  t.post('cell2', -18.6, -1.6, 270, FL);
  t.post('cell3', -18.6, -7.4, 270, FL);
  t.post('hall', -7.4, -10.4, 180, FL);
  t.post('kitchen', -2.0, -11.0, 180, FL);
  t.post('roof', -18.4, 7.4, 180, RF);
  t.post('roof north', -10.4, -10.6, 180, RF);
});

mission.drawn = true; // Virgil, AD's (assets/models/mission/)

export const MISSION = { mission };
