// The town in the snow as in picture 1 (Robin, 2026-12-27: "It should be more like this look"): the mountain, the pines, the sea of cloud, the peaks. What is
// walked, and every house, is Wade, GD's; nothing here stops a man or a ball.                                         Virgil, AD, 2026-12-27.
//   const alpine = makeAlpine({ renderer, skyLit, sunVector, air: AIR, lean });       once. lean: a weak computer: half the pines, plain heaps of cloud
//   round = alpine.build(level, world.group, def); scene.add(round.group);            each time a level with `snow` is built, after its world
//   round.update(eye, here, t); round.dispose();
import * as T from 'three';
import { recut, farShade, snowRock } from './rock.js';
import { plant, pines } from './pines.js';
import { cloudSea } from './cloud.js';
import { peaks } from './peaks.js';
import { noise, fold, sm, lerp, min, max, hypot, abs, floor } from './bits.js';

/** How far a place lies from everything that is walked, or that has to meet the rock exactly (a mouth, the ore cart's way). */
function nearOf(level) {
  const L = level.land, R = [...(L.flats ?? []).map((f) => f.rect), ...(L.mouths ?? []).map((m) => m.rect), ...(L.decks ?? []).map((d) => d.rect), ...(L.keep ?? [])], off = (r, x, z) => hypot(max(r[0] - x, 0, x - r[2]), max(r[1] - z, 0, z - r[3])), way = [];
  for (const l of level.lifts ?? []) if (l.rail) { let k = -9; for (const p of l.wayOf.points) if (p.k - k > 1.2) { way.push(p); k = p.k; } }
  return (x, y, z) => { let d = 1e9; for (const r of R) d = min(d, off(r, x, z)); for (const p of way) d = min(d, max(0, hypot(x - p.x, z - p.z, 0.8 * (y - p.y - 1)) - 3)); return d; };
}
/** The mountain's outline: high in the west, falling to the east, so that the town stands before the open sky on that side; its crest broken into teeth. Beside the
 *  town, where the land was one straight cut, it leans back, folds into spurs and gullies, bends away and goes down into the cloud. */
function outline(level) {
  const [x0, z0, x1, z1] = level.bounds, base = 62, sea = level.snow.cloud; return (x, y, z, d) => {
    const w = max(x0 - x, 0, x - x1), b = hypot(w, max(z0 - z, 0, z - z1)); let Y = y, Z = z;
    if (d >= 14 && y >= base) { const k = lerp(1.12, 0.34, sm(-60, 90, x + 0.1 * z)), t = sm(14, 60, d), up = y - base; Y = base + up * lerp(1, k, t) + (fold(x * 0.021 + 3, z * 0.021 + 8) - 0.45) * 0.5 * up * sm(20, 120, b) + (fold(x * 0.06, z * 0.06 + 4) - 0.5) * 9 * t; }
    if (w > 0) { const t = sm(0, 46, w), h = max(0, Y - sea); Z += t * (16 + (noise(x * 0.019 + 4, 1.5) - 0.55) * 60 + (fold(x * 0.048 + 9, Y * 0.012) - 0.5) * 26 - 0.62 * h - 0.0011 * w * w); Y = lerp(Y, sea - 26, sm(230, 415, w) * (0.75 + 0.25 * noise(x * 0.02, 7))); }
    return [x, Y, Z];
  };
}

