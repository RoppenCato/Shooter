// The hill of All Souls as in Robin's pick of 2026-12-29, "The crooked church.": the church from outside, the graves, the bank with its crypts, the gate, the
// fence, the dead trees, the lamps and the mist. Where things stand comes from Wade, GD's data; nothing here stops a man or a ball.   Virgil, AD, 2026-12-29.
//   const hill = crooked({ paint: houses.own, skyLit, lean, props: level.view.props, houses, plans, height });   when the level is built; hill.group goes where the yard is drawn
//   mine(b): which boxes of the level's I draw myself; naveTrim(list): what stays of the cathedral's small pieces
//   hill.light(lamps): the level's lamps, once they are there: the church's inside is lit by them, and goes dark where one is shot out
//   hill.show(x, y, z, open, up): where the eye is, whether the great doors stand open, 1: one may look up the long stair; 2: one stands in it, under the hill. Says whether nothing of the yard is to be seen
//   hill.shot(from, to): a ball that flies through the church: the candles know
//   hill.angel: her shape (one for all), hill.paint what she is painted with; hill.skin: what a ball marks; hill.update(t, eye, game); hill.dispose()
import * as T from 'three';
import { Mesh, some, noise, sin, cos, floor, max, min, hypot, abs, PI, TAU, deadTree } from './kit.js';
import { churchOutside } from './church.js';
import { graves, heaps, bank, stair, crypt, gate, fence, lampPost, angel, cottage } from './hill.js';
import { halos, mist, rays } from './veils.js';
import { flames } from './flames.js';
import { carveAll, BOARD } from './relics.js';
import { readSaints } from './saints.js';
import { ogive } from './kit.js';
import SAINTS from './saints.bin?url';
import PAINTING from './retablo.webp?url';
import { BASE, naveBox, naveInside, moonIn, shell as hull, reaches, coffin } from './nave.js';
import { shadeOnly } from '../houses/houses.js';
import { smoke } from '../lake/smoke.js';
import { AIR } from '../../look/air.js';
import { GRAVES, OPEN, CRYPTS, LAND } from '../../../src/data/souls.js';

