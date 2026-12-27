// The six-shooter in the hands: the revolver of gun.js with its loading gate, its ejector rod and its rounds, a right
// hand that grips it and works it, a left hand that fans the hammer and loads. Every clip is a function of time that
// sets every part, so the stage can show any moment of it and the same numbers are written into the .glb.
//
//   import { buildSixgun, CLIPS, poseClip, grab, put, blend } from './sixgun.js';
//   const root = buildSixgun();                 // metres, y up, the muzzle towards +z, the origin at the grip
//   poseClip(root, 'fire', 0.12);               // the pose of that clip 0.12 s in
//   const a = grab(root);  ...  put(root, blend(a, b, 0.5));   // one pose faded into another, as the game's mixer does
//
// Nothing here is posed by eye where it touches: stage/grip.html closes the hand on the grip and finds the thumb's
// places on the hammer, stage/pinch.html finds how a cartridge is held. Their numbers are GRIP, THUMB and PINCH.
//
// The clips and what they take in the game (Wade, GD's beats): idle (loops), fire 0.40, alt 0.13 (fanned), dry 0.40,
// draw 0.30, reloadStart 0.45 (it goes on to 0.64, into the wait before the first round), reloadRound 0.30 (one round,
// repeats), reloadRoundB (the same, leaning the other way), reloadLast (the last round, then the cylinder
// spun round), reloadLastQuick (the last round alone), reloadEnd 0.28.
// Virgil, AD, 2026-12-22; made anew 2026-12-23 after a review by an outside art designer that Robin asked for.
import * as THREE from 'three';
import { buildGun as buildBare, GUN_PARTS } from './gun.js';
import { buildHand, poseHand, mixPose, aimArm, handMaterials } from './hands.js';
import { elbowFor, shoulderOf } from './armbend.js';
import { swatchUV, pictureUV } from './gunpicture.js';
import { cartridge, ROUND } from './cartridge.js';

const MM = 0.001, DEG = Math.PI / 180, TAU = Math.PI * 2;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const HOLD = [0, 75, 88]; // gun space (mm: x to the shooter's left, y up, z forward, the bore along z) to the model's own
const model = (p) => V((p[0] + HOLD[0]) * MM, (p[1] + HOLD[1]) * MM, (p[2] + HOLD[2]) * MM);
const CYL_Y = -13.5;

// Where the game holds it: in front of the eye, metres and radians, in the gun's own camera of 54 degrees.
export const REST = { at: [0.125, -0.152, -0.385], turn: [0.055, 0.17, 0.02] };

// The right hand on the grip. k: where the middle of the row of knuckles sits, in gun space. yaw: how far the hand
// lies across the back of the grip. rake: how far the row of knuckles leans back, as the front of the grip does.
export const GRIP = { k: [-31.7, -77, -76], yaw: -14, rake: 17, roll: 0, f: [[24.5, 81.3, 41.5, -0.4], [71, 89, 47, 0], [71, 89, 47, 1], [28, 61, 62, 5]] };
// The right thumb's places, in the order it goes through them: along the frame; lifted over the hammer; its pad on the
// spur; the hammer half back; full back; slipping off to the side; along the frame again.
const THUMB = [[33.7, 3.1, -124.2, 20.8, 7.2], [-17.7, 51.9, -68.5, 18, 28], [-16.9, 43, -63.7, 26, 46], [-13.4, 37, -54, 31.5, 49.5], [-9.3, 30.8, -43.4, 36, 52], [6, 27, -72, 32, 34], [33.7, 3.1, -124.2, 20.8, 7.2]];
// To be cocked the gun rolls up in the palm and settles into it, degrees and mm: that brings the hammer to the thumb.
const REACH = { slip: 13, drop: 9 };

// A cartridge between the left thumb and first finger, in the right hand's space (the left is its mirror), mm: where
// its head is, which way it points; the thumb holding it, and the thumb after it has pushed the round `far` further.
const CURL = [[66, 78, 40, 1], [76, 88, 48, 2], [80, 90, 50, 5]];
const PINCH = { head: [29.3, -60.3, 101.3], way: [0.937, -0.073, 0.341], far: 21, f: [46.1, 55.1, 13.5, 8.9], hold: [30.4, -2.8, -75.1, 6.3, -16], push: [25.9, -6, -155.1, 1, -28.2] };
const LEFT = {
  hold: { f: [PINCH.f, ...CURL], t: PINCH.hold },
  push: { f: [PINCH.f, ...CURL], t: PINCH.push },
  open: { f: [[34, 48, 12, 9], ...CURL], t: [16, 10, -75, 4, -8] }, // the fingers part to take the next round
  shut: { f: [[34, 48, 12, 9], ...CURL], t: PINCH.push }, // the thumb that presses the gate shut
  blade: { f: [[14, 22, 12, -4], [16, 24, 13, -1], [18, 27, 14, 3], [22, 31, 16, 8]], t: [10, 14, -20, 10, 12] }, // the fanning hand: fingers together, a little curled, the thumb held clear
};
const SPARES = [[-17, -24, 60, 8], [-13, -26, 73.5, -4], [-22, -36.5, 66, 3]]; // rounds waiting in the palm under the curled fingers, their noses out towards the thumb: x, y, z of the head, and their lean

/** Where the right hand's wrist is, and how the hand is turned, for a grip. */
function gripFrame(g) {
  const r = g.rake * DEG;
  const x = V(0, Math.cos(r), Math.sin(r)), z = V(0, -Math.sin(r), Math.cos(r)), y = V(-1, 0, 0); // thumb up, fingers forward, the back of the hand to the right
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  q.premultiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), g.yaw * DEG));
  q.multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), g.roll * DEG));
  return { q, wrist: V(...g.k).sub(V(-1, 0, 98).applyQuaternion(q)) };
}

// ------------------------------------------------------------------------------------------ the new parts of the gun

// The round back of the frame behind the cylinder (the recoil shield): how far back it stands at each distance from
// the cylinder's axis. The gate is a piece of it on the right; behind the gate is the channel a round goes in by.
const DOME = [[0, -56.5], [8.0, -56.5], [12.5, -55.2], [16.5, -52.6], [19.3, -49.4], [20.6, -46.0]];
function domeZ(r) {
  for (let i = 1; i < DOME.length; i++) if (r <= DOME[i][0]) { const [r0, z0] = DOME[i - 1], [r1, z1] = DOME[i]; return z0 + ((z1 - z0) * (r - r0)) / (r1 - r0); }
  return -46.0;
}
const CHANNEL = [-13.5, CYL_Y], CHANNEL_R = 6.5; // three o'clock from behind: the cylinder stands half a step round while it is loaded
const GATE_PIVOT = [-15.0, -29.5, 0], GATE_OPEN = 1.3, ROD_TRAVEL = 0.034;

