// Two six-shooters, one in each hand: the very gun of gun.js twice. The right hand shoots with Mouse 1, the left with Mouse 2.
// The game knows them as `pair`. A clip that ends in R or L moves that half alone, so both may run at once.
// The reload is one move: both guns turned over and shaken empty, the right one filled by the left hand, then the left
// one by the right hand, and up again with a turn round the finger.   Virgil, AD, 2026-12-27.
import * as THREE from 'three';
import { MM, DEG, V, K, add3, bump, ring, clamp } from './arms-kit.js';
import { makeSix, reach, thumbCocks, toLoad, twirl, feed, LEFT } from './arms-six.js';
import { buildGun as buildBare, GUN_PARTS } from './gun.js';
import { swatchUV } from './gunpicture.js';
import { cartridge, ROUND } from './cartridge.js';
import { gatePlate, patch, domeZ, CHANNEL, CHANNEL_R, GATE_PIVOT, GATE_OPEN, ROD_TRAVEL } from './sixgun.js';

/** The six-shooter as arms-six.js wants a gun: built into a group in model space, with its moving parts and its places. */
export const COLT = {
  chambers: 6, step: GUN_PARTS.cylinder.step, cocked: GUN_PARTS.hammer.cocked, pulled: GUN_PARTS.trigger.pulled, gateOpen: GATE_OPEN, rodTravel: ROD_TRAVEL, long: ROUND,
  build(parent, tag) {
    const bare = buildBare({ hand: '0', loose: 1, low: 1 }), rev = bare.getObjectByName('revolver'); parent.add(rev);
    const steel = rev.getObjectByName('steel').material, brass = rev.getObjectByName('brass').material;
    const add = (p, name, at) => { const g = new THREE.Group(); g.name = name; g.position.set(at[0] * MM, at[1] * MM, at[2] * MM); p.add(g); return g; }, part = (p, name, g, mat) => { const m = new THREE.Mesh(g, mat); m.name = name; p.add(m); };
    const gate = add(rev, 'gate', GATE_PIVOT), CYL_Y = CHANNEL[1]; part(gate, 'gate-steel', gatePlate(), steel);
    const lip = new THREE.BoxGeometry(3.6, 7, 4.2).translate(-23.4 - GATE_PIVOT[0], CYL_Y - GATE_PIVOT[1], -45.8).scale(MM, MM, MM), u = swatchUV('gate'), n = lip.attributes.position.count; for (let i = 0; i < n; i++) lip.attributes.uv.setXY(i, ...u);
    lip.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3)); part(gate, 'gate-lip', lip, steel);
    const ch = add(rev, 'channel', [CHANNEL[0], CHANNEL[1], 0]); part(ch, 'channel-rim', patch(CHANNEL, CHANNEL_R + 1.1, 0.75, swatchUV('leadDark'), [1], 12), steel); part(ch, 'channel-dark', patch(CHANNEL, CHANNEL_R, 1.0, swatchUV('dark'), [1], 12), steel);
    const seatedArm = add(rev, 'seated-arm', [0, CYL_Y, 0]), seated = add(seatedArm, 'seated', [CHANNEL[0], CHANNEL[1] - CYL_Y, 0]); part(seated, 'seated-brass', patch(CHANNEL, 6.2, 1.25, swatchUV('rim'), [1], 10), brass); part(seated, 'seated-cap', patch(CHANNEL, 2.2, 1.5, swatchUV('primer'), [1], 6), brass);
    const marks = { muzzle: add(rev, 'muzzle', [0, 0, 166]), gap: add(rev, 'gap', [0, 0, 2]), mouth: add(rev, 'gate-mouth', [CHANNEL[0], CHANNEL[1], domeZ(13.5) - 0.7]) };
    const P = { rev, gate, seatedArm, seated, marks, brass, hammer: rev.getObjectByName('hammer'), cylinder: rev.getObjectByName('cylinder'), trigger: rev.getObjectByName('trigger'), rod: rev.getObjectByName('rod') };
    rev.traverse((g) => { if (g.name) g.name += tag; }); return P;
  },
  round: (P, sides, name) => { const m = cartridge(false, sides, P.brass); m.name = name; return m; },
  empty: (P, name) => { const m = cartridge(true, 4, P.brass); m.name = name; return m; },
};

