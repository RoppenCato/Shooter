// Fireworks from the paper circus: a rocket of rolled paper, cream and blue, tied to a stick; its name is on the label. The
// stick is in the right hand, a lit cigar in the left. The cigar touches the fuse under it, he points it like a finger, and
// it goes. Or it is stood in the ground and lit there. It stands along +y. The game knows it as `rocket`.   Virgil, AD, 2026-12-30.
import * as THREE from 'three';
import { Sheet, PAINT, bench, turned, block, wears, V, K, bump, clamp, inFingers, POINT, MM, TAU } from './arms-kit.js';
import { cigar, CIGAR } from './arms-dynamite.js';
import { rod } from './arms-swing.js';

const R = 21, AX = 19, AZ = 16, LOW = 76, HIGH = 226, TIP = 296, FOOT = -210, N = 5, ROUND = TAU * R; // the paper tube beside the stick; how many pieces the fuse is made of
/** The fuse: out of the clay in its foot, down, and over to the left. u: 0 at the tube, 1 at the free end. */
const FUSE = (u) => [AX + 6 * u + 40 * u * u, LOW + 2 - 26 * Math.sin(u * 2.5), AZ - 8 * u - 22 * u * u];
const END = FUSE(1);

let kept = null;
function sheet() {
  if (kept) return kept; const S = kept = new Sheet(1880, { fuse: '#b7a684', fuseDark: '#8d7d60', char: '#231c1c', clay: '#6d5a48', leaf: '#6a4429', leafDark: '#4e3120', band: '#b0925a', ash: '#a7a49c', ember: '#e58a3c', cream: '#b9a67c', blue: '#33657f', gold: '#a3834a', goldDark: '#7a5c33', cord: '#54412f' });
  S.region('paper', [0, ROUND], [LOW, HIGH], [0, 0, 512, 600], (g, r, b) => { // unrolled: round it across, up it upwards
    g.fillStyle = '#b9a67c'; g.fillRect(b.z0, b.y0, b.w, b.h);
    const w = b.w / 6, rise = b.w * 0.62; // stripes that wind round it, and meet where the paper is lapped
    for (let i = -8; i < 16; i += 2) { g.fillStyle = i % 4 ? '#33657f' : '#2c5a74'; g.beginPath(); g.moveTo(b.z0, b.y0 + i * w); g.lineTo(b.z1, b.y0 + i * w + w * 4); g.lineTo(b.z1, b.y0 + i * w + w * 5); g.lineTo(b.z0, b.y0 + i * w + w); g.fill(); }
    for (let i = 0; i < 90; i++) { g.fillStyle = r() < 0.5 ? 'rgba(96,74,52,0.22)' : 'rgba(214,196,150,0.24)'; g.save(); g.translate(r.range(b.z0, b.z1), r.range(b.y0, b.y1)); g.rotate(0.5 + r.range(-0.3, 0.3)); PAINT.blob(g, 0, 0, r.range(1.5, 5), 0.6, 9, 2.6); g.restore(); }
    for (const [y, h] of [[LOW + 5, 6], [HIGH - 9, 8]]) { g.fillStyle = '#b98a35'; g.fillRect(b.z0, y, b.w, h); g.fillStyle = '#86602a'; g.fillRect(b.z0, y, b.w, 1.2); }
    const say = (z, y, h, text, wide) => { g.save(); g.translate(z, y); g.scale(1, -1); g.font = `700 ${h}px Georgia, serif`; g.textAlign = 'center'; g.scale(Math.min(1, wide / g.measureText(text).width), 1); g.fillText(text, 0, 0); g.restore(); };
    const star = (z, y, q) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU + TAU / 4, k = i % 2 ? q * 0.42 : q; g[i ? 'lineTo' : 'moveTo'](z + Math.cos(a) * k, y + Math.sin(a) * k); } g.fill(); };
    for (const z of [b.w * 0.25 - 12, b.w * 0.75 - 12]) { // the label: once to him, once away from him
      g.fillStyle = '#c0ad82'; g.fillRect(z - 25, 112, 50, 74); g.strokeStyle = '#2a2a33'; g.lineWidth = 1.2; g.strokeRect(z - 22.5, 114.5, 45, 69); g.fillStyle = '#2a2a33';
      say(z, 164, 15, 'GOOD', 39); say(z, 147, 15, 'NIGHT', 39); g.fillRect(z - 17, 142, 34, 0.9); say(z, 134.5, 6.4, 'THE PAPER', 34); say(z, 126.6, 6.4, 'CIRCUS', 27); g.fillStyle = '#9c7029'; star(z, 121, 3.6); star(z - 12, 121, 2.6); star(z + 12, 121, 2.6);
    }
    g.fillStyle = 'rgba(52,40,36,0.4)'; g.fillRect(b.z0, b.y0, b.w, 3);
  }, false);
  S.region('cone', [0, ROUND], [HIGH - 8, TIP], [512, 0, 512, 300], (g, r, b) => {
    for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#a3834a' : '#8d6d3a'; g.fillRect(b.z0 + (i / 12) * b.w, b.y0, b.w / 12 + 0.3, b.h); }
    for (let i = 0; i < 26; i++) { g.fillStyle = r() < 0.5 ? 'rgba(92,62,34,0.3)' : 'rgba(196,166,104,0.35)'; g.save(); g.translate(r.range(b.z0, b.z1), r.range(b.y0, b.y1)); g.rotate(1.4); PAINT.blob(g, 0, 0, r.range(1.5, 4), 0.6, 8, 3); g.restore(); }
    g.fillStyle = '#33657f'; g.fillRect(b.z0, b.y0, b.w, 6);
  }, false);
  S.region('lath', [-8, 8], [FOOT, 215], [512, 320, 60, 640], (g, r, b) => {
    g.fillStyle = '#a3895d'; g.fillRect(b.z0, b.y0, b.w, b.h); for (let i = 0; i < 26; i++) { g.fillStyle = r() < 0.6 ? '#86693f' : '#b89f70'; g.fillRect(r.range(b.z0, b.z1), r.range(b.y0, b.y1), r.range(0.5, 1.6), r.range(20, 90)); }
    g.fillStyle = '#5f4a33'; g.fillRect(b.z0, b.y0, b.w, 26); // it has stood in the earth before
  }, false);
  return S;
}
function build() {
  const B = bench(sheet()), stand = (g) => g.rotateX(-Math.PI / 2), wrapped = (part, runs, n) => { const g = stand(turned(runs, n)); wears(part, g); g.userData.lay = (x, y, z, u) => [u * ROUND, y]; return g.translate(AX, 0, AZ); };
  B.node('stick', [0, 0, 0]);
  const lath = block([-4, FOOT, -3.5], [4, 206, 3.5]); wears('lath', lath); lath.userData.lay = (x, y, z) => [Math.abs(x) > 3.9 ? z : x, y];
  const cone = wrapped('cone', [[[R + 5.5, HIGH - 7], [R - 1, HIGH + 8]], [[R - 1, HIGH + 8], [1.4, TIP - 1], [0, TIP]]], 24), p = cone.attributes.position;
  for (let i = 0; i < p.count; i++) if (p.getY(i) < HIGH) { const j = Math.round((Math.atan2(p.getZ(i) - AZ, p.getX(i) - AX) / TAU) * 24 + 24); if (j % 2) p.setY(i, p.getY(i) + 7); } // its hem is cut in points
  B.add('stick', 'walnut', lath, wrapped('paper', [[[R, LOW], [R, HIGH]]], 18), cone,
    wears('#clay', stand(turned([[[5, LOW + 5], [R - 4, LOW + 4]], [[R - 4, LOW + 4], [R, LOW]]], 14)).translate(AX, 0, AZ)), wears('#char', stand(turned([[[0, LOW + 7], [5, LOW + 5]]], 8)).translate(AX, 0, AZ)));
  for (const y of [100, 200]) for (const e of [0, 4]) { // tied on with string
    const pts = Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * TAU, out = V(Math.cos(a), 0, Math.sin(a)), q = Math.max(out.x * AX + out.z * AZ + R, 6); return [out.x * 0 + (q === 6 ? out.x * 6 : AX + out.x * R), y + e + Math.sin(a * 2) * 0.8, q === 6 ? out.z * 6 : AZ + out.z * R]; });
    B.add('stick', 'walnut', wears('#cord', rod(pts.map(([x, y, z], i) => [x + Math.cos((i / 12) * TAU) * 1.2, y, z + Math.sin((i / 12) * TAU) * 1.2]), [2, 2], 4, 22)));
  }
  B.node('tails', [AX, HIGH - 4, AZ], 'stick'); // three slips of paper under the hem
  for (const [a, l, c] of [[2.5, 74, '#gold'], [3.6, 96, '#cream'], [4.5, 62, '#blue']]) { const x = AX + Math.cos(a) * (R + 2), z = AZ + Math.sin(a) * (R + 2), ox = Math.cos(a), oz = Math.sin(a), g = rod([[x, HIGH - 2, z], [x + ox * 7, HIGH - l * 0.35, z + oz * 7], [x + ox * 3, HIGH - l * 0.7, z + oz * 3], [x + ox * 9, HIGH - l, z + oz * 9]], [4.2, 4.6, 4.4, 5], 4, 6); B.add('tails', 'walnut', wears(c, g)); }
  for (let i = 0; i < N; i++) { const a = V(...FUSE(i / N)), b = V(...FUSE((i + 1) / N)), l = a.distanceTo(b) + 0.8, n = B.node(`fuse${i}`, a.toArray(), 'stick'); B.add(`fuse${i}`, 'walnut', wears('#fuse', turned([[[2.3, 0], [2.3, l]], [[2.3, l], [0, l]]], 6)).translate(...a.toArray())); n.quaternion.setFromUnitVectors(V(0, 0, 1), b.sub(a).normalize()); }
  B.node('burning', [0, 0, 0], 'stick'); B.add('burning', 'brass', wears('#char', new THREE.SphereGeometry(3, 6, 4)), wears('#ember', new THREE.SphereGeometry(2.3, 6, 4).translate(0, -1.6, 0)));
  return B;
}

