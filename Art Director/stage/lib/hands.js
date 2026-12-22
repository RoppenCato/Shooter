// A hand with fingers that bend: the palm, four fingers of three joints, the thumb of three, the wrist, the cuff and
// the sleeve. One hand is built (the right); the left is the same hand seen in a mirror.
//
//   import { buildHand, poseHand, POSES, mixPose } from './hands.js';
//   const hand = buildHand('R');                 // a THREE.Group, metres; its origin is the wrist
//   poseHand(hand, POSES.grip);                  // every joint from one list of numbers
//   poseHand(hand, mixPose(POSES.grip, POSES.cock, 0.5));
//   aimArm(hand, elbow);                         // the forearm points at a place in the world (where the elbow is)
//
// Hand space, in millimetres while it is drawn: the wrist at 0, the fingers towards +z, the back of the hand up (+y),
// the thumb towards +x. A finger bends towards the palm with a positive angle. Parts are found by name:
// R_hand, R_palm, R_arm, R_f0a R_f0b R_f0c (first finger: knuckle, middle, tip) to R_f3c, R_ta R_tb R_tc (thumb).
// Virgil, AD, 2026-12-22.
import * as THREE from 'three';

const MM = 0.001, DEG = Math.PI / 180, TAU = Math.PI * 2;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// Where each finger starts on the palm, the lengths of its three bones, its thickness at each joint and at the tip,
// and how far it leans away from the middle finger when the hand is open (degrees).
const FINGERS = [
  { at: [27, 0, 96], len: [44, 25, 22], r: [10.4, 9.0, 8.1, 7.2], splay: 4 },
  { at: [8, 1, 100], len: [48, 29, 23], r: [10.6, 9.2, 8.3, 7.4], splay: 0 },
  { at: [-10, 0, 96], len: [45, 27, 22], r: [10.0, 8.7, 7.9, 7.0], splay: -4 },
  { at: [-27, -2, 87], len: [35, 20, 19], r: [8.9, 7.7, 7.0, 6.3], splay: -9 },
];
const THUMB = { at: [29, -8, 22], len: [44, 33, 28], r: [15.5, 11.8, 10.4, 8.8], way: [0.56, -0.22, 0.8], nail: [0.62, 0.78, 0] };

