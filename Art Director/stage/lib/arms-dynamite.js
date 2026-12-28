// Dynamite: one stick in brown waxed paper with the mine's label, in the right hand; a lit cigar in the left. The cigar
// touches the fuse, the fuse gets shorter as it burns (he can see how long he has), and it goes overarm.
// The stick stands along +y, the fuse on top. The game knows it as `dynamite`.   Virgil, AD, 2026-12-27.
import * as THREE from 'three';
import { Sheet, PAINT, bench, turned, wears, V, K, bump, clamp, mixPose, inFingers, POINT, MM, TAU } from './arms-kit.js';

const R = 15.5, TOP = 104, BOT = -92, N = 6; // the stick; how many pieces the fuse is made of
/** The fuse's line: out of the crimped end, up, and over to the left. u: 0 at the stick, 1 at the free end. */
const FUSE = (u) => [30 * Math.sin(u * 1.9) * u, TOP - 3 + 82 * u - 24 * u * u, 16 * u * u];
const END = FUSE(1);

let kept = null;
function sheet() {
  if (kept) return kept; const S = kept = new Sheet(1867, { fuse: '#b7a684', fuseDark: '#8d7d60', char: '#231c1c', leaf: '#6a4429', leafDark: '#4e3120', band: '#b0925a', ash: '#a7a49c', ember: '#e58a3c' });
  S.region('stick', [0, 98], [BOT, TOP], [0, 0, 512, 960], (g, r, b) => { // unrolled: round it across, up it upwards
    g.fillStyle = '#8f6b42'; g.fillRect(b.z0, b.y0, b.w, b.h);
    for (let i = 0; i < 70; i++) { g.fillStyle = r() < 0.5 ? '#7d5b38' : '#a37d50'; g.globalAlpha = 0.45; g.save(); g.translate(r.range(b.z0, b.z1), r.range(b.y0, b.y1)); g.rotate(1.2 + r.range(-0.3, 0.3)); PAINT.blob(g, 0, 0, r.range(1.5, 5), 0.6, 9, 3); g.restore(); } g.globalAlpha = 1;
    g.fillStyle = '#6f5031'; g.beginPath(); g.moveTo(62, b.y0); g.lineTo(65, b.y0); g.lineTo(77, b.y1); g.lineTo(74, b.y1); g.fill(); // where the paper is lapped
    g.fillStyle = 'rgba(214,190,140,0.5)'; for (let i = 0; i < 14; i++) { const y = r.range(b.y0, b.y1); g.beginPath(); g.moveTo(r.range(0, 90), y); g.lineTo(r.range(0, 90), y + r.range(2, 12)); g.lineTo(r.range(0, 90), y + r.range(0, 4)); g.fill(); } // the shine of the wax in the creases
    for (const y of [TOP - 9, BOT + 9]) { g.strokeStyle = '#4e3823'; g.lineWidth = 0.8; for (let z = 0; z < 98; z += 5) { g.beginPath(); g.moveTo(z, y); g.lineTo(z + 2, y > 0 ? TOP : BOT); g.stroke(); } }
    // the label, once at the front and once behind
    const say = (z, y, h, text, w) => { g.save(); g.translate(z, y); g.scale(1, -1); g.font = `700 ${h}px Georgia, serif`; g.textAlign = 'center'; const m = g.measureText(text).width; g.scale(Math.min(1, w / m), 1); g.fillText(text, 0, 0); g.restore(); };
    for (const z of [24.5, 73.5]) { g.fillStyle = '#d6c69c'; g.fillRect(z - 21, 28, 42, 52); g.fillStyle = '#c4b184'; g.beginPath(); g.moveTo(z - 21, 28); g.lineTo(z - 6, 28); g.lineTo(z - 21, 44); g.fill(); g.strokeStyle = '#2d2622'; g.lineWidth = 0.9; g.strokeRect(z - 19, 30, 38, 48); g.fillStyle = '#2d2622';
      say(z, 70, 6, 'CANYON QUEEN', 33); say(z, 63.6, 5, 'MINING Co.', 26); say(z, 44, 21, 'No.1', 34); g.fillRect(z - 15, 60.6, 30, 0.7); g.fillRect(z - 15, 41, 30, 0.7); say(z, 34.4, 4.6, 'KEEP FROM FIRE', 33); }
  }, false);
  return S;
}
function build() {
  const B = bench(sheet()), put = (g) => g.rotateX(-Math.PI / 2); // turned things lie along z: stood up
  B.node('stick', [0, 0, 0]);
  const body = put(turned([[[R, BOT + 6], [R, TOP - 6]]], 16)); wears('stick', body); body.userData.lay = (x, y, z, u) => [u * 98, y];
  const cap = (y, s) => { const g = put(turned(s > 0 ? [[[R, y - 6], [R - 1.6, y - 1.6]], [[R - 1.6, y - 1.6], [6, y]], [[6, y], [3.4, y - 3]]] : [[[3.4, y + 3], [6, y]], [[6, y], [R - 1.6, y + 1.6]], [[R - 1.6, y + 1.6], [R, y + 6]]], 16)); wears('stick', g); g.userData.lay = (x, yy, z, u) => [u * 98, yy]; return g; };
  B.add('stick', 'walnut', body, cap(TOP, 1), cap(BOT, -1));
  const ring = (y) => wears('#fuseDark', new THREE.TorusGeometry(R + 0.4, 1.3, 4, 14).rotateX(Math.PI / 2).translate(0, y, 0)); B.add('stick', 'brass', ring(TOP - 11), ring(BOT + 11));
  for (let i = 0; i < N; i++) { const a = V(...FUSE(i / N)), b = V(...FUSE((i + 1) / N)), l = a.distanceTo(b) + 0.8, n = B.node(`fuse${i}`, a.toArray(), 'stick'); B.add(`fuse${i}`, 'walnut', wears(i % 2 ? '#fuse' : '#fuse', turned([[[2.5, 0], [2.5, l]], [[2.5, l], [0, l]]], 6)).translate(...a.toArray())); n.quaternion.setFromUnitVectors(V(0, 0, 1), b.sub(a).normalize()); }
  B.node('burning', [0, 0, 0], 'stick'); B.add('burning', 'brass', wears('#char', new THREE.SphereGeometry(3, 6, 4)), wears('#ember', new THREE.SphereGeometry(2.3, 6, 4).translate(0, 1.6, 0)));
  return B;
}
/** The cigar as it lies between thumb and fingers: its origin where they hold it, the ember at +z. */
export const CIGAR = 66;
export function cigar(B) {
  const T = (runs, n = 9) => turned(runs, n);
  return B.loose('cigar', 'walnut', wears('#leaf', T([[[0, -34], [3.6, -33]], [[3.6, -33], [6.4, -22], [7.2, 0], [7.2, 34], [6.8, 48]]])), wears('#band', T([[[7.5, -14], [7.7, -9], [7.5, -4]]])), wears('#leafDark', T([[[6.9, 47.5], [6.8, 52]]])), wears('#ash', T([[[6.8, 52], [6.4, 60], [4.4, 63.4]]])), wears('#ember', T([[[4.4, 63.4], [2.4, CIGAR - 1], [0, CIGAR]]], 7)));
}