/** A small shape on the gun's picture. uv: one spot for all of it, or fn(x, y, z in gun space) for each point. */
function geo(pos, idx, uv, off = [0, 0, 0]) {
  const g = new THREE.BufferGeometry(), n = pos.length / 3, at = [];
  for (let i = 0; i < n; i++) at.push(...(typeof uv === 'function' ? uv(pos[i * 3] + off[0], pos[i * 3 + 1] + off[1], pos[i * 3 + 2] + off[2]) : uv));
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(at), 2));
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3));
  g.setIndex(idx);
  g.scale(MM, MM, MM);
  g.computeVertexNormals();
  return g;
}

/** The loading gate: a plate that lies on the right of the shield and swings out and down on its pin. */
function gatePlate() {
  const PH = [46, 57, 68, 79, 90, 101, 112, 123, 134].map((d) => d * DEG), RR = [9.5, 11, 12.5, 16.5, 19.3, 20.9, 21.8];
  const nI = PH.length, nJ = RR.length, pos = [], idx = [];
  const at = (i, j, inner) => {
    const rim = j === nJ - 1, r = RR[j] - (inner && rim ? 1.0 : 0), z = rim ? (inner ? -43.6 : -45.6) : domeZ(Math.min(RR[j], 20.6)) - 1.0 + (inner ? 2.3 : -0.9);
    return [-r * Math.sin(PH[i]) - GATE_PIVOT[0], CYL_Y + r * Math.cos(PH[i]) - GATE_PIVOT[1], z];
  };
  const id = (i, j, inner) => (inner ? nI * nJ : 0) + i * nJ + j;
  for (const inner of [0, 1]) for (let i = 0; i < nI; i++) for (let j = 0; j < nJ; j++) pos.push(...at(i, j, inner));
  for (let i = 0; i < nI - 1; i++) for (let j = 0; j < nJ - 1; j++) {
    const a = id(i, j, 0), b = id(i + 1, j, 0), c = id(i, j + 1, 0), d = id(i + 1, j + 1, 0);
    idx.push(a, b, c, b, d, c);
    const a2 = id(i, j, 1), b2 = id(i + 1, j, 1), c2 = id(i, j + 1, 1), d2 = id(i + 1, j + 1, 1);
    idx.push(a2, c2, b2, b2, c2, d2);
  }
  // the edge all round: each piece turned to face away from the middle of the plate
  const mid = V(); for (let k = 0; k < pos.length; k += 3) mid.add(V(pos[k], pos[k + 1], pos[k + 2])); mid.multiplyScalar(3 / pos.length);
  const P = (k) => V(pos[k * 3], pos[k * 3 + 1], pos[k * 3 + 2]);
  const wall = (u, v) => {
    for (const [a, b, c] of [[u[0], v[0], u[1]], [v[0], v[1], u[1]]]) {
      const n = P(b).sub(P(a)).cross(P(c).sub(P(a))), out = P(a).add(P(b)).add(P(c)).multiplyScalar(1 / 3).sub(mid);
      if (n.dot(out) >= 0) idx.push(a, b, c); else idx.push(a, c, b);
    }
  };
  for (let i = 0; i < nI - 1; i++) { wall([id(i, 0, 0), id(i, 0, 1)], [id(i + 1, 0, 0), id(i + 1, 0, 1)]); wall([id(i, nJ - 1, 0), id(i, nJ - 1, 1)], [id(i + 1, nJ - 1, 0), id(i + 1, nJ - 1, 1)]); }
  for (let j = 0; j < nJ - 1; j++) { wall([id(0, j, 0), id(0, j, 1)], [id(0, j + 1, 0), id(0, j + 1, 1)]); wall([id(nI - 1, j, 0), id(nI - 1, j, 1)], [id(nI - 1, j + 1, 0), id(nI - 1, j + 1, 1)]); }
  return geo(pos, idx, (x, y, z) => pictureUV('frame', z - 6, y + 14), GATE_PIVOT); // another stretch of the frame's colours, so the gate reads as a part
}

/** A round patch lying on the shield round a point: the dark channel, or the head of a round seated in it. */
function patch(c, rad, lift, uv, rings = [0.5, 1], segs = 14) {
  const pos = [], idx = [];
  const put = (x, y) => pos.push(x - c[0], y - c[1], domeZ(Math.hypot(x, y - CYL_Y)) - lift);
  put(c[0], c[1]);
  for (const f of rings) for (let k = 0; k < segs; k++) { const a = (k / segs) * TAU; put(c[0] + rad * f * Math.cos(a), c[1] + rad * f * Math.sin(a)); }
  for (let k = 0; k < segs; k++) idx.push(0, 1 + ((k + 1) % segs), 1 + k);
  for (let r = 0; r < rings.length - 1; r++) for (let k = 0; k < segs; k++) {
    const a = 1 + r * segs + k, b = 1 + r * segs + ((k + 1) % segs);
    idx.push(a, b, a + segs, b, b + segs, a + segs);
  }
  return geo(pos, idx, uv);
}

// ---------------------------------------------------------------------------------------------------------- the rig

const SLIP = model([0, -52, -90]); // the gun turns in the palm about here, high on the back of the grip
const CASES = 6;

