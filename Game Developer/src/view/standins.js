// The five new weapons in his hand (Robin, 2026-12-27) as boxes and tubes: Wade, GD's stand-ins, each only until Virgil,
// AD's model is in. The same form as the other block guns (src/view/viewmodel.js), which hands its helpers over:
//   group    the whole of it; muzzle: where the fire leaves
//   cyl, hammer, fan   a revolver's; barrels, shells: a gun that breaks open
//   rest, turn         where it is held in the gun camera; reloadPos, reloadRot: how it leans while it is loaded
// and what is new:
//   right, left        the two guns of the pair, each kicking on its own; barrel(ev): whose fire it was
//   stick, spark       the dynamite and the end of its fuse, seen while it burns
//   coil, loop         the rope in his hand, and the loop that swings before it is thrown

import * as THREE from 'three';

const at = (x, y, z) => {
  const o = new THREE.Object3D();
  o.position.set(x, y, z);
  return o;
};

/** kit: { box, tube, hand, buildRevolver } of viewmodel.js. */
export function buildHeavy(M, kit) {
  const g = new THREE.Group();
  const r = kit.buildRevolver(M, false);
  r.group.scale.set(1.24, 1.2, 1.42);
  g.add(r.group);
  kit.hand(g, M, 0.004, -0.044, 0.05, 0.42, 0.3, 0);
  return { ...r, group: g, rest: [0.15, -0.14, -0.36] };
}

export function buildPair(M, kit) {
  const g = new THREE.Group();
  const right = kit.buildRevolver(M);
  const left = kit.buildRevolver(M, false);
  kit.hand(left.group, M, -0.004, -0.034, 0.038, 0.42, -0.3, 0, true);
  left.group.position.x = -0.33;
  left.group.rotation.y = -0.13;
  right.group.position.x = 0.03;
  g.add(right.group, left.group);
  return { group: g, muzzle: right.muzzle, cyl: right.cyl, hammer: right.hammer, fan: right.fan, right: right.group, left: left.group, barrel: (ev) => (ev.alt ? left.muzzle : right.muzzle), rest: right.rest, turn: right.turn, reloadPos: [0, -0.12, 0.04], reloadRot: [0.9, 0, 0] };
}

export function buildDerringer(M, kit) {
  const g = new THREE.Group();
  const barrels = new THREE.Group();
  barrels.position.set(0, 0.014, -0.03);
  g.add(barrels);
  kit.tube(barrels, M.steel, 0.0105, 0.075, 0, 0.028, -0.036);
  kit.tube(barrels, M.steel, 0.0105, 0.075, 0, 0.006, -0.036);
  kit.box(barrels, M.steel, 0.004, 0.01, 0.07, 0, 0.017, -0.036);
  kit.box(barrels, M.brass, 0.003, 0.006, 0.006, 0, 0.041, -0.068);
  const shells = new THREE.Group();
  barrels.add(shells);
  kit.tube(shells, M.brass, 0.008, 0.02, 0, 0.028, 0.012, 8);
  kit.tube(shells, M.brass, 0.008, 0.02, 0, 0.006, 0.012, 8);
  shells.visible = false;
  kit.box(g, M.steel, 0.021, 0.042, 0.036, 0, 0.026, -0.012);
  kit.box(g, M.steel, 0.007, 0.018, 0.008, 0, 0.054, 0.004, -0.4);
  kit.box(g, M.steel, 0.004, 0.012, 0.004, 0, -0.002, -0.014, 0.3);
  kit.box(g, M.cuff, 0.022, 0.056, 0.03, 0, -0.012, 0.024, -0.5);
  kit.hand(g, M, 0.004, -0.03, 0.034, 0.42, 0.3, 0);
  const muzzle = at(0, 0.04, -0.12);
  g.add(muzzle);
  return { group: g, muzzle, barrels, shells, rest: [0.12, -0.115, -0.32], turn: [0.02, 0.06, 0], reloadPos: [-0.05, 0.03, 0.02], reloadRot: [0.4, 0.3, 0.3] };
}