const TOUCHWAY = V(-0.80, 0.30, 0.52).normalize(), TOUCH = { head: V(...END).addScaledVector(TOUCHWAY, -CIGAR + 1).toArray(), way: TOUCHWAY.toArray(), spin: 0, by: POINT };
const AIR = [100, -30, -30], wait = (x = [0, 0, 0]) => ({ g: 'touch', off: AIR.map((v, i) => v + x[i]) }), OUTL = { eye: [0.29, -0.30, -0.02], q: [-38, 30, 60], pose: POINT.hold }; // out of the picture, low on the left
const FLAT = { f: [[2, 6, 5, 8], [6, 10, 8, 2], [8, 12, 9, -4], [10, 14, 10, -10]], t: [-6, 26, -20, 4, 6] };
const HELD = { gp: [0, 0, 0], yaw: -4, pitch: -6, roll: 7 }, AIMED = { gp: [-0.045, 0.050, 0.030], yaw: 26, pitch: -56, roll: -12 }; // as it is carried; as it is pointed at somebody (the stick lies along the palm: no wrist can tip a candle straight ahead)
const lean = (s, w) => { s.gp = HELD.gp.map((v, i) => v + (AIMED.gp[i] - v) * w); for (const k of ['yaw', 'pitch', 'roll']) s[k] = HELD[k] + (AIMED[k] - HELD[k]) * w; };
const LIGHT = 0.34, burnt = (t) => clamp((t - 0.10) / (LIGHT - 0.12));