export function buildSixgun(o = {}) {
  const root = new THREE.Group(); root.name = 'six-shooter';
  const group = (parent, name) => { const g = new THREE.Group(); g.name = name; parent.add(g); return g; };
  const aim = group(root, 'aim'); // the gun and the right hand move as one, about the wrist
  const slip = group(aim, 'slip'); // the gun alone, in the palm
  const gun = buildBare({ ...o, hand: '0', loose: 1 }); gun.name = 'gun'; slip.add(gun);
  const rev = gun.getObjectByName('revolver');
  const steel = rev.getObjectByName('steel').material, brass = rev.getObjectByName('brass').material;
  const add = (parent, name, at) => { const g = group(parent, name); g.position.set(at[0] * MM, at[1] * MM, at[2] * MM); return g; };
  const part = (parent, name, g, mat) => { const m = new THREE.Mesh(g, mat); m.name = name; parent.add(m); return m; };

  const gate = add(rev, 'gate', GATE_PIVOT);
  part(gate, 'gate-steel', gatePlate(), steel);
  const lip = new THREE.BoxGeometry(3.6, 7, 4.2).translate(-23.4 - GATE_PIVOT[0], CYL_Y - GATE_PIVOT[1], -45.8).scale(MM, MM, MM), u = swatchUV('gate'), n = lip.attributes.position.count;
  for (let i = 0; i < n; i++) lip.attributes.uv.setXY(i, ...u);
  lip.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3));
  part(gate, 'gate-lip', lip, steel);
  part(add(rev, 'channel', [CHANNEL[0], CHANNEL[1], 0]), 'channel-rim', patch(CHANNEL, CHANNEL_R + 1.1, 0.75, swatchUV('leadDark'), [0.6, 1], 20), steel);
  part(rev.getObjectByName('channel'), 'channel-dark', patch(CHANNEL, CHANNEL_R, 1.0, swatchUV('dark'), [0.6, 1], 20), steel);
  const seatedArm = add(rev, 'seated-arm', [0, CYL_Y, 0]); // turns with the cylinder, so a seated round slides away with it
  const seated = add(seatedArm, 'seated', [CHANNEL[0], CHANNEL[1] - CYL_Y, 0]);
  part(seated, 'seated-brass', patch(CHANNEL, 6.2, 1.25, swatchUV('rim'), [0.34, 1]), brass);
  part(seated, 'seated-cap', patch(CHANNEL, 2.2, 1.5, swatchUV('primer')), brass);
  seated.scale.setScalar(0.001);
  const marks = { muzzle: add(rev, 'muzzle', [0, 0, 166]), gap: add(rev, 'gap', [0, 0, 2]), mouth: add(rev, 'gate-mouth', [CHANNEL[0], CHANNEL[1], domeZ(13.5) - 0.7]) };

  const grip = { ...GRIP }, f = gripFrame(grip), pivot = model(f.wrist.toArray());
  aim.position.copy(pivot); slip.position.copy(SLIP).sub(pivot); gun.position.copy(SLIP).negate();
  const mats = handMaterials({ skin: o.skin, sleeve: o.sleeve, cuff: o.cuff });
  const R = buildHand('R', mats); R.quaternion.copy(f.q); aim.add(R);
  const L = buildHand('L', mats); root.add(L);

  // the round in the left hand and the ones waiting in its palm ride with the hand; the empties fly on their own
  const flip = L.userData.flip;
  const round = group(flip, 'round'); { const m = cartridge(false, 14, brass); m.name = 'round-brass'; round.add(m); }
  const spares = group(flip, 'spares');
  SPARES.forEach(([x, y, z, lean], i) => { const m = cartridge(false, 9, brass); m.name = `spare${i}`; m.position.set(x * MM, y * MM, z * MM); m.rotation.set(0.05, (84 + lean) * DEG, 0, 'YXZ'); spares.add(m); });
  const cases = Array.from({ length: CASES }, (_, i) => { const g = group(root, `case${i}`), m = cartridge(true, 9, brass); m.name = `case${i}-brass`; g.add(m); g.scale.setScalar(0.001); return g; });

  const rig = {
    root, aim, slip, gun, rev, R, L, grip, pivot, marks, gate, seatedArm, seated, round, spares, cases, slipAt: slip.position.clone(),
    hammer: rev.getObjectByName('hammer'), cylinder: rev.getObjectByName('cylinder'), trigger: rev.getObjectByName('trigger'), rod: rev.getObjectByName('rod'),
    elbowR: V(-0.13, -0.24, -0.34),
  };
  // every part a clip moves, by name: what grab, put and the .glb's clips work on
  const hands = [R, L].flatMap((h) => [h.userData.arm, ...h.userData.joints.f.flat(), ...h.userData.joints.t]);
  rig.nodes = [aim, slip, rig.hammer, rig.cylinder, rig.trigger, rig.rod, gate, seatedArm, seated, L, ...hands, round, spares, ...cases];
  root.userData.rig = rig; root.userData.rest = REST;
  poseClip(root, o.clip ?? 'idle', Number(o.t ?? 0));
  return root;
}
export { buildSixgun as buildGun }; // so stage/lib/still.js takes it with gunlib=sixgun

// ------------------------------------------------------------------------------------------------ the tools of time

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
// How a value arrives at a key. out: fast, then eased in (the default: into a pose). snap: faster still. in2: slowly,
// then all at once (a thing drawn back until it clicks). back: a little past, then home.
const EASE = {
  lin: (u) => u, smooth: (u) => u * u * (3 - 2 * u), out: (u) => 1 - (1 - u) ** 3, snap: (u) => 1 - (1 - u) ** 5, in2: (u) => u * u, in3: (u) => u * u * u,
  back: (u) => { const t = u - 1, s = 2.0; return 1 + t * t * ((s + 1) * t + s); },
};
const mix = (a, b, w) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * w) : a + (b - a) * w);
/** The value of a list of keys [time, value, how it arrives] at a time. */
function K(t, keys) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const [t0, v0] = keys[i - 1], [t1, v1, e = 'out'] = keys[i]; return mix(v0, v1, EASE[e]((t - t0) / (t1 - t0))); }
  return keys[keys.length - 1][1];
}
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** A small shake that dies away: starts at t0, `hz` swings a second. */
const ring = (t, t0, hz, dies) => (t < t0 ? 0 : Math.sin((t - t0) * hz * TAU) * Math.exp(-(t - t0) * dies));

// The gun's own way of standing, in the shooter's words: left, up, forward in metres from the hold; yaw to the left,
// pitch with the muzzle up, roll with the top of the gun to the left, in degrees.
const EYE = V(REST.at[0], -REST.at[1], REST.at[2]); // where the player's eye is, from the gun
export const LOAD = { gp: [-0.006, -0.030, 0.0], yaw: 2.5, pitch: 38, roll: 76 }; // the loading pose: the muzzle up, its right side turned flat to the eye, clear of the man in the middle of the picture
export const FAN = { gp: [0.040, -0.062, 0.035], yaw: 4, pitch: 9, roll: 20 }; // the fanning pose: lower, canted under the left hand
const AWAY = { p: [0.17, -0.205, -0.03], yaw: -62, pitch: -12, roll: 66 }; // the left hand when it has nothing to do: just under the picture, so it is there at once
export const AT_GATE = { spin: 0 }; // the left hand at the gate shows the eye its palm, the thumb and the round; turned this much further about the round

function base() {
  return {
    gp: [0, 0, 0], yaw: 0, pitch: 0, roll: 0, slip: 0, drop: 0, hammer: 1, cyl: 0, trigger: 0, gate: 0, rod: 0, thumb: 0, squeeze: 0, loose: 0, ripple: [0, 0, 0, 0],
    seat: 0, seatTurn: 0, round: null, spares: 0, cases: null, elbR: [0, 0, 0], left: [[0, { kind: 'away' }]],
  };
}
const toLoad = (s, w) => { s.gp = mix([0, 0, 0], LOAD.gp, w); s.yaw = LOAD.yaw * w; s.pitch = LOAD.pitch * w; s.roll = LOAD.roll * w; };

