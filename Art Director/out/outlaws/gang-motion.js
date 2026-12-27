// How the outlaws move. Not clips: each frame his stance is worked out from what he is doing, so a boot that is on the
// ground stays where it stands at any speed and in any direction, the gun points where he aims, and no two men move in step.
//   const m = makeMotion({ gun, seed });  const p = m.step(dt, s);   p is a stance for standing() in gang-rig.js
//   s: { fwd, side     how fast he goes, metres a second, towards his front and to his left
//        ready, aiming  in a fight; the gun raised at the player
//        pitch          how far up or down he aims, degrees, up positive
//        near, fear     only a man with no gun (gun: null): somebody stands before him; it is loud
//        look           where he looks when he is wary: degrees to his left, or null
//        down, downLen  off his feet: seconds he still lies, and how long in all (gang-down.js; m.trip says which way he goes)
//        act, actK      what only a wanted man does, and how far it has come, 0 to 1 (gang-acts.js) }
//   m.fire()   m.hurt({ side, head })   m.die({ how, side })   m.dead: seconds since;  FALLS: the ways to go down
// Angles in degrees, metres, seconds; he faces +z, his left is +x.   Virgil, AD, 2026-12-24.
import { DEG, TAU, clamp, smooth, lerp } from './gang-frame.js';
import { random } from './gang-dress.js';
import { makeActs } from './gang-acts.js';
import { makeDown, GOES, STAYS } from './gang-down.js';

const add = (a, b, w = 1) => a.map((v, i) => v + (b[i] ?? 0) * w), mix = (a, b, w) => a.map((v, i) => lerp(v, b[i] ?? 0, w));
const LEFT_DOWN = { at: [0.285, -0.40, 0.03], fingers: [-0.10, -1, 0.20], back: [0.75, 0, 0.6], on: 'chest' };

// ---- how each gun is held: low (nothing is wrong), ready (a fight), aim (the warning: he stands and the gun is on you)
const HOLD = {
  'six-shooter': {
    grip: 'pistol',
    low: { gun: { at: [-0.285, -0.50, 0.10], aim: [-6, 66, 0], on: 'chest' }, left: LEFT_DOWN, elbowR: [-0.55, -0.2, -0.9], elbowL: [0.5, -0.2, -0.9] },
    ready: { gun: { at: [-0.235, -0.02, 0.33], aim: [6, -48, 0], on: 'chest' }, left: { at: [0.255, -0.27, 0.24], fingers: [-0.35, -0.35, 1], back: [0.7, 0.6, 0.3], on: 'chest' }, elbowR: [-0.8, -1, -0.3], elbowL: [0.8, -0.6, -0.7] },
    aims: [
      { gun: { at: [-0.085, 1.475, 0.60], aim: [0, 0, 0] }, left: { at: [0.27, -0.33, -0.05], fingers: [0.05, -1, 0.15], back: [0.8, 0, -0.5], on: 'chest' }, elbowR: [-0.7, -0.9, 0], elbowL: [0.7, 0, -0.8], chest: [34, 1, -3], hips: [22, 0], feet: [[0.10, -0.17, 40], [-0.07, 0.20, 2]], drop: 0.02 }, // side on, the arm out straight
      { gun: { at: [-0.20, 1.40, 0.44], aim: [2, 0, -4] }, left: { at: [0.235, 0.04, 0.02], fingers: [-0.55, -0.25, -0.55], back: [0.55, 0, 0.8], on: 'hips' }, elbowR: [-1, -0.75, 0], elbowL: [1, 0.05, -0.35], chest: [-6, 4, -4], hips: [-10, 0], feet: [[0.13, 0.08, 18], [-0.19, -0.05, -32]], drop: 0.02 }, // square on, his left hand on the belt
      { gun: { at: [-0.16, 1.17, 0.40], aim: [0, 0, 0] }, left: { at: [0.33, -0.16, 0.22], fingers: [0.2, -0.3, 1], back: [0.5, 0.8, 0], on: 'chest' }, elbowR: [-0.7, -0.7, -0.6], elbowL: [0.9, -0.5, -0.4], chest: [8, 10, -2], hips: [6, 4], feet: [[0.17, 0.17, 12], [-0.17, -0.17, -30]], drop: 0.06 }, // low, bent over the gun
    ],
    kick: { aim: -48, back: 0.12, up: 0.075, chest: -8, twist: -9, len: 8 },
  },
  rifle: {
    grip: 'long',
    low: { gun: { at: [-0.155, -0.33, 0.20], aim: [48, 34, 0], on: 'chest' }, left: { at: [0.030, -0.040, 0.235], fingers: [-0.75, 0.35, 0.45], back: [0.45, -0.85, 0], on: 'gun' }, elbowR: [-0.6, -0.4, -0.9], elbowL: [0.7, -0.7, -0.4] },
    ready: { gun: { at: [-0.13, -0.17, 0.27], aim: [34, -24, 0], on: 'chest' }, left: { at: [0.035, -0.045, 0.235], fingers: [-0.70, 0.45, 0.45], back: [0.5, -0.85, 0], on: 'gun' }, elbowR: [-0.8, -0.8, -0.5], elbowL: [0.6, -0.9, -0.2] },
    aims: [{ gun: { at: [-0.120, 1.495, 0.44], aim: [0, 0, 0] }, left: { at: [0.030, -0.050, 0.235], fingers: [-0.55, 0.55, 0.60], back: [0.5, -0.85, 0], on: 'gun' }, elbowR: [-1, -0.55, -0.2], elbowL: [0.35, -1, 0.1], chest: [-34, 6, 2], hips: [-26, 2], head: [0, 5, 13], feet: [[0.10, 0.20, 8], [-0.13, -0.19, -46]], drop: 0.035 }],
    kick: { aim: -13, back: 0.075, up: 0.02, chest: -10, twist: -6, len: 7 },
  },
  'sawn-off': {
    grip: 'long',
    low: { gun: { at: [-0.225, -0.36, 0.20], aim: [18, 42, 0], on: 'chest' }, left: { at: [0.035, -0.045, 0.125], fingers: [-0.75, 0.35, 0.45], back: [0.45, -0.85, 0], on: 'gun' }, elbowR: [-0.6, -0.3, -0.9], elbowL: [0.8, -0.6, -0.3] },
    ready: { gun: { at: [-0.18, -0.20, 0.30], aim: [16, -20, 0], on: 'chest' }, left: { at: [0.035, -0.045, 0.125], fingers: [-0.7, 0.45, 0.5], back: [0.5, -0.85, 0], on: 'gun' }, elbowR: [-0.9, -0.5, -0.7], elbowL: [0.9, -0.7, -0.1] },
    aims: [{ gun: { at: [-0.145, 1.20, 0.36], aim: [0, 0, 0] }, left: { at: [0.035, -0.045, 0.125], fingers: [-0.7, 0.45, 0.5], back: [0.5, -0.85, 0], on: 'gun' }, elbowR: [-1, -0.2, -0.7], elbowL: [1, -0.5, 0], chest: [-12, 9, 0], hips: [-10, 3], feet: [[0.17, 0.19, 10], [-0.18, -0.18, -36]], drop: 0.055 }],
    kick: { aim: -36, back: 0.13, up: 0.07, chest: -12, twist: -8, len: 7 },
  },
};