export function makeAlpine({ renderer, skyLit, sunVector, air, lean = false }) {
  return { build(level, world, def) {
    const group = new T.Group(), own = [], old = {}, hid = [], count = {}, S = level.snow; group.name = 'alpine'; world.traverse((o) => { if (/^(land-rock|cloud-sea)$/.test(o.name)) old[o.name] = o; });
    const near = nearOf(level), sun = sunVector(def.sun.azimuth, def.sun.height), [x0, z0, x1, z1] = level.bounds, mid = [(x0 + x1) / 2, 30], hide = (o) => { if (o) { o.visible = false; hid.push(o); } }, rock = old['land-rock'], top = new Map(), T4 = (x, z) => `${floor(x / 4)},${floor(z / 4)}`;
    // Where the ore cart rides in, the land itself stood across the tunnel's mouth: its box is cut out of the rock, as deep as the first of the caves.
    const holes = (level.land.mouths ?? []).filter((m) => m.track).flatMap(({ rect: [a, b, c, d], y0, y1 }) => [[a + 0.05, y0 + 0.05, b - 2.4, c - 0.05, y1 - 0.4, d + 6], [a - 0.9, y0 - 0.5, b - 11, c + 0.9, y1 + 0.4, b - 2.4]]);
    let g = null; if (rock) {
      g = recut(T, rock.geometry, { near, warp: outline(level), holes, drop: (x, y, z) => { const d = hypot(max(x0 - x, 0, x - x1), max(z0 - z, 0, z - z1)); return d > 430 || (y < S.cloud - 12 && d > 30); } }); hide(rock);
      const P = g.attributes.position.array; for (let i = 0; i < P.length; i += 9) for (const [a, b, c] of [[1, 0, 0], [0, 1, 0], [0, 0, 1], [0.34, 0.33, 0.33]]) { const k = T4(P[i] * a + P[i + 3] * b + P[i + 6] * c, P[i + 2] * a + P[i + 5] * b + P[i + 8] * c); top.set(k, max(top.get(k) ?? -99, P[i + 1] * a + P[i + 4] * b + P[i + 7] * c)); }
      const list = plant(g, { near, low: S.cloud + 6, high: 190, clear: 5, reach: 300, tries: 9000, many: lean ? 160 : 330, grove: (x, z) => sm(0.42, 0.72, noise(x * 0.03 + 5, z * 0.03 + 2)) }), wood = pines(T, skyLit, list), shade = farShade(T, renderer, [{ geometry: g, matrixWorld: new T.Matrix4(), updateMatrixWorld() {} }, ...wood.children], sun), m = new T.Mesh(g, snowRock(T, skyLit, shade)); m.name = 'alpine:rock'; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; group.add(m, wood); own.push(g, m.material, shade, { dispose: m.material.userData.dispose }, ...wood.children.map((q) => q.geometry), wood.children[0].material);
      count.rock = [rock.geometry.attributes.position.count / 3, g.attributes.position.count / 3]; count.pines = [list.length, wood.children.reduce((n, q) => n + (q.count * q.geometry.attributes.position.count) / 3, 0)];
    }
    const ways = (level.lifts ?? []).filter((l) => l.look === 'cart').map((l) => l.wayOf.points), cart = (z, r) => ways.length ? min(...ways.map((w) => { let y = 1e9; for (let i = 1; i < w.length; i++) for (const q of [z - r, z, z + r]) { const [a, b] = [w[i - 1], w[i]]; if ((q - a.z) * (q - b.z) <= 0) y = min(y, a.z === b.z ? min(a.y, b.y) : lerp(a.y, b.y, (q - a.z) / (b.z - a.z))); } return y; })) : 1e9;
    hide(old['cloud-sea']); const ropes = S.ropes ?? [0], sea = cloudSea(T, { y: S.cloud, sun, air, mid, rise: (x, z) => 9 * sm(26, 90, abs(x)) * sm(170, 60, abs(z - 20)) - 1.5 * sm(16, 4, abs(x)), open: (x, y, z, r) => (top.get(T4(x, z)) ?? -99) < y + r * 0.4, clear: (x, y, z, r) => abs(x) - r > max(...ropes.map(abs)) + 2.2 || y + r < cart(z, r) - 1.1, lean }); group.add(sea); count.cloud = [sea.userData.balls, sea.userData.triangles]; for (const q of [sea, sea.children[0]]) own.push(q.geometry, q.material);
    const far = peaks(T, skyLit, { mid }); group.add(far); own.push(far.geometry, far.material); count.peaks = far.geometry.attributes.position.count / 3;
    return { group, count, update(eye, here, t) { sea.userData.time.value = t; }, dispose() { for (const q of hid) q.visible = true; for (const q of own) q?.dispose?.(); group.clear(); group.removeFromParent(); } };
  } };
}
