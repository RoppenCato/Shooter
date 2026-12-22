// The six-shooter in the hands: the revolver of gun.js with its loading gate, its ejector rod and its rounds, a right
// hand that grips it and works it, a left hand that fans the hammer and loads. Every clip is a function of time that
// sets every part, so the stage can show any moment of it and the same numbers are written into the .glb.
//
//   import { buildSixgun, CLIPS, poseClip, grab, put, blend } from './sixgun.js';
//   const root = buildSixgun();                 // metres, y up, the muzzle towards +z, the origin at the grip
//   poseClip(root, 'fire', 0.12);               // the pose of that clip 0.12 s in
//   const a = grab(root);  ...  put(root, blend(a, b, 0.5));   // one pose faded into another, as the game's mixer does
//
// For stage/model.html:  ?lib=sixgun&fn=buildSixgun&mode=hand&clip=fire&t=0.1
// To try a grip without touching this file:  &grip=f1:82/86/36;t:20/10/0/20/30;k:-21/-76/-63;yaw:-18
//
// The clips and what they take in the game (Wade, GD's beats): idle (loops), fire 0.40, alt 0.13 (fanned), dry 0.40,
// draw 0.30, reloadStart 0.45, reloadRound 0.30 (one round, repeats), reloadEnd 0.28. Each may be held on its last
// pose or played a little slower to fill the other set of beats. Virgil, AD, 2026-12-22.
import * as THREE from 'three';
import { buildGun as buildBare, GUN_PARTS } from './gun.js';
import { buildHand, poseHand, mixPose, aimArm, POSES, handMaterials } from './hands.js';

const MM = 0.001, DEG = Math.PI / 180, TAU = Math.PI * 2;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const HOLD = [0, 75, 88]; // gun space (mm: x to the shooter's left, y up, z forward, the bore along z) to the model's own
const model = (p) => V((p[0] + HOLD[0]) * MM, (p[1] + HOLD[1]) * MM, (p[2] + HOLD[2]) * MM);
const CYL_Y = -13.5;

// The right hand on the grip. k: where the middle of the row of knuckles sits, in gun space. yaw: how far the hand
// lies across the back of the grip. rake: how far the row of knuckles leans back, as the front of the grip does.
export const GRIP = {
  k: [-24, -76, -85], yaw: -18, rake: 17, roll: 0,
  f: [[8, 78, 18, 8], [50, 96, 40, 2], [52, 98, 42, 0], [54, 100, 44, -2]],
  // the thumb: lying along the left of the frame; reaching up onto the hammer's spur; the hammer drawn back under it
  t: [24, -7, -100, 10, 12], reach: [-7, 14, -70, 25, 35], pulled: [-2, 10, -70, 55, 60],
  squeeze: 8, // how much further the first finger's joints bend to fire
};

// The left hand's poses.
const LEFT = {
  flat: { f: [[6, 10, 6, 3], [6, 10, 6, 0], [8, 12, 8, -2], [10, 14, 10, -5]], t: [14, 4, 0, 12, 10] }, // the fanning hand
  pinch: { f: [[38, 50, 30, 4], [62, 78, 40, 0], [72, 84, 44, 0], [78, 88, 46, 0]], t: [30, 0, 14, 18, 24] }, // a round between thumb and finger
  push: { f: [[30, 40, 22, 4], [62, 78, 40, 0], [72, 84, 44, 0], [78, 88, 46, 0]], t: [34, -6, 14, 4, 4] }, // the thumb sends it home
};

function parse(text, grip) {
  if (!text) return grip;
  const g = JSON.parse(JSON.stringify(grip));
  for (const item of String(text).split(';')) {
    const [key, val] = item.split(':'), nums = val.split('/').map(Number);
    if (key === 'k') g.k = nums;
    else if (key === 'yaw' || key === 'rake' || key === 'roll') g[key] = nums[0];
    else if (key === 't' || key === 'reach' || key === 'pulled') g[key] = nums;
    else if (/^f\d$/.test(key)) g.f[Number(key[1])] = nums;
  }
  return g;
}

