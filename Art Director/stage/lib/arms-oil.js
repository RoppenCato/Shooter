// Lamp oil: a square bottle of pale green glass with the oil standing gold in it, a rag stuffed in its neck, in the right
// hand; the lit cigar of the dynamite in the left. The cigar touches the rag, the rag burns as long as he holds it, and it
// goes overarm. The oil stays level however the bottle is turned: the ring where it ends is hung on a part of its own.
// The bottle stands along +y. The game knows it as `oil`.   Virgil, AD, 2026-12-28.
import * as THREE from 'three';
import { Sheet, PAINT, bench, wears, V, K, bump, ring as rung, clamp, inFingers, POINT, MM, DEG, TAU } from './arms-kit.js';
import { cigar, CIGAR } from './arms-dynamite.js';
import { stepPaint } from './steppaint.js';
import { rng } from './boot.js';

const R = 29, SOFT = 10, BOT = -50, LEVEL = 76, LINE = 2.6, ROUND = 8 * (R - SOFT) + TAU * SOFT; // half as wide as the bottle; how round its corners; its foot; where the oil ends; the way round it, mm
const GLASS = { steps: [['#4d5c70', -1], ['#66768a', -0.3], ['#a9b4b6', 0.06], ['#ffffff', 0.42]], shine: { color: '#8f8a72', from: 0.972, second: 0.90 } };

