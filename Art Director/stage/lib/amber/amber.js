// The lake village's surroundings, for the game: the water, the mountains, the banks, the pines and birches, the boats, the great wheel. The houses, the
// bridges and the brewery are plans of my houses' painter (plans.js). Look 2, the village on stilts: "I guess village on stilts" (Robin, 2026-12-27).
//   const lake = makeLake({ skyLit, paint: houses.own, air: AIR });                                 once                      Virgil, AD, 2026-12-27.
//   const round = lake.build(level, world, def, town); scene.add(round.group);                      each time a level with `lake: true` is built
//   round.update(eye, here, t); round.dispose();
import * as T from 'three';
import { water, MIRROR } from './water.js';
import { country, farLand, farTrees, pines } from './far.js';

export const WATER = { deep: '#122f4c', shoal: '#4a6a78', foam: '#cfd6ea', under: '#2b5a68', calm: 0.55 };

/** A mesh's triangles that `keep` says yes to, cut into `n` pieces that lie apart, so what is behind the player's back is not drawn. The corners are shared, only the lists differ. */
export function split(mesh, n, keep = null) {
  const g = mesh.geometry, P = g.attributes.position, idx = g.index, all = (idx ? idx.count : P.count) / 3, at = (i) => (idx ? idx.getX(i) : i), cx = new Float32Array(all), cz = new Float32Array(all), on = []; mesh.updateMatrixWorld();
  for (let t = 0; t < all; t++) { let y = 0, top = -1e9; for (let k = 0; k < 3; k++) { const v = at(t * 3 + k); cx[t] += P.getX(v) / 3; cz[t] += P.getZ(v) / 3; y = P.getY(v); if (y > top) top = y; } if (!keep || keep(cx[t], cz[t], top)) on.push(t); }
  let parts = [Uint32Array.from(on)];
  while (parts.length < n) { parts.sort((a, b) => b.length - a.length); const q = parts.shift(); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const t of q) { x0 = Math.min(x0, cx[t]); x1 = Math.max(x1, cx[t]); z0 = Math.min(z0, cz[t]); z1 = Math.max(z1, cz[t]); } const c = x1 - x0 > z1 - z0 ? cx : cz; q.sort((a, b) => c[a] - c[b]); parts.push(q.slice(0, q.length >> 1), q.slice(q.length >> 1)); }
  return parts.map((q) => { const G = new T.BufferGeometry(); for (const [k, a] of Object.entries(g.attributes)) G.setAttribute(k, a); const I = new Uint32Array(q.length * 3), box = new T.Box3(), v = new T.Vector3(); q.sort(); q.forEach((t, i) => { for (let k = 0; k < 3; k++) { const j = at(t * 3 + k); I[i * 3 + k] = j; box.expandByPoint(v.fromBufferAttribute(P, j)); } }); G.setIndex(new T.BufferAttribute(I, 1)); G.boundingBox = box; G.boundingSphere = box.getBoundingSphere(new T.Sphere()); const o = new T.Mesh(G, mesh.material); o.name = mesh.name; o.castShadow = mesh.castShadow; o.receiveShadow = mesh.receiveShadow; o.renderOrder = mesh.renderOrder; mesh.matrixWorld.decompose(o.position, o.quaternion, o.scale); return o; });
}

export function makeLake({ skyLit, air, scene }) {
  function build(level, world, def, town = null) {
    const group = new T.Group(), old = {}, own = [], Y = level.water.y, B = level.bounds; group.name = 'lake'; const keep = (o) => { own.push(o.geometry, o.material); group.add(o); return o; }, shows = (o) => { o.layers.enable(MIRROR); return o; };
    world.group.traverse((o) => { if (o.name === 'land-lake') o.visible = false; if (o.name === 'land-rock' || o.name === 'land') old[o.name] = o; });
    // ---- the country round it
    const C = country({ ground: world.ground, y: Y, box: B }), far = farLand(T, skyLit, C); own.push(far.geometry, far.material); for (const q of split(far, 10)) { own.push(q.geometry); group.add(shows(q)); }
    const wood = farTrees(C, 420), near = wood.filter((q) => C.off(q[0], q[2]) < 40); keep(pines(T, skyLit, wood.filter((q) => !near.includes(q)), { sides: 4 })); shows(group.children[group.children.length - 1]); if (near.length) keep(pines(T, skyLit, near));
    // ---- the level's own land: what lies deep under the water or beyond my country's seam is left out
    const seen = (x, z, top) => top > Y - 1.3 && C.off(x, z) < 34, lay = (name, n) => (old[name] ? split(old[name], n, seen) : []), ground = lay('land', 24), rocks = lay('land-rock', 16); for (const q of [...ground, ...rocks]) { own.push(q.geometry); group.add(q); } for (const q of Object.values(old)) q.visible = false;
    // ---- the water
    const pad = 12, lake = water(T, { y: Y, ground: world.ground, box: [B[0] - pad, B[1] - pad, B[2] + pad, B[3] + pad], ...WATER, air: { value: air } }); group.add(lake); own.push({ dispose: lake.userData.free });
    // what the water shows besides: the sky, the lights, the houses from outside
    const lit = []; scene.traverse((o) => { if (o.isLight || o.name === 'sky') { if (!o.layers.isEnabled(MIRROR)) lit.push(o); o.layers.enable(MIRROR); } }); if (town) for (const q of town.towns) for (const [k, m] of Object.entries(q.parts)) if (k === 'out' || k.startsWith('far')) shows(m);
    return { group, water: lake,
      /** eye: where he looks from; here: the room he is in, or null out of doors; t: the time in seconds. */
      update(eye, here = null, t = 0) { lake.material.uniforms.time.value = t % 1000; },
      dispose() { for (const o of lit) o.layers.disable(MIRROR); for (const q of own) q?.dispose?.(); group.clear(); } };
  }
  return { build };
}
