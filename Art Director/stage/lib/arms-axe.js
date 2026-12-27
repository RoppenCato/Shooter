// The miner's ice axe: an ash shaft with hide round the hold, a forged head with a long toothed pick before and an adze
// behind, a loop of hide for the wrist. In the left hand, only while he climbs, a short iron spike. Two chops turn about,
// a hook that hauls a man off his feet, and hand over hand up the ice. The game knows it as `axe`.
// The shaft runs along +z, the pick hangs down (-y).   Virgil, AD, 2026-12-27.
import * as THREE from 'three';
import * as K0 from './arms-kit.js';
const { Sheet, PAINT, bench, limb, side, wears, K, add3, bump, ring, breathe, clamp, V, MM, DEG } = K0;

export const HEAD = 318; // where the head sits along the shaft
const ASH = { base: '#a07a4c', dark: '#6f4f30', light: '#bd976182', worn: '#cfae78' };
// the pick, from the eye of the head to the point: [z, y] of its back and of its toothed side
const BACK = [[332, -14], [335, -48], [332, -84], [322, -120], [306, -152], [286, -180]], TEETH = [[302, -14], [306, -48], [305, -66], [308, -70], [303, -84], [306, -89], [299, -103], [302, -108], [293, -123], [296, -128], [287, -146], [288, -151], [280, -166], [286, -180]];

