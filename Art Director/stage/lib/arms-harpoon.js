// The harpoon gun: a short bronze barrel wide enough for a broom, an iron lock with one big hammer, a line on a drum at
// its side, and the iron standing a foot and a half out of the mouth. Every iron has its own powder in a brass cup at its
// tail, so one move loads it: down the barrel from the front. The end of the line hangs on a ring beside the mouth; with mouse 2 it goes
// along with the iron. The game knows it as `harpoon`.   Virgil, AD, 2026-12-28.
import * as THREE from 'three';
import * as K0 from './arms-kit.js';
import { cord } from './arms-lasso.js';
import { isLow } from './gun.js';
const { Sheet, PAINT, WOODS, bench, limb, side, extrude, turned, block, wears, K, add3, bump, ring, breathe, mix, noise, V, MM, TAU } = K0;

const L = 270, SEAT = 15, OUT = 0.250; // the barrel; where the iron's tail stands in it, mm; how far out of it the iron stands as it comes to the mouth, m
const HAM = [0, -12, -44], TRIG = [0, -31, -58], REEL = [39, -24, 198], EYE = [27, -4, 254];
// the plate let into the lock on both sides: its outline (z, y), and how wide the lock is where it lies
const PLATE = [[-3, 7], [-28, 7.2], [-51, 6], [-68, 2.6], [-80, -4.5], [-86.5, -13.5], [-80, -21.5], [-68, -26], [-38, -25.6], [-3, -23.4]], WIDTH = [[-94, 16], [-66, 19], [-34, 21.4], [3, 22]];
const GREEN = '#4c6158', INK = '#2a2a26', TAR = { base: '#4a3d2f', dark: '#2a221b', light: '#5f503c', worn: '#7d6a4e' };

