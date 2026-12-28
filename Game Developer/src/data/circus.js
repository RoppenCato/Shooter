// The places of the papercut circus, for level 6. Robin, 2026-12-27: "Oh do the circus. I want it to have lots of
// those "papercut figures" style if you know what i mean. With moving parts and layers."
//
// Every place, size and number here is Wade, GD's ("mine"). The plans' form is src/data/houses.js, the tool that
// writes them is src/data/grand.js; new here is `paper`: a plan's own papercut figures, moving cards, lit screens
// and rings of riders (src/data/paper.js has the figures, src/sim/cards.js the rules of the moving ones).
// The front of every plan is to +z. Card and canvas stop a man and hide him; a ball goes through.

import { plan, door, arch, pane, bed } from './grand.js';
import { audience } from './bigshow.js';
import drawn from '../../assets/models/circus/rules.json' with { type: 'json' }; // Virgil, AD's, written by his tools/circus-out.mjs

const WI = 0.16;

// Tints. The painted boards are the "cream" paint under a tint, so a tint is nearly the colour itself.
const RED = [0.62, 0.17, 0.12];
const WINE = [0.38, 0.11, 0.14];
const NAVY = [0.1, 0.2, 0.32];
const NIGHT = [0.06, 0.11, 0.18];
const TEAL = [0.18, 0.5, 0.48];
const GOLD = [0.92, 0.64, 0.18];
const CREAM = [1.0, 0.92, 0.76];
const INK = [0.2, 0.2, 0.21];
const TIMBER = [0.62, 0.48, 0.38];
const WARM = [1.9, 1.45, 0.8];

const paperOf = (t) => (t.p.paper ??= { figures: [], cards: [], screens: [], rounds: [] });
/** A figure of card: its foot, the way it looks (180: out of the plan's front). */
const fig = (t, kind, x, z, y, face = 180, more = {}) => paperOf(t).figures.push({ kind, at: [x, z], y, face, ...more });
/** A card that moves by the rules. */
const card = (t, kind, x, z, y, face = 180, more = {}) => paperOf(t).cards.push({ kind, at: [x, z], y, face, ...more });
const screen = (t, x, z, y, w, h, face = 180, deep = 4.6) => paperOf(t).screens.push({ at: [x, z], y, w, h, face, deep });

/** A ridge of striped canvas over a rectangle, its stripes running over the ridge. For the eye. */
function stripes(t, x0, z0, x1, z1, y, rise, colors = [RED, CREAM], wide = 1) {
  const n = Math.max(2, Math.round((x1 - x0) / wide));
  const w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) t.p.trim.push({ hip: [x0 + i * w, z0, x0 + (i + 1) * w, z1], y0: y, y1: y + rise, in: [0, (z1 - z0) / 2], mat: 'cloth', tint: colors[i % colors.length], sky: 1, end: { mat: 'cloth', tint: colors[i % colors.length] } });
}

/** Boards painted in a colour, felt and seen. */
const board = (t, x0, y0, z0, x1, y1, z1, tint) => t.box(x0, y0, z0, x1, y1, z1, 'cream', null, tint);

/** A row of small lamps along x: for the eye, warm glass on a rail. */
function footlights(t, x0, x1, z, y, step = 0.8) {
  t.trim(x0, y, z - 0.05, x1, y + 0.05, z + 0.05, 'darkWood', TIMBER);
  for (let x = x0 + step / 2; x < x1; x += step) t.trim(x - 0.06, y + 0.05, z - 0.06, x + 0.06, y + 0.18, z + 0.06, 'glow', WARM, 1);
}

