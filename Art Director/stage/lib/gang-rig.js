// The one skeleton all the outlaws share: 27 bones, how a stance is worked out from a few plain numbers (where the hips
// are, how the chest turns, where the feet stand, where the gun points), and which bones carry which point of the skin.
// Metres, y up, he faces +z, his left is +x, the origin on the ground between his feet.
//   standing(p)     a stance as places and turns, one Frame for each bone
//   BIND            the stance he is built in: straight, the arms down and out
//   carry(part, p)  the bones that carry a point: [[bone, share], ...]
// Virgil, AD, 2026-12-24.
import * as THREE from 'three';
import { V, Frame, DEG, smooth, clamp, lerp } from './gang-frame.js';

/** Name and parent. The hat is a bone of its own: it leaves his head. The coat's skirt hangs on four chains of two. */
export const TREE = [
  ['root', null], ['hips', 'root'], ['chest', 'hips'], ['neck', 'chest'], ['head', 'neck'], ['hat', 'head'],
  ['upperL', 'chest'], ['foreL', 'upperL'], ['handL', 'foreL'], ['upperR', 'chest'], ['foreR', 'upperR'], ['handR', 'foreR'], ['gun', 'handR'],
  ['thighL', 'hips'], ['shinL', 'thighL'], ['footL', 'shinL'], ['thighR', 'hips'], ['shinR', 'thighR'], ['footR', 'shinR'],
  ['coat0', 'hips'], ['hem0', 'coat0'], ['coat1', 'hips'], ['hem1', 'coat1'], ['coat2', 'hips'], ['hem2', 'coat2'], ['coat3', 'hips'], ['hem3', 'coat3'],
];
export const BONE = Object.fromEntries(TREE.map(([n], i) => [n, i]));
/** The four chains of the skirt: how far round from the front (degrees, his left positive), and where they hang from. */
export const SKIRT = [{ a: 48 }, { a: 140 }, { a: -140 }, { a: -48 }];
export const SKIRT_Y = 0.97, HEM_Y = 0.66;

export const LEN = { hipY: 0.93, hipW: 0.092, thigh: 0.44, shin: 0.43, ankle: 0.085, chestY: 1.27, shoulderW: 0.182, shoulderY: 1.420, upper: 0.295, fore: 0.262, neckY: 1.478, headY: 1.522, headZ: 0.012, brow: 0.147 };

// ---- the grip on the six-shooter, from the studio's own (stage/lib/sixgun.js), in the gun's space, mm
const GRIP = { k: [-31.7, -77, -76], yaw: -14, rake: 17 };
const gripQ = (() => { const r = GRIP.rake * DEG, q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, Math.cos(r), Math.sin(r)), V(-1, 0, 0), V(0, -Math.sin(r), Math.cos(r)))); return q.premultiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), GRIP.yaw * DEG)); })();
const gripWrist = V(...GRIP.k).sub(V(-1, 0, 98).applyQuaternion(gripQ)).multiplyScalar(0.001);
// ---- and on the wrist of a long gun's stock: the hand comes from the right and behind, the fingers go round under it
const longQ = Frame.ways(V(), V(0.52, -0.16, 0.84), V(-0.72, 0.52, 0.46)).q, longWrist = V(-0.034, -0.012, -0.075).sub(V(0, 0, 0.092).applyQuaternion(longQ));
const GRIPS = { pistol: [gripQ, gripWrist], long: [longQ, longWrist] };
export const handOnGun = (gun, grip = 'pistol') => { const [q, w] = GRIPS[grip]; return new Frame(gun.at(w.x, w.y, w.z), gun.q.clone().multiply(q)); };
export const gunInHand = (hand, grip = 'pistol') => { const [g, w] = GRIPS[grip], q = hand.q.clone().multiply(g.clone().invert()); return new Frame(hand.o.clone().sub(w.clone().applyQuaternion(q)), q); };
/** Several places and turns by their shares; the first is the ground the others are laid on. */
const blend = (list) => { let f = null; for (const [w, g] of list) { if (!f) { f = g; continue; } if (w <= 0) continue; f = new Frame(f.o.clone().lerp(g.o, w), f.q.clone().slerp(g.q, w)); } return f; };

