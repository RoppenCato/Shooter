// The lasso's rope in the world, from his hand to where the loop is (g.rope, src/sim/hands.js): a thin band that always
// turns its side to the eye, hanging a little when it is slack, with the loop at its end. Wade, GD's; the coil in his
// hand is Virgil, AD's (src/view/tricks.js).

import * as THREE from 'three';
import { stepLit } from './batch.js';
import { ROPE_HOME } from './tricks.js';
import { buildIron, IRON } from './irons.js';

const FLAT = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2);
const PARTS = 22;
const WIDE = 0.016; // half of the rope, in metres: more than life, or it is gone at ten metres

export function makeRope(scene) {
  const group = new THREE.Group();
  group.name = 'rope';
  group.visible = false;
  scene.add(group);
  const mat = stepLit(new THREE.MeshLambertMaterial({ color: '#c9a866', emissive: '#33240f', side: THREE.DoubleSide }));
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array((PARTS + 1) * 6);
  const nor = new Float32Array((PARTS + 1) * 6);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  const index = [];
  for (let i = 0; i < PARTS; i++) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
  geo.setIndex(index);
  const line = new THREE.Mesh(geo, mat);
  line.frustumCulled = false;
  line.castShadow = true;
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.02, 6, 24), mat);
  loop.castShadow = true;
  group.add(line, loop);
  const iron = buildIron(); // the harpoon gun's line has its iron at the end
  group.add(iron);
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const p = new THREE.Vector3();
  const along = new THREE.Vector3();
  const side = new THREE.Vector3();
  const eye = new THREE.Vector3();

  return {
    /** `from`: his hand, in the world. `waist`: where the rope goes round the man it holds ({ at, q }), or null. */
    sync(g, alpha, t, from, camera, waist = null) {
      const r = g?.rope;
      // Home, it is in his hand again: from there on the loop he holds is drawn with the hand.
      group.visible = !!r && r.mode !== 'swing' && !(r.mode === 'home' && r.t >= ROPE_HOME);
      if (!group.visible) return;
      a.copy(from);
      b.set(r.px + (r.x - r.px) * alpha, r.py + (r.y - r.py) * alpha, r.pz + (r.z - r.pz) * alpha);
      // It leaves from his hand, not from his eye, and opens as it goes.
      const gone = r.mode === 'out' ? Math.min(1, r.t / (r.by === 'harpoon' ? 0.06 : 0.16)) : 1;
      if (gone < 1) b.lerpVectors(a, b, gone);
      if (r.mode === 'home') b.lerp(a, Math.min(1, r.t / ROPE_HOME) ** 2);
      if (waist) b.fromArray(waist.at);
      const far = a.distanceTo(b);
      // Flying it whips, holding it is taut, coming home it hangs.
      const slack = r.mode === 'out' ? 0.05 : r.mode === 'home' ? 0.16 : r.mode === 'post' || r.mode === 'man' ? 0.01 : 0.04;
      const whip = r.mode === 'out' ? 0.07 : 0;
      along.subVectors(b, a).normalize();
      const shot = r.by === 'harpoon';
      iron.visible = shot && far > IRON; // not until it is clear of the barrel
      // The line is tied to the ring at the iron's tail: it ends there, and the iron goes on.
      if (iron.visible) {
        iron.position.copy(b);
        iron.lookAt(p.copy(b).add(along));
        b.addScaledVector(along, -IRON);
      }
      for (let i = 0; i <= PARTS; i++) {
        const k = i / PARTS;
        p.lerpVectors(a, b, k);
        const mid = Math.sin(Math.PI * k);
        p.y -= mid * far * slack;
        eye.subVectors(camera.position, p).normalize();
        side.crossVectors(along, eye).normalize();
        p.addScaledVector(side, mid * whip * Math.sin(k * 14 - t * 30));
        // Near the eye it is a rope, far off a line that can still be seen.
        const wide = WIDE * Math.min(1.4, Math.max(0.3, camera.position.distanceTo(p) / 4));
        for (const s of [0, 1]) {
          const w = s ? wide : -wide;
          const n = (i * 2 + s) * 3;
          pos[n] = p.x + side.x * w;
          pos[n + 1] = p.y + side.y * w;
          pos[n + 2] = p.z + side.z * w;
          nor[n] = eye.x;
          nor[n + 1] = eye.y;
          nor[n + 2] = eye.z;
        }
      }
      geo.attributes.position.needsUpdate = true;
      geo.attributes.normal.needsUpdate = true;
      loop.visible = !shot;
      if (shot) return;
      loop.position.copy(b);
      // Open in the air, drawn tight round what it caught.
      const tight = r.mode === 'out' ? 0.2 + 0.8 * gone : r.mode === 'man' ? 0.72 : 0.4;
      loop.scale.setScalar(tight);
      if (waist) {
        // Round his waist: the loop lies across the man's own upright.
        loop.quaternion.fromArray(waist.q).multiply(FLAT);
        return;
      }
      loop.rotation.set(Math.PI / 2 + (r.mode === 'out' ? 0.25 * Math.sin(t * 18) : 0), 0, 0);
    },
  };
}