let kept = null;
function sheet() {
  if (kept) return kept; const S = kept = new Sheet(1869, { bronze: '#6b5c40', bronzeWorn: '#a08d63', green: GREEN, rope: '#8d7447' });
  // old bronze: dark, brown and green where the river has been at it, bright only on the rings
  const bronze = (g, R, b) => { g.fillStyle = '#665740'; g.fillRect(b.z0, b.y0, b.w, b.h); for (let i = 0; i < 90; i++) { g.fillStyle = ['#54472f', '#7a6848', '#5b5038', '#70603f'][i % 4]; g.globalAlpha = 0.45; PAINT.blob(g, R.range(b.z0, b.z1), R.range(b.y0, b.y1), R.range(1.5, 5), 0.6, 10, 2.6); } g.globalAlpha = 1; };
  S.region('barrel', [0, 272], [-26, 26], [0, 0, 1000, 184], (g, R, b) => {
    bronze(g, R, b);
    for (const [z, w] of [[18, 7], [40, 9], [116, 5], [136, 6], [236, 12], [262, 8]]) for (let i = 0; i < 14; i++) { g.fillStyle = i % 3 ? GREEN : '#5f7468'; g.globalAlpha = 0.62; PAINT.blob(g, z + R.range(-w, w), R.range(-26, 26), R.range(1, 3.4), 0.7, 9, 0.9); } g.globalAlpha = 1;
    // cut into it: a band of waves, and a pike that swims towards the mouth
    g.strokeStyle = INK; g.lineWidth = 0.9; for (const y of [-7, 9]) { g.beginPath(); for (let z = 143; z <= 226; z += 1) { const k = (z % 11) / 11, Y = y + 3.4 * Math.sin(k * Math.PI) - 1.4 * k; if (z === 143) g.moveTo(z, Y); else g.lineTo(z, Y); } g.stroke(); }
    const fish = (z, y, s) => { g.save(); g.translate(z, y); g.scale(s, s); g.fillStyle = '#3a372c'; g.beginPath(); g.moveTo(34, 0.4); g.quadraticCurveTo(20, 5.4, 0, 4.4); g.quadraticCurveTo(-14, 3.6, -22, 1); g.lineTo(-33, 6.4); g.lineTo(-29, 0); g.lineTo(-33, -6.4); g.lineTo(-22, -1); g.quadraticCurveTo(-12, -4.6, 2, -4.4); g.quadraticCurveTo(20, -4, 34, 0.4); g.fill(); g.beginPath(); g.moveTo(-12, 3.8); g.lineTo(-20, 9); g.lineTo(-20, 2); g.fill(); g.beginPath(); g.moveTo(-9, -4); g.lineTo(-17, -8.4); g.lineTo(-17, -2); g.fill(); g.fillStyle = '#a08d63'; g.beginPath(); g.arc(23, 1.6, 0.9, 0, 7); g.fill(); g.strokeStyle = '#8b7852'; g.lineWidth = 0.6; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(12 - i * 5, 0.2, 3, -1, 1); g.stroke(); } g.restore(); };
    fish(79, 4, 1.02);
    g.fillStyle = '#a08d63'; for (const [z, w] of [[23, 1.6], [33, 1.4], [121, 1.2], [130, 1.2], [266, 4]]) { g.globalAlpha = 0.85; g.fillRect(z, -26, w, 52); } g.globalAlpha = 0.6; g.fillStyle = '#2c2820'; for (const z of [20.4, 35.4, 119, 132.4, 230]) g.fillRect(z, -26, 1.2, 52); g.globalAlpha = 1;
    g.fillStyle = 'rgba(24,20,20,0.4)'; for (let i = 0; i < 10; i++) PAINT.blob(g, 270 - R.range(0, 26), R.range(-24, 24), R.range(2, 6), 0.6, 9, 1.8); // powder
  });
  S.region('lock', [-98, 12], [-42, 30], [0, 190, 560, 300], (g, R, b) => { // iron hardened in the fire, so its greys run blue and brown; rust in the corners; the bronze plate in it, with a heron that fishes
    PAINT.cased(g, R, b, { colors: ['#43525b', '#56646b', '#665d4e', '#544d47'], size: 27, step: 0.5 });
    g.globalAlpha = 0.55; for (let i = 0; i < 26; i++) { g.fillStyle = i % 2 ? '#6b4836' : '#5a4034'; const e = R() < 0.6; PAINT.blob(g, e ? R.range(-96, 10) : R.range(0, 8), e ? (R() < 0.5 ? -32 : 14) + R.range(-4, 4) : R.range(-34, 24), R.range(0.8, 2.6), 0.8, 8, 1.4); } g.globalAlpha = 1;
    const outline = () => { g.beginPath(); PLATE.forEach(([z, y], i) => (i ? g.lineTo(z, y) : g.moveTo(z, y))); g.closePath(); }; g.strokeStyle = '#39424a'; g.lineWidth = 1.8; g.lineJoin = 'round'; outline(); g.stroke();
    g.save(); outline(); g.clip(); g.fillStyle = '#726143'; g.fillRect(b.z0, b.y0, b.w, b.h); for (let i = 0; i < 70; i++) { g.fillStyle = ['#62533a', '#83714d', '#6c5c3c', '#7a6847'][i % 4]; g.globalAlpha = 0.5; PAINT.blob(g, R.range(-90, 0), R.range(-28, 9), R.range(1.2, 4), 0.6, 10, 2); }
    g.globalAlpha = 0.6; for (let i = 0; i < 22; i++) { g.fillStyle = i % 3 ? GREEN : '#5f7468'; const [z, y] = PLATE[i % PLATE.length]; PAINT.blob(g, z + R.range(-5, 5), y + R.range(-2, 2), R.range(0.8, 2.4), 0.7, 9, 1.2); } g.globalAlpha = 1; g.strokeStyle = '#b5a072'; g.lineWidth = 2.6; outline(); g.stroke(); g.restore();
    // the bird stands bright on a dark ground, or it is only scratches from where he looks
    const LIT = '#cdb780'; g.save(); g.beginPath(); [[-15, 3.6], [-49, 2.6], [-65, -0.6], [-74, -6.6], [-77.4, -12.8], [-73, -18.4], [-64, -22], [-15, -20.6]].forEach(([z, y], i) => (i ? g.lineTo(z, y) : g.moveTo(z, y))); g.closePath(); g.fillStyle = '#2f2b24'; g.fill(); g.strokeStyle = '#a08d63'; g.lineWidth = 1; g.stroke(); g.clip();
    g.strokeStyle = g.fillStyle = LIT; g.lineJoin = g.lineCap = 'round'; const line = (...p) => { g.beginPath(); p.forEach(([z, y], i) => (i ? g.lineTo(z, y) : g.moveTo(z, y))); g.stroke(); }, shape = (...p) => { g.beginPath(); g.moveTo(...p[0]); for (let i = 1; i < p.length; i += 2) g.quadraticCurveTo(...p[i], ...p[(i + 1) % p.length]); g.fill(); };
    g.lineWidth = 1.5; g.beginPath(); for (let i = 0; i <= 66; i++) { const [z, y] = [-80 + i, -18.4 + 1.5 * Math.abs(Math.sin(i * 0.24))]; if (i) g.lineTo(z, y); else g.moveTo(z, y); } g.stroke(); // the river
    g.lineWidth = 1.5; line([-50, -9], [-48.4, -13], [-49.6, -18]); line([-45, -9], [-43, -13], [-44.4, -18]); // his legs
    shape([-68, -12.4], [-57, -11.4], [-49, -9.4], [-40, -7.6], [-36, -3.4], [-37, 0.4], [-42, 0.4], [-54, -0.6], [-68, -12.4]); // his back and his tail
    g.lineWidth = 3; g.beginPath(); g.moveTo(-38.4, -3); g.bezierCurveTo(-29, -4, -37, 1.4, -31.4, 0.4); g.stroke(); shape([-33.4, 1.8], [-30, 3], [-27, 1.2], [-22, -0.6], [-16.4, -2.4], [-23, -2], [-28, -1.6], [-31, -1.4], [-33.4, 1.8]); // neck, head and bill
    g.strokeStyle = '#2f2b24'; g.lineWidth = 0.9; line([-62, -10.4], [-52, -5.2], [-44, -3.4]); g.strokeStyle = '#94815a'; g.fillStyle = '#94815a'; g.lineWidth = 1.2; for (const [z, y, q] of [[-70, -5, 1.4], [-64, -2.4, 1.8], [-20, -8.4, -1]]) { line([z, -18], [z + q, y]); g.beginPath(); g.ellipse(z + q, y, 1.5, 3, 0, 0, 7); g.fill(); } g.restore(); // reeds
    for (const [z, y, r] of [[-8.6, -18, 3], [-8.6, 1.6, 3], [-81, -12.6, 2.6]]) { g.fillStyle = '#22262a'; g.beginPath(); g.arc(z, y, r + 0.8, 0, 7); g.fill(); g.fillStyle = '#7f898b'; g.beginPath(); g.arc(z, y, r, 0, 7); g.fill(); g.strokeStyle = '#23272b'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(z - r * 0.7, y - r * 0.5); g.lineTo(z + r * 0.7, y + r * 0.5); g.stroke(); }
  });
  S.region('stock', [-440, -78], [-150, 0], [0, 500, 620, 260], (g, R, b) => { PAINT.wood(g, R, b, WOODS.dark, { line: (z) => (z > -84 ? -19 : -19 - (-84 - z) * 0.27), n: 80 }); g.fillStyle = 'rgba(16,10,12,0.4)'; for (const [z, w] of [[-122, 9], [-142, 9], [-160, 8]]) { g.beginPath(); g.ellipse(z, -30 + (z + 122) * 0.28, w, 24, 0.5, 0, 7); g.fill(); } });
  S.region('fore', [36, 160], [-44, -2], [570, 190, 440, 145], (g, R, b) => { PAINT.wood(g, R, b, WOODS.dark, { line: () => -22, n: 30 }); for (const [z0, z1] of [[44, 58], [132, 146]]) { g.save(); g.beginPath(); g.rect(z0, -46, z1 - z0, 50); g.clip(); PAINT.wrap(g, R, { z0, z1, y0: -44, y1: -2, w: z1 - z0, h: 42 }, TAR, { width: 3.6 }); g.restore(); g.fillStyle = 'rgba(14,10,10,0.6)'; g.fillRect(z0 - 1.4, -46, 1.6, 50); g.fillRect(z1 - 0.2, -46, 1.6, 50); } });
  S.region('wound', [0, 1], [-12, 12], [570, 345, 440, 140], (g, R) => { // the line on the drum, unrolled: six turns side by side, twisted strands
    g.fillStyle = '#5e4c30'; g.fillRect(0, -12, 1, 24); for (let k = 0; k < 6; k++) { const y = -12 + k * 4; g.fillStyle = k % 4 === 1 ? '#8c7750' : '#a08a5e'; g.fillRect(0, y + 0.5, 1, 3.1); g.fillStyle = '#b9a375'; g.fillRect(0, y + 2.3, 1, 0.8); g.strokeStyle = '#6f5a38'; g.lineWidth = 0.009; for (let i = 0; i < 40; i++) { g.beginPath(); g.moveTo(i / 40, y + 0.5); g.lineTo(i / 40 + 0.016, y + 3.6); g.stroke(); } }
  }, false);
  S.region('rope', [0, 24], [0, 1], [630, 500, 160, 160], (g) => { g.fillStyle = '#a08a5e'; g.fillRect(0, 0, 24, 1); for (let i = -4; i < 8; i++) { const z = i * 8, band = (a, w, k) => { g.fillStyle = k; g.beginPath(); g.moveTo(z + a, 0); g.lineTo(z + a + w, 0); g.lineTo(z + a + w + 16, 1); g.lineTo(z + a + 16, 1); g.fill(); }; band(0, 2.2, '#66512f'); band(4.4, 1.7, '#bfa878'); } }, false);
  S.region('cheek', [-42, 42], [-42, 42], [630, 665, 165, 165], (g, R, b) => { bronze(g, R, b); g.strokeStyle = '#a08d63'; g.lineWidth = 2.2; g.beginPath(); g.arc(0, 0, 38.6, 0, 7); g.stroke(); g.strokeStyle = '#3a3326'; g.lineWidth = 1.2; g.beginPath(); g.arc(0, 0, 34.6, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, 9, 0, 7); g.stroke(); g.fillStyle = GREEN; g.globalAlpha = 0.6; for (let i = 0; i < 16; i++) { const a = R() * 7, r = R.range(8, 34); PAINT.blob(g, Math.cos(a) * r, Math.sin(a) * r, R.range(1, 3), 0.7, 8); } g.globalAlpha = 1; }, false);
  S.region('case', [-92, 210], [-76, 50], [800, 500, 220, 330], (g, R, b) => { g.fillStyle = '#3d4143'; g.fillRect(b.z0, b.y0, b.w, b.h); for (let i = 0; i < 120; i++) { g.fillStyle = ['#34383b', '#4a4d4d', '#54443a', '#41464a'][i % 4]; g.globalAlpha = 0.5; PAINT.blob(g, R.range(b.z0, b.z1), R.range(b.y0, b.y1), R.range(1, 4), 0.6, 9); } g.globalAlpha = 1;
    PAINT.cased(g, R, { z0: 4, z1: 109, y0: -44, y1: 26, w: 105, h: 70 }, { colors: ['#43525b', '#56646b', '#665d4e', '#544d47'], size: 27, step: 0.5 }); g.globalAlpha = 0.5; for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#6b4836' : '#5a4034'; PAINT.blob(g, R.range(8, 104), R() < 0.5 ? R.range(-40, -28) : R.range(10, 22), R.range(0.8, 2.4), 0.8, 8, 1.4); } g.globalAlpha = 1; // the lock's own iron
    // the hammer: scales cut into its flank, and bare metal where the thumb and the blow have rubbed it
    g.fillStyle = '#565f62'; g.fillRect(-78, -16, 68, 64); g.strokeStyle = '#2c3134'; g.lineWidth = 0.9; for (let r = 0; r < 9; r++) for (let i = 0; i < 6; i++) { const z = -56 + i * 4.4 + (r % 2) * 2.2, y = -6 + r * 3.5; g.beginPath(); g.arc(z, y, 2.3, Math.PI, 0); g.stroke(); }
    g.fillStyle = '#8f999a'; g.beginPath(); g.moveTo(-78, 32); g.quadraticCurveTo(-60, 33, -50, 41); g.lineTo(-48, 50); g.lineTo(-80, 50); g.fill(); g.beginPath(); g.moveTo(-10, 15); g.quadraticCurveTo(-21, 24, -21, 38); g.lineTo(-10, 38); g.fill(); g.strokeStyle = '#4c5659'; g.lineWidth = 0.8; for (let z = -76; z < -58; z += 2.6) { g.beginPath(); g.moveTo(z, 36); g.lineTo(z + 3, 47); g.stroke(); } });
  S.region('pole', [30, 256], [-12, 12], [0, 770, 620, 70], (g, R, b) => { PAINT.wood(g, R, b, WOODS.honey, { n: 22 }); g.save(); g.beginPath(); g.rect(196, -14, 40, 28); g.clip(); PAINT.wrap(g, R, { z0: 196, z1: 236, y0: -12, y1: 12, w: 40, h: 24 }, TAR, { width: 4 }); g.restore(); g.fillStyle = 'rgba(16,10,8,0.6)'; g.fillRect(194.5, -12, 1.6, 24); g.fillRect(235.6, -12, 1.6, 24); });
  S.region('iron', [238, 626], [-40, 40], [0, 845, 1000, 120], (g, R, b) => { // forged: hammer marks, brown in the hollows, whetted along the edges of the head
    g.fillStyle = '#5c6467'; g.fillRect(b.z0, b.y0, b.w, b.h); for (let i = 0; i < 150; i++) { g.fillStyle = ['#50575b', '#6c7577', '#62554a', '#586064'][i % 4]; g.globalAlpha = 0.55; PAINT.blob(g, R.range(b.z0, b.z1), R.range(b.y0, b.y1), R.range(1, 3.4), 0.6, 9, 1.6); } g.globalAlpha = 1;
    g.strokeStyle = '#c3ccce'; g.lineWidth = 9; g.beginPath(); g.moveTo(538, 40); g.lineTo(625, 0); g.lineTo(538, -40); g.stroke(); g.strokeStyle = '#2f3437'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(556, 21); g.lineTo(606, 0); g.lineTo(556, -21); g.stroke();
  });
  return S;
}

