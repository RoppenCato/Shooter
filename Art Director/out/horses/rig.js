// The bones of a horse and how he stands: where each joint is as he is built, and one function that puts a whole stance
// together from a few plain numbers. The hooves are told where to stand and the legs bend to reach them, so no hoof ever
// slides. Metres, y up, he faces +z, his left is +x, the origin on the ground under his middle.
//   stand(p, out)   a stance: a place and a turn for every bone, all in the horse's own space
//   carry(...)      which bones carry a point of the skin (for making him: parts.js)
// Virgil, AD, 2026-12-24.
import * as THREE from 'three';

export const DEG = Math.PI / 180;
/** Every bone and where its joint is as he is built. */
export const JOINT = {
  body: [0, 1.18, -0.05], hips: [0, 1.25, -0.48], chest: [0, 1.15, 0.32], neck: [0, 1.225, 0.56], nape: [0, 1.425, 0.84], head: [0, 1.715, 1.040],
  earL: [0.052, 1.800, 1.060], earR: [-0.052, 1.800, 1.060], dock: [0, 1.365, -0.775], tail: [0, 1.150, -0.935], tuft: [0, 0.840, -0.965],
  armL: [0.125, 1.000, 0.480], shinL: [0.108, 0.480, 0.455], hoofFL: [0.108, 0.200, 0.443], armR: [-0.125, 1.000, 0.480], shinR: [-0.108, 0.480, 0.455], hoofFR: [-0.108, 0.200, 0.443],
  thighL: [0.130, 1.180, -0.560], gaskinL: [0.145, 0.930, -0.480], cannonL: [0.126, 0.585, -0.725], hoofHL: [0.126, 0.200, -0.712],
  thighR: [-0.130, 1.180, -0.560], gaskinR: [-0.145, 0.930, -0.480], cannonR: [-0.126, 0.585, -0.725], hoofHR: [-0.126, 0.200, -0.712],
};
export const BONES = Object.keys(JOINT);
export const BONE = Object.fromEntries(BONES.map((n, i) => [n, i]));
/** Where each hoof stands on the ground as he is built. */
export const HOOF = { FL: [0.108, 0, 0.520], FR: [-0.108, 0, 0.520], HL: [0.126, 0, -0.630], HR: [-0.126, 0, -0.630] };

const V = (a) => new THREE.Vector3(a[0], a[1], a[2]);
const BIND = Object.fromEntries(Object.entries(JOINT).map(([n, p]) => [n, V(p)]));
const UP = { hips: 'body', chest: 'body', neck: 'chest', nape: 'neck', head: 'nape', earL: 'head', earR: 'head', dock: 'hips', tail: 'dock', tuft: 'tail', armL: 'chest', armR: 'chest', thighL: 'hips', thighR: 'hips' };
const OFF = Object.fromEntries(Object.entries(UP).map(([n, up]) => [n, BIND[n].clone().sub(BIND[up])]));
/** The four legs: their joints from the body down, and how much each bends as the leg folds (degrees forward at the front of the joint). */
const LEGS = {
  FL: { of: ['armL', 'shinL', 'hoofFL'], fold: [-1, 2.15] }, FR: { of: ['armR', 'shinR', 'hoofFR'], fold: [-1, 2.15] },
  HL: { of: ['thighL', 'gaskinL', 'cannonL', 'hoofHL'], fold: [-0.8, 1.9, -1.7] }, HR: { of: ['thighR', 'gaskinR', 'cannonR', 'hoofHR'], fold: [-0.8, 1.9, -1.7] },
};
for (const l of Object.values(LEGS)) l.bones = l.of.slice(0, -1).map((n, i) => BIND[l.of[i + 1]].clone().sub(BIND[n]));

export const makeStance = () => Object.fromEntries(BONES.map((n) => [n, { o: new THREE.Vector3(), q: new THREE.Quaternion() }]));
const E = new THREE.Euler(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), T = new THREE.Vector3(), A = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0);
/** yaw to his left, pitch nose down, roll onto his left; in degrees. */
const turn = (q, yaw = 0, pitch = 0, roll = 0) => q.setFromEuler(E.set(pitch * DEG, yaw * DEG, -roll * DEG, 'YXZ'));