let kept = null;
function sheet() {
  if (kept) return kept; const S = kept = new Sheet(1859, { leaf: '#6a4429', leafDark: '#4e3120', band: '#b0925a', ash: '#a7a49c', ember: '#e58a3c', twine: '#b39a68', foot: '#5f441c' });
  S.region('glass', [R - SOFT, ROUND + R - SOFT], [BOT, 150], [0, 0, 860, 800], (g, r0, b) => { for (const turn of [0, ROUND]) { const r = rng(7); g.save(); g.translate(turn, 0); // unrolled: round it across, up it upwards; drawn twice, for it begins at the end of a side
    const F = ROUND / 4, wall = (u0, u1, y0, y1, k, a = 1) => { g.globalAlpha = a; g.fillStyle = k; g.fillRect(u0, y0, u1 - u0, y1 - y0); g.globalAlpha = 1; };
    wall(0, ROUND, BOT, LEVEL + 1, '#a87c34'); wall(0, ROUND, LEVEL + 1, 150, '#7da795');
    // the oil: deep at the foot and in the corners, where one looks through most of it; bright in the middle of each side
    for (let y = BOT; y < LEVEL; y += 3) wall(0, ROUND, y, y + 3.2, y < BOT + 10 ? '#6b4c1e' : '#8a6426', clamp(0.85 - (y - BOT) / 105));
    for (let i = 0; i < 4; i++) { const m = (i + 0.5) * F; // the middle of a corner; the middle of a side is half as far on
      wall(m - 9, m + 9, BOT, LEVEL + 1, '#6f5020', 0.62); wall(m - 3.4, m - 0.6, BOT + 12, LEVEL - 2, '#ecca7c', 0.9); wall(m + 4, m + 5.4, BOT + 24, LEVEL - 10, '#c79f50', 0.8);
      wall(m - 10, m + 10, LEVEL + 1, 104, '#5d8a7c', 0.7); wall(m - 3.8, m - 1, LEVEL + 5, 100, '#e4f3e2', 0.95); wall(m + 4.4, m + 6, LEVEL + 9, 94, '#b9d8c6', 0.8);
      const s = m + F / 2; wall(s - 11, s - 4, LEVEL + 6, 97, '#a9cdb9', 0.55); }
    for (let i = 0; i < 26; i++) { const u = r.range(0, ROUND), y = r.range(LEVEL + 6, 118); g.fillStyle = '#d3e8d6'; g.globalAlpha = 0.6; PAINT.blob(g, u, y, r.range(0.4, 1.1), 0.4, 8, 0.7); } g.globalAlpha = 1; // the seeds of air in blown glass
    for (let i = 0; i < 9; i++) { const u = (i * 37.3) % ROUND, w = r.range(5, 13); g.strokeStyle = i % 2 ? '#cfe6d4' : '#5a8577'; g.globalAlpha = 0.5; g.lineWidth = 1; g.beginPath(); g.moveTo(u, 100 + (i % 4)); g.quadraticCurveTo(u + w / 2, 104 + (i % 3) * 2, u + w, 101 + (i % 4)); g.stroke(); } g.globalAlpha = 1; // it was drawn out by hand: the shoulder has waves
    wall(0, ROUND, 116, 119, '#4f7a6d', 0.8); wall(0, ROUND, 121, 137, '#8fb8a4'); wall(0, ROUND, 137, 150, '#a8cdb8'); for (let u = 6; u < ROUND; u += ROUND / 6) { wall(u, u + 7, 120, 149, '#dff0dd', 0.75); wall(u + 15, u + 24, 118, 148, '#5f8d7e', 0.6); }
    // the line where the oil ends, lit from under
    wall(0, ROUND, LEVEL - 0.6, LEVEL + LINE + 0.6, '#fbe9b4');
    // the label, on every side: a paper going brown with the oil that has run down it
    const say = (z, y, h, text, w, face = 'Georgia, serif') => { g.save(); g.translate(z, y); g.scale(1, -1); g.font = `900 ${h}px ${face}`; g.textAlign = 'center'; const m = g.measureText(text).width; g.scale(Math.min(1.25, w / m), 1); g.fillText(text, 0, 0); g.restore(); };
    const lamp = (z, y, k) => { const q = (x, h) => [z + x * k, y + h * k], path = (pts) => { g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...q(...p))); g.fill(); }; path([[-6, 0], [6, 0], [5, 2], [1.6, 4], [1.6, 6], [6.4, 8], [7, 12], [4, 14.4], [3.2, 16.4], [-3.2, 16.4], [-4, 14.4], [-7, 12], [-6.4, 8], [-1.6, 6], [-1.6, 4], [-5, 2]]); g.lineWidth = 0.9 * k; g.beginPath(); g.moveTo(...q(-3, 17)); g.quadraticCurveTo(...q(-6.4, 21.5), ...q(-2.4, 26)); g.lineTo(...q(-2.2, 31)); g.moveTo(...q(3, 17)); g.quadraticCurveTo(...q(6.4, 21.5), ...q(2.4, 26)); g.lineTo(...q(2.2, 31)); g.stroke(); g.beginPath(); g.moveTo(...q(0, 25)); g.quadraticCurveTo(...q(3, 20), ...q(0, 18)); g.quadraticCurveTo(...q(-3, 20), ...q(0, 25)); g.fill(); };
    for (const z of [F, 3 * F]) { // the broad side to him, and the one away from him
      g.fillStyle = '#d6c79b'; g.beginPath(); g.moveTo(z - 21.5, 3); g.lineTo(z + 20.5, 4); g.lineTo(z + 21.5, 69); g.lineTo(z - 20.5, 68.4); g.fill(); g.fillStyle = '#bfa670'; g.globalAlpha = 0.8; g.beginPath(); g.moveTo(z + 21.5, 69); g.lineTo(z + 4, 69); g.quadraticCurveTo(z + 10, 48, z + 14, 24); g.lineTo(z + 21, 14); g.fill(); g.globalAlpha = 1;
      g.fillStyle = '#26303a'; g.strokeStyle = '#26303a'; g.lineWidth = 1; g.strokeRect(z - 18.4, 6.4, 36.6, 59); say(z, 55.8, 10, 'LAMP', 32); say(z, 46.4, 10, 'OIL', 25); g.fillRect(z - 14, 43.4, 28, 0.9); lamp(z, 9.4, 0.98); say(z - 12.2, 24, 4.4, 'MESA', 9.6); say(z + 12.2, 24, 4.4, 'WORKS', 9.6); }
    for (const z of [2 * F, 0, 4 * F]) for (const [d, k] of [[0.7, '#54391a'], [0, '#d9b362']]) { g.save(); g.translate(z + d, 34 - d); g.rotate(-Math.PI / 2); g.scale(1, -1); g.fillStyle = k; g.font = '900 15px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MESA', 0, 0); g.restore(); } // raised in the glass
  g.restore(); } }, false);
  S.region('rag', [0, 60], [0, 90], [860, 0, 164, 246], (g, r, b) => { // a strip off an old shirt: cream, a faded blue stripe, and where it stands in the oil it is dark
    g.fillStyle = '#a3946f'; /* no lighter: in the sun a white rag glows as if it burnt */ g.fillRect(0, 0, 60, 90); for (let z = 3; z < 60; z += 10) { g.fillStyle = '#47656f'; g.fillRect(z, 0, 2.8, 90); g.fillStyle = '#667c80'; g.fillRect(z + 4, 0, 0.9, 90); }
    for (let i = 0; i < 26; i++) { g.fillStyle = r() < 0.5 ? '#83754f' : '#b3a581'; g.globalAlpha = 0.7; g.save(); g.translate(r.range(0, 60), r.range(0, 90)); g.rotate(1.3 + r.range(-0.4, 0.4)); PAINT.blob(g, 0, 0, r.range(3, 9), 0.7, 9, 0.22); g.restore(); } g.globalAlpha = 0.72; g.fillStyle = '#7a5c2f'; g.beginPath(); g.moveTo(0, 0); g.lineTo(60, 0); for (let z = 60; z >= 0; z -= 6) g.lineTo(z, 26 + 9 * Math.sin(z * 0.4)); g.fill(); g.globalAlpha = 1;
  }, false);
  S.region('char', [0, 60], [0, 40], [860, 246, 164, 110], (g, r) => { g.fillStyle = '#2a2123'; g.fillRect(0, 0, 60, 40); for (let i = 0; i < 30; i++) { g.fillStyle = r() < 0.4 ? '#443233' : '#1c1719'; PAINT.blob(g, r.range(0, 60), r.range(0, 40), r.range(1.5, 5), 0.8, 9); } for (let i = 0; i < 34; i++) { g.fillStyle = r() < 0.5 ? '#ffb03a' : '#ef6a1c'; PAINT.blob(g, r.range(0, 60), r.range(0, 40), r.range(0.5, 1.8), 0.9, 8, 1.8); } }, false);
  return S;
}