export const turn = (t = [0, 0, 0]) => new THREE.Quaternion().setFromEuler(new THREE.Euler((t[1] ?? 0) * DEG, (t[0] ?? 0) * DEG, (t[2] ?? 0) * DEG, 'YXZ')); // yaw, pitch, roll
/** Two bones from a to c, the joint pushed towards `hint`; the frames lie with y along the bone and x towards the hint. */
function two(a, c, l1, l2, hint) {
  const d = c.clone().sub(a), L = clamp(d.length(), Math.abs(l1 - l2) + 0.02, (l1 + l2) * 0.9995), way = d.normalize(), k = (l1 * l1 + L * L - l2 * l2) / (2 * l1 * L);
  const h = hint.clone().addScaledVector(way, -hint.dot(way)).normalize(), b = a.clone().addScaledVector(way, l1 * k).addScaledVector(h, l1 * Math.sqrt(Math.max(0, 1 - k * k))), end = a.clone().addScaledVector(way, L);
  const n = way.clone().cross(h), along = (p, q) => { const Y = q.clone().sub(p).normalize(), X = n.clone().cross(Y).normalize(), Z = X.clone().cross(Y); return new Frame(p.clone(), new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z))); };
  return { a, b, c: end, hint: h, upper: along(a, b), fore: along(b, end) };
}

/**
 * A stance. p: { hips: [x, y, z, yaw, pitch, roll], chest: [yaw, pitch, roll], head: [yaw, pitch, roll],
 *   footL, footR: [x, z, yaw, up, pitch, roll], kneeL, kneeR: [x, y, z] ways,
 *   gun: { at: [x, y, z], aim: [yaw, pitch, roll], on: 'world' | 'chest' }   and / or  handR: { at, fingers, back, on }
 *   handL: { at, fingers, back, on: 'world' | 'chest' | 'hips' | 'gun' }, elbowL, elbowR: ways (in the chest's turn), grip,
 *   away: [share, { at, aim, on }]: the gun is not in his hand but there (its holster)
 *   handR may also say where the gun is, { at, aim, on }: the hand goes with it
 *   gun, handR and handL may each be a list [[share, that], ...]: every next one is laid over those before it by its share
 *   hat: { at: [x, y, z], turn: [..], } from its place on the head, in the world's ways;  skirt: [[out, side, hem], ...] degrees }
 */
