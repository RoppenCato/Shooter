// The town under the dam, as plans in the form of the houses with rooms (src/data/houses.js), with its heights, its dam
// and its land. Robin, 2026-12-28: "Your Town under the dam". What stands in it, every size and every plan is Wade, GD's ("mine");
// how it looks stands in until Robin has picked one of Virgil, AD's three.
//
// Every house is made to be used twice: dry, from the street and by its stairs; and after the flood from its upper floor and its
// roof. So all upper floors lie at one height and all roofs at another, every upper door is high enough to swim through when the
// water stands at its highest, and every balcony has a gap in its rail where a boat, or a swimmer, comes in.

import { plan, door, arch, pane, bed, climbRail, lantern, laid, picture } from './grand.js';

/** The heights: the town's ground, an upper floor, a roof, the top of the dam; and of the water. */
export const G = 2;
export const UP = 5.5;
export const ROOF = 8.9;
export const CREST = 18;
export const BROOK = 1;
export const FLOOD = [5.1, 6.4, 7.7];
export const RAFT = 5.32; // what floats: a step under a balcony

// In a plan, over the town's ground.
const FL = 0.2;
const F1 = UP - G;
const RF = ROOF - G;
const WO = 0.28;
const WI = 0.16;
const HIGH = 2.5; // an upper door, an upper window's top

const INK = [0.2, 0.2, 0.21];
const TIMBER = [0.62, 0.5, 0.4];
const PALE = [1.25, 1.15, 1.0];
const TRIM = [0.96, 0.92, 0.82];
const TIN = [0.55, 0.58, 0.6];
const SOOT = [0.3, 0.3, 0.32];
const WARM = [1.9, 1.45, 0.8];
const PLAIN = { paper: [0.86, 0.8, 0.68], dado: [0.72, 0.6, 0.5] };
const ROSE = { paper: [0.8, 0.6, 0.54], dado: [0.62, 0.46, 0.38] };
const SAGE = { paper: [0.66, 0.72, 0.6], dado: [0.6, 0.5, 0.4] };
const BARE = { paper: [0.72, 0.62, 0.5], dado: null };

function shell(t, x0, z0, x1, z1, y0, y1, holes = {}, wear = null, o = {}) {
  const h = WO / 2;
  const w = { w: WO, mat: 'planks', frame: TRIM, frameMat: 'cream', ...o };
  t.wall('x', z0 + h, x0, x1, y0, y1, holes.n ?? [], { ...w, ...(wear ? { b: wear } : {}) });
  t.wall('x', z1 - h, x0, x1, y0, y1, holes.s ?? [], { ...w, ...(wear ? { a: wear } : {}) });
  t.wall('z', x0 + h, z0 + WO, z1 - WO, y0, y1, holes.w ?? [], { ...w, ...(wear ? { b: wear } : {}) });
  t.wall('z', x1 - h, z0 + WO, z1 - WO, y0, y1, holes.e ?? [], { ...w, ...(wear ? { a: wear } : {}) });
}

function stove(t, x, z, y, top) {
  t.box(x - 0.34, y, z - 0.3, x + 0.34, y + 0.86, z + 0.3, 'iron', null, SOOT);
  t.pole(x, y + 0.86, top, z, 0.08, 'iron', SOOT);
  t.trim(x - 0.16, y + 0.3, z + 0.3, x + 0.16, y + 0.56, z + 0.32, 'glow', WARM, 1);
  t.lamp(x, z + 0.55, y + 0.6, 'lamp', true);
}

/** A counter with shelves of goods behind it, along the wall in the plan's west. */
function counter(t, x0, z0, z1, y) {
  t.box(x0 + 1.5, y, z0, x0 + 2.05, y + 1.05, z1, 'darkWood');
  t.trim(x0 + 1.42, y + 1.05, z0 - 0.06, x0 + 2.13, y + 1.1, z1 + 0.06, 'planks', PALE);
  t.box(x0, y, z0, x0 + 0.4, y + 2.4, z1, 'darkWood', 'hid');
  for (let i = 0; i < 5; i++) t.trim(x0, y + 0.2 + i * 0.5, z0, x0 + 0.4, y + 0.24 + i * 0.5, z1, 'darkWood', PALE);
  for (let i = 0; i < 4; i++) for (let k = 0; k * 0.5 < z1 - z0 - 0.5; k++) {
    const hue = [[1.05, 0.8, 0.4], [0.4, 0.55, 0.6], [0.96, 0.9, 0.8], [0.62, 0.42, 0.32]][(i * 3 + k) % 4];
    t.trim(x0 + 0.05, y + 0.24 + i * 0.5, z0 + 0.1 + k * 0.5, x0 + 0.34, y + 0.46 + i * 0.5 + 0.1 * ((k + i) % 2), z0 + 0.48 + k * 0.5, 'cream', hue, 0.4);
  }
}

/** A woven rug on the floor, with a border. */
function rug(t, x0, z0, x1, z1, y, hue = [0.56, 0.26, 0.2]) {
  t.trim(x0, y + 0.003, z0, x1, y + 0.012, z1, 'cloth', hue.map((v) => v * 0.6));
  t.trim(x0 + 0.14, y + 0.012, z0 + 0.14, x1 - 0.14, y + 0.018, z1 - 0.14, 'cloth', hue);
  t.trim(x0 + 0.34, y + 0.018, z0 + 0.34, x1 - 0.34, y + 0.022, z1 - 0.34, 'cloth', hue.map((v, i) => v * [1.2, 1.5, 1.4][i]));
}

/** The boat's step: two posts with a ring, where the rail is open. */
function mooring(t, x, z, y) {
  for (const s of [-1, 1]) t.box(x + s * 0.82 - 0.07, y, z - 0.14, x + s * 0.82 + 0.07, y + 1.15, z, 'post');
  t.trim(x - 0.7, y + 0.005, z - 0.5, x + 0.7, y + 0.03, z, 'cream', [1.1, 1.0, 0.7]);
}

/**
 * A house of the street: two floors and a flat roof one can fight on. It stands from -w/2 to w/2 along the street (the plan's x)
 * and -d/2 to d/2 away from it, its front in the south.
 *   door, wide  its front door and how wide the way in is     gap    where its balcony's rail is open
 *   rooms       how many rooms look at the street upstairs    notch  [x0, x1]: where the parapet is open, for a bridge
 *   back        [x]: a door upstairs in its back wall, onto a small gallery   ends    'w', 'e' or 'we': the balcony is open there
 *   inside      what stands below, `above` what stands upstairs, `top` on the roof
 */