HOLD.sharps = HOLD.rifle; // Abel Marten's, longer, held the same

// ---- a man with no gun: how his hands rest, one way each man; open and up when somebody armed stands before him; over his
// head when it is loud. All from the chest.
const pair = (at, fingers, back, elbow) => ({ L: { at, fingers, back, on: 'chest' }, R: { at: [-at[0], at[1], at[2]], fingers: [-fingers[0], fingers[1], fingers[2]], back: [-back[0], back[1], back[2]], on: 'chest' }, eL: elbow, eR: [-elbow[0], elbow[1], elbow[2]] });
const EMPTY = {
  rest: [
    pair([0.27, -0.42, 0.05], [-0.06, -1, 0.18], [0.85, 0, 0.5], [0.5, -0.2, -0.9]),
    { L: { at: [-0.115, -0.115, 0.175], fingers: [-1, 0.12, -0.05], back: [0, 0.2, 1], on: 'chest' }, R: { at: [0.105, -0.075, 0.205], fingers: [1, 0.10, -0.15], back: [0, 0.2, 1], on: 'chest' }, eL: [0.8, -0.7, 0], eR: [-0.8, -0.7, 0] }, // folded
    pair([0.115, -0.375, 0.185], [-0.45, -0.85, 0.05], [0.25, 0.1, 1], [0.9, -0.3, -0.4]), // thumbs in the waist
    pair([0.13, -0.35, -0.13], [-0.8, -0.5, 0], [0.1, 0.1, -1], [0.9, -0.2, -0.6]), // behind his back
  ],
  open: pair([0.29, 0.04, 0.27], [0.16, 1, 0.10], [0.05, 0.1, -1], [0.7, -0.9, -0.1]),
  duck: pair([0.10, 0.36, 0.05], [-0.75, 0.45, -0.45], [0.35, 0.8, 0.45], [0.9, 0.1, 0.5]),
};

