// Where a ball meets what is drawn, not the box the rules use for it. The rules know plain boxes; a sack, a cask, a stook of hay or a
// wagon does not fill its own, and a mark on the box hangs in the air beside it. Wade, GD, 2026-12-29 (soup and meet are from loose.js,
// where Virgil, AD's crate, barrel, cart and chair have done this since 2026-12-23).

import * as THREE from 'three';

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
 * no farther than `far`. Writes the triangle's own normal into `out` and returns the distance, or -1.
 */
export function meet(tri, ox, oy, oz, dx, dy, dz, near, far, out) {
  let best = -1;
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
    if (det > -1e-9 && det < 1e-9) continue;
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

/** Those of a shape's triangles that come within `r` of a place. */
function near(tri, x, y, z, r) {
  const out = [];
  for (let i = 0; i < tri.length; i += 9) {
    if (Math.min(tri[i], tri[i + 3], tri[i + 6]) > x + r || Math.max(tri[i], tri[i + 3], tri[i + 6]) < x - r) continue;
    if (Math.min(tri[i + 1], tri[i + 4], tri[i + 7]) > y + r || Math.max(tri[i + 1], tri[i + 4], tri[i + 7]) < y - r) continue;
    if (Math.min(tri[i + 2], tri[i + 5], tri[i + 8]) > z + r || Math.max(tri[i + 2], tri[i + 5], tri[i + 8]) < z - r) continue;
    for (let k = 0; k < 9; k++) out.push(tri[i + k]);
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
 * { point, normal, wide, deep }: `wide`, there is flat ground round it for a big mark; `deep`, how far behind the box it lies.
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
    const t = meet(some, RO.x, RO.y, RO.z, RD.x, RD.y, RD.z, Math.max(0, len - BEFORE) / size, (len + behind) / size, RN);
    if (t < 0 || (best && t * size >= best.t)) continue;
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
    best = { t: t * size, normal, wide };
  }
  if (!best) return null;
  return { point: [from[0] + (dx / len) * best.t, from[1] + (dy / len) * best.t, from[2] + (dz / len) * best.t], normal: best.normal, wide: best.wide, deep: best.t - len };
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
