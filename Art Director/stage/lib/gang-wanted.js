// The wanted man: number 2, "The portrait" (Robin's pick, 2026-12-24), on the bones the whole gang shares. A sculpted,
// painted face, smooth cloth, one picture for all of him. Three of him to begin with, so not every wanted poster
// shows the same man: WANTED below.   Virgil, AD, 2026-12-24.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { Body, Picture, V, Frame, DEG, TAU, MM, sleeve, limb, ring, skin, hand, hat, boot, lock, leaf, strap, plate, cut, box, pipe, table, steps, smooth, lerp, clamp, TRIGGER_HAND } from './outlaw-kit.js';
import { BIND as J, carry } from './gang-rig.js';
import { thin } from './gang-parts.js';
import { MEN, SKIN, headSkin, headPicture, ear } from './outlaw-head.js';

const CLOTHES = { shirt: '#a2998a', vest: '#444958', vestBack: '#54493f', trousers: '#5d5346', belt: '#5b3520', beltEdge: '#3a2116', brass: '#a8843f', boot: '#38261c', sole: '#1d1412', hat: '#6a5a48', band: '#2c211b', red: '#69262a', redDark: '#571f25', redLight: '#712c30', hair: '#362a26', hairLight: '#483a32', chain: '#b8923f' };

/** Three of the same cut, for a game that wants more of them (the six of the levels: gang-bosses.js). */
export const WANTED = [
  { name: 'moustache', who: MEN.portrait, tone: SKIN.portrait, C: {}, hat: {} },
  { name: 'grey', who: { ...MEN.lean, squint: 0.62 }, tone: { ...SKIN.lean, hair: '#7b766c' }, C: { shirt: '#77858f', vest: '#33303a', vestBack: '#443b3a', trousers: '#454148', hat: '#38323a', band: '#7a6440', hair: '#7b766c', hairLight: '#98938a', boot: '#2a2024' }, hat: { reach: 2.06, curl: 0.4, high: 0.94 } },
  { name: 'ginger', who: { ...MEN.portrait, wide: 1.0, bent: -2, jaw: 1.08, chin: 1.1 }, tone: { ...SKIN.portrait, hair: '#5e3520', stubble: '#7a5a48' }, C: { shirt: '#9a7f56', vest: '#4a2e33', vestBack: '#4e4238', trousers: '#54564f', hat: '#8a785c', band: '#5a2a26', hair: '#643821', hairLight: '#7c4a2c', red: '#2f4552', redDark: '#263a46', redLight: '#38505e' }, hat: { reach: 1.62, curl: 1.4, high: 1.16 }, beard: true },
];
let C = CLOTHES;
const COAT = [[0.18, 0.300, 0.250, 0.305, 2.2, -0.02], [0.30, 0.285, 0.235, 0.290, 2.2, -0.02], [0.55, 0.245, 0.200, 0.240, 2.3, -0.01], [0.80, 0.208, 0.160, 0.185, 2.5, -0.004], [0.98, 0.182, 0.134, 0.138, 2.6, 0], [1.08, 0.178, 0.134, 0.128, 2.6, 0], [1.2, 0.190, 0.144, 0.134, 2.7, 0], [1.32, 0.202, 0.148, 0.144, 2.7, -0.004], [1.40, 0.186, 0.130, 0.138, 2.5, -0.008], [1.46, 0.140, 0.100, 0.114, 2.3, -0.012], [1.505, 0.090, 0.078, 0.090, 2, -0.014]];
/** A body made wider, most at the belt: k = [side, front, back]. */
const wide = (rows, [s, f, b]) => rows.map(([y, x, zf, zb, n, z]) => { const w = smooth(y, 1.46, 1.2); return [y, x * lerp(1, s, w), zf * lerp(1, f, w), zb * lerp(1, b, w), n, z]; });