/** Twelve corners round the bottle at a height: r half its width, c how round (c = r: a circle). They run to the right as one looks at it. */
const twelve = (y, r, c = Math.min(r, SOFT)) => { const out = []; for (let k = 0; k < 4; k++) for (const d of [-45, 0, 45]) { const m = k * 90 + 45, a = (m + d) * DEG, x = (r - c) * Math.SQRT2 * Math.cos(m * DEG) + c * Math.cos(a), z = (r - c) * Math.SQRT2 * Math.sin(m * DEG) + c * Math.sin(a); out.push([x, y, -z]); } return out; };
const ROUNDAT = (() => { const p = twelve(0, R), out = [0]; for (let i = 0; i < 12; i++) { const a = p[i], b = p[(i + 1) % 12]; out.push(out[i] + Math.hypot(a[0] - b[0], a[2] - b[2])); } const k = ROUND / out[12]; return out.map((v) => v * k + R - SOFT); })();
/** Rings joined into a wall, with the way round it (u) and the height (v) as its place on the drawing. shut: [below, above]. */
function wall(rings, us, vs = null, shut = [false, false]) {
  const n = rings[0].length, pos = [], uv = [], push = (j, i) => { pos.push(...rings[j][i % n]); uv.push(us[i], vs ? vs[j] : rings[j][i % n][1]); };
  for (let j = 0; j + 1 < rings.length; j++) for (let i = 0; i < n; i++) { push(j, i); push(j, i + 1); push(j + 1, i + 1); push(j, i); push(j + 1, i + 1); push(j + 1, i); }
  if (shut[0]) for (let i = 1; i + 1 < n; i++) { push(0, 0); push(0, i + 1); push(0, i); } if (shut[1]) for (let i = 1, j = rings.length - 1; i + 1 < n; i++) { push(j, 0); push(j, i); push(j, i + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  // round where it turns a little, an edge where it turns a lot
  const P = pos.length / 9, face = [], at = new Map(), key = (i) => [0, 1, 2].map((k) => Math.round(pos[i * 3 + k] * 20)).join(); const A = V(), B = V(), C = V();
  for (let f = 0; f < P; f++) { A.fromArray(pos, f * 9); B.fromArray(pos, f * 9 + 3).sub(A); C.fromArray(pos, f * 9 + 6).sub(A); face.push(B.clone().cross(C)); for (let k = 0; k < 3; k++) { const q = key(f * 3 + k); if (!at.has(q)) at.set(q, []); at.get(q).push(f); } }
  const nor = []; for (let f = 0; f < P; f++) { const own = face[f].clone().normalize(); for (let k = 0; k < 3; k++) { const s = V(); for (const o of at.get(key(f * 3 + k))) if (face[o].clone().normalize().dot(own) > 0.42) s.add(face[o]); s.normalize(); nor.push(s.x, s.y, s.z); } }
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return g;
}
const lay = (g, part) => { wears(part, g); g.userData.lay = (x, y, z, u, v) => [u, v]; return g; };
const RAG = { foot: [0, 142, 0], tail: [11, 147, -8] };
/** The wad that stands out of the neck, all folds. */
function wad(k = 1, from = 0) { const n = 9, rows = [[0, 10.5], [5, 14.5], [13, 15.5], [22, 12.5], [31, 8], [38, 2]].slice(from); return wall(rows.map(([y, r], j) => Array.from({ length: n }, (_, i) => { const a = -(i / n) * TAU, f = 1 + (y > 2 ? 0.2 * Math.cos(a * 3 + y * 0.10) + 0.10 * Math.sin(a * 2 + j * 1.7) : 0); return [r * k * f * Math.cos(a) + 0.13 * y, RAG.foot[1] + y + (y > 20 ? 3 * Math.cos(a * 2) : 0), r * k * f * Math.sin(a) - 0.05 * y]; })), Array.from({ length: n + 1 }, (_, i) => (i / n) * 60), rows.map(([y]) => 24 + y * 1.5), [false, true]); }
/** The end that hangs down his side of the bottle: a strip through points [out, y, half its width, turned], out along the way it hangs. */
const HANG = V(0.80, 0, -0.60), ACROSS = V(0.60, 0, 0.80);
function strip(pts, v0, v1) { const rows = pts.map(([o, y, w, t = 0]) => { const c = HANG.clone().multiplyScalar(o).setY(y), a = ACROSS.clone().multiplyScalar(Math.cos(t)).addScaledVector(HANG, Math.sin(t)), b = ACROSS.clone().multiplyScalar(-Math.sin(t)).addScaledVector(HANG, Math.cos(t)).multiplyScalar(1.1); return [c.clone().addScaledVector(a, w).add(b), c.clone().addScaledVector(b, 2.4), c.clone().addScaledVector(a, -w).add(b), c.clone().addScaledVector(b, -0.6)].map((p) => p.toArray()); }); const flip = rows.map((r) => r.slice().reverse()); return wall(flip.reverse(), [0, 15, 30, 45, 60], pts.map((_, i) => v1 + ((v0 - v1) * i) / (pts.length - 1)), [true, true]); }

function build() {
  const S = sheet(), B = bench(S); B.mats.glass ??= stepPaint({ name: 'glass', map: B.mats.brass.map, ...GLASS });
  B.node('bottle', [0, 0, 0]);
  const rows = [[BOT, R - 5], [BOT + 4, R], [LEVEL - 12, R], [LEVEL, R], [LEVEL + LINE, R], [96, R], [106, R - 5], [114, 17, 17], [120, 13.6, 13.6], [136, 13, 13], [137, 16.4, 16.4], [143, 16.2, 16.2], [144.5, 13, 13]];
  const body = B.add('bottle', 'glass', lay(wall(rows.map((x) => twelve(...x)), ROUNDAT, null, [true, false]), 'glass'));
  B.add('bottle', 'brass', ...[126, 129.4].map((y, i) => wears('#twine', new THREE.TorusGeometry(14.2, 1.9, 3, 9).rotateX(Math.PI / 2).rotateY(i).rotateZ(0.05 - 0.12 * i).translate(0, y, 0))));
  // the ring where the oil ends goes with `level`: in the file those corners hang on it, here they are moved by hand
  const L = B.node('level', [0, LEVEL, 0], 'bottle'), P = body.geometry.attributes.position, idx = []; for (let i = 0; i < P.count; i++) if (P.getY(i) > (LEVEL - 0.1) * MM && P.getY(i) < (LEVEL + LINE + 0.1) * MM) idx.push(i);
  body.userData.hinge = { node: 'level', idx, rest: idx.map((i) => V().fromBufferAttribute(P, i).sub(L.position)) }; B.oil = body;
  B.node('rag', RAG.foot, 'bottle'); B.add('rag', 'walnut', lay(wad(), 'rag'));
  B.node('tail0', RAG.tail, 'rag'); B.add('tail0', 'walnut', lay(strip([[9, 146, 9], [17.5, 150, 11, 0.1], [23, 143, 11.5, 0.12], [26.5, 128, 11, 0.1]], 84, 48), 'rag'));
  B.node('tail1', V(...HANG.clone().multiplyScalar(26.5).setY(128).toArray()).toArray(), 'tail0'); B.add('tail1', 'walnut', lay(strip([[26.5, 128, 11, 0.1], [31, 113, 11.5, -0.1], [34, 97, 9, -0.35], [33, 92, 3, -0.4]], 50, 4), 'rag'));
  B.node('char', RAG.foot, 'rag'); const burnt = wad(1.07, 2); burnt.userData = {}; B.add('char', 'walnut', lay(burnt, 'char')); burnt.userData.lay = (x, y, z, u) => [u, clamp((y - 150) * 1.2, 0, 40)];
  return B;
}

const END = [-4, 168, -13]; // the side of the wad the cigar goes to
const TOUCHWAY = V(-0.74, 0.18, 0.50).normalize(), TOUCH = { head: V(...END).addScaledVector(TOUCHWAY, -CIGAR + 1).toArray(), way: TOUCHWAY.toArray(), spin: 0, by: POINT };
export const AIR = { off: [92, -86, -40], turn: [0, 0, 0] }; // where the cigar waits, from where it touches
const wait = (x = [0, 0, 0]) => ({ g: 'touch', off: AIR.off.map((v, i) => v + x[i]), turn: AIR.turn }), OUTL = { eye: [0.29, -0.30, -0.02], q: [-38, 30, 60], pose: POINT.hold };
const FLAT = { f: [[2, 6, 5, 8], [6, 10, 8, 2], [8, 12, 9, -4], [10, 14, 10, -10]], t: [-6, 26, -20, 4, 6] };
export const HELD = { yaw: 0, pitch: 5, roll: 8 }, BACK = { gp: [-0.020, 0.012, -0.022], yaw: -6, pitch: 20, roll: -8 }; // as it is carried; as it is held back, burning, away from his face
const lean = (s, w) => { s.gp = BACK.gp.map((v) => v * w); s.yaw = HELD.yaw + (BACK.yaw - HELD.yaw) * w; s.pitch = HELD.pitch + (BACK.pitch - HELD.pitch) * w; s.roll = HELD.roll + (BACK.roll - HELD.roll) * w; };
const LIGHT = 0.3;

const clips = {
  // He carries it lower than the stick and it is heavier: the oil goes from side to side with his breath.
  idle: { len: 2.8, loop: true, fn(s, t) {
    const a = (t / 2.8) * TAU; lean(s, 0); s.gp = [0.0016 * Math.sin(a), 0.0020 * Math.sin(a * 2 + 0.4), 0]; s.roll += 1.3 * Math.sin(a + 0.4); s.pitch += 0.8 * Math.sin(a - 0.7); const lift = (u) => K(t / 2.8, [[u, 0], [u + 0.05, 1, 'smooth'], [u + 0.11, 0, 'back']]); s.ripple = [0.6 * lift(0.62), 0.8 * lift(0.56), 0.8 * lift(0.51), lift(0.46)];
    s.part.slosh = [2.2 * Math.sin(a * 2 + 0.3), 3.4 * Math.sin(a * 2 - 0.6)]; s.part.tail = [3 * Math.sin(a - 0.6), 5 * Math.sin(a * 2 - 0.8)]; s.L = [[0, wait([4 * Math.sin(a + 1), 5 * Math.sin(a * 2 + 1.4), 0])]]; s.elbR = [0.002 * Math.sin(a), 0.003 * Math.sin(a * 2), 0];
  } },
  // Up out of the bag by its body: it comes a little too far, and the oil goes on when the bottle has stopped.
  draw: { len: 0.35, moments: { ready: 0.28 }, fn(s, t) {
    lean(s, 0); s.gp = K(t, [[0, [-0.01, -0.30, -0.05]], [0.17, [-0.006, 0.016, 0.006], 'out'], [0.27, [0, -0.005, 0], 'smooth'], [0.35, [0, 0, 0], 'smooth']]); s.roll += K(t, [[0, -40], [0.18, 9, 'out'], [0.28, -2, 'smooth'], [0.35, 0, 'smooth']]); s.pitch += K(t, [[0, -34], [0.18, 7, 'out'], [0.35, 0, 'smooth']]);
    s.part.slosh = [14 * rung(t, 0.08, 4.2, 7), -16 * rung(t, 0.06, 3.8, 6)]; s.part.tail = [K(t, [[0, 26], [0.16, -22, 'smooth'], [0.27, 8, 'smooth'], [0.35, 0, 'smooth']]), K(t, [[0, 40], [0.18, -30, 'smooth'], [0.29, 12, 'smooth'], [0.35, 0, 'smooth']])];
    s.L = [[0, OUTL], [0.24, wait([-6, 8, 0]), 'out'], [0.35, wait(), 'smooth']];
  } },
  // Pressed: the cigar is at the rag at 0.09, the fire runs up it, and he has it away from his face before it is grown.
  light: { len: LIGHT, moments: { lit: 0.10 }, fn(s, t) {
    lean(s, K(t, [[0.12, 0], [0.29, 1, 'smooth']])); s.part.burnt = K(t, [[0.10, 0], [0.24, 1, 'smooth']]); const m = K(t, [[0, 0], [0.085, 1, 'out'], [0.12, 1], [0.2, 0, 'smooth']]); s.gp[0] += 0.016 * m; s.gp[1] -= 0.012 * m; s.roll += 8 * m; s.pitch += 3 * bump(t, 0.1, 0.12, 0.2);
    s.part.slosh = [9 * rung(t, 0.12, 3.6, 5), 11 * rung(t, 0.02, 3.6, 6)]; s.part.tail = [K(t, [[0.1, 0], [0.2, -14, 'smooth'], [0.3, 0, 'smooth']]), K(t, [[0.12, 0], [0.22, -18, 'smooth'], [0.3, 0, 'smooth']])];
    s.L = [[0, wait()], [0.088, 'touch', 'out'], [0.112, 'touch'], [0.27, { g: 'touch', off: [175, -205, -70], turn: AIR.turn }, 'smooth', [0.02, 0, 0]], [0.3, OUTL, 'smooth']];
  } },
  // Held: there is no clock in it as in a fuse, only the heat. He keeps it off him, and now and then shifts his fingers. It goes round.
  burn: { len: 2.4, loop: true, fn(s, t) {
    const a = (t / 2.4) * TAU, q = (n, p) => Math.sin(a * n + p) * Math.sin(a * 3 + p * 2); lean(s, 1); s.part.burnt = 1;
    s.gp = [BACK.gp[0] + 0.0014 * q(13, 1), BACK.gp[1] + 0.0036 * Math.sin(a) + 0.0014 * q(16, 2), BACK.gp[2] + 0.003 * Math.sin(a + 1)]; s.pitch += 1.4 * Math.sin(a - 0.5) + 0.9 * q(14, 0.4); s.roll += 1.6 * Math.sin(a * 2 + 0.9) + 0.8 * q(12, 2.2); s.yaw += 1.2 * Math.sin(a + 2);
    const u = t / 2.4, lift = (at) => K(u, [[at, 0], [at + 0.045, 1, 'smooth'], [at + 0.1, 0, 'back']]); s.ripple = [0.7 * lift(0.38), lift(0.33), lift(0.29), lift(0.25)]; s.part.slosh = [4 * Math.sin(a * 2 + 0.2), 5 * Math.sin(a * 3 - 0.6)]; s.part.tail = [4 * Math.sin(a * 2), 7 * Math.sin(a * 5)];
  } },
  // Let go: out of the hand at 0.035; the arm follows it down across him, heavier than after the stick.
  throw: { len: 0.32, moments: { gone: 0.035 }, fn(s, t) {
    s.part.burnt = 1; s.part.gone = t >= 0.035 ? 1 : 0; lean(s, K(t, [[0, 0.4], [0.035, 0, 'lin']]));
    s.gp = K(t, [[0, [-0.014, 0.070, 0.020]], [0.035, [0.018, 0.058, 0.150], 'lin'], [0.085, [0.055, -0.024, 0.185], 'out'], [0.16, [0.105, -0.150, 0.110], 'smooth'], [0.26, [0.10, -0.340, 0.02], 'in2'], [0.32, [0.08, -0.42, 0]]]);
    s.pitch = K(t, [[0, 12], [0.035, -18, 'lin'], [0.09, -42, 'out'], [0.2, -54, 'smooth']]); s.yaw = K(t, [[0, 0], [0.06, 12, 'out'], [0.16, 30, 'smooth']]); s.roll = K(t, [[0, 0], [0.08, 14, 'out'], [0.2, 26, 'smooth']]);
    s.R = [[0, { g: 'grip', to: [FLAT, K(t, [[0.02, 0], [0.05, 1, 'snap'], [0.12, 0.8], [0.28, 0.25, 'smooth']])] }]]; s.elbR = K(t, [[0, [0.02, 0.10, 0]], [0.05, [0, 0.10, 0.10], 'out'], [0.2, [0.03, -0.08, 0.06], 'smooth']]);
  } },
  // Stood down before his feet, upright all the way: a full bottle is set down, not dropped.
  lay: { len: 0.34, moments: { down: 0.16 }, fn(s, t) {
    lean(s, 0); s.part.gone = t >= 0.17 ? 1 : 0; s.gp = K(t, [[0, [0, 0, 0]], [0.16, [0.050, -0.165, 0.130], 'smooth'], [0.2, [0.050, -0.165, 0.125]], [0.34, [0.02, -0.38, 0.02], 'in2']]); s.pitch += K(t, [[0, 0], [0.08, -14, 'smooth'], [0.16, -9, 'smooth'], [0.34, -24]]); s.roll += K(t, [[0, 0], [0.16, -4, 'smooth']]); s.part.slosh = [12 * rung(t, 0.02, 4, 6), 6 * rung(t, 0.02, 3.4, 6)]; s.part.tail = [K(t, [[0, 0], [0.08, 20, 'smooth'], [0.16, -6, 'smooth']]), K(t, [[0, 0], [0.09, 26, 'smooth'], [0.16, -8, 'smooth']])];
    s.R = [[0, { g: 'grip', to: [FLAT, K(t, [[0.15, 0], [0.19, 0.7, 'out'], [0.3, 0.3, 'smooth']])] }]]; s.L = [[0, wait()], [0.2, OUTL, 'smooth']];
  } },
  // None left: the cigar alone.
  empty: { len: 2.8, loop: true, fn(s, t) { const a = (t / 2.8) * TAU; s.gp = [0, -0.50, 0]; s.part.gone = 1; s.L = [[0, { g: 'touch', off: [AIR.off[0], AIR.off[1] + 500 + 5 * Math.sin(a * 2), AIR.off[2]], turn: AIR.turn }]]; } },
};
const E = new THREE.Euler(), UP = V();
/** How the oil lies in the bottle: level in the world, and `slosh` degrees off it. About x, about z. */
function levelOf(s) { UP.set(0, 1, 0).applyEuler(E.set(-s.pitch * DEG, s.yaw * DEG, -s.roll * DEG, 'YXZ').clone()).normalize(); const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-s.pitch * DEG, s.yaw * DEG, -s.roll * DEG, 'YXZ')).invert(); UP.set(0, 1, 0).applyQuaternion(q); const k = s.part.slosh ?? [0, 0], up = Math.max(0.2, UP.y); return [Math.atan2(UP.z, up) / DEG + k[0], -Math.atan2(UP.x, up) / DEG + k[1]].map((v) => clamp(v, -MOST, MOST)); }
export const MOST = 19; // degrees the oil can lie off the square in the bottle, before it would reach the shoulder
for (const c of Object.values(clips)) { const f = c.fn; c.fn = (s, t) => { s.show.cigar = 1; s.round = { at: 0 }; s.L = [[0, OUTL]]; f(s, t); s.part.level = levelOf(s); }; }