function house(title, o) {
  const { w, d, coat, wear = PLAIN, wide = 1.4, rooms = 2, ends = '', notch = null } = o;
  const [x0, x1, z0, z1] = [-w / 2, w / 2, -d / 2, d / 2];
  const [zs0, zs1] = [z0 + WO, z0 + WO + 1.35];
  const b = x0 + WO + 1.4; // the stairs' head, and their foot
  const a = b + 4.8;
  const hole = [b, zs0, a - 0.9, zs1];
  const mid = zs1 + 1.55; // the wall between the hall upstairs and the rooms
  const out = z1 + 1.7;
  const front = o.door ?? 0;
  const gap = o.gap ?? 0;
  return plan(title, [w + 1.4, RF + 2.6, d + 4.6], { coat, post: [0.86, 0.78, 0.68] }, (t) => {
    t.box(x0 - 0.06, -0.8, z0 - 0.06, x1 + 0.06, FL - 0.06, z1 + 0.06, 'stone', null, [0.7, 0.7, 0.7]);
    t.box(x0, FL - 0.06, z0, x1, FL, z1, 'floor');
    const clear = (x, at, r) => Math.abs(x - at) > r;
    const cols = [];
    const n = Math.max(3, Math.round(w / 2.7));
    for (let i = 0; i < n; i++) cols.push(x0 + (w * (i + 0.5)) / n);
    const wide2 = wide / 2 + 0.95;
    shell(t, x0, z0, x1, z1, FL, F1 - 0.3, {
      s: [o.barn ? arch(FL, front, wide, 2.75) : door(FL, front, { id: 'door', w: wide, h: 2.3, open: o.open ?? false }), ...cols.filter((x) => clear(x, front, wide2)).map((x) => pane(FL, x, 1.3, 0.85, 2.3, o.lit ? -1 : 0))],
      n: [...(o.rear !== undefined ? [door(FL, o.rear, { id: 'back', w: 1.2, h: 2.2 })] : []), pane(FL, x1 - 1.3, 0.9, 1.1, 2.2)],
      w: [pane(FL, z1 - 2.2, 1.1, 1.0, 2.2)],
      e: [pane(FL, z1 - 2.2, 1.1, 1.0, 2.2), pane(FL, z0 + 3.4, 1.1, 1.0, 2.2)],
    }, wear);
    // Two flights over one another along the back wall, each climbing west.
    t.flight('w', b, zs0, a, zs1, FL, F1);
    climbRail(t, 'x', zs1 + 0.04, a, b, FL, F1);
    t.flight('w', b, zs0, a, zs1, F1, RF);
    climbRail(t, 'x', zs1 + 0.04, a, b, F1, RF);
    t.slab(x0, z0, x1, z1, F1, [hole], 'floor', 0.3);
    t.slab(x0, z0, x1, z1, RF, [hole], 'planks', 0.3, [0.66, 0.62, 0.58]);
    // Upstairs: the hall with the stairs, the rooms to the street, each with a door to the balcony.
    const each = w / rooms;
    const at = (i) => x0 + each * (i + 0.5);
    const doors = [];
    const looks = [];
    for (let i = 0; i < rooms; i++) {
      doors.push(at(i) - each * 0.2);
      looks.push(at(i) + each * 0.24);
    }
    shell(t, x0, z0, x1, z1, F1, RF - 0.3, {
      s: [...doors.map((x, i) => door(F1, x, { id: `balcony ${i + 1}`, w: 1.25, h: HIGH, open: i % 2 === 0 })), ...looks.map((x) => pane(F1, x, 1.2, 0.9, HIGH))],
      n: [...(o.back !== undefined ? [door(F1, o.back, { id: 'gallery', w: 1.25, h: HIGH, open: true })] : [pane(F1, x1 - 1.3, 1.0, 0.9, HIGH)])],
      w: [pane(F1, z1 - 2.0, 1.2, 0.9, HIGH)],
      e: [pane(F1, z1 - 2.0, 1.2, 0.9, HIGH), pane(F1, mid - 1.0, 1.0, 0.9, HIGH)],
    }, wear);
    t.wall('x', mid, x0 + WO, x1 - WO, F1, RF - 0.3, Array.from({ length: rooms }, (_, i) => (i % 2 ? arch(F1, at(i), 1.3, HIGH) : door(F1, at(i), { id: `room ${i + 1}`, w: 1.25, h: HIGH, open: o.shut !== i }))), { w: WI, a: wear, b: wear });
    for (let i = 1; i < rooms; i++) t.wall('z', x0 + each * i, mid, z1 - WO, F1, RF - 0.3, [], { w: WI, a: wear, b: wear });
    // The balcony over the walk, on posts, with a gap where a boat comes in.
    t.box(x0, F1 - 0.3, z1, x1, F1, out, 'planks', null, [0.78, 0.7, 0.62]);
    t.box(x0, 0, z1, x1, FL, out, 'floor');
    const np = Math.max(3, Math.round(w / 3.2));
    for (let i = 0; i <= np; i++) {
      const x = x0 + 0.1 + ((w - 0.2) * i) / np;
      if (clear(x, front, wide / 2 + 0.1)) t.box(x - 0.09, FL, out - 0.24, x + 0.09, F1 - 0.3, out - 0.06, 'post');
    }
    t.rail(x0, out - 0.08, gap - 0.9, out, F1, 1.0);
    t.rail(gap + 0.9, out - 0.08, x1, out, F1, 1.0);
    if (!ends.includes('w')) t.rail(x0, z1, x0 + 0.08, out, F1, 1.0);
    if (!ends.includes('e')) t.rail(x1 - 0.08, z1, x1, out, F1, 1.0);
    mooring(t, gap, out, F1);
    // A small gallery behind the house, open to the water.
    if (o.back !== undefined) {
      t.box(o.back - 2.2, F1 - 0.3, z0 - 1.7, o.back + 2.2, F1, z0, 'planks', null, [0.78, 0.7, 0.62]);
      for (const s of [-1, 1]) t.box(o.back + s * 2.05 - 0.09, 0, z0 - 1.62, o.back + s * 2.05 + 0.09, F1 - 0.3, z0 - 1.44, 'post');
      for (const s of [-1, 1]) t.rail(o.back + s * 2.2 - (s > 0 ? 0.08 : 0), z0 - 1.7, o.back + s * 2.2 + (s > 0 ? 0 : 0.08), z0, F1, 1.0);
    }
    // The roof: the false front stands chest high over it and higher in the middle, a kerb on the other sides, a chimney.
    const bars = notch ? [[x0, notch[0]], [notch[1], x1]] : [[x0, x1]];
    for (const [p, q] of bars) if (q - p > 0.05) t.box(p, RF, z1 - 0.18, q, RF + 1.1, z1, 'planks', null, ['coat', 0.95]);
    const s0 = o.board ?? [-w * 0.22, w * 0.22];
    t.box(s0[0], RF + 1.1, z1 - 0.18, s0[1], RF + 2.0, z1, 'planks');
    t.trim(s0[0] - 0.1, RF + 2.0, z1 - 0.28, s0[1] + 0.1, RF + 2.14, z1 + 0.14, 'cream', TRIM);
    for (const [p, q] of bars) if (q - p > 0.05) t.trim(p, RF + 1.1, z1 - 0.26, q, RF + 1.2, z1 + 0.12, 'cream', TRIM);
    t.box(x0, RF, z0, x0 + 0.16, RF + 0.28, z1 - 0.18, 'planks', null, TRIM);
    if (!o.eastOpen) t.box(x1 - 0.16, RF, z0, x1, RF + 0.28, z1 - 0.18, 'planks', null, TRIM);
    const behind = o.behind ? [[x0 + 0.16, o.behind[0]], [o.behind[1], x1 - 0.16]] : [[x0 + 0.16, x1 - 0.16]];
    for (const [p, q] of behind) t.box(p, RF, z0, q, RF + 0.28, z0 + 0.16, 'planks', null, TRIM);
    t.rail(b, zs1, a - 0.9, zs1 + 0.08, RF, 0.95);
    t.rail(a - 0.9, zs0, a - 0.82, zs1 + 0.08, RF, 0.95);
    const [cx, cz] = o.chimney ?? [x1 - 1.6, z0 + 2.6];
    t.box(cx - 0.45, RF, cz - 0.45, cx + 0.45, RF + 1.75, cz + 0.45, 'stone', null, [0.86, 0.6, 0.5]);
    t.trim(cx - 0.55, RF + 1.75, cz - 0.55, cx + 0.55, RF + 1.9, cz + 0.55, 'stone', [0.7, 0.5, 0.44]);
    for (const [px, pz] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) t.trim(px - 0.12, FL - 0.1, pz - 0.12, px + 0.12, RF, pz + 0.12, 'cream', TRIM);
    t.trim(x0 - 0.05, F1 - 0.32, z0 - 0.05, x1 + 0.05, F1 - 0.1, z0, 'cream', TRIM);
    for (const x of [x0, x1]) t.trim(x - 0.05, F1 - 0.32, z0, x + 0.05, F1 - 0.1, z1, 'cream', TRIM);
    // Tied to a cleat by the balcony's middle: a painted board with what the house is.
    t.trim(s0[0] + 0.2, RF + 1.2, z1, s0[1] - 0.2, RF + 1.9, z1 + 0.03, 'cream', [0.94, 0.86, 0.66]);
    lantern(t, front + wide / 2 + 0.6, z1 + 0.16, FL + 2.0);
    lantern(t, 0, mid - 0.8, RF - 0.95, 0.4);
    const r = { x0, x1, z0, z1, mid, a, b, out, at, zs1, each };
    o.inside?.(t, r);
    o.above?.(t, r);
    o.top?.(t, r);
    t.room('below', x0, z0, x1, z1, FL);
    t.room('hall', x0, z0, x1, mid, F1);
    for (let i = 0; i < rooms; i++) t.room(`room ${i + 1}`, x0 + each * i, mid, x0 + each * (i + 1), z1, F1);
    t.post('door', front, out + 1.4, 180, 0);
    t.post('below', ...(o.stand ?? [x1 - 2.6, z1 - 2.6]), 180, FL);
    t.post('stairs', Math.min(a + 1.0, x1 - 1.2), zs1 + 0.9, 180, FL);
    t.post('hall', Math.min(a + 0.9, x1 - 1.4), zs1 + 0.7, 180, F1);
    for (let i = 0; i < rooms; i++) {
      t.post(`room ${i + 1}`, at(i) - 0.1, mid + 3.1, 180, F1);
      t.post(`balcony ${i + 1}`, looks[i], z1 + 0.85, 180, F1);
    }
    t.post('roof', Math.max(x0 + 1.4, s0[0] + 0.6), z1 - 1.0, 180, RF);
    t.post('roof 2', x1 - 1.5, z1 - 1.2, 180, RF);
    t.post('roof 3', x1 - 2.8, (zs1 + z1) / 2, 0, RF);
  });
}

const crateBy = (t, list, y) => { for (const [x, z, k = 'crate', up = 0] of list) t.thing(k, x, z, y + up); };

