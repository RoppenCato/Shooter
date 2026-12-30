// The birch broom: a crooked hazel shaft with its knots left on, two hands of birch twigs bound to it with three withies, worn
// to one side by years of one woman's sweeping. Two hands, wide sweeps turn about, and a low one that takes the legs away
// under a man. The twigs bend after it. The game knows it as `broom`.   Virgil, AD, 2026-12-30.
import * as K0 from './arms-kit.js';
import { swing, onShaft, rod } from './arms-swing.js';
import { rng } from './boot.js';
const { Sheet, PAINT, bench, limb, wears, loft, squircle, K, ring, V, DEG, TAU } = K0;

const HAZEL = { base: '#7d5d3f', dark: '#54392a', light: '#94734f', worn: '#b3936a' }, HEAD = 505; // where the twigs are bound on
export const HELD = { at: [0.185, -0.145, -0.50], turn: [-34, 40, 12] };
function paint() {
  const S = new Sheet(1871, { twig: '#5b392c', twigDark: '#3b2521', twigPale: '#83593c', tip: '#a27648', withy: '#a8895a', withyDark: '#6f5537', leaf: '#8a7a35' });
  S.region('shaft', [-260, 560], [-20, 20], [0, 0, 1024, 150], (g, R, b) => {
    PAINT.wood(g, R, b, HAZEL, { n: 40 }); // where the bark is still on, grey-brown; where the hands go, bright
    for (let i = 0; i < 26; i++) { g.fillStyle = R() < 0.6 ? '#6a5545' : '#5a4637'; g.globalAlpha = 0.6; PAINT.blob(g, 60 + R() * 60 + R() * 390, R.range(-18, 18), R.range(2.5, 6), 0.6, 9, 4); } g.globalAlpha = 0.5; g.fillStyle = HAZEL.worn; for (const z of [0, -150]) PAINT.blob(g, z, 4, 11, 0.5, 13, 4.6); g.globalAlpha = 1;
    for (const [z, y] of [[92, 6], [148, -8], [330, 5], [418, -4]]) { g.fillStyle = '#3b271c'; g.beginPath(); g.ellipse(z, y, 5, 3.4, 0.3, 0, 7); g.fill(); g.fillStyle = '#9a7a55'; g.beginPath(); g.ellipse(z, y, 2.6, 1.7, 0.3, 0, 7); g.fill(); }
    g.strokeStyle = '#33211a'; g.lineWidth = 1.6; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(200 + i * 7, -5 + (i % 3)); g.lineTo(202 + i * 7, 10); g.stroke(); } // notched: seven of them
  });
  return S;
}
function build() {
  const B = bench(paint()), R = rng(77); B.node('twigs', [0, 0, HEAD]);
  B.add('gun', 'walnut', wears('shaft', limb([[-238, 3, 9, 9, 2.2], [-234, 3, 13.4, 13, 2.2], [-150, -2, 13, 12.6, 2.2], [-40, 1.4, 13.6, 13, 2.2], [40, 0, 13, 12.6, 2.2], [92, -1.4, 14.6, 13.8, 2.2], [150, -2.4, 13.2, 12.8, 2.2], [232, 0, 13.2, 12.8, 2.2], [330, 3, 14.6, 13.8, 2.2], [420, 2.4, 13, 12.6, 2.2], [560, 0, 12, 12, 2.2]], { sides: 9 })));
  // the bundle: a dark heart so nothing shows through, and round it twigs, each with its own lean, worn short on the left side
  const rings = [[HEAD - 46, 18, 17], [HEAD - 10, 29, 25], [HEAD + 40, 29, 25], [HEAD + 110, 40, 32], [HEAD + 210, 56, 42], [HEAD + 262, 44, 32]].map(([z, w, h]) => Array.from({ length: 12 }, (_, j) => { const [p, q] = squircle((j / 12) * TAU, 2); return V(p * w, q * h, z + 8 * Math.sin(j * 2.3)); }));
  B.add('twigs', 'walnut', wears('#twigDark', loft(rings, { startFlat: true, endFlat: true })));
  const byKind = {}; for (let i = 0; i < 74; i += K0.isLow() ? 1.7 : 1) {
    const a = (i / 74) * TAU * 5 + R() * 0.5, out = 0.62 + 0.38 * Math.sqrt(R()), c = Math.cos(a), s = Math.sin(a), long = (232 + 96 * R() - 38 * Math.max(0, c)) * (0.86 + 0.14 * out), w = 0.72 + 0.6 * R(), flare = 1 + 1.25 * out + 0.4 * (R() - 0.5), side = (R() - 0.5) * 26;
    const pts = [[c * 17, s * 15, HEAD - 58 - R() * 16], [c * 29, s * 25, HEAD - 6], [c * 30.5 * (0.9 + out * 0.12), s * 26.5, HEAD + 34], [c * 24 * flare + side * 0.4, s * 18 * flare, HEAD + 40 + long * 0.55], [c * 25 * flare + side, s * 19 * flare + (R() - 0.6) * 12, HEAD + 40 + long]];
    const kind = ['twig', 'twig', 'twigPale', 'twigDark'][Math.floor(R() * 4)]; (byKind[kind] ??= []).push(rod(pts, [2.6 * w, 3.2 * w, 3.2 * w, 2.5 * w, 0.7], 3, 5));
    if (i % 3 === 0) (byKind.tip ??= []).push(rod([pts[3], [pts[4][0] * 0.96 + 14 * (R() - 0.5), pts[4][1] + 12 * (R() - 0.5), pts[4][2] - 16 + 40 * R()]], [1.7, 0.4], 3, 2));
  }
  for (const [k, list] of Object.entries(byKind)) B.add('twigs', 'walnut', ...list.map((g) => wears(`#${k}`, g)));
  // three withies round it, each wound twice, its end tucked under
  const band = (z, w, h) => { const pts = Array.from({ length: 27 }, (_, i) => { const a = (i / 26) * TAU * 2; return [Math.cos(a) * w, Math.sin(a) * h, z + (i / 26) * 11 - 5]; }); return rod(pts, () => 4, 4, 26); };
  B.add('twigs', 'walnut', wears('#withy', band(HEAD - 34, 26, 23)), wears('#withy', band(HEAD - 2, 33, 29)), wears('#withyDark', band(HEAD + 34, 34.6, 30.4)), wears('#withy', rod([[20, 24, HEAD - 6], [30, 32, HEAD + 6], [26, 40, HEAD + 26]], [3.4, 3.2, 1.6], 4, 4)));
  B.add('twigs', 'walnut', ...[[0.6, 120], [2.4, 176], [4.1, 90], [5.2, 200]].map(([a, d]) => wears('#leaf', K0_leaf(Math.cos(a) * 44, Math.sin(a) * 34, HEAD + d, a)))); // a few dry leaves still on
  return B;
}
import * as THREE from 'three';
function K0_leaf(x, y, z, a) { const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 7, 3, 10, 0, 0, 22, 0, 0, 0, 0, 0, 22, -7, 3, 10, 0, 0, 0, 0, 0, 22, 7, 3, 10, 0, 0, 0, -7, 3, 10, 0, 0, 22], 3)); g.rotateZ(a - Math.PI / 2); g.translate(x, y, z); g.computeVertexNormals(); return g; }

