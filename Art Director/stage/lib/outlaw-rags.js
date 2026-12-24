// Outlaw 3, "Rags and leather": tall and lean, drawn out as a painter stretches a figure. A small head under a wide,
// drooping hat, long grey hair and beard, a striped poncho torn into pieces that hang one by one, a bandolier over it, a
// ragged coat below, a rifle wrapped in cloth on his back. The detail is in the layers and in the outline; every hanging
// piece is its own strip, so each can swing.   Virgil, AD, 2026-12-24.
import * as THREE from 'three';
import { Pile, Body, stance, V, Frame, DEG, TAU, MM, limb, sleeve, skin, ring, hand, revolver, hat, boot, lock, strap, plate, cut, box, pipe, steps, smooth, lerp, clamp, TRIGGER_HAND } from './outlaw-kit.js';
import { outlawPaint, STEPS } from './outlaw-paint.js';
import { MEN, SKIN, headSkin, headPicture, ear } from './outlaw-head.js';

const C = { sage: '#626b62', sage2: '#59625b', ochre: '#87714c', dark: '#3a3f47', cream: '#9c927e', coat: '#54433a', coat2: '#4a3b34', under: '#4b4a4e', trousers: '#5c544b', patch: '#6d6a62', boot: '#3c2c25', sole: '#1d1614', wrap: '#8d8472', wrap2: '#7c7465', leather: '#56382a', strap: '#4a3026', brass: '#a8843f', lead: '#7a7c80', hat: '#4e473e', hat2: '#474038', band: '#2f2723', red: '#69262a', red2: '#5a2026', steel: '#434c57', wood: '#543426', hair: ['#75716a', '#67635d', '#837e74'] };
const rnd = (k) => { const n = Math.sin(k * 91.7 + 13.1) * 43758.5453; return n - Math.floor(n); };

