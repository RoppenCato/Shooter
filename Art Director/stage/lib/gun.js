// The six-shooter in the player's right hand: a single-action army revolver of about 1873, a bare hand round its
// grip, a cream shirt cuff and a butternut coat sleeve running back. All of it is built here in code; no model of any
// game or film is copied.
//
//   import { buildGun, GUN_PARTS } from './gun.js';
//   const gun = buildGun();            // a THREE.Group: metres, y up, the muzzle towards +z, the player's right is -x,
//                                      // the origin at the middle of the grip, where the palm holds it
//   gun.getObjectByName('hammer').rotation.x = GUN_PARTS.hammer.cocked;
//
// Materials are plain MeshStandardMaterials found by name: steel, brass, walnut, skin, sleeve, cuff.
// buildGun({ materials: { steel: myMaterial } }) uses yours instead. buildGun({ hand: 0 }) leaves the hand and arm out;
// buildGun({ cock: 1 }) shows the hammer back, the trigger pulled and the cylinder a sixth turned (to check the pivots).
//
// Inside, everything is drawn in millimetres in "gun space": X to the shooter's left, Y up, Z forward, the bore along
// Z at X=0 Y=0, the front face of the cylinder at Z=0. HOLD moves that to the grip's middle. Virgil, AD, 2026-12-22.

import * as THREE from 'three';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { gunPicture, pictureUV, steelUV, rollUV } from './gunpicture.js';
import { stepPaint } from './steppaint.js';

const MM = 0.001;
const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const HOLD = [0, 75, 88]; // gun space sits this far (mm) from the model's origin: the bore 75 above the grip's middle

// The pivots, in gun space (mm).
const HAMMER_PIVOT = [0, -20.5, -60.5];
const TRIGGER_PIVOT = [0, -40.0, -43.5];
const CYL_AXIS_Y = -13.5;
const CYL_MID_Z = -20.75;

const toModel = (p) => [(p[0] + HOLD[0]) * MM, (p[1] + HOLD[1]) * MM, (p[2] + HOLD[2]) * MM];

/** The parts the game moves: each is a group of that name with its pivot at its own origin. Angles in radians. */
export const GUN_PARTS = {
  hammer: { name: 'hammer', pivot: toModel(HAMMER_PIVOT), axis: 'x', rest: 0, half: -0.4, cocked: -0.78 },
  cylinder: { name: 'cylinder', pivot: toModel([0, CYL_AXIS_Y, CYL_MID_Z]), axis: 'z', rest: 0, step: Math.PI / 3 },
  trigger: { name: 'trigger', pivot: toModel(TRIGGER_PIVOT), axis: 'x', rest: 0, pulled: 0.22 },
};

// ------------------------------------------------------------------------------------------------- small helpers

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const norm2 = (a) => { const l = Math.hypot(a[0], a[1]) || 1; return [a[0] / l, a[1] / l]; };
const mix = (a, b, t) => a + (b - a) * t;

// Blued steel worn bright at its edges: the steel material keeps its plain colour, and the points of the mesh carry
// how much brighter (wear above 0) or darker (below 0) they are.
const BLUE = new THREE.Color('#2a2f36');
const BRIGHT = new THREE.Color('#7d848c');
const WEAR = [BRIGHT.r / BLUE.r, BRIGHT.g / BLUE.g, BRIGHT.b / BLUE.b];
const wearRGB = (w) => (w >= 0 ? [1 + (WEAR[0] - 1) * w, 1 + (WEAR[1] - 1) * w, 1 + (WEAR[2] - 1) * w] : [1 + w, 1 + w, 1 + w]);

/** A smooth value through a list of values, t from 0 to 1 over the whole list. */
function through(a, t) {
  const n = a.length - 1;
  const p = Math.min(n - 1e-9, Math.max(0, t * n));
  const i = Math.floor(p), w = p - i;
  const p0 = a[Math.max(0, i - 1)], p1 = a[i], p2 = a[Math.min(n, i + 1)], p3 = a[Math.min(n, i + 2)];
  return 0.5 * (2 * p1 + (-p0 + p2) * w + (2 * p0 - 5 * p1 + 4 * p2 - p3) * w * w + (-p0 + 3 * p1 - 3 * p2 + p3) * w * w * w);
}

/** A smooth line through 2D points, `sub` pieces between each pair. */
function spline(points, sub = 3) {
  const c = new THREE.SplineCurve(points.map((p) => new THREE.Vector2(p[0], p[1])));
  return c.getPoints((points.length - 1) * sub).map((p) => [p.x, p.y]);
}

const arc = (cx, cy, rx, ry, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => {
  const a = (a0 + ((a1 - a0) * i) / n) * DEG;
  return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
});

/** A closed 2D outline moved inwards by d. */
function inset(poly, d) {
  const n = poly.length;
  let area = 0;
  for (let i = 0; i < n; i++) { const a = poly[i], b = poly[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; }
  const s = area > 0 ? 1 : -1;
  return poly.map((p, i) => {
    const a = poly[(i + n - 1) % n], b = poly[(i + 1) % n];
    const e1 = norm2([p[0] - a[0], p[1] - a[1]]), e2 = norm2([b[0] - p[0], b[1] - p[1]]);
    const n1 = [-e1[1] * s, e1[0] * s], n2 = [-e2[1] * s, e2[0] * s];
    const m = norm2([n1[0] + n2[0], n1[1] + n2[1]]);
    const k = d / Math.max(0.4, m[0] * n1[0] + m[1] * n1[1]);
    return [p[0] + m[0] * k, p[1] + m[1] * k];
  });
}

/** The point s mm along a line of 2D points (before its start for a negative s). */
function along(poly, s) {
  let left = s;
  for (let i = 0; i < poly.length - 1; i++) {
    const a = poly[i], b = poly[i + 1];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (left <= l || i === poly.length - 2) { const t = left / l; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
    left -= l;
  }
  return poly[poly.length - 1];
}

/** Gives every point of a mesh its wear. fn(position, normal) returns the wear. */
function paint(g, fn) {
  const pos = g.attributes.position, nor = g.attributes.normal;
  const col = new Float32Array(pos.count * 3);
  const p = new THREE.Vector3(), q = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i);
    if (nor) q.fromBufferAttribute(nor, i);
    col.set(wearRGB(fn(p, q) || 0), i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}

/** Any geometry made ready to be joined with the others: loose triangles with position, normal, uv and colour. */
function finish(geo) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  const n = g.attributes.position.count;
  if (!g.attributes.normal) g.computeVertexNormals();
  if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
  if (!g.attributes.color) g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3));
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) g.deleteAttribute(k);
  g.clearGroups();
  return g;
}