function paint() {
  const S = new Sheet(1880, { hide: '#5b4030', hideDark: '#3a281f', cord: '#a98f5e' });
  S.region('ash', [-140, 350], [-22, 22], [0, 0, 1024, 150], (g, R, b) => {
    PAINT.wood(g, R, b, { ...ASH, light: '#bd9761' }, { n: 34 });
    // two painted rings, so a man knows his own; a brand of the mine; knocks near the head
    g.fillStyle = '#3f8f8c'; g.fillRect(232, -22, 15, 44); g.fillRect(252, -22, 5, 44); g.fillStyle = 'rgba(30,60,62,0.5)'; g.fillRect(245, -22, 2, 44);
    g.save(); g.translate(120, 0); g.scale(-1, -1); /* he sees its left side */ g.fillStyle = '#3b2618'; g.font = '700 17px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('S.S.M. Co. 41', 0, 1); g.restore();
    g.fillStyle = 'rgba(50,32,22,0.55)'; for (const [z, y, r] of [[284, 5, 3], [268, -9, 2.2], [292, -6, 2], [204, 10, 2]]) PAINT.blob(g, z, y, r, 0.8, 9, 2.4);
    g.fillStyle = 'rgba(30,20,16,0.55)'; g.fillRect(-2, -22, 7, 44); g.fillRect(296, -22, 8, 44);
  });
  S.region('hide', [-140, 10], [-24, 24], [0, 150, 480, 150], (g, R, b) => PAINT.wrap(g, R, b, { base: '#5b4030', light: '#6d4e3a', dark: '#2f2019', worn: '#8a6a4e' }, { width: 15 }));
  S.region('head', [260, 360], [-190, 90], [480, 150, 240, 560], (g, R, b) => {
    g.fillStyle = '#4d5b67'; g.fillRect(b.z0, b.y0, b.w, b.h);
    for (let i = 0; i < 40; i++) { g.fillStyle = R() < 0.5 ? '#42505c' : '#5b6974'; g.globalAlpha = 0.6; PAINT.blob(g, R.range(b.z0, b.z1), R.range(b.y0, b.y1), R.range(3, 9), 0.6, 9, 0.6); } g.globalAlpha = 1; // the hammer's marks
    // ground bright: the point, along the teeth, the adze's lip
    g.fillStyle = '#a9b6b8'; g.beginPath(); g.moveTo(340, -190); g.lineTo(340, -140); g.lineTo(312, -132); g.lineTo(300, -112); g.lineTo(304, -60); g.lineTo(296, -30); g.lineTo(260, -30); g.lineTo(260, -190); g.fill();
    g.fillStyle = '#ced8d6'; g.beginPath(); g.moveTo(340, -190); g.lineTo(326, -160); g.lineTo(300, -148); g.lineTo(260, -150); g.lineTo(260, -190); g.fill();
    g.fillStyle = '#b7c3c4'; g.fillRect(b.z0, 66, b.w, 30); g.fillStyle = '#8b999e'; g.fillRect(b.z0, 58, b.w, 8);
    g.fillStyle = 'rgba(24,30,38,0.6)'; g.fillRect(b.z0, 14, b.w, 2.4); g.fillRect(b.z0, -17, b.w, 2.4);
  }, false);
  return S;
}
const flatten = (g, f) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const [x, y, z] = f(p.getX(i), p.getY(i), p.getZ(i)); p.setXYZ(i, x, y, z); } g.computeVertexNormals(); return g; };
function shapes(B, node, low) {
  const n = low ? 6 : 10;
  B.add(node, 'walnut', wears('ash', limb([[-2, 0.4, 12.6, 9, 2.4], [40, 0.6, 12.8, 9.2, 2.4], [120, 0, 12.2, 9, 2.4], [220, 0, 13, 9.4, 2.4], [300, 0, 14.4, 10.2, 2.6], [344, 0, 13.6, 9.6, 2.6]], { sides: n })));
  B.add(node, 'walnut', wears('hide', limb([[4, 0.4, 14, 10.2, 2.4], [0, 0.4, 14.8, 11, 2.4], [-30, 1, 15.6, 11.6, 2.4], [-70, 0.4, 14.8, 11, 2.4], [-104, -0.6, 15.4, 11.4, 2.4], [-114, -1, 14.6, 10.8, 2.4]], { sides: n })));
  // the butt: a ferrule and a spike
  B.add(node, 'steel', wears('#dark', limb([[-112, -1, 14.8, 11, 2.4], [-126, -1, 12.6, 9.6, 2.4]], { sides: n })), limb([[-125, -1, 6.4, 6.4, 2], [-150, -1, 4.6, 4.6, 2], [-172, -1, 0.8, 0.8, 2]], { sides: 6 }));
  // the head: a block round the shaft, straps down its sides with rivets
  const pick = side([...BACK, ...[...TEETH].reverse().slice(1)], 9, { bevel: low ? 0 : 1, bevelSegments: 1 });
  flatten(pick, (x, y, z) => [x * clamp(1.05 + y / 230, 0.2, 1), y, z]);
  B.add(node, 'steel', wears('head', limb([[299, 0, 19, 14, 3.4], [303, 0, 21, 15.6, 3.4], [331, 0, 21, 15.6, 3.4], [336, 0, 18.6, 13.6, 3.4]], { sides: low ? 8 : 12 })), wears('head', pick));
  const adze = new THREE.BoxGeometry(1, 1, 1, 3, 4, 1); // out behind (up), growing wide, its lip turned a little to the hand
  B.add(node, 'steel', wears('head', flatten(adze, (x, y, z) => { const u = y + 0.5, w = 9 + 34 * u ** 1.3; return [x * w * 1.5, 16 + 66 * u, 318 + z * (17 - 13.5 * u) - 15 * u * u]; })));
  if (!low) for (const s of [1, -1]) { B.add(node, 'steel', wears('#dark', limb([[232 + 34, 0, 6, 1.8, 3, s * 10.6], [302, 0, 7, 2, 3, s * 11.2]], { sides: 6 }))); B.add(node, 'steel', ...[274, 290].map((z) => wears('#bright', new THREE.SphereGeometry(3, 6, 4).scale(0.6, 1, 1).translate(s * 12.6, 0, z)))); }
}
/** The loop for the wrist: a flat strap from the butt round and back. It swings on its own knot. */
function strap() { const pts = Array.from({ length: 15 }, (_, i) => { const a = (i / 14) * Math.PI * 2; return V(4 + 5 * Math.sin(a * 2), -6 - 46 * (1 - Math.cos(a)), 20 * Math.sin(a) + 4 * Math.sin(a * 2)); }); const c = new THREE.CatmullRomCurve3(pts, true); return new THREE.TubeGeometry(c, 22, 2.9, 5, true); }
/** The spike of his left hand: a mine spike with a head, bound where he holds it. Its own origin in the middle of the hold, the point along +z. */
function spike(B) { return B.loose('spike', 'steel', limb([[-62, 0, 9, 9, 3.4], [-54, 0, 10.4, 10.4, 3.4], [-50, 0, 6.6, 6.6, 3], [52, 0, 6.4, 6.4, 3], [118, 0, 4.8, 4.8, 3], [158, 0, 0.8, 0.8, 2]], { sides: 7 }), wears('hide', limb([[-46, 0, 10.6, 10.6, 2.2], [0, 0, 11.8, 11.8, 2.2], [44, 0, 10.2, 10.2, 2.2]], { sides: 8 }))); }
export function build() { const B = bench(paint()); B.node('axe', [0, 0, 0]); shapes(B, 'axe', false); B.node('strap', [0, -9, -104], 'axe'); B.add('strap', 'walnut', wears('#hide', strap().translate(0, -9, -104))); return B; }

