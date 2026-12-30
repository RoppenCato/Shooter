// The quick revolver: small, bright as a new coin, black at the grip. It breaks open at the top, the star in the middle of the
// cylinder jumps out and throws all seven cases at once, and seven new ones go in together off a brass ring. The hammer works
// by itself: he only pulls. Round the cylinder runs a hare, one stride further on for each chamber, so when it spins it runs;
// on the barrel stands CATCH ME. Drawn for this game; no maker's gun.
// The game knows it as `quick`.   Virgil, AD, 2026-12-30.
import * as THREE from 'three';
import { Sheet, PAINT, bench, side, turned, wears, breathe, V, K, bump, inFingers, POINT, MM, DEG, TAU } from './arms-kit.js';
import { norm2, loft, squircle, spline, inset, arc, paint as wearing } from './gun.js';

const R = 18.4, CY = -11.8, CH = 11.6, BACKZ = -34, HINGE = [0, -34.6, 9], HAM = [0, -14, -49], TRIGP = [0, -38, -33], OPEN = 62, N = 7, ROUNDR = TAU * R, KNOB = 17;
const BACKP = [[-58, -12], [-66, -22], [-72, -35], [-78, -50], [-83.5, -65], [-87, -79]], FRONTP = [[-44, -40], [-49, -44], [-55, -52], [-61, -62.5], [-67, -75], [-72.5, -88]], HALFP = [7.4, 9.6, 11.2, 12, 12.2, 10.4];

