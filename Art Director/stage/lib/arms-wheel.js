// What the long revolver (arms-marshal.js) and the nine-shooter (arms-nine.js) share: a gun with a gate and a hammer for the
// thumb, built on the six-shooter's hold, so the same solved hand holds it and the same thumb cocks it. The gun's own file says
// how thick its cylinder is, how many chambers, what its barrel is and what it wears; the moves of loading are here once.
//
//   wheelgun(o)      the gun as arms-six.js wants it (as BIGGUN in arms-heavy.js, from which the shapes come)
//   wheelClips(o)    idle, dry, draw and the whole reload; the shot is each gun's own
//
// o: CY, R, CH (the cylinder's axis, its half width, how far out the chambers lie), BACKZ, FACE, n, shell { r, L, long }, top (the
// top of the frame; null: open), barrel(B, t), extra(B, t), sheet(), guard, strap, frame: which paint each wears.
// Virgil, AD, 2026-12-30.
import * as THREE from 'three';
import { bench, side, turned, wears, V, K, add3, bump, clamp, mixPose, MM, DEG, TAU } from './arms-kit.js';
import { BACK, FRONT, BUTT, GRIP_HALF, HAMMER_PIVOT, TRIGGER_PIVOT, norm2, loft, squircle, spline, inset, arc, extrude, paint as wearing } from './gun.js';
import { reach, thumbCocks, toLoad, LEFT, PINCH } from './arms-six.js';
import { HOLD, gatePlate, patch, domeZ, CHANNEL, CHANNEL_R, GATE_PIVOT, GATE_OPEN, ROD_TRAVEL } from './sixgun.js';