// ---- The shooting gallery: a counter, three rows of targets, and behind them the clockwork that drives them.
const gallery = plan('The shooting gallery', [12.4, 6.4, 10], { coat: null }, (t) => {
  const F = 0.12;
  t.box(-6.1, -0.4, -4.9, 6.1, F, 2.2, 'floor');
  t.wall('x', -2.7, -5.9, 5.9, F, 4.2, [{ ...door(F, 4.95, { w: 1.35, id: 'prize', locked: 'gallery' }) }], { w: WI, mat: 'cream', tint: NAVY });
  t.wall('x', -4.8, -6.1, 6.1, F, 4.2, [], { w: WI });
  t.wall('z', -6.0, -4.8, 2.0, F, 4.2, [], { w: WI, mat: 'cream', tint: WINE });
  t.wall('z', 6.0, -4.8, 2.0, F, 4.2, [], { w: WI, mat: 'cream', tint: WINE });
  t.box(-6.2, 4.2, -4.95, 6.2, 4.32, 2.3, 'cloth', 'hid');
  stripes(t, -6.4, -5.1, 6.4, 2.9, 4.2, 1.7);
  // The counter, its rifles' rests, and the way in past its end.
  t.box(-5.9, F, 1.5, 3.7, 1.1, 2.0, 'wood', null, [0.9, 0.7, 0.5]);
  t.trim(-5.9, 1.1, 1.4, 3.8, 1.16, 2.12, 'darkWood', TIMBER);
  for (let i = 0; i < 9; i++) t.trim(-5.8 + i * 1.06, 0.3, 2.0, -4.9 + i * 1.06, 0.95, 2.03, 'cream', i % 2 ? GOLD : RED);
  // The three steps the rows run on, and the board that keeps the visitors out of them.
  board(t, -5.9, F, -1.1, 3.9, 0.8, -0.2, NAVY);
  board(t, -5.9, F, -1.9, 3.9, 1.5, -1.1, NAVY);
  board(t, -5.9, F, -2.62, 3.9, 2.25, -1.9, NAVY);
  t.box(3.9, F, -2.62, 4.02, 2.3, -0.2, 'planks');
  for (const [z, y, kind] of [[-0.24, 0.6, 'sea-front'], [-1.14, 1.3, 'hill-front'], [-1.94, 2.04, 'hill-back']]) for (const x of [-3.5, 1.5]) fig(t, kind, x, z, y, 180, { size: 0.5, solid: false, phase: 0 });
  const set = 'gallery';
  for (let i = 0; i < 4; i++) card(t, 'duck', -5.5, -0.62, 0.8, 180, { set, run: { x: 9.1, z: 0, every: 13, phase: i / 4, round: true } });
  card(t, 'hare', -5.2, -1.5, 1.5, 180, { set, run: { x: 8.4, z: 0, every: 9 } });
  card(t, 'buffalo', -4.6, -1.62, 1.5, 180, { set, run: { x: 7.2, z: 0, every: 15, phase: 0.4 } });
  card(t, 'bullseye', -3.6, -2.25, 2.25, 180, { set });
  card(t, 'bullseye', 2.0, -2.25, 2.25, 180, { set });
  fig(t, 'sun', -0.8, -2.56, 3.45, 180, { size: 0.34 });
  fig(t, 'cloud', -4.6, -2.5, 3.6, 180, { size: 0.55 });
  fig(t, 'cloud', 2.9, -2.5, 3.7, 180, { size: 0.5, phase: 3 });
  fig(t, 'valance', -3.1, 2.3, 4.32);
  fig(t, 'valance', 3.1, 2.3, 4.32, 180, { phase: 1.4 });
  fig(t, 'hare', -4.4, 2.34, 4.9, 180, { size: 1.6, solid: false });
  fig(t, 'bullseye', 0, 2.34, 4.5, 180, { size: 1.5, solid: false });
  fig(t, 'duck', 4.4, 2.34, 4.9, 180, { size: 1.8, solid: false, flip: true });
  // Behind: the wheels that turn it all, and the prizes.
  for (const [x, s, p] of [[-4.4, 1.05, 0], [-1.7, 1.2, 2], [1.2, 1.05, 5]]) fig(t, 'gears', x, -4.66, F + 0.2, 180, { size: s, phase: p, solid: false });
  t.box(-5.6, F, -4.6, -4.4, 0.9, -4.0, 'wood');
  t.lamp(-2.4, -3.8, 3.1, 'lamp', true);
  t.lamp(3.6, -3.7, 3.1);
  t.lamp(-3.2, 0.7, 3.3);
  t.lamp(2.4, 0.7, 3.3);
  t.post('counter', 1.5, 0.7, 180, F);
  t.post('prize', -3, -3.7, 270, F);
  t.room('The shooting gallery', -5.9, -2.6, 5.9, 2.0, F);
});

// ---- The paper theatre: a stage with a sea in three layers, a ship that sails between them, and a whale.
const theatre = plan('The paper theatre', [13, 9, 12], { coat: null }, (t) => {
  const D = 0.9; // the stage's floor
  t.box(-6.1, -0.4, -4.3, 6.1, D, 3.3, 'floor');
  t.wall('x', -4.2, -6.1, 6.1, D, 6.9, [door(D, -4.7, { w: 1.1 })], { w: WI });
  t.wall('z', -6.0, -4.1, 3.3, D, 6.9, [], { w: WI });
  t.wall('z', 6.0, -4.1, 3.3, D, 6.9, [], { w: WI });
  t.box(-6.2, 6.9, -4.4, 6.2, 7.02, 3.4, 'cloth', 'hid');
  stripes(t, -6.4, -4.6, 6.4, 3.6, 6.9, 1.5, [WINE, GOLD]);
  t.flight('s', -5.5, -5.9, -3.9, -4.3, 0, D);
  // The sky, 1.3 m before the back wall, so there is a way behind it.
  board(t, -4.0, D, -3.0, 5.9, 6.7, -2.9, NIGHT);
  fig(t, 'stage', 0, 3.34, 0);
  footlights(t, -4.4, 4.4, 3.1, D);
  fig(t, 'sea-front', 0, 2.5, D);
  card(t, 'ship', -2.4, 1.8, D + 0.1, 180, { run: { x: 4.2, z: 0, every: 21 } });
  fig(t, 'sea-mid', 0, 1.1, D);
  fig(t, 'whale', 1.5, -0.5, D + 0.7, 180, { size: 1.15 });
  fig(t, 'sea-back', 0, -1.0, D);
  fig(t, 'moon', -2.3, -2.78, 4.9, 180, { size: 0.8 });
  fig(t, 'cloud', 1.4, -2.4, 4.6);
  fig(t, 'cloud', -3.2, -2.0, 3.6, 180, { size: 0.7, phase: 4 });
  for (const [x, y, s] of [[0.4, 5.9, 0.7], [2.9, 5.5, 0.9], [4.0, 4.1, 0.6], [-0.6, 4.0, 0.5], [-3.9, 5.9, 0.6]]) fig(t, 'star', x, -2.8, y, 180, { size: s });
  fig(t, 'bird', 3.2, -1.6, 3.6, 180, { size: 0.6 });
  // The other side of the sky: the man who turns the sea, his wheels and his chair.
  fig(t, 'gears', 3.4, -3.12, D + 0.1, 0, { size: 0.95, solid: false });
  fig(t, 'gears', 0.4, -3.12, D + 0.1, 0, { size: 1.05, phase: 3, solid: false });
  t.thing('trunk', 5.2, -3.6, D);
  t.thing('stool', 1.9, -3.8, D);
  t.lamp(-1.8, -3.6, 3.4, 'lamp', true);
  t.lamp(-3.4, 2.2, 5.4, 'lamp', true);
  t.lamp(3.4, 2.2, 5.4, 'lamp', true);
  t.post('waves', -2.6, 0.2, 180, D);
  t.post('waves east', 3.4, 0.2, 180, D);
  t.post('behind', 1.4, -3.6, 90, D);
  // The benches, some knocked over.
  for (const [x, z] of [[-3.4, 5.8], [-1.2, 5.8], [1.2, 5.8], [3.4, 5.8]]) t.thing('bench', x, z, 0);
  t.room('The paper theatre', -5.9, -2.9, 5.9, 3.2, D);
});