/** Joins what he is made of: the picture's place for the skin and for the cloth, his own colours, the bones. */
class Sewn {
  constructor() { this.list = []; this.tag = 'body'; }
  add(paint, g, color = '#ffffff', m = null, fine = false) {
    g = g.index ? g.toNonIndexed() : g.clone();
    if (m) { const M = m instanceof Frame ? m.matrix() : m; g.applyMatrix4(M); if (M.determinant() < 0) for (const k of Object.keys(g.attributes)) { const a = g.attributes[k], s = a.itemSize; for (let i = 0; i < a.count; i += 3) for (let c = 0; c < s; c++) { const t = a.array[i * s + c]; a.array[i * s + c] = a.array[(i + 1) * s + c]; a.array[(i + 1) * s + c] = t; } } }
    if (!g.attributes.normal) g.computeVertexNormals();
    const pos = g.attributes.position, nor = g.attributes.normal, n = pos.count, col = new Float32Array(n * 4), si = new Uint8Array(n * 4), sw = new Float32Array(n * 4), uv = new Float32Array(n * 2), k = new THREE.Color(), p = V(), f = V();
    for (let i = 0; i < n; i++) {
      if (typeof color === 'function') { if (i % 3 === 0) { p.set(0, 0, 0); f.set(0, 0, 0); for (let j = 0; j < 3; j++) { p.x += pos.getX(i + j) / 3; p.y += pos.getY(i + j) / 3; p.z += pos.getZ(i + j) / 3; f.x += nor.getX(i + j); f.y += nor.getY(i + j); f.z += nor.getZ(i + j); } k.set(color(p, f.normalize(), i / 3)); } } else if (!i) k.set(color);
      col.set([k.r, k.g, k.b, paint === 'skin' ? 1 : paint === 'glow' ? 0.25 : 0], i * 4); const u = g.attributes.uv?.getX(i) ?? 0, v = g.attributes.uv?.getY(i) ?? 0; uv.set(this.plain || (u === 0 && v === 0) ? [0.004, 0.004] : paint === 'skin' ? [0.627 + 0.371 * u, 0.252 + 0.746 * v] : [0.625 * u, v], i * 2);
      carry(this.tag, V(pos.getX(i), pos.getY(i), pos.getZ(i))).forEach(([b, w], j) => { si[i * 4 + j] = b; sw[i * 4 + j] = w; });
    }
    for (const a of Object.keys(g.attributes)) if (!['position', 'normal'].includes(a)) g.deleteAttribute(a);
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(col, 4)); g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); g.clearGroups(); g.morphAttributes = {}; this.list.push(g); return this;
  }
}
const GRIP_HAND = { f: [[52, 62, 30, 1], [55, 64, 32, 0], [58, 66, 34, -1], [62, 68, 36, -2]], t: [34, 4, -30, 18, 22] }; // round the fore end of a long gun
const LOOSE_HAND = { f: [[22, 38, 20, 3], [30, 46, 25, 1], [38, 52, 29, -1], [47, 57, 32, -4]], t: [18, 6, -12, 16, 20] };

