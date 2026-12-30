// The picture of the Grand Tent and the grounds round it (Robin, 2026-12-28: "massive tents with audience seats etc and
// swings comjng down feom the roof, flaming rings etc"). Fetched only when a level with a show opens (view.js).
//
// It is drawn with Virgil, AD's own paper: his ink sheet, his canvas, his posts and lamps (assets/models/circus: kit.js,
// works.js, shells.js, mat.js), so that it stands in one light with his circus. Everything drawn here is Wade, GD's and a
// stand-in until his own comes: the audience, the burning rings, the swings, the limelight. Where things stand is the
// rules' (src/data/bigshow.js, src/sim/show.js); nothing here is felt by anybody.
//
// The light is worked out once when the level opens, twice over: the tent before the show and the tent when the rings
// burn. The rope that begins it fades the one into the other.

import * as THREE from 'three';
import { Place, Mesh, T, GLOW, face, hem, candy, plaque, tent, within, dim } from '../../assets/models/circus/kit.js';
import { fence, rigging, wagon } from '../../assets/models/circus/works.js';
import { boxes, stall, booth, van } from '../../assets/models/circus/shells.js';
import { inkMat, shape } from '../../assets/models/circus/mat.js';
import { bulbs } from '../../assets/models/circus/cast.js';
import { openShow } from '../../assets/models/circus/show.js';
import { benches, seatsOf } from '../../assets/models/circus/bench.js';
import { light } from '../../assets/models/circus/light.js';
import { PLACE } from '../../assets/models/circus/circus.js';
import { circusSign as sign } from '../../assets/models/circus/signs.js';
import { BIG } from '../data/bigshow.js';
import { ACTS, SHOW } from '../data/show.js';
import { barAt } from '../sim/show.js';

const PI = Math.PI;
const { sin, cos, abs, min, max, hypot } = Math;
const ease = (k) => k * k * (3 - 2 * k);
const luck = (a, b = 0) => { const n = sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); };

/** Which of his houses a plan of the level is drawn as, where his own layout does not have it. */
const DRAWN = {
  'circus-booth': () => booth(),
  'circus-stall-sweets': () => stall('SWEETS', 'circus-stall-sweets', { c: T.rose, goods: 0 }),
  'circus-stall-bottles': () => stall('BOTTLES', 'circus-stall-bottles', { c: T.teal, goods: 1 }),
  'circus-stall-masks': () => stall('MASKS', 'circus-stall-masks', { c: T.violet, goods: 2 }),
  'circus-cage-lion': () => wagon('cage', { c: T.wine, long: 5.3 }),
  'circus-cage-bear': () => wagon('cage', { c: T.deep, long: 5.3 }),
  'circus-cage-peacock': () => wagon('cage', { c: T.violet, long: 5.3 }),
  'circus-caravan-red': () => van('van', 'circus-caravan-red', { c: T.wine }),
  'circus-caravan-teal': () => van('van', 'circus-caravan-teal', { c: T.teal, c2: T.wine, disc: 'bulge' }),
  'circus-caravan-gold': () => van('van', 'circus-caravan-gold', { c: T.gold, c2: T.teal, disc: 'rays' }),
};

/** A lantern on a hook: iron and warm glass. */
function lantern(m, x, y, z, c = GLOW.warm, long = 0.5) {
  m.rod([x, y + 0.2, z], [x, y + 0.2 + long, z], 0.014, 0.014, 4, 'metal', { tint: T.ink });
  m.lathe(x, y + 0.14, z, [[0.15, 0], [0.05, 0.1], [0.02, 0.14]], 8, 'metal', { tint: T.gold });
  m.shine = 150;
  m.lathe(x, y - 0.14, z, [[0.07, 0], [0.12, 0.08], [0.12, 0.22], [0.08, 0.28]], 8, 'plaster', { tint: c });
  m.shine = 0;
  m.lathe(x, y - 0.18, z, [[0.0001, 0], [0.11, 0.01], [0.11, 0.05]], 8, 'metal', { tint: T.gold });
}

