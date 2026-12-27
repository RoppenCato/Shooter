// What one hides behind at the circus, in ink: the crates and barrels, the hand carts, the hay, the wagons and the troughs.
// The things that move stay the game's: it goes on writing where each one is, only the shape and the paint are changed here
// (dress). What stands still is one mesh, with the lamps' light laid on (standing).  Virgil, AD, 2026-12-27.
import * as THREE from 'three';
import { Mesh, T, dim } from './kit.js';
import { inkMat, shape } from './mat.js';
const PI = Math.PI, { sin, cos } = Math;
/** The dyes: which one a thing has is its own number (the game's `wear`). */
const DYES = ['#8f3042', '#3f9a98', '#e0a445', '#6a4c94'];
/** A star cut from gilt paper, in the plane z = d of the frame. */
function star(m, x, y, z, r, tint, n = 5) { const P = (i) => { const a = PI / 2 + (i * PI) / n, q = i % 2 ? r * 0.44 : r; return [x + cos(a) * q, y + sin(a) * q, z]; }; for (let i = 0; i < n * 2; i++) m.tri([x, y, z], P(i), P(i + 1), 'gilt', { tint }); }
/** Draws and marks what was drawn as dyed. */
const dyed = (m, set, draw) => { const v0 = m.verts; draw(); for (let i = v0; i < m.verts; i++) set.add(i); };
const turned = (m, x, y, z, ry, draw) => { m.push(x, y, z, ry, 0, 0, 1); draw(); m.pop(); };