/** The gun rolled up in the palm to meet the thumb, w of the way; the wrist gives, so the barrel stays near its line. */
function reach(s, w) { s.slip += REACH.slip * w; s.drop += REACH.drop * w; s.pitch -= 9 * w; s.roll += 3 * w; s.loose = Math.max(s.loose, 0.5 * w); }

/** The right thumb draws the hammer: off the frame at `from`, over the top, its pad on the spur at `on`, back to the click at `click`, then off to the side. */
function thumbCocks(s, t, from, on, click, h0 = 0, off = 0.075) {
  reach(s, K(t, [[from, 0], [on, 1, 'smooth'], [click, 1], [click + off + 0.01, 0, 'smooth']]));
  const h = K(t, [[on, h0], [click, 1, 'in2']]);
  s.hammer = h; s.cyl += K(t, [[on + 0.01, 0], [click, 1 - h0, 'in2']]);
  if (t < on) s.thumb = K(t, [[from, 0], [from + (on - from) * 0.62, 1, 'out'], [on, 2 + 2 * h0, 'in2']]);
  else if (t < click + 0.012) s.thumb = 2 + 2 * h;
  else s.thumb = K(t, [[click + 0.012, 4], [click + 0.012 + off * 0.45, 5, 'smooth'], [click + 0.012 + off, 6, 'out']]);
}

const SEATED_GO = (ROUND + 4 - PINCH.far) * MM; // how far the hand goes in: the thumb does the rest
const roundClip = (lean) => ({ len: 0.3, fn(s, t) {
  toLoad(s, 1);
  s.hammer = 0.5; s.gate = 1; s.spares = 1;
  const seat = 0.108, hit = K(t, [[0.04, 0], [seat, 1, 'in3'], [0.13, 0.9], [0.24, 0, 'smooth']]), click = K(t, [[0.135, 0], [0.158, 1, 'snap'], [0.27, 0, 'smooth']]);
  // the hand draws back a hair, drives the round in, the thumb follows it home and stays on the rim two frames
  s.left = [[0, { kind: 'gate', go: K(t, [[0, 0], [0.035, -0.005, 'smooth'], [0.088, SEATED_GO, 'in2'], [0.142, SEATED_GO], [0.2, -0.010, 'smooth'], [0.29, 0, 'smooth']]), lift: K(t, [[0.142, 0], [0.2, 0.010, 'smooth'], [0.285, 0, 'smooth']]), aside: K(t, [[0.142, 0], [0.2, 0.020, 'smooth'], [0.285, 0, 'smooth']]),
    pose: t < 0.142 ? mixPose(LEFT.hold, LEFT.push, K(t, [[0.045, 0], [0.085, 0.55, 'smooth'], [seat, 1, 'in2']])) : t < 0.2 ? mixPose(LEFT.push, LEFT.open, K(t, [[0.142, 0], [0.2, 1, 'smooth']])) : mixPose(LEFT.open, LEFT.hold, K(t, [[0.2, 0], [0.265, 1, 'out']])) }]];
  s.round = t < seat ? { at: K(t, [[0.05, 0], [seat, PINCH.far, 'in2']]) } : t < 0.155 ? null : { from: 1 - K(t, [[0.155, 0], [0.262, 1, 'smooth']]) }; // the next one rolls up out of the palm
  s.seat = t < seat ? 0 : K(t, [[0.15, 1], [0.215, 0, 'in2']]);
  s.seatTurn = K(t, [[0.135, 0], [0.215, 0.7, 'out']]);
  s.cyl = 0.5 + K(t, [[0.135, 0], [0.225, 1, 'back']]);
  s.gp = add3(s.gp, [-0.003 * hit, -0.0045 * hit, 0.008 * hit]);
  s.pitch -= 2.4 * hit; s.roll += 4 * click + lean * K(t, [[0.03, 0], [seat, 2.4, 'smooth'], [0.29, 0, 'smooth']]); s.yaw += lean * K(t, [[0.03, 0], [seat, 1.6, 'smooth'], [0.29, 0, 'smooth']]);
  s.elbR = [0, -0.012 * hit, 0.004 * hit];
} });

const lastClip = (spin) => ({ len: 0.3, fn(s, t) {
  toLoad(s, 1);
  s.hammer = 0.5; s.gate = 1; s.spares = 1; // the rounds left over go back to the belt with the hand
  const seat = 0.108, hit = K(t, [[0.03, 0], [seat, 1, 'in3'], [0.165, 0, 'smooth']]);
  s.left = [[0, { kind: 'gate', go: K(t, [[0, 0], [0.04, -0.009, 'smooth'], [0.088, SEATED_GO, 'in2'], [0.125, SEATED_GO]]), lift: 0, pose: mixPose(LEFT.hold, LEFT.push, K(t, [[0.045, 0], [0.085, 0.55, 'smooth'], [seat, 1, 'in2']])) }], [0.12, { kind: 'gate', go: SEATED_GO, lift: 0, pose: LEFT.push }, 'lin'],
    ...(spin ? [[0.168, { kind: 'spin', w: 0 }, 'smooth'], [0.2, { kind: 'spin', w: 1 }, 'in2'], [0.232, { kind: 'spin', w: 1.35 }, 'out'], [0.3, { kind: 'shut', w: 0 }, 'smooth']] : [[0.165, { kind: 'shut', w: 0 }, 'smooth']])];
  s.round = t < seat ? { at: K(t, [[0.05, 0], [seat, PINCH.far, 'in2']]) } : null;
  s.seat = t < seat ? 0 : 1; s.cyl = 0.5;
  if (spin) { // the thumb runs down the side of the cylinder and sends it once round, six clicks, before the gate is shut
    const spun = K(t, [[0.176, 0], [0.2, 1.5, 'in2'], [0.29, 6, 'out']]), send = K(t, [[0.176, 0], [0.2, 1, 'out'], [0.3, 0, 'smooth']]);
    if (t >= seat) s.seat = K(t, [[0.176, 1], [0.19, 0, 'lin'], [0.27, 0], [0.29, 1, 'lin']]);
    s.seatTurn = spun < 3 ? Math.min(0.7, spun) : Math.max(-0.7, spun - 6);
    s.cyl += spun; s.roll += 5 * send; s.yaw += 1.5 * send;
  }
  s.gp = add3(s.gp, [-0.006 * hit, -0.009 * hit, 0.014 * hit]); s.pitch -= 4.5 * hit; s.roll -= 3 * hit; s.elbR = [0, -0.02 * hit, 0.006 * hit];
} });