const hotel = house('The hotel', {
  w: 18, d: 13, coat: '#8d9a92', wear: ROSE, rooms: 4, door: -2, wide: 1.8, open: true, gap: 0, notch: [3.2, 4.8], ends: 'e', board: [-5.6, 1.8], shut: 2, lit: true, chimney: [6.6, -0.6], stand: [3.8, 4.9],
  inside: (t, r) => {
    counter(t, r.x0 + WO, 0.6, 4.4, FL);
    laid(t, 2.2, 1.6, FL);
    laid(t, 5.8, 3.2, FL, 3);
    stove(t, 4.0, -1.4, FL, F1 - 0.3);
    rug(t, -5.8, -1.9, -0.9, 2.0, FL);
    t.thing('sofa', -4.0, -2.5, FL);
    t.thing('armchair', -5.9, -0.6, FL, { rot: 90 });
    t.thing('armchair', -5.7, 1.2, FL, { rot: 110 });
    t.thing('sidetable', -4.2, 0.2, FL);
    t.thing('spittoon', -6.9, 0.1, FL);
    t.thing('palm', -8.3, -1.0, FL);
    t.thing('palm', 8.3, 5.8, FL);
    t.thing('clock', 8.6, 0.4, FL, { rot: 270 });
    t.thing('trunk', -6.7, 5.7, FL);
    t.thing('bag', -5.8, 5.8, FL);
    for (const [x, k] of [[5.3, 1], [7.0, 2]]) picture(t, 'x', r.zs1 + 1.6 + WI / 2, x, FL + 1.4, 0.9, 0.7, 1, k);
    t.wall('x', r.zs1 + 1.6, 1.6, r.x1 - WO, FL, F1 - 0.3, [arch(FL, 3.0, 1.4, 2.4)], { w: WI, a: PLAIN, b: ROSE });
    crateBy(t, [[8.0, -5.6], [7.0, -5.8], [8.0, -5.6, 'crate', 0.9], [8.2, -4.2, 'barrel']], FL);
    lantern(t, -1, 2.4, F1 - 0.9, 0.35);
    lantern(t, 5, 2.4, F1 - 0.9, 0.35);
    lantern(t, -8.1, 0.5, RF - 0.95, 0.4); // in the sawyer's room, by the board with the winch's crank (Robin, 2026-12-30)
  },
  above: (t, r) => {
    [0, 1, 2, 3].forEach((i) => {
      const x = r.at(i);
      bed(t, x + 1.35, r.mid + 1.3, F1, 'n', 1.3, i % 2 ? [0.8, 0.5, 0.42] : [0.5, 0.6, 0.6]);
      t.thing('washstand', x - 1.7, r.mid + 0.42, F1);
      picture(t, 'x', r.mid + WI / 2, x - 1.7, F1 + 1.4, 0.7, 0.55, 1, i);
    });
    t.thing('trunk', r.at(1) - 1.6, 3.2, F1, { rot: 90 });
    t.thing('wardrobe', r.at(3) - 1.75, 3.0, F1, { rot: 90 });
    t.thing('chair', r.at(0) - 0.4, 4.4, F1);
  },
  top: (t) => {
    t.box(-7.4, RF, 1.0, -5.2, RF + 1.3, 2.6, 'planks', null, TIN); // the hotel's own tank
    crateBy(t, [[1.4, 0.4], [1.4, 1.4], [2.0, -3.0, 'barrel'], [-0.6, 3.4]], RF);
  },
});

const boarding = house('The boarding house', {
  w: 11, d: 11, coat: '#a78a62', wear: SAGE, rooms: 2, door: 1.4, gap: -1.2, ends: 'w', rear: 3.4,
  inside: (t, r) => {
    t.box(-0.4, FL, 0.4, 3.4, FL + 0.8, 1.5, 'darkWood'); // the long table
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) t.thing('stool', 0.1 + i * 0.95, 0.95 + s * 0.95, FL);
    for (let i = 0; i < 4; i++) t.thing(i % 2 ? 'plate' : 'glass', 0.2 + i * 0.9, 0.95, FL + 0.8);
    stove(t, r.x0 + 1.0, 1.4, FL, F1 - 0.3);
    crateBy(t, [[r.x0 + 1.0, 4.4, 'barrel']], FL);
    t.thing('hutch', 5.1, 0.6, FL, { rot: 270 });
    t.thing('firewood', -4.7, 0.1, FL, { rot: 90 });
    t.thing('bucket', -3.5, 0.9, FL);
    t.thing('sacks', -4.7, 3.3, FL, { rot: 90 });
    t.thing('bench', -2.6, 5.0, FL, { rot: 180 });
    rug(t, -2.6, 1.9, 3.8, 3.4, FL, [0.36, 0.42, 0.34]);
    lantern(t, 1.4, 1.0, F1 - 0.9, 0.35);
  },
  above: (t, r) => {
    bed(t, r.x0 + 1.1, r.mid + 1.4, F1, 'n', 1.2);
    bed(t, -0.9, r.mid + 1.4, F1, 'n', 1.2);
    bed(t, r.x1 - 1.1, r.mid + 1.4, F1, 'n', 1.2, [0.5, 0.62, 0.6]);
    t.thing('washstand', 0.7, 2.6, F1, { rot: 90 });
    t.thing('trunk', -2.9, 4.8, F1);
    rug(t, 1.4, 1.6, 3.4, 3.6, F1, [0.36, 0.42, 0.34]);
    t.thing('chair', 2.4, 3.8, F1, { rot: 90 });
  },
  top: (t) => crateBy(t, [[1.0, 0.6], [2.0, 0.6], [1.5, 0.6, 'crate', 0.9]], RF),
});

const office = house('The water company', {
  w: 12, d: 12, coat: '#c9c0a6', wear: SAGE, rooms: 2, door: 0, wide: 1.8, gap: 2.6, open: true, shut: 0, lit: true, stand: [1.2, 4.4],
  inside: (t, r) => {
    counter(t, r.x0 + WO, 0.8, 4.6, FL);
    for (const [x, z] of [[1.2, 1.2], [3.8, 1.2], [3.8, 3.6]]) {
      t.box(x - 0.7, FL, z - 0.4, x + 0.7, FL + 0.8, z + 0.4, 'darkWood');
      t.thing('chair', x, z - 0.75, FL, { rot: 180 });
      t.thing('lamp', x + 0.4, z, FL + 0.8);
    }
    stove(t, r.x1 - 0.95, -0.6, FL, F1 - 0.3);
    t.thing('clock', 5.6, 5.2, FL, { rot: 270 });
    t.thing('palm', -1.9, 5.3, FL);
    t.thing('bench', 3.6, 5.5, FL, { rot: 180 });
    t.thing('bookcase', -5.5, -1.0, FL, { rot: 90 });
    rug(t, -1.1, 0.4, 0.4, 5.2, FL, [0.3, 0.38, 0.4]);
    lantern(t, 1.8, 2.6, F1 - 0.9, 0.35);
    picture(t, 'z', r.x1 - WO, 1.0, FL + 1.2, 1.7, 1.1, -1, 2);
  },
  above: (t, r) => {
    // The clerk's own room: a desk to stand behind, a safe, plans of the dam on the walls.
    t.box(-4.4, F1, 1.4, -2.4, F1 + 0.8, 2.3, 'darkWood');
    t.thing('chair', -3.4, 0.9, F1, { rot: 180 });
    t.thing('lamp', -4.0, 1.8, F1 + 0.8);
    t.box(r.x0 + WO, F1, 4.3, r.x0 + WO + 0.8, F1 + 1.3, 5.2, 'iron', null, SOOT);
    for (const [z, k] of [[0.6, 1], [2.6, 3]]) picture(t, 'z', r.x0 + WO, z, F1 + 1.1, 1.3, 0.9, 1, k);
    t.box(2.4, F1, 0.6, 4.6, F1 + 0.85, 1.7, 'darkWood');
    t.thing('stool', 3.4, 2.2, F1);
    t.thing('bookcase', 5.5, 1.2, F1, { rot: 270 });
    rug(t, -4.8, 2.4, -1.6, 4.2, F1, [0.3, 0.38, 0.4]);
    crateBy(t, [[5.2, 4.8], [5.2, 3.8]], F1);
  },
  top: (t) => crateBy(t, [[-1.4, 1.6], [2.4, 0.8, 'barrel']], RF),
});

const store = house('The store', {
  w: 12, d: 11, coat: '#84584a', rooms: 2, door: -2.6, wide: 1.6, open: true, gap: -4.2, notch: [-0.8, 0.8], board: [1.4, 5.4], ends: 'w', back: 3.5,
  inside: (t, r) => {
    counter(t, r.x0 + WO, 0.6, 3.8, FL);
    crateBy(t, [[4.8, 1.0], [4.8, 2.0], [4.8, 1.5, 'crate', 0.9], [3.6, 1.2, 'barrel'], [1.6, 3.6, 'barrel'], [2.4, 3.9, 'barrel'], [4.9, 4.3]], FL);
    t.thing('table', 1.2, 1.4, FL);
    t.thing('jug', 1.0, 1.4, FL + 0.77);
    t.thing('hat', 1.5, 1.3, FL + 0.77);
    t.thing('sacks', 5.0, -0.5, FL, { rot: 270 });
    t.thing('sacks', 3.8, -0.4, FL);
    t.thing('basket', 2.4, 0.4, FL);
    t.thing('bucket', 0.0, 0.6, FL);
    t.thing('gunrack', 5.5, 3.1, FL, { rot: 270 });
    lantern(t, 0, 2.2, F1 - 0.9, 0.35);
  },
  above: (t, r) => {
    bed(t, r.x0 + 1.1, r.mid + 1.4, F1, 'n', 1.3);
    crateBy(t, [[4.9, 1.4], [4.9, 2.4], [4.9, 1.9, 'crate', 0.9], [3.7, 1.2], [1.0, 4.5, 'barrel'], [1.0, 1.4, 'barrel']], F1);
    t.thing('chair', -2.4, 3.8, F1, { rot: 90 });
  },
  top: (t) => {
    t.box(3.4, RF, 1.4, 5.0, RF + 1.2, 3.0, 'planks', null, TIN);
    crateBy(t, [[-3.4, 1.0], [-4.4, 1.0]], RF);
  },
});

