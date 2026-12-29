// The lady's pistol: two short barrels one over the other, nickelled and engraved with roses, two little gilt hammers (he
// sees by them what is left), a grip of mother of pearl. It tips open like a coach gun and springs its cases. It was made
// to be hidden: up a sleeve, in a muff, behind a back. Drawn for this game; no maker's pistol.
// The game knows it as `derringer`.   Virgil, AD, 2026-12-27.
import * as THREE from 'three';
import { Sheet, PAINT, bench, side, turned, wears, breathe, V, K, bump, clamp, mixPose, inFingers, pinchFrame, POINT, MM, DEG, TAU } from './arms-kit.js';
import { norm2, loft, squircle, spline, inset, arc, extrude, paint as wearing } from './gun.js';

const U = 7.6, LO = -7.6, HINGE = [0, -17.5, 13], HAM = [0, -1, -17], LONG = 21; // the two bores, the hinge, the hammers' pin, a round's length
const BACKP = [[-31.5, -5], [-39, -16], [-46.5, -30], [-53, -44], [-57.5, -57], [-57, -67]], FRONTP = [[-9, -29], [-16, -35], [-25, -43.5], [-33.5, -52], [-41.5, -61.5], [-48.5, -70.5]], HALFP = [7.6, 9.4, 10.6, 11.2, 11, 8.6];

