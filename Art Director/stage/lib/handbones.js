// The bones of the hand: where the joints are, how a pose turns them. The sculptor (handsculpt.js) lays the flesh on
// these bones in the BIND pose, half curled as a hand rests, so that neither the open hand nor the fist is far from it.
// Hand space, millimetres: the wrist at 0, the fingers towards +z, the back of the hand up (+y), the thumb towards +x.
// Virgil, AD, 2026-12-23.
import * as THREE from 'three';

const MM = 0.001, DEG = Math.PI / 180;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// Where each finger starts on the palm, the lengths of its three bones, its thickness at each joint and at the tip,
// and how far it leans away from the middle finger when the hand is open (degrees).
export const FINGERS = [
  { at: [27, 0, 95], len: [44, 25, 21], r: [10.8, 9.7, 8.7, 7.7], splay: 4 },
  { at: [8.5, 1.5, 99], len: [48, 29, 22], r: [11.0, 9.9, 8.9, 7.9], splay: 0 },
  { at: [-10, 0.5, 95], len: [45, 27, 21], r: [10.5, 9.4, 8.4, 7.5], splay: -4 },
  { at: [-27, -2, 86], len: [36, 20, 18], r: [9.6, 8.3, 7.5, 6.8], splay: -9 },
];
export const THUMB = { at: [27, -8, 20], len: [46, 33, 26], r: [13.5, 12.2, 11.0, 9.2], way: [0.56, -0.22, 0.8], nail: [0.62, 0.78, 0] };

// The pose the flesh is sculpted in. The same shape as every pose: per finger [knuckle, middle joint, tip joint, lean
// to the thumb's side], then the thumb [bend at its root, swing away from the first finger, turn, middle, tip].
export const BIND = { f: [[34, 46, 24, 5], [36, 48, 25, 1], [38, 50, 26, -3], [40, 50, 26, -8]], t: [8, 10, 0, 16, 22] };

/** The joints under a parent: groups named R_f0a and so on. Returns { f: [[a, b, c] x 4], t: [a, b, c], thumbRest }. */
export function makeJoints(parent, side = 'R') {
  const joint = (name, p, at) => { const g = new THREE.Group(); g.name = `${side}_${name}`; g.position.set(at[0] * MM, at[1] * MM, at[2] * MM); p.add(g); return g; };
  const out = { f: [], t: [] };
  FINGERS.forEach((F, i) => {
    const a = joint(`f${i}a`, parent, F.at), b = joint(`f${i}b`, a, [0, 0, F.len[0]]), c = joint(`f${i}c`, b, [0, 0, F.len[1]]);
    out.f.push([a, b, c]);
  });
  // the thumb lies beside the first finger, its nail up and outwards; it bends across the palm
  const z = V(...THUMB.way).normalize(), y = V(...THUMB.nail); y.addScaledVector(z, -y.dot(z)).normalize();
  const x = V().crossVectors(y, z);
  out.thumbRest = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  const ta = joint('ta', parent, THUMB.at), tb = joint('tb', ta, [0, 0, THUMB.len[0]]), tc = joint('tc', tb, [0, 0, THUMB.len[1]]);
  out.t = [ta, tb, tc];
  return out;
}

const E = new THREE.Euler(), Q = new THREE.Quaternion();
export function poseJoints(joints, pose) {
  pose.f.forEach(([a, b, c, lean = 0, turn = 0], i) => {
    joints.f[i][0].rotation.set(a * DEG, (FINGERS[i].splay + lean) * DEG, turn * DEG, 'YXZ');
    joints.f[i][1].rotation.set(b * DEG, 0, 0);
    joints.f[i][2].rotation.set(c * DEG, 0, 0);
  });
  const [bend, swing, turn, mid, tip] = pose.t;
  joints.t[0].quaternion.copy(joints.thumbRest).multiply(Q.setFromEuler(E.set(bend * DEG, swing * DEG, turn * DEG, 'YXZ')));
  joints.t[1].rotation.set(mid * DEG, 0, 0);
  joints.t[2].rotation.set(tip * DEG, 0, 0);
}

// The order of the bones in the skin's weights: the palm, the forearm, then the fingers and the thumb from the root out.
export const BONES = ['palm', 'arm', 'f0a', 'f0b', 'f0c', 'f1a', 'f1b', 'f1c', 'f2a', 'f2b', 'f2c', 'f3a', 'f3b', 'f3c', 'ta', 'tb', 'tc'];