export async function buildMan() {
  const S = 0.93; // the head, small for his height
  const J = stance({ hipY: 0.985, thigh: 0.468, shin: 0.462, chestY: 1.325, shoulderW: 0.166, shoulderY: 1.47, upper: 0.305, fore: 0.275, neckY: 1.545, headY: 1.578, headZ: 0.030, hipW: 0.086,
    pelvis: { x: 0.040, z: 0, yaw: -14, pitch: -4, roll: 5 }, chest: { x: 0.012, z: 0.012, yaw: -10, pitch: 7, roll: -5 }, head: { yaw: 3, pitch: 3, roll: -5 },
    footL: [0.105, -0.06, 16], footR: [-0.215, 0.19, -34], gun: [-0.235, 1.455, 0.50], handL: [0.30, 0.86, 0.06], elbowR: [-0.80, -0.60, -0.1] });
  const pile = new Pile(), who = MEN.lean, tone = SKIN.lean, add = (tag, g, c, m) => { pile.tag = tag; pile.add('cloth', g, c, m); };
  const B = new Body(J, [[0.82, 0.036, 0.018, 0.055, 2, 0], [0.87, 0.10, 0.052, 0.095, 2.2, 0], [0.92, 0.146, 0.086, 0.112, 2.3, 0], [1.02, 0.146, 0.098, 0.100, 2.4, 0], [1.13, 0.138, 0.100, 0.090, 2.4, 0], [1.26, 0.152, 0.112, 0.102, 2.4, 0], [1.37, 0.162, 0.114, 0.112, 2.5, -0.004], [1.45, 0.150, 0.098, 0.108, 2.4, -0.008], [1.51, 0.110, 0.076, 0.088, 2.2, -0.012], [1.56, 0.070, 0.058, 0.068, 2, -0.014]]);

  // ---- under the rags: a dark shirt, trousers mended at the knee, high boots bound with cloth
  add('body', B.cloth(steps(-180, 180, 9), [1.0, 1.13, 1.26, 1.37, 1.45], { lift: 0.002 }), C.under);
  add('body', B.cloth(steps(-180, 180, 14), [0.82, 0.87, 0.92, 1.0, 1.06], { lift: 0.004 }), C.trousers);
  const leg = [[-0.06, 0.074, 0.090, 0.070, 0.066, 2.2], [0.2, 0.076, 0.080, 0.074, 0.066, 2.2], [0.55, 0.064, 0.068, 0.064, 0.060, 2.1], [0.9, 0.056, 0.054, 0.055, 0.053, 2.1], [1.05, 0.057, 0.050, 0.053, 0.051, 2.1], [1.28, 0.052, 0.058, 0.053, 0.051, 2.1]];
  const shaft = [[1.2, 0.054, 0.060, 0.056, 0.054, 2], [1.21, 0.068, 0.066, 0.064, 0.062, 2.1], [1.5, 0.056, 0.064, 0.058, 0.056, 2.1], [1.78, 0.046, 0.050, 0.046, 0.044, 2.1], [1.94, 0.052, 0.048, 0.046, 0.044, 2.1], [2.05, 0.054, 0.048, 0.045, 0.043, 2.1]];
  for (const [L, F, k] of [[J.legL, J.footL, 1], [J.legR, J.footR, -1]]) {
    add('legs', sleeve(L, leg, 8, { s: [-0.06, 0.12, 0.35, 0.62, 0.84, 0.95, 1.05, 1.16, 1.28], soft: 0.13, crease: 36, fold: (a, s) => 0.0045 * Math.sin(s * 30 + 2 * Math.sin(a + k)) * smooth(s, 0.1, 0.5) }), (p, n, i) => (n.z > 0.5 && p.y > J.legL.b.y - 0.05 && p.y < J.legL.b.y + 0.09 && k < 0 ? C.patch : C.trousers));
    add('legs', sleeve(L, shaft, 8, { crease: 36, soft: 0.13 }), C.boot);
    const b = boot({ n: 8, crease: 42, len: 0.295, wide: 0.92 }); add('legs', b.vamp, C.boot, F); add('legs', b.sole, C.sole, F); add('legs', b.heel, C.sole, F);
    // the bindings round the boot, their ends loose
    const at = limb(L, 0.13); for (const s of [1.36, 1.46]) { const rr = (ds, g) => { const h = at(s + ds), r = [0.062 + g, 0.068 + g, 0.062 + g, 0.060 + g, 2.1]; return ring(h.c, h.u, h.v, r, 8, (a) => 0.002 * Math.sin(a * 2 + s * 40)); }; add('legs', skin([rr(-0.028, -0.002), rr(0.0, 0.006), rr(0.028, -0.002)], { crease: 20 }), s === 1.46 ? C.wrap2 : C.wrap); }
    { const f = at(1.42), o = f.c.clone().addScaledVector(f.v, k * 0.062); for (const d of [0, 1]) add('rags', strip([o, o.clone().add(V(k * 0.02, -0.05 - d * 0.02, 0.012 + d * 0.02)), o.clone().add(V(k * (0.02 + d * 0.02), -0.12 - d * 0.03, 0.02 + d * 0.03))], V(k * 0.4, 0, 1), 0.020, 0.016), C.wrap); }
  }

  // ---- the arms: a tight dark sleeve, the forearm bound from the wrist up
  const arm = [[-0.85, 0.046, 0.046, 0.048, 0.048, 2], [-0.35, 0.056, 0.054, 0.056, 0.056, 2.1], [0.05, 0.058, 0.052, 0.055, 0.055, 2.1], [0.5, 0.050, 0.048, 0.049, 0.049, 2.1], [0.9, 0.047, 0.044, 0.046, 0.046, 2.1], [1.1, 0.047, 0.043, 0.047, 0.047, 2.1], [1.35, 0.042, 0.040, 0.044, 0.044, 2.1]];
  for (const [L, H, left] of [[J.armR, J.handR, false], [J.armL, J.handL, true]]) {
    add('arms', sleeve(L, arm, 8, { crease: 36, soft: 0.15, fold: (a, s) => 0.004 * Math.sin(s * 26 + 2 * Math.sin(a)) * smooth(s, 0.1, 0.4) }), C.under);
    const at = limb(L, 0.15); [1.27, 1.415, 1.56, 1.705, 1.85].forEach((s, i) => { const k = lerp(0.045, 0.029, i / 4), rr = (ds, g) => { const h = at(s + ds), lean = 0.35 * (i % 2 ? 1 : -1); return ring(h.c, h.u, h.v, [k + g, k + g, k * 1.12 + g, k * 1.12 + g, 2.1], 8).map((p, j) => p.addScaledVector(L.c.clone().sub(L.b).normalize(), 0.010 * lean * Math.cos((j / 8) * TAU))); }; add('arms', skin([rr(-0.09, -0.002), rr(0.0, 0.004), rr(0.09, -0.003)], { crease: 16 }), i % 2 ? C.wrap2 : C.wrap); });
    { const f = at(1.72), o = f.c.clone().add(V(0, -0.03, 0)); add('rags', strip([o, o.clone().add(V(0.004, -0.06, -0.006)), o.clone().add(V(-0.012, -0.135, 0.004))], V(1, 0, 0.3), 0.020, 0.013), C.wrap); }
    const { g, m } = hand(H, left ? J.P.palmL : TRIGGER_HAND, { left, elbow: L.b, size: 1.02, which: 'cut' }); pile.tag = 'hands'; pile.add('skin', g, tone.base, m);
  }

  // ---- the poncho: from the neck over the shoulders, then down; over the raised arm it hangs from the arm. Torn into pieces.
  const Ra = J.armR, up = V(0, 1, 0);
  const down = (a, t, lift) => { // t: 0 at the neck, 0.34 at the shoulder's edge, 1 at the hem
    const r = a * DEG, s = Math.sin(r), c = Math.cos(r), over = Math.exp(-(((a + 90) / 40) ** 2));
    const nk = V(s * 0.082, 1.553 - 0.012 * Math.max(0, c), c * 0.076 - 0.012), sh = V(s * 0.196, 1.480 - 0.050 * Math.abs(c) ** 1.4, c * (c > 0 ? 0.118 : 0.134) - 0.006), len = 0.50 + 0.10 * Math.abs(c) - 0.03 * s;
    const hem = V(s * 0.196 + 0.034, sh.y - len, c * (c > 0 ? 0.150 : 0.190) - 0.012);
    let p; if (t < 0.34) { const k = t / 0.34; p = nk.clone().lerp(sh, k); p.y += 0.030 * Math.sin(Math.PI * k * 0.9); p = J.body(p.x, p.y, p.z); } else { const k = (t - 0.34) / 0.66; p = sh.clone().lerp(hem, k); p.x += s * 0.010 * Math.sin(Math.PI * k); p.z += c * 0.012 * Math.sin(Math.PI * k); p = J.body(p.x, p.y, p.z); }
    if (over > 0.02) { // on the raised arm: along its top to the elbow, then straight down
      const front = clamp((a + 92) / 56, -1, 1), way = Ra.b.clone().sub(Ra.a), out = Ra.b.clone().lerp(Ra.a, 0.18), side = way.clone().normalize().cross(up).normalize().multiplyScalar(-front * 0.084);
      const A = J.body(nk.x, nk.y, nk.z), M = Ra.a.clone().addScaledVector(up, 0.072), E = out.clone().addScaledVector(up, 0.070 - 0.016 * front * front).add(side); let q;
      if (t < 0.2) q = A.clone().lerp(M.clone().add(side.clone().multiplyScalar(0.8)), t / 0.2); else if (t < 0.45) q = M.clone().add(side.clone().multiplyScalar(0.8)).lerp(E, (t - 0.2) / 0.25); else { const k = (t - 0.45) / 0.55; q = E.clone().add(side.clone().multiplyScalar(0.25 * k)).add(V(0.02 * k, -0.40 * k, -0.02 * k)); }
      p.lerp(q, smooth(over, 0.12, 0.75));
    }
    const o = J.chest.dir(s, t < 0.3 ? 0.9 : 0.1, c).normalize(); return p.addScaledVector(o, lift);
  };
  const rowsT = [0, 0.09, 0.2, 0.34, 0.43, 0.49, 0.58, 0.68, 0.74, 0.86, 1], bands = [C.sage, C.sage, C.sage2, C.dark, C.cream, C.dark, C.sage, C.ochre, C.dark, C.sage2];
  const N = 13; for (let k = 0; k < N; k++) {
    const a0 = (k / N) * 360 - 180, w = 360 / N, odd = k % 2, end = 0.80 + 0.28 * rnd(k + 3), cols = [0, 0.3, 0.68, 1], onArm = Math.exp(-(((a0 + w / 2 + 92) / 34) ** 2));
    const g = rowsT.map((t0, i) => cols.map((u, j) => {
      const tear = i === rowsT.length - 1 ? [0.05, -0.08, 0.03, -0.11, 0.0][(j + k) % 5] : 0, t = (i < 9 ? t0 : i === 9 ? t0 + (end - 1) * 0.5 : end) + tear, gap = 0.03 - 0.14 * smooth(t0, onArm > 0.3 ? 0.68 : 0.40, 1) * (0.5 + rnd(k)), uu = lerp(-gap, 1 + gap, u);
      return down(a0 + uu * w, t, 0.008 + odd * 0.010 * smooth(t0, 0.1, 0.4) + 0.016 * Math.sin(Math.PI * u) * smooth(t0, 0.2, 1) * (odd ? 1 : 0.6) + 0.006 * Math.sin(k * 2.1 + t0 * 7));
    }));
    add('poncho', skin(g.reverse(), { open: true, crease: 34 }), (p, n, i) => bands[bands.length - 1 - Math.floor(i / 6)]);
  }
  // the roll of cloth at its neck
  add('poncho', skin([0, 1, 2, 3, 4].map((q) => { const e = (q / 4) * Math.PI * 1.1 - 0.2; return steps(0, 360, 14).slice(0, 14).map((a) => { const r = a * DEG, R = 0.078 + 0.016 * Math.sin(e); const p = V(Math.sin(r) * R, 1.545 + 0.020 * (1 - Math.cos(e)) - 0.010 * Math.max(0, Math.cos(r)), Math.cos(r) * R - 0.012); return J.body(p.x, p.y, p.z); }); }), { crease: 40 }), C.sage2);

  // ---- the ragged coat below: long pieces from the belt to the shin, each its own length
  const M = 13; for (let k = 0; k < M; k++) {
    const a = 52 + (k / (M - 1)) * 256, len = 0.42 + 0.30 * rnd(k * 3 + 1), w = 14 + 6 * rnd(k), sw = 0.5 + 0.5 * rnd(k + 40);
    const g = [0, 0.22, 0.5, 0.8, 1].map((t, i) => [-1, 0, 1].map((u) => { const aa = a + u * w * (1 - 0.30 * t), { p, n } = B.rest(aa, 1.03, 0.018); const tear = i === 4 ? [0.05, -0.05, 0.02][(u + 1 + k) % 3] : 0; p.y -= t * len + tear; p.addScaledVector(n, 0.10 * t * (0.6 + sw * 0.6) + (k % 2) * 0.012 + (u === 0 ? 0.014 * t : 0)); p.x += 0.055 * t * t * sw; return J.body(p.x, Math.max(p.y, 0.95), p.z).add(J.pelvis.dir(0, Math.min(0, p.y - 0.95), 0)); }));
    add('rags', skin(g.reverse(), { open: true, crease: 30 }), k % 3 === 1 ? C.coat2 : C.coat);
  }
  // the belt, its buckle, a holster, and a fringe of leather down the outside of the right leg
  const by = (a) => 1.015 + 0.03 * Math.sin(a * DEG);
  add('belt', strap(steps(0, 360, 13).slice(0, 13).map((a) => [B.at(a, by(a), 0.020), B.out(a, by(a))]), 0.050, 0.008, { loop: true }), C.leather);
  add('belt', cut(plate([[-0.030, -0.024], [0.030, -0.024], [0.030, 0.024], [-0.030, 0.024]], 0.008, 0.002)), C.brass, Frame.ways(B.at(0, by(0), 0.030), B.out(0, by(0)), V(0, 1, 0)));
  add('belt', cut(plate([[-0.046, 0.05], [0.044, 0.058], [0.046, 0], [0.032, -0.12], [0.016, -0.19], [-0.016, -0.19], [-0.034, -0.12], [-0.046, -0.02]], 0.040, 0.010)), C.leather, Frame.ways(B.at(-84, 0.965, 0.045), B.out(-84, 1.0), V(0.05, 1, 0.1)));

  // ---- the bandolier over the poncho, from his left shoulder to his right hip, full of rounds
  const line = steps(0, 1, 13).map((u) => { const a = lerp(48, -78, u), t = lerp(0.17, 0.86, u ** 0.92); return [down(a, t, 0.030 - 0.026 * smooth(u, 0.86, 1)), J.chest.dir(Math.sin(a * DEG), t < 0.3 ? 0.7 : 0.05, Math.cos(a * DEG)).normalize()]; });
  add('belt', strap(line, 0.050, 0.007), C.strap);
  const back = steps(0, 1, 6).map((u) => { const a = lerp(48, 200, u), t = lerp(0.17, 0.80, u); return [down(a, t, 0.032), J.chest.dir(Math.sin(a * DEG), t < 0.3 ? 0.7 : 0.05, Math.cos(a * DEG)).normalize()]; }); add('belt', strap(back, 0.050, 0.007), C.strap);
  for (let i = 1; i < 20; i++) { const x = (i / 20) * 11.2 + 0.2, q = Math.min(12, Math.floor(x)), f = x - q, p = line[q][0].clone().lerp(line[q + 1][0], f), o = line[q][1].clone().lerp(line[q + 1][1], f).normalize(), T = line[q + 1][0].clone().sub(line[q][0]).normalize(), F = Frame.ways(p.addScaledVector(o, 0.013), o, T.clone().cross(o).normalize()); add('belt', new THREE.CylinderGeometry(0.0062, 0.0062, 0.040, 4, 1, true), C.brass, F); add('belt', new THREE.LatheGeometry([[0.0058, 0.02], [0.0036, 0.030], [0, 0.0325]].map(([x, y]) => new THREE.Vector2(x, y)), 4), C.lead, F); }

  // ---- the rifle on his back, its stock over his left shoulder, bound in cloth
  { const o = J.chest.at(0.075, 0.15, -0.205), F = Frame.ways(o, J.chest.dir(0.52, 0.85, 0.0), J.chest.dir(-0.85, 0.52, 0)), m = F.matrix(); // z runs up along the gun towards the butt
    const L = (g, c) => add('rifle', g, c, m), tube = (r0, r1, z0, z1, n = 6) => pipe(r1, r0, z1 - z0, n).rotateX(Math.PI / 2).translate(0, 0, (z0 + z1) / 2);
    L(tube(0.010, 0.011, -0.66, -0.05), C.steel); L(tube(0.008, 0.008, -0.60, -0.05).translate(0, -0.020, 0), C.steel); L(cut(plate([[-0.30, -0.034], [-0.05, -0.036], [-0.05, 0.006], [-0.30, 0.002]], 0.034, 0.006)).rotateY(-Math.PI / 2), C.wood);
    L(cut(plate([[-0.05, -0.040], [0.13, -0.044], [0.13, 0.018], [-0.05, 0.022]], 0.034, 0.004)).rotateY(-Math.PI / 2), '#8a7040'); L(cut(plate([[0.12, 0.014], [0.20, 0.004], [0.42, -0.004], [0.435, -0.106], [0.24, -0.052], [0.13, -0.046]], 0.038, 0.008)).rotateY(-Math.PI / 2), C.wood);
    L(strap([[-0.02, -0.044], [-0.005, -0.082], [0.10, -0.088], [0.135, -0.052]].map(([z, y]) => [V(0, y, z), V(0, -1, 0.1)]), 0.012, 0.006), C.steel);
    for (const [z, r, c] of [[0.24, 0.034, C.wrap2], [0.275, 0.037, C.wrap], [0.31, 0.041, C.wrap2], [-0.16, 0.030, C.wrap], [-0.20, 0.029, C.wrap2], [-0.44, 0.021, C.wrap2], [-0.47, 0.020, C.wrap]]) { const cy = z > 0 ? -0.024 - (z - 0.24) * 0.32 : -0.012; L(skin([[-0.022, 0.92], [-0.017, 1.06], [0.017, 1.04], [0.022, 0.9]].map(([d, k]) => Array.from({ length: 7 }, (_, j) => { const a = (j / 7) * TAU; return V(Math.sin(a) * Math.min(0.024, r) * k, cy + Math.cos(a) * r * k, z + d + 0.008 * Math.cos(a)); })), { crease: 40 }), c); }
    const e = F.at(0, -0.05, 0.30); for (const [dx, l] of [[0, 0.16], [0.03, 0.11]]) add('rags', strip([e.clone().add(V(dx, 0, 0)), e.clone().add(V(dx + 0.025, -l * 0.5, -0.01)), e.clone().add(V(dx + 0.05, -l, 0.0))], V(0.3, 0, 1), 0.026, 0.012), C.wrap); }

  // ---- the neckerchief: loose round the neck, over the poncho, two long ends down his left side
  add('kerchief', skin([[0.076, 0.020], [0.092, 0.030], [0.102, 0.018], [0.100, -0.002], [0.084, -0.012]].map(([r, y], i) => Array.from({ length: 16 }, (_, j) => { const a = (j / 16) * TAU, c = Math.cos(a); const q = V(Math.sin(a) * (r + 0.004 * Math.sin(a * 5 + i)), 1.560 + y - 0.034 * Math.max(0, c) + 0.012 * Math.max(0, -c) + 0.004 * Math.sin(a * 4 + i * 1.4), c * r * 1.02 - 0.004 + 0.012 * Math.max(0, c)); return J.body(q.x, q.y, q.z); })), { crease: 34 }), (p, n, i) => (i % 9 === 4 ? C.red2 : C.red));
  { const k = J.body(0.066, 1.540, 0.090); add('kerchief', new THREE.IcosahedronGeometry(0.021, 0), C.red, new THREE.Matrix4().makeTranslation(k.x, k.y, k.z)); for (const [dx, dz, l, w] of [[0.030, 0.034, 0.25, 0.052], [0.078, 0.016, 0.20, 0.046]]) add('kerchief', strip([k, k.clone().add(V(dx * 0.5, -l * 0.3, dz)), k.clone().add(V(dx + 0.012, -l * 0.62, dz + 0.012)), k.clone().add(V(dx * 1.3 - 0.006, -l, dz + 0.004))], V(1, 0, -0.35), w * 0.4, w, 0.004), C.red); }

  // ---- the head, the hair, the beard, the hat
  const HF = J.head, hm = HF.matrix(S);
  pile.tag = 'head'; { const nk = (y, r, z) => Array.from({ length: 10 }, (_, j) => { const a = (j / 10) * TAU; return J.neck.clone().lerp(HF.o, clamp((y + 0.02) / 0.08)).add(V(Math.sin(a) * r, y - 0.02, Math.cos(a) * r * 1.05 + z)); }); pile.add('skin', skin([nk(-0.02, 0.055, -0.004), nk(0.05, 0.049, -0.012), nk(0.11, 0.050, -0.020)]), tone.dark); }
  pile.add('skin', headSkin(who), '#ffffff', hm); for (const s of [1, -1]) pile.add('skin', ear(who, s), tone.warm, hm);
  const H = (pts, rad, s, o = {}, c = 0) => add('hair', lock(pts, rad, s, { n: 6, crease: 62, ...o }), C.hair[c], hm);
  for (const s of [1, -1]) {
    // the beard: three locks a side, the middle ones longest; the moustache lies over them
    H([[8, 32, 84], [11, 4, 92], [9, -44, 94], [14, -84, 90], [4, -118 - (s > 0 ? 16 : 0), 90]], [[0, 9, 11], [0.3, 15, 15], [0.65, 11, 12], [1, 1, 1]], s, { steps: 6 }, 0);
    H([[27, 30, 74], [29, 0, 82], [30, -40, 84], [19, -76, 88], [22, -98, 86]], [[0, 9, 11], [0.35, 15, 14], [0.7, 9, 9], [1, 1, 1]], s, { steps: 6 }, 1);
    H([[45, 46, 54], [47, 10, 62], [44, -26, 70], [32, -56, 78], [34, -76, 76]], [[0, 9, 13], [0.4, 14, 14], [0.7, 9, 9], [1, 1, 1]], s, { steps: 6 }, 0);
    H([[0, 60, 94], [13, 57, 93], [27, 45, 86], [36, 22, 78], [34, -6, 80]], [[0, 6, 9], [0.3, 9, 11], [0.7, 6.5, 8], [1, 1, 1]], s, { steps: 6 }, 2);
    // the hair: before the ear into the beard, over the ear to the shoulder, behind
    H([[60, 132, 42], [66, 96, 38], [67, 52, 38], [60, 8, 50], [50, -30, 62]], [[0, 7, 14], [0.35, 10, 16], [0.75, 11, 14], [1, 1, 1]], s, { up: [0.75, 0, 0.7], steps: 6 }, 1);
    H([[68, 142, 2], [77, 100, 2], [84, 44, 2], [94, -12, 12], [88, -62, 26], [98, -96, 26]], [[0, 9, 20], [0.35, 15, 24], [0.7, 16, 18], [1, 1, 1]], s, { up: [0.9, 0, 0.45], steps: 7 }, 0);
    H([[50, 140, -58], [58, 88, -68], [64, 28, -72], [74, -34, -66], [62, -88, -66]], [[0, 10, 24], [0.4, 15, 26], [0.75, 13, 17], [1, 1, 1]], s, { up: [0.6, 0, -1], steps: 5 }, 1);
    H([[18, 140, -90], [20, 84, -96], [20, 22, -96], [26, -42, -88], [14, -104, -86]], [[0, 10, 22], [0.4, 14, 24], [0.75, 12, 17], [1, 1, 1]], s, { up: [0, 0, -1], steps: 5 }, 0);
  }
  const wob = (a) => 0.010 * Math.sin(a * 3 + 1) + 0.006 * Math.sin(a * 5 + 2);
  const HT = hat({ n: 18, rx: 0.0815, rz: 0.099, reach: (a) => 2.30 + 0.12 * Math.sin(a * 2 + 0.7) + 0.05 * Math.sin(a * 5) - (Math.abs(a - 1.9) < 0.17 ? 0.30 : 0), lift: (a, k) => -0.058 * k ** 1.7 * (0.35 + 0.65 * Math.sin(a) ** 2) + wob(a) * k + 0.012 * k * Math.max(0, Math.cos(a)), under: [0.5], over: [0.5], pinch: 0.22, pit: 0.030, lean: -0.10, crown: [[0.004, 1, 1], [0.034, 0.97, 0.97], [0.080, 0.92, 0.94], [0.118, 0.80, 0.84, 0.004, -0.006], [0.134, 0.58, 0.64, 0.020, -0.012]], crease: 34 });
  const hf = new Frame(HF.at(0, 0.146 * S, -0.010), HF.q.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-6 * DEG, 0, 3 * DEG))));
  add('hat', HT.g, (p, n, i) => (i % 13 === 5 ? C.hat2 : C.hat), hf.matrix(1.0)); add('hat', skin([[0.003, 1.03], [0.030, 1.01]].map(([h, s]) => Array.from({ length: 18 }, (_, j) => { const a = (j / 18) * TAU; return V(0.0815 * s * Math.sin(a), h - 0.10 * 0.099 * Math.cos(a) * 0.9, 0.099 * s * Math.cos(a)); }))), C.band, hf);
  { const e = hf.at(0.084, 0.018, -0.03); add('hat', plate([[0, -0.004], [0.03, 0.030], [0.05, 0.085], [0.046, 0.13], [0.026, 0.10], [0.008, 0.045]], 0.003).rotateY(Math.PI / 2 + 0.5), '#8f8a7e', new Frame(e, hf.q)); }
  pile.tag = 'gun'; revolver(pile, 'cloth', J.gun);

  const face = headPicture(who, tone, 1024), fg = face.getContext('2d'); fg.fillStyle = '#fff'; fg.fillRect(0, 1018, 6, 6);
  const ft = new THREE.CanvasTexture(face); ft.colorSpace = THREE.SRGBColorSpace; ft.anisotropy = 8;
  const root = pile.build({ skin: outlawPaint({ name: 'skin', map: ft, steps: STEPS.skin }), cloth: outlawPaint({ name: 'cloth', steps: STEPS.cloth, side: THREE.DoubleSide }) }, 'rags');
  root.userData.face = HF.at(0, 0.0, 0).toArray(); root.userData.pictures = { head: face };
  return root;
}

/** A loose end of cloth: a flat strip along places, `way` across it, from w0 wide to w1, its end cut slanting. */
function strip(pts, way, w0, w1, wave = 0) {
  const c = new THREE.CatmullRomCurve3(pts), n = pts.length * 2 - 1;
  return skin(Array.from({ length: n + 1 }, (_, i) => { const t = i / n, p = c.getPoint(t), T = c.getTangent(t), s = way.clone().addScaledVector(T, -way.dot(T)).normalize(), w = lerp(w0, w1, smooth(t, 0, 0.6)) / 2, o = T.clone().cross(s).multiplyScalar(w * 0.35 + wave * Math.sin(i * 1.9)); return [p.clone().addScaledVector(s, -w).addScaledVector(T, i === n ? 0.02 : 0), p.clone().add(o), p.clone().addScaledVector(s, w)]; }), { open: true, crease: 34 });
}