export function standing(p) {
  const L = LEN, F = {}, J = { F };
  F.root = new Frame(V());
  F.hips = new Frame(V(p.hips[0], p.hips[1], p.hips[2]), turn(p.hips.slice(3)));
  const up = L.chestY - L.hipY, cq = turn(p.chest);
  F.chest = new Frame(F.hips.at(0, up * 0.5, 0).add(V(0, up * 0.5, 0).applyQuaternion(cq)), cq);
  const hq = turn(p.head);
  F.neck = new Frame(F.chest.at(0, L.neckY - L.chestY, -0.012), cq.clone().slerp(hq, 0.5));
  F.head = new Frame(F.neck.at(0, L.headY - L.neckY, L.headZ + 0.012), hq);
  F.hat = new Frame(F.head.at(0, L.brow, -0.012), hq.clone());
  if (p.hat) { F.hat.o.add(V(...p.hat.at)); F.hat.q.premultiply(turn(p.hat.turn)); }
  for (const [s, k] of [['L', 1], ['R', -1]]) {
    const f = p['foot' + s], foot = new Frame(V(f[0], f[3] ?? 0, f[1]), turn([f[2] ?? 0, f[4] ?? 0, f[5] ?? 0]));
    const leg = two(F.hips.at(k * L.hipW, 0, 0), foot.at(0, L.ankle, -0.035), L.thigh, L.shin, V(...(p['knee' + s] ?? [0.1 * k, 0, 1])));
    foot.o.add(leg.c.clone().sub(foot.at(0, L.ankle, -0.035))); // a foot too far away comes along with the leg
    F['thigh' + s] = leg.upper; F['shin' + s] = leg.fore; F['foot' + s] = foot; J['leg' + s] = leg;
  }
  const space = (h) => (h.on === 'chest' ? F.chest : h.on === 'hips' ? F.hips : h.on === 'gun' ? F.gun : new Frame(V()));
  const place = (h) => { const S = space(h), f = Frame.ways(V(...h.at), V(...h.fingers), V(...h.back)); return new Frame(S.at(f.o.x, f.o.y, f.o.z), S.q.clone().multiply(f.q)); };
  const many = (h) => (Array.isArray(h) ? h : [[1, h]]), grip = p.grip ?? 'pistol', right = [];
  if (p.gun) for (const [w, h] of many(p.gun)) { const S = space(h); right.push([w, handOnGun(new Frame(S.at(...h.at), S.q.clone().multiply(turn(h.aim))), grip)]); }
  if (p.handR) for (const [w, h] of many(p.handR)) { if (!h.aim) { right.push([w, place(h)]); continue; } const S = space(h); right.push([w, handOnGun(new Frame(S.at(...h.at), S.q.clone().multiply(turn(h.aim))), grip)]); }
  const hand = blend(right);
  const way = (v) => V(...v).applyQuaternion(F.chest.q), shR = F.chest.at(-L.shoulderW, L.shoulderY - L.chestY, 0), armR = two(shR, hand.o, L.upper, L.fore, way(p.elbowR ?? [-0.5, -0.6, -0.6]));
  F.handR = new Frame(armR.c.clone(), hand.q); F.upperR = armR.upper; F.foreR = armR.fore; J.armR = armR; F.gun = gunInHand(F.handR, grip);
  if (p.away?.[0] > 0) { const h = p.away[1], S = space(h); F.gun = blend([[1, F.gun], [p.away[0], new Frame(S.at(...h.at), S.q.clone().multiply(turn(h.aim)))]]); }
  const left = blend(many(p.handL).map(([w, h]) => [w, place(h)])), armL = two(F.chest.at(L.shoulderW, L.shoulderY - L.chestY, 0), left.o, L.upper, L.fore, way(p.elbowL ?? [0.5, -0.4, -0.8]));
  F.handL = new Frame(armL.c.clone(), left.q); F.upperL = armL.upper; F.foreL = armL.fore; J.armL = armL;
  // the skirt: each chain hangs from the hips; `out` swings it away from the legs, `side` round them, `hem` bends its lower half further
  const lean = F.hips.q; SKIRT.forEach(({ a }, i) => {
    const [out, side, hem] = p.skirt?.[i] ?? [0, 0, 0], r = a * DEG, axis = V(Math.cos(r), 0, -Math.sin(r)), round = V(Math.sin(r), 0, Math.cos(r)), T = new THREE.Quaternion();
    const q = lean.clone().multiply(T.clone().setFromAxisAngle(axis, -out * DEG)).multiply(new THREE.Quaternion().setFromAxisAngle(round, side * DEG));
    F['coat' + i] = new Frame(F.hips.at(Math.sin(r) * 0.17, SKIRT_Y - L.hipY, Math.cos(r) * 0.12), q);
    F['hem' + i] = new Frame(F['coat' + i].at(0, HEM_Y - SKIRT_Y, 0), q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(axis, -hem * DEG)));
  });
  J.p = p; return J;
}