export const lathe = (runs, n, x = 0, y = 0, z = 0) => turned(runs, n).translate(x, y, z);
/** An eight-sided bar along z about y = at: [z, half across the flats]. */
export function octagon(st, at = 0) {
  const pos = [], c = 1 / Math.cos(TAU / 16), P = (z, r, k) => { const a = ((k + 0.5) / 8) * TAU; return [r * c * Math.cos(a), at + r * c * Math.sin(a), z]; };
  for (let i = 0; i < st.length - 1; i++) for (let k = 0; k < 8; k++) { const [z0, r0] = st[i], [z1, r1] = st[i + 1], a = P(z0, r0, k), b = P(z0, r0, k + 1), d = P(z1, r1, k), e = P(z1, r1, k + 1); pos.push(...a, ...b, ...e, ...a, ...e, ...d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
}
/** A cartridge about its own head, the nose towards +z. */
function round(B, { r = 5.4, L = 30, long = 41 }, empty, sides, name) {
  const n = sides, list = [wears('#primer', turned([[[0, -0.05], [2.4, -0.05]]], 6)), wears('#rim', turned([[[2.4, 0], [r + 1, 0]]], n)), wears('#case', turned([[[r + 1, 0], [r + 1, 1.5], [r, 1.8]], [[r, 1.8], [r * 0.98, L]]], n))];
  list.push(...(empty ? [wears('#dark', turned([[[r * 0.94, L], [0, L - 6]]], n))] : [wears('#lead', turned([[[r * 0.95, L], [r * 0.9, L + (long - L) * 0.45], [r * 0.62, L + (long - L) * 0.82], [r * 0.3, long], [0, long]]], n))]));
  const g = B.loose(name, 'brass', ...list); g.children[0].name = `${name}-m`; return g;
}

export function wheelgun(o) {
  const { CY, R, CH, BACKZ = -43, FACE = 0, n, shell, top = 20.6, frame = ['steel', 'frame'], guard = ['steel', 'bright'], strap = ['steel', 'bright'], horn = 'grip', holeR = 6 } = o, BIG = R / 20.8, BORE = CY + CH, STEP = TAU / n;
  const GATE = [GATE_PIVOT[0] * BIG, CY + (GATE_PIVOT[1] - CHANNEL[1]) * BIG, 0], MOUTH = [-CH, CY];
  const fit = (g, at) => { const x = g.clone(); x.scale(1000 * BIG, 1000 * BIG, 1000); x.translate(at[0], at[1], 0); x.deleteAttribute('color'); x.computeVertexNormals(); return x; };
  return {
    chambers: n, step: STEP, cocked: -0.78, pulled: 0.22, gateOpen: GATE_OPEN, rodTravel: ROD_TRAVEL * (o.rod ?? 1.1), long: shell.long, sheet: o.sheet, BORE,
    build(parent) {
      const B = bench(o.sheet()), rev = B.gun; rev.name = 'iron'; rev.position.set(HOLD[0] * MM, HOLD[1] * MM, HOLD[2] * MM); parent.add(rev);
      B.node('cylinder', [0, CY, (BACKZ + FACE) / 2]); B.node('hammer', HAMMER_PIVOT); B.node('trigger', TRIGGER_PIVOT); B.node('rod', [0, 0, 0]); B.node('gate', GATE); B.node('seated-arm', [0, CY, 0]); B.node('seated', [MOUTH[0], MOUTH[1], 0], 'seated-arm');
      const [Fm, Fp] = frame, low = Math.min(-47, CY - R - 8.6), fz = FACE + 6;
      // ---- the frame: with a bar over the cylinder, or open on top
      const nose = [[fz, low + 23], [fz - 1.4, low + 16.4], [fz - 5.6, low + 9.4], [fz - 12, low + 3.8], [fz - 20, low + 0.8], [fz - 32, low], [-60.4, -47]], tail = [[-60.8, 9], [-62.4, 3.2], [-61, 1.6], [-62.6, -2.2], [-64.4, -6.2], [-66, -10.6], [-67.6, -15.6]];
      if (top !== null) {
        const t2 = Math.min(18.2, top - 2.4); B.add('gun', Fm, wears(Fp, side([[fz, top - 1.6], [fz - 1, top], [-49.5, top], [-54.4, t2], [-58.2, Math.min(13.8, t2 - 2)], ...tail, ...nose.slice().reverse()], o.wide ?? 19, { holes: [[[BACKZ + 0.6, CY - R - 1.4], [FACE + 1.4, CY - R - 1.4], [FACE + 1.4, CY + R + 1.6], [BACKZ + 0.6, CY + R + 1.6]]], bevel: 1, wear: 0.85 })));
      } else { // the back stands up behind the cylinder, the floor runs under it, the barrel sits on the wall in front
        const h = CY + R * 0.62; B.add('gun', Fm, wears(Fp, side([[BACKZ - 1, h], [-49.5, h + 1], [-54.4, h - 2], [-58.2, Math.min(h - 5, 11)], ...tail, ...nose.slice().reverse(), [fz, CY + 6], [FACE + 1.4, CY + 6], [FACE + 1.4, CY - R - 1.4], [BACKZ + 0.6, CY - R - 1.4]], o.wide ?? 19, { bevel: 1, wear: 0.85 })));
      }
      B.add('gun', Fm, wears(Fp, turned([[[8, -56.5], [12.5 * BIG, -55.2], [16.5 * BIG, -52.6], [19.3 * BIG, -49.4], [20.6 * BIG, -46]], [[20.6 * BIG, -46, 0.3], [20.6 * BIG, -43.6, 0.6]], [[20.6 * BIG, -43.6, 0.9], [20 * BIG, -43, 0.9]], [[20 * BIG, -43], [0, -43]]], 22).translate(0, CY, 0)));
      // ---- the guard and the straps
      B.add('gun', guard[0], wears(guard[1], side([[-61.5, -46.4], [-8, -46.4], [-5, -48], [-6, -50.4], [-61.5, -50.4]], 17, { bevel: 0.7, wear: 0.4 })), wears(guard[1], side([[-58.4, -48.6], ...arc(-39.5, -54, 18.9, 21, 180, 360, 12), [-20.6, -48.6]], 12.2, { holes: [[[-54.6, -48.9], ...arc(-39.5, -54, 15.1, 17.2, 180, 360, 12), [-24.4, -48.9]]], bevel: 1.2, wear: 0.6, crease: 60 })));
      const back = spline([[-68.2, -9.5], ...BACK], 2), front = spline([...FRONT].reverse().concat([[-58.6, -46.6]]), 2), ringOut = [...back, ...BUTT, ...front];
      B.add('gun', strap[0], wears(strap[1], side(ringOut, 12.7, { holes: [inset(ringOut, 2.8)], bevel: 0.9, wear: 0.6, crease: 60 })), wears(strap[1], side([[-62.6, 2.8], [-64.6, -0.6], [-66.4, -4.4], [-68.2, -8.8], [-69.5, -13], [-70.6, -15], [-67.6, -16.2], [-66.6, -13.6], [-65.3, -9.6], [-63.6, -5.4], [-61.8, -1.6], [-60.4, 1.2]], 18, { bevel: 0.7, wear: 0.5, crease: 50 })));
      // ---- the grip
      const X = V(-1, 0, 0), rings = BACK.map((b, i) => { const f = FRONT[i], d = norm2([f[0] - b[0], f[1] - b[1]]), len = Math.hypot(f[0] - b[0], f[1] - b[1]), u = V(0, d[1], d[0]), w = V().crossVectors(u, X), c = V(0, (b[1] + f[1]) / 2, (b[0] + f[0]) / 2); if (!i) c.addScaledVector(w, -2.2); if (i === BACK.length - 1) c.addScaledVector(w, -0.5);
        return Array.from({ length: 14 }, (_, j) => { const [p, q] = squircle((j / 14) * TAU, 2.5); return c.clone().addScaledVector(u, (len / 2 - 0.35) * p).addScaledVector(X, GRIP_HALF[i] * q); }); });
      B.add('gun', 'walnut', wears(horn, loft(rings, { startFlat: true, endFlat: true })));
      // ---- the cylinder, smooth, its picture wound round it
      const roundR = TAU * R, body = turned([[[R - 1.2, BACKZ + 0.2, 0.7], [R, BACKZ + 1.4, 0.7]], [[R, BACKZ + 1.4], [R, FACE - 3]], [[R, FACE - 3, 0.6], [R - 1.8, FACE, 0.8]]], 30).translate(0, CY, 0); wears('cylinder', body); body.userData.lay = (x, y, z, u) => [z, u * roundR];
      const lids = turned([[[0, BACKZ + 0.2], [R - 1.2, BACKZ + 0.2]]], 20).translate(0, CY, 0), mouth = turned([[[R - 1.8, FACE, 0.35], [0, FACE, 0.35]]], 20).translate(0, CY, 0), holes = [];
      for (let k = 0; k < n; k++) { const a = (k / n) * TAU + Math.PI / 2; holes.push(wearing(new THREE.CircleGeometry(holeR, 9).translate(CH * Math.cos(a), CY + CH * Math.sin(a), FACE + 0.08), () => -0.92)); const m = new THREE.PlaneGeometry(3.2, 5.6).rotateX(-Math.PI / 2).translate(0, R + 0.08, BACKZ + 6.5).rotateZ(a - Math.PI / 2 + 1.1 / n); m.translate(0, CY, 0); holes.push(wearing(m, () => -0.8)); }
      B.add('cylinder', 'steel', body, lids, mouth, ...holes);
      // ---- the hammer with its spur, the trigger, the rod's head
      const spur = [[-67, 15.2], [-71, 16], [-75, 17.6], [-78.5, 20], [-81, 22.6]], teeth = spur.flatMap((p, i) => (i < spur.length - 1 ? [[p[0], p[1] - 0.05], [(p[0] + spur[i + 1][0]) / 2, (p[1] + spur[i + 1][1]) / 2 + 0.6]] : [p])), hp = o.hammer ?? 'bright';
      B.add('hammer', 'steel', wears(hp, side([[-50.3, 19.4], [-53, 21.6], [-57, 21.6], [-61, 19], ...spur, [-82.8, 23], [-83.8, 21.6], [-81.5, 18.2], [-78, 14.6], [-74, 11.2], [-70.5, 8.4], [-67.5, 5], [-65.5, 1], [-64.5, -4], [-64, -12], [-63.5, -20], [-61, -26], [-56.5, -27], [-53, -23], [-51, -15], [-50.3, -6]], o.hammerWide ?? 9.6, { bevel: 0.9, wear: 0.85, crease: 38 })), wearing(side([...teeth, [-80.6, 21.4], [-67, 14.4]], 8.4, { bevel: 0, crease: 10 }), (p, q) => (q.y > 0.3 ? 0.4 : -0.4)));
      const T = (dz, dy) => [TRIGGER_PIVOT[2] + dz, TRIGGER_PIVOT[1] + dy]; B.add('trigger', 'steel', wears(hp, side([T(3.4, 2), T(-4.4, 2), T(-5.2, -5), T(-5.2, -9.5), T(-4.6, -15), T(-2.8, -20.5), T(-0.6, -24.4), T(1.4, -26.4), T(3, -26.6), T(3.6, -25.2), T(3, -22), T(1.9, -18), T(1.2, -14), T(1.2, -9.5), T(2.2, -5.5), T(3.4, -2)], 6.6, { bevel: 0.6, wear: 0.7, crease: 40 })));
      // ---- the gate, the channel behind it, the head of a seated round
      B.add('gate', Fm, wears(Fp, fit(gatePlate(), GATE))); B.add('gate', 'steel', wears(hp, new THREE.BoxGeometry(4, 7.4, 4.6).translate(-R - 3.2, CY, -45.8)));
      B.add('gun', 'steel', wears('#leadDark', fit(patch(CHANNEL, CHANNEL_R + 1.1, 0.75, [0, 0], [1], 14), MOUTH)), wears('#dark', fit(patch(CHANNEL, CHANNEL_R, 1, [0, 0], [1], 14), MOUTH)));
      B.add('seated', 'brass', wears('#rim', fit(patch(CHANNEL, 6.2, 1.25, [0, 0], [1], 12), MOUTH)), wears('#primer', fit(patch(CHANNEL, 2.2, 1.5, [0, 0], [1], 8), MOUTH)));
      const place = (name, at) => { const g = new THREE.Group(); g.name = name; g.position.set(at[0] * MM, at[1] * MM, at[2] * MM); rev.add(g); return g; };
      const more = o.barrel(B, { BORE, CY, R, FACE, fz, low, place }) ?? {};
      return { rev, B, hammer: B.nodes.hammer, cylinder: B.nodes.cylinder, trigger: B.nodes.trigger, rod: B.nodes.rod, gate: B.nodes.gate, seatedArm: B.nodes['seated-arm'], seated: B.nodes.seated, ...more, marks: { muzzle: place('muzzle', [0, BORE, o.muzzle]), gap: place('gap', [0, BORE, FACE + 0.5]), mouth: place('gate-mouth', [MOUTH[0], MOUTH[1], domeZ(13.5) - 0.7]), ...more.marks } };
    },
    round: (P, sides, name) => round(P.B, shell, false, sides, name), empty: (P, name) => round(P.B, shell, true, 6, name),
  };
}

// ---------------------------------------------------------------------------------------------------------- the clips
export const AWAY = { eye: [0.17, -0.225, -0.03], q: [-62, -12, 66], pose: LEFT.hold };
/** o: n (chambers), LOAD (how it is held while it is loaded), half (how far round it stands then), long (a round), quick (1: a round takes 0.34 s; less: quicker), sway [how much it breathes, seconds], drawn { len, ... } */
export function wheelClips(o) {
  const { n, LOAD, half, long, quick = 1, sway = [1, 2.6], drawn = 0.45, weight = 1 } = o, GO = (long + 4 - PINCH.far) * MM, gate = (x) => ({ kind: 'gate', of: 'R', go: 0, lift: 0, pose: LEFT.hold, ...x }), load = (s, w) => toLoad(s.R, w, LOAD);
  /** One round: the hand drives it in, the thumb sends it home, the cylinder goes one on, the next rolls up. */
  const roundClip = (lean) => ({ len: 0.34 * quick, moments: { seat: 0.12 * quick, click: 0.185 * quick }, fn(s, t1) {
    const t = t1 / quick, h = s.R; load(s, 1); h.hammer = 0.5; h.gate = 1; s.spares.L = 1; const seat = 0.12, hit = K(t, [[0.045, 0], [seat, 1, 'in3'], [0.15, 0.9], [0.27, 0, 'smooth']]), click = K(t, [[0.15, 0], [0.176, 1, 'snap'], [0.3, 0, 'smooth']]);
    s.hand.L = gate({ go: K(t, [[0, 0], [0.04, -0.006, 'smooth'], [0.1, GO, 'in2'], [0.16, GO], [0.226, -0.012, 'smooth'], [0.33, 0, 'smooth']]), lift: K(t, [[0.16, 0], [0.226, 0.011, 'smooth'], [0.32, 0, 'smooth']]), aside: K(t, [[0.16, 0], [0.226, 0.02, 'smooth'], [0.32, 0, 'smooth']]),
      pose: t < 0.16 ? mixPose(LEFT.hold, LEFT.push, K(t, [[0.05, 0], [0.096, 0.55, 'smooth'], [seat, 1, 'in2']])) : t < 0.226 ? mixPose(LEFT.push, LEFT.open, K(t, [[0.16, 0], [0.226, 1, 'smooth']])) : mixPose(LEFT.open, LEFT.hold, K(t, [[0.226, 0], [0.3, 1, 'out']])) });
    s.round.L = t < seat ? { at: K(t, [[0.055, 0], [seat, PINCH.far, 'in2']]) } : t < 0.175 ? null : { from: 1 - K(t, [[0.175, 0], [0.295, 1, 'smooth']]) };
    h.seat = t < seat ? 0 : K(t, [[0.17, 1], [0.24, 0, 'in2']]); h.seatTurn = K(t, [[0.15, 0], [0.24, 0.7, 'out']]); h.cyl = half + K(t, [[0.15, 0], [0.25, 1, 'back']]);
    h.gp = add3(h.gp, [-0.003 * hit, -0.006 * hit, 0.010 * hit]); h.pitch -= 3 * hit; h.roll += 4 * click + lean * K(t, [[0.03, 0], [seat, 2.4, 'smooth'], [0.32, 0, 'smooth']]); h.yaw += lean * K(t, [[0.03, 0], [seat, 1.6, 'smooth'], [0.32, 0, 'smooth']]); s.elbow.R = [0, -0.014 * hit, 0.004 * hit];
  } });
  const out = Array.from({ length: n }, (_, i) => (i === n - 1 ? 0.38 : 0.235 + (0.09 * i) / Math.max(1, n - 2)));
  return {
    idle: { len: sway[1], loop: true, fn(s, t) {
      const h = s.R, T = sway[1], k = sway[0], a = (t / T) * TAU, lift = (u) => K(t / T, [[u, 0], [u + 0.045, 1, 'smooth'], [u + 0.1, 0, 'back']]);
      h.gp = [0.0024 * k * Math.sin(a), 0.0026 * k * Math.sin(a * 2 + 0.5) + 0.0012 * k * Math.sin(a + 1), 0.001 * Math.sin(a + 0.4)]; h.pitch = 0.9 * k * Math.sin(a + 1.3); h.roll = 1.4 * k * Math.sin(a + 0.4); h.yaw = 0.7 * k * Math.sin(a - 0.5); h.ripple = [0.5 * lift(0.7), lift(0.61), lift(0.57), lift(0.53)]; s.elbow.R = [0.004 * Math.sin(a - 0.4), 0.005 * Math.sin(a * 2), 0];
    } },
    dry: { len: 0.46, moments: { click: 0, cocked: 0.33 }, fn(s, t) {
      const h = s.R; h.trigger = h.squeeze = K(t, [[0, 1], [0.08, 1], [0.15, 0, 'smooth']]); const look = K(t, [[0.08, 0], [0.2, 1, 'back'], [0.31, 0.9], [0.46, 0, 'smooth']]);
      h.pitch = K(t, [[0, 0], [0.03, -3.4, 'snap'], [0.09, -2.6]]) * (1 - look) + 9 * look; h.yaw = -9 * look; h.roll = 16 * look; h.gp = [0.012 * look, 0.004 * look, -0.012 * look]; thumbCocks(h, t, 0.12, 0.21, 0.33);
    } },
    draw: { len: drawn, moments: { out: 0.06, cocked: drawn * 0.69 }, fn(s, t1) {
      const h = s.R, t = (t1 / drawn) * 0.45, w = weight; h.gp = K(t, [[0, [-0.044, -0.13, -0.05]], [0.075, [-0.030, -0.035, -0.045], 'out'], [0.18, [-0.004, 0.020 * w, -0.012], 'smooth'], [0.27, [0.002, -0.004 * w, 0.004], 'smooth'], [0.38, [0, 0, 0], 'smooth']]);
      h.pitch = K(t, [[0, -60], [0.07, -50, 'smooth'], [0.19, 10 * w, 'smooth'], [0.29, -3 * w, 'smooth'], [0.31, -2.4], [0.34, -4.6, 'snap'], [0.45, 0.8, 'smooth']]); h.roll = K(t, [[0, -34], [0.1, -24, 'smooth'], [0.22, 5, 'smooth'], [0.36, 0, 'smooth']]); h.yaw = K(t, [[0, -20], [0.1, -13, 'smooth'], [0.2, 2, 'smooth'], [0.33, 0, 'smooth']]);
      h.slip = K(t, [[0, -3], [0.1, -10, 'smooth'], [0.2, 6, 'smooth'], [0.31, 0, 'smooth']]); s.elbow.R = K(t, [[0, [-0.05, -0.05, -0.03]], [0.22, [0, 0.015, 0], 'smooth'], [0.4, [0, 0, 0], 'smooth']]);
      const x = K(t, [[0.1, 0], [0.31, 1, 'in2']]); h.hammer = x; h.cyl = x; reach(h, K(t, [[0, 1], [0.31, 1], [0.42, 0, 'smooth']])); h.thumb = t < 0.322 ? 2 + 2 * x : K(t, [[0.322, 4], [0.365, 5, 'smooth'], [0.42, 6, 'out']]);
    } },
    // Rolled over; the gate; the rod knocks the cases out as the cylinder runs round; the hand is ready with a round at 0.5.
    reloadStart: { len: 0.68, moments: { gate: 0.2, out: 0.25, ready: 0.5 }, fn(s, t) {
      const h = s.R; load(s, K(t, [[0.02, 0], [0.15, 1.07, 'smooth'], [0.21, 1, 'smooth']])); h.roll += K(t, [[0, 0], [0.03, -6, 'out'], [0.1, 0, 'smooth']]); h.pitch += K(t, [[0, 0], [0.03, -4, 'out'], [0.11, 0, 'smooth']]); h.slip = K(t, [[0, 0], [0.08, -9, 'smooth'], [0.17, 5, 'smooth'], [0.25, 0, 'smooth']]);
      h.hammer = K(t, [[0.055, 1], [0.12, 0.5, 'smooth']]); h.thumb = t < 0.055 ? K(t, [[0, 0], [0.027, 1, 'out'], [0.055, 4, 'smooth']]) : t < 0.12 ? 2 + 2 * h.hammer : K(t, [[0.12, 3], [0.17, 5, 'smooth'], [0.24, 6, 'out']]); reach(h, K(t, [[0, 0], [0.055, 1, 'smooth'], [0.11, 1], [0.18, 0, 'smooth']]));
      h.cyl = K(t, [[0.04, 0], [0.12, half, 'smooth'], [0.22, half], [0.44, n - 1 + half, 'out'], [0.56, n - 1 + half], [0.6, n + half, 'back']]); h.gate = K(t, [[0.15, 0], [0.2, 1, 'in2'], [0.235, 0.86, 'out'], [0.28, 1, 'smooth']]); h.rod = K(t, [[0.215, 0], [0.26, 1, 'out'], [0.29, 0.7], [0.315, 1, 'out'], [0.39, 0, 'in2']]);
      const jolt = bump(t, 0.195, 0.217, 0.34), flick = K(t, [[0.33, 0], [0.365, -0.5, 'smooth'], [0.39, 1, 'snap'], [0.5, 0, 'smooth']]), sink = Math.sin(Math.PI * clamp((t - 0.46) / 0.22)); h.roll += 4 * jolt + 10 * flick; h.pitch += 6 * flick - 1.8 * sink; h.yaw -= 3 * flick; h.gp = add3(h.gp, [-0.006 * flick, -0.006 * jolt + 0.007 * flick - 0.004 * sink, 0]);
      s.elbow.R = [0, 0.02 * bump(t, 0.02, 0.12, 0.28) - 0.02 * flick, 0]; h.cases = out.map((x) => t - x);
      s.hand.L = [[0.27, AWAY], [0.5, gate({ go: -0.004, lift: 0.004 }), 'smooth', [0.03, -0.01, -0.02]], [0.68, gate({}), 'smooth']]; s.round.L = { at: 1.6 * Math.sin(Math.PI * clamp((t - 0.5) / 0.18)) }; s.spares.L = 1;
    } },
    reloadRound: roundClip(1), reloadRoundB: roundClip(-1),
    // The last: driven in, and the thumb lies on the open gate.
    reloadLast: { len: 0.34, moments: { seat: 0.12 * quick }, fn(s, t1) {
      const t = t1 / quick, h = s.R; load(s, 1); h.hammer = 0.5; h.gate = 1; s.spares.L = 1; const seat = 0.12, hit = K(t, [[0.035, 0], [seat, 1, 'in3'], [0.2, 0, 'smooth']]);
      s.hand.L = [[0, gate({ go: K(t, [[0, 0], [0.045, -0.010, 'smooth'], [0.1, GO, 'in2'], [0.15, GO]]), pose: mixPose(LEFT.hold, LEFT.push, K(t, [[0.05, 0], [0.096, 0.55, 'smooth'], [seat, 1, 'in2']])) })], [0.14 * quick, gate({ go: GO, pose: LEFT.push }), 'lin'], [0.2 * quick, { kind: 'shut', of: 'R', w: 0 }, 'smooth']];
      s.round.L = t < seat ? { at: K(t, [[0.055, 0], [seat, PINCH.far, 'in2']]) } : null; h.seat = t < seat ? 0 : 1; h.cyl = half; h.gp = add3(h.gp, [-0.006 * hit, -0.011 * hit, 0.017 * hit]); h.pitch -= 5.5 * hit; h.roll -= 3 * hit; s.elbow.R = [0, -0.02 * hit, 0.006 * hit];
    } },
    // The gate shut at 0.08, the cylinder sent round as the gun rolls over, the hammer to full at 0.36, and he has it level.
    reloadEnd: { len: 0.45, moments: { shut: 0.08, cocked: 0.36, home: 0.44 }, fn(s, t) {
      const h = s.R; load(s, 1 - K(t, [[0.1, 0], [0.25, 1.07, 'smooth'], [0.31, 1, 'smooth']])); h.gate = K(t, [[0.02, 1], [0.08, 0, 'in2']]); s.spares.L = 1; const knock = bump(t, 0.07, 0.088, 0.17);
      h.roll += 6 * knock; h.gp = add3(h.gp, [0.004 * knock, -0.004 * knock, 0]); h.pitch += K(t, [[0.13, 0], [0.22, -5, 'smooth'], [0.33, 2.6, 'smooth'], [0.36, 2.6], [0.385, -2, 'snap'], [0.45, 0.8, 'smooth']]); h.slip = K(t, [[0.1, 0], [0.18, -7, 'smooth'], [0.29, 2, 'smooth'], [0.38, 0, 'smooth']]);
      h.seat = K(t, [[0.03, 1], [0.07, 0, 'lin']]); thumbCocks(h, t, 0.16, 0.25, 0.36, 0.5, 0.06); h.cyl = K(t, [[0.08, half], [0.33, n / 2 + 0.1, 'out'], [0.36, Math.ceil(n / 2), 'in2']]); s.elbow.R = [0, 0.018 * bump(t, 0.1, 0.2, 0.36), 0];
      s.hand.L = [[0, { kind: 'shut', of: 'R', w: 0 }], [0.078, { kind: 'shut', of: 'R', w: 1 }, 'in2'], [0.18, AWAY, 'smooth', [0.03, -0.02, -0.02]]];
    } },
  };
}
/** Words cut into metal: at (z, y) on a picture drawn y up, `h` high, `w` wide. */
export const say = (g, z, y, h, text, w, ink, font = 'Georgia, serif') => { g.save(); g.translate(z, y); g.scale(1, -1); g.fillStyle = ink; g.font = `700 20px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; const m = g.measureText(text).width; g.scale(w / m, h / 14); g.fillText(text, 0, 0); g.restore(); };
export { THREE, DEG };