export const CLIPS = {
  // The hold: the hammer back, the gun breathing in a slow figure of eight; once a round the fingers take a fresh hold,
  // one after another. 2.4 s is four beats at 100 to the minute.
  idle: { len: 2.4, loop: true, fn(s, t) {
    const a = (t / 2.4) * TAU;
    s.gp = [0.0022 * Math.sin(a), 0.0024 * Math.sin(a * 2 + 0.5) + 0.0012 * Math.sin(a + 1), 0.001 * Math.sin(a + 0.4)];
    s.pitch = 0.75 * Math.sin(a + 1.3); s.roll = 1.3 * Math.sin(a + 0.4); s.yaw = 0.6 * Math.sin(a - 0.5);
    const lift = (t0) => K(t, [[t0, 0], [t0 + 0.11, 1, 'smooth'], [t0 + 0.24, 0, 'back']]);
    s.ripple = [0.5 * lift(1.52), lift(1.3), lift(1.2), lift(1.1)];
    s.elbR = [0.004 * Math.sin(a - 0.4), 0.006 * Math.sin(a * 2), 0];
  } },
  // A careful shot. The shot is the first frame: the gun level, the hammer down. The kick rolls the grip up through the
  // palm, which brings the hammer to the thumb; the gun's own fall then draws it back. Its click is 0.30 s after the shot.
  fire: { len: 0.4, fn(s, t) {
    s.trigger = s.squeeze = K(t, [[0, 1], [0.05, 1], [0.12, 0, 'smooth']]);
    s.slip = K(t, [[0, 0], [0.034, 9.5, 'snap'], [0.05, 9.5], [0.14, 0, 'smooth']]); // and stays rolled up: the reach takes over from the kick
    s.loose = K(t, [[0, 0], [0.034, 1, 'snap'], [0.13, 0.7, 'smooth'], [0.25, 0, 'smooth']]);
    s.pitch = K(t, [[0, 0], [0.05, 11, 'snap'], [0.085, 10.4], [0.2, -3.4, 'smooth'], [0.292, 3.2, 'smooth'], [0.3, 3.4], [0.326, -1.2, 'snap'], [0.4, 0, 'smooth']]);
    s.gp = [K(t, [[0, 0], [0.05, -0.004, 'snap'], [0.2, 0.002, 'smooth'], [0.4, 0, 'smooth']]), K(t, [[0, 0], [0.05, 0.012, 'snap'], [0.09, 0.012], [0.2, -0.006, 'smooth'], [0.29, 0.002, 'smooth'], [0.4, 0, 'smooth']]), K(t, [[0, 0], [0.045, -0.04, 'snap'], [0.2, 0.005, 'smooth'], [0.3, -0.003, 'smooth'], [0.4, 0, 'smooth']])];
    s.roll = K(t, [[0, 0], [0.05, -4.5, 'snap'], [0.17, 0, 'smooth'], [0.292, 5.5, 'smooth'], [0.3, 5.5], [0.4, 0, 'back']]);
    s.yaw = K(t, [[0, 0], [0.05, -2, 'snap'], [0.2, 0.4, 'smooth'], [0.292, -1, 'smooth'], [0.4, 0, 'smooth']]);
    s.elbR = [0, K(t, [[0.017, 0], [0.075, -0.03, 'out'], [0.24, 0.008, 'smooth'], [0.4, 0, 'smooth']]), K(t, [[0.017, 0], [0.075, -0.02, 'out'], [0.26, 0, 'smooth']])]; // the arm takes the kick a frame after the hand
    thumbCocks(s, t, 0.045, 0.14, 0.3);
  } },
  // The hammer falls on nothing. A small dip; three frames of nothing; then the gun is tipped up and turned to be
  // looked at, and the hammer drawn back while he looks.
  dry: { len: 0.4, fn(s, t) {
    s.trigger = s.squeeze = K(t, [[0, 1], [0.075, 1], [0.14, 0, 'smooth']]);
    const look = K(t, [[0.085, 0], [0.18, 1, 'back'], [0.29, 0.9], [0.4, 0, 'smooth']]);
    s.pitch = K(t, [[0, 0], [0.025, -2.8, 'snap'], [0.085, -2.2]]) * (1 - look) + 9 * look;
    s.yaw = -9 * look; s.roll = 15 * look; s.gp = [0.012 * look, K(t, [[0, 0], [0.025, -0.0035, 'snap'], [0.13, 0, 'smooth']]) + 0.004 * look, -0.012 * look];
    s.elbR = [0, 0.012 * look, 0];
    thumbCocks(s, t, 0.125, 0.2, 0.3);
    s.pitch += K(t, [[0.3, 0], [0.32, -1.6, 'snap'], [0.4, 0, 'smooth']]);
  } },
  // A fanned shot, from the hip: the trigger held, the heel of the left hand sweeps the hammer back and lets it slip.
  // It loops on itself: the hand strikes, follows through down past the grip, and comes round low on the left.
  alt: { len: 0.13, fn(s, t) {
    s.trigger = s.squeeze = 1;
    s.hammer = K(t, [[0.068, 0], [0.126, 1, 'smooth']]);
    s.cyl = K(t, [[0.068, 0], [0.126, 1, 'smooth']]);
    const k = K(t, [[0, 0], [0.03, 1, 'snap'], [0.1, 0.1, 'smooth'], [0.13, 0, 'lin']]);
    s.slip = 6 * k; s.loose = 0.5 * k;
    s.gp = add3(FAN.gp, [0, 0.008 * k, -0.022 * k]);
    s.pitch = FAN.pitch + 7 * k - K(t, [[0.068, 0], [0.1, 1.5, 'smooth'], [0.13, 0, 'smooth']]); s.yaw = FAN.yaw - 2 * k; s.roll = FAN.roll - 3 * k + K(t, [[0.068, 0], [0.1, 3, 'smooth'], [0.13, 0, 'smooth']]);
    s.elbR = [0, -0.018 * K(t, [[0.012, 0], [0.05, 1, 'out'], [0.13, 0, 'smooth']]), 0];
    s.left = [[0, { kind: 'fan', t }]];
  } },
  // Out of the holster at the right hip: the wrist leads and the muzzle hangs, then whips up past level and settles. The
  // hammer comes back on the way up, under the thumb: its click is at 0.20.
  draw: { len: 0.3, fn(s, t) {
    s.gp = K(t, [[0, [-0.044, -0.056, -0.046]], [0.045, [-0.030, -0.010, -0.038], 'out'], [0.11, [-0.006, 0.013, -0.012], 'smooth'], [0.17, [0.002, 0.004, 0.004], 'smooth'], [0.26, [0, 0, 0], 'smooth']]);
    s.pitch = K(t, [[0, -54], [0.04, -44, 'smooth'], [0.112, 6.5, 'smooth'], [0.18, -1.2, 'smooth'], [0.2, -0.8], [0.222, -2.4, 'snap'], [0.3, 0, 'smooth']]);
    s.roll = K(t, [[0, -34], [0.06, -26, 'smooth'], [0.14, 5, 'smooth'], [0.24, 0, 'smooth']]); s.yaw = K(t, [[0, -20], [0.06, -14, 'smooth'], [0.13, 2, 'smooth'], [0.22, 0, 'smooth']]);
    s.slip = K(t, [[0, -3], [0.06, -8, 'smooth'], [0.125, 5, 'smooth'], [0.2, 0, 'smooth']]);
    s.elbR = K(t, [[0, [-0.05, -0.05, -0.03]], [0.15, [0, 0.015, 0], 'smooth'], [0.28, [0, 0, 0], 'smooth']]);
    const h = K(t, [[0.03, 0], [0.2, 1, 'in2']]); s.hammer = h; s.cyl = h; reach(s, K(t, [[0, 1], [0.2, 1], [0.285, 0, 'smooth']]));
    s.thumb = t < 0.212 ? 2 + 2 * h : K(t, [[0.212, 4], [0.245, 5, 'smooth'], [0.29, 6, 'out']]);
  } },
  // The gun is wound up a hair the wrong way, then rolled over onto its loading side, the wrist first and the muzzle
  // after; the hammer let down to half, the gate snapped open (its click at 0.17 s), the rod knocks the empties out, the
  // cylinder runs round. The last case sticks: a flick of the wrist throws it. The left hand comes up with the first
  // round. The rules take 0.45 s; the clip runs on to 0.64, while the hand waits for the beat, and never stands still.
  reloadStart: { len: 0.64, fn(s, t) {
    toLoad(s, K(t, [[0.017, 0], [0.115, 1.07, 'smooth'], [0.16, 1, 'smooth']]));
    s.roll += K(t, [[0, 0], [0.02, -6, 'out'], [0.07, 0, 'smooth']]); s.pitch += K(t, [[0, 0], [0.02, -2.5, 'out'], [0.08, 0, 'smooth']]);
    s.slip = K(t, [[0, 0], [0.06, -8, 'smooth'], [0.14, 4, 'smooth'], [0.2, 0, 'smooth']]);
    s.hammer = K(t, [[0.045, 1], [0.1, 0.5, 'smooth']]);
    s.thumb = t < 0.045 ? K(t, [[0, 0], [0.022, 1, 'out'], [0.045, 4, 'smooth']]) : t < 0.1 ? 2 + 2 * s.hammer : K(t, [[0.1, 3], [0.14, 5, 'smooth'], [0.2, 6, 'out']]);
    s.cyl = K(t, [[0.03, 0], [0.1, 0.5, 'smooth'], [0.19, 0.5], [0.4, 5.5, 'out'], [0.53, 5.5], [0.565, 6.5, 'back']]);
    reach(s, K(t, [[0, 0], [0.045, 1, 'smooth'], [0.09, 1], [0.15, 0, 'smooth']]));
    s.gate = K(t, [[0.125, 0], [0.17, 1, 'in2'], [0.2, 0.86, 'out'], [0.24, 1, 'smooth']]);
    s.rod = K(t, [[0.185, 0], [0.225, 1, 'out'], [0.25, 0.7], [0.27, 1, 'out'], [0.34, 0, 'in2']]);
    const jolt = K(t, [[0.165, 0], [0.185, 1, 'snap'], [0.3, 0, 'smooth']]), flick = K(t, [[0.29, 0], [0.32, -0.5, 'smooth'], [0.345, 1, 'snap'], [0.44, 0, 'smooth']]);
    const sink = K(t, [[0.42, 0], [0.64, 1, 'smooth']]) * Math.sin(Math.PI * clamp((t - 0.42) / 0.22)); // it breathes while it waits, and is back where the round begins
    s.roll += 4 * jolt + 9 * flick; s.pitch += 5 * flick - 1.5 * sink; s.yaw -= 3 * flick;
    s.gp = add3(s.gp, [-0.006 * flick, -0.005 * jolt + 0.006 * flick - 0.0035 * sink, 0]);
    s.roll += 1.6 * ring(t, 0.54, 9, 26);
    s.elbR = [0, 0.02 * K(t, [[0.02, 0], [0.1, 1, 'out'], [0.24, 0, 'smooth']]) - 0.02 * flick, 0];
    s.cases = [0.198, 0.212, 0.232, 0.246, 0.268, 0.335].map((x) => t - x);
    s.left = [[0.27, { kind: 'away' }], [0.47, { kind: 'gate', go: -0.004, lift: 0.004, pose: LEFT.hold }, 'smooth', [0.03, -0.01, -0.02]], [0.64, { kind: 'gate', go: 0, lift: 0, pose: LEFT.hold }, 'smooth']];
    s.round = { at: 1.6 * Math.sin(Math.PI * clamp((t - 0.48) / 0.16)) }; s.spares = 1;
  } },
  // One round: driven in by the hand and sent home by the thumb (it seats 0.108 s in), the cylinder clicks one chamber
  // on, the next round rolls up from the palm into the fingers. It ends as it began, so it repeats; B leans the other way.
  reloadRound: roundClip(1),
  reloadRoundB: roundClip(-1),
  // The round that fills it, no other after it. Quick: pushed home, and by 0.165 s the thumb lies on the open gate, ready to
  // press it shut; for a reload that ends 0.30 s after the last seat. The other spins the cylinder first and needs 0.41 s.
  reloadLast: lastClip(true),
  reloadLastQuick: lastClip(false),
  // The gate is pressed shut by the thumb (its click 0.06 s in) and the left hand is gone, down and to the left, before the gun rolls
  // back over; the cylinder is left spinning; the thumb draws the hammer to full as it comes level (0.22 s).
  reloadEnd: { len: 0.28, fn(s, t) {
    toLoad(s, 1 - K(t, [[0.07, 0], [0.172, 1.07, 'smooth'], [0.215, 1, 'smooth']]));
    s.gate = K(t, [[0.012, 1], [0.06, 0, 'in2']]); s.spares = 1;
    const knock = K(t, [[0.05, 0], [0.066, 1, 'snap'], [0.13, 0, 'smooth']]);
    s.roll += 6 * knock; s.gp = add3(s.gp, [0.004 * knock, -0.004 * knock, 0]); s.pitch += K(t, [[0.1, 0], [0.15, -3, 'smooth'], [0.215, 1.5, 'smooth'], [0.222, 1.5], [0.242, -1.8, 'snap'], [0.28, 0, 'smooth']]);
    s.slip = K(t, [[0.075, 0], [0.13, -6, 'smooth'], [0.2, 2, 'smooth'], [0.26, 0, 'smooth']]);
    s.elbR = [0, 0.018 * K(t, [[0.075, 0], [0.14, 1, 'smooth'], [0.25, 0, 'smooth']]), 0];
    s.seat = K(t, [[0.02, 1], [0.05, 0, 'lin']]);
    thumbCocks(s, t, 0.07, 0.135, 0.22, 0.5, 0.05);
    s.cyl = K(t, [[0.06, 0.5], [0.2, 2.6, 'out'], [0.22, 3, 'in2']]);
    s.left = [[0, { kind: 'shut', w: 0 }], [0.058, { kind: 'shut', w: 1 }, 'in2'], [0.13, { kind: 'away' }, 'smooth', [0.03, -0.02, -0.02]]];
  } },
};