/** Lays a part on the gun's picture (gunpicture.js). A steel part's wear, held in its colours, picks its spot on the strip of plain steel. */
function onPicture(g) {
  const part = g.userData.part, uv = g.attributes.uv, col = g.attributes.color, pos = g.attributes.position, nor = g.attributes.normal, n = pos.count, folds = part === 'frame' || part === 'brass';
  if (part === 'roll') { // the cylinder: its sides wear the drawing unrolled, its two ends plain steel
    for (let i = 0; i < n; i += 3) {
      const end = Math.abs(nor.getZ(i)) + Math.abs(nor.getZ(i + 1)) + Math.abs(nor.getZ(i + 2)) > 2.4, A = [0, 1, 2].map((k) => Math.atan2(pos.getY(i + k), pos.getX(i + k)));
      for (let k = 1; k < 3; k++) { while (A[k] - A[0] > Math.PI) A[k] -= Math.PI * 2; while (A[k] - A[0] < -Math.PI) A[k] += Math.PI * 2; } const turn = (A[0] + A[1] + A[2]) / 3 < 0 ? Math.PI * 2 : 0;
      for (let k = 0; k < 3; k++) { const c = col.getX(i + k); uv.setXY(i + k, ...(end ? steelUV(c >= 1 ? (c - 1) / (WEAR[0] - 1) : c - 1) : rollUV(A[k] + turn, pos.getZ(i + k) + 20.5))); col.setXYZ(i + k, 1, 1, 1); }
    }
    return g;
  }
  for (let i = 0; i < n; i++) {
    const c = col.getX(i), w = c >= 1 ? (c - 1) / (WEAR[0] - 1) : c - 1;
    if (part && part !== 'steel' && !(part === 'frame' && w > 0.3) && !(part === 'barrel' && Math.abs(w) > 0.3)) {
      // seen from the side; over the top and round the ends the drawing folds on, so it never smears into stripes
      const x = pos.getX(i), ny = Math.abs(nor.getY(i)), nz = Math.abs(nor.getZ(i)), side = !folds || Math.abs(nor.getX(i)) >= Math.max(ny, nz);
      uv.setXY(i, ...pictureUV(part, pos.getZ(i) + (!side && nz > ny ? x : 0), pos.getY(i) + (!side && ny >= nz ? x : 0)));
    }
    else uv.setXY(i, ...steelUV(w));
    col.setXYZ(i, 1, 1, 1);
  }
  return g;
}
/** Says which drawing of the picture a shape wears. */
const wears = (part, g) => { g.userData.part = part; return g; };

function mesh(name, material, geos, pivot = [0, 0, 0]) {
  const list = (Array.isArray(geos) ? geos.flat() : [geos]).map((g) => { const f = finish(g); f.userData.part ??= g.userData.part ?? { brass: 'brass', walnut: 'walnut' }[material.name]; return onPicture(f); });
  const g = list.length > 1 ? mergeGeometries(list, false) : list[0];
  g.translate(-pivot[0], -pivot[1], -pivot[2]);
  g.scale(MM, MM, MM);
  g.computeBoundingSphere();
  const m = new THREE.Mesh(g, material);
  m.name = name;
  return m;
}

// ------------------------------------------------------------------------------------- the three ways to make a shape

/**
 * A flat outline given thickness, with a narrow slanted edge all round (the edge is where steel wears bright).
 * The outline is [a, b] points; the result lies in x = a, y = b, centred on z = 0. opts: holes, bevel (mm),
 * wear (0 to 1 on the slanted edge), crease (degrees: edges softer than this are shaded round).
 */
function extrude(outline, width, o = {}) {
  const shape = new THREE.Shape(outline.map((p) => new THREE.Vector2(p[0], p[1])));
  for (const h of o.holes ?? []) shape.holes.push(new THREE.Path(h.map((p) => new THREE.Vector2(p[0], p[1]))));
  const bevel = LOW === 2 ? 0 : o.bevel ?? 0.5;
  const depth = width - 2 * bevel;
  const g = new THREE.ExtrudeGeometry(shape, {
    depth, steps: 1, curveSegments: 1, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: o.bevelSegments ?? 1,
  });
  g.translate(0, 0, -depth / 2);
  const wear = o.wear ?? 0;
  paint(g, (p, n) => (Math.abs(n.z) > 0.2 && Math.abs(n.z) < 0.98 ? wear : 0));
  return toCreasedNormals(g, (o.crease ?? 32) * DEG);
}

/** The same, for an outline drawn from the side: [Z, Y] points, the thickness along X round X = o.x. */
function side(outline, width, o = {}) {
  const g = extrude(outline, width, o);
  g.rotateY(-Math.PI / 2);
  if (o.x) g.translate(o.x, 0, 0);
  return g;
}

/**
 * A shape turned on a lathe round the Z axis. `runs` is a list of runs; a run is a list of [radius, z, wear]; the
 * surface is smooth inside a run and has a hard edge between two runs. Go from the back to the front on the outside.
 */