/** The walls round the yard, the posts of the gate, the cribs beside the stair, the frames of the crypts' doors: these boxes stay in the rules, and mine stand in their places. */
export const mine = (b) => naveBox(b) || b.mat === 'stone' && ((!b.building && b.y1 > 15.9) || (b.building === 'under' && b.z0 > 13.9 && b.y1 > 16));
/** What a small house of his has outside its walls (frames, flower boxes, ice, a painted edge): my boards and my roof stand there. */
export const stripped = (plan) => { const w = plan.boxes.map((b) => (Array.isArray(b) ? b : [b.x0, b.y0, b.z0, b.x1, b.y1, b.z1, b.mat])).filter((b) => b[6] === 'planks'), x = max(...w.map((b) => b[3])), z = Math.min(3.4, max(...w.map((b) => b[5]))); return plan.trim.filter((t) => (Array.isArray(t) ? !/^(cream|darkWood|cloth|planks)$/.test(t[6]) || (max(-t[0], t[3]) < x + 0.02 && max(-t[2], t[5]) < z + 0.02) : !(t.up && t.mat === 'cream'))).flatMap((t) => (t.gable ? { ...t, snow: 0, over: 0, trim: [0.3, 0.27, 0.25] } : Array.isArray(t) && t[6] === 'glow' ? lampGlow(t) : [t])); };
/** Light in the green fog: a flame is pale, and a lit pane is darkest at its foot. */
const lampGlow = (t) => (t[4] - t[1] < 0.9 ? [[...t.slice(0, 7), [2.5, 2.3, 1.05], ...t.slice(8)]] : [[0, 0.3, [0.42, 0.6, 0.36]], [0.3, 0.62, [0.66, 0.88, 0.5]], [0.62, 1, [0.9, 1.12, 0.62]]].map(([a, b, c]) => { const q = [...t]; q[1] = t[1] + (t[4] - t[1]) * a; q[4] = t[1] + (t[4] - t[1]) * b; q[7] = c; return q; }));
/** The stone frames round the doors in the bank, seen from the yard only. */
export const under = (t) => !(Array.isArray(t) && t[6] === 'stone' && t[2] > 13.9 && t[1] > 15.9);
export { naveTrim } from './nave.js';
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
  return shapeOf(m, B);
}
function shapeOf(m, B) {
  const p = m.pack(B), g = new T.BufferGeometry(), a = (name, arr, k, norm) => g.setAttribute(name, new T.BufferAttribute(arr, k, norm)); a('position', p.position, 3); a('normal', p.normal, 4, true); a('uv', p.uv, 2); a('paint', p.paint, 4); a('edge', p.edge, 4); a('still', p.light, 4); g.setIndex(new T.BufferAttribute(p.index, 1)); g.computeBoundingSphere(); return g;
}
/** The church from inside: the windows' light on every corner that sees them, and each lamp's by itself, so that it can go out. */
function litIn(m, panes) {
  const n = m.verts, B = new Uint8Array(n * 3);
  for (let i = 0; i < n; i++) {
    const x = m.pos[i * 3], y = m.pos[i * 3 + 1] - BASE, z = m.pos[i * 3 + 2], nx = m.nor[i * 3], ny = m.nor[i * 3 + 1], nz = m.nor[i * 3 + 2]; let s = 0.29 + 0.06 * max(0, ny) + (z < -44 ? 0.05 : 0) - (y > 9 ? 0.05 : 0) - (y > 17 ? 0.05 : 0);
    for (const [a, b, e, px, , pz, k] of panes) { const dx = a - x, dy = b - y, dz = e - z, q = dx * dx + dy * dy + dz * dz; if (q > 900) continue; const d = Math.sqrt(q) || 1, turn = (dx * nx + dy * ny + dz * nz) / d, out = -(dx * px + dz * pz) / d; if (out < 0.02 || turn < -0.25) continue; s += (k * (max(0, turn) * 0.85 + 0.15) * out * reaches(a, b, e, x, y, z)) / (6 + q); }
    B[i * 3] = min(255, 255 * s); B[i * 3 + 2] = m.deep?.has(i) ? 255 * m.deep.get(i) : y > -0.01 && y < 0.2 && abs(ny) < 0.5 ? 150 : 255;
  }
  const g = shapeOf(m, B); return g;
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
  c.m = part('church'); c.way = part('way'); churchOutside(c);
  // the graves, in squares, so that what is behind his back is not drawn
  graves(c, GRAVES, (x, z) => part(`graves-${floor((x + 48) / 24)}-${floor((z - 14) / 25)}`)); heaps(part('graves-1-1'), OPEN);
  const front = part('bank'), doors = LAND.caves.filter((q) => q.look === 'door').map((q) => [q.rect[0], q.rect[2], q.y, q.top]); bank(front, doors, E); stair(front, LAND.stairs);
  Object.entries(CRYPTS).forEach(([id, q], i) => { front.push(q.x ?? q, G, F); crypt(c, front, id, i); front.pop(); });
  const round = part('fence'); gate(c, round, Z); for (const s of [-1, 1]) { fence(round, s < 0 ? -E : 2.95, Z, s < 0 ? -2.95 : E, Z, G); fence(round, s * (E - 0.25), F, s * (E - 0.25), Z, G); fence(round, s * E, -6, s * E, F, H); fence(round, s < 0 ? -E : 19.5, -6.2, s < 0 ? -19.5 : E, -6.2, H); }
  for (const [i, p] of props.filter((q) => q.kind === 'lamppost').entries()) { lampPost(c, round, p.x, p.y ?? 0, p.z, i); c.halos.push([p.x, (p.y ?? 0) + 2.8, p.z, 2.6]); }
  for (const [i, [x, z]] of [[-18.6, 95], [18.4, 98], [-19.5, 106], [19.2, 108]].entries()) deadTree(round, x, G - 0.1, z, 11 + 2 * some(i, 6), 0.36, 21 + i * 3, { tint: '#383432', lean: 0.6 * (some(i, 7) - 0.5), most: 170 });
  for (const [i, h] of houses.entries()) { const plan = plans[h.plan]; round.push(h.at[0], h.y ?? 0, h.at[1], ((h.deg ?? 0) * PI) / 180); cottage(round, plan, i); for (const b of plan.boxes) { const [x0, , z0, x1, y1, z1, mat] = Array.isArray(b) ? b : [b.x0, b.y0, b.z0, b.x1, b.y1, b.z1, b.mat]; if (mat === 'stone' && y1 > 5) chimneys.push([...round.at([(x0 + x1) / 2, y1 + 0.1, (z0 + z1) / 2]), 0.75, 0]); } for (const l of plan.lamps) if (l.z > 2.75) { const p = round.at([l.x, l.y, l.z + 0.15]); c.lamps.push([...p, 0.8, 4]); c.halos.push([...p, 1.5]); } round.pop(); }
  for (const q of c.lamps) q[4] ??= 6;
  const under = [[-4.4, G + 3, Z - 1.5, 4.4, G + 7, Z + 1.5, 0.55], [-3.4, H, -6, 3.4, H + 9, -2.7, 0.6], [-2, H, -7, 2, H + 5.2, -6, 0.16]]; let triangles = 0;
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
  // ---- the church from inside (nave.js): meshes of its own, that a ball marks as it marks the rest
  const within = new T.Group(), room = {}, dim = was.clone(); within.name = 'crooked:inside'; dim.defines = was.defines; dim.onBeforeCompile = (q, r) => { was.onBeforeCompile.call(was, q, r); q.uniforms.houseLamp = { value: new T.Color('#e2dea4').multiplyScalar(1.1) }; q.uniforms.houseShare = { value: 0.7 }; q.fragmentShader = q.fragmentShader.replace(/float wave = [^;]*;\n([^;]*)inSteps\( vStill\.y, 9\.0 \) \* wave/, `vec3 flameAt = cameraPosition - ( vec4( vViewPosition, 0.0 ) * viewMatrix ).xyz; // candle light is never still: its edges walk a little, each corner of the church by itself
  float wave = 0.60 * sin( houseTime * 6.3 + flameAt.x * 0.8 + flameAt.y * 0.5 ) * sin( houseTime * 9.1 + flameAt.z * 0.7 ) + 0.4 * sin( houseTime * 15.7 + flameAt.z * 1.1 - flameAt.x * 0.6 );
$1inSteps( vStill.y * ( 1.0 + 0.075 * wave ), 9.0 ) * ( 1.0 + 0.05 * wave )`).replaceAll('if ( pointLight.distance > 17.0 )', 'if ( pointLight.distance < 12.0 ) directLight.color *= 0.22; // the candles, whose light is in the paint already\nif ( pointLight.distance > 17.0 )').replace(/getDirectionalLightInfo\( directionalLight, directLight \);/g, `$&
  directLight.color *= 7.0; // the moon on the floor: hardly a tenth of it would be seen
  { // and it is there only where a line to it goes out by the five windows, over the screen; the shadow alone lets the edge of every batten glitter
    vec3 moonTo = ( vec4( directLight.direction, 0.0 ) * viewMatrix ).xyz, moonAt = cameraPosition - ( vec4( vViewPosition, 0.0 ) * viewMatrix ).xyz; float moonGo = min( moonTo.z, -0.001 );
    vec2 moonOut = moonAt.xy + moonTo.xy * ( ${(-80 - 0.35).toFixed(2)} - moonAt.z ) / moonGo, moonBy = moonAt.xy + moonTo.xy * ( -68.10 - moonAt.z ) / moonGo;
    if ( abs( moonOut.x ) > 6.05 || moonOut.y < ${(BASE + 5.9).toFixed(2)} || moonOut.y > ${(BASE + 16.6).toFixed(2)} || moonAt.z < -79.9 || ( moonAt.z > -68.10 && abs( moonBy.x ) < 4.15 && moonBy.y < ${(BASE + 6.45).toFixed(2)} ) ) directLight.color *= 0.0;
  }`); }; dim.customProgramCacheKey = () => `${was.customProgramCacheKey()}-church`; own.push(dim); group.add(within);
  const d = { panes: [], hung: [], wax: [], glows: [], part: (id) => { if (!room[id]) { room[id] = new Mesh(); room[id].push(0, BASE, 0); } return room[id]; } }; naveInside(d); for (const q of d.panes) q[1] -= BASE;
  for (const [x, z, y, k] of d.hung) { const up = 18 + 9.4 * max(0, 1 - abs(z + 50) / 6); room.crossing.rod([x, y + 1.9 * k, z], [x + 0.05, up, z], 0.028, 0.028, 4, 'cloth', { tint: '#9a8a66' }); }
  room.saints = new Mesh(); room.saints.quad([0, BASE - 9, 0], [0.01, BASE - 9, 0], [0.01, BASE - 8.99, 0], [0, BASE - 8.99, 0], 'wood'); // the carved ones come when their file is read
  for (const [id, m] of Object.entries(room)) { const g = litIn(m, d.panes), q = new T.Mesh(g, dim); q.name = `crooked:${id}`; q.receiveShadow = true; within.add(q); own.push(g); triangles += m.idx.length / 3; }
  const box = new Mesh(); box.push(0, BASE - 1, 0); box.push(0, 1, 0); coffin(box, '#7c878c'); box.pop(); for (const s of [-1, 1]) box.rod([s * 0.2, 1.75, 0.1], [0, 2.15, 0], 0.024, 0.024, 4, 'cloth', { tint: '#9a8a66' }); const boxG = litIn(box, []); { const p = boxG.attributes.position; for (let i = 0; i < p.count; i++) { p.setY(i, p.getY(i) - BASE); boxG.attributes.still.array[i * 4] = 52 + 40 * abs(boxG.attributes.normal.array[i * 4]) / 127; boxG.attributes.still.array[i * 4 + 2] = 255; } boxG.computeBoundingSphere(); } own.push(boxG);
  const hung = new T.InstancedMesh(boxG, dim, d.hung.length); hung.name = 'crooked:hung'; hung.frustumCulled = false; within.add(hung); own.push(hung); const sway = (t) => { d.hung.forEach(([x, z, y, k, r], i) => hung.setMatrixAt(i, M.compose(V.set(x, BASE + y, z), Q.setFromAxisAngle(UP, r + 0.5 * sin(t * (0.1 + 0.03 * some(i, 1)) + r * 3) + 0.06 * sin(t * 0.7 + r)), S.setScalar(k)))); hung.instanceMatrix.needsUpdate = true; }; sway(0);
  // the painted board over the altar; it is as bright as the candles before it
  const board = (() => { const { x: w, y0, ys, z } = BOARD, P = ogive(-w, w, ys, 1.02, 7), top = P[7][1], pos = [], uv = [], idx = [], put = (x, y) => { pos.push(x, BASE + y, z); uv.push((x + w) / 2 / w, (y - y0) / (top - y0)); return pos.length / 3 - 1; }, mid = put(0, ys), a = put(-w, y0), b = put(w, y0), at = P.map(([x, y]) => put(x, y)); idx.push(mid, a, b, mid, at[0], a, mid, b, at[at.length - 1]); for (let i = 0; i < at.length - 1; i++) idx.push(mid, at[i + 1], at[i]);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('skyVis', new T.Float32BufferAttribute(new Float32Array(pos.length / 3).fill(0.35), 1)); g.setIndex(idx); g.computeVertexNormals(); const map = new T.TextureLoader().load(PAINTING); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8; const q = new T.Mesh(g, skyLit(new T.MeshLambertMaterial({ map, emissive: '#e2dea4', emissiveMap: map, emissiveIntensity: 0.5 }))); q.name = 'crooked:board'; within.add(q); own.push(g, map, q.material); return q; })();
  const candles = flames(d.wax.map((q) => ({ ...q, y: q.y }))); within.add(...candles.group.children); own.push(...candles.own);
  const WAY = [0.2537, -0.3907, 0.8848], beams = rays(moonIn(WAY), WAY); beams.position.y = BASE; within.add(beams); own.push(beams.geometry, beams.material);
  const low = []; for (let i = 0; i < (lean ? 14 : 34); i++) { const u = some(i, 41), arm = i % 3 === 0; low.push([arm ? (some(i, 42) - 0.5) * 34 : (some(i, 42) - 0.5) * 13, BASE + 0.5 + 0.9 * some(i, 43), arm ? -50 + 8 * (u - 0.5) : -20 - 56 * u, 5 + 6 * some(i, 44), 1.2 + 1.3 * some(i, 45), 0.35 + 0.6 * some(i, 46)]); } for (const [x, y, z, w, h, k] of [[0, 5, -47, 22, 9, 0.5], [-13, 4, -50, 14, 8, 0.6], [13, 4, -50, 14, 8, 0.6], [0, 5, -57, 16, 9, 0.55], [2, 8, -63, 14, 10, 0.6], [-3, 7, -72, 16, 9, 0.7], [3, 9, -76, 15, 9, 0.7], [-9.6, 3.4, -38, 5, 6, 0.7], [9.6, 3.4, -38, 5, 6, 0.7], [-9.6, 3, -24, 5, 5, 0.6], [9.6, 3, -24, 5, 5, 0.6], [0, 11, -30, 12, 8, 0.4], [0, 12, -16, 12, 9, 0.5]]) low.push([x, BASE + y, z, w, h, k]); const fog = mist(low, '#6f9a82', 0.34, [8, 24, 70, 100]); within.add(fog); own.push(fog.geometry, fog.material.uniforms.map.value, fog.material);
  { const m = new Mesh(); m.push(0, BASE, 0); hull(m); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(m.pos, 3)); g.setIndex(m.idx); const q = shadeOnly(new T.Mesh(g, new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, shadowSide: T.DoubleSide, side: T.DoubleSide }))); q.castShadow = true; q.name = 'crooked:shade'; within.add(q); own.push(g, q.material);
    const k = new Mesh(); k.push(0, BASE, 0); hull(k, false); const e = new T.BufferGeometry(); e.setAttribute('position', new T.Float32BufferAttribute(k.pos, 3)); e.setIndex(k.idx); const o = new T.Mesh(e, new T.MeshBasicMaterial({ color: '#060a08', side: T.DoubleSide })); o.name = 'crooked:dark'; within.add(o); own.push(e, o.material); }
  // each lamp's light on what it reaches, a corner by itself
  const shares = new Map(), total = new Map(), put = (g) => { const a = g.attributes.still, n = total.get(g); for (let i = 0; i < n.length; i++) a.array[i * 4 + 1] = min(255, n[i]); a.needsUpdate = true; };
  let all = null, by = []; const near2 = (c) => { let best = null, far = 1.7; for (const l of by) { const e = hypot(l.x - c.x, (l.y - c.y - c.h) * 0.6, l.z - c.z); if (e < far) { far = e; best = l; } } return best; };
  /** lamps: the level's. only: just that mesh (what came late). */
  const light = (lamps, only) => { all = lamps; const mine = [...(by = lamps.filter((l) => l.y > BASE && l.z < -5.9 && l.z > -80 && abs(l.x) < 21)), ...d.glows]; for (const c of candles.list) c.lamp ??= near2(c); for (const q of only ?? within.children) { if (!q.geometry.attributes.still || q === hung) continue; const g = q.geometry, p = g.attributes.position.array, N = g.attributes.normal.array, n = p.length / 3, sum = new Float32Array(n); total.set(g, sum); for (const l of mine) { const big = !l.own && l.y > BASE + 5.4 && abs(l.x) < 1 && l.z < -15, r = l.r ?? (big ? 11 : 5.5), k = l.k_ ?? (big ? 2.0 : 0.95), far = r * 2.2, ids = [], much = []; for (let i = 0; i < n; i++) { const dx = l.x - p[i * 3], dy = l.y + 0.1 - p[i * 3 + 1], dz = l.z - p[i * 3 + 2], e = dx * dx + dy * dy + dz * dz; if (e > far * far) continue; const e1 = Math.sqrt(e) || 1, turn = (dx * N[i * 4] + dy * N[i * 4 + 1] + dz * N[i * 4 + 2]) / (127 * e1), w = ((k * (max(0, turn) * 0.85 + 0.12)) / (1 + (e1 / (r * 0.4)) ** 2)) * (1 - e1 / far) * reaches(l.x, l.y - BASE, l.z, p[i * 3], p[i * 3 + 1] - BASE, p[i * 3 + 2]) * 255; if (w < 1) continue; ids.push(i); much.push(w); sum[i] += w; } if (!shares.has(l)) shares.set(l, { out: false, of: [] }); shares.get(l).of.push([g, ids, much]); } put(g); } };
  fetch(SAINTS).then((r) => r.arrayBuffer()).then((b) => { const m = new Mesh(); m.push(0, 0, 0); carveAll(m, Object.values(room).flatMap((r) => r.carved ?? []), readSaints(b)); const q = within.children.find((o) => o.name === 'crooked:saints'), was = q.geometry; q.geometry = litIn(m, d.panes); own.push(q.geometry); total.delete(was); for (const w of shares.values()) w.of = w.of.filter(([g]) => g !== was); if (all) light(all, [q]); }).catch((e) => console.warn('the carved figures of the church did not come', e));
  const yard = [near, ...group.children.filter((q) => q !== near && q !== within)], way = near.children.find((q) => q.name === 'crooked:way');
  return { group, near, within, paint, angel: shape, triangles, lamps: c.lamps, light,
    /** From inside, with the doors shut, one sees nothing of the yard; from the yard nothing of the inside. (The shade in here is `crooked:shade`'s.) */
    show(x, y, z, open, up) { const deep = up === 2; let here = y > BASE - 1.5 && z < -5.9 && z > -80 && abs(x) < (z > -44 ? 13 : 20) || (y > BASE - 0.5 && x < 0 && x > -18.7 && z > -12.5 && z < -6.7); within.visible = here || open || up > 0; here = deep || (here && !open); for (const q of near.children) if (q !== way) q.visible = !here; for (const q of yard) if (q !== near) q.visible = !here; return here; },
    /** A ball that passes: candles it touches go out, those near where it came from duck. */
    shot(from, to) { if (within.visible) candles.shot(from, to); },
    update(t, eye, game) { veil[1].material.uniforms.t.value = t; puffs?.update(t); if (within.visible) { fog.material.uniforms.t.value = t; sway(t); candles.update(t, eye, game); board.material.emissiveIntensity = (by.some((l) => l.z < -64 && l.z > -66 && !l.out) || !by.length ? 0.5 : 0.1) * (1 + 0.05 * sin(t * 6.3) * sin(t * 9.1)); } for (const [l, s] of shares) { if (!!l.out === s.out) continue; s.out = !!l.out; for (const [g, ids, much] of s.of) { const sum = total.get(g); ids.forEach((i, k) => (sum[i] += s.out ? -much[k] : much[k])); put(g); } } }, dispose() { for (const q of own) q?.dispose?.(); } };
}