const dir = V(0.70, -0.70, 0.12).normalize(), dirR = V(-0.70, -0.70, 0.12).normalize(), reach = LEN.upper + LEN.fore - 0.008;
export const BIND_P = {
  hips: [0, LEN.hipY, 0, 0, 0, 0], chest: [0, 0, 0], head: [0, 0, 0], footL: [0.105, 0.0, 6], footR: [-0.105, 0.0, -6],
  handL: { at: V(LEN.shoulderW, LEN.shoulderY, 0).addScaledVector(dir, reach).toArray(), fingers: dir.toArray(), back: [0.70, 0.70, 0] }, elbowL: [0.1, 0, -1],
  handR: { at: V(-LEN.shoulderW, LEN.shoulderY, 0).addScaledVector(dirR, reach).toArray(), fingers: dirR.toArray(), back: [-0.70, 0.70, 0] }, elbowR: [-0.1, 0, -1],
};
export const BIND = standing(BIND_P);
{ // the tables the builders of outlaw-kit.js want of a stance
  const F = BIND.F; Object.assign(BIND, { P: LEN, pelvis: F.hips, chest: F.chest, head: F.head, neck: F.neck, footL: F.footL, footR: F.footR, handL: F.handL, handR: F.handR, gun: F.gun });
  BIND.body = (x, y, z) => V(x, y, z); BIND.bodyDir = (x, y, z) => V(x, y, z).normalize();
  BIND.armR.r = F.chest.at(-LEN.shoulderW + 0.10, LEN.shoulderY - LEN.chestY - 0.004, -0.010); BIND.armL.r = F.chest.at(LEN.shoulderW - 0.10, LEN.shoulderY - LEN.chestY - 0.004, -0.010);
}

// ---------------------------------------------------------------------------------------------- what carries what

/** How far along a limb a point lies: 0 at its root, 1 at the joint, 2 at its end; the joint's corner is cut in half. */
function along(L, p) {
  const u = L.b.clone().sub(L.a), v = L.c.clone().sub(L.b), l1 = u.length(), l2 = v.length(); u.normalize(); v.normalize();
  const mid = u.clone().add(v).normalize(), k = p.clone().sub(L.b).dot(mid);
  return k < 0 ? Math.min(1, p.clone().sub(L.a).dot(u) / l1) : 1 + Math.max(0, p.clone().sub(L.b).dot(v) / l2);
}
const spine = (p) => { const w = smooth(p.y, LEN.hipY + 0.03, LEN.chestY - 0.03); return [['hips', 1 - w], ['chest', w]]; };
const limb = (root, s) => (p) => {
  const L = BIND[(root === 'chest' ? 'arm' : 'leg') + s], t = along(L, p), names = root === 'chest' ? ['upper' + s, 'fore' + s] : ['thigh' + s, 'shin' + s];
  const hold = root === 'chest' ? smooth(t, -0.42, 0.22) : smooth(t, -0.10, 0.20), low = smooth(t, 0.88, 1.12);
  return [[root, 1 - hold], [names[0], hold * (1 - low)], [names[1], hold * low]];
};
/** The skirt: the hips hold its waist, then the two chains nearest round him share it, lower down their hems. */
function skirt(p, loose = 1) {
  const a = Math.atan2(p.x, p.z) / DEG, low = smooth(p.y, SKIRT_Y + 0.02, SKIRT_Y - 0.13) * loose, hem = smooth(p.y, HEM_Y + 0.07, HEM_Y - 0.07), out = [['hips', 1 - low]];
  const S = SKIRT.map((c, i) => { let d = Math.abs(a - c.a); d = Math.min(d, 360 - d); return [i, d]; }).sort((x, y) => x[1] - y[1]), [i, d0] = S[0], [j, d1] = S[1];
  // the slit behind: the two at the back never pull at each other
  const apart = (i === 1 && j === 2) || (i === 2 && j === 1) || (i === 0 && j === 3) || (i === 3 && j === 0), w = apart ? 1 : smooth(d1 / (d0 + d1), 0.25, 0.75);
  for (const [k, q] of [[i, w], [j, 1 - w]]) if (q > 0) out.push(['coat' + k, low * q * (1 - hem)], ['hem' + k, low * q * hem]);
  return out;
}
export const CARRY = {
  root: () => [['root', 1]], head: () => [['head', 1]], hat: () => [['hat', 1]], chest: () => [['chest', 1]], hips: () => [['hips', 1]], handL: () => [['handL', 1]], handR: () => [['handR', 1]], footL: () => [['footL', 1]], footR: () => [['footR', 1]], gun: () => [['gun', 1]],
  body: (p) => { if (p.y > 0.93) return spine(p); const w = 0.55 * smooth(p.y, 0.92, 0.78) * smooth(Math.abs(p.x), 0.01, 0.09); return [['hips', 1 - w], [p.x > 0 ? 'thighL' : 'thighR', w]]; },
  armL: limb('chest', 'L'), armR: limb('chest', 'R'), legL: limb('hips', 'L'), legR: limb('hips', 'R'),
  coat: (p) => (p.y > SKIRT_Y + 0.02 ? spine(p) : skirt(p)),
  // an apron: one sheet over both thighs, each knee lifts its own side, the shins hold its hem back a little
  apron: (p) => { if (p.y > 0.95) return spine(p); const low = smooth(p.y, 0.95, 0.72), l = smooth(p.x, -0.11, 0.11), hem = 0.55 * smooth(p.y, 0.56, 0.40); return [['hips', 1 - low], ['thighL', low * l * (1 - hem)], ['thighR', low * (1 - l) * (1 - hem)], ['shinL', low * l * hem], ['shinR', low * (1 - l) * hem]]; },
  neck: (p) => { const w = smooth(p.y, 1.44, 1.54); return w < 0.5 ? [['chest', 1 - 2 * w], ['neck', 2 * w]] : [['neck', 2 - 2 * w], ['head', 2 * w - 1]]; },
  mask: (p) => { const w = smooth(p.y, 1.50, 1.56); return [['chest', 1 - w], ['head', w]]; }, // the cloth over his face, down to his chest
  // a blanket over the shoulders: the chest holds it, an arm under it lifts its side
  cape: (p) => { const s = p.x > 0 ? 'L' : 'R', w = smooth(Math.abs(p.x), 0.10, 0.27) * smooth(p.y, 1.47, 1.30) * 0.75, h = smooth(p.y, 1.16, 0.96) * (1 - w) * 0.6; return [['upper' + s, w], ['hips', h], ['chest', 1 - w - h]]; },
};
/** The four strongest bones of a point and their shares, adding up to one. */
export function carry(part, p) {
  const fn = typeof part === 'function' ? part : CARRY[part], by = new Map(); for (const [b, w] of fn(p)) if (w > 0.004) by.set(b, (by.get(b) ?? 0) + w);
  const l = [...by].sort((a, b) => b[1] - a[1]).slice(0, 4), sum = l.reduce((s, x) => s + x[1], 0) || 1;
  return l.map(([b, w]) => [BONE[b], w / sum]);
}

