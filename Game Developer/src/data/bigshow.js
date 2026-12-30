// The Grand Tent of the papercut circus. Robin, 2026-12-28: "The circus level needs to be bigger and also have those
// massive tents with audience seats etc and swings comjng down feom the roof, flaming rings etc. Right now it looks
// more like the backstage of a circus."
//
// Every place, size and number here is Wade, GD's ("mine"). The plan is written with the words of src/data/grand.js, the
// canvas over it is the level's (paper.tents, src/data/tents.js), the picture is src/view/bigshow.js. The front, where
// one comes in, is to +z. The tent is 88 m long and 64 deep; in it three rings in a row, the seats round them in steps,
// a stage behind a curtain to the north, and over the rings the swings, which come down when the show begins
// (src/sim/show.js; the ropes and numbers of a swing: `show` at the end of the plan).

import { plan } from './grand.js';

/** The sizes the plan, the level and the picture share, in the tent's own metres. */
export const BIG = {
  r: [44, 32], square: 2.8, eave: 8, peak: 32, bands: 96,
  pole: 14.5, // the two king poles stand at x -14.5 and 14.5
  perch: 13.5, // the platforms on them, and on the two towers
  tower: 28.5,
  net: 3.6, // how high the nets hang
  stage: 1.2,
  row: 1.05, rise: 0.38, // a row of seats: how deep, and how much higher than the one before (under a man's step, 0.4)
  rings: [[0, 9], [-21.7, 5.5], [21.7, 5.5]], // where each ring stands, and how wide it is from its middle
  curtain: 9, // how wide the curtain is
  band: 3.8, // the band's balcony, over the way in
  house: 8.4, // how high the walls and the roof round the stage are
  rope: [7.2, -17.98, 2.55], // the rope that raises the curtain: beside it, to the right of one who comes in, and how high one takes hold of it
};
const { pole: K, perch: P, tower: W, net: N, stage: S, row: ROW, rise: RISE } = BIG;

const RED = [0.62, 0.17, 0.12];
const WINE = [0.38, 0.11, 0.14];
const NAVY = [0.1, 0.2, 0.32];
const TEAL = [0.18, 0.5, 0.48];
const GOLD = [0.92, 0.64, 0.18];
const CREAM = [1.0, 0.92, 0.76];
const TIMBER = [0.62, 0.48, 0.38];

const paperOf = (t) => (t.p.paper ??= { figures: [], cards: [], screens: [], rounds: [] });
const fig = (t, kind, x, z, y, face = 180, more = {}) => paperOf(t).figures.push({ kind, at: [x, z], y, face, ...more });
const card = (t, kind, x, z, y, face = 180, more = {}) => paperOf(t).cards.push({ kind, at: [x, z], y, face, ...more });

/** The same number every time for the same place: who has come tonight. */
const luck = (a, b, c = 0) => {
  const n = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
  return n - Math.floor(n);
};

/**
 * The people on a row of seats, u0 to u1: groups of card with gaps between them. Card hides a man and stops a body; a
 * ball goes through. `at(u, d)` gives the place, d the depth from the row's front. Kept for the picture as p.audience.
 */
export function audience(p, box, u0, u1, y, row, full, face) {
  let u = u0 + 0.2;
  for (let k = 0; u < u1 - 1.6; k++) {
    const long = Math.min(u1 - 0.2 - u, 1.8 + 2.6 * luck(u, y, row));
    if (long < 1.2) break;
    if (luck(row, u, y + 3) < full) {
      const r = box(u, u + long, 0.54, 0.98, y, y + 1.2);
      (p.audience ??= []).push({ rect: r, y, face, row });
    }
    u += long + 0.35 + 0.5 * luck(y, u, row);
  }
}

/**
 * Seats in steps on one side of the rings: `side` s, n, e or w, from u0 to u1 along it, the first row `from` metres from
 * the middle, `n` rows. `aisles`: where one walks up, no seats there. Open behind: one may walk in under them.
 */
