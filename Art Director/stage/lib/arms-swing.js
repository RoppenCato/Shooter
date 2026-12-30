// What is swung or stabbed with (the broom, the hayfork, the hook, the anchor): the tools their files share. A thing lies
// along +z in its own millimetres; `held` says where the right hand holds it in the picture: at [m to the right, up, minus is
// ahead], turned [yaw + to the left, pitch + its far end up, roll - its top to the left], in degrees. A clip is a path of the
// same six numbers through time; null is the hold.   Virgil, AD, 2026-12-30.
import * as THREE from 'three';
import * as K0 from './arms-kit.js';
const { K, add3, breathe, V, DEG, TAU } = K0;

const FACE = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI);
const turnE = (yaw, pitch, roll) => new THREE.Quaternion().setFromEuler(new THREE.Euler(-pitch * DEG, yaw * DEG, -roll * DEG, 'YXZ'));
export const FIST = { f: [[58, 84, 46, 4], [62, 88, 48, 1], [64, 90, 48, -3], [60, 84, 46, -6]], t: [26, 12, -86, 34, 30] };

export function swing(held) {
  const tried = new URLSearchParams(location.search).get('held')?.split(',').map(Number); if (tried) held = { at: tried.slice(0, 3), turn: tried.slice(3) }; // to try another hold: &held=0.2,-0.2,-0.4,20,40,-10
  const HELD = FACE.clone().multiply(turnE(...held.turn)), SHUT = HELD.clone().invert(), HOME = V(...held.at), Q = SHUT.clone().multiply(FACE), e = new THREE.Euler().setFromQuaternion(HELD.clone().multiply(FACE.clone().invert()), 'XYZ');
  const inEye = (v) => V(...v).applyQuaternion(SHUT).toArray(), spot = (at) => V(...at).sub(HOME).applyQuaternion(SHUT).toArray();
  /** The way of the thing: [[time, at, turn, how it arrives], ..]. */
  function path(s, t, keys) {
    const p = K(t, keys.map(([a, x, , w]) => [a, x ?? held.at, w])), r = K(t, keys.map(([a, , x, w]) => [a, x ?? held.turn, w]));
    s.gp = add3(s.gp, spot(p)); s.q = Q.clone(); s.yaw += r[0]; s.pitch += r[1]; s.roll += r[2];
  }
  /** The shoulders (lean: the left one), moved in the picture's own ways: how he throws himself into it. */
  const elbow = (s, t, keys) => { s.elbR = inEye(K(t, keys)); };
  const lean = (s, t, keys) => { s.elbL = inEye(K(t, keys)); };
  /** The left hand is not used: it hangs under the picture. `at`, `turn`: or somewhere in it. */
  const away = (s, at = [-0.24, -0.66, -0.26], turn = [-10, 20, 0]) => { s.L = [[0, { eye: spot(at), quat: SHUT.clone().multiply(FACE).multiply(turnE(...turn)), pose: FIST }]]; };
  /** Held still: the breath, and the weight of the far end swaying after it. */
  const idle = (len, much, sway, more) => ({ ...breathe(len), fn(s, t) { breathe(len, much).fn(s, t); const a = (t / len) * TAU; s.pitch += sway * Math.sin(a - 0.5); s.roll += sway * 0.8 * Math.sin(a + 0.4); s.yaw += sway * 0.4 * Math.sin(a - 1.1); more?.(s, a, t); } });
  return { rest: { at: held.at, turn: [e.x, e.y, e.z], whole: true }, path, elbow, lean, away, idle, spot, inEye };
}
/** The two hands on a shaft that runs along z: the right at zR, the left at zL further out. `half`: how thick the shaft is there. */
export const onShaft = (zR, zL, half = 12) => ({
  grip: { side: 'R', k: [-14 - half, -14 - half, zR - 5], fingers: [0.05, -0.86, 0.51], back: [-1, -0.05, 0], pose: { f: [[40, 60, 30, 3], [50, 65, 40, 0], [52, 65, 40, 0], [50, 60, 40, 0]], t: [10, 5, -40, 10, 20] }, solve: { from: [-6, 6, 6], thumb: { at: [9, 8, zR + 26], up: [0.9, 0.45, 0] } } },
  ...(zL === undefined ? {} : { fore: { side: 'L', k: [14 + half, -14 - half, zL - 5], fingers: [-0.05, -0.86, 0.51], back: [1, -0.05, 0], pose: { f: [[40, 60, 30, 3], [50, 65, 40, 0], [52, 65, 40, 0], [50, 60, 40, 0]], t: [10, 5, -40, 10, 20] }, solve: { from: [-6, 6, 6], thumb: { at: [-9, 8, zL + 26], up: [-0.9, 0.45, 0] } } } }),
});
/** Bent on its way out: every point of a shape moved by f(x, y, z). */
export const bend = (g, f) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const [x, y, z] = f(p.getX(i), p.getY(i), p.getZ(i)); p.setXYZ(i, x, y, z); } g.computeVertexNormals(); return g; };
/** A rod through points, thick as r(t) or a row of numbers, with `n` sides: a tine, a hook, a rope. */
export function rod(pts, r, n = 6, steps = 12, wear = 0) {
  const c = new THREE.CatmullRomCurve3(pts.map((p) => V(...p)), false, 'centripetal'), at = typeof r === 'function' ? r : typeof r === 'number' ? () => r : (u) => { const k = u * (r.length - 1), i = Math.min(r.length - 2, Math.floor(k)); return r[i] + (r[i + 1] - r[i]) * (k - i); };
  if (K0.isLow()) { n = Math.max(3, Math.ceil(n / 2)); steps = Math.max(2, Math.ceil(steps / 2)); } // what lies on the ground
  const N = steps, F = c.computeFrenetFrames(N), rings = Array.from({ length: N + 1 }, (_, i) => { const u = i / N, p = c.getPointAt(u), w = Math.max(0.05, at(u)); return Array.from({ length: n }, (_, j) => { const a = (j / n) * TAU; return p.clone().addScaledVector(F.normals[i], Math.cos(a) * w).addScaledVector(F.binormals[i], Math.sin(a) * w); }); });
  return K0.loft(rings, { startFlat: true, endFlat: true, wear: () => wear });
}