const assay = house('The assay house', {
  w: 11, d: 10, coat: '#6f7f86', wear: PLAIN, rooms: 2, door: 1.6, gap: -1.4, ends: 'e',
  inside: (t, r) => {
    t.box(-3.6, FL, 0.6, 0.2, FL + 0.95, 1.3, 'darkWood');
    for (const x of [-3.0, -2.2, -1.0, -0.3]) t.thing(x > -2 ? 'bottle' : 'glass', x, 0.95, FL + 0.95);
    stove(t, r.x1 - 0.95, 0.4, FL, F1 - 0.3);
    crateBy(t, [[-4.6, 3.9], [-4.6, 2.9]], FL);
    t.thing('bookcase', -5.0, -0.4, FL, { rot: 90 });
    t.thing('sacks', 4.6, 3.6, FL, { rot: 270 });
    t.thing('sidetable', 3.6, 4.4, FL);
    t.thing('jug', 3.6, 4.4, FL + 0.7);
    t.thing('bucket', 3.4, 0.7, FL);
    rug(t, -3.4, 2.0, 0.6, 3.6, FL, [0.42, 0.36, 0.24]);
    lantern(t, -1, 2.4, F1 - 0.9, 0.35);
  },
  above: (t, r) => {
    bed(t, r.x1 - 1.1, r.mid + 1.4, F1, 'n', 1.2);
    t.box(-4.6, F1, 1.0, -2.6, F1 + 0.85, 1.9, 'darkWood');
    t.thing('trunk', 0.8, 3.7, F1, { rot: 90 });
  },
  top: (t) => crateBy(t, [[0.6, 0.6], [-0.4, 0.4, 'barrel']], RF),
});

const saloon = house('The saloon', {
  w: 13, d: 11, coat: '#7d5a44', wear: ROSE, rooms: 3, door: 0, wide: 1.8, open: true, gap: 4.4, lit: true, stand: [-1.2, 3.4],
  inside: (t, r) => {
    t.box(r.x0 + 1.9, FL, 0.2, r.x0 + 2.5, FL + 1.1, 4.8, 'darkWood');
    t.trim(r.x0 + 1.84, FL + 1.1, 0.14, r.x0 + 2.56, FL + 1.15, 4.86, 'darkWood', PALE);
    for (const y of [FL + 1.2, FL + 1.75]) t.trim(r.x0 + WO, y, 0.2, r.x0 + WO + 0.3, y + 0.04, 4.8, 'darkWood', PALE, 0.4);
    for (let i = 0; i < 7; i++) t.thing('bottle', r.x0 + WO + 0.16, 0.5 + i * 0.62, FL + 1.24);
    for (let i = 0; i < 4; i++) t.thing(i % 2 ? 'glass' : 'bottle', r.x0 + 2.2, 0.8 + i * 1.0, FL + 1.15);
    for (let i = 0; i < 3; i++) t.thing('stool', r.x0 + 3.1, 1.0 + i * 1.3, FL);
    laid(t, 1.4, 1.4, FL);
    laid(t, 4.4, 3.6, FL, 3);
    t.thing('piano', -3.4, -3.3, FL);
    t.thing('stool', -3.4, -2.3, FL);
    t.thing('spittoon', -3.0, 4.9, FL);
    t.thing('spittoon', 2.9, -0.4, FL);
    t.thing('bench', 4.4, 5.1, FL, { rot: 180 });
    rug(t, -1.9, -2.6, 2.4, 0.2, FL);
    stove(t, r.x1 - 1.0, 0.0, FL, F1 - 0.3);
    lantern(t, -1, 2.6, F1 - 0.9, 0.35);
    lantern(t, 3.4, 2.0, F1 - 0.9, 0.35);
  },
  above: (t, r) => {
    [0, 1, 2].forEach((i) => bed(t, r.at(i) + 1.1, r.mid + 1.4, F1, 'n', 1.3, i % 2 ? [0.5, 0.6, 0.6] : [0.8, 0.5, 0.42]));
    t.thing('washstand', r.at(1) - 1.4, r.mid + 0.42, F1);
    t.thing('trunk', r.at(2) - 1.3, 4.0, F1, { rot: 90 });
  },
  top: (t) => crateBy(t, [[-1.4, 0.4], [-0.4, 0.4], [3.0, 2.0, 'barrel']], RF),
});

const smithy = house('The smithy', {
  w: 12, d: 11, coat: '#5f5148', wear: BARE, rooms: 2, door: 0, wide: 3.2, barn: true, gap: -3.4, notch: [2.4, 4.2], behind: [0.1, 1.9], board: [-4.6, 0.6], chimney: [4.6, 1.4],
  inside: (t, r) => {
    t.box(r.x1 - 2.6, FL, -0.2, r.x1 - WO, FL + 1.0, 1.8, 'stone', null, SOOT); // the forge
    t.trim(r.x1 - 2.3, FL + 1.0, 0.2, r.x1 - 0.8, FL + 1.06, 1.4, 'glow', WARM, 1);
    t.lamp(r.x1 - 1.6, 0.8, FL + 1.4, 'fire');
    t.box(0.9, FL, 0.2, 1.5, FL + 0.85, 0.7, 'iron', null, INK); // the anvil on its block
    crateBy(t, [[r.x0 + 1.0, 1.0], [r.x0 + 1.0, 2.0], [r.x0 + 1.0, 4.4, 'barrel'], [r.x0 + 1.9, 4.5, 'barrel']], FL);
    t.thing('bucket', 2.4, 0.5, FL);
    t.thing('worktable', -5.2, -0.8, FL, { rot: 90 });
    t.thing('sacks', 5.1, 3.4, FL, { rot: 270 });
    t.thing('firewood', 4.9, -1.2, FL, { rot: 270 });
    lantern(t, -1.6, 2.4, F1 - 0.9, 0.35);
  },
  above: (t, r) => {
    crateBy(t, [[r.x0 + 1.0, r.mid + 1.0], [r.x0 + 1.0, r.mid + 2.0], [2.6, 1.4], [3.6, 1.4], [3.1, 1.4, 'crate', 0.9]], F1);
    bed(t, r.x1 - 1.1, 3.8, F1, 's', 1.2);
  },
  top: (t) => {
    t.box(-3.6, RF, 0.4, -2.0, RF + 1.25, 1.6, 'planks', null, TIN);
    crateBy(t, [[1.6, 0.2], [1.6, 1.2]], RF);
  },
});

/**
 * The church: a wide nave with flat leads over its aisles and a higher middle between them, so a man walks all the way round it on
 * the roof; a tower over the street door, a beam out of it to hoist the bell.
 */