/** Where the right hand's wrist is, and how the hand is turned, for a grip. */
function gripFrame(g) {
  const r = g.rake * DEG;
  const x = V(0, Math.cos(r), Math.sin(r)), z = V(0, -Math.sin(r), Math.cos(r)), y = V(-1, 0, 0); // thumb up, fingers forward, the back of the hand to the right
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  q.premultiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), g.yaw * DEG));
  q.multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), g.roll * DEG));
  const wrist = V(...g.k).sub(V(-1, 0, 98).applyQuaternion(q));
  return { q, wrist };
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
const ROUND = 41.3; // a cartridge from its head to its nose, mm

function geo(pos, idx, colour = [1, 1, 1]) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
  g.setIndex(idx);
  g.scale(MM, MM, MM);
  g.computeVertexNormals();
  const n = pos.length / 3, col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) col.set(typeof colour === 'function' ? colour(i) : colour, i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
  return g;
}

/** The loading gate: a plate that lies on the right of the shield and swings out and down on its pin. */
function gatePlate() {
  const PH = [46, 57, 68, 79, 90, 101, 112, 123, 134].map((d) => d * DEG), RR = [9.5, 11, 12.5, 16.5, 19.3, 20.9, 21.8];
  const nI = PH.length, nJ = RR.length, pos = [], idx = [];
  const at = (i, j, inner) => {
    const rim = j === nJ - 1, r = RR[j] - (inner && rim ? 1.0 : 0), z = rim ? -44.0 : domeZ(Math.min(RR[j], 20.6)) - 1.3 + (inner ? 1.05 : 0);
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
  return geo(pos, idx, [1.5, 1.45, 1.35]); // a shade brighter than the frame, so the gate reads as a part
}

/** A round patch lying on the shield round a point: the dark channel, or the head of a round seated in it. */
function patch(c, rad, lift, colour, rings = [0.5, 1], segs = 14) {
  const pos = [], idx = [];
  const put = (x, y) => pos.push(x - c[0], y - c[1], domeZ(Math.hypot(x, y - CYL_Y)) - lift);
  put(c[0], c[1]);
  for (const f of rings) for (let k = 0; k < segs; k++) { const a = (k / segs) * TAU; put(c[0] + rad * f * Math.cos(a), c[1] + rad * f * Math.sin(a)); }
  for (let k = 0; k < segs; k++) idx.push(0, 1 + ((k + 1) % segs), 1 + k);
  for (let r = 0; r < rings.length - 1; r++) for (let k = 0; k < segs; k++) {
    const a = 1 + r * segs + k, b = 1 + r * segs + ((k + 1) % segs);
    idx.push(a, b, a + segs, b, b + segs, a + segs);
  }
  return geo(pos, idx, colour);
}

/** A cartridge, its head at the origin and its nose towards +z: the brass case, and the lead (none for an empty case). */
function cartridge(empty) {
  const lathe = (pts, colour) => {
    const g = new THREE.LatheGeometry(pts.map(([r, z]) => new THREE.Vector2(r, z)), 9);
    g.rotateX(Math.PI / 2); g.scale(MM, MM, MM);
    const n = g.attributes.position.count, col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) col.set(colour, i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return g;
  };
  const brass = lathe(empty ? [[0, 0], [6.2, 0], [6.2, 1.3], [5.5, 1.3], [5.5, 32.5], [4.6, 32.5]] : [[0, 0], [6.2, 0], [6.2, 1.3], [5.5, 1.3], [5.5, 32.5]], [1, 1, 1]);
  const lead = empty ? null : lathe([[5.45, 32.5], [5.3, 36], [4.4, 38.8], [2.6, 40.6], [0, ROUND]], [2.5, 2.35, 2.2]);
  return { brass, lead };
}

// ---------------------------------------------------------------------------------------------------------- the rig

export function buildSixgun(o = {}) {
  const root = new THREE.Group(); root.name = 'six-shooter';
  const aim = new THREE.Group(); aim.name = 'aim'; // the gun and the right hand move as one, about the wrist
  root.add(aim);
  const gun = buildBare({ ...o, hand: '0', loose: 1 }); gun.name = 'gun';
  const rev = gun.getObjectByName('revolver');
  const steel = rev.getObjectByName('steel').material, brass = rev.getObjectByName('brass').material;
  const add = (parent, name, at) => { const g = new THREE.Group(); g.name = name; g.position.set(at[0] * MM, at[1] * MM, at[2] * MM); parent.add(g); return g; };
  const part = (parent, name, g, mat) => { const m = new THREE.Mesh(g, mat); m.name = name; parent.add(m); return m; };

  const gate = add(rev, 'gate', GATE_PIVOT);
  part(gate, 'gate-steel', gatePlate(), steel);
  const lip = new THREE.BoxGeometry(3.4, 6.5, 3.2).translate(-23.2 - GATE_PIVOT[0], CYL_Y - GATE_PIVOT[1], -46.0).scale(MM, MM, MM);
  lip.setAttribute('color', new THREE.BufferAttribute(new Float32Array(lip.attributes.position.count * 3).fill(1.6), 3));
  part(gate, 'gate-lip', lip, steel);
  part(add(rev, 'channel', [CHANNEL[0], CHANNEL[1], 0]), 'channel-dark', patch(CHANNEL, CHANNEL_R, 0.25, [0.16, 0.14, 0.13]), steel);
  const seatedArm = add(rev, 'seated-arm', [0, CYL_Y, 0]); // turns with the cylinder, so a seated round slides away with it
  const seated = add(seatedArm, 'seated', [CHANNEL[0], CHANNEL[1] - CYL_Y, 0]);
  part(seated, 'seated-brass', patch(CHANNEL, 6.2, 0.7, [1, 1, 1], [0.34, 1]), brass);
  part(seated, 'seated-cap', patch(CHANNEL, 2.0, 0.95, [1.9, 1.7, 1.5]), steel);
  seated.scale.setScalar(0.001);
  const marks = { muzzle: add(rev, 'muzzle', [0, 0, 166]), gap: add(rev, 'gap', [0, 0, 2]), mouth: add(rev, 'gate-mouth', [CHANNEL[0], CHANNEL[1], domeZ(13.5) - 0.7]) };

  const grip = parse(o.grip, GRIP), f = gripFrame(grip), pivot = model(f.wrist.toArray());
  aim.position.copy(pivot); gun.position.copy(pivot).negate(); aim.add(gun);
  const mats = handMaterials({ skin: o.skin, sleeve: o.sleeve, cuff: o.cuff });
  const R = buildHand('R', mats); R.quaternion.copy(f.q); aim.add(R);
  const L = buildHand('L', mats); root.add(L);

  const loose = (name, empty) => {
    const g = new THREE.Group(); g.name = name; root.add(g);
    const c = cartridge(empty);
    part(g, `${name}-brass`, c.brass, brass);
    if (c.lead) part(g, `${name}-lead`, c.lead, steel);
    g.scale.setScalar(0.001);
    return g;
  };
  const round = loose('round', false), cases = [0, 1, 2].map((i) => loose(`case${i}`, true));

  const rig = {
    root, aim, gun, rev, R, L, grip, pivot, marks, gate, seatedArm, seated, round, cases,
    hammer: rev.getObjectByName('hammer'), cylinder: rev.getObjectByName('cylinder'), trigger: rev.getObjectByName('trigger'), rod: rev.getObjectByName('rod'),
    elbowR: V(-0.10, -0.21, -0.36), elbowL: V(0.33, -0.36, -0.26),
  };
  // every part a clip moves, by name: what grab, put and the .glb's clips work on
  const hands = [R, L].flatMap((h) => [h.userData.arm, ...h.userData.joints.f.flat(), ...h.userData.joints.t]);
  rig.nodes = [aim, rig.hammer, rig.cylinder, rig.trigger, rig.rod, gate, seatedArm, seated, L, ...hands, round, ...cases];
  root.userData.rig = rig;
  root.traverse((n) => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } });
  poseClip(root, o.clip ?? 'idle', Number(o.t ?? 0));
  return root;
}
export { buildSixgun as buildGun }; // so stage/lib/still.js takes it with gunlib=sixgun

