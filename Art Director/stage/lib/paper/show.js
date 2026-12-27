// The circus midway by night, the same place in each of the three papers, for Robin to pick from. One light for all: the
// night of look.json, its moon, and the lanterns over the path. Virgil, AD, 2026-12-27.
import * as THREE from 'three';
import { applyLook } from '../look.js';
import { paintClouds, paintLand } from '../clouds.js';
import { HANDS } from '../still.js';
import { makeKit } from '../town.js';
import { make, screen, grass } from './looks.js';
import { stand, paper, light, shadowInk } from './card.js';
import { wardrobe } from '../gang-out.js';
import { makeOutlaws } from '../outlaws.js';

const D = Math.PI / 180;
/** Where each figure stands: name, x, z, turned (degrees, 0 faces the player), size, seconds late, height, mirrored. */
const PLACE = [
  ['tent', -7.5, -54, 5, 1.5, 0, 0, 0, undefined, 0.5], ['wheel', 17.2, -46, -12, 1.5, 3, 10.8, 0, undefined, 0.5], ['gate', 0.2, -20.5, 0, 1.2, 0, 0, 0, undefined, 0.16],
  ['theatre', -6.9, -10.2, 34, 1.0, 0], ['elephant', 6.1, -9.4, -24, 1.0, 0], ['giraffe', 6.1, -16.4, -12, 1.12, 1, 0, 1, undefined, 0.12], ['lion', -2.35, -13.2, 10, 0.95, 0.4], ['stilts', 1.75, -13.4, -4, 1.0, 0.7],
  ['bear', -2.55, -8.0, 14, 0.78, 0.2], ['gunman', -0.75, -14.2, 4, 1.0, 0], ['gunman', 3.6, -17.4, -8, 1.0, 0.9, 0, 1], ['acrobat', -2.75, -12.4, 4, 1.05, 0.3, 8.6],
  ['tree', -10.9, -15.5, 20, 1.25, 0, 0, 0, 0], ['tree', 9.9, -14.4, -22, 1.2, 0.8, 0, 0, 1], ['tree', -6.6, -19.5, 10, 1.25, 1.7, 0, 0, 1], ['tree', 7.8, -22, -10, 1.3, 1.1, 0, 0, 0],
];
const RIDE = { at: [-9.4, -27], r: 3.4, n: 7 }, POSTS = [[-6.4, -5.2, 5.9], [6.6, -5.0, 5.9], [-4.9, -12.4, 8.7], [5.0, -12.2, 8.7]], ROWS = [[0, 1], [2, 3]];

