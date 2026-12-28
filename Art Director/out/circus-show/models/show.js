// What the great tent needs beside the circus' own files: the audience, the rings of fire, the swings and those who perform.
//   const show = await openShow({ cuts: 'show.bin', sheet: 'show.webp', half: false });
//   show.crowd.seat(..), show.crowd.cheer(..)      crowd.js      show.fire.rings(..)      fire.js
//   show.many('mare' | 'rider' | 'leaper' | 'poser' | 'flyer', [{ phase }, ..])           cast.js (as every paper figure)
//   const s = show.swings([{ rope: 9, flyer: true }, ..]);  s.set(i, matrix): the matrix puts the point they hang from; turn it to swing
//   const h = show.gallop([{ at: [x, y, z], r: 8.1, every: 9.6, late: 0..1, k: 1.05, rider: true }, ..]);  h.update(t): white horses round a ring
//   const l = show.leaps([{ at: [x, y, z], turn: degrees, half: 3.8, high: 0.9, every: 5.2, late: 0..1, k: 0.9 }, ..]);  l.update(t): lions that leap
//        back and forth through a ring; at: the middle of the way where they lie before the leap, half: how far to either side
//   show.inside(0..1): the light on everyone made of paper goes from the night to the tent's own gold (by where the eye is)
//   show.time is the circus' own clock, so all of it stands still when the game does.
// "massive tents with audience seats etc and swings coming down from the roof, flaming rings etc" (Robin, 2026-12-28)
// Virgil, AD, 2026-12-28.
import * as THREE from 'three';
import { readCast } from './cast.js';
import { openCrowd } from './crowd.js';
import { openFire } from './fire.js';
import { light } from './light.js';
/** The great tent's light on what is made of paper: gold from the crowns above and before, the shade violet and plum. */
const WARM = { uMoon: ['#ffdfb0', 0.8], uSky: ['#a184cf', 0.62], uLow: ['#93466a', 0.6], uHaze: ['#3b2140', 1], way: [0.12, 0.72, 0.68], thick: 0.0075 };

