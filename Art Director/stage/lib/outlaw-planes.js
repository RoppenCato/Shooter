// Outlaw 1, "Cut from planes": a man carved as a woodcut is, every surface one hard plane, every plane one flat colour.
// A wide flat hat, a long duster in deep folds, the neckerchief pulled up over the nose; the eyes are all there is of a
// face. No painted picture at all: each detail is a shape that was cut out and laid on.   Virgil, AD, 2026-12-24.
import * as THREE from 'three';
import { Pile, Body, stance, V, Frame, DEG, TAU, sleeve, skin, hand, revolver, hat, boot, strap, plate, cut, box, pipe, steps, smooth, lerp, clamp, TRIGGER_HAND } from './outlaw-kit.js';
import { outlawPaint, STEPS } from './outlaw-paint.js';
import { MEN, headNet, onFace } from './outlaw-head.js';

const C = { coat: ['#6a543f', '#66503c', '#6e5742'], lining: '#46343a', lapel: '#4d3a2d', gouge: '#33261f', hat: ['#4c3c32', '#48382e', '#513f35'], band: '#6e5c44', shirt: ['#a39a88', '#989080'], vest: ['#4a5264', '#505a6c'], trousers: ['#4c4a50', '#444249', '#55535a'], leather: '#5c3826', dark: '#38241b', boot: ['#3d2a22', '#35241d'], brass: '#a8843f', steel: '#8a9099', skin: ['#88705f', '#846c5c'], red: ['#69262a', '#602227', '#71292d'], white: '#b9b5a8', iris: '#5f6d6c', ink: '#1d1618' };
const tones = (list) => (p, n, i) => list[[0, 0, 1, 1, 0, 0, 2, 2, 0, 0, 1, 1, 2, 2][i % 14] % list.length];

