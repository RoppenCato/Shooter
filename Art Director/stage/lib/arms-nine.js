// The nine-shooter: a fat brown cylinder with nine crows flying round it, one to a chamber, in a frame of brass that is open on
// top; under its short barrel hangs a second one, thick, for a shell of shot, that tips down at the back to be loaded. The grip is
// walnut cut in squares. An ugly, handy thing a river gambler had made. Drawn for this game; no maker's gun.
// The game knows it as `nine`.   Virgil, AD, 2026-12-30.
import * as THREE from 'three';
import { Sheet, PAINT, WOODS, side, limb, wears, inFingers, POINT, V, K, add3, bump, ring, MM, TAU } from './arms-kit.js';
import { paint as wearing } from './gun.js';
import { makeSix, thumbCocks } from './arms-six.js';
import { wheelgun, wheelClips, octagon, lathe, AWAY } from './arms-wheel.js';

const R = 27.6, CY = -12, CH = 20.4, ROUNDR = TAU * R, END = 142, LOY = -17.4, LOW = 12.6, HINGE = [0, -31, 118], SHELL = 46; // the lower barrel's middle and half width; the pin it tips on
/** A crow on the wing, seen from its side: up = how high the wings are, -1 to 1. */
function crow(g, z, y, s, up, k) {
  g.save(); g.translate(z, y); g.scale(s, s); g.fillStyle = k; g.beginPath(); g.moveTo(9.6, 1.4); g.lineTo(13.6, 0.4); g.lineTo(9.4, -0.8); g.quadraticCurveTo(4, -3, -3, -1.6); g.lineTo(-11.4, -3.2); g.lineTo(-10.6, -0.8); g.lineTo(-12, 1); g.lineTo(-3, 1.4); g.quadraticCurveTo(4, 3.4, 9.6, 1.4); g.fill();
  g.beginPath(); g.moveTo(4.4, 1.2); const t = 10.5 * up; g.quadraticCurveTo(3.6, t * 0.6, -1.6, t); g.lineTo(-2.6, t * 0.86); g.lineTo(-4.4, t * 1.02); g.lineTo(-5, t * 0.8); g.lineTo(-7, t * 0.84); g.quadraticCurveTo(-5.4, t * 0.3, -3.4, 0.2); g.fill(); g.restore();
}
let kept = null;
function sheet() {
  if (kept) return kept; const S = kept = new Sheet(1871, { gold: '#ffb440', paper: '#8f4a36', paperDark: '#6c3527' });
  const brown = (g, r, b, n = 50) => { g.fillStyle = '#4a3a33'; g.fillRect(b.z0, b.y0, b.w, b.h); for (let i = 0; i < n; i++) { g.fillStyle = r() < 0.5 ? '#3a2e2b' : '#5d4a3f'; g.globalAlpha = 0.5; PAINT.blob(g, r.range(b.z0, b.z1), r.range(b.y0, b.y1), r.range(1, 3.4), 0.5, 9, 6); } g.globalAlpha = 1; }, gold = '#ffb440';
  S.region('barrel', [0, END], [-34, 22], [0, 0, 620, 240], (g, r, b) => {
    PAINT.twist(g, r, b); g.fillStyle = gold; g.fillRect(5, -40, 1.3, 70); g.fillRect(7.6, -40, 0.6, 70); g.fillRect(END - 9, -40, 1.3, 70);
    g.fillStyle = '#8b7a6c'; g.beginPath(); g.moveTo(END, 22); g.lineTo(END - 5, 22); g.lineTo(END - 2.6, 10); g.lineTo(END - 7, 0); g.lineTo(END - 3, -14); g.lineTo(END - 6, -34); g.lineTo(END, -34); g.fill();
  });
  S.region('frame', [-74, 12], [-52, 16], [0, 250, 500, 330], (g, r, b) => {
    PAINT.brass(g, r, b, { base: '#86693f', n: 46 }); const ink = '#33241a', pale = '#b99a62'; g.fillStyle = '#5b452e'; for (const [z, y, q] of [[-66, -40, 9], [-12, -45, 7], [-50, 2, 7]]) { g.globalAlpha = 0.5; PAINT.blob(g, z, y, q, 0.5, 13, 1.6); } g.globalAlpha = 1;
    // feathers, laid one over the other, from the gate back into the wrist
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3 - (i > 2); j++) { const z = -52.5 - i * 4.6, y = -40 + j * 9.4 + i * 3.1; g.save(); g.translate(z, y); g.rotate(0.62); g.fillStyle = j % 2 ? '#76592f' : '#92754a'; g.strokeStyle = ink; g.lineWidth = 0.55; g.beginPath(); g.moveTo(4, 0); g.quadraticCurveTo(-1, 4.6, -9, 0); g.quadraticCurveTo(-1, -4.6, 4, 0); g.fill(); g.stroke(); g.lineWidth = 0.35; g.beginPath(); g.moveTo(4, 0); g.lineTo(-8, 0); for (let k = 0; k < 5; k++) { g.moveTo(2 - k * 2, 0); g.lineTo(0 - k * 2, 2.2); g.moveTo(2 - k * 2, 0); g.lineTo(0 - k * 2, -2.2); } g.stroke(); g.restore(); }
    PAINT.scroll(g, -30, -44, 2.8, 1, ink, 0.45); PAINT.scroll(g, -16, -44, 2.8, -1, ink, 0.45); g.strokeStyle = pale; g.lineWidth = 0.7; g.beginPath(); g.moveTo(-60, -50.6); g.lineTo(-6, -50.6); g.stroke();
    for (const [z, y, q] of [[-43.5, -45, 2.4], [2, -34, 2.6]]) { g.fillStyle = 'rgba(30,20,18,0.6)'; g.beginPath(); g.arc(z, y, q + 0.8, 0, 7); g.fill(); g.fillStyle = '#6d7980'; g.beginPath(); g.arc(z, y, q, 0, 7); g.fill(); g.strokeStyle = '#20242c'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(z - q * 0.7, y - q * 0.5); g.lineTo(z + q * 0.7, y + q * 0.5); g.stroke(); }
  });
  S.region('cylinder', [-43, 0], [0, ROUNDR], [630, 0, 220, 900], (g, r, b) => { // unrolled: nine crows laid in gold, each with its wings a little further on than the one before
    brown(g, r, b, 60); const w = ROUNDR / 9; g.fillStyle = gold; for (const z of [-32.4, -5]) g.fillRect(z, 0, 1.1, ROUNDR); g.globalAlpha = 0.8; for (const z of [-30.4, -7]) g.fillRect(z, 0, 0.45, ROUNDR); g.globalAlpha = 1;
    for (let k = 0; k < 9; k++) { const a = (k / 9) * TAU * 2; crow(g, -19 + 1.6 * Math.sin(a * 0.5), (k + 0.6) * w, 0.86, 0.95 * Math.cos(a) || 0.2, gold); }
  }, false);
  S.region('grip', [-120, -56], [-118, -8], [0, 590, 290, 380], (g, r, b) => {
    PAINT.wood(g, r, b, WOODS.dark, { line: (z) => -60 + (z + 85) * 2.2, n: 40 }); // cut in squares, but for a smooth diamond in the middle and an edge all round
    g.save(); g.beginPath(); g.moveTo(-70, -26); g.lineTo(-63, -62); g.lineTo(-76, -70); g.lineTo(-80, -58); g.lineTo(-90, -46); g.lineTo(-82, -32); g.fill(); g.restore();
    g.save(); g.beginPath(); g.moveTo(-72, -22); g.lineTo(-67, -50); g.lineTo(-75, -74); g.lineTo(-72, -106); g.lineTo(-108, -104); g.lineTo(-96, -66); g.lineTo(-84, -34); g.closePath(); g.moveTo(-85, -58); g.lineTo(-95, -72); g.lineTo(-87, -88); g.lineTo(-76, -73); g.closePath(); g.clip('evenodd'); g.fillStyle = '#2c1f1b'; g.globalAlpha = 0.45; g.fillRect(-125, -120, 80, 120); g.globalAlpha = 1; PAINT.checks(g, [-125, -50, -120, -8], 3.1, '#1b1210', 0.7, 0.9); PAINT.checks(g, [-123.6, -50, -120, -8], 3.1, '#6b4f40', 0.35, 0.9); g.restore();
    g.fillStyle = 'rgba(20,12,10,0.7)'; g.beginPath(); g.arc(-85.4, -73, 4, 0, 7); g.fill(); g.fillStyle = '#b99a62'; g.beginPath(); g.arc(-85.4, -73, 3, 0, 7); g.fill();
  });
  S.region('brass', [-125, 140], [-122, 26], [300, 590, 320, 380], (g, r, b) => PAINT.brass(g, r, b, { base: '#86693f', n: 60 }));
  S.region('bright', [-90, 0], [-60, 26], [860, 0, 160, 230], (g, r, b) => { g.fillStyle = '#7d8688'; g.fillRect(b.z0, b.y0, b.w, b.h); for (let i = 0; i < 26; i++) { g.fillStyle = r() < 0.5 ? '#6d777b' : '#8f9899'; g.globalAlpha = 0.5; PAINT.blob(g, r.range(b.z0, b.z1), r.range(b.y0, b.y1), r.range(1.5, 5), 0.5, 9, 3); } g.globalAlpha = 1; });
  return S;
}
/** A shell of the shotguns', cut short for this barrel: brass foot, red-brown paper. */
function shell(B, name, empty) {
  const n = 10, L = [wears('#primer', lathe([[[0, -0.05], [2.6, -0.05]]], 6)), wears('#brassWorn', lathe([[[2.6, 0], [10.6, 0]], [[10.6, 0], [10.6, 1.6], [9.6, 1.9]], [[9.6, 1.9], [9.6, 12]]], n)), wears('#paper', lathe([[[9.3, 12], [9.3, SHELL - 1.5], [8.4, SHELL]]], n))];
  L.push(empty ? wears('#dark', lathe([[[8.4, SHELL], [0, SHELL - 8]]], n)) : wears('#paperDark', lathe([[[8.4, SHELL], [7.4, SHELL - 1.4]], [[7.4, SHELL - 1.4], [0, SHELL - 1.4]]], n)));
  return B.loose(name, 'brass', ...L);
}
export const GUN = wheelgun({
  CY, R, CH, n: 9, FACE: 0, holeR: 5.6, shell: { r: 5.4, L: 28, long: 38 }, top: null, wide: 21, sheet, frame: ['brass', 'frame'], guard: ['brass', 'brass'], strap: ['brass', 'brass'], horn: 'grip', muzzle: END + 1, rod: 1.05,
  barrel(B, { BORE, place }) {
    const back = -1.2; // the wall in front of the cylinder the upper barrel stands on
    B.add('gun', 'brass', wears('frame', side([[3, -50], [9, -46], [12, -36], [12, -30.4], [1.4, -30.4], [1.4, BORE + 13], [6, BORE + 14.6], [12, BORE + 13], [15, BORE], [15, BORE - 11.6], [12, BORE - 11.6], [12, -4.6], [1.4, -4.6]].slice(0, 13).filter((_, i) => i > 3), 17, { bevel: 0.8, wear: 0.6 }))); // the block round the upper barrel's foot
    B.add('gun', 'steel', wears('barrel', octagon([[12, 11.4], [END - 2, 10.6]], BORE)), wearing(octagon([[END - 2, 10.6], [END, 9.4]], BORE), () => 0.7), lathe([[[9.4, END, 0.5], [5.8, END, 0.3]], [[5.8, END, -0.6], [5.6, END - 14, -0.95]], [[5.6, END - 14, -0.95], [0, END - 14, -0.95]]], 14, 0, BORE),
      wears('barrel', lathe([[[4.8, 4], [4.8, 74], [4.4, 77.6], [2.8, 80], [0, 81]]], 10, -13.4, -3.4)));
    B.node('rodhead', [0, 0, 0], 'rod'); B.add('rod', 'steel', lathe([[[0, 62], [4, 62]], [[4, 62, 0.6], [4, 65, 0.6]], [[4, 65], [0, 65]]], 9, -18.4, -7), lathe([[[1.7, 40], [1.7, 63]]], 6, -18.4, -7));
    // the band that holds the two barrels, with the pin and the ears the lower one tips on; a bead of brass
    B.add('gun', 'brass', wears('brass', limb([[108, -5.4, 26, 13.6, 3.4], [110, -5.4, 26.8, 14.4, 3.4], [126, -5.4, 26.8, 14.4, 3.4], [128, -5.4, 26, 13.6, 3.4]], { sides: 16, upright: true })), wears('#brassWorn', new THREE.SphereGeometry(2.4, 7, 5).translate(0, BORE + 12.4, END - 6)));
    B.add('gun', 'steel', lathe([[[0, -17.4, 0.8], [3.2, -17.4, 0.6]], [[3.2, -17.4], [3.2, 17.4]], [[3.2, 17.4, 0.6], [0, 17.4, 0.8]]], 9).rotateY(Math.PI / 2).translate(0, HINGE[1], HINGE[2]));
    // ---- the lower barrel: a thick tube for shot, its mouth a little belled
    B.node('under', HINGE); const at = (runs, n) => lathe(runs, n, 0, LOY);
    B.add('under', 'steel', wears('barrel', at([[[LOW - 0.6, 7.4, 0.5], [LOW, 8.4, 0.3]], [[LOW, 8.4], [LOW - 0.8, 60], [LOW - 1, END - 20], [LOW + 0.4, END - 9]]], 18)), at([[[LOW + 0.4, END - 9, 0.5], [LOW + 1, END - 6, 0.7]], [[LOW + 1, END - 6, 0.6], [9.6, END - 6, 0.4]], [[9.6, END - 6, -0.7], [9.2, END - 24, -0.95]], [[9.2, END - 24, -0.95], [0, END - 24, -0.95]]], 18), at([[[9.7, 7.4, 0.2], [LOW - 0.6, 7.4, 0.5]], [[0, 20, -0.95], [9.7, 20, -0.95]], [[9.7, 20, -0.95], [9.7, 7.4, -0.6]]], 16));
    B.add('under', 'brass', wears('brass', side([[8, LOY - LOW + 0.6], [8, LOY - LOW - 2.4], [13, LOY - LOW - 5.4], [18, LOY - LOW - 4.4], [21, LOY - LOW + 0.6]], 9, { bevel: 0.6 })), wears('brass', at([[[LOW + 0.1, 30], [LOW + 0.9, 31]], [[LOW + 0.9, 31], [LOW + 0.9, 36]], [[LOW + 0.9, 36], [LOW + 0.1, 37]]], 16)));
    B.node('breech', [0, LOY, 7.4], 'under'); // where a shell goes in: its origin in the middle of the hole
    const m = new THREE.Group(); m.name = 'muzzleL'; m.position.set(0, (LOY - HINGE[1]) * MM, (END - 6 - HINGE[2]) * MM); B.nodes.under.add(m);
    return { under: B.nodes.under, breech: B.nodes.breech, marks: { muzzleL: m } };
  },
});