// ---- The house of shades: three lanes to and fro, between screens of lit paper. Whoever is in the next lane
// throws his shadow on the screen; some of the shadows are card.
const SH = { X: 9, Z: 8, H: 3.3 };
const shades = plan('The house of shades', [18.4, 6.4, 17], { coat: null }, (t) => {
  const { X, Z, H } = SH;
  const F = 0.1;
  const wall = { w: WI, mat: 'cream', tint: NIGHT };
  t.box(-X - 0.1, -0.4, -Z - 0.1, X + 0.1, F, Z + 0.1, 'floor', null, [0.5, 0.44, 0.42]);
  t.wall('x', Z, -X, X, F, H, [arch(F, -6.6, 2.0, 2.6)], wall);
  t.wall('x', -Z, -X, X, F, H, [arch(F, 6.6, 1.8, 2.5)], wall);
  t.wall('z', -X, -Z, Z, F, H, [], wall);
  t.wall('z', X, -Z, Z, F, H, [], wall);
  t.box(-X - 0.1, H, -Z - 0.1, X + 0.1, H + 0.14, Z + 0.1, 'darkWood', null, [0.4, 0.34, 0.34]);
  stripes(t, -X - 0.4, -Z - 0.4, X + 0.4, Z + 0.4, H + 0.14, 2.4, [NAVY, WINE], 1.2);
  // Two rows of screens, a post between each; each row leaves a way round at one end.
  const row = (z, x0, x1, n) => {
    const w = (x1 - x0) / n;
    for (let i = 0; i <= n; i++) t.box(x0 + i * w - 0.12, F, z - 0.1, x0 + i * w + 0.12, H, z + 0.1, 'darkWood', null, TIMBER);
    t.box(x0, F, z - 0.06, x1, F + 0.4, z + 0.06, 'darkWood', null, TIMBER);
    t.trim(x0, F + 2.7, z - 0.06, x1, H, z + 0.06, 'darkWood', TIMBER);
    for (let i = 0; i < n; i++) screen(t, x0 + (i + 0.5) * w, z, F + 0.4, w - 0.24, 2.3);
  };
  row(2.6, -X, 6.2, 4);
  row(-2.8, -6.2, X, 4);
  // Shadows of card on the screens: they walk to and fro, and fall like any target.
  card(t, 'shade', -8.0, 2.66, F + 0.4, 180, { run: { x: 2.4, z: 0, every: 7 } });
  card(t, 'shade', 2.0, 2.66, F + 0.4, 180);
  card(t, 'shade', 3.4, -2.74, F + 0.4, 180, { run: { x: 2.2, z: 0, every: 8, phase: 0.3 } });
  // Men of card who snap up at the corners.
  card(t, 'card-gunman', 7.8, 5.6, F, 90, { pop: { near: 7.5 } });
  card(t, 'card-rifleman', -7.9, -0.6, F, 270, { pop: { near: 7 } });
  card(t, 'card-gunman', 1.2, -6.9, F, 90, { pop: { near: 6 } });
  // Things to stand behind.
  t.thing('trunk', -2.4, 5.2, F);
  t.thing('crate', 3.0, 7.0, F);
  t.thing('crate', 1.6, 0.9, F);
  t.thing('barrel', -3.8, -1.2, F);
  t.thing('trunk', -1.2, -5.0, F, { rot: 90 });
  t.thing('barrel', 4.6, -6.9, F);
  for (const [x, z] of [[-1.4, 6.6], [7.6, 0.4], [-2.4, 0.2], [-7.6, -5.4], [3.6, -5.6]]) t.lamp(x, z, 2.7);
  // The front: a great owl over the door, whose eyes follow nobody in particular.
  fig(t, 'owl', -6.6, Z + 0.16, H - 0.3, 180, { size: 1.7, solid: false });
  fig(t, 'moon', 1.0, Z + 0.16, H + 1.2, 180, { size: 0.9 });
  fig(t, 'star', 4.4, Z + 0.16, H + 0.5, 180, { size: 1.1 });
  fig(t, 'star', -2.2, Z + 0.16, H + 0.7, 180, { size: 0.8 });
  // A lit screen in its front wall, with card men who walk to and fro on it: what waits within.
  screen(t, 1.4, Z + 0.14, F + 0.35, 6.6, 2.4, 180, 0.05);
  for (const [x0, x1, every, phase] of [[-1.4, 3.4, 12, 0], [4.0, 0.2, 15, 0.4]]) card(t, 'shade', x0, Z + 0.2, F + 0.35, 180, { run: { x: x1 - x0, z: 0, every, phase } });
  // And one in its back wall, for him who comes by the back lot.
  screen(t, -1.6, -Z - 0.14, F + 0.35, 6.6, 2.4, 0, 0.05);
  card(t, 'shade', 1.0, -Z - 0.2, F + 0.35, 0, { run: { x: -5.0, z: 0, every: 13, phase: 0.2 } });
  fig(t, 'bird', 6.4, Z + 0.16, H + 1.6, 180, { size: 0.9 });
  t.lamp(-4.9, Z + 0.4, 2.9);
  t.post('first', 3.6, 4.6, 90, F);
  t.post('second', 3.6, -0.9, 90, F);
  t.post('second west', -5.6, 0.6, 270, F);
  t.post('third', -5.0, -5.6, 270, F);
  t.post('third east', 6.6, -4.4, 90, F);
  t.room('The house of shades', -X, -Z, X, Z, F);
});

