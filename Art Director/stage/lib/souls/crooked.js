// The hill of All Souls as in Robin's pick of 2026-12-29, "The crooked church.": the church from outside, the graves, the bank with its crypts, the gate, the
// fence, the dead trees, the lamps and the mist. Where things stand comes from Wade, GD's data; nothing here stops a man or a ball.   Virgil, AD, 2026-12-29.
//   const hill = crooked({ paint: houses.own, skyLit, lean, props: level.view.props, houses, plans, height });   when the level is built; hill.group goes where the yard is drawn
//   mine(b), top(b): which boxes of the level's I draw myself, and how high the rest still are drawn
//   hill.angel: her shape (one for all), hill.paint what she is painted with; hill.skin: what a ball marks; hill.update(t); hill.dispose()
import * as T from 'three';
import { Mesh, some, noise, sin, cos, floor, max, min, hypot, abs, PI, TAU, deadTree } from './kit.js';
import { churchOutside } from './church.js';
import { graves, heaps, bank, stair, crypt, gate, fence, lampPost, angel, cottage } from './hill.js';
import { halos, mist } from './veils.js';
import { smoke } from '../lake/smoke.js';
import { AIR } from '../../look/air.js';
import { GRAVES, OPEN, CRYPTS, LAND } from '../../../src/data/souls.js';

/** The walls round the yard, the posts of the gate, the cribs beside the stair, the frames of the crypts' doors: these boxes stay in the rules, and mine stand in their places. */
export const mine = (b) => b.mat === 'stone' && ((!b.building && b.y1 > 15.9) || (b.building === 'under' && b.z0 > 13.9 && b.y1 > 16));
/** The stone towers go up only as far as my wooden ones hide them. */
export const top = (b) => (b.building === 'cathedral' && b.z0 > -14 && abs(b.x0 + b.x1) > 24 && b.y1 > 39 ? (b.x0 > 0 ? 38.9 : min(b.y1, 48.3)) : b.y1);
/** What a small house of his has outside its walls (frames, flower boxes, ice, a painted edge): my boards and my roof stand there. */
export const stripped = (plan) => { const w = plan.boxes.map((b) => (Array.isArray(b) ? b : [b.x0, b.y0, b.z0, b.x1, b.y1, b.z1, b.mat])).filter((b) => b[6] === 'planks'), x = max(...w.map((b) => b[3])), z = Math.min(3.4, max(...w.map((b) => b[5]))); return plan.trim.filter((t) => (Array.isArray(t) ? !/^(cream|darkWood|cloth|planks)$/.test(t[6]) || (max(-t[0], t[3]) < x + 0.02 && max(-t[2], t[5]) < z + 0.02) : !(t.up && t.mat === 'cream'))).map((t) => (t.gable ? { ...t, snow: 0, over: 0, trim: [0.3, 0.27, 0.25] } : t)); };
/** The stone frames round the doors in the bank, seen from the yard only. */
export const under = (t) => !(Array.isArray(t) && t[6] === 'stone' && t[2] > 13.9 && t[1] > 15.9);
/** What of the cathedral's own small pieces (its plan's `trim`) can only be seen from outside: behind my boards nobody sees it. */
export const inside = (t) => { if (!Array.isArray(t)) return true; const [x0, , z0, x1, , z1] = t, far = max(abs(x0), abs(x1)); return !(z1 > -5.96 || z0 < -80.95 || far > (z0 > -14 ? 19.49 : z0 > -43 ? 12.92 : z0 > -57.1 ? 20.89 : 8.92)); };
const LIGHT = '#e0dc7c';