const TOUCHWAY = V(-0.72, 0.34, 0.42).normalize(), TOUCH = { head: V(...END).addScaledVector(TOUCHWAY, -CIGAR + 1).toArray(), way: TOUCHWAY.toArray(), spin: 0, by: POINT };
export const AIR = { off: [96, -92, -34], turn: [0, 0, 0] }; // where the cigar waits, from where it touches
const wait = (x = [0, 0, 0]) => ({ g: 'touch', off: AIR.off.map((v, i) => v + x[i]), turn: AIR.turn }), OUTL = { eye: [0.29, -0.30, -0.02], q: [-38, 30, 60], pose: POINT.hold }; // out of the picture, low on the left
const FLAT = { f: [[2, 6, 5, 8], [6, 10, 8, 2], [8, 12, 9, -4], [10, 14, 10, -10]], t: [-6, 26, -20, 4, 6] };
export const HELD = { yaw: 0, pitch: 6, roll: 9 }, BACK = { gp: [-0.034, 0.084, -0.052], yaw: -6, pitch: 34, roll: -6 }; // as it is carried; as it is held back, burning, to be thrown
/** From the carry to the throw, w of the way. */
const lean = (s, w) => { s.gp = BACK.gp.map((v) => v * w); s.yaw = HELD.yaw + (BACK.yaw - HELD.yaw) * w; s.pitch = HELD.pitch + (BACK.pitch - HELD.pitch) * w; s.roll = HELD.roll + (BACK.roll - HELD.roll) * w; };
const LIGHT = 0.3, BURN = 2.3, burnt = (t) => clamp((t - 0.10) / (LIGHT + BURN - 0.10)); // how much of the fuse is gone, t seconds after the button

