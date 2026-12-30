// The thirty-shot rifle: under a thin barrel lies a brass drum as thick as a wrist, wound with a groove like a barber's pole. In
// it thirty rounds stand in a spiral; every stroke of the lever turns it one place on, and the groove crawls towards the
// muzzle. Three rounds at a time go in by a trough on the right side. Dark steel, honey-coloured walnut, and on the steel a
// nest with thirty wasps coming out. The lever is the rifle's own (arms-rifle.js). Drawn for this game; no maker's gun.
// The game knows it as `thirty`.   Virgil, AD, 2026-12-30.
import * as K0 from './arms-kit.js';
import { paint as wearing } from './gun.js';
import RIFLE, { round, throwLever, clear, BELT, teeth } from './arms-rifle.js';
const { Sheet, PAINT, WOODS, bench, limb, side, turned, block, wears, K, add3, bump, ring, breathe, clamp, mix, mixPose, inFingers, TIP, TAU } = K0;

const line = (z) => (z > -150 ? -22 : z > -235 ? -22 + (z + 150) * 0.19 : -38 + (z + 235) * 0.19);
const HAMMER = [0, -26, -134], LEVER = [0, -40, -46], TRIGGER = [0, -42, -113], TY = -27.5, TR = 17.2, TUBE = 452, STARTS = 6, ROUNDT = TAU * TR; // the drum: how high, how thick, how far; how many grooves are wound round it
const wasp = (g, z, y, s, a, k, dark) => { // seen from the side, flying where a points
  g.save(); g.translate(z, y); g.rotate(a); g.scale(s, s); g.fillStyle = k; g.globalAlpha = 0.55; g.beginPath(); g.ellipse(-0.6, 2.3, 2.7, 0.95, 0.75, 0, 7); g.fill(); g.beginPath(); g.ellipse(0.7, 2.4, 2.5, 0.85, 1.5, 0, 7); g.fill(); g.globalAlpha = 1;
  g.beginPath(); g.ellipse(-3.1, -0.5, 2.7, 1.25, 0.22, 0, 7); g.fill(); g.beginPath(); g.ellipse(0.5, 0.1, 1.3, 1.1, 0, 0, 7); g.fill(); g.beginPath(); g.arc(2.4, 0, 0.95, 0, 7); g.fill(); g.beginPath(); g.moveTo(-5.4, -1.2); g.lineTo(-7.2, -2); g.lineTo(-5.6, -0.4); g.fill();
  g.strokeStyle = dark; g.lineWidth = 0.55; for (const x of [-4.4, -3.2, -2]) { g.beginPath(); g.moveTo(x, -1.6); g.lineTo(x + 0.3, 0.8); g.stroke(); } g.strokeStyle = k; g.lineWidth = 0.3; g.beginPath(); g.moveTo(3, 0.6); g.lineTo(4.4, 1.6); g.moveTo(0.6, -0.8); g.lineTo(-0.6, -2.6); g.moveTo(1, -0.8); g.lineTo(1, -2.6); g.stroke(); g.restore();
};
let kept = null;
function sheet() {
  if (kept) return kept; const S = kept = new Sheet(1876, { gold: '#ffb440' }), steel = (g, R, b, n = 50) => { g.fillStyle = '#39424b'; g.fillRect(b.z0, b.y0, b.w, b.h); for (let i = 0; i < n; i++) { g.fillStyle = ['#2f363f', '#46515b', '#4a4b4c'][Math.floor(R() * 3)]; g.globalAlpha = 0.5; PAINT.blob(g, R.range(b.z0, b.z1), R.range(b.y0, b.y1), R.range(1.5, 7), 0.6, 11, 1.8); } g.globalAlpha = 1; };
  S.region('stock', [-340, -140], [-104, -4], [0, 0, 560, 280], (g, R, b) => {
    PAINT.wood(g, R, b, WOODS.honey, { line, n: 70, curl: true }); g.fillStyle = 'rgba(30,16,12,0.4)'; for (const [z, w] of [[-172, 8], [-190, 8], [-208, 7]]) { g.beginPath(); g.ellipse(z, line(z) - 6, w, 22, 0.5, 0, 7); g.fill(); } g.fillStyle = WOODS.honey.worn; g.globalAlpha = 0.5; PAINT.blob(g, -196, -20, 9, 0.5, 13, 2.4); g.globalAlpha = 1;
    g.strokeStyle = 'rgba(20,10,10,0.7)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-159, -4); g.lineTo(-157, -50); g.stroke();
  });
  S.region('fore', [0, 252], [-62, -20], [0, 290, 560, 110], (g, R, b) => { PAINT.wood(g, R, b, WOODS.honey, { line: () => -42, n: 34, curl: true }); g.fillStyle = 'rgba(30,16,12,0.4)'; for (const z of [98, 116, 134, 150]) { g.beginPath(); g.ellipse(z, -42, 7, 20, 0.35, 0, 7); g.fill(); } g.fillStyle = 'rgba(20,10,10,0.55)'; g.fillRect(0, -64, 4, 50); g.fillRect(246, -64, 6, 50); });
  S.region('plate', [-172, 6], [-56, 20], [0, 410, 640, 280], (g, R, b) => {
    steel(g, R, b, 70); const k = '#c79a4c', dark = '#20262d'; // brass hammered into the steel: a nest in the corner, thirty wasps coming out of it
    g.strokeStyle = k; g.lineWidth = 0.7; const box = (z0, y0, z1, y1, c) => { g.beginPath(); g.moveTo(z0 + c, y0); g.lineTo(z1 - c, y0); g.lineTo(z1, y0 + c); g.lineTo(z1, y1 - c); g.lineTo(z1 - c, y1); g.lineTo(z0 + c, y1); g.lineTo(z0, y1 - c); g.lineTo(z0, y0 + c); g.closePath(); }; box(-122, -39, -8, 11.4, 5); g.stroke(); g.lineWidth = 0.3; box(-120.4, -37.4, -9.6, 9.8, 4.6); g.stroke();
    g.save(); g.translate(-106, -9); g.fillStyle = k; g.beginPath(); g.moveTo(-1, 17); g.quadraticCurveTo(10.6, 10, 9, -4); g.quadraticCurveTo(7, -17, 0, -20); g.quadraticCurveTo(-8.6, -15, -9.6, -3); g.quadraticCurveTo(-10, 9, -1, 17); g.fill(); g.strokeStyle = dark; g.lineWidth = 0.8; for (let i = 0; i < 7; i++) { const y = 11 - i * 4.4, w = 9.4 - Math.abs(i - 2.6) * 1.1; g.beginPath(); for (let j = 0; j <= 8; j++) { const x = -w + (2 * w * j) / 8; g.lineTo(x, y + 1.3 * Math.abs(Math.sin(j * 1.57)) - 1.6); } g.stroke(); } g.fillStyle = dark; g.beginPath(); g.ellipse(2.6, -11, 2.8, 2.2, 0.3, 0, 7); g.fill(); g.restore();
    let n = 0; for (let tries = 0; n < 30 && tries < 4000; tries++) { const u = R(), z = -93 + 80 * u ** 0.8, y = -14 + (R() - 0.5) * (16 + 30 * u); if (y < -34 || y > 6.4 || sheet.at?.some(([a, c]) => Math.hypot(a - z, (c - y) * 1.35) < 7.6)) continue; (sheet.at ??= []).push([z, y]); wasp(g, z, y, 0.86, (y + 14) * 0.022 + (R() - 0.5) * 0.7, k, dark); n++; }
    g.fillStyle = 'rgba(12,14,20,0.55)'; g.fillRect(-3.4, -56, 6, 76); g.beginPath(); g.moveTo(-160, -46); g.lineTo(-146, -46); g.lineTo(-150, -2); g.lineTo(-162, -4); g.fill(); g.fillStyle = '#7d8a92'; g.globalAlpha = 0.7; g.fillRect(-116, 13.4, 100, 1.2); g.globalAlpha = 1;
    for (const [z, y, r] of [[-134, -26, 3.6], [-46, -42, 2.6], [-128, 4.4, 2.2]]) { g.fillStyle = 'rgba(10,12,18,0.7)'; g.beginPath(); g.arc(z, y, r + 0.8, 0, 7); g.fill(); g.fillStyle = '#76838b'; g.beginPath(); g.arc(z, y, r, 0, 7); g.fill(); g.strokeStyle = '#20242c'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(z - r * 0.8, y - r * 0.5); g.lineTo(z + r * 0.8, y + r * 0.5); g.stroke(); }
  });
  S.region('barrel', [0, 580], [-14, 22], [0, 700, 1024, 90], (g, R, b) => { PAINT.blued(g, R, b, { muzzle: true, n: 26, base: '#2f3944', light: '#414d59' }); g.fillStyle = '#6a7a86'; g.globalAlpha = 0.7; for (const y of [4.1, -4.1]) for (let z = 0; z < 570; z += 60) g.fillRect(z + R() * 20, y - 0.4, 38 + 20 * R(), 0.8); g.globalAlpha = 1; });
  S.region('drum', [0, TUBE], [0, ROUNDT], [0, 800, 1024, 168], (g, R, b) => { // unrolled: brass, and the grooves wound round it, dark in the bottom, bright at the lip
    PAINT.brass(g, R, b, { base: '#93733f', n: 90 }); const lead = 98, step = lead / STARTS; // so far does a groove go forward in one turn
    const stripe = (off, w, k, al) => { g.fillStyle = k; g.globalAlpha = al; for (let z = -lead * 2; z < TUBE + lead; z += step) { g.beginPath(); g.moveTo(z + off, 0); g.lineTo(z + off + w, 0); g.lineTo(z + off + w + lead, ROUNDT); g.lineTo(z + off + lead, ROUNDT); g.fill(); } };
    stripe(0, 5.6, '#6e4f2c', 1); stripe(0.8, 3.6, '#33231a', 1); stripe(5.8, 1.1, '#c5a05c', 0.9); g.globalAlpha = 1;
  }, false);
  S.region('case', [-232, -36], [-92, 30], [650, 410, 374, 200], (g, R, b) => PAINT.cased(g, R, b, { size: 40, colors: ['#46565e', '#566870', '#665f54', '#4e4a50'] }));
  S.region('brass', [0, 480], [-50, 22], [650, 620, 374, 70], (g, R, b) => PAINT.brass(g, R, b, { base: '#86693f', n: 60 }));
  return S;
}
const dark = (g) => wearing(g, () => -0.92);
function build() {
  const B = bench(sheet()); B.node('bolt', [0, 0, -100]); B.node('carrier', [0, 0, -45]); B.node('hammer', HAMMER); B.node('lever', LEVER); B.node('trigger', TRIGGER); B.node('drum', [0, TY, 0]); B.node('gate', [-16.4, -12, -48]);
  B.add('gun', 'steel', wears('plate', side([[0, 14.4], [-6, 15.4], [-112, 15.4], [-123, 11.4], [-135, 4], [-146, -4], [-158, -8], [-159, -43], [-120, -45], [-40, -44], [-30, -49], [-4, -49], [0, -46]], 32, { bevel: 1.6, bevelSegments: 2, crease: 28 })), wears('plate', side([[-146, -2.5], [-160, -6], [-190, -11.5], [-214, -16.4], [-214, -18.4], [-160, -9.5]], 13, { bevel: 0.6 })));
  B.add('gun', 'walnut', wears('stock', limb([[-150, -22.5, 18, 13.2, 2.8], [-172, -26, 18, 13.6, 2.5], [-200, -30.5, 18.6, 14.4, 2.3], [-228, -37, 21.8, 15.8, 2.3], [-262, -45, 28.5, 17.6, 2.5], [-310, -54.5, 37, 19.4, 2.7], [-400, -68, 49, 20.5, 2.8], [-505, -80, 58, 19.5, 2.8]], { sides: 14 })),
    wears('fore', limb([[2, -42, 11.4, 20.6, 3.4], [14, -42.4, 12, 21.4, 3], [120, -42.4, 11.8, 21.2, 3], [234, -42, 11, 20.2, 3.2], [240, -41.6, 9.6, 19, 3.2]], { sides: 14 })));
  // ---- the barrel with its sights, the band and the hanger that hold the drum up to it
  const at = (runs, n, y = 0) => turned(runs, n).translate(0, y, 0);
  B.add('gun', 'steel', wears('barrel', at([[[11.4, 0.5], [10.8, 30], [9, 44], [8.2, 558]]], 14)), at([[[8.2, 558, 0.7], [7.4, 560, 0.8]], [[7.4, 560, 0.6], [5.2, 560, 0.3]], [[5.2, 560, -0.7], [5, 546, -0.95]], [[5, 546, -0.95], [0, 546, -0.95]]], 14),
    side([[70, 8.6], [118, 8], [118, 9.8], [92, 11], [76, 14.5], [70, 15]], 8.6, { bevel: 0.4, wear: 0.5 }), dark(side([[69.6, 12.6], [69.6, 15.2], [74, 15.2], [74, 12.6]], 2.4, { bevel: 0 })), dark(block([-8.4, 14.6, -66], [8.4, 15.7, -25])),
    limb([[-505, -80, 58.4, 19.8, 2.8], [-512, -81, 58, 19, 2.8]], { sides: 14, wear: () => 0.4 }));
  B.add('gun', 'brass', wears('brass', limb([[238, -19, 31, 21.4, 3.4], [240, -19, 32, 22.4, 3.4], [251, -19, 32, 22.4, 3.4], [253, -19, 31, 21.4, 3.4]], { sides: 16, upright: true })), wears('brass', limb([[448, -18.6, 30, 18.8, 3.2], [450, -18.6, 31, 19.8, 3.2], [460, -18.6, 31, 19.8, 3.2], [462, -18.6, 30, 18.8, 3.2]], { sides: 16, upright: true })),
    wears('#brassWorn', side([[534, 6], [538, 15.4], [545, 19.6], [549, 19.6], [552, 17], [552, 6]], 2.2, { bevel: 0.3 })), wears('#brassDark', block([-5.6, 15.5, -62.5], [5.6, 16, -29])), wears('#dark', block([-2.6, 15.8, -58.5], [2.6, 16.15, -34])));
  // ---- the drum
  const body = turned([[[TR, 1], [TR, TUBE - 2]]], 22).translate(0, TY, 0); wears('drum', body); body.userData.lay = (x, y, z, u) => [z, u * ROUNDT];
  B.add('drum', 'brass', body, ...[0, 1, 2, 3, 4, 5].map((k) => { const a = (k / 6) * TAU; return wears('#brassWorn', turned([[[2.4, 462], [2.4, 468, 0.6], [0, 469]]], 6).translate(12 * Math.cos(a), TY + 12 * Math.sin(a), 0)); })); // six studs on its end, that go round in sight
  B.add('drum', 'steel', at([[[15.6, 462, 0.4], [15, 465, 0.7]], [[15, 465, 0.5], [0, 465, 0.4]]], 20, TY));
  // ---- the trough on the right, with its lid
  B.add('gun', 'steel', dark(side([[-74, -21], [-24, -21], [-20, -25], [-20, -37], [-24, -41], [-74, -41], [-78, -37], [-78, -25]], 0.5, { bevel: 0, x: -16.1 }))); B.add('gate', 'brass', wears('brass', side([[-73, -13], [-25, -13], [-21.4, -17], [-21.4, -36], [-25, -40], [-73, -40], [-76.6, -36], [-76.6, -17]], 1.8, { bevel: 0.5, wear: 0.7, x: -17.2 })), wears('#brassWorn', turned([[[2.6, 0], [3.4, 3, 0.5]], [[3.4, 3], [0, 4, 0.7]]], 8).rotateY(-Math.PI / 2).translate(-18, -35, -49)));
  // ---- what moves, as in the rifle
  B.add('carrier', 'brass', wears('#brassWorn', block([-7.6, -16, -63], [7.6, 15.1, -28])), wears('#dark', block([-4.6, 15, -60], [4.6, 15.4, -34])));
  B.add('bolt', 'steel', turned([[[0, -125.5, 0.8], [5.2, -125.5, 0.8]], [[5.2, -125.5, 0.9], [6.4, -124, 0.8]], [[6.4, -124, 0.5], [6.4, -60, 0.4]]], 10));
  B.add('hammer', 'steel', wears('case', side([[-126.5, -18], [-127, 0], [-129, 9], [-135, 14], [-144, 16.4], [-153, 19.8], [-161, 25], [-166, 29], [-169.5, 28.2], [-167, 22], [-160, 13.5], [-153, 6.5], [-148, 0], [-146, -10], [-146, -26], [-139, -34], [-129, -32]], 8.6, { bevel: 0.7, wear: 0.8 })), teeth());
  const ringOf = [[-146, -47.6], [-180, -50.6], [-203, -52.8], [-214, -58], [-218.5, -68], [-213.5, -79.5], [-192, -82.5], [-168, -78], [-149, -67]], bow = [[-87, -49.5], [-135, -50.5], [-136, -60], [-128, -66], [-113, -68], [-101, -64], [-92, -56]];
  B.add('lever', 'steel', wears('case', side([[-39, -40], [-36, -43], [-40, -46.5], [-78, -48.6], [-87, -55.5], [-97, -68], [-112, -73.2], [-130, -71], [-140, -65.5], [-147, -73], [-165, -83.5], [-191, -88.4], [-215, -85.5], [-224.5, -71], [-221, -56], [-208, -50.2], [-180, -48.8], [-140, -45.6], [-80, -43.6]], 10.5, { holes: [bow, ringOf], bevel: 1.5, wear: 0.7, crease: 40 })));
  B.add('trigger', 'steel', side([[-109, -42], [-117, -42], [-118, -50], [-116, -58], [-111.5, -64.5], [-109, -64], [-112, -57], [-112.5, -50]], 6, { bevel: 0.7, wear: 0.6 }));
  return B;
}