/** The iron about its tail, pointing along +z: the cup with its powder, the pole, the rod with the ring for the line, the barbed head. 620 long. */
export function ironParts(sides = 8) {
  const at = (r, z) => [r, z], flat = (g) => { g.userData.lay = (x, y, z) => [z, x]; return wears('iron', g); };
  const head = extrude([[0, 624], [13, 588], [38, 542], [39, 533], [30, 537], [11, 559], [7, 526], [-7, 526], [-11, 559], [-30, 537], [-39, 533], [-38, 542], [-13, 588]], 11, { bevel: 3.2, crease: 30 }).rotateX(Math.PI / 2);
  return { brass: isLow() ? [] : [wears('#bronzeWorn', turned([[[0, 0], [12.4, 0]], [[12.4, 0], [12.4, 3]], [[11.4, 3], [11.4, 34]], [[11.4, 34], [10.2, 34]]], sides))],
    walnut: isLow() ? [] : [wears('pole', turned([[at(10.2, 34), at(10.2, 246)]], sides))],
    steel: [wears('iron', turned([[[11.8, 240], [11.8, 256], [8, 282], [7, 304]], [[7, 304], [6.6, 530]]], sides)), flat(head), ...(isLow() ? [] : [wears('iron', new THREE.TorusGeometry(7.5, 1.9, 4, 8).rotateY(Math.PI / 2).translate(0, -11.5, 292))])] };
}

