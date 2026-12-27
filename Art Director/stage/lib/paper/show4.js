// The circus of paper in the manner of Robin's board of 2026-12-27: old engraved prints, cut out and stood in layers, in a
// violet night with small glass lamps. The same place as the first three, everything drawn here. Virgil, AD, 2026-12-27.
import * as THREE from 'three';
import { applyLook } from '../look.js';
import { paintClouds, paintLand } from '../clouds.js';
import { HANDS } from '../still.js';
import { makeKit } from '../town.js';
import { light, shadowInk, paper } from './card.js';
import { standPrint, lampRow, print } from './print.js';
import { Q } from './prints.js';
import { wardrobe } from '../gang-out.js';
import { makeOutlaws } from '../outlaws.js';
const D = Math.PI / 180;
/** name, x, z, turn, size, seconds late, height, mirrored, what the print needs: s pixels a metre, coarse, layers .. */
const PLACE = [
  ['tent', 0.4, -44, 0, 1.0, 0, 0, 0, { s: 60, coarse: 2.2, layers: 1.6, thick: 0.05, self: 0.42, lampR: 0.12 }], ['tent', -19.5, -50, 10, 1.35, 0.6, 0, 0, { s: 60, coarse: 2.2, layers: 1.6, thick: 0.05, self: 0.26, lampR: 0.12 }], ['wheel', 14.2, -40, -12, 1.35, 3, 9.7, 0, { s: 60, coarse: 2.2, layers: 1.6, thick: 0.05, self: 0.34, lampR: 0.11 }],
  ['gate', 0.1, -20, 0, 1.16, 0, 0, 0, { s: 120, coarse: 1.7, layers: 1.5, thick: 0.04, lampR: 0.085 }], ['banner', 0.1, -20.2, 0, 1.0, 0, 11.75, 0, { s: 130, coarse: 1.5, layers: 1.6, thick: 0.03, self: 0.12 }],
  ['theatre', -6.9, -10.2, 32, 1.05, 0, 0, 0, { s: 170, coarse: 1.45, layers: 1.15, thick: 0.03, lampR: 0.052 }], ['elephant', 6.4, -10.0, -24, 1.08, 0, 0, 0, { s: 190, coarse: 1.4, layers: 1.5, thick: 0.03 }],
  ['ringmaster', -3.35, -8.0, 14, 1.24, 0, 0, 0, { s: 330, coarse: 1.5, layers: 1.2, thick: 0.014 }], ['strongman', 3.25, -13.4, -6, 1.12, 0.4, 0, 0, { s: 220, coarse: 1.7, layers: 1.4, thick: 0.02 }],
  ['lion', -3.75, -14.2, 10, 0.98, 0.4, 0, 0, { s: 170, coarse: 1.4, layers: 1.3 }], ['giraffe', 14.4, -17.0, -24, 1.5, 1, 0, 0, { s: 130, coarse: 1.6, layers: 1.4, self: 0.12 }],
  ['walker', -4.7, -15.0, 8, 1.55, 0.3, 7.45, 0, { s: 230, coarse: 1.9, layers: 1.4, self: 0.08 }], ['gunman', -1.75, -16.4, 6, 1.0, 0.2, 0, 0, { s: 170, coarse: 1.6, layers: 1.3 }], ['bear', 4.9, -17.4, -8, 1.0, 0.2, 0, 1, { s: 150, coarse: 1.6, layers: 1.3 }],
  ['moon', 16.4, -36, -20, 1.55, 0, 19.0, 0, { s: 80, coarse: 1.8, thick: 0.05, self: 0.8 }], ['balloon', 21.5, -27, -34, 1.15, 0, 19.4, 0, { s: 90, coarse: 1.5, layers: 1.5, self: 0.4 }], ['balloon', -22, -36, 24, 1.15, 2, 26.5, 0, { s: 90, coarse: 1.5, layers: 1.5, self: 0.42, args: [{ c: [Q.gold, Q.cream, Q.plum] }], key: 'balloon2' }],
  ['cloud', -9.2, -31, 10, 1.7, 0, 5.2, 0, { s: 70, coarse: 1.8, self: 0.3, tone: '#cfc4ff', args: [5, Q.teal] }], ['cloud', 9.4, -29, -10, 1.4, 3, 6.6, 0, { s: 70, coarse: 1.8, self: 0.3, tone: '#d9b8e8', args: [5, Q.cream, -1], key: 'cloud2' }],
  ['cloud', 17.5, -38, -18, 1.7, 5, 11.6, 0, { s: 70, coarse: 1.8, self: 0.36, tone: '#cdb4ee', args: [5, Q.cream, -1], key: 'cloud2' }], ['cloud', -12.6, -40, 14, 1.6, 1, 13.4, 0, { s: 70, coarse: 1.8, self: 0.34, tone: '#d9b8e8', args: [5, Q.cream, -1], key: 'cloud2' }],
];
export async function circus4({ look, size = [1920, 1080], plain = false }) {
  const [W, H] = size, sky = structuredClone(look.skies.night), P = look.palette, hand = structuredClone(HANDS[2]); hand.finish = { glow: 0.42, vignette: 0.42, grain: 0.03, filter: 'saturate(1.06) contrast(1.07)' };
  Object.assign(sky.sky, { top: '#100d26', mid: '#231b45', low: '#43305f', horizon: '#7b4c6c', glow: '#7a5480', ground: '#1a1428' }); Object.assign(sky.clouds, { lit: '#9a7fa6', shade: '#1f1a3c', rim: '#e2c6cf', cover: 0.1, much: 0.5 }); sky.sun.color = '#c3b4ee'; sky.sun.power = 2.1; sky.fill = { ...sky.fill, sky: '#6a5fc0', ground: '#5a3a5c', power: 0.95 }; sky.haze = { color: '#2c2248', density: 0.0075 }; sky.moon = { azimuth: 228, height: 38 }; sky.sun.azimuth = 228; sky.sun.height = 38;
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, stencil: true }); renderer.setSize(W, H, false); const scene = new THREE.Scene(), kit = makeKit(P, 'bold');
  const lit = applyLook(renderer, scene, sky, { clouds: paintClouds(sky, { hand: 'bold', heroes: [], seed: 5 }), land: paintLand(sky, { rock: P.rock }), middle: new THREE.Vector3(0, 0, -14), shadowBox: 30, shadowSize: 4096, shadowSoft: 0.6 });
  light.uMoonDir.value.copy(lit.sunWay); light.uMoon.value.set('#b7a6f2').multiplyScalar(0.34); light.uSky.value.set('#8d83d8').multiplyScalar(0.4); light.uLow.value.set('#8a4f86').multiplyScalar(0.36); light.uHaze.value.set(sky.haze.color); light.uThick.value = sky.haze.density; light.uReach.value = 3.6; shadowInk.set(0.018, 0.012, 0.06, 0.58);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), kit.mat('dirt')); { const u = ground.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 100, u.getY(i) * 100); } ground.receiveShadow = true; scene.add(ground);

  // rays over the night sky from behind the gate, ruled like an old plate
  { const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const g = c.getContext('2d'), X = 1024, Y = 830; g.fillStyle = '#1b1540'; g.fillRect(0, 0, 2048, 1024); for (let i = 0; i < 40; i += 2) { const a = (i / 40) * Math.PI * 2, b = ((i + 1) / 40) * Math.PI * 2; g.fillStyle = '#4a2f63'; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + Math.cos(a) * 2400, Y + Math.sin(a) * 2400); g.lineTo(X + Math.cos(b) * 2400, Y + Math.sin(b) * 2400); g.fill(); }
    const r = g.createRadialGradient(X, Y, 60, X, Y, 1150); r.addColorStop(0, 'rgba(190,96,120,0.75)'); r.addColorStop(0.3, 'rgba(120,64,120,0.42)'); r.addColorStop(1, 'rgba(16,12,40,0.55)'); g.fillStyle = r; g.fillRect(0, 0, 2048, 1024); g.fillStyle = '#120e2a'; for (let y = 0, k = 0; y < 1024; y += 7, k++) { const w = 1.0 + 2.6 * (1 - y / 1024); g.beginPath(); for (let x = 0; x <= 2048; x += 16) g.lineTo(x, y + Math.sin(x * 0.013 + k * 0.9) * 0.8); for (let x = 2048; x >= 0; x -= 16) g.lineTo(x, y + w + Math.sin(x * 0.013 + k * 0.9) * 0.8 + Math.sin(x * 0.05 + k) * 0.3); g.fill(); }
    for (let i = 0; i < 90; i++) { const x = (i * 733.7) % 2048, y = ((i * 397.3) % 760), R = 2.5 + (i * 7 % 5); g.fillStyle = '#e8d9b0'; g.beginPath(); for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2, q = k % 2 ? R * 0.35 : R * 1.5; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); }
    g.globalCompositeOperation = 'destination-in'; for (const [x0, y0, x1, y1, A] of [[0, 0, 2048, 0, [[0, 0], [0.16, 1], [0.84, 1], [1, 0]]], [0, 0, 0, 1024, [[0, 0], [0.3, 1], [1, 1]]]]) { const f = g.createLinearGradient(x0, y0, x1, y1); for (const [u, a] of A) f.addColorStop(u, `rgba(0,0,0,${a})`); g.fillStyle = f; g.fillRect(0, 0, 2048, 1024); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const a = 88 * D, m = new THREE.Mesh(new THREE.CylinderGeometry(900, 900, 900, 48, 1, true, Math.PI - a, a * 2), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, transparent: true })); t.wrapS = THREE.RepeatWrapping; t.repeat.x = -1; m.position.y = 450 - 170; m.renderOrder = -9; m.material.depthWrite = false; scene.add(m); }

  const cam = new THREE.PerspectiveCamera(60, W / H, 0.03, 6000); cam.rotation.order = 'YXZ'; cam.position.set(0.1, 1.65, 0); scene.add(cam);
  const alive = [], stand = (name, x, z, turn, k = 1, late = 0, y = 0, mirror = 0, o = {}) => { const f = standPrint(name, { ...o, k, late }); f.position.set(x, y, z); f.rotation.y = turn * D; if (mirror) f.scale.x = -1; scene.add(f); alive.push(f); return f; };
  for (const q of PLACE) stand(...q);
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const z = -3.4 - i * 1.75, x = 0.1 + s * (1.95 + 0.12 * Math.sin(i * 2.3)); stand('hedge', x, z, s * -34, 0.86 + 0.1 * Math.sin(i * 3.1), i * 0.3, 0, s < 0 ? 1 : 0, { s: 260, coarse: 1.7, thick: 0.012, args: [i % 2], key: 'hedge' + (i % 2) }); }
  // the runner out of the mouth, on the ground
  { const r = stand('runner', 0.1, -3.0, 0, 1, 0, 0.012, 0, { s: 110, coarse: 1.3, thick: 0, shadow: 0, args: [17.4, 1.2] }); r.rotation.set(Math.PI / 2, 0, 0); r.scale.set(1, -1, 1); r.position.set(0.1, 0.014, -2.6); r.children[0].traverse((m) => { m.castShadow = false; }); }

  // the wire, its poles, and rows of little lamps over the way and along the path
  const bare = (g) => { g.setAttribute('edge', new THREE.Float32BufferAttribute(new Array(g.attributes.position.count).fill(0), 1)); return g; }, solid = (g, c) => { const m = new THREE.Mesh(bare(g), paper(c)); m.castShadow = true; scene.add(m); return m; }, pole = (x, z, h, c = '#6a2433') => { solid(new THREE.CylinderGeometry(0.05, 0.075, h, 8).translate(0, h / 2, 0), c).position.set(x, 0, z); solid(new THREE.SphereGeometry(0.12, 10, 8), '#c8923a').position.set(x, h + 0.06, z); };
  const rope = (a, b, sag, r = 0.014, n = 24) => { const pts = Array.from({ length: n + 1 }, (_, i) => new THREE.Vector3().lerpVectors(a, b, i / n).add(new THREE.Vector3(0, -Math.sin((i / n) * Math.PI) * sag, 0))); solid(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 2, r, 4), '#17122a'); return pts; };
  const V = (x, y, z) => new THREE.Vector3(x, y, z), hues = ['#ffbe58', '#5fd6cf', '#ff7f8e', '#ffd98a', '#a98bff'], rows = [];
  pole(-6.6, -15.0, 7.8); pole(6.8, -15.0, 7.8); rope(V(-6.6, 7.7, -15.0), V(6.8, 7.7, -15.0), 0.3, 0.02); pole(-5.2, -4.6, 5.2); pole(5.4, -4.6, 5.2);
  for (const [a, b, sag, n] of [[V(-5.2, 5.1, -4.6), V(5.4, 5.1, -4.6), 0.75, 21], [V(-5.2, 5.1, -4.6), V(-6.6, 7.7, -15.0), 0.9, 17], [V(5.4, 5.1, -4.6), V(6.8, 7.7, -15.0), 0.9, 17]]) { const pts = rope(a, b, sag, 0.01, n + 1); rows.push(pts.slice(1, -1).map((p, i) => [p.x, p.y - 0.09, p.z, hues[i % hues.length]])); }
  rows.push(Array.from({ length: 9 }, (_, i) => [-1, 1].map((s) => [0.1 + s * 1.46, 0.34, -4.2 - i * 1.75, hues[(i + (s > 0 ? 2 : 0)) % hues.length]])).flat());
  for (const [x, , z] of rows.at(-1)) solid(new THREE.CylinderGeometry(0.008, 0.012, 0.3, 5).translate(0, 0.15, 0), '#2a1d2c').position.set(x, 0, z);
  const strings = rows.map((r, i) => { const l = lampRow(r, 0, i === rows.length - 1 ? 0.062 : 0.055, undefined, { run: 5 }); scene.add(l); return l; });

  // the lamps' light on the paper: warm from below, violet and sea green at the gate
  const lamps = [[-5.7, 1.0, -7.6, '#ffc583', 2.0], [-6.6, 4.4, -8.2, '#66cfd0', 0.8], [5.2, 0.9, -7.6, '#ffc583', 1.7], [7.4, 4.6, -7.4, '#b48cff', 0.75], [-2.4, 0.7, -6.4, '#ffcf92', 0.8], [0.1, 1.5, -17.6, '#ffbe7c', 2.1], [-3.8, 5.6, -16.6, '#ff86a8', 1.5], [4.0, 5.8, -16.6, '#a583ff', 1.7], [0.1, 9.5, -17.4, '#ffcf92', 1.5], [3.0, 0.8, -11.4, '#ffc583', 1.0], [-3.6, 0.8, -11.6, '#ffc583', 1.0], [-4.2, 8.4, -13.2, '#ffc98a', 0.9]];
  lamps.forEach(([x, y, z, c, k], i) => { light.uLampAt.value[i].set(x, y, z); light.uLampOf.value[i].set(c).multiplyScalar(k * 0.95); if (y < 2) { const q = new THREE.PointLight(c, 6 * k, 11, 1.7); q.position.set(x, y + 0.4, z); scene.add(q); } });
  { const q = new THREE.PointLight('#ffd9ae', 1.6, 2.6, 1.4); q.position.set(-0.5, 0.55, 0.35); cam.add(q); }

  const gang = makeOutlaws(scene, { ...wardrobe(), seed: 4 }), men = [['gunman', 0.75, -11.6, 0, true], ['rifleman', -0.7, -18.6, 0, false]].map(([k, x, z, a, aiming], i) => { const m = gang.man('c' + i, k), s = { x, y: 0, z, yaw: Math.PI + a * D, ready: true, aiming, shots: 0, alive: true }; for (let j = 0; j < 100; j++) m.update(1 / 60, s, null); m.s = s; return m; });
  let gun = null; if (!plain) { const { buildSixgun } = await import('../sixgun.js'); gun = buildSixgun(); gun.rotation.y = Math.PI; const hold = new THREE.Group(), own = gun.userData.rest, lens = new THREE.Group(), k = Math.tan(30 * D) / Math.tan(27 * D); hold.add(gun); hold.position.set(...own.at); hold.rotation.set(...own.turn); lens.scale.set(k, k, 1); lens.add(hold); cam.add(lens); }
  const T = { renderer, scene, cam, lit, sky, P, kit, hand, W, H, gun, men, gang, count: 0 };
  T.at = (t) => { for (const f of alive) f.update(t); for (const s of strings) s.userData.uT.value = t; for (const m of men) m.update(1 / 30, m.s, null); };
  T.at(0); T.tris = alive.reduce((k, f) => k + f.tris, 0); T.kinds = Object.fromEntries(alive.map((f) => [f.name.slice(6), Math.round(f.tris) + ' ' + f.sheetSize.join('x')])); return T;
}
