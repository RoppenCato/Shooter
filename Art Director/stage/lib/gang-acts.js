// What only a wanted man does, laid over the way they all move (gang-motion.js): Crane waits for the draw and fills his gun,
// Varn throws and puts out the lamps, Hollis pulls the valve, Rook calls, draws his sabre, runs, and is out of breath, Shrike lifts
// a cask and brings his mallet down, Quill laughs, Marten fills his one-shot rifle (`load`: his `reload`) and is gone in the snow (`whirl`). The word and how far it has come are the rules' own (e.act, e.actK).
//   const a = makeActs();   a.step(dt, { act, actK, aiming }, p, { go, hurt, time })   changes the stance p, before it is stood up
//   a.hold: [{ kind, by }]  what is in his hands now       a.away: 0 to 1, his gun is in its holster
// Keys: `t` 0 to 1 is the act, above 1 the seconds after it: the arm that has thrown still swings. Hands from the chest, or from
// the ground (W). Degrees and metres as in gang-rig.js.   Virgil, AD, 2026-12-27.
import { V, Frame, clamp, smooth, lerp } from './gang-frame.js';
import { LEN, turn, handOnGun } from './gang-rig.js';
import { round } from './gang-things.js';

const mix = (a, b, w) => a.map((v, i) => lerp(v, b[i] ?? 0, w)), N = (v) => V(...v).normalize().toArray();
const H = (at, fingers, back) => ({ at, fingers: N(fingers), back: N(back) }), W = (h) => ({ ...h, world: true }), R = (g, l, f) => round('R', g, l, f), L = (g, l, f) => round('L', g, l, f);
/** The right hand as it lies on his gun. */
const G = (at, aim) => { const f = handOnGun(new Frame(V(...at), turn(aim))); return { at: f.o.toArray(), fingers: f.dir(0, 0, 1).toArray(), back: f.dir(0, 1, 0).toArray() }; };
/** Both hands on a long gun: where it is, how it points, where along it the left hand lies (metres from its grip) and how. */
const LG = (at, aim, l, fingers = [-0.70, 0.45, 0.45], back = [0.5, -0.85, 0]) => { const g = new Frame(V(...at), turn(aim)), f = handOnGun(g, 'long'), q = Frame.ways(V(), V(...fingers), V(...back)); const L = new Frame(g.at(...l), g.q.clone().multiply(q.q)); return { R: { at: f.o.toArray(), fingers: f.dir(0, 0, 1).toArray(), back: f.dir(0, 1, 0).toArray() }, L: { at: L.o.toArray(), fingers: L.dir(0, 0, 1).toArray(), back: L.dir(0, 1, 0).toArray() } }; };
export const HOLSTER = { at: [-0.222, -0.020, 0.030], aim: [0, 86, 0], on: 'hips' };
const SHEATH = G([-0.222, -0.350, 0.030], [0, 86, 0]), eOut = { eR: [-0.9, -0.3, -0.5], eL: [0.9, -0.3, -0.5] }, LOW = G([-0.300, -0.400, 0.150], [-10, 48, 0]);
const FEET = { footL: [0.13, 0.05, 14, 0, 0], footR: [-0.15, -0.05, -20, 0, 0] }, WIDE = { footL: [0.20, 0.07, 22, 0, 0], footR: [-0.22, -0.07, -28, 0, 0] }, APART = { footL: [0.27, 0.05, 26, 0, 0], footR: [-0.29, -0.07, -32, 0, 0] };

const loading = () => { // the rounds go in where they are heard: 0.5, 0.8, 1.1, 1.4 and 1.7 of 2.4 seconds; shut with a slap at 2.1
  const keys = [], base = { hips: [0.01, 0.875, -0.05, 26, 4, 0], chest: [22, 13, -3], ...FEET, eR: [-0.9, -0.7, -0.2], eL: [0.9, -0.6, -0.2] }, gun = [-0.030, -0.085, 0.335], turnG = [38, -14, 48], feed = H([0.150, -0.060, 0.330], [-0.85, 0.05, 0.25], [0.15, 0.95, 0.25]), belt = H([0.185, -0.330, 0.175], [-0.75, -0.55, 0.05], [0.35, -0.2, 0.9]);
  keys.push({ t: 0.05, ...base, head: [4, 16, 0], R: G([-0.05, 0.02, 0.36], [20, -78, 0]), L: H([0.120, 0.010, 0.330], [-0.8, 0.3, 0.2], [0.2, 0.4, 0.9]) }, { t: 0.09, ...base, chest: [22, 5, -3], head: [2, 2, 0], R: G([-0.06, 0.10, 0.36], [14, -92, 0]), L: H([0.16, 0.02, 0.30], [-0.7, 0.4, 0.3], [0.3, 0.3, 0.9]) }, { t: 0.125, ...base, chest: [22, 16, -3], head: [6, 20, 0], R: G([-0.05, -0.01, 0.35], [22, -72, 10]), L: { ...belt } });
  [0.21, 0.335, 0.46, 0.585, 0.71].forEach((t, i) => { const up = i === 1 || i === 3; keys.push({ t: t - 0.055, ...base, hips: [0.01, 0.875, -0.05, 26, 4, 0], head: up ? [-20, 4, -4] : [6, 26, 3], R: G(gun, turnG), L: belt }, { t, ...base, chest: [21, 15, -3], head: [8, 30, 4], R: G([gun[0], gun[1] - 0.012, gun[2]], turnG), L: feed }); });
  keys.push({ t: 0.80, ...base, head: [2, 20, 0], R: G([-0.05, -0.05, 0.33], [44, -20, 62]), L: H([0.300, -0.060, 0.280], [-0.7, 0.3, 0.3], [0.2, 0.5, -0.8]) }, { t: 0.872, hit: true, ...base, chest: [12, 10, -2], head: [-8, 8, 0], R: G([-0.075, -0.045, 0.350], [22, -26, 20]), L: H([0.095, -0.050, 0.340], [-0.85, 0.35, 0.3], [0.1, 0.4, -0.9]) }, { t: 1, ...base, hips: [0, 0.885, -0.02, 8, 3, 0], chest: [4, 8, 0], head: [0, 6, 0], R: G([-0.19, 0.02, 0.38], [6, -34, 0]), L: H([0.255, -0.20, 0.26], [-0.3, -0.2, 1], [0.7, 0.6, 0.3]) });
  return { in: 0.12, hold: 0, out: 0.18, keys };
};

