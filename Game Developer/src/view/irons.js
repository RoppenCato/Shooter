// The irons of the harpoon gun out of the barrel: one flies from the mouth to where the ball already is (the rules strike at
// once), stands trembling in wood or stone, and stays a while. His and Enoch Tarr's alike. Wade, GD's stand-in.

import * as THREE from 'three';
import { stepLit } from './batch.js';

const SPEED = 95; // metres a second: seen, and still at once
const STAY = 45;
const MOST = 16;
export const IRON = 1.05; // its length

/** The iron: a shaft along +z with its point at the origin, two barbs and a ring for the line. */
export function buildIron(steel, wood) {
  const g = new THREE.Group();
  const add = (geo, mat, x, y, z, rx = 0, ry = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, 0);
    m.castShadow = true;
    g.add(m);
  };
  add(new THREE.ConeGeometry(0.022, 0.14, 4), steel, 0, 0, -0.07, Math.PI / 2);
  for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.008, 0.012, 0.13), steel, s * 0.026, 0, -0.17, 0, -s * 0.32);
  add(new THREE.CylinderGeometry(0.0095, 0.0095, 0.42, 6), steel, 0, 0, -0.33, Math.PI / 2);
  add(new THREE.CylinderGeometry(0.015, 0.013, 0.5, 6), wood, 0, 0, -0.78, Math.PI / 2);
  add(new THREE.TorusGeometry(0.02, 0.005, 5, 10), steel, 0, 0, -IRON);
  return g;
}

export function makeIrons(scene) {
  const group = new THREE.Group();
  group.name = 'irons';
  scene.add(group);
  const steel = stepLit(new THREE.MeshLambertMaterial({ color: '#8d9096' }));
  const wood = stepLit(new THREE.MeshLambertMaterial({ color: '#8a6238' }));
  const list = [];
  const at = new THREE.Vector3();
  let n = 0;
  /** from, to: [x, y, z]; `stands`: it is in something, and stays there. */
  function fly(from, to, stands) {
    let it = list.length < MOST ? null : list[n++ % MOST];
    if (!it) {
      it = { root: buildIron(steel, wood) };
      group.add(it.root);
      list.push(it);
    }
    const d = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
    const l = Math.hypot(...d) || 1;
    Object.assign(it, { from: [...from], dir: d.map((v) => v / l), far: l, stands, t: 0, live: true });
    it.root.visible = true;
  }
  return {
    fly,
    reset() {
      for (const it of list) { it.live = false; it.root.visible = false; }
    },
    update(dt) {
      for (const it of list) {
        if (!it.live) continue;
        it.t += dt;
        const gone = it.t * SPEED;
        const there = gone >= it.far;
        if ((there && !it.stands) || it.t > STAY) { it.live = false; it.root.visible = false; continue; }
        const k = Math.min(gone, it.far) + (there ? 0.12 : 0);
        it.root.position.set(it.from[0] + it.dir[0] * k, it.from[1] + it.dir[1] * k, it.from[2] + it.dir[2] * k);
        at.set(it.dir[0], it.dir[1], it.dir[2]).add(it.root.position);
        it.root.lookAt(at);
        const since = it.t - it.far / SPEED;
        if (there && since < 0.7) it.root.rotateX(0.05 * Math.exp(-since * 7) * Math.sin(since * 95));
      }
    },
  };
}
