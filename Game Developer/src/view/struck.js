// Where a ball meets what is drawn, not the box the rules use for it. The rules know plain boxes; a sack, a cask, a stook of hay or a
// wagon does not fill its own, and a mark on the box hangs in the air beside it. Wade, GD, 2026-12-29 (soup and meet are from loose.js,
// where Virgil, AD's crate, barrel, cart and chair have done this since 2026-12-23).

import * as THREE from 'three';
import { LAYERS } from '../../assets/models/houses/layers.js';

// What Virgil, AD's houses are painted as, for a ball: every corner of them carries the tint and the number of its paint. The rules' walls know one
// stuff through and through; he lays painted boards over stone, brick over boards, plaster over brick. (Virgil, AD, 2026-12-29)
const AS = { siding: 'planks', shingle: 'roof', brick: 'stone', stone: 'stone', flags: 'stone', tiles: 'stone', plaster: 'adobe', adobe: 'adobe', metal: 'iron', tin: 'iron' };
for (const name of ['wood', 'bead', 'panel', 'boards', 'oak', 'plank']) AS[name] = 'wood';
const WOODS = new Set(['planks', 'floor', 'roof', 'post', 'door', 'wood', 'darkWood']);
const kin = (mat) => (WOODS.has(mat) ? 'wood' : mat);
const WALLS = new Set(['wood', 'stone', 'adobe']);
/** The stuff a ball meets there, where it is another than the rules' `mat`; else undefined. Plaster and paper on boards still splinter. */
export function madeOf(paint, mat) {
  const as = paint && AS[LAYERS[paint[3]]?.name];
  if ((as === 'iron' || as === 'adobe') && mat === 'door' && paint[1] - paint[0] > 12) return 'glass'; // the pane in a door is tinted green; iron is grey, brass is brown
  if (!as || !WALLS.has(kin(mat)) || kin(as) === kin(mat) || (as === 'adobe' && kin(mat) === 'wood')) return undefined;
  return as;
}

/** A shape as plain triangles, nine numbers each, made once: what a ball's line is sent against. */
const soups = new WeakMap();
export function soup(geometry) {
  let s = soups.get(geometry);
  if (!s) {
    const p = geometry.attributes.position;
    const ix = geometry.index;
    const n = ix ? ix.count : p.count;
    s = new Float32Array(n * 3);
    for (let k = 0; k < n; k++) {
      const v = ix ? ix.getX(k) : k;
      s[k * 3] = p.getX(v);
      s[k * 3 + 1] = p.getY(v);
      s[k * 3 + 2] = p.getZ(v);
    }
    soups.set(geometry, s);
  }
  return s;
}

/**
 * Where a line first meets a shape's triangles: from (ox, oy, oz) along (dx, dy, dz), no nearer than `near` and
 * no farther than `far`. Writes the triangle's own normal into `out` and returns the distance, or -1. `front`: only what
 * turns its face to the line, for paint that has no back.
 */
export function meet(tri, ox, oy, oz, dx, dy, dz, near, far, out, front = false) {
  let best = -1;
  meet.at = -1;
  for (let i = 0; i < tri.length; i += 9) {
    const e1x = tri[i + 3] - tri[i];
    const e1y = tri[i + 4] - tri[i + 1];
    const e1z = tri[i + 5] - tri[i + 2];
    const e2x = tri[i + 6] - tri[i];
    const e2y = tri[i + 7] - tri[i + 1];
    const e2z = tri[i + 8] - tri[i + 2];
    const px = dy * e2z - dz * e2y;
    const py = dz * e2x - dx * e2z;
    const pz = dx * e2y - dy * e2x;
    const det = e1x * px + e1y * py + e1z * pz;
    if (det < 1e-9 && (front || det > -1e-9)) continue;
    const inv = 1 / det;
    const tx = ox - tri[i];
    const ty = oy - tri[i + 1];
    const tz = oz - tri[i + 2];
    const u = (tx * px + ty * py + tz * pz) * inv;
    if (u < 0 || u > 1) continue;
    const qx = ty * e1z - tz * e1y;
    const qy = tz * e1x - tx * e1z;
    const qz = tx * e1y - ty * e1x;
    const v = (dx * qx + dy * qy + dz * qz) * inv;
    if (v < 0 || u + v > 1) continue;
    const t = (e2x * qx + e2y * qy + e2z * qz) * inv;
    if (t < near || t > far || (best >= 0 && t >= best)) continue;
    best = t;
    meet.at = i / 9; // which triangle
    out.set(e1y * e2z - e1z * e2y, e1z * e2x - e1x * e2z, e1x * e2y - e1y * e2x);
  }
  return best;
}

