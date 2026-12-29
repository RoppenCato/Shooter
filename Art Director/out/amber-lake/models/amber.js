// The lake village's surroundings, for the game: the water, the mountains, the banks, the pines and birches, the boats, the great wheel. The houses, the
// bridges and the brewery are plans of my houses' painter (plans.js). Look 2, the village on stilts: "I guess village on stilts" (Robin, 2026-12-27).
//   Fetched by door.js when the level opens; how the game calls it stands there.                                      Virgil, AD, 2026-12-27.
import * as T from 'three';
import { water, MIRROR } from './water.js';
import { country, farLand, farTrees, pines } from './far.js';
import { grown } from './grown.js';
import { round } from './round.js';
import { smoke } from './smoke.js';
import { bluff } from './bluff.js';
import brewery from './brewery.webp?url';

export const WATER = { deep: '#122f4c', shoal: '#4a6a78', foam: '#cfd6ea', under: '#2b5a68', calm: 0.55 };

/** A mesh's triangles that `keep` says yes to, cut into `n` pieces that lie apart, so what is behind the player's back is not drawn. The corners are shared, only the lists differ. */
export function split(mesh, n, keep = null) {
  const g = mesh.geometry, P = g.attributes.position, idx = g.index, all = (idx ? idx.count : P.count) / 3, at = (i) => (idx ? idx.getX(i) : i), cx = new Float32Array(all), cz = new Float32Array(all), on = []; mesh.updateMatrixWorld();
  for (let t = 0; t < all; t++) { let y = 0, top = -1e9, low = 1e9; for (let k = 0; k < 3; k++) { const v = at(t * 3 + k); cx[t] += P.getX(v) / 3; cz[t] += P.getZ(v) / 3; y = P.getY(v); if (y > top) top = y; if (y < low) low = y; } if (!keep || keep(cx[t], cz[t], top, low)) on.push(t); }
  let parts = [Uint32Array.from(on)];
  while (parts.length < n) { parts.sort((a, b) => b.length - a.length); const q = parts.shift(); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const t of q) { x0 = Math.min(x0, cx[t]); x1 = Math.max(x1, cx[t]); z0 = Math.min(z0, cz[t]); z1 = Math.max(z1, cz[t]); } const c = x1 - x0 > z1 - z0 ? cx : cz; q.sort((a, b) => c[a] - c[b]); parts.push(q.slice(0, q.length >> 1), q.slice(q.length >> 1)); }
  return parts.map((q) => { const G = new T.BufferGeometry(); for (const [k, a] of Object.entries(g.attributes)) G.setAttribute(k, a); const I = new Uint32Array(q.length * 3), box = new T.Box3(), v = new T.Vector3(); q.sort(); q.forEach((t, i) => { for (let k = 0; k < 3; k++) { const j = at(t * 3 + k); I[i * 3 + k] = j; box.expandByPoint(v.fromBufferAttribute(P, j)); } }); G.setIndex(new T.BufferAttribute(I, 1)); G.boundingBox = box; G.boundingSphere = box.getBoundingSphere(new T.Sphere()); const o = new T.Mesh(G, mesh.material); o.name = mesh.name; o.castShadow = mesh.castShadow; o.receiveShadow = mesh.receiveShadow; o.renderOrder = mesh.renderOrder; mesh.matrixWorld.decompose(o.position, o.quaternion, o.scale); return o; });
}

/** The names, laid on their boards: plan.signs [{ words, x, y, z, turn, w, h }] in the house's own place. The paint alone, so the boards show through. */
const PAINTED = { "BRANDT'S BREWERY": brewery }, pictures = {};
function names(town, skyLit, own) {
  const out = []; for (const q of town?.towns ?? []) for (const s of q.e.plan.signs ?? []) {
    const url = PAINTED[s.words.join(' ')]; if (!url) continue; const map = (pictures[url] ??= Object.assign(new T.TextureLoader().load(url), { colorSpace: T.SRGBColorSpace, anisotropy: 8 }));
    const g = new T.PlaneGeometry(s.w, s.h), sky = new Float32Array(4).fill(1); g.setAttribute('skyVis', new T.BufferAttribute(sky, 1)); const mat = skyLit(new T.MeshLambertMaterial({ map, transparent: true, alphaTest: 0.35, emissive: '#ffd08a', emissiveMap: map, emissiveIntensity: 0.62 })), o = new T.Mesh(g, mat); own.push(g, mat);
    o.position.set(s.x, s.y, s.z); o.rotation.y = s.turn; o.name = 'lake:name'; q.root.add(o); own.push({ dispose: () => q.root.remove(o) }); out.push(o);
  } return out;
}

/** Is a place kept clear of grass: a road, a house's floor, a bridge? */
const wayOf = (level, town) => { const roads = level.view.mountain?.drives ?? level.land?.drives ?? level.view.land?.drives ?? [], T1 = town?.towns ?? []; return (x, z) => { for (const { from: a, to: b, width } of roads) { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); if (Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) < width / 2 + 0.3) return true; } for (const q of T1) { const dx = x - q.h.at[0], dz = z - q.h.at[1], u = dx * q.cos - dz * q.sin, v = dx * q.sin + dz * q.cos; if (u > q.x0 - 0.3 && u < q.x1 + 0.3 && v > q.z0 - 0.3 && v < q.z1 + 0.3) return true; } return x > 32 && x < 95 && z > -12 && z < 16; }; };