export const TOWER = { r: 2.5, z0: 4.2, z1: 9, top: RF + 6.4 };
const church = plan('The church', [14, RF + 14, 24], { coat: '#d6cfbd', post: [0.9, 0.86, 0.78] }, (t) => {
  const [x0, x1, z0, z1] = [-6, 6, -9, 9];
  const T = TOWER;
  t.box(x0 - 0.1, -0.8, z0 - 0.1, x1 + 0.1, FL - 0.06, z1 + 0.1, 'stone', null, [0.7, 0.7, 0.7]);
  t.box(x0, FL - 0.06, z0, x1, FL, z1, 'floor');
  const win = (z) => pane(FL, z, 1.2, 1.4, 4.4);
  shell(t, x0, z0, x1, z1, FL, RF - 0.3, { s: [door(FL, 0, { id: 'door', w: 2.0, h: 2.7, open: true })], w: [-6, -2.4, 1.2].map(win), e: [-6, -2.4, 1.2].map(win) }, PLAIN, { mat: 'stone' });
  t.slab(x0 - 0.15, z0 - 0.15, x1 + 0.15, z1 + 0.15, RF, [], 'stone', 0.3, [0.52, 0.55, 0.57]);
  // The middle of the roof, higher, with a gable over it and dark panes in its sides.
  t.box(-3.1, RF, -6.4, 3.1, RF + 2.2, T.z0, 'stone');
  for (const s of [-1, 1]) for (const z of [-5, -2.6, -0.2, 2.2]) {
    t.trim(s * 3.1, RF + 0.6, z - 0.5, s * 3.14, RF + 1.8, z + 0.5, 'cream', [0.18, 0.22, 0.26], 0.6);
    t.trim(s * 3.1, RF + 1.15, z - 0.5, s * 3.17, RF + 1.21, z + 0.5, 'cream', TRIM);
  }
  t.p.trim.push({ gable: [-3.1, -6.4, 3.1, T.z0], y: RF + 2.2, rise: 2.3, over: 0.3, ridge: 'z', snow: 0, end: ['coat', 0.96], trim: TRIM });
  for (let i = 0; i < 3; i++) t.box(-3.1 + i * 1.0, RF + 2.2 + i * 0.76, -6.4, 3.1 - i * 1.0, RF + 2.2 + (i + 1) * 0.76, T.z0, 'roof', 'hid');
  // A low wall round the leads, open where the flume comes in.
  const kerb = (a, b, c, d) => t.box(a, RF, b, c, RF + 0.75, d, 'stone', null, TRIM);
  kerb(x0, z0, x1, z0 + 0.16);
  kerb(x0, z0 + 0.16, x0 + 0.16, z1);
  kerb(x1 - 0.16, z0 + 0.16, x1, z1);
  kerb(x0 + 0.16, z1 - 0.16, -T.r, z1);
  kerb(T.r, z1 - 0.16, 3.8, z1);
  kerb(5.6, z1 - 0.16, x1 - 0.16, z1);
  // The tower: shut to the leads, louvres where the bell hangs, a spire.
  t.box(-T.r, RF, T.z0, T.r, T.top, T.z1, 'stone');
  for (const [nx, nz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) for (let i = 0; i < 7; i++) {
    const y = T.top - 2.6 + i * 0.32;
    const c = (T.z0 + T.z1) / 2;
    const half = (T.z1 - T.z0) / 2;
    if (nx) t.trim(nx * T.r, y, c - 0.8, nx * (T.r + 0.06), y + 0.2, c + 0.8, 'darkWood', [0.4, 0.36, 0.32]);
    else t.trim(-0.8, y, c + nz * half, 0.8, y + 0.2, c + nz * (half + 0.06), 'darkWood', [0.4, 0.36, 0.32]);
  }
  t.trim(-T.r - 0.25, T.top, T.z0 - 0.25, T.r + 0.25, T.top + 0.25, T.z1 + 0.25, 'cream', TRIM);
  t.p.trim.push({ hip: [-T.r - 0.2, T.z0 - 0.2, T.r + 0.2, T.z1 + 0.2], y0: T.top + 0.25, y1: T.top + 7.2, in: [T.r + 0.18, (T.z1 - T.z0) / 2 + 0.18], mat: 'roof', sky: 1 });
  t.pole(0, T.top + 7, T.top + 8.4, (T.z0 + T.z1) / 2, 0.05, 'iron', INK);
  // The beam the bell was hoisted by, out over the leads on the north side.
  t.trim(T.r, T.top - 0.9, 6.5, T.r + 2.5, T.top - 0.65, 6.75, 'darkWood', TIMBER);
  t.trim(T.r, T.top - 2.0, 6.55, T.r + 0.14, T.top - 0.9, 6.7, 'darkWood', TIMBER);
  // A porch over the door: its flat top is a jetty when the water is up.
  t.box(-2.3, F1 - 0.25, z1, 2.3, F1, z1 + 2.4, 'planks', null, [0.6, 0.6, 0.6]);
  for (const x of [-2.1, 2.1]) t.box(x - 0.12, 0, z1 + 2.1, x + 0.12, F1 - 0.25, z1 + 2.34, 'post');
  t.box(-2.3, 0, z1, 2.3, FL, z1 + 2.4, 'stone', null, [0.75, 0.75, 0.75]);
  // Within: pews, and a table for an altar.
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) t.box(s * 1.1, FL, -4.6 + i * 1.5, s * 4.6, FL + 0.9, -4.2 + i * 1.5, 'darkWood');
  t.box(-1.2, FL, -7.6, 1.2, FL + 1.0, -6.8, 'darkWood', null, PALE);
  for (const x of [-0.8, 0.8]) {
    // A candle on the table, its stick of brass.
    t.lamp(x, -7.2, FL + 1.42, 'candle', true);
    t.trim(x - 0.07, FL + 1.0, -7.27, x + 0.07, FL + 1.03, -7.13, 'iron', [1.0, 0.76, 0.4]);
    t.trim(x - 0.03, FL + 1.03, -7.23, x + 0.03, FL + 1.32, -7.17, 'cream', [1.1, 1.06, 0.92]);
    t.trim(x - 0.016, FL + 1.32, -7.216, x + 0.016, FL + 1.4, -7.184, 'glow', WARM, 1);
  }
  rug(t, -0.9, -6.7, 0.9, 8.4, FL);
  for (const s of [-1, 1]) t.thing('bench', s * 3.0, 7.4, FL, { rot: 180 });
  lantern(t, 0, -1, F1 + 1.4, 1.6);
  t.room('nave', x0, z0, x1, z1, FL);
  t.post('altar', 0, -5.8, 180, FL);
  t.post('nave', -0.2, 5.6, 0, FL);
  t.post('leads north', 4.6, 0, 90, RF);
  t.post('leads south', -4.6, 1, 270, RF);
  t.post('leads back', 0, -7.8, 0, RF);
});

/**
 * The saw mill, open all round: the saw below, over it the deck where the logs lie, and a gallery under the roof with the winch and the
 * gate of the flume. Its ground is the town's; its middle over the brook's east bank.
 */
