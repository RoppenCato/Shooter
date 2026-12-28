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
import { light } from '../../assets/models/circus/light.js';
import { PLACE } from '../../assets/models/circus/circus.js';
import { FACES, text as letters, lay } from '../../assets/letters/letters.js';
import { BIG } from '../data/bigshow.js';
import { SHOW } from '../data/show.js';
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
    const tint = ring(x, z) ? '#ffe9c8' : '#a48a70';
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

  // Backstage: boards on both faces.
  const wall = (x0, z0, x1, z1, y0, y1, bands, holes = []) => {
    const L = hypot(x1 - x0, z1 - z0);
    within(m, [(x0 + x1) / 2, 0, (z0 + z1) / 2, Math.atan2(-(z1 - z0), x1 - x0)], () => face(m, -L / 2, L / 2, bands.map(([a, b, ...o]) => [y0 + (y1 - y0) * a, y0 + (y1 - y0) * b, ...o]), holes, { split: 1.6 }));
  };
  const boards = [[0, 1, 'boards', T.brown]];
  for (const s of [-1, 1]) {
    wall(s * 16.3, s > 0 ? -31 : -18.4, s * 16.3, s > 0 ? -18.4 : -31, 0, 4.6, boards);
    wall(s * 16.43, s > 0 ? -18.4 : -31, s * 16.43, s > 0 ? -31 : -18.4, 0, 4.6, boards);
    m.box(s * 16.28, 4.55, -31, s * 16.45, 4.7, -18.3, 'wood', { tint: T.gold });
  }
  within(m, [0, 0, -30.92], () => face(m, -16.4, 16.4, [[0, 4.6, 'boards', T.brown]], [[-0.8, 0, 0.8, 2.5]], { split: 1.6 }));
  within(m, [0, 0, -31.08, PI], () => face(m, -16.4, 16.4, [[0, 0.9, 'harlequin', '#ffffff'], [0.9, 4.6, 'boards', '#b8a08c']], [[-0.8, 0, 0.8, 2.5]], { split: 1.6 }));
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
    plaque(m, s * 7.2, S + 2.9, -18.2, 1.0, s > 0 ? 'faces' : 'swirl', { rim: 0.16, deep: 0.12 });
    P.row(Array.from({ length: 9 }, (_, i) => [s * (C + 0.31), S + 0.4 + i * 0.6, -17.94]), 0.42, { r: 0.075, c: [GLOW.gold, GLOW.warm] });
    P.row([[s * 0.6, 8.75, -18.1], [s * 16.2, 8.75, -18.1]], 0.55, { r: 0.08 });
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

  // The band's balcony is dressed, and its rope hangs from a frame of its own.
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
  for (const [x] of BIG.rings) { L(x, 8.6, 0, { c: x ? GLOW.teal : GLOW.gold, power: 1.5, reach: 6, on: 'before' }); }
  for (const s of [-1, 1]) {
    for (const x of [10.5, 21]) { L(s * x, 5.2, 21.5, { c: GLOW.warm, power: 2.6, reach: 5.2, on: 'before' }); L(s * x, 5.6, 21.5, { c: GLOW.rose, power: 0.9, reach: 5.6, on: 'after' }); }
    L(s * 21.7, 5.4, -22, { c: GLOW.warm, power: 2.6, reach: 5.2, on: 'before' });
    L(s * 21.7, 5.4, -22, { c: GLOW.rose, power: 0.9, reach: 5.4, on: 'after' });
    for (const z of [-7.8, 7.8]) { L(s * 35.4, 5.0, z, { c: GLOW.gold, power: 2.4, reach: 5, on: 'before' }); L(s * 35.4, 5.2, z, { c: GLOW.violet, power: 0.9, reach: 5.4, on: 'after' }); }
    L(s * 14.5, 16.0, 1.4, { c: GLOW.warm, power: 1.8, reach: 5 });
    L(s * 28.5, 16.0, 1.4, { c: GLOW.teal, power: 1.5, reach: 4 });
    // Up under the roof; when the show begins the house goes dim and the colour of the fire takes over.
    for (const [x, y, z, power, reach] of [[8, 24, 3, 3.2, 11], [30, 13.4, 14, 2.2, 9], [30, 13.4, -14, 2.2, 9], [12, 15.5, 20, 2.0, 9], [12, 15.5, -20, 2.0, 9]]) {
      L(s * x, y, z, { c: y > 20 ? GLOW.gold : GLOW.warm, power, reach, on: 'before' });
      L(s * x, y, z, { c: y > 20 ? GLOW.rose : GLOW.violet, power: power * 0.42, reach, on: 'after' });
    }
    L(s * 6.6, S + 4.4, -20.4, { c: GLOW.gold, power: 2.4, reach: 4.4 });
    L(s * 8.5, S + 0.6, -16.6, { c: GLOW.gold, power: 1.9, reach: 3.6 });
  }
  L(0, S + 5.4, -24.5, { c: GLOW.rose, power: 2.2, reach: 4.6 });
  // The limelight, when it is on: on the rings and on the curtain.
  L(0, 6.4, 0, { c: GLOW.white, power: 4.6, reach: 7.5, on: 'after' });
  L(-21.7, 5.6, 0, { c: GLOW.gold, power: 3.4, reach: 5.6, on: 'after' });
  L(21.7, 5.6, 0, { c: GLOW.gold, power: 3.4, reach: 5.6, on: 'after' });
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

