// What the game has now: Wade, GD's stand-in, a man of boxes. Its shapes are copied from the game's
// src\view\figures.js (the gunman), only to stand beside the new ones as the before.   Virgil, AD, 2026-12-24.
import * as THREE from 'three';
export function buildMan() {
  const mat = (c) => new THREE.MeshLambertMaterial({ color: c }), m = { coat: mat('#6e4c30'), trousers: mat('#3d3530'), hat: mat('#3a2a1e'), scarf: mat('#a03a2c'), skin: mat('#a8744f'), leather: mat('#3a2a1e'), metal: mat('#26262a'), wood: mat('#5a3a22') };
  const root = new THREE.Group(), body = new THREE.Group(); body.rotation.y = Math.PI; root.add(body);
  const BOX = new THREE.BoxGeometry(1, 1, 1), BRIM = new THREE.CylinderGeometry(0.25, 0.25, 0.025, 10), CROWN = new THREE.CylinderGeometry(0.105, 0.125, 0.14, 8);
  const part = (p, mt, w, h, d, x, y, z, g = BOX) => { const o = new THREE.Mesh(g, mt); o.scale.set(w, h, d); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); };
  const at = (x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); body.add(g); return g; };
  for (const s of [-1, 1]) { const g = at(s * 0.105, 0.84, 0); part(g, m.trousers, 0.17, 0.74, 0.2, 0, -0.37, 0); part(g, m.leather, 0.18, 0.13, 0.3, 0, -0.775, -0.04); }
  part(body, m.coat, 0.46, 0.6, 0.27, 0, 1.14, 0); part(body, m.leather, 0.47, 0.07, 0.28, 0, 0.86, 0); part(body, m.coat, 0.48, 0.22, 0.29, 0, 0.73, 0.012); part(body, m.scarf, 0.3, 0.09, 0.27, 0, 1.455, 0);
  const head = at(0, 1.5, 0); part(head, m.skin, 0.2, 0.22, 0.21, 0, 0.11, 0); part(head, m.hat, 1, 1, 1, 0, 0.225, 0, BRIM); part(head, m.hat, 1, 1, 1, 0, 0.3, 0, CROWN);
  for (const s of [-1, 1]) { const g = at(s * 0.29, 1.38, 0); part(g, m.coat, 0.12, 0.56, 0.13, 0, -0.28, 0); part(g, m.skin, 0.09, 0.1, 0.1, 0, -0.6, 0); if (s > 0) { part(g, m.wood, 0.045, 0.06, 0.12, 0, -0.63, 0.03); part(g, m.metal, 0.04, 0.28, 0.05, 0, -0.78, -0.03); g.rotation.x = Math.PI / 2; } }
  let t = 0; root.traverse((o) => { if (o.isMesh) t += (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3; });
  root.userData = { triangles: t, draws: 17, face: [0, 1.5, 0] };
  return root;
}