export const MILL = { w: 12, d: 18, top: RF + 3.4, gate: 0.8 };
const mill = plan('The saw mill', [14, RF + 8, 20], { coat: '#7c6a56', post: [0.62, 0.52, 0.42] }, (t) => {
  const [x0, x1, z0, z1] = [-MILL.w / 2, MILL.w / 2, -MILL.d / 2, MILL.d / 2];
  t.box(x0 - 0.1, -1.6, z0 - 0.1, x1 + 0.1, FL - 0.06, z1 + 0.1, 'stone', null, [0.66, 0.68, 0.68]);
  t.box(x0, FL - 0.06, z0, x1, FL, z1, 'floor');
  shell(t, x0, z0, x1, z1, FL, F1 - 0.3, { w: [arch(FL, 0, 3.4, 2.8), pane(FL, -6, 1.4, 1.0, 2.3), pane(FL, 6, 1.4, 1.0, 2.3)], s: [arch(FL, 2.6, 2.2, 2.7)], n: [arch(FL, 0, 3.0, 2.8)], e: [pane(FL, 5, 1.4, 1.0, 2.3)] }, BARE);
  // Below: the saw on its long bed.
  t.box(-1.6, FL, -5.6, -0.4, FL + 0.8, 4.6, 'darkWood', null, TIMBER);
  t.p.trim.push({ across: true, x0: -1.03, x1: -0.97, y: FL + 0.85, z: -0.4, r: 0.85, mat: 'iron', tint: [0.75, 0.78, 0.8] });
  t.box(-1.5, FL + 0.8, 0.8, -0.5, FL + 1.6, 4.4, 'wood', null, [0.86, 0.7, 0.5]);
  // What it has sawn, stacked with laths between; sawdust under the blade.
  t.box(1.5, FL, -2.4, 2.8, FL + 1.0, 1.4, 'planks', 'hid');
  for (let i = 0; i < 5; i++) for (let k = 0; k < 4; k++) t.trim(1.5 + k * 0.33, FL + 0.06 + i * 0.2, -2.4 + 0.06 * ((i * 3 + k) % 3), 1.81 + k * 0.33, FL + 0.2 + i * 0.2, 1.4 - 0.07 * ((i + k * 2) % 3), 'planks', [1.0, 0.84, 0.6].map((v) => v * (0.86 + 0.05 * ((i + k) % 4))));
  t.trim(-2.0, FL + 0.003, -1.6, 0.1, FL + 0.03, 0.7, 'cream', [0.94, 0.76, 0.48]);
  t.trim(-1.8, FL + 0.03, -1.2, -0.2, FL + 0.09, 0.3, 'cream', [1.0, 0.82, 0.52]);
  t.thing('worktable', -5.2, -4.0, FL, { rot: 90 });
  t.thing('sacks', -5.1, 4.2, FL, { rot: 90 });
  t.thing('bucket', 0.2, 5.0, FL);
  t.thing('firewood', 5.2, 4.6, FL, { rot: 270 });
  crateBy(t, [[3.6, -7.6], [4.6, -7.6], [4.1, -7.6, 'crate', 0.9], [-4.8, 7.6, 'barrel'], [-4.0, 7.8, 'barrel']], FL);
  // The stair to the deck, along the east wall; the one to the gallery, along the north.
  const s1 = [x1 - WO - 1.4, -3.0, x1 - WO, 1.8];
  t.flight('n', s1[0], s1[1], s1[2], s1[3], FL, F1);
  climbRail(t, 'z', s1[0] - 0.04, s1[3], s1[1], FL, F1);
  const saw = [-2.2, -2.6, 0.4, 2.4]; // open over the saw
  t.slab(x0, z0, x1, z1, F1, [[s1[0], s1[1], s1[2], s1[3] - 0.9], saw], 'planks', 0.3, [0.8, 0.72, 0.62]);
  t.rail(s1[0] - 0.08, s1[1], s1[0], s1[3] - 0.9, F1, 1.0);
  t.rail(s1[0], s1[3] - 0.9, s1[2], s1[3] - 0.82, F1, 1.0);
  for (const [a, b, c, d] of [[saw[0], saw[1] - 0.08, saw[2], saw[1]], [saw[0], saw[3], saw[2], saw[3] + 0.08], [saw[0] - 0.08, saw[1], saw[0], saw[3]], [saw[2], saw[1], saw[2] + 0.08, saw[3]]]) t.rail(a, b, c, d, F1, 1.0);
  // Its sides: boards to the hip, posts to the roof. Open in the west, where the logs come in.
  const half = (axis, c, a0, a1) => (axis === 'x' ? t.box(a0, F1, c - 0.08, a1, F1 + 1.05, c + 0.08, 'planks', null, ['coat', 0.96]) : t.box(c - 0.08, F1, a0, c + 0.08, F1 + 1.05, a1, 'planks', null, ['coat', 0.96]));
  half('x', z0 + 0.08, x0, x1);
  half('x', z1 - 0.08, x0, x1);
  half('z', x1 - 0.08, z0, z1);
  half('z', x0 + 0.08, z0, -2.4);
  half('z', x0 + 0.08, 2.0, z1);
  mooringZ(t, x0, -0.2, F1);
  for (const x of [x0 + 0.15, x1 - 0.15]) for (const z of [z0 + 0.15, -4.4, 4.0, z1 - 0.15]) t.box(x - 0.17, F1, z - 0.17, x + 0.17, MILL.top, z + 0.17, 'post');
  for (const [x, z] of [[-3.4, -5.6], [-3.4, 5.4]]) {
    // Logs on the deck: cover that does not break.
    for (let i = 0; i < 3; i++) t.p.trim.push({ along: true, x: x - 0.6 + i * 0.6, y: F1 + 0.3, z0: z - 2.0, z1: z + 2.0, r: 0.3, mat: 'wood', tint: [0.6, 0.46, 0.34] });
    for (let i = 0; i < 2; i++) t.p.trim.push({ along: true, x: x - 0.3 + i * 0.6, y: F1 + 0.8, z0: z - 1.9, z1: z + 1.9, r: 0.3, mat: 'wood', tint: [0.66, 0.5, 0.36] });
    t.box(x - 0.9, F1, z - 2.0, x + 0.9, F1 + 1.1, z + 2.0, 'wood', 'hid');
  }
  crateBy(t, [[2.4, 5.6], [2.4, 6.6], [2.0, -6.6, 'barrel']], F1);
  // The gallery, three metres deep in the south and along the east.
  const g0 = [x0, z1 - 4.2];
  const s2 = [-3.4, z0 + 0.3, 1.6, z0 + 1.7];
  t.flight('e', s2[0], s2[1], s2[2], s2[3], F1, RF);
  climbRail(t, 'x', s2[3] + 0.04, s2[0], s2[2], F1, RF);
  t.box(s2[2], RF - 0.25, z0, x1, RF, z0 + 3.0, 'planks', null, [0.8, 0.72, 0.62]);
  t.box(x1 - 3.0, RF - 0.25, z0 + 3.0, x1, RF, g0[1], 'planks', null, [0.8, 0.72, 0.62]);
  t.box(g0[0], RF - 0.25, g0[1], x1, RF, z1, 'planks', null, [0.8, 0.72, 0.62]);
  t.rail(s2[2], z0 + 3.0, x1 - 3.0, z0 + 3.08, RF, 1.0);
  t.rail(x1 - 3.08, z0 + 3.0, x1 - 3.0, g0[1], RF, 1.0);
  t.rail(g0[0], g0[1] - 0.08, x1 - 3.0, g0[1], RF, 1.0);
  for (const x of [x1 - 3.0, x0 + 0.2, -1.0]) t.box(x - 0.12, F1, g0[1] - 0.1, x + 0.12, RF - 0.25, g0[1] + 0.14, 'post');
  t.box(x1 - 3.1, F1, z0 + 2.8, x1 - 2.86, RF - 0.25, z0 + 3.04, 'post');
  const sideG = (a, b, c, d) => t.box(a, RF, b, c, RF + 1.05, d, 'planks', null, ['coat', 0.96]);
  sideG(x1 - 0.12, z0, x1, z1);
  sideG(s2[2], z0, x1 - 0.12, z0 + 0.12);
  sideG(x0, z1 - 0.12, MILL.gate - 0.95, z1);
  sideG(MILL.gate + 0.95, z1 - 0.12, x1 - 0.12, z1);
  sideG(x0, g0[1], x0 + 0.12, z1 - 0.12);
  // The winch: a drum on two cheeks, its rope to the gate.
  t.box(-4.6, RF, z1 - 1.5, -4.3, RF + 1.1, z1 - 0.7, 'darkWood', null, TIMBER);
  t.box(-2.9, RF, z1 - 1.5, -2.6, RF + 1.1, z1 - 0.7, 'darkWood', null, TIMBER);
  t.p.trim.push({ across: true, x0: -4.4, x1: -2.8, y: RF + 0.8, z: z1 - 1.1, r: 0.3, mat: 'wood', tint: [0.7, 0.6, 0.44] });
  t.box(-4.4, RF + 0.5, z1 - 1.4, -2.8, RF + 1.1, z1 - 0.8, 'wood', 'hid');
  for (const x of [MILL.gate - 1.0, MILL.gate + 1.0]) t.box(x - 0.12, RF, z1 - 0.2, x + 0.12, RF + 2.9, z1 + 0.1, 'post');
  t.trim(MILL.gate - 1.2, RF + 2.9, z1 - 0.2, MILL.gate + 1.2, RF + 3.15, z1 + 0.1, 'darkWood', TIMBER);
  // The roof on its posts.
  t.p.trim.push({ gable: [x0, z0, x1, z1], y: MILL.top, rise: 3.0, over: 0.7, ridge: 'z', snow: 0, end: ['coat', 0.8], trim: TIMBER });
  for (let i = 0; i < 4; i++) t.box(x0 + i * 1.5, MILL.top + i * 0.75, z0, x1 - i * 1.5, MILL.top + (i + 1) * 0.75, z1, 'roof', 'hid');
  t.box(x0, MILL.top - 0.2, z0, x1, MILL.top, z1, 'planks', null, [0.5, 0.44, 0.38]);
  lantern(t, 2.0, 0, F1 + 2.6, 0.6);
  lantern(t, 0, z1 - 2.2, RF + 2.4, 0.6);
  t.room('saw', x0, z0, x1, z1, FL);
  t.room('deck', x0, z0, x1, z1, F1);
  t.post('saw', 2.0, 3.6, 270, FL);
  t.post('bed', 1.2, -5.0, 270, FL);
  t.post('deck', 2.2, -1.0, 270, F1);
  t.post('deck 2', -1.2, 4.4, 270, F1);
  t.post('deck 3', 0.6, -5.4, 270, F1);
  t.post('gallery', 4.6, 2.0, 270, RF);
  t.post('winch', -1.6, z1 - 2.4, 0, RF);
});

function mooringZ(t, x, z, y) {
  for (const s of [-1, 1]) t.box(x, y, z + s * 2.2 - 0.07, x + 0.14, y + 1.15, z + s * 2.2 + 0.07, 'post');
}

/** The gate house on the top of the dam: in at the west, out at the east; the great wheels, and the powder. */
export const GATES = { w: 8, d: 5.2 };
const gatehouse = plan('The gate house', [10, 7.5, 7], { coat: '#6a6258', post: [0.6, 0.5, 0.42] }, (t) => {
  const [x0, x1, z0, z1] = [-GATES.w / 2, GATES.w / 2, -GATES.d / 2, GATES.d / 2];
  const top = 3.5;
  t.box(x0, 0, z0, x1, 0.12, z1, 'floor');
  shell(t, x0, z0, x1, z1, 0.12, top, { w: [door(0.12, 0.9, { id: 'west', w: 1.3, h: 2.3 })], e: [door(0.12, 0.9, { id: 'east', w: 1.3, h: 2.3 })], s: [pane(0.12, -1.6, 1.3, 1.0, 2.2), pane(0.12, 1.8, 1.3, 1.0, 2.2)], n: [pane(0.12, 0, 1.6, 1.0, 2.2)] }, BARE);
  // Two wheels on their stems, which lift the gates of the dam.
  for (const x of [-1.7, 1.5]) {
    t.box(x - 0.34, 0.12, -1.75, x + 0.34, 0.95, -1.05, 'iron', null, INK);
    t.pole(x, 0.95, 1.5, -1.4, 0.07, 'iron', SOOT);
    t.p.trim.push({ up: true, x, y0: 1.32, y1: 1.4, z: -1.4, r: 0.62, r1: 0.62, mat: 'iron', tint: [0.5, 0.28, 0.2] });
  }
  for (const [x, z, y] of [[3.1, -2.0, 0], [2.4, -2.05, 0], [2.75, -2.0, 0.95]]) t.thing('barrel', x, z, 0.12 + y);
  t.thing('crate', -3.2, -1.9, 0.12);
  t.thing('stool', 0.2, 1.6, 0.12);
  lantern(t, 0, 0.3, top - 0.6, 0.3);
  t.p.trim.push({ gable: [x0, z0, x1, z1], y: top, rise: 2.2, over: 0.5, ridge: 'x', snow: 0, end: ['coat', 0.96], trim: TRIM });
  t.box(x0, top, z0, x1, top + 0.12, z1, 'planks');
  for (let i = 0; i < 3; i++) t.box(x0, top + 0.12 + i * 0.7, z0 + i * 0.85, x1, top + 0.12 + (i + 1) * 0.7, z1 - i * 0.85, 'roof', 'hid');
  t.room('gates', x0, z0, x1, z1, 0.12);
  t.post('wheel', -0.1, -1.0, 180, 0.12);
  t.post('window', 2.8, 0.2, 90, 0.12);
});