// ---------------------------------------------------------------------------------------------------------- the clips
// As the knife's: at [m to the right, up, minus is ahead], turned [yaw + to the left, pitch + up, roll - with the pick to the left].
export const HOLD = { at: [0.218, -0.192, -0.47], turn: [0.80, 0.10, -0.40] };
const FACE = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI), HELD = new THREE.Quaternion().setFromEuler(new THREE.Euler(...HOLD.turn)).multiply(FACE), SHUT = HELD.clone().invert(), HOME = V(...HOLD.at);
const still = new THREE.Euler().setFromQuaternion(FACE.clone().invert().multiply(HELD), 'YXZ'), R0 = [still.y, -still.x, -still.z].map((a) => a / DEG), Q = SHUT.clone().multiply(FACE);
const inEye = (v) => V(...v).applyQuaternion(SHUT).toArray();
/** Where the eye sees a point, as the rig says it: from the hold's own place. */
const spot = (at) => V(...at).sub(HOME).applyQuaternion(SHUT).toArray();
function path(s, t, keys) {
  const p = K(t, keys.map(([a, x, , e]) => [a, x ?? HOLD.at, e])), r = K(t, keys.map(([a, , x, e]) => [a, x ?? R0, e]));
  s.gp = add3(s.gp, spot(p)); s.q = Q.clone(); s.yaw += r[0]; s.pitch += r[1]; s.roll += r[2];
}
const elbow = (s, t, keys) => { s.elbR = inEye(K(t, keys)); };
const FIST = { f: [[58, 84, 46, 4], [62, 88, 48, 1], [64, 90, 48, -3], [60, 84, 46, -6]], t: [26, 12, -86, 34, 30] };
/** The left hand in the picture: at, and how the spike points: [yaw, pitch, roll], as for the axe. */
const turnE = (yaw, pitch, roll) => new THREE.Quaternion().setFromEuler(new THREE.Euler(-pitch * DEG, yaw * DEG, -roll * DEG, 'YXZ'));
function left(at, turn) { // the hand so that its spike points that way in the picture
  const eye = FACE.clone().multiply(turnE(...turn)), q = SHUT.clone().multiply(eye); // the spike's own turn, in the rig
  return { at: spot(at), q };
}
const LOW = [[-0.22, -0.62, -0.30], [-10, 30, 0]]; // out of the picture
function leftHand(s, t, keys) { const at = K(t, keys.map(([a, x, , e]) => [a, x, e])), r = K(t, keys.map(([a, , x, e]) => [a, x, e])); s.left = left(at, r); }

// climbing: the axe high and the spike low (A), or the other way round (B). In the ice both point ahead, a little up.
const AXE_UP = [[0.140, -0.040, -0.52], [6, 86, 4]], AXE_LOW = [[0.205, -0.265, -0.44], [8, 80, 6]], SP_UP = [[-0.150, 0.085, -0.50], [-10, 6, 6]], SP_LOW = [[-0.190, -0.150, -0.44], [-14, -4, 34]];
const key = (t, [a, r], e, d = [0, 0, 0], q = [0, 0, 0]) => [t, a.map((v, i) => v + d[i]), r.map((v, i) => v + q[i]), e];
export const STEP = 0.27;