export async function buildMan() {
  const J = stance({ head: { yaw: 3, pitch: 5, roll: -4 }, chest: { x: 0.012, z: 0, yaw: -10, pitch: 4, roll: -5 }, shoulderW: 0.185 }), pile = new Pile(), who = { ...MEN.portrait, bent: 0 }, P = 'plane';
  const add = (tag, g, c, m) => { pile.tag = tag; pile.add(P, g, Array.isArray(c) ? tones(c) : c, m); };
  const chest = [[0.77, 0.040, 0.020, 0.060, 2, 0], [0.86, 0.158, 0.092, 0.126, 2.6, 0], [0.96, 0.164, 0.110, 0.114, 2.8, 0], [1.06, 0.156, 0.112, 0.100, 2.8, 0], [1.2, 0.172, 0.126, 0.112, 2.8, 0], [1.32, 0.184, 0.130, 0.124, 2.8, -0.004], [1.40, 0.168, 0.112, 0.120, 2.6, -0.008], [1.46, 0.120, 0.082, 0.096, 2.3, -0.012], [1.50, 0.078, 0.062, 0.074, 2, -0.014]];
  const B = new Body(J, chest);

  // ---- under the coat: the trousers, the waistcoat, a wedge of shirt
  add('body', B.cloth(steps(-180, 180, 10), [0.77, 0.81, 0.86, 0.96, 1.03], { flat: true, lift: 0.002 }), C.trousers);
  add('body', B.cloth((y) => [-62, -30, -1, 1, 30, 62], [0.99, 1.08, 1.2, 1.30], { flat: true, lift: 0.006, bend: (a, y, i) => (i === 3 ? 1.24 + 0.2 * Math.abs(a) / 62 : i === 0 ? y - (Math.abs(a) > 20 && Math.abs(a) < 40 ? 0.03 : 0) : y) }), C.vest);
  add('body', B.cloth([-58, -26, 0, 26, 58], [1.18, 1.30, 1.42, 1.50], { flat: true }), C.shirt);
  add('cut', B.cloth([-3.4, 3.4], [1.22, 1.30, 1.40], { flat: true, lift: 0.004 }), '#7d7568'); // the shirt's placket and its buttons; a watch chain cut from brass
  for (const y of [1.275, 1.335]) add('cut', cut(pipe(0.006, 0.007, 0.005, 5).rotateX(Math.PI / 2)), C.dark, Frame.ways(B.at(0, y, 0.008), B.out(0, y), V(0, 1, 0)));
  add('cut', strap(steps(0, 1, 5).map((t) => { const a = lerp(3, 44, t), y = lerp(1.105, 1.08, t) - 0.036 * Math.sin(Math.PI * t); return [B.at(a, y, 0.013), B.out(a, y)]; }), 0.007, 0.004, { flat: true }), C.brass);
  for (const y of [1.03, 1.105, 1.18]) add('cut', cut(pipe(0.008, 0.0095, 0.006, 6).rotateX(Math.PI / 2)), C.brass, Frame.ways(B.at(0, y, 0.010), B.out(0, y), V(0, 1, 0)));

  // ---- the duster: from the shoulders to the shins, open in front, slit behind, the folds deeper towards the hem
  const coatRows = [[0.30, 0.300, 0.250, 0.300, 2.2, -0.02], [0.55, 0.250, 0.205, 0.245, 2.3, -0.01], [0.80, 0.208, 0.160, 0.185, 2.5, -0.004], [0.98, 0.180, 0.134, 0.136, 2.6, 0], [1.08, 0.176, 0.132, 0.126, 2.6, 0], [1.2, 0.190, 0.142, 0.132, 2.7, 0], [1.32, 0.202, 0.146, 0.142, 2.7, -0.004], [1.40, 0.186, 0.128, 0.136, 2.5, -0.008], [1.46, 0.132, 0.094, 0.110, 2.3, -0.012], [1.505, 0.088, 0.072, 0.086, 2, -0.014]];
  const K = new Body(J, coatRows), deep = (y) => 0.030 * (1 - smooth(y, 0.35, 1.0)) + 0.003;
  const wind = (y) => (1 - smooth(y, 0.3, 0.95)); // the hem is blown to his left
  const at = (a, y, l) => { const p = K.rest(a, y, l).p; const w = wind(y); p.x += 0.075 * w * w; p.z -= 0.03 * w * w; return J.body(p.x, p.y, p.z); };
  const panel = (a0, a1, n, ys, o = {}) => skin(ys.map((y, i) => steps(a0(y), a1(y), n).map((a, j) => at(a, y + (o.hem && i === 0 ? o.hem(j) : 0), (j % 2 ? 1 : -1) * deep(y) * (o.k ?? 1) * (j === 0 || j === n ? 0.3 : 1) + (o.lift ?? 0)))), { open: true, flat: true, over: o.over });
  const edge = (y) => 31 - 6 * smooth(y, 0.98, 1.2) + 24 * smooth(y, 1.24, 1.5) + 14 * wind(y), low = [0.31, 0.55, 0.80, 0.99], high = [0.99, 1.09, 1.2, 1.31, 1.40, 1.46, 1.505];
  const edgeR = (y) => edge(y) + 58 * (1 - smooth(y, 0.62, 1.0)); // on his gun's side the coat is swept back behind the holster
  const hem = (j) => [0, 0.025, -0.01, 0.03, 0.005, 0.02, -0.015][j % 7];
  for (const over of [false, true]) { // the cloth, and its lining seen from within
    const c = over ? C.lining : C.coat, lift = over ? -0.004 : 0, tag = over ? 'lining' : 'coat';
    add(tag, panel((y) => edge(y), () => 176, 9, low, { hem, over, lift }), c); add(tag, panel(() => 184, (y) => 360 - edgeR(y) + 10 * wind(y), 7, low, { hem, over, lift }), c);
    if (!over) add(tag, panel((y) => edge(y), (y) => 360 - edge(y), 16, high, { over, lift, k: 0.8 }), c);
  }
  // the collar stands up round the neck; the lapels fold back in two cuts each
  add('coat', skin([0, 1].map((k) => steps(50, 310, 8).map((a) => K.at(a, 1.488, 0.004 + k * 0.022).add(V(0, k * (0.052 + 0.02 * Math.cos((a - 180) * DEG)), 0)))), { open: true, flat: true }), C.lapel);
  add('lining', skin([0, 1].map((k) => steps(50, 310, 8).map((a) => K.at(a, 1.488, k * 0.018).add(V(0, k * (0.052 + 0.02 * Math.cos((a - 180) * DEG)), 0)))), { open: true, flat: true, over: true }), C.lining);
  for (const s of [1, -1]) {
    const p = (a, y, l) => K.at(s * a, y, l), T = (a, b, c) => { const g = new THREE.BufferGeometry(); const q = s > 0 ? [a, b, c] : [a, c, b]; g.setAttribute('position', new THREE.Float32BufferAttribute(q.flatMap((v) => v.toArray()), 3)); g.computeVertexNormals(); return g; };
    const e = (y) => edge(y) - 1, A = p(e(1.06), 1.06, 0.010), D = p(e(1.30), 1.30, 0.016), E = p(e(1.44), 1.44, 0.014), F = p(e(1.33) + 32, 1.335, 0.022), G = p(e(1.37) + 25, 1.375, 0.018), H = p(e(1.42) + 34, 1.43, 0.022), I = p(e(1.49) + 5, 1.49, 0.012);
    add('coat', T(A, F, D), C.lapel); add('coat', T(D, F, G), C.lapel); add('coat', T(D, G, E), C.lapel); add('coat', T(E, H, I), '#604a37');
    for (const y of [1.0, 1.12]) add('cut', cut(pipe(0.011, 0.013, 0.007, 6).rotateX(Math.PI / 2)), C.brass, Frame.ways(K.at(s * (edge(y) + 9), y, 0.008), K.out(s * (edge(y) + 9), y), V(0, 1, 0)));
    // a pocket's flap low on each side, one cut plate
    if (s > 0) add('cut', cut(plate([[-0.062, 0.02], [0.062, 0.026], [0.056, -0.03], [0, -0.042], [-0.056, -0.034]], 0.010, 0.003)), C.lapel, Frame.ways(at(s * 62, 0.86, 0.022), K.out(s * 66, 0.86), V(0, 1, 0.2)));
  }

  // the marks of the gouge: long dark slivers where the cloth pulls
  for (const [a0, y0, a1, y1, w] of [[70, 1.34, 38, 1.12, 5], [-70, 1.34, -40, 1.12, 5], [120, 1.36, 160, 1.12, 5], [112, 1.24, 150, 1.0, 4], [-120, 1.36, -160, 1.12, 5], [-112, 1.24, -150, 1.0, 4], [172, 1.42, 178, 1.05, 3]]) { const g = new THREE.BufferGeometry(), v = [K.at(a0, y0, 0.010), K.at((a0 + a1) / 2 + w, (y0 + y1) / 2, 0.011), K.at(a1, y1, 0.009), K.at((a0 + a1) / 2 - w * 0.4, (y0 + y1) / 2 - 0.012, 0.011)], q = [0, 1, 2, 0, 2, 3], n = v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0])).dot(K.out(a0, y0)); g.setAttribute('position', new THREE.Float32BufferAttribute((n > 0 ? q : [0, 2, 1, 0, 3, 2]).flatMap((i) => v[i].toArray()), 3)); g.computeVertexNormals(); add('cut', g, C.gouge); }

  // ---- the arms: sleeves in cut folds, a turned-back cuff, the hand
  const arm = [[-0.85, 0.054, 0.052, 0.058, 0.058, 2], [-0.35, 0.070, 0.066, 0.070, 0.070, 2.2], [0.02, 0.076, 0.066, 0.070, 0.070, 2.2], [0.3, 0.066, 0.060, 0.064, 0.064, 2], [0.45, 0.071, 0.064, 0.068, 0.068, 2], [0.62, 0.060, 0.058, 0.060, 0.060, 2], [0.76, 0.067, 0.062, 0.064, 0.064, 2], [0.95, 0.064, 0.054, 0.060, 0.060, 2], [1.1, 0.068, 0.058, 0.062, 0.062, 2], [1.3, 0.055, 0.054, 0.056, 0.056, 2], [1.5, 0.060, 0.056, 0.058, 0.058, 2]];
  const cuff = [[1.46, 0.052, 0.050, 0.052, 0.052, 2], [1.47, 0.066, 0.062, 0.064, 0.064, 2.2], [1.80, 0.070, 0.066, 0.068, 0.068, 2.2], [1.81, 0.050, 0.048, 0.050, 0.050, 2.2], [1.66, 0.034, 0.032, 0.034, 0.034, 2]];
  for (const [L, H, left] of [[J.armR, J.handR, false], [J.armL, J.handL, true]]) {
    add('arms', sleeve(L, arm, 7, { flat: true, soft: 0.12, fold: (a, s) => 0.006 * Math.sin(a * 2 + s * 9) * smooth(s, 0, 0.3) }), C.coat);
    const f = cuff.map((r) => r); add('arms', sleeve(L, f.slice(0, 4), 7, { flat: true, soft: 0.12 }), C.lapel);
    add('arms', sleeve(L, [[1.6, 0.036, 0.034, 0.040, 0.040, 2], [1.9, 0.036, 0.034, 0.041, 0.041, 2.2], [1.94, 0.030, 0.028, 0.036, 0.036, 2.2]], 7, { flat: true, soft: 0.12 }), C.shirt);
    const { g, m } = hand(H, left ? J.P.palmL : TRIGGER_HAND, { left, elbow: L.b, which: 'cut', flat: true, size: 1.03 }); pile.tag = 'hands'; pile.add('skin', g, tones(C.skin), m);
  }

  // ---- the legs and the boots over them, their spurs
  const leg = [[-0.06, 0.082, 0.098, 0.078, 0.072, 2.2], [0.2, 0.090, 0.090, 0.086, 0.076, 2.2], [0.55, 0.076, 0.080, 0.076, 0.072, 2.1], [0.85, 0.070, 0.062, 0.066, 0.064, 2.1], [1.0, 0.072, 0.058, 0.064, 0.062, 2.1], [1.15, 0.062, 0.062, 0.062, 0.060, 2.1], [1.32, 0.060, 0.066, 0.060, 0.058, 2.1]];
  const shaft = [[1.24, 0.062, 0.066, 0.062, 0.060, 2], [1.25, 0.074, 0.070, 0.070, 0.068, 2.1], [1.45, 0.066, 0.072, 0.066, 0.064, 2.1], [1.75, 0.052, 0.054, 0.052, 0.050, 2.1], [1.93, 0.056, 0.052, 0.050, 0.048, 2.1], [2.05, 0.058, 0.052, 0.048, 0.046, 2.1]];
  for (const [L, F, k] of [[J.legL, J.footL, 1], [J.legR, J.footR, -1]]) {
    add('legs', sleeve(L, leg, 7, { flat: true, soft: 0.1, fold: (a, s) => 0.005 * Math.sin(a * 2 + s * 8) }), C.trousers); add('legs', sleeve(L, shaft, 7, { flat: true, soft: 0.1 }), C.boot);
    const b = boot({ n: 6, flat: true, len: 0.30, wide: 0.98 }); add('legs', b.vamp, C.boot, F); add('legs', b.sole, C.ink, F); add('legs', b.heel, C.ink, F);
    add('cut', skin([[-0.050, 0.02], [-0.046, -0.06], [0, -0.115], [0.046, -0.06], [0.050, 0.02]].map(([x, z]) => [V(x * 0.98, 0.052, z), V(x * 1.12, 0.052, z * 1.05), V(x * 1.12, 0.064, z * 1.05), V(x * 0.98, 0.064, z)]), { flat: true }), C.steel, F); // the spur's bow, its shank and star
    add('cut', box(0.008, 0.010, 0.036).translate(0, 0.056, -0.134), C.steel, F); add('cut', cut(plate(Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * TAU, r = i % 2 ? 0.009 : 0.021; return [r * Math.cos(a), r * Math.sin(a)]; }), 0.004)).rotateY(Math.PI / 2).translate(0, 0.056, -0.158), C.brass, F);
  }

  // ---- the gun belt, its plate, the holster
  const by = (a) => 0.945 + 0.030 * Math.sin(a * DEG);
  add('cut', strap(steps(0, 360, 14).slice(0, 14).map((a) => [B.at(a, by(a), 0.012), B.out(a, by(a))]), 0.056, 0.008, { loop: true, flat: true }), C.leather);
  { const f = Frame.ways(B.at(0, by(0), 0.023), B.out(0, by(0)), V(0, 1, 0)); add('cut', cut(plate([[-0.038, -0.018], [-0.03, -0.027], [0.03, -0.027], [0.038, -0.018], [0.038, 0.018], [0.03, 0.027], [-0.03, 0.027], [-0.038, 0.018]], 0.008, 0.003)), C.brass, f); add('cut', cut(plate([[-0.012, 0], [0, -0.014], [0.012, 0], [0, 0.014]], 0.004)).translate(0, 0, 0.005), C.dark, f); }
  for (const a of [18, 26, 34, 42, -18, -26, -34]) add('cut', box(0.010, 0.036, 0.010), C.brass, Frame.ways(B.at(a, by(a), 0.024), B.out(a, by(a)), V(0, 1, 0)));

  { const f = Frame.ways(B.at(-80, 0.905, 0.040), B.out(-80, 0.93), V(0.06, 1, 0.12)); add('cut', cut(plate([[-0.052, 0.05], [-0.01, 0.075], [0.046, 0.058], [0.05, 0.0], [0.034, -0.12], [0.018, -0.205], [-0.018, -0.205], [-0.036, -0.12], [-0.05, -0.02]], 0.042, 0.010)), C.leather, f); add('cut', cut(plate([[-0.056, 0.0], [0.055, 0.008], [0.050, -0.026], [-0.051, -0.032]], 0.052, 0.004)), C.dark, f); add('cut', cut(plate([[-0.041, -0.10], [0.041, -0.10], [0.037, -0.122], [-0.037, -0.122]], 0.052, 0.004)), C.dark, f); }

  // ---- the head: the band of the eyes in hard planes, the cloth over the rest, the hat
  const R = [-135, -96, -66, -44, -30, -17, -7, 7, 17, 30, 44, 66, 96, 135], T = [36, 17, 11, 4, -4, -13, -30];
  const face = headNet(who, R, T.length, (i, az) => T[i]); pile.tag = 'head'; pile.add('skin', skin(face.reverse(), { open: true, flat: true }), (p, n, i) => (p.z < 0.030 ? '#3a2c26' : tones(C.skin)(p, n, i)), J.head);
  pile.add(P, skin([44, 0, -28].map((el) => [135, 158, 180, 202, 225].map((az) => headNet(who, [az], 1, () => el)[0][0])).reverse(), { open: true, flat: true }), '#3a2c26', J.head); // the hair behind
  const shape = (pts, off, c, paint = P) => { // a shape cut out and laid on the face
    for (const s of [1, -1]) { const q = pts.map(([x, y]) => onFace(who, s * x, y, off)), tri = []; for (let i = 1; i < q.length - 1; i++) tri.push(...(s > 0 ? [q[0], q[i], q[i + 1]] : [q[0], q[i + 1], q[i]])); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(tri.flatMap((v) => v.toArray()), 3)); g.computeVertexNormals(); pile.tag = 'head'; pile.add(paint, g, c, J.head); } };
  shape([[14, 110], [24, 105], [40, 106], [50, 113], [46, 121], [30, 124], [17, 121]], 1.6, '#5f4a45'); // the pit of the eye
  shape([[17, 111], [25, 107.6], [37, 108], [46.5, 113.6], [38, 118.6], [25, 117.4]], 2.6, C.white);
  shape([[26.5, 108.4], [34.5, 108.6], [36.4, 113], [34.8, 118.4], [27, 117.8], [25.2, 112.2]], 4.4, C.iris); shape([[28.8, 110.0], [32.8, 110.0], [33.6, 113.4], [32.4, 116.8], [28.8, 116.8], [27.9, 113.4]], 6.0, C.ink); shape([[27.2, 114], [29.4, 114], [29.4, 116], [27.2, 116]], 7.4, '#d8d2c2');
  shape([[14, 111.6], [25, 118.8], [38, 119.8], [50, 114.4], [48, 118], [37, 122.2], [24, 121.2]], 8.4, C.ink); // the lid's heavy line
  shape([[7, 117], [21, 122.5], [38, 127], [55, 121], [53, 130], [37, 136], [20, 132], [7, 126.5]], 6.4, '#33261f'); // the brow
  // the neckerchief over the nose: planes that follow the face, then a point down on the chest
  const RM = [-180, -140, -104, -74, -50, -32, -15, 0, 15, 32, 50, 74, 104, 140, 180], top = (az) => { const a = Math.abs(az); return a < 20 ? -10.5 - a * 0.14 : a < 60 ? -13.3 - (a - 20) * 0.02 : -14.1 - (a - 60) * 0.13; };
  const mask = headNet(who, RM, 5, (i, az) => [top(az), -20, -31, -44, -58][i] - (i ? Math.max(0, Math.abs(az) - 60) * 0.1 : 0), 5).map((r) => r.map((p) => p.applyQuaternion(J.head.q).add(J.head.o)));
  mask.forEach((r, i) => r.forEach((p, j) => { if (i && i < 4) p.addScaledVector(p.clone().sub(J.head.at(0, 0.09, 0)).setY(0).normalize(), (j % 2 ? 0.0045 : -0.002) * (Math.abs(RM[j]) > 40 ? 2 : 1)); }));
  const hang = (y, r, z, tip) => RM.map((az, j) => { const a = az * DEG, f = Math.max(0, Math.cos(a)); return J.chest.at(Math.sin(a) * r * (1 - tip * 0.55 * f), y - tip * 0.115 * f ** 3, Math.cos(a) * r * (Math.cos(a) > 0 ? 1 : 1.0) + z * f + (j % 2 ? 0.006 : -0.004)); });
  add('kerchief', skin([...mask, hang(0.262, 0.080, 0.018, 0.0), hang(0.226, 0.098, 0.022, 0.55), hang(0.212, 0.100, 0.024, 1.0)].reverse(), { flat: true }), C.red);
  { const kn = J.chest.at(0.0, 0.245, -0.118); for (const s of [1, -1]) add('kerchief', cut(plate([[0, 0.012], [s * 0.035, 0.028], [s * 0.075, -0.045], [s * 0.05, -0.06], [0, -0.012]].slice()[s > 0 ? 'slice' : 'reverse'](), 0.012, 0.002)), C.red, new Frame(kn, J.chest.q)); }
  const H = hat({ n: 12, flat: true, rx: 0.088, rz: 0.106, reach: (a) => 2.18 + 0.10 * Math.cos(a) ** 2, lift: (a, k) => (Math.sin(a) > 0 ? 0.034 : 0.002) * k * k * Math.abs(Math.sin(a)) ** 3 - 0.012 * k * Math.max(0, Math.cos(a)) ** 2 - 0.010 * k * Math.max(0, -Math.cos(a)), under: [], over: [0.4], pinch: 0.42, pit: 0.036, crown: [[0.004, 1, 1], [0.040, 0.98, 0.98], [0.092, 0.92, 0.92], [0.122, 0.78, 0.82, 0.018]] });
  const hf = new Frame(J.head.at(0, 0.147, -0.012), J.head.q.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-3 * DEG, 0, 4 * DEG))));
  add('hat', H.g, C.hat, hf); add('hat', skin([[0.004, 1.03], [0.034, 1.015]].map(([h, s]) => Array.from({ length: 12 }, (_, j) => { const a = (j / 12) * TAU; return V(0.088 * s * Math.sin(a), h, 0.106 * s * Math.cos(a)); })), { flat: true }), C.band, hf);
  pile.tag = 'gun'; revolver(pile, P, J.gun);

  const root = pile.build({ plane: outlawPaint({ name: 'plane', steps: STEPS.cloth, at: [0.04, 0.42] }), skin: outlawPaint({ name: 'skin', steps: STEPS.skin, at: [0.04, 0.42] }) }, 'planes');
  root.userData.face = J.head.at(0, 0.02, 0).toArray();
  return root;
}
