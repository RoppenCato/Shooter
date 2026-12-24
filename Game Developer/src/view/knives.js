// The knives out of the hand, as they are seen: one turning end over end in the air, one standing in a wall or in
// a man, one lying in the dust. A soft glow marks one that can be taken back, as it marks the pickups. A stand-in
// made in code until Virgil, AD's thrown knife is in (his file: the blade along +z, the point at the origin).

import * as THREE from 'three';
import { stepLit } from './batch.js';

const BOX = new THREE.BoxGeometry(1, 1, 1);
const LONG = 0.31; // from the point to the end of the handle

export function makeKnives(scene, glowTexture) {
  const group = new THREE.Group();
  group.name = 'knives';
  scene.add(group);
  const lam = (c) => stepLit(new THREE.MeshLambertMaterial({ color: c }));
  const M = { steel: lam('#a3a5ab'), brass: lam('#c49a3c'), walnut: lam('#5a341c') };
  const items = new Map();
  const target = new THREE.Vector3();

  const box = (parent, material, w, h, d, z) => {
    const m = new THREE.Mesh(BOX, material);
    m.scale.set(w, h, d);
    m.position.set(0, 0, z);
    m.castShadow = true;
    parent.add(m);
  };

  function build() {
    const root = new THREE.Group();
    // It turns about its middle; with no turn its point is at the root.
    const pivot = new THREE.Group();
    pivot.position.set(0, 0, -LONG / 2);
    root.add(pivot);
    const body = new THREE.Group();
    body.position.set(0, 0, LONG / 2);
    pivot.add(body);
    box(body, M.steel, 0.005, 0.036, 0.2, -0.1);
    box(body, M.brass, 0.014, 0.064, 0.012, -0.205);
    box(body, M.walnut, 0.022, 0.03, 0.105, -0.262);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture, color: new THREE.Color(1.2, 1.0, 0.55), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.32 }));
    halo.scale.setScalar(0.55);
    halo.position.set(0, 0, -LONG / 2);
    root.add(halo);
    return { root, pivot, halo, spin: 0, seen: true };
  }

  return {
    reset() {
      for (const it of items.values()) {
        group.remove(it.root);
        it.halo.material.dispose();
      }
      items.clear();
    },
    sync(g, alpha, dt, t) {
      for (const it of items.values()) it.seen = false;
      for (const k of g.knives) {
        let it = items.get(k.id);
        if (!it) {
          it = build();
          items.set(k.id, it);
          group.add(it.root);
        }
        it.seen = true;
        const fly = k.state === 'fly';
        let x = fly ? k.px + (k.x - k.px) * alpha : k.x;
        let y = fly ? k.py + (k.y - k.py) * alpha : k.y;
        let z = fly ? k.pz + (k.z - k.pz) * alpha : k.z;
        // In wood it stands a finger deep, in a man deeper; on the ground it lies on its side.
        const deep = k.state === 'stuck' ? 0.055 : k.state === 'in' ? 0.09 : 0;
        x += k.dx * deep;
        y += k.dy * deep + (k.state === 'lie' ? 0.014 : 0);
        z += k.dz * deep;
        it.root.position.set(x, y, z);
        target.set(x + k.dx, y + k.dy, z + k.dz);
        it.root.lookAt(target);
        if (fly) it.spin += dt * 24;
        else it.spin = 0;
        it.pivot.rotation.set(-it.spin, 0, k.state === 'lie' ? Math.PI / 2 : 0);
        it.halo.visible = k.state === 'stuck' || k.state === 'lie';
        it.halo.material.opacity = 0.26 + 0.08 * Math.sin(t * 2.2 + x);
      }
      for (const [id, it] of items) {
        if (it.seen) continue;
        group.remove(it.root);
        it.halo.material.dispose();
        items.delete(id);
      }
    },
  };
}