const { rest, path, elbow, lean, idle } = swing(HELD);
const lag = (s, t, keys) => { s.part.twigs = K(t, keys); }; // how the twigs hang behind: [to its left side, up]
const O = [0, 0], N3 = [0, 0, 0];
const clips = {
  idle: idle(2.6, 1.1, 1.4, (s, a) => { s.part.twigs = [1.4 * Math.sin(a - 1.3), 1.6 * Math.sin(a - 0.9)]; }),
  // From over the right shoulder, flat across the whole picture and out on the left. It lands at 0.16.
  fire: { len: 0.45, moments: { hit: 0.16 }, fn(s, t) {
    path(s, t, [[0, null, null], [0.07, [0.265, -0.105, -0.37], [-78, 28, -28], 'out'], [0.085, [0.268, -0.104, -0.365], [-80, 27, -34], 'smooth'], [0.16, [0.095, -0.120, -0.50], [8, -5, -66], 'in2'], [0.21, [-0.060, -0.130, -0.44], [66, -3, -78], 'out'], [0.255, [-0.085, -0.125, -0.41], [77, 6, -76], 'smooth'], [0.45, null, null, 'smooth']]);
    lag(s, t, [[0, O], [0.07, [12, 0], 'out'], [0.135, [-14, 16], 'smooth'], [0.17, [-16, 28], 'out'], [0.235, [8, -20], 'smooth'], [0.32, [-2, 8], 'smooth'], [0.45, O, 'smooth']]);
    elbow(s, t, [[0, N3], [0.08, [0.05, 0.02, 0.06], 'out'], [0.2, [-0.08, 0, -0.08], 'in2'], [0.45, N3, 'smooth']]); lean(s, t, [[0, N3], [0.08, [0.06, 0, -0.06], 'out'], [0.2, [-0.08, 0, 0.06], 'in2'], [0.45, N3, 'smooth']]);
  } },
  // And back: from the left, the backs of his hands up.
  fireB: { len: 0.45, moments: { hit: 0.16 }, fn(s, t) {
    path(s, t, [[0, null, null], [0.07, [-0.055, -0.115, -0.42], [74, 22, 34], 'out'], [0.085, [-0.060, -0.113, -0.415], [76, 21, 40], 'smooth'], [0.16, [0.105, -0.125, -0.50], [2, -5, 66], 'in2'], [0.21, [0.235, -0.130, -0.42], [-58, -3, 62], 'out'], [0.255, [0.250, -0.128, -0.40], [-68, 8, 52], 'smooth'], [0.45, null, null, 'smooth']]);
    lag(s, t, [[0, O], [0.07, [-12, 0], 'out'], [0.135, [14, 16], 'smooth'], [0.17, [16, 28], 'out'], [0.235, [-8, -20], 'smooth'], [0.32, [2, 8], 'smooth'], [0.45, O, 'smooth']]);
    elbow(s, t, [[0, N3], [0.08, [-0.06, 0, -0.06], 'out'], [0.2, [0.05, 0, 0.03], 'in2'], [0.45, N3, 'smooth']]); lean(s, t, [[0, N3], [0.08, [-0.05, 0, 0.05], 'out'], [0.2, [0.07, 0, -0.07], 'in2'], [0.45, N3, 'smooth']]);
  } },
  // Low: down on the right, a scrape along the ground under him (0.22), and up on the left with his legs.
  alt: { len: 0.9, moments: { hit: 0.22 }, fn(s, t) {
    path(s, t, [[0, null, null], [0.10, [0.275, -0.135, -0.36], [-66, 6, -34], 'out'], [0.125, [0.275, -0.145, -0.36], [-68, -2, -42], 'smooth'], [0.22, [0.105, -0.255, -0.49], [4, -36, -58], 'in2'], [0.30, [-0.040, -0.190, -0.47], [48, -10, -70], 'out'], [0.40, [-0.070, -0.110, -0.43], [60, 34, -52], 'smooth'], [0.5, [-0.045, -0.105, -0.44], [52, 38, -40], 'smooth'], [0.9, null, null, 'smooth']]);
    lag(s, t, [[0, O], [0.10, [12, 4], 'out'], [0.19, [-16, 22], 'smooth'], [0.24, [-18, 34], 'out'], [0.34, [10, -18], 'smooth'], [0.46, [-6, 10], 'smooth'], [0.6, [3, -4], 'smooth'], [0.9, O, 'smooth']]); s.pitch += 1.8 * ring(t, 0.22, 16, 12);
    elbow(s, t, [[0, N3], [0.11, [0.05, 0, 0.05], 'out'], [0.23, [-0.06, -0.08, -0.10], 'in2'], [0.42, [-0.06, 0, -0.04], 'smooth'], [0.9, N3, 'smooth']]); lean(s, t, [[0, N3], [0.11, [0.06, 0, -0.06], 'out'], [0.23, [-0.02, -0.08, -0.04], 'in2'], [0.42, [-0.07, 0, 0.04], 'smooth'], [0.9, N3, 'smooth']]);
  } },
  // Up from under his arm, the twigs first; the left hand takes the end as it falls in place (0.2).
  draw: { len: 0.32, moments: { home: 0.2 }, fn(s, t) {
    path(s, t, [[0, [0.25, -0.60, -0.34], [-10, 66, 60]], [0.05, [0.245, -0.44, -0.37], [-14, 62, 46], 'out'], [0.17, [0.186, -0.125, -0.49], [-33, 49, 18], 'smooth'], [0.235, [0.185, -0.153, -0.50], [-35, 37, 9], 'smooth'], [0.32, null, null, 'smooth']]);
    s.L = [[0, { g: 'fore', off: [150, -160, 20], open: 1.4 }], [0.07, { g: 'fore', off: [130, -130, 10], open: 1.4 }], [0.19, 'fore', 'smooth', [0.02, 0, 0]]]; lag(s, t, [[0, [0, -12]], [0.17, [6, 14], 'smooth'], [0.24, [-4, -8], 'smooth'], [0.32, O, 'smooth']]);
  } },
};
export default {
  id: 'broom', made: '2026-12-30', name: 'the birch broom', hold: [0, 0, 0], build, rest, marks: { tip: ['twigs', [0, 0, HEAD + 280]], lip: ['twigs', [0, -30, HEAD + 200]] }, start: { R: 'grip', L: 'fore' }, elbow: { R: [-0.13, -0.24, -0.34] },
  turns: ['R', 'L'], grips: onShaft(0, -150, 13), move: { twigs: (n, v) => { const [a, b] = v || O; n.twigs.rotation.set(-b * DEG, a * DEG, 0); } }, clips,
};