export function buildDynamite(M, kit) {
  const g = new THREE.Group();
  const stick = new THREE.Group();
  g.add(stick);
  stick.rotation.x = -0.25;
  stick.scale.setScalar(0.8);
  const paper = new THREE.MeshStandardMaterial({ color: '#8d2b1e', roughness: 0.9 });
  for (const [x, z] of [[-0.013, 0.007], [0.013, 0.007], [0, -0.015]]) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.0125, 0.0125, 0.17, 10), paper);
    m.position.set(x, 0.045, z);
    stick.add(m);
  }
  const cord = new THREE.MeshStandardMaterial({ color: '#b39a6c', roughness: 1 });
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.031, 0.031, 0.014, 12), cord);
  band.position.y = 0.09;
  stick.add(band);
  const fuse = new THREE.Mesh(new THREE.CylinderGeometry(0.0028, 0.0028, 0.07, 5), cord);
  fuse.position.set(0.008, 0.16, 0);
  fuse.rotation.z = -0.25;
  stick.add(fuse);
  const spark = new THREE.Group();
  spark.position.set(0.017, 0.196, 0);
  for (const [r, c, o] of [[0.006, '#fff3c4', 1], [0.013, '#ffb347', 0.55], [0.026, '#ff7a1e', 0.22]]) spark.add(new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), new THREE.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false })));
  spark.visible = false;
  stick.add(spark);
  kit.hand(g, M, 0.004, -0.012, 0.012, 0.3, 0.3, 0);
  const muzzle = at(0, 0.18, -0.03);
  g.add(muzzle);
  return { group: g, muzzle, stick, spark, rest: [0.14, -0.13, -0.36], turn: [0.05, 0.1, 0], reloadPos: [0, 0, 0], reloadRot: [0, 0, 0] };
}

/** Lamp oil: a square brown bottle, a rag in its neck, and the flame on the rag. A stand-in until Virgil, AD's is in. */
export function bottleOfOil(material = (o) => new THREE.MeshStandardMaterial({ roughness: 0.9, ...o })) {
  const g = new THREE.Group();
  const glass = material({ color: '#5a3512', roughness: 0.25 });
  const add = (geo, mat, y) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.y = y;
    g.add(m);
    return m;
  };
  add(new THREE.CylinderGeometry(0.034, 0.036, 0.12, 10), glass, 0);
  add(new THREE.CylinderGeometry(0.014, 0.034, 0.03, 10), glass, 0.075);
  add(new THREE.CylinderGeometry(0.013, 0.013, 0.035, 8), glass, 0.105);
  add(new THREE.CylinderGeometry(0.035, 0.035, 0.05, 10, 1, true), material({ color: '#cdb98c' }), -0.005).scale.set(1.04, 1, 1.04);
  const rag = add(new THREE.CylinderGeometry(0.011, 0.016, 0.055, 6), material({ color: '#a89a80', roughness: 1 }), 0.142);
  rag.rotation.z = 0.35;
  return g;
}

export function buildOil(M, kit) {
  const g = new THREE.Group();
  const stick = bottleOfOil();
  g.add(stick);
  stick.rotation.x = -0.25;
  stick.scale.setScalar(0.62);
  const spark = new THREE.Group();
  spark.position.set(-0.012, 0.165, 0);
  for (const [r, h, c, o] of [[0.006, 0.03, '#fff3c4', 1], [0.011, 0.05, '#ffb347', 0.6], [0.017, 0.072, '#ff7a1e', 0.28]]) {
    const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), new THREE.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, depthWrite: false }));
    m.position.y = h / 2;
    spark.add(m);
  }
  spark.visible = false;
  stick.add(spark);
  kit.hand(g, M, 0.004, -0.03, 0.012, 0.3, 0.3, 0);
  const muzzle = at(0, 0.18, -0.03);
  g.add(muzzle);
  return { group: g, muzzle, stick, spark, flame: true, rest: [0.16, -0.17, -0.42], turn: [0.05, 0.1, 0], reloadPos: [0, 0, 0], reloadRot: [0, 0, 0] };
}

export function buildLasso(M, kit) {
  const g = new THREE.Group();
  const hemp = new THREE.MeshStandardMaterial({ color: '#a98452', roughness: 1 });
  const coil = new THREE.Group();
  g.add(coil);
  for (let i = 0; i < 5; i++) {
    const t = new THREE.Mesh(new THREE.TorusGeometry(0.078 + 0.004 * (i % 3), 0.0062, 6, 26), hemp);
    t.position.set(-0.008 + i * 0.006, -0.085 + 0.004 * (i % 2), -0.01 + 0.004 * (i % 3));
    t.rotation.set(0.1 * (i - 2) * 0.4, Math.PI / 2 + 0.05 * (i - 2), 0);
    coil.add(t);
  }
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.006, 6, 30), hemp);
  loop.position.set(-0.05, 0.16, -0.12);
  loop.rotation.x = 1.35;
  loop.visible = false;
  g.add(loop);
  kit.hand(g, M, 0.004, -0.012, 0.012, 0.35, 0.3, 0);
  const muzzle = at(-0.01, 0.01, -0.05);
  g.add(muzzle);
  return { group: g, muzzle, coil, loop, rest: [0.15, -0.1, -0.38], turn: [0.02, 0.12, 0], reloadPos: [0, 0, 0], reloadRot: [0, 0, 0] };
}