/** Sky and lamps on every corner: less sky on what looks down or stands low between things, a lamp's light on what is near it and turned to it. */
function lit(m, lamps, under) {
  const cell = 6, grid = new Map(), key = (a, b) => a * 4096 + b, n = m.verts, B = new Uint8Array(n * 3);
  for (const l of lamps) { const r = l[4] * 2.2; for (let i = floor((l[0] - r) / cell); i <= floor((l[0] + r) / cell); i++) for (let j = floor((l[2] - r) / cell); j <= floor((l[2] + r) / cell); j++) { const k = key(i + 2048, j + 2048); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(l); } }
  for (let i = 0; i < n; i++) {
    const x = m.pos[i * 3], y = m.pos[i * 3 + 1], z = m.pos[i * 3 + 2], nx = m.nor[i * 3], ny = m.nor[i * 3 + 1], nz = m.nor[i * 3 + 2]; let s = ny < -0.3 ? 0.45 : 1, l = 0; for (const [x0, y0, z0, x1, y1, z1, k] of under) if (x > x0 && x < x1 && y > y0 && y < y1 && z > z0 && z < z1) s = min(s, k);
    for (const [a, b, e, p, r] of grid.get(key(floor(x / cell) + 2048, floor(z / cell) + 2048)) ?? []) { const dx = a - x, dy = b - y, dz = e - z, d = hypot(dx, dy, dz); if (d < r * 2.2) l += ((p * (max(0, (dx * nx + dy * ny + dz * nz) / (d || 1)) * 0.82 + 0.18)) / (1 + (d / (r * 0.4)) ** 2)) * (1 - d / (r * 2.2)); }
    B[i * 3] = s * 255; B[i * 3 + 1] = min(255, l * 255); B[i * 3 + 2] = 255;
  }
  const p = m.pack(B), g = new T.BufferGeometry(), a = (name, arr, k, norm) => g.setAttribute(name, new T.BufferAttribute(arr, k, norm)); a('position', p.position, 3); a('normal', p.normal, 4, true); a('uv', p.uv, 2); a('paint', p.paint, 4); a('edge', p.edge, 4); a('still', p.light, 4); g.setIndex(new T.BufferAttribute(p.index, 1)); g.computeBoundingSphere(); return g;
}
/** Words cut in a board. */
function name(skyLit, [[x, y, z], w, h, words]) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 98; const g = c.getContext('2d'); g.font = '700 74px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (const [ink, d] of [['#1c1814', 0], ['#e8d8a4', 3]]) { g.fillStyle = ink; [...words].forEach((q, i) => g.fillText(q, 256 + (i - (words.length - 1) / 2) * 50 + d * 0.6, 52 + d + (some(i, 3) - 0.5) * 7)); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const geo = new T.PlaneGeometry(w, h); geo.setAttribute('skyVis', new T.Float32BufferAttribute([0.8, 0.8, 0.8, 0.8], 1)); const q = new T.Mesh(geo, skyLit(new T.MeshLambertMaterial({ map: t, transparent: true, emissive: '#8a8458', emissiveMap: t, emissiveIntensity: 0.5 }))); q.position.set(x, y, z); q.rotation.z = -0.023; q.name = 'crooked:name'; return q;
}