// ---- The light, worked out for every corner of a mesh. sets: which lamps are on, before the show and after it began.
function still(m, zone, sky, lists) {
  const n = m.verts;
  const out = lists.map(() => new Uint8Array(n * 3));
  const air = new Uint8Array(n * 2);
  const [P, N] = [m.pos, m.nor];
  for (let i = 0; i < n; i++) {
    const [x, y, z, a, b, c] = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2], N[i * 3], N[i * 3 + 1], N[i * 3 + 2]];
    lists.forEach((list, k) => {
      let [r, g, l] = [0, 0, 0];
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

// ---- The audience: people of card, cut out of one sheet, in rows. They rock, and when the show is on they clap and wave.
const PEOPLE = 12;
function peopleSheet() {
  const [W, H] = [128, 192];
  const c = document.createElement('canvas');
  c.width = W * PEOPLE;
  c.height = H * 2;
  const g = c.getContext('2d');
  g.lineJoin = g.lineCap = 'round';
  const coats = ['#8f3042', '#343a68', '#46aaa6', '#5c3a5a', '#d79a40', '#2a6a76', '#cc7078', '#5d8c6a', '#946044', '#9474b8', '#2c2a44', '#d6803a'];
  const skins = ['#e8b98c', '#d9a070', '#c98a5c', '#9a6844', '#efc9a2'];
  const hats = ['derby', 'bonnet', 'wide', 'bun', 'high', 'cap'];
  for (let i = 0; i < PEOPLE; i++) for (let pose = 0; pose < 2; pose++) {
    const coat = coats[i];
    const skin = skins[(i * 3) % 5];
    const hat = hats[i % 6];
    const lady = hat === 'bonnet' || hat === 'bun';
    const small = i % 5 === 4 ? 0.8 : 1;
    const X = i * W + W / 2;
    const Y = (pose + 1) * H - 4;
    const p = (x, y) => [X + x * small, Y - y * small];
    const path = (pts) => { g.beginPath(); pts.forEach(([x, y], k) => (k ? g.lineTo(...p(x, y)) : g.moveTo(...p(x, y)))); g.closePath(); };
    const blob = (x, y, rx, ry = rx) => { g.beginPath(); g.ellipse(...p(x, y), rx * small, ry * small, 0, 0, PI * 2); };
    const body = [[-34, 0], [-36, 48], [-30, 78], [-15, 92], [15, 92], [30, 78], [36, 48], [34, 0]];
    const arms = pose ? [[[-28, 76], [-46, 104], [-40, 140]], [[28, 76], [47, 108], [38, 146]]] : [[[-28, 76], [-40, 44], [-12, 34]], [[28, 76], [40, 44], [12, 34]]];
    const headgear = () => {
      if (hat === 'derby') { blob(0, 140, 21, 17); g.fill(); path([[-30, 134], [30, 134], [30, 139], [-30, 139]]); g.fill(); }
      if (hat === 'high') { path([[-17, 136], [-19, 172], [19, 172], [17, 136]]); g.fill(); path([[-29, 134], [29, 134], [29, 140], [-29, 140]]); g.fill(); }
      if (hat === 'wide') { path([[-42, 136], [42, 136], [36, 142], [18, 143], [14, 160], [-14, 160], [-18, 143], [-36, 142]]); g.fill(); }
      if (hat === 'bonnet') { blob(0, 126, 29, 30); g.fill(); }
      if (hat === 'bun') { blob(0, 138, 23, 18); g.fill(); blob(0, 158, 11); g.fill(); }
      if (hat === 'cap') { blob(0, 138, 22, 12); g.fill(); path([[2, 132], [32, 130], [30, 137], [4, 140]]); g.fill(); }
    };
    const draw = (line) => {
      const fill = (color) => { g.fillStyle = line ?? color; };
      if (hat === 'bonnet') { fill('#efdfb6'); headgear(); if (line) g.stroke(); }
      fill(coat);
      path(body);
      g.fill();
      if (line) g.stroke();
      for (const a of arms) {
        g.beginPath();
        a.forEach(([x, y], k) => (k ? g.lineTo(...p(x, y)) : g.moveTo(...p(x, y))));
        const keep = [g.lineWidth, g.strokeStyle];
        g.lineWidth = (line ? 28 : 17) * small;
        g.strokeStyle = line ?? coat;
        g.stroke();
        [g.lineWidth, g.strokeStyle] = keep;
        fill(skin);
        blob(...a[2], line ? 14 : 9);
        g.fill();
      }
      fill(skin);
      blob(0, 118, line ? 26 : 20, line ? 29 : 23);
      g.fill();
      if (hat !== 'bonnet') { fill(['#2c2a44', '#5a3b34', '#343a68'][i % 3]); headgear(); if (line) g.stroke(); }
    };
    // The pale edge of the card, a line of ink within it, then what is painted.
    g.lineWidth = 13;
    g.strokeStyle = '#e6d3a2';
    draw('#e6d3a2');
    g.lineWidth = 5;
    g.strokeStyle = '#1a1830';
    draw('#1a1830');
    draw(null);
    g.strokeStyle = 'rgba(16,14,34,0.55)';
    g.lineWidth = 2;
    for (let y = 8; y < 86; y += 7) { g.beginPath(); g.moveTo(...p(-31 + (y > 60 ? (y - 60) * 0.5 : 0), y)); g.lineTo(...p(-12, y + 3)); g.stroke(); }
    g.fillStyle = lady ? '#efdfb6' : '#f4e8c8';
    path(lady ? [[-12, 92], [12, 92], [6, 76], [-6, 76]] : [[-8, 92], [8, 92], [0, 58]]);
    g.fill();
    g.fillStyle = '#1a1830';
    blob(-7, 120, 2.4);
    g.fill();
    blob(7, 120, 2.4);
    g.fill();
    g.beginPath();
    if (pose) g.ellipse(...p(0, 107), 5, 5, 0, 0, PI * 2);
    else g.arc(...p(0, 110), 7, 0.2, PI - 0.2);
    pose ? g.fill() : g.stroke();
    if (!lady && i % 2) { g.fillStyle = '#5a3b34'; path([[-11, 112], [0, 116], [11, 112], [0, 111]]); g.fill(); }
    g.fillStyle = '#cc7078';
    g.globalAlpha = 0.5;
    blob(-12, 113, 4);
    g.fill();
    blob(12, 113, 4);
    g.fill();
    g.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function people(seats, lists, uShow, uTime) {
  const list = [];
  for (const q of seats) {
    const [x0, z0, x1, z1] = q.rect;
    const long = x1 - x0 > z1 - z0;
    const L = long ? x1 - x0 : z1 - z0;
    const n = max(1, Math.round(L / 0.6));
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n;
      const s = luck(x0 + i * 3.1, z0 + q.y);
      list.push({ x: long ? x0 + L * u : (x0 + x1) / 2, z: long ? (z0 + z1) / 2 : z0 + L * u, y: q.y - 0.02, yaw: (q.face * PI) / 180 + PI + (s - 0.5) * 0.4, who: Math.floor(luck(z0 * 7.7 + i, x0) * PEOPLE), phase: s * 20, k: 0.94 + 0.16 * luck(i, x0 + z0) });
    }
  }
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-0.42, 0, 0, 0.42, 0, 0, 0.42, 1.26, 0, -0.42, 1.26, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  const at = new Float32Array(list.length * 4);
  const own = new Float32Array(list.length * 3);
  const lit = lists.map(() => new Float32Array(list.length * 3));
  list.forEach((q, i) => {
    at.set([q.x, q.y, q.z, q.yaw], i * 4);
    own.set([q.who, q.phase, q.k], i * 3);
    const m = { verts: 1, pos: [q.x, q.y + 0.8, q.z], nor: [-sin(q.yaw), 0.3, -cos(q.yaw)] };
    still(m, 'in', 0, lists).sets.forEach((s, k) => lit[k].set([0, 1, 2].map((c) => (s[c] / 255) ** 2 * 4), i * 3));
  });
  g.setAttribute('iAt', new THREE.InstancedBufferAttribute(at, 4));
  g.setAttribute('iOwn', new THREE.InstancedBufferAttribute(own, 3));
  g.setAttribute('iLit', new THREE.InstancedBufferAttribute(lit[0], 3));
  g.setAttribute('iLit2', new THREE.InstancedBufferAttribute(lit[1], 3));
  g.instanceCount = list.length;
  const mat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { uMap: { value: peopleSheet() }, uShow, uTime, uHaze: light.uHaze, uThick: light.uThick, uFlashAt: light.uFlashAt, uFlash: light.uFlash },
    vertexShader: `attribute vec4 iAt; attribute vec3 iOwn, iLit, iLit2; uniform float uShow, uTime; varying vec2 vT; varying vec3 vL, vW;
void main() {
  float on = uShow, t = uTime + iOwn.y, up = step(0.35, on) * step(0.25 + 0.3 * fract(iOwn.y * 3.3), 0.5 + 0.5 * sin(t * (2.4 + fract(iOwn.y) * 1.6)));
  vec3 p = position * iOwn.z; float lean = sin(t * mix(0.7, 2.6, on)) * mix(0.025, 0.07, on);
  p.x += p.y * lean; p.y += abs(sin(t * 3.1)) * 0.07 * on;
  float c = cos(iAt.w), s = sin(iAt.w); vec3 w = vec3(iAt.x + p.x * c, iAt.y + p.y, iAt.z - p.x * s);
  vT = vec2((iOwn.x + uv0(position)) / ${PEOPLE}.0, (position.y / 1.26 + (up > 0.5 ? 0.0 : 1.0)) * 0.5);
  vL = mix(iLit, iLit2, on); vW = w; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`.replace('void main()', 'float uv0(vec3 p) { return p.x / 0.84 + 0.5; }\nvoid main()'),
    fragmentShader: `uniform sampler2D uMap; uniform vec3 uHaze, uFlashAt, uFlash; uniform float uThick; varying vec2 vT; varying vec3 vL, vW;
void main() {
  vec4 q = texture2D(uMap, vT); if (q.a < 0.5) discard; float far = length(cameraPosition - vW), r = length(uFlashAt - vW);
  vec3 c = q.rgb * (vL + vec3(0.035, 0.03, 0.055) + uFlash * smoothstep(16.0, 2.0, r) / (1.0 + r * r / 12.0) * 0.6);
  c = mix(uHaze, c, exp(-uThick * uThick * far * far)); gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
  });
  const o = new THREE.Mesh(g, mat);
  o.frustumCulled = false;
  o.name = 'bigshow:people';
  return { o, n: list.length };
}

// ---- Flames of cut paper on a hoop: three tongues one before the other, wine, orange and yellow.
const FLAME = [[-0.5, 0], [-0.46, 0.22], [-0.3, 0.42], [-0.34, 0.6], [-0.12, 0.72], [-0.02, 1], [0.14, 0.76], [0.16, 0.6], [0.36, 0.5], [0.34, 0.3], [0.5, 0.16], [0.44, 0], [0.2, -0.12], [-0.2, -0.12]];
function flames(fires, uTime, uLit) {
  const pos = [];
  const layer = [];
  const tris = THREE.ShapeUtils.triangulateShape(FLAME.map(([x, y]) => new THREE.Vector2(x, y)), []);
  for (const side of [1, -1]) for (const [k, s] of [[0, 1], [1, 0.72], [2, 0.42]]) for (const f of tris) for (const i of side > 0 ? f : [f[0], f[2], f[1]]) { const [x, y] = FLAME[i]; pos.push(x * s * (k === 1 ? -1 : 1), y * s - 0.02, side * (0.012 + k * 0.03)); layer.push(k); }
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('layer', new THREE.Float32BufferAttribute(layer, 1));
  const at = [];
  const own = [];
  fires.forEach((f, k) => {
    const n = Math.round(f.r * 17);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * PI * 2;
      const [u, v] = [cos(a), sin(a)];
      const y = f.y + v * f.r;
      if (y < 0.1) continue;
      const lean = Math.atan2(-u * 0.6, v * 0.6 + 1.0);
      at.push(f.x + (f.along === 'x' ? 0 : u * f.r), y, f.z + (f.along === 'x' ? u * f.r : 0), 0.34 + 0.2 * luck(i, k) + min(0.18, f.r * 0.05));
      own.push(lean, luck(i, k + 5) * 20, k, f.along === 'x' ? 1 : 0);
    }
  });
  g.setAttribute('iAt', new THREE.InstancedBufferAttribute(new Float32Array(at), 4));
  g.setAttribute('iOwn', new THREE.InstancedBufferAttribute(new Float32Array(own), 4));
  g.instanceCount = at.length / 4;
  const mat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { uTime, uLit },
    vertexShader: `attribute float layer; attribute vec4 iAt, iOwn; uniform float uTime, uLit[8]; varying float vK, vY;
void main() {
  float lit = uLit[int(iOwn.z + 0.5)], t = uTime * 7.0 + iOwn.y + layer * 0.9; vec3 p = position; p.y *= 1.35 + 0.42 * sin(t) + 0.2 * sin(t * 1.7 + 1.0); p.x += sin(t * 0.8 + p.y * 2.6) * 0.16 * max(0.0, p.y);
  float c = cos(iOwn.x), s = sin(iOwn.x), k = iAt.w * lit; vec2 q = vec2(p.x * c - p.y * s, p.x * s + p.y * c) * k;
  vec3 w = iAt.xyz + (iOwn.w > 0.5 ? vec3(p.z, q.y, q.x) : vec3(q.x, q.y, p.z)); vK = layer; vY = p.y; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`,
    fragmentShader: `varying float vK, vY; void main() { vec3 c = vK < 0.5 ? vec3(0.95, 0.16, 0.05) : vK < 1.5 ? vec3(1.5, 0.52, 0.08) : vec3(2.1, 1.45, 0.5); c *= 1.25 - 0.4 * clamp(vY, 0.0, 1.0); gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
  });
  const o = new THREE.Mesh(g, mat);
  o.frustumCulled = false;
  o.name = 'bigshow:flames';
  return o;
}

/** The light a burning hoop throws into the air round it. */
function halo(f, k, uLit) {
  const R = f.r + 2.2;
  const g = new THREE.PlaneGeometry(R * 2, R * 2);
  if (f.along === 'x') g.rotateY(PI / 2);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uLit, uK: { value: k }, uR: { value: f.r }, uHalf: { value: R } },
    vertexShader: 'varying vec2 vU; void main() { vU = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float uLit[8], uR, uHalf; uniform int uK; varying vec2 vU; void main() { float r = length(vU) * uHalf, d = abs(r - uR), a = exp(-d * d * 1.5) * 0.34 + exp(-d * 1.4) * 0.12; a *= smoothstep(uHalf, uHalf - 1.0, r) * uLit[uK]; gl_FragColor = vec4(vec3(1.0, 0.42, 0.12) * a, 1.0); }',
  }));
  m.position.set(f.x, f.y, f.z);
  m.renderOrder = 5;
  m.name = 'bigshow:halo';
  return m;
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

