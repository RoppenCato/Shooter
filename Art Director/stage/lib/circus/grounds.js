// The circus by night, to stand in: the violet sky ruled like an old plate, the trodden ground, the places of the kit with
// their lamps, paper figures, men and the gun in the hand. For the stage: every place's still light is worked out here at the
// start; the game would read it from a file.  Virgil, AD, 2026-12-27.
import * as THREE from 'three';
import { applyLook } from '../look.js';
import { paintClouds, paintLand } from '../clouds.js';
import { HANDS } from '../still.js';
import { makeKit } from '../town.js';
import { light, shadowInk, LAMPS } from '../paper/card.js';
import { standPrint, lampRow } from '../paper/print.js';
import '../paper/prints2.js';
import { wardrobe } from '../gang-out.js';
import { makeOutlaws } from '../outlaws.js';
import { inkMat, shape, readInk } from './mat.js';
import { bake } from './bake.js';
import { Mesh } from './kit.js';
import { nightSky } from './night.js';
import { floor } from './floor.js';
const D = Math.PI / 180;

/** sets: [{ P: a Place, at: [x, z], deg, y }]; figs: paper figures of the grounds in the form of show4's PLACE; lamps: [{ x, y, z, c, power, reach }]; bulbs: [[x, y, z, color, r]]; ground: half its size. */
export async function grounds({ look, size = [1920, 1080], sets = [], figs = [], lamps = [], bulbs = [], men = [], plain = false, quick = false, ground = 60, gun: weapon = true, ink = '/work/circus/ink.webp', }) {
  const [W, H] = size, sky = structuredClone(look.skies.night), Pal = look.palette, hand = structuredClone(HANDS[2]); hand.finish = { glow: 0.42, vignette: 0.4, grain: 0.03, filter: 'saturate(1.06) contrast(1.07)' };
  Object.assign(sky.sky, { top: '#100d26', mid: '#231b45', low: '#43305f', horizon: '#7b4c6c', glow: '#7a5480', ground: '#1a1428' }); Object.assign(sky.clouds, { lit: '#9a7fa6', shade: '#1f1a3c', rim: '#e2c6cf', cover: 0.1, much: 0.5 }); sky.sun.color = '#c3b4ee'; sky.sun.power = 2.1; sky.fill = { ...sky.fill, sky: '#6a5fc0', ground: '#5a3a5c', power: 0.95 }; sky.haze = { color: '#2c2248', density: 0.0075 }; sky.moon = { azimuth: 228, height: 38 }; sky.sun.azimuth = 228; sky.sun.height = 38;
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, stencil: true }); renderer.info.autoReset = false; renderer.setSize(W, H, false); const scene = new THREE.Scene(), kit = makeKit(Pal, 'bold');
  const lit = applyLook(renderer, scene, sky, { clouds: paintClouds(sky, { hand: 'bold', heroes: [], seed: 5 }), land: paintLand(sky, { rock: Pal.rock }), middle: new THREE.Vector3(0, 0, -14), shadowBox: 30, shadowSize: 2048, shadowSoft: 0.6 });
  light.uMoonDir.value.copy(lit.sunWay); light.uMoon.value.set('#b7a6f2').multiplyScalar(0.34); light.uSky.value.set('#8d83d8').multiplyScalar(0.56); light.uLow.value.set('#8a4f86').multiplyScalar(0.5); light.uHaze.value.set(sky.haze.color); light.uThick.value = sky.haze.density; light.uReach.value = 3.6; shadowInk.set(0.018, 0.012, 0.06, 0.58);
  scene.add(nightSky()); await readInk(ink); const t0 = performance.now(), mat = inkMat(0), cam = new THREE.PerspectiveCamera(60, W / H, 0.03, 6000); cam.rotation.order = 'YXZ'; scene.add(cam);
  const all = [...lamps], alive = [], strings = [], turn = [], eyes = [], rows = new Map(), counts = {}, gang = makeOutlaws(scene, { ...wardrobe(), seed: 4 }), guys = [];
  for (const s of sets) { s.cos = Math.cos((s.deg ?? 0) * D); s.sin = Math.sin((s.deg ?? 0) * D); s.y ??= 0; s.to = ([x, y, z]) => [s.at[0] + x * s.cos + z * s.sin, y + s.y, s.at[1] - x * s.sin + z * s.cos]; s.from = ([x, y, z]) => { const a = x - s.at[0], b = z - s.at[1]; return [a * s.cos - b * s.sin, y - s.y, a * s.sin + b * s.cos]; }; for (const l of s.P.lamps) { const [x, y, z] = s.to([l.x, l.y, l.z]); all.push({ ...l, x, y, z, set: s }); } for (const [x, y, z, c, r] of s.P.bulbs) bulbs.push([...s.to([x, y, z]), c, r]); }
  const shift = (m, at) => (at ? Object.assign(Object.create(Mesh.prototype), m, { pos: m.pos.map((v, i) => v + at[i % 3]) }) : m);
  for (const s of sets) {
    const root = new THREE.Group(); root.position.set(s.at[0], s.y, s.at[1]); root.rotation.y = (s.deg ?? 0) * D; root.name = s.P.id; scene.add(root); s.root = root; const near = all.map((l) => { const [x, y, z] = s.from([l.x, l.y, l.z]); return { ...l, x, y, z }; }), names = Object.keys(s.P.meshes).filter((n) => s.P.meshes[n].idx.length), T0 = Object.fromEntries(s.P.turning.map((t) => [t.mesh, t])), list = names.map((n) => shift(s.P.meshes[n], T0[n]?.at ?? (s.P.eye?.mesh === n ? s.P.eye.at : null))), still = names.map((n, i) => (T0[n] || s.P.eye?.mesh === n ? null : list[i])).filter(Boolean);
    const B = s.P.ready ?? bake(list, near, { quick, block: [] }); let tris = 0; names.forEach((n, i) => { const m = new THREE.Mesh(shape(s.P.meshes[n], B[i]), mat); m.name = n; root.add(m); tris += s.P.meshes[n].idx.length / 3; const t = T0[n]; if (t) { m.position.set(...t.at); turn.push({ m, ...t }); } if (s.P.eye?.mesh === n) { eyes.push({ m, s, at: s.P.eye.at }); m.position.set(...s.P.eye.at); } }); counts[s.P.id] = Math.round(tris); s.still = still;
    for (const f of s.P.figs) { const q = standPrint(f.name, { ...f.print, k: f.k, late: f.late ?? 0 }); q.position.set(f.x, f.y, f.z); q.rotation.set(f.lean ?? 0, (f.turn ?? 0) * D, f.tilt ?? 0, 'YXZ'); if (f.mirror) q.scale.x = -1; if (f.flip) q.scale.y = -1; root.add(q); alive.push(q); if (f.run) q.userData.run = f; if (f.ride) q.userData.ride = f; }
    for (const m of s.P.men) { const p = s.to(m.at); guys.push({ room: s.P.id, ...m, x: p[0], y: p[1], z: p[2], yaw: m.yaw + (s.deg ?? 0) * D }); }
  }
  // the ground: trodden earth with the lamps' light on it and the shade of what stands there
  { const g = floor(ground);
    const block = sets.map((s) => { const m = Object.assign(new Mesh(), {}); for (const e of s.still) { const v = m.verts; for (let i = 0; i < e.verts; i++) { m.pos.push(...s.to([e.pos[i * 3], e.pos[i * 3 + 1], e.pos[i * 3 + 2]])); m.own.push(e.own[i]); } for (const k of e.idx) m.idx.push(k + v); } return m; }); const B = bake([g], all, { quick, block, room: 0.02 }), m = new THREE.Mesh(shape(g, B[0]), mat); m.name = 'ground'; scene.add(m); }
  for (const [name, x, z, a, k = 1, late = 0, y = 0, mirror = 0, o = {}] of figs) { const f = standPrint(name, { ...o, k, late }); f.position.set(x, y, z); f.rotation.y = a * D; if (o.tilt) f.rotation.z = o.tilt; if (o.flat) { f.rotation.set(Math.PI / 2, 0, a * D); f.scale.set(1, -1, 1); } if (mirror) f.scale.x = -1; scene.add(f); alive.push(f); }
  for (const b of bulbs) { const r = (b[4] ?? 0.05).toFixed(3); if (!rows.has(r)) rows.set(r, []); rows.get(r).push(b.slice(0, 4)); } for (const [r, list] of rows) { const l = lampRow(list, 0, Number(r), undefined, { run: 5 }); scene.add(l); strings.push(l); }
  // men and the gun take the game's own lights: a few of the nearest lamps
  const pool = Array.from({ length: 4 }, () => { const q = new THREE.PointLight('#fff', 0, 11, 1.7); scene.add(q); return q; }); { const q = new THREE.PointLight('#ffd9ae', 1.5, 2.6, 1.4); q.position.set(-0.5, 0.55, 0.35); cam.add(q); }
  for (const m of [...guys, ...men]) { const g = gang.man('c' + guys.length + Math.random(), m.kind), s = { x: m.x, y: m.y ?? 0, z: m.z, yaw: m.yaw, ready: true, aiming: m.aiming ?? false, shots: 0, alive: true }; for (let j = 0; j < 100; j++) g.update(1 / 60, s, null); g.s = s; g.data = m; guys.includes(m) ? (m.g = g) : (m.g = g); T0men.push(g); }
  let gun = null; if (!plain && weapon) { const { buildSixgun } = await import('../sixgun.js'); gun = buildSixgun(); gun.rotation.y = Math.PI; const hold = new THREE.Group(), own = gun.userData.rest, lens = new THREE.Group(), k = Math.tan(30 * D) / Math.tan(27 * D); hold.add(gun); hold.position.set(...own.at); hold.rotation.set(...own.turn); lens.scale.set(k, k, 1); lens.add(hold); cam.add(lens); }
  const T = { renderer, scene, cam, lit, sky, P: Pal, kit, hand, W, H, gun, men: T0men.splice(0), gang, count: 0, sets, all, counts, alive, before: [] };
  T.see = (x, y, z, yaw, pitch, fov = 60) => { cam.position.set(x, y, z); cam.rotation.set(pitch * D, yaw * D, 0); cam.fov = fov; cam.updateProjectionMatrix(); };
  T.seeIn = (s, v) => { const p = s.to(v); T.see(p[0], p[1], p[2], v[3] + (s.deg ?? 0), v[4] ?? 0, v[5] ?? 60); };
  T.at = (t) => {
    cam.updateMatrixWorld(true); const p = cam.position, way = new THREE.Vector3(); cam.getWorldDirection(way); const best = all.map((l) => { const dx = l.x - p.x, dy = l.y - p.y, dz = l.z - p.z, d = Math.hypot(dx, dy, dz) || 1, front = (dx * way.x + dy * way.y + dz * way.z) / d; return [l, ((l.power ?? 1) / (1 + (d / 8) ** 2)) * (front > -0.2 || d < 4 ? 1 : 0.25)]; }).sort((a, b) => b[1] - a[1]);
    for (let i = 0; i < LAMPS; i++) { const l = best[i]?.[0]; if (l) { light.uLampAt.value[i].set(l.x, l.y, l.z); light.uLampOf.value[i].set(l.c ?? '#ffc583').multiplyScalar((l.power ?? 1) * 1.25); } else light.uLampOf.value[i].setRGB(0, 0, 0); } pool.forEach((q, i) => { const l = best[i]?.[0]; q.intensity = l ? 11 * (l.power ?? 1) : 0; if (l) { q.position.set(l.x, l.y, l.z); q.color.set(l.c ?? '#ffc583'); } });
    for (const f of alive) { f.update(t); const r = f.userData.run, d = f.userData.ride; if (d) { const a = d.ride.a - (t / d.ride.every) * Math.PI * 2; f.position.set(Math.cos(a) * d.ride.r, d.y + 0.22 * Math.sin(t * 2.2 + d.ride.a * 3), Math.sin(a) * d.ride.r); f.rotation.y = Math.PI / 2 - a + (d.ride.back ?? 0); } if (r) { const u = (((t / r.run.every + (r.run.phase ?? 0)) % 1) + 1) % 1, k = r.run.round ? u : u < 0.5 ? u * 2 : 2 - u * 2; f.position.x = r.x + r.run.x * k; if (!r.run.round) f.scale.x = u < 0.5 ? 1 : -1; } } for (const s of strings) s.userData.uT.value = t; for (const e of turn) { const a = (t / (e.every ?? 1)) * Math.PI * 2; if (e.axis === 'x') e.m.rotation.x = a; else if (e.axis === 'y') e.m.rotation.y = a; else if (e.axis === 'z') e.m.rotation.set(0, 0, a); if (e.orbit) { const q = e.orbit.a + (t / e.orbit.every) * Math.PI * 2; e.m.position.set(e.at[0] + Math.cos(q) * e.orbit.r, e.at[1] + Math.sin(q) * e.orbit.r, e.at[2]); } }
    for (const e of eyes) { const q = e.s.from([p.x, p.y, p.z]), dx = q[0] - e.at[0], dy = q[1] - e.at[1], dz = q[2] - e.at[2], l = Math.hypot(dx, dy, dz) || 1; e.m.position.set(e.at[0] + (dx / l) * 0.75, e.at[1] + (dy / l) * 0.6, e.at[2]); } for (const m of T.men) m.update(1 / 30, m.s, null); for (const f of T.before) f(t); };
  T.you = () => { const g = gang.man('you', 'gunman'); g.s = { x: 0, y: -50, z: 0, yaw: 0, ready: true, aiming: true, shots: 0, alive: true }; for (let j = 0; j < 60; j++) g.update(1 / 60, g.s, null); return g; };
  for (const s of sets) s.P.extra?.(T, s);
  T.ms = Math.round(performance.now() - t0); return T;
}
const T0men = [];