function stand(t, side, u0, u1, from, n, aisles = [], o = {}) {
  const put = (a0, a1, d0, d1, y0, y1, mat, how = null, tint = null) => {
    const [e0, e1] = side === 's' || side === 'e' ? [from + d0, from + d1] : [-from - d1, -from - d0];
    const r = side === 's' || side === 'n' ? [a0, e0, a1, e1] : [e0, a0, e1, a1];
    t.box(r[0], y0, r[1], r[2], y1, r[3], mat, how, tint);
    return r;
  };
  const face = { s: 0, n: 180, e: 90, w: 270 }[side];
  for (let k = 0; k < n; k++) {
    const y = RISE * (k + 1);
    put(u0, u1, k * ROW, (k + 1) * ROW, y - 0.1, y, 'floor', null, k % 2 ? [0.9, 0.8, 0.7] : null);
    put(u0, u1, k * ROW, k * ROW + 0.06, k === 0 ? 0 : y - RISE, y - 0.1, 'cream', null, k % 2 ? WINE : NAVY);
    if (k < 1 || k === 4 || k === n - 1) continue; // nobody in the first row, and two rows left free to walk along
    const stops = [u0, ...[...aisles].sort((a, b) => a - b).flatMap((a) => [a - 0.8, a + 0.8]), u1];
    for (let i = 0; i < stops.length; i += 2) audience(t.p, (a, b, d0, d1, y0, y1) => put(a, b, k * ROW + d0, k * ROW + d1, y0, y1, 'cloth', 'veil'), stops[i], stops[i + 1], y, k, o.full ?? 0.86, face);
  }
  const deep = n * ROW;
  const top = n * RISE;
  // A rail behind the last row, and the posts it all stands on.
  const a = side === 's' || side === 'e' ? from + deep : -from - deep;
  for (const [r0, r1] of o.rail ?? [[u0, u1]]) {
    if (side === 's' || side === 'n') t.rail(r0, a - 0.03, r1, a + 0.03, top, 0.9);
    else t.rail(a - 0.03, r0, a + 0.03, r1, top, 0.9);
  }
  const m = Math.max(2, Math.round((u1 - u0) / 5));
  for (let i = 0; i <= m; i++) for (const d of [deep - 0.12, deep - 4 * ROW]) {
    const u = u0 + 0.1 + ((u1 - u0 - 0.2) * i) / m;
    put(u - 0.08, u + 0.08, d - 0.08, d + 0.08, 0, top - 0.1 - (deep - d > 1 ? 4 * RISE : 0), 'wood', null, TIMBER);
  }
  // The side towards a way in is boarded up, with a gap to slip in by.
  for (const u of o.shut ?? []) for (let k = 0; k < n; k++) if (k !== 7 && k !== 8) put(u - 0.05, u + 0.05, k * ROW, (k + 1) * ROW, 0, RISE * (k + 1) - 0.1, 'planks');
}

