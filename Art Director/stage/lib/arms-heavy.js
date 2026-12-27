// The heavy revolver: five chambers long enough for the buffalo rifle's round, an eight-sided barrel browned nearly black, a
// cylinder in the white with buffalo cut round it, grips of stag horn, a ring in the butt. Drawn for this game; no maker's gun.
// The grip, the hammer's spur and the trigger lie where the six-shooter's do, so the same hand holds it and the same thumb cocks it.
// The game knows it as `heavy`.   Virgil, AD, 2026-12-27.
import * as THREE from 'three';
import { Sheet, PAINT, bench, side, turned, wears, breathe, V, K, add3, bump, ring, clamp, mix, mixPose, MM, DEG, TAU } from './arms-kit.js';
import { BACK, FRONT, BUTT, GRIP_HALF, HAMMER_PIVOT, TRIGGER_PIVOT, norm2, loft, squircle, spline, inset, arc, extrude, paint as wearing } from './gun.js';
import { makeSix, reach, thumbCocks, toLoad, LEFT, PINCH } from './arms-six.js';
import { HOLD, gatePlate, patch, domeZ, CHANNEL, CHANNEL_R, GATE_PIVOT, GATE_OPEN, ROD_TRAVEL, SPARES } from './sixgun.js';

const CY = -12, R = 25, BIG = R / 20.8, CH = 16.2, BORE = CY + CH, BACKZ = -43, FACE = 20, LONG = 56, STEP = TAU / 5, HALF = 0.25; // HALF: how far round the cylinder stands while it is loaded, so a chamber lies at the gate
const GATE = [GATE_PIVOT[0] * BIG, CY + (GATE_PIVOT[1] - CHANNEL[1]) * BIG, 0], MOUTH = [-CH, CY];