/** A sign of painted letters: Virgil, AD's sign painter's alphabet (assets/letters), with a shade under it. */
function sign(text, w, h) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = Math.round((1024 * h) / w);
  const g = c.getContext('2d');
  const { polys, w: long } = letters(text, FACES.fork, { gap: 0.12 });
  const size = min(c.height * 0.72, (c.width * 0.93) / long);
  const [x0, y0] = [(c.width - long * size) / 2, (c.height - size) / 2];
  const at = (dx, dy) => lay(polys, (x, y) => [x0 + dx + x * size, y0 + dy + y * size]);
  g.lineJoin = 'round';
  const d = size * 0.07;
  g.strokeStyle = g.fillStyle = '#1a1830';
  g.lineWidth = size * 0.16;
  for (const k of [1.6, 1]) { const p = at(d * k, d * k); g.stroke(p); g.fill(p); }
  g.strokeStyle = '#8f3042';
  g.lineWidth = size * 0.1;
  const p = at(0, 0);
  g.stroke(p);
  g.fillStyle = '#ffe2a0';
  g.fill(p);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.05, fog: false });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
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
export function buildBigShow(level, real, { plans, low = false }) {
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
  // The hoops themselves, and what they stand on.
  const hoops = put(new Place('hoops'));
  for (const f of level.show.fires) {
    const m = hoops.mesh(f.id.includes('door') ? 'out' : 'in-hoops');
    const p = (a, r = f.r) => (f.along === 'x' ? [f.x, f.y + sin(a) * r, f.z + cos(a) * r] : [f.x + cos(a) * r, f.y + sin(a) * r, f.z]);
    const n = Math.round(f.r * 14);
    for (let i = 0; i < n; i++) { const [a, c] = [(i / n) * 2 * PI, ((i + 1) / n) * 2 * PI]; if (p(a)[1] > -0.1 || p(c)[1] > -0.1) m.rod(p(a), p(c), 0.055, 0.055, 6, 'metal', { tint: i % 2 ? T.gold : T.wine }); }
    if (f.hang) for (const a of [0.9, PI - 0.9]) { const [x, y, z] = p(a); m.rod([x, y, z], [x, y + 9.6, z], 0.016, 0.016, 4, 'cloth', { tint: T.cream }); }
    else if (f.y - f.r > 0.1) for (const s of [-1, 1]) { const [x, y, z] = p(s > 0 ? 0 : PI); m.rod([x, 0, z], [x, y, z], 0.06, 0.05, 6, 'wood', { tint: T.gold }); m.lathe(x, 0, z, [[0.3, 0], [0.3, 0.06], [0.08, 0.16]], 8, 'metal', { tint: T.ink }); }
  }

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
  const crowd = people(seats, near.in, uShow, uTime);
  group.add(crowd.o);
  own.push(crowd.o.geometry, crowd.o.material, crowd.o.material.uniforms.uMap.value);

  // ---- Fire.
  const fire = flames(level.show.fires, uTime, uLit);
  group.add(fire);
  own.push(fire.geometry, fire.material);
  level.show.fires.forEach((f, k) => { const h = halo(f, k, uLit); group.add(h); own.push(h.geometry, h.material); });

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
    stats: () => ({ people: crowd.n, triangles: tris, lamps: all.length, bulbs: strings.length }),
    update(g, alpha, dt, now, eye) {
      uTime.value = now;
      const show = g?.show;
      const on = !!show?.on;
      if (!on) began = null;
      else began ??= now;
      uShow.value = on ? ease(min(1, show.t / 1.6)) : 0;
      level.show.fires.forEach((f, k) => { const want = show ? (show.fires[k].lit ? 1 : 0) : f.lit ? 1 : 0; const v = uLit.value[k]; uLit.value[k] = want < v ? want : min(want, v + dt * 2.2); });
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
      const deep = hypot((eye.x - hx) / BIG.r[0], (eye.z - hz) / BIG.r[1]);
      for (const q of inside) q.o.visible = hypot(eye.x - q.at[0], eye.z - q.at[1]) < q.far;
      crowd.o.visible = eye.z < -10;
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
      if (old) old.root.visible = true;
      for (const q of own) q?.dispose?.();
      group.clear();
    },
  };
}