// ------------------------------------------------------------------------------------------------ the tools of time

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
// How a value arrives at a key. out: fast, then eased in (the default: into a pose). snap: faster still. in2: slowly,
// then all at once (a thing drawn back until it clicks). back: a little past, then home.
const EASE = {
  lin: (u) => u, smooth: (u) => u * u * (3 - 2 * u), out: (u) => 1 - (1 - u) ** 3, snap: (u) => 1 - (1 - u) ** 5, in2: (u) => u * u,
  back: (u) => { const t = u - 1, s = 2.4; return 1 + t * t * ((s + 1) * t + s); },
};
const mix = (a, b, w) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * w) : a + (b - a) * w);
/** The value of a list of keys [time, value, how it arrives] at a time. */
function K(t, keys) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const [t0, v0] = keys[i - 1], [t1, v1, e = 'out'] = keys[i]; return mix(v0, v1, EASE[e]((t - t0) / (t1 - t0))); }
  return keys[keys.length - 1][1];
}
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// The gun's own way of standing, in the shooter's words: left, up, forward in metres from the hold; yaw to the left,
// pitch with the muzzle up, roll with the top of the gun to the left, in degrees.
const LOAD = { gp: [0.07, -0.02, -0.06], yaw: 10, pitch: 16, roll: 70 }; // the loading pose: its right side turned up to the eye
const FAN = { gp: [0.05, -0.085, -0.03], yaw: 6, pitch: 7, roll: 24 }; // the fanning pose: lower, canted under the left hand
const AWAY = { p: [0.13, -0.3, 0.0], yaw: -35, pitch: 30, roll: 60 }; // the left hand when it has nothing to do: under the picture
const AT_GATE = { yaw: -35, pitch: 42, roll: 78 }, AT_HAMMER = { yaw: -45, roll: 55 };