function build() {
  const B = bench(sheet()), low = isLow(), if3 = (a, b) => (low ? b : a); /* low: as it lies about to be found (found.js), without what is too small to see there */ B.node('hammer', HAM); B.node('trigger', TRIG); B.node('drum', REEL); B.node('slide', [0, 0, SEAT]); B.node('hook', EYE);
  // ---- the barrel: rings where a founder would leave them, a lip at the mouth
  if (low) B.add('gun', 'brass', wears('barrel', turned([[[21, 0], [24.8, 20], [24.8, 35]], [[21.4, 36], [18.4, 200], [21, 250], [23.8, 270]]], 16)), wears('#dark', turned([[[23.8, 270], [0, 262]]], 16)));
  else B.add('gun', 'brass', wears('barrel', turned([[[20.5, 0], [22.6, 18]], [[24.8, 20], [24.8, 35]], [[22, 36], [20.4, 80], [19.6, 118]], [[21.6, 119], [21.6, 132]], [[19.3, 133], [18.4, 200], [18.6, 228], [21, 250], [23.6, 262], [23.8, 270]]], 15)), wears('barrel', turned([[[24.8, 35], [22, 36]], [[22.6, 18.5], [24.8, 20]], [[21.6, 132], [19.3, 133]], [[19.6, 118], [21.6, 119]]], 15)), wears('#bronzeWorn', turned([[[23.8, 270], [22.4, 272], [14.4, 272]]], 15)), wears('#dark', turned([[[14.4, 272], [13.4, 190]], [[13.4, 190], [0, 190]]], 10)));
  // ---- the lock, the lug the hammer strikes, the trigger in a bow wide enough for a wet glove
  const lock = wears('lock', limb([[3, -5, 26, 22, 4.2], [-34, -8, 24.5, 21.4, 4.2], [-66, -13, 21, 19, 3.6], [-94, -22, 17, 16, 3]], { sides: 16 })); if (!low) { wears('case', lock).userData.lay = (x, y, z) => [z + 102, y]; } // its iron has a place of its own on the sheet: the bird is the plate's
  B.add('gun', 'steel', lock, ...if3([wears('case', block([-7, 14, -16], [7, 27.5, 1]))], []));
  if (!low) for (const s of [1, -1]) { const g = side(PLATE, 3, { bevel: 0.9, crease: 30 }), p = g.attributes.position, w = (z) => { let i = 0; while (i < WIDTH.length - 2 && z > WIDTH[i + 1][0]) i++; const [a, b] = [WIDTH[i], WIDTH[i + 1]]; return a[1] + ((b[1] - a[1]) * (z - a[0])) / (b[0] - a[0]); }; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + s * (w(p.getZ(i)) - 0.2)); g.userData.lay = (x, y, z) => [-44.5 + (z + 44.5) * 0.955, -9.5 + (y + 9.5) * 0.93]; B.add('gun', 'brass', wears('lock', g)); }
  B.add('gun', 'brass', wears('#bronze', side([[-34, -32], [-92, -36], [-126, -41.5], [-126, -43.6], [-97, -40.5], [-100, -57], [-88, -72], [-66, -77], [-46, -71], [-36, -56]], 12, { holes: [if3([[-42, -39], [-91, -43], [-93, -55], [-84, -66], [-66, -70.5], [-50, -66], [-42.5, -54]], [[-42, -39], [-91, -43], [-84, -66], [-50, -66]])], bevel: 1.6, wear: 0.6, crease: 40 })));
  B.add('hammer', 'steel', wears('case', side(if3([[-55, -14], [-55, 2], [-52, 15], [-53, 24], [-61, 33], [-74, 40], [-76, 44.5], [-63, 46], [-50, 43], [-40, 36], [-28, 35], [-17, 31], [-13, 23], [-15.5, 17], [-26, 18.5], [-35, 14], [-34, 0], [-34, -14]], [[-53, 2], [-53, 24], [-76, 43], [-50, 43], [-17, 31], [-15.5, 17], [-34, 14], [-34, 2]]), 12.5, { bevel: 1.6, wear: 0.75, crease: 44 })));
  if (!low) B.add('trigger', 'steel', side([[-55, -31], [-63, -31], [-63.5, -42], [-61, -53], [-55, -63], [-52.4, -62], [-56, -52], [-57, -42]], 7, { bevel: 0.8, wear: 0.6 }));
  // ---- wood
  B.add('gun', 'walnut', wears('stock', limb([[-84, -20, 18, 15.4, 2.8], [-108, -25, 18.4, 15.2, 2.5], [-145, -33, 19, 15.8, 2.3], [-178, -41, 21.5, 16.6, 2.3], [-214, -50, 28, 18.4, 2.5], [-280, -64, 41, 21, 2.7], [-420, -87, 58, 21, 2.8]], { sides: 12 })), wears('fore', limb([[40, -20, 15, 19.5, 3], [50, -23, 17.5, 21, 2.8], [120, -23, 16.6, 20, 2.7], [146, -20, 13, 17, 2.5], [155, -17, 8, 12, 2.3]], { sides: 12 })));
  B.add('gun', 'brass', wears('#bronze', limb([[-420, -87, 58.6, 21.6, 2.8], [-430, -88.5, 58, 20.6, 2.8]], { sides: 12 })));
  // ---- the drum: the line between two cheeks, the near one pierced, on an iron fork; its crank
  const X = REEL[0], round = (r, n, c = [0, 0], t = 0) => Array.from({ length: n }, (_, i) => [c[0] + Math.cos((i / n) * TAU + t) * r, c[1] + Math.sin((i / n) * TAU + t) * r]);
  const plate = (g) => { g.userData.lay = (x, y, z) => [z - REEL[2], y - REEL[1]]; return wears('cheek', g); }, wheel = (g) => g.rotateY(Math.PI / 2).translate(...REEL);
  const wound = wheel(turned([[[31, -11.6], [34, -5], [34.2, 4], [31.6, 11.6]]], 18)); wound.userData.lay = (x, y, z, a) => [a * 3 % 1.0001, x - X]; wears('wound', wound);
  B.add('drum', 'walnut', wound);
  B.add('drum', 'brass', plate(side(round(41, if3(18, 10)), 3, { holes: if3([0, 1, 2, 3, 4], []).map((i) => round(7.6, 6, [Math.cos((i / 5) * TAU + 0.3) * 23, Math.sin((i / 5) * TAU + 0.3) * 23]).reverse()), bevel: 0, crease: 40 }).translate(X + 13, REEL[1], REEL[2])), plate(side(round(41, if3(14, 10)), 3, { bevel: 0 }).translate(X - 13, REEL[1], REEL[2])));
  if (!low) B.add('drum', 'steel', wears('case', side([[-6, -5], [30, -4], [34, 0], [30, 4], [-6, 5]], 4, { bevel: 0.8, wear: 0.6 }).translate(X + 23, REEL[1], REEL[2])), wheel(turned([[[5, -30], [5, 25.4]], [[5, 25.4], [0, 26]]], 8)));
  if (!low) B.add('drum', 'walnut', wears('stock', turned([[[3.6, 0], [6.4, 5], [6.8, 14], [4.6, 21]], [[4.6, 21], [0, 22]]], 9).rotateY(Math.PI / 2).translate(X + 25, REEL[1], REEL[2] + 28)));
  // an iron strap round the barrel, a foot out from it to the near side with the pin the drum turns on, a brace to the hub
  if (low) return B;
  B.add('gun', 'steel', wears('case', turned([[[20.6, 186], [21.8, 187]], [[21.8, 187], [21.8, 209]], [[21.8, 209], [20, 210]]], 16)), wears('case', side([[184, -4], [212, -4], [206, -34], [190, -34]], 3.6, { bevel: 0.8, wear: 0.5, x: X - 18.4 })), wears('case', block([12, -17, 190], [X - 17, -9, 206])));
  // ---- the line to its ring under the mouth, and its end that hangs there on a snap
  const [ex, ey, ez] = EYE;
  B.add('gun', 'brass', wears('#bronzeWorn', new THREE.TorusGeometry(7.4, 2.1, 5, 9).translate(...EYE)), wears('#bronze', block([15, -8, 250], [22, 0, 258])));
  B.add('gun', 'walnut', cord([[X - 1, REEL[1] + 34, REEL[2] + 4], [X - 4, 5, 226], EYE, [ex, ey - 0.6, ez + 6]], 2.4));
  B.add('hook', 'walnut', cord([[ex, ey - 0.6, ez + 5], [ex + 1, ey - 4, ez + 11], [ex + 1.6, ey - 13, ez + 13], [ex + 1, ey - 22, ez + 11]], 2.4)); B.add('hook', 'brass', wears('#bronzeWorn', new THREE.TorusGeometry(7, 1.9, 4, 8, 5.2).rotateY(Math.PI / 2).rotateX(0.4).translate(ex + 1, ey - 30, ez + 10)), wears('#bronze', turned([[[2.6, 0], [3.4, 4], [2.4, 9]]], 7).rotateX(Math.PI / 2).translate(ex + 1, ey - 15.5, ez + 11.4)));
  return B;
}