const clips = {
  idle: { ...breathe(2.4), fn(s, t) { breathe(2.4, 1.2).fn(s, t); const a = (t / 2.4) * Math.PI * 2; s.pitch += 1.8 * Math.sin(a - 0.5); s.roll += 1.6 * Math.sin(a + 0.4); s.loose = 0.10 + 0.08 * Math.sin(a - 0.4); s.part.strap = [7 * Math.sin(a - 0.9), 5 * Math.sin(a * 2 - 0.4)]; } },
  // Up over the right shoulder, down across the middle and in. It stays in a blink, shakes, and is wrenched out.
  fire: { len: 0.6, moments: { chop: 0.2 }, fn(s, t) {
    path(s, t, [[0, null, null], [0.105, [0.275, 0.070, -0.33], [-14, 122, -10], 'out'], [0.13, [0.272, 0.078, -0.33], [-13, 124, -11], 'smooth'], [0.2, [0.045, -0.055, -0.56], [16, 10, -30], 'in2'], [0.245, [0.035, -0.075, -0.565], [18, 2, -31], 'out'], [0.30, [0.045, -0.070, -0.55], [16, 6, -30], 'smooth'], [0.38, [0.115, -0.115, -0.44], [22, 34, -52], 'out'], [0.6, null, null, 'smooth']]);
    s.pitch += 5 * ring(t, 0.2, 21, 15); s.roll += 2.5 * ring(t, 0.2, 26, 16); s.squeeze = 0;
    elbow(s, t, [[0, [0, 0, 0]], [0.11, [0.09, 0.10, 0.04], 'out'], [0.2, [-0.04, 0.04, -0.12], 'in2'], [0.3, [-0.04, 0.03, -0.11], 'smooth'], [0.6, [0, 0, 0], 'smooth']]);
    s.part.strap = [K(t, [[0, 0], [0.11, 50, 'out'], [0.22, -46, 'in2'], [0.4, 18, 'smooth'], [0.6, 0, 'smooth']]), 0];
  } },
  // The next one: from over the left shoulder, down to the right.
  fireB: { len: 0.6, moments: { chop: 0.2 }, fn(s, t) {
    path(s, t, [[0, null, null], [0.105, [-0.015, 0.075, -0.40], [48, 112, 34], 'out'], [0.13, [-0.022, 0.082, -0.40], [50, 113, 35], 'smooth'], [0.2, [0.125, -0.060, -0.56], [4, 8, 34], 'in2'], [0.245, [0.140, -0.080, -0.56], [0, 0, 36], 'out'], [0.30, [0.135, -0.074, -0.55], [2, 4, 34], 'smooth'], [0.40, [0.215, -0.13, -0.44], [-4, 30, 8], 'out'], [0.6, null, null, 'smooth']]);
    s.pitch += 5 * ring(t, 0.2, 21, 15); s.roll += 2.5 * ring(t, 0.2, 26, 16);
    elbow(s, t, [[0, [0, 0, 0]], [0.11, [-0.06, 0.06, -0.10], 'out'], [0.2, [0.03, 0.05, -0.10], 'in2'], [0.3, [0.03, 0.04, -0.10], 'smooth'], [0.6, [0, 0, 0], 'smooth']]);
    s.part.strap = [K(t, [[0, 0], [0.11, 40, 'out'], [0.22, -44, 'in2'], [0.4, 16, 'smooth'], [0.6, 0, 'smooth']]), 0];
  } },
  // Mouse 2 at a man: out past him with the pick turned in, and home with the whole back in it.
  alt: { len: 0.75, moments: { hook: 0.2 }, fn(s, t) {
    path(s, t, [[0, null, null], [0.09, [0.29, 0.00, -0.36], [-34, 40, -72], 'out'], [0.2, [0.090, -0.035, -0.62], [8, 12, -88], 'in2'], [0.24, [0.080, -0.045, -0.61], [16, 6, -92], 'out'], [0.36, [0.250, -0.150, -0.33], [40, 14, -84], 'in2'], [0.44, [0.262, -0.165, -0.325], [44, 18, -80], 'out'], [0.75, null, null, 'smooth']]);
    elbow(s, t, [[0, [0, 0, 0]], [0.1, [0.10, 0.06, 0.04], 'out'], [0.2, [0, 0.05, -0.14], 'in2'], [0.36, [0.09, 0.02, 0.08], 'in2'], [0.75, [0, 0, 0], 'smooth']]);
    s.yaw += 2.4 * ring(t, 0.36, 12, 11); s.part.strap = [K(t, [[0, 0], [0.2, -40, 'in2'], [0.38, 50, 'smooth'], [0.6, -8, 'smooth'], [0.75, 0, 'smooth']]), 0];
  } },
  // Mouse 2 at the ice: up and in; the left hand brings the spike and sets it lower down. Then he hangs there.
  bite: { len: 0.34, moments: { bite: 0.13, spike: 0.28 }, fn(s, t) {
    path(s, t, [[0, null, null], [0.07, [0.215, 0.085, -0.34], [-4, 128, 2], 'out'], key(0.13, AXE_UP, 'in2'), key(0.17, AXE_UP, 'out', [0, -0.012, 0.004], [0, -3, 0]), key(0.34, AXE_UP, 'smooth')]); s.pitch += 3 * ring(t, 0.13, 22, 16);
    leftHand(s, t, [[0, ...LOW], [0.08, ...LOW], [0.21, [-0.245, -0.13, -0.27], [-22, 44, 0], 'out'], key(0.28, SP_LOW, 'in2'), key(0.34, SP_LOW, 'smooth')]);
    elbow(s, t, [[0, [0, 0, 0]], [0.13, [0.03, 0.04, -0.02], 'out'], [0.34, [0.02, 0, 0], 'smooth']]);
  } },
  // He hangs: the axe high, the spike low.
  hangA: { len: 2.4, loop: true, fn(s, t) { hang(s, t, AXE_UP, SP_LOW); } },
  hangB: { len: 2.4, loop: true, fn(s, t) { hang(s, t, AXE_LOW, SP_UP); } },
  // One reach up: the spike comes out from low down, goes up and in at 0.17, while the axe, holding, goes down past him. And the other.
  stepL: { len: STEP, moments: { bite: 0.17 }, fn(s, t) {
    path(s, t, [key(0, AXE_UP), key(0.07, AXE_UP, 'smooth', [0.002, -0.03, 0.004], [0, -1, 0]), key(STEP, AXE_LOW, 'smooth')]);
    leftHand(s, t, [key(0, SP_LOW), key(0.045, SP_LOW, 'out', [-0.012, 0.03, 0.075], [-6, 14, 0]), key(0.115, SP_UP, 'smooth', [-0.02, 0.025, 0.115], [-8, 34, 0]), key(0.17, SP_UP, 'in2', [0, 0.004, -0.006]), key(0.2, SP_UP, 'out', [0, -0.008, 0.002]), key(STEP, SP_UP, 'smooth')]); hangElbow(s);
  } },
  stepR: { len: STEP, moments: { bite: 0.17 }, fn(s, t) {
    path(s, t, [key(0, AXE_LOW), key(0.045, AXE_LOW, 'out', [0.012, 0.035, 0.075], [-2, 18, 0]), key(0.115, AXE_UP, 'smooth', [0.055, 0.03, 0.125], [-8, 42, 0]), key(0.17, AXE_UP, 'in2', [0, 0.004, -0.006]), key(0.2, AXE_UP, 'out', [0, -0.010, 0.002], [0, -3, 0]), key(STEP, AXE_UP, 'smooth')]); s.pitch += 2.5 * ring(t, 0.17, 22, 20);
    leftHand(s, t, [key(0, SP_UP), key(0.07, SP_UP, 'smooth', [0, -0.03, 0.004]), key(STEP, SP_LOW, 'smooth')]); hangElbow(s);
  } },
  // Out of the ice and back to the hold; the spike goes back in the belt.
  off: { len: 0.32, moments: { out: 0.05 }, fn(s, t) {
    path(s, t, [key(0, AXE_UP), key(0.05, AXE_UP, 'out', [0.01, 0.01, 0.05], [0, 20, 0]), [0.18, [0.215, -0.150, -0.42], [R0[0], R0[1] + 14, R0[2]], 'smooth'], [0.32, null, null, 'smooth']]);
    leftHand(s, t, [key(0, SP_LOW), key(0.04, SP_LOW, 'out', [0, 0.02, 0.05], [0, 10, 0]), [0.17, ...LOW, 'smooth'], [0.32, ...LOW]]);
  } },
  // Out of the belt behind him: head first, over in the hand, and its weight carries it a little too far.
  draw: { len: 0.38, moments: { out: 0.1, ready: 0.26 }, fn(s, t) {
    path(s, t, [[0, [0.29, -0.50, -0.34], [30, -96, 40]], [0.07, [0.275, -0.30, -0.37], [24, -64, 30], 'out'], [0.18, [0.195, -0.135, -0.455], [R0[0] - 4, R0[1] + 22, R0[2] + 14], 'smooth'], [0.27, [0.202, -0.193, -0.448], [R0[0] + 2, R0[1] - 9, R0[2] - 5], 'smooth'], [0.38, null, null, 'smooth']]);
    s.loose = 0.9 * bump(t, 0.06, 0.12, 0.22); elbow(s, t, [[0, [0.06, -0.10, 0.04]], [0.18, [0, 0.02, 0], 'smooth'], [0.32, [0, 0, 0], 'smooth']]); s.part.strap = [K(t, [[0, -50], [0.18, 34, 'smooth'], [0.29, -14, 'smooth'], [0.38, 0, 'smooth']]), 0];
  } },
};
const hangElbow = (s) => { s.elbR = inEye([0.02, 0, 0]); };
function hang(s, t, axe, sp) { const a = (t / 2.4) * Math.PI * 2, b = [0.0014 * Math.sin(a), 0.0035 * Math.sin(a), 0]; path(s, 0, [key(0, axe, 'lin', b)]); s.left = left(sp[0].map((v, i) => v + b[i]), sp[1]); s.roll += 0.5 * Math.sin(a + 0.5); s.part.strap = [6 * Math.sin(a - 0.8), 0]; hangElbow(s); }
// the left hand holds the spike as one holds an ice pick: the point out on the little finger's side, the wrist under it
const INHAND = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, 0, 1), V(1, 0, 0), V(0, 1, 0))), SPIKEAT = [0, -33, 84]; // the hand about the spike; the middle of the hold in the hand, mm
const Lq = (q) => q.clone().multiply(INHAND);
for (const c of Object.values(clips)) { const f = c.fn; c.fn = (s, t) => { f(s, t); const l = s.left ?? left(...LOW), q = Lq(l.q), wrist = V(...l.at).sub(V(...SPIKEAT).multiplyScalar(MM).applyQuaternion(q)); s.show.spike = s.left ? 1 : 0; s.Lfree = { p: wrist, q }; s.L = [[0, { eye: wrist.toArray(), quat: q, pose: FIST }]]; }; }