/** The bones as three.js has them, in the bind stance. */
export function makeBones() {
  const bones = TREE.map(([n]) => { const b = new THREE.Bone(); b.name = n; return b; });
  TREE.forEach(([, up], i) => { if (up) bones[BONE[up]].add(bones[i]); }); place(bones, BIND); bones[0].updateMatrixWorld(true);
  return bones;
}
const M = new THREE.Matrix4(), I = new THREE.Matrix4(), S1 = V(1, 1, 1);
/** Each bone's place and turn from its parent, in a stance. */
export function local(J) {
  return TREE.map(([n, up]) => { const f = J.F[n], w = new THREE.Matrix4().compose(f.o, f.q, S1); if (up) { const u = J.F[up]; w.premultiply(I.compose(u.o, u.q, S1).invert()); } const o = V(), q = new THREE.Quaternion(), s = V(); M.copy(w).decompose(o, q, s); return { o, q }; });
}
/** The whole stance turned about the ground under him. */
export function turned(J, deg) { if (!deg) return J; const q = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), deg * DEG); for (const f of Object.values(J.F)) { f.o.applyQuaternion(q); f.q.premultiply(q); } return J; }
export function place(bones, J) { local(J).forEach(({ o, q }, i) => { bones[i].position.copy(o); bones[i].quaternion.copy(q); }); }
export { lerp };