export async function openShow({ cuts, sheet, half = false }) {
  const cast = await readCast({ cuts, sheet, half }), C = cast.head.crowd, num = new Int16Array(cast.rest, 0, C.wide * C.high * 4), table = new Float32Array(num.length), P = cast.prints;
  for (let i = 0; i < num.length; i += 4) { const first = (i / 4) % C.wide === 0; for (let k = 0; k < 4; k++) table[i + k] = num[i + k] / (first || k < 2 ? 1000 : 32000); }
  // the flames' cut shapes, corner by corner, with their place on the sheet
  const shapes = Object.fromEntries(Object.keys(P).filter((n) => n.startsWith('flame')).map((n) => { const c = P[n].cards[0], l = c.L[0]; return [n, Array.from(c.T, (i) => [l[i][0], l[i][1], c.uv[0] + l[i][0] * c.uv[1], c.uv[2] + l[i][1] * c.uv[3]])]; }));
  const show = Object.assign(cast, { crowd: { ...C, table }, shapes }), crowd = openCrowd(show), fire = openFire(show);
  function swings(list) {
    const n = list.length, bars = show.many('bar', list.map(() => ({})), { moving: true }), ropes = show.many('rope', list.flatMap(() => [{}, {}]), { moving: true }), on = list.map((q, i) => (q.flyer ? i : -1)).filter((i) => i >= 0), fly = on.length ? show.many('flyer', on.map((i) => ({ phase: i * 1.37 })), { moving: true, layers: 1.4 }) : null, group = new THREE.Group(), A = new THREE.Matrix4(), B = new THREE.Matrix4(); for (const e of [bars, ropes, fly]) if (e) group.add(e.group);
    return { group, count: n, tris: bars.tris + ropes.tris + (fly?.tris ?? 0),
      set(i, m) { const L = list[i].rope; bars.set(i, A.copy(m).multiply(B.makeTranslation(0, -L, 0))); if (fly && on.includes(i)) fly.set(on.indexOf(i), B.makeTranslation(0, 0, 0.02).premultiply(A)); for (const s of [0, 1]) ropes.set(i * 2 + s, B.makeScale(1, L, 1).setPosition((s ? 1 : -1) * 0.5, -L, 0).premultiply(m)); }, dispose() { for (const e of [bars, ropes, fly]) e?.dispose(); } };
  }
  /** White horses at a gallop round a ring, one behind another; a rider may stand on the back of one. */
  function gallop(list) {
    const mares = show.many('mare', list.map((q, i) => ({ phase: i * 0.37 })), { moving: true, layers: 1.5, self: 0.1 }), up = list.map((q, i) => (q.rider ? i : -1)).filter((i) => i >= 0), riders = up.length ? show.many('rider', up.map((i) => ({ phase: i * 0.5 })), { moving: true, layers: 1.5, self: 0.1 }) : null, group = new THREE.Group(), A = new THREE.Matrix4(), B = new THREE.Matrix4(); for (const e of [mares, riders]) if (e) group.add(e.group);
    return { group, tris: mares.tris + (riders?.tris ?? 0),
      update(t) { list.forEach((q, i) => { const b = (t / (q.every ?? 9.6) + (q.late ?? 0)) * Math.PI * 2, k = q.k ?? 1, beat = (t / 0.62 + i * 0.37) * Math.PI * 2; A.makeRotationY(Math.PI / 2 - b).multiply(B.makeRotationZ(0.035 * Math.sin(beat))).scale(new THREE.Vector3(k, k, k)).setPosition(q.at[0] + Math.cos(b) * q.r, q.at[1] + 0.06 * k * (1 + Math.sin(beat + 1)), q.at[2] + Math.sin(b) * q.r); mares.set(i, A); if (q.rider) riders.set(up.indexOf(i), A.multiply(B.makeTranslation(0.12, 1.56, 0.02))); }); }, dispose() { mares.dispose(); riders?.dispose(); } };
  }
  /** Lions that leap through a ring and back again. */
  function leaps(list) {
    const m = show.many('leaper', list.map((q, i) => ({ phase: i * 0.4 })), { moving: true, layers: 1.5, self: 0.06 }), A = new THREE.Matrix4(), B = new THREE.Matrix4();
    return { group: m.group, tris: m.tris,
      update(t) { list.forEach((q, i) => { const w = ((t / (q.every ?? 5.2) + (q.late ?? 0)) % 1 + 1) % 1 * 2, way = w < 1 ? 1 : -1, v = Math.min(1, Math.max(0, ((w % 1) - 0.3) / 0.4)), x = (q.half ?? 3.8) * (1 - 2 * v) * way, low = v <= 0 ? Math.sin(((w % 1) / 0.3) * Math.PI) * 0.08 : 0, k = q.k ?? 0.9, flip = v >= 1 ? 1 - 2 * Math.min(1, ((w % 1) - 0.7) / 0.1) : 1, side = Math.abs(flip) < 0.05 ? 0.05 : flip;
        A.makeRotationY(((q.turn ?? 0) * Math.PI) / 180).setPosition(...q.at).multiply(B.makeTranslation(x, (q.high ?? 0.9) * 4 * v * (1 - v) - low * k, 0.02)).multiply(B.makeRotationZ(-way * (1 - 2 * v) * (v > 0 && v < 1 ? 0.34 : 0))).scale(new THREE.Vector3(k * way * side, k * (1 - low), k)); m.set(i, A); }); }, dispose() { m.dispose(); } };
  }
  let night = null; const warm = Object.fromEntries(['uMoon', 'uSky', 'uLow', 'uHaze'].map((k) => [k, new THREE.Color(WARM[k][0]).multiplyScalar(WARM[k][1])])), way = new THREE.Vector3(...WARM.way).normalize();
  /** k 0 out in the night, 1 in the tent. Takes the night's light as it stands the first time it leaves 0. */
  function inside(k) { if (k <= 0 && !night) return; night ??= { ...Object.fromEntries(Object.keys(warm).map((n) => [n, light[n].value.clone()])), way: light.uMoonDir.value.clone(), thick: light.uThick.value }; for (const n in warm) light[n].value.copy(night[n]).lerp(warm[n], k); light.uMoonDir.value.copy(night.way).lerp(way, k).normalize(); light.uThick.value = night.thick + (WARM.thick - night.thick) * k; if (k <= 0) night = null; }
  return Object.assign(show, { crowd, fire, swings, gallop, leaps, inside, dispose: ((d) => () => { crowd.dispose(); fire.dispose(); d(); })(cast.dispose) });
}