function crate(m, D) {
  const f = 0.45, w = 0.085, t = 0.03; dyed(m, D, () => m.box(-f + t, 0.02, -f + t, f - t, 0.88, f - t, 'plank', { tint: '#ffffff', edge: false, split: 0.5 }));
  for (let k = 0; k < 4; k++) turned(m, 0, 0, 0, (k * PI) / 2, () => {
    m.box(-f, 0, f - t, f, w, f, 'wood', { tint: T.cream }); m.box(-f, 0.9 - w, f - t, f, 0.9, f, 'wood', { tint: T.cream }); m.box(-f, w, f - t, -f + w, 0.9 - w, f, 'wood', { tint: T.cream }); m.box(f - w, w, f - t, f, 0.9 - w, f, 'wood', { tint: T.cream });
    if (k % 2) { star(m, 0, 0.45, f - t + 0.006, 0.25, T.gilt); star(m, 0, 0.45, f - t + 0.01, 0.12, T.cream); } else { const a = [-f + w, w], b = [f - w, 0.9 - w], q = 0.05, z = f - 0.006, S = (s) => { const X = (v) => v * s; const P = [[X(a[0]), a[1]], [X(a[0] + q * 1.4), a[1]], [X(b[0]), b[1] - q * 1.4], [X(b[0]), b[1]], [X(b[0] - q * 1.4), b[1]], [X(a[0]), a[1] + q * 1.4]].map(([x, y]) => [x, y, z]); const V = s > 0 ? P : P.reverse(); m.quad(V[0], V[1], V[2], V[3], 'wood', { tint: T.cream }); m.quad(V[0], V[3], V[4], V[5], 'wood', { tint: T.cream }); }; S(1); }
  });
  for (const y of [0.9]) for (const s of [-1, 1]) { m.box(-f, y - 0.03, s > 0 ? f - w : -f, f, y, s > 0 ? f : -f + w, 'wood', { tint: T.cream }); m.box(s > 0 ? f - w : -f, y - 0.03, -f + w, s > 0 ? f : -f + w, y, f - w, 'wood', { tint: T.cream }); }
}
function barrel(m, D) {
  const prof = [[0.265, 0], [0.3, 0.14], [0.325, 0.32], [0.33, 0.475], [0.325, 0.63], [0.3, 0.81], [0.265, 0.95]], n = 14;
  dyed(m, D, () => m.lathe(0, 0, 0, prof, n, 'plank', { tint: '#ffffff' })); for (const [y, r, h] of [[0.03, 0.272, 0.07], [0.27, 0.32, 0.06], [0.62, 0.323, 0.06], [0.85, 0.288, 0.07]]) m.lathe(0, y, 0, [[r + 0.008, 0], [r + 0.012, h / 2], [r + 0.008, h]], n, 'gilt', { tint: T.gilt });
  m.disc(0, 0.915, 0, 0.262, n, 'plank', { tint: T.cream }); for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2; turned(m, sin(a) * 0.336, 0.475, cos(a) * 0.336, a, () => star(m, 0, 0, 0, 0.075, i % 2 ? T.cream : T.gilt)); }
}
function wheel(m, r, d = 0.045, n = 18, spokes = 8, c = [T.gilt, T.wine]) {
  const Q = (a, k, z) => [cos(a) * k, sin(a) * k, z], q = r - 0.085; for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI, b = ((i + 1) / n) * 2 * PI, t = { tint: c[0] }; m.quad(Q(a, q, d), Q(a, r, d), Q(b, r, d), Q(b, q, d), 'wood', { ...t, edge: 'lr', sub: undefined }); m.quad(Q(b, q, -d), Q(b, r, -d), Q(a, r, -d), Q(a, q, -d), 'wood', { ...t }); m.quad(Q(a, r, d), Q(a, r, -d), Q(b, r, -d), Q(b, r, d), 'metal', { tint: T.dark }); m.quad(Q(b, q, d), Q(b, q, -d), Q(a, q, -d), Q(a, q, d), 'wood', { tint: dim(c[0], 0.6) }); }
  for (let i = 0; i < spokes; i++) { const a = (i / spokes) * 2 * PI; m.rod([cos(a) * 0.06, sin(a) * 0.06, 0], [cos(a) * (q + 0.02), sin(a) * (q + 0.02), 0], 0.026, 0.02, 5, 'wood', { tint: c[1] }); } m.rod([0, 0, -d - 0.05], [0, 0, d + 0.05], 0.085, 0.085, 8, 'wood', { tint: c[0], caps: true });
}
const cartWheel = (m) => wheel(m, 0.56);
/** A hand cart: a scalloped box of stripes; without its wheels, they turn. */
function cart(m, D) {
  const y0 = 0.52, y1 = 1.12; m.box(-1, y0 - 0.05, -0.5, 1, y0, 0.5, 'plank', { tint: T.brown }); for (const s of [-1, 1]) { dyed(m, D, () => m.box(-1, y0, s * 0.47 - 0.03, 1, y1, s * 0.47 + 0.03, 'plank', { tint: '#ffffff', grain: 'x' })); m.box(-1.03, y1, s * 0.47 - 0.05, 1.03, y1 + 0.06, s * 0.47 + 0.05, 'gilt', {}); for (let i = -1; i <= 1; i++) turned(m, i * 0.62, 0.82, s * 0.506, s > 0 ? 0 : PI, () => star(m, 0, 0, 0, 0.17, i ? T.cream : T.gilt)); m.box(s * 0.97 - 0.03, y0, -0.44, s * 0.97 + 0.03, y1 - 0.02, 0.44, 'plank', { tint: T.cream, grain: 'z' }); }
  for (const z of [-0.4, 0.4]) { m.rod([0.98, 0.66, z], [1.4, 0.9, z], 0.03, 0.024, 6, 'wood', { tint: T.cream, caps: true }); m.box(-0.86, 0.02, z - 0.035, -0.78, y0 - 0.04, z + 0.035, 'wood', { tint: T.cream }); } m.rod([0, 0.56, -0.62], [0, 0.56, 0.62], 0.035, 0.035, 6, 'metal', { tint: T.dark });
}
function hay(m) { m.box(-0.65, 0, -0.4, 0.65, 0.8, 0.4, 'wood', { tint: '#e2b452', split: 0.5 }); for (const x of [-0.34, 0.34]) m.box(x - 0.022, -0.01, -0.412, x + 0.022, 0.812, 0.412, 'wood', { tint: T.wine, edge: false }); }
function wagon(m) {
  const y0 = 0.78, y1 = 1.36; m.box(-1.6, y0 - 0.07, -0.7, 1.6, y0, 0.7, 'plank', { tint: T.brown, split: 0.8 }); for (const s of [-1, 1]) { m.box(-1.6, y0, s * 0.68 - 0.03, 1.6, y1, s * 0.68 + 0.03, 'plank', { tint: s > 0 ? T.teal : T.teal, split: 0.8, grain: 'x' }); m.box(-1.66, y1, s * 0.68 - 0.06, 1.66, y1 + 0.07, s * 0.68 + 0.06, 'gilt', {}); for (let i = -2; i <= 2; i++) turned(m, i * 0.6, 1.07, s * 0.716, s > 0 ? 0 : PI, () => star(m, 0, 0, 0, 0.18, i % 2 ? T.wine : T.cream)); m.box(s * 1.57 - 0.03, y0, -0.65, s * 1.57 + 0.03, y1, 0.65, 'plank', { tint: T.wine, grain: 'z' }); }
  m.box(0.95, 1.4, -0.72, 1.45, 1.47, 0.72, 'wood', { tint: T.cream }); m.rod([1.55, 0.6, 0], [2.75, 0.42, 0], 0.05, 0.04, 6, 'wood', { tint: T.cream, caps: true }); for (const [x, r] of [[-1.1, 0.6], [1.15, 0.48]]) { m.rod([x, r, -0.86], [x, r, 0.86], 0.05, 0.05, 6, 'metal', { tint: T.dark }); for (const z of [-0.84, 0.84]) { m.push(x, r, z, 0, 0, 0.3, 1); wheel(m, r); m.pop(); } }
}
function trough(m) { m.box(-1, 0.1, -0.35, 1, 0.16, 0.35, 'plank', { tint: T.brown }); for (const s of [-1, 1]) { m.box(-1, 0.1, s * 0.32 - 0.03, 1, 0.55, s * 0.32 + 0.03, 'plank', { tint: T.wine, grain: 'x' }); m.box(s * 0.97 - 0.03, 0.1, -0.29, s * 0.97 + 0.03, 0.55, 0.29, 'plank', { tint: T.cream, grain: 'z' }); m.box(s * 0.75 - 0.05, 0, -0.4, s * 0.75 + 0.05, 0.1, 0.4, 'wood', { tint: T.cream }); } m.quad([-0.94, 0.45, 0.29], [0.94, 0.45, 0.29], [0.94, 0.45, -0.29], [-0.94, 0.45, -0.29], 'plaster', { tint: '#3c5f8c' }); }

