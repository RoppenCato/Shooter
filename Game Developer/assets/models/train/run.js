// What turns and what slides about the Noon Train: her wheels and rods, the wheels of the cars, the ties, the rails and their joints, the telegraph. All of it is
// put where so many metres of land have gone by (`gone`), so it keeps the time of the game's own clock.                     Virgil, AD, 2026-12-27.
import * as T from 'three';
import { Mesh, C, dim, turn, carAxle, WHEELS, trucksOf, RAIL, GAUGE } from './iron.js';
import { gear, LADY } from './lady.js';
const { PI, sin, cos, asin, sqrt, abs, floor } = Math;
export const h2 = (a, b) => { let h = (Math.imul(a, 374761393) ^ Math.imul(b, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export const wrap = (s, p) => ((((s + p / 2) % p) + p) % p) - p / 2;
/** A shape of the houses' paint as a geometry; light: [sky, lamp, corner] for all of it. */
export function shape(m, light = [255, 0, 255]) { const p = m.pack(), g = new T.BufferGeometry(); for (let i = 0; i < m.verts; i++) for (let k = 0; k < 3; k++) p.light[i * 4 + k] = light[k]; g.setAttribute('position', new T.BufferAttribute(p.position, 3)); g.setAttribute('normal', new T.BufferAttribute(p.normal, 4, true)); g.setAttribute('uv', new T.BufferAttribute(p.uv, 2)); g.setAttribute('paint', new T.BufferAttribute(p.paint, 4)); g.setAttribute('edge', new T.BufferAttribute(p.edge, 4)); g.setAttribute('still', new T.BufferAttribute(p.light, 4)); g.setIndex(new T.BufferAttribute(p.index, 1)); return g; }

/** The telegraph: poles so far apart, x metres out; how high its wires hang. */
export const LINE = { x: 8.4, every: 48, low: 5.95, high: 6.6 };
function pole() {
  const m = new Mesh(), t = '#7b5f46', H = 7.2; m.rod([0, -0.4, 0], [0, H, 0], 0.15, 0.1, 7, 'wood', { tint: t, caps: true }); for (const y of [LINE.low - 0.12, LINE.high - 0.12]) { m.box(-0.95, y - 0.12, 0.09, 0.95, y, 0.19, 'wood', { tint: dim(t, 0.85) }); m.rod([-0.5, y - 0.06, 0.19], [0, y - 0.55, 0.12], 0.02, 0.02, 4, 'metal', { tint: C.iron }); m.rod([0.5, y - 0.06, 0.19], [0, y - 0.55, 0.12], 0.02, 0.02, 4, 'metal', { tint: C.iron }); for (const x of [-0.8, 0.8]) turn(m, 'y', [x, y, 0.14], [[0.03, 0], [0.06, 0.03], [0.05, 0.11], [0, 0.15]], 6, 'metal', { tint: '#9cc7b4' }); }
  // the wires to the next pole, hanging: flat below, so they read as one dark line
  const N = 7; for (const y of [LINE.low, LINE.high]) for (const x of [-0.8, 0.8]) { const P = (i) => { const q = i / N; return [x, y - sin(q * PI) * 0.85, 0.14 + q * LINE.every]; }; for (let i = 0; i < N; i++) m.rod(P(i), P(i + 1), 0.016, 0.016, 3, 'metal', { tint: '#2d2826' }); }
  return m;
}
/** One tie: a hewn balk with its two iron plates. */
function tie() { const m = new Mesh(); m.box(-1.55, -0.02, -0.12, 1.55, 0.13, 0.12, 'wood', { tint: '#8a7058', grain: 'x', faces: 'nsewu' }); for (const s of [-1, 1]) m.box(s * GAUGE - 0.12, 0.13, -0.09, s * GAUGE + 0.12, 0.15, 0.09, 'metal', { tint: '#6a5a50', faces: 'nsewu', edge: false }); return m; }
/** Two rails, all the way: they are the same everywhere, so they lie still. */
function railsOf(far) { const m = new Mesh(); for (const s of [-1, 1]) for (let z = -far; z < far; z += 60) { m.box(s * GAUGE - 0.04, 0.15, z, s * GAUGE + 0.04, RAIL, z + 60, 'metal', { tint: '#6f655e', top: '#dfe3dc', edge: false, faces: 'ewu' }); m.box(s * GAUGE - 0.08, 0.13, z, s * GAUGE + 0.08, 0.16, z + 60, 'metal', { tint: '#5a4c44', edge: false, faces: 'ewu' }); } return m; }
/** The joint of two rails: a plate each side with its bolts, and the dark gap. */
function joint() { const m = new Mesh(); for (const s of [-1, 1]) { for (const e of [-1, 1]) { m.box(s * GAUGE + e * 0.04, 0.165, -0.32, s * GAUGE + e * 0.065, 0.24, 0.32, 'metal', { tint: '#4d423c', faces: 'nsewu', edge: false }); for (const z of [-0.22, -0.08, 0.08, 0.22]) m.box(s * GAUGE + e * 0.065, 0.185, z - 0.02, s * GAUGE + e * 0.085, 0.22, z + 0.02, 'metal', { tint: '#8a7a6c', faces: 'nsewu', edge: false }); } m.box(s * GAUGE - 0.042, 0.2, -0.012, s * GAUGE + 0.042, RAIL + 0.003, 0.012, 'metal', { tint: '#1f1b1a', faces: 'ewu', edge: false }); } return m; }

/**
 * cars: [{ plan, x, z }] as the level has them; paint: the houses' material. Gives { group, update(gone, t), dispose() }.
 */
export function makeRun({ cars, paint, far = 960, rail = 7.8, lean = false }) {
  const group = new T.Group(), own = [], M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), S = new T.Vector3(1, 1, 1), set = (o, i, x, y, z, rx = 0, ry = 0, s = null) => { M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, 0)), s ?? S); o.setMatrixAt(i, M); if (s) S.set(1, 1, 1); };
  const many = (m, n, name, light) => { const g = shape(m, light), o = new T.InstancedMesh(g, paint, n); o.name = `train:${name}`; o.frustumCulled = false; o.receiveShadow = true; own.push(g, o); group.add(o); return o; };
  group.name = 'train:run';
  // ---- the wheels
  const under = [], lady = cars.find((c) => c.plan.car === 'engine'); for (const c of cars) if (c.plan.car !== 'engine') for (const z of trucksOf(c.plan)) for (const e of [-1, 1]) under.push([c.x, c.z + z + (e * WHEELS.base) / 2]);
  const wheels = under.length ? many(carAxle(WHEELS.r), under.length, 'wheels', [150, 0, 235]) : null, G = lady ? gear() : null, L = LADY;
  const set6 = lady && { drive: many(G.drive, 2, 'drivers', [190, 0, 245]), lead: many(G.lead, 2, 'leading', [180, 0, 245]), side: many(G.side, 2, 'rods', [215, 0, 255]), main: many(G.main, 2, 'main', [215, 0, 255]), head: many(G.head, 2, 'heads', [200, 0, 255]), bell: many(G.bell, 1, 'bell') };
  // ---- the track: ties near by (farther off the ground wears their colour), rails, joints
  const T0 = 24, near = lean ? 66 : 110, nT = Math.ceil((near * 2) / 0.6 / T0) * T0 + T0, ties = many(tie(), nT, 'ties', [235, 0, 235]); for (let i = 0; i < nT; i++) { const k = i % T0, a = h2(k, 3), b = h2(k, 5); S.set(0.94 + a * 0.12, 1, 0.85 + b * 0.4); set(ties, i, (h2(k, 7) - 0.5) * 0.16, 0, (i - nT / 2) * 0.6, 0, (h2(k, 9) - 0.5) * 0.06, S); S.set(1, 1, 1); ties.setColorAt(i, new T.Color().setScalar(0.72 + h2(k, 11) * 0.5)); }
  { const g = shape(railsOf(far), [255, 0, 255]), o = new T.Mesh(g, paint); o.receiveShadow = true; o.name = 'train:rails'; own.push(g); group.add(o); }
  const nJ = 2 * Math.ceil(near / rail) + 2, joints = many(joint(), nJ, 'joints'); for (let i = 0; i < nJ; i++) set(joints, i, 0, 0, (i - nJ / 2) * rail);
  // ---- the telegraph
  const K = 6, nP = 2 * Math.ceil(far / LINE.every) + K, poles = many(pole(), nP, 'poles'); for (let i = 0; i < nP; i++) { const k = i % K; set(poles, i, LINE.x + (h2(k, 21) - 0.5) * 0.0, 0, (i - nP / 2) * LINE.every); }
  const update = (gone, t) => {
    if (wheels) { const a = -gone / WHEELS.r; under.forEach(([x, z], i) => set(wheels, i, x, RAIL + WHEELS.r, z, (a + i * 0.7) % (2 * PI))); wheels.instanceMatrix.needsUpdate = true; }
    if (lady) {
      const { x, z } = lady, r = L.drive.r, a = (-gone / r) % (2 * PI), y = RAIL + r; L.drive.zs.forEach((q, i) => set(set6.drive, i, x, y, z + q, a)); L.lead.zs.forEach((q, i) => set(set6.lead, i, x, RAIL + L.lead.r, z + q, (-gone / L.lead.r + i) % (2 * PI)));
      [-1, 1].forEach((s, i) => { const b = a + (s < 0 ? PI / 2 : 0), cy = y + cos(b) * L.drive.crank, cz = sin(b) * L.drive.crank, up = L.cyl.y - cy, hz = L.drive.zs[0] + cz - sqrt(L.rod * L.rod - up * up); set(set6.side, i, x + s * L.side, cy, z + (L.drive.zs[0] + L.drive.zs[1]) / 2 + cz); set(set6.main, i, x + s * L.main, cy, z + L.drive.zs[0] + cz, asin(up / L.rod)); set(set6.head, i, x + s * L.main, L.cyl.y, z + hz); });
      set(set6.bell, 0, x, L.bell.y, z + L.bell.z, sin(t * 4.1) * 0.22 + sin(t * 2.3) * 0.08); for (const o of Object.values(set6)) o.instanceMatrix.needsUpdate = true;
    }
    ties.position.z = wrap(gone, T0 * 0.6); joints.position.z = wrap(gone, rail); poles.position.z = wrap(gone, K * LINE.every);
  };
  update(0, 0); return { group, update, dispose() { for (const o of own) o.dispose(); } };
}
void floor; void abs;