// ---------------------------------------------------------------------------------------------------------- the clips
const FIST = { f: [[40, 62, 40, 5], [46, 70, 44, 1], [48, 72, 46, -3], [48, 70, 44, -6]], t: [24, 16, -92, 24, 26] };
const OPEN = { f: [[14, 26, 16, 6], [16, 30, 18, 1], [20, 32, 20, -3], [24, 34, 20, -7]], t: [2, 20, -40, 8, 12] };
const thumbUp = { f: [[-6, 20, 20, -4], [58, 87, 48, 1], [57, 85, 47, -3], [56, 83, 46, -6]], t: [-14, 14, -30, 16, 22] }, thumbBack = { f: thumbUp.f, t: [4, 8, -40, 34, 34] };
/** The gun laid across him, the mouth up and to his left: so an iron goes in from the front. */
export const LOAD = { gp: [-0.040, -0.030, -0.035], yaw: 45, pitch: 24, roll: -10 };
export const BELT = { eye: [0.27, -0.30, 0.02], q: [30, -30, 20] }; // where the left hand takes an iron: low, at his left side
export const PULL = { gp: [0.006, 0.010, 0.062], yaw: -1, pitch: -3.5, roll: 3 };

const at = (s, P, w) => { s.gp = add3(s.gp, mix([0, 0, 0], P.gp, w)); s.yaw += P.yaw * w; s.pitch += P.pitch * w; s.roll += P.roll * w; };
const spin = (s, turns) => { s.part.drum = turns * TAU; };
/** hot: how hard it comes back; the hammer is down, the iron is gone. */
const kick = (s, t, len) => {
  const k = K(t, [[0, 0], [0.024, 0.1], [0.062, 1, 'smooth'], [0.1, 0.95], [0.33, -0.07, 'smooth'], [len, 0, 'smooth']]), back = K(t, [[0, 0], [0.036, 1, 'snap'], [0.11, 0.8], [0.32, -0.08, 'smooth'], [len, 0, 'smooth']]);
  s.squeeze = K(t, [[0, 1], [0.08, 1], [0.15, 0, 'smooth']]); s.part.trigger = s.squeeze; s.part.hammer = 0;
  s.pitch += 13.5 * k + 1.1 * ring(t, 0.05, 10, 14); s.roll += -5 * k; s.yaw += -2.4 * k; s.gp = add3(s.gp, [-0.004 * k, 0.017 * k, -0.082 * back]);
  s.elbR = [0, 0.016 * bump(t, 0.017, 0.07, 0.34), -0.04 * k]; s.elbL = [0, -0.03 * bump(t, 0.017, 0.07, 0.32), -0.03 * k]; s.loose = 0.6 * bump(t, 0, 0.045, 0.22);
  s.part.hook = [40 * ring(t, 0.01, 3.4, 5), 22 * ring(t, 0.03, 2.6, 5)];
};
const hold = (loaded) => { const c = breathe(2.6, 1.1); return { ...c, fn(s, t) { c.fn(s, t); s.show.iron = loaded; s.part.hammer = loaded ? 1 : 0; const a = (t / 2.6) * TAU; s.part.hook = [5 * Math.sin(a - 0.8), 4 * Math.sin(a * 2)]; } }; };

