// A rig for guns built like the six-shooter: a cylinder, a gate, a hammer for the thumb. One gun in the right hand, or one
// in each. What the six-shooter's own file (sixgun.js) does for itself is here for any gun of its kind: arms-pair.js
// (two six-shooters) and arms-heavy.js (the heavy revolver) say their gun, where it is held and what the clips do.
//
//   makeSix(def, o)   what makeRig (arms-kit.js) calls for them; poseClip, grab, put, blend and the pages work as for the others
//
// Each gun with its hand is a half. A half's state is written as for the right hand; the left one is its picture in a
// mirror (the guns themselves are not mirrored: both have their gate on the right, as they were made).
// def.halves: { R: { gun, at, yaw, pitch, roll }, L: ... }. gun: see COLT in arms-pair.js.   Virgil, AD, 2026-12-27.
import * as THREE from 'three';
import { buildHand, poseHand, mixPose, aimArm, handMaterials } from './hands.js';
import { elbowFor, shoulderOf } from './armbend.js';
import { MM, DEG, V, K, EASE, clamp, mix, add3, turnQ, poseClip, pinchFrame } from './arms-kit.js';
import { GRIP, HOLD, THUMB, REACH, PINCH, LEFT, SPARES, gripFrame } from './sixgun.js';

export { LEFT, PINCH, REACH };
export const model = (p) => V((p[0] + HOLD[0]) * MM, (p[1] + HOLD[1]) * MM, (p[2] + HOLD[2]) * MM);
const SLIP = model([0, -52, -90]), GUARD = model([0, -55, -40]); // the gun turns in the palm about the first; round the trigger finger about the second
const mirrored = (q) => q.set(q.x, -q.y, -q.z, q.w);

/** The hand while the gun goes round on its first finger: the rest thrown open. */
export const TWIRL = { f: [[30, 66, 40, 0], [22, 40, 22, 4], [28, 44, 24, 0], [34, 46, 26, -6]], t: [4, 20, -56, 20, 26] };

export function makeSix(def, o = {}) {
  const root = new THREE.Group(); root.name = def.id;
  const group = (parent, name) => { const g = new THREE.Group(); g.name = name; parent.add(g); return g; };
  const mats = handMaterials({}), hands = {}, halves = {}, props = {}, marks = {}, nodes = [], sides = { R: [], L: [] }; // sides: what belongs to one hand and its gun, for the clips of one hand alone
  const rig = { def, root, hands, halves, props, marks, nodesByName: {}, base: () => baseOf(def), apply, eye: V(def.rest.at[0], -def.rest.at[1], def.rest.at[2]) };
  const guns = group(root, 'guns');
  for (const [side, H] of Object.entries(def.halves)) {
    const m = side === 'L' ? -1 : 1, tag = Object.keys(def.halves).length > 1 ? side : '';
    const at = group(guns, `at${tag}`); at.position.set(m * (H.at?.[0] ?? 0), H.at?.[1] ?? 0, H.at?.[2] ?? 0); at.quaternion.copy(turnQ(m * (H.yaw ?? 0), H.pitch ?? 0, m * (H.roll ?? 0)));
    const f = gripFrame(GRIP), pivot = model(f.wrist.toArray()); pivot.x *= m; if (m < 0) mirrored(f.q);
    const aim = group(at, `aim${tag}`), slip = group(aim, `slip${tag}`), gun = group(slip, `gun${tag}`), P = H.gun.build(gun, tag, o);
    aim.position.copy(pivot); slip.position.copy(SLIP).sub(pivot); gun.position.copy(SLIP).negate();
    const h = { side, m, spec: H.gun, at, aim, slip, gun, pivot, hold: f.q.clone(), slipAt: slip.position.clone(), guard: GUARD.clone().sub(pivot), ...P };
    // the empties fly on their own
    h.cases = Array.from({ length: H.gun.chambers }, (_, i) => { const g = group(root, `case${tag}${i}`); g.add(H.gun.empty(P, `case${tag}${i}-brass`)); g.scale.setScalar(0.001); props[g.name] = { node: g }; return g; });
    halves[side] = h; for (const [k, v] of Object.entries(P.marks)) marks[k + tag] = v;
    sides[side].push(aim, slip, P.hammer, P.cylinder, P.trigger, P.rod, P.gate, P.seatedArm, P.seated, ...h.cases);
  }
  for (const s of def.hands ?? ['R', 'L']) {
    const hand = hands[s] = buildHand(s, mats); root.add(hand); const flip = hand.userData.flip, G = Object.values(def.halves)[0].gun;
    sides[s].push(hand, hand.userData.arm, ...hand.userData.joints.f.flat(), ...hand.userData.joints.t);
    if (!(def.loads ?? ['L']).includes(s)) continue;
    // the round in a hand that loads, and the ones waiting in its palm
    const P = Object.values(halves)[0], round = group(flip, `round${s}`), spares = group(flip, `spares${s}`);
    round.add(G.round(P, def.sides ?? 9, `round${s}-brass`));
    SPARES.slice(0, def.spares ?? 2).forEach(([x, y, z, lean], i) => { const b = G.round(P, 5, `spare${s}${i}`); b.position.set(x * MM, y * MM, z * MM); b.rotation.set(0.05, (84 + lean) * DEG, 0, 'YXZ'); spares.add(b); });
    hand.userData.round = round; hand.userData.spares = spares; props[round.name] = { node: round }; props[spares.name] = { node: spares }; sides[s].push(round, spares);
  }
  nodes.push(...sides.R, ...sides.L);
  for (const [name, p] of Object.entries(def.props?.(rig) ?? {})) { p.node.name = name; (p.hand ? hands[p.hand].userData.flip : p.on ?? root).add(p.node); props[name] = p; nodes.push(p.node); }
  Object.assign(rig, { sides, rev: guns, gun: guns, aim: halves.R.aim, R: hands.R, L: hands.L, nodes, sheet: Object.values(def.halves)[0].gun.sheet?.() });
  root.userData.rig = rig; root.userData.rest = def.rest;
  poseClip(root, o.clip ?? 'idle', Number(o.t ?? 0));
  return root;
}

