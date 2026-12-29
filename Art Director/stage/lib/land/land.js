// The land's plants in the game: strewn over the plain, thin in the town, in the wind, bending away from the player's legs
// and shaken by a ball. Close to him every leaf is there, from twelve metres four in ten and bigger, from thirty only a few big
// ones, and from forty-six a bush is eight triangles in its own outline. What lies behind him is not drawn.
//   const land = makeLand({ stepped })                  stepped: the game's own light in steps (src/view/batch.js), or left out
//   const plants = land.build(level, { places, quality, more })   places(count, outside, clear) -> [[x, y, z]] as the game strews them
//     plants.group   plants.update(dt, t, eye, feet)   plants.struck(from, dir, far)   plants.dispose()
//     plants.on = (what, [x, y, z], strength) => {}    'bush' a ball or he goes through one
// Virgil, AD, 2026-12-24.
import * as THREE from 'three';
import { grow } from './plants.js';
import { dice } from './leaf.js';
import { crowdPaint, Shapes, Crowd } from './crowd.js';
import DRESSING from './dressing.js';
import { onCourt } from '../queen/court.js'; // the hotel's forecourt: paved and planted, no wild sage
export const landPaint = crowdPaint;

/** How the plain is strewn. want: which of the level's own numbers it goes by, and what part of it; size: smallest, largest. */
const STREW = [
  { name: 'sage', of: 'sage', part: 1, kinds: 3, clear: 1.2, size: [0.8, 1.6], tint: 0.12 },
  { name: 'chamisa', of: 'chamisa', part: 0.55, kinds: 2, clear: 1.5, size: [0.8, 1.45], tint: 0.10 },
  { name: 'grass', of: 'grass', part: 1, kinds: 3, clear: 0.6, size: [0.7, 1.4], tint: 0.12, far: 5 },
  { name: 'bunch', of: 'grass', part: 0.30, kinds: 2, clear: 0.6, size: [0.7, 1.5], tint: 0.12, far: 5 },
  { name: 'yucca', of: 'chamisa', part: 0.16, kinds: 2, clear: 2.2, size: [0.8, 1.3], tint: 0.08, bloom: 1 },
  { name: 'pricklypear', of: 'chamisa', part: 0.18, kinds: 2, clear: 1.6, size: [0.9, 1.5], tint: 0.08 },
  { name: 'barrel', of: 'chamisa', part: 0.10, kinds: 1, clear: 2.0, size: [0.8, 1.3], tint: 0.08 },
  { name: 'marigold', of: 'chamisa', part: 0.30, kinds: 2, clear: 0.8, size: [0.9, 1.5], tint: 0.06, herd: 7, room: 2.0 },
  { name: 'lupine', of: 'chamisa', part: 0.26, kinds: 2, clear: 0.8, size: [0.9, 1.4], tint: 0.06, herd: 8, room: 1.8 },
  { name: 'stones', of: 'sage', part: 0.7, kinds: 2, clear: 1.0, size: [0.7, 1.7], tint: 0.12 },
  { name: 'ocotillo', of: 'sage', part: 0.10, kinds: 1, clear: 0, size: [0.9, 1.3], tint: 0.08, out: true },
  { name: 'juniper', of: 'sage', part: 0.16, kinds: 2, clear: 0, size: [0.9, 1.7], tint: 0.12, out: true },
  { name: 'saguaro', of: 'sage', part: 0.06, kinds: 2, clear: 0, size: [0.9, 1.35], tint: 0.06, out: true },
];
const DRY = new Set(['yucca', 'pricklypear', 'barrel', 'ocotillo', 'saguaro']); // of the desert: none by a mountain lake
/** Where the town's own things stand (dressing.js and the level's solid ones), and the hens' yards: nothing grows there by itself. */
const ROOM = { washing: 2.6, 'stick-fence': 1.25, coop: 1.5, wreck: 2.4, corn: 1.3, beans: 0.9, tower: 3.6, horno: 1.5, barrow: 1.4, bench: 1.1, firewood: 1.1, 'pumpkin-vine': 1.1, chopping: 1.2, cross: 1.3, headboard: 1.3 };
const CLEAR = { campfire: 1.4, bedroll: 1.2, lantern: 0.6, tent: 1.9 }; // what may be walked through or stands on trodden ground: no bush grows in a fire
function taken(level) { const d = DRESSING[level.id], list = [...(d?.things ?? []).filter((o) => !(o[4] > 1.2)).map(([k, x, z]) => [x, z, ROOM[k] ?? 0.6]), ...(level.view.dressing ?? []).map((o) => [o.x, o.z, ROOM[o.kind] ?? 0.8]), ...(level.view.props ?? []).filter((p) => CLEAR[p.kind]).map((p) => [p.x, p.z, CLEAR[p.kind]])], yards = (d?.life?.hens ?? []).map((h) => h.yard); return (x, z) => (level.queen && onCourt(x, z)) || list.some((o) => (o[0] - x) ** 2 + (o[1] - z) ** 2 < o[2] ** 2) || yards.some((y) => x > y[0] - 0.4 && x < y[2] + 0.4 && z > y[1] - 0.4 && z < y[3] + 0.4); }
const SLICE = { tiny: 24, far: 48, shade: 72, near: 144 }; // corners: a plant is drawn in slices of this many, so a small one costs no more than it is
/** The ball a plant fits in, from its own corners: [how high its middle is, how big]. */
const ballOf = (plants) => { let top = 0, r = 0; for (const o of plants) for (let i = 1; i < o.pos.length; i += 3) top = Math.max(top, o.pos[i]); const h = top / 2; for (const o of plants) for (let i = 0; i < o.pos.length; i += 3) r = Math.max(r, Math.hypot(o.pos[i], o.pos[i + 1] - h, o.pos[i + 2])); return [h, r]; };
/** The ball round many plants (`into`), with room for the wind. */
const ballRound = (list, into) => { const b = new THREE.Box3(), c = into.center; for (const p of list) b.expandByPoint(c.set(p.x, p.y + p.ball[0], p.z)); b.getCenter(c); into.radius = 0; for (const p of list) into.radius = Math.max(into.radius, Math.hypot(p.x - c.x, p.y + p.ball[0] - c.y, p.z - c.z) + p.ball[1]); into.radius += 0.3; return into; };
const TALL = new Set(['cottonwood', 'saguaro', 'rock', 'juniper', 'ocotillo']); // seen from far off, so they keep their shape at any distance
const MID = 12, SPECK = 46, SHADE = 28, CELL = 42; // metres: full to MID, thin to uNear, big leaves to SPECK; a bush throws a shadow to SHADE; the plain in squares of CELL
/** What is there for its shadow alone costs the picture nothing: its paint is out of sight, but for the while the shadows are drawn, between two little triangles
 *  under the ground, the first and the last of the group. */