/** Folds a leg so its fetlock comes to `to`, and leaves the hoof turned by pitch (nose down) and yaw. */
function leg(S, l, to, yaw, pitch) {
  const root = S[l.of[0]], n = l.bones.length, d = P.copy(to).sub(root.o), want = d.length();
  const reach = (f) => { A.set(0, 0, 0); let a = 0; for (let i = 0; i < n; i++) { a += l.fold[i] * f; const b = l.bones[i], c = Math.cos(a), s = Math.sin(a); A.x += b.x; A.y += b.y * c - b.z * s; A.z += b.y * s + b.z * c; } return A.length(); };
  let lo = -0.09, hi = 1.15; for (let k = 0; k < 14; k++) { const m = (lo + hi) / 2; if (reach(m) > want) lo = m; else hi = m; }
  const f = (lo + hi) / 2; reach(f); Q.setFromUnitVectors(T.copy(A).normalize(), P.copy(d).normalize());
  let a = 0; const o = root.o.clone();
  for (let i = 0; i < n; i++) { a += l.fold[i] * f; const B = S[l.of[i]]; B.o.copy(o); B.q.setFromAxisAngle(X, a).premultiply(Q); o.add(T.copy(l.bones[i]).applyQuaternion(B.q)); }
  const h = S[l.of[n]]; h.o.copy(o); turn(h.q, yaw, pitch); return f;
}

/**
 * p: { at: [x, y, z] how far the body is moved, turn: [yaw, pitch, roll] of the body, hips: [yaw, pitch, roll], chest: [..],
 *   neck, nape, head: [yaw, pitch, roll], earL, earR: [turned out, laid back], dock, tail, tuft: [yaw, pitch],
 *   FL, FR, HL, HR: [x, y, z, yaw, pitch] how far that hoof is from where it stands, and how it is turned }   degrees, metres
 */
export function stand(p, S = makeStance()) {
  const set = (n, r) => { const up = S[UP[n]]; S[n].o.copy(OFF[n]).applyQuaternion(up.q).add(up.o); S[n].q.copy(up.q).multiply(turn(Q, r?.[0], r?.[1], r?.[2])); };
  S.body.o.copy(BIND.body); if (p.at) S.body.o.add(T.set(...p.at)); turn(S.body.q, ...(p.turn ?? []));
  for (const n of ['hips', 'chest', 'neck', 'nape', 'head', 'dock', 'tail', 'tuft', 'armL', 'armR', 'thighL', 'thighR']) set(n, p[n]);
  for (const [n, s] of [['earL', 1], ['earR', -1]]) set(n, [(p[n]?.[0] ?? 0) * s, -(p[n]?.[1] ?? 0), 0]);
  for (const [n, l] of Object.entries(LEGS)) {
    const h = p[n] ?? [0, 0, 0, 0, 0], ground = HOOF[n], fet = BIND[l.of[l.of.length - 1]]; turn(Q, h[3] ?? 0, h[4] ?? 0); // a tipped hoof turns about its toe
    const toe = T.set(0, 0, 0.085), off = new THREE.Vector3(fet.x - ground[0], fet.y, fet.z - ground[2]).sub(toe).applyQuaternion(Q).add(toe).add(P.set(ground[0] + h[0], h[1], ground[2] + h[2]));
    leg(S, l, off, h[3] ?? 0, h[4] ?? 0);
  }
  return S;
}

const M = new THREE.Vector3();
/** Puts the bones where a stance says; every bone hangs on the horse himself, none on another. */
export function place(bones, S) { for (let i = 0; i < BONES.length; i++) { const f = S[BONES[i]]; bones[i].position.copy(f.o); bones[i].quaternion.copy(f.q); } }
/** Bones for one horse, and what takes the skin back to where it was built. */
export function makeBones() { return BONES.map((n) => { const b = new THREE.Bone(); b.name = n; b.position.copy(BIND[n]); return b; }); }
export const undo = () => BONES.map((n) => new THREE.Matrix4().makeTranslation(M.copy(BIND[n]).negate()));
/** A place as built, carried by one bone of a stance. */
export const carried = (S, bone, p, out = new THREE.Vector3()) => out.set(...p).sub(BIND[bone]).applyQuaternion(S[bone].q).add(S[bone].o);