const grand = plan('The Grand Tent', [88, 32, 64], { coat: null }, (t) => {
  // Sawdust; the canvas' corners are round.
  for (const [x, z] of [[41, 14], [30, 27.5]]) t.box(-x, -0.3, -z, x, 0.03, z, 'adobe', 'hid');

  // The three rings' kerbs, low enough to step over.
  for (const [cx, r] of BIG.rings) {
    const n = Math.round((r * Math.PI * 2) / 0.95);
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) / n) * Math.PI * 2;
      const [x, z] = [cx + Math.sin(a) * r, Math.cos(a) * r];
      t.box(x - 0.42, 0, z - 0.42, x + 0.42, 0.36, z + 0.42, 'wood', 'hid');
    }
  }

  // The seats: ten rows to the south on both sides of the way in, ten beside the stage, nine at either end.
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-27, -3.5] : [3.5, 27];
    stand(t, 's', a, b, 17, 10, [s * 10.5, s * 19], { shut: [s * 3.5] });
    const [c, d] = s < 0 ? [-27, -16.4] : [16.4, 27];
    stand(t, 'n', c, d, 17, 10, [s * 21.7]);
    for (const [e, f] of [[-13, -2.4], [2.4, 13]]) stand(t, s < 0 ? 'w' : 'e', e, f, 31, 9, [(e + f) / 2]);
  }

  // The band's balcony over the way in: one walks onto it from the last row. (Until 2026-12-30 the rope that begins the show hung there.)
  const B = BIG.band;
  t.box(-3.5, B - 0.2, 23.9, 3.5, B, 28.1, 'floor');
  t.rail(-3.5, 23.9, 3.5, 23.95, B, 0.95);
  t.rail(-3.5, 28.05, 3.5, 28.1, B, 0.95);
  for (const s of [-1, 1]) {
    t.rail(s * 3.5 - 0.04, 23.9, s * 3.5 + 0.04, 26.3, B, 0.95);
    t.rail(s * 3.5 - 0.04, 27.5, s * 3.5 + 0.04, 28.1, B, 0.95);
    for (const z of [24.05, 27.95]) t.box(s * 3.36 - 0.1, 0, z - 0.1, s * 3.36 + 0.1, B - 0.2, z + 0.1, 'wood', null, TIMBER);
  }
  fig(t, 'drummer', -2.2, 25.6, B, 0, { size: 1.0 });
  fig(t, 'fiddler', 2.3, 25.4, B, 0, { size: 1.0 });

  // The stage: its floor, the wall before it with the curtain in it, the painted sky behind, and what is backstage. All of
  // it is shut until the show begins: walls up to the canvas and a roof of boards. They were 4.6 m, lower than a man who stands
  // on the last row of seats beside them (Robin, 2026-12-30: "I went on the side and jumped in and then i got softlocked").
  t.box(-13, -0.3, -28.5, 13, S, -17.4, 'floor');
  t.flight('n', -2.6, -17.4, 2.6, -15.6, 0, S);
  const H = BIG.curtain / 2;
  for (const s of [-1, 1]) {
    t.box(s * 16.4, 0, -18.52, s * H, 8.6, -18.28, 'cream', null, WINE);
    t.box(s * 16.3, 0, -31.0, s * 16.42, BIG.house, -18.28, 'planks');
    t.flight(s < 0 ? 'e' : 'w', s * 14.8, -27.4, s * 13, -25.6, 0, S);
  }
  t.box(-H, S + 4.8, -18.52, H, 8.6, -18.28, 'cream', null, WINE);
  t.p.doors.push({ id: 'curtain', x: 0, y: S, z: -18.4, w: BIG.curtain, h: 4.8, along: 'x', locked: 'show', stays: true, hint: 'The curtain is down. Pull the rope to the right of it.' });
  t.box(-16.42, BIG.house, -31.07, 16.42, BIG.house + 0.1, -18.28, 'planks');
  t.box(-10.4, S, -28.5, 10.4, S + 6.6, -28.38, 'cream', null, NAVY);
  t.wall('x', -31.0, -16.4, 16.4, 0, BIG.house, [{ at: 0, w: 1.6, y0: 0, y1: 2.5, door: { id: 'back', locked: 'show', stays: true, hint: 'The stage door is bolted from within. It opens when the show begins.' } }], { w: 0.14 });
  card(t, 'card-quill', -7.6, -26.9, S, 180, { run: { x: 15.2, z: 0, every: 13 } });
  card(t, 'card-quill', 7.6, -25.4, S, 180, { run: { x: -15.2, z: 0, every: 15, phase: 0.3 } });
  fig(t, 'sun', 0, -28.2, S + 3.9, 180, { size: 1.5 });
  fig(t, 'moon', -7.2, -28.1, S + 4.4, 180, { size: 0.9 });
  fig(t, 'star', 6.4, -28.1, S + 5.2, 180, { size: 1.1 });
  fig(t, 'star', 8.8, -28.1, S + 3.8, 180, { size: 0.8, phase: 2 });
  fig(t, 'cloud', 4.6, -27.9, S + 3.2, 180, { size: 1.0 });
  fig(t, 'cloud', -4.4, -27.9, S + 2.8, 180, { size: 1.1, phase: 3 });
  t.thing('trunk', -9.8, -21.4, S);
  t.thing('trunk', 9.6, -22.4, S);
  t.thing('crate', 5.8, -20.6, S);
  t.thing('barrel', -4.9, -23.2, S);
  t.thing('barrel', -14.9, -21.6, 0);
  t.thing('crate', 14.9, -23.0, 0);
  t.thing('trunk', 9.0, -30.0, 0);

  // The king poles and the towers by the end seats, each with a platform the swings go from, and its ladder.
  for (const s of [-1, 1]) {
    t.box(s * K - 0.2, 0, -0.2, s * K + 0.2, 30, 0.2, 'wood', 'hid');
    t.box(s * (K - 1.2), P - 0.12, -1.1, s * (K + 1.4), P, 1.1, 'floor');
    t.rail(s * (K - 1.2), -1.14, s * (K + 1.4), -1.06, P, 0.95);
    for (const [x0, x1] of [[K - 1.2, K + 0.15], [K + 0.85, K + 1.4]]) t.rail(s * x0, 1.06, s * x1, 1.14, P, 0.95);
    t.p.ladders.push({ id: s < 0 ? 'pole-west' : 'pole-east', x: s * (K + 0.5), z: 1.22, y0: 0.03, y1: P, face: 'n', w: 0.6 });
    for (const x of [W - 1.0, W + 1.0]) for (const z of [-1, 1]) t.box(s * x - 0.09, 0, z - 0.09, s * x + 0.09, P - 0.12, z + 0.09, 'wood', 'hid');
    t.box(s * (W - 1.1), P - 0.12, -1.1, s * (W + 1.1), P, 1.1, 'floor');
    for (const z of [-1.1, 1.1]) t.rail(s * (W - 1.1), z - 0.04, s * (W + 1.1), z + 0.04, P, 0.95);
    for (const z of [-1, 1]) t.rail(s * (W + 1.1) - 0.04, z * 1.1, s * (W + 1.1) + 0.04, z * 0.4, P, 0.95);
    t.p.ladders.push({ id: s < 0 ? 'tower-west' : 'tower-east', x: s * (W + 1.22), z: 0, y0: 0.03, y1: P, face: s < 0 ? 'e' : 'w', w: 0.6 });
    // The nets under the side rings' swings.
    t.box(s * 16.4, N - 0.04, -2.8, s * 27.2, N, 2.8, 'net', 'see');
  }
  t.box(-13.1, N - 0.04, -3.4, 13.1, N, 3.4, 'net', 'see');

  // In the rings: the beasts of card at their act, and tubs of wood, which do stop a ball.
  fig(t, 'elephant', -3.6, 3.9, 0.03, 180, { size: 1.15 });
  fig(t, 'elephant', 3.8, 3.7, 0.03, 180, { size: 0.95, phase: 2, flip: true });
  fig(t, 'strongman', 0.2, -6.4, 0.03, 180, { size: 1.3 });
  fig(t, 'bear', -24.4, 3.4, 0.03, 180, { size: 0.95 });
  fig(t, 'juggler', -18.4, -3.2, 0.03, 180, { size: 1.2 });
  fig(t, 'dancer', 18.6, 3.0, 0.03, 180, { size: 1.2 });
  fig(t, 'peacock', 24.6, -3.4, 0.03, 180, { size: 0.9 });
  const tubs = [[1.6, 2.6, 0.9, 0.95, RED], [-2.4, -2.2, 0.8, 1.05, TEAL], [7.0, 0.6, 0.7, 0.8, WINE], [-7.0, 1.4, 0.75, 0.9, GOLD], [2.6, -3.4, 0.6, 0.7, CREAM], [-25.0, -2.8, 0.7, 0.85, TEAL], [18.4, -2.6, 0.75, 0.95, RED], [25.2, 2.4, 0.65, 0.8, GOLD]];
  t.p.tubs = tubs;
  for (const [x, z, r, h] of tubs) t.box(x - r * 0.86, 0, z - r * 0.86, x + r * 0.86, h, z + r * 0.86, 'wood', 'hid');
  // The planks the lions run along, through the fire.
  for (const s of [-1, 1]) {
    const x = s * 21.7;
    t.box(x - 4.4, 0.5, -0.28, x + 4.4, 0.6, 0.28, 'wood', null, [1.1, 0.85, 0.6]);
    for (const d of [-4.0, -1.8, 1.8, 4.0]) t.box(x + d - 0.3, 0, -0.3, x + d + 0.3, 0.5, 0.3, 'wood', null, d * s > 0 ? RED : GOLD);
  }
  t.thing('barrel', 8.0, -1.6, 0.03);
  t.thing('crate', -0.6, 6.6, 0.03);
  t.thing('barrel', -12.4, 6.0, 0.03);
  t.thing('crate', 12.2, 7.4, 0.03);
  t.thing('crate', 13.0, -9.6, 0.03);
  t.thing('barrel', -13.2, -10.0, 0.03);
  t.thing('crate', -30.0, 8.0, 0.03);
  t.thing('barrel', 30.0, -8.6, 0.03);

  // Lamps that burn with a real flame and can be shot out. The rest of the light is the picture's.
  for (const s of [-1, 1]) {
    t.lamp(s * 14.5, 0.9, 3.0, 'lamp', true);
    t.lamp(s * 14.5, -0.9, 3.0, 'lamp', true);
    t.lamp(s * 3.2, 17.2, 2.5, 'lamp', true);
    t.lamp(s * 3.2, 30.4, 2.7, 'lamp', true);
    t.lamp(s * 15.6, -17.6, 3.0, 'lamp', true);
    t.lamp(s * 28.5, 15.4, 3.0, 'lamp', true);
    t.lamp(s * 28.5, -15.4, 3.0, 'lamp', true);
    t.lamp(s * 15.0, 26.0, 2.2, 'lamp', true);
    t.lamp(s * 40.9, 0, 2.6, 'lamp', true);
    t.lamp(s * 6.6, -20.2, S + 4.6, 'lamp', true);
    t.lamp(s * 6.0, -29.7, 2.6, 'lamp', true);
  }

  // The painted front on both sides of the way in (its picture stands a step before the canvas).
  for (const s of [-1, 1]) t.box(s * 3.4, 0, 32.2, s * 6.2, 5, 33.3, 'planks', 'hid');

  // Where a man may stand.
  const post = (name, x, z, face, y = 0.03) => t.post(name, x, z, face, y);
  post('ring', 0.6, 1.0, 180);
  post('ring north', -1.0, -8.0, 180);
  post('ring west', -20.4, 2.4, 180);
  post('ring east', 21.0, -2.4, 180);
  post('ring east far', 26.0, 5.6, 180);
  post('aisle west', -10.5, 21.8, 0, RISE * 5);
  post('aisle south west', -19, 23.9, 0, RISE * 7);
  post('aisle east', 19, 21.8, 0, RISE * 5);
  post('aisle north east', 21.7, -22.8, 180, RISE * 6);
  post('aisle north west', -21.7, -20.7, 180, RISE * 4);
  post('end west', -36.8, -7.7, 270, RISE * 6);
  post('end east', 36.8, 7.7, 90, RISE * 6);
  post('perch west', -K - 0.9, -0.6, 180, P);
  post('perch east', K + 0.9, -0.6, 180, P);
  post('tower west', -W + 0.5, 0.6, 270, P);
  post('tower east', W - 0.5, 0.6, 90, P);
  post('under west', -12, 25.6, 90);
  post('under east', 14, 25.6, 270);
  post('door', 1.8, 29.6, 180);
  post('band', 2.0, 26.6, 0, B);
  post('stage', 0, -23.0, 180, S);
  post('stage west', -8.4, -20.6, 180, S);
  post('stage east', 8.2, -24.0, 180, S);
  post('wings', 14.9, -20.2, 180, 0);
  post('back', 0, -29.6, 0, 0);
  t.room('The Grand Tent', -42, -29, 42, 29, 0.03);

  // The swings and the rings that burn (src/sim/show.js). Two swings with a leap through the fire between them, and one
  // from each king pole out to the tower by the end seats.
  const top = (long, wide) => P + 2.45 + long * Math.cos((wide * Math.PI) / 180);
  const swing = (id, x, long, wide) => ({ id, x, z: 0, along: 'x', rope: long, wide, top: top(long, wide) });
  t.p.show = {
    swings: [swing('leap-west', -6.6, 9, 40), swing('leap-east', 6.6, 9, 40), swing('side-west', -21.7, 8, 40), swing('side-east', 21.7, 8, 40)],
    fires: [
      { id: 'leap', x: 0, y: P + 1.3, z: 0, r: 2.2, along: 'x', hang: true, after: 2 },
      { id: 'west', x: -21.7, y: 1.95, z: 0, r: 1.35, along: 'x', after: 0 },
      { id: 'east', x: 21.7, y: 1.95, z: 0, r: 1.35, along: 'x', after: 1 },
      { id: 'door', x: 0, y: 2.8, z: 34.6, r: 3.7, along: 'z', lit: true },
    ],
  };
});
grand.drawn = true; // src/view/bigshow.js draws all of it

export const BIGSHOW = { 'circus-grand': grand };
