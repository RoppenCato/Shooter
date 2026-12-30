// The gun in the player's hands. It is drawn in its own small scene over the world (so it never pokes through a
// wall), lit by the same sun and sky. Every move is worked out from the game's state and events: the kick of a
// shot, the thumb on the hammer, the lever, the break of the coach gun, the reload, the sights, the sway of a
// walk. The guns are Virgil, AD's models with their own clips: the six-shooter (src/view/sixgun.js) and the other ten
// (src/view/arms.js, src/view/tricks.js). The guns built here from boxes and tubes are Wade, GD's stand-ins: each shows
// only until its file is in, and a file is fetched when the weapon is on his belt or lies in the level.

import * as THREE from 'three';
import { WEAPONS, WEAPONS_BEAT, scopeIn } from '../data/weapons.js';
import { roofLight } from './batch.js';
import { loadArms } from './arms.js';
import { loadSixgun } from './sixgun.js';
import { buildAxe, buildDerringer, buildDynamite, buildHarpoon, buildHeavy, buildLasso, buildOil, buildPair } from './standins.js';

const BOX = new THREE.BoxGeometry(1, 1, 1);
const WHITE = new THREE.Color(1, 1, 1);
const LAMP = new THREE.Color('#ffc080'); // lamplight on the hands at night (Virgil, AD)

function box(parent, material, w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(BOX, material);
  m.scale.set(w, h, d);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  parent.add(m);
  return m;
}

/** A tube lying along z (the way the gun points). */
function tube(parent, material, r, len, x, y, z, seg = 12) {
  const g = new THREE.CylinderGeometry(r, r, len, seg);
  g.rotateX(Math.PI / 2);
  const m = new THREE.Mesh(g, material);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}

function hand(parent, M, x, y, z, rx, ry, rz, left = false) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.set(rx, ry, rz);
  parent.add(g);
  // The back of the hand, the fingers round the wood, the thumb over the top.
  box(g, M.skin, 0.05, 0.062, 0.046, 0, 0, 0.004);
  box(g, M.skin, 0.056, 0.05, 0.022, 0, -0.006, -0.03);
  box(g, M.skin, 0.016, 0.018, 0.05, left ? 0.03 : -0.03, 0.034, -0.012);
  // The cuff and the sleeve run back out of the picture.
  box(g, M.cuff, 0.058, 0.064, 0.04, 0, -0.002, 0.046);
  box(g, M.sleeve, 0.066, 0.07, 0.36, 0, -0.006, 0.245);
  return g;
}

function buildRevolver(M, held = true) {
  const g = new THREE.Group();
  box(g, M.steel, 0.022, 0.044, 0.078, 0, 0.03, -0.02);
  const cyl = new THREE.Group();
  cyl.position.set(0, 0.034, -0.034);
  g.add(cyl);
  tube(cyl, M.blued, 0.021, 0.042, 0, 0, 0);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    box(cyl, M.steel, 0.007, 0.004, 0.028, Math.cos(a) * 0.0205, Math.sin(a) * 0.0205, -0.004, 0, 0, a + Math.PI / 2);
  }
  tube(g, M.blued, 0.0085, 0.175, 0, 0.041, -0.145);
  tube(g, M.steel, 0.005, 0.11, 0.009, 0.027, -0.115, 8);
  box(g, M.steel, 0.003, 0.011, 0.012, 0, 0.054, -0.222);
  const hammer = new THREE.Group();
  hammer.position.set(0, 0.046, 0.014);
  g.add(hammer);
  box(hammer, M.steel, 0.007, 0.022, 0.008, 0, 0.01, 0.002);
  box(hammer, M.steel, 0.01, 0.005, 0.013, 0, 0.022, 0.007);
  box(g, M.blued, 0.018, 0.007, 0.07, 0, 0.058, -0.03);
  box(g, M.brass, 0.027, 0.012, 0.04, 0, -0.078, 0.048, -0.36);
  box(g, M.steel, 0.008, 0.003, 0.042, 0, -0.004, -0.014);
  box(g, M.steel, 0.008, 0.022, 0.003, 0, 0.006, -0.034);
  box(g, M.steel, 0.004, 0.014, 0.004, 0, 0.004, -0.012, 0.3);
  box(g, M.walnut, 0.026, 0.09, 0.038, 0, -0.032, 0.032, -0.36);
  if (held) hand(g, M, 0.004, -0.034, 0.038, 0.42, 0.3, 0);
  // The left hand that fans the hammer: it comes over the top only for Mouse 2.
  const fan = new THREE.Group();
  g.add(fan);
  box(fan, M.skin, 0.085, 0.03, 0.08, 0, 0, 0);
  box(fan, M.cuff, 0.09, 0.07, 0.05, -0.07, -0.01, 0.03, 0, 0, 0.4);
  box(fan, M.sleeve, 0.36, 0.085, 0.09, -0.27, -0.06, 0.07, 0, 0.2, 0.35);
  fan.visible = false;
  const muzzle = new THREE.Object3D();
  muzzle.position.set(0, 0.041, -0.24);
  g.add(muzzle);
  return { group: g, muzzle, cyl, hammer, fan, rest: [0.135, -0.128, -0.36], turn: [0.02, 0.06, 0], reloadPos: [-0.05, 0.035, 0.04], reloadRot: [0.6, 0.3, 0.75] };
}