const clips = {
  // He carries it like a man who knows what it is: hardly a breath. The cigar goes up and down with his jaw's rhythm.
  idle: { len: 2.8, loop: true, fn(s, t) {
    const a = (t / 2.8) * TAU; lean(s, 0); s.gp = [0.0014 * Math.sin(a), 0.0018 * Math.sin(a * 2 + 0.4), 0]; s.roll += 0.9 * Math.sin(a + 0.4); s.pitch += 0.6 * Math.sin(a - 0.7); const lift = (u) => K(t / 2.8, [[u, 0], [u + 0.05, 1, 'smooth'], [u + 0.11, 0, 'back']]); s.ripple = [0.6 * lift(0.62), 0.8 * lift(0.56), 0.8 * lift(0.51), lift(0.46)];
    s.L = [[0, wait([4 * Math.sin(a + 1), 5 * Math.sin(a * 2 + 1.4), 0])]]; s.elbR = [0.002 * Math.sin(a), 0.003 * Math.sin(a * 2), 0];
  } },
  draw: { len: 0.3, moments: { ready: 0.24 }, fn(s, t) {
    lean(s, 0); s.gp = K(t, [[0, [-0.02, -0.26, -0.05]], [0.14, [-0.006, 0.014, 0.006], 'out'], [0.23, [0, -0.004, 0], 'smooth'], [0.3, [0, 0, 0], 'smooth']]); s.roll += K(t, [[0, -46], [0.16, 8, 'out'], [0.24, -2, 'smooth'], [0.3, 0, 'smooth']]); s.pitch += K(t, [[0, -30], [0.16, 6, 'out'], [0.3, 0, 'smooth']]);
    s.L = [[0, OUTL], [0.2, wait([-6, 8, 0]), 'out'], [0.3, wait(), 'smooth']];
  } },
  // Pressed: the cigar is at the fuse at 0.09, it spits, the hand is away again, the stick goes back behind his ear.
  light: { len: LIGHT, moments: { lit: 0.10 }, fn(s, t) {
    lean(s, K(t, [[0.12, 0], [0.29, 1, 'smooth']])); s.part.burnt = burnt(t); const m = K(t, [[0, 0], [0.085, 1, 'out'], [0.12, 1], [0.2, 0, 'smooth']]); s.gp[0] += 0.016 * m; s.gp[1] -= 0.010 * m; s.roll += 7 * m; s.pitch += 3 * bump(t, 0.1, 0.12, 0.2);
    s.L = [[0, wait()], [0.088, 'touch', 'out'], [0.112, 'touch'], [0.27, { g: 'touch', off: [175, -205, -70], turn: AIR.turn }, 'smooth', [0.02, 0, 0]], [0.3, OUTL, 'smooth']];
  } },
  // Held: it shakes a little, then more. What is left of the fuse is the clock. It plays once: 0.3 and 2.3 are the 2.6 s of the rules.
  burn: { len: BURN, moments: {}, fn(s, t) {
    lean(s, 1); s.part.burnt = burnt(t + LIGHT); const w = (t / BURN) ** 2, q = (f, p) => Math.sin(t * f + p) * Math.sin(t * f * 0.37 + p * 2);
    s.gp = [BACK.gp[0] + (0.0012 + 0.0034 * w) * q(41, 1), BACK.gp[1] + 0.004 * Math.sin(t * 3.1) + (0.0012 + 0.0032 * w) * q(47, 2), BACK.gp[2] - 0.012 * w]; s.pitch += 1.4 * Math.sin(t * 2.6) + (0.8 + 2.4 * w) * q(37, 0.4) + 6 * w; s.roll += (0.7 + 2 * w) * q(33, 2.2); s.squeeze = 0; s.loose = 0.25 * bump(t, 0.5, 0.62, 0.8) + 0.25 * bump(t, 1.3, 1.4, 1.55);
  } },
  // Let go: it is out of the hand at 0.03, already on its way; the arm follows it down across him.
  throw: { len: 0.3, moments: { gone: 0.035 }, fn(s, t) {
    s.part.burnt = 0.5; s.part.gone = t >= 0.035 ? 1 : 0; lean(s, K(t, [[0, 0.4], [0.035, 0, 'lin']])); // it starts on its way: the button is up
    s.gp = K(t, [[0, [-0.012, 0.075, 0.020]], [0.035, [0.018, 0.062, 0.150], 'lin'], [0.08, [0.055, -0.020, 0.185], 'out'], [0.15, [0.105, -0.140, 0.110], 'smooth'], [0.24, [0.10, -0.330, 0.02], 'in2'], [0.3, [0.08, -0.40, 0]]]);
    s.pitch = K(t, [[0, 14], [0.035, -16, 'lin'], [0.09, -40, 'out'], [0.2, -52, 'smooth']]); s.yaw = K(t, [[0, 0], [0.06, 12, 'out'], [0.16, 30, 'smooth']]); s.roll = K(t, [[0, 0], [0.08, 14, 'out'], [0.2, 26, 'smooth']]);
    s.R = [[0, { g: 'grip', to: [FLAT, K(t, [[0.02, 0], [0.05, 1, 'snap'], [0.12, 0.8], [0.26, 0.25, 'smooth']])] }]]; s.elbR = K(t, [[0, [0.02, 0.10, 0]], [0.05, [0, 0.10, 0.10], 'out'], [0.2, [0.03, -0.08, 0.06], 'smooth']]);
  } },
  // Set down before his feet: reached down, let go, gone from the picture. The next one is a `draw`.
  lay: { len: 0.32, moments: { down: 0.16 }, fn(s, t) {
    lean(s, 0); s.part.gone = t >= 0.17 ? 1 : 0; s.gp = K(t, [[0, [0, 0, 0]], [0.16, [0.060, -0.150, 0.130], 'smooth'], [0.2, [0.060, -0.150, 0.125]], [0.32, [0.02, -0.34, 0.02], 'in2']]); s.pitch += K(t, [[0, 0], [0.16, -34, 'smooth'], [0.32, -30]]); s.roll += K(t, [[0, 0], [0.16, 30, 'smooth']]);
    s.R = [[0, { g: 'grip', to: [FLAT, K(t, [[0.15, 0], [0.19, 0.7, 'out'], [0.3, 0.3, 'smooth']])] }]]; s.L = [[0, wait()], [0.2, OUTL, 'smooth']];
  } },
  // None left: the cigar alone, and an empty hand that is not shown.
  empty: { len: 2.8, loop: true, fn(s, t) { const a = (t / 2.8) * TAU; s.gp = [0, -0.45, 0]; s.part.gone = 1; s.L = [[0, { g: 'touch', off: [AIR.off[0], AIR.off[1] + 450 + 5 * Math.sin(a * 2), AIR.off[2]], turn: AIR.turn }]]; } },
};
for (const c of Object.values(clips)) { const f = c.fn; c.fn = (s, t) => { s.show.cigar = 1; s.round = { at: 0 }; s.L = [[0, OUTL]]; f(s, t); }; }