const clips = {
  // He holds it up like a flower for somebody. The slips of paper never hang quite still.
  idle: { len: 2.8, loop: true, fn(s, t) {
    const a = (t / 2.8) * TAU; lean(s, 0); s.gp = [0.0014 * Math.sin(a), 0.0018 * Math.sin(a * 2 + 0.4), 0]; s.roll += 1.1 * Math.sin(a + 0.4); s.pitch += 0.8 * Math.sin(a - 0.7); s.part.tail = [4 * Math.sin(a * 2 + 1), 5 * Math.sin(a - 1.2)];
    const lift = (u) => K(t / 2.8, [[u, 0], [u + 0.05, 1, 'smooth'], [u + 0.11, 0, 'back']]); s.ripple = [0.6 * lift(0.62), 0.8 * lift(0.56), 0.8 * lift(0.51), lift(0.46)];
    s.L = [[0, wait([4 * Math.sin(a + 1), 5 * Math.sin(a * 2 + 1.4), 0])]]; s.elbR = [0.002 * Math.sin(a), 0.003 * Math.sin(a * 2), 0];
  } },
  draw: { len: 0.3, moments: { ready: 0.24 }, fn(s, t) {
    lean(s, 0); s.gp = K(t, [[0, [-0.02, -0.38, -0.05]], [0.14, [-0.006, 0.018, 0.006], 'out'], [0.23, [0, -0.005, 0], 'smooth'], [0.3, [0, 0, 0], 'smooth']]); s.roll += K(t, [[0, -40], [0.16, 9, 'out'], [0.24, -3, 'smooth'], [0.3, 0, 'smooth']]); s.pitch += K(t, [[0, -30], [0.16, 8, 'out'], [0.3, 0, 'smooth']]);
    s.part.tail = K(t, [[0, [30, 0]], [0.14, [-34, 10], 'out'], [0.24, [12, -6], 'smooth'], [0.3, [0, 0], 'smooth']]); s.L = [[0, OUTL], [0.2, wait([-6, 8, 0]), 'out'], [0.3, wait(), 'smooth']];
  } },
  // Pressed: the cigar is at the fuse at 0.09, it spits, and he points it at somebody. It goes at the end of this, by itself.
  light: { len: LIGHT, moments: { lit: 0.10 }, fn(s, t) {
    lean(s, K(t, [[0.12, 0], [0.27, 1.05, 'smooth'], [0.34, 1, 'smooth']])); s.part.burnt = burnt(t); const m = K(t, [[0, 0], [0.085, 1, 'out'], [0.12, 1], [0.2, 0, 'smooth']]); s.gp[0] += 0.018 * m; s.gp[1] -= 0.008 * m; s.roll += 8 * m; s.squeeze = 0.6 * bump(t, 0.2, 0.3, 0.34);
    const q = K(t, [[0.24, 0], [0.33, 1, 'in2']]); s.pitch += 1.6 * q * Math.sin(t * 190); s.roll += 1.4 * q * Math.sin(t * 160 + 1); // it pulls
    s.part.tail = K(t, [[0, [0, 0]], [0.12, [0, 14], 'out'], [0.24, [-46, -10], 'smooth'], [0.34, [20, 6], 'smooth']]);
    s.L = [[0, wait()], [0.088, 'touch', 'out'], [0.112, 'touch'], [0.27, { g: 'touch', off: [175, -190, -70] }, 'smooth', [0.02, 0, 0]], [0.3, OUTL, 'smooth']];
  } },
  // Gone out of the fist: the hand is thrown up and back, open, and shaken once; then down for the next one.
  throw: { len: 0.42, moments: { gone: 0.02 }, fn(s, t) {
    s.part.burnt = 1; s.part.gone = t >= 0.02 ? 1 : 0; lean(s, 1);
    s.gp = K(t, [[0, AIMED.gp], [0.05, [-0.030, 0.104, -0.045], 'snap'], [0.13, [-0.026, 0.088, -0.020], 'smooth'], [0.21, [-0.030, 0.096, -0.028], 'smooth'], [0.42, [0.05, -0.40, -0.02], 'in2']]);
    s.pitch += K(t, [[0, 0], [0.05, 30, 'snap'], [0.14, 16, 'smooth'], [0.42, 24, 'smooth']]); s.roll += K(t, [[0, 0], [0.05, -10, 'snap'], [0.13, 12, 'smooth'], [0.19, -9, 'smooth'], [0.25, 6, 'smooth'], [0.42, 0, 'smooth']]);
    s.R = [[0, { g: 'grip', to: [FLAT, K(t, [[0.0, 0], [0.05, 0.9, 'snap'], [0.16, 0.6, 'smooth'], [0.4, 0.2, 'smooth']])] }]];
  } },
  // Stood in the ground at 0.15 with a push, let go; the cigar comes down to it at 0.28; both hands away.
  lay: { len: 0.4, moments: { down: 0.15, lit: 0.28 }, fn(s, t) {
    lean(s, 0); s.part.gone = t >= 0.17 ? 1 : 0; s.gp = K(t, [[0, [0, 0, 0]], [0.05, [-0.01, 0.022, 0.02], 'out'], [0.15, [-0.045, -0.190, 0.130], 'in2'], [0.2, [-0.045, -0.180, 0.125], 'out'], [0.4, [0.02, -0.40, 0.02], 'in2']]); s.pitch += K(t, [[0, 0], [0.15, -8, 'smooth']]); s.roll += K(t, [[0, 0], [0.15, -6, 'smooth'], [0.4, 10, 'smooth']]);
    s.part.tail = K(t, [[0, [0, 0]], [0.1, [-40, 0], 'smooth'], [0.17, [10, 0], 'out']]);
    s.R = [[0, { g: 'grip', to: [FLAT, K(t, [[0.15, 0], [0.19, 0.7, 'out'], [0.36, 0.3, 'smooth']])] }]]; s.L = [[0, wait()], [0.14, { eye: [0.10, -0.24, -0.30], q: [-30, 34, 30], pose: POINT.hold }, 'smooth'], [0.27, { eye: [0.02, -0.265, -0.38], q: [-34, 20, 30], pose: POINT.hold }, 'smooth'], [0.30, { eye: [0.02, -0.265, -0.38], q: [-34, 20, 30], pose: POINT.hold }], [0.4, OUTL, 'smooth']];
  } },
  // None left: the cigar alone, and an empty hand that is not shown.
  empty: { len: 2.8, loop: true, fn(s, t) { const a = (t / 2.8) * TAU; s.gp = [0, -0.45, 0]; s.part.gone = 1; s.L = [[0, { g: 'touch', off: [AIR[0], AIR[1] + 450 + 5 * Math.sin(a * 2), AIR[2]] }]]; } },
};
for (const c of Object.values(clips)) { const f = c.fn; c.fn = (s, t) => { s.show.cigar = 1; s.round = { at: 0 }; s.part.tail = [0, 0]; s.L = [[0, OUTL]]; f(s, t); }; }