function buildRifle(M) {
  const g = new THREE.Group();
  box(g, M.brass, 0.032, 0.058, 0.15, 0, 0.03, -0.04);
  tube(g, M.blued, 0.009, 0.6, 0, 0.046, -0.41);
  tube(g, M.blued, 0.0075, 0.55, 0, 0.027, -0.39, 8);
  box(g, M.walnut, 0.034, 0.036, 0.25, 0, 0.03, -0.235);
  box(g, M.steel, 0.037, 0.05, 0.012, 0, 0.036, -0.365);
  box(g, M.steel, 0.022, 0.036, 0.01, 0, 0.037, -0.66);
  box(g, M.walnut, 0.034, 0.072, 0.36, 0, -0.012, 0.2, 0.14);
  box(g, M.steel, 0.008, 0.016, 0.014, 0, 0.066, 0.03);
  // The sights: a notch at the back, a blade at the front. They line up on the middle of the screen when aimed.
  box(g, M.steel, 0.005, 0.009, 0.005, -0.006, 0.0635, -0.1);
  box(g, M.steel, 0.005, 0.009, 0.005, 0.006, 0.0635, -0.1);
  box(g, M.steel, 0.018, 0.004, 0.006, 0, 0.0585, -0.1);
  box(g, M.steel, 0.0026, 0.011, 0.01, 0, 0.0605, -0.695);
  const lever = new THREE.Group();
  lever.position.set(0, 0.002, -0.05);
  g.add(lever);
  box(lever, M.steel, 0.008, 0.05, 0.008, 0, -0.025, 0.0);
  box(lever, M.steel, 0.008, 0.008, 0.115, 0, -0.05, 0.055);
  box(lever, M.steel, 0.008, 0.04, 0.008, 0, -0.033, 0.11);
  hand(g, M, 0.004, -0.028, 0.045, 0.4, 0.3, 0);
  hand(g, M, -0.004, 0.0, -0.25, 0.45, -0.6, 0, true);
  const muzzle = new THREE.Object3D();
  muzzle.position.set(0, 0.046, -0.72);
  g.add(muzzle);
  return { group: g, muzzle, lever, rest: [0.15, -0.165, -0.31], turn: [0.01, 0.045, 0], aim: [0, -0.0655, -0.2], reloadPos: [-0.03, -0.01, 0.04], reloadRot: [0.28, 0.3, -0.5] };
}

function buildShotgun(M) {
  const g = new THREE.Group();
  box(g, M.steel, 0.05, 0.055, 0.09, 0, 0.03, -0.06);
  box(g, M.steel, 0.008, 0.018, 0.012, -0.014, 0.064, -0.012);
  box(g, M.steel, 0.008, 0.018, 0.012, 0.014, 0.064, -0.012);
  box(g, M.steel, 0.008, 0.003, 0.05, 0, -0.004, -0.02);
  box(g, M.walnut, 0.04, 0.07, 0.34, 0, -0.01, 0.19, 0.16);
  // The barrels hinge down at the breech when the gun is broken open.
  const barrels = new THREE.Group();
  barrels.position.set(0, 0.016, -0.105);
  g.add(barrels);
  tube(barrels, M.blued, 0.0118, 0.5, -0.0125, 0.026, -0.25);
  tube(barrels, M.blued, 0.0118, 0.5, 0.0125, 0.026, -0.25);
  box(barrels, M.blued, 0.006, 0.006, 0.5, 0, 0.036, -0.25);
  box(barrels, M.walnut, 0.046, 0.03, 0.2, 0, 0.004, -0.14);
  box(barrels, M.brass, 0.004, 0.004, 0.004, 0, 0.041, -0.495);
  const shells = new THREE.Group();
  barrels.add(shells);
  tube(shells, M.brass, 0.0095, 0.05, -0.0125, 0.026, 0.012, 8);
  tube(shells, M.brass, 0.0095, 0.05, 0.0125, 0.026, 0.012, 8);
  shells.visible = false;
  hand(g, M, 0.004, -0.028, 0.04, 0.4, 0.3, 0);
  const left = hand(barrels, M, -0.004, -0.02, -0.15, 0.45, -0.6, 0, true);
  const muzzle = new THREE.Object3D();
  muzzle.position.set(0, 0.026, -0.51);
  barrels.add(muzzle);
  return { group: g, muzzle, barrels, shells, left, rest: [0.15, -0.17, -0.3], turn: [0.01, 0.05, 0], reloadPos: [-0.03, 0.005, 0.03], reloadRot: [0.12, 0.36, 0.3] };
}

/** The coach gun cut short: one hand, a stock sawn to a grip. It breaks open as the long one does. */
function buildSawnoff(M) {
  const g = new THREE.Group();
  box(g, M.steel, 0.05, 0.052, 0.085, 0, 0.03, -0.055);
  box(g, M.steel, 0.008, 0.018, 0.012, -0.014, 0.062, -0.01);
  box(g, M.steel, 0.008, 0.018, 0.012, 0.014, 0.062, -0.01);
  box(g, M.steel, 0.008, 0.003, 0.05, 0, -0.004, -0.02);
  box(g, M.walnut, 0.036, 0.105, 0.05, 0, -0.04, 0.036, -0.5);
  const barrels = new THREE.Group();
  barrels.position.set(0, 0.016, -0.098);
  g.add(barrels);
  tube(barrels, M.blued, 0.0124, 0.23, -0.0128, 0.026, -0.115);
  tube(barrels, M.blued, 0.0124, 0.23, 0.0128, 0.026, -0.115);
  box(barrels, M.blued, 0.006, 0.006, 0.23, 0, 0.037, -0.115);
  box(barrels, M.walnut, 0.046, 0.028, 0.13, 0, 0.003, -0.09);
  const shells = new THREE.Group();
  barrels.add(shells);
  tube(shells, M.brass, 0.0098, 0.05, -0.0128, 0.026, 0.012, 8);
  tube(shells, M.brass, 0.0098, 0.05, 0.0128, 0.026, 0.012, 8);
  shells.visible = false;
  hand(g, M, 0.004, -0.036, 0.04, 0.42, 0.3, 0);
  const muzzle = new THREE.Object3D();
  muzzle.position.set(0, 0.026, -0.24);
  barrels.add(muzzle);
  return { group: g, muzzle, barrels, shells, rest: [0.14, -0.135, -0.37], turn: [0.02, 0.06, 0], reloadPos: [-0.04, 0.03, 0.04], reloadRot: [0.3, 0.34, 0.45] };
}