// ---- The carousel: a round deck under its own tent (the level has that), with a ring of riders.
const carousel = plan('The carousel', [12, 7, 12], { coat: null }, (t) => {
  const R = 5.3;
  const rows = 12;
  for (let i = 0; i < rows; i++) {
    const [z0, z1] = [-R + (i * 2 * R) / rows, -R + ((i + 1) * 2 * R) / rows];
    const m = Math.max(Math.abs(z0), Math.abs(z1));
    const half = Math.sqrt(Math.max(0.6, R * R - m * m));
    t.box(-half, -0.3, z0, half, 0.3, z1, 'floor');
    // Nobody walks in among the riders. The air over the deck's edge stops a body and nothing else.
    t.box(-half, 0.3, z0, half, 2.4, z1, 'wood', 'air');
  }
  t.p.trim.push({ up: true, x: 0, y0: 0, y1: 0.305, z: 0, r: R, r1: R, mat: 'floor', tint: [1, 1, 1], sides: 28 });
  board(t, -1.25, 0.3, -1.25, 1.25, 4.4, 1.25, WINE);
  for (const s of [-1, 1]) for (const c of [-1, 1]) t.trim(s * 1.25 - 0.08, 0.3, c * 1.25 - 0.08, s * 1.25 + 0.08, 4.4, c * 1.25 + 0.08, 'cream', GOLD);
  fig(t, 'sun', 0, 1.3, 2.6, 180, { size: 0.68 });
  fig(t, 'sun', 0, -1.3, 2.6, 0, { size: 0.68 });
  fig(t, 'sun', 1.3, 0, 2.6, 270, { size: 0.68 });
  fig(t, 'sun', -1.3, 0, 2.6, 90, { size: 0.68 });
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    fig(t, 'rim', Math.sin(a) * (R + 0.1), Math.cos(a) * (R + 0.1), 0, 180 + (a * 180) / Math.PI, { solid: false, phase: 0 });
    if (i % 2 === 0) t.pole(Math.sin(a) * (R - 0.15), 0.3, 4.4, Math.cos(a) * (R - 0.15), 0.06, 'cream', GOLD);
  }
  paperOf(t).rounds.push({ at: [0, 0], y: 0.75, r: 3.7, n: 10, every: 26, bob: 0.2, size: 0.92, kinds: ['pony-white', 'pony-red', 'pony-night'] });
  for (const [x, z] of [[2.2, 2.2], [-2.2, 2.2], [2.2, -2.2], [-2.2, -2.2]]) t.lamp(x, z, 3.9, 'lamp', true);
});

// ---- The big wheel, on its platform, with the engine that turns it.
const wheel = plan('The big wheel', [12, 14, 6], { coat: null }, (t) => {
  t.box(-4.4, -0.3, -1.6, 4.4, 0.35, 1.0, 'floor');
  t.flight('n', -1.0, 1.0, 1.0, 1.6, 0, 0.35);
  fig(t, 'wheel', 0, -0.6, 0.35, 180, { size: 1.12 });
  t.box(-0.35, 0.35, -1.5, 0.35, 7.4, -0.9, 'darkWood', null, TIMBER);
  t.trim(-3.2, 0.35, -1.5, -2.8, 3.4, -1.1, 'darkWood', TIMBER);
  t.trim(2.8, 0.35, -1.5, 3.2, 3.4, -1.1, 'darkWood', TIMBER);
  // The engine and its shed.
  t.box(4.9, 0, -1.4, 6.6, 1.3, 0.2, 'iron', null, [0.5, 0.46, 0.42]);
  t.pole(5.4, 1.3, 4.6, -0.8, 0.14, 'iron', INK);
  fig(t, 'gears', 5.75, 0.26, 0, 180, { size: 0.62, solid: false });
  footlights(t, -4.2, 4.2, 0.9, 0.35, 0.9);
  t.lamp(-3.6, 0.6, 1.5, 'lamp', true);
  t.lamp(3.6, 0.6, 1.5, 'lamp', true);
  t.post('platform', 2.2, 0.4, 180, 0.35);
});

