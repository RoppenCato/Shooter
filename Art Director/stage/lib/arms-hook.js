// The butcher's hook: a barrel of a grip in dark hickory, bound with two brass bands, and out between his fingers a hook of steel
// as thick as a pencil, its belly brown, its point kept as a needle. One hand; the left hangs down. Quick rips from the
// right and down from the left, and an arm's length out, over his collar, and home with him. The game knows it as `hook`.
// Virgil, AD, 2026-12-30.
import * as K0 from './arms-kit.js';
import { swing, rod } from './arms-swing.js';
const { Sheet, PAINT, WOODS, bench, turned, wears, side, K, ring, TAU } = K0;

export const HELD = { at: [0.205, -0.175, -0.45], turn: [4, 50, -14] };
const REACH = 222, R0 = 54; // how far out its bend goes, how wide the bend is
// the line of the hook, x to his left, z out from the fist
const LINE = [[0, 0, 6], [0, 0, 60], [-3, 0, 112], [-8, 0, 142], ...Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (1.06 - (i / 8) * 1.2); return [R0 - 4 + Math.cos(a) * (R0 + 4), 0, REACH - R0 + Math.sin(a) * R0]; }), [R0 * 2 - 1, 0, 124], [R0 * 2 + 4, 0, 100]];
function paint() {
  const S = new Sheet(1874, { iron: '#5b5a58' });
  S.region('grip', [-60, 60], [0, 92], [0, 0, 300, 260], (g, R, b) => { PAINT.wood(g, R, b, WOODS.dark, { line: () => 46, n: 60 }); g.fillStyle = WOODS.dark.worn; g.globalAlpha = 0.5; for (let i = 0; i < 6; i++) PAINT.blob(g, R.range(-40, 40), R.range(8, 84), 7, 0.5, 11, 1.8); g.globalAlpha = 1; for (let i = 0; i < 4; i++) { g.fillStyle = '#1e1413'; g.fillRect(-30 + i * 17 + 3 * R(), 10 + 50 * R(), 9, 1.4); } }, false);
  S.region('hook', [0, 480], [0, 34], [0, 270, 1024, 120], (g, R, b) => { // unrolled along its line: brown at the root, bright towards the point
    g.fillStyle = '#5a5552'; g.fillRect(b.z0, b.y0, b.w, b.h); for (let i = 0; i < 150; i++) { const z = R() * 480; g.fillStyle = z < 260 ? ['#4a4341', '#6a4a3a', '#59493f'][Math.floor(R() * 3)] : ['#77797a', '#6a6a69'][Math.floor(R() * 2)]; g.globalAlpha = 0.55; PAINT.blob(g, z, R() * 34, R.range(1.5, 5), 0.6, 9, 3); } g.globalAlpha = 1;
    for (const [z, k] of [[318, '#7f8485'], [362, '#9ba2a2'], [408, '#bcc5c3']]) { g.fillStyle = k; g.beginPath(); g.moveTo(480, 34); g.lineTo(480, 0); for (let y = 0; y <= 34; y += 3) g.lineTo(z + 14 * R(), y); g.fill(); }
    g.strokeStyle = '#d6dcd8'; g.lineWidth = 0.7; for (let i = 0; i < 12; i++) { const z = 330 + R() * 120, y = R() * 34; g.beginPath(); g.moveTo(z, y); g.lineTo(z + 14, y + 4); g.stroke(); } // the stone's scratches
  }, false);
  return S;
}
function build() {
  const B = bench(paint()); B.node('iron', [0, 0, 0]);
  // the grip lies along y, across the palm
  const up = (g) => g.rotateX(-Math.PI / 2), body = turned([[[0, -56], [8, -56]], [[8, -56], [12.4, -53], [13.4, -46], [14.6, -20], [15.2, 0], [14.6, 20], [13.4, 46], [12.4, 53], [8, 56]], [[8, 56], [0, 56]]], 12); wears('grip', body); body.userData.lay = (x, y, z, u) => [y, u * 92];
  const turnedUp = up(body); turnedUp.userData.lay = body.userData.lay; turnedUp.userData.part = 'grip'; B.add('gun', 'walnut', turnedUp);
  B.add('gun', 'brass', ...[-44, 44].map((z) => wears('#brassWorn', up(turned([[[13.2, z - 4], [15, z - 3.4], [15, z + 3.4], [13.2, z + 4]]], 12)))));
  const h = rod(LINE, (u) => (u < 0.03 ? 8 : u < 0.6 ? 6.8 - 0.8 * u : 6.4 * Math.max(0.05, 1 - (Math.max(0, u - 0.6) / 0.4) ** 1.5)), 7, 34); wears('hook', h); h.userData.lay = (x, y, z, u, v) => [v * 470, u * 34];
  B.add('iron', 'steel', h, wears('#dark', turned([[[15.4, 12], [12, 17], [6.4, 19]]], 10)));
  // the maker's plate of a slaughterhouse: a little steer's head riveted under the band
  void side; void TAU; return B;
}