/** A half that is only held: the hammer back, nothing moving. */
const half = () => ({ gp: [0, 0, 0], yaw: 0, pitch: 0, roll: 0, slip: 0, drop: 0, spin: 0, twirl: 0, hammer: 1, cyl: 0, trigger: 0, gate: 0, rod: 0, thumb: 0, squeeze: 0, loose: 0, ripple: [0, 0, 0, 0], seat: 0, seatTurn: 0, cases: null });
const baseOf = (def) => ({ ...Object.fromEntries(Object.keys(def.halves).map((k) => [k, half()])), hand: { ...def.start }, round: {}, spares: {}, elbow: { R: [0, 0, 0], L: [0, 0, 0] } });

// ------------------------------------------------------------------------- what the clips are written with, for one half

/** The gun rolled up in the palm to meet the thumb, w of the way. */
export function reach(h, w) { h.slip += REACH.slip * w; h.drop += REACH.drop * w; h.pitch -= 9 * w; h.roll += 3 * w; h.loose = Math.max(h.loose, 0.5 * w); }
/** The thumb draws the hammer: off the frame at `from`, on the spur at `on`, back to the click at `click`, off to the side. */
export function thumbCocks(h, t, from, on, click, h0 = 0, off = 0.075) {
  reach(h, K(t, [[from, 0], [on, 1, 'smooth'], [click, 1], [click + off + 0.01, 0, 'smooth']]));
  const x = K(t, [[on, h0], [click, 1, 'in2']]);
  h.hammer = x; h.cyl += K(t, [[on + 0.01, 0], [click, 1 - h0, 'in2']]);
  if (t < on) h.thumb = K(t, [[from, 0], [from + (on - from) * 0.62, 1, 'out'], [on, 2 + 2 * h0, 'in2']]);
  else if (t < click + 0.012) h.thumb = 2 + 2 * x;
  else h.thumb = K(t, [[click + 0.012, 4], [click + 0.012 + off * 0.45, 5, 'smooth'], [click + 0.012 + off, 6, 'out']]);
}
/** The gun turned over so that its gate faces him, w of the way to `to`. */
export function toLoad(h, w, to) { h.gp = mix([0, 0, 0], to.gp, w); h.yaw = to.yaw * w; h.pitch = to.pitch * w; h.roll = to.roll * w; }
/** Once round the first finger: `turns` of it from t0 to t1, the hand open meanwhile. + is the muzzle going down and round. */
export function twirl(h, t, t0, t1, turns = 1, ease = 'smooth') {
  h.spin += K(t, [[t0, 0], [t1, 360 * turns, ease]]) % 360;
  h.twirl = Math.max(h.twirl, K(t, [[t0 - 0.02, 0], [t0 + 0.03, 1, 'out'], [t1 - 0.05, 1], [t1 + 0.02, 0, 'smooth']]));
}