// ---- The Grand Tent in its own metres, the front to +z.
function grandTent(plan, t) {
  const P = new Place('grand');
  const [cx, cz] = t.at;
  const mine = { ...t, at: [0, 0], y: 0, peaks: t.peaks.map(([x, z]) => [x - cx, z - cz]), open: t.open.map(([x, z, w]) => [x - cx, z - cz, w]), colors: [T.wine, T.cream], trim: T.gold };
  const out = P.mesh('out');
  const canvas = P.mesh('intent');
  out.shine = 11; // by night the light within shows through the cloth
  const { ringAt, roofP } = tent(P, mine, { hem: 1.5, gap: 1.0, r: 0.1, seams: 8, seamC: GLOW.gold, lampC: GLOW.warm, pole: 0, flagK: 2.6, ropes: 1 });
  out.shine = 0;
  // How high the canvas hangs over a place on the middle line.
  P.roofOver = (x) => { let y = t.peak; for (let i = 0; i < t.bands; i++) for (let u = 0; u < 1; u += 0.04) { const [a, b] = [roofP(ringAt(i), u), roofP(ringAt(i), u + 0.04)]; if (abs(a[2]) > 1.6) continue; const k = (x - a[0]) / (b[0] - a[0] || 1e-9); if (k >= 0 && k <= 1) y = min(y, a[1] + (b[1] - a[1]) * k); } if (abs(x) <= BIG.pole) { const u = (x + BIG.pole) / (2 * BIG.pole); y = min(y, t.eave + (t.peak - t.eave) * (1 - 0.1 * sin(PI * u))); } return y; };
  const m = P.mesh('inn');
  const { r, square, stage: S, band: B, pole: K, perch: H, tower: W, net: N } = BIG;

  // Strings of lamps on the inside, from the poles down to the wall.
  const n = t.bands;
  const edge = (i) => { const a = ((i + 0.5) / n) * PI * 2; const [c, s] = [cos(a), sin(a)]; const pow = 2 / square; return [Math.sign(c) * abs(c) ** pow * r[0], Math.sign(s) * abs(s) ** pow * r[1]]; };
  for (let i = 0; i < n; i += 4) P.row(Array.from({ length: 12 }, (_, k) => { const q = roofP(edge(i), 0.02 + k * 0.083); return [q[0] * 0.995, q[1] - 0.22, q[2] * 0.995]; }), 1.25, { r: 0.075, c: [GLOW.gold, GLOW.warm, GLOW.rose, GLOW.warm] });

  // Sawdust, from the middle out to the canvas; within the rings it is raked and light.
  const ring = (x, z) => BIG.rings.some(([a, q]) => hypot(x - a, z) < q);
  const at = (i, k) => { const [x, z] = edge(i); return [x * k * 0.996, 0.032, z * k * 0.996]; };
  const rows = 24;
  for (let i = 0; i < n; i++) for (let k = 0; k < rows; k++) {
    const [a, b, c, d] = [at(i, k / rows), at(i + 1, k / rows), at(i + 1, (k + 1) / rows), at(i, (k + 1) / rows)];
    const [x, z] = [(a[0] + c[0]) / 2, (a[2] + c[2]) / 2];
    const tint = ring(x, z) ? '#ffecc8' : '#94808e';
    const uv = [a, b, c, d].map((p) => [p[0] / 3.2, p[2] / 3.2]);
    if (k) m.tri(a, b, c, 'sawdust', { tint, uvs: [uv[0], uv[1], uv[2]] });
    m.tri(a, c, d, 'sawdust', { tint, uvs: [uv[0], uv[2], uv[3]] });
  }

  // The rings' kerbs: padded boards in two colours with a gilt top.
  for (const [x, q] of BIG.rings) {
    const parts = Math.round(q * 6);
    const p = (a, k, y) => [x + sin(a) * k, y, cos(a) * k];
    for (let i = 0; i < parts; i++) {
      const [a, b] = [(i / parts) * 2 * PI, ((i + 1) / parts) * 2 * PI];
      const tint = i % 2 ? T.cream : x === 0 ? T.wine : T.deep;
      m.quad(p(a, q + 0.38, 0), p(b, q + 0.38, 0), p(b, q + 0.38, 0.34), p(a, q + 0.38, 0.34), 'canvas', { tint, edge: true });
      m.quad(p(b, q - 0.38, 0), p(a, q - 0.38, 0), p(a, q - 0.38, 0.34), p(b, q - 0.38, 0.34), 'canvas', { tint, edge: true });
      m.quad(p(a, q + 0.38, 0.34), p(b, q + 0.38, 0.34), p(b, q - 0.38, 0.34), p(a, q - 0.38, 0.34), 'wood', { tint: T.gold });
      if (i % 2) P.bulbs.push([...p((a + b) / 2, q, 0.42), x === 0 ? GLOW.gold : GLOW.teal, 0.06]);
    }
  }

  // The seats, the platforms, the balcony, the rails, the stage's floor: as the plan has them. What has a better picture below is left out.
  const stageFloor = (b) => b[6] === 'floor' && b[4] === S && b[3] - b[0] > 20;
  boxes(m, plan, (b) => b[6] === 'net' || (b[6] === 'cream' && b[4] - b[1] > 2) || (b[6] === 'planks' && b[4] > 4 && b[3] - b[0] < 0.3) || stageFloor(b), { split: 2 });

  benches(m, plan.audience); // what the audience sits on, and the board before them

  // Backstage: boards on both faces.
  const wall = (x0, z0, x1, z1, y0, y1, bands, holes = []) => {
    const L = hypot(x1 - x0, z1 - z0);
    within(m, [(x0 + x1) / 2, 0, (z0 + z1) / 2, Math.atan2(-(z1 - z0), x1 - x0)], () => face(m, -L / 2, L / 2, bands.map(([a, b, ...o]) => [y0 + (y1 - y0) * a, y0 + (y1 - y0) * b, ...o]), holes, { split: 1.6 }));
  };
  // On the side of the seats the walls are dressed as the front is, up to the canvas.
  const boards = [[0, 1, 'boards', T.brown]];
  const up_ = BIG.house;
  const side = [[0, 1.6 / up_, 'panel', T.wine], [1.6 / up_, 1.8 / up_, 'gilt', '#ffffff'], [1.8 / up_, 1, 'damask', '#ffffff']];
  for (const s of [-1, 1]) {
    wall(s * 16.3, s > 0 ? -31 : -18.4, s * 16.3, s > 0 ? -18.4 : -31, 0, up_, boards);
    wall(s * 16.43, s > 0 ? -18.4 : -31, s * 16.43, s > 0 ? -31 : -18.4, 0, up_, side);
    m.box(s * 16.28, up_ - 0.12, -31, s * 16.5, up_ + 0.14, -18.3, 'wood', { tint: T.gold });
  }
  within(m, [0, 0, -30.92], () => face(m, -16.4, 16.4, [[0, up_, 'boards', T.brown]], [[-0.8, 0, 0.8, 2.5]], { split: 1.6 }));
  within(m, [0, 0, -31.08, PI], () => face(m, -16.4, 16.4, [[0, 0.9, 'harlequin', '#ffffff'], [0.9, up_, 'boards', '#b8a08c']], [[-0.8, 0, 0.8, 2.5]], { split: 1.6 }));
  // The stage: planks, a front of lozenges, the frame of damask and gilt round the curtain, the painted sky.
  m.quad([-13, S, -17.4], [13, S, -17.4], [13, S, -28.5], [-13, S, -28.5], 'plank', { split: 1.1 });
  within(m, [0, 0, -17.38], () => face(m, -13, 13, [[0, S - 0.1, 'harlequin', '#ffffff'], [S - 0.1, S, 'wood', T.gold]], [[-2.6, 0, 2.6, S]], { split: 1 }));
  for (const s of [-1, 1]) within(m, [s * 13.01, 0, -23, (s * PI) / 2], () => face(m, -5.6, 5.6, [[0, S, 'boards', T.brown]], [], { split: 1.4 }));
  const C = BIG.curtain / 2;
  const front = [[0, 1.6, 'panel', T.wine], [1.6, 1.8, 'gilt', '#ffffff'], [1.8, 8.6, 'damask', '#ffffff']];
  within(m, [0, 0, -18.26], () => face(m, -16.4, 16.4, front, [[-C, 0, C, S + 4.8]], { split: 1.2 }));
  within(m, [0, 0, -18.54, PI], () => face(m, -16.4, 16.4, [[0, 8.6, 'boards', T.brown]], [[-C, 0, C, S + 4.8]], { split: 1.6 }));
  for (const s of [-1, 1]) {
    m.box(s * C, S, -18.62, s * (C + 0.62), S + 5.4, -17.98, 'gilt', { split: 0.8 });
    m.box(s * (C + 0.7), S, -18.3, s * (C + 0.82), S + 5.6, -18.05, 'wood', { tint: T.wine });
    candy(m, s * 16.1, 0, -18.1, 8.8, 0.24, [T.wine, T.cream]);
    candy(m, s * 9.4, S, -18.05, 7.6, 0.17, [T.teal, T.cream]);
    if (s < 0) plaque(m, s * 7.2, S + 2.9, -18.2, 1.0, 'swirl', { rim: 0.16, deep: 0.12 });
    P.row(Array.from({ length: 9 }, (_, i) => [s * (C + 0.31), S + 0.4 + i * 0.6, -17.94]), 0.42, { r: 0.075, c: [GLOW.gold, GLOW.warm] });
    P.row([[s * 0.6, 8.75, -18.1], [s * 16.2, 8.75, -18.1]], 0.55, { r: 0.08 });
  }
  // The rope that raises it (Robin, 2026-12-30: "I couldnt figure out how to open the curtains"): beside it, under a lit board that
  // says what it does. The rope itself moves (below).
  {
    const [x, z] = BIG.rope;
    m.box(x - 1.75, 5.1, -18.28, x + 1.75, 7.12, -18.06, 'gilt', { split: 0.8 });
    for (const q of [-1, 1]) P.row([[x + q * 1.62, 5.22, -18.0], [x + q * 1.62, 7.0, -18.0]], 0.3, { r: 0.075, c: [GLOW.gold, GLOW.warm] });
    for (const y of [5.14, 7.08]) P.row([[x - 1.6, y, -18.0], [x + 1.6, y, -18.0]], 0.3, { r: 0.075, c: [GLOW.gold, GLOW.warm] });
    m.box(x - 0.07, 4.92, -18.28, x + 0.07, 5.08, z + 0.05, 'metal', { tint: T.gold });
    m.lathe(x, 4.8, z, [[0.05, 0], [0.12, 0.05], [0.12, 0.12], [0.05, 0.17]], 12, 'metal', { tint: T.gilt });
    for (const q of [-1, 1]) candy(m, x + q * 1.0, S, -18.12, 5.1 - S, 0.09, [T.gold, T.wine]);
    for (const q of [-1, 1]) P.row([[x + q * 1.0, 1.7, -17.98], [x + q * 1.0, 4.9, -17.98]], 0.42, { r: 0.065, c: [GLOW.gold, GLOW.rose] });
  }
  m.box(-C - 0.62, S + 4.8, -18.62, C + 0.62, S + 5.6, -17.96, 'gilt', { split: 0.8 });
  m.box(-16.5, 8.5, -18.7, 16.5, 8.72, -18.0, 'wood', { tint: T.gold, split: 2 });
  hem(m, -C - 0.2, C + 0.2, S + 4.86, -17.92, { c: [T.wine, T.gold], h: 0.75, wide: 0.62 });
  P.row([[-C - 0.4, S + 5.2, -17.92], [C + 0.4, S + 5.2, -17.92]], 0.45, { r: 0.08, c: [GLOW.gold, GLOW.rose] });
  P.row([[-12.6, S + 0.12, -17.5], [-2.8, S + 0.12, -17.5]], 0.5, { r: 0.06 });
  P.row([[2.8, S + 0.12, -17.5], [12.6, S + 0.12, -17.5]], 0.5, { r: 0.06 });
  within(m, [0, 0, -28.36], () => face(m, -10.4, 10.4, [[S, S + 6.6, 'rays', '#ffffff', { whole: true }]], [], { split: 1.4 }));
  within(m, [0, 0, -28.52, PI], () => face(m, -10.4, 10.4, [[0, S + 6.6, 'boards', T.brown]], [], { split: 1.8 }));
  m.box(-10.6, S + 6.5, -28.6, 10.6, S + 6.8, -28.3, 'gilt', { split: 1.4 });
  for (const s of [-1, 1]) for (const [z, w] of [[-20.6, 0], [-23.6, 0.6], [-26.4, 1.2]]) for (let i = 0; i < 6; i++) {
    const [u0, u1] = [s * (12.9 - w - i * 0.36), s * (12.9 - w - (i + 1) * 0.36)];
    const [z0, z1] = [z - (i % 2) * 0.2, z - ((i + 1) % 2) * 0.2];
    const F = [[u0, S, z0], [u1, S, z1], [u1, S + 6.4, z1], [u0, S + 6.4, z0]];
    const G = [F[1], F[0], F[3], F[2]];
    m.quad(...(s < 0 ? F : G), 'curtain', { split: 1.6 });
    m.quad(...(s < 0 ? G : F), 'curtain', { split: 1.6 });
  }

  // The king poles, their ladders, their ropes; the towers.
  const ladder = (x, z, y1, wide = 'x') => {
    const e = (k, y) => (wide === 'x' ? [x + k, y, z] : [x, y, z + k]);
    for (const k of [-0.28, 0.28]) m.rod(e(k, 0), e(k, y1 + 0.9), 0.03, 0.03, 5, 'wood', { tint: T.gold });
    for (let y = 0.3; y < y1; y += 0.34) m.rod(e(-0.28, y), e(0.28, y), 0.02, 0.02, 4, 'wood', { tint: T.brown });
  };
  for (const s of [-1, 1]) {
    const c = s < 0 ? [T.wine, T.cream] : [T.deep, T.cream];
    candy(m, s * K, 0, 0, 31, 0.21, c);
    ladder(s * (K + 0.5), 1.16, H);
    m.lathe(s * K, H - 0.9, 0, [[0.24, 0], [0.5, 0.5], [0.95, 0.78]], 10, 'wood', { tint: T.gold });
    for (const x of [W - 1.0, W + 1.0]) for (const z of [-1, 1]) candy(m, s * x, 0, z, H - 0.1, 0.075, [T.gold, T.wine]);
    for (let y = 2.4; y < H - 1; y += 2.75) for (const z of [-1, 1]) { m.rod([s * (W - 1), y, z], [s * (W + 1), y + 2.2, z], 0.03, 0.03, 4, 'wood', { tint: T.brown }); m.rod([s * (W + 1), y, z], [s * (W - 1), y + 2.2, z], 0.03, 0.03, 4, 'wood', { tint: T.brown }); }
    ladder(s * (W + 1.16), 0, H, 'z');
    for (const [x, z] of [[8.6, 14.8], [8.6, -14.8], [28.6, 13.6], [28.6, -13.6]]) m.rod([s * K, 22, 0], [s * x, 0, z], 0.022, 0.022, 4, 'cloth', { tint: T.cream });
    P.row([[s * (K - 1.2), H - 0.02, 1.16], [s * (K + 1.4), H - 0.02, 1.16]], 0.32, { r: 0.06, c: GLOW.rose });
    P.row([[s * (W - 1.1), H - 0.02, 1.16], [s * (W + 1.1), H - 0.02, 1.16]], 0.32, { r: 0.06, c: GLOW.teal });
    // The nets' posts and their edge ropes.
    const net = (x0, x1, z0) => { for (const x of [x0, x1]) for (const z of [-z0, z0]) { m.rod([x, 0, z], [x, N + 0.25, z], 0.06, 0.05, 6, 'wood', { tint: T.teal }); } for (const z of [-z0, z0]) m.rod([x0, N, z], [x1, N, z], 0.03, 0.03, 5, 'cloth', { tint: T.cream }); for (const x of [x0, x1]) m.rod([x, N, -z0], [x, N, z0], 0.03, 0.03, 5, 'cloth', { tint: T.cream }); };
    net(s * 16.4, s * 27.2, 2.8);
    if (s > 0) net(-13.1, 13.1, 3.4);
  }

  // Tubs, turned and painted.
  for (const [x, z, q, h, tint] of plan.tubs) {
    const c = tint[0] > 0.8 && tint[1] > 0.8 ? T.cream : tint[0] > 0.8 ? T.gold : tint[1] > 0.4 ? T.teal : T.wine;
    m.lathe(x, 0.03, z, [[q + 0.08, 0], [q + 0.04, 0.08], [q - 0.04, h - 0.13]], 18, 'panel', { tint: c });
    m.lathe(x, h - 0.1, z, [[q + 0.02, 0], [q + 0.02, 0.1], [0.0001, 0.1]], 18, 'wood', { tint: T.gold });
  }

  // The band's balcony is dressed: an arch of lanterns over the players.
  hem(m, -3.5, 3.5, B + 0.02, 23.86, { c: [T.wine, T.gold], h: 0.7, wide: 0.5 });
  within(m, [0, 0, 28.14], () => hem(m, -3.5, 3.5, B + 0.02, 0, { c: [T.wine, T.gold], h: 0.6, wide: 0.5 }));
  P.row([[-3.5, B + 1.0, 23.88], [3.5, B + 1.0, 23.88]], 0.35, { r: 0.065, c: [GLOW.gold, GLOW.teal] });
  for (const x of [-1.5, 1.5]) m.rod([x, B, 24.3], [x, B + 3.5, 24.3], 0.05, 0.045, 6, 'wood', { tint: T.teal });
  m.rod([-1.75, B + 3.48, 24.3], [1.75, B + 3.48, 24.3], 0.06, 0.06, 6, 'wood', { tint: T.gold });
  P.lamp(0, B + 3.0, 24.8, { c: GLOW.gold, power: 1.7, reach: 2.6 });
  lantern(m, -1.68, B + 2.7, 24.3, GLOW.gold, 0.55);
  lantern(m, 1.68, B + 2.7, 24.3, GLOW.gold, 0.55);

  // The way in from outside: a portal of boards with a sun on each side, under a striped hood; and a plainer one at each end.
  const portal = (x, z, turn, w, h, big) => {
    out.push(x, 0, z, turn);
    for (const s of [-1, 1]) {
      const far = w + (big ? 2.7 : 0.9);
      within(out, [0, 0, 0.1], () => face(out, s < 0 ? -far : w, s < 0 ? -w : far, [[0, 1.0, 'harlequin', '#ffffff'], [1.0, 1.16, 'gilt', '#ffffff'], [1.16, h, 'damask', '#ffffff'], [h, h + 0.2, 'gilt', '#ffffff']], [], { split: 1 }));
      within(out, [0, 0, -0.1, PI], () => face(out, s > 0 ? -far : w, s > 0 ? -w : far, [[0, h + 0.2, 'boards', T.brown]], [], { split: 1.4 }));
      candy(out, s * w, 0, 0.16, h + 0.4, big ? 0.2 : 0.13, [T.wine, T.cream]);
      candy(out, s * far, 0, 0.1, h + 0.4, big ? 0.16 : 0.1, [T.teal, T.cream]);
      if (big) plaque(out, s * (w + 1.35), 3.1, 0.18, 0.95, s > 0 ? 'rays' : 'swirl', { rim: 0.16, deep: 0.12 });
    }
    const f = w + (big ? 2.7 : 0.9);
    const up = big ? 5.2 : 0.9;
    within(out, [0, 0, 0.12], () => face(out, -f, f, big ? [[h + 0.2, h + 2.5, 'curtain', '#ffffff'], [h + 2.5, h + 2.7, 'gilt', '#ffffff'], [h + 2.7, h + up, 'panel', T.night], [h + up, h + up + 0.25, 'gilt', '#ffffff']] : [[h + 0.2, h + up, 'panel', T.night], [h + up, h + up + 0.15, 'gilt', '#ffffff']], [], { split: 1 }));
    within(out, [0, 0, -0.08, PI], () => face(out, -f, f, [[h + 0.2, h + up + 0.15, 'boards', T.brown]], [], { split: 1.4 }));
    out.pop();
  };
  portal(0, 33.2, 0, 3.4, 4.8, true);
  for (const s of [-1, 1]) portal(s * 44.3, 0, (s * PI) / 2, 2.2, 3.4, false);
  portal(0, -32.3, PI, 1.6, 3.2, false);
  P.row([[-6, 7.42, 33.4], [6, 7.42, 33.4]], 0.36, { r: 0.09, c: [GLOW.gold, GLOW.rose, GLOW.teal] });
  P.row([[-6, 10.15, 33.4], [6, 10.15, 33.4]], 0.36, { r: 0.09, c: [GLOW.gold, GLOW.rose, GLOW.teal] });
  P.row([[-6, 5.0, 33.4], [6, 5.0, 33.4]], 0.36, { r: 0.09, c: [GLOW.gold, GLOW.warm] });

  // ---- The lamps. `in`: within the canvas. `on`: 'before' the show, 'after' it began, or always.
  const L = (x, y, z, o) => P.lamps.push({ x, y, z, zone: 'in', ...o });
  for (const [x] of BIG.rings) { L(x, 7.4, 0, { c: x ? GLOW.warm : GLOW.gold, power: 2.4, reach: 5.4, on: 'before' }); }
  for (const s of [-1, 1]) {
    for (const x of [10.5, 21]) { L(s * x, 5.2, 21.5, { c: GLOW.warm, power: 2.6, reach: 5.2, on: 'before' }); L(s * x, 5.6, 21.5, { c: GLOW.rose, power: 0.9, reach: 5.6, on: 'after' }); }
    L(s * 21.7, 5.4, -22, { c: GLOW.warm, power: 2.6, reach: 5.2, on: 'before' });
    L(s * 21.7, 5.4, -22, { c: GLOW.rose, power: 0.9, reach: 5.4, on: 'after' });
    for (const z of [-7.8, 7.8]) { L(s * 35.4, 5.0, z, { c: GLOW.gold, power: 2.4, reach: 5, on: 'before' }); L(s * 35.4, 5.2, z, { c: GLOW.violet, power: 0.9, reach: 5.4, on: 'after' }); }
    L(s * 14.5, 16.0, 1.4, { c: GLOW.warm, power: 1.8, reach: 5, on: 'before' }); L(s * 14.5, 16.0, 1.4, { c: GLOW.rose, power: 1.0, reach: 4.4, on: 'after' });
    L(s * 28.5, 16.0, 1.4, { c: GLOW.teal, power: 1.3, reach: 4 });
    // Up under the roof; when the show begins the house goes dim and the colour of the fire takes over.
    for (const [x, y, z, power, reach] of [[8, 24, 3, 2.6, 8.5], [30, 13.4, 14, 1.5, 7], [30, 13.4, -14, 1.5, 7], [12, 15.5, 20, 1.3, 7], [12, 15.5, -20, 1.3, 7]]) {
      L(s * x, y, z, { c: y > 20 ? GLOW.gold : GLOW.warm, power, reach, on: 'before' });
      L(s * x, y, z, { c: y > 20 ? GLOW.rose : GLOW.violet, power: power * 0.34, reach, on: 'after' });
    }
    L(s * 6.6, S + 4.4, -20.4, { c: GLOW.gold, power: 2.4, reach: 4.4 });
    L(s * 8.5, S + 0.6, -16.6, { c: GLOW.gold, power: 1.9, reach: 3.6 });
  }
  L(0, S + 5.4, -24.5, { c: GLOW.rose, power: 2.2, reach: 4.6 });
  L(BIG.rope[0], 4.0, -16.7, { c: GLOW.gold, power: 2.8, reach: 3.6 }); // on the rope
  // The limelight, when it is on: on the rings and on the curtain.
  L(0, 6.4, 0, { c: GLOW.white, power: 5.6, reach: 6.2, on: 'after' });
  L(-21.7, 5.6, 0, { c: GLOW.gold, power: 3.6, reach: 4.6, on: 'after' });
  L(21.7, 5.6, 0, { c: GLOW.gold, power: 3.6, reach: 4.6, on: 'after' });
  L(0, 5.2, -14.8, { c: GLOW.white, power: 3.0, reach: 5.4, on: 'after' });
  // The flames that can be shot out hang in these.
  for (const l of plan.lamps) { lantern(m, l.x, l.y, l.z, GLOW.warm, l.y > 4 ? 1.2 : 0.35); L(l.x, l.y, l.z, { c: GLOW.warm, power: 1.4, reach: 2.8 }); }
  // Before the doors.
  const O = (x, y, z, o) => P.lamps.push({ x, y, z, zone: 'out', ...o });
  for (const s of [-1, 1]) { O(s * 5.4, 4.2, 34.6, { c: GLOW.gold, power: 2.6, reach: 4.2 }); O(s * 46, 3.2, 0, { c: GLOW.teal, power: 1.8, reach: 3.4 }); O(s * 20, 9.6, 34, { c: GLOW.warm, power: 2.4, reach: 8 }); O(s * 38, 9.0, 27, { c: GLOW.warm, power: 2.2, reach: 8 }); O(s * 24, 8.6, -34, { c: GLOW.violet, power: 2.0, reach: 7 }); }
  O(0, 9.4, 35.6, { c: GLOW.gold, power: 3.0, reach: 5 });
  O(0, 3.4, -34.4, { c: GLOW.warm, power: 1.6, reach: 3.2 });
  return P;
}