// ---- The stalls of the midway. `dress`: what stands on the counter and hangs over it.
const stall = (name, colors, dress) => plan(name, [4.8, 4.4, 4], { coat: null }, (t) => {
  t.box(-2.3, -0.3, -1.7, 2.3, 0.1, 1.4, 'floor');
  t.wall('x', -1.6, -2.3, 2.3, 0.1, 2.7, [arch(0.1, -1.3, 1.45, 2.1)], { w: 0.1, mat: 'cream', tint: colors[0] });
  for (const s of [-1, 1]) {
    t.box(s * 2.25 - 0.05, 0.1, -1.6, s * 2.25 + 0.05, 1.05, 1.3, 'cream', null, colors[0]);
    t.trim(s * 2.22 - 0.06, 1.05, 1.18, s * 2.22 + 0.06, 2.7, 1.3, 'darkWood', TIMBER);
  }
  t.box(-2.3, 0.1, 0.85, 2.3, 1.05, 1.3, 'wood', null, [0.95, 0.74, 0.54]);
  for (let i = 0; i < 6; i++) t.trim(-2.25 + i * 0.76, 0.2, 1.3, -1.55 + i * 0.76, 0.95, 1.33, 'cream', i % 2 ? CREAM : colors[0]);
  t.box(-2.4, 2.7, -1.7, 2.4, 2.8, 1.5, 'cloth', 'hid');
  stripes(t, -2.6, -1.9, 2.6, 1.9, 2.75, 1.1, colors, 0.65);
  fig(t, 'valance', 0, 1.72, 2.86, 180, { size: 0.84 });
  t.lamp(0.9, 0.2, 2.3);
  t.post('counter', 0.4, 0.1, 180, 0.1);
  dress(t);
});
const sweets = stall('The sweet stall', [TEAL, CREAM], (t) => {
  for (const x of [-1.8, -1.3, 1.2, 1.7]) t.thing('jug', x, 1.05, 1.05);
  for (const x of [-0.7, 0, 0.6]) t.thing('plate', x, 1.05, 1.05);
  fig(t, 'elephant', 0, 1.66, 3.05, 180, { size: 0.36, solid: false });
});
const bottles = stall('The bottle stall', [RED, CREAM], (t) => {
  for (let i = 0; i < 8; i++) t.thing('bottle', -1.9 + i * 0.52, 1.05, 1.05);
  t.box(-0.6, 0.1, -1.5, 2.1, 1.2, -1.2, 'darkWood');
  for (let i = 0; i < 6; i++) t.thing('bottle', -0.4 + i * 0.46, -1.35, 1.2);
  fig(t, 'bear', 0, 1.66, 3.0, 180, { size: 0.42, solid: false });
});
const masks = stall('The stall of masks', [GOLD, WINE], (t) => {
  fig(t, 'owl', 1.2, -1.5, 1.2, 180, { size: 0.6, solid: false });
  fig(t, 'sun', 0.0, -1.5, 1.85, 180, { size: 0.24 });
  t.thing('hatbox', -1.5, 1.05, 1.05);
  t.thing('hat', -0.6, 1.05, 1.05);
  t.thing('mirror', 1.4, 1.05, 1.1);
  fig(t, 'peacock', 0, 1.66, 2.95, 180, { size: 0.36, solid: false });
});

// ---- The ticket booth before the gate.
const booth = plan('The ticket booth', [3, 4.6, 3], { coat: null }, (t) => {
  const more = { w: 0.12, mat: 'cream', tint: RED };
  t.box(-1.3, -0.3, -1.3, 1.3, 0.12, 1.3, 'floor');
  t.wall('x', 1.2, -1.3, 1.3, 0.12, 2.6, [{ ...pane(0.12, 0, 1.3, 1.0, 2.1) }], more);
  t.wall('x', -1.2, -1.3, 1.3, 0.12, 2.6, [door(0.12, 0.3, { w: 0.95 })], more);
  t.wall('z', -1.2, -1.15, 1.15, 0.12, 2.6, [], more);
  t.wall('z', 1.2, -1.15, 1.15, 0.12, 2.6, [], more);
  t.box(-1.3, 2.6, -1.3, 1.3, 2.7, 1.3, 'darkWood');
  t.box(-1.0, 0.95, 0.75, 1.0, 1.02, 1.12, 'wood');
  t.p.trim.push({ hip: [-1.6, -1.6, 1.6, 1.6], y0: 2.7, y1: 4.0, in: [1.6, 1.6], mat: 'cloth', tint: GOLD, sky: 1 });
  fig(t, 'valance', 0, 1.56, 2.84, 180, { size: 0.52 });
  fig(t, 'finger', 2.0, 1.2, 0, 180, { solid: false });
  t.lamp(0, 0, 2.2);
  t.post('booth', 0, 0.1, 180, 0.12);
});

