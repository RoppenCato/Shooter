// The rifle: a lever-action repeater of the 1870s, our own: a brass receiver with an engraved vine, a blued eight-sided
// barrel over a tube of rounds, red-brown walnut mended with rawhide, a saddle ring that swings.
// The game knows it as `rifle`.   Virgil, AD, 2026-12-24.
import * as K0 from './arms-kit.js';
const { Sheet, PAINT, WOODS, RAW, bench, limb, side, extrude, turned, block, wears, tube, K, add3, bump, ring, breathe, clamp, V } = K0;

const line = (z) => (z > -150 ? -22 : z > -235 ? -22 + (z + 150) * 0.19 : -38 + (z + 235) * 0.19); // the middle of the stock at each place
const HAMMER = [0, -26, -134], LEVER = [0, -40, -46], TRIGGER = [0, -42, -113], RING = [17, -7, -132], GATE = [-15, -19, -58];

function paint() {
  const S = new Sheet(1866);
  S.region('stock', [-340, -140], [-104, -4], [0, 0, 700, 340], (g, R, b) => {
    PAINT.wood(g, R, b, WOODS.red, { line, n: 78 });
    g.fillStyle = WOODS.red.worn; g.globalAlpha = 0.5; PAINT.blob(g, -196, -20, 9, 0.5, 13, 2.4); g.globalAlpha = 0.4; PAINT.blob(g, -262, -28, 8, 0.5, 11, 2.6); g.globalAlpha = 1;
    g.fillStyle = 'rgba(24,12,16,0.42)'; for (const [z, w] of [[-172, 8], [-190, 8], [-208, 7]]) { g.beginPath(); g.ellipse(z, line(z) - 6, w, 22, 0.5, 0, 7); g.fill(); } // the shade the fingers lay on it
    g.strokeStyle = 'rgba(20,10,10,0.7)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-159, -4); g.lineTo(-157, -50); g.stroke();
    g.strokeStyle = WOODS.red.dark; g.lineWidth = 0.9; g.beginPath(); g.moveTo(-216, -26); g.lineTo(-238, -33); g.lineTo(-262, -36); g.stroke(); // an old crack
    // marks cut with a knife: five and one across
    g.strokeStyle = '#24130f'; g.lineWidth = 1.5; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-286 + i * 5, -58); g.lineTo(-285 + i * 5, -47); g.stroke(); } g.beginPath(); g.moveTo(-290, -56); g.lineTo(-266, -49); g.stroke();
  });
  S.region('fore', [0, 252], [-36, 8], [0, 340, 700, 122], (g, R, b) => {
    PAINT.wood(g, R, b, WOODS.red, { line: () => -13, n: 34 });
    g.fillStyle = 'rgba(24,12,16,0.42)'; for (const z of [98, 116, 134, 150]) { g.beginPath(); g.ellipse(z, -14, 7, 20, 0.35, 0, 7); g.fill(); }
    g.save(); g.beginPath(); g.rect(178, -40, 40, 60); g.clip(); PAINT.wrap(g, R, { z0: 178, z1: 218, y0: -36, y1: 8, w: 40, h: 44 }, RAW, { width: 7 }); g.restore(); // rawhide round a crack
    g.fillStyle = 'rgba(20,10,10,0.55)'; g.fillRect(176, -36, 2, 44); g.fillRect(218, -36, 2, 44); g.fillRect(0, -36, 4, 44);
  });
  S.region('brass', [-172, 6], [-52, 20], [0, 462, 700, 283], (g, R, b) => {
    PAINT.brass(g, R, b, { base: '#8a7148', n: 26 });
    const ink = '#4f3d2b';
    // the vine: two curls and a border, cut by hand
    g.strokeStyle = ink; g.lineWidth = 0.8; g.strokeRect(-104, -33, 92, 41); g.lineWidth = 0.4; g.strokeRect(-101.5, -30.5, 87, 36);
    PAINT.scroll(g, -84, -12, 13.5, 1, ink, 0.8); PAINT.scroll(g, -57, -13, 13.5, -1, ink, 0.8); PAINT.scroll(g, -31, -12, 13, 1, ink, 0.8);
    g.fillStyle = 'rgba(214,190,132,0.55)'; for (const [z, y, w, h] of [[-20, 12, 60, 2.2], [-128, 8, 16, 2], [-80, -39, 70, 1.6]]) g.fillRect(z - w / 2, y - h / 2, w, h); // rubbed bright on its edges
    g.fillStyle = 'rgba(32,20,18,0.5)'; g.fillRect(-4, -40, 6, 60); g.beginPath(); g.moveTo(-160, -46); g.lineTo(-146, -46); g.lineTo(-150, -2); g.lineTo(-162, -4); g.fill();
    for (const [z, y, r] of [[-134, -26, 3.6], [-46, -39.5, 3.4], [-113, -40, 3], [-12, 11, 2.2]]) { g.fillStyle = 'rgba(30,20,18,0.6)'; g.beginPath(); g.arc(z, y, r + 0.8, 0, 7); g.fill(); g.fillStyle = '#6d7980'; g.beginPath(); g.arc(z, y, r, 0, 7); g.fill(); g.strokeStyle = '#20242c'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(z - r * 0.8, y - r * 0.5); g.lineTo(z + r * 0.8, y + r * 0.5); g.stroke(); }
  });
  S.region('barrel', [0, 580], [-30, 22], [0, 745, 1024, 120], (g, R, b) => {
    PAINT.blued(g, R, b, { muzzle: true, n: 26 });
    g.fillStyle = '#6a7a86'; g.globalAlpha = 0.8; for (const y of [4.35, -4.35, 10.2]) for (let z = 0; z < 570; z += 60) g.fillRect(z + h(z + y) * 20, y - 0.45, 38 + 20 * h(z), 0.9); g.globalAlpha = 1; // its edges worn in long dashes
    g.fillStyle = STEEL_BLACK; g.globalAlpha = 0.7; g.fillRect(0, -30, 5, 52); g.globalAlpha = 1;
  });
  S.region('case', [-232, -36], [-92, 30], [700, 0, 324, 202], (g, R, b) => { PAINT.cased(g, R, b, { size: 40 }); g.strokeStyle = 'rgba(190,204,206,0.5)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-222, -80); g.lineTo(-190, -84.5); g.lineTo(-160, -78); g.stroke(); });
  return S;
}
const STEEL_BLACK = '#1b2028', h = (x) => { const n = Math.sin(x * 12.9898) * 43758.5453; return n - Math.floor(n); };
const octagon = (r) => Array.from({ length: 8 }, (_, i) => { const a = ((i + 0.5) / 8) * Math.PI * 2, k = r / Math.cos(Math.PI / 8); return [Math.cos(a) * k, Math.sin(a) * k]; });

/** A cartridge about its own head, the nose towards +z. */
export function round(o = {}) {
  const r = o.r ?? 5.7, L = o.len ?? 33, n = o.sides ?? 12, parts = [wears('#primer', turned([[[2.4, -0.05], [0, -0.05]]], 8)), wears('#rim', turned([[[r + 0.9, 0], [2.4, 0]]].map((x) => x), n)), wears('#case', turned([[[r + 0.9, 0], [r + 0.9, 1.5], [r, 1.8]], [[r, 1.8], [r * (o.neck ?? 0.98), L]]], n))];
  if (o.empty) parts.push(wears('#dark', turned([[[r * 0.96, L], [0, L - 5]]], n))); else parts.push(wears(o.paper ? '#paperDark' : '#lead', turned([o.paper ? [[r * 0.98, L], [0, L + 0.2]] : [[r * 0.94, L], [r * 0.9, L + 4], [r * 0.62, L + 7.5], [0, L + 9.5]]], n)));
  return parts;
}

function build() {
  const B = bench(paint());
  B.node('bolt', [0, 0, -100]); B.node('carrier', [0, 0, -45]); B.node('hammer', HAMMER); B.node('lever', LEVER); B.node('trigger', TRIGGER); B.node('ring', RING); B.node('gate', GATE);
  // ---- the receiver
  B.add('gun', 'brass',
    wears('brass', side([[0, 13.5], [-6, 14.2], [-110, 14.2], [-122, 11], [-135, 4], [-146, -4], [-158, -8], [-159, -43], [-120, -45], [-30, -41], [-8, -37], [0, -32]], 31, { bevel: 1.5, bevelSegments: 2, crease: 28 })),
    wears('brass', side([[-146, -2.5], [-160, -6], [-190, -11.5], [-214, -16.4], [-214, -18.4], [-160, -9.5]], 13, { bevel: 0.6 })), // the tang let into the wrist
    wears('#brass', side([[552, 9.5], [552, 19.5], [549, 21.2], [545, 21], [538, 15], [534, 9.5]], 2.2, { bevel: 0.3 })));
  // ---- wood
  B.add('gun', 'walnut',
    wears('stock', limb([[-150, -22.5, 18, 13.2, 2.8], [-172, -26, 18, 13.6, 2.5], [-200, -30.5, 18.6, 14.4, 2.3], [-228, -37, 21.8, 15.8, 2.3], [-262, -45, 28.5, 17.6, 2.5], [-310, -54.5, 37, 19.4, 2.7], [-400, -68, 49, 20.5, 2.8], [-505, -80, 58, 19.5, 2.8]], { sides: 14 })),
    wears('fore', limb([[1, -13.2, 18.5, 16.2, 3.2], [12, -13.6, 19, 17.4, 3], [120, -13.6, 18.4, 17.2, 2.9], [234, -13, 17, 15.6, 3]], { sides: 14 })));
  // ---- steel
  const bar = extrude(octagon(10.4), 566, { bevel: 0, crease: 20 }); bar.translate(0, 0, 283);
  const mag = turned([[[8.1, 2], [8.1, 540, 0.1]], [[8.1, 540, 0.7], [7.2, 543, 0.7]], [[7.2, 543], [0, 543]]], 12); mag.translate(0, -20.6, 0);
  const bore = turned([[[10, 566.1, 0.5], [5.8, 566.1, 0.5]], [[5.8, 566.1, -0.6], [0, 562, -0.95]]], 12);
  const notch = extrude([[-8, 0], [8, 0], [8.4, 7], [7, 10.2], [4.6, 11.4], [2.6, 9.6], [1.1, 6.4], [-1.1, 6.4], [-2.6, 9.6], [-4.6, 11.4], [-7, 10.2], [-8.4, 7]], 2.6, { bevel: 0.4, wear: 0.8 }); notch.translate(0, 10.4, 74);
  B.add('gun', 'steel', wears('barrel', bar), wears('barrel', mag), bore, notch,
    side([[70, 10.2], [118, 10.2], [118, 11.4], [92, 12], [76, 14.5], [70, 15]], 9, { bevel: 0.4, wear: 0.5 }),
    limb([[233, -13, 17.6, 16.2, 3], [235, -13, 18.2, 16.8, 3], [246, -13, 17.8, 16.4, 3], [248, -13, 16.8, 15.4, 3]], { sides: 14, wear: (i) => (i === 1 || i === 2 ? 0.55 : 0.1) }),
    limb([[474, -8, 21.5, 10.6, 2.4], [476, -8, 22.6, 11.8, 2.4], [486, -8, 22.6, 11.8, 2.4], [488, -8, 21.5, 10.6, 2.4]], { sides: 14, wear: () => 0.35 }),
    limb([[-505, -80, 58.4, 19.8, 2.8], [-512, -81, 58, 19, 2.8]], { sides: 14, wear: () => 0.4 }),
    paintDark(block([-8.4, 13.4, -66], [8.4, 14.5, -25])),
    turned([[[3.4, -3], [3.4, 0, 0.6]], [[3.4, 0, 0.6], [0, 0.8, 0.6]]], 8).rotateY(Math.PI / 2).translate(15.8, RING[1], RING[2]));
  // ---- what moves
  B.add('carrier', 'brass', wears('#brassWorn', block([-7.6, -16, -63], [7.6, 13.9, -28])), wears('#dark', block([-4.6, 13.8, -60], [4.6, 14.2, -34])));
  B.add('bolt', 'steel', turned([[[0, -125.5, 0.8], [5.2, -125.5, 0.8]], [[5.2, -125.5, 0.9], [6.4, -124, 0.8]], [[6.4, -124, 0.5], [6.4, -60, 0.4]]], 10));
  B.add('hammer', 'steel', wears('case', side([[-126.5, -18], [-127, 0], [-129, 9], [-135, 14], [-144, 16.4], [-153, 19.8], [-161, 25], [-166, 29], [-169.5, 28.2], [-167, 22], [-160, 13.5], [-153, 6.5], [-148, 0], [-146, -10], [-146, -26], [-139, -34], [-129, -32]], 8.6, { bevel: 0.7, wear: 0.8 })), teeth());
  const ringOf = [[-146, -47.6], [-180, -50.6], [-203, -52.8], [-214, -58], [-218.5, -68], [-213.5, -79.5], [-192, -82.5], [-168, -78], [-149, -67]], bow = [[-87, -49.5], [-135, -50.5], [-136, -60], [-128, -66], [-113, -68], [-101, -64], [-92, -56]];
  B.add('lever', 'steel', wears('case', side([[-39, -40], [-36, -43], [-40, -46.5], [-78, -48.6], [-87, -55.5], [-97, -68], [-112, -73.2], [-130, -71], [-140, -65.5], [-147, -73], [-165, -83.5], [-191, -88.4], [-215, -85.5], [-224.5, -71], [-221, -56], [-208, -50.2], [-180, -48.8], [-140, -45.6], [-80, -43.6]], 10.5, { holes: [bow, ringOf], bevel: 1.5, wear: 0.7, crease: 40 })));
  B.add('trigger', 'steel', side([[-109, -42], [-117, -42], [-118, -50], [-116, -58], [-111.5, -64.5], [-109, -64], [-112, -57], [-112.5, -50]], 6, { bevel: 0.7, wear: 0.6 }));
  B.add('ring', 'steel', new THREE_Torus(11, 1.5).translate(17 + 2.2, RING[1] - 11.5, RING[2]));
  B.add('gate', 'steel', side(oval(-76, -19, 17, 7.2), 1.8, { bevel: 0.5, wear: 0.7, x: -15.9 }));
  B.add('gun', 'steel', paintDark(side(oval(-76, -19, 18.6, 8.6), 0.4, { bevel: 0, x: -15.45 })));
  return B;
}
import * as THREE from 'three';
import { paint as wearing } from './gun.js';
const paintDark = (g) => wearing(g, () => -0.9);
const oval = (z, y, a, b, n = 18) => Array.from({ length: n }, (_, i) => { const t = (i / n) * Math.PI * 2; return [z + a * Math.sign(Math.cos(t)) * Math.abs(Math.cos(t)) ** 0.7, y + b * Math.sign(Math.sin(t)) * Math.abs(Math.sin(t)) ** 0.7]; });
function THREE_Torus(r, t) { const g = new THREE.TorusGeometry(r, t, 6, 16); g.rotateY(Math.PI / 2); return wearing(g, () => 0.45); }
/** The ridges on the hammer's spur, where the thumb lies. */
function teeth() { const out = []; for (let i = 0; i < 5; i++) { const g = block([-4, -0.4, -0.7], [4, 0.9, 0.7]); g.rotateX(-0.75); g.translate(0, 21.2 + i * 1.75, -154.6 - i * 2.35); out.push(wearing(g, () => 0.7)); } return out; }


// ---------------------------------------------------------------------------------------------------------- the clips
const { mix, PINCH, inFingers } = K0, { hold, push, open } = PINCH;
const LOAD = { gp: [0.012, 0.052, -0.012], yaw: 9, pitch: 15, roll: 74 }; // the loading pose: its right side turned up to the eye, the muzzle a little up
const toLoad = (s, w) => { s.gp = mix([0, 0, 0], LOAD.gp, w); s.yaw = LOAD.yaw * w; s.pitch = LOAD.pitch * w; s.roll = LOAD.roll * w; s.part.hammer = 1; };
const clear = { f: [[14, 34, 16, 4], [30, 60, 34, 1], [36, 62, 34, -3], [40, 60, 30, -6]], t: [-4, 16, -30, 8, 14] }; // the hand opening off the wood
const BELT = { eye: [-0.10, -0.24, -0.16], q: [18, 12, -40], pose: hold }; // where rounds come from: under the picture, at the right hip
const GO = 24; // mm the hand drives a round in; the thumb does the rest
const at = (go, x) => ({ g: 'gate', off: [go * -0.28, 0, go * -0.96], ...x });

/** The lever thrown and slammed home. a: it begins, b: it is down, c: it starts back, d: it is home. */
function throwLever(s, t, a, b, c, d, spin = 1) {
  const v = K(t, [[a, 0], [b, 1, 'smooth'], [c, 1.03, 'smooth'], [d, 0, 'in2']]), hand = K(t, [[a - 0.02, 0], [a + 0.03, 1, 'smooth'], [d - 0.03, 1], [d + 0.03, 0, 'smooth']]);
  s.part.lever = v; s.part.bolt = K(t, [[a + 0.02, 0], [b, 1, 'smooth'], [c, 1], [d - 0.012, 0, 'in2']]); s.part.carrier = K(t, [[b - 0.03, 0], [b + 0.006, 1, 'snap'], [c + 0.04, 1], [d - 0.01, 0, 'smooth']]);
  s.R = [[a - 0.02, 'wrist'], [a, { g: 'lever', to: [clear, 0.18 * hand] }], [d, { g: 'lever', to: [clear, 0.18 * hand] }], [d + 0.03, 'wrist']];
  const w = K(t, [[a, 0], [b, 1, 'smooth'], [c, 1], [d, 0.1, 'in2'], [d + 0.1, 0, 'smooth']]), clack = bump(t, d - 0.012, d + 0.008, d + 0.12), drop = bump(t, b - 0.03, b + 0.012, b + 0.1);
  s.roll -= 17 * w * spin; s.pitch += 5.5 * w * spin - 3.2 * clack - 1.6 * drop; s.yaw -= 3 * w * spin; s.gp = add3(s.gp, [0.004 * w, 0.020 * w - 0.007 * clack - 0.004 * drop, 0.006 * clack - 0.012 * w]);
  s.elbR = add3(s.elbR, [-0.02 * w, -0.03 * w, 0.03 * w]);
}
const fired = (t, t0, v, spin, axis) => ({ t: t - t0, v, spin, axis, life: 0.55 });

const roundClip = (lean) => ({ len: 0.3, moments: { seat: 0.108 }, fn(s, t) {
  toLoad(s, 1);
  const seat = 0.108, hit = K(t, [[0.045, 0], [seat, 1, 'in3'], [0.135, 0.85], [0.25, 0, 'smooth']]);
  s.R = [[0, at(K(t, [[0, 32], [0.03, 37, 'smooth'], [0.09, 15 - GO, 'in2'], [0.142, 15 - GO], [0.2, 40, 'smooth'], [0.29, 32, 'smooth']]), { pose: t < 0.142 ? K0.mixPose(hold, push, K(t, [[0.045, 0], [0.085, 0.55, 'smooth'], [seat, 1, 'in2']])) : t < 0.2 ? K0.mixPose(push, open, K(t, [[0.142, 0], [0.2, 1, 'smooth']])) : K0.mixPose(open, hold, K(t, [[0.2, 0], [0.265, 1]])) })]];
  s.show.round = t < seat || t > 0.155; s.round = t < seat ? { at: K(t, [[0.05, 0], [seat, PINCH.far, 'in2']]) } : { from: 1 - K(t, [[0.155, 0], [0.262, 1, 'smooth']]) };
  s.part.gate = K(t, [[0.045, 0], [0.075, 1, 'out'], [0.142, 1], [0.165, 0, 'snap']]);
  s.gp = add3(s.gp, [0.002 * hit, -0.004 * hit, 0.009 * hit]); s.pitch += -1.8 * hit; s.yaw += 1.6 * hit;
  s.roll += lean * K(t, [[0.03, 0], [seat, 2.6, 'smooth'], [0.29, 0, 'smooth']]); s.part.ring = -0.5 * LOAD.roll / 74 + 0.25 * ring(t, seat, 7, 14);
  s.elbL = [0, -0.012 * hit, 0.006 * hit];
} });

/** The hammer stands back while the rifle is held. */
const cocked = (c) => ({ ...c, fn(s, t) { c.fn(s, t); s.part.hammer = 1; } });
const clips = {
  idle: cocked(breathe(2.4)),
  // The shot is the first frame. The butt drives back into the shoulder, the muzzle climbs; the lever goes down as it
  // climbs (down at 0.165), the case flies, and the lever is slammed home (0.315) as the muzzle comes level.
  fire: { len: 0.6, moments: { lever: 0.165, home: 0.315 }, fn(s, t) {
    s.squeeze = K(t, [[0, 1], [0.04, 1], [0.09, 0, 'smooth']]); s.part.trigger = s.squeeze;
    const k = K(t, [[0, 0], [0.034, 1, 'snap'], [0.075, 0.9], [0.24, 0, 'smooth']]);
    s.pitch = 6.2 * k; s.yaw = -1.4 * k; s.roll = -3 * k; s.gp = [0.002 * k, 0.008 * k, -0.042 * K(t, [[0, 0], [0.034, 1, 'snap'], [0.16, 0, 'smooth']])];
    s.elbR = [0, 0.01 * k, -0.03 * k]; s.elbL = [0, -0.02 * bump(t, 0.017, 0.07, 0.26), -0.03 * k];
    throwLever(s, t, 0.07, 0.165, 0.2, 0.315);
    s.part.hammer = K(t, [[0, 0], [0.085, 0], [0.15, 1.06, 'smooth'], [0.32, 1, 'smooth']]);
    s.pitch += K(t, [[0.32, 0], [0.4, 1.1, 'smooth'], [0.56, 0, 'smooth']]);
    s.fly.case = fired(t, 0.15, [-0.62, 1.6, -0.2], 27, [1, 0.25, 0.4]);
    s.part.ring = 0.75 * ring(t, 0, 5, 7) + 0.5 * ring(t, 0.315, 6, 9);
  } },
  // Nothing: the hammer falls, a beat of nothing, then the lever cracked a third open to look, and shut again.
  dry: { len: 0.4, moments: { click: 0, down: 0.2, shut: 0.3 }, fn(s, t) {
    s.squeeze = K(t, [[0, 1], [0.06, 1], [0.11, 0, 'smooth']]); s.part.trigger = s.squeeze;
    const look = K(t, [[0.08, 0], [0.18, 1, 'smooth'], [0.25, 1], [0.38, 0, 'smooth']]);
    s.pitch = K(t, [[0, 0], [0.02, -1.6, 'snap'], [0.08, 0, 'smooth']]) + 4 * look; s.roll = -20 * look; s.yaw = -5 * look; s.gp = [0.01 * look, 0.018 * look, -0.01 * look];
    const v = K(t, [[0.09, 0], [0.2, 0.42, 'smooth'], [0.24, 0.42], [0.3, 0, 'in2']]); s.part.lever = v; s.part.bolt = v; s.part.hammer = K(t, [[0, 0], [0.11, 0], [0.2, 1, 'smooth']]);
    s.R = [[0.08, 'wrist'], [0.1, 'lever'], [0.3, 'lever'], [0.33, 'wrist']]; s.pitch -= 1.8 * bump(t, 0.292, 0.31, 0.4); s.part.ring = 0.4 * ring(t, 0.3, 6, 10);
  } },
  // Up from the saddle side, the muzzle hanging; the lever is worked on the way and shut (0.27) as it comes level.
  draw: { len: 0.42, moments: { lever: 0.16, home: 0.27 }, fn(s, t) {
    s.gp = K(t, [[0, [-0.03, -0.11, -0.05]], [0.05, [-0.018, -0.032, -0.05], 'out'], [0.19, [0.004, 0.012, -0.01], 'smooth'], [0.3, [0, -0.003, 0.004], 'smooth'], [0.42, [0, 0, 0], 'smooth']]);
    s.pitch = K(t, [[0, -40], [0.05, -27, 'out'], [0.2, 5, 'smooth'], [0.31, -1.2, 'smooth'], [0.42, 0, 'smooth']]); s.roll = K(t, [[0, 30], [0.2, 4, 'smooth'], [0.34, 0, 'smooth']]); s.yaw = K(t, [[0, 26], [0.2, -2, 'smooth'], [0.34, 0, 'smooth']]);
    throwLever(s, t, 0.07, 0.16, 0.18, 0.27, 0.7); s.part.hammer = K(t, [[0.08, 0], [0.15, 1, 'smooth']]);
    s.elbR = add3(s.elbR, K(t, [[0, [-0.03, -0.08, 0]], [0.2, [0, 0, 0], 'smooth']])); s.elbL = K(t, [[0, [0, -0.08, 0]], [0.2, [0, 0, 0], 'smooth']]); s.part.ring = 0.8 * ring(t, 0.1, 5, 6);
  } },
  // The rifle is laid over on its left side in the left hand, the right goes to the belt and is back at the gate with a round
  // (0.45); the clip runs on to 0.64 while the hand waits for its beat.
  reloadStart: { len: 0.64, moments: { ready: 0.45 }, fn(s, t) {
    toLoad(s, K(t, [[0.03, 0], [0.17, 1.06, 'smooth'], [0.24, 1, 'smooth']]));
    s.roll += K(t, [[0, 0], [0.03, -5, 'out'], [0.1, 0, 'smooth']]); s.pitch += K(t, [[0, 0], [0.035, -2, 'out'], [0.12, 0, 'smooth']]);
    const wait = Math.sin(Math.PI * clamp((t - 0.44) / 0.2)); s.pitch -= 0.9 * wait; s.gp = add3(s.gp, [0, -0.003 * wait, 0]);
    s.R = [[0.02, 'wrist'], [0.07, { g: 'wrist', off: [-26, 8, -14], pose: clear }, 'smooth'], [0.23, BELT, 'smooth', [-0.03, 0, -0.02]], [0.27, BELT], [0.44, at(38, { pose: hold }), 'smooth', [-0.02, 0.03, -0.02]], [0.64, at(32, { pose: hold }), 'smooth']];
    s.show.round = t > 0.25; s.round = { at: 0 }; s.part.ring = -0.5 * K(t, [[0.05, 0], [0.2, 1, 'smooth']]) + 0.6 * ring(t, 0.12, 5, 7); s.elbL = [0.02 * K(t, [[0.03, 0], [0.2, 1, 'smooth']]) * 0, 0, 0];
  } },
  reloadRound: roundClip(1), reloadRoundB: roundClip(-1),
  // The right hand slaps the gate shut on its way back to the wood, and the rifle rolls up level under it (0.2).
  reloadEnd: { len: 0.3, moments: { gate: 0.06, home: 0.2 }, fn(s, t) {
    toLoad(s, 1 - K(t, [[0.05, 0], [0.19, 1.06, 'smooth'], [0.25, 1, 'smooth']]));
    s.R = [[0, at(32, { pose: hold })], [0.06, { g: 'wrist', off: [-30, 14, 26], pose: clear }, 'smooth'], [0.17, 'wrist', 'smooth']]; const home = bump(t, 0.185, 0.205, 0.3);
    s.pitch += K(t, [[0.05, 0], [0.14, -3, 'smooth'], [0.2, 1.4, 'smooth'], [0.3, 0, 'smooth']]) - 1.6 * home; s.gp = add3(s.gp, [0, -0.005 * home, 0.003 * home]);
    s.part.ring = -0.5 * K(t, [[0.05, 1], [0.2, 0, 'smooth']]) + 0.6 * ring(t, 0.2, 6, 10); s.show.round = false;
  } },
};

export default {
  id: 'rifle', name: 'the rifle', hold: [0, -31, -186], pivot: [0, -31, -186], build,
  rest: { at: [0.140, -0.178, -0.345], turn: [0.05, 0.105, 0.03] },
  aim: { at: [0, -0.098, -0.30], turn: [0.064, 0, 0] }, // held a little under the eye, the bead on the middle of the picture
  marks: { muzzle: ['gun', [0, 0, 570]], port: ['gun', [0, 16, -48]], mouth: ['gun', [-16, -19, -70]] },
  start: { R: 'wrist', L: 'fore' },
  elbow: { R: [-0.15, -0.23, -0.30], L: [0.20, -0.34, 0.02] },
  grips: {
    wrist: { side: 'R', trigger: true, k: [-38, -48, -179], fingers: [0.16, -0.5, 0.85], back: [-0.98, 0.08, 0.2], pose: { f: [[30, 50, 25, 4], [50, 60, 40, 0], [50, 60, 40, 0], [50, 60, 40, 0]], t: [10, 5, -40, 10, 20] },
      solve: { skip: ['lever', 'trigger', 'hammer'], from: [-6, 6, 6], trig: [0, -56, -110], thumb: { at: [9, -8, -178], up: [0.35, 0.93, 0] } } },
    lever: { side: 'R', like: 'wrist', on: 'lever' },
    gate: { side: 'R', pinch: { head: [-17, -19, -84], way: [0.28, 0, 0.96], spin: 210 }, pose: PINCH.hold },
    fore: { side: 'L', k: [12, -46, 122], fingers: [-0.72, 0.05, 0.62], back: [0.12, -1, 0], pose: { f: [[40, 50, 30, 0], [40, 50, 30, 0], [40, 50, 30, 0], [40, 50, 30, 0]], t: [0, 10, -30, 10, 20] },
      solve: { from: [-8, 4, 4], thumb: { at: [18, -6, 150], up: [0.97, 0.2, 0] } } },
  },
  move: {
    lever: (n, v) => { n.lever.rotation.x = -1.02 * v; }, bolt: (n, v) => { n.bolt.position.z = -0.1 - 0.056 * v; }, carrier: (n, v) => { n.carrier.position.y = 0.017 * v; },
    hammer: (n, v) => { n.hammer.rotation.x = -0.86 * v; }, trigger: (n, v) => { n.trigger.rotation.x = 0.2 * v; }, ring: (n, v) => { n.ring.rotation.x = v; }, gate: (n, v) => { n.gate.rotation.y = 0.35 * v; },
  },
  clips,
  props: (B) => ({ round: inFingers(B.loose('round', 'brass', ...round()), 'R'), case: { node: B.loose('case', 'brass', ...round({ empty: true })), fly: 'port' } }),
};
