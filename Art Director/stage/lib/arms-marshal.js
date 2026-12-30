// The long revolver: a marshal's gun. A barrel as long as a forearm, eight-sided at the breech and then round, blued as dark as
// a river at night; a star let into every chamber, a guard and straps of brass, a grip of bone with his star cut in it, and
// cut along the barrel: THE LONG ARM OF THE LAW. Drawn for this game; no maker's gun.
// The game knows it as `marshal`.   Virgil, AD, 2026-12-30.
import { Sheet, PAINT, side, limb, wears, V, K, bump, TAU } from './arms-kit.js';
import { paint as wearing } from './gun.js';
import { makeSix, thumbCocks } from './arms-six.js';
import { wheelgun, wheelClips, octagon, lathe, say, AWAY } from './arms-wheel.js';

const R = 21.4, CY = -14.5, END = 312, ROUNDR = TAU * R; // the barrel's mouth, mm in front of the cylinder's
const star = (g, z, y, r, k, turn = 0) => { g.fillStyle = k; g.beginPath(); for (let i = 0; i < 10; i++) { const a = turn + Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.42 : r; g.lineTo(z + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); };
/** The words read right from both sides: seen from the left the drawing is turned about its middle. */
const long = (g) => { wears('barrel', g); g.userData.lay = (x, y, z) => [x > 0 ? 130 - z : z, y]; return g; };
let kept = null;
function sheet() {
  if (kept) return kept; const S = kept = new Sheet(1878, { silver: '#aeb8ba', bone: '#a89b7c' });
  const blue = (g, r, b, n = 40) => { g.fillStyle = '#2b3a4c'; g.fillRect(b.z0, b.y0, b.w, b.h); for (let i = 0; i < n; i++) { g.fillStyle = r() < 0.5 ? '#223040' : '#384a60'; g.globalAlpha = 0.5; PAINT.blob(g, r.range(b.z0, b.z1), r.range(b.y0, b.y1), r.range(1, 3.4), 0.5, 9, 7); } g.globalAlpha = 1; };
  const pale = '#b9c3c2', ink = '#121a24';
  S.region('barrel', [4, END], [-13, 13], [0, 0, 1024, 120], (g, r, b) => {
    blue(g, r, b, 90); g.fillStyle = pale; for (const [z, w] of [[8.6, 0.6], [10.8, 1.1], [118.1, 1.1], [120.8, 0.6]]) g.fillRect(z, -13, w, 26);
    PAINT.scroll(g, 21, 0.4, 5.4, 1, pale, 0.55); PAINT.scroll(g, 109, 0.4, 5.4, -1, pale, 0.55);
    say(g, 65, 0.2, 6.4, 'THE LONG ARM OF THE LAW', 74, pale);
    g.fillStyle = '#4c6078'; g.globalAlpha = 0.8; for (const y of [-5.2, 5.2]) for (let z = 124; z < END; z += 38) g.fillRect(z + r() * 12, y - 0.3, 20 + 12 * r(), 0.6); g.globalAlpha = 1;
    g.fillStyle = '#6f7f8a'; g.beginPath(); g.moveTo(END, 13); g.lineTo(END - 12, 13); g.lineTo(END - 7, 6); g.lineTo(END - 16, 0); g.lineTo(END - 8, -6); g.lineTo(END - 14, -13); g.lineTo(END, -13); g.fill(); // the blue gone where it goes into the leather
  });
  S.region('frame', [-74, 12], [-52, 22], [0, 130, 430, 370], (g, r, b) => {
    blue(g, r, b, 30); PAINT.scroll(g, -52, -30, 7.4, -1, pale, 0.6); PAINT.scroll(g, -54, -14, 6, 1, pale, 0.55); PAINT.scroll(g, -30, -43.4, 2.8, 1, pale, 0.45); PAINT.scroll(g, -16, -43.4, 2.8, -1, pale, 0.45); g.strokeStyle = pale; g.lineWidth = 0.45; g.beginPath(); g.moveTo(-44, 13.2); g.lineTo(2, 13.2); g.stroke();
    for (const [z, y, q] of [[-60.5, -20.5, 3.2], [-43.5, -42, 2.4], [-3, -42.6, 2.4]]) { g.fillStyle = 'rgba(8,12,18,0.7)'; g.beginPath(); g.arc(z, y, q + 0.8, 0, 7); g.fill(); g.fillStyle = '#5d7288'; g.beginPath(); g.arc(z, y, q, 0, 7); g.fill(); g.strokeStyle = '#141b24'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(z - q * 0.7, y - q * 0.5); g.lineTo(z + q * 0.7, y + q * 0.5); g.stroke(); }
  });
  S.region('cylinder', [-43, 0], [0, ROUNDR], [440, 130, 270, 840], (g, r, b) => { // unrolled: a star of silver in a ring on each chamber, rope between
    blue(g, r, b, 50); const w = ROUNDR / 6; g.fillStyle = pale; for (const z of [-32.6, -31, -6, -4.6]) g.fillRect(z, 0, z === -31 || z === -6 ? 1 : 0.5, ROUNDR);
    for (let k = 0; k < 6; k++) { const y = (k + 0.75) * w, m = -18.5; g.strokeStyle = pale; g.lineWidth = 0.9; g.beginPath(); g.arc(m, y, 8.4, 0, 7); g.stroke(); g.lineWidth = 0.4; g.beginPath(); g.arc(m, y, 9.8, 0, 7); g.stroke(); star(g, m, y, 7.4, '#c3ccca', Math.PI / 2); star(g, m, y, 3.2, '#55687c', Math.PI / 2);
      for (let i = 0; i < 5; i++) { g.strokeStyle = pale; g.lineWidth = 0.6; g.beginPath(); g.moveTo(-28 + i * 4.4, y + w / 2 - 1.4); g.quadraticCurveTo(-25.6 + i * 4.4, y + w / 2 + 2.4, -23.4 + i * 4.4, y + w / 2 - 1.4); g.stroke(); } }
  }, false);
  S.region('grip', [-120, -56], [-118, -8], [0, 510, 300, 460], (g, r, b) => { // bone gone the colour of old teeth, darker where the hand lies, a star in a ring
    g.fillStyle = '#978a6c'; g.fillRect(b.z0, b.y0, b.w, b.h); for (let i = 0; i < 60; i++) { const z = r.range(b.z0, b.z1), y = r.range(b.y0, b.y1), l = r.range(10, 34); g.strokeStyle = r() < 0.6 ? '#80735a' : '#aca083'; g.globalAlpha = r.range(0.3, 0.7); g.lineWidth = r.range(0.4, 1.3); g.beginPath(); g.moveTo(z, y); g.quadraticCurveTo(z - 3, y - l / 2, z - 7, y - l); g.stroke(); } g.globalAlpha = 1;
    g.fillStyle = '#786848'; g.globalAlpha = 0.5; PAINT.blob(g, -72, -60, 12, 0.5, 13, 0.7); PAINT.blob(g, -100, -96, 13, 0.5, 13, 0.8); g.globalAlpha = 1;
    const k = '#3a2d25'; g.strokeStyle = k; g.lineWidth = 1; g.beginPath(); g.arc(-90, -74, 9.6, 0, 7); g.stroke(); star(g, -90, -74, 8.2, k, -0.3); star(g, -90, -74, 3.4, '#94876a', -0.3); g.lineWidth = 0.7; g.beginPath(); g.moveTo(-72, -24); g.quadraticCurveTo(-80, -36, -84, -55); g.moveTo(-97, -92); g.quadraticCurveTo(-100, -102, -99, -112); g.stroke(); // a crack from the ring up and down
  });
  S.region('brass', [-125, 0], [-122, 6], [310, 510, 120, 460], (g, r, b) => PAINT.brass(g, r, b, { base: '#8a7048', n: 40 }));
  S.region('bright', [-90, 0], [-60, 26], [720, 130, 290, 280], (g, r, b) => { g.fillStyle = '#52667a'; g.fillRect(b.z0, b.y0, b.w, b.h); for (let i = 0; i < 30; i++) { g.fillStyle = r() < 0.5 ? '#46586b' : '#647a8e'; g.globalAlpha = 0.5; PAINT.blob(g, r.range(b.z0, b.z1), r.range(b.y0, b.y1), r.range(1.5, 5), 0.5, 9, 3); } g.globalAlpha = 1; });
  return S;
}
export const GUN = wheelgun({
  CY, R, CH: 14.5, n: 6, FACE: 0, holeR: 5.8, shell: { r: 5.4, L: 30, long: 41 }, top: 15.4, wide: 18, sheet, guard: ['brass', 'brass'], strap: ['brass', 'brass'], muzzle: END + 2, rod: 1.1,
  barrel(B, { fz }) {
    B.add('gun', 'steel', long(octagon([[1, 11.8], [118, 10.4]])), wearing(octagon([[118, 10.4], [121, 9]]), () => 0.6), wears('barrel', lathe([[[9.2, 119], [8.1, END - 1.4]]], 18)), lathe([[[8.1, END - 1.4, 0.7], [7.2, END, 0.8]], [[7.2, END, 0.6], [5.5, END, 0.3]], [[5.5, END, -0.7], [5.2, END - 16, -0.95]], [[5.2, END - 16, -0.95], [0, END - 16, -0.95]]], 16),
      wears('barrel', lathe([[[5.2, 2], [5.2, 150], [4.8, 153.6], [3, 156], [0, 157]]], 12, -9.6, -10.4)), // what the rod runs in
      lathe([[[3.2, 1], [3.2, 12]], [[3.2, 12], [4.8, 12]], [[4.8, 12], [4.8, 18, 0.5]], [[4.8, 18, 0.8], [0, 19, 0.6]]], 10, 0, CY),
      wears('bright', side([[-49, 14.8], [-49, 19], [-46, 20.4], [-41, 18.4], [-41, 14.8]], 13, { bevel: 0.6 })), wears('#dark', side([[-49.2, 18.4], [-49.2, 20.6], [-45.6, 20.8], [-45.6, 18.4]], 2.6, { bevel: 0 }))); // the notch he looks through
    // the front sight: a band round the barrel with a blade of brass
    B.add('gun', 'brass', wears('brass', lathe([[[8.4, END - 22], [9.9, END - 21.4], [9.9, END - 12.6], [8.2, END - 12]]], 16)), wears('#brassWorn', side([[END - 21, 9], [END - 18.5, 18.6], [END - 15, 19.6], [END - 13, 17.6], [END - 13, 9]], 2.2, { bevel: 0.4 })));
    B.node('rodhead', [0, 0, 0], 'rod'); B.add('rod', 'steel', lathe([[[0, 138], [4.2, 138]], [[4.2, 138, 0.6], [4.2, 141, 0.6]], [[4.2, 141], [0, 141]]], 10, -15, -14), lathe([[[1.7, 108], [1.7, 139]]], 6, -15, -14)); // the rod's own thumb piece, beside its house
  },
});

export const REST = { at: [0.126, -0.158, -0.405], turn: [0.035, 0.12, 0.02] };
const common = wheelClips({ n: 6, LOAD: { gp: [-0.004, -0.036, -0.030], yaw: 5, pitch: 40, roll: 74 }, half: 0.5, long: 41, sway: [0.85, 2.8], drawn: 0.45, weight: 1.3 });
const clips = {
  ...common,
  // A long, straight shove. The barrel goes up in one piece, hangs for a breath at the top like a pointing arm, and comes down onto the next man; the thumb takes its time.
  fire: { len: 0.6, moments: { shot: 0, cocked: 0.47 }, fn(s, t) {
    const h = s.R; h.trigger = h.squeeze = K(t, [[0, 1], [0.07, 1], [0.16, 0, 'smooth']]);
    h.slip = K(t, [[0, 0], [0.04, 11, 'snap'], [0.09, 11], [0.28, 0, 'smooth']]); h.loose = K(t, [[0, 0], [0.035, 1, 'snap'], [0.18, 0.6, 'smooth'], [0.34, 0, 'smooth']]);
    h.pitch = K(t, [[0, 0], [0.06, 19, 'snap'], [0.13, 18, 'smooth'], [0.33, -3.2, 'smooth'], [0.455, 2, 'smooth'], [0.47, 2.1], [0.5, -1.2, 'snap'], [0.6, 0, 'smooth']]);
    h.gp = [K(t, [[0, 0], [0.055, -0.006, 'snap'], [0.34, 0.001, 'smooth'], [0.6, 0, 'smooth']]), K(t, [[0, 0], [0.06, 0.020, 'snap'], [0.13, 0.018, 'smooth'], [0.33, -0.010, 'smooth'], [0.6, 0, 'smooth']]), K(t, [[0, 0], [0.045, -0.070, 'snap'], [0.11, -0.062], [0.33, 0.010, 'smooth'], [0.6, 0, 'smooth']])];
    h.roll = K(t, [[0, 0], [0.055, -6, 'snap'], [0.26, 1, 'smooth'], [0.455, 4, 'smooth'], [0.6, 0, 'back']]); h.yaw = K(t, [[0, 0], [0.055, -2.6, 'snap'], [0.3, 0.6, 'smooth'], [0.6, 0, 'smooth']]);
    s.elbow.R = [0, K(t, [[0.017, 0], [0.09, -0.035, 'out'], [0.35, 0.01, 'smooth'], [0.6, 0, 'smooth']]), K(t, [[0.017, 0], [0.09, -0.05, 'out'], [0.36, 0, 'smooth']])]; thumbCocks(h, t, 0.24, 0.35, 0.47, 0, 0.08);
  } },
};
export default {
  id: 'marshal', made: '2026-12-30', name: 'the long revolver', rest: REST, aim: { at: [0, -0.0969, -0.33], turn: [0.0069, 0, 0] }, make: makeSix, halves: { R: { gun: GUN } }, hands: ['R', 'L'], loads: ['L'], start: { R: 'grip', L: AWAY }, marks: { muzzle: 1, gap: 1 }, clips,
};