function base() {
  return {
    gp: [0, 0, 0], yaw: 0, pitch: 0, roll: 0, hammer: 1, cyl: 0, trigger: 0, gate: 0, rod: 0, thumb: 0, squeeze: 0,
    seat: 0, seatTurn: 0, rk: 0, rs: 0, cases: null,
    La: { kind: 'away' }, Lb: null, Lw: 0,
  };
}
const toLoad = (s, w) => { s.gp = mix([0, 0, 0], LOAD.gp, w); s.yaw = LOAD.yaw * w; s.pitch = LOAD.pitch * w; s.roll = LOAD.roll * w; };

// The right thumb draws the hammer back: it reaches the spur, pulls until the click at `click`, and lies down again.
function cock(s, t, click, from = 0) {
  const a = click - 0.19, b = click - 0.10;
  s.thumb = K(t, [[a, 0], [b, 1, 'out'], [click, 2, 'in2'], [click + 0.012, 2], [click + 0.09, 0, 'out']]);
  s.hammer = K(t, [[b, from], [click, 1, 'in2']]);
  s.cyl += K(t, [[b + 0.01, 0], [click, 1, 'in2']]);
  s.roll += K(t, [[b, 0], [click - 0.01, 5, 'smooth'], [click, 5], [click + 0.07, 0, 'back']]); // the gun twists under the thumb
  s.pitch += K(t, [[b, 0], [click - 0.01, 3.5, 'smooth'], [click + 0.025, -1.4, 'snap'], [click + 0.09, 0, 'smooth']]); // and drops level at the click
}

