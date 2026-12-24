// The buffalo rifle: one great round at a time. A heavy eight-sided barrel, a block that drops when the lever goes down,
// honey-coloured curled wood with a leather cuff of rounds on the stock, and a brass telescope as long as the barrel.
// The game knows it as `longrifle`. It keeps the repeater's lever and wrist, so the hand holds it the same way.
// Virgil, AD, 2026-12-24.
import * as THREE from 'three';
import * as K0 from './arms-kit.js';
import { paint as wearing } from './gun.js';
const { Sheet, PAINT, WOODS, HIDE, bench, limb, side, extrude, turned, block, wears, K, add3, bump, ring, breathe, clamp, mix, mixPose, PINCH, inFingers, V } = K0;

const HAMMER = [0, -26, -134], LEVER = [0, -40, -46], TRIGGER = [0, -42, -113], TUBE = 42, FACE = -28, LONG = 700;
const dark = (g) => wearing(g, () => -0.92), worn = (g, w) => wearing(g, () => w);
const line = (z) => (z > -150 ? -22 : z > -235 ? -22 + (z + 150) * 0.19 : -38 + (z + 235) * 0.19);
const octagon = (r) => Array.from({ length: 8 }, (_, i) => { const a = ((i + 0.5) / 8) * Math.PI * 2, k = r / Math.cos(Math.PI / 8); return [Math.cos(a) * k, Math.sin(a) * k]; });
const HONEY = { base: '#60422b', dark: '#40291b', light: '#775639', worn: '#8f6e4a' };
const CUFF = [-300, -238];