// --------------------------------------------------------------------------------------------- from a state to the rig

const Q = new THREE.Quaternion(), FWD = V(0, 0, 1);
const PALM = { head: V(-0.010, -0.038, 0.074), way: V(0.97, -0.05, 0.12).normalize() };
const HEAD = V(...PINCH.head).multiplyScalar(MM), WAY = V(...PINCH.way).normalize();
const own = (side, v) => (side === 'L' ? V(-v.x, v.y, v.z) : v.clone());
const goIn = (spec) => (spec.long + 4 - PINCH.far) * MM; // how far the hand goes in with a round: the thumb does the rest

function gripPose(s) {
  const i = clamp(Math.floor(s.thumb), 0, THUMB.length - 2), thumb = mix(THUMB[i], THUMB[i + 1], s.thumb - i);
  const f = GRIP.f.map((x, k) => { const l = s.loose * (k ? 1 : 0.4) + s.ripple[k]; return [x[0] - 6 * l, x[1] - 11 * l, x[2] - 5 * l, x[3]]; });
  f[0] = [f[0][0] + 3 * s.squeeze, f[0][1] + 7 * s.squeeze, f[0][2] + 9 * s.squeeze, f[0][3]];
  return s.twirl ? mixPose({ f, t: thumb }, TWIRL, clamp(s.twirl)) : { f, t: thumb };
}

/** Where a hand is for one of its jobs. */
function place(rig, side, spec, s) {
  if (spec === 'grip' || spec.kind === 'grip') { // on its own gun; to: [another pose, how much of it]
    const h = rig.halves[spec.of ?? side], p = V(), q = new THREE.Quaternion(); h.aim.matrixWorld.decompose(p, q, V());
    let pose = gripPose(s[h.side]); if (spec.to) pose = mixPose(pose, spec.to[0], clamp(spec.to[1]));
    if (spec.off) p.add(V(...spec.off).applyQuaternion(q));
    return { p, q: q.multiply(h.hold), pose, on: 1 };
  }
  if (spec.eye) return { p: V(...spec.eye), q: turnQ(...spec.q), pose: spec.pose, on: 0 };
  if (spec.pinch) { // holding a round in line with a part that moves (the lower barrel of the nine-shooter): the part `on`, the pinch in its own mm; off: further along, in the same
    const node = rig.halves[spec.of][spec.on], [q0, w0] = pinchFrame(side, spec.pinch), p = V(), q = new THREE.Quaternion(); node.updateWorldMatrix(true, false); node.matrixWorld.clone().multiply(new THREE.Matrix4().compose(w0.add(V(...(spec.off ?? [0, 0, 0]))).multiplyScalar(MM), q0, V(1, 1, 1))).decompose(p, q, V());
    return { p, q, pose: spec.pose, on: 0 };
  }
  // at the gate of a gun: the round between thumb and finger stands behind the channel, in line with it, and the hand is turned round it
  const h = rig.halves[spec.of], m = side === 'L' ? 1 : -1, wayS = own(side, WAY), headS = own(side, HEAD), gunQ = h.gun.getWorldQuaternion(new THREE.Quaternion()), bore = V(0, 0, 1).applyQuaternion(gunQ), IN = goIn(h.spec), L = h.spec.long;
  const seat = h.marks.mouth.getWorldPosition(V()), q = new THREE.Quaternion().setFromUnitVectors(wayS, bore), palm = V(0, -1, 0).applyQuaternion(q).projectOnPlane(bore).normalize(), eye = rig.eye.clone().sub(seat).projectOnPlane(bore).normalize();
  q.premultiply(new THREE.Quaternion().setFromAxisAngle(bore, Math.atan2(V().crossVectors(palm, eye).dot(bore), palm.dot(eye)) + (spec.spin ?? 0) * DEG));
  const up = V(-1, 0.25, 0).normalize().applyQuaternion(gunQ), at = seat.clone();
  if (spec.kind === 'shut') { const w = spec.w; at.addScaledVector(bore, -(L + 4) * MM + IN - 0.002).addScaledVector(up, 0.017 - 0.010 * w).add(V(m * 0.012 * (1 - w), 0, 0)); }
  else if (spec.kind === 'spin') at.addScaledVector(bore, -(L + 4) * MM + IN + 0.020).addScaledVector(up, 0.015).addScaledVector(V(0, 1, 0).applyQuaternion(gunQ), 0.012 - 0.030 * spec.w);
  else at.addScaledVector(bore, -(L + 4) * MM + (spec.go ?? 0)).addScaledVector(up, spec.lift ?? 0).add(V(m * (spec.aside ?? 0), 0, 0));
  return { p: at.sub(headS.applyQuaternion(q)), q, pose: spec.kind === 'gate' ? spec.pose : LEFT.shut, on: 0 };
}