// ---- What stands between and round: masts with flags and strings of lamps, lamp posts, the show gate.
function street() {
  const masts = [-66, -74.5, -83].flatMap((z) => [[-7, z, 6.2], [7, z, 6.2]]);
  masts.push([-46, -66, 6], [-20, -88.6, 6.4], [21, -88.6, 6.4], [46, -66, 6], [-30, -160, 6], [30, -160, 6], [-6, -175, 6], [8, -175, 6]);
  const P = rigging({
    masts,
    ropes: [[0, 1, 1.0], [2, 3, 1.0], [4, 5, 1.0], [0, 2, 0.7, 'lamps'], [1, 3, 0.7, 'lamps'], [2, 4, 0.7, 'lamps'], [3, 5, 0.7, 'lamps'], [0, 6, 2.2], [1, 9, 2.2], [4, 7, 1.0, 'lamps'], [5, 8, 1.0, 'lamps'], [6, 7, 2.0, 'lamps'], [9, 8, 2.0, 'lamps'], [10, 12, 1.8, 'lamps'], [13, 11, 1.6, 'lamps'], [12, 13, 1.0]],
    posts: [[-3.9, -61.4, GLOW.gold], [3.9, -61.4, GLOW.gold], [-5.4, -70.4], [5.4, -72.2, GLOW.rose], [-5.4, -78.8, GLOW.teal], [5.4, -80.4], [-5.2, -87.6, GLOW.gold], [5.2, -86.8, GLOW.gold], [-19.4, -70.8], [-31.2, -77.8, GLOW.rose], [-44.4, -72.0, GLOW.teal], [-40.6, -87.4], [19.6, -71.0, GLOW.violet], [32.0, -75.0], [44.0, -74.4, GLOW.rose], [31.4, -85.8, GLOW.teal], [47.4, -100.4], [47.6, -115.4, GLOW.rose], [47.2, -131.4, GLOW.gold], [47.0, -146.4], [-47.4, -100.4, GLOW.gold], [-47.4, -117.4], [-47.2, -133.4, GLOW.teal], [-47.0, -147.4], [-26.4, -164.6, GLOW.rose], [-10.6, -163.0], [11.6, -161.6, GLOW.gold], [23.4, -165.8], [38.6, -164.6, GLOW.violet], [-38.6, -166.6, GLOW.teal], [3.0, -174.0], [-46.4, -88.2], [45.6, -89.6, GLOW.gold], [-3.6, -52.6, GLOW.rose], [3.6, -53.8]],
  });
  P.id = 'street';
  // The show gate: two towers of candy and a board between them.
  const m = P.mesh('out');
  for (const s of [-1, 1]) {
    candy(m, s * 3.4, 0, -60, 5.4, 0.2, [T.wine, T.cream]);
    m.lathe(s * 3.4, 5.35, -60, [[0.3, 0], [0.34, 0.24], [0.14, 0.5], [0.04, 1.1]], 9, 'wood', { tint: T.gold });
    P.bulbs.push([s * 3.4, 6.6, -60, GLOW.gold, 0.16]);
  }
  for (const s of [1, -1]) within(m, [0, 0, -60 + s * 0.1, s > 0 ? 0 : PI], () => face(m, -3.4, 3.4, [[4.3, 4.45, 'gilt', '#ffffff'], [4.45, 6.0, 'panel', T.night], [6.0, 6.15, 'gilt', '#ffffff']], [], { split: 1 }));
  P.row([[-3.2, 4.38, -59.84], [3.2, 4.38, -59.84]], 0.34, { r: 0.07, c: [GLOW.gold, GLOW.rose] });
  P.row([[-3.2, 6.1, -59.84], [3.2, 6.1, -59.84]], 0.34, { r: 0.07, c: [GLOW.gold, GLOW.teal] });
  P.lamp(0, 5.2, -58.2, { c: GLOW.gold, power: 2.2, reach: 3.4 });
  P.lamp(0, 5.2, -61.8, { c: GLOW.gold, power: 1.8, reach: 3.4 });
  // A pennant on every mast.
  masts.forEach(([x, z, h], i) => { const c = [T.wine, T.teal, T.gold][i % 3]; for (const k of [0, 1]) m.tri([x, h + 0.86, z], k ? [x, h + 0.42, z] : [x + 1.1, h + 0.62, z + 0.1], k ? [x + 1.1, h + 0.62, z + 0.1] : [x, h + 0.42, z], 'canvas', { tint: c }); });
  return P;
}