/** The little tower that stands in the lake, over the valve. */
const valve = plan('The valve tower', [6, 7, 6], { coat: '#7b7468', post: [0.6, 0.5, 0.42] }, (t) => {
  const r = 2.1;
  t.box(-r - 0.5, -0.3, -r - 0.5, r + 0.5, 0, r + 0.5, 'planks', null, [0.7, 0.64, 0.56]);
  shell(t, -r, -r, r, r, 0, 3.0, { s: [door(0, 0, { id: 'door', w: 1.2, h: 2.2 })], w: [pane(0, 0, 1.0, 1.0, 2.1)], e: [pane(0, 0, 1.0, 1.0, 2.1)] }, BARE);
  t.box(-0.35, 0, -1.7, 0.35, 0.95, -1.0, 'iron', null, INK);
  t.p.trim.push({ up: true, x: 0, y0: 1.2, y1: 1.28, z: -1.35, r: 0.55, r1: 0.55, mat: 'iron', tint: [0.5, 0.28, 0.2] });
  t.pole(0, 0.95, 1.3, -1.35, 0.06, 'iron', SOOT);
  lantern(t, 1.0, 0.4, 2.4, 0.3);
  t.p.trim.push({ hip: [-r - 0.45, -r - 0.45, r + 0.45, r + 0.45], y0: 3.0, y1: 5.4, in: [r + 0.4, r + 0.4], mat: 'roof', sky: 1 });
  t.box(-r, 3.0, -r, r, 3.4, r, 'roof', 'hid');
  t.room('valve', -r, -r, r, r, 0);
  t.post('valve', 0.9, 0.9, 0, 0);
});

export const LOWWATER = {
  'low-hotel': hotel, 'low-boarding': boarding, 'low-office': office, 'low-store': store, 'low-assay': assay, 'low-saloon': saloon,
  'low-smithy': smithy, 'low-church': church, 'low-mill': mill, 'low-gates': gatehouse, 'low-valve': valve,
};

// ---- The dam, the stairs up and down it, the landing; and the bridges, the flume, what floats. Boxes of the level itself.

const box = (x0, y0, z0, x1, y1, z1, mat, more = {}) => ({ at: [(x0 + x1) / 2, (z0 + z1) / 2], size: [x1 - x0, y1 - y0, z1 - z0], y: y0, mat, ...more });
const rail = (x0, z0, x1, z1, y, tide) => [box(x0, y, z0, x1, y + 1, z1, 'wood', { how: 'rail', ...(tide ? { tide } : {}) }), box(x0, y + 1, z0, x1, y + 1.65, z1, 'wood', { how: 'air', ...(tide ? { tide } : {}) })];

/** The dam lies across the valley; `gap`: the middle that goes. */
export const DAM = { x: 40, north: -60, back: -57.5, face: -52.4, gap: 10, stair: -32.5, gates: 24, out: 36.6 };
const DRY = [0, 0];
const WET = [1, 9];
const D = DAM;
const body = (x0, x1, more) => [
  box(x0, 0, D.north, x1, CREST, D.face, 'darkWood', { how: 'hid', ...more }),
];
/** Along the town's side a wall of planks to stand behind; along the lake's side logs, and nobody goes over them. */
const wallTown = (x0, x1, more) => box(x0, CREST, D.face - 0.3, x1, CREST + 0.95, D.face, 'planks', more);
const wallLake = (x0, x1, more) => [box(x0, CREST, D.north, x1, CREST + 1.05, D.back, 'darkWood', { how: 'hid', ...more }), box(x0, CREST + 1.05, D.north, x1, CREST + 6, D.back, 'edge', { how: 'air', ...more })];
const VALVE = 32;

const crest = [
  ...body(-D.x, -D.gap), ...body(D.gap, D.x), ...body(-D.gap, D.gap, { tide: DRY }),
  wallTown(-D.x, -33.8), wallTown(-31.2, -D.gap), wallTown(D.gap, D.gates - 4), wallTown(D.gates + 4, 35.4), wallTown(37.8, D.x), wallTown(-D.gap, D.gap, { tide: DRY }),
  ...wallLake(-D.x, -D.gap), ...wallLake(D.gap, VALVE - 0.8), ...wallLake(VALVE + 0.8, D.x), ...wallLake(-D.gap, D.gap, { tide: DRY }),
  // Nobody walks round the gate house.
  // What stands about up there: bales of sacking, a crane's foot, kegs.
  box(-22, CREST, -55.4, -20.2, CREST + 1.15, -54.2, 'cloth', { how: 'hid' }), box(-14.6, CREST, -56.8, -13, CREST + 1.2, -55.6, 'wood'),
  box(-5.4, CREST, -55.2, -3.4, CREST + 1.15, -54, 'cloth', { tide: DRY }), box(3.6, CREST, -56.8, 5.4, CREST + 1.2, -55.4, 'wood', { tide: DRY }), box(13.4, CREST, -55.0, 15, CREST + 1.2, -53.8, 'cloth', { how: 'hid' }),
  // Round the valve's own deck a rail.
  ...rail(VALVE - 2.6, -69.5, VALVE + 2.6, -69.42, CREST), ...rail(VALVE - 2.6, -69.5, VALVE - 2.52, -64.3, CREST), ...rail(VALVE + 2.52, -69.5, VALVE + 2.6, -64.3, CREST), ...rail(VALVE - 2.6, -64.38, VALVE - 0.88, -64.3, CREST), ...rail(VALVE + 0.88, -64.38, VALVE + 2.6, -64.3, CREST),
  // The foot bridge out to the valve.
  box(VALVE - 0.8, CREST - 0.25, -64.6, VALVE + 0.8, CREST, D.back, 'planks'),
  ...rail(VALVE - 0.88, -64.4, VALVE - 0.8, D.north, CREST), ...rail(VALVE + 0.8, -64.4, VALVE + 0.88, D.north, CREST),
];

const landing = (x0, z0, x1, z1, y, more = {}) => box(x0, y - 0.3, z0, x1, y, z1, 'planks', more);
const [A, B] = [-51.2, -49.1]; // the two lanes of a stair before the dam's face
const [WA, WB] = [2.4, 1.75];
const post = (x, z, y0, y1) => box(x - 0.14, y0, z - 0.14, x + 0.14, y1, z + 0.14, 'wood');
const [L1, L2] = [G + 16 / 3, G + 32 / 3];
const E1 = UP + 6.25;
const stairs = [
  // Up in the west: three flights.
  { at: [-24, B], dir: 'w', rise: 16 / 3, run: 7.4, width: WB, y: G, mat: 'planks' },
  { at: [-31.4, A], dir: 'e', rise: 16 / 3, run: 7.4, width: WA, y: L1, mat: 'planks' },
  { at: [-24, B], dir: 'w', rise: 16 / 3, run: 7.4, width: WB, y: L2, mat: 'planks' },
  // Down in the east: two, to the landing.
  { at: [35.4, B], dir: 'w', rise: 6.25, run: 8.6, width: WB, y: UP, mat: 'planks' },
  { at: [26.8, A], dir: 'e', rise: 6.25, run: 8.6, width: WA, y: E1, mat: 'planks' },
];
/** Rails up along a flight of the stairs, from (x0, y0) to (x1, y1), at z: each piece hip high over the highest step beside it. */
const upAlong = (x0, x1, z, y0, y1) => [0, 1, 2, 3, 4, 5, 6, 7].flatMap((i) => {
  const [a, b] = [x0 + ((x1 - x0) * i) / 8, x0 + ((x1 - x0) * (i + 1)) / 8];
  return rail(Math.min(a, b), z - 0.04, Math.max(a, b), z + 0.04, y0 + ((y1 - y0) * (i + 1)) / 8 - 0.1);
});
/** The landing under the dam: a deck over the yard, and the slip the scow lies on. */
export const LANDING = [23.6, -48.2, 38, -38.6];
export const SCOW = { start: [22.1, 5.34, -43.4], way: [[22.1, 5.34, -43.4], [13, 5.34, -31], [0, 5.34, -21], [0, 5.34, 25], [-4.66, 5.34, 37]], w: 1.3, l: 2.7 };
const climbs = [
  landing(-33.8, D.face, -31.4, -48.2, L1), landing(-24, D.face, -21.6, -48.2, L2), landing(-33.8, D.face, -31.4, -48.2, CREST),
  ...rail(-33.88, D.face, -33.8, -48.2, L1), ...rail(-33.8, -48.2, -31.4, -48.12, L1), ...rail(-21.6, D.face, -21.52, -48.2, L2), ...rail(-24, -48.2, -21.6, -48.12, L2), ...rail(-33.88, D.face, -33.8, -48.2, CREST), ...rail(-33.8, -48.2, -31.4, -48.12, CREST),
  ...[-33.7, -31.5, -23.9, -21.7].flatMap((x) => [post(x, -48.0, G, x < -30 ? CREST - 0.3 : L2 - 0.3)]),
  landing(24.6, D.face, 26.8, -48.2, UP + 6.25), landing(35.4, D.face, 37.8, -48.2, CREST),
  ...rail(24.52, D.face, 24.6, -48.2, UP + 6.25), ...rail(24.6, -48.2, 26.8, -48.12, UP + 6.25), ...rail(37.8, D.face, 37.88, -48.2, CREST), ...rail(35.4, -48.2, 37.8, -48.12, CREST),
  // Along the open side of each flight, and between two of them where one lies far over the other.
  ...upAlong(-24, -31.4, -48.2, G, L1), ...upAlong(-24, -31.4, -48.2, L2, CREST), ...upAlong(-24, -31.4, -50.0, L2, CREST), ...rail(-31.44, D.face, -31.36, -50, CREST),
  ...upAlong(35.4, 26.8, -48.2, UP, E1), ...upAlong(26.8, 35.4, -50.0, E1, CREST), ...rail(35.36, -50, 35.44, -48.2, CREST),
  // The deck, the shed on it for the boatmen's things, and rails but where the scow lies.
  landing(LANDING[0], LANDING[1], LANDING[2], LANDING[3], UP), landing(35.4, D.face, 38, LANDING[1], UP),
  ...rail(LANDING[0], LANDING[3] - 0.08, LANDING[2], LANDING[3], UP), ...rail(LANDING[0], LANDING[1], LANDING[0] + 0.08, -46.4, UP), ...rail(LANDING[0], -40.4, LANDING[0] + 0.08, LANDING[3], UP),
  ...rail(LANDING[0], LANDING[1], 26.8, LANDING[1] + 0.08, UP),
  ...[[24, -39], [31, -39], [37.6, -39], [24, -47.8], [31, -47.8], [37.6, -47.8]].map(([x, z]) => post(x, z, 0.3, UP - 0.3)),
  box(33.4, UP, -42.2, 37.6, UP + 2.7, -42.0, 'planks'), box(37.4, UP, -42, 37.6, UP + 2.7, -38.8, 'planks'), box(33.2, UP + 2.7, -42.4, 37.8, UP + 2.9, -38.6, 'roof'), post(33.5, -38.9, UP, UP + 2.7),
  box(34.2, UP, -41.8, 36.8, UP + 0.85, -41.1, 'darkWood'),
  // The slip: two long timbers under the scow.
  ...[-44.9, -41.9].map((z) => box(20.4, 4.75, z - 0.12, LANDING[0], 4.93, z + 0.12, 'wood')), post(20.6, -44.9, G - 1, 4.75), post(20.6, -41.9, G - 1, 4.75),
];

