// The boat's anchor: off a lake that dried up under it. A shank of iron with old rope served round it where he holds it, an oak
// stock with iron hoops, two arms with spade flukes, rust like dried blood, the last of a coat of blue, limpets still on
// it, and an end of rope from its crown that swings when he does. Nobody was meant to swing one. Both hands; all of
// him. The game knows it as `anchor`.   Virgil, AD, 2026-12-30.
import * as THREE from 'three';
import * as K0 from './arms-kit.js';
import { swing, onShaft, rod } from './arms-swing.js';
const { Sheet, PAINT, bench, limb, turned, wears, extrude, K, ring, bump, V, DEG, TAU } = K0;

export const HELD = { at: [0.180, -0.165, -0.47], turn: [-26, 38, 10] };
const CROWN = 452, ARM = [[0, 0, CROWN], [52, 0, CROWN - 4], [104, 0, CROWN - 26], [146, 0, CROWN - 66], [177, 0, CROWN - 116], [186, 0, CROWN - 164]], ROPE = [23, -8, CROWN - 40];
function paint() {
  const S = new Sheet(1859, { hoop: '#3a3331', limpet: '#a59a83', limpetDark: '#7b705f', weed: '#4d5a35' });
  S.region('iron', [-300, 480], [-200, 200], [0, 0, 1024, 525], (g, R, b) => {
    g.fillStyle = '#5a4238'; g.fillRect(b.z0, b.y0, b.w, b.h); for (let i = 0; i < 620; i++) { g.fillStyle = ['#4a352f', '#6e4a38', '#7f5239', '#50403a', '#3f3230'][Math.floor(R() * 5)]; g.globalAlpha = 0.6; PAINT.blob(g, R.range(b.z0, b.z1), R.range(b.y0, b.y1), R.range(3, 12), 0.7, 11, 1.6); }
    g.globalAlpha = 1; for (let i = 0; i < 46; i++) { g.fillStyle = R() < 0.6 ? '#3e6a78' : '#4d7d86'; PAINT.blob(g, R.range(60, 460), R.range(b.y0, b.y1), R.range(5, 15), 0.9, 13, 1.7); } // what is left of the blue
    g.strokeStyle = '#2c2322'; g.lineWidth = 1.2; g.globalAlpha = 0.7; for (let i = 0; i < 60; i++) { const z = R.range(b.z0, b.z1), y = R.range(b.y0, b.y1); g.beginPath(); g.moveTo(z, y); g.lineTo(z + R.range(-8, 8), y + R.range(-4, 4)); g.stroke(); } g.globalAlpha = 1;
    g.fillStyle = '#9aa0a0'; for (const s of [1, -1]) { g.beginPath(); g.moveTo(CROWN - 176, s * 176); g.lineTo(CROWN - 120, s * 200); g.lineTo(CROWN - 150, s * 200); g.lineTo(CROWN - 190, s * 196); g.fill(); }
  }, false);
  S.region('serve', [-205, 62], [0, 96], [0, 530, 700, 250], (g, R, b) => { // the rope round the shank, unrolled: turn beside turn, dark in between
    g.fillStyle = '#4b3a28'; g.fillRect(b.z0, b.y0, b.w, b.h); const w = 7.6; for (let z = b.z0 - 8, i = 0; z < b.z1; z += w, i++) { g.fillStyle = ['#9a8158', '#8d744d', '#a68d63'][i % 3]; g.beginPath(); g.moveTo(z, 0); g.lineTo(z + w - 1.5, 0); g.lineTo(z + w * 2 - 1.5, 96); g.lineTo(z + w, 96); g.fill(); g.strokeStyle = '#6b5638'; g.lineWidth = 0.8; for (let y = 2; y < 96; y += 5) { const o = (y / 96) * w; g.beginPath(); g.moveTo(z + o + 0.6, y); g.lineTo(z + o + w - 2.2, y + 3.4); g.stroke(); } }
    g.fillStyle = 'rgba(58,40,26,0.5)'; for (const z of [0, -150]) PAINT.blob(g, z, 48, 30, 0.5, 13, 1.2);
  }, false);
  S.region('oak', [-170, 170], [-30, 30], [0, 785, 700, 130], (g, R, b) => { PAINT.wood(g, R, b, { base: '#6d5741', dark: '#46362a', light: '#836b50', worn: '#a3896a' }, { n: 40 }); g.strokeStyle = '#33271f'; g.lineWidth = 1.3; for (let i = 0; i < 8; i++) { const z = R.range(-150, 90), y = R.range(-20, 20); g.beginPath(); g.moveTo(z, y); g.lineTo(z + 50, y + R.range(-2, 2)); g.stroke(); } });
  S.region('rope', [0, 340], [0, 44], [705, 530, 310, 380], (g, R, b) => { g.fillStyle = '#8f774f'; g.fillRect(b.z0, b.y0, b.w, b.h); for (let z = -60; z < 360; z += 11) { g.fillStyle = '#5b4830'; g.beginPath(); g.moveTo(z, 0); g.lineTo(z + 2.6, 0); g.lineTo(z + 34, 44); g.lineTo(z + 31.4, 44); g.fill(); g.fillStyle = '#ab9366'; g.beginPath(); g.moveTo(z + 5, 0); g.lineTo(z + 7, 0); g.lineTo(z + 38.4, 44); g.lineTo(z + 36.4, 44); g.fill(); } }, false);
  return S;
}
/** A piece of rope along points, wearing the rope's drawing from `from` mm on. */
const cord = (pts, r, from, long, n = 6, steps = 6) => { const g = rod(pts, r, n, steps); wears('rope', g); g.userData.lay = (x, y, z, u, v) => [from + v * long, u * 44]; return g; };
function build() {
  const B = bench(paint()); B.node('rope', ROPE); B.node('rope2', [ROPE[0], ROPE[1] - 130, ROPE[2]], 'rope');
  // ---- the shank, eight-sided, thicker to the crown; the rope served round it; the ring behind
  const oct = (st) => limb(st, { sides: 8 });
  const serve = turned([[[12, -200], [15.4, -196], [16, -120], [15.8, -40], [16.2, 40], [15.4, 56], [12, 60]]], 12); wears('serve', serve); serve.userData.lay = (x, y, z, u) => [z, u * 96];
  const hoop = new THREE.TorusGeometry(33, 5.4, 6, 18); hoop.rotateY(Math.PI / 2); hoop.translate(0, 0, -296);
  B.add('gun', 'steel', wears('iron', oct([[-276, 0, 13, 13, 2.4], [-270, 0, 14.6, 14.6, 2.4], [-206, 0, 14.4, 14.4, 2.4], [-190, 0, 12, 12, 2.4], [60, 0, 12.6, 12.6, 2.4], [200, 0, 15.4, 14.4, 2.6], [CROWN - 60, 0, 18.4, 17, 2.8], [CROWN - 10, 0, 22, 21, 2.8], [CROWN + 14, 0, 17, 18, 2.6], [CROWN + 26, 0, 7, 9, 2.4]])), wears('iron', hoop));
  B.add('gun', 'walnut', serve);
  // ---- the arms and their flukes: spades that face the shank
  const irons = [];
  for (const s of [1, -1]) {
    irons.push(wears('iron', rod(ARM.map(([x, y, z]) => [x * s, y, z]), (u) => 17.5 - 8.5 * u, 8, 12)));
    const spade = extrude([[0, 64], [-17, 46], [-37, 8], [-40, -14], [-31, -34], [-10, -44], [10, -44], [31, -34], [40, -14], [37, 8], [17, 46]], 8, { bevel: 1.6, wear: 0.5 }); // drawn flat: x across, y towards its point
    spade.rotateX(-Math.PI / 2); spade.rotateY(-0.36 * s + 0); // its point back along the arm
    const m = new THREE.Matrix4().makeBasis(V(0, 1, 0), V(s * 0.24, 0, -0.97), V(-s * 0.97, 0, -0.24)); const g = extrude([[0, 66], [-17, 46], [-37, 8], [-40, -14], [-31, -34], [-10, -44], [10, -44], [31, -34], [40, -14], [37, 8], [17, 46]], 8, { bevel: 1.6, wear: 0.5 }); g.applyMatrix4(m); g.translate(s * 164, 0, CROWN - 120); g.computeVertexNormals(); irons.push(wears('iron', g)); void spade;
  }
  B.add('gun', 'steel', ...irons.map((g) => { g.userData.lay = (x, y, z) => [z - Math.abs(y) * 0.4, x + y * 0.3]; return g; }));
  // ---- the stock: oak, square in the middle, round towards its ends, two hoops and a pin
  const st = limb([[-142, 0, 11, 11, 2.2], [-136, 0, 14, 14, 2.2], [-60, 0, 18, 17, 2.8], [0, 0, 22, 21, 4], [60, 0, 18, 17, 2.8], [136, 0, 14, 14, 2.2], [142, 0, 11, 11, 2.2]], { sides: 10 }); wears('oak', st); const stand = (g) => { g.rotateX(-Math.PI / 2); g.translate(0, 0, -238); return g; }; st.userData.lay = (x, y, z) => [y, z + 238 + x * 0.5]; B.add('gun', 'walnut', stand(st));
  B.add('gun', 'steel', ...[-86, 86].map((z) => wears('#hoop', stand(turned([[[14, z - 7], [18.4, z - 6.4], [18.4, z + 6.4], [14, z + 7]]], 10)))), wears('#hoop', rod([[-27, 0, -238], [27, 0, -238]], [6, 6], 6, 1)));
  // ---- limpets by the crown, a rag of dry weed
  const R = B.sheet.R, shells = []; for (const [x, y, z, r] of [[9, 17, CROWN - 40, 8], [-8, 18.4, CROWN - 22, 10], [12, 20, CROWN - 8, 6.4], [-14, 15, CROWN - 52, 6], [66, 15.4, CROWN - 8, 8.4], [84, 13.4, CROWN - 18, 6], [-58, 15.6, CROWN - 6, 9], [-96, 12.4, CROWN - 20, 7]]) { const g = turned([[[r, 0], [r * 0.55, r * 0.46], [r * 0.16, r * 0.66]], [[r * 0.16, r * 0.66], [0, r * 0.6]]], 7); g.rotateX(-Math.PI / 2 + (R() - 0.5) * 0.5); g.translate(x, y - 1.4, z); shells.push(wears(R() < 0.6 ? '#limpet' : '#limpetDark', g)); }
  B.add('gun', 'walnut', ...shells, ...[0, 1, 2, 3].map((i) => wears('#weed', rod([[-20 - i * 4, 16, CROWN - 2], [-30 - i * 9, 20 - i * 5, CROWN + 24], [-34 - i * 12, 4 - i * 9, CROWN + 46 - i * 6]], [2.6, 2, 0.4], 3, 3))));
  // ---- the rope: two turns and a hitch round the crown, and an end that hangs
  const ringRope = (z, r) => cord(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * TAU; return [Math.cos(a) * r, Math.sin(a) * r, z + 3 * Math.sin(a * 2)]; }), [6, 6], 0, 150, 5, 14);
  B.add('gun', 'walnut', ringRope(CROWN - 46, 23), ringRope(CROWN - 35, 24), cord([[17, 14, CROWN - 50], [22, 4, CROWN - 38], [26, 0, CROWN - 34], ROPE], [6, 6.6], 0, 60, 5, 5));
  const [x0, y0, z0] = ROPE; B.add('rope', 'walnut', cord([[x0, y0, z0], [x0 + 3, y0 - 50, z0 + 2], [x0, y0 - 130, z0]], [6.4, 6.4], 0, 130, 6, 5));
  B.add('rope2', 'walnut', cord([[x0, y0 - 126, z0], [x0 - 3, y0 - 190, z0], [x0 + 1, y0 - 236, z0]], [6.4, 6.2], 126, 110, 6, 4), cord([[x0, y0 - 236, z0], [x0, y0 - 250, z0]], [8.6, 7.6], 236, 14, 6, 1), ...[0, 1, 2, 3, 4].map((i) => { const a = (i / 5) * TAU; return cord([[x0, y0 - 248, z0], [x0 + Math.cos(a) * 7, y0 - 272, z0 + Math.sin(a) * 7], [x0 + Math.cos(a) * 15, y0 - 300 + 5 * (i % 2), z0 + Math.sin(a) * 15]], [2.6, 0.8], 250, 40, 3, 2); }));
  return B;
}