export default {
  id: 'dynamite', made: '2026-12-27', name: 'dynamite', hold: [0, 0, 0], build, rest: { at: [0.128, -0.150, -0.405], turn: [0, 0.10, 0] },
  marks: { spark: ['burning', [0, 2, 0]] }, start: { R: 'grip', L: OUTL }, elbow: { R: [-0.13, -0.26, -0.30] },
  grips: { grip: { side: 'R', k: [-24, -20, 22], fingers: [0.28, -0.22, 0.93], back: [-0.94, 0, 0.3], pose: { f: [[50, 84, 46, 4], [58, 88, 48, 1], [60, 88, 48, -3], [58, 84, 46, -6]], t: [20, 8, -70, 24, 24] }, solve: { from: [14, 20, 12], thumb: { at: [6, 26, 15], up: [0.4, 0.2, 0.9], nat: [16, 14, -62, 18, 20] } } },
    touch: { side: 'L', pinch: TOUCH, pose: POINT.hold } },
  props: (B) => ({ cigar: inFingers(cigar(B), 'L', 0, 'round', POINT) }),
  move: { gone: (n, v) => n.stick.scale.setScalar(v ? 0.001 : 1), burnt: (n, v) => { // the pieces go one after another from the free end; the spark sits where it is
    const left = clamp(1 - v) * N; for (let i = 0; i < N; i++) { const w = clamp(left - i); n[`fuse${i}`].scale.set(w ? 1 : 0.001, w ? 1 : 0.001, Math.max(0.001, w)); }
    const p = FUSE(clamp(1 - v)); n.burning.position.set(p[0] * MM, p[1] * MM, p[2] * MM); n.burning.scale.setScalar(v > 0 && v < 1 ? 1 : 0.001);
  } }, clips,
};