export const CLIPS = {
  // The hold: the hammer back, the gun breathing. 2.4 s is four beats at 100 to the minute.
  idle: { len: 2.4, loop: true, fn(s, t) {
    const a = (t / 2.4) * TAU;
    s.gp = [0.0012 * Math.sin(a), 0.0026 * Math.sin(a + 0.6), 0];
    s.pitch = 0.45 * Math.sin(a + 1.2); s.roll = 0.5 * Math.sin(a * 2 + 0.4); s.yaw = 0.3 * Math.sin(a);
  } },
  // A careful shot. The shot is the first frame: the gun level, the hammer down. Then the kick, and the thumb draws
  // the hammer back again: its click is 0.30 s after the shot.
  fire: { len: 0.4, fn(s, t) {
    s.trigger = s.squeeze = K(t, [[0, 1], [0.1, 1], [0.17, 0, 'smooth']]);
    s.hammer = 0;
    s.pitch = K(t, [[0, 0], [0.05, 17, 'snap'], [0.19, -1.6, 'smooth'], [0.27, 0, 'smooth']]);
    s.gp = [0, K(t, [[0, 0], [0.05, 0.014, 'snap'], [0.19, -0.002, 'smooth'], [0.27, 0, 'smooth']]), K(t, [[0, 0], [0.045, -0.042, 'snap'], [0.18, 0.004, 'smooth'], [0.26, 0, 'smooth']])];
    s.roll = K(t, [[0, 0], [0.05, -5, 'snap'], [0.2, 0, 'smooth']]);
    s.yaw = K(t, [[0, 0], [0.05, -1.6, 'snap'], [0.2, 0, 'smooth']]);
    cock(s, t, 0.3);
  } },
  // The hammer falls on nothing: a small dip, a look at the gun, the hammer drawn back.
  dry: { len: 0.4, fn(s, t) {
    s.trigger = s.squeeze = K(t, [[0, 1], [0.09, 1], [0.16, 0, 'smooth']]);
    s.hammer = 0;
    s.pitch = K(t, [[0, 0], [0.03, -2.6, 'snap'], [0.13, 0, 'smooth']]);
    s.gp = [0, K(t, [[0, 0], [0.03, -0.003, 'snap'], [0.13, 0, 'smooth']]), 0];
    s.roll = K(t, [[0.04, 0], [0.13, 10, 'out'], [0.2, 9], [0.3, 0, 'smooth']]);
    cock(s, t, 0.3);
  } },
  // A fanned shot: the trigger held, the left hand's edge sweeps the hammer back and lets it slip. It loops on itself.
  alt: { len: 0.13, fn(s, t) {
    s.trigger = s.squeeze = 1;
    s.hammer = K(t, [[0.068, 0], [0.126, 1, 'smooth']]);
    s.cyl = K(t, [[0.068, 0], [0.126, 1, 'smooth']]);
    const k = K(t, [[0, 0], [0.032, 1, 'snap'], [0.11, 0.08, 'smooth'], [0.13, 0, 'lin']]);
    s.gp = add3(FAN.gp, [0, 0.008 * k, -0.024 * k]);
    s.pitch = FAN.pitch + 11 * k; s.yaw = FAN.yaw - 2 * k; s.roll = FAN.roll - 3 * k;
    s.La = { kind: 'fan', t };
  } },
  // Out of the holster: up from under the picture, a little past, home; the thumb has the hammer back as it arrives.
  draw: { len: 0.3, fn(s, t) {
    const w = K(t, [[0, 0], [0.18, 1, 'back'], [0.3, 1]]);
    s.gp = mix([-0.05, -0.3, -0.07], [0, 0, 0], w); s.pitch = -64 * (1 - w); s.roll = -30 * (1 - w); s.yaw = -18 * (1 - w);
    s.thumb = K(t, [[0, 0.8], [0.07, 1, 'out'], [0.2, 2, 'in2'], [0.212, 2], [0.29, 0, 'out']]);
    s.hammer = K(t, [[0.07, 0], [0.2, 1, 'in2']]);
    s.cyl = K(t, [[0.08, 0], [0.2, 1, 'in2']]);
    s.pitch += K(t, [[0.2, 0], [0.225, -1.6, 'snap'], [0.29, 0, 'smooth']]);
  } },
  // The gun is turned over to its loading side, the hammer let down to half, the gate snapped open (its click at
  // 0.17 s), the rod knocks the empties out, the cylinder runs round, and the left hand comes up with the first round.
  reloadStart: { len: 0.45, fn(s, t) {
    toLoad(s, K(t, [[0, 0], [0.15, 1, 'back']]));
    s.hammer = K(t, [[0, 1], [0.09, 0.5, 'smooth']]);
    s.thumb = K(t, [[0, 0], [0.04, 1.6, 'out'], [0.09, 1.3], [0.17, 0, 'smooth']]);
    s.cyl = K(t, [[0.03, 0], [0.1, 0.5, 'smooth'], [0.19, 0.5], [0.43, 6.5, 'out']]);
    s.gate = K(t, [[0.125, 0], [0.17, 1, 'in2'], [0.2, 0.88, 'out'], [0.24, 1, 'smooth']]);
    s.rod = K(t, [[0.185, 0], [0.235, 1, 'out'], [0.26, 1], [0.32, 0, 'in2']]);
    s.roll += K(t, [[0.16, 0], [0.18, 4, 'snap'], [0.27, 0, 'smooth']]);
    s.gp = add3(s.gp, [0, K(t, [[0.16, 0], [0.185, -0.006, 'snap'], [0.3, 0, 'smooth']]), 0]);
    s.cases = [t - 0.2, t - 0.235, t - 0.27];
    s.Lb = { kind: 'gate', push: 0, pose: 0 }; s.Lw = K(t, [[0.2, 0], [0.4, 1, 'out']]);
    s.rs = 1;
  } },
  // One round: the thumb sends it home (it seats 0.11 s in), the cylinder clicks one chamber on, the next round comes
  // up from the palm into the fingers. It ends as it began, so it repeats.
  reloadRound: { len: 0.3, fn(s, t) {
    toLoad(s, 1);
    s.hammer = 0.5; s.gate = 1;
    const seat = 0.108;
    s.La = { kind: 'gate', push: K(t, [[0, 0], [0.04, 0.008, 'smooth'], [seat, 0.03, 'in2'], [0.2, -0.014, 'smooth'], [0.29, 0, 'smooth']]), pose: K(t, [[0.03, 0], [seat, 1, 'in2'], [0.2, 0, 'smooth']]) };
    s.rk = t < seat ? K(t, [[0, 0], [0.04, 0.2, 'smooth'], [seat, 1, 'in2']]) : K(t, [[0.15, -1], [0.27, 0, 'smooth']]);
    s.rs = t < seat ? 1 : K(t, [[0.13, 0], [0.16, 1, 'out']]);
    s.seat = t < seat ? 0 : K(t, [[0.15, 1], [0.215, 0, 'in2']]);
    s.seatTurn = K(t, [[0.135, 0], [0.215, 0.7, 'out']]);
    s.cyl = 0.5 + K(t, [[0.135, 0], [0.225, 1, 'back']]);
    const hit = K(t, [[seat - 0.02, 0], [seat, 1, 'in2'], [0.21, 0, 'smooth']]), click = K(t, [[0.135, 0], [0.165, 1, 'snap'], [0.27, 0, 'smooth']]);
    s.gp = add3(s.gp, [-0.004 * hit, -0.003 * hit, 0.006 * hit]);
    s.pitch -= 1.8 * hit; s.roll += 3.5 * click;
  } },
  // The gate is flicked shut (its click 0.06 s in), the gun comes back over, the hammer is drawn to full (0.22 s).
  reloadEnd: { len: 0.28, fn(s, t) {
    toLoad(s, 1 - K(t, [[0.06, 0], [0.21, 1, 'back']]));
    s.gate = K(t, [[0, 1], [0.06, 0, 'in2']]);
    s.roll += K(t, [[0.06, 0], [0.08, -5, 'snap'], [0.16, 0, 'smooth']]);
    s.cyl = K(t, [[0.11, 0.5], [0.22, 1, 'in2']]);
    s.thumb = K(t, [[0.04, 0], [0.11, 1.5, 'out'], [0.22, 2, 'in2'], [0.232, 2], [0.28, 0, 'out']]);
    s.hammer = K(t, [[0.11, 0.5], [0.22, 1, 'in2']]);
    s.pitch += K(t, [[0.22, 0], [0.24, -1.6, 'snap'], [0.28, 0, 'smooth']]);
    s.La = { kind: 'gate', push: K(t, [[0, 0], [0.055, 0.016, 'in2'], [0.1, 0, 'smooth']]), pose: 0, shut: K(t, [[0, 0], [0.055, 1, 'in2']]) };
    s.Lb = { kind: 'away' }; s.Lw = K(t, [[0.07, 0], [0.24, 1, 'smooth']]);
    s.rs = K(t, [[0.1, 1], [0.2, 0, 'lin']]);
  } },
};