/** The trodden ground under all of it, over his plain one. */
function ground(bounds) {
  const P = new Place('ground-north');
  const m = P.mesh('out');
  m.quad([-76, 0.016, -60.6], [76, 0.016, -60.6], [76, 0.016, bounds[1] - 12], [-76, 0.016, bounds[1] - 12], 'ground', { uv: [0, 0], split: 1.5 });
  return P;
}

/** What the shade in the tent holds: red, green, blue, each [from below, from above], before the show and when it is on. */
const FILL = [[[0.17, 0.2], [0.085, 0.12], [0.2, 0.3]], [[0.105, 0.1], [0.045, 0.06], [0.17, 0.21]], [[0, 0], [0, 0], [0, 0]]];
// ---- The light, worked out for every corner of a mesh. sets: which lamps are on, before the show and after it began.
function still(m, zone, sky, lists) {
  const n = m.verts;
  const out = lists.map(() => new Uint8Array(n * 3));
  const air = new Uint8Array(n * 2);
  const [P, N] = [m.pos, m.nor];
  for (let i = 0; i < n; i++) {
    const [x, y, z, a, b, c] = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2], N[i * 3], N[i * 3 + 1], N[i * 3 + 2]];
    lists.forEach((list, k) => {
      // Within the tent no shade is only dark: the violet of the cloth, less of it when the house goes down (Virgil, AD).
      const up = 0.5 + 0.5 * b, fill = zone === 'in' ? FILL[k] : FILL[2];
      let [r, g, l] = fill.map(([lo, hi]) => lo + (hi - lo) * up);
      for (const q of list) {
        const [dx, dy, dz] = [q.x - x, q.y - y, q.z - z];
        const d2 = dx * dx + dy * dy + dz * dz;
        const far = q.reach * 5.2;
        if (d2 > far * far) continue;
        const d = Math.sqrt(d2) || 1e-3;
        const e = (q.power / (1 + d2 / (q.reach * q.reach))) * (1 - ease(min(1, max(0, (d / far - 0.5) * 2)))) * (0.25 + 0.75 * max(0, (dx * a + dy * b + dz * c) / d)) * 0.62;
        r += q.rgb[0] * e;
        g += q.rgb[1] * e;
        l += q.rgb[2] * e;
      }
      out[k][i * 3] = min(255, Math.sqrt(r / 4) * 255);
      out[k][i * 3 + 1] = min(255, Math.sqrt(g / 4) * 255);
      out[k][i * 3 + 2] = min(255, Math.sqrt(l / 4) * 255);
    });
    air[i * 2] = sky;
    air[i * 2 + 1] = zone === 'in' && b < -0.5 ? 90 : 235;
  }
  return { sets: out, air };
}

