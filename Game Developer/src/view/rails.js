// A track with its cart (a level's "rails" and the lift with "rail": true): the irons, the sleepers, the frames it stands on, and
// the ore cart. Robin, 2026-12-27: "Would be cool with a cart that goes into the mountain also." Wade, GD's stand-in until
// Virgil, AD's; the sizes are his: irons 0.75 m apart, the cart 1.3 by 1.9 m, its sides 0.9 m over the rails.

import * as THREE from 'three';
import { Batch } from './batch.js';
import { beam } from './beam.js';

const BEAM = [0.78, 0.6, 0.48];
const DARK = [0.6, 0.46, 0.38];
const IRON = [1.9, 1.5, 1.3]; // a little rust in it
const TUB = [2.6, 1.9, 1.5]; // the tub's plates, rusty, so that its inside is not a black hole
const RIB = [1.2, 1.05, 1.0];
const WORN = [3.4, 3.4, 3.6];

export function buildRails(level, batch) {
  for (const [id, R] of Object.entries(level.rails ?? {})) {
    const l = level.lifts.find((o) => o.id === id);
    if (!l) continue;
    const P = l.wayOf.points;
    const side = P.map((p, i) => {
      const [a, b] = [P[Math.max(0, i - 1)], P[Math.min(P.length - 1, i + 1)]];
      const d = Math.hypot(b.x - a.x, b.z - a.z) || 1;
      return [-(b.z - a.z) / d, (b.x - a.x) / d];
    });
    const at = (i, s, y) => [P[i].x + side[i][0] * s, P[i].y - R.under + y, P[i].z + side[i][1] * s];
    for (let i = 1; i < P.length; i++) {
      for (const s of [-0.375, 0.375]) {
        beam(batch, 'iron', at(i - 1, s, -0.05), at(i, s, -0.05), 0.06, 0.1, WORN);
        beam(batch, 'darkWood', at(i - 1, s * 1.35, -0.3), at(i, s * 1.35, -0.3), 0.16, 0.24, DARK);
      }
      const lean = ((i * 7919) % 13) / 130 - 0.05;
      beam(batch, 'darkWood', at(i, -0.78 - lean, -0.14), at(i, 0.78 - lean, -0.14), 0.2, 0.1, i % 3 ? BEAM : DARK);
    }
    // The frames: two legs that spread, a cap over them, and crosses between.
    for (const b of R.bents) {
      const [sx, sz] = [Math.cos(b.yaw), -Math.sin(b.yaw)];
      const spread = Math.min(b.spread ?? 0.5, 0.05 * (b.y - b.foot));
      const leg = (s, y) => [b.x + s * sx * (0.7 + (spread * (b.y - y)) / Math.max(0.1, b.y - b.foot)), y, b.z + s * sz * (0.7 + (spread * (b.y - y)) / Math.max(0.1, b.y - b.foot))];
      beam(batch, 'darkWood', [b.x - sx * 1.05, b.y - 0.02, b.z - sz * 1.05], [b.x + sx * 1.05, b.y - 0.02, b.z + sz * 1.05], 0.26, 0.26, BEAM);
      for (const s of [-1, 1]) beam(batch, 'darkWood', leg(s, b.y - 0.1), leg(s, b.foot - 0.1), 0.24, 0.24, BEAM);
      const tall = b.foot < 0; // out over the cloud: taller bays, crossed both ways
      const n = Math.max(1, Math.round((b.y - b.foot) / (tall ? 5 : 2.4)));
      for (let i = 0; i < n; i++) {
        const [hi, lo] = [b.y - 0.2 - ((b.y - b.foot - 0.4) * i) / n, b.y - 0.2 - ((b.y - b.foot - 0.4) * (i + 1)) / n];
        if (hi - lo < 0.8) continue;
        beam(batch, 'darkWood', leg(i % 2 ? 1 : -1, hi), leg(i % 2 ? -1 : 1, lo), 0.12, 0.16, DARK);
        if (tall) beam(batch, 'darkWood', leg(i % 2 ? -1 : 1, hi), leg(i % 2 ? 1 : -1, lo), 0.12, 0.16, DARK);
        if (i) beam(batch, 'darkWood', leg(-1.12, hi), leg(1.12, hi), 0.14, 0.18, DARK);
      }
    }
    // Timbers along, from one tall frame to the next.
    for (let i = 1; i < R.bents.length; i++) {
      const [a, b] = [R.bents[i - 1], R.bents[i]];
      if (Math.hypot(a.x - b.x, a.z - b.z) > 6 || Math.min(a.y - a.foot, b.y - b.foot) < 12) continue;
      const on = (c, s, y) => {
        const out = 0.7 + (Math.min(c.spread ?? 0.5, 0.05 * (c.y - c.foot)) * (c.y - y)) / (c.y - c.foot);
        return [c.x + s * Math.cos(c.yaw) * out, y, c.z - s * Math.sin(c.yaw) * out];
      };
      for (let y = Math.min(a.y, b.y) - 5, n = 0; y > Math.max(a.foot, b.foot, 6) + 2; y -= 5, n++) for (const s of [-1, 1]) {
        beam(batch, 'darkWood', on(a, s, y), on(b, s, y), 0.14, 0.2, DARK);
        if (n % 2) beam(batch, 'darkWood', on(a, s, y), on(b, s, y + 5), 0.1, 0.14, DARK);
      }
    }
    // The timber it stops before.
    const e = P[P.length - 1];
    beam(batch, 'darkWood', [e.x - 1.9, e.y - R.under + 0.6, e.z - 0.7], [e.x - 1.9, e.y - R.under + 0.6, e.z + 0.7], 0.3, 0.3, BEAM);
  }
}