// ---------------------------------------------------------------------------------------------------------- the clips
const LOAD = { gp: [0.010, 0.050, -0.014], yaw: 8, pitch: 14, roll: 66 }, { hold, push, open } = TIP, GO = 24;
const toLoad = (s, w) => { s.gp = mix([0, 0, 0], LOAD.gp, w); s.yaw = LOAD.yaw * w; s.pitch = LOAD.pitch * w; s.roll = LOAD.roll * w; s.part.hammer = 1; };
const at = (go, x) => ({ g: 'trough', off: [go * -0.42, 0, go * -0.91], ...x });
/** Three rounds in one push (0.13), the lid claps, and the drum takes them in: click, click, click. */
const three = (lean) => ({ len: 0.46, moments: { seat: 0.13, click: 0.215, click2: 0.265, click3: 0.315 }, fn(s, t) {
  toLoad(s, 1); const seat = 0.13, hit = K(t, [[0.05, 0], [seat, 1, 'in3'], [0.165, 0.85], [0.29, 0, 'smooth']]), n = K(t, [[0.19, 0], [0.215, 1, 'in2'], [0.24, 1], [0.265, 2, 'in2'], [0.29, 2], [0.315, 3, 'in2']]), tick = bump(t, 0.205, 0.217, 0.255) + bump(t, 0.255, 0.267, 0.305) + bump(t, 0.305, 0.317, 0.4);
  s.R = [[0, at(K(t, [[0, 48], [0.035, 54, 'smooth'], [0.105, 16 - GO, 'in2'], [0.165, 16 - GO], [0.25, 60, 'smooth'], [0.44, 48, 'smooth']]), { turn: [0, 0, 12 * K(t, [[0.17, 0], [0.26, 1, 'smooth'], [0.42, 0, 'smooth']])], pose: t < 0.165 ? mixPose(hold, push, K(t, [[0.05, 0], [0.1, 0.55, 'smooth'], [seat, 1, 'in2']])) : t < 0.25 ? mixPose(push, open, K(t, [[0.165, 0], [0.25, 1, 'smooth']])) : mixPose(open, hold, K(t, [[0.25, 0], [0.38, 1]])) })]];
  s.show.round = t < seat || t > 0.22; s.round = t < seat ? { at: K(t, [[0.06, 0], [seat, TIP.far, 'in2']]) } : { from: 1 - K(t, [[0.22, 0], [0.38, 1, 'smooth']]) };
  s.part.gate = K(t, [[0.05, 0], [0.09, 1, 'out'], [0.165, 1], [0.195, 0, 'snap']]); s.part.drum = n;
  s.gp = add3(s.gp, [0.002 * hit, -0.005 * hit - 0.0016 * tick, 0.010 * hit]); s.pitch += -2 * hit; s.yaw += 1.8 * hit; s.roll += lean * K(t, [[0.03, 0], [seat, 2.6, 'smooth'], [0.42, 0, 'smooth']]) + 1.6 * tick; s.elbL = [0, -0.012 * hit, 0.006 * hit];
} });
const cocked = (c) => ({ ...c, fn(s, t) { c.fn(s, t); s.part.hammer = 1; } }), fired = (t, t0, v, spin, axis) => ({ t: t - t0, v, spin, axis, life: 0.55 });
const clips = {
  idle: cocked(breathe(2.4)),
  // The lever is not thrown, it is flicked: down at 0.095, home at 0.2, the drum one place on as it goes. He can keep on like that thirty times.
  fire: { len: 0.36, moments: { shot: 0, lever: 0.095, home: 0.2 }, fn(s, t) {
    s.squeeze = K(t, [[0, 1], [0.02, 1], [0.05, 0, 'smooth']]); s.part.trigger = s.squeeze; const k = K(t, [[0, 0], [0.028, 1, 'snap'], [0.05, 0.9], [0.16, 0, 'smooth']]);
    s.pitch = 4.2 * k; s.yaw = -0.9 * k; s.roll = -2.2 * k; s.gp = [0.001 * k, 0.005 * k, -0.030 * K(t, [[0, 0], [0.028, 1, 'snap'], [0.12, 0, 'smooth']])]; s.elbR = [0, 0.008 * k, -0.02 * k]; s.elbL = [0, -0.014 * bump(t, 0.017, 0.05, 0.2), -0.02 * k];
    throwLever(s, t, 0.035, 0.095, 0.11, 0.2, 0.55); s.part.hammer = K(t, [[0, 0], [0.045, 0], [0.09, 1.06, 'smooth'], [0.2, 1, 'smooth']]); s.part.drum = K(t, [[0.045, -1], [0.1, 0, 'back']]); s.pitch += K(t, [[0.2, 0], [0.25, 0.7, 'smooth'], [0.36, 0, 'smooth']]); s.fly.case = fired(t, 0.088, [-0.55, 1.7, -0.25], 30, [1, 0.25, 0.4]);
  } },
  dry: { len: 0.4, moments: { click: 0, down: 0.2, shut: 0.3 }, fn(s, t) {
    s.squeeze = K(t, [[0, 1], [0.06, 1], [0.11, 0, 'smooth']]); s.part.trigger = s.squeeze; const look = K(t, [[0.08, 0], [0.18, 1, 'smooth'], [0.25, 1], [0.38, 0, 'smooth']]);
    s.pitch = K(t, [[0, 0], [0.02, -1.6, 'snap'], [0.08, 0, 'smooth']]) + 4 * look; s.roll = 16 * look; s.yaw = 5 * look; s.gp = [0.004 * look, 0.018 * look, -0.01 * look]; const v = K(t, [[0.09, 0], [0.2, 0.42, 'smooth'], [0.24, 0.42], [0.3, 0, 'in2']]); s.part.lever = v; s.part.bolt = v; s.part.hammer = K(t, [[0, 0], [0.11, 0], [0.2, 1, 'smooth']]); s.part.drum = K(t, [[0.1, 0], [0.2, 0.5, 'smooth'], [0.3, 0, 'smooth']]); // the drum rocks half a place and falls back: nothing in it
    s.R = [[0.08, 'wrist'], [0.1, 'lever'], [0.3, 'lever'], [0.33, 'wrist']]; s.pitch -= 1.8 * bump(t, 0.292, 0.31, 0.4);
  } },
  // Up heavy, muzzle first; the drum is let run once as it comes level.
  draw: { len: 0.52, moments: { lever: 0.18, home: 0.3 }, fn(s, t) {
    s.gp = K(t, [[0, [-0.03, -0.12, -0.05]], [0.06, [-0.018, -0.040, -0.05], 'out'], [0.23, [0.004, 0.014, -0.01], 'smooth'], [0.37, [0, -0.004, 0.004], 'smooth'], [0.52, [0, 0, 0], 'smooth']]); s.pitch = K(t, [[0, -42], [0.06, -29, 'out'], [0.24, 6, 'smooth'], [0.38, -1.6, 'smooth'], [0.52, 0, 'smooth']]); s.roll = K(t, [[0, 30], [0.24, 4, 'smooth'], [0.4, 0, 'smooth']]); s.yaw = K(t, [[0, 26], [0.24, -2, 'smooth'], [0.4, 0, 'smooth']]);
    throwLever(s, t, 0.09, 0.18, 0.2, 0.3, 0.7); s.part.hammer = K(t, [[0.1, 0], [0.17, 1, 'smooth']]); s.part.drum = K(t, [[0.08, -4], [0.46, 0, 'out']]); s.elbR = add3(s.elbR, K(t, [[0, [-0.03, -0.08, 0]], [0.24, [0, 0, 0], 'smooth']])); s.elbL = K(t, [[0, [0, -0.08, 0]], [0.24, [0, 0, 0], 'smooth']]);
  } },
  reloadStart: { len: 0.64, moments: { ready: 0.45 }, fn(s, t) {
    toLoad(s, K(t, [[0.03, 0], [0.18, 1.06, 'smooth'], [0.25, 1, 'smooth']])); s.roll += K(t, [[0, 0], [0.03, -5, 'out'], [0.1, 0, 'smooth']]); s.pitch += K(t, [[0, 0], [0.035, -2, 'out'], [0.12, 0, 'smooth']]); const wait = Math.sin(Math.PI * clamp((t - 0.44) / 0.2)); s.pitch -= 0.9 * wait; s.gp = add3(s.gp, [0, -0.003 * wait, 0]);
    s.R = [[0.02, 'wrist'], [0.07, { g: 'wrist', off: [-26, 8, -14], pose: clear }, 'smooth'], [0.23, BELT, 'smooth', [-0.03, 0, -0.02]], [0.27, BELT], [0.44, at(54, { pose: hold }), 'smooth', [-0.02, 0.03, -0.02]], [0.64, at(48, { pose: hold }), 'smooth']]; s.show.round = t > 0.25; s.round = { at: 0 };
  } },
  reloadRound: three(1), reloadRoundB: three(-1),
  // The palm runs along the drum on its way back and sets it spinning.
  reloadEnd: { len: 0.34, moments: { gate: 0.06, home: 0.22 }, fn(s, t) {
    toLoad(s, 1 - K(t, [[0.05, 0], [0.21, 1.06, 'smooth'], [0.28, 1, 'smooth']])); s.R = [[0, at(48, { pose: hold })], [0.06, { g: 'wrist', off: [-30, 14, 26], pose: clear }, 'smooth'], [0.19, 'wrist', 'smooth']]; const home = bump(t, 0.2, 0.222, 0.33);
    s.pitch += K(t, [[0.05, 0], [0.15, -3, 'smooth'], [0.22, 1.4, 'smooth'], [0.34, 0, 'smooth']]) - 1.6 * home; s.gp = add3(s.gp, [0, -0.005 * home, 0.003 * home]); s.part.drum = K(t, [[0.03, -6], [0.33, 0, 'out']]); s.show.round = false;
  } },
};
const G = RIFLE.grips;
export default {
  id: 'thirty', made: '2026-12-30', name: 'the thirty-shot rifle', hold: RIFLE.hold, pivot: RIFLE.pivot, build, rest: { at: [0.140, -0.170, -0.345], turn: [0.055, 0.115, 0.03] }, aim: { at: [0, -0.0945, -0.30], turn: [0.0615, 0, 0] },
  marks: { muzzle: ['gun', [0, 0, 562]], port: ['gun', [0, 17, -48]], mouth: ['gun', [-17, -30, -60]] }, start: { R: 'wrist', L: 'fore' }, elbow: { R: [-0.15, -0.23, -0.30] },
  grips: {
    wrist: { ...G.wrist, solved: 'rifle' }, lever: { side: 'R', like: 'wrist', on: 'lever' }, trough: { side: 'R', pinch: { head: [-27, -27, -94], way: [0.42, 0, 0.91], spin: 88, by: TIP }, pose: hold },
    fore: { ...G.fore, k: [12, -69, 122], solve: { from: [-8, 4, 4], thumb: { at: [23, -36, 150], up: [0.97, 0.2, 0] } } },
  },
  move: { ...Object.fromEntries(['lever', 'bolt', 'carrier', 'hammer', 'trigger'].map((k) => [k, RIFLE.move[k]])), drum: (n, v) => { n.drum.rotation.z = (-v * TAU) / STARTS; }, gate: (n, v) => { n.gate.rotation.z = -1.5 * v; } }, clips,
  props: (B) => { const one = (x, y) => round({ sides: 8, r: 5 }).map((g) => g.translate(x, y, 0)); return { round: inFingers(B.loose('round', 'brass', ...one(0, 0), ...one(-9.8, -4), ...one(-3.4, -10.4)), 'R', -27, 'round', TIP), case: { node: B.loose('case', 'brass', ...round({ empty: true, sides: 8 })), fly: 'port' } }; },
};
