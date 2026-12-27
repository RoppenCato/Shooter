// A man taken off his feet who is not dead: the rope pulls him over towards you, onto his face, and drags him; or a blow
// with the barrel sits him down and lays him on his back. He lies, he shakes his head, he pushes himself up and stands.
//   GOES     the two ways down, in the form of the falls of gang-motion.js (his middle comes to lie where he stood)
//   makeDown()   d.go({ how, side });  d.step(dt, s, p, { v, hurt, time }) lays it over the stance p;  s.down: seconds he still
//                lies, s.downLen: how long in all.  d.on: null or { t, how, side, rise (0 to 1), keep (1 lying, 0 standing) }
// Virgil, AD, 2026-12-27.
import { smooth, lerp, clamp } from './gang-frame.js';

const H = (at, fingers = [0, -1, 0.2], back = [1, 0, 0.3], on = 'chest') => ({ at, fingers, back, on }), W = (at, fingers, back) => H(at, fingers, back, 'world');
/** How long he takes to get up, at most. Hank, SD's sound of it begins as long before he stands. */
export const RISE = 0.95;

export const GOES = {
  // the loop closes round his arms and pulls: the chest goes first, the head is left behind, the boots leave the ground
  rope: { drop: 9, down: 0.36, keys: [
    { t: 0.07, hips: [0, 0.90, 0.05, 0, 14, 0], chest: [0, 30, 0], head: [0, -26, 0], footL: [0.11, -0.03, 10, 0, 6], footR: [-0.12, -0.10, -12, 0, 22], R: H([-0.27, -0.30, 0.15], [0.1, -0.7, 0.7], [-0.9, 0.2, 0.2]), L: H([0.25, -0.24, 0.20], [-0.3, -0.2, 0.9], [0.9, 0.3, 0.2]) },
    { t: 0.20, hips: [0, 0.66, 0.08, 2, 54, 3], chest: [-3, 64, -3], head: [0, 12, 0], footL: [0.12, -0.46, 8, 0.24, 66], footR: [-0.13, -0.58, -8, 0.34, 82], R: H([-0.27, -0.14, 0.22], [0.2, 0.3, 0.9], [-0.9, 0.3, 0.1]), L: H([0.22, -0.06, 0.26], [-0.3, 0.5, 0.8], [0.8, 0.5, 0.2]) },
    { t: 0.36, hips: [0.01, 0.17, 0.04, 4, 86, 2], chest: [-5, 90, -1], head: [8, 44, 3], footL: [0.15, -0.80, 14, 0.26, 116], footR: [-0.17, -0.80, -16, 0.34, 110], R: H([-0.33, 0.14, 0.09], [0.15, 1, 0.1], [0, 0.1, -1]), L: H([0.25, 0.24, 0.10], [-0.3, 1, 0.1], [0.1, 0.1, -1]) },
    { t: 0.50, hips: [0.01, 0.20, 0.03, 4, 82, 2], chest: [-5, 80, 0], head: [10, 34, 4], footL: [0.16, -0.83, 16, 0.15, 136], footR: [-0.19, -0.83, -18, 0.18, 132], R: H([-0.34, 0.15, 0.13], [0.15, 1, 0.05], [0, 0.1, -1]), L: H([0.24, 0.25, 0.14], [-0.3, 1, 0.05], [0.1, 0.1, -1]) },
    { t: 0.74, hips: [0.02, 0.135, 0.02, 6, 88, 1], chest: [-6, 88, 0], head: [20, 60, 6], footL: [0.17, -0.85, 22, 0.13, 158], footR: [-0.20, -0.85, -24, 0.13, 158], R: H([-0.35, 0.16, 0.06], [0.15, 1, 0], [0, 0.1, -1]), L: H([0.26, 0.22, 0.06], [-0.35, 1, 0], [0.1, 0.1, -1]) },
  ], up: [ // from here in parts of the getting up, 0 to 1; the hands on the ground, a knee under him, a boot, and up
    { t: 0.24, hips: [0.02, 0.22, 0.00, 5, 72, 1], chest: [-4, 50, 1], head: [6, 26, 2], footL: [0.17, -0.80, 18, 0.13, 118], footR: [-0.18, -0.80, -18, 0.13, 118], R: W([-0.27, 0.075, 0.36], [0.15, -0.12, 1], [-0.2, 1, 0.1]), L: W([0.25, 0.055, 0.38], [-0.15, -0.08, 1], [0.1, 1, 0.1]) },
    { t: 0.50, hips: [0.00, 0.47, -0.05, 6, 44, 3], chest: [-6, 52, 2], head: [-2, 14, 0], footL: [0.13, 0.12, 10, 0.02, 0], footR: [-0.13, -0.50, -10, 0.11, 72], R: W([-0.24, 0.12, 0.34], [0.12, -0.35, 1], [-0.3, 1, 0.3]), L: W([0.15, 0.50, 0.20], [-0.5, -0.5, 0.6], [0.3, 0.8, 0.5]) },
    { t: 0.76, hips: [-0.01, 0.73, -0.01, 5, 26, 2], chest: [-6, 34, 1], head: [-4, 0, 0], footL: [0.13, 0.12, 12, 0, 0], footR: [-0.13, -0.26, -14, 0.08, 40], R: H([-0.26, -0.28, 0.22], [0.1, -0.4, 0.9], [-0.7, 0.6, 0.1]), L: W([0.16, 0.62, 0.20], [-0.4, -0.7, 0.5], [0.3, 0.6, 0.7]) },
    { t: 1.00, hips: [0, 0.89, 0.00, 2, 8, 0], chest: [-4, 14, 0], head: [-2, 4, 0], footL: [0.12, 0.08, 14, 0, 0], footR: [-0.12, -0.08, -16, 0, 0], R: H([-0.27, -0.26, 0.20], [0, -0.5, 0.8], [-0.8, 0.5, 0.1]), L: H([0.27, -0.33, 0.12], [0.05, -0.9, 0.5], [0.9, 0.1, 0.3]) },
  ] },
  // the barrel across the head: it snaps round, the knees go, he sits down hard and goes over onto his back, the boots up
  blow: { drop: 9, down: 0.40, keys: [
    { t: 0.06, hips: [0, 0.905, -0.02, 6, -2, 2], chest: [22, -8, 9], head: [58, -8, 22], footL: [0.12, 0.05, 14, 0, 0], footR: [-0.13, 0.02, -16, 0, 0], R: H([-0.32, -0.20, 0.24], [-0.2, -0.3, 0.9], [-0.8, 0.5, 0]), L: H([0.38, -0.14, 0.18], [0.4, 0.1, 0.9], [0.5, 0.8, 0]) },
    { t: 0.22, hips: [0.02, 0.56, -0.12, 10, -26, 6], chest: [26, -34, 14], head: [52, -22, 24], footL: [0.14, 0.22, 16, 0.04, -14], footR: [-0.16, 0.30, -20, 0.10, -22], R: H([-0.42, 0.06, 0.22], [-0.5, 0.3, 0.7], [-0.6, 0.7, 0]), L: H([0.44, 0.02, 0.10], [0.7, 0.1, 0.4], [0.2, 0.9, 0]) },
    { t: 0.40, hips: [0.03, 0.15, -0.16, 10, -74, 5], chest: [18, -84, 8], head: [34, -62, 14], footL: [0.18, 0.60, 22, 0.32, -40], footR: [-0.19, 0.58, -24, 0.44, -52], R: flat(-1, 0.44, 0.22, -0.02), L: flat(1, 0.48, 0.12, -0.02) },
    { t: 0.55, hips: [0.03, 0.17, -0.18, 9, -80, 3], chest: [14, -82, 5], head: [26, -64, 12], footL: [0.20, 0.66, 28, 0.14, -62], footR: [-0.22, 0.50, -30, 0.22, -40], R: flat(-1, 0.45, 0.22, 0.03), L: H([0.30, 0.10, 0.20], [-0.4, 0.8, 0.3], [0.2, 0.3, 1]) },
    { t: 0.86, hips: [0.02, 0.125, -0.19, 8, -87, 1], chest: [10, -88, 2], head: [22, -78, 10], footL: [0.21, 0.70, 40, 0.03, -76], footR: [-0.24, 0.34, -30, 0, -4], R: flat(-1, 0.44, 0.20, -0.07), L: H([0.135, 0.255, 0.155], [-0.62, 0.62, -0.15], [0.35, 0.2, 1]) },
  ], up: [ // he sits up on his left hand, draws his boots in, gets over them, and up
    { t: 0.28, hips: [0.03, 0.155, -0.20, 6, -34, 3], chest: [8, -22, 5], head: [4, 14, 4], footL: [0.17, 0.42, 20, 0.01, -8], footR: [-0.19, 0.24, -22, 0, 0], R: H([-0.28, -0.16, 0.30], [0.1, -0.2, 1], [-0.6, 0.8, 0]), L: W([0.36, 0.055, -0.44], [0.45, -0.08, -0.85], [0.1, 1, 0]) },
    { t: 0.52, hips: [0.04, 0.32, -0.16, 6, 10, 5], chest: [2, 38, 6], head: [0, 12, 0], footL: [0.16, 0.16, 16, 0, 0], footR: [-0.16, 0.06, -18, 0.05, 26], R: H([-0.25, -0.18, 0.28], [0.1, -0.2, 1], [-0.7, 0.7, 0]), L: W([0.34, 0.09, -0.24], [0.4, -0.35, -0.7], [0.4, 0.9, 0]) },
    { t: 0.78, hips: [0.01, 0.68, -0.09, 4, 26, 2], chest: [-4, 38, 2], head: [-2, 2, 0], footL: [0.14, 0.12, 14, 0, 0], footR: [-0.14, -0.02, -18, 0.01, 6], R: H([-0.26, -0.26, 0.24], [0.1, -0.4, 0.9], [-0.7, 0.6, 0.1]), L: W([0.19, 0.60, 0.17], [-0.4, -0.7, 0.5], [0.3, 0.6, 0.7]) },
    { t: 1.00, hips: [0, 0.89, 0.00, 2, 8, 0], chest: [-4, 14, 0], head: [-2, 4, 0], footL: [0.12, 0.08, 14, 0, 0], footR: [-0.12, -0.04, -16, 0, 0], R: H([-0.27, -0.26, 0.20], [0, -0.5, 0.8], [-0.8, 0.5, 0.1]), L: H([0.27, -0.33, 0.12], [0.05, -0.9, 0.5], [0.9, 0.1, 0.3]) },
  ] },
};
// a long gun does not stand up out of his fist when he lies: it lies beside him, along his arm (roped) or his leg (struck down)
const G = (at, aim) => ({ at, aim, on: 'world' }), LONG = { rope: { fall: [null, null, G([-0.36, 0.10, 0.62], [10, -4, -50]), G([-0.36, 0.08, 0.62], [9, -3, -64]), G([-0.36, 0.045, 0.62], [8, 0, -78])], up: [G([-0.31, 0.055, 0.48], [6, 0, -62])] }, blow: { fall: [null, null, G([-0.45, 0.13, -0.24], [-20, -10, -55]), G([-0.44, 0.07, -0.24], [-17, -3, -72]), G([-0.43, 0.045, -0.25], [-15, 0, -82])], up: [] } };
function flat(s, x, y, z) { return H([s * x, y, z], [s * 0.7, 0.25, 0.1], [0, -0.2, 1]); }
// shot as he lies: a jolt goes through him and he lets go; nothing more
const still = (K, at, jolt) => ({ drop: 0.05, down: 0.10, soft: 0.16, keys: [
  { ...K, t: 0.07, hips: K.hips.map((v, i) => v + (i === 1 ? 0.05 : 0)), chest: K.chest.map((v, i) => v + (i === 1 ? jolt : 0)), head: K.head.map((v, i) => v + (i === 1 ? jolt * 2 : 0)) },
  { ...K, t: 0.45, chest: [K.chest[0], at, K.chest[2]], head: [K.head[0] + 34, K.head[1] + (at > 0 ? 22 : -10), K.head[2] + 4] },
] });
export const STAYS = { rope: still(GOES.rope.keys.at(-1), 91, -10), blow: { ...still(GOES.blow.keys.at(-1), -91, 10) } };
STAYS.blow.keys[1].L = flat(1, 0.46, 0.10, -0.07);