let LOW = false; // a gun of which two are held (arms-pair.js): the same shapes with fewer sides
function turned(runs, segs = 16) {
  if (LOW) segs = Math.max(6, Math.round(segs * (LOW === 2 ? 0.5 : 0.62)));
  const pos = [], nor = [], uv = [], col = [];
  for (const run of runs) {
    const m = run.length;
    const sn = [];
    for (let i = 0; i < m - 1; i++) sn.push(norm2([run[i + 1][1] - run[i][1], -(run[i + 1][0] - run[i][0])]));
    const pn = run.map((_, i) => { const a = sn[Math.max(0, i - 1)], b = sn[Math.min(m - 2, i)]; return norm2([a[0] + b[0], a[1] + b[1]]); });
    const put = (i, a) => {
      const [r, z, w = 0] = run[i];
      pos.push(r * Math.cos(a), r * Math.sin(a), z);
      nor.push(pn[i][0] * Math.cos(a), pn[i][0] * Math.sin(a), pn[i][1]);
      uv.push(a / TAU, z * 0.01);
      col.push(...wearRGB(w));
    };
    for (let i = 0; i < m - 1; i++) for (let k = 0; k < segs; k++) {
      const a0 = (k / segs) * TAU, a1 = ((k + 1) / segs) * TAU;
      if (run[i][0] > 1e-6) { put(i, a0); put(i, a1); put(i + 1, a1); }
      if (run[i + 1][0] > 1e-6) { put(i, a0); put(i + 1, a1); put(i + 1, a0); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}

/**
 * A skin over a row of rings (each a list of the same number of points, going round the same way: ring-u cross
 * ring-v points to the next ring). opts: startPole / endPole (a point that closes the end roundly),
 * startFlat / endFlat (a flat lid), skip(j) (no skin from point j to j+1), wear(ring, point).
 */
function loft(rings, o = {}) {
  const N = rings[0].length, M = rings.length, W = N + 1;
  const pos = [], uv = [], col = [], idx = [];
  for (let i = 0; i < M; i++) for (let j = 0; j <= N; j++) {
    const p = rings[i][j % N];
    pos.push(p.x, p.y, p.z);
    uv.push(j / N, i / (M - 1));
    col.push(...wearRGB(o.wear ? o.wear(i, j % N) : 0));
  }
  for (let i = 0; i < M - 1; i++) for (let j = 0; j < N; j++) {
    if (o.skip && o.skip(j)) continue;
    const a = i * W + j, b = a + 1, c = (i + 1) * W + j + 1, d = (i + 1) * W + j;
    idx.push(a, b, c, a, c, d);
  }
  let count = M * W;
  const pole = (p, i, end) => {
    pos.push(p.x, p.y, p.z); uv.push(0.5, end ? 1 : 0); col.push(...wearRGB(o.wear ? o.wear(i, 0) : 0));
    const k = count++;
    for (let j = 0; j < N; j++) { const a = i * W + j, b = a + 1; if (end) idx.push(a, b, k); else idx.push(b, a, k); }
  };
  if (o.startPole) pole(o.startPole, 0, false);
  if (o.endPole) pole(o.endPole, M - 1, true);
  const lid = (i, end) => {
    const c = V(0, 0, 0);
    rings[i].forEach((p) => c.add(p));
    c.multiplyScalar(1 / N);
    const base = count;
    for (let j = 0; j < N; j++) { const p = rings[i][j]; pos.push(p.x, p.y, p.z); uv.push(j / N, end ? 1 : 0); col.push(...wearRGB(o.lidWear ?? 0)); }
    pos.push(c.x, c.y, c.z); uv.push(0.5, 0.5); col.push(...wearRGB(o.lidWear ?? 0));
    count += N + 1;
    for (let j = 0; j < N; j++) {
      if (rings[i][j].distanceToSquared(rings[i][(j + 1) % N]) < 1e-10) continue;
      const a = base + j, b = base + ((j + 1) % N), k = base + N;
      if (end) idx.push(a, b, k); else idx.push(b, a, k);
    }
  };
  if (o.startFlat) lid(0, false);
  if (o.endFlat) lid(M - 1, true);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  // the first and the last point of a ring are the same place: give them one normal, so no seam shows
  if (!o.skip) {
    const nor = g.attributes.normal, a = V(0, 0, 0), b = V(0, 0, 0);
    for (let i = 0; i < M; i++) {
      a.fromBufferAttribute(nor, i * W); b.fromBufferAttribute(nor, i * W + N);
      a.add(b).normalize();
      nor.setXYZ(i * W, a.x, a.y, a.z); nor.setXYZ(i * W + N, a.x, a.y, a.z);
    }
  }
  return g;
}

/** A point on a rounded box outline: n = 2 is an ellipse, more is squarer. Returns [cos-like, sin-like]. */
const squircle = (t, n) => {
  const c = Math.cos(t), s = Math.sin(t), e = 2 / n;
  return [Math.sign(c) * Math.pow(Math.abs(c), e), Math.sign(s) * Math.pow(Math.abs(s), e)];
};

/**
 * A soft tube through points (a finger, a thumb): radii is one number or [tall, wide] per point, `up` says which way
 * "tall" is. opts: sides, sub (rings between two points), capEnd / capStart (how far the rounded end reaches).
 */
function tube(pts, radii, up, o = {}) {
  const sides = o.sides ?? 10, sub = o.sub ?? 3;
  const P = pts.map((p) => V(p[0], p[1], p[2]));
  const curve = new THREE.CatmullRomCurve3(P, false, 'centripetal');
  const ru = radii.map((r) => (Array.isArray(r) ? r[0] : r)), rv = radii.map((r) => (Array.isArray(r) ? r[1] : r));
  const U = V(up[0], up[1], up[2]).normalize();
  const K = (P.length - 1) * sub;
  const frame = (t) => {
    const c = curve.getPoint(t), T = curve.getTangent(t).normalize();
    const u = U.clone().addScaledVector(T, -U.dot(T)).normalize();
    return { c, T, u, v: V(0, 0, 0).crossVectors(T, u) };
  };
  const ring = (f, a, b) => {
    const r = [];
    for (let j = 0; j < sides; j++) { const th = (j / sides) * TAU; r.push(f.c.clone().addScaledVector(f.u, a * Math.cos(th)).addScaledVector(f.v, b * Math.sin(th))); }
    return r;
  };
  const rings = [];
  let first, last;
  for (let k = 0; k <= K; k++) {
    const t = k / K, f = frame(t);
    rings.push(ring(f, through(ru, t), through(rv, t)));
    if (k === 0) first = f;
    if (k === K) last = f;
  }
  const out = {};
  if (o.capEnd) {
    const a = ru[ru.length - 1], b = rv[rv.length - 1];
    for (const ph of [35, 65]) rings.push(ring({ c: last.c.clone().addScaledVector(last.T, o.capEnd * Math.sin(ph * DEG)), u: last.u, v: last.v }, a * Math.cos(ph * DEG), b * Math.cos(ph * DEG)));
    out.endPole = last.c.clone().addScaledVector(last.T, o.capEnd);
  }
  if (o.capStart) {
    const a = ru[0], b = rv[0];
    for (const ph of [35, 65]) rings.unshift(ring({ c: first.c.clone().addScaledVector(first.T, -o.capStart * Math.sin(ph * DEG)), u: first.u, v: first.v }, a * Math.cos(ph * DEG), b * Math.cos(ph * DEG)));
    out.startPole = first.c.clone().addScaledVector(first.T, -o.capStart);
  }
  return loft(rings, out);
}

// ------------------------------------------------------------------------------------------------ the lines of the grip

// The back strap from the frame down to the heel and the front strap from the trigger guard down to the toe, as [Z, Y].
const BACK = [[-69.5, -13.0], [-79.5, -23.0], [-88.5, -36.5], [-94.5, -52.0], [-99.5, -68.0], [-105.5, -84.0], [-113.0, -98.0], [-117.5, -105.0]];
const FRONT = [[-60.0, -49.5], [-64.6, -56.5], [-68.4, -64.5], [-70.8, -74.0], [-71.6, -84.0], [-70.4, -94.5], [-67.0, -105.0], [-64.4, -112.0]];
const BUTT = [[-113.0, -109.5], [-103.0, -112.6], [-90.0, -114.6], [-77.0, -115.0], [-68.0, -114.2]]; // the heel round, the toe forward
const GRIP_HALF = [9.3, 10.4, 11.5, 12.2, 12.8, 13.8, 15.4, 16.2]; // half the grip's thickness at each pair of points

// ------------------------------------------------------------------------------------------------------- the revolver

function fluted() {
  const R = 20.8, D = 3.0, d0 = 14.5 * DEG;
  // each station: z along the cylinder (the back at -20.5), the radius of the round part, how deep the flutes are
  const st = LOW ? [[-20.5, R - 0.6, 0], [-19.8, R, 0], [-6.5, R, 0], [-3.4, R, 0.55], [2.0, R, 0.95], [19.5, R, 1], [20.5, R - 1.0, 1]] : [[-20.5, R - 0.6, 0], [-19.8, R, 0], [-6.5, R, 0], [-5.0, R, 0.3], [-2.8, R, 0.62], [0.2, R, 0.88], [4.0, R, 1], [19.5, R, 1], [20.5, R - 1.0, 1]];
  const FL = LOW ? [-1, 0, 1] : [-1, -0.5, 0, 0.5, 1], LAND = LOW ? 3 : 4, ROW = FL.length + LAND, end = st.length - 1;
  const rings = st.map(([z, r, f]) => {
    const ring = [];
    const dl = d0 * (0.3 + 0.7 * Math.sqrt(f));
    for (let k = 0; k < 6; k++) {
      const a0 = k * 60 * DEG, a1 = (k + 1) * 60 * DEG;
      for (const s of FL) {
        const a = a0 + s * dl;
        const rr = Math.min(r, R - D * f * Math.pow(Math.max(0, Math.cos((s * Math.PI) / 2)), 0.9));
        ring.push(V(rr * Math.cos(a), rr * Math.sin(a), z));
      }
      for (let m = 0; m < LAND; m++) { const a = a0 + dl + ((a1 - dl - (a0 + dl)) * m) / (LAND - 1); ring.push(V(r * Math.cos(a), r * Math.sin(a), z)); }
    }
    return ring;
  });
  const wear = (i, j) => {
    const jj = j % ROW, f = st[i][2], F = FL.length;
    if (i === end) return jj >= F ? 0.9 : 0.45;
    if (i === 0) return 0.5;
    if (jj === F || jj === ROW - 1) return 0.75 * f + (i === end - 1 ? 0.2 : 0);
    if (jj === 0 || jj === F - 1) return 0.35 * f;
    return i === end - 1 ? 0.25 : 0;
  };
  const body = loft(rings, { skip: (j) => j % ROW === FL.length - 1 || j % ROW === ROW - 1, wear, startFlat: true, endFlat: true });
  const parts = [wears('roll', body)];
  for (let k = 0; k < 6; k++) {
    // the mouth of each chamber, dark, on the front face
    const a = (30 + k * 60) * DEG;
    const hole = new THREE.CircleGeometry(5.85, LOW ? 7 : 10);
    hole.translate(13.5 * Math.cos(a), 13.5 * Math.sin(a), 20.56);
    parts.push(paint(hole, () => -0.9));
    // the stop notch on the plain band at the back
    const nt = new THREE.PlaneGeometry(2.6, 4.4);
    nt.rotateX(-Math.PI / 2); // faces +y, long along z
    nt.translate(0, R + 0.07, -14.6);
    nt.rotateZ((k * 60 - 60 - 11) * DEG);
    parts.push(paint(nt, () => -0.8));
  }
  // the bush round the base pin at the front
  parts.push(turned([[[4.6, 20.5], [4.6, 21.3]], [[4.6, 21.3], [0, 21.3]]], 10));
  return parts;
}

function buildRevolver(mat, o) {
  const group = new THREE.Group();
  group.name = 'revolver';
  group.position.set(HOLD[0] * MM, HOLD[1] * MM, HOLD[2] * MM);
  const steel = [], brass = [];

  // ---- the barrel, its front sight, the ejector rod housing on the right, the base pin under it
  steel.push(wears('barrel', turned([
    [[9.4, 1.2], [8.85, 156], [8.8, 163.6, 0.6]],
    [[8.8, 163.6, 1], [8.0, 165.0, 1]],
    [[8.0, 165.0, 0.3], [5.75, 165.0, 0.2]],
    [[5.75, 165.0, -0.6], [5.75, 148, -0.95]],
    [[5.75, 148, -0.95], [0, 148, -0.95]],
  ], 20)));
  steel.push(side([[143.5, 8.3], [144.4, 12.6], [146.4, 15.0], [149.4, 16.3], [152.8, 16.1], [156.2, 14.4], [159.2, 11.6], [161.2, 8.3]], 2.4, { bevel: 0.35, wear: 0.7, crease: 40 }));
  const ej = turned([[[4.9, 19.0], [4.9, 120], [4.9, 123.5], [4.4, 126.2], [3.0, 128.2], [0, 129.0]]], 12);
  ej.translate(-9.6, -9.0, 0);
  const ejHead = turned([[[0, 117.4], [3.5, 117.4]], [[3.5, 117.4, 0.6], [3.5, 119.4, 0.6]], [[3.5, 119.4], [0, 119.4]]], 10);
  ejHead.translate(-14.6, -12.4, 0);
  const pin = turned([[[3.0, 19.5], [3.0, 30.0]], [[3.0, 30.0], [4.1, 30.0]], [[4.1, 30.0], [4.1, 34.4]], [[4.1, 34.4, 0.8], [3.3, 35.4, 0.8]], [[3.3, 35.4], [0, 35.4]]], 10);
  pin.translate(0, CYL_AXIS_Y, 0);
  steel.push(wears('barrel', ej), pin);
  if (!o.loose) steel.push(ejHead); // loose: the head of the ejector rod is a part of its own, 'rod', that slides back

  // ---- the frame: one plate with the window the cylinder turns in, a grooved top strap, the round recoil shield
  const frame = [
    [18.8, 12.6], [-49.5, 12.6],
    [-53.5, 11.0], [-57.5, 8.6], [-60.6, 5.6], [-62.4, 3.2], [-61.0, 1.6], [-62.6, -2.2], [-64.4, -6.2], [-66.0, -10.6], [-67.6, -15.6],
    [-60.4, -46.0],
    [-10, -46.0], [-2, -45.2], [5, -42.6], [11, -38.0], [15.5, -32.0], [18.5, -26.0], [20.0, -21.5],
    [20.0, 10.8], [19.4, 12.0],
  ];
  const window_ = [[-42.2, -35.6], [1.0, -35.6], [1.0, 8.3], [-42.2, 8.3]];
  steel.push(wears('frame', side(frame, 16.5, { holes: [window_], bevel: 0.6, wear: 0.8 })));
  const strap = extrude([[-7.9, 12.0], [-7.9, 13.0], [-6.4, 13.9], [-1.7, 14.2], [-0.9, 13.0], [0.9, 13.0], [1.7, 14.2], [6.4, 13.9], [7.9, 13.0], [7.9, 12.0]], 68.8, { bevel: 0, crease: 20 });
  strap.translate(0, 0, -15.6);
  steel.push(wears('frame', paint(strap, (p) => (p.y > 13.8 ? 0.25 : 0))));
  const shield = turned([
    [[8.0, -56.5], [12.5, -55.2], [16.5, -52.6], [19.3, -49.4], [20.6, -46.0, 0.3]],
    [[20.6, -46.0, 0.3], [20.6, -43.6, 0.5]],
    [[20.6, -43.6, 0.9], [20.0, -43.0, 0.9]],
    [[20.0, -43.0], [0, -43.0]],
  ], 24);
  shield.translate(0, CYL_AXIS_Y, 0);
  steel.push(wears('frame', shield));

  // ---- screw heads on both sides of the frame
  const screw = (Z, Y, r, sgn, half) => {
    const g = turned([[[r, 0], [r, 0.3]], [[r, 0.3, 0.7], [r - 0.45, 0.62, 0.7]], [[r - 0.45, 0.62, 0.15], [0, 0.62, 0.15]]], 8);
    g.rotateY((sgn * Math.PI) / 2);
    g.translate(sgn * half, Y, Z);
    return g;
  };
  for (const sgn of LOW ? [] : [1, -1]) {
    steel.push(screw(HAMMER_PIVOT[2], HAMMER_PIVOT[1], 2.6, sgn, 8.2));
    steel.push(screw(TRIGGER_PIVOT[2], TRIGGER_PIVOT[1], 2.0, sgn, 8.2));
    steel.push(screw(-29.0, -40.5, 2.0, sgn, 8.2));
    steel.push(screw(-65.6, -7.4, 1.7, sgn, 8.35));
  }

  // ---- brass: the trigger guard with its plate under the frame, the back strap, the butt and the front strap
  brass.push(side([[-61.5, -45.9], [-8.0, -45.9], [-5.5, -46.6], [-4.8, -48.0], [-6.0, -49.6], [-61.5, -49.6]], 16.5, { bevel: LOW ? 0 : 0.6, crease: 50 }));
  // the bow of the guard: an oval hanging under the plate
  const bow = (k) => [[-55.0 - k, -48.6 + k * 0.6], ...arc(-39.5, -54.0, 15.5 + k, 17.6 + k, 180, 360, LOW ? 8 : 14), [-24.0 + k, -48.6 + k * 0.6]];
  brass.push(side(bow(3.1), 12.0, { holes: [bow(0)], bevel: LOW ? 0 : 1.1, crease: 60 }));
  const back = spline([[-68.2, -9.5], ...BACK], LOW ? 1 : 2), front = spline([...FRONT].reverse().concat([[-58.6, -46.6]]), LOW ? 1 : 2);
  const ringOut = [...back, ...BUTT, ...front];
  brass.push(side(ringOut, 12.7, { holes: [inset(ringOut, 2.6)], bevel: 0.8, crease: 60 }));
  brass.push(side([
    [-62.6, 2.8], [-64.6, -0.6], [-66.4, -4.4], [-68.2, -8.8], [-69.5, -13.0], [-70.6, -15.0],
    [-67.6, -16.2], [-66.6, -13.6], [-65.3, -9.6], [-63.6, -5.4], [-61.8, -1.6], [-60.4, 1.2],
  ], 16.8, { bevel: 0.6, crease: 50 }));

  // ---- walnut: one piece between the straps, thin at the frame, fuller towards the butt
  const X = V(-1, 0, 0);
  const rings = BACK.map((b, i) => {
    const f = FRONT[i];
    const dir = norm2([f[0] - b[0], f[1] - b[1]]);
    const len = Math.hypot(f[0] - b[0], f[1] - b[1]);
    const u = V(0, dir[1], dir[0]);
    const w = V(0, 0, 0).crossVectors(u, X); // the way to the next ring
    const c = V(0, (b[1] + f[1]) / 2, (b[0] + f[0]) / 2);
    if (i === 0) c.addScaledVector(w, -2.2);
    if (i === BACK.length - 1) c.addScaledVector(w, -0.5);
    const a = len / 2 - 0.35, h = GRIP_HALF[i];
    const ring = [];
    for (let j = 0; j < (LOW ? 10 : 16); j++) { const [p, q] = squircle((j / (LOW ? 10 : 16)) * TAU, 2.5); ring.push(c.clone().addScaledVector(u, a * p).addScaledVector(X, h * q)); }
    return ring;
  });
  const wood = loft(rings, { startFlat: true, endFlat: true });

  group.add(mesh('steel', mat.steel, steel), mesh('brass', mat.brass, brass), mesh('grip', mat.walnut, wood));

  // ---- the cylinder, turning about its own axis
  const cyl = new THREE.Group();
  cyl.name = 'cylinder';
  cyl.position.set(0, CYL_AXIS_Y * MM, CYL_MID_Z * MM);
  cyl.add(mesh('cylinder-steel', mat.steel, fluted()));
  group.add(cyl);

  if (o.loose) {
    const rod = new THREE.Group();
    rod.name = 'rod';
    const stem = turned([[[1.6, 96], [1.6, 118]]], 6);
    stem.translate(-14.6, -12.4, 0);
    rod.add(mesh('rod-steel', mat.steel, [ejHead, stem]));
    group.add(rod);
  }

  // ---- the hammer, turning about its screw: the body, the curved spur and the ridges that stand for its checkering
  const hammer = new THREE.Group();
  hammer.name = 'hammer';
  hammer.position.set(HAMMER_PIVOT[0] * MM, HAMMER_PIVOT[1] * MM, HAMMER_PIVOT[2] * MM);
  const spurTop = [[-67.0, 13.6], [-71.0, 15.0], [-75.0, 17.2], [-78.5, 20.0], [-81.0, 22.6]];
  const hammerLine = [
    [-50.3, 14.6], [-52.5, 16.0], [-56.0, 16.2], [-59.5, 14.8], [-63.0, 13.2],
    ...spurTop,
    [-82.6, 23.0], [-83.4, 21.8], [-81.5, 18.6], [-78.0, 15.0], [-74.0, 11.8], [-70.5, 9.2], [-67.5, 6.0],
    [-65.5, 2.0], [-64.5, -3.0], [-64.0, -12.0], [-63.5, -20.0], [-61.0, -26.0], [-56.5, -27.0], [-53.0, -23.0],
    [-51.0, -15.0], [-50.3, -6.0],
  ];
  const teeth = [];
  const spurLen = spurTop.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - spurTop[i][0], p[1] - spurTop[i][1]), 0);
  const nTeeth = LOW ? 5 : 13;
  const under = [];
  for (let k = 0; k <= nTeeth; k++) {
    const s = 0.6 + ((spurLen - 1.2) * k) / nTeeth;
    const p = along(spurTop, s), q = along(spurTop, s + 0.2);
    const d = norm2([q[0] - p[0], q[1] - p[1]]), n = [d[1], -d[0]]; // out of the spur: up and back
    const h = k % 2 ? 0.55 : -0.05;
    teeth.push([p[0] + n[0] * h, p[1] + n[1] * h]);
    under.unshift([p[0] - n[0] * 0.5, p[1] - n[1] * 0.5]);
  }
  const ridges = side([...teeth, ...under], 7.2, { bevel: 0, crease: 10 });
  paint(ridges, (p, n) => (n.y > 0.3 ? 0.55 : -0.3));
  hammer.add(mesh('hammer-steel', mat.steel, [wears('barrel', side(hammerLine, 8.8, { bevel: LOW ? 0 : 0.55, wear: 0.85, crease: 38 })), ridges], HAMMER_PIVOT));
  group.add(hammer);

  // ---- the trigger, turning about its screw
  const trigger = new THREE.Group();
  trigger.name = 'trigger';
  trigger.position.set(TRIGGER_PIVOT[0] * MM, TRIGGER_PIVOT[1] * MM, TRIGGER_PIVOT[2] * MM);
  const T = (dz, dy) => [TRIGGER_PIVOT[2] + dz, TRIGGER_PIVOT[1] + dy];
  const trigLine = [T(3.4, 2.0), T(-4.4, 2.0), T(-5.2, -5.0), T(-5.2, -9.5), T(-4.6, -15.0), T(-2.8, -20.5), T(-0.6, -24.4), T(1.4, -26.4), T(3.0, -26.6), T(3.6, -25.2), T(3.0, -22.0), T(1.9, -18.0), T(1.2, -14.0), T(1.2, -9.5), T(2.2, -5.5), T(3.4, -2.0)];
  trigger.add(mesh('trigger-steel', mat.steel, side(trigLine, 5.8, { bevel: LOW ? 0 : 0.5, wear: 0.7, crease: 40 }), TRIGGER_PIVOT));
  group.add(trigger);

  const cock = Number(o.cock ?? 0) || 0;
  if (cock) {
    hammer.rotation.x = GUN_PARTS.hammer.cocked * cock;
    trigger.rotation.x = GUN_PARTS.trigger.pulled * cock;
    cyl.rotation.z = GUN_PARTS.cylinder.step * cock;
  }
  return group;
}

// ------------------------------------------------------------------------------------------- the hand and the arm

// The forearm runs back from the wrist: a little to the player's right and down.
const WRIST = V(-10, -70, -158);
const FORE = V(-0.1, -0.26, -0.96).normalize();

/** The palm with the wrist: one skin from under the cuff to the row of knuckles. */
function palm() {
  const specs = [];
  const fwd = FORE.clone().negate();
  const fu = V(0, 1, 0).addScaledVector(fwd, -fwd.y).normalize();
  const fv = V(0, 0, 0).crossVectors(fwd, fu);
  for (const [t, h, x] of [[48, 29.0, 21.6], [26, 29.2, 21.4], [10, 29.8, 21.2]]) {
    specs.push({ c: WRIST.clone().addScaledVector(FORE, t), u: fu.clone(), v: fv.clone(), hu: h, hd: h, xr: x, xlT: x, xlB: x, n: 2.2 });
  }
  // Z of the middle, X and Y of the middle, lean in degrees, up, down, right (the back of the hand), left at the top, left at the bottom
  const rows = [
    [-158, -10.0, -70.0, 0, 30.0, 30.0, 21.0, 21.0, 21.0, 2.2],
    [-141, -11.0, -69.0, 2, 33.5, 33.5, 23.5, 26.0, 23.0, 2.4],
    [-123, -12.0, -68.0, 5, 36.0, 36.0, 24.5, 31.0, 23.0, 2.6],
    [-106, -13.0, -67.5, 9, 36.5, 37.0, 24.0, 34.0, 19.0, 2.6],
    [-91, -16.0, -67.0, 13, 36.5, 37.5, 21.5, 34.0, 13.0, 2.6],
    [-77, -20.0, -67.0, 16, 37.5, 37.5, 17.5, 24.0, 11.0, 2.6],
    [-65, -22.5, -67.0, 17.2, 38.5, 36.5, 14.5, 15.0, 12.5, 2.6],
  ];
  for (const [z, x, y, lean, hu, hd, xr, xlT, xlB, n] of rows) {
    specs.push({ c: V(x, y, z), u: V(0, Math.cos(lean * DEG), Math.sin(lean * DEG)), v: V(-1, 0, 0), hu, hd, xr, xlT, xlB, n });
  }
  const sub = 2, K = (specs.length - 1) * sub, N = 18;
  const pick = (key) => specs.map((s) => s[key]);
  const vec = (key, t) => V(through(specs.map((s) => s[key].x), t), through(specs.map((s) => s[key].y), t), through(specs.map((s) => s[key].z), t));
  const ringOf = (c, u, v, s, k = 1) => {
    const ring = [];
    for (let j = 0; j < N; j++) {
      const [p, q] = squircle((j / N) * TAU, s.n);
      const a = (p > 0 ? s.hu : s.hd) * p * k;
      const b = (q > 0 ? s.xr : mix(s.xlB, s.xlT, (p + 1) / 2)) * q * k;
      ring.push(c.clone().addScaledVector(u, a).addScaledVector(v, b));
    }
    return ring;
  };
  const rings = [];
  let last;
  for (let k = 0; k <= K; k++) {
    const t = k / K;
    const s = {};
    for (const key of ['hu', 'hd', 'xr', 'xlT', 'xlB', 'n']) s[key] = through(pick(key), t);
    const u = vec('u', t).normalize(), v = vec('v', t);
    v.addScaledVector(u, -v.dot(u)).normalize();
    const c = vec('c', t);
    rings.push(ringOf(c, u, v, s));
    last = { c, u, v, s };
  }
  // the knuckle end, closed roundly
  const w = V(0, 0, 0).crossVectors(last.u, last.v);
  rings.push(ringOf(last.c.clone().addScaledVector(w, 5.0), last.u, last.v, last.s, 0.84));
  rings.push(ringOf(last.c.clone().addScaledVector(w, 8.0), last.u, last.v, last.s, 0.5));
  return loft(rings, { endPole: last.c.clone().addScaledVector(w, 9.0) });
}

/** One of the three fingers wrapped round the front of the grip, s mm down the front strap, r its radius. */
function wrapFinger(s, r, tipBack) {
  const [Zs, Ys] = along(FRONT, s);
  const d = norm2([FRONT[7][0] - FRONT[0][0], FRONT[7][1] - FRONT[0][1]]); // down the strap, as [Z, Y]
  const n = [-d[1], d[0]]; // forward, away from the strap
  const at = (x, nn, dd) => [x, Ys + n[1] * nn + d[1] * dd, Zs + n[0] * nn + d[0] * dd];
  const pts = [at(-27.0, -12.0, -0.8), at(-24.0, 1.5, -0.4), at(-9.5, r - 2.8, 0), at(5.5, r + 1.0, 0.4), at(6.2 + r, 3.5, 0.8), at(12.0 + r, -8.5, 1.2), at(11.8 + r, tipBack, 1.6)];
  const radii = [1.19, 1.2, 1.02, 1.06, 0.98, 1.0, 0.9].map((k) => [k * r, k * r * 0.95]);
  return tube(pts, radii, [0, -d[1], -d[0]], { sides: 10, sub: 3, capEnd: 0.75 * r });
}

function buildHand(mat) {
  const group = new THREE.Group();
  group.name = 'hand';
  group.position.set(HOLD[0] * MM, HOLD[1] * MM, HOLD[2] * MM);

  const wrapped = [palm(), wrapFinger(9.6, 8.8, -19), wrapFinger(27.8, 8.5, -22), wrapFinger(44.6, 7.5, -21)];
  group.add(mesh('palm', mat.skin, wrapped));

  // the first finger along the frame and in through the guard, its end on the trigger
  const index = tube(
    [[-25.5, -42.0, -78.0], [-25.0, -36.5, -58.0], [-22.5, -40.5, -42.0], [-20.5, -45.5, -25.5], [-5.0, -59.0, -35.0], [7.0, -60.5, -39.5]],
    [9.0, 10.6, 8.8, 9.0, 7.6, 7.0], [0, 1, 0], { sides: 10, sub: 3, capEnd: 5.5, capStart: 6 });
  group.add(mesh('index', mat.skin, index));

  // the thumb: from the ball of the thumb round the back of the grip, then forward along the left of the frame
  const thumb = tube(
    [[-2.0, -60.0, -136.0], [8.0, -50.0, -118.0], [16.5, -40.5, -93.0], [19.3, -38.0, -76.0], [19.6, -38.5, -61.0], [18.6, -41.5, -48.0], [17.4, -45.0, -40.0]],
    [[14, 13], 16.5, 12.8, 10.6, 10.4, 9.4, 8.0], [0, 1, 0], { sides: 10, sub: 3, capEnd: 6, capStart: 8 });
  group.add(mesh('thumb', mat.skin, thumb));
  return group;
}

function buildArm(mat) {
  const group = new THREE.Group();
  group.name = 'arm';
  group.position.set(HOLD[0] * MM, HOLD[1] * MM, HOLD[2] * MM);
  const u = V(0, 1, 0).addScaledVector(FORE, -FORE.y).normalize();
  const v = V(0, 0, 0).crossVectors(FORE, u);
  const N = 16;
  const ringAt = (t, a, b, fold = 0, sag = 0) => {
    const c = WRIST.clone().addScaledVector(FORE, t).addScaledVector(u, -sag);
    const ring = [];
    for (let j = 0; j < N; j++) {
      const th = (j / N) * TAU;
      const m = 1 + fold * Math.sin(t * 0.09 + 1.8 * Math.sin(th + 0.7)) + 0.012 * sag * Math.max(0, -Math.cos(th));
      ring.push(c.clone().addScaledVector(u, a * m * Math.cos(th)).addScaledVector(v, b * m * Math.sin(th)));
    }
    return ring;
  };
  // the shirt cuff: a pale band between the hand and the coat
  const cuff = loft([ringAt(22.5, 30.6, 23.0), ringAt(22.0, 33.2, 26.2), ringAt(31, 34.0, 27.2), ringAt(46, 34.6, 28.2)]);
  group.add(mesh('cuff', mat.cuff, cuff));
  // the coat sleeve: a hem, then loose wool back past the edge of the screen
  const rows = [[40.5, 34.0, 27.8, 0, 0], [40.0, 39.5, 33.5, 0, 1], [47, 41.0, 35.0, 0.01, 2], [62, 41.5, 36.0, 0.03, 3], [85, 43.5, 38.5, 0.04, 4], [115, 46.0, 41.5, 0.04, 5], [150, 48.5, 44.5, 0.035, 5], [190, 51.0, 47.5, 0.03, 5], [235, 53.5, 50.5, 0.025, 5], [280, 56.0, 53.0, 0.02, 5]];
  const sleeve = loft(rows.map((r) => ringAt(...r)), { endFlat: true });
  group.add(mesh('sleeve', mat.sleeve, sleeve));
  return group;
}

// ----------------------------------------------------------------------------------------------------- the materials

// The light on the gun in flat steps, each with its colour (steppaint.js); the metals with one flat glint.
export const LIGHT = {
  steel: { steps: [['#66768e', -1], ['#7084a0', -0.3], ['#90a2ba', 0.12], ['#b4c4dc', 0.5]], shine: { color: '#2e2c2a', from: 0.988, second: 0.965 } }, // the lit step is cooled against the low sun: blue steel stays blue whichever way it is turned
  brass: { steps: [['#665460', -1], ['#766468', -0.3], ['#a0949a', 0.1], ['#d8d4dc', 0.45]], shine: { color: '#5a4c34', from: 0.988, second: 0.96 } },
  walnut: { steps: [['#54445a', -1], ['#5f4c58', -0.3], ['#9d8478', 0.08], ['#ffffff', 0.45]], shine: { color: '#2a1a10', from: 0.975, second: 0.9 } },
};

function materials(given = {}) {
  const make = (name, color, roughness, metalness, more = {}) => given[name] ?? Object.assign(new THREE.MeshStandardMaterial({ color, roughness, metalness, ...more }), { name });
  const step = (name) => given[name] ?? stepPaint({ name, map: gunPicture(), vertexColors: true, ...LIGHT[name] });
  return {
    steel: step('steel'), brass: step('brass'), walnut: step('walnut'),
    skin: make('skin', '#b9865f', 0.62, 0),
    sleeve: make('sleeve', '#6b5236', 0.95, 0),
    cuff: make('cuff', '#d6cdb0', 0.9, 0),
  };
}

/**
 * The revolver in the hand. Returns a THREE.Group: metres, y up, the muzzle towards +z, the origin at the middle of
 * the grip. Inside: 'revolver' (with 'hammer', 'cylinder' and 'trigger'), 'hand' and 'arm'.
 */
export function buildGun(opts = {}) {
  const mat = materials(opts.materials && typeof opts.materials === 'object' ? opts.materials : {});
  const root = new THREE.Group();
  root.name = 'gun-in-hand';
  const was = LOW; LOW = was || !!opts.low; root.add(buildRevolver(mat, opts)); LOW = was;
  if (String(opts.hand ?? '1') !== '0') root.add(buildHand(mat), buildArm(mat));
  return root;
}

// The shapes and the tools they are made with, for the other guns (arms-kit.js).
/** 2: every shape without slanted edges and with half the sides, for a gun that lies in the world (found.js). false: as they are. */
export const lowly = (v) => { LOW = v; }, isLow = () => LOW === 2;
export { side, extrude, turned, loft, tube, spline, arc, inset, along, paint, squircle, through, WEAR };
// The lines of the grip and the two screws, so another gun can be made to fit the same hand (arms-heavy.js).
export { BACK, FRONT, BUTT, GRIP_HALF, HAMMER_PIVOT, TRIGGER_PIVOT, norm2 };