/** A hare at full run, seen from its side. u: 0 to 1, where it is in its stride. */
function hare(g, z, y, s, u, k) {
  const a = u * TAU, reach = Math.cos(a), hump = -Math.sin(a) * 1.3; g.save(); g.translate(z, y); g.scale(s, s); g.fillStyle = g.strokeStyle = k; g.lineCap = 'round';
  g.beginPath(); g.moveTo(8.6, 2.6); g.quadraticCurveTo(3, 4.4 - hump, -3, 3 + hump); g.quadraticCurveTo(-8.6, 2.8, -8.2, -1); g.quadraticCurveTo(-3, -3 + hump * 0.6, 3, -1.8); g.quadraticCurveTo(7.4, -1.4, 8.6, 2.6); g.fill();
  g.beginPath(); g.ellipse(10.4, 3, 2.9, 2, -0.15, 0, 7); g.fill(); g.beginPath(); g.arc(-9, 1.6, 1.5, 0, 7); g.fill(); g.lineWidth = 1.5; g.beginPath(); g.moveTo(9.2, 4.2); g.lineTo(3.6 - reach, 8.2); g.moveTo(8.6, 3.8); g.lineTo(2 - reach, 6.4); g.stroke();
  g.lineWidth = 1.5; const leg = (x0, y0, x1, y1, x2, y2) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
  leg(6, -0.4, 7 + 3 * reach, -3.4, 8 + 6 * reach, -5.6 + 1.6 * Math.abs(reach)); leg(5, -0.6, 5.4 + 3.4 * reach, -3.6, 5.6 + 6.6 * reach, -6 + 1.4 * Math.abs(reach)); g.lineWidth = 2; leg(-6, -0.4, -4.6 - 3.4 * reach, -3.6, -6 - 6.4 * reach, -5.6 + 1.4 * Math.abs(reach)); leg(-5, -0.2, -3.4 - 3 * reach, -3.8, -3.4 - 6 * reach, -6.4 + 1.6 * Math.abs(reach)); g.restore();
}
let kept = null;
function sheet() {
  if (kept) return kept; const S = kept = new Sheet(1880, { copper: '#a8704a', hole: '#1a171c', ring: '#94733f' }), ink = '#2c333c';
  const nickel = (g, r, b, n = 40) => { g.fillStyle = '#a3adad'; g.fillRect(b.z0, b.y0, b.w, b.h); for (let i = 0; i < n; i++) { g.fillStyle = r() < 0.5 ? '#929d9f' : '#b2bab8'; g.globalAlpha = 0.5; PAINT.blob(g, r.range(b.z0, b.z1), r.range(b.y0, b.y1), r.range(0.8, 3), 0.5, 9, 5); } g.globalAlpha = 1; };
  const vine = (g, z0, z1, y, h) => { g.strokeStyle = g.fillStyle = ink; g.lineWidth = 0.45; g.beginPath(); for (let z = z0; z <= z1; z++) g.lineTo(z, y + h * Math.sin((z - z0) * 0.34)); g.stroke(); for (let z = z0 + 2, i = 0; z < z1; z += 3.6, i++) { g.save(); g.translate(z, y + h * Math.sin((z - z0) * 0.34)); g.rotate(i % 2 ? 1 : -1); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(1.6, 1.2, 3.4, 0); g.quadraticCurveTo(1.6, -1.2, 0, 0); g.fill(); g.restore(); } };
  S.region('barrel', [-46, 100], [-40, 17], [0, 0, 760, 300], (g, r, b) => {
    nickel(g, r, b, 60); g.fillStyle = ink; for (const z of [8, 9.4, 92, 93.4]) g.fillRect(z, -9, z === 9.4 || z === 92 ? 0.7 : 0.35, 18); vine(g, 12, 34, 0, 2.6); vine(g, 70, 90, 0, 2.6);
    g.save(); g.translate(52, 0.2); g.scale(1, -1); g.fillStyle = ink; g.font = '700 20px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText('CATCH ME').width; g.scale(32 / w, 7 / 14); g.fillText('CATCH ME', 0, 0); g.restore();
    g.strokeStyle = ink; g.lineWidth = 0.4; g.beginPath(); g.moveTo(-30, 9.6); g.lineTo(90, 9.6); g.stroke(); PAINT.scroll(g, 5, -20, 4, 1, ink, 0.5); PAINT.scroll(g, 14, -20, 3, -1, ink, 0.45);
  });
  S.region('frame', [-92, 18], [-94, 14], [0, 310, 500, 490], (g, r, b) => {
    nickel(g, r, b); PAINT.scroll(g, -48, -25, 6, -1, ink, 0.6); PAINT.scroll(g, -44, -9, 4.4, 1, ink, 0.5); vine(g, -34, 6, -35.6, 1.5);
    for (const [z, y, q] of [[9, -34.6, 3], [-49, -14, 2.4], [-33, -37.4, 2]]) { g.fillStyle = 'rgba(22,26,34,0.65)'; g.beginPath(); g.arc(z, y, q + 0.8, 0, 7); g.fill(); g.fillStyle = '#c0c8c5'; g.beginPath(); g.arc(z, y, q, 0, 7); g.fill(); g.strokeStyle = '#2a2f38'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(z - q * 0.7, y - q * 0.5); g.lineTo(z + q * 0.7, y + q * 0.5); g.stroke(); }
  });
  S.region('cylinder', [BACKZ, 0], [0, ROUNDR], [770, 0, 250, 860], (g, r, b) => {
    nickel(g, r, b, 50); const w = ROUNDR / N; g.fillStyle = ink; for (const z of [-28.6, -4.4]) g.fillRect(z, 0, 0.9, ROUNDR); for (const z of [-27, -5.6]) g.fillRect(z, 0, 0.4, ROUNDR);
    for (let k = 0; k < N; k++) { const y = (k + 0.55) * w; hare(g, -16.6, y, 0.78, k / N, ink); g.strokeStyle = ink; g.lineWidth = 0.35; for (let i = 0; i < 6; i++) { const z = -25 + i * 3.4; g.beginPath(); g.moveTo(z, y - 6.4); g.lineTo(z + 0.8, y - 4.8 + (i % 2)); g.moveTo(z, y - 6.4); g.lineTo(z - 0.9, y - 5.2); g.stroke(); } }
  }, false);
  S.region('horn', [-92, -40], [-94, -8], [510, 310, 250, 490], (g, r, b) => { // hard black rubber, pressed in a pattern: squares, a border, a hare's head in an oval
    g.fillStyle = '#2b2a30'; g.fillRect(b.z0, b.y0, b.w, b.h); for (let i = 0; i < 40; i++) { g.fillStyle = r() < 0.5 ? '#232228' : '#36353b'; g.globalAlpha = 0.6; PAINT.blob(g, r.range(b.z0, b.z1), r.range(b.y0, b.y1), r.range(1, 5), 0.5, 9, 3); } g.globalAlpha = 1; PAINT.checks(g, [-92, -40, -94, -20], 2.8, '#121116', 0.8, 0.85); PAINT.checks(g, [-90.8, -40, -94, -20], 2.8, '#55535a', 0.35, 0.85);
    g.fillStyle = '#2b2a30'; g.beginPath(); g.ellipse(-66.5, -52, 6.2, 9, -0.4, 0, 7); g.fill(); g.strokeStyle = '#77747a'; g.lineWidth = 0.7; g.stroke(); g.save(); g.translate(-66.5, -53); g.fillStyle = '#8c888c'; g.beginPath(); g.ellipse(0, -1.4, 2.2, 2.8, 0, 0, 7); g.fill(); g.lineWidth = 1.5; g.lineCap = 'round'; g.strokeStyle = '#8c888c'; g.beginPath(); g.moveTo(-0.8, 1); g.lineTo(-2, 7); g.moveTo(0.8, 1); g.lineTo(1.8, 7); g.stroke(); g.restore();
    g.fillStyle = 'rgba(0,0,0,0.6)'; g.beginPath(); g.arc(-74.5, -72, 3, 0, 7); g.fill(); g.fillStyle = '#b2bab8'; g.beginPath(); g.arc(-74.5, -72, 2.2, 0, 7); g.fill();
  });
  return S;
}
const seat = (k) => { const a = (k / N) * TAU + Math.PI / 2; return [CH * Math.cos(a), CH * Math.sin(a)]; }; // about the cylinder's own axis
const caseGeo = (empty, n = 7) => { const L = [wears('#copper', turned([[[0, -0.05], [2, -0.05]]], 5)), wears('#rim', turned([[[2, 0], [5.1, 0]], [[5.1, 0], [5.1, 1.3], [4.3, 1.5]]], n)), wears('#case', turned([[[4.3, 1.5], [4.2, 20]]], n))]; L.push(empty ? wears('#dark', turned([[[4, 20], [0, 15]]], n)) : wears('#lead', turned([[[4.1, 20], [3.8, 24.5], [2.4, 28], [0, 29]]], n))); return L; };
const shift = (list, [x, y], z = 0) => list.map((g) => g.translate(x, y, z));

