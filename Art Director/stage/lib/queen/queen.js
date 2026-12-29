// The Canyon Queen's land and everything round the hotel, for the game: the great rocks, the river, the bridge, the small houses' coats, what grows
// on the mesa. The hotel itself, its hall and its rooms are a plan of my houses' painter (plan4.js).
// Look 4, the old mansion: "Yeah do 4." (Robin, 2026-12-27)                                                       Virgil, AD, 2026-12-27.
//   const queen = makeQueen({ renderer, skyLit, paint: houses.own, plans: GRAND, sunVector });     once
//   const round = queen.build(level, world.group, def); scene.add(round.group);                    each time a level with `queen: true` is built
//   round.update(camera.position); round.dispose();
import * as T from 'three';
import { land, DEEP } from './land.js';
import { rockMaterial, farShade } from './rock.js';
import { Mesh, still, coat } from './build.js';
import { bridge, BRIDGE_LAMPS, PAINT } from './hotel4.js';
import { extra } from './lobby4.js';
import { garden, pines } from './trees.js';
import { makeCourt } from './court.js';
import { makeTerrace } from './terrace.js';
import { makeRoad } from './road.js';
import { shadeOnly } from '../houses/houses.js';
import { makeRooms } from '../alpine/rooms.js';
import { OUTROOMS } from './outrooms.js';
import { makeTunnels } from './tunnels.js';

/** Is this box of the level drawn by me (the bridge; the fountain's stone, court.js)? The hotel's own are its plan's. */
export const mine = (b) => !b.building && b.y1 > 18 && ((b.x0 >= -3.6 && b.x1 <= 3.6 && b.z0 >= -4.6 && b.z1 <= 18.6) || (b.mat === 'stone' && b.x0 > -2.6 && b.x1 < 2.6 && b.z0 > -17.6 && b.z1 < -12.4));
/** The trees of the mesa are mine; those by the path are the game's. */
export const myTree = (p) => p.kind === 'tree' && p.z < 25;

/** One great mesh cut into `n` pieces that lie apart, so what is behind the player's back is not drawn. The corners are shared, only the lists differ. */
function split(mesh, n) {
  const g = mesh.geometry, P = g.attributes.position, idx = g.index, count = (idx ? idx.count : P.count) / 3, at = (i) => (idx ? idx.getX(i) : i), cx = new Float32Array(count), cz = new Float32Array(count); mesh.updateMatrixWorld();
  for (let t = 0; t < count; t++) for (let k = 0; k < 3; k++) { const v = at(t * 3 + k); cx[t] += P.getX(v) / 3; cz[t] += P.getZ(v) / 3; }
  let parts = [Uint32Array.from({ length: count }, (_, t) => t)];
  while (parts.length < n) { parts.sort((a, b) => b.length - a.length); const q = parts.shift(); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const t of q) { x0 = Math.min(x0, cx[t]); x1 = Math.max(x1, cx[t]); z0 = Math.min(z0, cz[t]); z1 = Math.max(z1, cz[t]); } const c = x1 - x0 > z1 - z0 ? cx : cz; q.sort((a, b) => c[a] - c[b]); parts.push(q.slice(0, q.length >> 1), q.slice(q.length >> 1)); }
  return parts.map((q) => { const G = new T.BufferGeometry(); for (const [k, a] of Object.entries(g.attributes)) G.setAttribute(k, a); const I = new Uint32Array(q.length * 3), box = new T.Box3(), v = new T.Vector3(); q.sort(); q.forEach((t, i) => { for (let k = 0; k < 3; k++) { const j = at(t * 3 + k); I[i * 3 + k] = j; box.expandByPoint(v.fromBufferAttribute(P, j)); } }); G.setIndex(new T.BufferAttribute(I, 1)); G.boundingBox = box; G.boundingSphere = box.getBoundingSphere(new T.Sphere()); const o = new T.Mesh(G, mesh.material); o.name = mesh.name; o.castShadow = mesh.castShadow; o.receiveShadow = mesh.receiveShadow; o.renderOrder = mesh.renderOrder; mesh.matrixWorld.decompose(o.position, o.quaternion, o.scale); return o; });
}