export function openLake({ skyLit, paint, air, scene }) {
  function build(level, world, def, town = null) {
    const group = new T.Group(), old = {}, own = [], Y = level.water.y, B = level.bounds; group.name = 'lake'; const keep = (o) => { own.push(o.geometry, o.material); group.add(o); return o; }, shows = (o) => { o.layers.enable(MIRROR); return o; };
    world.group.traverse((o) => { if (o.name === 'land-lake') o.visible = false; if (o.name === 'land-rock' || o.name === 'land') old[o.name] = o; });
    // ---- the country round it
    const cliff = bluff(T, skyLit, { land: level.view.mountain ?? level.land ?? level.view.land, y: Y, ground: world.ground, turf: old.land.material, old: old.land }), C = country({ ground: cliff.smooth, y: Y, box: B }), far = farLand(T, skyLit, C); own.push(far.geometry, far.material); for (const q of split(far, 10)) { own.push(q.geometry); group.add(shows(q)); }
    const wood = farTrees(C, 420), near = wood.filter((q) => C.off(q[0], q[2]) < 40); keep(pines(T, skyLit, wood.filter((q) => !near.includes(q)), { sides: 4 })); shows(group.children[group.children.length - 1]); if (near.length) keep(pines(T, skyLit, near));
    // ---- the level's own land: what lies deep under the water or beyond my country's seam is left out
    group.add(cliff.group); own.push(...cliff.own); for (const m of cliff.rock) { world.group.add(m); own.push({ dispose: () => world.group.remove(m) }); } cliff.wet.forEach(shows);
    const seen = (rock) => (x, z, top, low) => top > Y - 1.3 && C.off(x, z) < 34 && !cliff.hides(x, z, top, low, rock), lay = (name, n) => (old[name] ? split(old[name], n, seen(name === 'land-rock')) : []), ground = lay('land', 24), rocks = lay('land-rock', 16); for (const q of [...ground, ...rocks]) { own.push(q.geometry); group.add(q); } for (const q of Object.values(old)) q.visible = false;
    // ---- what grows, where Wade, GD's trees stand; the reeds keep away from every way into and out of the water
    const built = (level.view.houses ?? []).map((h) => [h.at[0], h.at[1], /bridge|trestle/.test(h.plan) ? 7 : /jetty|pier/.test(h.plan) ? 6 : 0]), free = (x, z) => built.some(([a, b, r]) => Math.hypot(x - a, z - b) < r) || (x > 30 && z > -14 && z < 18) || (level.water.free ?? []).some(([a, b, c, d]) => x > a && x < c && z > b && z < d);
    const green = grown(T, skyLit, C, { trees: level.view.props.filter((p) => p.kind === 'tree').map((p) => [p.x, p.y, p.z]), ground: world.ground, y: Y, box: B, keep: free, way: ((w) => (x, z) => w(x, z) || cliff.on(x, z))(wayOf(level, town)) }); group.add(green.group); own.push(...green.own); green.group.traverse((o) => { if (o.isInstancedMesh && o.name.endsWith('-far')) shows(o); });
    // ---- the houses out on the water, the boats, the wheel
    const w = level.view.wheels?.[0], more = round(T, paint, { y: Y, wheel: w ? { ...w } : null, lamps: [[2.2, 1.4, -2.6, 0.9, 5], [2.2, 1.4, 2.6, 0.9, 5]] }); group.add(more.group); own.push(...more.own); more.group.traverse((o) => { if (o.isMesh) shows(o); }); names(town, skyLit, own).forEach(shows);
    // ---- smoke from every chimney, steam from the coppers; the engine's coal smoke is the game's own (the level's stacks)
    const from = [...more.smoke]; for (const q of town?.towns ?? []) for (const [x, y, z, k = 0.5, st = 0] of [...(q.e.plan.smoke ?? []), ...(q.e.plan.steam ?? [])]) from.push([q.h.at[0] + x * q.cos + z * q.sin, y + (q.h.y ?? 0), q.h.at[1] - x * q.sin + z * q.cos, k, st]);
    const puffs = smoke(T, from, { air: { value: air } }); group.add(shows(puffs.mesh)); own.push(...puffs.own);
    // ---- the water
    const pad = 12, lake = water(T, { y: Y, ground: world.ground, box: [B[0] - pad, B[1] - pad, B[2] + pad, B[3] + pad], ...WATER, air: { value: air } }); group.add(lake); own.push({ dispose: lake.userData.free });
    // what the water shows besides: the sky, the lights, the houses from outside
    const lit = []; scene.traverse((o) => { if (o.isLight || o.name === 'sky') { if (!o.layers.isEnabled(MIRROR)) lit.push(o); o.layers.enable(MIRROR); } }); if (town) for (const q of town.towns) for (const [k, m] of Object.entries(q.parts)) if (k === 'out' || k.startsWith('far')) shows(m);
    return { group, water: lake, bluff: cliff,
      /** eye: where he looks from; here: the room he is in, or null out of doors; t: the time in seconds. */
      update(eye, here = null, t = 0) { lake.material.uniforms.time.value = t % 1000; green.update(eye); cliff.update(eye); more.update(t); puffs.update(t); },
      dispose() { for (const o of lit) o.layers.disable(MIRROR); for (const q of own) q?.dispose?.(); group.clear(); } };
  }
  return { build };
}