function buffalo(g, x, y, s, ink) { // one running beast, as an engraver would cut it: hump, low head, thin legs
  g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = ink; g.beginPath();
  g.moveTo(-10, 3); g.quadraticCurveTo(-6, 6, -1, 6.4); g.quadraticCurveTo(4, 9.6, 8, 6.6); g.quadraticCurveTo(11, 5, 12.4, 1.8); g.lineTo(13.6, -1); g.quadraticCurveTo(12.6, -3.4, 10.4, -3.6); g.lineTo(9.6, -6); g.lineTo(8.2, -3.4); g.quadraticCurveTo(5, -4, 3.6, -2.4);
  g.lineTo(6.4, -5.4); g.lineTo(9.4, -8.4); g.lineTo(8.6, -9); g.lineTo(5, -6.2); g.lineTo(1.6, -3); g.quadraticCurveTo(-3, -2, -6, -2.4); g.lineTo(-9.4, -5.2); g.lineTo(-13.6, -7.6); g.lineTo(-13.4, -8.6); g.lineTo(-8.4, -6.4); g.lineTo(-8, -3); g.lineTo(-10.4, -1); g.quadraticCurveTo(-11.4, 1, -10, 3); g.fill();
  g.lineWidth = 0.8; g.strokeStyle = ink; g.beginPath(); g.moveTo(-10, 2.4); g.quadraticCurveTo(-13.4, 5.4, -15.4, 3.4); g.stroke();
  g.strokeStyle = '#c9cecb'; g.lineWidth = 0.55; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(1.6 + i * 1.5, 5.4 - i * 0.2); g.lineTo(3 + i * 1.5, 1.6 - i * 0.4); g.stroke(); } g.restore();
}
let kept = null;
function sheet() {
  if (kept) return kept; const S = kept = new Sheet(1874, { horn: '#b99f74', ring: '#767d80' });
  S.region('barrel', [20, 190], [-14, 24], [0, 0, 620, 170], (g, r, b) => {
    g.fillStyle = '#4a403c'; g.fillRect(b.z0, b.y0, b.w, b.h);
    for (let i = 0; i < 46; i++) { g.fillStyle = r() < 0.5 ? '#3b3332' : '#5c4e46'; g.globalAlpha = 0.5; PAINT.blob(g, r.range(b.z0, b.z1), r.range(b.y0, b.y1), r.range(1, 3), 0.5, 9, 8); } g.globalAlpha = 1;
    const ink = '#191619'; g.fillStyle = ink; g.fillRect(27, -14, 1.1, 40); g.fillRect(30, -14, 0.6, 40); g.fillRect(172, -14, 1.1, 40); g.fillRect(169.4, -14, 0.6, 40); PAINT.scroll(g, 40, 5, 6, 1, '#8b7c6e', 0.7); PAINT.scroll(g, 52, 4.4, 5, -1, '#8b7c6e', 0.65); PAINT.scroll(g, 160, 4.6, 4.4, 1, '#8b7c6e', 0.6);
    g.fillStyle = '#7d7470'; g.beginPath(); g.moveTo(190, 24); g.lineTo(183, 24); g.lineTo(186, 14); g.lineTo(181, 5); g.lineTo(186, -4); g.lineTo(182, -14); g.lineTo(190, -14); g.fill();
  });
  S.region('frame', [-74, 30], [-52, 24], [620, 0, 404, 295], (g, r, b) => {
    PAINT.cased(g, r, b, { size: 26, step: 0.4, colors: ['#465158', '#56626a', '#77603f', '#4b4650'] });
    const ink = '#a7b0ae'; PAINT.scroll(g, -30, -43, 3.6, 1, ink, 0.5); PAINT.scroll(g, -52, -30, 7.4, -1, ink, 0.7); PAINT.scroll(g, -54, -14, 6, 1, ink, 0.65); PAINT.scroll(g, 12, -42, 3, -1, ink, 0.5); PAINT.scroll(g, -20, 17.6, 2.2, 1, ink, 0.5); PAINT.scroll(g, 6, 17.6, 2.2, -1, ink, 0.5);
    for (const [z, y, q] of [[-60.5, -20.5, 3.2], [-43.5, -42, 2.4], [-14, -43, 2.4], [-65, -8, 2]]) { g.fillStyle = 'rgba(16,18,24,0.6)'; g.beginPath(); g.arc(z, y, q + 0.8, 0, 7); g.fill(); g.fillStyle = '#a3aeb0'; g.beginPath(); g.arc(z, y, q, 0, 7); g.fill(); g.strokeStyle = '#20242c'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(z - q * 0.7, y - q * 0.5); g.lineTo(z + q * 0.7, y + q * 0.5); g.stroke(); }
  });
  S.region('cylinder', [BACKZ, FACE], [0, 157], [0, 170, 400, 760], (g, r, b) => { // unrolled: five buffalo, each on its own chamber, between two rows of leaves
    g.fillStyle = '#97a1a3'; g.fillRect(b.z0, b.y0, b.w, b.h);
    for (let i = 0; i < 60; i++) { g.fillStyle = r() < 0.5 ? '#88949a' : '#a9b2b1'; g.globalAlpha = 0.5; PAINT.blob(g, r.range(b.z0, b.z1), r.range(b.y0, b.y1), r.range(1, 4), 0.5, 9, 3); } g.globalAlpha = 1;
    const ink = '#2d333a', w = 157 / 5;
    g.fillStyle = ink; for (const z of [-30.5, -28.6, 14.4, 16.2]) g.fillRect(z, 0, z === -30.5 || z === 16.2 ? 0.7 : 1.2, 157);
    for (let k = 0; k < 5; k++) {
      const y = (k + 0.75) * w; // between two notches, where the wall of a chamber is thickest: what the eye sees in the hold
      g.save(); g.translate(-7, y); g.rotate(-Math.PI / 2 * 0); buffalo(g, 0, 0.4, 1.02, ink); g.restore();
      g.strokeStyle = ink; g.lineWidth = 0.7; g.beginPath(); g.moveTo(-27, y - 8.8); g.quadraticCurveTo(-8, y - 11, 13, y - 8.6); g.stroke(); for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(-24 + i * 4.4, y - 9.6); g.lineTo(-23 + i * 4.4 + r() * 2, y - 7.2 - r() * 1.6); g.stroke(); } // the grass
      PAINT.scroll(g, -20, y + w / 2, 4.6, 1, ink, 0.6); PAINT.scroll(g, -8, y + w / 2, 4, -1, ink, 0.55); PAINT.scroll(g, 5, y + w / 2, 4.4, 1, ink, 0.6);
    }
  }, false);
  S.region('horn', [-120, -56], [-118, -8], [420, 300, 300, 516], (g, r, b) => {
    g.fillStyle = '#b79c70'; g.fillRect(b.z0, b.y0, b.w, b.h);
    for (let i = 0; i < 70; i++) { // the ridges of an antler run down it
      const z = r.range(b.z0, b.z1), y = r.range(b.y0, b.y1), l = r.range(14, 44); g.strokeStyle = r() < 0.5 ? '#6e5236' : r() < 0.5 ? '#8f7349' : '#dccba0'; g.globalAlpha = r.range(0.5, 0.95); g.lineWidth = r.range(0.6, 2); g.beginPath(); g.moveTo(z, y); g.bezierCurveTo(z - 2 + r() * 2, y - l * 0.3, z - 5 + r() * 3, y - l * 0.6, z - 7, y - l); g.stroke();
    } g.globalAlpha = 1;
    g.fillStyle = 'rgba(40,24,16,0.65)'; g.beginPath(); g.arc(-90, -62, 4, 0, 7); g.fill(); g.fillStyle = '#a3aeb0'; g.beginPath(); g.arc(-90, -62, 3, 0, 7); g.fill();
  });
  S.region('bright', [-90, 0], [-120, 26], [740, 300, 284, 460], (g, r, b) => { g.fillStyle = '#8b9698'; g.fillRect(b.z0, b.y0, b.w, b.h); for (let i = 0; i < 40; i++) { g.fillStyle = r() < 0.5 ? '#7c888c' : '#9fa8a8'; g.globalAlpha = 0.5; PAINT.blob(g, r.range(b.z0, b.z1), r.range(b.y0, b.y1), r.range(1.5, 5), 0.5, 9, 3); } g.globalAlpha = 1; });
  return S;
}
/** An eight-sided bar along z: [z, half across the flats], its flats up, down and to the sides. */
function octagon(st) {
  const pos = [], c = 1 / Math.cos(TAU / 16), P = (z, r, k) => { const a = ((k + 0.5) / 8) * TAU; return [r * c * Math.cos(a), BORE + r * c * Math.sin(a), z]; };
  for (let i = 0; i < st.length - 1; i++) for (let k = 0; k < 8; k++) { const [z0, r0] = st[i], [z1, r1] = st[i + 1], a = P(z0, r0, k), b = P(z0, r0, k + 1), d = P(z1, r1, k), e = P(z1, r1, k + 1); pos.push(...a, ...b, ...e, ...a, ...e, ...d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
}
/** A piece of the six-shooter's gate, made to this gun's size and laid in gun space. at: its own zero there. */
const fit = (g, at) => { const x = g.clone(); x.scale(1000 * BIG, 1000 * BIG, 1000); x.translate(at[0], at[1], 0); x.deleteAttribute('color'); x.computeVertexNormals(); return x; };

function round(B, empty, sides, name) {
  const n = sides, L = [wears('#primer', turned([[[2.8, -0.05], [0, -0.05]]], 6)), wears('#rim', turned([[[7.4, 0], [2.8, 0]]], n)), wears('#case', turned([[[7.4, 0], [7.4, 1.6], [6.4, 1.9]], [[6.4, 1.9], [6.2, 42]]], n))];
  L.push(...(empty ? [wears('#dark', turned([[[6.0, 42], [0, 34]]], n))] : [wears('#lead', turned([[[6.0, 42], [5.8, 48], [4.6, 53], [2.6, LONG], [0, LONG]]], n))]));
  const g = B.loose(name, 'brass', ...L); const m = g.children[0]; m.name = `${name}-m`; return g;
}

export const BIGGUN = {
  chambers: 5, step: STEP, cocked: -0.78, pulled: 0.22, gateOpen: GATE_OPEN, rodTravel: ROD_TRAVEL * 1.25, long: LONG, sheet,
  build(parent) {
    const S = sheet(), B = bench(S), rev = B.gun; rev.name = 'iron'; rev.position.set(HOLD[0] * MM, HOLD[1] * MM, HOLD[2] * MM); parent.add(rev);
    B.node('cylinder', [0, CY, (BACKZ + FACE) / 2]); B.node('hammer', HAMMER_PIVOT); B.node('trigger', TRIGGER_PIVOT); B.node('rod', [0, 0, 0]); B.node('gate', GATE); B.node('seated-arm', [0, CY, 0]); B.node('seated', [MOUTH[0], MOUTH[1], 0], 'seated-arm');
    const tube = (runs, n, x, y) => turned(runs, n).translate(x, y, 0);
    // ---- the barrel, its rib and sight, the housing of the rod, the pin
    B.add('gun', 'steel', wears('barrel', octagon([[21, 12.6], [120, 11.4], [184.6, 11]])), wearing(octagon([[184.6, 11], [186, 9.8]]), () => 0.75), tube([[[9.9, 186, 0.5], [6.6, 186, 0.3]], [[6.6, 186, -0.6], [6.4, 170, -0.95]], [[6.4, 170, -0.95], [0, 170, -0.95]]], 16, 0, BORE),
      wears('barrel', side([[24, BORE + 11], [24, BORE + 14.6], [178, BORE + 12.8], [180, BORE + 10]], 5.2, { bevel: 0.6 })), wears('barrel', tube([[[5.8, 21], [5.8, 136], [5.2, 139.6], [3.4, 142], [0, 143]]], 12, -12.4, -8.2)), tube([[[3.4, 21], [3.4, 34]], [[3.4, 34], [5, 34]], [[5, 34], [5, 40, 0.5]], [[5, 40, 0.8], [0, 41, 0.6]]], 10, 0, CY));
    B.add('gun', 'brass', wears('#brassWorn', side([[168, BORE + 12], [169.4, BORE + 17.6], [172, BORE + 19], [175.6, BORE + 18], [178, BORE + 12]], 2.6, { bevel: 0.5 })));
    // ---- the frame
    const F = [[26, 19], [25, 20.6], [-49.5, 20.6], [-54.4, 18.2], [-58.2, 13.8], [-60.8, 9], [-62.4, 3.2], [-61, 1.6], [-62.6, -2.2], [-64.4, -6.2], [-66, -10.6], [-67.6, -15.6], [-60.4, -47], [-6, -47], [6, -46.2], [14, -43.2], [20.4, -37.6], [24.6, -30.6], [26, -24]];
    B.add('gun', 'steel', wears('frame', side(F, 19.5, { holes: [[[-42.4, -38.4], [21.4, -38.4], [21.4, 14.6], [-42.4, 14.6]]], bevel: 1, wear: 0.85 })), wears('frame', turned([[[8, -56.5], [12.5 * BIG, -55.2], [16.5 * BIG, -52.6], [19.3 * BIG, -49.4], [20.6 * BIG, -46]], [[20.6 * BIG, -46, 0.3], [20.6 * BIG, -43.6, 0.6]], [[20.6 * BIG, -43.6, 0.9], [20 * BIG, -43, 0.9]], [[20 * BIG, -43], [0, -43]]], 22).translate(0, CY, 0)),
      wears('frame', extrude([[-8.6, 20], [-8.2, 22.4], [-1.4, 22.8], [-0.8, 21.4], [0.8, 21.4], [1.4, 22.8], [8.2, 22.4], [8.6, 20]], 74, { bevel: 0, crease: 20 }).translate(0, 0, -11.6)));
    // ---- the guard and the straps, bright
    B.add('gun', 'steel', wears('bright', side([[-61.5, -46.4], [-8, -46.4], [-5, -48], [-6, -50.4], [-61.5, -50.4]], 17, { bevel: 0.7, wear: 0.4 })), wears('bright', side([[-58.4, -48.6], ...arc(-39.5, -54, 18.9, 21, 180, 360, 12), [-20.6, -48.6]], 12.6, { holes: [[[-54.6, -48.9], ...arc(-39.5, -54, 15.1, 17.2, 180, 360, 12), [-24.4, -48.9]]], bevel: 1.2, wear: 0.6, crease: 60 })));
    const back = spline([[-68.2, -9.5], ...BACK], 2), front = spline([...FRONT].reverse().concat([[-58.6, -46.6]]), 2), ringOut = [...back, ...BUTT, ...front];
    B.add('gun', 'steel', wears('bright', side(ringOut, 12.7, { holes: [inset(ringOut, 2.8)], bevel: 0.9, wear: 0.6, crease: 60 })), wears('bright', side([[-62.6, 2.8], [-64.6, -0.6], [-66.4, -4.4], [-68.2, -8.8], [-69.5, -13], [-70.6, -15], [-67.6, -16.2], [-66.6, -13.6], [-65.3, -9.6], [-63.6, -5.4], [-61.8, -1.6], [-60.4, 1.2]], 18, { bevel: 0.7, wear: 0.5, crease: 50 })),
      wears('#ring', new THREE.TorusGeometry(6, 1.3, 5, 12).rotateY(Math.PI / 2).translate(0, -121, -91)));
    // ---- horn
    const X = V(-1, 0, 0), rings = BACK.map((b, i) => { const f = FRONT[i], d = norm2([f[0] - b[0], f[1] - b[1]]), len = Math.hypot(f[0] - b[0], f[1] - b[1]), u = V(0, d[1], d[0]), w = V().crossVectors(u, X), c = V(0, (b[1] + f[1]) / 2, (b[0] + f[0]) / 2); if (!i) c.addScaledVector(w, -2.2); if (i === BACK.length - 1) c.addScaledVector(w, -0.5);
      return Array.from({ length: 14 }, (_, j) => { const [p, q] = squircle((j / 14) * TAU, 2.5); return c.clone().addScaledVector(u, (len / 2 - 0.35) * p).addScaledVector(X, (GRIP_HALF[i] + 0.4 * Math.sin(i * 2.6 + j * 1.9)) * q); }); });
    B.add('gun', 'walnut', wears('horn', loft(rings, { startFlat: true, endFlat: true })));
    // ---- the cylinder: smooth, bright, engraved
    const body = turned([[[R - 1.2, BACKZ + 0.2, 0.7], [R, BACKZ + 1.4, 0.7]], [[R, BACKZ + 1.4], [R, FACE - 3]], [[R, FACE - 3, 0.6], [R - 1.8, FACE, 0.8]]], 30).translate(0, CY, 0); wears('cylinder', body); body.userData.lay = (x, y, z, u) => [z, u * 157];
    const lids = turned([[[0, BACKZ + 0.2], [R - 1.2, BACKZ + 0.2]]], 20).translate(0, CY, 0), mouth = turned([[[R - 1.8, FACE, 0.35], [0, FACE, 0.35]]], 20).translate(0, CY, 0), holes = [];
    for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU + Math.PI / 2; holes.push(wearing(new THREE.CircleGeometry(7, 9).translate(CH * Math.cos(a), CY + CH * Math.sin(a), FACE + 0.08), () => -0.92)); const n = new THREE.PlaneGeometry(3.4, 6).rotateX(-Math.PI / 2).translate(0, R + 0.08, -36.5).rotateZ(a - Math.PI / 2 + 0.2); n.translate(0, CY, 0); holes.push(wearing(n, () => -0.8)); }
    B.add('cylinder', 'steel', body, lids, mouth, ...holes);
    // ---- the hammer with its long spur, the trigger, the rod's head
    const spur = [[-67, 15.2], [-71, 16], [-75, 17.6], [-78.5, 20], [-81, 22.6]], teeth = spur.flatMap((p, i) => (i < spur.length - 1 ? [[p[0], p[1] - 0.05], [(p[0] + spur[i + 1][0]) / 2, (p[1] + spur[i + 1][1]) / 2 + 0.6]] : [p]));
    B.add('hammer', 'steel', wears('bright', side([[-50.3, 19.4], [-53, 21.6], [-57, 21.6], [-61, 19], ...spur, [-82.8, 23], [-83.8, 21.6], [-81.5, 18.2], [-78, 14.6], [-74, 11.2], [-70.5, 8.4], [-67.5, 5], [-65.5, 1], [-64.5, -4], [-64, -12], [-63.5, -20], [-61, -26], [-56.5, -27], [-53, -23], [-51, -15], [-50.3, -6]], 10.4, { bevel: 0.9, wear: 0.85, crease: 38 })), wearing(side([...teeth, [-80.6, 21.4], [-67, 14.4]], 9, { bevel: 0, crease: 10 }), (p, n) => (n.y > 0.3 ? 0.4 : -0.4)));
    const T = (dz, dy) => [TRIGGER_PIVOT[2] + dz, TRIGGER_PIVOT[1] + dy]; B.add('trigger', 'steel', wears('bright', side([T(3.4, 2), T(-4.4, 2), T(-5.2, -5), T(-5.2, -9.5), T(-4.6, -15), T(-2.8, -20.5), T(-0.6, -24.4), T(1.4, -26.4), T(3, -26.6), T(3.6, -25.2), T(3, -22), T(1.9, -18), T(1.2, -14), T(1.2, -9.5), T(2.2, -5.5), T(3.4, -2)], 6.6, { bevel: 0.6, wear: 0.7, crease: 40 })));
    B.add('rod', 'steel', tube([[[0, 126], [4.4, 126]], [[4.4, 126, 0.6], [4.4, 129, 0.6]], [[4.4, 129], [0, 129]]], 10, -18.4, -12.4), tube([[[1.9, 100], [1.9, 127]]], 6, -18.4, -12.4));
    // ---- the gate, the channel behind it, the head of a seated round
    B.add('gate', 'steel', wears('frame', fit(gatePlate(), GATE)), wears('bright', new THREE.BoxGeometry(4, 8, 4.6).translate(-28.4, CY, -45.8)));
    B.add('gun', 'steel', wears('#leadDark', fit(patch(CHANNEL, CHANNEL_R + 1.1, 0.75, [0, 0], [1], 14), MOUTH)), wears('#dark', fit(patch(CHANNEL, CHANNEL_R, 1, [0, 0], [1], 14), MOUTH)));
    B.add('seated', 'brass', wears('#rim', fit(patch(CHANNEL, 6.2, 1.25, [0, 0], [1], 12), MOUTH)), wears('#primer', fit(patch(CHANNEL, 2.2, 1.5, [0, 0], [1], 8), MOUTH)));
    const place = (name, at) => { const g = new THREE.Group(); g.name = name; g.position.set(at[0] * MM, at[1] * MM, at[2] * MM); rev.add(g); return g; };
    return { rev, B, hammer: B.nodes.hammer, cylinder: B.nodes.cylinder, trigger: B.nodes.trigger, rod: B.nodes.rod, gate: B.nodes.gate, seatedArm: B.nodes['seated-arm'], seated: B.nodes.seated, marks: { muzzle: place('muzzle', [0, BORE, 187]), gap: place('gap', [0, BORE, 20.5]), mouth: place('gate-mouth', [MOUTH[0], MOUTH[1], domeZ(13.5) - 0.7]) } };
  },
  round: (P, sides, name) => round(P.B, false, sides, name), empty: (P, name) => round(P.B, true, 6, name),
};

// ---------------------------------------------------------------------------------------------------------- the clips
export const REST = { at: [0.132, -0.160, -0.40], turn: [0.05, 0.17, 0.03] };
export const LOAD = { gp: [-0.004, -0.036, 0.004], yaw: 2.5, pitch: 36, roll: 74 };
const GO = (LONG + 4 - PINCH.far) * MM, AWAY = { eye: [0.17, -0.225, -0.03], q: [-62, -12, 66], pose: LEFT.hold }, gate = (x) => ({ kind: 'gate', of: 'R', go: 0, lift: 0, pose: LEFT.hold, ...x }), load = (s, w) => toLoad(s.R, w, LOAD);

/** One round, as the six-shooter's: the hand drives it in, the thumb sends it home at 0.12, the cylinder goes one on, the next rolls up. */
const roundClip = (lean) => ({ len: 0.34, moments: { seat: 0.12, click: 0.185 }, fn(s, t) {
  const h = s.R; load(s, 1); h.hammer = 0.5; h.gate = 1; s.spares.L = 1; const seat = 0.12, hit = K(t, [[0.045, 0], [seat, 1, 'in3'], [0.15, 0.9], [0.27, 0, 'smooth']]), click = K(t, [[0.15, 0], [0.176, 1, 'snap'], [0.3, 0, 'smooth']]);
  s.hand.L = gate({ go: K(t, [[0, 0], [0.04, -0.006, 'smooth'], [0.1, GO, 'in2'], [0.16, GO], [0.226, -0.012, 'smooth'], [0.33, 0, 'smooth']]), lift: K(t, [[0.16, 0], [0.226, 0.011, 'smooth'], [0.32, 0, 'smooth']]), aside: K(t, [[0.16, 0], [0.226, 0.02, 'smooth'], [0.32, 0, 'smooth']]),
    pose: t < 0.16 ? mixPose(LEFT.hold, LEFT.push, K(t, [[0.05, 0], [0.096, 0.55, 'smooth'], [seat, 1, 'in2']])) : t < 0.226 ? mixPose(LEFT.push, LEFT.open, K(t, [[0.16, 0], [0.226, 1, 'smooth']])) : mixPose(LEFT.open, LEFT.hold, K(t, [[0.226, 0], [0.3, 1, 'out']])) });
  s.round.L = t < seat ? { at: K(t, [[0.055, 0], [seat, PINCH.far, 'in2']]) } : t < 0.175 ? null : { from: 1 - K(t, [[0.175, 0], [0.295, 1, 'smooth']]) };
  h.seat = t < seat ? 0 : K(t, [[0.17, 1], [0.24, 0, 'in2']]); h.seatTurn = K(t, [[0.15, 0], [0.24, 0.7, 'out']]); h.cyl = HALF + K(t, [[0.15, 0], [0.25, 1, 'back']]);
  h.gp = add3(h.gp, [-0.003 * hit, -0.006 * hit, 0.010 * hit]); h.pitch -= 3 * hit; h.roll += 4 * click + lean * K(t, [[0.03, 0], [seat, 2.4, 'smooth'], [0.32, 0, 'smooth']]); h.yaw += lean * K(t, [[0.03, 0], [seat, 1.6, 'smooth'], [0.32, 0, 'smooth']]); s.elbow.R = [0, -0.014 * hit, 0.004 * hit];
} });

const clips = {
  // It is heavy: the muzzle sinks as he breathes out and is lifted again, slower than any other gun.
  idle: { len: 3.0, loop: true, fn(s, t) {
    const h = s.R, a = (t / 3) * TAU, lift = (t0) => K(t, [[t0, 0], [t0 + 0.13, 1, 'smooth'], [t0 + 0.3, 0, 'back']]), sag = 0.5 - 0.5 * Math.cos(a);
    h.gp = [0.0024 * Math.sin(a), -0.0036 * sag + 0.001 * Math.sin(a * 2), 0.001 * Math.sin(a + 0.4)]; h.pitch = 0.8 - 2.2 * sag; h.roll = 1.2 * Math.sin(a + 0.4); h.yaw = 0.6 * Math.sin(a - 0.5); h.ripple = [0.5 * lift(2.1), lift(1.84), lift(1.72), lift(1.6)]; s.elbow.R = [0.004 * Math.sin(a - 0.4), 0.005 * Math.sin(a * 2), 0];
  } },
  // A mule's kick: up past the hat in three frames, it hangs there; then its own weight brings it down through the line, and the thumb draws the long hammer.
  fire: { len: 0.72, moments: { shot: 0, cocked: 0.56 }, fn(s, t) {
    const h = s.R; h.trigger = h.squeeze = K(t, [[0, 1], [0.08, 1], [0.18, 0, 'smooth']]);
    h.slip = K(t, [[0, 0], [0.045, 15, 'snap'], [0.1, 15], [0.34, 0, 'smooth']]); h.loose = K(t, [[0, 0], [0.04, 1.2, 'snap'], [0.2, 0.8, 'smooth'], [0.4, 0, 'smooth']]);
    h.pitch = K(t, [[0, 0], [0.066, 33, 'snap'], [0.15, 30, 'smooth'], [0.385, -6.5, 'smooth'], [0.545, 3.6, 'smooth'], [0.56, 3.8], [0.6, -1.8, 'snap'], [0.72, 0.8, 'smooth']]);
    h.gp = [K(t, [[0, 0], [0.06, -0.012, 'snap'], [0.4, 0.002, 'smooth'], [0.72, 0, 'smooth']]), K(t, [[0, 0], [0.066, 0.042, 'snap'], [0.15, 0.036, 'smooth'], [0.385, -0.018, 'smooth'], [0.56, 0, 'smooth'], [0.72, 0, 'smooth']]), K(t, [[0, 0], [0.05, -0.078, 'snap'], [0.13, -0.07], [0.385, 0.012, 'smooth'], [0.56, -0.004, 'smooth'], [0.72, 0, 'smooth']])];
    h.roll = K(t, [[0, 0], [0.06, -11, 'snap'], [0.3, 1, 'smooth'], [0.545, 5, 'smooth'], [0.72, 0, 'back']]); h.yaw = K(t, [[0, 0], [0.06, -5, 'snap'], [0.36, 1, 'smooth'], [0.72, 0, 'smooth']]);
    s.elbow.R = [0, K(t, [[0.017, 0], [0.1, -0.05, 'out'], [0.4, 0.012, 'smooth'], [0.72, 0, 'smooth']]), K(t, [[0.017, 0], [0.1, -0.05, 'out'], [0.4, 0, 'smooth']])]; thumbCocks(h, t, 0.3, 0.42, 0.56, 0, 0.09);
  } },
  dry: { len: 0.5, moments: { click: 0, cocked: 0.36 }, fn(s, t) {
    const h = s.R; h.trigger = h.squeeze = K(t, [[0, 1], [0.08, 1], [0.15, 0, 'smooth']]); const look = K(t, [[0.09, 0], [0.21, 1, 'back'], [0.34, 0.9], [0.5, 0, 'smooth']]);
    h.pitch = K(t, [[0, 0], [0.03, -3.4, 'snap'], [0.09, -2.6]]) * (1 - look) + 9 * look; h.yaw = -9 * look; h.roll = 16 * look; h.gp = [0.012 * look, 0.004 * look, -0.012 * look]; thumbCocks(h, t, 0.14, 0.23, 0.36);
  } },
  // The blow: thrown up over the shoulder, then the barrel comes down like an axe, from the right down to the left. It lands at 0.15, and stops there for a blink.
  alt: { len: 0.7, moments: { swing: 0.07, lands: 0.15, cocked: 0 }, fn(s, t) {
    const h = s.R; h.gp = K(t, [[0, [0, 0, 0]], [0.075, [-0.036, 0.086, -0.020], 'out'], [0.15, [0.120, 0.020, 0.150], 'in2'], [0.185, [0.128, 0.012, 0.150]], [0.27, [0.168, -0.040, 0.105], 'out'], [0.34, [0.130, -0.046, 0.060], 'smooth'], [0.56, [0, 0, 0], 'smooth']]);
    h.pitch = K(t, [[0, 0], [0.075, 74, 'out'], [0.15, 8, 'in2'], [0.185, 5], [0.27, -13, 'out'], [0.34, -10, 'smooth'], [0.56, 2, 'smooth'], [0.7, 0, 'smooth']]); h.yaw = K(t, [[0, 0], [0.075, -14, 'out'], [0.15, 26, 'in2'], [0.185, 27], [0.27, 46, 'out'], [0.6, 0, 'smooth']]); h.roll = K(t, [[0, 0], [0.075, -16, 'out'], [0.15, 44, 'in2'], [0.27, 58, 'out'], [0.6, 0, 'smooth']]);
    s.elbow.R = K(t, [[0, [0, 0, 0]], [0.075, [-0.02, 0.10, -0.02], 'out'], [0.15, [0.06, 0.06, 0.10], 'in2'], [0.3, [0.08, 0, 0.06], 'smooth'], [0.6, [0, 0, 0], 'smooth']]); h.squeeze = -0.6 * bump(t, 0, 0.06, 0.5);
  } },
  draw: { len: 0.45, moments: { out: 0.06, cocked: 0.31 }, fn(s, t) {
    const h = s.R; h.gp = K(t, [[0, [-0.044, -0.13, -0.05]], [0.075, [-0.030, -0.035, -0.045], 'out'], [0.18, [-0.004, 0.020, -0.012], 'smooth'], [0.27, [0.002, -0.004, 0.004], 'smooth'], [0.38, [0, 0, 0], 'smooth']]);
    h.pitch = K(t, [[0, -60], [0.07, -50, 'smooth'], [0.19, 10, 'smooth'], [0.29, -3, 'smooth'], [0.31, -2.4], [0.34, -4.6, 'snap'], [0.45, 0.8, 'smooth']]); h.roll = K(t, [[0, -34], [0.1, -24, 'smooth'], [0.22, 5, 'smooth'], [0.36, 0, 'smooth']]); h.yaw = K(t, [[0, -20], [0.1, -13, 'smooth'], [0.2, 2, 'smooth'], [0.33, 0, 'smooth']]);
    h.slip = K(t, [[0, -3], [0.1, -10, 'smooth'], [0.2, 6, 'smooth'], [0.31, 0, 'smooth']]); s.elbow.R = K(t, [[0, [-0.05, -0.05, -0.03]], [0.22, [0, 0.015, 0], 'smooth'], [0.4, [0, 0, 0], 'smooth']]);
    const x = K(t, [[0.1, 0], [0.31, 1, 'in2']]); h.hammer = x; h.cyl = x; reach(h, K(t, [[0, 1], [0.31, 1], [0.42, 0, 'smooth']])); h.thumb = t < 0.322 ? 2 + 2 * x : K(t, [[0.322, 4], [0.365, 5, 'smooth'], [0.42, 6, 'out']]);
  } },
  // Rolled over with a grunt; the gate; the rod knocks five long cases out; the hand is ready with a round at 0.5.
  reloadStart: { len: 0.68, moments: { gate: 0.2, out: 0.25, ready: 0.5 }, fn(s, t) {
    const h = s.R; load(s, K(t, [[0.02, 0], [0.15, 1.07, 'smooth'], [0.21, 1, 'smooth']])); h.roll += K(t, [[0, 0], [0.03, -6, 'out'], [0.1, 0, 'smooth']]); h.pitch += K(t, [[0, 0], [0.03, -4, 'out'], [0.11, 0, 'smooth']]); h.slip = K(t, [[0, 0], [0.08, -9, 'smooth'], [0.17, 5, 'smooth'], [0.25, 0, 'smooth']]);
    h.hammer = K(t, [[0.055, 1], [0.12, 0.5, 'smooth']]); h.thumb = t < 0.055 ? K(t, [[0, 0], [0.027, 1, 'out'], [0.055, 4, 'smooth']]) : t < 0.12 ? 2 + 2 * h.hammer : K(t, [[0.12, 3], [0.17, 5, 'smooth'], [0.24, 6, 'out']]); reach(h, K(t, [[0, 0], [0.055, 1, 'smooth'], [0.11, 1], [0.18, 0, 'smooth']]));
    h.cyl = K(t, [[0.04, 0], [0.12, HALF, 'smooth'], [0.22, HALF], [0.44, 4 + HALF, 'out'], [0.56, 4 + HALF], [0.6, 5 + HALF, 'back']]); h.gate = K(t, [[0.15, 0], [0.2, 1, 'in2'], [0.235, 0.86, 'out'], [0.28, 1, 'smooth']]); h.rod = K(t, [[0.215, 0], [0.26, 1, 'out'], [0.29, 0.7], [0.315, 1, 'out'], [0.39, 0, 'in2']]);
    const jolt = bump(t, 0.195, 0.217, 0.34), flick = K(t, [[0.33, 0], [0.365, -0.5, 'smooth'], [0.39, 1, 'snap'], [0.5, 0, 'smooth']]), sink = Math.sin(Math.PI * clamp((t - 0.46) / 0.22)); h.roll += 4 * jolt + 10 * flick; h.pitch += 6 * flick - 1.8 * sink; h.yaw -= 3 * flick; h.gp = add3(h.gp, [-0.006 * flick, -0.006 * jolt + 0.007 * flick - 0.004 * sink, 0]);
    s.elbow.R = [0, 0.02 * bump(t, 0.02, 0.12, 0.28) - 0.02 * flick, 0]; h.cases = [0.235, 0.255, 0.28, 0.305, 0.38].map((x) => t - x);
    s.hand.L = [[0.27, AWAY], [0.5, gate({ go: -0.004, lift: 0.004 }), 'smooth', [0.03, -0.01, -0.02]], [0.68, gate({}), 'smooth']]; s.round.L = { at: 1.6 * Math.sin(Math.PI * clamp((t - 0.5) / 0.18)) }; s.spares.L = 1;
  } },
  reloadRound: roundClip(1), reloadRoundB: roundClip(-1),
  // The fifth: driven in, and the thumb lies on the open gate.
  reloadLast: { len: 0.34, moments: { seat: 0.12 }, fn(s, t) {
    const h = s.R; load(s, 1); h.hammer = 0.5; h.gate = 1; s.spares.L = 1; const seat = 0.12, hit = K(t, [[0.035, 0], [seat, 1, 'in3'], [0.2, 0, 'smooth']]);
    s.hand.L = [[0, gate({ go: K(t, [[0, 0], [0.045, -0.010, 'smooth'], [0.1, GO, 'in2'], [0.15, GO]]), pose: mixPose(LEFT.hold, LEFT.push, K(t, [[0.05, 0], [0.096, 0.55, 'smooth'], [seat, 1, 'in2']])) })], [0.14, gate({ go: GO, pose: LEFT.push }), 'lin'], [0.2, { kind: 'shut', of: 'R', w: 0 }, 'smooth']];
    s.round.L = t < seat ? { at: K(t, [[0.055, 0], [seat, PINCH.far, 'in2']]) } : null; h.seat = t < seat ? 0 : 1; h.cyl = HALF; h.gp = add3(h.gp, [-0.006 * hit, -0.011 * hit, 0.017 * hit]); h.pitch -= 5.5 * hit; h.roll -= 3 * hit; s.elbow.R = [0, -0.02 * hit, 0.006 * hit];
  } },
  // The gate shut at 0.08, the cylinder sent round as the gun rolls over, the hammer to full at 0.36, and he has it level.
  reloadEnd: { len: 0.45, moments: { shut: 0.08, cocked: 0.36, home: 0.44 }, fn(s, t) {
    const h = s.R; load(s, 1 - K(t, [[0.1, 0], [0.25, 1.07, 'smooth'], [0.31, 1, 'smooth']])); h.gate = K(t, [[0.02, 1], [0.08, 0, 'in2']]); s.spares.L = 1; const knock = bump(t, 0.07, 0.088, 0.17);
    h.roll += 6 * knock; h.gp = add3(h.gp, [0.004 * knock, -0.004 * knock, 0]); h.pitch += K(t, [[0.13, 0], [0.22, -5, 'smooth'], [0.33, 2.6, 'smooth'], [0.36, 2.6], [0.385, -2, 'snap'], [0.45, 0.8, 'smooth']]); h.slip = K(t, [[0.1, 0], [0.18, -7, 'smooth'], [0.29, 2, 'smooth'], [0.38, 0, 'smooth']]);
    h.seat = K(t, [[0.03, 1], [0.07, 0, 'lin']]); thumbCocks(h, t, 0.16, 0.25, 0.36, 0.5, 0.06); h.cyl = K(t, [[0.08, HALF], [0.33, 2.6, 'out'], [0.36, 3, 'in2']]); s.elbow.R = [0, 0.018 * bump(t, 0.1, 0.2, 0.36), 0];
    s.hand.L = [[0, { kind: 'shut', of: 'R', w: 0 }], [0.078, { kind: 'shut', of: 'R', w: 1 }, 'in2'], [0.18, AWAY, 'smooth', [0.03, -0.02, -0.02]]];
  } },
};

export default {
  id: 'heavy', made: '2026-12-27', name: 'the heavy revolver', rest: REST, make: makeSix, halves: { R: { gun: BIGGUN } }, hands: ['R', 'L'], loads: ['L'], start: { R: 'grip', L: AWAY }, marks: { muzzle: 1, gap: 1 }, clips,
};