// where each is held, and where the one that is loaded goes: into the middle, its gate to the eye
const REST = { at: [0, -0.166, -0.415], turn: [0, 0, 0] };
export const HELD = { at: [-0.158, 0, 0], yaw: 6.5, pitch: 3, roll: -3 };
export const LOADR = { gp: [0.150, -0.012, 0.010], yaw: 6, pitch: 36, roll: 74 }, LOADL = { gp: [0.150, -0.012, 0.010], yaw: 4, pitch: 40, roll: -40, spin: -40 }; // spin: the right hand comes over the gun, its arm from the right
const SHAKE = { R: { gp: [0.030, 0.000, 0.0], yaw: 4, pitch: 44, roll: 62 }, L: { gp: [0.030, 0.000, 0.0], yaw: 0, pitch: 44, roll: -58 } };
const DOWN = { gp: [-0.05, -0.30, -0.10], pitch: -46, yaw: -6, roll: -20 }; // in the holster, out of the picture
const at4 = (h, a, b, w) => { const m = (k) => a[k] + (b[k] - a[k]) * w; h.gp = a.gp.map((v, i) => v + (b.gp[i] - v) * w); h.yaw = m('yaw'); h.pitch = m('pitch'); h.roll = m('roll'); };
const HOME = { gp: [0, 0, 0], yaw: 0, pitch: 0, roll: 0 };
/** A half along its places: [time, place, ease]. */
function go(h, t, keys) { let i = 0; while (i < keys.length - 1 && t > keys[i + 1][0]) i++; const a = keys[i], b = keys[Math.min(keys.length - 1, i + 1)]; at4(h, a[1], b[1], a === b || t <= a[0] ? 0 : K(t, [[a[0], 0], [b[0], 1, b[2] ?? 'smooth']])); }

/** Each hand breathes in its own time, half a turn from the other; the muzzles never stand still together. */
function breath(h, t, off) {
  const a = (t / 2.4) * Math.PI * 2 + off, lift = (t0) => { const x = (t + (off ? 1.2 : 0)) % 2.4; return K(x, [[t0, 0], [t0 + 0.11, 1, 'smooth'], [t0 + 0.24, 0, 'back']]); };
  h.gp = [0.0024 * Math.sin(a), 0.0028 * Math.sin(a * 2 + 0.5) + 0.0014 * Math.sin(a + 1), 0.0014 * Math.sin(a + 0.4)]; h.pitch = 1.1 * Math.sin(a + 1.3); h.roll = 1.8 * Math.sin(a + 0.4); h.yaw = 0.8 * Math.sin(a - 0.5);
  h.ripple = [0.5 * lift(1.52), lift(1.3), lift(1.2), lift(1.1)];
}
/** One shot: quicker than the single gun's, thrown up higher, and tipped outwards; the thumb has the hammer back at 0.2. */
function shot(h, t) {
  h.trigger = h.squeeze = K(t, [[0, 1], [0.035, 1], [0.08, 0, 'smooth']]);
  h.slip = K(t, [[0, 0], [0.03, 10, 'snap'], [0.045, 10], [0.11, 0, 'smooth']]); h.loose = K(t, [[0, 0], [0.03, 1, 'snap'], [0.2, 0, 'smooth']]);
  h.pitch = K(t, [[0, 0], [0.045, 15, 'snap'], [0.07, 14.4], [0.15, -2.4, 'smooth'], [0.2, 3, 'smooth'], [0.225, -1.4, 'snap'], [0.3, 0, 'smooth']]);
  h.gp = [K(t, [[0, 0], [0.045, -0.006, 'snap'], [0.3, 0, 'smooth']]), K(t, [[0, 0], [0.045, 0.014, 'snap'], [0.07, 0.014], [0.15, -0.005, 'smooth'], [0.3, 0, 'smooth']]), K(t, [[0, 0], [0.04, -0.042, 'snap'], [0.16, 0.005, 'smooth'], [0.3, 0, 'smooth']])];
  h.roll = K(t, [[0, 0], [0.045, -7, 'snap'], [0.13, 0, 'smooth'], [0.2, 5, 'smooth'], [0.3, 0, 'back']]); h.yaw = K(t, [[0, 0], [0.045, -4, 'snap'], [0.16, 0.6, 'smooth'], [0.3, 0, 'smooth']]);
  thumbCocks(h, t, 0.035, 0.1, 0.2, 0, 0.06);
}
/** The hammer on nothing: the gun is tipped up and in, and looked at. */
function dry(h, t) {
  h.trigger = h.squeeze = K(t, [[0, 1], [0.05, 1], [0.1, 0, 'smooth']]); const look = K(t, [[0.05, 0], [0.12, 1, 'back'], [0.2, 0.9], [0.3, 0, 'smooth']]);
  h.pitch = K(t, [[0, 0], [0.02, -3, 'snap'], [0.05, -2]]) * (1 - look) + 10 * look; h.yaw = -7 * look; h.roll = 14 * look; h.gp = [0.008 * look, 0.004 * look, -0.01 * look];
  thumbCocks(h, t, 0.08, 0.13, 0.21, 0, 0.055);
}
/** Out of the holster and once round the finger; the hammer back at 0.34. `late`: how far this hand is behind the other. */
function draw(h, t0, late) {
  const t = t0 - late;
  h.gp = K(t, [[0, [-0.05, -0.17, -0.07]], [0.06, [-0.034, -0.05, -0.05], 'out'], [0.16, [-0.004, 0.022, -0.012], 'smooth'], [0.27, [0.002, 0.002, 0.004], 'smooth'], [0.36, [0, 0, 0], 'smooth']]);
  h.pitch = K(t, [[0, -58], [0.07, -40, 'smooth'], [0.17, 8, 'smooth'], [0.28, 4, 'smooth'], [0.33, -1.5, 'smooth'], [0.4, 0, 'smooth']]); h.roll = K(t, [[0, -30], [0.1, -16, 'smooth'], [0.2, 4, 'smooth'], [0.3, 0, 'smooth']]); h.yaw = K(t, [[0, -16], [0.12, -4, 'smooth'], [0.25, 0, 'smooth']]);
  twirl(h, t, 0.06, 0.26, 1, 'smooth');
  const x = K(t, [[0.27, 0], [0.34, 1, 'in2']]); h.hammer = x; h.cyl = x; reach(h, K(t, [[0.24, 0], [0.28, 1, 'smooth'], [0.34, 1], [0.4, 0, 'smooth']])); h.thumb = t < 0.27 ? K(t, [[0.22, 0], [0.27, 2, 'smooth']]) : t < 0.35 ? 2 + 2 * x : K(t, [[0.35, 4], [0.375, 5, 'smooth'], [0.4, 6, 'out']]);
}