const clips = {
  idle: hold(true), idle0: hold(false),
  fire: { len: 0.5, moments: { shot: 0 }, fn(s, t) { s.show.iron = false; kick(s, t, 0.5); } },
  // The same, but the line goes along: the drum roars, and as the iron bites the gun is drawn after it.
  alt: { len: 0.5, moments: { gone: 0, taut: 0.4 }, fn(s, t) { s.show.iron = false; kick(s, t, 0.5); s.part.bare = 1; spin(s, K(t, [[0, 0], [0.08, 1.1, 'in2'], [0.42, 7.4, 'lin'], [0.5, 8, 'out']])); const w = K(t, [[0.2, 0], [0.42, 1, 'smooth']]); at(s, PULL, w); const buzz = K(t, [[0.02, 0], [0.08, 1], [0.36, 1], [0.46, 0]]); s.gp = add3(s.gp, [0.0012 * buzz * Math.sin(t * 210), 0.0014 * buzz * Math.sin(t * 173), 0]); s.part.hook = [0, 0]; } },
  pull: { len: 0.6, loop: true, fn(s, t) { const a = (t / 0.6) * TAU; s.show.iron = false; s.part.hammer = 0; s.part.bare = 1; at(s, PULL, 1); s.gp = add3(s.gp, [0.0022 * Math.sin(a * 2), 0.0026 * Math.sin(a * 3 + 0.6), 0.005 * Math.sin(a)]); s.pitch += 0.8 * Math.sin(a * 2 + 1); s.roll += 1.1 * Math.sin(a + 0.3); spin(s, -4 * (t / 0.6)); s.elbR = [0, 0.004 * Math.sin(a), 0]; s.elbL = [0, 0.005 * Math.sin(a + 1), 0]; } },
  home: { len: 0.32, moments: { caught: 0.06 }, fn(s, t) { s.show.iron = false; s.part.hammer = 0; s.part.bare = t < 0.06 ? 1 : 0; at(s, PULL, K(t, [[0, 1], [0.24, -0.08, 'smooth'], [0.32, 0, 'smooth']])); s.pitch += 3 * bump(t, 0.05, 0.08, 0.26); s.part.hook = [60 * ring(t, 0.06, 4.2, 8), 24 * ring(t, 0.06, 3, 8)]; spin(s, K(t, [[0, -1.4], [0.1, 0, 'out']])); } },
  dry: { len: 0.4, moments: { click: 0 }, fn(s, t) { s.show.iron = false; s.part.hammer = 0; s.squeeze = K(t, [[0, 1], [0.08, 1], [0.14, 0, 'smooth']]); s.part.trigger = s.squeeze; const look = K(t, [[0.09, 0], [0.19, 1, 'back'], [0.28, 0.92], [0.4, 0, 'smooth']]); s.pitch = K(t, [[0, 0], [0.025, -2, 'snap'], [0.09, 0, 'smooth']]) + 6 * look; s.roll = 12 * look; s.yaw = 9 * look; s.gp = [0.008 * look, 0.012 * look, -0.012 * look]; } },
  draw: { len: 0.4, moments: { cocked: 0.27 }, fn(s, t) {
    s.show.iron = true; s.gp = K(t, [[0, [-0.03, -0.13, -0.07]], [0.06, [-0.018, -0.045, -0.055], 'out'], [0.2, [0.004, 0.014, -0.012], 'smooth'], [0.31, [0, -0.004, 0.005], 'smooth'], [0.4, [0, 0, 0], 'smooth']]);
    s.pitch = K(t, [[0, -30], [0.06, -20, 'out'], [0.21, 7, 'smooth'], [0.32, -1.8, 'smooth'], [0.4, 0, 'smooth']]); s.roll = K(t, [[0, 30], [0.21, 5, 'smooth'], [0.35, 0, 'smooth']]); s.yaw = K(t, [[0, 30], [0.21, -3, 'smooth'], [0.35, 0, 'smooth']]);
    s.part.hammer = K(t, [[0.14, 0], [0.27, 1, 'in2']]); s.R = [[0.12, 'wrist'], [0.17, { g: 'wrist', to: [thumbUp, 1] }, 'smooth'], [0.27, { g: 'wrist', to: [thumbBack, 1] }, 'in2'], [0.36, 'wrist', 'smooth']]; s.part.hook = [40 * ring(t, 0.02, 3.4, 5), 20 * ring(t, 0.05, 2.6, 6)];
    s.elbR = K(t, [[0, [-0.03, -0.08, 0]], [0.2, [0, 0, 0], 'smooth']]); s.elbL = K(t, [[0, [0, -0.08, 0]], [0.2, [0, 0, 0], 'smooth']]);
  } },
  // By Hank, SD's sound: the iron lifted 0.06, at the mouth 0.35, down the barrel to 0.80, driven home at 1.02, the hammer back at 1.44.
  reload: { len: 1.5, moments: { belt: 0.14, open: 0.35, in: 0.93, home: 1.02, shut: 1.02, cocked: 1.44 }, fn(s, t) {
    at(s, LOAD, K(t, [[0.02, 0], [0.24, 1.06, 'smooth'], [0.34, 1, 'smooth'], [1.06, 1], [1.34, -0.03, 'smooth'], [1.46, 0, 'smooth']]));
    const slide = K(t, [[0.35, 1], [0.46, 0.80, 'smooth'], [0.62, 0.36, 'lin'], [0.80, 0.13, 'out'], [0.90, 0.16, 'smooth'], [1.02, 0, 'in2']]), bite = bump(t, 0.33, 0.37, 0.48), slam = bump(t, 1.0, 1.035, 1.2), click = bump(t, 1.42, 1.45, 1.5);
    s.part.slide = slide; s.part.hammer = K(t, [[1.30, 0], [1.44, 1, 'in2']]);
    s.pitch += -3 * bite + 5.5 * slam + 1.8 * bump(t, 1.24, 1.34, 1.46, 'smooth') - 1.6 * click + 1.0 * Math.sin(t * 34) * K(t, [[0.38, 0], [0.46, 1], [0.72, 1], [0.8, 0]]) * 0.5; s.yaw += 2.5 * bite - 7 * slam; s.roll += -3 * slam + 1.4 * ring(t, 1.03, 8, 12); s.gp = add3(s.gp, [-0.004 * bite - 0.016 * slam, -0.010 * bump(t, 0.80, 0.90, 1.02, 'smooth'), 0.004 * slam]);
    s.part.hook = [34 * ring(t, 0.05, 2.4, 3) + 40 * ring(t, 1.03, 3.4, 5), 26 * ring(t, 0.1, 2, 3)];
    const shaft = { g: 'shaft' }; s.L = [[0.0, 'fore'], [0.045, { g: 'fore', off: [14, -14, 0], pose: OPEN }, 'smooth'], [0.14, { ...BELT, pose: FIST }, 'smooth', [0.03, -0.02, -0.02]], [0.17, { ...BELT, pose: FIST }], [0.335, shaft, 'smooth', [0.05, 0.05, 0.03]], [1.06, shaft], [1.12, { g: 'shaft', off: [16, 34, 10], pose: OPEN }, 'smooth'], [1.32, 'fore', 'smooth', [0.03, -0.03, 0.0]]];
    s.R = [[1.18, 'wrist'], [1.27, { g: 'wrist', to: [thumbUp, 1] }, 'smooth'], [1.44, { g: 'wrist', to: [thumbBack, 1] }, 'in2'], [1.5, 'wrist', 'smooth']];
    s.show.iron = t > 0.12; s.held = t < 0.335;
    s.elbR = [0, 0.02 * slam, 0];
  } },
};