const { rest, path, elbow, away, idle } = swing(HELD), N3 = [0, 0, 0];
const alone = (c) => ({ ...c, fn(s, t) { c.fn(s, t); away(s); } });
const clips = {
  idle: alone(idle(2.4, 1.3, 1.5, (s, a) => { s.loose = 0.08 + 0.06 * Math.sin(a - 0.4); })),
  // Out round his side, point first, and torn across to the left. It bites at 0.1.
  fire: alone({ len: 0.3, moments: { hit: 0.1 }, fn(s, t) {
    path(s, t, [[0, null, null], [0.05, [0.300, -0.085, -0.37], [-66, 26, -24], 'out'], [0.1, [0.120, -0.075, -0.56], [-20, 10, -14], 'in2'], [0.15, [0.010, -0.120, -0.47], [34, 10, 0], 'out'], [0.185, [0.000, -0.140, -0.42], [48, 20, 6], 'smooth'], [0.3, null, null, 'smooth']]); s.yaw += 3 * ring(t, 0.1, 20, 20);
    elbow(s, t, [[0, N3], [0.05, [0.05, 0.03, 0.05], 'out'], [0.11, [-0.02, 0.02, -0.10], 'in2'], [0.18, [-0.06, 0, -0.02], 'smooth'], [0.3, N3, 'smooth']]);
  } }),
  // And down from the left, the back of the hand up, the point like a beak.
  fireB: alone({ len: 0.3, moments: { hit: 0.1 }, fn(s, t) {
    path(s, t, [[0, null, null], [0.05, [0.020, 0.030, -0.42], [34, 66, 62], 'out'], [0.1, [0.090, -0.030, -0.57], [10, 14, 74], 'in2'], [0.15, [0.215, -0.170, -0.45], [-16, -24, 76], 'out'], [0.185, [0.240, -0.200, -0.42], [-22, -20, 66], 'smooth'], [0.3, null, null, 'smooth']]); s.pitch += 3 * ring(t, 0.1, 20, 20);
    elbow(s, t, [[0, N3], [0.05, [-0.05, 0.06, -0.04], 'out'], [0.11, [-0.02, 0.05, -0.12], 'in2'], [0.18, [0.03, 0, 0], 'smooth'], [0.3, N3, 'smooth']]);
  } }),
  // An arm's length out and over his collar (0.18), a jerk as the slack goes, and he comes along (home at 0.4).
  alt: alone({ len: 0.75, moments: { hit: 0.18, home: 0.4 }, fn(s, t) {
    path(s, t, [[0, null, null], [0.09, [0.270, -0.030, -0.34], [-14, 78, 16], 'out'], [0.18, [0.085, -0.030, -0.66], [4, 4, 70], 'in2'], [0.225, [0.090, -0.045, -0.63], [4, 14, 74], 'out'], [0.4, [0.235, -0.165, -0.285], [22, 34, 52], 'in2'], [0.47, [0.245, -0.180, -0.275], [26, 30, 48], 'out'], [0.75, null, null, 'smooth']]); s.pitch += 2.4 * ring(t, 0.4, 13, 11); s.yaw += 2 * ring(t, 0.225, 24, 14);
    elbow(s, t, [[0, N3], [0.09, [0.05, 0.05, 0.05], 'out'], [0.19, [-0.04, 0.03, -0.17], 'in2'], [0.42, [0.05, -0.02, 0.09], 'in2'], [0.75, N3, 'smooth']]);
  } }),
  // Off his belt, once round in the hand like a watch on its chain, and shut in the fist (0.19).
  draw: alone({ len: 0.26, moments: { home: 0.19 }, fn(s, t) {
    path(s, t, [[0, [0.25, -0.50, -0.34], [30, -40, 60]], [0.05, [0.245, -0.33, -0.38], [22, -6, 40], 'out'], [0.16, [0.205, -0.155, -0.45], [2, 64, -20], 'smooth'], [0.21, [0.205, -0.180, -0.45], [5, 46, -12], 'smooth'], [0.26, null, null, 'smooth']]); s.loose = 0.8 * K0.bump(t, 0.03, 0.09, 0.19);
  } }),
};
export default {
  id: 'hook', made: '2026-12-30', name: "the butcher's hook", hold: [0, 0, 0], build, rest, marks: { tip: ['iron', LINE[LINE.length - 1]], lip: ['iron', [R0, 0, REACH]] }, start: { R: 'grip', L: 'grip' }, elbow: { R: [-0.13, -0.24, -0.34] },
  grips: { grip: { side: 'R', k: [-27, 0, 26], fingers: [0.05, 0.06, 1], back: [-1, 0, 0.05], pose: { f: [[40, 60, 30, 6], [50, 65, 40, 6], [52, 65, 40, -6], [50, 60, 40, -7]], t: [10, 5, -40, 10, 20] }, solve: { skip: ['iron'], from: [-6, 6, 6], thumb: { at: [9, 26, -6], up: [0.9, 0, -0.45] } } } },
  move: {}, clips,
};
