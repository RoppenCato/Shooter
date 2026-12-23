// A hand with fingers that bend: one skin over its bones, painted, with the shirt cuff and the coat sleeve. One hand is
// made (the right; stage/hand.html sculpts it into stage/assets/hand.json and hand.png); the left is the same hand
// seen in a mirror.
//
//   import { buildHand, poseHand, POSES, mixPose } from './hands.js';
//   const hand = buildHand('R');                 // a THREE.Group, metres; its origin is the wrist
//   poseHand(hand, POSES.fist);                  // every joint from one list of numbers
//   poseHand(hand, mixPose(POSES.rest, POSES.fist, 0.5));
//   aimArm(hand, elbow);                         // the forearm points at a place in the world (where the elbow is)
//
// Hand space, in millimetres while it is drawn: the wrist at 0, the fingers towards +z, the back of the hand up (+y),
// the thumb towards +x. A finger bends towards the palm with a positive angle. Parts are found by name:
// R_hand, R_palm, R_arm, R_f0a R_f0b R_f0c (first finger: knuckle, middle, tip) to R_f3c, R_ta R_tb R_tc (thumb).
// Virgil, AD, 2026-12-22; one skin in place of a part for each bone, 2026-12-23.
import * as THREE from 'three';
import { BIND, BONES, makeJoints, poseJoints } from './handbones.js';
import { stepPaint } from './steppaint.js';

const MM = 0.001, TAU = Math.PI * 2;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

const DATA = await (await fetch('/stage/assets/hand.json')).json();
const PICTURE = await new THREE.TextureLoader().loadAsync('/stage/assets/hand.png');
PICTURE.colorSpace = THREE.SRGBColorSpace; PICTURE.anisotropy = 8; PICTURE.name = 'hand';

/** The skin's points for one hand. The left is mirrored by its parent, so nothing is turned here. */
function skinGeometry() {
  const g = new THREE.BufferGeometry(), n = DATA.pos.length / 3;
  g.setAttribute('position', new THREE.Float32BufferAttribute(DATA.pos.map((v) => v * MM), 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(DATA.nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(DATA.uv, 2));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(DATA.si, 4));
  g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(DATA.sw, 4));
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3));
  g.setIndex(DATA.idx);
  return g;
}