// ------------------------------------------------------------------------------------------- from a state to the rig

const Q = new THREE.Quaternion(), E = new THREE.Euler();
const turnQ = (yaw, pitch, roll) => new THREE.Quaternion().setFromEuler(E.set(-pitch * DEG, yaw * DEG, -roll * DEG, 'YXZ'));
const SPUR = V(0, 0.040, -0.014); // the top of the hammer's spur, from the hammer's own pivot
/** Where the left middle finger strikes the hammer: on the inside of its last bone, from the wrist. */
function touch(rig) {
  if (rig.touch) return rig.touch;
  const L = rig.L; poseHand(L, LEFT.blade); L.updateWorldMatrix(true, true);
  return (rig.touch = L.worldToLocal(L.userData.joints.f[1][2].localToWorld(V(0, -0.008, 0.008))));
}
const headL = V(-PINCH.head[0], PINCH.head[1], PINCH.head[2]).multiplyScalar(MM), wayL = V(-PINCH.way[0], PINCH.way[1], PINCH.way[2]).normalize();

function inRoot(rig, obj, p) { return rig.root.worldToLocal(obj.localToWorld(p.clone())); }

/** Where the left hand is and how it is turned and bent, for one of its jobs. The gun must be posed first. */
function leftHand(rig, spec, s) {
  if (spec.kind === 'away') return { p: V(...AWAY.p), q: turnQ(AWAY.yaw, AWAY.pitch, AWAY.roll), pose: LEFT.hold };
  const gunQ = rig.aim.quaternion.clone().multiply(rig.slip.quaternion), bore = V(0, 0, 1).applyQuaternion(gunQ);
  if (spec.kind === 'fan') {
    const t = spec.t, spur = (h) => { rig.hammer.rotation.x = GUN_PARTS.hammer.cocked * h; rig.hammer.updateWorldMatrix(true, false); return inRoot(rig, rig.hammer, SPUR); };
    const down = spur(0), back = spur(1), now = spur(s.hammer), on = V(0.002, 0.004, 0.006);
    // where the fingers touch: off the back of the hammer, on past it down to the left, round in one flat loop, and onto the front of the spur; then they ride it back
    const t0 = 0.068, u = t / t0, a = back.clone(), d = down.clone().add(on), b = a.clone().add(V(0.030, -0.050, -0.075)), c1 = d.clone().add(V(0.105, -0.075, 0.050));
    const c = t < t0 ? a.multiplyScalar((1 - u) ** 3).addScaledVector(b, 3 * u * (1 - u) ** 2).addScaledVector(c1, 3 * u * u * (1 - u)).addScaledVector(d, u ** 3) : now.clone().add(on.multiplyScalar(1 - (t - t0) / 0.062));
    const w = Math.sin(Math.PI * clamp(u)), h = t < t0 ? 1 - EASE.smooth(u) : EASE.smooth(clamp((t - t0) / 0.058)); // w: out on the loop; h: how far the hammer is back
    const q = turnQ(-74 + 8 * h + 10 * w, 14 - 8 * h - 12 * w, 58 + 8 * h + 10 * w);
    return { p: c.sub(touch(rig).clone().applyQuaternion(q)), q, pose: LEFT.blade };
  }
  // at the gate: the round between thumb and finger stands behind the channel, in line with it, and the hand is turned round it
  const seat = inRoot(rig, rig.marks.mouth, V()), q = new THREE.Quaternion().setFromUnitVectors(wayL, bore), palm = V(0, -1, 0).applyQuaternion(q).projectOnPlane(bore).normalize(), eye = EYE.clone().sub(seat).projectOnPlane(bore).normalize();
  q.premultiply(new THREE.Quaternion().setFromAxisAngle(bore, Math.atan2(V().crossVectors(palm, eye).dot(bore), palm.dot(eye)) + AT_GATE.spin * DEG));
  const up = V(-1, 0.25, 0).normalize().applyQuaternion(gunQ); // away from the gun's right side, towards the eye
  if (spec.kind === 'shut') { // the thumb that sent the round home lies over the open gate, and presses it shut
    const w = spec.w, at = seat.clone().addScaledVector(bore, -(ROUND + 4) * MM + SEATED_GO - 0.002).addScaledVector(up, 0.017 - 0.010 * w).add(V(0.012 * (1 - w), 0, 0));
    return { p: at.sub(headL.clone().applyQuaternion(q)), q, pose: LEFT.shut };
  }
  if (spec.kind === 'spin') { // the same thumb, moved up onto the side of the cylinder, drawn across it
    const w = spec.w, at = seat.clone().addScaledVector(bore, -(ROUND + 4) * MM + SEATED_GO + 0.020).addScaledVector(up, 0.015).addScaledVector(V(0, 1, 0).applyQuaternion(gunQ), 0.012 - 0.030 * w);
    return { p: at.sub(headL.clone().applyQuaternion(q)), q, pose: LEFT.shut };
  }
  const at = seat.clone().addScaledVector(bore, -(ROUND + 4) * MM + (spec.go ?? 0)).addScaledVector(up, spec.lift ?? 0).add(V(spec.aside ?? 0, 0, 0));
  return { p: at.sub(headL.clone().applyQuaternion(q)), q, pose: spec.pose };
}