// ---- The menagerie: wagons with bars, a beast of card in each.
const cage = (name, kind, tint, at = {}) => plan(name, [5.6, 4, 2.8], { coat: null }, (t) => {
  t.box(-2.6, 0.75, -1.15, 2.6, 0.95, 1.15, 'floor');
  t.box(-2.5, 0.2, -0.5, 2.5, 0.75, 0.5, 'darkWood', 'hid'); // the axles and the pole under it
  t.box(-2.6, 0.95, -1.15, 2.6, 3.3, -1.05, 'cream', null, tint);
  for (const s of [-1, 1]) {
    t.box(s * 2.6 - 0.06, 0.95, -1.15, s * 2.6 + 0.06, 3.3, 1.15, 'cream', null, tint);
    // The wheels: rims as pairs of round plates.
    for (const w of [-1.0, 1.0]) {
      t.bar(s * 1.75, 0.5, w - 0.06, w + 0.06, 0.5, 'cream', GOLD);
      t.bar(s * 1.75, 0.5, w - 0.075, w + 0.075, 0.38, 'darkWood', TIMBER);
      t.bar(s * 1.75, 0.5, w - 0.09, w + 0.09, 0.12, 'cream', RED);
    }
  }
  t.box(-2.75, 3.3, -1.3, 2.75, 3.46, 1.3, 'cream', null, tint);
  t.trim(-2.75, 3.46, 1.2, 2.75, 3.62, 1.32, 'cream', GOLD);
  t.box(-2.55, 0.95, 1.05, 2.55, 3.3, 1.12, 'iron', 'bars');
  for (let x = -2.4; x < 2.5; x += 0.4) t.pole(x, 0.95, 3.3, 1.08, 0.022, 'iron', INK);
  fig(t, kind, at.x ?? 0, -0.55, 0.95, 180, { size: at.size ?? 0.68, solid: false });
  fig(t, 'valance', 0, 1.36, 3.62, 180, { size: 0.9 });
  t.lamp(1.9, 0.5, 2.9, 'lamp', true);
});
const cageLion = cage('The lion’s wagon', 'lion', RED);
const cageBear = cage('The bear’s wagon', 'bear', TEAL, { size: 0.62 });
const cagePeacock = cage('The peacock’s wagon', 'peacock', NAVY, { size: 0.5 });

// ---- A caravan the show people live in.
const caravan = (name, tint, o = {}) => plan(name, [6.4, 4.4, 3.2], { coat: null }, (t) => {
  const F = 0.8;
  const more = { w: 0.12, mat: 'cream', tint };
  t.box(-2.8, F - 0.2, -1.35, 2.8, F, 1.35, 'floor');
  t.box(-2.6, 0.15, -0.6, 2.6, F - 0.2, 0.6, 'darkWood', 'hid');
  t.wall('x', 1.3, -2.8, 2.8, F, 3.1, [pane(F, -1.2, 0.9, 0.9, 1.7), pane(F, 1.3, 0.9, 0.9, 1.7)], more);
  t.wall('x', -1.3, -2.8, 2.8, F, 3.1, [pane(F, 0, 0.9, 0.9, 1.7)], more);
  t.wall('z', -2.75, -1.24, 1.24, F, 3.1, [], more);
  t.wall('z', 2.75, -1.24, 1.24, F, 3.1, [door(F, 0, { w: 1.35, h: 2.0 })], more);
  t.box(-2.95, 3.1, -1.5, 2.95, 3.2, 1.5, 'darkWood');
  t.p.trim.push({ hip: [-3.0, -1.55, 3.0, 1.55], y0: 3.2, y1: 3.8, in: [0, 1.1], mat: 'cloth', tint: o.roof ?? CREAM, sky: 1, end: { mat: 'cream', tint } });
  t.flight('w', 2.8, -0.75, 4.0, 0.75, 0, F);
  for (const s of [-1, 1]) for (const w of [-1.45, 1.45]) {
    t.bar(s * 1.8, 0.5, w - 0.05, w + 0.05, 0.5, 'cream', GOLD);
    t.bar(s * 1.8, 0.5, w - 0.065, w + 0.065, 0.38, 'darkWood', TIMBER);
  }
  fig(t, o.sign ?? 'star', o.sign ? 0.05 : 0, 1.44, o.signY ?? 2.6, 180, { size: o.signSize ?? 0.7, solid: false });
  bed(t, -1.7, 0, F, 'w', 1.1);
  t.thing('sidetable', 0.6, -0.95, F);
  t.thing('lamp', 0.6, -0.95, F + 0.66);
  t.thing('trunk', 0.2, 0.92, F);
  t.lamp(0.8, 0, 2.8);
  t.post('room', 0.9, 0.2, 270, F);
  t.post('step', 4.4, 0, 270, 0);
  t.room(name, -2.7, -1.2, 2.7, 1.2, F);
});