export const ACTS = {
  /** He waits for you to draw: the gun in its leather, the hand over it. Then the draw. */
  duel: { in: 0.10, hold: 0.075, out: 0.11, gun: [0.055, 1.055], shiver: 0.004, keys: [
    { t: 0.055, hips: [0, 0.905, 0, -4, 2, 0], chest: [-6, 8, -4], head: [2, 12, 0], ...FEET, R: SHEATH, L: H([0.30, -0.34, 0.05], [0.05, -1, 0.2], [0.9, 0, 0.4]), eR: [-0.5, 0.1, -1], eL: [0.6, 0, -0.9] },
    { t: 0.13, hips: [0.02, 0.880, 0, -10, 2, -2], chest: [-10, 7, 1], head: [6, 15, 0], ...APART, R: H([-0.415, -0.215, 0.080], [0.10, -1, 0.30], [-1, -0.05, 0.25]), L: H([0.430, -0.265, 0.060], [0.16, -1, 0.16], [0.95, 0.1, 0.35]), eR: [-0.8, 0.2, -0.8], eL: [0.9, 0.1, -0.7] },
    { t: 0.55, hips: [-0.02, 0.868, 0, -12, 3, 1], chest: [-12, 9, 1], head: [9, 17, 2], ...APART, R: H([-0.405, -0.225, 0.085], [0.12, -1, 0.34], [-1, -0.05, 0.25]), L: H([0.435, -0.255, 0.065], [0.18, -1, 0.18], [0.95, 0.1, 0.35]), eR: [-0.8, 0.2, -0.8], eL: [0.9, 0.1, -0.7] },
    { t: 1, hips: [0.01, 0.852, 0, -13, 4, 0], chest: [-13, 11, 1], head: [11, 19, 1], ...APART, R: H([-0.385, -0.240, 0.085], [0.14, -1, 0.36], [-1, -0.05, 0.25]), L: H([0.440, -0.245, 0.070], [0.20, -1, 0.20], [0.95, 0.1, 0.35]), eR: [-0.8, 0.2, -0.8], eL: [0.9, 0.1, -0.7] },
    { t: 1.05, hit: true, hips: [0, 0.845, -0.02, -4, 0, 0], chest: [-4, 2, 0], head: [4, 8, 0], ...APART, R: SHEATH, L: H([0.33, -0.16, 0.16], [0.3, -0.4, 0.8], [0.8, 0.5, 0.2]), eR: [-0.7, 0.3, -0.9], eL: [0.9, 0, -0.6] },
    { t: 1.12, hips: [0, 0.865, 0, 0, 0, 0], chest: [0, 0, 0], head: [0, 4, 0], ...APART, R: G([-0.20, -0.04, 0.34], [2, 0, 0]), L: H([0.33, -0.12, 0.20], [0.3, -0.2, 0.9], [0.7, 0.6, 0.2]), eR: [-0.8, -0.4, -0.7], eL: [0.9, 0, -0.6] },
  ] },
  reload: loading(),
  /** One round at a time: the lever down, a long one out of his belt, in at the breech, the lever slapped shut. 1.7 seconds; the lever at 0.17, the round in at 0.62, shut at 0.80. */
  load: { in: 0.10, hold: 0, out: 0.16, keys: (() => { const base = { hips: [0.01, 0.870, -0.04, 20, 4, 0], chest: [14, 13, -2], ...FEET, eR: [-0.9, -0.5, -0.4], eL: [0.9, -0.5, -0.2] }, a = [-0.150, -0.215, 0.250], m = [40, -28, 16], belt = H([0.180, -0.345, 0.170], [-0.75, -0.55, 0.05], [0.35, -0.2, 0.9]); return [
    { t: 0.07, ...base, chest: [6, 9, -2], head: [0, 6, 0], ...LG([-0.135, -0.150, 0.290], [30, -18, 6], [0.040, -0.045, 0.200]) },
    { t: 0.17, hit: true, ...base, chest: [12, 18, -3], head: [2, 18, 2], ...LG([-0.150, -0.245, 0.240], [44, -36, 22], [0.040, -0.045, 0.160]) },
    { t: 0.32, ...base, head: [6, 24, 2], R: LG(a, m, [0, 0, 0]).R, L: belt },
    { t: 0.40, ...base, head: [-10, 6, 0], R: LG(a, m, [0, 0, 0]).R, L: { ...belt, at: [0.182, -0.335, 0.172] } },
    { t: 0.55, ...base, head: [10, 28, 3], ...LG(a, [40, -30, 16], [0.050, 0.075, -0.120], [-0.6, -0.5, 0.6], [0.7, 0.6, 0.2]) },
    { t: 0.62, hit: true, ...base, chest: [13, 16, -2], head: [10, 29, 3], ...LG([-0.150, -0.222, 0.246], [40, -29, 16], [0.040, 0.045, -0.050], [-0.6, -0.5, 0.6], [0.7, 0.6, 0.2]) },
    { t: 0.72, ...base, head: [2, 14, 0], ...LG([-0.150, -0.235, 0.240], [38, -24, 14], [0.060, 0.010, 0.090], [-0.7, 0.3, 0.5], [0.6, -0.6, 0]) },
    { t: 0.80, hit: true, ...base, chest: [8, 8, -2], head: [-4, 2, 0], ...LG([-0.135, -0.140, 0.290], [32, -34, 0], [0.035, -0.045, 0.235]) },
    { t: 1, ...base, hips: [0, 0.885, -0.02, 8, 3, 0], chest: [2, 8, 0], head: [0, 2, 0], ...LG([-0.130, -0.165, 0.275], [34, -24, 0], [0.035, -0.045, 0.235]) },
  ]; })() },
  /** Down, round, and the snow goes up with his arm: when it falls he is not there. */
  whirl: { in: 0.05, hold: 0.02, out: 0.12, flare: true, keys: [
    { t: 0.26, hips: [-0.03, 0.780, 0.02, -34, 8, 0], chest: [-62, 20, -4], head: [-8, 8, 0], ...WIDE, R: LG([-0.260, -0.300, 0.120], [16, 30, 0], [0, 0, 0]).R, L: H([-0.170, -0.330, 0.260], [-0.6, -0.8, 0.1], [0.2, 0.2, 1]), eR: [-0.9, 0, -0.6], eL: [0.8, 0.1, 0.5] },
    { t: 0.62, hit: true, hips: [0.02, 0.830, 0, 30, 0, 0], chest: [66, -8, 8], head: [8, -8, 0], ...APART, R: LG([-0.290, -0.260, 0.100], [30, 34, 0], [0, 0, 0]).R, L: H([0.440, 0.430, 0.060], [0.55, 0.80, -0.1], [0.4, -0.2, -0.9]), eR: [-0.9, 0, -0.6], eL: [0.9, -0.2, -0.4] },
    { t: 1, hips: [0, 0.560, -0.06, 48, 22, 0], chest: [84, 38, 6], head: [4, 20, 0], ...APART, R: LG([-0.280, -0.280, 0.080], [20, 20, 0], [0, 0, 0]).R, L: H([0.160, 0.400, 0.340], [-0.7, 0.45, 0.5], [0.3, 0.8, 0.2]), eR: [-0.9, 0, -0.6], eL: [0.9, 0.4, 0.2] },
  ] },
  /** Overarm with the left; the gun stays in his right. */
  throw: { in: 0.07, hold: 0.16, out: 0.20, thing: { kind: 'dynamite', by: 'L', from: 0.16, to: 1 }, keys: [
    { t: 0.15, hips: [0, 0.870, 0, 10, 6, 0], chest: [8, 22, 4], head: [0, 6, 0], footL: [0.14, -0.06, 26, 0, 0], footR: [-0.12, 0.10, -8, 0, 0], R: LOW, L: L([0.130, -0.320, 0.200], [0.1, 0.9, 0.3], [-0.8, 0, 0.5]), ...eOut },
    { t: 0.48, hips: [0.05, 0.870, -0.10, 34, -6, -4], chest: [50, -13, 10], head: [2, 2, 0], footL: [0.17, -0.24, 48, 0, 0], footR: [-0.09, 0.24, 2, 0.04, -14], R: G([-0.22, 0.02, 0.40], [-34, -4, 0]), L: L([0.390, 0.470, -0.130], [0.15, 0.86, -0.48], [0.2, 0.55, 0.8]), eR: [-0.8, -0.6, 0], eL: [1, 0.1, -0.6] },
    { t: 0.80, hips: [0.06, 0.850, -0.14, 38, -8, -5], chest: [56, -17, 12], head: [2, 0, 0], footL: [0.17, -0.24, 48, 0, 0], footR: [-0.09, 0.24, 2, 0.07, -20], R: G([-0.22, 0.05, 0.40], [-38, -10, 0]), L: L([0.385, 0.450, -0.225], [0.15, 0.72, -0.68], [0.2, 0.7, 0.7]), eR: [-0.8, -0.6, 0], eL: [1, 0.1, -0.6] },
    { t: 1, hit: true, hips: [-0.02, 0.860, 0.09, -14, 8, 2], chest: [-22, 18, -6], head: [0, -4, 0], footL: [0.15, -0.20, 26, 0.05, 34], footR: [-0.11, 0.27, -2, 0, 0], R: G([-0.32, -0.22, 0.06], [-20, 30, 0]), L: L([0.190, 0.470, 0.420], [-0.1, 0.75, 0.62], [-0.15, -0.4, 0.9]), eR: [-0.9, 0, -0.6], eL: [0.9, 0.5, 0] },
    { t: 1.15, hips: [-0.03, 0.830, 0.13, -28, 14, 3], chest: [-44, 36, -8], head: [-4, -6, 0], footL: [0.13, -0.10, 14, 0.08, 40], footR: [-0.11, 0.27, -2, 0, 0], R: G([-0.36, -0.26, -0.04], [-30, 40, 0]), L: H([-0.020, -0.140, 0.480], [-0.5, -0.7, 0.5], [0.3, 0.4, 0.9]), eR: [-0.9, 0.2, -0.6], eL: [0.9, 0.2, 0.2] },
    { t: 1.30, hips: [0, 0.860, 0.06, -10, 8, 0], chest: [-20, 18, -2], head: [0, 2, 0], ...FEET, R: LOW, L: H([0.180, -0.260, 0.300], [-0.3, -0.7, 0.6], [0.6, 0.4, 0.7]), ...eOut },
  ] },
  /** One sweep of his arm, and it is dark. */
  snuff: { in: 0.08, hold: 0.10, out: 0.22, keys: [
    { t: 0.32, hips: [-0.02, 0.860, -0.02, -18, 5, 0], chest: [-38, 12, -4], head: [-4, 6, 0], ...FEET, R: LOW, L: H([-0.150, 0.140, 0.300], [-0.9, 0.35, 0.1], [0.1, 0.3, 0.95]), eR: [-0.9, 0, -0.6], eL: [0.8, 0.3, 0.5] },
    { t: 0.72, hit: true, hips: [0.03, 0.840, 0.02, 20, 2, 0], chest: [36, -3, 6], head: [2, 2, 0], ...WIDE, R: LOW, L: H([0.560, 0.180, 0.150], [0.95, 0.25, 0.1], [0.1, 0.2, -0.95]), ...eOut },
    { t: 1, hips: [0.02, 0.740, -0.02, 16, 14, 0], chest: [26, 28, 6], head: [4, 14, 0], ...WIDE, R: LOW, L: H([0.560, -0.050, 0.060], [0.9, -0.2, -0.1], [0.1, 0.6, -0.8]), ...eOut },
  ] },
  /** The lever over his head: up on his toes, and down with all his weight. */
  valve: { in: 0.08, hold: 0.10, out: 0.20, keys: [
    { t: 0.34, hips: [0.03, 0.962, 0.05, -10, -4, 3], chest: [-16, -8, 8], head: [16, -34, 0], footL: [0.11, 0.02, 10, 0.045, 24], footR: [-0.13, 0.00, -16, 0.030, 18], R: LOW, L: H([0.225, 0.640, 0.190], [-0.1, 1, 0.15], [0.3, 0.1, -1]), eR: [-0.9, 0, -0.6], eL: [1, 0, 0.3] },
    { t: 0.52, hips: [0.03, 0.950, 0.05, -10, -4, 3], chest: [-16, -6, 8], head: [14, -30, 0], footL: [0.11, 0.02, 10, 0.040, 22], footR: [-0.13, 0.00, -16, 0.025, 16], R: LOW, L: H([0.225, 0.630, 0.195], [-0.35, 0.55, 0.75], [0.1, 0.8, -0.6]), eR: [-0.9, 0, -0.6], eL: [1, 0, 0.3] },
    { t: 1, hit: true, hips: [0.05, 0.690, -0.08, 14, 14, -4], chest: [22, 26, -6], head: [4, 0, 0], ...WIDE, R: LOW, L: H([0.240, 0.060, 0.360], [-0.35, 0.35, 0.85], [0.1, 0.9, -0.4]), eR: [-0.9, 0, -0.6], eL: [1, -0.4, 0] },
  ] },
  /** Three blows on a whistle, his gun in the air: to me. */
  whistle: { in: 0.10, hold: 0.06, out: 0.20, thing: { kind: 'whistle', by: 'L', from: 0.02, to: 1.05 }, keys: [
    [0.10, -10, -2], [0.22, 2, 4], [0.32, -11, -3], [0.50, 2, 4], [0.62, -13, -4], [1, -6, 0]].map(([t, h, c]) => ({ t, hips: [0, 0.905, -0.02, 6, -2, 0], chest: [8, c - 4, 0], head: [0, h, 0], ...FEET, R: G([-0.330, 0.470 - c * 0.004, 0.060], [-6, -84, 0]), L: L([0.012, 0.268, 0.180], [0, 0.10, -1], [-1, 0.35, 0.05]), eR: [-1, -0.1, 0.1], eL: [0.9, -0.5, 0.3] })) },
  /** The gun goes away, the sabre comes: across him, up, and there it stands. The free hand points at you. */
  raise: { in: 0.06, hold: 0, out: 0.12, gun: [0.12, 9], thing: { kind: 'sabre', by: 'R', from: 0.36, to: 9 }, keys: [
    { t: 0.12, hips: [0, 0.890, 0, -4, 3, 0], chest: [-8, 8, -2], head: [0, 2, 0], ...FEET, R: SHEATH, L: H([0.24, -0.26, 0.20], [-0.5, -0.4, 0.8], [0.6, 0.5, 0.3]), eR: [-0.6, 0.2, -1], eL: [0.9, -0.2, -0.6] },
    { t: 0.35, hips: [0, 0.860, 0.01, 16, 6, 0], chest: [30, 17, 0], head: [-6, 0, 0], ...FEET, R: R([0.200, -0.225, 0.150], [0.10, -0.80, -0.60], [0.8, 0.1, -0.5]), L: H([0.300, -0.300, 0.080], [-0.2, -0.9, 0.3], [0.8, 0.2, 0.5]), eR: [-0.7, -0.6, 0.6], eL: [0.9, 0, -0.6] },
    { t: 0.58, hips: [0, 0.890, 0, -6, 0, 0], chest: [-8, -4, 0], head: [2, -4, 0], ...FEET, R: R([-0.060, 0.300, 0.400], [0.45, 0.85, 0.25], [0, -0.3, 0.9]), L: H([0.300, -0.200, 0.200], [-0.1, -0.4, 0.9], [0.7, 0.6, 0.2]), eR: [-1, -0.3, 0], eL: [0.9, 0, -0.6] },
    { t: 0.80, hips: [-0.03, 0.850, -0.12, -28, -4, 3], chest: [-40, -10, 6], head: [2, 0, 0], footL: [0.10, 0.27, 4, 0, 0], footR: [-0.16, -0.25, -58, 0, 0], R: R([-0.270, 0.600, -0.020], [0.25, 0.86, -0.45], [0.2, 0.35, 0.9]), L: H([0.300, 0.150, 0.500], [0.30, 0.02, 1], [0.4, 0.9, -0.1]), eR: [-1, 0.3, -0.3], eL: [0.6, -0.8, 0] },
    { t: 1, hips: [-0.04, 0.835, -0.14, -30, -5, 3], chest: [-43, -12, 6], head: [2, 2, 0], footL: [0.10, 0.27, 4, 0.03, -10], footR: [-0.16, -0.25, -58, 0, 0], R: R([-0.275, 0.605, -0.045], [0.22, 0.82, -0.53], [0.2, 0.35, 0.9]), L: H([0.300, 0.160, 0.505], [0.30, 0.02, 1], [0.4, 0.9, -0.1]), eR: [-1, 0.3, -0.3], eL: [0.6, -0.8, 0] },
  ] },
  /** His legs run by themselves; the sabre is before him, the point at you. */
  charge: { in: 0.12, hold: 0, out: 0.12, free: true, gun: [-1, 9], thing: { kind: 'sabre', by: 'R', from: -1, to: 9 }, keys: [
    { t: 0.08, hips: [0, -0.05, 0, 0, 10, 0], chest: [22, 24, 4], head: [2, -8, 0], R: R([-0.130, 0.200, 0.470], [-0.02, 0.60, 0.80], [0.2, -0.8, 0.5]), L: H([0.400, -0.060, -0.250], [0.4, -0.3, -0.9], [0.8, 0.5, 0.1]), eR: [-0.9, -0.6, 0], eL: [0.9, 0.5, -0.3] },
    { t: 1, hips: [0, -0.06, 0, 0, 12, 0], chest: [24, 27, 4], head: [2, -8, 0], R: R([-0.130, 0.225, 0.475], [-0.02, 0.63, 0.78], [0.2, -0.8, 0.5]), L: H([0.400, -0.040, -0.260], [0.4, -0.2, -0.9], [0.8, 0.5, 0.1]), eR: [-0.9, -0.6, 0], eL: [0.9, 0.5, -0.3] },
  ] },
  /** The cut, then nothing left in him: bent over his knee, the sabre a stick to stand by. */
  spent: { in: 0.05, hold: 0.30, out: 0.16, gun: [-1, 1.27], thing: { kind: 'sabre', by: 'R', from: -1, to: 1.13 }, keys: [
    { t: 0.06, hit: true, hips: [0.02, 0.800, 0.05, 26, 12, 0], chest: [46, 26, 8], head: [10, 4, 0], footL: [0.15, 0.24, 14, 0, 0], footR: [-0.14, -0.22, -30, 0.05, 30], R: R([0.260, -0.060, 0.420], [0.90, -0.30, 0.30], [0.3, 0.2, 0.9]), L: H([0.400, 0.000, -0.140], [0.6, -0.2, -0.7], [0.6, 0.7, 0.1]), eR: [-0.5, -0.8, 0.4], eL: [0.9, 0.3, -0.4] },
    ...[[0.17, 54, 30, 0], [0.28, 45, 12, 0.012], [0.39, 55, 30, 0], [0.50, 46, 12, 0.012], [0.61, 54, 28, 0], [0.72, 44, 4, 0.014], [0.82, 48, 10, 0.006]].map(([t, c, h, y]) => ({ t, hips: [0.02, 0.775 + y, -0.13, 6, 20, 0], chest: [8, c, 2], head: [2, h, 2], footL: [0.17, 0.16, 16, 0, 0], footR: [-0.18, -0.10, -30, 0, 0], R: W(R([-0.300, 0.880 + y, 0.380], [0.03, -1, 0.06], [0.2, 0.1, 0.95])), L: W(H([0.200, 0.610, 0.150], [-0.05, -0.75, 0.65], [0.35, 0.6, 0.7])), eR: [-0.9, 0.2, -0.3], eL: [0.9, 0.3, -0.2] })),
    { t: 0.95, hips: [0, 0.860, -0.05, 4, 8, 0], chest: [6, 18, 0], head: [0, 2, 0], ...FEET, R: R([-0.280, -0.200, 0.330], [0.10, -0.70, 0.70], [0.2, 0.5, 0.7]), L: H([0.290, -0.250, 0.160], [-0.2, -0.6, 0.7], [0.7, 0.5, 0.4]), eR: [-0.9, 0, -0.6], eL: [0.9, 0, -0.6] },
    { t: 1.12, hips: [0, 0.865, 0.01, 14, 6, 0], chest: [28, 16, 0], head: [-6, 2, 0], ...FEET, R: R([0.200, -0.225, 0.150], [0.10, -0.80, -0.60], [0.8, 0.1, -0.5]), L: H([0.300, -0.300, 0.080], [-0.2, -0.9, 0.3], [0.8, 0.2, 0.5]), eR: [-0.7, -0.6, 0.6], eL: [0.9, 0, -0.6] },
    { t: 1.27, hips: [0, 0.890, 0, -4, 3, 0], chest: [-8, 8, -2], head: [0, 2, 0], ...FEET, R: SHEATH, L: H([0.24, -0.26, 0.20], [-0.5, -0.4, 0.8], [0.6, 0.5, 0.3]), eR: [-0.6, 0.2, -1], eL: [0.9, -0.2, -0.6] },
  ] },
  /** A full cask: down for it with his knees, up to his chest, over his head, and gone. */
  lift: { in: 0.06, hold: 0.24, out: 0.16, gun: [0.10, 1.26], knees: 0.55, thing: { kind: 'cask', by: 'both', from: 0.17, to: 1 }, keys: (() => { const two = (x, y, z, f, w) => { const a = [H([-x, y, z], [-f[0], f[1], f[2]], [-1, 0.1, 0]), H([x, y, z], f, [1, 0.1, 0])]; return { R: w ? W(a[0]) : a[0], L: w ? W(a[1]) : a[1], ...eOut }; }; return [
    { t: 0.10, hips: [0, 0.780, -0.10, 0, 14, 0], chest: [-4, 26, 0], head: [0, 0, 0], ...WIDE, R: SHEATH, L: H([0.26, -0.24, 0.26], [0, -0.6, 0.7], [0.9, 0.3, 0.2]), ...eOut },
    { t: 0.19, hips: [0, 0.530, -0.20, 0, 24, 0], chest: [0, 54, 0], head: [0, 12, 0], ...WIDE, ...two(0.335, 0.400, 0.340, [0, -0.45, 0.9], true) },
    { t: 0.42, hips: [0, 0.830, -0.05, 0, -4, 0], chest: [0, -12, 0], head: [0, -2, 0], ...WIDE, ...two(0.335, -0.080, 0.300, [0, 0.2, 1]) },
    { t: 0.66, hips: [0, 0.870, -0.02, 0, -2, 0], chest: [0, -10, 0], head: [0, 0, 0], ...WIDE, ...two(0.335, 0.480, 0.110, [0, 0.95, 0.3]), eR: [-1, 0, 0.3], eL: [1, 0, 0.3] },
    { t: 0.85, hips: [0, 0.830, -0.09, 0, -8, 0], chest: [0, -20, 0], head: [0, 0, 0], ...WIDE, ...two(0.335, 0.470, -0.060, [0, 0.95, 0.1]), eR: [-1, 0, 0.3], eL: [1, 0, 0.3] },
    { t: 1, hit: true, hips: [0, 0.860, 0.10, 0, 6, 0], chest: [0, 18, 0], head: [0, -4, 0], footL: [0.17, 0.22, 14, 0, 0], footR: [-0.18, -0.14, -20, 0.05, 30], ...two(0.300, 0.440, 0.340, [0, 0.6, 0.8]), eR: [-1, 0, 0.2], eL: [1, 0, 0.2] },
    { t: 1.12, hips: [0, 0.810, 0.13, 0, 14, 0], chest: [0, 40, 0], head: [0, -2, 0], footL: [0.17, 0.22, 14, 0, 0], footR: [-0.18, -0.14, -20, 0.07, 36], ...two(0.250, 0.060, 0.480, [0, -0.2, 1]) },
    { t: 1.26, hips: [0, 0.860, 0.03, -4, 6, 0], chest: [-6, 14, 0], head: [0, 2, 0], ...WIDE, R: SHEATH, L: H([0.26, -0.24, 0.26], [0, -0.6, 0.7], [0.9, 0.3, 0.2]), ...eOut },
  ]; })() },
  /** The mallet off his hip, over his head in both hands, and into the boards. */
  slam: { in: 0.05, hold: 0.50, out: 0.18, gun: [0.12, 1.58], knees: 0.4, thing: { kind: 'mallet', by: 'R', from: 0.30, to: 1.42 }, keys: (() => { const two = (g, l, f) => ({ R: R(g, l, f), L: L([g[0] - l[0] * 0.115, g[1] - l[1] * 0.115, g[2] - l[2] * 0.115], l, f) }), world = (g, l, f) => { const a = two(g, l, f); return { R: W(a.R), L: W(a.L) }; }, hip = R([0.245, -0.420, 0.080], [0.12, 1, 0.16], [0.9, 0, 0.1]); return [
    { t: 0.12, hips: [0, 0.880, 0, -4, 3, 0], chest: [-8, 8, -2], head: [0, 2, 0], ...FEET, R: SHEATH, L: H([0.24, -0.26, 0.20], [-0.5, -0.4, 0.8], [0.6, 0.5, 0.3]), ...eOut },
    { t: 0.30, hips: [0, 0.840, 0, 18, 8, 0], chest: [34, 24, 6], head: [-8, 2, 0], ...FEET, R: hip, L: H([0.340, -0.220, 0.060], [-0.2, -0.9, 0.2], [0.9, 0.2, 0.3]), eR: [-0.6, -0.8, 0.4], eL: [0.9, 0, -0.6] },
    { t: 0.62, hips: [0, 0.900, -0.05, -6, -5, 0], chest: [-10, -14, 0], head: [2, -2, 0], ...WIDE, ...two([-0.020, 0.560, 0.120], [0, 0.66, -0.75], [0, 0.7, 0.7]), eR: [-1, 0.2, 0.3], eL: [1, 0.2, 0.3] },
    { t: 0.84, hips: [0, 0.915, -0.07, -6, -8, 0], chest: [-10, -21, 0], head: [2, 2, 0], ...WIDE, ...two([-0.010, 0.560, 0.060], [0, 0.30, -0.95], [0, 0.95, 0.3]), eR: [-1, 0.2, 0.3], eL: [1, 0.2, 0.3] },
    { t: 1, hit: true, hips: [0, 0.590, -0.06, 0, 30, 0], chest: [0, 66, 0], head: [0, 12, 0], ...WIDE, ...world([0, 0.285, 0.640], [0, -0.42, 0.91], [0, -0.9, -0.4]), ...eOut },
    { t: 1.05, hips: [0, 0.605, -0.06, 0, 28, 0], chest: [0, 61, 0], head: [0, 8, 0], ...WIDE, ...world([0, 0.340, 0.630], [0, -0.32, 0.95], [0, -0.95, -0.3]), ...eOut },
    { t: 1.20, hips: [0, 0.595, -0.06, 0, 29, 0], chest: [0, 63, 0], head: [0, -2, 0], ...WIDE, ...world([0, 0.290, 0.640], [0, -0.41, 0.91], [0, -0.9, -0.4]), ...eOut },
    { t: 1.42, hips: [0, 0.840, 0, 18, 8, 0], chest: [34, 24, 6], head: [-8, 2, 0], ...FEET, R: hip, L: H([0.340, -0.220, 0.060], [-0.2, -0.9, 0.2], [0.9, 0.2, 0.3]), eR: [-0.6, -0.8, 0.4], eL: [0.9, 0, -0.6] },
    { t: 1.57, hips: [0, 0.880, 0, -4, 3, 0], chest: [-8, 8, -2], head: [0, 2, 0], ...FEET, R: SHEATH, L: H([0.24, -0.26, 0.20], [-0.5, -0.4, 0.8], [0.6, 0.5, 0.3]), ...eOut },
  ]; })() },
  /** From the belly, his head thrown back; and then the finger: you. */
  laugh: { in: 0.08, hold: 0.05, out: 0.16, keys: [[0.16, 0], [0.26, 1], [0.35, 0], [0.45, 1], [0.54, 0], [0.63, 1]].map(([t, d]) => ({ t, hips: [0, 0.905 - 0.035 * d, 0.06, -6, -8 + 4 * d, 2], chest: [-8, -23 + 13 * d, 4 - 5 * d], head: [4, -42 + 14 * d, 8 - 12 * d], ...WIDE, R: G([-0.440, 0.120 - 0.03 * d, 0.120], [-50, -46, 0]), L: H([0.150, -0.160 - 0.03 * d, 0.225], [-0.95, -0.15, 0.1], [0.05, 0.2, 1]), eR: [-0.9, -0.5, -0.4], eL: [0.9, -0.3, -0.3] })).concat([{ t: 0.80, hips: [0.02, 0.840, 0, 14, 10, 0], chest: [24, 27, 4], head: [0, 2, -10], ...WIDE, R: G([-0.42, -0.10, 0.10], [-40, 10, 0]), L: H([0.250, 0.050, 0.200], [-0.2, 0.6, 0.6], [0.4, 0.7, -0.6]), eR: [-0.9, 0, -0.5], eL: [0.9, -0.4, -0.3] }, { t: 1, hit: true, hips: [0, 0.850, 0.05, -10, 8, 0], chest: [-24, 20, 0], head: [0, -4, 12], ...WIDE, R: G([-0.40, -0.16, 0.04], [-40, 20, 0]), L: H([0.170, 0.120, 0.520], [0, 0.02, 1], [0.3, 1, 0]), eR: [-0.9, 0, -0.5], eL: [0.7, -0.8, 0] }]) },
};