export function crooked({ paint: was, skyLit, lean = false, props = [], houses = [], plans = {}, height }) {
  const paint = was.clone(); paint.defines = was.defines; paint.onBeforeCompile = (q, r) => { was.onBeforeCompile.call(was, q, r); q.uniforms.houseLamp = { value: new T.Color(LIGHT).multiplyScalar(1.25) }; }; paint.customProgramCacheKey = () => `${was.customProgramCacheKey()}-souls`;
  const group = new T.Group(), near = new T.Group(), own = [paint], c = { m: null, lamps: [], halos: [], names: [] }, parts = {}, chimneys = [], E = LAND.edge, F = LAND.face, Z = LAND.gate, G = 16, H = 22; group.name = 'crooked'; near.name = 'crooked:near'; group.add(near);
  const part = (id) => (parts[id] ??= new Mesh());
  c.m = part('church'); churchOutside(c);
  // the graves, in squares, so that what is behind his back is not drawn
  graves(c, GRAVES, (x, z) => part(`graves-${floor((x + 48) / 24)}-${floor((z - 14) / 25)}`)); heaps(part('graves-1-1'), OPEN);
  const front = part('bank'), doors = LAND.caves.filter((q) => q.look === 'door').map((q) => [q.rect[0], q.rect[2], q.y, q.top]); bank(front, doors, E); stair(front, LAND.stairs);
  Object.entries(CRYPTS).forEach(([id, q], i) => { front.push(q.x ?? q, G, F); crypt(c, front, id, i); front.pop(); });
  const round = part('fence'); gate(c, round, Z); for (const s of [-1, 1]) { fence(round, s < 0 ? -E : 2.95, Z, s < 0 ? -2.95 : E, Z, G); fence(round, s * (E - 0.25), F, s * (E - 0.25), Z, G); fence(round, s * E, -6, s * E, F, H); fence(round, s < 0 ? -E : 19.5, -6.2, s < 0 ? -19.5 : E, -6.2, H); }
  for (const [i, p] of props.filter((q) => q.kind === 'lamppost').entries()) { lampPost(c, round, p.x, p.y ?? 0, p.z, i); c.halos.push([p.x, (p.y ?? 0) + 2.8, p.z, 2.6]); }
  for (const [i, [x, z]] of [[-18.6, 95], [18.4, 98], [-19.5, 106], [19.2, 108]].entries()) deadTree(round, x, G - 0.1, z, 11 + 2 * some(i, 6), 0.36, 21 + i * 3, { tint: '#383432', lean: 0.6 * (some(i, 7) - 0.5), most: 170 });
  for (const [i, h] of houses.entries()) { const plan = plans[h.plan]; round.push(h.at[0], h.y ?? 0, h.at[1], ((h.deg ?? 0) * PI) / 180); cottage(round, plan, i); for (const b of plan.boxes) { const [x0, , z0, x1, y1, z1, mat] = Array.isArray(b) ? b : [b.x0, b.y0, b.z0, b.x1, b.y1, b.z1, b.mat]; if (mat === 'stone' && y1 > 5) chimneys.push([...round.at([(x0 + x1) / 2, y1 + 0.1, (z0 + z1) / 2]), 0.75, 0]); } for (const l of plan.lamps) if (l.z > 2.75) { const p = round.at([l.x, l.y, l.z + 0.15]); c.lamps.push([...p, 0.8, 4]); c.halos.push([...p, 1.5]); } round.pop(); }
  for (const q of c.lamps) q[4] ??= 6;
  const under = [[-4.4, G + 3, Z - 1.5, 4.4, G + 7, Z + 1.5, 0.55], [-3.4, H, -6, 3.4, H + 9, -2.7, 0.6]]; let triangles = 0;
  for (const [id, m] of Object.entries(parts)) { const g = lit(m, c.lamps, under), q = new T.Mesh(g, paint); q.name = `crooked:${id}`; q.castShadow = q.receiveShadow = true; near.add(q); own.push(g); triangles += m.idx.length / 3; }
  // her shape, for all the angels; and the wood beyond the fence, two trees in many places
  const a = new Mesh(); angel(a); const shape = lit(a, [], []); own.push(shape);
  const wood = [0, 1].map((k) => { const m = new Mesh(); deadTree(m, 0, 0, 0, 11, 0.34, 11 + k * 5, { tint: '#34302e', lean: 0.5 * (k ? 1 : -1), most: 64 }); const g = lit(m, [], []); own.push(g); return { g, at: [] }; });
  for (let i = 0; i < (lean ? 130 : 190); i++) { const x = (some(i, 1) - 0.5) * 230, z = -140 + some(i, 2) * 300, out = max(abs(x) - E, z - Z, -112 - z); if (out < 4 || out > 60 || (abs(x) < 19 && z > 0)) continue; wood[i % 2].at.push([x, height(x, z) - 0.2, z, 0.75 + 0.85 * some(i, 3), some(i, 4) * TAU]); }
  const M = new T.Matrix4(), V = new T.Vector3(), Q = new T.Quaternion(), S = new T.Vector3(), UP = new T.Vector3(0, 1, 0); for (const { g, at } of wood) { const q = new T.InstancedMesh(g, paint, at.length); at.forEach(([x, y, z, s, r], i) => q.setMatrixAt(i, M.compose(V.set(x, y, z), Q.setFromAxisAngle(UP, r), S.setScalar(s)))); q.frustumCulled = false; q.name = 'crooked:wood'; group.add(q); own.push(q); triangles += (at.length * g.index.count) / 3; }
  for (const n of c.names) { const q = name(skyLit, n); own.push(q.geometry, q.material.map, q.material); group.add(q); }
  // far off, all round, the tops of a black forest: the land does not end in a ruled line
  { const p = [], n = [], N = 620, at = (i) => { const u = (i / N) * TAU, k = 1 + 0.08 * sin(u * 5 + 1) + 0.05 * sin(u * 11), x = cos(u) * 172 * k, z = -22 + sin(u) * 218 * k; return [x, z, 17 + 11 * noise(x * 0.018 + 4, z * 0.018 + 9) + 5 * noise(x * 0.07, z * 0.07) + 1.4 * some(i % N, 33)]; }; for (let i = 0; i < N; i++) { const [a, b, h] = at(i), [e, f, g] = at((i + 1) % N), t = (h + g) / 2 + 0.4 + 5.6 * some(i, 31) ** 1.7, w = 0.3 + 0.4 * some(i, 32); p.push(a, -12, b, a, h, b, e, -12, f, e, -12, f, a, h, b, e, g, f, a, h, b, a + (e - a) * w, t, b + (f - b) * w, e, g, f); for (let k = 0; k < 9; k++) n.push(0, 1, 0); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('skyVis', new T.Float32BufferAttribute(new Float32Array(p.length / 3).fill(0.3), 1)); const q = new T.Mesh(g, skyLit(new T.MeshLambertMaterial({ color: '#27352e', side: T.DoubleSide }))); q.name = 'crooked:far'; q.frustumCulled = false; group.add(q); own.push(g, q.material); triangles += N * 3; }
  const rags = []; for (let i = 0; i < (lean ? 40 : 90); i++) { const z = 17 + 64 * some(i, 1), x = (some(i, 2) - 0.5) * 92; rags.push([x, G + 0.8 + 1.0 * some(i, 4), z, 8 + 12 * some(i, 5), 1.5 + 2.1 * some(i, 6), 0.35 + 0.65 * some(i, 7)]); } for (let i = 0; i < (lean ? 8 : 20); i++) rags.push([(some(i, 12) - 0.5) * 90, H + 0.8, -4 + 14 * some(i, 11), 9 + 9 * some(i, 15), 1.6 + 1.6 * some(i, 16), 0.3 + 0.5 * some(i, 17)]);
  const veil = [halos(c.halos, '#e2e08a', 0.5), mist(rags, '#7fa48e', 0.46)]; for (const q of veil) { group.add(q); own.push(q.geometry, q.material.uniforms.map.value, q.material); }
  const puffs = chimneys.length ? smoke(T, chimneys, { air: { value: AIR }, wind: [-0.35, 0.12], lit: '#7d9a88', dark: '#33473e' }) : null; if (puffs) { puffs.mesh.name = 'crooked:smoke'; group.add(puffs.mesh); own.push(...puffs.own); }
  return { group, near, paint, angel: shape, triangles, lamps: c.lamps, update(t) { veil[1].material.uniforms.t.value = t; puffs?.update(t); }, dispose() { for (const q of own) q?.dispose?.(); } };
}