// ---- What stands in the big top (its canvas is the level's): the ring, the benches in steps, the stage, the two
// great poles with a rope between them, and the swings.
export const TOP = { stage: 1.0, perch: 5.0, rope: 6.2, pole: 7.4 };
const bigtop = plan('The big top', [40, 15, 30], { coat: null }, (t) => {
  const { stage: S, perch: P, rope: ROPE, pole: K } = TOP;
  // Sawdust.
  t.box(-15.9, -0.3, -13.2, 15.9, 0.03, 13.6, 'adobe', null, [0.82, 0.62, 0.38]);
  // The ring's kerb: a round of low boxes, with a way in to the south and to the stage.
  const n = 20;
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n) * Math.PI * 2;
    const [sx, sz] = [Math.sin(a), Math.cos(a)];
    if (Math.abs(sx * 6.4) < 1.6) continue;
    const deg = 180 + (a * 180) / Math.PI;
    fig(t, 'kerb', sx * 6.44, 1.5 + sz * 6.44, 0.03, deg, { solid: false, phase: 0 });
    fig(t, 'kerb', sx * 6.38, 1.5 + sz * 6.38, 0.03, deg + 180, { solid: false, phase: 0 });
    for (const k of [-0.28, 0, 0.28]) {
      const [x, z] = [Math.sin(a + k * 0.38) * 6.4, 1.5 + Math.cos(a + k * 0.38) * 6.4];
      t.box(x - 0.36, 0, z - 0.36, x + 0.36, 0.46, z + 0.36, 'cloth', 'veil');
    }
  }
  // Benches in six steps along the west and the east, and a way under them.
  for (const s of [-1, 1]) {
    for (let k = 0; k < 6; k++) {
      const [a, b] = [s * (9.6 + k * 1.05), s * (10.65 + k * 1.05)];
      const y = 0.45 + k * 0.45;
      t.box(a, y - 0.1, -7.5, b, y, 9.5, 'floor', null, k % 2 ? [0.9, 0.8, 0.7] : null);
      t.box(a, k === 0 ? 0 : y - 0.45, -7.5, a + s * 0.06, y - 0.1, 9.5, 'cream', null, k % 2 ? WINE : NAVY);
    }
    // Who came to see it (Robin, 2026-12-28: "massive tents with audience seats"): people of card. Every other row or so is left free to
    // walk along, and the rows where his men stand.
    for (const k of s < 0 ? [1, 3, 4] : [1, 2, 4]) for (const [u0, u1] of [[-7.4, 0.3], [1.7, 9.4]]) {
      if (s < 0 ? k === 1 && u0 > 0 : k === 2 && u0 < 0) continue;
      audience(t.p, (a, b, d0, d1, y0, y1) => {
        const [x0, x1] = [s * (9.6 + k * 1.05 + d0), s * (9.6 + k * 1.05 + d1)].sort((p, q) => p - q);
        t.box(x0, y0, a, x1, y1, b, 'cloth', 'veil');
        return [x0, a, x1, b];
      }, u0, u1, 0.45 + k * 0.45, k, 0.9, s < 0 ? 270 : 90);
    }
    // Behind the topmost, a rail; at the north end, open: one may walk in under them.
    t.rail(s * 15.85, -7.5, s * 15.9, 9.5, 2.7, 0.9);
    for (const z of [-7.4, -2, 4, 9.4]) t.box(s * 15.8 - 0.08, 0, z - 0.08, s * 15.8 + 0.08, 2.6, z + 0.08, 'wood');
    t.box(s * 9.6, 0, 9.4, s * 15.9, 2.6, 9.5, 'planks');
    // Aisles of half steps up the benches, in the middle.
    for (let k = 0; k < 6; k++) t.box(s * (9.6 + k * 1.05) - s * 0.5, Math.max(0, k * 0.45), 0.4, s * (9.6 + k * 1.05), 0.22 + k * 0.45, 1.6, 'wood');
  }
  // The stage.
  t.box(-7.5, -0.3, -12.6, 7.5, S, -7.2, 'floor');
  for (let i = 0; i < 15; i++) t.trim(-7.5 + i, 0.1, -7.2, -6.5 + i, S - 0.1, -7.16, 'cream', i % 2 ? RED : GOLD);
  t.flight('n', -1.2, -7.2, 1.2, -5.8, 0, S);
  t.flight('e', -9.0, -11.5, -7.5, -10.2, 0, S);
  t.flight('w', 7.5, -11.5, 9.0, -10.2, 0, S);
  footlights(t, -7.2, -1.4, -7.35, S);
  footlights(t, 1.4, 7.2, -7.35, S);
  fig(t, 'stage', 0, -8.6, S - 0.95, 180, { size: 1.0 });
  // His own likenesses, on two chains across the stage, one going each way; and he between them.
  card(t, 'card-quill', -4.0, -9.5, S, 180, { run: { x: 8, z: 0, every: 11 } });
  card(t, 'card-quill', -4.0, -9.5, S, 180, { run: { x: 8, z: 0, every: 11, phase: 0.33 } });
  card(t, 'card-quill', 4.0, -10.3, S, 180, { run: { x: -8, z: 0, every: 13 } });
  card(t, 'card-quill', 4.0, -10.3, S, 180, { run: { x: -8, z: 0, every: 13, phase: 0.5 } });
  // Behind it all a sky of card with a sun that turns.
  board(t, -5.6, S, -12.5, 5.6, S + 5.6, -12.4, NIGHT);
  fig(t, 'sun', 0, -12.3, S + 3.6, 180, { size: 1.15 });
  fig(t, 'cloud', -3.2, -11.9, S + 4.1, 180, { size: 0.9 });
  fig(t, 'cloud', 3.3, -11.9, S + 3.6, 180, { size: 0.9, phase: 4 });
  // The poles, their ladders and their perches, the rope, and the walker on it.
  for (const s of [-1, 1]) {
    t.box(s * K - 0.17, 0, -0.17, s * K + 0.17, 14.6, 0.17, 'wood', null, CREAM);
    for (let y = 0.4; y < 14; y += 1.2) t.trim(s * K - 0.19, y, -0.19, s * K + 0.19, y + 0.5, 0.19, 'cream', RED);
    t.box(s * K - 0.9 + s * 0.3, P - 0.12, -1.0, s * K + 0.9 + s * 0.3, P, 1.0, 'floor');
    const out = s * (K + 0.3) + s * 0.9;
    t.rail(out - 0.04, -1.0, out + 0.04, 1.0, P, 0.9);
    t.rail(s * (K + 0.3) - 0.9, -1.04, s * (K + 0.3) + 0.9, -0.96, P, 0.9);
    t.p.ladders.push({ id: s < 0 ? 'west' : 'east', x: s * (K + 0.3), z: 1.12, y0: 0.03, y1: P, face: 'n', w: 0.6 });
  }
  t.cross(-K, K, ROPE, 0, 0.025, 'darkWood', TIMBER);
  card(t, 'walker', -5.6, 0, ROPE + 0.03, 180, { run: { x: 11.2, z: 0, every: 34 } });
  fig(t, 'acrobat', -2.6, 3.2, 11.2, 180);
  fig(t, 'acrobat', 3.0, -3.4, 11.4, 180, { phase: 2.4, flip: true });
  // In the ring: the beasts at their act, and what one can stand behind.
  fig(t, 'elephant', -2.7, 2.8, 0.03, 180, { size: 0.9 });
  fig(t, 'pony-white', 3.4, 4.0, 0.03, 180, { size: 1, solid: false });
  fig(t, 'bear', 3.0, -0.6, 0.03, 180, { size: 0.9 });
  // Round tubs for the beasts to stand on: wood, so they stop a ball.
  for (const [x, z, r, h, tint] of [[1.3, 4.2, 0.75, 0.85, RED], [-4.3, -1.0, 0.7, 0.95, TEAL], [4.6, 2.0, 0.6, 0.7, WINE]]) {
    t.box(x - r * 0.86, 0, z - r * 0.86, x + r * 0.86, h, z + r * 0.86, 'wood', 'hid');
    t.p.trim.push({ up: true, x, y0: 0, y1: h - 0.1, z, r: r + 0.08, r1: r - 0.04, mat: 'cream', tint, sides: 18 });
    t.p.trim.push({ up: true, x, y0: h - 0.1, y1: h, z, r: r + 0.02, r1: r + 0.02, mat: 'cream', tint: GOLD, sides: 18 });
  }
  t.thing('barrel', 5.0, 0.8, 0.03);
  t.thing('crate', -1.2, -2.6, 0.03);
  // The band's corner, all card.
  fig(t, 'drummer', 9.0, -8.6, 0.03, 180, { size: 1.05 });
  fig(t, 'fiddler', -9.0, -8.6, 0.03, 180, { size: 1.05 });
  fig(t, 'bunting-long', 0, 6.4, 8.4, 180, { solid: false });
  fig(t, 'bunting-long', 0, -5.6, 9.2, 180, { solid: false, phase: 2 });
  for (const [x, z, y] of [[-4, 7.4, 4.4], [4, 7.4, 4.4], [-8.4, -5, 4.2], [8.4, -5, 4.2], [-12, 1, 5.6], [12, 1, 5.6]]) t.lamp(x, z, y);
  for (const x of [-3.2, 3.2]) t.lamp(x, -9.8, S + 4.5, 'lamp', true); // over the players' heads, behind the curtain
  t.lamp(-14.8, -3.0, 1.7, 'lamp', true);
  t.lamp(14.8, 3.0, 1.7, 'lamp', true);
  t.post('ring', 0.4, 0.6, 180, 0.03);
  t.post('ring west', -1.0, 5.5, 180, 0.03);
  t.post('west benches', -11.7, 5.4, 270, 1.35);
  t.post('east benches', 12.8, -3.4, 90, 1.8);
  t.post('west perch', -K - 0.7, 0.5, 180, P);
  t.post('stage west', -5.6, -11.2, 180, S);
  t.post('stage', 0.4, -9.9, 180, S);
  t.post('under', 14.9, 6.4, 0, 0.03);
  t.room('The big top', -15, -13, 15, 13, 0.03);
});