export default {
  id: 'axe', made: '2026-12-27', name: 'the ice axe', hold: [0, 0, -52], build, rest: HOLD, solved: 'axe',
  marks: { tip: ['axe', [0, -180, 286]], lip: ['axe', [0, 82, 303]] }, start: { R: 'grip', L: 'grip' }, elbow: { R: [-0.13, -0.24, -0.34] },
  grips: { grip: { side: 'R', k: [-26, -26, -57], fingers: [0.05, -0.86, 0.51], back: [-1, -0.05, 0], pose: { f: [[40, 60, 30, 3], [50, 65, 40, 0], [52, 65, 40, 0], [50, 60, 40, 0]], t: [10, 5, -40, 10, 20] }, solve: { from: [-6, 6, 6], thumb: { at: [9, 8, -26], up: [0.9, 0.45, 0] } } } },
  props: (B) => ({ spike: { node: spike(B), hand: 'L', move(n) { n.position.set(-SPIKEAT[0] * MM, SPIKEAT[1] * MM, SPIKEAT[2] * MM); n.quaternion.setFromUnitVectors(V(0, 0, 1), V(-1, 0, 0)); } } }),
  move: { strap: (n, v) => { const [a, b] = v || [0, 0]; n.strap.rotation.set((a - 38) * DEG, 0, b * DEG); } }, clips,
};
