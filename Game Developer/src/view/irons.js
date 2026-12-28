// The irons of the harpoon gun out of the barrel: one flies from the mouth to where the ball already is (the rules strike at
// once), stands trembling in wood or stone, and stays a while. His and Enoch Tarr's alike. The shape is Virgil, AD's (iron.js).

import * as THREE from 'three';
import { stepLit } from './batch.js';
import { IRON, ironShape } from '../../assets/models/harpoon/iron.js';

const SPEED = 95; // metres a second: seen, and still at once
const STAY = 45;
const MOST = 16;
export { IRON };

let shape = null;
let paint = null;
/** The iron: along +z with its point at the origin, two barbs, and at its tail the ring for the line. */
export function buildIron() {
  shape ??= ironShape(THREE);
  paint ??= stepLit(new THREE.MeshLambertMaterial({ vertexColors: true }));
  const iron = new THREE.Mesh(shape, paint);
  iron.castShadow = true;
  return iron;
}

export function makeIrons(scene) {
  const group = new THREE.Group();
  group.name = 'irons';
  scene.add(group);
  const list = [];
  const at = new THREE.Vector3();
  let n = 0;
  /** from, to: [x, y, z]; `stands`: it is in something, and stays there. */
  function fly(from, to, stands) {
    let it = list.length < MOST ? null : list[n++ % MOST];
    if (!it) {
      it = { root: buildIron() };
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