const { rest, path, elbow, lean, idle, inEye } = swing(HELD), N3 = [0, 0, 0], DOWN = V(...inEye([0, -1, 0])), RIGHT = V(...inEye([1, 0, 0])), BACK = V(...inEye([0, 0, 1]));
/** How the rope's end hangs: straight down, but for how it is slung: [to the right, towards him], degrees; and the lower half bends on. */
const sling = (s, t, keys) => { s.part.rope = K(t, keys); };
const clips = {
  // It sinks in his hands, and is hitched up again.
  idle: idle(3.2, 1.2, 1.1, (s, a, t) => { const sag = K(t, [[0, 0], [1.9, 1, 'smooth'], [2.15, -0.25, 'smooth'], [2.4, 0, 'smooth'], [3.2, 0]]); s.gp[1] -= 0.011 * sag; s.pitch -= 2.6 * sag; s.part.rope = [6 * Math.sin(a - 0.7) , 5 * Math.sin(a * 2 - 0.9) - 10 * bump(t, 1.95, 2.12, 2.8), 0.4]; }),
  // Down and back on the right, his whole weight against it, and round, flat, through everything before him (0.38). It takes
  // him with it to the left; then over his head and down on the shoulder again.
  fire: { len: 1.2, moments: { heave: 0.2, hit: 0.38, up: 0.86 }, fn(s, t) {
    path(s, t, [[0, null, null], [0.12, [0.245, -0.200, -0.38], [-66, 8, -12], 'smooth'], [0.21, [0.270, -0.185, -0.35], [-92, 2, -40], 'out'], [0.38, [0.085, -0.135, -0.51], [6, -3, -64], 'in2'], [0.46, [-0.060, -0.140, -0.45], [62, -4, -74], 'out'], [0.58, [-0.105, -0.150, -0.41], [90, -6, -78], 'out'], [0.68, [-0.095, -0.125, -0.42], [82, 14, -62], 'smooth'], [0.86, [0.050, -0.045, -0.46], [28, 68, -8], 'smooth'], [1.03, [0.178, -0.185, -0.465], [-28, 32, 14], 'smooth'], [1.2, null, null, 'smooth']]);
    s.pitch += 1.4 * ring(t, 0.38, 15, 9); sling(s, t, [[0, [0, 0, 0]], [0.12, [-30, 0, 0.6], 'smooth'], [0.3, [70, 0, 0.8], 'smooth'], [0.42, [84, 0, 0.5], 'smooth'], [0.58, [-52, 0, 1], 'smooth'], [0.8, [40, 0, 0.8], 'smooth'], [1.03, [-24, 12, 0.7], 'smooth'], [1.2, [0, 0, 0], 'smooth']]);
    elbow(s, t, [[0, N3], [0.2, [0.06, -0.04, 0.09], 'smooth'], [0.42, [-0.10, 0, -0.10], 'in2'], [0.62, [-0.12, -0.02, 0], 'smooth'], [0.86, [-0.04, 0.03, 0], 'smooth'], [1.2, N3, 'smooth']]); lean(s, t, [[0, N3], [0.2, [0.10, -0.04, -0.08], 'smooth'], [0.42, [-0.08, 0, 0.08], 'in2'], [0.62, [-0.10, -0.02, 0.10], 'smooth'], [0.86, [-0.03, 0.03, 0], 'smooth'], [1.2, N3, 'smooth']]);
  } },
  // The other way about.
  fireB: { len: 1.2, moments: { heave: 0.2, hit: 0.38, up: 0.86 }, fn(s, t) {
    path(s, t, [[0, null, null], [0.12, [0.040, -0.150, -0.46], [44, 26, 20], 'smooth'], [0.21, [-0.085, -0.165, -0.40], [88, 2, 44], 'out'], [0.38, [0.105, -0.135, -0.51], [-2, -3, 62], 'in2'], [0.46, [0.225, -0.145, -0.43], [-56, -4, 62], 'out'], [0.58, [0.265, -0.165, -0.38], [-86, -6, 56], 'out'], [0.68, [0.262, -0.160, -0.385], [-82, 6, 46], 'smooth'], [0.86, [0.225, -0.085, -0.44], [-50, 60, 22], 'smooth'], [1.03, [0.181, -0.186, -0.465], [-25, 32, 8], 'smooth'], [1.2, null, null, 'smooth']]);
    s.pitch += 1.4 * ring(t, 0.38, 15, 9); sling(s, t, [[0, [0, 0, 0]], [0.12, [30, 0, 0.6], 'smooth'], [0.3, [-70, 0, 0.8], 'smooth'], [0.42, [-84, 0, 0.5], 'smooth'], [0.58, [52, 0, 1], 'smooth'], [0.8, [-30, 0, 0.8], 'smooth'], [1.03, [20, 12, 0.7], 'smooth'], [1.2, [0, 0, 0], 'smooth']]);
    elbow(s, t, [[0, N3], [0.2, [-0.10, 0, -0.05], 'smooth'], [0.42, [0.06, 0, -0.03], 'in2'], [0.62, [0.10, -0.02, 0.08], 'smooth'], [1.2, N3, 'smooth']]); lean(s, t, [[0, N3], [0.2, [-0.10, 0, 0.09], 'smooth'], [0.42, [0.08, 0, -0.08], 'in2'], [0.62, [0.12, -0.02, -0.08], 'smooth'], [1.2, N3, 'smooth']]);
  } },
  // Up over his head, a breath where it hangs behind him, and down in the ground (0.55). It has to be worked loose again.
  alt: { len: 1.65, moments: { top: 0.36, hit: 0.55, loose: 1.02 }, fn(s, t) {
    path(s, t, [[0, null, null], [0.1, [0.165, -0.215, -0.47], [-22, 18, 8], 'smooth'], [0.32, [0.095, 0.030, -0.36], [2, 104, 2], 'smooth'], [0.42, [0.092, 0.040, -0.335], [2, 116, 1], 'out'], [0.55, [0.140, -0.215, -0.54], [17, -21, -26], 'in3'], [0.6, [0.140, -0.202, -0.54], [17, -18, -25], 'out'], [0.66, [0.140, -0.210, -0.54], [17, -20, -26], 'smooth'], [0.84, [0.138, -0.202, -0.53], [17, -18, -14], 'smooth'], [0.94, [0.142, -0.202, -0.53], [18, -18, -36], 'smooth'], [1.02, [0.140, -0.190, -0.52], [16, -14, -18], 'smooth'], [1.2, [0.110, -0.130, -0.44], [-4, 26, 4], 'out'], [1.4, [0.178, -0.188, -0.465], [-27, 31, 13], 'smooth'], [1.65, null, null, 'smooth']]);
    s.pitch += 2.2 * ring(t, 0.55, 18, 11); s.yaw += 1.2 * ring(t, 0.55, 23, 10); sling(s, t, [[0, [0, 0, 0]], [0.12, [0, 26, 0.6], 'smooth'], [0.36, [0, 50, 1], 'smooth'], [0.52, [0, 96, 0.6], 'smooth'], [0.6, [6, -30, 1.2], 'smooth'], [0.74, [-6, 14, 0.8], 'smooth'], [1.02, [0, 0, 0.4], 'smooth'], [1.22, [14, -34, 0.8], 'smooth'], [1.42, [-12, 18, 0.6], 'smooth'], [1.65, [0, 0, 0], 'smooth']]);
    elbow(s, t, [[0, N3], [0.34, [-0.02, 0.14, 0.04], 'smooth'], [0.56, [-0.05, -0.10, -0.14], 'in3'], [1.02, [-0.05, -0.08, -0.10], 'smooth'], [1.4, N3, 'smooth']]); lean(s, t, [[0, N3], [0.34, [0.03, 0.14, 0.04], 'smooth'], [0.56, [0.03, -0.10, -0.08], 'in3'], [1.02, [0.03, -0.08, -0.05], 'smooth'], [1.4, N3, 'smooth']]);
  } },
  // Dragged up out of the bottom of the picture; it goes too far and is caught.
  draw: { len: 0.55, moments: { home: 0.4 }, fn(s, t) {
    path(s, t, [[0, [0.20, -0.66, -0.34], [-10, -30, 34]], [0.08, [0.205, -0.52, -0.38], [-16, -8, 30], 'out'], [0.3, [0.172, -0.120, -0.465], [-30, 54, 4], 'smooth'], [0.42, [0.182, -0.190, -0.468], [-25, 31, 13], 'smooth'], [0.55, null, null, 'smooth']]);
    sling(s, t, [[0, [20, -20, 0.6]], [0.3, [-26, 30, 0.8], 'smooth'], [0.44, [14, -14, 0.6], 'smooth'], [0.55, [0, 0, 0], 'smooth']]); elbow(s, t, [[0, [0, -0.08, 0]], [0.3, [0, 0.03, 0], 'smooth'], [0.5, N3, 'smooth']]); lean(s, t, [[0, [0, -0.08, 0]], [0.3, [0, 0.03, 0], 'smooth'], [0.5, N3, 'smooth']]);
  } },
};
const Qa = new THREE.Quaternion(), Qb = new THREE.Quaternion(), HANG = V(0, -1, 0);
export default {
  id: 'anchor', made: '2026-12-30', name: "the boat's anchor", hold: [0, 0, 0], build, rest, marks: { tip: ['gun', [186, 0, CROWN - 190]], lip: ['gun', [0, 0, CROWN + 20]] }, start: { R: 'grip', L: 'fore' }, elbow: { R: [-0.13, -0.24, -0.34] },
  turns: ['R', 'L'], grips: onShaft(0, -150, 15.6),
  move: { rope: (n, v) => { const [r, b, on] = v || [0, 0, 0], q = Qa.copy(n.gun.parent.quaternion).invert(), dir = DOWN.clone().applyAxisAngle(BACK, r * DEG).applyAxisAngle(RIGHT, -b * DEG); n.rope.quaternion.setFromUnitVectors(HANG, dir.applyQuaternion(q)); // hangs in the world, not on the iron
    const further = DOWN.clone().applyAxisAngle(BACK, r * (1 + on) * DEG).applyAxisAngle(RIGHT, -b * (1 + on) * DEG).applyQuaternion(q).applyQuaternion(Qb.copy(n.rope.quaternion).invert()); n.rope2.quaternion.setFromUnitVectors(HANG, further); } },
  clips,
};