/** The scoped rifle: a heavy barrel, a falling block worked by the lever, and a brass telescope as long as the barrel. */
function buildLongrifle(M) {
  const g = new THREE.Group();
  box(g, M.steel, 0.034, 0.062, 0.11, 0, 0.03, -0.03);
  box(g, M.blued, 0.024, 0.024, 0.82, 0, 0.046, -0.49, 0, 0, Math.PI / 4);
  box(g, M.walnut, 0.036, 0.034, 0.3, 0, 0.022, -0.24);
  box(g, M.walnut, 0.036, 0.078, 0.38, 0, -0.014, 0.215, 0.13);
  box(g, M.steel, 0.012, 0.03, 0.014, 0.014, 0.068, 0.022);
  // The telescope on its two rings.
  tube(g, M.brass, 0.0095, 0.74, 0, 0.09, -0.39);
  tube(g, M.brass, 0.013, 0.05, 0, 0.09, -0.035);
  tube(g, M.brass, 0.012, 0.04, 0, 0.09, -0.75);
  box(g, M.steel, 0.008, 0.03, 0.012, 0, 0.072, -0.12);
  box(g, M.steel, 0.008, 0.03, 0.012, 0, 0.072, -0.62);
  const block = new THREE.Group();
  block.position.set(0, 0.002, -0.06);
  g.add(block);
  box(block, M.steel, 0.008, 0.05, 0.008, 0, -0.025, 0.0);
  box(block, M.steel, 0.008, 0.008, 0.12, 0, -0.05, 0.058);
  box(block, M.steel, 0.008, 0.04, 0.008, 0, -0.033, 0.116);
  // The round in his fingers on its way into the breech.
  const round = tube(g, M.brass, 0.0065, 0.064, 0, 0.07, 0.05, 8);
  round.visible = false;
  hand(g, M, 0.004, -0.03, 0.05, 0.4, 0.3, 0);
  hand(g, M, -0.004, -0.004, -0.28, 0.45, -0.6, 0, true);
  const muzzle = new THREE.Object3D();
  muzzle.position.set(0, 0.046, -0.9);
  g.add(muzzle);
  return { group: g, muzzle, block, round, rest: [0.15, -0.172, -0.28], turn: [0.01, 0.045, 0], aim: [0, -0.09, -0.07], reloadPos: [-0.05, 0.02, 0.07], reloadRot: [0.22, 0.42, -0.35] };
}

/** The bowie knife in the fist, the edge down, the point forward. */
function buildKnife(M) {
  const g = new THREE.Group();
  const blade = new THREE.Group();
  g.add(blade);
  box(blade, M.steel, 0.004, 0.038, 0.19, 0, 0.012, -0.13);
  box(blade, M.steel, 0.004, 0.026, 0.07, 0, 0.004, -0.245, 0.22);
  box(blade, M.brass, 0.013, 0.066, 0.012, 0, 0.008, -0.03);
  box(blade, M.walnut, 0.022, 0.03, 0.11, 0, 0.004, 0.03);
  box(blade, M.brass, 0.024, 0.032, 0.012, 0, 0.004, 0.09);
  // The fist round the handle, the arm running back and down out of the picture.
  const fist = new THREE.Group();
  fist.position.set(0, -0.004, 0.03);
  fist.rotation.set(0.5, 0.12, 0);
  g.add(fist);
  box(fist, M.skin, 0.05, 0.05, 0.085, 0, 0, 0);
  box(fist, M.skin, 0.018, 0.02, 0.05, -0.028, 0.02, -0.02);
  box(fist, M.cuff, 0.058, 0.062, 0.04, 0, -0.004, 0.064);
  box(fist, M.sleeve, 0.066, 0.07, 0.38, 0, -0.008, 0.27);
  const muzzle = new THREE.Object3D();
  muzzle.position.set(0, 0.01, -0.28);
  g.add(muzzle);
  return { group: g, muzzle, blade, rest: [0.17, -0.15, -0.34], turn: [0.3, 0.42, -0.2], reloadPos: [0, 0, 0], reloadRot: [0, 0, 0] };
}

const ease = (x) => {
  const c = Math.max(0, Math.min(1, x));
  return c * c * (3 - 2 * c);
};