/** A beam of limelight: a pale cone from its lamp. */
function beam(color, uShow) {
  const g = new THREE.CylinderGeometry(0.16, 1, 1, 28, 1, true);
  g.translate(0, -0.5, 0);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uShow, uColor: { value: new THREE.Color(color) } },
    vertexShader: 'varying vec3 vN, vV; varying float vY; void main() { vec4 w = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-w.xyz); vY = -position.y; gl_Position = projectionMatrix * w; }',
    fragmentShader: 'uniform float uShow; uniform vec3 uColor; varying vec3 vN, vV; varying float vY; void main() { float e = pow(abs(dot(normalize(vN), normalize(vV))), 1.8); gl_FragColor = vec4(uColor * e * uShow * mix(0.17, 0.03, vY) * smoothstep(1.0, 0.86, vY), 1.0); }',
  }));
  m.renderOrder = 6;
  m.name = 'bigshow:beam';
  return m;
}

/** Knotted cord: what the nets are. */
function netStuff() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  g.strokeStyle = '#f4e8c8';
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(64, 64);
  g.moveTo(64, 0);
  g.lineTo(0, 64);
  g.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide, color: '#b08d66', fog: false });
}

/**
 * level: read by the rules. real: Virgil, AD's circus as it stands (its `lamps` light the figures, its fence gives way to a longer
 * one). plans: the plans by name.
 */