const T = { gates: [0.2, 0.24], fall: 0.30, seatsR: [1.03, 1.13, 1.23, 1.33, 1.43, 1.53], shutR: 1.63, seatsL: [2.09, 2.19, 2.29, 2.39, 2.49, 2.59], shutL: 2.69, up: 2.93, cocked: 3.1 };
function reload(s, t) {
  const { R, L } = s, shake = (h, t0) => { const k = K(t, [[t0, 0], [t0 + 0.05, -0.5, 'smooth'], [t0 + 0.085, 1, 'snap'], [t0 + 0.18, 0, 'smooth']]); h.roll += 9 * k * (h === L ? -1 : 1); h.pitch += 7 * k; h.gp = add3(h.gp, [0, 0.010 * k, 0]); };
  // the right one: over, shaken empty, into the middle, filled by the left hand; then to the holster, and up again with a turn
  go(R, t, [[0, HOME], [0.17, SHAKE.R], [0.62, SHAKE.R], [0.92, LOADR], [1.66, LOADR], [1.9, DOWN, 'in2'], [2.74, DOWN], [2.93, { gp: [-0.004, 0.022, -0.012], yaw: 0, pitch: 8, roll: 4 }, 'out'], [3.2, HOME]]);
  // the left one: over, shaken empty, away; back into the middle when the right one is full; filled by the right hand; and level
  go(L, t, [[0, HOME], [0.19, SHAKE.L], [0.56, SHAKE.L], [0.74, DOWN, 'in2'], [1.76, DOWN], [1.98, LOADL, 'out'], [2.72, LOADL], [3.0, HOME]]);
  for (const [h, g, k] of [[R, 0, 1], [L, 1, -1]]) {
    const t0 = T.gates[g]; h.hammer = K(t, [[0.05, 1], [0.12, 0.5, 'smooth']]); h.cyl = K(t, [[0.05, 0], [0.12, 0.5, 'smooth'], [T.fall - 0.04, 0.5], [T.fall + 0.3, 6.5, 'out']]);
    h.gate = K(t, [[t0 - 0.05, 0], [t0, 1, 'in2']]); h.rod = K(t, [[T.fall - 0.06, 0], [T.fall, 1, 'out'], [T.fall + 0.05, 0.6], [T.fall + 0.09, 1, 'out'], [T.fall + 0.2, 0, 'in2']]);
    h.cases = [0, 0.018, 0.04, 0.058, 0.085, 0.15].map((x) => t - T.fall - x - 0.02 * g); h.roll += k * 5 * bump(t, t0, t0 + 0.02, t0 + 0.14);
    h.thumb = K(t, [[0, 0], [0.05, 4, 'smooth'], [0.12, 3], [0.18, 6, 'smooth']]);
  }
  shake(R, 0.36); shake(L, 0.38);
  // hands: each leaves its own gun in the holster and comes up with rounds for the other
  const far = (hand, of, x = {}) => ({ kind: 'gate', of, spin: of === 'L' ? LOADL.spin : 0, go: -0.02, lift: 0.02, aside: 0.05, pose: LEFT.hold, ...x }), belt = (m) => ({ eye: [m * 0.12, -0.30, -0.02], q: [-m * 40, 20, m * 50], pose: LEFT.hold });
  if (t > 0.72 && t < 1.95) {
    const g = t > 0.96 ? feed(s, 'L', 'R', t, T.seatsR, { spec: COLT, gap: 0.1 }) : null; if (!g) { s.round.L = { at: 0 }; s.spares.L = 1; }
    const shutK = [[0.74, belt(1)], [0.97, far('L', 'R', { go: 0, lift: 0.004, aside: 0 }), 'smooth', [0.03, 0, -0.02]], [0.98, g ?? far('L', 'R')], [1.57, g ?? far('L', 'R')], [1.6, { kind: 'shut', of: 'R', w: 0 }], [T.shutR, { kind: 'shut', of: 'R', w: 1 }, 'in2'], [1.77, { kind: 'grip', of: 'L' }, 'smooth', [0.04, 0, -0.02]]];
    s.hand.L = shutK;
  }
  R.gate = t > 1 ? K(t, [[T.shutR - 0.05, 1], [T.shutR, 0, 'in2']]) : R.gate; R.cyl += K(t, [[T.shutR, 0], [1.95, 3, 'out']]);
  if (t > 1.88 && t < 2.92) {
    const g = t > 2.02 ? feed(s, 'R', 'L', t, T.seatsL, { spec: COLT, gap: 0.1, spin: LOADL.spin }) : null; if (!g) { s.round.R = { at: 0 }; s.spares.R = 1; }
    s.hand.R = [[1.9, belt(-1)], [2.03, far('R', 'L', { go: 0, lift: 0.004, aside: 0 }), 'smooth', [-0.03, 0, -0.02]], [2.04, g ?? far('R', 'L')], [2.63, g ?? far('R', 'L')], [2.66, { kind: 'shut', of: 'L', w: 0, spin: LOADL.spin }], [T.shutL, { kind: 'shut', of: 'L', w: 1, spin: LOADL.spin }, 'in2'], [2.8, { kind: 'grip', of: 'R' }, 'smooth', [-0.05, -0.02, 0]]];
  }
  L.gate = t > 1.6 ? K(t, [[T.shutL - 0.05, 1], [T.shutL, 0, 'in2']]) : L.gate; L.cyl += K(t, [[T.shutL, 0], [3.0, 3, 'out']]);
  if (t > 1.6 && t < T.shutR + 0.1) R.roll += 6 * bump(t, T.shutR - 0.01, T.shutR + 0.01, T.shutR + 0.09); if (t > 2.6) L.roll -= 6 * bump(t, T.shutL - 0.01, T.shutL + 0.01, T.shutL + 0.09);
  if (t > 2.7) { twirl(R, t, 2.78, 2.97, 1); twirl(L, t, 2.79, 2.99, 1); for (const h of [R, L]) { const c = h.cyl; h.cyl = 0; thumbCocks(h, t, 2.97, 3.02, T.cocked, 0.5, 0.06); h.cyl += c; } }
}