function paint() {
  const S = new Sheet(1874);
  S.region('stock', [-340, -140], [-104, -4], [0, 0, 700, 340], (g, R, b) => {
    PAINT.wood(g, R, { ...b }, HONEY, { line, n: 60, curl: true });
    g.fillStyle = 'rgba(30,16,14,0.4)'; for (const [z, w] of [[-172, 8], [-190, 8], [-208, 7]]) { g.beginPath(); g.ellipse(z, line(z) - 6, w, 22, 0.5, 0, 7); g.fill(); }
    // the cuff: thick leather laced round the stock, its edges stitched
    const [a, e] = CUFF; g.fillStyle = HIDE.base; g.fillRect(a, -110, e - a, 110); g.fillStyle = HIDE.light; for (let i = 0; i < 16; i++) { g.globalAlpha = 0.3; PAINT.blob(g, R.range(a, e), R.range(-104, -10), R.range(3, 9), 0.7, 11); } g.globalAlpha = 1;
    g.fillStyle = HIDE.dark; g.fillRect(a, -110, 2.2, 110); g.fillRect(e - 2.2, -110, 2.2, 110); g.strokeStyle = '#a08a68'; g.lineWidth = 0.9; g.setLineDash([3.2, 2.6]); for (const z of [a + 5.5, e - 5.5]) { g.beginPath(); g.moveTo(z, -110); g.lineTo(z, 0); g.stroke(); } g.setLineDash([]);
    g.fillStyle = 'rgba(24,12,12,0.6)'; g.fillRect(a - 3, -110, 3, 110); g.fillRect(e, -110, 2.4, 110);
  });
  S.region('fore', [0, 262], [-38, 6], [0, 340, 700, 118], (g, R, b) => {
    PAINT.wood(g, R, b, HONEY, { line: () => -14, n: 28, curl: true });
    g.fillStyle = 'rgba(30,16,14,0.4)'; for (const z of [98, 116, 134, 150]) { g.beginPath(); g.ellipse(z, -14, 7, 20, 0.35, 0, 7); g.fill(); }
    g.fillStyle = '#7c8180'; g.fillRect(244, -38, 18, 44); g.fillStyle = '#9aa09c'; g.fillRect(247, -38, 3, 44); // the pewter tip, cast on
    g.fillStyle = 'rgba(20,10,10,0.55)'; g.fillRect(242, -38, 2, 44); g.fillRect(0, -38, 4, 44);
  });
  S.region('lock', [-172, 4], [-52, 20], [0, 458, 700, 286], (g, R, b) => {
    PAINT.cased(g, R, b, { size: 44, colors: ['#39464f', '#4a5a62', '#6d5f4c', '#4d464c'], step: 0.6 });
    const ink = '#1d2027'; g.strokeStyle = ink; g.lineWidth = 0.8; g.strokeRect(-124, -35, 112, 41);
    // a buffalo cut in the steel, with grass under it, and a curl each side
    g.fillStyle = ink; g.beginPath(); g.moveTo(-88, -22); g.lineTo(-88, -10); g.quadraticCurveTo(-84, -2, -74, 1); g.quadraticCurveTo(-64, 4, -58, -1); g.quadraticCurveTo(-52, -3, -49, -9); g.lineTo(-50, -17); g.lineTo(-54, -20); g.lineTo(-58, -15); g.lineTo(-61, -17); g.lineTo(-62, -26); g.lineTo(-65, -26); g.lineTo(-66, -17); g.lineTo(-79, -16); g.lineTo(-80, -26); g.lineTo(-83, -26); g.lineTo(-85, -16); g.closePath(); g.fill();
    g.strokeStyle = '#8d9896'; g.lineWidth = 0.9; g.beginPath(); g.arc(-53, -5, 3.4, 0.2, 2.6); g.stroke(); g.strokeStyle = ink; g.lineWidth = 0.7; for (let z = -96; z < -42; z += 4) { g.beginPath(); g.moveTo(z, -28); g.lineTo(z + 1.4, -24.5); g.stroke(); }
    PAINT.scroll(g, -109, -14, 10, 1, ink, 0.75); PAINT.scroll(g, -28, -14, 10, -1, ink, 0.75);
    g.fillStyle = 'rgba(196,208,206,0.45)'; g.fillRect(-122, 9, 110, 1.6); g.fillRect(-100, -40, 80, 1.3);
    for (const [z, y, r] of [[-134, -26, 3.8], [-46, -40.5, 3.6], [-6, -20, 3]]) { g.fillStyle = 'rgba(16,18,24,0.6)'; g.beginPath(); g.arc(z, y, r + 0.9, 0, 7); g.fill(); g.fillStyle = '#76848b'; g.beginPath(); g.arc(z, y, r, 0, 7); g.fill(); g.strokeStyle = '#20242c'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(z - r * 0.7, y - r * 0.6); g.lineTo(z + r * 0.7, y + r * 0.6); g.stroke(); }
  });
  S.region('barrel', [0, LONG + 12], [-14, 14], [0, 744, 1024, 84], (g, R, b) => {
    PAINT.blued(g, R, b, { base: '#3a3a40', light: '#4c4a4c', muzzle: true, n: 30 }); const h = (x) => { const n = Math.sin(x * 12.9898) * 43758.5453; return n - Math.floor(n); };
    g.fillStyle = '#7a7f80'; g.globalAlpha = 0.75; for (const y of [5.2, -5.2, 12]) for (let z = 0; z < LONG; z += 66) g.fillRect(z + h(z + y) * 24, y - 0.45, 38 + 24 * h(z), 0.9); g.globalAlpha = 1; g.fillStyle = 'rgba(14,16,22,0.7)'; g.fillRect(0, -14, 5, 28);
  });
  S.region('tube', [-150, 640], [TUBE - 14, TUBE + 14], [0, 828, 1024, 70], (g, R, b) => {
    PAINT.brass(g, R, b, { base: '#8f7648', n: 60 }); g.fillStyle = '#5b4730'; for (const z of [-73, -58, 44, 68, 560, 584, 612]) g.fillRect(z, b.y0, 1.8, b.h);
    g.fillStyle = '#c2a870'; g.globalAlpha = 0.75; for (let z = -96; z < 600; z += 74) g.fillRect(z + R.range(0, 26) + 46, TUBE + 5, 44, 1.2); g.globalAlpha = 1; g.fillStyle = '#4c3b2a'; g.globalAlpha = 0.55; for (let i = 0; i < 10; i++) PAINT.blob(g, R.range(-90, 600), R.range(b.y0, b.y1), R.range(1.5, 3.5), 0.6, 9, 3); g.globalAlpha = 1;
  });
  S.region('case', [-232, -36], [-92, 30], [700, 0, 324, 202], (g, R, b) => { PAINT.cased(g, R, b, { size: 40 }); g.strokeStyle = 'rgba(190,204,206,0.5)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-222, -80); g.lineTo(-190, -84.5); g.lineTo(-160, -78); g.stroke(); });
  return S;
}

/** The big round about its own head, the nose towards +z: a long brass case and a bullet wrapped in paper. */
function big(empty, n = 12) {
  const r = 7.2, L = 60, parts = [wears('#primer', turned([[[2.8, -0.05], [0, -0.05]]], 8)), wears('#rim', turned([[[r + 1.3, 0], [2.8, 0]]], n)), wears('#case', turned([[[r + 1.3, 0], [r + 1.3, 1.7], [r, 2]], [[r, 2], [r * 0.95, L]]], n))];
  parts.push(...(empty ? [wears('#dark', turned([[[r * 0.93, L], [0, L - 8]]], n))] : [wears('#paper', turned([[[r * 0.9, L], [r * 0.88, L + 8]]], n)), wears('#lead', turned([[[r * 0.88, L + 8], [r * 0.6, L + 14], [0, L + 17]]], n))])); return parts;
}

function build() {
  const B = bench(paint());
  B.node('block', [0, 0, -45]); B.node('hammer', HAMMER); B.node('lever', LEVER); B.node('trigger', TRIGGER);
  // ---- the action: a wall on the left, a low one on the right, and between them the block that drops
  const wall = [[0, 12], [-4, 14.6], [-100, 14.6], [-114, 11], [-128, 3], [-140, -5], [-158, -9], [-159, -43], [-120, -45.5], [-30, -45], [-6, -42], [0, -36]];
  const low = [[0, 12], [-4, 14.6], [FACE, 14.6], [FACE - 3, 4], [FACE - 8, -11], [-88, -11], [-94, -4], [-98, 11], [-114, 11], [-128, 3], [-140, -5], [-158, -9], [-159, -43], [-120, -45.5], [-30, -45], [-6, -42], [0, -36]];
  B.add('gun', 'steel', wears('lock', side(wall, 6.6, { bevel: 1.1, crease: 28, x: 12.2 })), wears('lock', side(low, 6.6, { bevel: 1.1, crease: 28, x: -12.2 })),
    wears('lock', block([-9, -44, FACE], [9, 14.2, -0.5])), wears('lock', side([[-97, 12], [-114, 10], [-128, 2], [-140, -6], [-158, -10], [-158, -43], [-97, -44]], 18, { bevel: 0 })),
    dark(block([-9, -30, -97.4], [9, 11, -96.8])), dark(block([8.2, -44, -97], [8.9, 13.8, FACE])),
    dark(turned([[[7.6, 0], [0, 0]]], 12).rotateY(Math.PI).translate(0, 0, FACE - 0.4)), worn(turned([[[10, 0], [7.6, 0]]], 12).rotateY(Math.PI).translate(0, 0, FACE - 0.3), 0.5),
    wears('lock', side([[-146, -2.5], [-160, -6], [-190, -11.5], [-214, -16.4], [-214, -18.4], [-160, -9.5]], 13, { bevel: 0.6 })));
  B.add('block', 'steel', worn(side([[FACE - 1, 10.5], [FACE - 4, 13.4], [-54, 13.4], [-62, 8], [-62, -26], [FACE - 1, -26]], 16.4, { bevel: 0.9 }), 0.35), dark(block([-3, 13.2, -58], [3, 13.9, FACE - 5])));
  // ---- the barrel and its sights
  const bar = extrude(octagon(12.6), LONG, { bevel: 0, crease: 20 }); bar.translate(0, 0, LONG / 2);
  B.add('gun', 'steel', wears('barrel', bar), turned([[[12.2, LONG + 0.1, 0.5], [6.4, LONG + 0.1, 0.5]], [[6.4, LONG + 0.1, -0.6], [0, LONG - 5, -0.95]]], 12), side([[LONG - 26, 11], [LONG - 8, 11], [LONG - 8, 13], [LONG - 12, 21], [LONG - 15, 21], [LONG - 26, 13]], 2.4, { bevel: 0.3, wear: 0.6 }));
  // ---- the telescope: a brass tube the length of the barrel, on two mounts with their screws
  const T = turned([[[10.4, -90], [12.6, -88], [12.8, -60], [10.2, -56], [9.4, -52], [9.4, 570], [11.8, 576], [12, 622]]], 14); T.translate(0, TUBE, 0);
  const ends = [turned([[[12, 622, 0.5], [9.6, 622, 0.5]]], 14), turned([[[10.4, -90, 0.5], [8.2, -90, 0.5]]].map((r) => r.slice().reverse()), 14)]; ends.forEach((g) => g.translate(0, TUBE, 0));
  const glass = [turned([[[9.6, 621.6], [0, 623]]], 12), turned([[[0, -89.4], [8.2, -89.8]]], 12)]; glass.forEach((g) => { g.translate(0, TUBE, 0); });
  B.add('gun', 'brass', wears('tube', T), ...ends.map((g) => wears('#brassWorn', g)), ...glass.map((g) => wears('#dark', g)));
  B.add('gun', 'steel', worn(side([[4, 11], [46, 11], [42, 17], [34, 20], [34, TUBE - 7], [14, TUBE - 7], [14, 20], [8, 17]], 8.4, { bevel: 0.8 }), 0.25), limbRing(24, 8), worn(side([[566 - 14, 11], [566 + 14, 11], [566 + 8, 19], [566 + 8, TUBE - 7], [566 - 8, TUBE - 7], [566 - 8, 19]], 7.4, { bevel: 0.8 }), 0.25), limbRing(552 + 14, 6));
  B.add('gun', 'brass', wears('#brassWorn', knob().translate(0, TUBE + 11, 24)), wears('#brassWorn', knob().rotateZ(Math.PI / 2).translate(-11, TUBE, 24)));
  // ---- wood, the cuff on it, and the rounds in the cuff
  const S = [[-150, -22.5, 18, 13.2, 2.8], [-172, -26, 18, 13.6, 2.5], [-200, -30.5, 18.6, 14.4, 2.3], [-228, -37, 21.8, 15.8, 2.3], [-262, -45, 28.5, 17.6, 2.5], [-310, -54.5, 37, 19.4, 2.7], [-400, -70, 50, 20.5, 2.8], [-505, -84, 60, 19.5, 2.8]];
  B.add('gun', 'walnut', wears('stock', limb(S, { sides: 14 })), wears('stock', limb([[-237, -39, 25, 18.4, 2.5], [-239, -39.4, 26, 19.6, 2.5], [-262, -45, 31, 20.2, 2.6], [-299, -52.4, 37.6, 21.6, 2.7], [-301, -52.8, 36.6, 20.6, 2.7]], { sides: 14 })), wears('fore', limb([[1, -13.6, 19.5, 17.4, 3.2], [12, -14, 20, 18.6, 3], [120, -14, 19.4, 18, 2.9], [230, -13.4, 18, 16.6, 3], [252, -11, 14.5, 14.6, 2.6], [261, -7, 8.5, 11, 2.4]], { sides: 14 })));
  B.add('gun', 'steel', limb([[-505, -84, 60.4, 19.8, 2.8], [-513, -85, 60, 19, 2.8]], { sides: 14, wear: () => 0.4 }));
  for (let i = 0; i < 5; i++) { const z = -247 - i * 11, y = -18 - i * 2.2, g = [wears('#rim', turned([[[0, 0], [7.4, 0], [7.4, 1.8], [6.4, 2.4], [6.2, 40]]].map((r) => r), 8)), wears('#lead', turned([[[6.2, 40], [4, 48], [0, 50]]], 8))]; g.forEach((x) => x.rotateX(Math.PI / 2 + 0.16).translate(-24.6 - i * 0.35, y, z)); B.add('gun', 'brass', ...g); }
  B.add('gun', 'walnut', wears('#leadDark', new THREE.BoxGeometry(4.6, 17, 56).toNonIndexed().rotateX(-0.2).translate(-27.2, -43, -269)));
  // ---- hammer, lever, trigger
  B.add('hammer', 'steel', wears('case', side([[-126.5, -18], [-127, 0], [-130, 8], [-136, 12], [-145, 13.4], [-154, 16.4], [-162, 21], [-168, 25.6], [-171, 24.6], [-168, 18.5], [-160, 11], [-153, 5], [-148, -1], [-146, -10], [-146, -26], [-139, -34], [-129, -32]], 9.6, { bevel: 0.8, wear: 0.8 })));
  const ringOf = [[-146, -47.6], [-180, -50.6], [-203, -52.8], [-214, -58], [-218.5, -68], [-213.5, -79.5], [-192, -82.5], [-168, -78], [-149, -67]], bow = [[-87, -49.5], [-135, -50.5], [-136, -60], [-128, -66], [-113, -68], [-101, -64], [-92, -56]];
  B.add('lever', 'steel', wears('case', side([[-36, -39], [-32, -44], [-38, -49], [-78, -50], [-87, -56.5], [-97, -69], [-112, -74.2], [-130, -72], [-140, -66], [-147, -74], [-165, -84.5], [-191, -89.4], [-212, -88], [-228, -80], [-240, -82], [-241, -78.6], [-227, -72], [-222, -57], [-208, -50.2], [-180, -48.8], [-140, -45.6], [-80, -43.6]], 11.6, { holes: [bow, ringOf], bevel: 1.6, wear: 0.7, crease: 40 })));
  B.add('trigger', 'steel', side([[-109, -42], [-117, -42], [-118, -50], [-116, -58], [-111.5, -64.5], [-109, -64], [-112, -57], [-112.5, -50]], 6, { bevel: 0.7, wear: 0.6 }));
  return B;
}
function limbRing(z, w) { const g = turned([[[9.4, z - w, 0.5], [12.2, z - w, 0.5]], [[12.2, z - w, 0.25], [12.2, z + w, 0.25]], [[12.2, z + w, 0.5], [9.4, z + w, 0.5]]], 14); g.translate(0, TUBE, 0); return g; }
function knob() { return turned([[[2.6, 0], [2.6, 3], [5.4, 3.4], [5.8, 7.5], [5, 9], [0, 9.4]]], 10).rotateX(-Math.PI / 2); }

// ---------------------------------------------------------------------------------------------------------- the clips
const { TIP } = K0, { hold, push, open } = TIP;
const LOAD = { gp: [0.030, 0.040, -0.02], yaw: 15, pitch: 12, roll: 66 };
const lay = (s, w) => { s.gp = add3(s.gp, mix([0, 0, 0], LOAD.gp, w)); s.yaw += LOAD.yaw * w; s.pitch += LOAD.pitch * w; s.roll += LOAD.roll * w; };
const BELT = { eye: [-0.10, -0.25, -0.16], q: [18, 12, -40], pose: hold }; // where rounds come from: under the picture, at the right hip
const clear = { f: [[14, 34, 16, 4], [30, 60, 34, 1], [36, 62, 34, -3], [40, 60, 30, -6]], t: [-4, 16, -30, 8, 14] };
const clips = {
  idle: breathe(2.6),
  // The heaviest kick of all: the butt drives back, the long barrel climbs slowly and falls slowly; no lever yet.
  fire: { len: 0.45, moments: { shot: 0 }, fn(s, t) {
    s.squeeze = K(t, [[0, 1], [0.08, 1], [0.16, 0, 'smooth']]); s.part.trigger = s.squeeze; s.part.hammer = 0;
    const k = K(t, [[0, 0], [0.042, 1, 'snap'], [0.09, 0.97], [0.34, -0.05, 'smooth'], [0.45, 0, 'smooth']]), back = K(t, [[0, 0], [0.036, 1, 'snap'], [0.1, 0.82], [0.32, -0.06, 'smooth'], [0.45, 0, 'smooth']]);
    s.pitch = 11.5 * k + 0.9 * ring(t, 0.06, 10, 14); s.yaw = -2.6 * k; s.roll = -5 * k; s.gp = [0.004 * k, 0.014 * k, -0.074 * back]; s.elbR = [0, 0.012 * k, -0.04 * k]; s.elbL = [0, -0.03 * bump(t, 0.017, 0.08, 0.34), -0.04 * k];
  } },
  dry: { len: 0.4, moments: { click: 0, down: 0.2, shut: 0.3 }, fn(s, t) {
    s.squeeze = K(t, [[0, 1], [0.06, 1], [0.11, 0, 'smooth']]); s.part.trigger = s.squeeze; const look = K(t, [[0.08, 0], [0.18, 1, 'smooth'], [0.25, 1], [0.38, 0, 'smooth']]);
    s.pitch = K(t, [[0, 0], [0.02, -1.6, 'snap'], [0.08, 0, 'smooth']]) + 3.5 * look; s.roll = -14 * look; s.yaw = -4 * look; s.gp = [0.01 * look, 0.018 * look, -0.01 * look];
    const v = K(t, [[0.09, 0], [0.2, 0.42, 'smooth'], [0.24, 0.42], [0.3, 0, 'in2']]); s.part.lever = v; s.part.block = v * 0.8; s.part.hammer = K(t, [[0, 0], [0.11, 0], [0.2, 1, 'smooth']]); s.R = [[0.08, 'wrist'], [0.1, 'lever'], [0.3, 'lever'], [0.33, 'wrist']]; s.pitch -= 2 * bump(t, 0.292, 0.31, 0.4);
  } },
  // It is long and heavy: the barrel swings up out of the low left, goes past, and comes back to rest; the thumb cocks it.
  draw: { len: 0.6, moments: { cocked: 0.42 }, fn(s, t) {
    s.gp = K(t, [[0, [-0.02, -0.12, -0.06]], [0.07, [-0.012, -0.04, -0.055], 'out'], [0.27, [0.004, 0.016, -0.012], 'smooth'], [0.42, [0, -0.004, 0.004], 'smooth'], [0.58, [0, 0, 0], 'smooth']]);
    s.pitch = K(t, [[0, -36], [0.07, -24, 'out'], [0.28, 5.5, 'smooth'], [0.44, -1.6, 'smooth'], [0.6, 0, 'smooth']]); s.roll = K(t, [[0, 28], [0.28, 5, 'smooth'], [0.5, 0, 'smooth']]); s.yaw = K(t, [[0, 24], [0.28, -2, 'smooth'], [0.5, 0, 'smooth']]);
    const h = K(t, [[0.3, 0], [0.42, 1, 'in2']]); s.part.hammer = h; s.R = [[0.24, 'wrist'], [0.31, { g: 'wrist', to: [thumbUp, 1] }, 'smooth'], [0.42, { g: 'wrist', to: [thumbBack, 1] }, 'in2'], [0.53, 'wrist', 'smooth']];
    s.elbR = K(t, [[0, [-0.03, -0.08, 0]], [0.25, [0, 0, 0], 'smooth']]); s.elbL = K(t, [[0, [0, -0.08, 0]], [0.25, [0, 0, 0], 'smooth']]);
  } },
  // Lever down (0.20): the block drops, the empty case jumps out (0.25). A round from the belt, its nose let in from the side,
  // the thumb drives it home (0.75). Lever up (1.05) and the block closes behind it.
  reload: { len: 1.5, moments: { lever: 0.2, out: 0.25, in: 0.75, home: 1.05, cocked: 1.32 }, fn(s, t) {
    const v = K(t, [[0.06, 0], [0.2, 1, 'smooth'], [0.93, 1], [1.05, 0, 'in2']]); s.part.lever = v; s.part.block = K(t, [[0.08, 0], [0.19, 1, 'in2'], [0.94, 1], [1.045, 0, 'in2']]); s.part.hammer = K(t, [[0.08, 0], [0.18, 0.22, 'smooth'], [1.21, 0.22], [1.32, 1, 'in2']]);
    lay(s, K(t, [[0.1, 0], [0.34, 1.04, 'smooth'], [0.42, 1, 'smooth'], [0.94, 1], [1.08, 0.66, 'in2'], [1.34, -0.03, 'smooth'], [1.5, 0, 'smooth']]));
    const down = bump(t, 0.17, 0.205, 0.34), seat = bump(t, 0.68, 0.75, 0.9), clack = bump(t, 1.035, 1.06, 1.22), w = K(t, [[0.03, 0], [0.18, 1, 'smooth'], [0.32, 0, 'smooth']]);
    s.pitch += 4 * w - 3 * down - 2.2 * seat + 3.6 * clack + K(t, [[0.88, 0], [0.96, -3, 'smooth'], [1.06, 1.6, 'in2'], [1.24, 0, 'smooth'], [1.33, 1.5, 'smooth'], [1.48, 0, 'smooth']]); s.roll += -10 * w - 2.6 * clack + ring(t, 1.05, 9, 13); s.yaw += 1.8 * seat; s.gp = add3(s.gp, [0, -0.006 * down - 0.004 * seat + 0.005 * clack, 0.010 * seat]);
    const near = (x) => ({ g: 'near', ...x });
    s.R = [[0.03, 'wrist'], [0.06, 'lever'], [0.2, 'lever'], [0.27, { g: 'lever', off: [-34, -4, -20], pose: clear }, 'smooth'], [0.39, { ...BELT, pose: open }, 'smooth', [-0.02, 0, -0.02]], [0.44, BELT], [0.6, near({ off: [-7, 3, -24], pose: hold }), 'smooth', [-0.01, 0.01, -0.02]], [0.67, near({ pose: hold }), 'smooth'], [0.75, { g: 'home', pose: push }, 'in2'], [0.79, { g: 'home', pose: push }], [0.86, { g: 'lever', off: [-34, 10, -24], pose: clear }, 'smooth'], [0.93, 'lever', 'smooth'], [1.05, 'lever'], [1.1, 'wrist'], [1.13, 'wrist'], [1.21, { g: 'wrist', to: [thumbUp, 1] }, 'smooth'], [1.32, { g: 'wrist', to: [thumbBack, 1] }, 'in2'], [1.43, 'wrist', 'smooth']];
    s.show.round = t > 0.43 && t < 0.75; s.round = { at: K(t, [[0.67, 0], [0.75, TIP.far, 'in2']]) };
    s.show.seated = t < 0.23 || (t >= 0.75 && t < 1.046); s.slide = t < 0.3 ? -26 * K(t, [[0.17, 0], [0.24, 1, 'in2']]) : -14 * K(t, [[0.75, 1], [0.8, 0, 'out']]);
    s.fly.case = { t: t - 0.23, v: [-0.9, 1.2, 0.05], spin: 15, axis: [1, 0.25, 0.4], life: 0.62 };
    s.elbL = [0, -0.018 * down - 0.012 * seat, 0];
  } },
};
const thumbUp = { f: [[-6, 20, 22, -3], [58, 87, 48, 1], [57, 85, 47, -3], [56, 83, 46, -6]], t: [-14, 14, -30, 16, 22] }, thumbBack = { f: thumbUp.f, t: [4, 8, -40, 34, 34] };
for (const k of ['idle']) { const c = clips[k], fn = c.fn; c.fn = (s, t) => { fn(s, t); s.part.hammer = 1; }; }

export default {
  id: 'longrifle', name: 'the buffalo rifle', hold: [0, -31, -186], build, rest: { at: [0.146, -0.192, -0.345], turn: [0.045, 0.10, 0.03] },
  aim: { at: [0, -0.073, -0.03], turn: [0, 0, 0] }, scope: { picture: 'scope.png', glass: 0.86 }, // the telescope to the eye
  marks: { muzzle: ['gun', [0, 0, LONG]], breech: ['gun', [-4, 4, -88]] }, start: { R: 'wrist', L: 'fore' }, elbow: { R: [-0.15, -0.23, -0.30] },
  grips: {
    wrist: { side: 'R', trigger: true, k: [-38, -48, -179], fingers: [0.16, -0.5, 0.85], back: [-0.98, 0.08, 0.2], pose: { f: [[30, 50, 25, 4], [50, 60, 40, 0], [50, 60, 40, 0], [50, 60, 40, 0]], t: [10, 5, -40, 10, 20] }, solve: { skip: ['lever', 'trigger', 'hammer'], from: [-6, 6, 6], trig: [0, -56, -110], thumb: { at: [9, -8, -178], up: [0.35, 0.93, 0] } } },
    lever: { side: 'R', like: 'wrist', on: 'lever' },
    near: { side: 'R', pinch: { head: [-34, 1, -102], way: [0.42, 0, 0.91], spin: 92, by: TIP }, pose: hold }, home: { side: 'R', pinch: { head: [-5, 0, -56], way: [0.06, 0, 1], spin: 92, by: TIP }, pose: hold },
    fore: { side: 'L', k: [12, -47, 122], fingers: [-0.72, 0.05, 0.62], back: [0.12, -1, 0], pose: { f: [[40, 50, 30, 0], [40, 50, 30, 0], [40, 50, 30, 0], [40, 50, 30, 0]], t: [0, 10, -30, 10, 20] }, solve: { from: [-8, 4, 4], thumb: { at: [19, -7, 150], up: [0.97, 0.2, 0] } } },
  },
  move: { lever: (n, v) => { n.lever.rotation.x = -1.02 * v; }, block: (n, v) => { n.block.position.y = -0.036 * v; }, hammer: (n, v) => { n.hammer.rotation.x = -0.8 * v; }, trigger: (n, v) => { n.trigger.rotation.x = 0.2 * v; } },
  clips,
  props: (B) => ({ round: inFingers(B.loose('round', 'brass', ...big(false)), 'R', 5, 'round', TIP), case: { node: B.loose('case', 'brass', ...big(true)), fly: 'breech' }, seated: { node: B.loose('seated', 'brass', ...big(false)), on: 'gun', move(n, v, s) { n.position.set(0, 0, (FACE - 1.8 + (s.slide ?? 0)) * 0.001); } } }),
};