const PALM = { head: V(-0.010, -0.038, 0.074), way: V(0.97, -0.05, 0.12).normalize() }; // where the next round lies before it is rolled up (the right hand's space)
const HEAD = V(...PINCH.head).multiplyScalar(MM), WAY = V(...PINCH.way).normalize(), FWD = V(0, 0, 1);

function apply(rig, s) {
  const { aim, slip, grip, R, L, root } = rig, P = GUN_PARTS;
  aim.position.set(rig.pivot.x + s.gp[0], rig.pivot.y + s.gp[1], rig.pivot.z + s.gp[2]);
  aim.quaternion.copy(turnQ(s.yaw, s.pitch, s.roll));
  slip.position.copy(rig.slipAt); slip.position.y -= s.drop * MM; slip.rotation.set(-s.slip * DEG, 0, 0);
  rig.hammer.rotation.x = P.hammer.cocked * s.hammer;
  rig.cylinder.rotation.z = P.cylinder.step * s.cyl;
  rig.trigger.rotation.x = P.trigger.pulled * s.trigger;
  rig.gate.rotation.z = GATE_OPEN * s.gate;
  rig.rod.position.z = -ROD_TRAVEL * s.rod;
  rig.seatedArm.rotation.z = P.cylinder.step * s.seatTurn;
  rig.seated.scale.setScalar(Math.max(0.001, s.seat));
  const i = clamp(Math.floor(s.thumb), 0, THUMB.length - 2), thumb = mix(THUMB[i], THUMB[i + 1], s.thumb - i);
  const f = grip.f.map((x, k) => { const l = s.loose * (k ? 1 : 0.4) + s.ripple[k]; return [x[0] - 6 * l, x[1] - 11 * l, x[2] - 5 * l, x[3]]; });
  f[0][0] += 3 * s.squeeze; f[0][1] += 7 * s.squeeze; f[0][2] += 9 * s.squeeze;
  poseHand(R, { f, t: thumb });
  root.updateWorldMatrix(true, true);

  // the left hand: from one of its jobs to the next, on a curve
  const keys = s.left; let a;
  let k = 0; while (k < keys.length - 1 && s.t > keys[k + 1][0]) k++;
  if (k === keys.length - 1 || s.t <= keys[0][0]) a = leftHand(rig, keys[s.t <= keys[0][0] ? 0 : k][1], s);
  else {
    const [t0, A] = keys[k], [t1, B, e = 'smooth', arc] = keys[k + 1], w = EASE[e]((s.t - t0) / (t1 - t0)), x = leftHand(rig, A, s), y = leftHand(rig, B, s);
    a = { p: x.p.lerp(y.p, w), q: x.q.slerp(y.q, w), pose: mixPose(x.pose, y.pose, clamp(w)) };
    if (arc) a.p.add(V(...arc).multiplyScalar(Math.sin(Math.PI * clamp(w))));
  }
  rig.hammer.rotation.x = P.hammer.cocked * s.hammer;
  L.position.copy(a.p); L.quaternion.copy(a.q); poseHand(L, a.pose);
  root.updateWorldMatrix(true, true);

  // the round in the left hand: out of the palm, between thumb and finger, pushed on by the thumb
  const r = s.round;
  if (r) {
    const w = 1 - (r.from ?? 0), head = PALM.head.clone().lerp(HEAD, w).addScaledVector(WAY, (r.at ?? 0) * MM); head.x += 0.012 * Math.sin(Math.PI * w) * (r.from !== undefined ? 1 : 0);
    rig.round.position.copy(head); rig.round.quaternion.setFromUnitVectors(FWD, PALM.way).slerp(Q.setFromUnitVectors(FWD, WAY), w);
  } else { rig.round.position.copy(HEAD); rig.round.quaternion.setFromUnitVectors(FWD, WAY); }
  rig.round.scale.setScalar(r ? 1 : 0.001);
  rig.spares.scale.setScalar(s.spares ? 1 : 0.001);
  // the empties: knocked out backwards through the gate, up and to the right, and down out of the picture
  const gunQ = aim.quaternion.clone().multiply(slip.quaternion), seat = inRoot(rig, rig.marks.mouth, V()), backwards = V(0, 0, -1).applyQuaternion(gunQ), right = V(-1, 0, 0);
  rig.cases.forEach((cs, n) => {
    const tau = s.cases ? s.cases[n] : -1;
    if (tau < 0 || tau > 0.42) { cs.scale.setScalar(0.001); cs.position.copy(seat); cs.quaternion.copy(gunQ); return; }
    const j = (n * 0.618) % 1, last = n === CASES - 1;
    const v = backwards.clone().multiplyScalar(0.28 + 0.28 * j).addScaledVector(right, last ? 1.35 : 0.5 + 0.75 * j).add(V(0, last ? 1.25 : 1.15 - 0.6 * ((n * 0.37) % 1), 0));
    cs.position.copy(seat).addScaledVector(v, tau).add(V(0, -4.9 * tau * tau, 0));
    cs.quaternion.copy(gunQ).multiply(Q.setFromAxisAngle(V(0.8, 0.5 * (j - 0.5), 0.5).normalize(), tau * (15 + 13 * j)));
    cs.scale.setScalar(1);
  });
  arms(rig, s.elbR);
}
/** The forearms point at the elbows. After anything that moves a hand. */
function arms(rig, elbR = [0, 0, 0]) {
  rig.root.updateWorldMatrix(true, true);
  aimArm(rig.R, rig.root.localToWorld(rig.elbowR.clone().add(V(...elbR))));
  aimArm(rig.L, elbowFor(rig.L, rig.root.localToWorld(shoulderOf(REST, 0)))); // the left arm hangs from its shoulder (armbend.js)
  rig.root.updateWorldMatrix(true, true);
}