export default {
  id: 'oil', made: '2026-12-28', name: 'lamp oil', hold: [0, 0, 0], build, rest: { at: [0.146, -0.182, -0.425], turn: [0, 0.10, 0] },
  marks: { spark: ['rag', [3, RAG.foot[1] + 20, 0]] }, start: { R: 'grip', L: OUTL }, elbow: { R: [-0.13, -0.26, -0.30] },
  grips: { grip: { side: 'R', k: [-36, -17, 34], fingers: [0.30, -0.16, 0.94], back: [-0.94, 0, 0.32], pose: { f: [[30, 60, 40, 4], [34, 62, 40, 1], [36, 62, 40, -3], [34, 60, 40, -6]], t: [20, 8, -50, 14, 14] }, solve: { from: [2, 10, 6], solid: ([x, y, z]) => { const a = Math.abs(x) - R + SOFT, b = Math.abs(z) - R + SOFT; return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(0, Math.max(a, b)) - SOFT; }, thumb: { at: [2, 11, -31], up: [0.1, 0.1, -1], nat: [10, 0, -40, 8, 10], span: [44, 44, 90, 30, 34] } } },
    touch: { side: 'L', pinch: TOUCH, pose: POINT.hold } },
  data: { foot: -BOT * MM, fire: { tall: 0.125, wide: 0.075 } }, // for the game: how far its foot is under the hold; how big the flame
  fire: { at: 'spark', tall: 0.125, wide: 0.075, k: (clip, t) => (clip === 'burn' ? 1 : clip === 'light' ? clamp((t - 0.10) / 0.22) : clip === 'throw' && t < 0.035 ? 1 : 0) }, // the flame itself is light/ragfire.js
  props: (B) => ({ cigar: inFingers(cigar(B), 'L', 0, 'round', POINT) }),
  move: { gone: (n, v) => n.bottle.scale.setScalar(v ? 0.001 : 1), burnt: (n, v) => n.char.scale.setScalar(v > 0.02 ? 0.94 + 0.06 * v : 0.001), tail: (n, v) => { const [a, b] = v || [0, 0]; n.tail0.quaternion.setFromAxisAngle(ACROSS, a * DEG); n.tail1.quaternion.setFromAxisAngle(ACROSS, b * DEG); },
    level: (n, v) => { const [a, b] = (v || [0, 0]).map((x) => x * DEG), l = n.level; l.rotation.set(a, 0, b); l.scale.set(1 / Math.cos(b), 1, 1 / Math.cos(a)); l.updateMatrix(); const m = n.bottle.children.find((o) => o.userData.hinge), h = m?.userData.hinge; if (!h) return; const P = m.geometry.attributes.position, p = V(); h.idx.forEach((i, k) => { p.copy(h.rest[k]).applyMatrix4(l.matrix); P.setXYZ(i, p.x, p.y, p.z); }); P.needsUpdate = true; } }, clips,
};