let kept = null;
function sheet() {
  if (kept) return kept; const S = kept = new Sheet(1868, { gilt: '#b0925a', giltWorn: '#c9ae72', copper: '#a8704a', hole: '#1a171c' });
  const nickel = (g, r, b) => { g.fillStyle = '#a3adad'; g.fillRect(b.z0, b.y0, b.w, b.h); for (let i = 0; i < 40; i++) { g.fillStyle = r() < 0.5 ? '#939ea0' : '#b3bbb9'; g.globalAlpha = 0.5; PAINT.blob(g, r.range(b.z0, b.z1), r.range(b.y0, b.y1), r.range(0.8, 3), 0.5, 9, 4); } g.globalAlpha = 1; };
  const rose = (g, x, y, s, ink) => { g.strokeStyle = ink; g.lineWidth = 0.32 * s; for (let k = 0; k < 3; k++) for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + k * 0.6, r = (2.6 - k * 0.85) * s; g.beginPath(); g.arc(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.62, a - 1.1, a + 1.1); g.stroke(); } };
  const leaf = (g, x, y, a, l, ink) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = ink; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * 0.5, l * 0.34, l, 0); g.quadraticCurveTo(l * 0.5, -l * 0.34, 0, 0); g.fill(); g.restore(); };
  S.region('barrels', [-2, 80], [-19, 21], [0, 0, 820, 400], (g, r, b) => {
    nickel(g, r, b); const ink = '#333a42'; g.fillStyle = ink; g.fillRect(3, -20, 0.6, 42); g.fillRect(4.6, -20, 0.3, 42); g.fillRect(74, -20, 0.6, 42); g.fillRect(72.7, -20, 0.3, 42); g.fillStyle = 'rgba(40,46,56,0.75)'; g.fillRect(-2, -0.7, 82, 1.4); // the line between the two
    for (const [y, d] of [[U, 1], [LO, -1]]) { rose(g, 14, y, 1.5, ink); g.strokeStyle = ink; g.lineWidth = 0.4; g.beginPath(); g.moveTo(18, y); for (let x = 18; x <= 50; x++) g.lineTo(x, y + 2.6 * Math.sin((x - 18) * 0.38) * d); g.stroke(); for (let i = 0; i < 9; i++) leaf(g, 20 + i * 3.5, y + 2.2 * Math.sin((2 + i * 3.5) * 0.38) * d, (i % 2 ? 0.9 : -0.9), 3.4 - i * 0.14, ink); rose(g, 54, y, 1.05, ink); PAINT.scroll(g, 64, y, 3.4, d, ink, 0.4); }
  });
  S.region('frame', [-60, 24], [-76, 24], [0, 410, 420, 500], (g, r, b) => {
    nickel(g, r, b); const ink = '#333a42'; rose(g, -20, -13, 2, ink); PAINT.scroll(g, -10, -22, 3.4, 1, ink, 0.45); PAINT.scroll(g, 4, -23, 2.6, -1, ink, 0.4); PAINT.scroll(g, -26, -4, 3, -1, ink, 0.4); PAINT.scroll(g, -8, 8, 3.4, 1, ink, 0.45);
    for (const [z, y] of [[13, -17.5], [-17, -1]]) { g.fillStyle = 'rgba(22,26,34,0.65)'; g.beginPath(); g.arc(z, y, 3, 0, 7); g.fill(); g.fillStyle = '#c4cbc8'; g.beginPath(); g.arc(z, y, 2.3, 0, 7); g.fill(); g.strokeStyle = '#2a2f38'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(z - 1.6, y - 1.2); g.lineTo(z + 1.6, y + 1.2); g.stroke(); }
  });
  S.region('pearl', [-62, -6], [-74, -2], [430, 410, 390, 500], (g, r, b) => { // clouds of pale colour that lie in each other
    g.fillStyle = '#aaa498'; /* no lighter: in the sun it glows */ g.fillRect(b.z0, b.y0, b.w, b.h); const C = ['#b8b2a3', '#9aa39e', '#b39d94', '#a3ada2', '#bfbaac', '#9f95a3'];
    for (let i = 0; i < 90; i++) { g.fillStyle = C[Math.floor(r() * C.length)]; g.globalAlpha = 0.62; const z = r.range(b.z0, b.z1), y = r.range(b.y0, b.y1); g.save(); g.translate(z, y); g.rotate(0.95 + r.range(-0.4, 0.4)); PAINT.blob(g, 0, 0, r.range(1.6, 5.5), 0.6, 10, 2.4); g.restore(); } g.globalAlpha = 1;
    g.fillStyle = 'rgba(70,60,50,0.6)'; g.beginPath(); g.arc(-38, -39, 3.2, 0, 7); g.fill(); g.fillStyle = '#c9ae72'; g.beginPath(); g.arc(-38, -39, 2.5, 0, 7); g.fill();
  });
  return S;
}
function shell(B, name, empty) {
  const n = 8, L = [wears('#copper', turned([[[5.7, 0.1], [0, 0]], [[5.7, 0.1], [5.7, 1.4], [5, 1.7]], [[5, 1.7], [4.9, 12.5]]], n))];
  L.push(empty ? wears('#hole', turned([[[4.7, 12.5], [0, 8]]], n)) : wears('#lead', turned([[[4.9, 12.5], [4.8, 15.5], [3.4, 19.4], [0, LONG]]], n)));
  return B.loose(name, 'brass', ...L);
}
function build() {
  const S = sheet(), B = bench(S); B.node('barrels', HINGE); B.node('hammerU', HAM); B.node('hammerL', HAM); B.node('trigger', [0, -30, 2]); B.node('heads', [0, 0, 0], 'barrels'); B.node('headU', [0, U, 0], 'heads'); B.node('headL', [0, LO, 0], 'heads');
  const disc = (r, y, z, turn, w, part) => { const g = new THREE.CircleGeometry(r, 10); if (turn) g.rotateY(Math.PI); g.translate(0, y, z); return part ? wears(part, g) : wearing(g, () => w); };
  // ---- the barrels: one block, two bores, a rib with a bead
  const P = (k) => [...arc(0, U, 9.2 + k, 9.2 + k, 0, 180, 7), ...arc(0, LO, 9.2 + k, 9.2 + k, 180, 360, 7)];
  B.add('barrels', 'steel', wears('barrels', extrude(P(0), 75, { bevel: 0, crease: 40 }).translate(0, 0, 38)), wears('barrels', extrude(P(0.9), 5, { bevel: 0.5, crease: 40 }).translate(0, 0, 74.6)), wears('barrels', extrude(P(0.7), 7, { bevel: 0.4, crease: 40 }).translate(0, 0, 4)), wears('barrels', side([[8, U + 8.6], [8, U + 11.4], [70, U + 10.4], [70, U + 8.6]], 4.6, { bevel: 0.4 })),
    ...[U, LO].flatMap((y) => [disc(5.1, y, 77.3, false, -0.95), disc(6.4, y, 77.2, false, 0.9), disc(5.6, y, 0.1, true, -0.95)]), wears('barrels', side([[7, -17], [17, -17], [18.5, -20.5], [13, -23], [7.5, -20.5]], 7.4, { bevel: 0.4 })));
  B.add('barrels', 'brass', wears('#giltWorn', new THREE.SphereGeometry(2.2, 7, 5).translate(0, U + 12.4, 66)));
  B.add('headU', 'brass', wears('#copper', turned([[[0, -0.3], [2, -0.35]], [[2, -0.35], [5.5, -0.1]]], 9).translate(0, U, 0))); B.add('headL', 'brass', wears('#copper', turned([[[0, -0.3], [2, -0.35]], [[2, -0.35], [5.5, -0.1]]], 9).translate(0, LO, 0)));
  // ---- the frame: a standing breech, an arm forward to the hinge, the back of the grip
  B.add('gun', 'steel', wears('frame', side([[17.5, -17.2], [19.6, -20.6], [16.6, -25], [6, -27], [-4, -29.5], [-9, -30.6], [-31, -30], [-34.5, -9], [-29, 2], [-20.4, 11.5], [-14, 17.2], [-8, 18.6], [-0.6, 17.6], [-0.6, -17.4], [7, -18]], 15.6, { bevel: 1.1, wear: 0.7, crease: 40 })), wears('frame', side([[7.5, -25.5], [9, -31], [5.5, -36.4], [-1, -36.6], [-6, -28]], 8.4, { bevel: 0.8, wear: 0.6 })),
    wears('frame', turned([[[10.4, -7, 0.2], [11.4, -4], [11.4, -0.7, 0.6]]], 14).translate(0, U - 1.4, 0)));
  const back = spline([[-29, -2], ...BACKP], 1), front = spline([...FRONTP].reverse(), 1), out = [...back, [-54.5, -72], ...front];
  B.add('gun', 'steel', wears('frame', side(out, 7.5, { holes: [inset(out, 2.1)], bevel: 0.5, wear: 0.6, crease: 60 })));
  const X = V(-1, 0, 0), rings = BACKP.map((b, i) => { const f = FRONTP[i], d = norm2([f[0] - b[0], f[1] - b[1]]), len = Math.hypot(f[0] - b[0], f[1] - b[1]), u = V(0, d[1], d[0]), c = V(0, (b[1] + f[1]) / 2, (b[0] + f[0]) / 2); return Array.from({ length: 12 }, (_, j) => { const [p, q] = squircle((j / 12) * TAU, 2.4); return c.clone().addScaledVector(u, (len / 2 - 0.5) * p).addScaledVector(X, HALFP[i] * q); }); });
  B.add('gun', 'walnut', wears('pearl', loft(rings, { startFlat: true, endFlat: true })));
  // ---- two hammers side by side, gilt, their spurs crossed with lines; a stud of a trigger
  for (const [n, x] of [['hammerU', 4], ['hammerL', -4]]) B.add(n, 'brass', wears('#gilt', side([[-14, 12.6], [-17, 15], [-21, 15.4], [-25, 17.5], [-29.5, 22], [-32, 21.4], [-31, 16.6], [-27.6, 11.6], [-24, 7], [-22.4, -1], [-14, -1]], 5.6, { bevel: 0.6, crease: 40 }).translate(x, 0, 0)), wears('#giltWorn', new THREE.BoxGeometry(5.2, 1.2, 6.4).rotateX(0.82).translate(x, 20.1, -27.6)));
  B.add('trigger', 'brass', wears('#gilt', side([[5, -30], [9.6, -31.5], [11.6, -35.5], [10.6, -38.6], [8.6, -36.6], [6, -35], [3, -34]], 4, { bevel: 0.4 })));
  return B;
}