function build() {
  const S = sheet(), B = bench(S); B.node('barrels', HINGE); B.node('cylinder', [0, CY, BACKZ / 2], 'barrels'); B.node('star', [0, CY, BACKZ], 'cylinder'); B.node('heads', [0, CY, BACKZ], 'star'); B.node('hammer', HAM); B.node('trigger', TRIGP);
  const lathe = (runs, n, y = 0) => turned(runs, n).translate(0, y, 0);
  const both = (g) => { g.userData.lay = (x, y, z) => [x > 0 ? 104 - z : z, y]; return g; }; // the words read from either side
  // ---- what tips: the barrel with its rib and foot, the bar over the cylinder with the catch, the cylinder
  B.add('barrels', 'steel', both(wears('barrel', lathe([[[9.6, 1], [9.4, 7.4], [8.4, 9], [7.9, 91], [8.7, 92], [8.7, 95.6]]], 18))), lathe([[[8.7, 95.6, 0.7], [7.6, 97, 0.8]], [[7.6, 97, 0.6], [4.5, 97, 0.3]], [[4.5, 97, -0.7], [4.2, 84, -0.95]], [[4.2, 84, -0.95], [0, 84, -0.95]]], 16),
    wears('barrel', side([[95, 7], [95, 11], [4, 11.6], [-38, 12], [-38, 8.4], [2, 8.4], [2, 7]], 7.4, { bevel: 0.7, wear: 0.6 })), wears('barrel', side([[-34.6, 8.6], [-34.6, 13], [-37, 14.6], [-43.4, 14.6], [-45, 12.6], [-44.4, 4.6], [-40.6, 3.6], [-38.6, 8.6]], 12.6, { bevel: 0.8, wear: 0.8 })), // the catch, with the notch in it
    wears('barrel', side([[2, -6], [22, -6], [19, -15], [15, -24], [14, -33], [11, -38.4], [6, -38.4], [3.4, -33], [1.6, -27]], 10.4, { bevel: 0.8, wear: 0.6 })), wearing(side([[84, 10.6], [87, 15.8], [91, 16.4], [93, 13.6], [93, 10.6]], 2, { bevel: 0.3 }), () => 0.5), wears('#dark', side([[-45.2, 12.4], [-45.2, 14.8], [-41, 14.9], [-41, 12.4]], 2.2, { bevel: 0 })));
  const body = turned([[[R - 1, BACKZ, 0.7], [R, BACKZ + 1.2, 0.7]], [[R, BACKZ + 1.2], [R, -2.4]], [[R, -2.4, 0.6], [R - 1.6, 0, 0.8]]], 28).translate(0, CY, 0); wears('cylinder', body); body.userData.lay = (x, y, z, u) => [z, u * ROUNDR]; const holes = [];
  for (let k = 0; k < N; k++) { const [x, y] = seat(k); holes.push(wearing(new THREE.CircleGeometry(4.5, 8).rotateY(Math.PI).translate(x, CY + y, BACKZ - 0.12), () => -0.95), wearing(new THREE.CircleGeometry(4.2, 8).translate(x, CY + y, 0.1), () => -0.92)); }
  B.add('cylinder', 'steel', body, lathe([[[0, BACKZ, 0.2], [R - 1, BACKZ, 0.4]]], 20, CY), lathe([[[R - 1.6, 0, 0.35], [0, 0, 0.35]]], 18, CY), ...holes);
  // the star that lifts them out, on its rod; the seven that sit in it
  const st = new THREE.Shape(); for (let i = 0; i < N * 2; i++) { const a = (i / (N * 2)) * TAU + Math.PI / 2 + Math.PI / N, q = i % 2 ? 6 : 11.4; st[i ? 'lineTo' : 'moveTo'](q * Math.cos(a), q * Math.sin(a)); }
  B.add('star', 'steel', wearing(new THREE.ExtrudeGeometry(st, { depth: 1.2, bevelEnabled: false }).translate(0, CY, BACKZ - 1.1), () => 0.5), lathe([[[2.6, BACKZ], [2.6, BACKZ + 20]]], 7, CY));
  B.add('heads', 'brass', ...Array.from({ length: N }, (_, k) => shift(caseGeo(true, 7), [seat(k)[0], CY + seat(k)[1]], BACKZ - 1.4)).flat());
  // ---- the frame: the wall behind the cylinder, the floor under it out to the pin, the guard
  B.add('gun', 'steel', wears('frame', side([[-35, 3], [-41, 5.2], [-45, 2], [-51, -5], [-56, -11], [-60, -17], [-56, -30], [-46, -42], [-40, -42.4], [6, -41.4], [12, -40], [14.4, -35], [12.6, -30.6], [7, -30.8], [-35, -31.6]], 15.4, { bevel: 1.1, wear: 0.75, crease: 40 })), wears('frame', lathe([[[8, -48], [13.4, -45.4], [16.6, -41.6], [17.6, -37]], [[17.6, -37, 0.6], [17.6, -35.4, 0.7]], [[17.6, -35.4, 0.4], [0, -35.4, 0.2]]], 20, CY)),
    lathe([[[0, -9.4, 0.8], [3.4, -9.4, 0.7]], [[3.4, -9.4], [3.4, 9.4]], [[3.4, 9.4, 0.7], [0, 9.4, 0.8]]], 9).rotateY(Math.PI / 2).translate(0, HINGE[1], HINGE[2]),
    wears('frame', side([[-46.4, -41], ...arc(-28, -46.6, 18.4, 18, 180, 360, 12), [-9.6, -41]], 8.6, { holes: [[[-43, -41.3], ...arc(-28, -46.6, 15, 14.8, 180, 360, 12), [-13, -41.3]]], bevel: 0.9, wear: 0.6, crease: 60 })));
  const back = spline([[-57, -9], ...BACKP], 2), front = spline([...FRONTP].reverse(), 2), out = [...back, [-86, -87], [-80, -91.6], ...front];
  B.add('gun', 'steel', wears('frame', side(out, 8.4, { holes: [inset(out, 2.3)], bevel: 0.6, wear: 0.6, crease: 60 })));
  const X = V(-1, 0, 0), rings = BACKP.map((b, i) => { const f = FRONTP[i], d = norm2([f[0] - b[0], f[1] - b[1]]), len = Math.hypot(f[0] - b[0], f[1] - b[1]), u = V(0, d[1], d[0]), c = V(0, (b[1] + f[1]) / 2, (b[0] + f[0]) / 2); return Array.from({ length: 13 }, (_, j) => { const [p, q] = squircle((j / 13) * TAU, 2.4); return c.clone().addScaledVector(u, (len / 2 - 0.5) * p).addScaledVector(X, HALFP[i] * q); }); });
  B.add('gun', 'walnut', wears('horn', loft(rings, { startFlat: true, endFlat: true })));
  B.add('hammer', 'steel', wears('frame', side([[-43.6, 0], [-44.6, 7.4], [-48.6, 9.4], [-52.6, 8], [-57.6, 9.6], [-61.4, 12.8], [-62.6, 11.2], [-59.4, 5.8], [-55.4, 1], [-54.4, -8], [-52.6, -16], [-46, -16], [-44.6, -7]], 6.4, { bevel: 0.7, wear: 0.8, crease: 38 })));
  const T = (dz, dy) => [TRIGP[2] + dz, TRIGP[1] + dy]; B.add('trigger', 'steel', wears('frame', side([T(3.4, 1), T(-4, 1), T(-4.4, -6), T(-3, -13), T(-0.4, -18), T(3, -20.6), T(5, -20.2), T(4.4, -17.4), T(2.6, -13), T(2, -8), T(3, -3)], 5.6, { bevel: 0.6, wear: 0.7, crease: 40 })));
  return B;
}
const gunOff = (d) => [0, d * Math.sin(OPEN * DEG), -d * Math.cos(OPEN * DEG)]; // so far back out of the cylinder while it hangs open, in the gun's ways
const LOAD = { x: 0.046, y: 0.058, z: 0.006, yaw: -3, pitch: 27, roll: 26 }, AWAYTHUMB = { f: [[12, 40, 24, 8], [77, 96, 47, 1], [80, 99, 49, -3], [83, 103, 70, -6]], t: [12, 30, -70, 6, 6] };
const PIN = { head: [0, CY, BACKZ - 1.4 - KNOB], way: [0, 0, 1], spin: 74, by: POINT }, AWAY = { eye: [0.215, -0.29, 0.05], q: [-62, 11, -37], pose: POINT.hold };