/**
 * The plans as Virgil, AD draws them: his own houses (the crooked one, the mirrors, the masts and posts) come in whole. Of
 * mine the figures his pictures show already fall away, and what his pictures put in a man's way comes in. `as`: the plan
 * as it was, which his walls are folded round.
 */
const dress = (mine) => ({
  ...drawn.plans,
  ...Object.fromEntries(Object.entries(mine).map(([id, p]) => {
    const d = drawn.places[id];
    if (!d) return [id, p];
    const shown = (f) => (d.gone === 'all' ? !d.keep?.includes(f.kind) : d.gone.includes(f.kind));
    const paper = p.paper && { ...p.paper, figures: p.paper.figures.filter((f) => !shown(f)), rounds: [], screens: [] };
    return [id, { ...p, paper, drawn: true, boxes: [...p.boxes, ...(d.boxes ?? [])], as: p }];
  })),
});

export const CIRCUS = dress({
  'circus-gallery': gallery,
  'circus-theatre': theatre,
  'circus-shades': shades,
  'circus-carousel': carousel,
  'circus-wheel': wheel,
  'circus-stall-sweets': sweets,
  'circus-stall-bottles': bottles,
  'circus-stall-masks': masks,
  'circus-booth': booth,
  'circus-cage-lion': cageLion,
  'circus-cage-bear': cageBear,
  'circus-cage-peacock': cagePeacock,
  'circus-caravan-red': caravan('The strong man’s caravan', RED, { sign: 'strongman', signY: 1.2, signSize: 0.6 }),
  'circus-caravan-teal': caravan('The dancers’ caravan', TEAL, { sign: 'dancer', signY: 1.2, signSize: 0.75 }),
  'circus-caravan-gold': caravan('The ringmaster’s caravan', GOLD, { sign: 'star', roof: WINE }),
  'circus-bigtop': bigtop,
});