const BEFORE = 0.16; // how far a shape may stand out of its box
const BROAD = 0.1; // half of what a big mark needs of flat ground
const RO = new THREE.Vector3();
const RD = new THREE.Vector3();
const AT = new THREE.Vector3();
const UP = new THREE.Vector3();
const SIDE = new THREE.Vector3();
const RN = new THREE.Vector3();
const SPARE = new THREE.Vector3();
const M = new THREE.Matrix4();
const MI = new THREE.Matrix4();

// A house is one shape of a hundred thousand triangles, laid down piece by piece: the bounds of every RUN of them, so that a ball passes over most.
const RUN = 64 * 9;
const runs = new WeakMap();
function runsOf(tri) {
  let b = runs.get(tri);
  if (!b) {
    b = new Float32Array(Math.ceil(tri.length / RUN) * 6);
    for (let k = 0; k < b.length / 6; k++) {
      const o = k * 6;
      b[o] = b[o + 1] = b[o + 2] = Infinity;
      b[o + 3] = b[o + 4] = b[o + 5] = -Infinity;
      for (let i = k * RUN; i < Math.min(tri.length, (k + 1) * RUN); i++) {
        const a = o + (i % 3);
        if (tri[i] < b[a]) b[a] = tri[i];
        if (tri[i] > b[a + 3]) b[a + 3] = tri[i];
      }
    }
    runs.set(tri, b);
  }
  return b;
}

/** Those of a shape's triangles that come within `r` of a place. */
export function near(tri, x, y, z, r) {
  const out = [];
  out.of = []; // their numbers in the shape
  const b = runsOf(tri);
  for (let o = 0; o < b.length; o += 6) {
    if (b[o] > x + r || b[o + 3] < x - r || b[o + 1] > y + r || b[o + 4] < y - r || b[o + 2] > z + r || b[o + 5] < z - r) continue;
    const from = (o / 6) * RUN;
    for (let i = from; i < Math.min(tri.length, from + RUN); i += 9) {
      if (Math.min(tri[i], tri[i + 3], tri[i + 6]) > x + r || Math.max(tri[i], tri[i + 3], tri[i + 6]) < x - r) continue;
      if (Math.min(tri[i + 1], tri[i + 4], tri[i + 7]) > y + r || Math.max(tri[i + 1], tri[i + 4], tri[i + 7]) < y - r) continue;
      if (Math.min(tri[i + 2], tri[i + 5], tri[i + 8]) > z + r || Math.max(tri[i + 2], tri[i + 5], tri[i + 8]) < z - r) continue;
      for (let k = 0; k < 9; k++) out.push(tri[i + k]);
      out.of.push(i / 9);
    }
  }
  return out;
}

const shown = (o) => {
  for (let p = o; p; p = p.parent) if (!p.visible) return false;
  return true;
};

/**
 * `parts`: [{ mesh, n }], n: which one of many alike. `from`: where the ball came from; `to`: where the rules stopped it.
 * Looks from a hand before the box to `behind` metres into it. Gives null where the ball met nothing of them, or
 * { point, normal, wide, deep, paint }: `wide`, there is flat ground round it for a big mark; `deep`, how far behind the box it lies;
 * `paint`: the tint and the number of what Virgil, AD painted there (madeOf), if it is his.
 */