// ---- going down. Each line: the second; hips x y z yaw pitch roll; chest; head; the feet x z yaw up pitch; the hands from the chest.
// They are read as one smooth motion. `spin` turns the whole man; `drop` is when the gun leaves his hand.
const H = (at, fingers = [0, -1, 0.2], back = [1, 0, 0.3]) => ({ at, fingers, back, on: 'chest' });
const flat = (s, x, y, z) => H([s * x, y, z], [s * 0.7, 0.25, 0.1], [0, -0.2, 1]);
export const FALLS = {
  // struck in the chest: thrown off his feet and onto his back, the boots last
  back: { drop: 0.16, down: 0.45, air: 0.26, keys: [ // air: from here he falls freely when he goes over an edge
    { t: 0.10, hips: [0, 0.89, -0.10, 0, -14, 0], chest: [4, -34, 3], head: [0, 12, 0], footL: [0.12, 0.04, 14, 0, 0], footR: [-0.14, 0.10, -20, 0.05, -14], R: H([-0.34, 0.16, 0.34], [-0.2, 0.5, 1], [-0.6, 0.7, 0]), L: H([0.36, 0.10, 0.36], [0.2, 0.4, 1], [0.6, 0.7, 0]) },
    { t: 0.26, hips: [0, 0.60, -0.36, 2, -48, 2], chest: [6, -62, 4], head: [2, -30, 0], footL: [0.13, 0.12, 16, 0.05, -28], footR: [-0.17, 0.34, -24, 0.24, -40], R: H([-0.42, 0.30, 0.26], [-0.4, 0.8, 0.5], [-0.6, 0.5, 0.5]), L: H([0.44, 0.24, 0.26], [0.4, 0.8, 0.5], [0.6, 0.5, 0.5]) },
    { t: 0.45, hips: [0.01, 0.15, -0.56, 3, -86, 0], chest: [7, -92, 0], head: [6, -84, 4], footL: [0.17, 0.27, 24, 0.24, -52], footR: [-0.21, 0.34, -30, 0.42, -66], R: flat(-1, 0.44, 0.34, -0.02), L: flat(1, 0.50, 0.20, -0.02) },
    { t: 0.60, hips: [0.01, 0.17, -0.58, 3, -84, 0], chest: [8, -83, 2], head: [12, -70, 8], footL: [0.19, 0.32, 30, 0.10, -66], footR: [-0.24, 0.22, -36, 0.16, -40], R: flat(-1, 0.47, 0.32, 0.03), L: flat(1, 0.52, 0.16, 0.03) },
    { t: 0.85, hips: [0.01, 0.12, -0.59, 4, -89, 0], chest: [8, -90, 0], head: [30, -86, 12], footL: [0.21, 0.345, 48, 0.03, -78], footR: [-0.28, 0.10, -40, 0, 0], R: flat(-1, 0.47, 0.32, -0.07), L: flat(1, 0.52, 0.14, -0.07) },
  ] },
  // over the edge of a roof: one step out, folded over the shot, then nothing under him; he lands flat on his face. Between
  // `air` and `down` the time is stretched to the height he falls
  over: { drop: 0.24, down: 0.80, air: 0.44, keys: [
    { t: 0.12, hips: [0, 0.88, -0.07, 0, 6, 0], chest: [-4, 20, -3], head: [0, -14, 0], footL: [0.11, 0.05, 10, 0.04, 0], footR: [-0.12, -0.05, -12, 0, 0], R: H([-0.14, -0.22, 0.26], [0.6, -0.2, 0.2], [0, 0.2, 1]), L: H([0.12, -0.20, 0.26], [-0.6, -0.1, 0.2], [0, 0.2, 1]) },
    { t: 0.28, hips: [0, 0.80, 0.14, 2, 24, 3], chest: [-4, 46, -4], head: [0, 40, 0], footL: [0.11, 0.30, 8, 0, 0], footR: [-0.12, -0.10, -12, 0.06, 42], R: H([-0.24, -0.10, 0.34], [0.1, 0.2, 0.9], [-0.4, 0.6, 0.3]), L: H([0.22, -0.16, 0.30], [-0.4, 0, 0.6], [0.2, 0.4, 0.8]) },
    { t: 0.44, hips: [0, 0.67, 0.50, 2, 52, 3], chest: [-6, 68, -4], head: [0, 44, 0], footL: [0.12, 0.22, 8, 0.07, 48], footR: [-0.13, -0.10, -12, 0.24, 84], R: H([-0.42, 0.26, 0.32], [-0.4, 0.8, 0.5], [-0.6, 0.5, -0.4]), L: H([0.44, 0.10, 0.36], [0.5, 0.5, 0.7], [0.6, 0.5, -0.3]) },
    { t: 0.62, hips: [0, 0.60, 0.62, 3, 78, 5], chest: [-8, 70, -7], head: [4, 34, 0], footL: [0.17, -0.14, 10, 0.66, 118], footR: [-0.19, 0.02, -14, 0.92, 96], R: H([-0.50, 0.36, 0.06], [-0.8, 0.6, 0], [0, 0.3, -1]), L: H([0.48, 0.32, 0.20], [0.7, 0.7, 0.2], [0, 0.3, -1]) },
    { t: 0.80, hips: [0, 0.17, 0.62, 5, 85, 3], chest: [-8, 93, -2], head: [30, 78, 6], footL: [0.16, -0.22, 16, 0.30, 118], footR: [-0.19, -0.20, -18, 0.40, 112], R: H([-0.42, 0.34, 0.06], [-0.1, 1, 0.1], [0, 0.1, -1]), L: H([0.44, 0.20, 0.06], [0.4, 0.8, 0.1], [0, 0.1, -1]) },
    { t: 0.92, hips: [0.01, 0.20, 0.63, 6, 82, 2], chest: [-8, 85, -1], head: [44, 70, 8], footL: [0.17, -0.22, 18, 0.16, 140], footR: [-0.20, -0.23, -20, 0.18, 142], R: H([-0.42, 0.35, 0.08], [-0.1, 1, 0.1], [0, 0.1, -1]), L: H([0.44, 0.21, 0.08], [0.4, 0.8, 0.1], [0, 0.1, -1]) },
    { t: 1.12, hips: [0.02, 0.13, 0.64, 6, 88, 1], chest: [-8, 91, 0], head: [58, 82, 8], footL: [0.18, -0.24, 22, 0.13, 160], footR: [-0.21, -0.23, -24, 0.13, 160], R: H([-0.42, 0.35, 0.05], [-0.1, 1, 0.1], [0, 0.1, -1]), L: H([0.44, 0.21, 0.05], [0.4, 0.8, 0.1], [0, 0.1, -1]) },
  ] },
  // struck low: folds over the shot, onto his knees, onto his face
  front: { drop: 0.30, down: 0.55, keys: [
    { t: 0.10, hips: [0, 0.86, -0.10, 0, 16, 0], chest: [-4, 40, -3], head: [0, 34, 0], footL: [0.11, 0.04, 10, 0, 0], footR: [-0.12, -0.04, -12, 0, 0], R: H([-0.12, -0.26, 0.24], [0.6, -0.3, 0.2], [0, 0.2, 1]), L: H([0.10, -0.26, 0.24], [-0.6, -0.2, 0.2], [0, 0.2, 1]) },
    { t: 0.28, hips: [0.02, 0.56, -0.04, 2, 12, 3], chest: [-6, 48, -4], head: [4, 50, 0], footL: [0.12, -0.20, 12, 0.05, 40], footR: [-0.13, -0.28, -14, 0.06, 56], R: H([-0.20, -0.28, 0.26], [0.4, -0.7, 0.3], [-0.2, 0.2, 1]), L: H([0.10, -0.26, 0.22], [-0.6, -0.2, 0.2], [0, 0.2, 1]) },
    { t: 0.42, hips: [0.02, 0.40, 0.10, 4, 44, 4], chest: [-8, 74, -4], head: [10, 58, 0], footL: [0.13, -0.40, 14, 0.10, 92], footR: [-0.15, -0.44, -16, 0.10, 98], R: H([-0.34, 0.06, 0.26], [-0.2, 0.6, 0.6], [-0.5, 0.3, -0.8]), L: H([0.24, -0.18, 0.22], [-0.2, 0.1, 0.8], [0.5, 0, 0.6]) },
    { t: 0.55, hips: [0.02, 0.17, 0.34, 6, 84, 3], chest: [-8, 93, -2], head: [36, 78, 6], footL: [0.15, -0.50, 16, 0.17, 120], footR: [-0.18, -0.52, -18, 0.15, 128], R: H([-0.36, 0.36, 0.06], [0.1, 1, 0.1], [0, 0.1, -1]), L: H([0.34, -0.12, 0.06], [0.4, 0.6, 0.1], [0, 0.1, -1]) },
    { t: 0.68, hips: [0.02, 0.18, 0.37, 6, 83, 2], chest: [-8, 86, -1], head: [48, 70, 8], footL: [0.16, -0.46, 18, 0.26, 126], footR: [-0.19, -0.51, -20, 0.17, 142], R: H([-0.37, 0.38, 0.07], [0.1, 1, 0.1], [0, 0.1, -1]), L: H([0.36, -0.12, 0.07], [0.4, 0.6, 0.1], [0, 0.1, -1]) },
    { t: 0.90, hips: [0.02, 0.13, 0.38, 6, 88, 1], chest: [-8, 91, 0], head: [58, 82, 8], footL: [0.17, -0.50, 22, 0.13, 160], footR: [-0.20, -0.49, -24, 0.13, 160], R: H([-0.37, 0.38, 0.05], [0.1, 1, 0.1], [0, 0.1, -1]), L: H([0.38, -0.12, 0.05], [0.4, 0.6, 0.1], [0, 0.1, -1]) },
  ] },
  // struck in the shoulder: swung round, the coat with him, down on his side
  spin: { drop: 0.12, down: 0.52, keys: [
    { t: 0.12, spin: 26, hips: [0, 0.88, -0.06, 20, -6, 4], chest: [58, -14, 10], head: [30, -8, 8], footL: [0.12, 0.02, 10, 0, 0], footR: [-0.11, 0.06, -4, 0.04, 20], R: H([-0.48, 0.10, 0.10], [-0.9, 0.3, 0.2], [0, 1, 0]), L: H([0.40, 0.06, 0.26], [0.7, 0.2, 0.6], [0, 1, 0]) },
    { t: 0.30, spin: 88, hips: [-0.02, 0.62, -0.18, 34, -26, 14], chest: [62, -44, 20], head: [44, -36, 14], footL: [0.10, 0.10, 16, 0.02, 10], footR: [-0.14, 0.16, 10, 0.10, 34], R: H([-0.52, 0.18, 0.02], [-0.9, 0.5, 0], [0, 0.5, 1]), L: H([0.46, 0.26, 0.16], [0.6, 0.8, 0.2], [0, 0, 1]) },
    { t: 0.52, spin: 128, hips: [-0.02, 0.17, -0.46, 26, -76, 10], chest: [34, -88, 12], head: [30, -78, 10], footL: [0.16, 0.26, 30, 0.18, -40], footR: [-0.12, 0.34, 0, 0.26, -50], R: flat(-1, 0.42, 0.36, 0.0), L: flat(1, 0.40, 0.42, 0.0) },
    { t: 0.66, spin: 134, hips: [-0.02, 0.17, -0.49, 24, -80, 8], chest: [32, -81, 9], head: [40, -66, 12], footL: [0.18, 0.34, 40, 0.08, -60], footR: [-0.16, 0.34, -14, 0.14, -60], R: flat(-1, 0.43, 0.34, 0.05), L: flat(1, 0.42, 0.40, 0.05) },
    { t: 0.90, spin: 136, hips: [-0.02, 0.13, -0.50, 24, -84, 6], chest: [32, -88, 6], head: [58, -82, 14], footL: [0.20, 0.38, 56, 0.03, -78], footR: [-0.24, 0.16, -34, 0, 0], R: flat(-1, 0.44, 0.33, -0.06), L: flat(1, 0.43, 0.40, -0.06) },
  ] },
  // the head: it snaps back, for a moment he stands as he was, then he goes over like a cut post, all of a piece
  post: { drop: 0.22, down: 0.56, head: true, keys: [
    { t: 0.05, hips: [0, 0.915, -0.02, 0, -4, 0], chest: [2, -13, 1], head: [6, -52, 6], footL: [0.11, 0.03, 12, 0, 0], footR: [-0.12, 0.01, -16, 0, 0], R: H([-0.30, -0.30, 0.22], [-0.2, -0.7, 0.8], [-0.8, 0.3, 0.3]), L: H([0.32, -0.36, 0.16], [0.2, -0.8, 0.6], [0.8, 0.3, 0.3]) },
    { t: 0.17, hips: [0, 0.905, -0.09, 0, -9, 1], chest: [3, -19, 2], head: [8, -44, 8], footL: [0.11, 0.03, 12, 0.01, -8], footR: [-0.12, 0.01, -16, 0.01, -8], R: H([-0.36, -0.30, 0.18], [-0.4, -0.8, 0.5], [-0.8, 0.4, 0.3]), L: H([0.37, -0.36, 0.14], [0.4, -0.8, 0.4], [0.8, 0.4, 0.3]) },
    { t: 0.38, hips: [0, 0.68, -0.52, 1, -44, 2], chest: [4, -50, 3], head: [8, -58, 6], footL: [0.12, 0.06, 14, 0.05, -40], footR: [-0.13, 0.05, -18, 0.05, -40], R: H([-0.52, -0.08, 0.14], [-0.9, -0.2, 0.3], [0, 0.5, 1]), L: H([0.52, -0.10, 0.14], [0.9, -0.2, 0.3], [0, 0.5, 1]) },
    { t: 0.56, hips: [0, 0.14, -0.86, 2, -89, 0], chest: [5, -92, 0], head: [8, -94, 4], footL: [0.15, 0.07, 22, 0.11, -84], footR: [-0.17, 0.06, -26, 0.13, -86], R: flat(-1, 0.55, 0.06, 0.0), L: flat(1, 0.55, 0.04, 0.0) },
    { t: 0.68, hips: [0, 0.17, -0.87, 2, -88, 0], chest: [5, -84, 1], head: [14, -72, 6], footL: [0.17, 0.07, 32, 0.13, -84], footR: [-0.19, 0.06, -36, 0.11, -84], R: flat(-1, 0.55, 0.07, 0.06), L: flat(1, 0.55, 0.05, 0.06) },
    { t: 0.92, hips: [0, 0.12, -0.88, 2, -90, 0], chest: [5, -90, 0], head: [36, -88, 10], footL: [0.19, 0.08, 50, 0.04, -86], footR: [-0.21, 0.07, -54, 0.04, -86], R: flat(-1, 0.55, 0.07, -0.07), L: flat(1, 0.55, 0.05, -0.07) },
  ] },
  // the head, the other way: the strings are cut; he drops straight down onto his knees and tips over
  strings: { drop: 0.10, down: 0.66, head: true, keys: [
    { t: 0.05, hips: [0, 0.91, -0.02, 0, -2, 0], chest: [-3, -12, -2], head: [-8, -50, -8], footL: [0.11, 0.02, 12, 0, 0, 0], footR: [-0.12, 0.01, -16, 0, 0, 0], R: H([-0.29, -0.40, 0.14], [-0.1, -1, 0.3], [-0.9, 0, 0.3]), L: H([0.30, -0.42, 0.10], [0.1, -1, 0.3], [0.9, 0, 0.3]) },
    { t: 0.30, hips: [0.01, 0.47, 0.02, 0, 0, 3], chest: [-6, 2, 5], head: [-10, 26, 14], footL: [0.12, -0.36, 10, 0.08, 78, 0], footR: [-0.13, -0.38, -12, 0.08, 82, 0], R: H([-0.33, -0.36, 0.06], [-0.3, -0.9, 0.2], [-0.9, 0.2, 0.2]), L: H([0.35, -0.36, 0.02], [0.3, -0.9, 0.2], [0.9, 0.2, 0.2]) },
    { t: 0.44, hips: [-0.04, 0.44, 0.04, -4, 14, 22], chest: [-14, 24, 40], head: [-14, 40, 44], footL: [0.16, -0.38, 10, 0.10, 84, 10], footR: [-0.11, -0.40, -12, 0.08, 86, 6], R: H([-0.34, -0.30, 0.16], [-0.1, -0.8, 0.5], [-0.9, 0, 0]), L: H([0.30, -0.34, 0.16], [0, -0.9, 0.3], [0.9, 0, 0.3]) },
    { t: 0.66, hips: [-0.24, 0.17, 0.08, -10, 24, 82], chest: [-20, 24, 92], head: [-20, 30, 98], footL: [0.34, -0.36, 10, 0.22, 50, 50], footR: [0.12, -0.46, -8, 0.10, 60, 60], R: H([-0.22, 0.30, 0.30], [0.2, 0.7, 0.7], [-1, 0, 0]), L: H([0.10, -0.24, 0.32], [-0.6, -0.4, 0.6], [0.4, 0.2, 0.9]) },
    { t: 0.78, hips: [-0.25, 0.17, 0.08, -10, 24, 84], chest: [-20, 22, 87], head: [-20, 30, 84], footL: [0.42, -0.30, 10, 0.24, 30, 66], footR: [0.22, -0.46, -6, 0.09, 44, 72], R: H([-0.22, 0.30, 0.30], [0.2, 0.7, 0.7], [-1, 0, 0]), L: H([0.08, -0.22, 0.31], [-0.6, -0.4, 0.6], [0.4, 0.2, 0.9]) },
    { t: 1.00, hips: [-0.26, 0.15, 0.08, -10, 32, 86], chest: [-20, 34, 92], head: [-20, 44, 94], footL: [0.52, -0.14, 14, 0.15, 24, 84], footR: [0.38, -0.40, -4, 0.07, 34, 86], R: H([-0.21, 0.30, 0.28], [0.2, 0.7, 0.7], [-1, 0, 0]), L: H([-0.04, -0.20, 0.29], [-0.6, -0.4, 0.6], [0.4, 0.2, 0.9]) },
  ] },
};
// off his feet and up again (gang-down.js), and dying as he lies there
Object.assign(FALLS, GOES, { ropeStay: STAYS.rope, blowStay: STAYS.blow });
const LISTS = ['hips', 'chest', 'head', 'footL', 'footR'];
const handMix = (a, b, w) => ({ at: mix(a.at, b.at, w), fingers: mix(a.fingers, b.fingers, w), back: mix(a.back, b.back, w), on: 'chest' });
/** A fall at a moment: the keys joined by a curve that keeps its speed through each of them. */
function readFall(F, t) {
  const K = F.keys, n = K.length; let i = 0; while (i < n - 1 && K[i + 1].t < t) i++; if (t >= K[n - 1].t) return { ...K[n - 1], w: 1 }; if (t <= K[0].t) return { ...K[0], w: smooth(t / K[0].t) };
  const a = K[i], b = K[i + 1], h = b.t - a.t, u = (t - a.t) / h, p = K[i - 1] ?? a, q = K[i + 2] ?? b, u2 = u * u, u3 = u2 * u, A = 2 * u3 - 3 * u2 + 1, B = -2 * u3 + 3 * u2, C = u3 - 2 * u2 + u, D = u3 - u2, landed = a.t >= F.down - 1e-6;
  const lim = (m, d) => (d === 0 ? 0 : clamp(m / d, 0, 2.4) * d), hit = Math.abs(b.t - F.down) < 1e-6; // he meets the ground at full speed, not gently
  const one = (x, y, z, w) => { const d = y - x, ma = landed && a.t <= F.down + 1e-6 ? d * 1.6 : lim(p === a ? d : ((y - w) / (b.t - p.t)) * h, d), mb = hit ? lim(d * 1.5, d) : q === b ? 0 : lim(((z - x) / (q.t - a.t)) * h, d); return A * x + B * y + C * ma + D * mb; };
  const out = { t, w: 1, spin: one(a.spin ?? 0, b.spin ?? 0, q.spin ?? 0, p.spin ?? 0) };
  for (const k of LISTS) out[k] = a[k].map((v, j) => one(v, b[k][j], q[k][j], p[k][j]));
  const e = u * u * (3 - 2 * u); out.R = handMix(a.R, b.R, e); out.L = handMix(a.L, b.L, e); return out;
}