/** The ore cart, facing north, its floor's middle at 0. `under`: how high its floor is over the irons. */
export function buildOreCart(under, mats) {
  const group = new THREE.Group();
  group.rotation.order = 'YXZ';
  const O = { sky: 0.62 };
  const body = new Batch(() => 0.62);
  const top = 0.62;
  const [w, l] = [0.62, 0.95];
  // The tub: iron plates that lean out a little, with ribs and a rim.
  const plate = (a, b, h, t) => beam(body, 'iron', a, b, t, h, TUB, 0.95);
  for (const s of [-1, 1]) {
    plate([s * w, top / 2, -l], [s * w, top / 2, l], top, 0.05);
    for (const z of [-l + 0.06, -0.32, 0.32, l - 0.06]) body.box('iron', s * w - 0.045 + s * 0.03, 0, z - 0.035, s * w + 0.045 + s * 0.03, top, z + 0.035, { ...O, tint: RIB });
    body.box('iron', s * w - 0.05, top - 0.02, -l - 0.03, s * w + 0.05, top + 0.05, l + 0.03, { ...O, tint: WORN });
  }
  plate([-w, top / 2, l], [w, top / 2, l], top, 0.05);
  body.box('iron', -w, top - 0.02, l - 0.05, w, top + 0.05, l + 0.05, { ...O, tint: WORN });
  body.box('planks', -w, -0.08, -l, w, 0, l, { ...O, tint: [0.66, 0.54, 0.46] });
  body.box('darkWood', -0.42, -0.24, -l - 0.12, -0.26, -0.08, l + 0.12, { ...O, tint: DARK });
  body.box('darkWood', 0.26, -0.24, -l - 0.12, 0.42, -0.08, l + 0.12, { ...O, tint: DARK });
  // A plank to sit on, a sack of nothing in particular behind it, and the lamp on its bow.
  body.box('planks', -w + 0.03, 0.22, 0.5, w - 0.03, 0.28, 0.82, { ...O, tint: [0.8, 0.66, 0.54] });
  beam(body, 'iron', [0.36, top, -l + 0.04], [0.36, top + 0.2, -l - 0.1], 0.03, 0.03, IRON, 0.62);
  body.box('glow', 0.29, top - 0.06, -l - 0.19, 0.43, top + 0.13, -l - 0.05, { ...O, tint: [2.4, 1.6, 0.8] });
  body.box('iron', 0.27, top + 0.13, -l - 0.21, 0.45, top + 0.18, -l - 0.03, { ...O, tint: IRON });
  body.box('iron', 0.27, top - 0.11, -l - 0.21, 0.45, top - 0.06, -l - 0.03, { ...O, tint: IRON });
  for (const m of body.build(mats)) group.add(m);
  // The front that falls down where it stops.
  const gate = new Batch(() => 0.62);
  gate.box('iron', -w, 0, -0.025, w, top, 0.025, { sky: 0.95, tint: TUB });
  gate.box('iron', -w, top - 0.02, -0.05, w, top + 0.05, 0.05, { ...O, tint: WORN });
  for (const x of [-0.3, 0.3]) gate.box('iron', x - 0.035, 0, -0.06, x + 0.035, top, 0.05, { ...O, tint: RIB });
  const hinge = new THREE.Group();
  for (const m of gate.build(mats)) hinge.add(m);
  hinge.position.z = -l;
  group.add(hinge);
  // Four wheels, two axles.
  const r = under - 0.24;
  const wheels = [];
  for (const z of [-0.6, 0.6]) {
    const b = new Batch(() => 0.62);
    for (const s of [-1, 1]) {
      b.add('iron', new THREE.CylinderGeometry(r, r, 0.07, 14).rotateZ(Math.PI / 2), new THREE.Matrix4().setPosition(s * 0.375, 0, 0), { ...O, tint: IRON });
      b.add('iron', new THREE.CylinderGeometry(r + 0.04, r + 0.04, 0.025, 14).rotateZ(Math.PI / 2), new THREE.Matrix4().setPosition(s * 0.325, 0, 0), { ...O, tint: WORN });
      b.box('iron', s * 0.42 - 0.02, -r * 0.8, -0.03, s * 0.42 + 0.02, r * 0.8, 0.03, { ...O, tint: WORN });
    }
    b.box('iron', -0.46, -0.03, -0.03, 0.46, 0.03, 0.03, { ...O, tint: IRON });
    const g = new THREE.Group();
    for (const m of b.build(mats)) g.add(m);
    g.position.set(0, r - under, z);
    group.add(g);
    wheels.push(g);
  }
  return { group, hinge, out: -1, wheels, r };
}