function poseHalf(h, s) {
  const { m, spec: G } = h;
  h.aim.position.set(h.pivot.x + m * s.gp[0], h.pivot.y + s.gp[1], h.pivot.z + s.gp[2]); h.aim.quaternion.copy(turnQ(m * s.yaw, s.pitch, m * s.roll));
  h.slip.position.copy(h.slipAt); h.slip.position.y -= s.drop * MM; h.slip.rotation.set(-s.slip * DEG, 0, 0);
  if (s.spin) { Q.setFromAxisAngle(V(1, 0, 0), s.spin * DEG); h.slip.position.sub(h.guard).applyQuaternion(Q).add(h.guard); h.slip.quaternion.premultiply(Q); }
  h.hammer.rotation.x = G.cocked * s.hammer; h.cylinder.rotation.z = G.step * s.cyl; h.trigger.rotation.x = G.pulled * s.trigger; h.gate.rotation.z = G.gateOpen * s.gate; h.rod.position.z = -G.rodTravel * s.rod;
  h.seatedArm.rotation.z = G.step * s.seatTurn; h.seated.scale.setScalar(Math.max(0.001, s.seat));
}

function apply(rig, s) { // worked out in the model's own space, wherever it stands
  const { root } = rig, p = root.position.clone(), q = root.quaternion.clone(); root.position.set(0, 0, 0); root.quaternion.identity();
  pose(rig, s); root.position.copy(p); root.quaternion.copy(q);
}
function pose(rig, s) {
  const { root, halves, hands } = rig;
  for (const h of Object.values(halves)) poseHalf(h, s[h.side]);
  root.updateWorldMatrix(true, true); const on = {};
  for (const [side, hand] of Object.entries(hands)) {
    const keys = Array.isArray(s.hand[side]) ? s.hand[side] : [[0, s.hand[side]]]; let k = 0, a;
    while (k < keys.length - 1 && s.t > keys[k + 1][0]) k++;
    if (k === keys.length - 1 || s.t <= keys[0][0]) a = place(rig, side, keys[s.t <= keys[0][0] ? 0 : k][1], s);
    else {
      const [t0, A] = keys[k], [t1, B, e = 'smooth', arc] = keys[k + 1], w = EASE[e]((s.t - t0) / (t1 - t0)), x = place(rig, side, A, s), y = place(rig, side, B, s);
      a = { p: x.p.lerp(y.p, w), q: x.q.slerp(y.q, w), pose: mixPose(x.pose, y.pose, clamp(w)), on: mix(x.on, y.on, clamp(w)) };
      if (arc) a.p.add(V(...arc).multiplyScalar(Math.sin(Math.PI * clamp(w))));
    }
    hand.position.copy(a.p); hand.quaternion.copy(a.q); poseHand(hand, a.pose); on[side] = a.on;
    const { round, spares } = hand.userData;
    if (round) {
      const r = s.round[side];
      if (r) {
        const w = 1 - (r.from ?? 0), head = PALM.head.clone().lerp(HEAD, w).addScaledVector(WAY, (r.at ?? 0) * MM); head.x += 0.012 * Math.sin(Math.PI * w) * (r.from !== undefined ? 1 : 0);
        round.position.copy(head); round.quaternion.setFromUnitVectors(FWD, PALM.way).slerp(Q.setFromUnitVectors(FWD, WAY), w);
      } else { round.position.copy(HEAD); round.quaternion.setFromUnitVectors(FWD, WAY); }
      round.scale.setScalar(r ? 1 : 0.001); spares.scale.setScalar(s.spares[side] ? 1 : 0.001);
    }
  }
  root.updateWorldMatrix(true, true);
  // the empties: knocked out backwards through the gate, up and to the right, and down out of the picture
  for (const h of Object.values(halves)) {
    const gunQ = h.gun.getWorldQuaternion(new THREE.Quaternion()), seat = h.marks.mouth.getWorldPosition(V()), back = V(0, 0, -1).applyQuaternion(gunQ), side = V(-1, 0, 0), st = s[h.side].cases, N = h.cases.length;
    h.cases.forEach((c, n) => {
      const tau = st ? st[n] : -1;
      if (tau < 0 || tau > 0.42) { c.scale.setScalar(0.001); c.position.copy(seat); c.quaternion.copy(gunQ); return; }
      const j = (n * 0.618) % 1, last = n === N - 1, v = back.clone().multiplyScalar(0.28 + 0.28 * j).addScaledVector(side, (last ? 1.35 : 0.5 + 0.75 * j) * (h.side === 'L' ? 0.55 : 1)).add(V(0, last ? 1.25 : 1.15 - 0.6 * ((n * 0.37) % 1), 0));
      c.position.copy(seat).addScaledVector(v, tau).add(V(0, -4.9 * tau * tau, 0));
      c.quaternion.copy(gunQ).multiply(Q.setFromAxisAngle(V(0.8, 0.5 * (j - 0.5), 0.5).normalize(), tau * (15 + 13 * j))); c.scale.setScalar(1);
    });
  }
  for (const [name, p] of Object.entries(rig.props)) if (p.move) p.move(p.node, s[name], s);
  // the arm: on its own gun the elbow lies behind it, low and out, as in the six-shooter; else it hangs from its shoulder (armbend.js)
  for (const [side, hand] of Object.entries(hands)) {
    const h = halves[side], m = side === 'L' ? -1 : 1, e = V(...s.elbow[side]); e.x *= m; let at = null;
    if (on[side] < 1) at = elbowFor(hand, root.localToWorld(shoulderOf(rig.def.rest, 0, side).add(e)));
    if (on[side] > 0) { const E = rig.def.elbowAt ?? [-0.13, -0.24, -0.34], x = h.at.localToWorld(V(m * E[0], E[1], E[2]).add(e)); at = at ? at.lerp(x, on[side]) : x; }
    aimArm(hand, at);
  }
  root.updateWorldMatrix(true, true);
}

