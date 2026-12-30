// The hayfork: a long ash shaft gone grey, a forged head with three tines as long as a forearm, their points rubbed bright by ten
// summers of hay; some of the last of it still hangs on them. Held low like a bayonet: a stab where the shaft runs through
// the left hand, and a run with the whole man behind it, that ends with a heave. The game knows it as `hayfork`.
// Virgil, AD, 2026-12-30.
import * as K0 from './arms-kit.js';
import { swing, onShaft, rod } from './arms-swing.js';
const { Sheet, PAINT, bench, limb, wears, K, ring, bump, clamp } = K0;

const ASH = { base: '#8d7a5c', dark: '#64543f', light: '#a5916f', worn: '#c4ab80' }, NECK = 628, LONG = 1010, WIDE = 104;
export const HELD = { at: [0.205, -0.190, -0.34], turn: [6, 1, 14] };
function paint() {
  const S = new Sheet(1868, { iron: '#4a4440', ironDark: '#312c2b', rust: '#6e4632', straw: '#b8953f', strawPale: '#cdb061' });
  S.region('shaft', [-340, 650], [-20, 20], [0, 0, 1024, 130], (g, R, b) => {
    PAINT.wood(g, R, b, ASH, { n: 46 }); g.strokeStyle = '#4b3d2d'; g.lineWidth = 0.9; for (let i = 0; i < 9; i++) { const z = R.range(-320, 520), y = R.range(-14, 14); g.beginPath(); g.moveTo(z, y); g.lineTo(z + 24 + 50 * R(), y + R.range(-1.5, 1.5)); g.stroke(); } // dry cracks
    g.fillStyle = ASH.worn; g.globalAlpha = 0.55; for (const z of [0, 110, 200, 300]) PAINT.blob(g, z, 3, 11, 0.5, 13, 5); g.globalAlpha = 1; g.fillStyle = 'rgba(30,22,18,0.6)'; g.fillRect(612, -20, 12, 40);
    g.fillStyle = '#8a5a48'; g.fillRect(452, -20, 30, 40); g.fillStyle = '#6f4639'; g.fillRect(452, -20, 3, 40); g.fillRect(479, -20, 3, 40); // a band of old barn paint, so nobody takes it home
  });
  S.region('iron', [560, 1030], [-120, 120], [0, 130, 1024, 420], (g, R, b) => {
    g.fillStyle = '#4a4440'; g.fillRect(b.z0, b.y0, b.w, b.h); for (let i = 0; i < 260; i++) { g.fillStyle = ['#3c3735', '#574e47', '#6a4635', '#5c4136'][Math.floor(R() * 4)]; g.globalAlpha = 0.55; PAINT.blob(g, R.range(b.z0, b.z1), R.range(b.y0, b.y1), R.range(1.5, 6), 0.6, 9, 2.6); } g.globalAlpha = 1;
    const e = [[860, '#5d5a57'], [905, '#7d7f7f'], [950, '#a3a8a8']]; for (const [z, k] of e) { g.fillStyle = k; g.beginPath(); g.moveTo(1030, b.y1); g.lineTo(1030, b.y0); for (let y = b.y0; y <= b.y1; y += 6) g.lineTo(z + 14 * R(), y); g.fill(); } // rubbed bright towards the points
  }, false);
  return S;
}
function build() {
  const B = bench(paint()); B.node('hay', [0, 6, 800]);
  B.add('gun', 'walnut', wears('shaft', limb([[-332, -3, 8, 8, 2.2], [-326, -3, 13, 12.6, 2.2], [-240, -1.4, 13.4, 13, 2.2], [-80, 0, 13.8, 13.2, 2.2], [0, 0, 13.6, 13, 2.2], [160, 0, 13.8, 13.2, 2.2], [320, 0, 13.6, 13, 2.2], [500, 0.6, 14, 13.2, 2.2], [632, 0, 13, 12.6, 2.2]], { sides: 10 })));
  // the head: a socket with two rivets, the yoke, three tines with a little belly
  const T = (x) => { const s = Math.sign(x), a = Math.abs(x); return rod(a ? [[s * 4, 0, NECK + 26], [s * 34, -2, NECK + 38], [s * 80, -4, NECK + 58], [s * (a + 2), -6, NECK + 100], [s * a, -9, NECK + 200], [s * (a - 3), -4, NECK + 300], [s * (a - 7), 9, LONG]] : [[0, 0, NECK + 24], [0, -3, NECK + 70], [0, -8, NECK + 200], [0, -4, NECK + 310], [0, 10, LONG + 18]], (u) => (u < 0.05 ? 10 : 9.6 - 3.8 * u - (u > 0.84 ? (u - 0.84) * 26 : 0)), 6, 14); };
  B.add('gun', 'steel', wears('iron', limb([[566, 0, 14.6, 14.2, 2.2], [572, 0, 16, 15.4, 2.2], [612, 0, 16.4, 15.8, 2.2], [640, 0, 14.6, 13.6, 2.4], [656, 0, 12, 11.4, 3], [668, -1, 10, 10, 3]], { sides: 10 })), ...[-WIDE, 0, WIDE].map((x) => wears('iron', T(x))), ...[586, 604].flatMap((z) => [1, -1].map((s) => wears('#bright', rod([[s * 15, 0, z], [s * 17.4, 0, z]], [3, 2.2], 6, 1)))));
  // the hay on it: a wisp over the left and the middle tine, that nods as he moves
  const R = B.sheet.R, by = { straw: [], strawPale: [] }; for (let i = 0; i < 17; i++) { const x = 6 + R() * 84, z = 770 + R() * 80, a = (R() - 0.5) * 2.4, l = 46 + R() * 74, dx = Math.sin(a) * l, dz = Math.cos(a) * l * 0.6, d = 12 + R() * 34; by[R() < 0.6 ? 'straw' : 'strawPale'].push(rod([[x - dx, -8 - d, z - dz], [x, 4 + R() * 8, z], [x + dx, -10 - d * R(), z + dz]], [0.7, 1.3, 0.6], 3, 3)); }
  B.add('hay', 'walnut', ...by.straw.map((g) => wears('#straw', g)), ...by.strawPale.map((g) => wears('#strawPale', g)));
  return B;
}