// ------------------------------------------------------------------------------------------- from a state to the rig

const Q = new THREE.Quaternion(), E = new THREE.Euler();
const turnQ = (yaw, pitch, roll) => new THREE.Quaternion().setFromEuler(E.set(-pitch * DEG, yaw * DEG, -roll * DEG, 'YXZ'));
const SPUR = V(0, 0.042, -0.019); // the top of the hammer's spur, from the hammer's own pivot
const EDGE = V(0.031, -0.006, 0.052); // the edge of the left palm that strikes it, from the left wrist

function inRoot(rig, obj, p) { return rig.root.worldToLocal(obj.localToWorld(p.clone())); }

/** Where the left hand is and how it is turned and bent, for one of its jobs. The gun must be posed first. */
function leftHand(rig, spec, s) {
  const { L } = rig;
  if (spec.kind === 'away') return { p: V(...AWAY.p), q: turnQ(AWAY.yaw, AWAY.pitch, AWAY.roll), pose: POSES.rest };
  if (spec.kind === 'fan') {
    const t = spec.t;
    const spur = (h) => { rig.hammer.rotation.x = GUN_PARTS.hammer.cocked * h; rig.hammer.updateWorldMatrix(true, false); return inRoot(rig, rig.hammer, SPUR); };
    const down = spur(0), back = spur(1), now = spur(s.hammer);
    // the edge of the palm: just slipped off the hammer, on back and down, up and round to the front of the spur, then riding it back
    const c = t < 0.068
      ? V(...K(t, [[0, back.clone().add(V(0.004, -0.008, -0.014)).toArray()], [0.022, back.clone().add(V(0.012, -0.022, -0.04)).toArray(), 'out'], [0.05, down.clone().add(V(0.014, 0.026, 0.014)).toArray(), 'smooth'], [0.068, down.clone().add(V(0, 0.004, 0.003)).toArray(), 'in2']]))
      : now.clone().add(V(0, 0.004, 0.003).multiplyScalar(1 - (t - 0.068) / 0.08));
    const q = turnQ(AT_HAMMER.yaw, K(t, [[0, -12], [0.05, 6, 'smooth'], [0.068, 3, 'lin'], [0.126, -12, 'smooth']]), AT_HAMMER.roll);
    return { p: c.sub(EDGE.clone().applyQuaternion(q)), q, pose: LEFT.flat };
  }
  // at the gate: the round between thumb and finger stands behind the channel, in line with it
  const pose = mixPose(LEFT.pinch, LEFT.push, spec.pose ?? 0), q = turnQ(AT_GATE.yaw, AT_GATE.pitch, AT_GATE.roll);
  poseHand(L, pose); L.position.set(0, 0, 0); L.quaternion.copy(q); L.updateWorldMatrix(true, true);
  const seat = inRoot(rig, rig.marks.mouth, V()), along = V(0, 0, 1).applyQuaternion(rig.aim.quaternion);
  const target = seat.clone().addScaledVector(along, -(ROUND + 4) * MM + (spec.push ?? 0));
  if (spec.shut) target.addScaledVector(V(1, 0.4, 0).applyQuaternion(rig.aim.quaternion), -0.012 * spec.shut); // towards the open gate, to knock it shut
  return { p: target.sub(pinch(rig)), q, pose };
}
/** The place between the tips of the left thumb and first finger, in the root's space. */
function pinch(rig) {
  const j = rig.L.userData.joints;
  return inRoot(rig, j.f[0][2], V(0, -0.006, 0.014)).add(inRoot(rig, j.t[2], V(0, -0.007, 0.018))).multiplyScalar(0.5);
}