/** One shot: next to nothing. The gun ticks up, the finger is already on its way back, the hare is one stride on. */
const shot = { len: 0.2, moments: { shot: 0 }, fn(s, t) {
  s.part.hammer = K(t, [[0, 0.7], [0.014, 1, 'in2']]); s.part.trigger = s.squeeze = K(t, [[0, 1], [0.03, 1], [0.09, 0, 'smooth']]); s.part.cylinder = K(t, [[0.01, -1], [0.1, 0, 'back']]);
  s.pitch = K(t, [[0, 0], [0.026, 10.5, 'snap'], [0.045, 9.6], [0.12, -1.8, 'smooth'], [0.2, 0, 'smooth']]); s.yaw = K(t, [[0, 0], [0.026, -2.4, 'snap'], [0.14, 0.3, 'smooth'], [0.2, 0, 'smooth']]); s.roll = K(t, [[0, 0], [0.026, -5, 'snap'], [0.13, 1, 'smooth'], [0.2, 0, 'smooth']]);
  s.gp = K(t, [[0, [0, 0, 0]], [0.026, [-0.002, 0.007, -0.030], 'snap'], [0.05, [-0.002, 0.006, -0.026]], [0.13, [0, -0.002, 0.003], 'smooth'], [0.2, [0, 0, 0], 'smooth']]); s.loose = 0.5 * bump(t, 0, 0.026, 0.13); s.elbR = [0, -0.012 * bump(t, 0.01, 0.04, 0.16), 0];
} };
const clips = {
  idle: { ...breathe(2.1, 0.9), fn(s, t) { breathe(2.1, 0.9).fn(s, t); s.roll += 1.4 * Math.sin((t / 2.1) * TAU + 1); } }, fire: shot,
  dry: { len: 0.3, moments: { click: 0 }, fn(s, t) { s.part.hammer = K(t, [[0, 1], [0.05, 1], [0.13, 0.3, 'smooth'], [0.15, 1, 'in2'], [0.3, 1]]); s.part.trigger = s.squeeze = K(t, [[0, 1], [0.04, 1], [0.08, 0, 'smooth'], [0.1, 0], [0.145, 1, 'out'], [0.21, 0, 'smooth']]); s.part.cylinder = K(t, [[0.09, -1], [0.145, 0, 'smooth']]); const a = bump(t, 0, 0.02, 0.09) + bump(t, 0.135, 0.155, 0.26); s.pitch = -2.6 * a; s.gp = [0, -0.003 * a, 0]; s.roll = 8 * bump(t, 0.05, 0.12, 0.3, 'smooth'); } },
  // Out of the pocket and spun once with the thumb: the hare runs.
  draw: { len: 0.32, moments: { out: 0.03, ready: 0.22 }, fn(s, t) { s.gp = K(t, [[0, [0.022, -0.160, -0.060]], [0.08, [0.008, -0.026, 0.004], 'out'], [0.15, [0, 0.008, 0.002], 'smooth'], [0.24, [0, 0, 0], 'smooth']]); s.pitch = K(t, [[0, 58], [0.09, 13, 'out'], [0.16, -4, 'smooth'], [0.24, 0, 'smooth']]); s.roll = K(t, [[0, -44], [0.1, -10, 'out'], [0.17, 12, 'smooth'], [0.3, 0, 'smooth']]); s.yaw = K(t, [[0, 24], [0.1, 2, 'out'], [0.2, 0, 'smooth']]); s.loose = 0.7 * bump(t, 0, 0.05, 0.14); s.part.cylinder = K(t, [[0.05, -5], [0.31, 0, 'out']]); } },
  // The thumb on the catch, a flick, it falls open (0.17); the star jumps and seven cases go over his arm (0.25); seven new ones go in off the ring
  // in one push (0.707); the wrist throws it shut (0.98).
  reload: { len: 1.3, moments: { open: 0.17, out: 0.25, in: 0.707, shut: 0.98, home: 1.2, cocked: 1.2 }, fn(s, t) {
    const w = K(t, [[0, 0], [0.15, 1.06, 'smooth'], [0.21, 1, 'smooth'], [0.99, 1], [1.2, 0, 'smooth']]), knock = bump(t, 0.165, 0.185, 0.3), flick = bump(t, 0.2, 0.25, 0.42), hit = K(t, [[0.64, 0], [0.707, 1, 'in3'], [0.84, 0, 'smooth']]), shut = bump(t, 0.9, 0.98, 1.1, 'in2');
    s.gp = [LOAD.x * w, LOAD.y * w + 0.016 * flick - 0.010 * hit - 0.007 * knock, LOAD.z * w - 0.010 * flick + 0.006 * hit]; s.yaw = LOAD.yaw * w - 4 * flick; s.roll = LOAD.roll * w + 5 * shut; s.pitch = LOAD.pitch * w + 11 * flick - 4 * knock - 6 * hit + K(t, [[0.84, 0], [0.915, -14, 'smooth'], [0.98, 10, 'in2'], [1.06, 0, 'smooth']]);
    s.part.barrels = K(t, [[0.12, 0], [0.185, 1.08, 'out'], [0.225, 0.95, 'smooth'], [0.27, 1, 'smooth'], [0.9, 1], [0.98, 0, 'in2']]); s.part.star = K(t, [[0.2, 0], [0.245, 1, 'snap'], [0.33, 1], [0.38, 0, 'in2']]); s.part.empty = t >= 0.25 && t < 0.707 ? 1 : 0; s.part.cylinder = K(t, [[0.98, 0], [1.2, 2, 'out']]); s.part.hammer = 1;
    const A = OPEN * DEG; for (let k = 0; k < N; k++) { const [x, y] = seat(k), v = 1.25 + 0.05 * ((k * 3) % 7); s.fly[`case${k}`] = { t: t - 0.25, v: [x * 0.045 - 0.12, v * Math.sin(A) + y * 0.02, -v * Math.cos(A) * 0.8 + y * 0.016], spin: 9 + 3 * ((k * 5) % 7), axis: [1, 0.3 * (k - 3), 0.2], life: 0.5 }; }
    s.show.ring = t > 0.34 && t < 1.1; s.show.seven = t > 0.34 && t < 0.707; const low = { eye: [0.215, -0.29, 0.05], q: [-62, 11, -37], pose: POINT.hold };
    s.L = [[0.32, low], [0.56, { g: 'load', off: gunOff(48) }, 'smooth', [0.01, 0.01, -0.01]], [0.62, { g: 'load', off: gunOff(26) }, 'smooth'], [0.707, 'load', 'in2'], [0.74, 'load'], [0.84, { g: 'load', off: gunOff(40), turn: [0, 0, 24] }, 'smooth'], [1.02, low, 'smooth', [0.02, 0, -0.01]]];
    s.R = [[0.03, 'grip'], [0.1, { g: 'grip', to: [AWAYTHUMB, 1] }, 'smooth'], [0.9, { g: 'grip', to: [AWAYTHUMB, 1] }], [1, 'grip', 'smooth']]; s.elbR = [0, 0.012 * flick, 0];
  } },
};
const POSE = { f: [[24, 74, 40, 0], [71, 89, 47, 0], [71, 89, 47, 1], [66, 84, 52, 3]], t: [33.7, 3.1, -124.2, 20.8, 7.2] };
export default {
  id: 'quick', made: '2026-12-30', name: 'the quick revolver', hold: [0, -40, -62], build, rest: { at: [0.110, -0.128, -0.345], turn: [0.05, 0.15, 0.02] }, aim: { at: [0, -0.0560, -0.42], turn: [0.0095, 0, 0] },
  marks: { muzzle: ['barrels', [0, 0, 98]], breech: ['cylinder', [0, CY, BACKZ - 10]] }, start: { R: 'grip', L: AWAY }, elbow: { R: [-0.13, -0.24, -0.34] },
  grips: { grip: { side: 'R', k: [-31.5, -75, -68], fingers: [-0.23, -0.44, 0.87], back: [-0.97, 0, -0.24], trigger: true, pose: POSE, solve: { from: [20, 24, 10], first: [24, 66, 36, 2], trig: [-1, -51, -28], thumb: { at: [13, -18, -50], up: [1, 0.15, 0], nat: [33, 3, -110, 21, 10], span: [26, 26, 40, 24, 30] } } }, load: { side: 'L', on: 'cylinder', pinch: PIN, pose: POINT.hold } },
  props: (B) => {
    const Q = [], n = 8; for (let k = 0; k < N; k++) Q.push(...shift(caseGeo(false, 7), seat(k), KNOB));
    const ring = B.loose('ring', 'brass', wears('#ring', turned([[[0, 0], [4.4, 0]], [[4.4, 0], [5.2, 2], [4.2, 8], [4.2, KNOB - 2.6]], [[4.2, KNOB - 2.6], [15.6, KNOB - 2.6]], [[15.6, KNOB - 2.6], [15.6, KNOB - 0.4]], [[15.6, KNOB - 0.4], [0, KNOB - 0.4]]], 14))), out = { ring: inFingers(ring, 'L', 0, 'ring', POINT), seven: inFingers(B.loose('seven', 'brass', ...Q), 'L', 0, 'ring', POINT) };
    for (let k = 0; k < N; k++) out[`case${k}`] = { node: B.loose(`case${k}`, 'brass', ...caseGeo(true, 6).map((g) => g.translate(0, 0, -10).rotateX(OPEN * DEG))), fly: 'breech' }; return out;
  },
  move: { barrels: (n, v) => { n.barrels.rotation.x = OPEN * DEG * v; }, cylinder: (n, v) => { n.cylinder.rotation.z = (v * TAU) / N; }, star: (n, v) => { n.star.position.z = (BACKZ / 2 - 15 * v) * MM; }, empty: (n, v) => n.heads.scale.setScalar(v ? 0.001 : 1), hammer: (n, v) => { n.hammer.rotation.x = -0.62 * (1 - v); }, trigger: (n, v) => { n.trigger.rotation.x = 0.36 * v; } }, clips,
};
for (const [k, c] of Object.entries(clips)) if (k === 'idle' || k === 'draw') { const f = c.fn; c.fn = (s, t) => { s.part.hammer = 1; f(s, t); }; }