export const LOAD = { x: 0.052, y: 0.044, z: 0.012, yaw: -2, pitch: 24, roll: 34 }; // how it is held while it is open
const AWAYTHUMB = { f: [[10, 40, 24, 8], [77, 96, 47, 1], [80, 99, 49, -3], [83, 103, 70, -6]], t: [12, 30, -70, 6, 6] }; // the thumb lifted off so he sees the two holes
const COCK = -0.72, GATE = { head: [0, 0, -LONG - 2], way: [0, 0, 1], spin: 74, by: POINT };
const AWAY = { eye: [0.19, -0.26, -0.02], q: [-50, -10, 40], pose: POINT.hold };
const FLAT = { f: [[2, 7, 5, 9], [4, 9, 7, 2], [7, 12, 8, -5], [12, 16, 10, -11]], t: [-8, 28, -14, 4, 6] }; // the hand thrown open
const PALMOUT = { eye: [0.292, 0.000, 0.055], q: [-16, 74, -8], pose: FLAT };

/** The clip of a shot. k: which barrel. A little gun that bites: it flips up and is back at once. */
const shot = (k) => ({ len: 0.3, moments: { shot: 0 }, fn(s, t) {
  if (k) s.part.hammerU = 1; s.part[k ? 'hammerL' : 'hammerU'] = K(t, [[0, 0.4], [0.012, 1]]); s.part.trigger = s.squeeze = K(t, [[0, 1], [0.06, 1], [0.13, 0, 'smooth']]);
  s.pitch = K(t, [[0, 0], [0.034, k ? 24 : 21, 'snap'], [0.06, 19, 'smooth'], [0.17, -3.4, 'smooth'], [0.3, 0, 'smooth']]); s.yaw = K(t, [[0, 0], [0.034, k ? 5 : -5, 'snap'], [0.2, 0, 'smooth']]); s.roll = K(t, [[0, 0], [0.034, k ? 8 : -9, 'snap'], [0.2, 1, 'smooth'], [0.3, 0, 'smooth']]);
  s.gp = K(t, [[0, [0, 0, 0]], [0.034, [-0.004, 0.016, -0.052], 'snap'], [0.07, [-0.003, 0.012, -0.044]], [0.19, [0, -0.004, 0.006], 'smooth'], [0.3, [0, 0, 0], 'smooth']]); s.loose = 0.7 * bump(t, 0, 0.034, 0.18); s.elbR = [0, -0.02 * bump(t, 0.01, 0.06, 0.24), 0];
} });
/** Tipped open, the fired cases sprung over his shoulder, the new ones in together, snapped shut by the wrist, both hammers drawn with the thumb. n: how many were fired. */
const reload = (n) => ({ len: 1.1, moments: { open: 0.15, out: 0.21, in: 0.55, shut: 0.79, cocked: 0.95, home: 1.05 }, fn(s, t) {
  const w = K(t, [[0, 0], [0.12, 1.06, 'smooth'], [0.17, 1, 'smooth'], [0.8, 1], [0.98, 0, 'smooth']]), knock = bump(t, 0.145, 0.165, 0.26), flick = bump(t, 0.17, 0.215, 0.36), hit = K(t, [[0.5, 0], [0.55, 1, 'in3'], [0.66, 0, 'smooth']]), shut = bump(t, 0.7, 0.79, 0.9, 'in2');
  s.gp = [LOAD.x * w, LOAD.y * w + 0.018 * flick - 0.006 * hit - 0.008 * knock, LOAD.z * w - 0.012 * flick + 0.008 * hit]; s.yaw = LOAD.yaw * w; s.roll = LOAD.roll * w; s.pitch = LOAD.pitch * w + 13 * flick - 4 * knock - 4 * hit + K(t, [[0.64, 0], [0.72, -13, 'smooth'], [0.79, 9, 'in2'], [0.86, 0, 'smooth']]);
  s.part.barrels = K(t, [[0.11, 0], [0.165, 1.08, 'out'], [0.2, 0.96, 'smooth'], [0.24, 1, 'smooth'], [0.71, 1], [0.79, 0, 'in2']]); s.roll += 5 * shut;
  s.part.headU = t < 0.21 || t >= 0.56 ? 1 : 0; s.part.headL = (n > 1 ? t < 0.21 || t >= 0.56 : true) ? 1 : 0;
  const c = K(t, [[0.86, 1], [0.95, 0, 'in2']]); s.part.hammerU = c; s.part.hammerL = n > 1 ? c : 0;
  s.fly = { case1: { t: t - 0.21, v: [-0.22, 0.95, -0.62], spin: 21, life: 0.45 }, ...(n > 1 ? { case2: { t: t - 0.21, v: [0.20, 1.15, -0.5], spin: -17, axis: [1, -0.3, 0.2], life: 0.45 } } : {}) };
  s.show.round1 = t > 0.3 && t < 0.56; s.show.round2 = n > 1 && s.show.round1; const push = K(t, [[0.49, 0], [0.55, 1, 'in2']]); s.round = { at: (POINT.far ?? 21) * push };
  const low = { eye: [0.215, -0.29, 0.05], q: [-34, -36, 34], pose: POINT.hold }; s.L = [[0.26, low], [0.45, { g: 'load', off: [0, 4, -16] }, 'smooth', [0.01, -0.01, -0.01]], [0.5, { g: 'load', pose: POINT.hold }, 'in2'], [0.55, { g: 'load', pose: POINT.push }, 'in2'], [0.6, { g: 'load', pose: POINT.push }], [0.66, { g: 'load', off: [20, 8, -22], pose: POINT.open }, 'smooth'], [0.82, low, 'smooth', [0.02, 0, -0.01]]];
  s.R = [[0.04, 'grip'], [0.12, { g: 'grip', to: [AWAYTHUMB, 1] }, 'smooth'], [0.7, { g: 'grip', to: [AWAYTHUMB, 1] }], [0.78, 'grip', 'smooth'], [0.86, 'spur0', 'smooth'], [0.95, 'spur1', 'in2'], [0.98, 'spur1'], [1.06, 'grip', 'smooth']]; s.elbR = [0, 0.012 * flick, 0]; s.pitch += 4 * bump(t, 0.86, 0.95, 1.05, 'smooth');
} });
const gone = (s, w) => { s.gp = [-0.055 * w, -0.045 * w - 0.20 * w * w, -0.165 * w]; s.yaw = -64 * w; s.pitch = -28 * w; s.roll = -30 * w; s.elbR = [-0.05 * w, -0.05 * w, -0.03 * w]; }; // behind the back
const sway = (t, len) => { const a = (t / len) * TAU; return { ...PALMOUT, eye: [PALMOUT.eye[0] + 0.004 * Math.sin(a), PALMOUT.eye[1] + 0.005 * Math.sin(a * 2 + 0.4), PALMOUT.eye[2]], q: [PALMOUT.q[0] + 2.4 * Math.sin(a - 0.5), PALMOUT.q[1] + 1.6 * Math.sin(a * 2), PALMOUT.q[2] + 2 * Math.sin(a + 0.6)], pose: mixPose(FLAT, { f: FLAT.f.map(([a1, b, c, d]) => [a1 + 10, b + 12, c + 8, d * 0.6]), t: FLAT.t }, 0.35 + 0.35 * Math.sin(a - 0.8)) }; };
const hold = (up, lo) => ({ ...breathe(2.2, 0.9), fn(s, t) { breathe(2.2, 0.9).fn(s, t); s.part.hammerU = up; s.part.hammerL = lo; s.roll += 1.2 * Math.sin((t / 2.2) * TAU + 1); } });
const clips = {
  idle: hold(0, 0), idle1: hold(1, 0), idle0: hold(1, 1), fire: shot(0), fireB: shot(1), reload: reload(2), reloadOne: reload(1),
  // It is out of the sleeve before the arm is up: 0.12.
  draw: { len: 0.18, moments: { out: 0.02, ready: 0.12 }, fn(s, t) { s.gp = K(t, [[0, [0.030, -0.170, -0.060]], [0.06, [0.012, -0.030, 0.010], 'out'], [0.12, [0, 0.006, 0.004], 'smooth'], [0.18, [0, 0, 0], 'smooth']]); s.pitch = K(t, [[0, 64], [0.07, 12, 'out'], [0.12, -4, 'smooth'], [0.18, 0, 'smooth']]); s.roll = K(t, [[0, -46], [0.08, -8, 'out'], [0.13, 3, 'smooth'], [0.18, 0, 'smooth']]); s.yaw = K(t, [[0, 26], [0.09, 2, 'out'], [0.18, 0, 'smooth']]); s.loose = 0.8 * bump(t, 0, 0.05, 0.12); } },
  dry: { len: 0.3, moments: { click: 0 }, fn(s, t) { s.part.hammerU = s.part.hammerL = 1; s.part.trigger = s.squeeze = K(t, [[0, 1], [0.05, 1], [0.1, 0, 'smooth'], [0.13, 0], [0.155, 1, 'out'], [0.21, 0, 'smooth']]); const a = bump(t, 0, 0.02, 0.1) + bump(t, 0.14, 0.16, 0.26); s.pitch = -3 * a; s.gp = [0, -0.003 * a, 0]; s.roll = 7 * bump(t, 0.05, 0.13, 0.3, 'smooth'); } },
  // Mouse 2: behind the back with it, and the other hand comes up open. See? Nothing.
  hide: { len: 0.2, moments: { hidden: 0.15 }, fn(s, t) { gone(s, K(t, [[0, 0], [0.15, 1, 'smooth']])); s.L = [[0.02, { ...AWAY, pose: FLAT }], [0.2, sway(0, 2.6), 'smooth', [0.02, 0, -0.01]]]; } },
  hidden: { len: 2.6, loop: true, fn(s, t) { gone(s, 1); s.L = [[0, sway(t, 2.6)]]; } },
  show: { len: 0.2, moments: { ready: 0.12 }, fn(s, t) { gone(s, K(t, [[0, 1], [0.1, -0.05, 'smooth'], [0.17, 0, 'smooth']])); s.L = [[0, sway(0, 2.6)], [0.13, { ...AWAY, pose: FLAT }, 'in2']]; } },
};
const TRIG = [-1, -35, 11], POSE = { f: [[24, 74, 40, 0], [71, 89, 47, 0], [71, 89, 47, 1], [28, 61, 62, 5]], t: [33.7, 3.1, -124.2, 20.8, 7.2] };
const grip = (thumb) => ({ side: 'R', k: [-31, -57, -37], fingers: [-0.23, -0.44, 0.87], back: [-0.97, 0, -0.24], trigger: true, pose: POSE, solve: { from: [20, 24, 10], first: [24, 66, 36, 2], trig: TRIG, thumb: { span: [26, 26, 40, 24, 30], ...thumb } } });
export default {
  id: 'derringer', made: '2026-12-27', name: "the lady's pistol", hold: [0, -30, -30], build, rest: { at: [0.112, -0.140, -0.385], turn: [0.05, 0.16, 0.02] }, holds: ['idle0', 'idle1', 'idle'],
  marks: { muzzle: ['barrels', [0, U, 78]], muzzleB: ['barrels', [0, LO, 78]] }, start: { R: 'grip', L: AWAY }, elbow: { R: [-0.13, -0.24, -0.34] },
  grips: { grip: grip({ at: [14, -6, -20], up: [1, 0.15, 0], nat: [33, 3, -110, 21, 10] }), spur0: grip({ at: [0, 22, -31], up: [0, 0.8, 0.5], nat: [-16.9, 43, -63.7, 26, 46] }), spur1: grip({ at: [0, 9, -41], up: [0, 0.75, 0.6], nat: [-9.3, 31, -43.4, 36, 52] }), load: { side: 'L', on: 'barrels', pinch: GATE, pose: POINT.hold } },
  props: (B) => { const [q] = pinchFrame('L', GATE), up = V(0, 1, 0).applyQuaternion(q.clone().invert()), two = (y) => ({ ...POINT, head: [POINT.head[0] - up.x * y, POINT.head[1] + up.y * y, POINT.head[2] + up.z * y] });
    return { round1: inFingers(shell(B, 'round1'), 'L', 0, 'round', two(U)), round2: inFingers(shell(B, 'round2'), 'L', 0, 'round', two(LO)), case1: { node: shell(B, 'case1', true), fly: 'muzzle' }, case2: { node: shell(B, 'case2', true), fly: 'muzzleB' } }; },
  move: { barrels: (n, v) => { n.barrels.rotation.x = 52 * DEG * v; }, hammerU: (n, v) => { n.hammerU.rotation.x = COCK * (1 - v); }, hammerL: (n, v) => { n.hammerL.rotation.x = COCK * (1 - v); }, trigger: (n, v) => { n.trigger.position.z = (2 - 2.4 * v) * MM; }, headU: (n, v) => n.headU.scale.setScalar(Math.max(0.001, v)), headL: (n, v) => n.headL.scale.setScalar(Math.max(0.001, v)) }, clips,
};
for (const c of Object.values(clips)) { const f = c.fn; c.fn = (s, t) => { s.part.headU = s.part.headL = 1; f(s, t); }; }