/** The palisade round the foot of the west stair; the gate in it is the level's. */
const palisade = [
  box(-20.2, G, -52.4, -20, G + 3.4, -50.2, 'planks'), box(-20.2, G, -48.4, -20, G + 3.4, -45.6, 'planks'), box(-38, G, -45.8, -20, G + 3.4, -45.6, 'planks'), box(-20.2, G + 2.5, -50.2, -20, G + 3.4, -48.4, 'planks'),
];

/** Where the street's roofs end: their balconies reach on to six metres from its middle. */
const EDGE = 7.7;
const deckY = ROOF;
const trough = (x0, z0, x1, z1, open = '', more = {}) => {
  // A flume: a floor of planks with a low side to the left and the right.
  const out = [box(x0, deckY - 0.22, z0, x1, deckY, z1, 'planks', more)];
  if (!open.includes('n')) out.push(box(x0, deckY, z0, x1, deckY + 0.55, z0 + 0.12, 'planks', more));
  if (!open.includes('s')) out.push(box(x0, deckY, z1 - 0.12, x1, deckY + 0.55, z1, 'planks', more));
  if (!open.includes('w')) out.push(box(x0, deckY, z0, x0 + 0.12, deckY + 0.55, z1, 'planks', more));
  if (!open.includes('e')) out.push(box(x1 - 0.12, deckY, z0, x1, deckY + 0.55, z1, 'planks', more));
  return out;
};
const leg = (x, z) => [post(x, z, 0.3, deckY - 0.22)];
/** [x0, z0, x1, z1] */
export const SPAN = [-6, 62.4, EDGE, 64.2];
const flume = [
  ...trough(27.9, 44, 29.7, 60.1, 'ns'), ...trough(27.9, 60.1, 29.7, 61.9, 'nw'), ...trough(18.7, 60.1, 27.9, 61.9, 'we'),
  // Its last piece, over the street to the church: drawn up till the winch lets it down.
  ...trough(...SPAN, 'we', { tide: [2, 9] }),
  ...[47.5, 51.5, 55.5, 61.0].flatMap((z) => [...leg(28.1, z), ...leg(29.5, z)]),
  ...[25, 21.9].flatMap((x) => [...leg(x, 60.3), ...leg(x, 61.7)]),
];

/** The rope bridge from roof to roof over the street, and the tank on its legs in the south. */
const over = [
  box(-EDGE, ROOF - 0.14, 32.2, EDGE, ROOF, 33.8, 'planks'), ...rail(-EDGE, 32.2, EDGE, 32.28, ROOF), ...rail(-EDGE, 33.72, EDGE, 33.8, ROOF),
  landing(9.6, 74, 14.4, 78.8, ROOF), ...[[9.9, 74.3], [14.1, 74.3], [9.9, 78.5], [14.1, 78.5]].map(([x, z]) => post(x, z, G, ROOF - 0.3)),
  box(10.6, ROOF, 75.8, 13.4, ROOF + 2.6, 78.6, 'planks'),
  // Stones to climb out of the brook by, on both banks.
  ...[-34, -8, 12, 24, 48, 58, 74].flatMap((z) => [box(18.8, 0.4, z, 19.5, 1.3, z + 1.2, 'stone'), box(21.0, 0.4, z + 2, 21.8, 1.3, z + 3.2, 'stone')]),
  // The foot bridges over the brook.
  box(18.7, G - 0.16, 33.4, 22, G, 36.6, 'planks'), box(18.7, G - 0.16, -21.4, 21.9, G, -18.6, 'planks'), box(18.7, G - 0.16, 66, 21.9, G, 68, 'planks'),
];

/** What comes down with the water and stays: logs lashed together, a barn's side, a wagon's bed. */
const float = (x0, z0, x1, z1) => box(x0, RAFT - 0.42, z0, x1, RAFT, z1, 'wood', { how: 'hid', tide: WET });
export const FLOATS = [
  [-7.6, 17.5, -5.6, 28.0], // from the boarding house to the hotel
  [5.6, 19.5, 7.6, 27.0], // from the assay house to the store
  [20.4, 34.3, 22.0, 37.0], // from the store's gallery to the mill
  [-1.8, 53.6, 1.6, 57.6], // alone in the street
  [-8.6, 49.0, -5.6, 53.4],
  [7.0, 43.0, 10.4, 46.4],
];

/** The yard under the dam: stacks of timber, a shed, heaps of clay. */
const yard = [
  ...[[-14, -34, 6, 1.7, 2.0], [-15, -27.5, 6, 1.3, 1.6], [8.5, -37, 5, 1.6, 1.8], [11, -24.6, 5, 1.2, 1.6], [-27, -36.4, 6.5, 1.8, 2.0]].map(([x, z, l, h, d]) => box(x - l / 2, G, z - d / 2, x + l / 2, G + h, z + d / 2, 'wood', { how: 'hid' })),
];
export const STACKS = yard.map((b) => ({ x: b.at[0], z: b.at[1], w: b.size[0], h: b.size[1], d: b.size[2] }));

export const TOWN_STAIRS = stairs;

/** Where trunks lean against the dam, each with its foot behind a block of stone. */
const PROPS = [-17.5, -12.5, -7.5, -2.5, 2.5, 7.5, 12.5, 17];
const feet = PROPS.map((x) => box(x - 0.55, G, -47.6, x + 0.55, G + 1.3, -45.2, 'stone'));

export const TOWN_BOXES = [...crest, ...climbs, ...palisade, ...flume, ...over, ...FLOATS.map((r) => float(...r)), ...yard, ...feet];

/** The land: the valley's floor with the brook in it, the road that comes down from the south, rock on both sides. */
export const LAND = {
  layers: { calm: [4.4, 8.9] }, // its walls of rock stand in beds (src/view/mountain.js), flat where the water comes to: a swimmer finds no ledge there
  flats: [
    { rect: [-38, -52.4, 18.8, 84], y: G }, { rect: [18.8, -52.4, 21.8, 96], y: 0.4 }, { rect: [21.8, -52.4, 38, 84], y: G },
    { rect: [-38, -72, 38, -52.4], y: 0.4 }, // the bed of the lake, and what the dam stands on
    { rect: [-9, 110, 9, 119], y: 10 },
  ],
  ramps: [{ rect: [-9, 84, 9, 110], dir: 's', y0: G, y1: 10 }],
  rock: [{ rect: [-46, -74, -38, 120], top: 25 }, { rect: [38, -74, 46, 120], top: 31 }, { rect: [-38, 84, 38, 120], top: 15 }],
  /** For the eye (src/view/flood.js). */
  dam: {
    x: [-DAM.x, DAM.x], gap: [-DAM.gap, DAM.gap], face: DAM.face, back: DAM.back, north: DAM.north, top: CREST, foot: G - 0.4, lake: 16.4, span: ROOF,
    props: PROPS, leaks: [[-6.2, 8.5], [4.6, 11], [-1.4, 5.2], [7.4, 6.6], [-3.6, 13], [14.6, 7.2]],
  },
};
export const BOUNDS = [-44, -72, 44, 119];