/** The ice axe: an ash shaft, a head with a long pick before and an adze behind. */
export function buildAxe(M, kit) {
  const g = new THREE.Group();
  const axe = new THREE.Group();
  g.add(axe);
  axe.scale.set(0.86, 0.8, 0.86);
  const ash = new THREE.MeshStandardMaterial({ color: '#8a6238', roughness: 0.75 });
  kit.box(axe, ash, 0.022, 0.46, 0.03, 0, 0.13, 0);
  kit.box(axe, M.cuff, 0.026, 0.13, 0.034, 0, 0.0, 0);
  kit.box(axe, M.steel, 0.028, 0.05, 0.05, 0, 0.345, 0);
  // The pick: three lengths, each a little lower and thinner than the last.
  kit.box(axe, M.steel, 0.016, 0.036, 0.08, 0, 0.35, -0.06, -0.08);
  kit.box(axe, M.steel, 0.012, 0.026, 0.08, 0, 0.338, -0.132, -0.24);
  kit.box(axe, M.steel, 0.008, 0.015, 0.07, 0, 0.314, -0.198, -0.42);
  kit.box(axe, M.steel, 0.06, 0.012, 0.075, 0, 0.348, 0.055, 0.12);
  kit.box(axe, M.brass, 0.028, 0.012, 0.036, 0, -0.1, 0);
  kit.hand(g, M, 0.004, -0.012, 0.012, 0.3, 0.3, 0);
  const muzzle = at(0, 0.3, -0.24);
  g.add(muzzle);
  return { group: g, muzzle, axe, rest: [0.215, -0.225, -0.5], turn: [-0.28, 0.32, -0.16], reloadPos: [0, 0, 0], reloadRot: [0, 0, 0] };
}

/** The harpoon gun: one wide short barrel that breaks open, a heavy stock, and the iron standing out of its mouth. */
export function buildHarpoon(kitM, kit) {
  // Wet river iron, not polished: with a low sun behind him the bright steel of the other stand-ins burnt out white.
  const dull = (color, metalness = 0.15) => new THREE.MeshStandardMaterial({ color, metalness, roughness: 0.82 });
  const M = { ...kitM, steel: dull('#66645f'), brass: dull('#8a672c', 0.25), blued: dull('#2b2f36'), walnut: dull('#5a3420', 0) };
  const g = new THREE.Group();
  kit.box(g, M.steel, 0.04, 0.058, 0.1, 0, 0.022, -0.06);
  kit.box(g, M.brass, 0.042, 0.016, 0.1, 0, -0.004, -0.06);
  kit.box(g, M.steel, 0.008, 0.022, 0.011, 0, 0.058, -0.016, -0.3);
  kit.box(g, M.steel, 0.008, 0.003, 0.05, 0, -0.012, -0.02);
  kit.box(g, M.walnut, 0.038, 0.066, 0.32, 0, -0.018, 0.15, 0.16);
  const barrels = new THREE.Group();
  barrels.position.set(0, 0.014, -0.112);
  g.add(barrels);
  kit.tube(barrels, M.blued, 0.0245, 0.36, 0, 0.026, -0.18);
  for (const z of [-0.03, -0.2, -0.345]) kit.tube(barrels, M.brass, 0.0285, 0.022, 0, 0.026, z);
  kit.box(barrels, M.walnut, 0.05, 0.034, 0.2, 0, -0.008, -0.13);
  // The drum the line is wound on, under the barrel.
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.05, 12), new THREE.MeshStandardMaterial({ color: '#b08c58', roughness: 1 }));
  drum.rotation.z = Math.PI / 2;
  drum.position.set(0, -0.034, -0.255);
  barrels.add(drum);
  for (const x of [-0.029, 0.029]) {
    const side = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.006, 12), M.brass);
    side.rotation.z = Math.PI / 2;
    side.position.set(x, -0.034, -0.255);
    barrels.add(side);
  }
  const iron = new THREE.Group();
  barrels.add(iron);
  kit.tube(iron, M.steel, 0.0095, 0.16, 0, 0.026, -0.43, 8);
  const point = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.09, 4), M.steel);
  point.rotation.x = -Math.PI / 2;
  point.position.set(0, 0.026, -0.55);
  iron.add(point);
  for (const s of [-1, 1]) kit.box(iron, M.steel, 0.006, 0.01, 0.07, s * 0.018, 0.026, -0.49).rotation.y = s * 0.35;
  const shells = new THREE.Group();
  barrels.add(shells);
  kit.tube(shells, M.brass, 0.021, 0.055, 0, 0.026, 0.014, 10);
  shells.visible = false;
  kit.hand(g, M, 0.004, -0.028, 0.04, 0.4, 0.3, 0);
  const left = kit.hand(barrels, M, -0.004, -0.03, -0.14, 0.45, -0.6, 0, true);
  const muzzle = at(0, 0.026, -0.4);
  barrels.add(muzzle);
  return { group: g, muzzle, barrels, shells, left, iron, rest: [0.155, -0.175, -0.36], turn: [0.01, 0.05, 0], reloadPos: [-0.03, 0.005, 0.03], reloadRot: [0.12, 0.36, 0.3] };
}