/** A wanted man: { name, near, far, canvas }. man.wear(X) puts on what he wears over it; bulk and slim his girth; vest, sleeves, scarf: false leaves one out (vest 'shirt': a shirt all round); hat: { reach, curl, high } or { opts, bowler, top, cap }, mini: { k, at, nod, tilt } a hat far too small; who.clown: a painted face; shoe: see boot(). */
export function cutWanted(man = WANTED[0]) {
  C = { ...CLOTHES, ...man.C };
  const pile = new Sewn(), who = man.who, tone = man.tone, pic = new Picture(1024);
  // ---- the picture of what he wears
  const dusk = 'rgba(24,18,34,', sun = 'rgba(255,240,214,', dust = 'rgba(190,158,108,';
  const uv = {
    vest: pic.part([0.02, 0.52, 0.62, 1], (g, w, h) => { // from the buttons round the back to the buttonholes; the lining's cloth behind
      const a = (deg) => (w * deg) / 360, Y = (y) => (h * (y - 0.985)) / (1.475 - 0.985);
      g.fillStyle = C.vest; g.fillRect(0, 0, w, h); g.fillStyle = C.vestBack; g.fillRect(a(98), 0, a(164), h);
      g.strokeStyle = 'rgba(120,126,140,0.32)'; g.lineWidth = 1.6; for (let d = 6; d < 98; d += 6.5) for (const k of [d, 360 - d]) { g.beginPath(); g.moveTo(a(k), 0); g.lineTo(a(k + (k < 180 ? 5 : -5)), h); g.stroke(); } // a fine stripe
      for (const s of [1, -1]) { const X = (d) => (s > 0 ? a(d) : w - a(d));
        g.fillStyle = dusk + '0.5)'; g.fillRect(Math.min(X(98), X(99.5)), 0, a(1.5), h); // the side seam
        g.fillStyle = '#23242c'; g.fillRect(Math.min(X(28), X(66)), Y(1.085), a(38), 9); g.fillRect(Math.min(X(34), X(62)), Y(1.27), a(28), 8); // the welts of the pockets
        g.fillStyle = 'rgba(140,146,160,0.55)'; g.fillRect(Math.min(X(28), X(66)), Y(1.085) + 9, a(38), 2.4); g.fillRect(Math.min(X(34), X(62)), Y(1.27) + 8, a(28), 2.4);
        g.strokeStyle = 'rgba(150,154,168,0.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(X(4), 0); g.lineTo(X(4), Y(1.27)); g.lineTo(X(36), h); g.stroke(); // the stitched edge
        for (const [d0, y0, d1, y1, W] of [[10, 1.03, 60, 1.075, 9], [8, 1.10, 52, 1.17, 8], [90, 1.03, 58, 1.12, 8], [96, 1.2, 66, 1.30, 9], [12, 1.19, 44, 1.27, 6]]) leaf(g, X(d0), Y(y0), X(d1), Y(y1), W, dusk + '0.42)', s * 8);
        for (const [d0, y0, d1, y1, W] of [[12, 1.05, 56, 1.095, 5], [10, 1.125, 50, 1.19, 4]]) leaf(g, X(d0), Y(y0), X(d1), Y(y1), W, 'rgba(150,154,170,0.35)', s * 8); }
      for (const [d, y0, y1] of [[150, 1.02, 1.3], [180, 1.0, 1.4], [212, 1.02, 1.28]]) leaf(g, a(d), Y(y0), a(d + 6), Y(y1), 12, dusk + '0.4)', 6);
      g.fillStyle = C.brass; g.fillRect(a(172), Y(1.085), a(16), 12); // the strap at the back and its buckle
      leaf(g, 0, 2, w, 2, 26, dust + '0.35)');
    }),
    shirt: pic.part([0.64, 0.72, 0.98, 1], (g, w, h) => {
      g.fillStyle = C.shirt; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(96,84,80,0.7)'; g.fillRect(w * 0.45, 0, 3, h); g.fillRect(w * 0.55, 0, 3, h);
      for (const y of [0.3, 0.52, 0.74]) { g.fillStyle = '#6d6152'; g.beginPath(); g.arc(w * 0.5, h * y, 6, 0, TAU); g.fill(); }
      for (const [x0, y0, x1, y1] of [[0.4, 0.2, 0.1, 0.9], [0.32, 0.1, 0.02, 0.6], [0.6, 0.2, 0.9, 0.9], [0.68, 0.1, 0.98, 0.6]]) leaf(g, w * x0, h * y0, w * x1, h * y1, 11, 'rgba(70,64,84,0.42)', 6);
    }),
    arm: pic.part([0.64, 0.44, 0.98, 0.70], (g, w, h) => { // a rolled sleeve: from the shoulder (bottom) to the elbow; the folds run round it
      g.fillStyle = C.shirt; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 15; i++) { const y = h * (0.05 + 0.062 * i), x = ((i * 97) % 100) / 100; leaf(g, w * (x - 0.3), y, w * (x + 0.35), y + h * 0.11 * (i % 2 ? 1 : -1), 7 + (i % 3) * 3, 'rgba(70,64,84,0.45)', 7); leaf(g, w * (x - 0.25), y + 9, w * (x + 0.3), y + 9 + h * 0.11 * (i % 2 ? 1 : -1), 4, 'rgba(255,246,224,0.35)', 7); }
      g.fillStyle = '#2a2c35'; g.fillRect(0, h * 0.62, w, h * 0.055); g.fillStyle = 'rgba(180,150,90,0.8)'; g.fillRect(w * 0.1, h * 0.62, w * 0.05, h * 0.055); // the garter
    }),
    leg: pic.part([0.02, 0.02, 0.62, 0.50], (g, w, h) => { // a trouser leg: x round it (0 and 1 the front), y from the hip (bottom) to the boot
      g.fillStyle = C.trousers; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 16; i++) { const x = ((i + 0.5) / 16) * w; g.fillStyle = 'rgba(38,32,36,0.5)'; g.fillRect(x, 0, 3.2, h); g.fillStyle = 'rgba(150,136,112,0.35)'; g.fillRect(x + 6, 0, 1.6, h); }
      const f = (x0, y0, x1, y1, W, b = 0) => { for (const k of [-1, 0, 1]) { leaf(g, w * (x0 + k), h * y0, w * (x1 + k), h * y1, W, dusk + '0.3)', b); leaf(g, w * (x0 + k), h * y0 + W * 0.9, w * (x1 + k), h * y1 + W * 0.9, W * 0.45, 'rgba(176,158,130,0.45)', b); } };
      for (const [x0, y0, x1, y1, W, b] of [[-0.2, 0.03, 0.12, 0.12, 11, 8], [0.22, 0.02, -0.05, 0.16, 10, -8], [-0.22, 0.46, 0.02, 0.50, 10, 8], [0.24, 0.47, -0.02, 0.53, 10, -8], [0.3, 0.42, 0.7, 0.47, 12, 8], [0.32, 0.55, 0.68, 0.52, 12, -8], [-0.2, 0.86, 0.14, 0.89, 10, 6], [0.2, 0.92, -0.16, 0.95, 10, 6], [0.3, 0.88, 0.7, 0.93, 11, -6], [0.36, 0.1, 0.62, 0.2, 9, 5]]) f(x0, y0, x1, y1, W, b);
      g.fillStyle = 'rgba(178,150,108,0.5)'; g.beginPath(); g.moveTo(0, h); for (let i = 0; i <= 24; i++) g.lineTo((i / 24) * w, h * (0.84 - 0.05 * Math.sin(i * 1.7) - (i % 2) * 0.03)); g.lineTo(w, h); g.fill(); // the dust of the street
      g.fillStyle = 'rgba(178,150,108,0.4)'; for (const x of [0, w]) { g.beginPath(); g.ellipse(x, h * 0.49, w * 0.08, h * 0.05, 0, 0, TAU); g.fill(); } // and of kneeling
    }),
    hat: pic.part([0.64, 0.02, 0.98, 0.42], (g, w, h) => { // x round it, y from under the brim to the top
      g.fillStyle = C.hat; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(30,22,34,0.35)'; g.fillRect(0, 0, w, h * 0.27);
      for (const [x, y, r] of [[0.1, 0.45, 26], [0.36, 0.5, 18], [0.62, 0.42, 30], [0.86, 0.5, 22]]) { g.fillStyle = 'rgba(196,168,124,0.3)'; g.beginPath(); g.ellipse(w * x, h * y, r * 1.6, r * 0.55, 0.1, 0, TAU); g.fill(); }
      g.fillStyle = 'rgba(58,40,36,0.55)'; g.beginPath(); g.moveTo(0, h * 0.71); for (let i = 0; i <= 18; i++) g.lineTo((i / 18) * w, h * (0.775 + 0.012 * Math.sin(i * 2.3) + (i % 3 === 0 ? 0.012 : 0))); g.lineTo(w, h * 0.71); g.fill(); // sweat above the band
    }),
  };

  // ---- the body under it all
  const K0 = man.bulk ?? man.slim ?? [1, 1, 1], B = new Body(J, wide([[0.77, 0.040, 0.020, 0.060, 2, 0], [0.81, 0.10, 0.052, 0.105, 2.2, 0], [0.86, 0.160, 0.092, 0.128, 2.3, 0], [0.90, 0.172, 0.112, 0.135, 2.4, -0.004], [1.0, 0.158, 0.110, 0.108, 2.4, 0], [1.08, 0.152, 0.112, 0.098, 2.4, 0], [1.2, 0.166, 0.124, 0.108, 2.4, 0], [1.31, 0.180, 0.128, 0.122, 2.5, -0.004], [1.39, 0.172, 0.114, 0.120, 2.4, -0.008], [1.45, 0.132, 0.084, 0.098, 2.2, -0.012], [1.50, 0.078, 0.062, 0.074, 2, -0.014]], K0)), arm = man.arms ?? 1, fat = (rows) => (arm === 1 ? rows : rows.map(([t, a, b, c, d, n]) => [t, a * arm, b * arm, c * arm, d * arm, n]));
  pile.tag = 'body'; // the shirt: its front in the opening of the waistcoat, its shoulders and its band
  pile.add('cloth', B.cloth(steps(-78, 78, 8), [1.16, 1.24, 1.32, 1.40, 1.46, 1.505], { uv: uv.shirt, lift: 0.002 }));
  if (man.vest === 'shirt') pile.add('cloth', B.cloth(steps(78, 282, 18), [0.945, 0.985, 1.08, 1.16, 1.24, 1.32, 1.40, 1.46, 1.505], { lift: (a, y) => 0.004 + 0.016 * smooth(y, 1.08, 0.985) + 0.004 * Math.sin(a * DEG * 6 + y * 24) }), C.shirt);
  if (man.vest === 'shirt') pile.add('cloth', B.cloth(steps(-78, 78, 8), [0.98, 1.06, 1.17], { lift: 0.002 }), C.shirt);
  if (man.vest !== false && man.vest !== 'shirt') {
  pile.tag = 'body'; // the waistcoat: buttoned to the breastbone, open above it, cut round the arms, its points over the belt
  const open = (y) => (y < 1.255 ? -2.5 : -2.5 + 48 * smooth(y, 1.25, 1.47)), ys = [0.985, 1.03, 1.085, 1.15, 1.21, 1.255, 1.31, 1.37, 1.42, 1.462, 1.478];
  const around = [0, 0.045, 0.1, 0.165, 0.235, 0.31, 0.4, 0.5, 0.6, 0.69, 0.765, 0.835, 0.9, 0.955, 1];
  pile.add('cloth', B.cloth((y) => around.map((t) => lerp(open(y), 360 - open(y) + (y < 1.255 ? 6 : 0) * 0, t)), ys, { uv: uv.vest, along: ys.map((y) => (y - 0.985) / (1.475 - 0.985)), lift: (a, y, i, j) => 0.011 + (y < 1.0 ? 0.004 : 0) + 0.0035 * Math.sin(a * DEG * 5 + y * 26) * smooth(y, 0.98, 1.05) * (1 - smooth(y, 1.3, 1.42)) + (j === 14 && y < 1.3 ? 0.004 : 0), bend: (a, y, i) => (i === 0 ? y - 0.045 * Math.exp(-(((Math.min(a, 360 - a) - 16) / 13) ** 2)) + 0.012 : y) }));
  for (const y of [1.03, 1.09, 1.15, 1.21, 1.252]) { const f = Frame.ways(B.at(0, y, 0.016), B.out(0, y), V(0, 1, 0)); pile.add('cloth', cut(pipe(0.0062, 0.0074, 0.005, 6).rotateX(Math.PI / 2)), C.brass, f); }
  // the watch chain: from the buttonhole down to the pocket on his left
  { const pts = steps(0, 1, 9).map((t) => { const a = lerp(2, 46, t), y = lerp(1.15, 1.10, t) - 0.034 * Math.sin(Math.PI * t); return [B.at(a, y, 0.018), B.out(a, y)]; }); pile.add('cloth', strap(pts, 0.0052, 0.004), C.chain); }
  }

  // ---- the arms: a rolled sleeve, its roll, the bare forearm, the hand
  const fore = [[0.8, 0.040, 0.040, 0.041, 0.041, 2], [1.0, 0.043, 0.040, 0.044, 0.044, 2.1], [1.18, 0.043, 0.041, 0.046, 0.046, 2.1], [1.45, 0.036, 0.036, 0.041, 0.041, 2.1], [1.75, 0.025, 0.026, 0.032, 0.032, 2.2], [1.93, 0.021, 0.022, 0.030, 0.029, 2.3], [2.03, 0.020, 0.021, 0.029, 0.029, 2.3]];
  for (const [L, H, left] of [[J.armR, J.handR, false], [J.armL, J.handL, true]]) {
    pile.tag = left ? 'armL' : 'armR'; if (man.sleeves !== false) {
    const up = [[-0.85, 0.050, 0.050, 0.052, 0.052, 2], [-0.4, 0.062, 0.060, 0.062, 0.062, 2.1], [0.0, 0.066, 0.060, 0.063, 0.063, 2.1], [0.25, 0.064, 0.058, 0.061, 0.061, 2.1], [0.5, 0.057, 0.054, 0.055, 0.055, 2.1], [0.78, 0.055, 0.054, 0.054, 0.054, 2.1], [0.9, 0.057, 0.054, 0.056, 0.056, 2.1]];
    pile.add('cloth', sleeve(L, fat(up), 12, { s: [-0.85, -0.45, -0.1, 0.15, 0.36, 0.56, 0.74, 0.9], uv: uv.arm, soft: 0.16, fold: (a, s) => (s > 0.1 ? 0.0042 * Math.sin(s * 34 + 1.8 * Math.sin(a + (left ? 1 : 0))) : 0) }));
    const roll = [[0.82, 0.052, 0.050, 0.052, 0.052, 2], [0.83, 0.064, 0.060, 0.062, 0.062, 2], [0.92, 0.066, 0.061, 0.064, 0.064, 2], [1.0, 0.062, 0.057, 0.060, 0.060, 2], [1.01, 0.046, 0.044, 0.046, 0.046, 2]];
    pile.add('cloth', sleeve(L, fat(roll), 12, { soft: 0.16, crease: 40, fold: (a, s) => 0.0018 * Math.sin(a * 3 + s * 12) }), '#c0b598');
    pile.add('skin', sleeve(L, fat(fore), 12, { s: [0.86, 1.0, 1.15, 1.32, 1.55, 1.78, 1.93, 2.03], soft: 0.16 }), tone.base); }
    const { g, m } = hand(H, left ? (man.grips ? GRIP_HAND : LOOSE_HAND) : TRIGGER_HAND, { left, elbow: L.b, which: left ? 'cut' : 'full', size: man.arms ? 1.1 : 1 }); pile.tag = left ? 'handL' : 'handR'; pile.add(man.gloves ? 'cloth' : 'skin', g, man.gloves ?? tone.base, m);
  }

  pile.tag = 'body'; // ---- the trousers
  pile.add('cloth', B.cloth(steps(-180, 180, 14), [0.77, 0.81, 0.85, 0.92, 1.03], { uv: [uv.leg[0], uv.leg[1], uv.leg[2], lerp(uv.leg[1], uv.leg[3], 0.12)], lift: 0.003 }));
  const legRows = [[-0.06, 0.082, 0.098, 0.078, 0.072, 2.2], [0.16, 0.088, 0.092, 0.086, 0.076, 2.2], [0.5, 0.078, 0.078, 0.076, 0.072, 2.1], [0.9, 0.062, 0.062, 0.062, 0.060, 2.1], [1.04, 0.063, 0.058, 0.060, 0.058, 2.1], [1.3, 0.056, 0.066, 0.060, 0.058, 2.1], [1.7, 0.052, 0.057, 0.054, 0.054, 2.1], [1.93, 0.062, 0.058, 0.057, 0.057, 2.1], [2.02, 0.066, 0.058, 0.058, 0.058, 2.1]].map(([t, ...z]) => (man.boots && t > man.boots ? [t, ...z.slice(0, 4).map((x) => x * 0.72), z[4]] : [t, ...z])); // in tall boots the trousers end inside them
  for (const [L, F, k] of [[J.legL, J.footL, 1], [J.legR, J.footR, -1]]) {
    pile.tag = k > 0 ? 'legL' : 'legR';
    if (man.legs !== false) pile.add('cloth', sleeve(L, legRows, 14, { s: [-0.06, 0.12, 0.35, 0.6, 0.82, 0.94, 1.04, 1.16, 1.4, 1.64, 1.8, 1.88, 1.95, 2.02], uv: uv.leg, soft: 0.14, fold: (a, s) => (s > 1.76 ? 0.006 * Math.sin(s * 42 + 1.2 * Math.sin(a)) : s > 0.8 && s < 1.2 ? 0.0045 * Math.sin(s * 30 + 2 * Math.sin(a)) : 0.003 * Math.sin(a * 3 + s * 5) * smooth(s, 0, 0.3)) }));
    const b = boot({ n: 12, ...man.shoe }); pile.tag = k > 0 ? 'footL' : 'footR'; pile.add('cloth', b.vamp, C.boot, F); pile.add('cloth', b.sole, C.sole, F); pile.add('cloth', b.heel, C.sole, F);
  }

  if (man.belt !== false) {
  pile.tag = 'hips'; // ---- the belt of cartridges, low on the gun's side; its buckle; the holster
  const by = (a) => 0.945 + 0.030 * Math.sin(a * DEG);
  pile.add('cloth', strap(steps(0, 360, 26).slice(0, 26).map((a) => [B.at(a, by(a), 0.014), B.out(a, by(a))]), 0.052, 0.006, { loop: true }), C.belt);
  for (let a = 34; a < 330; a += 11.4) { if (a > 250 && a < 296) continue; const f = Frame.ways(B.at(a, by(a), 0.025), B.out(a, by(a)), V(0, 1, 0)); pile.add('cloth', pipe(0.0052, 0.0052, 0.034, 5, true).translate(0, 0.002, 0), C.brass, f); pile.add('cloth', new THREE.ConeGeometry(0.0050, 0.010, 5, 1, true).rotateX(Math.PI).translate(0, -0.020, 0), '#7a7c80', f); }
  { const f = Frame.ways(B.at(0, by(0), 0.022), B.out(0, by(0)), V(0, 1, 0)); pile.add('cloth', cut(plate([[-0.032, -0.025], [0.032, -0.025], [0.032, 0.025], [-0.032, 0.025]], 0.006, 0.0015)), C.brass, f); pile.add('cloth', cut(plate([[-0.021, -0.015], [0.021, -0.015], [0.021, 0.015], [-0.021, 0.015]], 0.004)).translate(0, 0, 0.003), '#6b4f26', f); }
  { const a = -84, f = Frame.ways(B.at(a, by(a) - 0.035, 0.045), B.out(a, by(a)), V(0.05, 1, 0.1)); const o = [[-0.05, 0.055], [0.046, 0.062], [0.05, 0.0], [0.036, -0.11], [0.02, -0.195], [-0.016, -0.2], [-0.034, -0.11], [-0.046, -0.02]]; pile.add('cloth', cut(plate(o, 0.038, 0.010)), (p, n) => C.belt, f); pile.add('cloth', cut(plate([[-0.054, 0.0], [0.054, 0.006], [0.052, -0.022], [-0.05, -0.028]], 0.046, 0.006)), C.beltEdge, f); }

  }
  pile.tag = 'neck'; // ---- the neck, the neckerchief, the head, the hat
  const nk = (y, rx, rf, rb, z) => Array.from({ length: 14 }, (_, j) => { const a = (j / 14) * TAU; return J.neck.o.clone().lerp(J.head.o, clamp((y - 0) / 0.07)).add(J.chest.dir(Math.sin(a) * rx, y > 0.07 ? y - 0.07 : y < 0 ? y : 0, Math.cos(a) * (Math.cos(a) > 0 ? rf : rb) + z)); });
  pile.add('skin', skin([nk(-0.02, 0.066, 0.055, 0.068, -0.006), nk(0.03, 0.059, 0.052, 0.064, -0.008), nk(0.07, 0.057, 0.052, 0.064, -0.012), nk(0.115, 0.055, 0.050, 0.062, -0.018)], {}), tone.base);
  if (man.scarf !== false) kerchief(pile, J);
  pile.tag = 'head'; pile.add('skin', headSkin(who), '#ffffff', J.head);
  for (const s of [1, -1]) { pile.add('skin', ear(who, s), tone.warm, J.head); }
  const T0 = man.thin ?? 1; if (man.lip === false) { /* shaved, or painted */ } else if (man.waxed) for (const s of [1, -1]) pile.add('cloth', lock([[-1, 58.5, 94], [12, 56, 95], [25, 52, 91], [37, 55, 84], [48, 66, 78], [52, 79, 76]], [[0, 5, 7], [0.3, 6, 7], [0.55, 4, 4.4], [0.85, 2.2, 2.4], [1, 0.8, 0.8]], s, { n: 7, steps: 10, strands: 0.4, crease: 50 }), (p, n, i) => (i % 6 === 1 ? C.hairLight : C.hair), J.head);
  else for (const s of [1, -1]) pile.add('cloth', lock([[-1, 58.5, 93], [11, 58, 93], [23, 53, 88], [34, 43, 80], [42, 30, 72], [48, 17, 66]], [[0, 6.5, 9], [0.2, 8, 11], [0.5, 7.6, 9.4], [0.8, 4.6, 5.4], [1, 1, 1]].map(([t, a, b]) => [t, a * T0, b * T0]), s, { n: 8, steps: 9, strands: 0.7, crease: 50 }), (p, n, i) => (i % 5 === 1 || i % 7 === 3 ? C.hairLight : C.hair), J.head);
  if (man.beard) for (const s of [1, -1]) { pile.add('cloth', lock([[2, 33, 93], [6, 18, 96], [6, 0, 97], [3, -20, 94], [0, -38, 88]], [[0, 8, 10], [0.3, 12, 14], [0.6, 10, 12], [0.85, 5, 7], [1, 1, 1]], s, { n: 7, steps: 6, strands: 0.9, crease: 50 }), (p, n, i) => (i % 5 === 1 ? C.hairLight : C.hair), J.head); }
  pile.tag = 'hat'; const T = { reach: 1.78, curl: 1, high: 1, ...man.hat }, brim = (a) => T.reach + 0.10 * Math.cos(a) ** 2 - 0.02 * Math.abs(Math.sin(a)), top = man.hat?.top, bowl = man.hat?.bowler, cap = man.hat?.cap, H = hat({ n: 24, rx: 0.0845, rz: 0.104, ...(top ? { reach: () => 1.46, lift: (a, k) => 0.030 * k ** 1.5 * Math.sin(a) ** 2 - 0.010 * k * Math.cos(a) ** 2, under: [0.5], over: [0.55], pit: 0.0, crown: [[0.004, 1.0, 1.0], [0.036, 0.99, 0.99], [0.040, 0.972, 0.972], [0.10, 0.955, 0.955], [0.17, 0.99, 0.99], [0.215, 1.07, 1.06], [0.222, 1.05, 1.04]], uv: uv.hat } : bowl ? { reach: () => 1.40, lift: (a, k) => 0.026 * k * k * Math.sin(a) ** 2 + 0.010 * k, under: [0.5], over: [0.55], pit: -0.012, crown: [[0.004, 1.0, 1.0], [0.036, 1.02, 1.015], [0.040, 1.0, 1.0], [0.082, 0.95, 0.95], [0.108, 0.76, 0.78], [0.122, 0.45, 0.47]], uv: uv.hat } : cap ? { reach: () => 1.03, lift: () => 0, under: [], over: [], pit: -0.006, crown: [[0.004, 1.05, 1.04], [0.040, 1.07, 1.05], [0.044, 1.02, 1.01], [0.070, 0.96, 0.95], [0.086, 0.70, 0.72]] } : { reach: brim, lift: (a, k) => T.curl * 0.040 * k ** 1.6 * Math.sin(a) ** 2 * Math.abs(Math.sin(a)) - 0.016 * k * Math.cos(a) ** 2, under: [0.5], over: [0.55], pinch: 0.34, pit: 0.034, crown: [[0.004, 1.0, 1.0], [0.036, 0.985, 0.985], [0.040, 0.965, 0.965], [0.078, 0.93, 0.93], [0.106, 0.84, 0.86, 0.004], [0.116, 0.70, 0.74, 0.018]].map(([h, ...z]) => [h * (h > 0.05 ? T.high : 1), ...z]), uv: uv.hat, ...man.hat?.opts }) });
  const hf = new Frame(J.head.at(0, 0.155, -0.012), J.head.q.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-7 * DEG, 0, 2.5 * DEG))));
  if (man.hat?.mini) { const m = man.hat.mini; hf.o?.copy(J.head.at(...m.at)); hf.q?.copy(J.head.q).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(m.nod * DEG, 0, m.tilt * DEG))); H.g.scale(m.k, m.k, m.k); }
  pile.add('cloth', H.g, cap ? (p, n, i) => (i % 4 < 2 ? C.hat : C.band) : '#ffffff', hf);
  if (!cap) pile.add('cloth', skin([ [0.004, 1.022], [0.031, 1.012] ].map(([h, s]) => Array.from({ length: 24 }, (_, j) => { const a = (j / 24) * TAU; return V(0.0845 * s * Math.sin(a), h, 0.104 * s * Math.cos(a)).multiplyScalar(man.hat?.mini?.k ?? 1); }))), C.band, hf);
  
  if (man.wear) { pile.plain = true; const K1 = man.bulk ?? man.slim ?? [1, 1, 1]; man.wear({ pile, B, K: new Body(J, wide(COAT, K1)), K2: new Body(J, wide(COAT, K1.map((k) => k * 0.97))), J, C, who, tone, hatFrame: hf }); pile.plain = false; }
  // one picture for all of him: the clothes on the left, the head at the upper right, white below it
  const sheet = document.createElement('canvas'); sheet.width = sheet.height = 1024; const sg = sheet.getContext('2d'); sg.imageSmoothingQuality = 'high'; sg.fillStyle = '#fff'; sg.fillRect(0, 0, 1024, 1024); sg.drawImage(pic.canvas, 0, 0, 640, 1024); sg.drawImage(headPicture(who, tone, 768), 640, 0, 384, 768); sg.fillRect(0, 1012, 12, 12);
  const near = mergeVertices(mergeGeometries(pile.list, false), 1e-5), far = thin(mergeGeometries(pile.list, false), 0.042); near.boundingSphere = new THREE.Sphere(V(0, 0.95, 0), 1.7);
  return { name: man.name, near, far, canvas: sheet, triangles: near.index.count / 3, tall: man.tall ?? 1.015, girth: man.girth ?? 1.05, gun: man.gun ?? 'six-shooter' };
}