export default {
  id: 'rocket', made: '2026-12-30', name: 'fireworks', hold: [0, 0, 0], build, rest: { at: [0.150, -0.190, -0.440], turn: [0, 0.10, 0], whole: true },
  marks: { spark: ['burning', [0, -2, 0]], foot: ['stick', [AX, LOW, AZ]] }, start: { R: 'grip', L: OUTL }, elbow: { R: [-0.13, -0.26, -0.30] },
  grips: { grip: { side: 'R', k: [-17, -8, 17], fingers: [0.24, 0.56, 0.79], back: [-0.94, 0, 0.3], pose: { f: [[56, 88, 50, 4], [62, 92, 52, 1], [64, 92, 52, -3], [62, 88, 50, -6]], t: [20, 8, -74, 30, 30] }, solve: { from: [14, 20, 12], thumb: { at: [2, 40, 6], up: [0.4, 0.2, 0.9], nat: [16, 14, -66, 24, 26] } } },
    touch: { side: 'L', pinch: TOUCH, pose: POINT.hold } },
  props: (B) => ({ cigar: inFingers(cigar(B), 'L', 0, 'round', POINT) }),
  move: { gone: (n, v) => n.stick.scale.setScalar(v ? 0.001 : 1), tail: (n, v) => n.tails.rotation.set(v[0] * 0.0175, 0, v[1] * 0.0175), burnt: (n, v) => { // the pieces go one after another from the free end; the spark sits where it is
    const left = clamp(1 - v) * N; for (let i = 0; i < N; i++) { const w = clamp(left - i); n[`fuse${i}`].scale.set(w ? 1 : 0.001, w ? 1 : 0.001, Math.max(0.001, w)); }
    const p = FUSE(clamp(1 - v)); n.burning.position.set(p[0] * MM, p[1] * MM, p[2] * MM); n.burning.scale.setScalar(v > 0 && v < 1 ? 1 : 0.001);
  } }, clips,
};