// hands that are told from the ground: read once into the chest they hang from
for (const A of Object.values(ACTS)) for (const k of A.keys) for (const n of ['R', 'L']) if (k[n].world) {
  const up = (LEN.chestY - LEN.hipY) / 2, hips = new Frame(V(...k.hips.slice(0, 3)), turn(k.hips.slice(3))), q = turn(k.chest), o = hips.at(0, up, 0).add(V(0, up, 0).applyQuaternion(q)), i = q.clone().invert(), way = (v) => V(...v).applyQuaternion(i).toArray();
  k[n] = { at: V(...k[n].at).sub(o).applyQuaternion(i).toArray(), fingers: way(k[n].fingers), back: way(k[n].back) };
}
const BODY = ['hips', 'chest', 'head', 'footL', 'footR', 'eR', 'eL'];
/** The act at a moment: the keys joined so that he keeps his speed through each; into a key marked `hit` he comes at full speed. */
export function readAct(A, t) {
  const K = A.keys, n = K.length; if (t <= K[0].t) return K[0]; if (t >= K[n - 1].t) return K[n - 1]; let i = 0; while (K[i + 1].t < t) i++;
  const len = (x) => (x.t > 1 ? 1 + (x.t - 1) * 1.4 : x.t), a = K[i], b = K[i + 1], p = K[i - 1] ?? a, q = K[i + 2] ?? b, h = len(b) - len(a), u = (len({ t }) - len(a)) / h, u2 = u * u, u3 = u2 * u, c0 = 2 * u3 - 3 * u2 + 1, c1 = 3 * u2 - 2 * u3, c2 = u3 - 2 * u2 + u, c3 = u3 - u2;
  const lim = (m, d) => (d === 0 ? 0 : clamp(m / d, 0, 2.6) * d), one = (x, y, z, w) => { const d = y - x, ma = a.hit ? d * 1.2 : p === a ? 0 : lim(((y - w) / (len(b) - len(p))) * h, d), mb = b.hit ? d * 2.4 : q === b ? 0 : lim(((z - x) / (len(q) - len(a))) * h, d); return c0 * x + c1 * y + c2 * ma + c3 * mb; };
  const row = (g) => { const x = g(a), y = g(b), z = g(q), w = g(p); return x && y ? x.map((v, j) => one(v, y[j] ?? 0, (z ?? y)[j] ?? 0, (w ?? x)[j] ?? 0)) : y ?? x; }, out = {}, e = b.hit ? u2 * (1.6 - 0.6 * u) : smooth(u);
  for (const k of BODY) { const r = row((s) => s[k]); if (r) out[k] = r; } for (const k of ['R', 'L']) out[k] = { at: row((s) => s[k].at), fingers: mix(a[k].fingers, b[k].fingers, e), back: mix(a[k].back, b[k].back, e) }; return out;
}