export function makeQueen({ renderer, skyLit, paint, plans, sunVector }) {
  function build(level, world, def) {
    const group = new T.Group(), old = {}, own = []; group.name = 'queen'; const keep = (o) => { own.push(o.geometry, o.material); group.add(o); return o; };
    world.traverse((o) => { if (o.name === 'land-river') o.visible = false; if (o.name === 'land-rock' || o.name === 'land') old[o.name] = o; });
    // ---- the rock, near and far, under one paint; its shade is worked out once
    const M = land('temples'), sun = sunVector(def.sun.azimuth, def.sun.height), g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(M.rock.pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(M.rock.nor, 3)); g.setAttribute('skyVis', new T.Float32BufferAttribute(M.rock.sky, 1)); g.computeBoundingSphere();
    const far = new T.Mesh(g, new T.MeshBasicMaterial()); far.name = 'queen:rock'; const shade = farShade(T, renderer, [far], sun), mat = rockMaterial(T, skyLit, M, shade); far.material.dispose(); far.material = mat; far.receiveShadow = true; own.push(g, mat); const rim = split(far, 10); for (const q of rim) { own.push(q.geometry); group.add(q); }
    if (old['land-rock']) old['land-rock'].material = mat; if (old.land) { const a = old.land.material, b = a.clone(); b.onBeforeCompile = a.onBeforeCompile; b.customProgramCacheKey = a.customProgramCacheKey; b.color = new T.Color(M.ground ?? '#ffffff'); old.land.material = b; own.push(b); }
    const flat = new T.PlaneGeometry(3000, 3000, 30, 30); flat.rotateX(-Math.PI / 2); flat.translate(0, DEEP, 0); flat.setAttribute('skyVis', new T.Float32BufferAttribute(new Float32Array(flat.attributes.position.count).fill(0.62), 1)); keep(new T.Mesh(flat, mat)).name = 'queen:floor';
    if (M.river) { const c = new T.CatmullRomCurve3(M.river.map(([x, z]) => new T.Vector3(x, DEEP + 0.8, z))), N = 160, p = [], w = M.river, q = (t) => { const a = c.getPoint(t), b = c.getTangent(t), k = t * (w.length - 1), j = Math.min(w.length - 2, Math.floor(k)), W = (w[j][2] + (w[j + 1][2] - w[j][2]) * (k - j)) * (0.42 + 0.12 * Math.sin(t * 61)); return [[a.x - b.z * W, a.y, a.z + b.x * W], [a.x + b.z * W, a.y, a.z - b.x * W]]; }; for (let i = 0; i < N; i++) { const [A, B] = q(i / N), [C, D] = q((i + 1) / N); p.push(...A, ...C, ...B, ...B, ...C, ...D); } const r = new T.BufferGeometry(); r.setAttribute('position', new T.Float32BufferAttribute(p, 3)); keep(new T.Mesh(r, new T.MeshBasicMaterial({ color: new T.Color(def.sky.low).lerp(new T.Color(def.sky.mid), 0.45).multiplyScalar(1.05), side: T.DoubleSide }))).name = 'queen:river'; }
    if (M.trees.length) { const on = M.trees.filter(([x, y, z]) => Math.abs(x) < 60 && z > -95 && y > 15); keep(pines(T, skyLit, M.trees.filter((t) => !on.includes(t)), 'mansion')); }
    // ---- the bridge, the small houses' coats and the old trees, all in one mesh
    const m = new Mesh(), yard = new Mesh(), spots = level.view.props.filter(myTree).map((q) => [q.x, q.z]); bridge(m); for (const h of level.view.houses) if (h.id !== 'hotel' && plans[h.plan] && !plans[h.plan].drawn) { m.push(h.at[0], h.y ?? 0, h.at[1]); coat(m, plans[h.plan], PAINT); m.pop(); }
    const green = garden(T, skyLit, m, 'mansion', spots), leaves = green ? split(green, 12) : []; if (green) own.push(green.geometry, green.material); for (const q of leaves) { own.push(q.geometry); group.add(q); }
    const court = makeCourt({ skyLit, paint, ground: old.land?.material, m, lamps: level.view.props.filter((p) => p.kind === 'lamppost' && p.z < -4 && p.z > -28).map((p) => [p.x, 22.9, p.z, 0.8, 5]) }); group.add(court.group);
    const terrace = makeTerrace({ skyLit, paint, ground: old.land?.material, m: yard, lamps: level.view.props.filter((p) => p.kind === 'lamppost' && p.z < -45 && p.z > -90).map((p) => [p.x, 22.9, p.z, 0.8, 5]) }); group.add(...terrace.groups);
    const road = level.land?.ramps?.length ? makeRoad({ skyLit, paint, ground: old.land?.material, land: level.land, lamps: level.view.props.filter((p) => (p.kind === 'lamppost' || p.kind === 'lantern') && p.z > 17).map((p) => [p.x, p.y + (p.kind === 'lantern' ? 0.3 : 2.9), p.z, 0.8, 5]) }) : null; if (road) group.add(road.group); // the way up, from the turnout to the bridge
    const rooms = makeRooms({ paint, plans, looks: OUTROOMS, name: 'queen:rooms' }).build(level); if (rooms) group.add(rooms.group); // inside the small houses (outrooms.js)
    const tunnels = makeTunnels({ paint }).build(level, world); // the stone of the tunnels under the garden
    // the round and the thin things: the front of the house and the terrace behind it are two pieces, so the one behind his back is not drawn
    const rounds = [[m, BRIDGE_LAMPS.map(([x, y, z, p, r]) => [x, y, z, p * 0.9, r])], [yard, terrace.lamps]].flatMap(([f, lamps]) => {
      const k = f.pack(still(f, [], lamps)), G = new T.BufferGeometry(), a = (n, arr, c, norm) => G.setAttribute(n, new T.BufferAttribute(arr, c, norm)); a('position', k.position, 3); a('normal', k.normal, 4, true); a('uv', k.uv, 2); a('paint', k.paint, 4); a('edge', k.edge, 4); a('still', k.light, 4); G.setIndex(new T.BufferAttribute(k.index, 1)); G.computeBoundingSphere();
      const o = new T.Mesh(G, paint); o.castShadow = o.receiveShadow = true; o.name = 'queen:round'; own.push(G); const all = f === yard ? split(o, 4) : [o]; for (const q of all) { own.push(q.geometry); group.add(q); } return all;
    });
    // ---- the light that falls in the hall, seen from within it only
    const hall = new T.Group(), h = level.view.houses.find((q) => q.id === 'hotel'); hall.name = 'queen:hall'; extra({ T, group: hall, real: true }); group.add(hall); hall.traverse((q) => { if (q.geometry) own.push(q.geometry, q.material); });
    const rocks = old['land-rock'] ? split(old['land-rock'], 32) : [], ground = old.land ? split(old.land, 24) : []; for (const q of [...rocks, ...ground]) { own.push(q.geometry); group.add(q); } for (const q of Object.values(old)) q.visible = false;
    const outdoors = [...rim, ...rocks, ...ground, ...group.children.filter((q) => /^queen:(floor|river|pines|leaves|court|terrace-west|terrace-east)$/.test(q.name))], shades = []; world.traverse((q) => { if (/^plants:far/.test(q.name)) outdoors.push(q); if (q.name === 'plants:shade') { q.userData.queenShade = q.castShadow; shades.push(shadeOnly(q)); } });
    return { group, sky: def, skin: rooms?.parts ?? null,
      /** eye: where he looks from; here: the room he is in (houses' own word for it), or null out of doors. */
      update(eye, here = null) {
        const inn = here?.house === 'hotel', under = inn && here.floor === 0; for (const q of leaves) { const b = q.geometry.boundingSphere; q.castShadow = !inn && Math.hypot(b.center.x - eye.x, b.center.z - eye.z) < b.radius + 22; } for (const q of rocks) q.castShadow = !inn; for (const q of rounds) q.castShadow = !inn;
        court.update(performance.now() / 1000); for (const q of outdoors) q.visible = !under; road?.update(eye); rooms?.update(eye); tunnels?.update(eye); for (const q of shades) q.castShadow = q.userData.queenShade && !inn;
        hall.visible = !!h && Math.abs(eye.x - h.at[0]) < 9.2 && Math.abs(eye.z - h.at[1]) < 14 && eye.y > (h.y ?? 0);
      },
      dispose() { court.dispose(); terrace.dispose(); road?.dispose(); rooms?.dispose(); tunnels?.dispose(); for (const q of own) q?.dispose?.(); shade.map.value.dispose(); group.clear(); } };
  }
  return { build };
}