function apply(rig, s) {
  const { aim, grip, R, L, root } = rig, P = GUN_PARTS;
  aim.position.set(rig.pivot.x + s.gp[0], rig.pivot.y + s.gp[1], rig.pivot.z + s.gp[2]);
  aim.quaternion.copy(turnQ(s.yaw, s.pitch, s.roll));
  rig.hammer.rotation.x = P.hammer.cocked * s.hammer;
  rig.cylinder.rotation.z = P.cylinder.step * s.cyl;
  rig.trigger.rotation.x = P.trigger.pulled * s.trigger;
  rig.gate.rotation.z = GATE_OPEN * s.gate;
  rig.rod.position.z = -ROD_TRAVEL * s.rod;
  rig.seatedArm.rotation.z = P.cylinder.step * s.seatTurn;
  rig.seated.scale.setScalar(Math.max(0.001, s.seat));
  const c = s.thumb, thumb = c <= 1 ? mix(grip.t, grip.reach, c) : mix(grip.reach, grip.pulled, c - 1);
  const f = grip.f.map((x) => x.slice()); f[0][1] += grip.squeeze * s.squeeze; f[0][2] += grip.squeeze * 0.8 * s.squeeze;
  poseHand(R, { f, t: thumb });
  root.updateWorldMatrix(true, true);

  let a = leftHand(rig, s.La, s);
  if (s.Lb && s.Lw > 0) { const b = leftHand(rig, s.Lb, s), w = s.Lw; a = { p: a.p.lerp(b.p, w), q: a.q.slerp(b.q, w), pose: mixPose(a.pose, b.pose, clamp(w)) }; }
  rig.hammer.rotation.x = P.hammer.cocked * s.hammer;
  L.position.copy(a.p); L.quaternion.copy(a.q); poseHand(L, a.pose);
  root.updateWorldMatrix(true, true);

  // the round: in the palm (-1), between thumb and finger (0), home in its chamber (1)
  const seat = inRoot(rig, rig.marks.mouth, V()), held = pinch(rig), palm = inRoot(rig, L.userData.flip, V(0.004, -0.02, 0.07));
  rig.round.position.copy(s.rk < 0 ? palm.lerp(held, s.rk + 1) : held.lerp(seat, s.rk));
  rig.round.quaternion.copy(aim.quaternion);
  rig.round.scale.setScalar(Math.max(0.001, s.rs));
  // the empties: knocked out backwards through the gate, falling away under the picture
  const backwards = V(0, 0, -1).applyQuaternion(aim.quaternion), right = V(-1, 0, 0);
  rig.cases.forEach((cs, i) => {
    const tau = s.cases ? s.cases[i] : -1;
    if (tau < 0 || tau > 0.34) { cs.scale.setScalar(0.001); cs.position.copy(seat); cs.quaternion.copy(aim.quaternion); return; }
    const v = backwards.clone().multiplyScalar(0.35 + 0.1 * i).addScaledVector(right, 0.75 + 0.3 * i).add(V(0, 1.0 - 0.3 * i, 0));
    cs.position.copy(seat).addScaledVector(v, tau).add(V(0, -4.9 * tau * tau, 0));
    cs.quaternion.copy(aim.quaternion).multiply(Q.setFromAxisAngle(V(0.8, 0.3 * (i - 1), 0.5).normalize(), tau * (16 + 7 * i)));
    cs.scale.setScalar(1);
  });
  arms(rig);
}
/** The forearms point at the elbows. After anything that moves a hand. */
function arms(rig) {
  rig.root.updateWorldMatrix(true, true);
  aimArm(rig.R, rig.root.localToWorld(rig.elbowR.clone()));
  aimArm(rig.L, rig.root.localToWorld(rig.elbowL.clone()));
  rig.root.updateWorldMatrix(true, true);
}