export const REST = { at: [0.130, -0.156, -0.385], turn: [0.045, 0.16, 0.03] };
export const OPEN = { gp: [0.020, 0.040, -0.004], yaw: -8, pitch: 27, roll: -24, tip: 0.66 }; // how it is held while the lower barrel hangs open: its left side to him
export const PIN = { head: [0, 0, -SHELL - 3], way: [0, 0, 1], spin: 182, by: POINT };
const OUT = { eye: [0.20, -0.29, -0.03], q: [0, 12, 160], pose: POINT.hold }, breech = (x) => ({ of: 'R', on: 'breech', pinch: PIN, pose: POINT.hold, ...x });
const common = wheelClips({ n: 9, LOAD: { gp: [-0.006, -0.030, 0.006], yaw: 3, pitch: 33, roll: 72 }, half: 0.25, long: 38, quick: 0.76, sway: [1, 2.5], drawn: 0.4, weight: 1.1 });
const clips = {
  ...common,
  // Quick and stubborn: the weight in front keeps it down; it jerks, and the thumb is there.
  fire: { len: 0.36, moments: { shot: 0, cocked: 0.24 }, fn(s, t) {
    const h = s.R; h.trigger = h.squeeze = K(t, [[0, 1], [0.04, 1], [0.095, 0, 'smooth']]); h.slip = K(t, [[0, 0], [0.03, 7, 'snap'], [0.05, 7], [0.13, 0, 'smooth']]); h.loose = K(t, [[0, 0], [0.03, 0.8, 'snap'], [0.2, 0, 'smooth']]);
    h.pitch = K(t, [[0, 0], [0.045, 11, 'snap'], [0.075, 10.4], [0.165, -2, 'smooth'], [0.235, 2.2, 'smooth'], [0.262, -1.2, 'snap'], [0.36, 0, 'smooth']]); h.roll = K(t, [[0, 0], [0.045, 6, 'snap'], [0.15, 0, 'smooth'], [0.235, 4, 'smooth'], [0.36, 0, 'back']]); h.yaw = K(t, [[0, 0], [0.045, 2.6, 'snap'], [0.18, -0.5, 'smooth'], [0.36, 0, 'smooth']]);
    h.gp = [K(t, [[0, 0], [0.045, 0.003, 'snap'], [0.36, 0, 'smooth']]), K(t, [[0, 0], [0.045, 0.010, 'snap'], [0.075, 0.010], [0.17, -0.004, 'smooth'], [0.36, 0, 'smooth']]), K(t, [[0, 0], [0.04, -0.040, 'snap'], [0.18, 0.005, 'smooth'], [0.36, 0, 'smooth']])]; thumbCocks(h, t, 0.05, 0.13, 0.24, 0, 0.07); s.elbow.R = [0, -0.02 * bump(t, 0.017, 0.07, 0.28), -0.02 * bump(t, 0.017, 0.06, 0.24)];
  } },
  // The lower barrel: a great shove straight back that throws it over to the left. If he shoots on, that is all he sees; if he waits, the barrel is
  // tipped down (0.56), the husk falls, the left hand sets a new shell in (1.02) and the wrist throws it shut (1.27).
  alt: { len: 1.62, moments: { shot: 0, open: 0.56, in: 1.02, shut: 1.27, home: 1.5 }, fn(s, t) {
    const h = s.R; h.trigger = h.squeeze = K(t, [[0, 1], [0.07, 1], [0.16, 0, 'smooth']]); h.slip = K(t, [[0, 0], [0.04, 15, 'snap'], [0.09, 15], [0.3, 0, 'smooth']]); h.loose = K(t, [[0, 0], [0.035, 1.2, 'snap'], [0.3, 0, 'smooth']]);
    const w = K(t, [[0.38, 0], [0.54, 1.04, 'smooth'], [0.62, 1, 'smooth'], [1.27, 1], [1.48, 0, 'smooth']]), O = OPEN, knock = bump(t, 0.55, 0.575, 0.7), hit = K(t, [[0.95, 0], [1.02, 1, 'in3'], [1.13, 0, 'smooth']]), slap = K(t, [[1.1, 0], [1.19, -1.5, 'smooth'], [1.27, 1.3, 'in2'], [1.42, 0, 'smooth']]);
    h.pitch = K(t, [[0, 0], [0.055, 27, 'snap'], [0.12, 25, 'smooth'], [0.32, -4, 'smooth'], [0.42, 0, 'smooth']]) + O.pitch * w + 3 * knock - 2.4 * hit + 6 * slap; h.yaw = K(t, [[0, 0], [0.05, 8, 'snap'], [0.32, -1, 'smooth'], [0.42, 0, 'smooth']]) + O.yaw * w; h.roll = K(t, [[0, 0], [0.05, 17, 'snap'], [0.3, -2, 'smooth'], [0.42, 0, 'smooth']]) + O.roll * w + 5 * slap;
    h.gp = add3(add3([K(t, [[0, 0], [0.05, 0.010, 'snap'], [0.36, 0, 'smooth']]), K(t, [[0, 0], [0.055, 0.026, 'snap'], [0.12, 0.022], [0.34, -0.012, 'smooth'], [0.42, 0, 'smooth']]), K(t, [[0, 0], [0.045, -0.086, 'snap'], [0.11, -0.078], [0.34, 0.010, 'smooth'], [0.42, 0, 'smooth']])], O.gp.map((v) => v * w)), [0, -0.006 * knock + 0.004 * hit + 0.010 * slap, 0.008 * hit]);
    s.tip = O.tip * K(t, [[0.5, 0], [0.56, 1.1, 'out'], [0.61, 0.95, 'smooth'], [0.66, 1, 'smooth'], [1.17, 1], [1.27, 0, 'in2']]); s.elbow.R = [0, K(t, [[0.017, 0], [0.1, -0.05, 'out'], [0.4, 0, 'smooth']]), K(t, [[0.017, 0], [0.1, -0.05, 'out'], [0.4, 0, 'smooth']])];
    s.husk = { t: t - 0.575 }; s.shell = { on: t > 0.7 && t < 1.03 ? 1 : 0, at: 23 * K(t, [[0.94, 0], [1.02, 1, 'in2']]) };
    s.hand.L = [[0.62, OUT], [0.86, breech({ off: [0, 0, -20] }), 'smooth', [0.02, -0.02, -0.01]], [0.94, breech({}), 'in2'], [1.02, breech({ pose: POINT.push }), 'in2'], [1.05, breech({ pose: POINT.push })], [1.13, breech({ off: [16, -30, -34], pose: POINT.open }), 'smooth'], [1.26, OUT, 'in2']];
  } },
};
export default {
  id: 'nine', made: '2026-12-30', name: 'the nine-shooter', rest: REST, make: makeSix, halves: { R: { gun: GUN } }, hands: ['R', 'L'], loads: ['L'], start: { R: 'grip', L: AWAY }, marks: { muzzle: 1, gap: 1, muzzleL: 1 }, clips,
  props: (rig) => {
    const P = rig.halves.R, ride = inFingers(shell(P.B, 'shell'), 'L', 0, 'shell', POINT), husk = shell(P.B, 'husk', true), Q = new THREE.Quaternion();
    return {
      under: { node: P.under, on: P.rev, move: (n, v, s) => { n.rotation.x = -(s.tip ?? 0); } },
      shell: { node: ride.node, hand: 'L', move: (n, v, s) => { ride.move(n, v, { shell: s.shell ?? {} }); n.scale.setScalar(s.shell?.on ? 1 : 0.001); } },
      husk: { node: husk, move: (n, v, s) => { // it slides out of the breech and drops
        const t = s.husk?.t ?? -1, m = P.breech, q = m.getWorldQuaternion(new THREE.Quaternion()), p = m.getWorldPosition(V()); if (t < 0 || t > 0.4) { n.scale.setScalar(0.001); n.position.copy(p); n.quaternion.copy(q); return; }
        const back = V(0, 0, -1).applyQuaternion(q); n.position.copy(p).addScaledVector(back, 0.62 * t).add(V(0.10 * t, -4.9 * t * t, 0)); n.quaternion.copy(q).multiply(Q.setFromAxisAngle(V(1, 0.3, 0.2).normalize(), -9 * Math.max(0, t - 0.06))); n.scale.setScalar(1); } },
    };
  },
};