/** The kinds that stand still and are drawn here. */
export const STILL = { hay, wagon, trough };
const LOOSE = { crate, barrel, cart, 'cart-wheel': cartWheel };
/** One thing's shape: in `air` its dye's flag and the shade towards its foot. */
function loose(make) { const m = new Mesh(), D = new Set(); make(m, D); const n = m.verts, air = new Uint8Array(n * 2); for (let i = 0; i < n; i++) { air[i * 2] = D.has(i) ? 255 : 0; air[i * 2 + 1] = make === cartWheel ? 230 : 150 + 105 * Math.min(1, m.pos[i * 3 + 1] / 0.5); } return shape(m, { lamp: new Uint8Array(n * 3), air }); }

/** What the lamps give at a place, walls left out: [r, g, b]. */
export function lampsAt(lamps, x, y, z, C = new THREE.Color()) { let r = 0, g = 0, b = 0; for (const l of lamps) { if (l.out) continue; const d = Math.hypot(l.x - x, l.y - y, l.z - z); if (d > 17) continue; const q = d / (l.reach ?? 3.4), v = ((l.power ?? 1) * 0.66 * Math.min(1, (17 - d) / 6)) / (1 + q * q); C.set(l.c ?? '#ffc583'); r += C.r * v; g += C.g * v; b += C.b * v; } const m = Math.max(r, g, b), k = m > 1.5 ? 1.5 / m : 1; return [r * k, g * k, b * k]; }

export function makeCover(lamps, own) {
  const mat = inkMat(0, DYES), shapes = {}, seen = new Map(), C = new THREE.Color(); own.push(mat); let group = null;
  const put = (name, mesh) => { const g = (shapes[name] ??= loose(LOOSE[name])).clone(), old = mesh.geometry.attributes, n = mesh.instanceMatrix.count, lit = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); lit.setUsage(THREE.DynamicDrawUsage); g.setAttribute('skyVis', old.skyVis); g.setAttribute('wear', old.wear ?? new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2)); g.setAttribute('lit', lit); mesh.geometry.dispose(); mesh.geometry = g; mesh.material = mat; mesh.castShadow = false; seen.set(mesh, new Float32Array(n * 3).fill(NaN)); };
  return {
    /** Every picture: the game's crates, barrels and carts get their shape once, and their light where they stand. */
    dress(scene) {
      if (!group || !group.parent) group = scene.getObjectByName('things'); if (!group) return;
      for (const o of group.children) { const k = o.name.slice(7); if (LOOSE[k] && !seen.has(o) && o.isInstancedMesh) put(k, o); }
      for (const [o, at] of seen) { if (o.parent !== group) { seen.delete(o); continue; } const M = o.instanceMatrix.array, L = o.geometry.attributes.lit; let any = false; for (let i = 0; i < o.instanceMatrix.count; i++) { const x = M[i * 16 + 12], y = M[i * 16 + 13], z = M[i * 16 + 14]; if (Math.abs(x - at[i * 3]) + Math.abs(y - at[i * 3 + 1]) + Math.abs(z - at[i * 3 + 2]) < 0.15 || M[i * 16 + 15] === 0) continue; at[i * 3] = x; at[i * 3 + 1] = y; at[i * 3 + 2] = z; L.setXYZ(i, ...lampsAt(lamps, x, y + 0.7, z, C)); any = true; } if (any) L.needsUpdate = true; }
    },
    /** A lamp went out: the light is worked out again. */
    again() { for (const at of seen.values()) at.fill(NaN); },
    /** The hay, the wagons and the troughs of the level as one mesh in the world's own metres. */
    standing(props) { const m = new Mesh(); for (const p of props) { const make = STILL[p.kind]; if (!make) continue; m.push(p.x, p.y, p.z, ((p.rot ?? 0) * PI) / 180, 0, 0, p.size ?? 1); make(m); m.pop(); } const n = m.verts, lamp = new Uint8Array(n * 3), air = new Uint8Array(n * 2); for (let i = 0; i < n; i++) { const [x, y, z] = [m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]], v = lampsAt(lamps, x, y + 0.4, z, C); for (let k = 0; k < 3; k++) lamp[i * 3 + k] = Math.min(255, Math.sqrt(v[k] / 4) * 255); air[i * 2] = 210; air[i * 2 + 1] = 150 + 105 * Math.min(1, y / 0.6); } return n ? shape(m, { lamp, air }) : null; },
  };
}