const LISTS = ['hips', 'chest', 'head', 'footL', 'footR'], six = (a) => (a.length < 5 ? a : [...a, 0, 0].slice(0, 6));
/** The getting up at u (0 lying, 1 standing): the keys joined by a curve with no stop in it; the hands from place to place. */
function rising(G, u) {
  const K = [{ ...G.keys.at(-1), t: 0 }, ...G.up], n = K.length; let i = 0; while (i < n - 2 && K[i + 1].t < u) i++;
  const a = K[i], b = K[i + 1], p = K[i - 1] ?? a, q = K[i + 2] ?? b, h = b.t - a.t, k = clamp((u - a.t) / h), k2 = k * k, k3 = k2 * k, out = {};
  const slope = (x0, x1, x2, h0, h1) => { const l = (x1 - x0) / h0, r = (x2 - x1) / h1; return l * r <= 0 ? 0 : (2 * l * r) / (l + r); }; // never past a key
  for (const c of LISTS) { const A = six(a[c]), B = six(b[c]), P = six(p[c]), Q = six(q[c]); out[c] = A.map((v, j) => { const ma = p === a ? 0 : slope(P[j], v, B[j], a.t - p.t, h), mb = q === b ? 0 : slope(v, B[j], Q[j], h, q.t - b.t); return (2 * k3 - 3 * k2 + 1) * v + (-2 * k3 + 3 * k2) * B[j] + (k3 - 2 * k2 + k) * h * ma + (k3 - k2) * h * mb; }); }
  const e = k2 * (3 - 2 * k); out.hands = (s) => [[1, a[s]], [e, b[s]]]; return out;
}