/** Sets the whole rig to a clip at a time (seconds). A looping clip wraps; the others hold their last pose. */
export function poseClip(root, name, t) {
  const rig = root.userData.rig, c = CLIPS[name] ?? CLIPS.idle;
  const tt = c.loop ? ((t % c.len) + c.len) % c.len : clamp(t, 0, c.len);
  const s = base(); s.t = tt;
  c.fn(s, tt);
  const up = root.parent; root.parent = null; // worked out in its own space, wherever it hangs
  apply(rig, s);
  root.parent = up; root.updateWorldMatrix(true, true);
  return root;
}

/** The pose the rig is in now: the place, turn and size of every part a clip moves. */
export function grab(root) { return root.userData.rig.nodes.map((n) => ({ p: n.position.clone(), q: n.quaternion.clone(), s: n.scale.clone() })); }
export function put(root, pose) {
  const rig = root.userData.rig;
  rig.nodes.forEach((n, i) => { n.position.copy(pose[i].p); n.quaternion.copy(pose[i].q); n.scale.copy(pose[i].s); });
  root.updateWorldMatrix(true, true);
}
export function blend(a, b, w) { return a.map((x, i) => ({ p: x.p.clone().lerp(b[i].p, w), q: x.q.clone().slerp(b[i].q, w), s: x.s.clone().lerp(b[i].s, w) })); }

/** Where the fire comes out, the gap between barrel and cylinder, and the open gate, as places in the world. */
export function gunPoints(root) {
  const m = root.userData.rig.marks, at = (o) => o.getWorldPosition(V());
  return { muzzle: at(m.muzzle), gap: at(m.gap), gate: at(m.mouth) };
}

// The same parts, thumb and rounds for the two guns that are built like this one (arms-six.js: the pair, the heavy revolver).
export { HOLD, THUMB, REACH, PINCH, LEFT, SPARES, DOME, CHANNEL, CHANNEL_R, GATE_PIVOT, GATE_OPEN, ROD_TRAVEL, gripFrame, gatePlate, patch, domeZ };
