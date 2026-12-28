// The lasso: forty feet of twisted rope; the loop in the right hand, the coil in the left. A stiff loop that swings as he
// breathes, one turn over his head and it is gone; then both hands on the line. The rope in the air is the game's: it
// starts at the mark `rope`. The game knows it as `lasso`.   Virgil, AD, 2026-12-27.
import * as THREE from 'three';
import { Sheet, bench, wears, V, K, bump, clamp, MM, DEG, TAU } from './arms-kit.js';

const r0 = 4.6; // half the rope's thickness, mm
let kept = null;
function sheet() {
  if (kept) return kept; const S = kept = new Sheet(1872, { hide: '#5b4030', knot: '#8d7447' });
  S.region('rope', [0, 24], [0, 1], [0, 0, 240, 240], (g) => { // one stretch of it, unrolled; it meets itself on all sides: three strands and their shade
    g.fillStyle = '#a98f5e'; g.fillRect(0, 0, 24, 1); for (let i = -4; i < 8; i++) { const z = i * 8; const band = (a, w, k) => { g.fillStyle = k; g.beginPath(); g.moveTo(z + a, 0); g.lineTo(z + a + w, 0); g.lineTo(z + a + w + 16, 1); g.lineTo(z + a + 16, 1); g.fill(); }; band(0, 2.2, '#6b5433'); band(4.4, 1.7, '#c9b07c'); }
  }, false);
  return S;
}
/** A rope along a line of points (gun space, mm), shut or open. */
export function cord(points, r = r0, shut = false, sides = 5) {
  const n = points.length, m = shut ? n : n - 1, pos = [], nor = [], uv = [], P = points.map((p) => (p.isVector3 ? p : V(...p))), T = P.map((p, i) => { const a = P[shut ? (i + n - 1) % n : Math.max(0, i - 1)], b = P[shut ? (i + 1) % n : Math.min(n - 1, i + 1)]; return b.clone().sub(a).normalize(); });
  const side = []; let u = V(0, 1, 0); if (Math.abs(T[0].y) > 0.9) u = V(1, 0, 0); for (let i = 0; i < n; i++) { u = u.clone().addScaledVector(T[i], -u.dot(T[i])).normalize(); side.push(u); }
  const ring = (i, j) => { const a = (j / sides) * TAU, w = V().crossVectors(T[i], side[i]), d = side[i].clone().multiplyScalar(Math.cos(a)).addScaledVector(w, Math.sin(a)); return [P[i].clone().addScaledVector(d, r), d]; };
  for (let i = 0; i < m; i++) for (let j = 0; j < sides; j++) { const k = (i + 1) % n, q = [[i, j, 0, j / sides], [k, j, 1, j / sides], [k, j + 1, 1, (j + 1) / sides], [i, j + 1, 0, (j + 1) / sides]]; for (const c of [0, 2, 1, 0, 3, 2]) { const [a, b, uu, vv] = q[c], [p, d] = ring(a, b); pos.push(...p.toArray()); nor.push(...d.toArray()); uv.push(uu * 24, vv); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); wears('rope', g); g.userData.lay = (x, y, z, a, b) => [a, b]; return g;
}
const oval = (n, f) => Array.from({ length: n }, (_, i) => f((i / n) * TAU));

const OUT = [26, 35, 4]; // where the rope leaves the fist, over the first finger
const LOOPC = { w: 118, l: 185 }; // the loop: half its width and half its length; it hangs from the hand at one end
function build() {
  const B = bench(sheet()); B.node('line', [0, 0, 0]); B.node('loop', OUT);
  // what lies in the fist: the rope itself, a little sticking out behind
  B.add('line', 'walnut', cord([[OUT[0] + 3, OUT[1] + 3, OUT[2] + 16], OUT, [17, 23, -4], [0, 0, 0], [-20, -27, 6], [-32, -50, 8], [-34, -78, 0]]));
  // the loop: forward and down from the fist, wider at the far end, a little out of true; the eye it runs through, bound with hide
  B.add('loop', 'walnut', cord(oval(30, (a) => [OUT[0] + LOOPC.w * Math.sin(a) * (1.08 - 0.22 * Math.cos(a)) + 4 * Math.sin(a * 3), OUT[1] + 5 * Math.sin(a * 2 + 1) - 46 * (1 - Math.cos(a)) + 10 * Math.sin(a / 2) ** 2, OUT[2] + LOOPC.l * (1 - Math.cos(a)) - 6]), r0, true)); 
  B.add('loop', 'walnut', wears('#hide', new THREE.TorusGeometry(11, 5.4, 6, 10).rotateY(1.2).translate(OUT[0] - 20, OUT[1] + 2, OUT[2] + 12)), wears('#knot', new THREE.SphereGeometry(7.5, 7, 5).translate(OUT[0] - 31, OUT[1] + 2, OUT[2] + 18)));
  return B;
}
/** The coil that hangs in the left fist: five turns, none like another. In the hand's own space. */
function coil(B) {
  const turns = [[92, 0, 0], [84, 10, 5], [98, -9, -4], [88, 19, 8], [80, -18, 2]];
  return B.loose('coil', 'walnut', ...turns.map(([r, x, lean], k) => cord(oval(18, (a) => [r * 0.86 * Math.sin(a + 0.1 * k), -(r * (1 - Math.cos(a))) * 1.16, x * 0.7 + 0.10 * r * Math.sin(a + k) + lean * 0.4]), r0, true)));
}
const COILAT = [0, -0.020, 0.080]; // where the coil hangs in the fist

const FIST = { f: [[70, 96, 54, 4], [74, 100, 56, 1], [74, 100, 56, -3], [70, 94, 54, -6]], t: [30, 15, -98, 40, 36] }, OPEN = { f: [[6, 14, 10, 8], [10, 20, 14, 2], [14, 24, 16, -4], [18, 28, 18, -10]], t: [2, 26, -30, 6, 10] }, EASY = { f: [[44, 70, 38, 5], [50, 78, 42, 1], [52, 80, 44, -3], [48, 72, 40, -7]], t: [22, 16, -80, 26, 24] };
/** A fist closed on a rope that goes through it at `at`: which way the fingers run, which way its back faces. */
const fist = (at, fingers, back) => { const f = V(...fingers).normalize(), b = V(...back); b.addScaledVector(f, -b.dot(f)).normalize(); return { fingers: f.toArray(), back: b.toArray(), k: V(...at).addScaledVector(b, 33).addScaledVector(f, 14).toArray(), pose: FIST }; };
export const LEFTAT = { eye: [0.285, 0.010, 0.030], q: [-24, 14, -8] }; // the left fist with the coil
const left = (x = [0, 0, 0], q = [0, 0, 0], pose = FIST) => ({ eye: LEFTAT.eye.map((v, i) => v + x[i]), q: LEFTAT.q.map((v, i) => v + q[i]), pose });
const HANG = { yaw: 4, pitch: 2, roll: -4 }; // how the loop is carried: forward and down, so that it is seen
export const CARRY = HANG;

const clips = {
  // The loop swings a little, like a gate in no wind.
  idle: { len: 3.2, loop: true, fn(s, t) {
    const a = (t / 3.2) * TAU; s.gp = [0.003 * Math.sin(a), 0.003 * Math.sin(a * 2 + 0.3), 0]; s.yaw = HANG.yaw + 2.4 * Math.sin(a); s.pitch = HANG.pitch + 1.6 * Math.sin(a * 2 - 0.4); s.roll = HANG.roll + 2 * Math.sin(a + 0.8);
    s.part.swing = [4 * Math.sin(a - 0.7), 5 * Math.sin(a * 2 - 1.3), 3 * Math.sin(a - 0.2)]; s.L = [[0, left([0.002 * Math.sin(a + 1), 0.003 * Math.sin(a * 2 + 1.5), 0], [1.4 * Math.sin(a + 0.6), 0, 2 * Math.sin(a + 0.3)])]]; s.elbR = [0.003 * Math.sin(a), 0, 0]; const lift = (u) => K(t / 3.2, [[u, 0], [u + 0.05, 1, 'smooth'], [u + 0.1, 0, 'back']]); s.ripple = [lift(0.7), lift(0.65), lift(0.6), lift(0.55)];
  } },
  draw: { len: 0.3, moments: { ready: 0.24 }, fn(s, t) {
    s.gp = K(t, [[0, [-0.03, -0.30, -0.06]], [0.15, [0, 0.018, 0.010], 'out'], [0.3, [0, 0, 0], 'smooth']]); s.yaw = HANG.yaw + K(t, [[0, -40], [0.17, 5, 'out'], [0.3, 0, 'smooth']]); s.pitch = HANG.pitch + K(t, [[0, -34], [0.17, 8, 'out'], [0.3, 0, 'smooth']]); s.roll = HANG.roll;
    s.part.swing = [K(t, [[0, -30], [0.2, 9, 'out'], [0.3, 0, 'smooth']]), K(t, [[0, -20], [0.2, 6, 'smooth'], [0.3, 0, 'smooth']]), 0]; s.part.size = K(t, [[0, 0.6], [0.2, 1.04, 'out'], [0.3, 1, 'smooth']]); s.L = [[0, left([0.03, -0.26, -0.04], [-20, -20, 0])], [0.2, left([0, 0.008, 0]), 'out'], [0.3, left(), 'smooth']];
  } },
  // Once round over his head, opening as it goes, and off at 0.18 with the arm straight after it. The hand stays out: the rope runs through it.
  throw: { len: 0.42, moments: { gone: 0.18 }, fn(s, t) {
    s.gp = K(t, [[0, [0, 0, 0]], [0.07, [-0.018, 0.118, -0.030], 'out'], [0.12, [-0.006, 0.128, -0.036], 'smooth'], [0.18, [0.030, 0.078, 0.150], 'in2'], [0.25, [0.034, 0.030, 0.175], 'out'], [0.42, [0.030, 0.026, 0.150], 'smooth']]); const up = K(t, [[0, 0], [0.07, 1, 'out']]);
    s.pitch = K(t, [[0, HANG.pitch], [0.07, 30, 'out'], [0.13, 34, 'smooth'], [0.18, -4, 'in2'], [0.25, -14, 'out'], [0.42, -8, 'smooth']]); s.yaw = K(t, [[0, HANG.yaw], [0.08, -8, 'smooth'], [0.18, 6, 'in2'], [0.3, 4, 'smooth']]); s.roll = K(t, [[0, HANG.roll], [0.08, 14, 'out'], [0.18, -6, 'in2'], [0.3, -12, 'smooth']]);
    s.part.swing = [-30 * up, 0, 10 * up]; s.part.round = K(t, [[0.01, 0], [0.18, -400, 'smooth']]); s.part.size = K(t, [[0, 1], [0.1, 1.25, 'smooth'], [0.18, 1.35, 'smooth']]); s.part.away = t >= 0.18 ? 1 : 0;
    s.R = [[0, { g: 'grip', to: [OPEN, K(t, [[0.165, 0], [0.19, 1, 'snap'], [0.25, 0.9], [0.36, 0.35, 'smooth'], [0.42, 0.3, 'smooth']])] }]]; s.elbR = K(t, [[0, [0, 0, 0]], [0.08, [0.03, 0.12, -0.02], 'out'], [0.18, [0, 0.10, 0.08], 'in2'], [0.4, [0, 0.03, 0.04], 'smooth']]);
    s.show.coil = K(t, [[0.18, 1], [0.4, 0.93, 'smooth']]); s.L = [[0, left()], [0.1, left([0.012, -0.012, -0.02], [-6, 4, 0]), 'smooth'], [0.2, left([-0.02, 0.02, 0.06], [10, 10, 0]), 'out'], [0.42, left([-0.01, 0.01, 0.04], [6, 6, 0]), 'smooth']];
  } },
  // Something is on it: both hands on the line, a jerk with the whole back in it, a fresh hold, and again.
  pull: { len: 0.6, loop: true, moments: { jerk: 0.10 }, fn(s, t) {
    s.part.away = 1; const j = K(t, [[0, 0], [0.11, 1, 'out'], [0.22, 0.86, 'smooth'], [0.6, 0, 'smooth']]), hop = Math.sin(Math.PI * clamp((t - 0.26) / 0.3)), shake = Math.sin(t * 95) * bump(t, 0.02, 0.09, 0.3);
    s.gp = [0.052 - 0.012 * j, 0.022 + 0.014 * j + 0.0016 * shake, 0.112 - 0.118 * j]; s.pitch = -5 + 11 * j + shake; s.yaw = 5 - 6 * j; s.roll = -14 - 10 * j; s.squeeze = 0; s.loose = 0.5 * hop; s.elbR = [-0.02 * j, 0.015 * j, -0.06 * j];
    s.show.coil = 0.9; s.L = [[0, left([-0.075, 0.012 + 0.018 * hop + 0.0016 * shake, 0.075 - 0.10 * j + 0.03 * hop], [-14, 6 * j, -10])]]; s.elbL = [0.02 * j, 0, -0.04 * j];
  } },
  // It comes home: gathered in with one swing of the arm, the loop shaken out again.
  home: { len: 0.3, moments: { caught: 0.12, ready: 0.28 }, fn(s, t) {
    s.gp = K(t, [[0, [0.030, 0.026, 0.140]], [0.12, [-0.020, 0.052, -0.040], 'smooth'], [0.2, [0.004, -0.010, 0.012], 'smooth'], [0.3, [0, 0, 0], 'smooth']]); s.pitch = K(t, [[0, -8], [0.12, 24, 'smooth'], [0.21, HANG.pitch - 8, 'smooth'], [0.3, HANG.pitch, 'smooth']]); s.yaw = K(t, [[0, 4], [0.12, -8, 'smooth'], [0.3, HANG.yaw, 'smooth']]); s.roll = K(t, [[0, -12], [0.3, HANG.roll, 'smooth']]);
    s.part.away = t < 0.1 ? 1 : 0; s.part.size = K(t, [[0.1, 0.35], [0.2, 1.08, 'out'], [0.3, 1, 'smooth']]); s.part.swing = [K(t, [[0.1, 50], [0.2, -12, 'smooth'], [0.3, 0, 'smooth']]), K(t, [[0.1, 24], [0.22, -7, 'smooth'], [0.3, 0, 'smooth']]), 0];
    s.show.coil = K(t, [[0, 0.93], [0.15, 1.05, 'out'], [0.25, 1, 'smooth']]); s.L = [[0, left([-0.01, 0.01, 0.04], [6, 6, 0])], [0.14, left([0.02, -0.02, -0.02], [-8, -6, 0]), 'smooth'], [0.3, left(), 'smooth']];
  } },
};
for (const c of Object.values(clips)) { const f = c.fn; c.fn = (s, t) => { s.show.coil = 1; f(s, t); }; }

export default {
  id: 'lasso', made: '2026-12-27', name: 'the lasso', hold: [0, 0, 0], build, rest: { at: [0.150, -0.140, -0.42], turn: [0, 0.06, 0] },
  marks: { rope: ['line', [OUT[0] + 3, OUT[1] + 3, OUT[2] + 16]] }, start: { R: 'grip', L: left() }, elbow: { R: [-0.13, -0.24, -0.34] },
  grips: { grip: { side: 'R', fixed: true, ...fist([0, 0, 0], [0.35, -0.05, 0.93], [-0.72, 0.62, 0.3]) } },
  props: (B) => ({ coil: { node: coil(B), hand: 'L', move(n) { n.position.set(...COILAT); } } }),
  move: { swing: (n, v) => { const [a, b, c] = v || [0, 0, 0]; n.loop.rotation.set((a + 11) * DEG, b * DEG, c * DEG, 'YXZ'); }, round: (n, v) => { if (v) n.loop.rotation.y += v * DEG; }, size: (n, v) => n.loop.scale.setScalar(v || 1), away: (n, v) => { if (v) n.loop.scale.setScalar(0.001); } }, clips,
};