const lamp = (paint, on) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, -30, 0, 0.01, -30, 0, 0, -30, 0.01], 3)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); m.name = 'plants:shade'; m.castShadow = true; m.frustumCulled = false; m[on ? 'onBeforeShadow' : 'onAfterShadow'] = () => { paint.visible = on; }; return m; };
// The plants that rustle: how much there is of one (0 to 1), and how far from its middle he brushes it (none: only a ball does).
const BUSH = { sage: [0.7, 0.45], chamisa: [0.8, 0.5], juniper: [1, 0.8], yucca: [0.55, 0.4], ocotillo: [0.45, 0.3], cottonwood: [1, 0] };
export function makeLand({ stepped = null, skyLit = null } = {}) {
  const paint = crowdPaint({ stepped, skyLit }), book = new Shapes(), shapes = new Map(), dark = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }); dark.name = 'plants:shade'; dark.visible = false; let made = 0;
  const shape = (name, seed, bloom, box, more = {}) => { const k = `${name}/${seed}${box ?? ''}${more.cold ? 'c' : ''}${more.snow ? 's' : ''}`; let s = shapes.get(k); if (!s) { const p = grow(name, seed, false, { bloom, box, ...more }), f = name === 'cottonwood' ? p : grow(name, seed, true, { bloom, box, ...more }), few = p.triangles > 240 && name !== 'cottonwood' ? p.thin(0.4) : p; s = { near: book.add(p), ball: ballOf([p, few, f]) }; s.mid = few === p ? s.near : book.add(few); s.far = f === p ? s.near : book.add(f); s.speck = TALL.has(name) || s.far[1] <= SLICE.tiny ? s.far : book.add(f.speck()); s.shade = f.core.length ? book.add(f, true) : null; shapes.set(k, s); } return s; };
  function build(level, { places, quality = {}, sky = () => 1, seed = level.id } = {}) {
    const group = new THREE.Group(), all = [], full = taken(level), want = level.view.scatter ?? {}, q = quality.scatter ?? 1, m = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0); group.name = 'plants';
    const strew = (name, seed, bloom, spots, o, r) => { if (!spots.length) return; const s = shape(name, seed, bloom, o.box, o.more); for (const a of spots) { const k = a[4] ?? r.in(...o.size), v = 1 + r.in(-o.tint, o.tint); Q.setFromAxisAngle(Y, a[3] ?? r() * Math.PI * 2); m.compose(P.set(a[0], a[1] - 0.02, a[2]), Q, S.set(k * r.in(0.92, 1.1), k * r.in(0.9, 1.12), k * r.in(0.92, 1.1))); if (o.box) m.compose(P, Q, S.set(1, 1, 1)); const u = o.box ? 1 : k; all.push({ name, s, ball: [s.ball[0] * u, (s.ball[1] * 1.12 + s.ball[0] * 0.12) * u], x: a[0], y: a[1], z: a[2], k, sky: o.box ? 1 : Math.max(0.3, sky(a[0], a[1] + 0.5, a[2])), m: m.toArray(new Float32Array(16)), c: [v * r.in(0.97, 1.04), v, v * r.in(0.95, 1.03)] }); } };
    const lie = level.lake ? (level.view.mountain ?? level.land)?.flats : null, bare = (a) => lie && !lie.some(({ rect: r }) => a[0] >= r[0] && a[0] <= r[2] && a[2] >= r[1] && a[2] <= r[3]); // round the lake what grows off the walked ground is assets/models/lake's
    for (const o of STREW) { if (level.lake && DRY.has(o.name)) continue; const r = dice(`${seed}/${o.name}`), n = Math.round((want[o.of] ?? 0) * o.part * q); if (!n) continue; let spots = o.out ? places(0, n * 3, o.clear) : places(Math.max(1, Math.round(n / (o.herd ?? 1))), Math.round(n * (o.far ?? 3) / (o.herd ?? 1)), o.clear); if (o.herd) spots = spots.flatMap((a) => Array.from({ length: Math.round(o.herd * r.in(0.6, 1.4)) }, () => { const w = r() * 6.28, d = Math.sqrt(r()) * o.room; return [a[0] + Math.cos(w) * d, a[1], a[2] + Math.sin(w) * d]; })); spots = spots.filter((a) => !full(a[0], a[2]) && !bare(a)); for (let k = 0; k < o.kinds; k++) strew(o.name, k + 1, o.bloom !== undefined && k >= o.bloom, spots.filter((_, i) => i % o.kinds === k), o, r); }
    // the trees and the great cactuses that stand in the level: their trunks stop a man
    const kept = (kind) => (level.view.props ?? []).filter((p) => p.kind === kind && !(kind === 'rock' && level.id === 'lantern-gulch' && p.size?.[0] >= 4 && p.z < -114 && p.z > -160)) /* the mine's heaps are drawn in assets/models/gulch */, one = (tint) => ({ size: [1, 1.3], tint }); kept('tree').forEach((p, i) => strew('cottonwood', 1 + i % 2, false, [[p.x, p.y ?? 0, p.z, i * 1.9, 0.95 + 0.06 * ((i * 7) % 3)]], one(0.05), dice('tree' + i))); kept('cactus').forEach((p, i) => strew('saguaro', 3 + i % 2, false, [[p.x, p.y ?? 0, p.z, i * 2.1, 0.95 + (i % 3) * 0.1]], one(0.04), dice('cactus' + i))); kept('rock').forEach((p, i) => strew('rock', 1 + i, false, [[p.x, p.y ?? 0, p.z, 0, 1]], { size: [1, 1], tint: 0.05, box: p.size ?? [2, 1.5, 2], more: { which: i, cold: !!level.snow, snow: !!level.snow && sky(p.x, (p.y ?? 0) + (p.size?.[1] ?? 1.5) + 0.4, p.z) > 0.5 } }, dice('rock' + i))); kept('pricklypear').forEach((p, i) => strew('pricklypear', 1, false, [[p.x, p.y ?? 0, p.z]], one(0.05), dice('pear' + i)));
    if (made !== book.n) { paint.u.uShapes.value?.dispose(); paint.u.uShapes.value = book.texture(); made = book.n; }

    // The far ones square by square, so those behind him cost nothing: of each square the big leaves or the specks. Then what throws the shadows, and the near ones.
    const draws = [], squares = new Map(), [bx0, bz0, bx1, bz1] = level.bounds ?? [-60, -60, 60, 60]; for (const p of all) { const c = `${Math.floor(p.x / CELL)}/${Math.floor(p.z / CELL)}`; squares.get(c)?.push(p) ?? squares.set(c, [p]); }
    const fill = (material, list, which, size, name, ball, into = group) => { if (!list.length) return null; const d = new Crowd(material, size, list.reduce((k, p) => k + Crowd.slices(p.s[which], size), 0), name); for (const p of list) d.put(p.s[which], p.m, p.c, p.sky); d.all = list; d.which = which; const M = d.mesh; M.userData.crowd = d; M.frustumCulled = true; M.boundingSphere = ball.clone(); into.add(M); draws.push(d); return M; };
    const lamps = [lamp(dark, true), lamp(dark, false)]; group.add(lamps[0]);
    const around = (l, b = new THREE.Box3()) => { b.makeEmpty(); for (const p of l) { b.expandByPoint(P.set(p.x, p.y, p.z)); if (TALL.has(p.name)) b.expandByPoint(P.set(p.x, p.y + 6, p.z)); } return b.expandByScalar(1.8); };
    const fields = [...squares].map(([key, here]) => {
      const box = new THREE.Box3(), of = around; /* what a list of plants fills */ box.copy(of(here)); const ball = ballRound(here, new THREE.Sphere()), tiny = (p) => p.s.far[1] <= SLICE.tiny, tall = (p) => TALL.has(p.name), low = here.filter((p) => !tall(p)), high = here.filter(tall), F = { box, near: [], far: [], shade: null }, root = new THREE.Group(); root.name = `plants:far ${key}`; group.add(root); // its `visible` is for others to set (the hotel hides the land from the cellar), its meshes' is mine
      const see = (l, which, size, name) => { const m = fill(paint.far, l, which, size, `plants:${name}`, ball, root); if (m) { m.receiveShadow = true; m.userData.box = around(l); } return m; }; // box: what they fill in the level (houses.js asks it: does it stand behind a house?)
      see(high, 'far', SLICE.far, 'tall'); F.near.push(see(low.filter((p) => !tiny(p)), 'far', SLICE.far, 'big'), see(low.filter(tiny), 'far', SLICE.tiny, 'grass')); F.far.push(see(low, 'speck', SLICE.tiny, 'specks'));
      const dim = (l, name) => { const m = fill(dark, l.filter((p) => p.s.shade), 'shade', SLICE.shade, name, ball); if (!m) return null; m.castShadow = true; m.customDepthMaterial = paint.depth; return m; }, always = (p) => p.name === 'cottonwood' || p.name === 'saguaro' || p.name === 'rock';
      const by = quality.bushShadows === false ? [] : here.filter((p) => !always(p) && p.x > bx0 - 45 && p.x < bx1 + 45 && p.z > bz0 - 45 && p.z < bz1 + 45); dim([...here.filter(always), ...by.filter(tall)], 'plants:shade'); F.shade = dim(by.filter((p) => !tall(p)), 'plants:shade'); /* a juniper's long shadow is seen from far off */ F.near = F.near.filter(Boolean); F.far = F.far.filter(Boolean); return F;
    });
    group.add(lamps[1]);
    // Round him: those within a few steps in one draw, the others in eight wedges, of which only the ones he looks at are drawn.
    const WEDGES = 8, CORE = 6, ring = Array.from({ length: WEDGES + 1 }, (_, i) => { const d = new Crowd(paint.near, SLICE.near, i ? 520 : 460, 'plants:near'); d.mesh.receiveShadow = true; d.mesh.visible = false; d.mesh.frustumCulled = true; d.mesh.boundingSphere = new THREE.Sphere(); d.mesh.userData.box = new THREE.Box3(); d.list = []; group.add(d.mesh); draws.push(d); return d; });
    /** Of a square's big leaves only those from `from` metres on: the nearer ones stand there in full, and would be drawn twice. */
    const rest = (c, eye, from) => { if (!from && c.whole !== false) return; c.whole = !from; c.mesh.count = 0; for (const p of c.all) if (!from || (p.x - eye.x) ** 2 + (p.z - eye.z) ** 2 > (from - 0.02 * p.k) ** 2) c.put(p.s[c.which], p.m, p.c, p.sky); const M = c.mesh; for (const a of [M.instanceMatrix, M.instanceColor, M.geometry.attributes.shape, M.geometry.attributes.skyVis]) a.clearUpdateRanges(); if (M.count) c.sent(); };
    const last = new THREE.Vector3(1e9, 0, 0), reach = paint.u.uNear.value, T = { group, all };
    /** The plants round him in full: dealt again when he has gone two metres. */
    const deal = (eye) => {
      last.copy(eye); const near = []; for (const p of all) { const d = (p.x - eye.x) ** 2 + (p.z - eye.z) ** 2; if (d < reach * reach) near.push([d, p]); } near.sort((a, b) => a[0] - b[0]); for (const d of ring) { d.mesh.count = 0; d.list.length = 0; } let edge = reach;
      for (const [d, p] of near) { const w = d < CORE * CORE ? 0 : 1 + Math.floor(((Math.atan2(p.x - eye.x, p.z - eye.z) / (Math.PI * 2) + 1) % 1) * WEDGES) % WEDGES; if (ring[w].put(d < MID * MID ? p.s.near : p.s.mid, p.m, p.c, p.sky) < 0) { edge = Math.sqrt(d); break; } ring[w].list.push(p); }
      paint.u.uEye.value.copy(eye); paint.u.uNear.value = edge; for (const d of ring) { const M = d.mesh, H = M.geometry.attributes; M.visible = M.count > 0; if (!M.count) continue; for (const a of [M.instanceMatrix, M.instanceColor, H.shape, H.skyVis]) a.clearUpdateRanges(); d.sent(); ballRound(d.list, M.boundingSphere); around(d.list, M.userData.box); }
      for (const F of fields) { const dx = Math.max(F.box.min.x - eye.x, eye.x - F.box.max.x, 0), dz = Math.max(F.box.min.z - eye.z, eye.z - F.box.max.z, 0), d = Math.hypot(dx, dz); for (const m of F.near) { m.visible = d < SPECK; if (m.visible) rest(m.userData.crowd, eye, d < edge ? edge - 3.2 : 0); } for (const m of F.far) m.visible = d >= SPECK; if (F.shade) F.shade.visible = d < SHADE; }
      T.near = [ring.reduce((k, d) => k + d.mesh.count, 0), near.length, +edge.toFixed(1)];
    };
    // the bushes he can brush through, by two-metre squares: he goes into one and it tells, once, until he is out of it again
    const beds = new Map(), bed = (x, z) => `${Math.floor(x / 2)},${Math.floor(z / 2)}`; for (const p of all) if (BUSH[p.name]?.[1]) { const c = bed(p.x, p.z); beds.get(c)?.push(p) ?? beds.set(c, [p]); }
    const was = { x: 0, z: 0, quiet: 0, inside: new Set() };
    const brushed = (dt, f) => { const v = Math.hypot(f.x - was.x, f.z - was.z) / Math.max(dt, 1e-3); was.x = f.x; was.z = f.z; was.quiet -= dt; const off = (p) => Math.hypot(p.x - f.x, p.z - f.z) - BUSH[p.name][1] * p.k; for (const p of was.inside) if (off(p) > 0.25) was.inside.delete(p); if (v < 0.6 || v > 20) return;
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const p of beds.get(bed(f.x + i * 2, f.z + j * 2)) ?? []) { if (was.inside.has(p) || off(p) > 0 || Math.abs(p.y - f.y) > 1) continue; was.inside.add(p); if (was.quiet > 0) continue; was.quiet = 0.22; T.on?.('bush', [p.x, p.y + 0.4, p.z], Math.min(1, BUSH[p.name][0] * Math.min(1.2, p.k) * Math.min(1, 0.15 + v / 7))); } };
    T.update = (dt, t, eye, feet) => { paint.u.uT.value = t; if (feet) { brushed(dt, feet); paint.u.uFeet.value.set(feet.x, feet.y, feet.z); } if (eye && (eye.x - last.x) ** 2 + (eye.z - last.z) ** 2 > 4) deal(eye); };
    /** A ball through a plant shakes it. Gives its name and place, or null. */
    T.struck = (from, dir, far = 200) => { let best = null, b = far, mid = 0; for (const p of all) { const h = p.name === 'cottonwood' ? 4.4 : 0.35, x = p.x - from[0], y = p.y + h - from[1], z = p.z - from[2], a = x * dir[0] + y * dir[1] + z * dir[2]; if (a < 0.5 || a > b) continue; const e = (x - dir[0] * a) ** 2 + (y - dir[1] * a) ** 2 + (z - dir[2] * a) ** 2; const wide = h > 1 ? 4 : 0.2 * p.k; if (e < wide) { b = a; best = p; mid = 1 - e / wide; } } if (best) paint.u.uHit.value.set(best.x, best.y, best.z, paint.u.uT.value); if (best && BUSH[best.name]) T.on?.('bush', [0, 1, 2].map((i) => from[i] + dir[i] * b), Math.min(1, BUSH[best.name][0] * Math.min(1.2, best.k) * (0.6 + 0.4 * mid))); return best && { name: best.name, at: [best.x, best.y, best.z] }; };
    T.dispose = () => { for (const d of draws) d.dispose(); for (const m of lamps) { m.geometry.dispose(); m.material.dispose(); } group.removeFromParent(); }; T.triangles = () => ({ far: all.reduce((k, p) => k + p.s.far[1] / 3, 0), shade: all.reduce((k, p) => k + (p.s.shade?.[1] ?? 0) / 3, 0), near: T.near?.slice(), count: all.length });
    return T;
  }
  return { build, paint };
}
