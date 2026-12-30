// The nine weapons of 2026-12-30 as Wade, GD's stand-ins, each only until Virgil, AD's model is in: the four guns are the painted
// shapes of the heavy revolver and the repeater (assets/models/found) in another tint and with a part of their own; the broom, the
// hayfork, the hook, the anchor and the rocket are made here. One shape serves for what lies on the ground, for the rack at the ranch,
// for the card pictures and, on a borrowed pair of hands (src/view/borrowed.js), for the weapon he holds.
//
// A gun looks along +z with y up and its own middle at the origin, as his shapes do. What is swung stands along +y, the hand at the
// origin and what strikes at the top.

import * as THREE from 'three';

const UP = new THREE.Vector3(0, 1, 0);

/** kit: { mat(colour, metal) → a material, his: { name: geometry } (his shapes), paint (the material they are painted with) } */
export function makeArsenal({ mat, his, paint }) {
  const cache = {};
  const C = (color, metal = 0) => (cache[color + metal] ??= mat(color, metal));
  const M = {
    get steel() { return C('#7f838c', 1); },
    get dark() { return C('#3d414b', 1); },
    get iron() { return C('#4b4744', 1); },
    get brass() { return C('#c0953a', 1); },
    get wood() { return C('#7a4a26'); },
    get pale() { return C('#a87a48'); },
    get straw() { return C('#cf9f4a'); },
    get straw2() { return C('#a97a30'); },
    get red() { return C('#a8301f'); },
    get blue() { return C('#29566a'); },
    get cream() { return C('#e6d3a4'); },
    get rope() { return C('#a08050'); },
  };
  const tints = {};
  const tinted = (hex) => {
    if (tints[hex]) return tints[hex];
    const m = paint.clone();
    m.onBeforeCompile = paint.onBeforeCompile; // (a copy of a material does not take its own light along)
    m.customProgramCacheKey = paint.customProgramCacheKey;
    m.color.set(hex);
    return (tints[hex] = m);
  };
  const add = (g, geometry, material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(geometry, material);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.castShadow = true;
    g.add(m);
    return m;
  };
  const rod = (g, material, r0, r1, h, x, y, z, seg = 10) => add(g, new THREE.CylinderGeometry(r1, r0, h, seg), material, x, y, z);
  const barrel = (g, material, r, l, x, y, z) => add(g, new THREE.CylinderGeometry(r, r, l, 12), material, x, y, z, Math.PI / 2);
  const wire = (g, material, r, points, seg = 18) => add(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), seg, r, 7), material);

  /** One of his guns, tinted and drawn longer or shorter; `fit`: how much wider, higher, longer. */
  const gun = (g, name, hex, fit) => {
    const geometry = his[name];
    if (!geometry) return null;
    geometry.computeBoundingBox();
    const m = add(g, geometry, tinted(hex));
    m.scale.set(...fit);
    const b = geometry.boundingBox;
    return { top: b.max.y * fit[1], front: b.max.z * fit[2], back: b.min.z * fit[2] };
  };

  const MAKE = {
    quick(g) {
      gun(g, 'weapon-heavy', '#f2f0ea', [0.82, 0.86, 0.78]);
    },
    marshal(g) {
      const b = gun(g, 'weapon-heavy', '#8fa3c4', [0.86, 0.94, 0.98]);
      if (!b) return;
      barrel(g, M.dark, 0.0115, 0.17, 0, b.top - 0.026, b.front + 0.07);
      add(g, new THREE.BoxGeometry(0.004, 0.016, 0.012), M.brass, 0, b.top - 0.008, b.front + 0.145);
      g.children.forEach((m) => (m.position.z -= 0.06));
    },
    nine(g) {
      const b = gun(g, 'weapon-heavy', '#b98f6d', [1.06, 0.98, 0.94]);
      if (!b) return;
      barrel(g, M.dark, 0.0165, 0.13, 0, b.top - 0.055, b.front - 0.062);
      barrel(g, M.brass, 0.0185, 0.012, 0, b.top - 0.055, b.front - 0.004);
    },
    thirty(g) {
      const b = gun(g, 'weapon-rifle', '#d8c8a8', [1.12, 1.05, 0.94]);
      if (!b) return;
      barrel(g, M.brass, 0.0165, 0.5, 0, b.top - 0.062, b.front - 0.3);
      for (const z of [0.07, 0.3, 0.52]) barrel(g, M.dark, 0.0185, 0.016, 0, b.top - 0.062, b.front - z);
    },
    broom(g) {
      rod(g, M.pale, 0.014, 0.0125, 0.98, 0, 0.33, 0);
      const head = new THREE.Group();
      head.position.y = 0.95;
      const tuft = add(head, new THREE.CylinderGeometry(0.135, 0.032, 0.36, 14, 1), M.straw);
      tuft.scale.z = 0.42;
      for (let i = 0; i < 15; i++) {
        const a = (i / 14 - 0.5) * 2;
        const s = add(head, new THREE.CylinderGeometry(0.008, 0.012, 0.3 + 0.05 * ((i * 7) % 3), 5), i % 2 ? M.straw2 : M.straw, a * 0.085, 0.045, 0.032 * Math.cos(i * 2.1));
        s.rotation.z = -a * 0.34;
      }
      for (const [y, r] of [[-0.12, 0.05], [-0.04, 0.074]]) add(head, new THREE.TorusGeometry(r, 0.008, 6, 18), M.red, 0, y, 0, Math.PI / 2).scale.y = 0.46;
      g.add(head);
    },
    hayfork(g) {
      rod(g, M.pale, 0.0165, 0.014, 1.0, 0, 0.3, 0);
      rod(g, M.iron, 0.019, 0.015, 0.12, 0, 0.83, 0);
      for (const s of [-1, 0, 1]) wire(g, M.steel, 0.0075, s ? [[0, 0.88, 0], [s * 0.05, 0.9, 0], [s * 0.092, 0.96, 0.012], [s * 0.1, 1.08, 0.03], [s * 0.094, 1.24, 0.028]] : [[0, 0.86, 0], [0, 0.98, 0.014], [0, 1.1, 0.03], [0, 1.27, 0.028]]);
      for (const s of [-1, 0, 1]) add(g, new THREE.ConeGeometry(0.0075, 0.045, 7), M.steel, s * 0.0935, (s ? 1.24 : 1.27) + 0.02, 0.028);
    },
    hook(g) {
      add(g, new THREE.CylinderGeometry(0.0165, 0.0165, 0.13, 10), M.wood, 0, 0, 0, 0, 0, Math.PI / 2);
      for (const s of [-1, 1]) add(g, new THREE.CylinderGeometry(0.0185, 0.0185, 0.012, 10), M.brass, s * 0.062, 0, 0, 0, 0, Math.PI / 2);
      wire(g, M.steel, 0.0085, [[0, 0, 0], [0, 0.08, 0], [0, 0.17, 0], [0, 0.235, 0.012], [0, 0.275, 0.055], [0, 0.262, 0.11], [0, 0.215, 0.137], [0, 0.165, 0.128]], 30);
      add(g, new THREE.ConeGeometry(0.0085, 0.045, 7), M.steel, 0, 0.147, 0.1215, Math.PI + 0.3);
    },
    anchor(g) {
      rod(g, M.iron, 0.023, 0.03, 0.8, 0, 0.32, 0);
      add(g, new THREE.TorusGeometry(0.055, 0.011, 7, 18), M.iron, 0, -0.13, 0);
      add(g, new THREE.CylinderGeometry(0.02, 0.02, 0.42, 9), M.wood, 0, -0.03, 0, 0, 0, Math.PI / 2);
      for (const x of [-0.17, 0.17]) add(g, new THREE.CylinderGeometry(0.0235, 0.0235, 0.018, 9), M.dark, x, -0.03, 0, 0, 0, Math.PI / 2);
      wire(g, M.iron, 0.027, [[-0.27, 0.53, 0], [-0.2, 0.66, 0], [-0.1, 0.725, 0], [0, 0.75, 0], [0.1, 0.725, 0], [0.2, 0.66, 0], [0.27, 0.53, 0]], 26);
      for (const s of [-1, 1]) {
        const fluke = add(g, new THREE.ConeGeometry(0.075, 0.17, 4), M.dark, s * 0.275, 0.5, 0, 0, 0, s * 2.62);
        fluke.scale.z = 0.4;
        fluke.rotation.order = 'ZYX';
      }
      wire(g, M.rope, 0.012, [[0.05, -0.16, 0], [0.02, -0.2, 0.02], [-0.03, -0.17, 0.03], [0, -0.1, 0.04], [0.035, -0.02, 0.035], [-0.03, 0.03, 0.035]], 26);
    },
    rocket(g) {
      rod(g, M.pale, 0.007, 0.007, 0.62, 0.03, -0.02, 0, 6);
      rod(g, M.red, 0.036, 0.036, 0.23, 0, 0.23, 0, 14);
      for (const y of [0.14, 0.2, 0.26, 0.32]) rod(g, y === 0.2 || y === 0.32 ? M.blue : M.cream, 0.0375, 0.0375, 0.022, 0, y, 0, 14);
      add(g, new THREE.ConeGeometry(0.05, 0.1, 14), M.blue, 0, 0.395, 0);
      wire(g, M.rope, 0.004, [[0, 0.115, 0], [-0.012, 0.09, 0.01], [-0.005, 0.06, 0.02]], 8);
    },
  };

  return {
    has: (id) => !!MAKE[id],
    /** The shape of one of the nine as a group, or null when it is none of them. */
    make(id) {
      if (!MAKE[id]) return null;
      const g = new THREE.Group();
      MAKE[id](g);
      return g;
    },
    /** Turned so that what is swung lies along +z, as the guns do, about its own middle: for the ground, the rack and the cards. */
    lay(id) {
      const inner = this.make(id);
      if (!inner) return null;
      const g = new THREE.Group();
      g.add(inner);
      if (!['quick', 'marshal', 'nine', 'thirty'].includes(id)) inner.quaternion.setFromUnitVectors(UP, new THREE.Vector3(0, 0, 1));
      const b = new THREE.Box3().setFromObject(inner);
      inner.position.sub(b.getCenter(new THREE.Vector3()));
      return g;
    },
  };
}

/** How each floats where it lies to be found: turned about x, and how many times its size. */
export const FLOAT = { quick: [-0.35, 1.75], marshal: [-0.35, 1.45], nine: [-0.35, 1.7], thirty: [-0.35, 1], broom: [-0.6, 0.9], hayfork: [-0.6, 0.85], hook: [-0.7, 2], anchor: [-1.1, 0.95], rocket: [-0.9, 1.1] };