export function struck(parts, from, to, behind = 0.7) {
  const [dx, dy, dz] = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
  const len = Math.hypot(dx, dy, dz);
  if (len < 1e-6) return null;
  const mid = len + (behind - BEFORE) / 2;
  const reach = (behind + BEFORE) / 2 + BROAD * 2;
  let best = null;
  for (const { mesh, n } of parts) {
    if (n === undefined) M.copy(mesh.matrixWorld);
    else M.multiplyMatrices(mesh.matrixWorld, (mesh.getMatrixAt(n, MI), MI));
    const g = mesh.geometry;
    if (!g.boundingSphere) g.computeBoundingSphere();
    const size = M.getMaxScaleOnAxis();
    if (!(size > 1e-4)) continue; // hidden: made as small as nothing
    AT.set(from[0] + (dx / len) * mid, from[1] + (dy / len) * mid, from[2] + (dz / len) * mid);
    if (SPARE.copy(g.boundingSphere.center).applyMatrix4(M).distanceTo(AT) > g.boundingSphere.radius * size + reach) continue;
    MI.copy(M).invert();
    RO.set(from[0], from[1], from[2]).applyMatrix4(MI);
    RD.set(dx / len, dy / len, dz / len).transformDirection(MI);
    AT.applyMatrix4(MI);
    const some = near(soup(g), AT.x, AT.y, AT.z, reach / size);
    if (!some.length) continue;
    // The back of a wall that is not drawn from behind takes no mark: the brick outside, through the paper of a room.
    const front = M.determinant() > 0 && [mesh.material].flat().every((m) => m.side === THREE.FrontSide);
    const t = meet(some, RO.x, RO.y, RO.z, RD.x, RD.y, RD.z, Math.max(0, len - BEFORE) / size, (len + behind) / size, RN, front);
    if (t < 0 || (best && t * size >= best.t)) continue;
    const first = some.of[meet.at] * 3;
    const corner = (g.index ? g.index.getX(first) : first) * 4;
    const paint = g.attributes.paint?.array.slice(corner, corner + 4);
    RN.normalize();
    if (RN.dot(RD) > 0) RN.negate(); // it faces the one who shot
    // A hand's breadth to all four sides: is the surface still there?
    AT.copy(RO).addScaledVector(RD, t);
    UP.set(Math.abs(RN.y) > 0.9 ? 1 : 0, Math.abs(RN.y) > 0.9 ? 0 : 1, 0).cross(RN).normalize();
    SIDE.crossVectors(RN, UP);
    const back = RN.clone();
    const wide = [[UP, 1], [UP, -1], [SIDE, 1], [SIDE, -1]].every(([way, k]) => {
      SPARE.copy(AT).addScaledVector(way, (k * BROAD) / size).addScaledVector(back, 0.06 / size);
      return meet(some, SPARE.x, SPARE.y, SPARE.z, -back.x, -back.y, -back.z, 0.03 / size, 0.09 / size, RN) >= 0;
    });
    const normal = back.transformDirection(M).toArray();
    best = { t: t * size, normal, wide, paint };
  }
  if (!best) return null;
  return { point: [from[0] + (dx / len) * best.t, from[1] + (dy / len) * best.t, from[2] + (dz / len) * best.t], normal: best.normal, wide: best.wide, deep: best.t - len, paint: best.paint };
}

/** A shape that only casts a shadow, or a film one sees through, takes no mark. */
const solid = (o) => ![o.material].flat().every((m) => !m.visible || m.colorWrite === false || m.transparent);

/** Every mesh of these groups that is in the picture; of many alike each one. */
export function partsOf(groups) {
  const parts = [];
  for (const group of groups) {
    group?.traverse((o) => {
      if (!o.isMesh || !shown(o) || !solid(o)) return;
      if (o.isInstancedMesh) for (let n = 0; n < o.count; n++) parts.push({ mesh: o, n });
      else parts.push({ mesh: o });
    });
  }
  return parts;
}