const ironOf = (B) => { const P = ironParts(), g = B.loose('iron', 'steel', ...P.steel); for (const m of ['brass', 'walnut']) if (P[m].length) g.add(K0.piece(B.sheet, `iron-${m}`, B.mats[m], P[m])); return g; };
const IN = new THREE.Matrix4(), IW = new THREE.Matrix4();
export default {
  id: 'harpoon', name: 'the harpoon gun', made: '2026-12-28', hold: [0, -31, -140], build, rest: { at: [0.165, -0.200, -0.36], turn: [0.03, 0.20, 0.02] },
  marks: { muzzle: ['gun', [0, 0, L + 4]], line: ['gun', EYE], tip: ['slide', [0, 0, SEAT + 620]] }, start: { R: 'wrist', L: 'fore' }, elbow: { R: [-0.15, -0.23, -0.30] }, holds: { 1: 'idle', 0: 'idle0' },
  move: {
    hammer: (n, v) => { n.hammer.rotation.x = -0.72 * v; }, trigger: (n, v) => { n.trigger.rotation.x = 0.2 * v; }, drum: (n, v) => { n.drum.rotation.x = v % TAU; },
    slide: (n, v) => { n.slide.position.z = SEAT * MM + OUT * v; }, bare: (n, v) => { n.hook.scale.setScalar(v ? 0.001 : 1); }, hook: (n, v) => { const [a, b] = v || [0, 0]; n.hook.rotation.set(-a * K0.DEG, 0, b * K0.DEG); },
  },
  also: (B) => { const g = ironOf(B); g.position.z = SEAT * MM; B.gun.add(g); },
  props: (B) => { const g = ironOf(B); return { iron: { node: g, on: 'gun', move(n, v, s) { // in the barrel, or in the left hand as it comes from the belt: the same iron
    const { nodesByName: N, hands, grips } = (() => { let r = n; while (r.parent) r = r.parent; return r.userData.rig ?? {}; })();
    if (!s.held || !hands) { n.position.set(0, 0, SEAT * MM + OUT * (s.part.slide ?? 0)); n.quaternion.identity(); return; }
    IW.copy(N.gun.matrixWorld).invert().multiply(hands.L.matrixWorld).multiply(IN.copy(grips.shaft.local).invert()); IW.decompose(n.position, n.quaternion, new THREE.Vector3()); } } }; },
  grips: {
    wrist: { side: 'R', trigger: true, k: [-38, -49, -142], fingers: [0.16, -0.5, 0.85], back: [-0.98, 0.08, 0.2], pose: { f: [[-6, 20, 22, -3], [58, 87, 48, 1], [57, 85, 47, -3], [56, 83, 46, -6]], t: [-3, 4, -36, 38, 41] } }, // as the coach gun's
    fore: { side: 'L', k: [12, -52, 92], fingers: [-0.72, 0.05, 0.62], back: [0.12, -1, 0], pose: { f: [[-2, 11, 18, 4], [6, 58, 67, 1], [19, 78, 42, -3], [24, 65, 36, -6]], t: [21, -22, -81, 4, -16] }, solve: { from: [-8, 4, 4], thumb: { at: [22, -14, 122], up: [0.97, 0.2, 0] } } },
    shaft: { side: 'L', on: 'slide', k: [3, 32, 340], fingers: [-0.775, 0.447, 0.447], back: [0.5, 0.866, 0], pose: FIST, solve: { skip: ['gun', 'drum', 'hook'], give: 1, from: [10, 14, 10], lim: [80, 100, 66], thumb: { at: [6, -8, 308], up: [0.3, -0.9, 0], nat: [22, 10, -90, 20, 22] } } },
  },
  clips,
};