export function makeViewmodel() {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(54, 16 / 9, 0.01, 12);
  const sun = new THREE.DirectionalLight('#ffffff', 1);
  const hemi = new THREE.HemisphereLight('#ffffff', '#888888', 1);
  const flashLight = new THREE.PointLight('#ffb060', 0, 2.5, 1.6);
  // The room light (Virgil, AD, 2026-12-23): the hands' paint works in steps of a light with a direction, and in the
  // shade there is none, so in a room and at night they went flat and nearly black. One light fixed to the eye, from
  // the upper left and a little behind, in the fill's colour; it is gone in full sun.
  const room = new THREE.DirectionalLight('#ffffff', 0);
  room.position.set(-0.55, 0.75, 0.5);
  // The sun first and the room light second: the metal's paint (steppaint.js) knows them by that order.
  scene.add(sun, sun.target, hemi, flashLight, room, room.target);

  const M = {
    steel: new THREE.MeshStandardMaterial({ color: '#8b8d92', metalness: 0.7, roughness: 0.42 }),
    blued: new THREE.MeshStandardMaterial({ color: '#4a4f5c', metalness: 0.7, roughness: 0.4 }),
    brass: new THREE.MeshStandardMaterial({ color: '#b48a3a', metalness: 0.9, roughness: 0.34 }),
    walnut: new THREE.MeshStandardMaterial({ color: '#4a2812', metalness: 0, roughness: 0.6 }),
    // Dark on paper: the sun here is strong, and these come out as tanned skin, leather and a brown coat.
    skin: new THREE.MeshStandardMaterial({ color: '#7d5239', metalness: 0, roughness: 0.85 }),
    cuff: new THREE.MeshStandardMaterial({ color: '#3d2a1a', metalness: 0, roughness: 0.9 }),
    sleeve: new THREE.MeshStandardMaterial({ color: '#2c2118', metalness: 0, roughness: 1 }),
  };
  const rig = new THREE.Group();
  rig.rotation.order = 'YXZ';
  scene.add(rig);
  const guns = { revolver: buildRevolver(M), rifle: buildRifle(M), shotgun: buildShotgun(M), sawnoff: buildSawnoff(M), longrifle: buildLongrifle(M), knife: buildKnife(M) };
  const kit = { box, tube, hand, buildRevolver };
  Object.assign(guns, { heavy: buildHeavy(M, kit), pair: buildPair(M, kit), derringer: buildDerringer(M, kit), dynamite: buildDynamite(M, kit), oil: buildOil(M, kit), harpoon: buildHarpoon(M, kit), lasso: buildLasso(M, kit), axe: buildAxe(M, kit) });
  // The nine of 2026-12-30: until their files are in.
  for (const id of ['quick', 'marshal', 'nine']) guns[id] = buildHeavy(M, kit);
  guns.thirty = buildRifle(M);
  for (const id of ['broom', 'hayfork', 'hook', 'anchor', 'rocket']) guns[id] = buildAxe(M, kit);
  for (const g of Object.values(guns)) {
    g.group.visible = false;
    rig.add(g.group);
  }

  const st = {
    shown: null,
    raise: 0,
    kickRot: 0,
    kickPos: 0,
    kickSide: 0,
    swayX: 0,
    swayY: 0,
    bob: 0,
    run: 0, // 0 to 1: he sprints with the gun low
    fall: 0,
    dip: 0,
    reloadK: 0,
    jolt: 0,
    flashT: 1,
    shotT: 9,
    altT: 9,
    cylGoal: 0,
    cyl: 0,
    hammer: 0.7,
    breakK: 0,
    swingT: 9, // seconds since a cut or a throw of the knife began
    swingThrow: false,
    swingBack: false,
    blowT: 9, // seconds since a blow with the heavy revolver's barrel began
    wetK: 0, // how much he swims, with the harpoon gun held up
    handT: 9, // and since he threw or laid down a stick, or threw the rope
    handLow: false, // he laid it down
    rightK: 0, // the pair: each gun's own kick
    leftK: 0,
    hideK: 0,
    litK: 0,
    lastYaw: null,
    lastPitch: 0,
    shade: 1,
    sky: 1,
    lamp: 0,
    armed: '', // the level and the belt the files were last asked for
  };
  const sunBase = new THREE.Color();
  let sunPower = 1;
  let roomPower = 5;
  let roomFull = 8;
  let night = false;
  let fillPower = 1;
  const fillSky = new THREE.Color();
  const fillGround = new THREE.Color();
  const q = new THREE.Quaternion();
  const v = new THREE.Vector3();
  const sunDir = new THREE.Vector3(0, 1, 0);

  /** Brings a gun up. `game` and `heard`: the rules said so this step, so the sound of the draw plays with it. */
  function show(id, game = null, heard = false) {
    if (st.shown) {
      guns[st.shown].group.visible = false;
      guns[st.shown].hands?.stop();
    }
    st.shown = id;
    arms.want([id]);
    const g = guns[id];
    g.group.visible = true;
    st.kickRot = 0;
    st.kickPos = 0;
    st.reloadK = 0;
    st.breakK = 0;
    st.swingT = 9;
    st.blowT = 9;
    st.handT = 9;
    st.raise = 0;
    if (g.hands) {
      // A gun with clips of its own comes up by its own draw.
      st.raise = 1;
      g.hands.draw(game, heard);
    }
  }

  // Virgil, AD's guns take the block guns' places, each as soon as its file is in: the six-shooter first, then
  // the others he has or can find, one after another.
  function swapIn(id, real) {
    const was = st.shown === id;
    if (was) st.shown = null;
    guns[id].group.visible = false;
    rig.remove(guns[id].group);
    real.group.visible = false;
    rig.add(real.group);
    guns[id] = real;
    if (was) show(id);
  }
  const arms = loadArms(swapIn);
  loadSixgun((real) => {
    swapIn('revolver', real);
    arms.begin();
  });

  return {
    scene,
    camera,
    /** The light of the level, from its time of day. */
    setLight(def, dir) {
      sunBase.set(def.sun.color);
      sunPower = def.sun.power;
      roomPower = def.stars ? 3.2 : 5; // his numbers: 5 by day, 3.2 at night
      night = !!def.stars;
      // The sun at which it is gone: by day that hour's own full sun (so it is gone in the noon sun too), never
      // more than 8; at night 8, for the moon alone leaves the hand black.
      roomFull = def.stars ? 8 : Math.min(8, def.sun.power);
      fillPower = def.fill.power;
      fillSky.set(def.fill.sky);
      fillGround.set(def.fill.ground);
      sunDir.copy(dir);
    },
    setEnvironment(texture) {
      scene.environment = texture;
      scene.environmentIntensity = 0.55;
    },
    reset() {
      st.shown = null;
      st.raise = 0;
      st.lastYaw = null;
      for (const g of Object.values(guns)) {
        g.group.visible = false;
        g.hands?.stop();
      }
    },
    /** What the rules said this step. `g` is the game as it stands after the step. */
    onEvent(ev, g) {
      if (ev.type === 'weapon') {
        // The gun is in the hand from this step on: it comes up now, with its sound.
        show(ev.weapon, g, true);
        return;
      }
      const held = st.shown ? guns[st.shown] : null;
      if (held?.hands && ev.weapon === st.shown) held.hands.event(ev, g);
      if (ev.type === 'shot') {
        const k = ev.kick;
        if (held?.left) st[ev.alt ? 'leftK' : 'rightK'] += k * 0.07;
        else st.kickRot += k * 0.042;
        st.kickPos += k * 0.011;
        st.kickSide = (((ev.origin[0] * 31 + ev.origin[2] * 17 + st.cylGoal) % 1) - 0.5) * k * 0.012;
        st.flashT = 0;
        st.shotT = 0;
        // A gun with two barrels: the fire leaves by the one that was shot. The fire itself is Virgil, AD's thrown
        // paint, drawn in the world (view.js); here only its light on the hands.
        if (held?.barrel && ev.weapon === st.shown) held.muzzle = held.barrel(ev, g);
        if (held?.cyl) {
          st.hammer = 0;
          st.cylGoal += Math.PI / 3;
          st.altT = ev.alt ? 0 : 9;
        }
      } else if (ev.type === 'reloadRound') {
        st.jolt = 1;
        if (held?.cyl) st.cylGoal += Math.PI / 3;
      } else if (ev.type === 'dry') st.jolt = 0.6;
      else if (ev.type === 'swing' && ev.blow) st.blowT = 0;
      else if (ev.type === 'swing' && ev.weapon === 'lasso') st.handT = 0;
      else if (ev.type === 'thrown' || ev.type === 'stickLaid') {
        if ((st.shown === 'dynamite' && (ev.kind ?? 'stick') === 'stick') || (st.shown === 'oil' && ev.kind === 'oil') || (st.shown === 'rocket' && ev.kind === 'rocket' && !ev.up)) {
          held?.hands?.event(ev, g);
          st.handT = 0;
          st.handLow = ev.type === 'stickLaid';
        }
      } else if (ev.type === 'swing') {
        st.swingT = 0;
        st.swingThrow = !!ev.throw;
        st.swingBack = !!ev.back;
      } else if (ev.type === 'slash') {
        // The blade met something: it stops for a blink.
        if (ev.hit.kind !== 'none') st.jolt = 0.7;
      } else if (ev.type === 'land') st.dip = Math.min(1, ev.speed / 9);
    },
    /**
     * One frame. mainCamera: the world's camera this frame (for the light's direction); lit: 0 in shadow to 1 in
     * the sun; sky: how much sky is overhead; lamp: how much lamplight reaches the eye, 0 to 1.
     */
    update(g, dt, t, mainCamera, lit, sky, lamp = 0) {
      const w = g.weapons;
      const p = g.player;
      const armed = `${g.level.id} ${w.slots}`;
      if (armed !== st.armed) {
        st.armed = armed;
        arms.want([...w.slots, ...g.pickups.filter((k) => k.kind.startsWith('weapon-')).map((k) => k.kind.slice(7))]);
      }
      // With a thing in his arms the gun is put away, and while he swims: his hands are in the water. But not the
      // harpoon gun, the one that shoots in there: it is held up out of it, and it rides on the waves.
      const next = w.swap ? w.swap.to : w.current;
      const want = !p.alive || g.carry !== null || (p.swim && !WEAPONS[next].wet) ? null : next;
      if (want !== st.shown) {
        st.raise -= dt / 0.13;
        if (st.raise <= 0) {
          st.raise = 0;
          if (want && w.swap) {
            // The old gun is down. The new one comes up at the rules' own word (the `weapon` event, above), so
            // that its draw and the sound of it start together.
            if (st.shown) guns[st.shown].group.visible = false;
          } else if (want) show(want);
          else if (st.shown) {
            guns[st.shown].group.visible = false;
            guns[st.shown].hands?.stop();
            st.shown = null;
          }
        }
      } else {
        if (st.shown) guns[st.shown].group.visible = true;
        st.raise = Math.min(1, st.raise + dt / 0.22);
      }

      // The light, turned into the camera's own space.
      q.copy(mainCamera.quaternion).invert();
      st.shade += (lit - st.shade) * Math.min(1, dt * 8);
      st.sky += (sky - st.sky) * Math.min(1, dt * 5);
      sun.position.copy(v.copy(sunDir).applyQuaternion(q).multiplyScalar(4));
      sun.color.copy(sunBase);
      // At night the lamps count too (Virgil, AD, 2026-12-24): in a lamplit room the hands stayed cold and nearly
      // black while the room was orange, and under the moon the skin went grey. Only at night: by day and at dusk
      // the same rule blew out the cuff. Eased a little, so a lamp changing places makes no jump (mine); a lamp's
      // own flicker still shows.
      st.lamp += ((night ? lamp : 0) - st.lamp) * Math.min(1, dt * 20);
      if (night) sun.color.lerp(WHITE, 0.5);
      sun.intensity = sunPower * st.shade;
      hemi.position.copy(v.set(0, 1, 0).applyQuaternion(q));
      // The fill by the same rule as the world's (roofLight in batch.js): under a roof the light from above is
      // the street's, not the sky's.
      const c = st.sky;
      const ka = roofLight.above.value * (1 - c);
      const kb = roofLight.below.value + (1 - roofLight.below.value) * c;
      hemi.color.setRGB(fillSky.r * c + fillGround.r * ka, fillSky.g * c + fillGround.g * ka, fillSky.b * c + fillGround.b * ka);
      hemi.groundColor.setRGB(fillGround.r * kb, fillGround.g * kb, fillGround.b * kb);
      hemi.intensity = fillPower;
      room.color.copy(hemi.color).lerp(WHITE, 0.35);
      room.intensity = roomPower * (1 - Math.min(1, sun.intensity / roomFull));
      if (night) {
        room.color.lerp(LAMP, 0.3 + 0.6 * st.lamp);
        room.intensity *= 1 + 1.4 * st.lamp;
      }
      scene.environmentIntensity = 0.51 + 0.14 * c;
      scene.environmentRotation.setFromQuaternion(q);
      st.flashT += dt;
      // The fire of a shot on the hands; a burning fuse lends them a little, and it flickers.
      flashLight.intensity = st.flashT < 0.07 ? (st.shown === 'derringer' ? 1.2 : 3.5) : w.lit > 0.1 && (st.shown === 'dynamite' || st.shown === 'oil') ? (st.shown === 'oil' ? 0.3 : 0.35) + (st.shown === 'oil' ? 0.12 : 0.3) * Math.abs(Math.sin(Math.floor(t * 24) * 12.9)) : 0;
      if (!st.shown) return;
      const G = guns[st.shown];
      const W = (g.weapons.beat ? WEAPONS_BEAT : WEAPONS)[st.shown];
      // A gun with clips of its own carries its kick and its reload in them; mine do not go on top. The sway of
      // a walk and of the look do.
      const own = G.hands ? 0 : 1;

      // Springs
      st.kickRot *= Math.exp(-dt * 11);
      st.kickPos *= Math.exp(-dt * 13);
      st.kickSide *= Math.exp(-dt * 10);
      st.jolt *= Math.exp(-dt * 12);
      st.dip *= Math.exp(-dt * 7);
      st.shotT += dt;
      st.altT += dt;
      st.swingT += dt;
      st.blowT += dt;
      st.handT += dt;
      st.rightK *= Math.exp(-dt * 11);
      st.leftK *= Math.exp(-dt * 11);
      const reloading = !!w.reload && w.current === st.shown;
      st.reloadK += ((reloading ? 1 : 0) - st.reloadK) * Math.min(1, dt * 9);

      // The lag behind the look, the bob of a walk, the lift of a fall.
      if (st.lastYaw === null) {
        st.lastYaw = p.yaw;
        st.lastPitch = p.pitch;
      }
      let dyaw = p.yaw - st.lastYaw;
      if (dyaw > Math.PI) dyaw -= Math.PI * 2;
      if (dyaw < -Math.PI) dyaw += Math.PI * 2;
      const dpitch = p.pitch - st.lastPitch;
      st.lastYaw = p.yaw;
      st.lastPitch = p.pitch;
      const rate = dt > 0 ? 1 / dt : 0;
      const sx = Math.max(-0.06, Math.min(0.06, -dyaw * rate * 0.011));
      const sy = Math.max(-0.05, Math.min(0.05, dpitch * rate * 0.011));
      st.swayX += (sx - st.swayX) * Math.min(1, dt * 9);
      st.swayY += (sy - st.swayY) * Math.min(1, dt * 9);
      const go = p.onGround ? Math.min(1, p.speed / 5) * (1 + 0.9 * st.run) : 0;
      // Sprinting, the gun is carried lower and turned in; it is up at once for a shot, a cut or a reload.
      const carried = p.sprinting && p.speed > 6 && !reloading && !w.swing && w.lit === null && st.shotT > 0.45;
      st.run += ((carried ? 1 : 0) - st.run) * Math.min(1, dt * (carried ? 7 : 22));
      st.bob += p.speed * dt;
      st.fall += (Math.max(-0.03, Math.min(0.03, -p.vy * 0.004)) - st.fall) * Math.min(1, dt * 8);
      const aim = W.alt.mode === 'aim' ? w.aim : 0;
      const loose = 1 - 0.85 * aim;
      const bx = Math.sin(st.bob * 2.9) * 0.005 * go * loose;
      const by = -Math.abs(Math.sin(st.bob * 2.9)) * 0.006 * go * loose + Math.sin(t * 1.6) * 0.0012 * loose;

      const rest = G.rest;
      const ax = G.aim ? rest[0] + (G.aim[0] - rest[0]) * aim : rest[0];
      const ay = G.aim ? rest[1] + (G.aim[1] - rest[1]) * aim : rest[1];
      const az = G.aim ? rest[2] + (G.aim[2] - rest[2]) * aim : rest[2];
      const up = st.raise * st.raise * (3 - 2 * st.raise);
      const rk = st.reloadK;
      // Put away, a gun with long sleeves goes straight down; the block guns tip their muzzles down as well.
      const down = (1 - up) * (G.hands ? 0.5 : 0.3);
      const tip = (1 - up) * (G.hands ? 0.2 : 0.9);
      rig.position.set(
        ax + bx + st.swayX * 0.25 + (G.reloadPos[0] * rk + st.kickSide * 0.2) * own,
        ay + by + st.fall - st.dip * 0.03 - p.crouch * 0.008 * loose + (G.reloadPos[1] * rk - st.jolt * 0.008) * own - down,
        az + (st.kickPos + G.reloadPos[2] * rk) * own + (1 - up) * 0.06,
      );
      rig.rotation.set(
        G.turn[0] * (1 - aim) + st.swayY + (st.kickRot + G.reloadRot[0] * rk + st.jolt * 0.04) * own - tip,
        G.turn[1] * (1 - aim) + st.swayX * loose + (st.kickSide + G.reloadRot[1] * rk) * own,
        G.turn[2] + p.crouch * 0.05 * loose + G.reloadRot[2] * rk * own - st.swayX * 0.5,
      );

      st.wetK += ((p.swim ? 1 : 0) - st.wetK) * Math.min(1, dt * 5);
      if (st.wetK > 0.001) {
        rig.position.y += (0.035 + 0.008 * Math.sin(t * 1.9)) * st.wetK;
        rig.rotation.x += (0.045 + 0.012 * Math.sin(t * 1.9 - 0.8)) * st.wetK;
        rig.rotation.z += 0.03 * Math.sin(t * 1.3) * st.wetK;
      }
      if (st.run > 0.001) {
        rig.position.y -= 0.022 * st.run;
        rig.rotation.x -= 0.1 * st.run;
        rig.rotation.y += 0.16 * st.run;
      }

      // What the new ones do with the whole hand. Hidden: down and behind him. A blow: up, over, and down.
      st.hideK = W.alt.mode === 'hide' ? w.hide : 0;
      if (st.hideK > 0 && own) {
        const k = ease(st.hideK);
        rig.position.y -= 0.27 * k;
        rig.position.x += 0.1 * k;
        rig.position.z += 0.1 * k;
        rig.rotation.x -= 0.5 * k;
      }
      if (st.blowT < 0.6 && own) {
        const up = st.blowT < 0.12 ? ease(st.blowT / 0.12) : 1 - ease((st.blowT - 0.12) / 0.08);
        const down = st.blowT < 0.12 ? 0 : st.blowT < 0.22 ? ease((st.blowT - 0.12) / 0.1) : 1 - ease((st.blowT - 0.22) / 0.38);
        rig.position.y += 0.09 * up - 0.03 * down;
        rig.position.z += 0.05 * up - 0.24 * down;
        rig.position.x -= 0.1 * down;
        rig.rotation.x += 0.95 * up - 0.55 * down;
        rig.rotation.z += 0.35 * down;
      }

      // The parts that move on their own.
      if (G.hands) {
        G.hands.update(g, dt, aim);
        // The muzzle is asked for this same frame (the flash, the smoke): it must stand where the clip put it.
        rig.updateMatrixWorld(true);
      } else if (G.cyl) {
        // After a careful shot the thumb draws the hammer back; fanning, the other hand slaps it.
        const cockAt = st.altT < 0.3 ? 0.03 : 0.16;
        const goal = st.shotT > cockAt ? 0.7 : 0;
        st.hammer += (goal - st.hammer) * Math.min(1, dt * 22);
        G.hammer.rotation.x = st.hammer;
        st.cyl += (st.cylGoal - st.cyl) * Math.min(1, dt * 16);
        G.cyl.rotation.z = st.cyl;
        const fanning = st.shown === 'revolver' && st.altT < 0.28;
        if (G.left) {
          G.right.rotation.x = st.rightK;
          G.left.rotation.x = st.leftK;
          G.right.position.z = st.rightK * 0.16;
          G.left.position.z = st.leftK * 0.16;
        }
        G.fan.visible = fanning;
        if (fanning) {
          const slap = Math.sin(Math.min(1, st.altT / 0.13) * Math.PI);
          G.fan.position.set(-0.01, 0.085 - slap * 0.02, 0.03 + slap * 0.035);
          G.fan.rotation.set(0.2, 0.1, 0.1);
        }
      } else if (G.lever) {
        // The lever: at the bottom of its swing 0.15 s after the shot, home at 0.36 (Virgil, AD's moments, which
        // Hank, SD's lever sounds are laid on).
        const a = st.shotT < 0.15 ? ease((st.shotT - 0.05) / 0.1) : 1 - ease((st.shotT - 0.15) / 0.21);
        G.lever.rotation.x = -0.95 * a;
        rig.rotation.x -= 0.035 * a * loose;
        rig.rotation.z += 0.05 * a * loose;
      } else if (G.block) {
        // The scoped rifle: the lever drops the block, the case is out, a round goes in, the lever shuts it.
        const k = reloading && w.reload.phase === 'break' ? 1 - w.reload.t / W.reload.time : 0;
        // The block falls at 0.13 of the reload, the round is in at 0.5, the lever is up at 0.7 (the sounds' moments).
        st.breakK += ((k > 0.09 && k < 0.66 ? 1 : 0) - st.breakK) * Math.min(1, dt * 14);
        G.block.rotation.x = -0.9 * st.breakK;
        G.round.visible = k > 0.3 && k < 0.5;
        if (G.round.visible) {
          const u = ease((k - 0.3) / 0.2);
          G.round.position.set(0.03 * (1 - u), 0.07 + 0.04 * (1 - u), 0.1 - 0.09 * u);
        }
      } else if (G.stick) {
        // The stick: held up and back while its fuse burns, then thrown overarm, or set down before his feet.
        const lit = w.lit !== null;
        st.litK += ((lit ? 1 : 0) - st.litK) * Math.min(1, dt * (lit ? 8 : 30));
        rig.position.y += 0.07 * st.litK;
        rig.position.z += 0.07 * st.litK;
        rig.rotation.x += 0.4 * st.litK;
        G.spark.visible = lit;
        if (lit) G.spark.scale.setScalar(G.flame ? 1 + 0.12 * Math.sin(t * 23) + 0.1 * Math.sin(t * 37) : 0.8 + 0.5 * Math.random() + w.lit * 0.25);
        const k = st.handT / 0.5;
        if (k < 1) {
          const go = k < 0.3 ? ease(k / 0.3) : 1 - ease((k - 0.3) / 0.7);
          rig.position.y += (st.handLow ? -0.2 : -0.06) * go;
          rig.position.z -= (st.handLow ? 0.05 : 0.2) * go;
          rig.rotation.x -= (st.handLow ? 0.5 : 1) * go;
        }
        G.stick.visible = lit || (w.mag[st.shown] > 0 && k > 0.55);
      } else if (G.coil) {
        // The rope: the loop goes round over his hand, then the arm is out until it is home.
        const mode = g.rope?.mode;
        G.loop.visible = mode === 'swing';
        if (mode === 'swing') {
          G.loop.position.set(-0.03 + 0.1 * Math.cos(t * 26), 0.19, -0.1 + 0.1 * Math.sin(t * 26));
          rig.position.y += 0.05;
          rig.rotation.x += 0.35;
        }
        st.litK += ((mode && mode !== 'swing' ? 1 : 0) - st.litK) * Math.min(1, dt * 14);
        rig.position.z -= 0.1 * st.litK;
        rig.position.y += 0.035 * st.litK;
        rig.rotation.x -= 0.25 * st.litK;
        if (mode === 'man' || mode === 'thing' || mode === 'load') rig.position.z += 0.09 * Math.sin(Math.min(1, g.rope.t / 0.2) * Math.PI);
        for (let i = 0; i < G.coil.children.length; i++) G.coil.children[i].visible = i < 5 - 3 * st.litK;
      } else if (G.axe) {
        // The ice axe: drawn back over the shoulder, down in front; held in the ice it stays up where it bit.
        const p = g.player;
        st.biteK = (st.biteK ?? 0) + ((p.bite || p.axe ? 1 : 0) - (st.biteK ?? 0)) * Math.min(1, dt * 12);
        const k = st.swingT;
        const back = k < 0.09 ? ease(k / 0.09) : k < 0.2 ? 1 - ease((k - 0.09) / 0.11) : 0;
        const down = k < 0.09 ? 0 : k < 0.2 ? ease((k - 0.09) / 0.11) : k < 0.27 ? 1 : 1 - ease((k - 0.27) / 0.3);
        rig.rotation.x += 0.75 * back - 1.15 * down - 0.6 * st.biteK;
        rig.rotation.z += 0.25 * back + 0.3 * down;
        rig.position.x -= 0.1 * down + 0.05 * st.biteK;
        rig.position.y += 0.12 * back + 0.06 * down + (0.12 + (p.bite ? 0.035 * Math.sin(p.y * 5) : 0)) * st.biteK;
        rig.position.z += 0.06 * back - 0.14 * down - 0.12 * st.biteK;
      } else if (G.blade) {
        // The knife. A cut sweeps across, forehand then backhand; a throw draws back, whips forward and lets go,
        // and the next knife comes up from the belt.
        let inHand = w.mag.knife > 0;
        if (!st.swingThrow && st.swingT < 0.36) {
          const k = st.swingT / 0.36;
          const s = k < 0.14 ? -0.3 * ease(k / 0.14) : k < 0.45 ? -0.3 + 1.3 * ease((k - 0.14) / 0.31) : 1 - ease((k - 0.45) / 0.55);
          const dir = st.swingBack ? -1 : 1;
          const across = st.swingBack ? Math.sin(Math.PI * Math.min(1, k / 0.92)) : 0; // the backhand starts from the left
          rig.position.x += -0.3 * s * dir - 0.26 * across;
          rig.position.y += 0.04 * Math.max(0, s) + 0.02 * across;
          rig.position.z += -0.1 * Math.max(0, s);
          rig.rotation.y += 0.95 * s * dir + 0.35 * across;
          rig.rotation.z += 0.55 * s * dir;
          rig.rotation.x -= 0.2 * Math.max(0, s);
        } else if (st.swingThrow && st.swingT < 0.75) {
          const tt = st.swingT;
          const at = W.alt.at;
          if (tt < at) {
            const b = ease(tt / at);
            rig.position.y += 0.13 * b;
            rig.position.z += 0.1 * b;
            rig.rotation.x += 0.85 * b;
            inHand = true;
          } else if (tt < at + 0.13) {
            const f = ease((tt - at) / 0.13);
            rig.position.y += 0.13 - 0.3 * f;
            rig.position.z += 0.1 - 0.32 * f;
            rig.rotation.x += 0.85 - 1.5 * f;
            inHand = false;
          } else if (tt < 0.45) {
            const d = ease((tt - at - 0.13) / (0.45 - at - 0.13));
            rig.position.y += -0.17 - 0.3 * d;
            rig.position.z += -0.22 + 0.22 * d;
            rig.rotation.x += -0.65 + 0.65 * d;
            inHand = false;
          } else rig.position.y += -0.47 * (1 - ease((tt - 0.45) / 0.3));
        }
        G.blade.visible = inHand;
      } else {
        let open = 0;
        if (reloading && w.reload.phase === 'break') {
          const k = 1 - w.reload.t / W.reload.time;
          // Open at 0.1 of the reload, the shells in at 0.5, shut at 0.73 (the sounds' moments).
          open = k > 0.06 && k < 0.7 ? 1 : 0;
          G.shells.visible = k > 0.46;
        } else G.shells.visible = false;
        st.breakK += (open - st.breakK) * Math.min(1, dt * 14);
        G.barrels.rotation.x = -0.62 * st.breakK;
        if (G.iron) G.iron.visible = w.mag[st.shown] > 0 || st.breakK > 0.5;
      }
      flashLight.position.setFromMatrixPosition(G.muzzle.matrixWorld);
      if (st.shown === 'oil') flashLight.position.add(v.set(-0.03, 0.05, 0.05)); // out of the rag itself, in the middle of its flame
    },
    /** The muzzle the last shot left by: kept with the shot, for two guns have two. */
    mouth: () => (st.shown ? guns[st.shown].muzzle : null),
    /** Where the muzzle (or that one, `mouth`) is on the screen (-1 to 1 each way), for the smoke and the streak of the shot. */
    muzzleOnScreen(out, mouth = null) {
      if (!st.shown) return out.set(0.3, -0.4, 0.5);
      return out.setFromMatrixPosition((mouth ?? guns[st.shown].muzzle).matrixWorld).project(camera);
    },
    /** Virgil, AD's stick of dynamite out of the hand, once his file is in. */
    stick: () => guns.dynamite.loose ?? null,
    /** And his bottle of lamp oil. */
    bottle: () => guns.oil.loose ?? null,
    /** And his rocket. */
    rocket: () => guns.rocket.loose ?? null,
    /** The sights narrow the picture: 1 at the hip down to the gun's zoom. */
    zoom(g) {
      const W = WEAPONS[g.weapons.current];
      if (W.alt.mode !== 'aim') return 1;
      const a = g.weapons.aim;
      if (!W.alt.scope) return 1 + (W.alt.zoom - 1) * a;
      // A telescope: the rifle comes up with the picture a little closer, and the glass brings the rest.
      const up = 1 - 0.2 * Math.min(1, a / 0.6);
      return up + (W.alt.zoom - up) * scopeIn(W, a);
    },
    setAspect(aspect, fov = 54) {
      camera.aspect = aspect;
      camera.fov = fov;
      camera.updateProjectionMatrix();
    },
  };
}
