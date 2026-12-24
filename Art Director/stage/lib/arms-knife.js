// The bowie knife: a broad blade with a clipped point, an old brass guard, a horn handle with three pins. One hand.
// The blade runs along +z with its edge down. The game knows it as `knife`.   Virgil, AD, 2026-12-24.
import * as THREE from 'three';
import * as K0 from './arms-kit.js';
import { paint as wearing } from './gun.js';
const { Sheet, PAINT, bench, limb, side, turned, wears, K, add3, bump, breathe, clamp, V } = K0;

export const TIP = 262;
// the blade's outline: where along it, its back, its edge
const BLADE = [[7, 14, -15], [14, 17, -19], [60, 17.4, -20.5], [130, 17.2, -21.5], [176, 16.4, -21], [186, 16, -20.4], [206, 9.5, -18.6], [226, 4, -15], [245, -0.6, -9.4], [TIP, -4.5, -4.5]];
const at = (z, k) => { let i = 0; while (i < BLADE.length - 2 && z > BLADE[i + 1][0]) i++; const a = BLADE[i], b = BLADE[i + 1], w = clamp((z - a[0]) / (b[0] - a[0])); return a[k] + (b[k] - a[k]) * w; };

function paint() {
  const S = new Sheet(1851);
  S.region('blade', [4, TIP + 2], [-24, 20], [0, 0, 1024, 175], (g, R, b) => {
    g.fillStyle = '#5c6a72'; g.fillRect(b.z0, b.y0, b.w, b.h);
    for (let i = 0; i < 26; i++) { g.fillStyle = R() < 0.5 ? '#526069' : '#69777e'; g.globalAlpha = 0.5; PAINT.blob(g, R.range(b.z0, b.z1), R.range(b.y0, b.y1), R.range(1.5, 5), 0.5, 9, 5); } g.globalAlpha = 1;
    // the ground edge, bright, with the hollow above it; nicks where it has met other knives
    g.fillStyle = '#a9b6b8'; g.beginPath(); g.moveTo(6, -30); for (let z = 6; z <= TIP; z += 6) g.lineTo(z, at(z, 2) + Math.min(11, (TIP - z) * 0.32) + 0.35 * Math.sin(z * 0.9)); g.lineTo(TIP + 4, -30); g.fill();
    g.fillStyle = '#ced8d6'; g.beginPath(); g.moveTo(6, -30); for (let z = 6; z <= TIP; z += 6) g.lineTo(z, at(z, 2) + 2.2); g.lineTo(TIP + 4, -30); g.fill();
    g.fillStyle = '#8b999e'; g.beginPath(); g.moveTo(186, 22); g.lineTo(186, 12.5); g.lineTo(206, 6.4); g.lineTo(228, 1); g.lineTo(TIP, -5); g.lineTo(TIP, 22); g.fill(); // the clip, ground bright too
    g.fillStyle = 'rgba(28,36,44,0.7)'; g.fillRect(26, 9.6, 140, 1.5); g.fillStyle = 'rgba(190,204,206,0.6)'; g.fillRect(26, 8.7, 140, 0.8); // a groove under the back
    PAINT.scroll(g, 30, -1, 7.4, 1, '#27313a', 0.75); PAINT.scroll(g, 47, -1.6, 6.6, -1, '#27313a', 0.7); PAINT.scroll(g, 62, -1, 5.4, 1, '#27313a', 0.65);
    g.fillStyle = 'rgba(66,48,38,0.45)'; for (const [z, y, r] of [[96, 3, 3], [151, -4, 2.2], [120, 13, 2], [14, 12, 3.6]]) PAINT.blob(g, z, y, r, 0.7, 9, 1.8); // old rust, wiped
  });
  S.region('horn', [-124, 2], [-20, 20], [0, 175, 560, 178], (g, R, b) => {
    g.fillStyle = '#4a3a31'; g.fillRect(b.z0, b.y0, b.w, b.h);
    for (let i = 0; i < 34; i++) { const y = R.range(b.y0, b.y1), z = R.range(b.z0, b.z1), l = R.range(14, 46); g.strokeStyle = R() < 0.55 ? '#33271f' : '#6e5a48'; g.globalAlpha = 0.7; g.lineWidth = R.range(0.6, 2.2); g.beginPath(); g.moveTo(z, y); g.quadraticCurveTo(z + l / 2, y + R.range(-2, 2), z + l, y + R.range(-1.5, 1.5)); g.stroke(); } g.globalAlpha = 1;
    g.fillStyle = '#84705a'; g.globalAlpha = 0.5; PAINT.blob(g, -58, 10, 6, 0.5, 11, 4.4); PAINT.blob(g, -30, -9, 4, 0.5, 11, 4); g.globalAlpha = 1;
    for (const z of [-24, -56, -88]) { g.fillStyle = 'rgba(20,12,10,0.65)'; g.beginPath(); g.arc(z, 0, 4.4, 0, 7); g.fill(); g.fillStyle = '#a88a55'; g.beginPath(); g.arc(z, 0, 3.4, 0, 7); g.fill(); g.fillStyle = '#d9c48c'; g.beginPath(); g.arc(z - 0.8, 1, 1.2, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(16,10,10,0.6)'; g.fillRect(-4, -20, 8, 40); g.fillRect(-118, -20, 3, 40);
  });
  return S;
}
/** The blade as faces with firm edges: a flat, the ground edge, the back. */
function bladeGeo() {
  const pos = [], quad = (a, b, c, d) => pos.push(...a, ...b, ...c, ...a, ...c, ...d), n = BLADE.length;
  const ring = ([z, t, e], i) => { const thin = i > 6 ? 1 - (i - 6) / (n - 6.4) : 1, m = Math.min(t, e + Math.min(11, (TIP - z) * 0.32)); return { t: (s) => [s * 2.7 * thin, t, z], m: (s) => [s * 2.5 * thin, m, z], e: [0, e, z] }; };
  const r = BLADE.map(ring);
  for (let i = 0; i < n - 1; i++) { const a = r[i], b = r[i + 1]; for (const s of [1, -1]) { const q = (p1, p2, p3, p4) => (s > 0 ? quad(p1, p2, p3, p4) : quad(p4, p3, p2, p1)); q(a.m(s), a.t(s), b.t(s), b.m(s)); q(a.e, a.m(s), b.m(s), b.e); } quad(a.t(1), a.t(-1), b.t(-1), b.t(1)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  // a face turned the wrong way would be dark: turn every face outwards
  const p = g.attributes.position, N = g.attributes.normal; for (let i = 0; i < p.count; i += 3) { const cx = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, cy = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3; if (N.getX(i) * cx < -1e-4 || (Math.abs(N.getX(i)) < 0.05 && N.getY(i) * (cy > -2 ? 1 : -1) < 0)) { const a = [p.getX(i + 1), p.getY(i + 1), p.getZ(i + 1)]; p.setXYZ(i + 1, p.getX(i + 2), p.getY(i + 2), p.getZ(i + 2)); p.setXYZ(i + 2, ...a); } }
  g.computeVertexNormals(); return g;
}
/** The knife's shapes, on a bench. low: the one that flies and stays in a wall, under 300 triangles. */
function shapes(B, node, low) {
  const n = low ? 6 : 14;
  B.add(node, 'steel', wears('blade', bladeGeo()));
  B.add(node, 'walnut', wears('horn', limb(low ? [[0, 0, 12.5, 9, 2.4], [-60, 0.6, 14.4, 10.6, 2.4], [-116, -2, 15.6, 10.4, 2.4]] : [[1, 0, 12, 8.6, 2.4], [-14, 0.4, 12.6, 9.4, 2.4], [-44, 1, 15, 11, 2.4], [-74, 0.4, 13.6, 10, 2.4], [-100, -1.4, 14.6, 10, 2.4], [-116, -3, 16.4, 10.6, 2.4]], { sides: n })));
  const guard = [[0, -30], [3, -35], [8, -36], [9, -31], [7, -26], [7, 22], [9, 27], [8, 31], [2, 31], [0, 25]];
  B.add(node, 'brass', wears('#brass', side(low ? [[0, -34], [8, -34], [8, 30], [0, 30]] : guard, 13, { bevel: low ? 0 : 1.2, bevelSegments: 1 })), wears('#brassWorn', limb(low ? [[-115, -3, 17, 11, 2.4], [-123, -3.4, 13, 8, 2.4]] : [[-114, -3, 17.4, 11.4, 2.4], [-119, -3.2, 17.4, 11.4, 2.4], [-124, -3.6, 13, 8, 2.4]], { sides: n })));
}
function build() { const B = bench(paint()); B.node('knife', [0, 0, 0]); shapes(B, 'knife', false); return B; }
/** The knife that flies: its own model, the point at the origin, the blade along +z. */
export function thrown() { const B = bench(paint()); B.node('knife', [0, -4.5, TIP]); shapes(B, 'knife', true); const g = B.nodes.knife; g.position.set(0, 0, 0); g.name = 'knife-thrown'; g.removeFromParent(); return { group: g, sheet: B.sheet }; }

// ---------------------------------------------------------------------------------------------------------- the clips
// Written as the eye sees it: at [m to the right, up, minus is ahead], turned [yaw + to the left, pitch + up, roll - with the
// edge to the left]; the rig is turned back from the hold so the numbers are the picture's.
const HOLD = { at: [0.185, -0.160, -0.45], turn: [0.80, 0.42, 0.06] };
const FACE = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI), HELD = new THREE.Quaternion().setFromEuler(new THREE.Euler(...HOLD.turn)).multiply(FACE), BACK = HELD.clone().invert(), HOME = V(...HOLD.at);
const inEye = (v) => V(...v).applyQuaternion(BACK).toArray(); // a way in the picture, as the rig says it
const still = new THREE.Euler().setFromQuaternion(FACE.clone().invert().multiply(HELD), 'YXZ'), R0 = [still.y, -still.x, -still.z].map((a) => a / K0.DEG);
const Q = BACK.clone().multiply(FACE);
/** keys: [time, at, turn, ease]; null: the hold. */
function path(s, t, keys) {
  const p = K(t, keys.map(([a, x, , e]) => [a, x ?? HOLD.at, e])), r = K(t, keys.map(([a, , x, e]) => [a, x ?? R0, e]));
  s.gp = add3(s.gp, V(...p).sub(HOME).applyQuaternion(BACK).toArray()); s.q = Q.clone(); s.yaw += r[0]; s.pitch += r[1]; s.roll += r[2];
}
const elbow = (s, t, keys) => { s.elbR = inEye(K(t, keys)); };
const flat = { f: [[2, 6, 5, 8], [6, 10, 8, 2], [8, 12, 9, -4], [10, 14, 10, -10]], t: [-6, 26, -20, 4, 6] }; // the hand thrown open
const clips = {
  idle: { ...breathe(2.4), fn(s, t) { breathe(2.4).fn(s, t); const a = (t / 2.4) * Math.PI * 2; s.roll += 2.2 * Math.sin(a - 0.6); s.yaw += 1.2 * Math.sin(a + 0.8); s.loose = 0.12 + 0.1 * Math.sin(a - 0.4); } },
  // From high on the right down to the left, the edge leading: across the middle at 0.12, gone past by 0.17.
  fire: { len: 0.4, moments: { slash: 0.12 }, fn(s, t) {
    path(s, t, [[0, null, null], [0.045, [0.27, 0.035, -0.41], [-22, 52, -36], 'out'], [0.12, [0.045, -0.035, -0.53], [32, 14, -66], 'in2'], [0.165, [-0.20, -0.125, -0.44], [84, -8, -80], 'out'], [0.22, [-0.25, -0.17, -0.40], [98, -12, -82], 'smooth'], [0.4, null, null, 'smooth']]);
    elbow(s, t, [[0, [0, 0, 0]], [0.05, [0.06, 0.05, 0], 'out'], [0.14, [-0.03, 0.03, -0.08], 'in2'], [0.22, [-0.07, 0, -0.06], 'smooth'], [0.4, [0, 0, 0], 'smooth']]);
  } },
  // And back: from the left up to the right, the back of the hand leading.
  fireB: { len: 0.4, moments: { slash: 0.12 }, fn(s, t) {
    path(s, t, [[0, null, null], [0.05, [-0.12, -0.10, -0.42], [78, 6, 48], 'out'], [0.12, [0.06, -0.045, -0.53], [16, 16, 66], 'in2'], [0.165, [0.25, 0.01, -0.45], [-42, 26, 68], 'out'], [0.22, [0.285, 0.015, -0.43], [-52, 32, 60], 'smooth'], [0.4, null, null, 'smooth']]);
    elbow(s, t, [[0, [0, 0, 0]], [0.05, [-0.08, 0.02, -0.04], 'out'], [0.14, [0.02, 0.05, -0.06], 'in2'], [0.4, [0, 0, 0], 'smooth']]);
  } },
  // The throw: up beside the ear, a whip forward at the crosshair, gone at 0.15 with the hand open after it; then the hand falls away.
  alt: { len: 0.45, moments: { gone: 0.15 }, fn(s, t) {
    path(s, t, [[0, null, null], [0.075, [0.205, 0.055, -0.37], [4, 104, 6], 'out'], [0.15, [0.075, -0.035, -0.64], [3, 4, 2], 'in2'], [0.2, [0.05, -0.085, -0.66], [4, -26, 0], 'out'], [0.4, [0.12, -0.50, -0.42], [4, -58, 0], 'in2'], [0.45, [0.12, -0.56, -0.40], [4, -60, 0]]]);
    s.part.gone = t >= 0.15 ? 1 : 0; s.R = [[0, { g: 'grip', to: [flat, K(t, [[0.13, 0], [0.165, 1, 'snap'], [0.24, 0.8], [0.4, 0.3, 'smooth']])] }]];
    elbow(s, t, [[0, [0, 0, 0]], [0.075, [0.05, 0.10, 0.02], 'out'], [0.16, [-0.02, 0.07, -0.10], 'in2'], [0.4, [0, -0.2, 0], 'smooth']]);
  } },
  // Out of the sheath behind the hip: it comes up reversed, low on the right, and flips round to its place.
  draw: { len: 0.3, moments: { out: 0.09, ready: 0.2 }, fn(s, t) {
    path(s, t, [[0, [0.27, -0.40, -0.38], [30, -110, 36]], [0.045, [0.255, -0.255, -0.40], [28, -86, 32], 'out'], [0.14, [0.18, -0.135, -0.46], [R0[0] + 4, R0[1] + 10, R0[2] - 8], 'smooth'], [0.21, [0.186, -0.164, -0.448], [R0[0] - 1, R0[1] - 4, R0[2] + 2], 'smooth'], [0.3, null, null, 'smooth']]);
    s.loose = 0.7 * bump(t, 0.04, 0.09, 0.18); elbow(s, t, [[0, [0.05, -0.08, 0.04]], [0.15, [0, 0.01, 0], 'smooth'], [0.28, [0, 0, 0], 'smooth']]);
  } },
};

export default {
  id: 'knife', name: 'the bowie knife', hold: [0, 0, -52], build, hands: ['R'], rest: HOLD,
  marks: { tip: ['knife', [0, -4.5, TIP]], edge: ['knife', [0, -20, 130]] }, start: { R: 'grip' }, elbow: { R: [-0.13, -0.24, -0.34] },
  grips: { grip: { side: 'R', k: [-26, -26, -57], fingers: [0.05, -0.86, 0.51], back: [-1, -0.05, 0], pose: { f: [[40, 60, 30, 3], [50, 65, 40, 0], [52, 65, 40, 0], [50, 60, 40, 0]], t: [10, 5, -40, 10, 20] }, solve: { from: [-6, 6, 6], thumb: { at: [9, 8, -26], up: [0.9, 0.45, 0] } } } },
  move: { gone: (n, v) => { n.knife.scale.setScalar(v ? 0.001 : 1); } }, clips,
};
