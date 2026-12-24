// The land's plants in the game: strewn over the plain, thin in the town, in the wind, bending away from the player's legs
// and shaken by a ball. Near him every leaf is there, from thirty metres only a few big ones.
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
/** Where the town's own things stand (dressing.js and the level's solid ones), and the hens' yards: nothing grows there by itself. */
const ROOM = { washing: 2.6, 'stick-fence': 1.25, coop: 1.5, wreck: 2.4, corn: 1.3, beans: 0.9, tower: 3.6, horno: 1.5, barrow: 1.4, bench: 1.1, firewood: 1.1, 'pumpkin-vine': 1.1, chopping: 1.2, cross: 1.3, headboard: 1.3 };
function taken(level) { const d = DRESSING[level.id], list = [...(d?.things ?? []).filter((o) => !(o[4] > 1.2)).map(([k, x, z]) => [x, z, ROOM[k] ?? 0.6]), ...(level.view.dressing ?? []).map((o) => [o.x, o.z, ROOM[o.kind] ?? 0.8])], yards = (d?.life?.hens ?? []).map((h) => h.yard); return (x, z) => list.some((o) => (o[0] - x) ** 2 + (o[1] - z) ** 2 < o[2] ** 2) || yards.some((y) => x > y[0] - 0.4 && x < y[2] + 0.4 && z > y[1] - 0.4 && z < y[3] + 0.4); }
const SLICE = { tiny: 24, far: 96, shade: 72, near: 144 }; // corners: a plant is drawn in slices of this many, so a small one costs no more than it is
// The plants that rustle: how much there is of one (0 to 1), and how far from its middle he brushes it (none: only a ball does).
const BUSH = { sage: [0.7, 0.45], chamisa: [0.8, 0.5], juniper: [1, 0.8], yucca: [0.55, 0.4], ocotillo: [0.45, 0.3], cottonwood: [1, 0] };
export function makeLand({ stepped = null, skyLit = null } = {}) {
  const paint = crowdPaint({ stepped, skyLit }), book = new Shapes(), shapes = new Map(), dark = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }); dark.name = 'plants:shade'; let made = 0;
  const shape = (name, seed, bloom, box) => { const k = `${name}/${seed}${box ?? ''}`; let s = shapes.get(k); if (!s) { const p = grow(name, seed, false, { bloom, box }), f = name === 'cottonwood' ? p : grow(name, seed, true, { bloom, box }); s = { near: book.add(p) }; s.far = f === p ? s.near : book.add(f); s.shade = f.core.length ? book.add(f, true) : null; shapes.set(k, s); } return s; };
  function build(level, { places, quality = {}, sky = () => 1, seed = level.id } = {}) {
    const group = new THREE.Group(), all = [], full = taken(level), want = level.view.scatter ?? {}, q = quality.scatter ?? 1, m = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0); group.name = 'plants';
    const strew = (name, seed, bloom, spots, o, r) => { if (!spots.length) return; const s = shape(name, seed, bloom, o.box); for (const a of spots) { const k = a[4] ?? r.in(...o.size), v = 1 + r.in(-o.tint, o.tint); Q.setFromAxisAngle(Y, a[3] ?? r() * Math.PI * 2); m.compose(P.set(a[0], a[1] - 0.02, a[2]), Q, S.set(k * r.in(0.92, 1.1), k * r.in(0.9, 1.12), k * r.in(0.92, 1.1))); if (o.box) m.compose(P, Q, S.set(1, 1, 1)); all.push({ name, s, x: a[0], y: a[1], z: a[2], k, sky: o.box ? 1 : Math.max(0.3, sky(a[0], a[1] + 0.5, a[2])), m: m.toArray(new Float32Array(16)), c: [v * r.in(0.97, 1.04), v, v * r.in(0.95, 1.03)] }); } };
    for (const o of STREW) { const r = dice(`${seed}/${o.name}`), n = Math.round((want[o.of] ?? 0) * o.part * q); if (!n) continue; let spots = o.out ? places(0, n * 3, o.clear) : places(Math.max(1, Math.round(n / (o.herd ?? 1))), Math.round(n * (o.far ?? 3) / (o.herd ?? 1)), o.clear); if (o.herd) spots = spots.flatMap((a) => Array.from({ length: Math.round(o.herd * r.in(0.6, 1.4)) }, () => { const w = r() * 6.28, d = Math.sqrt(r()) * o.room; return [a[0] + Math.cos(w) * d, a[1], a[2] + Math.sin(w) * d]; })); spots = spots.filter((a) => !full(a[0], a[2])); for (let k = 0; k < o.kinds; k++) strew(o.name, k + 1, o.bloom !== undefined && k >= o.bloom, spots.filter((_, i) => i % o.kinds === k), o, r); }
    // the trees and the great cactuses that stand in the level: their trunks stop a man
    const kept = (kind) => (level.view.props ?? []).filter((p) => p.kind === kind), one = (tint) => ({ size: [1, 1.3], tint }); kept('tree').forEach((p, i) => strew('cottonwood', 1 + i % 2, false, [[p.x, p.y ?? 0, p.z, i * 1.9, 0.95 + 0.06 * ((i * 7) % 3)]], one(0.05), dice('tree' + i))); kept('cactus').forEach((p, i) => strew('saguaro', 3 + i % 2, false, [[p.x, p.y ?? 0, p.z, i * 2.1, 0.95 + (i % 3) * 0.1]], one(0.04), dice('cactus' + i))); kept('rock').forEach((p, i) => strew('rock', 1 + i % 3, false, [[p.x, p.y ?? 0, p.z, 0, 1]], { size: [1, 1], tint: 0.05, box: p.size ?? [2, 1.5, 2] }, dice('rock' + i))); kept('pricklypear').forEach((p, i) => strew('pricklypear', 1, false, [[p.x, p.y ?? 0, p.z]], one(0.05), dice('pear' + i)));
    if (made !== book.n) { paint.u.uShapes.value?.dispose(); paint.u.uShapes.value = book.texture(); made = book.n; }

    // the far ones in nine fields, so those behind him cost nothing; the near ones; and what throws the shadows
    const draws = [], [bx0, bz0, bx1, bz1] = level.bounds ?? [-60, -60, 60, 60], W = (bx1 - bx0 + 170) / 3, D = (bz1 - bz0 + 170) / 3, field = (p) => Math.max(0, Math.min(2, Math.floor((p.x - bx0 + 85) / W))) + 3 * Math.max(0, Math.min(2, Math.floor((p.z - bz0 + 85) / D)));
    const fill = (material, list, which, size, name) => { if (!list.length) return null; const d = new Crowd(material, size, list.reduce((k, p) => k + Crowd.slices(p.s[which], size), 0), name); for (const p of list) d.put(p.s[which], p.m, p.c, p.sky); group.add(d.mesh); draws.push(d); return d.mesh; };
    for (let f = 0; f < 9; f++) { const here = all.filter((p) => field(p) === f); if (!here.length) continue; const box = new THREE.Box3(); for (const p of here) box.expandByPoint(P.set(p.x, p.y, p.z)); box.expandByScalar(6); const ball = box.getBoundingSphere(new THREE.Sphere()); for (const [which, l] of [['grass', here.filter((p) => p.s.far[1] <= SLICE.tiny)], ['', here.filter((p) => p.s.far[1] > SLICE.tiny)]]) { const d = fill(paint.far, l, 'far', which ? SLICE.tiny : SLICE.far, `plants:far ${which}${f}`); if (d) { d.receiveShadow = true; d.frustumCulled = true; d.boundingSphere = ball.clone(); } } }
    const always = (p) => p.name === 'cottonwood' || p.name === 'saguaro' || p.name === 'rock', c = fill(dark, all.filter((p) => p.s.shade && (always(p) || (quality.bushShadows !== false && p.x > bx0 - 45 && p.x < bx1 + 45 && p.z > bz0 - 45 && p.z < bz1 + 45))), 'shade', SLICE.shade, 'plants:shade'); if (c) { c.castShadow = true; c.customDepthMaterial = paint.depth; }
    const close = new Crowd(paint.near, SLICE.near, 2600, 'plants:near'); close.mesh.receiveShadow = true; group.add(close.mesh); draws.push(close);
    const last = new THREE.Vector3(1e9, 0, 0), reach = paint.u.uNear.value, T = { group, all };
    /** The plants round him in full: dealt again when he has gone two metres. */
    const deal = (eye) => { last.copy(eye); const near = []; for (const p of all) { const d = (p.x - eye.x) ** 2 + (p.z - eye.z) ** 2; if (d < reach * reach) near.push([d, p]); } near.sort((a, b) => a[0] - b[0]); close.mesh.count = 0; let edge = reach; for (const [d, p] of near) if (close.put(p.s.near, p.m, p.c, p.sky) < 0) { edge = Math.sqrt(d); break; } paint.u.uEye.value.copy(eye); paint.u.uNear.value = edge; close.mesh.visible = close.mesh.count > 0; close.sent(); T.near = [close.mesh.count, near.length, +edge.toFixed(1)]; };
    // the bushes he can brush through, by two-metre squares: he goes into one and it tells, once, until he is out of it again
    const beds = new Map(), bed = (x, z) => `${Math.floor(x / 2)},${Math.floor(z / 2)}`; for (const p of all) if (BUSH[p.name]?.[1]) { const c = bed(p.x, p.z); beds.get(c)?.push(p) ?? beds.set(c, [p]); }
    const was = { x: 0, z: 0, quiet: 0, inside: new Set() };
    const brushed = (dt, f) => { const v = Math.hypot(f.x - was.x, f.z - was.z) / Math.max(dt, 1e-3); was.x = f.x; was.z = f.z; was.quiet -= dt; const off = (p) => Math.hypot(p.x - f.x, p.z - f.z) - BUSH[p.name][1] * p.k; for (const p of was.inside) if (off(p) > 0.25) was.inside.delete(p); if (v < 0.6 || v > 20) return;
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const p of beds.get(bed(f.x + i * 2, f.z + j * 2)) ?? []) { if (was.inside.has(p) || off(p) > 0 || Math.abs(p.y - f.y) > 1) continue; was.inside.add(p); if (was.quiet > 0) continue; was.quiet = 0.22; T.on?.('bush', [p.x, p.y + 0.4, p.z], Math.min(1, BUSH[p.name][0] * Math.min(1.2, p.k) * Math.min(1, 0.15 + v / 7))); } };
    T.update = (dt, t, eye, feet) => { paint.u.uT.value = t; if (feet) { brushed(dt, feet); paint.u.uFeet.value.set(feet.x, feet.y, feet.z); } if (eye && (eye.x - last.x) ** 2 + (eye.z - last.z) ** 2 > 4) deal(eye); };
    /** A ball through a plant shakes it. Gives its name and place, or null. */
    T.struck = (from, dir, far = 200) => { let best = null, b = far, mid = 0; for (const p of all) { const h = p.name === 'cottonwood' ? 4.4 : 0.35, x = p.x - from[0], y = p.y + h - from[1], z = p.z - from[2], a = x * dir[0] + y * dir[1] + z * dir[2]; if (a < 0.5 || a > b) continue; const e = (x - dir[0] * a) ** 2 + (y - dir[1] * a) ** 2 + (z - dir[2] * a) ** 2; const wide = h > 1 ? 4 : 0.2 * p.k; if (e < wide) { b = a; best = p; mid = 1 - e / wide; } } if (best) paint.u.uHit.value.set(best.x, best.y, best.z, paint.u.uT.value); if (best && BUSH[best.name]) T.on?.('bush', [0, 1, 2].map((i) => from[i] + dir[i] * b), Math.min(1, BUSH[best.name][0] * Math.min(1.2, best.k) * (0.6 + 0.4 * mid))); return best && { name: best.name, at: [best.x, best.y, best.z] }; };
    T.dispose = () => { for (const d of draws) d.dispose(); group.removeFromParent(); }; T.triangles = () => ({ far: all.reduce((k, p) => k + p.s.far[1] / 3, 0), shade: all.reduce((k, p) => k + (p.s.shade?.[1] ?? 0) / 3, 0), near: T.near?.slice(), count: all.length });
    return T;
  }
  return { build, paint };
}