const spring = (x, v, to, k, c, dt) => { const n = Math.max(1, Math.ceil(dt / 0.01)), h = dt / n; for (let i = 0; i < n; i++) { v += ((to - x) * k - v * c) * h; x += v * h; } return [x, v]; };
const jolt = (t, up, len, wave) => (t < 0 ? 0 : t < up ? t / up : Math.exp(-(t - up) * len) * Math.cos((t - up) * wave));

export function makeMotion({ gun = 'six-shooter', seed = 1, girth = 1, boss = false } = {}) {
  const R = random('move' + seed), bare = !gun, G = HOLD[gun ?? 'six-shooter'], rest = EMPTY.rest[Math.floor(R() * EMPTY.rest.length)], A = G.aims[boss ? 0 : Math.floor(R() * G.aims.length)], own = { rate: 0.85 + R() * 0.3, lag: R() * 10, stance: R() < 0.5 ? 1 : -1, wide: 0.105 + R() * 0.03 + (girth - 1) * 0.12, slump: R() * 7, gait: 0.94 + R() * 0.14 };
  let time = R() * 20, phase = R(), go = 0, vf = 0, vs = 0, wr = 0, wa = 0, pitch = 0, shot = 9, hit = 9, hurt = { side: 1, head: false }, dead = null, look = 0, last = null, drift = [0, 0], held = 0, trod = [], wo = 0, wd = 0;
  const down = makeDown(readFall, G.grip === 'long'), acts = boss ? makeActs(G.grip) : null, skirt = Array.from({ length: 4 }, () => [0, 0, 0, 0]); // out, its speed, side, its speed
  const toward = (x, to, rate, dt) => x + (to - x) * (1 - Math.exp(-rate * dt));

  function gait(s, dir) { // the two feet, and how far each leg is forward
    const stride = (0.74 + 0.41 * s) * own.gait * (1 - 0.34 * Math.abs(Math.sin(dir))), duty = lerp(0.62, 0.40, smooth(s, 1.5, 3.2)), L = stride * duty, run = smooth(s, 1.6, 3.2), feet = {};
    for (const [k, o] of [['L', 0], ['R', 0.5]]) {
      const ph = (phase + o) % 1; let al, up = 0, pit;
      if (ph < duty) { const u = ph / duty; al = L * (0.5 - u); pit = -16 * (1 - smooth(u, 0, 0.2)) + (30 + 12 * run) * smooth(u, 0.62, 1); } else { const v = (ph - duty) / (1 - duty); al = L * (-0.5 + v + 0.13 * Math.sin((v - 0.5) * TAU) * 1); up = lerp(0.055, 0.17, run) * Math.sin(Math.PI * v ** 0.8); pit = lerp(42 + 12 * run, -16, smooth(v, 0.05, 0.75)); }
      feet[k] = { al, up: up + (pit > 0 ? 0.13 * Math.sin(pit * DEG) : -0.085 * Math.sin(pit * DEG)), pit, ph };
    }
    return { feet, stride, duty, run };
  }

  return {
    get dead() { return dead?.t ?? null; },
    /** How far his own speed will carry him as he falls, his own way round [x, z]. */
    get carried() { return [vs * 0.14, vf * 0.14]; },
    hold: G, aim: A,
    /** What he has in his hands in a fight of his own: { hold: [{ kind, by }], away: 0 to 1, his gun is in its holster }. */
    acts,
    /** The feet that came down in this step(): 'footL', 'footR'. None while he stands or falls. */
    get trod() { return trod; },
    /** Off his feet: how 'rope' (pulled over, onto his face) or 'blow' (onto his back), side 1 or -1. `off`: null or how he lies now. */
    trip(o) { if (!dead) down.go(o); }, get off() { return down.on; },
    fire() { shot = 0; }, hurt(o = {}) { hit = 0; hurt = { side: 1, head: false, ...o }; },
    /** until: the second he meets the ground when he goes over an edge; soft: how long he takes from how he was into the fall. */
    die({ how = 'back', side = 1, until = 0, soft = 0.09 } = {}) { if (!dead) dead = { t: 0, how, side, from: last, until, soft, drift: until ? [0, 0] : [vs, vf] }; return FALLS[how]; },
    step(dt, s = {}) {
      time += dt; shot += dt; hit += dt; trod = [];
      if (dead) { dead.t += dt; return falling(dt); }
      const sp = Math.hypot(s.fwd ?? 0, s.side ?? 0); vf = toward(vf, s.fwd ?? 0, 14, dt); vs = toward(vs, s.side ?? 0, 14, dt);
      const v = Math.hypot(vf, vs), dir = v > 0.05 ? Math.atan2(vs, vf) : 0; go = toward(go, sp > 0.15 ? 1 : 0, sp > 0.15 ? 12 : 9, dt);
      wa = toward(wa, s.aiming ? 1 : 0, s.aiming ? 16 : 9, dt); wr = toward(wr, s.ready || s.aiming ? 1 : 0, 9, dt); pitch = toward(pitch, s.pitch ?? 0, 14, dt); look = toward(look, s.look ?? 0, 5, dt);
      const g = gait(Math.max(0.4, v), dir), was = phase; phase = (phase + (v * dt) / g.stride) % 1;
      if (go > 0.5) for (const [n, o] of [['footL', 0], ['footR', 0.5]]) if ((phase + o) % 1 < (was + o) % 1) trod.push(n); // the heel meets the ground where a foot's round begins
      // the hips turn half into the way he goes; when he backs off they stay to the front and the feet go backwards
      const back = Math.cos(dir) < -0.2, way = back ? Math.atan2(-vs, -vf) : dir, hipYaw = clamp(way / DEG, -52, 52) * 0.62 * go;
      const k = kick(shot), ow = hurtNow(), calm = 1 - wr, breath = Math.sin(time * 1.7 * own.rate), sway = Math.sin(time * 0.55 * own.rate + own.lag);
      // the feet: where he stands, and where the step has them
      const st = own.stance, stand = mix4([[0.10 * 1 + own.wide - 0.10, st > 0 ? -0.02 : 0.07, 14 + 10 * (st < 0 ? 1 : 0)], [-own.wide, st > 0 ? 0.08 : -0.02, -16 - 12 * (st > 0 ? 1 : 0)]], A.feet, wa);
      const feet = ['L', 'R'].map((n, i) => { const f = g.feet[n], x0 = (i ? -1 : 1) * lerp(0.085, 0.055, g.run), sx = Math.sin(dir) * f.al, sz = Math.cos(dir) * f.al, walk = [x0 * Math.cos(hipYaw * DEG) + sx, -x0 * Math.sin(hipYaw * DEG) + sz + 0.01, hipYaw + (i ? -7 : 7), f.up, back ? f.pit * 0.45 : f.pit * Math.max(0.35, Math.abs(Math.cos(dir)))]; const w = go; return [lerp(stand[i][0], walk[0], w), lerp(stand[i][1], walk[1], w), lerp(stand[i][2], walk[2], w), walk[3] * w, walk[4] * w]; });
      // the body over them
      const c = Math.cos(2 * TAU * (phase - g.duty / 2)), bob = lerp(0.014, -0.030, g.run) * c * go, side = Math.sin(TAU * (phase + 0.25 - g.duty / 2)) * 0.022 * go, twist = Math.cos(TAU * (phase + 0.02)) * lerp(5, 9, g.run) * go * Math.cos(dir);
      const lean = [vf * 2.6 * (vf > 0 ? 1 : 0.9), vs * 2.2], still = 1 - go;
      const drop = lerp(0.012 + own.slump * 0.001, 0.03, wr) * (1 - wa) + A.drop * wa + (0.035 * g.run + 0.004) * go;
      const hips = [side + 0.030 * st * calm * still + 0.006 * sway * still, 0.925 - drop + bob + 0.003 * breath * still - 0.05 * ow.w, -0.13 * ow.w - 0.05 * k.w * (A.drop > 0.05 ? 1 : 0.5) * still + 0.015 * go * vf, lerp(hipYaw, A.hips[0], wa * still) + twist + 6 * st * calm * still, 3 * wr + A.hips[1] * wa + lean[0] * 0.5, 3.2 * st * calm * still - Math.sin(TAU * phase) * 2.5 * go - lean[1] * 0.4];
      const chest = [lerp(6 * calm * st * still - twist * 0.8 + hipYaw * 0.25, A.chest[0], wa) + k.w * G.kick.twist + ow.yaw, lerp(2 + own.slump * calm + 5 * wr + lean[0], A.chest[1], wa * 0.8) + 0.9 * breath * still + k.w * G.kick.chest + ow.pitch, lerp(-3 * st * calm * still - lean[1], A.chest[2], wa)];
      const h0 = A.head ?? [0, 2, 0], head = [lerp(look + 5 * sway * calm, h0[0], wa) + ow.yaw * 0.6, lerp(1 + 3 * calm - lean[0] * 0.1, h0[1] - pitch * 0.6, Math.max(wa, wr * 0.4)) + ow.pitch * 1.25 + 0.6 * k.w * G.kick.chest * -1, lerp(2 * st * calm, h0[2], wa) + ow.roll];
      // the gun and the hands
      const swing = Math.cos(TAU * phase) * go * Math.cos(dir), pistol = gun === 'six-shooter', low = clone(G.low), rd = clone(G.ready), am = clone(A);
      if (pistol) { low.gun.at = add(low.gun.at, [0, 0.03 * Math.abs(swing), 0.13 * swing * lerp(1, 1.4, g.run)]); low.gun.aim[1] -= 16 * swing; } else low.gun.aim[0] += 3 * swing;
      rd.gun.at = add(rd.gun.at, [0.010 * swing, 0.012 * c * go + 0.004 * breath, 0.035 * swing * (pistol ? 1 : 0.4)]); rd.gun.aim[1] += 4 * c * go;
      if (pistol) for (const q of [low, rd]) { q.left.at = add(q.left.at, [0, 0.05 * Math.abs(swing) * go, -0.17 * swing * lerp(1, 1.3, g.run)]); q.left.fingers = add(q.left.fingers, [0, 0, -0.5 * swing]); }
      // the raised gun turns about the shoulder when he aims up or down
      { const a = pitch * DEG, y0 = 1.42, y = am.gun.at[1] - y0, z = am.gun.at[2]; am.gun.at[1] = y0 + y * Math.cos(a) + z * Math.sin(a) - (0.925 - hips[1]) * 0.6 + 0.02; am.gun.at[2] = z * Math.cos(a) - y * Math.sin(a); am.gun.aim[1] -= pitch; const w = 1 - wa * 0.6, b = 0.6 + 0.4 * w; am.gun.aim[0] += 0.5 * b * Math.sin(time * 2.3 + own.lag); am.gun.aim[1] += 0.5 * b * Math.sin(time * 3.1 + own.lag); }
      for (const q of [rd, am]) { q.gun.at = add(q.gun.at, [0, G.kick.up * k.w - 0.10 * ow.w, -G.kick.back * k.w - 0.05 * ow.w]); q.gun.aim[1] += G.kick.aim * k.w + 26 * ow.w; q.gun.aim[0] += ow.yaw * 0.8; }
      const wR = smooth(wr), wA = smooth(wa), p = { grip: G.grip, hips, chest, head, footL: feet[0], footR: feet[1], kneeL: [0.16 + 0.3 * Math.sin(hipYaw * DEG), 0, 1], kneeR: [-0.16 + 0.3 * Math.sin(hipYaw * DEG), 0, 1],
        gun: [[1, low.gun], [wR, rd.gun], [wA, am.gun]], handL: [[1, low.left], [wR, rd.left], [wA, am.left]], elbowR: mix(mix(low.elbowR, rd.elbowR, wR), am.elbowR, wA), elbowL: mix(mix(low.elbowL, rd.elbowL, wR), am.elbowL, wA) };
      if (pistol && ow.w > 0.02) p.handL.push([clamp(ow.w * 0.9), { at: [0.06, -0.06, 0.24], fingers: [-0.8, 0.3, 0.1], back: [0.3, 0, 1], on: 'chest' }]); // the free hand goes to the wound
      if (bare) { // no gun: open hands, and he goes down behind them when it is loud
        wo = toward(wo, s.near && !s.fear ? 1 : 0, 5, dt); wd = toward(wd, s.fear ? 1 : 0, s.fear ? 13 : 3, dt); const o = smooth(wo), d = smooth(wd), shake = d * 0.004 * Math.sin(time * 31), of = (n) => [[1, rest[n]], [o, EMPTY.open[n]], [d, EMPTY.duck[n]]];
        delete p.gun; p.handL = of('L'); p.handR = of('R'); p.elbowL = mix(mix(rest.eL, EMPTY.open.eL, o), EMPTY.duck.eL, d); p.elbowR = mix(mix(rest.eR, EMPTY.open.eR, o), EMPTY.duck.eR, d);
        p.hips = add(p.hips, [shake, -0.40 * d, -0.10 * d, 0, 12 * d, 0]); p.chest = add(p.chest, [0, 34 * d - 3 * o, 0]); p.head = add(p.head, [0, 30 * d - 4 * o, 0]); p.footL = add(p.footL, [0.05 * d, 0.10 * d, 6 * d]); p.footR = add(p.footR, [-0.05 * d, -0.12 * d, -8 * d]);
        if (ow.w > 0.02) p.handR.push([clamp(ow.w * 0.9), { at: [-0.06, -0.06, 0.24], fingers: [0.8, 0.3, 0.1], back: [-0.3, 0, 1], on: 'chest' }]);
      }
      if (acts) acts.step(dt, s, p, { go, hurt: ow, time }); const o = down.step(dt, s, p, { v, hurt: ow, time }); if (o) trod = []; cloth(p, dt, v, o); last = p; return p;
    },
  };
  function kick(t) { return { w: jolt(t, 0.028, G.kick.len, 9) }; }
  function hurtNow() { const w = jolt(hit, 0.04, 5.2, 4), s = hurt.side; return { w: Math.max(0, w), pitch: -30 * w, yaw: 30 * s * w, roll: 12 * s * w }; }
  function cloth(p, dt, v, off) {
    const leg = (f) => Math.atan2(f[1] - p.hips[2], 0.82) / DEG, fl = leg(p.footL), fr = leg(p.footR), wind = 2.2 * Math.sin(time * 1.3 + own.lag) + 1.4 * Math.sin(time * 2.9);
    const to = [Math.max(0, fl) * 0.85 + 2 + vf * -1.5, Math.max(0, -fl) * 0.7 + 4 + vf * 4.2 + wind, Math.max(0, -fr) * 0.7 + 4 + vf * 4.2 + wind * 0.8, Math.max(0, fr) * 0.85 + 2 + vf * -1.5], jerk = 5 * jolt(shot, 0.05, 6, 8) + 12 * jolt(hit, 0.05, 5, 6);
    if (p.flare > 0.01) for (let i = 0; i < 4; i++) to[i] += 46 * p.flare; // he spins: the coat stands out
    if (off) for (let i = 0; i < 4; i++) to[i] = lerp(lerp(to[i], 16, off.w), off.skirt[i], off.lie);
    p.skirt = skirt.map((q, i) => { [q[0], q[1]] = spring(q[0], q[1], to[i] + (i === 1 || i === 2 ? -1 : 1) * jerk * -1, 95, 8.5, dt); [q[2], q[3]] = spring(q[2], q[3], clamp(-vs * 5 + wind, -20, 20) * (i === 1 || i === 2 ? -1 : 1), 60, 7, dt); return [clamp(q[0], off ? -22 : -8, 60), q[2], clamp(q[1] * 0.10, -14, 18) + 3]; });
  }
  function falling(dt) {
    const F = FALLS[dead.how], m = dead.side, a = F.air, t = !dead.until || dead.t < a ? dead.t : dead.t < dead.until ? a + ((dead.t - a) * (F.down - a)) / (dead.until - a) : F.down + dead.t - dead.until, f = readFall(F, t), blendIn = smooth(t, 0, dead.soft), from = dead.from ?? f, slide = (1 - Math.exp(-t * 5)) / 5, dx = dead.drift[0] * slide * 0.7, dz = dead.drift[1] * slide * 0.7;
    // the fall seen in a mirror when he goes the other way
    const mir = (a) => (m > 0 ? a : a.map((v, i) => (i === 0 || i === 3 || i === 5 ? -v : v))), turn3 = (a) => (m > 0 ? a : [-a[0], a[1], -a[2]]), foot = (a) => (m > 0 ? a : [-a[0], a[1], -a[2], a[3], a[4], -(a[5] ?? 0)]), hand = (h) => (m > 0 ? h : { at: [-h.at[0], h.at[1], h.at[2]], fingers: [-h.fingers[0], h.fingers[1], h.fingers[2]], back: [-h.back[0], h.back[1], h.back[2]], on: 'chest' });
    const q = { hips: mir(f.hips), chest: turn3(f.chest), head: turn3(f.head), footL: foot(m > 0 ? f.footL : f.footR), footR: foot(m > 0 ? f.footR : f.footL), R: hand(m > 0 ? f.R : f.L), L: hand(m > 0 ? f.L : f.R) };
    q.hips = add(q.hips, [dx, 0, dz]); for (const n of ['footL', 'footR']) q[n] = add(q[n], [dx * 1.0, dz * 1.0]);
    const lying = smooth(t, F.down * 0.5, F.down), side = Math.abs(f.hips[5]) > 40 ? smooth(Math.abs(f.hips[5]), 40, 80) : 0, up = 0.9 * lying * (1 - side), out = { grip: G.grip, spin: (f.spin ?? 0) * m, hips: mix(from.hips, q.hips, blendIn), chest: mix(from.chest, q.chest, blendIn), head: mix(from.head, q.head, blendIn), footL: mix([...from.footL, 0].slice(0, 6), q.footL, blendIn), footR: mix([...from.footR, 0].slice(0, 6), q.footR, blendIn), kneeL: mix(from.kneeL ?? [0.1, 0, 1], [0.35, up, 1 - 0.5 * lying * (1 - side)], blendIn), kneeR: mix(from.kneeR ?? [-0.1, 0, 1], [-0.35, up, 1 - 0.5 * lying * (1 - side)], blendIn),
      gun: from.gun, away: from.away, handR: [...(from.handR ?? []), [smooth(t, 0, 0.12), q.R]], handL: [...(from.handL ?? []), [smooth(t, 0, 0.12), q.L]], elbowR: mix(from.elbowR ?? [-0.5, -0.5, -0.5], [-0.8, -0.3, -0.3], blendIn), elbowL: mix(from.elbowL ?? [0.5, -0.5, -0.5], [0.8, -0.3, -0.3], blendIn) };
    const onBack = out.hips[4] < -40, to = onBack ? [-6, -22, -22, -6] : out.hips[4] > 40 ? [-22, -6, -6, -22] : [4, 4, 4, 4], fly = 34 * Math.sin(Math.PI * clamp(t / (F.down * 1.1)));
    out.skirt = skirt.map((s, i) => { [s[0], s[1]] = spring(s[0], s[1], lerp(to[i], i === 0 || i === 3 ? fly : -fly * 0.4, 1 - lying) + (lying < 1 ? fly * 0.5 : 0), 120, 13, dt); [s[2], s[3]] = spring(s[2], s[3], 0, 60, 7, dt); return [s[0], s[2], 0]; });
    return out;
  }
}
const mix4 = (a, b, w) => a.map((x, i) => mix(x, b[i], w));
const clone = (h) => ({ ...h, gun: { ...h.gun, at: [...h.gun.at], aim: [...h.gun.aim] }, left: { ...h.left, at: [...h.left.at], fingers: [...h.left.fingers] } });