/** Sets the whole rig to a clip at a time (seconds). A looping clip wraps; the others hold their last pose. */
export function poseClip(root, name, t) {
  const rig = root.userData.rig, c = CLIPS[name] ?? CLIPS.idle;
  const tt = c.loop ? ((t % c.len) + c.len) % c.len : clamp(t, 0, c.len);
  const s = base();
  c.fn(s, tt);
  apply(rig, s);
  return root;
}

/** The pose the rig is in now: the place, turn and size of every part a clip moves. */
export function grab(root) { return root.userData.rig.nodes.map((n) => ({ p: n.position.clone(), q: n.quaternion.clone(), s: n.scale.clone() })); }
export function put(root, pose) {
  const rig = root.userData.rig;
  rig.nodes.forEach((n, i) => { n.position.copy(pose[i].p); n.quaternion.copy(pose[i].q); n.scale.copy(pose[i].s); });
  arms(rig);
}
export function blend(a, b, w) { return a.map((x, i) => ({ p: x.p.clone().lerp(b[i].p, w), q: x.q.clone().slerp(b[i].q, w), s: x.s.clone().lerp(b[i].s, w) })); }

/** Where the fire comes out, the gap between barrel and cylinder, and the open gate, as places in the world. */
export function gunPoints(root) {
  const m = root.userData.rig.marks, at = (o) => o.getWorldPosition(V());
  return { muzzle: at(m.muzzle), gap: at(m.gap), gate: at(m.mouth) };
}