export function makeDown(readFall, long = false) {
  let on = null, u = 0, out = 0, pulled = 0, gone = 0, bump = 0; const mir = (a) => a.map((v, i) => (i === 0 || i === 3 || i === 5 ? -v : v)), three = (a) => [-a[0], a[1], -a[2]], foot = (a) => [-a[0], a[1], -a[2], a[3], a[4], -(a[5] ?? 0)], hand = (h) => ({ ...h, at: [-h.at[0], ...h.at.slice(1)], fingers: [-h.fingers[0], ...h.fingers.slice(1)], back: [-h.back[0], ...h.back.slice(1)] });
  return {
    get on() { return on; },
    go({ how = 'rope', side = 1 } = {}) { on = { t: 0, how, side: how === 'blow' ? side : 1, rise: 0, keep: 1, w: 0, landed: false }; u = out = pulled = gone = bump = 0; },
    step(dt, s, p, { v = 0, hurt = { w: 0 }, time = 0 } = {}) {
      if (!on) return null; const G = GOES[on.how], left = s.down ?? 0, len = Math.min(RISE, Math.max(0.35, (s.downLen ?? 2.4) * 0.55)); on.t += dt; on.landed = false;
      if (on.t >= G.down && on.t - dt < G.down) on.landed = true;
      const to = clamp(1 - left / len); u = left <= 0 ? 1 : to >= u ? to : Math.max(to, u - 3 * dt); // struck down again as he rises: he sinks back
      if (left <= 0) { out += dt / 0.2; if (out >= 1) { on = null; return null; } } else out = 0;
      const w = smooth(on.t, 0, 0.07) * (1 - smooth(out)), rise = u > 0, f = rise ? rising(G, u) : readFall(G, on.t), lie = rise ? 1 - smooth(u, 0, 0.35) : smooth(on.t, G.down * 0.6, G.down + 0.1);
      pulled += ((v > 1.2 && !rise ? 1 : 0) - pulled) * (1 - Math.exp(-(v > 1.2 ? 20 : 7) * dt)); gone += v * dt; const d = pulled * lie, m = on.how === 'blow' && on.side < 0;
      const q = {}; for (const c of LISTS) q[c] = six(f[c]).slice(); let R = rise ? f.hands('R') : [[1, f.R]], L = rise ? f.hands('L') : [[1, f.L]];
      // breath, and what the ground does to a man who is dragged over it: he bumps along, the chin up, the legs trailing and kicking
      const br = Math.sin(time * 4.2) * lie; q.chest[1] += 0.8 * br; q.hips[1] += 0.003 * br; bump = Math.abs(Math.sin(gone * 3.1)) * 0.6 + 0.4 * Math.abs(Math.sin(gone * 5.3 + 1));
      q.hips[1] += 0.045 * bump * d; q.chest[1] -= (9 + 6 * bump) * d; q.head[1] -= 20 * d; q.hips[3] += 7 * Math.sin(gone * 2.1) * d; q.hips[5] += 5 * Math.sin(gone * 1.7) * d;
      q.footL[0] += 0.05 * d + 0.05 * d * Math.sin(gone * 2.6); q.footR[0] -= 0.05 * d + 0.05 * d * Math.sin(gone * 2.2 + 2); q.footL[3] += 0.14 * d * Math.max(0, Math.sin(gone * 3.4)); q.footR[3] += 0.14 * d * Math.max(0, Math.sin(gone * 3.4 + 2.6)); q.footL[1] -= 0.03 * d; q.footR[1] -= 0.03 * d;
      if (long && !rise) { const K = G.keys, A = LONG[on.how].fall, i = K.findIndex((k) => k.t > on.t), a = i < 0 ? A.at(-1) : A[Math.max(0, i - 1)], b = i < 0 ? a : A[i], e = i < 1 ? 1 : smooth(on.t, K[i - 1].t, K[i].t); if (a) R = [...R, [1, a]]; if (b && b !== a) R = [...R, [e, b]]; }
      if (long && rise) { const A = [LONG[on.how].fall.at(-1), ...LONG[on.how].up], T = [0, ...G.up.map((k) => k.t)], n = A.length; A.forEach((h, i) => { R = [...R, [i ? smooth(u, T[i - 1], T[i]) : 1, h]]; }); R = [...R, ...f.hands('R').map(([k, h], i) => [i ? k * smooth(u, T[n - 1], T[n]) : smooth(u, T[n - 1], T[n]), h])]; }
      if (d > 0.01) L = [...L, [d, H([0.075, 0.27, 0.19], [-0.5, 0.75, 0.3], [0.5, 0.5, -0.6])]]; // his free hand is at the rope
      if (hurt.w > 0.02) { q.chest[1] += (on.how === 'rope' ? -9 : 8) * hurt.w; q.hips[1] += 0.04 * hurt.w; q.head[0] += 18 * hurt.w; }
      // lying, before he gets up, he shakes his head clear
      const shake = smooth(on.t, G.down + 0.35, G.down + 0.6) * lie * (1 - pulled); q.head[0] += 13 * Math.sin(on.t * 9) * shake * smooth(left, len + 0.75, len + 0.45); q.head[1] -= (on.how === 'rope' ? 14 : -10) * shake * smooth(left, len + 0.6, len);
      if (m) { q.hips = mir(q.hips); for (const c of ['chest', 'head']) q[c] = three(q[c]); [q.footL, q.footR] = [foot(q.footR), foot(q.footL)]; if (long) L = L.map((x) => x); else [R, L] = [L, R].map((h) => h.map(([k, x]) => [k, hand(x)])); }
      const mix = (a, b, k) => b.map((x, i) => lerp(a?.[i] ?? 0, x, k)), knee = 0.9 * lie, front = on.how === 'rope';
      p.hips = mix(p.hips, q.hips, w); p.chest = mix(p.chest, q.chest.slice(0, 3), w); p.head = mix(p.head, q.head.slice(0, 3), w); p.footL = mix(p.footL, q.footL, w); p.footR = mix(p.footR, q.footR, w);
      p.kneeL = mix(p.kneeL ?? [0.1, 0, 1], front ? [0.30, -0.5 * lie, 1 - 0.6 * lie] : [0.30, knee, 1 - 0.5 * lie], w); p.kneeR = mix(p.kneeR ?? [-0.1, 0, 1], front ? [-0.30, -0.5 * lie, 1 - 0.6 * lie] : [-0.30, knee, 1 - 0.5 * lie], w);
      p.handR = [...(p.handR ?? []), ...R.map(([k, h]) => [k * w, h])]; p.handL = [...(Array.isArray(p.handL) ? p.handL : [[1, p.handL]]), ...L.map(([k, h]) => [k * w, h])];
      const eb = front ? [0.55, -0.8, -0.35] : [0.35, -1, -0.25], ew = smooth(on.t, 0.1, G.down) * (rise ? 1 - smooth(u, 0.05, 0.4) : 1), el = [0.8, -0.35, -0.55].map((x, i) => lerp(x, eb[i], ew)); // his elbows: to his feet as he lies, out and back as he gets up
      p.elbowR = mix(p.elbowR ?? [-0.5, -0.5, -0.5], [-el[0], el[1], el[2]], w); p.elbowL = mix(p.elbowL ?? [0.5, -0.5, -0.5], el, w);
      on.rise = u; on.low = p.hips[1]; on.w = w; on.lie = lie * w; on.keep = rise ? 1 - smooth(u, 0.2, 0.9) : 1; on.skirt = front ? [-20, -6, -6, -20] : [-6, -20, -20, -6]; return on;
    },
  };
}