/** Rings along z joined into one skin. A station: [z, rx (or [towards +x, towards -x]), ry up, ry down, cx, cy]. */
function skin(st, sides, o = {}) {
  const pos = [], idx = [], k = 2 / (o.power ?? 2);
  for (const s of st) {
    for (let j = 0; j < sides; j++) {
      const a = (j / sides) * TAU + (o.turn ?? 0), c = Math.cos(a), sn = Math.sin(a);
      const rx = Array.isArray(s[1]) ? (c > 0 ? s[1][0] : s[1][1]) : s[1];
      pos.push((s[4] ?? 0) + Math.sign(c) * Math.abs(c) ** k * rx, (s[5] ?? 0) + Math.sign(sn) * Math.abs(sn) ** k * (sn > 0 ? s[2] : s[3]), s[0]);
    }
  }
  for (let i = 0; i < st.length - 1; i++) for (let j = 0; j < sides; j++) { const a = i * sides + j, b = i * sides + ((j + 1) % sides); idx.push(a, b, a + sides, b, b + sides, a + sides); }
  const n = st.length * sides;
  if (o.poleStart !== undefined) { pos.push(st[0][4] ?? 0, st[0][5] ?? 0, o.poleStart); for (let j = 0; j < sides; j++) idx.push((j + 1) % sides, j, n); }
  if (o.poleEnd !== undefined) { const p = pos.length / 3, l = st.length - 1, base = l * sides; pos.push(st[l][4] ?? 0, st[l][5] ?? 0, o.poleEnd); for (let j = 0; j < sides; j++) idx.push(base + j, base + ((j + 1) % sides), p); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
  const col = new Float32Array(pos.length).fill(1);
  if (o.colour) for (let i = 0; i < pos.length; i += 3) col.set(o.colour(pos[i], pos[i + 1], pos[i + 2]), i);
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setIndex(idx);
  g.scale(MM, MM, MM);
  g.computeVertexNormals();
  return g;
}

const NAIL = [1.3, 1.24, 1.2], KNUCKLE = [0.93, 0.84, 0.82];

/** One bone of a finger, from its joint at z = 0 to the next at z = len. tip: the last one, with its nail. */
function bone(len, r0, r1, tip, sides = 8) {
  const rm = (r0 + r1) / 2;
  const st = tip
    ? [[-0.5 * r0, 0.74 * r0, 0.66 * r0, 0.62 * r0], [0, 1.02 * r0, 0.95 * r0, 0.86 * r0], [0.45 * len, 0.99 * rm, 0.84 * rm, 0.92 * rm], [0.8 * len, 0.93 * r1, 0.7 * r1, 0.95 * r1], [len, 0.62 * r1, 0.42 * r1, 0.66 * r1]]
    : [[-0.5 * r0, 0.74 * r0, 0.66 * r0, 0.62 * r0], [0, 1.04 * r0, 1.0 * r0, 0.86 * r0], [0.5 * len, 0.93 * rm, 0.84 * rm, 0.86 * rm], [len, 1.0 * r1, 0.94 * r1, 0.84 * r1], [len + 0.5 * r1, 0.72 * r1, 0.64 * r1, 0.6 * r1]];
  const colour = tip
    ? (x, y, z) => (y > 0.3 * r1 && z > 0.36 * len && Math.abs(x) < 0.8 * rm ? NAIL : [1, 1, 1])
    : (x, y, z) => (y > 0.5 * r0 && Math.abs(z) < 0.25 * r0 ? KNUCKLE : [1, 1, 1]);
  return skin(st, sides, { poleStart: -0.85 * r0, poleEnd: tip ? len + 0.32 * r1 : len + 0.85 * r1, colour });
}

/** The palm: from the wrist to the row of knuckles, fuller under the thumb. */
function palm() {
  //        z    towards +x, -x   up    down  cx  cy
  return skin([
    [-8, [26, 26], 16.5, 17, 0, -1],
    [8, [29, 28], 16, 18.5, 0, -1],
    [28, [35, 31], 14.5, 21, 1, -1],
    [52, [39, 35], 13.5, 19.5, 1, -1],
    [76, [40, 37.5], 12.8, 15.5, 0, 0],
    [92, [38.5, 36.5], 11.8, 12.5, 0, 0],
    [100, [35, 33.5], 9.5, 10, 0, 0],
  ], 12, { power: 2.7, poleStart: -12, poleEnd: 104 });
}

/** The forearm from the wrist back along -z: the end of the skin, the shirt cuff, the coat sleeve. Three skins. */
function arm() {
  return {
    skin: skin([[-36, 28, 20.5, 21], [-16, 27, 18.5, 19], [-2, 26.5, 17, 17.5]], 12, { power: 2.3 }),
    cuff: skin([[-62, 34.5, 28, 28.5], [-44, 33.5, 27, 27.5], [-30, 32.5, 25.5, 26], [-29, 30, 23, 23.5]], 12, { power: 2.2 }),
    sleeve: skin([[-460, 62, 56, 58], [-300, 54, 48, 50], [-180, 48, 42, 44], [-110, 44.5, 38.5, 40], [-70, 42, 36, 37.5], [-55, 41, 35, 36], [-54, 35.5, 29, 30]], 12, { power: 2.2 }),
  };
}

/** The light in a few steps, as the picked look has it (the big sky): the same list the stage's town uses. */
function ramp(steps = [0, 0, 0, 0, 0.16, 0.4, 0.72, 1]) {
  const t = new THREE.DataTexture(new Uint8Array(steps.map((s) => Math.round(s * 255))), steps.length, 1, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true;
  return t;
}

export function handMaterials(o = {}) {
  const g = ramp(o.steps);
  const make = (name, color, more = {}) => Object.assign(new THREE.MeshToonMaterial({ color, gradientMap: g, ...more }), { name });
  return { skin: make('skin', o.skin ?? '#916f5e', { vertexColors: true }), cuff: make('cuff', o.cuff ?? '#d8cfb4'), sleeve: make('sleeve', o.sleeve ?? '#5d4a36') };
}

/**
 * The hand. side 'R' or 'L'. Returns a group whose origin is the wrist; userData.joints holds the joints and
 * userData.arm the forearm, for poseHand and aimArm.
 */
export function buildHand(side = 'R', mats = handMaterials()) {
  const root = new THREE.Group(); root.name = `${side}_hand`;
  const flip = new THREE.Group(); flip.name = `${side}_flip`;
  if (side === 'L') flip.scale.x = -1;
  root.add(flip);
  const part = (name, geo, mat, parent) => { const m = new THREE.Mesh(geo, mat); m.name = `${side}_${name}`; m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
  const joint = (name, parent, at) => { const g = new THREE.Group(); g.name = `${side}_${name}`; g.position.set(at[0] * MM, at[1] * MM, at[2] * MM); parent.add(g); return g; };
  part('palm', palm(), mats.skin, flip);

  const armG = joint('arm', flip, [0, 0, 0]), a = arm();
  part('wrist', a.skin, mats.skin, armG); part('cuff', a.cuff, mats.cuff, armG); part('sleeve', a.sleeve, mats.sleeve, armG);

  const joints = { f: [], t: [] };
  FINGERS.forEach((F, i) => {
    const ja = joint(`f${i}a`, flip, F.at), jb = joint(`f${i}b`, ja, [0, 0, F.len[0]]), jc = joint(`f${i}c`, jb, [0, 0, F.len[1]]);
    part(`f${i}a_skin`, bone(F.len[0], F.r[0], F.r[1]), mats.skin, ja);
    part(`f${i}b_skin`, bone(F.len[1], F.r[1], F.r[2]), mats.skin, jb);
    part(`f${i}c_skin`, bone(F.len[2], F.r[2], F.r[3], true), mats.skin, jc);
    joints.f.push([ja, jb, jc]);
  });
  // the thumb lies beside the first finger, its nail up and outwards; it bends across the palm
  const z = V(...THUMB.way).normalize(), y = V(...THUMB.nail); y.addScaledVector(z, -y.dot(z)).normalize();
  const x = V().crossVectors(y, z);
  const rest = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  const ta = joint('ta', flip, THUMB.at), tb = joint('tb', ta, [0, 0, THUMB.len[0]]), tc = joint('tc', tb, [0, 0, THUMB.len[1]]);
  part('ta_skin', bone(THUMB.len[0], THUMB.r[0], THUMB.r[1]), mats.skin, ta);
  part('tb_skin', bone(THUMB.len[1], THUMB.r[1], THUMB.r[2]), mats.skin, tb);
  part('tc_skin', bone(THUMB.len[2], THUMB.r[2], THUMB.r[3], true), mats.skin, tc);
  joints.t = [ta, tb, tc];
  root.userData = { side, joints, arm: armG, flip, thumbRest: rest };
  poseHand(root, POSES.rest);
  return root;
}

// A pose: for each finger [knuckle, middle joint, tip joint, lean to the thumb's side], then the thumb
// [bend at its root, swing away from the first finger, turn about its own length, middle joint, tip joint]. Degrees.
export const POSES = {
  open: { f: [[4, 6, 4, 6], [3, 6, 4, 0], [5, 7, 5, -5], [8, 10, 6, -10]], t: [-6, 18, 0, 6, 8] },
  rest: { f: [[18, 26, 14, 3], [22, 30, 16, 0], [26, 34, 18, -3], [30, 36, 20, -7]], t: [8, 8, 0, 14, 18] },
  fist: { f: [[80, 100, 60, 0], [84, 102, 62, 0], [86, 102, 62, 0], [86, 100, 60, 0]], t: [30, -6, 20, 30, 50] },
};

export function mixPose(a, b, w) {
  const m = (p, q) => p.map((v, i) => v + (q[i] - v) * w);
  return { f: a.f.map((fa, i) => m(fa, b.f[i])), t: m(a.t, b.t) };
}

const E = new THREE.Euler(), Q = new THREE.Quaternion();
export function poseHand(hand, pose) {
  const { joints, thumbRest } = hand.userData;
  pose.f.forEach(([a, b, c, lean = 0], i) => {
    joints.f[i][0].rotation.set(a * DEG, (FINGERS[i].splay + lean) * DEG, 0, 'YXZ');
    joints.f[i][1].rotation.set(b * DEG, 0, 0);
    joints.f[i][2].rotation.set(c * DEG, 0, 0);
  });
  const [bend, swing, turn, mid, tip] = pose.t;
  joints.t[0].quaternion.copy(thumbRest).multiply(Q.setFromEuler(E.set(bend * DEG, swing * DEG, turn * DEG, 'YXZ')));
  joints.t[1].rotation.set(mid * DEG, 0, 0);
  joints.t[2].rotation.set(tip * DEG, 0, 0);
  return hand;
}

/** Points the forearm at where the elbow is (a place in the world). The hand's own matrices must be up to date. */
export function aimArm(hand, elbow) {
  const { arm, flip } = hand.userData;
  flip.updateWorldMatrix(true, false);
  const d = flip.worldToLocal(elbow.clone()).normalize();
  arm.quaternion.setFromUnitVectors(V(0, 0, -1), d);
  return hand;
}

/** A hand alone, for stage/model.html: ?lib=hands&fn=handAlone&mode=hand&pose=open */
export function handAlone(q = {}) {
  const g = new THREE.Group();
  const h = buildHand(q.side ?? 'R');
  poseHand(h, POSES[q.pose] ?? POSES.rest);
  h.position.set(0, 0, -0.06);
  g.add(h);
  return g;
}