const both = (fn) => (s, t) => { fn(s.R, t, 'R'); fn(s.L, t, 'L'); };
const clips = {
  idle: { len: 2.4, loop: true, fn: both((h, t, k) => breath(h, t, k === 'L' ? Math.PI : 0)) },
  idleR: { len: 2.4, loop: true, half: 'R', fn: (s, t) => breath(s.R, t, 0) }, idleL: { len: 2.4, loop: true, half: 'L', fn: (s, t) => breath(s.L, t, Math.PI) },
  fireR: { len: 0.3, half: 'R', moments: { shot: 0, cocked: 0.2 }, fn: (s, t) => shot(s.R, t) }, fireL: { len: 0.3, half: 'L', moments: { shot: 0, cocked: 0.2 }, fn: (s, t) => shot(s.L, t) },
  dryR: { len: 0.3, half: 'R', moments: { click: 0, cocked: 0.21 }, fn: (s, t) => dry(s.R, t) }, dryL: { len: 0.3, half: 'L', moments: { click: 0, cocked: 0.21 }, fn: (s, t) => dry(s.L, t) },
  draw: { len: 0.45, moments: { out: 0.03, spun: 0.27, cocked: 0.34, cocked2: 0.38 }, fn: (s, t) => { draw(s.R, t, 0); draw(s.L, t, 0.04); } },
  reload: { len: 3.2, moments: { open: T.gates[0], open2: T.gates[1], out: T.fall, in: T.seatsR, shut: T.shutR, in2: T.seatsL, shut2: T.shutL, spun: 2.98, cocked: T.cocked }, fn: reload },
};

export default {
  id: 'pair', made: '2026-12-27', spares: 1, sides: 6, name: 'two six-shooters', rest: REST, make: makeSix, halves: { R: { gun: COLT, ...HELD }, L: { gun: COLT, ...HELD } }, hands: ['R', 'L'], loads: ['R', 'L'],
  start: { R: 'grip', L: 'grip' }, marks: { muzzleR: 1, muzzleL: 1, gapR: 1, gapL: 1 }, clips,
};