export async function circus({ look, L, size = [1920, 1080], plain = false }) {
  const [W, H] = size, sky = structuredClone(look.skies.night), P = look.palette, hand = structuredClone(HANDS[2]); hand.finish = { glow: 0.3, vignette: 0.3, grain: 0.025, filter: 'saturate(1.1) contrast(1.06)' };
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, stencil: true }); renderer.setSize(W, H, false);
  const scene = new THREE.Scene(), kit = makeKit(P, 'bold'); sky.moon = { azimuth: 341, height: 27 }; sky.sun.azimuth = 341; sky.sun.height = 27;
  const lit = applyLook(renderer, scene, sky, { clouds: paintClouds(sky, { hand: 'bold', heroes: [[352, 4, 50, 22, 2], [36, 5, 30, 13, 1], [310, 5, 30, 13, 1]], seed: 23 }), land: paintLand(sky, { rock: P.rock }), middle: new THREE.Vector3(0, 0, -14), shadowBox: 30, shadowSize: 4096, shadowSoft: 0.6 });
  // the paper's light: the same moon and night, in the paint's own terms
  light.uMoonDir.value.copy(lit.sunWay); light.uMoon.value.set(sky.sun.color).multiplyScalar(0.55); light.uSky.value.set('#3f8bb0').multiplyScalar(0.42); light.uLow.value.set('#2c5f6c').multiplyScalar(0.34); light.uHaze.value.set(sky.haze.color); light.uThick.value = sky.haze.density;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), kit.mat('dirt')); { const u = ground.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 100, u.getY(i) * 100); } ground.receiveShadow = true; scene.add(ground);

  const S = [null, { thick: 0.024, shadow: 0.62, layers: 1.25 }, { thick: 0.012, shadow: 0, layers: 1, edge: '#30221a' }, { thick: 0.02, shadow: 0.5, layers: 1.7, behind: '#ffab48' }][L]; if (L === 3) { shadowInk.set(0.02, 0.07, 0.14, 0.42); light.uMoon.value.multiplyScalar(1.3); light.uSky.value.set('#b4d2ea').multiplyScalar(0.62); light.uLow.value.set('#93b4d2').multiplyScalar(0.5); light.uSteps.value = 8; }
  const cam = new THREE.PerspectiveCamera(60, W / H, 0.03, 6000); cam.rotation.order = 'YXZ'; cam.position.set(0.1, 1.65, 0); scene.add(cam);
  const alive = [], put = (fig, x, z, turn, k = 1, late = 0, y = 0, mirror = 0, o = {}) => { const f = stand(fig, { ...S, ...o, k, late, thick: S.thick * Math.max(1, k * (fig.w > 7 ? 3 : 1)), layers: S.layers * (fig.w > 7 ? 1.6 : 1) }); f.position.set(x, y, z); f.rotation.y = turn * D; if (mirror) f.scale.x = -1; scene.add(f); alive.push(f); return f; };
  // black on a black neighbour is lost: here the giraffe stands before the moonlit cloud, and one tree makes room for it
  const place = L === 2 ? PLACE.filter((q) => !(q[0] === 'tree' && q[1] === -6.6)).map((q) => (q[0] === 'giraffe' ? ['giraffe', -4.5, -16.6, 8, 1.12, 1, 0, 1] : q)) : PLACE;
  for (const [name, x, z, turn, k, late, y = 0, mirror = 0, seed, self = 0] of place) put(make(L, name, seed), x, z, turn, k, late, y, mirror, { self: self * [0, 1, 0, 0.5][L], ...(seed !== undefined ? { key: `${name}${seed}/${L}` } : {}) });
  // the black look stands its figures before glowing paper
  if (L === 2) for (const [x, z, turn, w, h, c, s] of [[6.3, -10.6, -24, 6.6, 5.7, '#ffae4a', 0], [-3.3, -14.6, 10, 4.9, 4.3, '#58d6cf', 1]]) put(screen(w, h, c, s), x, z, turn, 1, s, 0, 0, { key: 'screen' + s });

  // the ride: horses on a ring, under a round roof
  const ride = new THREE.Group(); ride.position.set(RIDE.at[0], 0, RIDE.at[1]); scene.add(ride); const turnTable = new THREE.Group(); ride.add(turnTable); const C = { 1: ['#f8e9c6', '#1b6f7c', '#e9ac38'], 2: ['#0b1218', '#ffb24e', '#ffc04d'], 3: ['#f4efe6', '#f4efe6', '#ffb648'] }[L];
  for (let i = 0; i < RIDE.n; i++) { const a = (i / RIDE.n) * Math.PI * 2, h = stand(make(L, 'horse'), { ...S, k: 0.92, late: i * 0.6, self: L === 1 ? 0.25 : L === 3 ? 0.2 : 0 }); h.position.set(Math.cos(a) * RIDE.r, 0.35, Math.sin(a) * RIDE.r); h.rotation.y = -a + Math.PI / 2; h.userData.bob = i; turnTable.add(h); alive.push(h); }
  { const n = 16, R = RIDE.r + 0.9, tri = (i) => { const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2, g = new THREE.BufferGeometry(), v = [[0, 5.9, 0], [Math.cos(b) * R, 4.0, Math.sin(b) * R], [Math.cos(a) * R, 4.0, Math.sin(a) * R], [Math.cos(a) * R, 4.0, Math.sin(a) * R], [Math.cos(b) * R, 4.0, Math.sin(b) * R], [Math.cos((a + b) / 2) * R, 3.35, Math.sin((a + b) / 2) * R]]; g.setAttribute('position', new THREE.Float32BufferAttribute(v.flat(), 3)); g.setAttribute('edge', new THREE.Float32BufferAttribute(new Array(6).fill(0), 1)); g.computeVertexNormals(); return g; };
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(tri(i), paper(C[i % 2], { glow: L === 2 ? (i % 2 ? 0.85 : 0) : L === 3 ? (i % 2 ? 0.45 : 0.12) : 0, behind: L === 3 ? '#ffab48' : null })); m.castShadow = true; turnTable.add(m); }
    const solid = (g, c, o) => { g.setAttribute('edge', new THREE.Float32BufferAttribute(new Array(g.attributes.position.count).fill(0), 1)); const m = new THREE.Mesh(g, paper(c, o)); ride.add(m); return m; }; solid(new THREE.CylinderGeometry(R, R, 0.34, 24).translate(0, 0.17, 0), C[0]); solid(new THREE.CylinderGeometry(1.0, 1.0, 4, 12).translate(0, 2.1, 0), L === 1 ? C[2] : L === 2 ? '#ffc04d' : '#ffb648', { glow: L === 1 ? 0.25 : 1 }); }

  // the lanterns on their lines, and the light they give
  const at = [], lamps = [], line = (a, b, sag) => { const pts = Array.from({ length: 13 }, (_, i) => { const u = i / 12; return new THREE.Vector3().lerpVectors(a, b, u).add(new THREE.Vector3(0, -Math.sin(u * Math.PI) * sag, 0)); }), g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.012, 4); g.setAttribute('edge', new THREE.Float32BufferAttribute(new Array(g.attributes.position.count).fill(0), 1)); scene.add(new THREE.Mesh(g, paper('#16242c'))); return pts; };
  const post = POSTS.map(([x, z, y]) => { const g = new THREE.CylinderGeometry(0.045, 0.06, y, 6).translate(0, y / 2, 0); g.setAttribute('edge', new THREE.Float32BufferAttribute(new Array(g.attributes.position.count).fill(0), 1)); const m = new THREE.Mesh(g, paper(L === 1 ? '#e9ac38' : L === 2 ? '#0b1218' : '#f4efe6')); m.position.set(x, 0, z); m.castShadow = true; scene.add(m); return new THREE.Vector3(x, y - 0.1, z); });
  const hue = L === 1 ? ['#ffc14f', '#7fd2c4', '#f3b070', '#c7a3d6'] : L === 2 ? ['#ffb53d', '#5fe0d2', '#c79bff', '#ffd27a'] : ['#ffcb72'];
  const shape = (r, h, n) => { const p = [], N = 9; for (let i = 0; i <= N; i++) { const u = i / N, y = (0.5 - u) * h, q = r * Math.pow(Math.sin(Math.PI * (0.13 + u * 0.74)), 0.8) * (L === 3 ? (i % 2 ? 1 : 0.84) : 1); p.push(new THREE.Vector2(q, y)); } const g = new THREE.LatheGeometry(p, n); g.setAttribute('edge', new THREE.Float32BufferAttribute(new Array(g.attributes.position.count).fill(0), 1)); return g; };
  const globe = [shape(0.19, 0.42, L === 1 ? 8 : 12), shape(0.25, 0.4, L === 1 ? 8 : 12)], capG = new THREE.CylinderGeometry(0.09, 0.09, 0.05, 8); capG.setAttribute('edge', new THREE.Float32BufferAttribute(new Array(capG.attributes.position.count).fill(0), 1)); let n = 0;
  for (const [i, j] of ROWS) { const pts = line(post[i], post[j], i ? 0.5 : 0.9); for (const k of i ? [1, 3, 5, 7, 9, 11] : [2, 4, 6, 8, 10]) { const p = pts[k], c = hue[n % hue.length], m = new THREE.Mesh(globe[n % 2], paper(c, { glow: 1, lamp: [0, 0, 0.42], behind: c })); m.position.copy(p).add(new THREE.Vector3(0, -0.32, 0)); m.userData.swing = n; scene.add(m); at.push(m); for (const s of [0.22, -0.22]) { const q = new THREE.Mesh(capG, paper(L === 3 ? '#f4efe6' : L === 1 ? '#5b3766' : '#0b1218')); q.position.y = s; m.add(q); } n++; if (i ? k === 3 || k === 9 : k === 4 || k === 8) lamps.push([m.position, c, 0.9]); } }
  line(new THREE.Vector3(-4.9, 8.6, -12.4), new THREE.Vector3(5.0, 8.6, -12.2), 0.05);
  // footlights and the lamps inside the great things
  for (const [x, y, z, c, k] of [[-5.9, 0.7, -8.4, '#ffd28c', 1.0], [5.3, 0.6, -7.6, '#ffd28c', 1.0], [0.2, 2.8, -18.6, '#ffcf86', 1.2], [4.0, 0.6, -14.2, '#ffd28c', 0.9], [-2.4, 0.6, -11.6, '#ffd28c', 0.8], [-2.3, 0.7, -6.6, '#ffd28c', 0.55], [RIDE.at[0], 3, RIDE.at[1], '#ffc476', 1.5]]) lamps.push([new THREE.Vector3(x, y, z), c, k]);
  const K = [0, 1.0, 0.75, 0.52][L]; lamps.slice(0, 12).forEach(([p, c, k], i) => { light.uLampAt.value[i].copy(p); light.uLampOf.value[i].set(c).lerp(new THREE.Color('#ffe2b4'), 0.75).multiplyScalar(K * k); const q = new THREE.PointLight(new THREE.Color(c).lerp(new THREE.Color('#ffca84'), 0.7), 8.5 * k, 11, 1.7); q.position.copy(p); scene.add(q); });
  { const q = new THREE.PointLight('#ffdcae', 1.5, 2.6, 1.4); q.position.set(-0.5, 0.55, 0.35); cam.add(q); }
  for (let i = 0; i < 17; i++) for (const s of [-1, 1]) { const z = -2.6 - i * 0.98, x = s * (2.75 + Math.sin(i * 1.7 + s) * 0.18) + 0.35; put(grass(L, i % 5), x, z, s * 58 + Math.sin(i * 2.1) * 14, 0.8 + 0.25 * Math.sin(i * 3.3), i * 0.3, 0, 0, { key: `grass${i % 5}/${L}` }); }

  // two real outlaws among them, and the gun in the hand
  const gang = makeOutlaws(scene, { ...wardrobe(), seed: 4 }), men = [['gunman', 0.4, -10.6, 0, true], ['rifleman', 1.35, -19.0, 0, false]].map(([k, x, z, a, aiming], i) => { const m = gang.man('c' + i, k), s = { x, y: 0, z, yaw: Math.PI + a * D, ready: true, aiming, shots: 0, alive: true }; for (let j = 0; j < 100; j++) m.update(1 / 60, s, null); m.s = s; return m; });
  let gun = null;
  if (!plain) { const { buildSixgun } = await import('../sixgun.js'); gun = buildSixgun(); gun.rotation.y = Math.PI; const hold = new THREE.Group(), own = gun.userData.rest, lens = new THREE.Group(), k = Math.tan(30 * D) / Math.tan(27 * D); hold.add(gun); hold.position.set(...own.at); hold.rotation.set(...own.turn); lens.scale.set(k, k, 1); lens.add(hold); cam.add(lens); }
  const T = { renderer, scene, cam, lit, sky, P, kit, hand, W, H, gun, men, gang, count: 0 };
  T.at = (t) => { for (const f of alive) { f.update(t); if (f.userData.bob !== undefined) f.position.y = 0.45 + 0.3 * Math.sin(t * 2.4 + f.userData.bob * 2.1); } turnTable.rotation.y = -t * 0.35; for (const m of at) { m.rotation.z = 0.09 * Math.sin(t * 1.5 + m.userData.swing); m.rotation.x = 0.05 * Math.sin(t * 1.1 + m.userData.swing * 2); } for (const m of men) m.update(1 / 30, m.s, null); };
  T.at(0); T.tris = alive.reduce((k, f) => k + f.tris, 0); T.kinds = Object.fromEntries(alive.map((f) => [f.name.slice(6), f.tris])); return T;
}