/** grip: 'pistol', or 'long' for a man whose gun takes both hands. */
export function makeActs(grip = 'pistol') {
  let stack = [], name = null, before = 0, away = 0, hold = [];
  return {
    get hold() { return hold; }, get away() { return away; }, get on() { return stack.length > 0; },
    step(dt, s, p, { go = 0, hurt = null, time = 0 } = {}) {
      const act = s.act === 'reload' && grip === 'long' ? 'load' : ACTS[s.act] ? s.act : null, k = s.actK ?? 0, top = stack[stack.length - 1];
      if (act && (act !== name || k < before - 0.3)) { if (top) top.live = false; stack.push({ A: ACTS[act], u: k, w: 0, age: 0, live: true, after: 0 }); } else if (!act && name && top?.live) { top.live = false; top.cut = before < 0.9; }
      name = act; before = k;
      const last = stack[stack.length - 1];
      for (const o of stack) { o.age += dt; if (o.live) o.u = Math.max(o.u, k); else { o.after += dt; if (!o.cut) o.u = 1 + o.after; } o.w = o.live || o !== last ? smooth(o.age, 0, o.A.in) : o.cut ? 1 - smooth(o.after, 0, 0.14) : 1 - smooth(o.after, o.A.hold, o.A.hold + o.A.out); }
      if (last?.live && last.w >= 1) stack = [last]; if (last && !last.live && last.w <= 0) stack = [];
      const now = stack[stack.length - 1], u = now?.u ?? 0, g = now?.A.gun, T = now?.A.thing, sleeps = now && !now.live && now.cut;
      const to = now && !sleeps && g && u >= g[0] && u < g[1] ? 1 : 0; away = clamp(away + Math.sign(to - away) * dt * 22); hold = now && !sleeps && T && u >= T.from && u < T.to ? [T] : [];
      for (const o of stack) {
        const q = readAct(o.A, o.u), w = o.w, legs = w * (1 - go); if (w <= 0) continue;
        if (o.A.free) { p.hips = p.hips.map((v, i) => v + q.hips[i] * w); p.chest = p.chest.map((v, i) => lerp(v, i === 1 ? q.chest[1] : q.chest[i] + v * 0.5, w)); } else { p.hips = mix(p.hips, q.hips, legs); p.footL = mix(p.footL, q.footL, legs); p.footR = mix(p.footR, q.footR, legs); p.chest = mix(p.chest, q.chest, w); if (o.A.knees) { p.kneeL = mix(p.kneeL, [o.A.knees, 0, 1], legs); p.kneeR = mix(p.kneeR, [-o.A.knees, 0, 1], legs); } }
        p.head = mix(p.head, q.head, w); if (q.eR) p.elbowR = mix(p.elbowR, q.eR, w); if (q.eL) p.elbowL = mix(p.elbowL, q.eL, w);
        const live = o.A.shiver ? o.A.shiver * (Math.sin(time * 23) + Math.sin(time * 31.7)) : 0; p.handR = [...(p.handR ?? []), [w, { ...q.R, at: [q.R.at[0], q.R.at[1] + live, q.R.at[2] + live * 0.6], on: 'chest' }]]; p.handL = [...p.handL, [w, { ...q.L, on: 'chest' }]];
        if (hurt && hurt.w > 0.01) { p.chest = [p.chest[0] + hurt.yaw * 0.8 * w, p.chest[1] + hurt.pitch * 0.7 * w, p.chest[2] + hurt.roll * w]; p.head = [p.head[0], p.head[1] + hurt.pitch * 0.5 * w, p.head[2] + hurt.roll * w]; }
      }
      p.flare = stack.reduce((m, o) => (o.A.flare ? Math.max(m, o.w * smooth(o.u, -0.3, 0.5)) : m), 0); p.away = away > 0 ? [smooth(away), HOLSTER] : null; return p;
    },
  };
}