const { rest, path, elbow, lean, idle } = swing(HELD), N3 = [0, 0, 0];
/** The shaft runs through the left hand: so many mm of it since the hold. */
const through = (s, t, keys) => { s.L = [[0, { g: 'fore', off: [0, 0, -K(t, keys)] }]]; };
const hay = (s, t, keys) => { s.part.hay = K(t, keys); };
const clips = {
  idle: idle(2.6, 1.2, 0.9, (s, a) => { s.part.hay = 3 * Math.sin(a - 1.1); }),
  // Back to the hip, and in to the yoke. It lands at 0.16; the points shiver, and it is torn out.
  fire: { len: 0.6, moments: { hit: 0.16 }, fn(s, t) {
    path(s, t, [[0, null, null], [0.075, [0.235, -0.205, -0.225], [5, 1, 20], 'out'], [0.09, [0.235, -0.205, -0.225], [5, 1, 20]], [0.16, [0.105, -0.150, -0.60], [5, 3, 2], 'in2'], [0.21, [0.100, -0.155, -0.615], [5, 1.5, 0], 'out'], [0.30, [0.190, -0.190, -0.36], [6, 3, 12], 'out'], [0.6, null, null, 'smooth']]);
    through(s, t, [[0, 0], [0.075, -70, 'out'], [0.09, -70], [0.16, 175, 'in2'], [0.21, 185, 'out'], [0.31, 10, 'out'], [0.6, 0, 'smooth']]); s.pitch += 1.5 * ring(t, 0.16, 24, 14); s.roll += 2 * ring(t, 0.16, 19, 12); hay(s, t, [[0, 0], [0.09, 16, 'out'], [0.17, -30, 'smooth'], [0.3, 24, 'smooth'], [0.45, -8, 'smooth'], [0.6, 0, 'smooth']]);
    elbow(s, t, [[0, N3], [0.09, [0.03, 0, 0.08], 'out'], [0.17, [-0.03, 0.02, -0.14], 'in2'], [0.6, N3, 'smooth']]); lean(s, t, [[0, N3], [0.09, [0, 0, -0.05], 'out'], [0.17, [0, 0, 0.05], 'in2'], [0.6, N3, 'smooth']]);
  } },
  // The next one: higher, the tines standing on edge, turned as they go in.
  fireB: { len: 0.6, moments: { hit: 0.16 }, fn(s, t) {
    path(s, t, [[0, null, null], [0.075, [0.225, -0.155, -0.23], [8, -5, -34], 'out'], [0.09, [0.225, -0.155, -0.23], [8, -5, -36]], [0.16, [0.090, -0.105, -0.60], [7, 0, -72], 'in2'], [0.21, [0.085, -0.108, -0.615], [7, -1.5, -80], 'out'], [0.30, [0.185, -0.170, -0.36], [7, 4, -26], 'out'], [0.6, null, null, 'smooth']]);
    through(s, t, [[0, 0], [0.075, -70, 'out'], [0.09, -70], [0.16, 175, 'in2'], [0.21, 185, 'out'], [0.31, 10, 'out'], [0.6, 0, 'smooth']]); s.pitch += 1.5 * ring(t, 0.16, 24, 14); s.roll += 2 * ring(t, 0.16, 19, 12); hay(s, t, [[0, 0], [0.09, 16, 'out'], [0.17, -30, 'smooth'], [0.3, 24, 'smooth'], [0.45, -8, 'smooth'], [0.6, 0, 'smooth']]);
    elbow(s, t, [[0, N3], [0.09, [0.03, 0.02, 0.08], 'out'], [0.17, [-0.03, 0.04, -0.14], 'in2'], [0.6, N3, 'smooth']]); lean(s, t, [[0, N3], [0.09, [0, 0, -0.05], 'out'], [0.17, [0, 0.02, 0.05], 'in2'], [0.6, N3, 'smooth']]);
  } },
  // The run: locked at the hip, two steps, and in with the whole man behind it (0.3); then up, as one lifts hay, and off.
  alt: { len: 1.05, moments: { run: 0.06, hit: 0.3, heave: 0.5 }, fn(s, t) {
    const step = Math.abs(Math.sin(clamp((t - 0.06) / 0.24) * Math.PI * 2));
    path(s, t, [[0, null, null], [0.08, [0.215, -0.225, -0.255], [4, 2, 24], 'out'], [0.26, [0.195, -0.215, -0.30], [5, 1, 10], 'smooth'], [0.3, [0.150, -0.175, -0.47], [5, 3, 2], 'in2'], [0.345, [0.165, -0.195, -0.36], [5, 0, -2], 'out'], [0.5, [0.150, -0.110, -0.42], [6, 30, -6], 'smooth'], [0.62, [0.175, -0.120, -0.40], [18, 25, 58], 'smooth'], [0.74, [0.190, -0.160, -0.37], [8, 8, 20], 'smooth'], [1.05, null, null, 'smooth']]);
    s.gp[1] += 0.018 * step * clamp((0.3 - t) * 20); s.pitch += 2.2 * ring(t, 0.3, 17, 9) + 1.6 * ring(t, 0.62, 14, 12);
    through(s, t, [[0, 0], [0.08, -50, 'out'], [0.26, -40, 'smooth'], [0.3, 60, 'in2'], [0.36, 40, 'out'], [0.5, 90, 'smooth'], [0.66, 60, 'smooth'], [1.05, 0, 'smooth']]); hay(s, t, [[0, 0], [0.1, 20, 'out'], [0.28, 26, 'smooth'], [0.33, -34, 'smooth'], [0.52, 20, 'smooth'], [0.66, -26, 'smooth'], [0.82, 10, 'smooth'], [1.05, 0, 'smooth']]);
    elbow(s, t, [[0, N3], [0.09, [0.02, -0.02, 0.05], 'out'], [0.32, [0, 0, -0.06], 'in2'], [0.52, [0, 0.03, -0.05], 'smooth'], [1.05, N3, 'smooth']]);
  } },
  // Up from beside him, the tines high; they come down over the picture to where the man is.
  draw: { len: 0.4, moments: { home: 0.27 }, fn(s, t) {
    path(s, t, [[0, [0.24, -0.60, -0.26], [-8, 62, 30]], [0.06, [0.24, -0.43, -0.28], [-6, 56, 28], 'out'], [0.22, [0.205, -0.180, -0.35], [7, 9, 14], 'smooth'], [0.3, [0.206, -0.196, -0.338], [6, -1.4, 14], 'smooth'], [0.4, null, null, 'smooth']]);
    s.L = [[0, { g: 'fore', off: [150, -230, -170], open: 1.4 }], [0.08, { g: 'fore', off: [110, -170, -150], open: 1.4 }], [0.25, 'fore', 'smooth', [0.03, 0, 0]]]; hay(s, t, [[0, 26], [0.22, -20, 'smooth'], [0.32, 12, 'smooth'], [0.4, 0, 'smooth']]);
  } },
};
const SHAFT = onShaft(0, 300, 13); SHAFT.grip.fingers = [0.05, -0.62, 0.78]; SHAFT.grip.k = [-26, -21, 6]; // the hand behind lies along the shaft, as on a cue
export default {
  id: 'hayfork', made: '2026-12-30', name: 'the hayfork', hold: [0, 0, 0], build, rest, lead: 0.16, marks: { tip: ['gun', [0, 10, LONG]], lip: ['gun', [WIDE, 8, LONG - 20]] }, start: { R: 'grip', L: 'fore' }, elbow: { R: [-0.13, -0.24, -0.34] },
  turns: ['R', 'L'], grips: SHAFT, move: { hay: (n, v) => { n.hay.rotation.x = -(v || 0) * K0.DEG; } }, clips,
};
void bump;