/** One round driven in at `t0` (its seat), the next one rolled up after it: for a hand that loads `side`'s gun with several in a row. */
export function feed(s, hand, of, t, seats, o = {}) {
  const gap = o.gap ?? 0.1, IN = goIn(o.spec), n = seats.findIndex((x) => t < x + gap * 0.45), i = n < 0 ? seats.length - 1 : n, seat = seats[i], last = i === seats.length - 1, d = t - seat;
  const go = K(d, [[-gap * 0.45, 0], [-gap * 0.12, IN, 'in2'], [gap * 0.12, IN], [gap * 0.45, last ? IN * 0.9 : 0, 'smooth']]);
  const push = K(d, [[-gap * 0.4, 0], [0, 1, 'in2'], [gap * 0.15, 1], [gap * 0.4, last ? 1 : 0, 'smooth']]);
  s.round[hand] = d < 0 ? { at: PINCH.far * K(d, [[-gap * 0.38, 0], [0, 1, 'in2']]), ...(d < -gap * 0.3 && i ? { from: 1 - K(d, [[-gap * 0.62, 0], [-gap * 0.3, 1, 'smooth']]) } : {}) } : null;
  s.spares[hand] = i < seats.length - 2;
  const h = s[of]; h.cyl += seats.reduce((a, x) => a + K(t, [[x + 0.012, 0], [x + gap * 0.5, 1, 'back']]), 0);
  const hit = seats.reduce((a, x) => a + K(t, [[x - gap * 0.3, 0], [x, 1, 'in3'], [x + gap * 0.5, 0, 'smooth']]), 0); h.pitch -= 1.8 * hit; h.gp = add3(h.gp, [0, -0.003 * hit, 0.005 * hit]);
  h.seat = seats.some((x) => t >= x && t < x + gap * 0.42) ? 1 : 0;
  return { kind: 'gate', of, spin: o.spin ?? 0, go, lift: 0.004 * (1 - push), pose: mixPose(LEFT.hold, LEFT.push, push) };
}