/** Rings along z joined into one skin. A station: [z, rx, ry, cx, cy]. fold(angle, z) moves the cloth in or out, mm. */
function cloth(st, sides, power, fold = () => 0) {
  const pos = [], idx = [], k = 2 / power;
  for (const [z, rx, ry, cx = 0, cy = 0] of st) for (let j = 0; j < sides; j++) {
    const a = (j / sides) * TAU, c = Math.cos(a), s = Math.sin(a), f = fold(a, z);
    pos.push(cx + Math.sign(c) * Math.abs(c) ** k * (rx + f), cy + Math.sign(s) * Math.abs(s) ** k * (ry + f), z);
  }
  for (let i = 0; i < st.length - 1; i++) for (let j = 0; j < sides; j++) { const a = i * sides + j, b = i * sides + ((j + 1) % sides); idx.push(a, b, a + sides, b, b + sides, a + sides); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.scale(MM, MM, MM); g.computeVertexNormals();
  return g;
}

/** The shirt cuff, its button, and the coat sleeve, from the wrist back along -z. */
function arm() {
  const wrinkle = (a, z) => (z < -92 ? 1.9 * Math.sin(z * 0.115 + 2.1 * Math.sin(a + 0.6)) + 1.1 * Math.sin(a * 3 + z * 0.05) : 0);
  const button = new THREE.CylinderGeometry(4.2, 4.6, 2.2, 10).translate(0, 0, 0).rotateZ(Math.PI / 2).translate(32.6, -5, -43).scale(MM, MM, MM);
  return {
    cuff: cloth([[-74, 34, 28], [-54, 33.2, 26.8], [-38, 32.4, 25.6], [-31, 32.0, 25.0], [-29.4, 30.6, 23.6], [-33, 28.6, 21.6]], 18, 2.3, (a, z) => 0.7 * Math.sin(a * 2 + 0.5) + (z > -40 ? 0.6 * Math.sin(a * 3) : 0)),
    button,
    sleeve: cloth([[-460, 64, 58], [-330, 58, 52], [-250, 54, 48, 0, 1], [-205, 52.5, 46.5], [-170, 50, 44.5, 0, -1], [-140, 49, 43], [-116, 46.5, 41], [-96, 45.5, 40], [-78, 44, 38.5], [-62, 43.5, 37.8], [-57, 43, 37.2], [-55.6, 40.5, 34.8], [-60, 36, 30.5]], 16, 2.3, wrinkle),
  };
}

// The light on skin and cloth: the shade a plum brown, the half light warm, then the full sun.
export const LIGHT = {
  skin: { steps: [['#524a66', -1], ['#685870', -0.4], ['#b09a9a', 0.05], ['#f4edea', 0.46]] },
  cuff: { steps: [['#3b4458', -1], ['#4c566b', -0.3], ['#8f93a0', 0.05], ['#ffffff', 0.36]] },
  sleeve: { steps: [['#3a3442', -1], ['#4c434c', -0.3], ['#93857f', 0.08], ['#ffffff', 0.45]] },
};
export const CLOTH = { cuff: '#d8cfb4', sleeve: '#6a5540' };

export function handMaterials(o = {}) {
  return {
    skin: stepPaint({ name: 'skin', color: o.skin ?? '#ffffff', map: PICTURE, vertexColors: true, ...LIGHT.skin }),
    cuff: stepPaint({ name: 'cuff', color: o.cuff ?? CLOTH.cuff, ...LIGHT.cuff }),
    sleeve: stepPaint({ name: 'sleeve', color: o.sleeve ?? CLOTH.sleeve, ...LIGHT.sleeve }),
  };
}

/**
 * The hand. side 'R' or 'L'. Returns a group whose origin is the wrist; userData.joints holds the joints and
 * userData.arm the forearm, for poseHand and aimArm.
 */
export function buildHand(side = 'R', mats = handMaterials()) {
  const root = new THREE.Group(); root.name = `${side}_hand`;
  const flip = new THREE.Group(); flip.name = `${side}_flip`;
  root.add(flip);
  const joints = makeJoints(flip, side), armG = new THREE.Group(); armG.name = `${side}_arm`; flip.add(armG);
  const byName = { palm: flip, arm: armG }; joints.f.forEach((c, i) => c.forEach((j, k) => { byName[`f${i}${'abc'[k]}`] = j; })); joints.t.forEach((j, k) => { byName[`t${'abc'[k]}`] = j; });
  // the skin is fastened to the bones in the pose it was sculpted in
  poseJoints(joints, BIND); root.updateMatrixWorld(true);
  const bones = BONES.map((n) => byName[n]), skeleton = new THREE.Skeleton(bones);
  const skin = new THREE.SkinnedMesh(skinGeometry(), mats.skin); skin.name = `${side}_skin`; skin.frustumCulled = false;
  flip.add(skin); skin.bind(skeleton, new THREE.Matrix4());
  if (side === 'L') flip.scale.x = -1;

  const a = arm();
  for (const [name, mat] of [['cuff', mats.cuff], ['button', mats.sleeve], ['sleeve', mats.sleeve]]) { const m = new THREE.Mesh(a[name], mat); m.name = `${side}_${name}`; armG.add(m); }
  root.userData = { side, joints, arm: armG, flip, skin };
  poseHand(root, POSES.rest);
  return root;
}

// A pose: for each finger [knuckle, middle joint, tip joint, lean to the thumb's side, turn], then the thumb
// [bend at its root, swing away from the first finger, turn about its own length, middle joint, tip joint]. Degrees.
export const POSES = {
  open: { f: [[4, 6, 4, 6], [3, 6, 4, 0], [5, 7, 5, -5], [8, 10, 6, -10]], t: [-6, 18, 0, 6, 8] },
  rest: { f: [[18, 26, 14, 3], [22, 30, 16, 0], [26, 34, 18, -3], [30, 36, 20, -7]], t: [8, 8, 0, 14, 18] },
  bind: BIND,
  fist: { f: [[80, 100, 60, 0], [84, 102, 62, 0], [86, 102, 62, 0], [86, 100, 60, 0]], t: [30, -6, 20, 30, 50] },
};

export function mixPose(a, b, w) {
  const m = (p, q) => Array.from({ length: Math.max(p.length, q.length) }, (_, i) => (p[i] ?? 0) + ((q[i] ?? 0) - (p[i] ?? 0)) * w);
  return { f: a.f.map((fa, i) => m(fa, b.f[i])), t: m(a.t, b.t) };
}
export function poseHand(hand, pose) { poseJoints(Object.assign(hand.userData.joints), pose); return hand; }

/** Points the forearm at where the elbow is (a place in the world). The hand's own matrices must be up to date. */
export function aimArm(hand, elbow) {
  const { arm: a, flip } = hand.userData;
  flip.updateWorldMatrix(true, false);
  const d = flip.worldToLocal(elbow.clone()).normalize();
  a.quaternion.setFromUnitVectors(V(0, 0, -1), d);
  return hand;
}

/** A hand alone, for stage/model.html: ?lib=hands&fn=handAlone&mode=hand&pose=open */
export function handAlone(q = {}) {
  const g = new THREE.Group(), h = buildHand(q.side ?? 'R');
  poseHand(h, POSES[q.pose] ?? POSES.rest);
  h.position.set(0, 0, -0.06);
  g.add(h);
  return g;
}