/** Virgil, AD's audience, fire and beasts: fetched before the tent is built. */
export const readShow = (low = false) => openShow({ cuts: new URL('../../assets/models/circus/show.bin', import.meta.url), sheet: new URL('../../assets/models/circus/show.webp', import.meta.url), half: low });
export function buildBigShow(level, real, { plans, low = false, show: acts }) {
  const group = new THREE.Group();
  group.name = 'bigshow';
  const own = [];
  const uShow = { value: 0 };
  const uTime = { value: 0 };
  const uLit = { value: new Float32Array(8) };
  const houses = level.view.houses;
  const home = houses.find((h) => h.plan === 'circus-grand');
  const [hx, hz] = home.at;
  const t = level.view.paper.tents.find((q) => q.id === home.id);

  // ---- The places, each with where it stands.
  const sets = [];
  const put = (P, at = [0, 0], deg = 0) => { const a = (deg * PI) / 180; sets.push({ P, at, a, to: ([x, y, z]) => [at[0] + x * cos(a) + z * sin(a), y, at[1] - x * sin(a) + z * cos(a)] }); return P; };
  const grandP = put(grandTent(plans['circus-grand'], t), home.at, home.deg);
  put(street());
  put(ground(level.bounds));
  const b = level.bounds;
  // (In lengths of their own, so that what is behind one's back is not drawn.)
  const north = b[1] + 3;
  const cut = (z0, z1, n) => Array.from({ length: n }, (_, i) => [z0 + ((z1 - z0) * i) / n, z0 + ((z1 - z0) * (i + 1)) / n]);
  const runs = [[-53.4, 42, -8.2, 42], [8.2, 42, 53.4, 42], ...cut(-60, 42, 2).map(([z0, z1]) => [-53.4, z0, -53.4, z1]), ...cut(north, -60, 2).map(([z0, z1]) => [-53.4, z0, -53.4, z1]), ...cut(42, -60, 2).map(([z0, z1]) => [53.4, z0, 53.4, z1]), ...cut(-60, north, 2).map(([z0, z1]) => [53.4, z0, 53.4, z1]), [53.4, north, -53.4, north], [53.4, -60, 3.4, -60], [-3.4, -60, -53.4, -60]];
  runs.forEach((q, i) => { const P = fence([q]); P.id = `fence-${i}`; put(P); });
  const old = real.sets.find((s) => s.P.id === 'fence');
  if (old) old.root.visible = false;
  houses.forEach((h, i) => { if (!PLACE[h.id] && DRAWN[h.plan]) { const P = DRAWN[h.plan](); P.id = `${P.id}-${i}`; put(P, h.at, h.deg); } });
  // ---- The lamps, in the level's metres: before the show, and after it began.
  const color = new THREE.Color();
  const all = [];
  for (const s of sets) for (const l of s.P.lamps) {
    const [x, y, z] = s.to([l.x, l.y, l.z]);
    color.set(l.c ?? GLOW.warm);
    all.push({ x, y, z, c: l.c ?? GLOW.warm, rgb: [color.r, color.g, color.b], power: l.power ?? 1, reach: l.reach ?? 3, zone: l.zone ?? (s.P.size ? s.P.id : 'out'), on: l.on });
  }
  color.set('#ff8a3c');
  level.show.fires.forEach((f, k) => { for (const a of f.hang || f.r > 3 ? [0.6, PI - 0.6, -PI / 2] : [PI / 2]) all.push({ x: f.x + (f.along === 'x' ? 0 : cos(a) * f.r), y: f.y + sin(a) * f.r * 0.9, z: f.z + (f.along === 'x' ? cos(a) * f.r : 0), c: '#ff8a3c', rgb: [color.r, color.g, color.b], power: f.r > 2 ? 2.4 : 3.0, reach: f.r > 2 ? 5 : 4.4, zone: f.lit ? 'out' : 'in', on: f.lit ? undefined : 'after', fire: k }); });
  const which = (zone) => [all.filter((l) => l.zone === zone && l.on !== 'after'), all.filter((l) => l.zone === zone && l.on !== 'before')];
  const lists = { in: which('in'), out: which('out') };

  // Two of his inks: within the tent the light changes when the show begins.
  const plain = inkMat(0);
  const turns = inkMat(0);
  turns.vertexShader = turns.vertexShader.replace('void main()', 'attribute vec3 still2; uniform float uShow;\nvoid main()').replace('pow(still.rgb / 255.0', 'pow(mix(still.rgb, still2, uShow) / 255.0');
  turns.uniforms.uShow = uShow;
  plain.side = turns.side = THREE.FrontSide; // the canvas has a skin on each side, in one place: each is seen from its own
  own.push(plain, turns);
  // His small tents have the same two skins in one place, and his ink is drawn from both sides: seen through each other they flickered.
  for (const s of real.sets) if (/big-top|dress|store/.test(s.P.id)) s.root.traverse((o) => { if (o.isMesh && /:(out|intent)$/.test(o.name)) o.material = plain; });
  let tris = 0;
  const strings = [];
  const inside = [];
  for (const s of sets) {
    const root = new THREE.Group();
    root.position.set(s.at[0], 0, s.at[1]);
    root.rotation.y = s.a;
    root.name = `bigshow:${s.P.id}`;
    group.add(root);
    for (const [name, m] of Object.entries(s.P.meshes)) {
      if (!m.idx.length) continue;
      const within_ = /^in/.test(name);
      const tentIn = within_ && (s.P.id === 'grand' || s.P.id === 'hoops');
      const zone = !within_ ? 'out' : tentIn ? 'in' : s.P.id;
      const world = { verts: m.verts, pos: new Float32Array(m.verts * 3), nor: new Float32Array(m.verts * 3) };
      for (let i = 0; i < m.verts; i++) {
        const p = s.to([m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]]);
        const [a, c] = [m.nor[i * 3], m.nor[i * 3 + 2]];
        world.pos.set(p, i * 3);
        world.nor.set([a * cos(s.a) + c * sin(s.a), m.nor[i * 3 + 1], -a * sin(s.a) + c * cos(s.a)], i * 3);
      }
      const L = lists[zone] ?? [all.filter((l) => l.zone === zone)];
      const { sets: lit, air } = still(world, tentIn ? 'in' : 'out', within_ ? 26 : 255, L);
      const g = shape(m, { lamp: lit[0], air });
      if (tentIn) g.setAttribute('still2', new THREE.BufferAttribute(lit[1], 3));
      const o = new THREE.Mesh(g, tentIn ? turns : plain);
      o.name = `bigshow:${s.P.id}:${name}`;
      root.add(o);
      own.push(g);
      tris += m.idx.length / 3;
      if (within_) inside.push({ o, at: tentIn ? [hx, hz] : s.at, far: tentIn ? 66 : 14 });
    }
    for (const [x, y, z, c, r] of s.P.bulbs) strings.push([...s.to([x, y, z]), c, r ?? 0.05]);
  }
  const row = bulbs(strings);
  group.add(row);
  own.push(row.geometry, row.material);

  // His figures and the men are lit by the lamps nearest the eye: mine are among them.
  const shine = all.map((l) => { const q = { x: l.x, y: l.y, z: l.z, c: l.c, power: l.power * 0.8, reach: l.reach, out: l.on === 'after', show: l.on }; real.lamps.push(q); return q; });
  real.lampOut(1e5, 0, 1e5, false); // his hay and wagons look at the lamps again

  // ---- The audience, here and on the benches of the small tent.
  const seats = [];
  for (const h of houses) for (const q of plans[h.plan]?.audience ?? []) seats.push({ ...q, rect: [q.rect[0] + h.at[0], q.rect[1] + h.at[1], q.rect[2] + h.at[0], q.rect[3] + h.at[1]] });
  const near = { in: [[...lists.in[0], ...real.lamps.filter((l) => l.z > -48 && l.z < -18 && abs(l.x) < 17 && l.show === undefined).map((l) => { color.set(l.c ?? GLOW.warm); return { ...l, rgb: [color.r, color.g, color.b], power: l.power ?? 1, reach: l.reach ?? 3 }; })]] };
  near.in.push([...lists.in[1], ...near.in[0].filter((l) => l.z > -60)]);
  // His people (Virgil, AD): a place each half metre, lit as before the show and as when it is on; a block for each side, so that what is behind one is not drawn.
  const blocks = new Map();
  for (const q of seatsOf(seats)) {
    const a = (q.yaw * PI) / 180;
    const [lit, lit2] = still({ verts: 1, pos: [q.x, q.y + 0.5, q.z], nor: [sin(a), 0.3, cos(a)] }, 'in', 0, near.in).sets.map((s) => [0, 1, 2].map((c) => (s[c] / 255) ** 2 * 4));
    const key = `${q.yaw}|${Math.sign(q.x)}|${q.z > -60}`;
    if (!blocks.has(key)) blocks.set(key, []);
    blocks.get(key).push({ ...q, lit, lit2 });
  }
  const crowd = [...blocks.values()].map((list, i) => acts.crowd.seat(list, { seed: i + 3, full: low ? 0.7 : 1 }));
  for (const c of crowd) { group.add(c); own.push(c.geometry); }

  // ---- His fire, his white horses round the middle ring, his lions, and two who swing over the rings where nobody else does.
  const rings = acts.fire.rings(level.show.fires.map((f) => ({ stand: f.hang ? 'hang' : f.r > 3 ? 'none' : 'stand', floor: f.r > 3 ? 0 : undefined, tall: f.r > 3 ? 0.32 : 1 })));
  group.add(rings.group);
  const spin = new THREE.Matrix4();
  level.show.fires.forEach((f, k) => rings.set(k, spin.makeRotationY(f.along === 'x' ? PI / 2 : 0).scale(new THREE.Vector3().setScalar(f.r / 1.28)).setPosition(f.x, f.y, f.z)));
  const horses = acts.gallop(ACTS.mares.late.map((late, i) => ({ at: [hx, 0.03, hz], r: ACTS.mares.r, every: ACTS.mares.every, late, k: 1.08 - i * 0.03, rider: i === 0 })));
  const lions = acts.leaps([-1, 1].map((s, i) => ({ at: [hx + s * ACTS.lions.aside, ACTS.lions.y, hz], half: ACTS.lions.half, every: ACTS.lions.every, high: 0.9, k: 0.8, late: ACTS.lions.late[i] })));
  const FLY = [[-21.7, -7.4, 7.5], [21.7, -7.4, 7.5]];
  const fly = acts.swings(FLY.map(([, , rope]) => ({ rope, flyer: true })));
  for (const q of [horses, lions, fly]) group.add(q.group);
  own.push(rings, horses, lions, fly);

  // ---- The nets.

  const cord = netStuff();
  own.push(cord, cord.map);
  for (const [x0, x1, z0] of [[-13.1, 13.1, 3.4], [-27.2, -16.4, 2.8], [16.4, 27.2, 2.8]]) {
    const g = new THREE.PlaneGeometry(x1 - x0, z0 * 2, 12, 6);
    g.rotateX(-PI / 2);
    const [p, uv] = [g.attributes.position, g.attributes.uv];
    for (let i = 0; i < p.count; i++) { const [x, z] = [p.getX(i), p.getZ(i)]; p.setY(i, -0.32 * (1 - (x / ((x1 - x0) / 2)) ** 2) * (1 - (z / z0) ** 2)); uv.setXY(i, x * 3.2, z * 3.2); }
    const o = new THREE.Mesh(g, cord);
    o.position.set(hx + (x0 + x1) / 2, BIG.net, hz);
    o.renderOrder = 3;
    o.name = 'bigshow:net';
    group.add(o);
    own.push(g);
  }

  // ---- The swings: a bar over them that comes down out of the roof, two ropes and the bar he holds.
  const ropes = new THREE.BufferGeometry();
  { const p = []; for (const z of [-0.9, 0.9]) for (const [a, b] of [[[-0.022, 0], [0.022, 0]], [[0, -0.022], [0, 0.022]]]) p.push(a[0], 0, z + a[1], b[0], 0, z + b[1], b[0], 1, z + b[1], a[0], 0, z + a[1], b[0], 1, z + b[1], a[0], 1, z + a[1]); ropes.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); }
  const cream = new THREE.MeshBasicMaterial({ color: '#8a7048', side: THREE.DoubleSide, fog: false });
  own.push(ropes, cream);
  const swings = level.show.swings.map((d) => {
    const rig = new THREE.Group();
    const arm = new THREE.Group();
    const [a, c] = [new Mesh(), new Mesh()];
    a.box(-0.09, -0.07, -1.0, 0.09, 0.07, 1.0, 'wood', { tint: T.gold });
    for (const z of [-0.55, 0.55]) c.rod([0, 0, z], [0, -d.rope, z], 0.018, 0.018, 5, 'cloth', { tint: T.cream });
    c.shine = 60;
    c.rod([0, -d.rope, -0.62], [0, -d.rope, 0.62], 0.035, 0.035, 8, 'metal', { tint: T.gilt });
    c.shine = 0;
    for (const z of [-0.55, 0.55]) c.lathe(0, -d.rope - 0.06, z, [[0.05, 0], [0.07, 0.06], [0.05, 0.12]], 8, 'cloth', { tint: T.wine });
    for (const [m, to] of [[a, rig], [c, arm]]) {
      const w = { verts: m.verts, pos: m.pos.map((v, i) => v + [d.x, d.top, d.z][i % 3]), nor: m.nor };
      const { sets: lit, air } = still(w, 'in', 26, lists.in);
      const g = shape(m, { lamp: lit[0], air });
      g.setAttribute('still2', new THREE.BufferAttribute(lit[1], 3));
      const o = new THREE.Mesh(g, turns);
      o.frustumCulled = false;
      to.add(o);
      own.push(g);
    }
    if (d.along === 'z') rig.rotation.y = -PI / 2;
    // Its own ropes up to the canvas: as long as there is room for.
    const long = new THREE.Mesh(ropes, cream);
    rig.add(long, arm);
    group.add(rig);
    return { d, rig, arm, long, roof: grandP.roofOver(d.x - hx) - 0.35 };
  });

  // ---- The curtain, and the board over the door.
  const cloth = new Mesh();
  const wide = BIG.curtain + 0.6;
  const folds = 30;
  for (let i = 0; i < folds; i++) {
    const [x0, x1] = [-wide / 2 + (i * wide) / folds, -wide / 2 + ((i + 1) * wide) / folds];
    const [z0, z1] = [(i % 2) * 0.16, ((i + 1) % 2) * 0.16];
    const F = [[x0, -5.0, z0], [x1, -5.0, z1], [x1, 0, z1], [x0, 0, z0]];
    cloth.quad(...F, 'curtain', { split: 1 });
    cloth.quad(F[1], F[0], F[3], F[2], 'curtain', { split: 1 });
  }
  cloth.box(-wide / 2, -5.02, 0.0, wide / 2, -4.72, 0.19, 'gilt', { split: 1 });
  const top = [hx, BIG.stage + 4.95, hz - 18.42];
  const w = { verts: cloth.verts, pos: cloth.pos.map((v, i) => v + top[i % 3]), nor: cloth.nor };
  const lit = still(w, 'in', 26, lists.in);
  const clothG = shape(cloth, { lamp: lit.sets[0], air: lit.air });
  clothG.setAttribute('still2', new THREE.BufferAttribute(lit.sets[1], 3));
  own.push(clothG);
  const curtain = new THREE.Mesh(clothG, turns);
  curtain.position.set(...top);
  curtain.name = 'bigshow:curtain';
  group.add(curtain);
  // The rope beside it: cream and wine, with a tassel as big as a head at a man's hand. It gives when it is pulled, and springs back.
  const cable = new Mesh();
  {
    const long = 4.86 - BIG.rope[2] - 0.25;
    for (let i = 0; i < 16; i++) cable.rod([0, (-long * i) / 16, 0], [0, (-long * (i + 1)) / 16, 0], 0.042, 0.042, 8, 'cloth', { tint: i % 2 ? T.wine : T.cream });
    cable.lathe(0, -long - 0.12, 0, [[0.05, 0], [0.12, 0.05], [0.12, 0.1], [0.05, 0.16]], 12, 'metal', { tint: T.gilt });
    cable.lathe(0, -long - 0.56, 0, [[0.0001, 0], [0.17, 0.0], [0.16, 0.18], [0.11, 0.34], [0.07, 0.46]], 14, 'cloth', { tint: T.rose });
  }
  const hook = [hx + BIG.rope[0], 4.86, hz + BIG.rope[1]];
  const cableLit = still({ verts: cable.verts, pos: cable.pos.map((v, i) => v + hook[i % 3]), nor: cable.nor }, 'in', 60, lists.in);
  const cableG = shape(cable, { lamp: cableLit.sets[0], air: cableLit.air });
  cableG.setAttribute('still2', new THREE.BufferAttribute(cableLit.sets[1], 3));
  own.push(cableG);
  const pullRope = new THREE.Mesh(cableG, turns);
  pullRope.position.set(...hook);
  pullRope.name = 'bigshow:rope';
  group.add(pullRope);
  const boards = [];
  const board = (text, x, y, z, w_, h_, turn = 0) => { const o = sign(text, w_, h_); o.position.set(x, y, z); o.rotation.y = turn; o.name = 'bigshow:sign'; group.add(o); own.push(o.geometry, o.material, o.material.map); boards.push(o); return o; };
  for (const s of level.show.signs ?? []) board(s.text, s.at[0], s.y, s.at[1], s.size[0], s.size[1], ((s.turn ?? 0) * PI) / 180);

  // His doors for the curtain stay out of the picture, and so do those of the house that has one of its own.
  const hidden = (level.doors ?? []).findIndex((d) => d.id === `${home.id}-curtain`);
  real.group.traverse((o) => { if (o.name === `door:${home.id}-curtain`) o.visible = false; });

  // The leaves of the great gates: his painted doors are a house's, and blown up to three metres they were a blur. Boards in
  // the fence's colours hang on his hinges in their place.
  real.group.traverse((o) => {
    const d = level.doors.find((q) => q.kind === 'gate' && q.width > 4 && o.name === `door:${q.id}`);
    if (!d) return;
    for (const c of o.children) c.visible = false;
    const m = new Mesh();
    const [w_, h_] = [d.width / 2 - 0.05, d.height - 0.06];
    for (const s of [1, -1]) within(m, [w_ / 2 + 0.02, 0.03, s * 0.06, s > 0 ? 0 : PI], () => face(m, -w_ / 2, w_ / 2, [[0, 0.3, 'wood', T.gold], [0.3, 1.25, 'harlequin', '#ffffff'], [1.25, 1.4, 'gilt', '#ffffff'], [1.4, h_ - 0.3, 'stripes', '#ffffff'], [h_ - 0.3, h_, 'gilt', '#ffffff']], [], { split: 1 }));
    for (const x of [0.02, w_ - 0.12]) m.box(x, 0.03, -0.08, x + 0.14, h_ + 0.03, 0.08, 'wood', { tint: T.wine });
    m.box(0.02, h_, -0.08, w_ + 0.02, h_ + 0.06, 0.08, 'wood', { tint: T.gold });
    for (const s of [1, -1]) plaque(m, w_ / 2 + 0.02, 2.55, s * 0.09, 0.62, 'rays', { rim: 0.1, deep: 0.05, n: 24 });
    o.updateMatrixWorld(true);
    const [P_, N_] = [[], []];
    const v = new THREE.Vector3();
    const q = new THREE.Quaternion().setFromRotationMatrix(o.matrixWorld);
    for (let i = 0; i < m.verts; i++) { v.set(m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]).applyMatrix4(o.matrixWorld); P_.push(v.x, v.y, v.z); v.set(m.nor[i * 3], m.nor[i * 3 + 1], m.nor[i * 3 + 2]).applyQuaternion(q); N_.push(v.x, v.y, v.z); }
    const lit_ = still({ verts: m.verts, pos: P_, nor: N_ }, 'out', 255, [lists.out[0]]);
    const g = shape(m, { lamp: lit_.sets[0], air: lit_.air });
    own.push(g);
    o.add(new THREE.Mesh(g, plain));
  });

  // ---- The limelight, and the paper that rains when it begins.
  const beams = low ? [] : [
    { from: [-9, 9.6, 27], to: [0, BIG.perch + 0.6, 0], wide: 2.6, sway: [1.6, 0.5], c: '#fff0cc' },
    { from: [9, 9.6, 27], to: [0, 1, -17.6], wide: 3.0, sway: [3.4, 0], c: '#ffe2b0' },
    { from: [-24, 9.8, -22], to: [-21.7, 1, 0], wide: 2.6, sway: [2.2, 1.6], c: '#ffd9a0' },
    { from: [24, 9.8, -22], to: [21.7, 1, 0], wide: 2.6, sway: [-2.2, 1.6], c: '#ffd9a0' },
  ].map((q) => { const o = beam(q.c, uShow); group.add(o); own.push(o.geometry, o.material); return { ...q, o }; });
  const N = low ? 160 : 520;
  const bits = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.09, 0.06), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, fog: false }), N);
  bits.frustumCulled = false;
  bits.visible = false;
  bits.name = 'bigshow:confetti';
  for (let i = 0; i < N; i++) bits.setColorAt(i, color.set([T.gilt, T.rose, T.teal, T.cream, T.orange][i % 5]).multiplyScalar(0.8));
  group.add(bits);
  own.push(bits.geometry, bits.material);

  const [V, D, UP, M, Q, E, ONE] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(0, -1, 0), new THREE.Matrix4(), new THREE.Quaternion(), new THREE.Euler(), new THREE.Vector3(1, 1, 1)];
  let raised = 0;
  let began = null;
  // What is hidden from within the tent: his houses, the ground before the show gate, the kinds of figures that only stand there.
  const far = real.sets.filter((s) => s.at[1] > -60 && s.P.id !== 'fence' && s.P.id !== 'mirror-house').map((s) => s.root);
  const spot = new THREE.Matrix4();
  const south = home.at[1] + BIG.r[1];
  for (const o of real.group.children) {
    if (o.name === 'circus:ground') far.push(o);
    const all_ = [];
    o.traverse?.((q) => { if (q.isInstancedMesh) all_.push(q); });
    if (!all_.length || !o.children.length || !all_.every((q) => q.frustumCulled)) continue;
    let near_ = false;
    for (const q of all_) for (let i = 0; i < q.count && !near_; i++) { q.getMatrixAt(i, spot); near_ = spot.elements[14] < south + 32; }
    if (!near_) far.push(o);
  }
  for (const o of group.children) if (/^bigshow:(fence-(0|1|2|3|6|7)|street)$/.test(o.name)) far.push(o);
  return {
    group,
    stats: () => ({ people: crowd.reduce((n, c) => n + c.people.length, 0), triangles: tris, lamps: all.length, bulbs: strings.length }),
    update(g, alpha, dt, now, eye) {
      uTime.value = now;
      acts.time.value = now;
      horses.update(now);
      lions.update(now);
      FLY.forEach(([x, z, rope], i) => fly.set(i, spin.makeRotationZ(0.62 * sin(now * Math.sqrt(9.81 / rope) + i * 1.9)).setPosition(hx + x, 12.6 + rope, hz + z)));
      const show = g?.show;
      const on = !!show?.on;
      if (!on) began = null;
      else began ??= now;
      uShow.value = on ? ease(min(1, show.t / 1.6)) : 0;
      level.show.fires.forEach((f, k) => { const want = show ? (show.fires[k].lit ? 1 : 0) : f.lit ? 1 : 0; const v = uLit.value[k]; uLit.value[k] = want < v ? want : min(want, v + dt * 0.9); rings.lit(k, uLit.value[k]); });
      acts.crowd.light(uShow.value);
      acts.crowd.cheer(on ? 0.35 + 0.6 * max(0, 1 - max(0, show.t - 5) / 6) : 0);
      all.forEach((l, i) => { if (l.on) shine[i].out = l.on === 'before' ? on : l.fire !== undefined ? !show?.fires[l.fire].lit : !on; });
      for (const [i, s] of swings.entries()) {
        const q = show?.swings[i];
        const up = q ? q.pup + (q.up - q.pup) * alpha : s.d.lit ? 0 : 1;
        const th = q ? q.pth + (q.th - q.pth) * alpha : -s.d.wide;
        // It rests as high as the canvas lets it.
        const y = s.d.top + ease(up) * min(SHOW.high, s.roof - s.d.top);
        s.rig.position.set(s.d.x, y, s.d.z);
        s.long.scale.y = max(0.01, s.roof - y);
        s.arm.rotation.z = th;
      }
      const open = hidden >= 0 && g?.doors[hidden]?.open;
      raised += max(-dt, min(dt, (open ? 1 : 0) - raised)) * (open ? 0.5 : 4);
      raised = min(1, max(0, raised));
      curtain.scale.y = 1 - 0.9 * ease(raised);
      const tug = on ? show.t : 99;
      pullRope.scale.y = tug < 2.5 ? 1 + 0.22 * Math.exp(-2.2 * tug) * abs(sin(tug * 4.2)) : 1;
      pullRope.rotation.z = tug < 6 ? 0.09 * Math.exp(-0.7 * tug) * sin(tug * 3.1) : 0;
      const deep = hypot((eye.x - hx) / BIG.r[0], (eye.z - hz) / BIG.r[1]);
      for (const q of inside) q.o.visible = hypot(eye.x - q.at[0], eye.z - q.at[1]) < q.far;
      const seen = eye.z < hz + BIG.r[1] + 20; // from the street of lamps nobody sees in
      for (const c of crowd) c.visible = c.people[0].z > -60 ? eye.z < -10 && !(deep < 1) : seen;
      for (const q of [horses, lions, fly]) q.group.visible = seen;
      acts.inside(min(1, max(0, (1.02 - deep) / 0.1)));
      // From within the tent nothing of the fair can be seen.
      const shut = deep < 0.9 && eye.z < hz + 15;
      for (const o of far) o.visible = !shut;
      for (const q of beams) {
        q.o.visible = uShow.value > 0.01 && deep < 1.1;
        if (!q.o.visible) continue;
        V.set(hx + q.from[0], q.from[1], hz + q.from[2]);
        D.set(hx + q.to[0] + sin(now * 0.5 + q.from[0]) * q.sway[0], q.to[1] + cos(now * 0.4 + q.from[0]) * q.sway[1], hz + q.to[2] + cos(now * 0.37) * q.sway[1]).sub(V);
        const L = D.length();
        q.o.position.copy(V);
        q.o.quaternion.setFromUnitVectors(UP, D.divideScalar(L));
        q.o.scale.set(q.wide, L * 1.12, q.wide);
      }
      const age = began === null ? 99 : now - began;
      bits.visible = age < 16;
      if (bits.visible) {
        for (let i = 0; i < N; i++) {
          const y = 21 + luck(i, 1) * 8 - max(0, age - luck(i, 4) * 3) * (1.5 + luck(i, 2) * 1.1);
          const [x, z] = [hx + (luck(i, 5) - 0.5) * 62 + sin(age * 1.4 + i) * 0.5, hz + (luck(i, 6) - 0.5) * 42 + cos(age * 1.1 + i * 2) * 0.5];
          Q.setFromEuler(E.set(age * (2 + luck(i, 7) * 4) + i, age * 2 + i, 0));
          M.compose(V.set(x, max(0.05, y), z), Q, age < luck(i, 4) * 3 ? D.set(0, 0, 0) : ONE);
          bits.setMatrixAt(i, M);
        }
        bits.instanceMatrix.needsUpdate = true;
      }
    },
    dispose() {
      acts.inside(0);
      acts.dispose();
      if (old) old.root.visible = true;
      for (const q of own) q?.dispose?.();
      group.clear();
    },
  };
}