/** The neckerchief: a rolled band round the neck, its point hanging in the open collar, the knot behind on one side. */
function kerchief(pile, J) {
  const N = 18, at = (a, r, y, k) => { const s = Math.sin(a), c = Math.cos(a); return J.chest.at(s * r * 1.02, y + 0.225 - 0.016 * Math.max(0, c) + 0.004 * Math.sin(a * 5 + k), c * r * (c > 0 ? 0.98 : 1.08) - 0.012); };
  const rows = [[0.062, 0.034, 0], [0.074, 0.040, 1], [0.083, 0.030, 2], [0.086, 0.014, 3.2], [0.080, 0.000, 4], [0.066, -0.004, 5]];
  const rings = rows.map(([r, y, k]) => Array.from({ length: N }, (_, j) => { const a = (j / N) * TAU; return at(a, r + 0.0032 * Math.sin(a * 6 + k * 1.3), y, k); }));
  pile.add('cloth', skin(rings, { crease: 32 }), (p, n, i) => (i % 9 === 2 ? C.redDark : i % 11 === 4 ? C.redLight : C.red));
  // the point: folds run out of the knot's pull to the tip
  const pts = [[-0.066, 0.226, 0.062], [0.066, 0.226, 0.062], [0.012, 0.098, 0.128]], G = [], n = 11;
  for (let i = 0; i <= n; i++) { const row = [], t = i / n; for (let j = 0; j <= 6; j++) { const u = j / 6, l = V(...pts[0]).lerp(V(...pts[2]), t), r = V(...pts[1]).lerp(V(...pts[2]), t), p = l.lerp(r, u); { const k = (2 * u - 1) ** 2, ph = t * 3.1 + k * 0.55 + 0.12 * Math.sin(u * 5); p.x *= 1 + 0.18 * Math.sin(Math.PI * t); p.z += (0.026 * (1 - k) + 0.0085 * Math.sin(ph * TAU) * (1 - k * 0.6)) * (1 - t) + 0.012 * Math.sin(Math.PI * t); p.y -= 0.004 * Math.cos(ph * TAU) * (1 - t); } row.push(J.chest.at(p.x, p.y, p.z)); } G.push(row); }
  pile.add('cloth', skin(G.reverse(), { open: true, crease: 40 }), (p, m, i) => C.red);
}
