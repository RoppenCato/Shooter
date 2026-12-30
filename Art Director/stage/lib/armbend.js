// How an arm hangs on a hand: how far the wrist is bent and the forearm turned, against what a real one can do, and
// where the elbow then lies. The shoulder stands still beside the eye, the upper arm and the forearm have their lengths,
// and the elbow can only swing on a circle between the shoulder and the wrist: it goes where the wrist bends least.
//
//   bendOf(hand, elbow, shoulder)   { flex, side, total, turn, much }   degrees; places in the world
//   elbowFor(hand, shoulder)        where the elbow lies, in the world
//
// flex: + the palm folded towards the forearm, - the hand bent back. side: + towards the thumb, - towards the little
// finger. turn: how the forearm is turned, 0 the palm up, 90 the thumb up, 180 the palm down.
// much: 1 at the edge of what is easy, about 1.7 at the edge of what a wrist can do.
// Virgil, AD, 2026-12-24.
import * as THREE from 'three';

const DEG = Math.PI / 180, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const ARM = { upper: 0.30, fore: 0.265 };
const EASY = { flex: 45, back: 50, thumb: 14, little: 24 };
const over = (x, a, b) => Math.max(0, a - x, x - b);

function frame(hand) {
  const { flip, side } = hand.userData; flip.updateWorldMatrix(true, false);
  const at = V().setFromMatrixPosition(flip.matrixWorld), x = V(), y = V(), z = V(); flip.matrixWorld.extractBasis(x, y, z);
  return { side, at, x: x.normalize(), y: y.normalize(), z: z.normalize() };
}
function bend(f, elbow, shoulder) {
  const d = elbow.clone().sub(f.at).normalize(), dx = d.dot(f.x), dy = d.dot(f.y), dz = d.dot(f.z);
  const flex = Math.atan2(-dy, -dz) / DEG, side = Math.asin(Math.max(-1, Math.min(1, dx))) / DEG, total = Math.acos(Math.max(-1, Math.min(1, -dz))) / DEG;
  const fore = d.clone().negate(), up = shoulder.clone().sub(elbow); up.addScaledVector(fore, -up.dot(fore)); const straight = up.length(); up.normalize();
  const palm = f.y.clone().negate(); palm.addScaledVector(fore, -palm.dot(fore)).normalize();
  const inner = f.side === 'L' ? V().crossVectors(fore, up) : V().crossVectors(up, fore), turn = Math.atan2(palm.dot(inner), palm.dot(up)) / DEG;
  const much = Math.hypot(flex / (flex > 0 ? EASY.flex : EASY.back), side / (side > 0 ? EASY.thumb : EASY.little));
  return { flex, side, total, turn: turn < -90 ? turn + 360 : turn, much, straight };
}
export const bendOf = (hand, elbow, shoulder) => bend(frame(hand), elbow, shoulder);

/** The left shoulder in a gun's own space: beside the eye and under it, `lead` metres forward (a long gun turns the body). */
/** rest.whole: the thing is turned about as it is held (arms-swing.js), so the shoulders are found in the picture and brought into its space. */
export const shoulderOf = (rest, lead = 0, side = 'L') => rest.whole ? V(side === 'L' ? -0.18 : 0.18, -0.24, side === 'L' ? -lead : lead).sub(V(...rest.at)).applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rest.turn)).multiply(new THREE.Quaternion(0, 1, 0, 0)).invert()) : V(rest.at[0], -rest.at[1], rest.at[2]).add(V(side === 'L' ? 0.18 : -0.18, -0.24, side === 'L' ? lead : -lead));

/** Which way is down and out for a thing that is turned about as it is held (rest.whole): for elbowFor's o.frame. */
export const frameOf = (rest, root) => { const own = rest.whole ? new THREE.Quaternion().setFromEuler(new THREE.Euler(...rest.turn)).multiply(new THREE.Quaternion(0, 1, 0, 0)).invert().multiply(new THREE.Quaternion(0, 1, 0, 0)) : new THREE.Quaternion(); return root ? own.premultiply(root.getWorldQuaternion(new THREE.Quaternion())) : own; }; // root: the thing itself, wherever it stands
/** The elbow: never lifted above the shoulder's side or tucked over the ribs (its swing stays about -45 to 60). o.down: how much it wants to hang (0.35); o.out: how far out from the body it hangs, degrees. */
export function elbowFor(hand, shoulder, o = {}) {
  const f = frame(hand), S = shoulder.clone(), D = f.at.clone().sub(S), reach = (ARM.upper + ARM.fore) * 0.965;
  let give = 0; if (D.length() > reach) { give = D.length() - reach; S.addScaledVector(D.clone().normalize(), give); D.copy(f.at).sub(S); } // the shoulder comes along
  const L = D.length(), w = D.clone().normalize(), a = (ARM.upper ** 2 - ARM.fore ** 2 + L * L) / (2 * L), r = Math.sqrt(Math.max(1e-6, ARM.upper ** 2 - a * a)), mid = S.clone().addScaledVector(w, a);
  const out = (o.out ?? 25) * DEG, m = f.side === 'L' ? 1 : -1, hang = V(Math.sin(out) * m, -Math.cos(out), 0); if (o.frame) hang.applyQuaternion(o.frame); hang.addScaledVector(w, -hang.dot(w)).normalize(); const across = V().crossVectors(w, hang).multiplyScalar(m); // + is outwards
  let c = 0, s = 0; // every swing is weighed, so that the elbow moves smoothly when the hand does
  for (let i = -30; i < 30; i++) {
    const q = i * 6 * DEG, e = mid.clone().addScaledVector(hang, r * Math.cos(q)).addScaledVector(across, r * Math.sin(q)), b = bend(f, e, S);
    const cost = b.much ** 2 + (o.down ?? 0.35) * (1 - Math.cos(q)) * 2 + (over(b.turn, 0, 165) / 40) ** 2 + (over(i * 6, -45, 60) / 22) ** 2, k = Math.exp(-cost * 3);
    c += k * Math.cos(q); s += k * Math.sin(q);
  }
  const q = Math.atan2(s, c), e = mid.addScaledVector(hang, r * Math.cos(q)).addScaledVector(across, r * Math.sin(q));
  e.give = give; e.swing = q / DEG; e.shoulder = S;
  return e;
}
