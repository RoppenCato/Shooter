// The level as it is seen: the land out to the mesas, the buildings and their trim, the things that stand about,
// the bushes and the dry grass, the doors that swing and the lamps. It is built once from what the level's door
// (src/sim/level.js) made, and it knows no level by name.

import { mine } from '../../assets/models/queen/queen.js';
import { coatOf } from '../../assets/models/land/coats.js';
import { buildCliffs } from '../../assets/models/land/cliffs.js';
import { carveMesas } from '../../assets/models/land/mesas.js';
import { faceDepths } from '../../assets/models/souls/depths.js';
import depthWall from '../../assets/models/souls/wall.webp?url';
import depthFloor from '../../assets/models/souls/floor.webp?url';
import depthRough from '../../assets/models/souls/rough.webp?url';
import depthMud from '../../assets/models/souls/mud.webp?url';
import depthMarks from '../../assets/models/souls/marks.webp?url';
import DEPTH_MARKS from '../../assets/models/souls/marks.json';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Batch, chill, makeSkyProbe, skyLit, stepLit, stepped, rgb } from './batch.js';
import { buildProp, clumpGeometry, rockGeometry, tuftGeometry, BUSH } from './props.js';
import { YARD } from '../../assets/models/yard/yard.js';
import { signTexture, grassTexture } from './paint.js';
import { blockedAt, raycast } from '../sim/collide.js';
import { makeRng, next, range, hash } from '../sim/rand.js';
import { PALETTE, SKIES } from '../data/skies.js';
import { digOut } from './diggings.js';
import { buildTrain, carCoat, drawTrim } from './train.js';
import { buildSouls } from './souls.js';
import { buildMountain, dress, landCoat, railing } from './mountain.js';
import { buildSnowStill, makeSnow } from './snow.js';
import { PLANS } from '../sim/level.js';

const DIRT = PALETTE.dirt.map((c) => rgb(c, 1.18));
const ROAD = PALETTE.road.map((c) => rgb(c, 1.15));
const GRASS = PALETTE.grass.map((c) => rgb(c, 1.18));

function sstep(a, b, x) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

function h2(a, b) {
  let h = (Math.imul(a, 374761393) ^ Math.imul(b, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Smooth noise in [0, 1) over the land. */
export function vnoise(x, z) {
  const xi = Math.floor(x);
  const zi = Math.floor(z);
  const fx = x - xi;
  const fz = z - zi;
  const u = fx * fx * (3 - 2 * fx);
  const v = fz * fz * (3 - 2 * fz);
  const a = h2(xi, zi);
  const b = h2(xi + 1, zi);
  const c = h2(xi, zi + 1);
  const d = h2(xi + 1, zi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

/** The land is flat where the game is played and rises into low hills round it, so the level's edge is a slope. */
export function groundHeight(bounds, x, z) {
  const dx = Math.max(bounds[0] - x, 0, x - bounds[2]);
  const dz = Math.max(bounds[1] - z, 0, z - bounds[3]);
  const d = Math.hypot(dx, dz);
  if (d <= 0.5) return 0;
  return sstep(0.5, 36, d) * (3.2 + 5 * vnoise(x * 0.028 + 3, z * 0.028 + 7) + 1.6 * vnoise(x * 0.11, z * 0.11)) + Math.max(0, d - 36) * 0.018;
}

import sidingFile from '../../assets/models/alpine/siding.webp?url';
import bedrockFile from '../../assets/models/land/bedrock.webp?url';
import windowFile from '../../assets/models/alpine/windows.webp?url';
const picture = (file, wrap) => {
  const t = new THREE.TextureLoader().load(file);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};
function makeMaterials(paint) {
  // A wall casts its shade with both its faces: with the inner one alone the sun came in as a bright line along the corners of a room.
  const lam = (map, extra = {}) => skyLit(new THREE.MeshLambertMaterial({ map, vertexColors: true, shadowSide: THREE.DoubleSide, ...extra }));
  return {
    ground: lam(paint.ground),
    planks: lam(paint.planks),
    floor: lam(paint.floor),
    darkWood: lam(paint.darkWood),
    post: lam(paint.darkWood),
    wood: lam(paint.darkWood),
    door: lam(paint.door),
    adobe: lam(paint.adobe),
    stone: lam(paint.stone),
    roof: lam(paint.roof),
    rock: lam(paint.rock),
    hay: lam(paint.hay),
    cloth: lam(paint.cloth, { side: THREE.DoubleSide }),
    iron: lam(paint.iron),
    bark: lam(paint.bark),
    plant: lam(paint.plain, { flatShading: true }),
    glass: lam(paint.plain),
    cream: lam(paint.plain, { color: PALETTE.cream }),
    water: lam(paint.plain, { color: '#27464f' }),
    // What shines of itself: a lamp's glass, a lit blind, a fire's mouth. No light falls on it; its colour is its tint.
    glow: new THREE.MeshBasicMaterial({ vertexColors: true }),
    // Virgil, AD's: lapped boards, pale, to be tinted (1.6 m a square), and the painted windows, lit and dark, all in one.
    siding: lam(picture(sidingFile, true)),
    bedrock: lam(picture(bedrockFile, true)), // rock that stands in beds (7 m a square)
    window: new THREE.MeshBasicMaterial({ map: picture(windowFile), vertexColors: true }),
  };
}

/** Lines one metre apart across the level, then wider and wider out to the horizon. */
function axis(lo, hi, far) {
  const out = [];
  for (let v = lo; v <= hi + 1e-6; v += 1) out.push(v);
  let step = 2;
  let a = lo;
  let b = hi;
  while (b - hi < far) {
    step = Math.min(170, step * 1.42);
    a -= step;
    b += step;
    out.unshift(a);
    out.push(b);
  }
  return out;
}

function segDist(x, z, r) {
  const ax = r.a[0];
  const az = r.a[1];
  const dx = r.b[0] - ax;
  const dz = r.b[1] - az;
  const l2 = dx * dx + dz * dz || 1;
  const t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / l2));
  return Math.hypot(x - ax - dx * t, z - az - dz * t);
}

function rectDist(x, z, r) {
  return Math.hypot(Math.max(r[0] - x, 0, x - r[2]), Math.max(r[1] - z, 0, z - r[3]));
}

/** What the level's flat data says about the ground, worked out once: where the roads run and the houses stand. */
function layout(level) {
  const [bx0, bz0, bx1, bz1] = level.bounds;
  const roads = level.view.roads.map((r) => {
    // A road that reaches the level's edge runs on out of sight.
    const a = [...r.from];
    const b = [...r.to];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const ux = (b[0] - a[0]) / len;
    const uz = (b[1] - a[1]) / len;
    const atEdge = (p) => p[0] <= bx0 + 1 || p[0] >= bx1 - 1 || p[1] <= bz0 + 1 || p[1] >= bz1 - 1;
    if (atEdge(a)) {
      a[0] -= ux * 260;
      a[1] -= uz * 260;
    }
    if (atEdge(b)) {
      b[0] += ux * 260;
      b[1] += uz * 260;
    }
    return { a, b, half: r.width / 2 };
  });
  const rects = level.view.buildings.map((b) => {
    const r = [b.at[0] - b.size[0] / 2, b.at[1] - b.size[1] / 2, b.at[0] + b.size[0] / 2, b.at[1] + b.size[1] / 2];
    if (b.porch?.rect) return [Math.min(r[0], b.porch.rect[0]), Math.min(r[1], b.porch.rect[1]), Math.max(r[2], b.porch.rect[2]), Math.max(r[3], b.porch.rect[3])];
    return r;
  });
  // The houses with rooms keep the bushes and the dust's tufts out as well.
  for (const h of level.view.houses ?? []) rects.push(h.rect);
  const inside = (x, z) => x > bx0 && x < bx1 && z > bz0 && z < bz1;
  const road = (x, z) => {
    let k = 0;
    const wob = (vnoise(x * 0.19 + 9, z * 0.19 + 3) - 0.5) * 2.4;
    for (const r of roads) k = Math.max(k, 1 - sstep(r.half - 1.3, r.half + 0.7, segDist(x, z, r) + wob));
    return k;
  };
  const house = (x, z) => {
    let near = 99;
    for (const r of rects) near = Math.min(near, rectDist(x, z, r));
    return near;
  };
  return { roads, rects, inside, road, house };
}

function buildGround(level, lay, mats, probe) {
  const [bx0, bz0, bx1, bz1] = level.bounds;
  const xs = axis(Math.floor(bx0) - 4, Math.ceil(bx1) + 4, 1500);
  const zs = axis(Math.floor(bz0) - 4, Math.ceil(bz1) + 4, 1500);
  const nx = xs.length;
  const nz = zs.length;
  const pos = new Float32Array(nx * nz * 3);
  const col = new Float32Array(nx * nz * 3);
  const uv = new Float32Array(nx * nz * 2);
  const sky = new Float32Array(nx * nz);
  let i = 0;
  for (let iz = 0; iz < nz; iz++) {
    for (let ix = 0; ix < nx; ix++, i++) {
      const x = xs[ix];
      const z = zs[iz];
      pos[i * 3] = x;
      pos[i * 3 + 1] = groundHeight(level.bounds, x, z);
      pos[i * 3 + 2] = z;
      uv[i * 2] = x / 3.2;
      uv[i * 2 + 1] = z / 3.2;
      const n1 = vnoise(x * 0.045 + 11, z * 0.045 + 5);
      const n2 = vnoise(x * 0.19 + 9, z * 0.19 + 3);
      const n3 = vnoise(x * 0.8, z * 0.8);
      const inside = lay.inside(x, z);
      const near = inside ? lay.house(x, z) : 99;
      const g = sstep(0.36, 0.6, n1 + (inside ? 0 : 0.24) - (near < 7 ? (7 - near) * 0.07 : 0));
      const k = lay.road(x, z) * 0.92;
      const shade = 0.9 + 0.2 * n3;
      const hi = sstep(0.62, 0.95, n3) * 0.5 * g;
      for (let c = 0; c < 3; c++) {
        const dirt = DIRT[1][c] + (DIRT[0][c] - DIRT[1][c]) * n2;
        let grass = GRASS[2][c] + (GRASS[0][c] - GRASS[2][c]) * n2;
        grass += (GRASS[3][c] - grass) * hi;
        let v = dirt + (grass - dirt) * g;
        const road = ROAD[1][c] + (ROAD[0][c] - ROAD[1][c]) * n3;
        v += (road - v) * k;
        col[i * 3 + c] = v * shade;
      }
      sky[i] = x > bx0 - 3 && x < bx1 + 3 && z > bz0 - 3 && z < bz1 + 3 ? probe(x, 0.08, z) : 1;
    }
  }
  // In squares of 32 steps, so what lies behind him is not drawn (Virgil, AD).
  const index = new Uint32Array((nx - 1) * (nz - 1) * 6);
  const parts = [];
  let t = 0;
  for (let jz = 0; jz < nz - 1; jz += 32) {
    for (let jx = 0; jx < nx - 1; jx += 32) {
      const from = t;
      const ball = new THREE.Box3();
      for (let iz = jz; iz < Math.min(jz + 32, nz - 1); iz++) {
        for (let ix = jx; ix < Math.min(jx + 32, nx - 1); ix++) {
          const a = iz * nx + ix;
          const c = a + nx;
          for (const k of [a, c, a + 1, a + 1, c, c + 1]) index[t++] = k;
          for (const k of [a, c + 1]) ball.expandByPoint(new THREE.Vector3(pos[k * 3], pos[k * 3 + 1], pos[k * 3 + 2]));
        }
      }
      // Flat ground far off does with every second step: all of it is level, so it looks the same.
      const [w, d] = [Math.min(32, nx - 1 - jx), Math.min(32, nz - 1 - jz)];
      const few = [];
      if (ball.max.y - ball.min.y < 0.001 && w % 2 === 0 && d % 2 === 0) {
        for (let iz = jz; iz < jz + d; iz += 2) {
          for (let ix = jx; ix < jx + w; ix += 2) {
            const [l, r, n, f] = [ix === jx, ix === jx + w - 2, iz === jz, iz === jz + d - 2];
            const at = ([x, z]) => (iz + z) * nx + ix + x;
            // Along its edges it keeps every step, or single dots open where it meets a square in full.
            const rim = [[0, 0], l && [0, 1], [0, 2], f && [1, 2], [2, 2], r && [2, 1], [2, 0], n && [1, 0]].filter(Boolean).map(at);
            if (rim.length === 4) few.push(rim[0], rim[1], rim[3], rim[3], rim[1], rim[2]);
            else rim.forEach((k, i) => few.push(at([1, 1]), k, rim[(i + 1) % rim.length]));
          }
        }
      }
      parts.push([from, t - from, ball.getBoundingSphere(new THREE.Sphere()), few]);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setAttribute('skyVis', new THREE.BufferAttribute(sky, 1));
  g.setIndex(new THREE.BufferAttribute(index, 1));
  g.computeVertexNormals();
  const whole = new THREE.Group();
  whole.name = 'ground';
  const sheet = (list, ball) => {
    const piece = new THREE.BufferGeometry();
    for (const [name, a] of Object.entries(g.attributes)) piece.setAttribute(name, a);
    piece.setIndex(new THREE.BufferAttribute(list, 1));
    piece.boundingSphere = ball;
    const mesh = new THREE.Mesh(piece, mats.ground);
    mesh.receiveShadow = true;
    mesh.name = 'ground';
    return mesh;
  };
  for (const [from, count, ball, few] of parts) {
    const near = sheet(index.slice(from, from + count), ball);
    if (!few.length) {
      whole.add(near);
      continue;
    }
    const both = new THREE.LOD();
    both.name = 'ground';
    both.position.copy(ball.center);
    for (const [mesh, at] of [[near, 0], [sheet(new Uint32Array(few), ball), ball.radius + 40]]) {
      mesh.position.copy(ball.center).negate();
      both.addLevel(mesh, at);
    }
    whole.add(both);
  }
  return whole;
}

/** What the bare boards and the bare dark wood look like, for a coat of paint over them (assets/models/land/coats.js). */
const BARE = { planks: PALETTE.planks[0], trim: PALETTE.cream };

/** The trim that makes a box a building: a floor, corner boards, frames round the doors and windows, a sign. */
function dressBuilding(batch, b, group, signs, painted, coat = null) {
  const [cx, cz] = b.at;
  const [w, d] = b.size;
  const x0 = cx - w / 2;
  const x1 = cx + w / 2;
  const z0 = cz - d / 2;
  const z1 = cz + d / 2;
  const top = b.floor + b.height;
  // A box lying against a wall: u along the wall from its middle, y0 to y1, from `a` to `e` metres out from the wall's face.
  const trim = coat ? { tint: coat.trim } : undefined;
  const onWall = (mat, side, u0, u1, y0, y1, a, e, o) => {
    if (trim && mat === 'darkWood') [mat, o] = ['cream', trim];
    if (side === 'n') batch.box(mat, cx + u0, y0, z0 - e, cx + u1, y1, z0 - a, o);
    else if (side === 's') batch.box(mat, cx + u0, y0, z1 + a, cx + u1, y1, z1 + e, o);
    else if (side === 'w') batch.box(mat, x0 - e, y0, cz + u0, x0 - a, y1, cz + u1, o);
    else batch.box(mat, x1 + a, y0, cz + u0, x1 + e, y1, cz + u1, o);
  };
  const len = (side) => (side === 'n' || side === 's' ? w : d);

  if (b.floor <= 0) batch.box('floor', x0 + 0.2, 0, z0 + 0.2, x1 - 0.2, 0.03, z1 - 0.2);

  if (b.wall === 'planks') {
    for (const [px, pz] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) batch.box(trim ? 'cream' : 'darkWood', px - 0.09, 0, pz - 0.09, px + 0.09, top + 0.02, pz + 0.09, trim);
  } else if (b.wall === 'adobe') {
    // The roof beams of an adobe house stick out through its front and back.
    for (const side of [b.front, b.front === 'n' ? 's' : b.front === 's' ? 'n' : b.front === 'w' ? 'e' : 'w']) {
      for (let u = -len(side) / 2 + 0.7; u < len(side) / 2 - 0.4; u += 1.25) onWall('darkWood', side, u - 0.08, u + 0.08, top - 0.62, top - 0.46, 0, 0.36);
    }
  }
  if (b.falseFront > 0) {
    const l = len(b.front) / 2;
    onWall(b.wall === 'stone' ? 'stone' : 'darkWood', b.front, -l - 0.08, l + 0.08, top + b.falseFront - 0.03, top + b.falseFront + 0.1, -0.3, 0.1);
  }

  for (const o of b.windows) {
    const u0 = o.offset - o.width / 2;
    const u1 = o.offset + o.width / 2;
    const yb = b.floor + o.sill;
    const yt = b.floor + o.top;
    onWall('darkWood', o.side, u0 - 0.09, u0, yb - 0.09, yt + 0.09, -0.25, 0.03);
    onWall('darkWood', o.side, u1, u1 + 0.09, yb - 0.09, yt + 0.09, -0.25, 0.03);
    onWall('darkWood', o.side, u0 - 0.13, u1 + 0.13, yb - 0.08, yb, -0.28, 0.08);
    onWall('darkWood', o.side, u0 - 0.09, u1 + 0.09, yt, yt + 0.09, -0.25, 0.03);
    onWall('darkWood', o.side, o.offset - 0.018, o.offset + 0.018, yb, yt, -0.13, -0.09);
    onWall('darkWood', o.side, u0, u1, (yb + yt) / 2 - 0.018, (yb + yt) / 2 + 0.018, -0.13, -0.09);
  }
  for (const o of b.doors) {
    const u0 = o.offset - o.width / 2;
    const u1 = o.offset + o.width / 2;
    const yt = b.floor + 2.15;
    onWall('darkWood', o.side, u0 - 0.1, u0, b.floor, yt + 0.1, -0.25, 0.03);
    onWall('darkWood', o.side, u1, u1 + 0.1, b.floor, yt + 0.1, -0.25, 0.03);
    onWall('darkWood', o.side, u0 - 0.1, u1 + 0.1, yt, yt + 0.1, -0.25, 0.03);
    if (b.floor > 0 && b.porch?.side !== o.side) onWall('floor', o.side, u0 - 0.2, u1 + 0.2, 0, b.floor * 0.5, 0, 0.45);
  }

  // A name Virgil, AD has painted a board for hangs with the other signs (view.js); any other is lettered here.
  if (b.sign && !painted(b.sign)) {
    const sw = Math.min(len(b.front) - 0.6, b.sign.length * 0.34 + 1.1);
    const big = b.falseFront >= 1;
    const sh = big ? Math.min(0.85, b.falseFront - 0.3) : 0.6;
    const y = big ? top + b.falseFront / 2 : top + b.falseFront - 0.42;
    const tex = signTexture(b.sign);
    signs.push(tex);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), stepLit(new THREE.MeshLambertMaterial({ map: tex })));
    const out = 0.035;
    if (b.front === 's') m.position.set(cx, y, z1 + out);
    else if (b.front === 'n') m.position.set(cx, y, z0 - out);
    else if (b.front === 'e') m.position.set(x1 + out, y, cz);
    else m.position.set(x0 - out, y, cz);
    m.rotation.y = b.front === 's' ? 0 : b.front === 'n' ? Math.PI : b.front === 'e' ? Math.PI / 2 : -Math.PI / 2;
    m.receiveShadow = true;
    m.name = `sign:${b.id}`;
    group.add(m);
  }
}

/** The doors that swing: one leaf, or two for a wide doorway. */
/**
 * A water wheel that turns (a level's "wheels": { at: [x, y, z], r, wide, axis: 'x' | 'z', turn }): two rims, their
 * arms, the floats between them and the axle, as one piece. A stand-in until Virgil, AD's. Returns what is turned.
 */
function buildWheels(level, group, paint) {
  const wood = skyLit(new THREE.MeshLambertMaterial({ map: paint.darkWood, color: new THREE.Color(0.86, 0.8, 0.72) }), { value: 0.75 });
  return (level.view.wheels ?? []).map((w) => {
    const R = w.r ?? 3;
    const wide = w.wide ?? 1.2;
    const parts = [];
    const put = (g, x, y, z, turnZ = 0) => {
      const m = new THREE.Matrix4().makeRotationZ(turnZ).setPosition(x, y, z);
      parts.push(g.applyMatrix4(m));
    };
    for (const s of [-1, 1]) {
      const z = (s * wide) / 2;
      put(new THREE.TorusGeometry(R - 0.1, 0.1, 6, 36), 0, 0, z);
      put(new THREE.TorusGeometry(R - 0.72, 0.07, 6, 30), 0, 0, z);
      for (let k = 0; k < 4; k++) put(new THREE.BoxGeometry(0.16, 2 * R - 0.24, 0.1), 0, 0, z, (k * Math.PI) / 4);
    }
    const n = Math.round(R * 6);
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2;
      put(new THREE.BoxGeometry(0.06, 0.66, wide), Math.cos(a) * (R - 0.4), Math.sin(a) * (R - 0.4), 0, a - Math.PI / 2 + 0.35);
    }
    const axle = new THREE.CylinderGeometry(0.17, 0.17, wide + 2.2, 10);
    axle.rotateX(Math.PI / 2);
    parts.push(axle);
    const hub = new THREE.CylinderGeometry(0.42, 0.42, wide + 0.3, 12);
    hub.rotateX(Math.PI / 2);
    parts.push(hub);
    const geo = mergeGeometries(parts.map((g) => (g.index ? g.toNonIndexed() : g)));
    for (const g of parts) g.dispose();
    const spin = new THREE.Mesh(geo, wood);
    spin.castShadow = true;
    spin.receiveShadow = true;
    const hold = new THREE.Group();
    hold.position.set(w.at[0], w.at[1], w.at[2]);
    if (w.axis === 'x') hold.rotation.y = Math.PI / 2;
    hold.add(spin);
    group.add(hold);
    return { spin, turn: w.turn ?? 0.4 };
  });
}

/** Rock that has come down over a way, broken timbers in it, and what is left at the sides when it is blown out. */
function fallen(d, group, paint) {
  const cover = { value: 0.12 };
  const stone = skyLit(new THREE.MeshLambertMaterial({ map: paint.rock, vertexColors: true, flatShading: true }), cover);
  const wood = skyLit(new THREE.MeshLambertMaterial({ map: paint.darkWood }), cover);
  const rng = makeRng(hash(`fall:${d.id}`));
  const [heap, rest] = [new THREE.Group(), new THREE.Group()];
  const put = (to, geometry, mat, x, y, z, turn = [0, 0, 0]) => {
    const m = new THREE.Mesh(geometry, mat);
    m.position.set(d.cx + (d.alongX ? x : z), d.y0 + y, d.cz + (d.alongX ? z : x));
    m.rotation.set(...turn);
    m.castShadow = true;
    m.receiveShadow = true;
    to.add(m);
  };
  if (d.fall === 'snow') {
    // A drift: soft mounds that run into one another, highest against the wall behind it, and what is left when it is gone.
    const white = skyLit(new THREE.MeshLambertMaterial({ color: '#e6ecf4' }), { value: 0.6 });
    const mound = (to, w, h, deep, x, z, n) => {
      const g = new THREE.SphereGeometry(1, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.56);
      const pos = g.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const [a, b, c] = [pos.getX(i), pos.getY(i), pos.getZ(i)];
        const k = 1 + 0.07 * Math.sin(a * 5 + n * 2.1) * Math.cos(c * 4 - n) + 0.04 * Math.sin(b * 9 + a * 7 + n);
        pos.setXYZ(i, a * w * k, b * h * k, c * deep * k);
      }
      g.computeVertexNormals();
      put(to, g, white, x, 0, z);
    };
    const w = d.width / 2;
    mound(heap, w * 0.98, d.height, 0.95, 0, -0.2, 1);
    mound(heap, w * 0.7, d.height * 0.7, 1.05, -w * 0.55, 0.15, 2);
    mound(heap, w * 0.75, d.height * 0.56, 1.15, w * 0.6, 0.2, 3);
    mound(heap, w * 0.6, d.height * 0.34, 1.0, -w * 0.1, 0.75, 4);
    mound(rest, w * 0.4, 0.22, 0.6, -w * 0.95, 0.1, 5);
    mound(rest, w * 0.35, 0.18, 0.7, w * 1.0, 0.3, 6);
    heap.name = `fall:${d.id}`; // his drift lies there (assets/models/ways)
    rest.name = `rest:${d.id}`;
    group.add(heap, rest);
    return heap;
  }
  const boulder = (w, h, deep, n) => {
    const g = rockGeometry(w, h, deep, 300 + n, 0.55, 0.12);
    const { position: pos, normal: nor } = g.attributes;
    const col = new Float32Array(pos.count * 3);
    const k = range(rng, 0.62, 1.12);
    for (let i = 0; i < pos.count; i++) {
      const [nx, ny, nz] = [Math.abs(nor.getX(i)), Math.abs(nor.getY(i)), Math.abs(nor.getZ(i))];
      const [x, y, z] = [pos.getX(i) + n * 0.37, pos.getY(i) + n * 0.61, pos.getZ(i)];
      const uv = nx >= ny && nx >= nz ? [z, y] : ny >= nz ? [x, z] : [x, y];
      g.attributes.uv.setXY(i, uv[0] / 3.4, uv[1] / 3.4);
      col.set([k * 0.92, k * 0.86, k * 0.82], i * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return g;
  };
  const w = d.width;
  let n = 0;
  // Great blocks behind, tumbled over one another, and smaller ones in front of them on both sides, fewer the higher up.
  for (let y = 0; y < d.height - 0.2; y += 0.62) for (let x = -w / 2 + 0.3; x < w / 2; x += 0.95) {
    const s = range(rng, 0.95, 1.4);
    put(heap, boulder(s, s * range(rng, 0.7, 0.95), s, n++), stone, x + range(rng, -0.2, 0.3), y + range(rng, -0.1, 0.2), range(rng, -0.2, 0.2), [range(rng, -0.5, 0.5), range(rng, 0, 3), range(rng, -0.4, 0.4)]);
  }
  for (let i = 0; i < 26; i++) {
    const side = i % 2 ? 1 : -1;
    const y = Math.max(0, range(rng, -0.8, d.height * 0.55));
    const s = range(rng, 0.3, 0.8) * (1 - (y / d.height) * 0.3);
    put(heap, boulder(s, s * 0.8, s * range(rng, 0.8, 1.2), n++), stone, range(rng, -w / 2 + 0.2, w / 2 - 0.2), y, side * (1.25 - (y / d.height) * 0.75) * range(rng, 0.75, 1.05), [range(rng, -0.6, 0.6), range(rng, 0, 3), range(rng, -0.6, 0.6)]);
  }
  for (let i = 0; i < 12; i++) {
    const s = range(rng, 0.2, 0.5);
    put(rest, boulder(s, s * 0.8, s, n++), stone, (i % 4 < 2 ? 1 : -1) * (w / 2 - s * 0.4), s * 0.2, (i % 2 ? 1 : -1) * range(rng, 0.1, 1.3), [0, range(rng, 0, 3), range(rng, -0.3, 0.3)]);
  }
  put(heap, new THREE.BoxGeometry(0.22, d.height * 1.02, 0.22), wood, -w * 0.18, d.height * 0.46, 0.92, [0.3, 0, 0.5]);
  put(heap, new THREE.BoxGeometry(0.2, d.height * 0.8, 0.2), wood, w * 0.24, d.height * 0.34, 1.0, [0.42, 0, -0.62]);
  put(heap, new THREE.BoxGeometry(0.2, d.height * 0.9, 0.2), wood, w * 0.22, d.height * 0.4, -0.95, [-0.3, 0, -0.62]);
  if (d.charge) {
    const paper = skyLit(new THREE.MeshLambertMaterial({ color: '#b8482c' }), cover);
    const planks = skyLit(new THREE.MeshLambertMaterial({ map: paint.planks }), cover);
    put(heap, new THREE.BoxGeometry(0.72, 0.3, 0.42), planks, 0, 0.15, d.charge);
    for (let i = 0; i < 8; i++) put(heap, new THREE.CylinderGeometry(0.035, 0.035, 0.26, 8), paper, -0.24 + (i % 4) * 0.16, 0.38, d.charge + (i < 4 ? -0.08 : 0.08), [range(rng, -0.1, 0.1), 0, range(rng, -0.14, 0.14)]);
  }
  heap.name = `fall:${d.id}`; // Virgil, AD's stones are laid in their place (assets/models/gulch)
  rest.name = `rest:${d.id}`;
  group.add(heap, rest);
  return heap;
}

/** An iron lever on a wall or a post (a pull with `look: 'lever'`, `face`: which way he stands who throws it): it comes down when thrown. */
function buildLevers(level, group) {
  const iron = skyLit(new THREE.MeshLambertMaterial({ color: '#3a3430' }), { value: 0.35 });
  const grip = skyLit(new THREE.MeshLambertMaterial({ color: '#a3402c' }), { value: 0.35 });
  return level.pulls.filter((q) => q.look === 'lever').map((q) => {
    const all = new THREE.Group();
    all.position.set(q.x, q.y, q.z);
    all.rotation.y = (q.face * Math.PI) / 180;
    const arm = new THREE.Group();
    const put = (to, geometry, mat, x, y, z) => {
      const m = new THREE.Mesh(geometry, mat);
      m.position.set(x, y, z);
      m.castShadow = true;
      to.add(m);
    };
    put(all, new THREE.BoxGeometry(0.3, 0.52, 0.05), iron, 0, -0.1, -0.02);
    for (const s of [-1, 1]) put(all, new THREE.BoxGeometry(0.05, 0.3, 0.12), iron, s * 0.08, -0.1, 0.05);
    put(arm, new THREE.BoxGeometry(0.055, 0.62, 0.05), iron, 0, 0.31, 0);
    put(arm, new THREE.CylinderGeometry(0.042, 0.042, 0.2, 10), grip, 0, 0.66, 0);
    arm.position.set(0, -0.1, 0.09);
    all.name = `lever:${q.id}`; // Virgil, AD's is hung on it (assets/models/ways)
    arm.name = `arm:${q.id}`;
    all.add(arm);
    group.add(all);
    return { id: q.id, arm, a: 0 };
  });
}

function buildDoors(level, group, paint) {
  // A door sits in a wall and mostly under a porch: it sees little sky.
  const cover = { value: 0.2 };
  const wood = skyLit(new THREE.MeshLambertMaterial({ map: paint.door }), cover);
  const iron = skyLit(new THREE.MeshLambertMaterial({ color: '#2c2824' }), cover);
  // A hidden door looks like what stands round it (a stand-in until Virgil, AD's): stone, a rack of bottles, a
  // shelf, a case of books. It is a little proud of its wall or a little behind it: that is how it is found.
  const hidden = {
    stone: skyLit(new THREE.MeshLambertMaterial({ map: paint.stone }), cover),
    wood: skyLit(new THREE.MeshLambertMaterial({ map: paint.darkWood }), cover),
    green: skyLit(new THREE.MeshLambertMaterial({ color: '#2f4a2c' }), cover),
    pale: skyLit(new THREE.MeshLambertMaterial({ color: '#c9b99a' }), cover),
    books: ['#3f5a44', '#6b4a30', '#a8793a', '#2f5559'].map((c) => skyLit(new THREE.MeshLambertMaterial({ color: c }), cover)),
  };
  const hiddenLeaf = (pivot, d, lw) => {
    const put = (mat, w, h, t, x, y, z = 0) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, t), mat);
      m.position.set(x, y, z);
      m.castShadow = true;
      m.receiveShadow = true;
      pivot.add(m);
    };
    const H = d.height;
    if (d.look === 'stone' || d.look === 'panel') return put(hidden.stone, lw - 0.02, H - 0.02, 0.34, lw / 2, H / 2);
    put(hidden.wood, lw - 0.02, H - 0.02, 0.1, lw / 2, H / 2);
    for (const s of [-1, 1]) {
      for (const x of [0.03, lw - 0.03]) put(hidden.wood, 0.05, H - 0.02, 0.2, x, H / 2, s * 0.14);
      for (let y = 0.1, row = 0; y < H - 0.2; y += 0.44, row++) {
        put(hidden.wood, lw - 0.06, 0.035, 0.2, lw / 2, y, s * 0.14);
        if (d.look === 'rack') for (let x = 0.14; x < lw - 0.1; x += 0.13) put(hidden.green, 0.075, 0.075, 0.2, x, y + 0.07 + (Math.round(x * 50) % 2) * 0.1, s * 0.14);
        else if (d.look === 'books') {
          let x = 0.07;
          for (let k = 0; x < lw - 0.12; k++) {
            const w = 0.045 + ((k * 7 + row * 3) % 4) * 0.012;
            put(hidden.books[(k + row) % 4], w - 0.006, 0.26 + ((k + row) % 3) * 0.035, 0.15, x + w / 2, y + 0.15 + ((k + row) % 3) * 0.017, s * 0.14);
            x += w;
          }
        } else for (let x = 0.2; x < lw - 0.15; x += 0.3) put(hidden.pale, 0.14, 0.2, 0.14, x, y + 0.12, s * 0.14);
      }
    }
  };
  return level.doors.map((d) => {
    // A door of a house whose picture is Virgil, AD's is drawn there.
    if (d.drawn) return { id: d.id, leaves: [], a: d.open ? 1 : 0 };
    if (d.look === 'lid') return { id: d.id, leaves: [], a: d.open ? 1 : 0 }; // the stone over a tomb: src/view/souls.js
    if (d.look === 'grate') {
      // Bars that come down out of the roof, and go up again: one piece, seen through.
      const lift = new THREE.Group();
      const put = (w, h, t, u, y) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(d.alongX ? w : t, h, d.alongX ? t : w), iron);
        m.position.set(d.alongX ? u : 0, y, d.alongX ? 0 : u);
        m.castShadow = true;
        lift.add(m);
      };
      const n = Math.round(d.width / 0.16);
      for (let k = 0; k <= n; k++) put(0.034, d.height + 0.1, 0.034, -d.width / 2 + (d.width * k) / n, d.height / 2 - 0.05);
      for (let y = 0.3; y < d.height; y += 0.52) put(d.width, 0.06, 0.05, 0, y);
      lift.position.set(d.cx, d.y0, d.cz);
      lift.name = `grate:${d.id}`;
      group.add(lift);
      return { id: d.id, leaves: [], lift, foot: d.y0, high: d.height - 0.12, a: d.open ? 1 : 0 };
    }
    if (d.fall) return { id: d.id, leaves: [], heap: fallen(d, group, paint), foot: d.y0, a: d.open ? 1 : 0 };
    if (d.flat) {
      // A hatch (a stand-in until his): a lid that lifts on one edge.
      const w = d.x1 - d.x0;
      const pivot = new THREE.Group();
      pivot.position.set(d.x0, d.y1 - 0.035, d.cz);
      const lidShape = new THREE.BoxGeometry(w - 0.03, 0.06, d.z1 - d.z0 - 0.03);
      lidShape.translate(w / 2, 0, 0);
      const lid = new THREE.Mesh(lidShape, wood);
      lid.castShadow = true;
      lid.receiveShadow = true;
      pivot.add(lid);
      const ring = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.14), iron);
      ring.position.set(w - 0.2, 0.045, 0);
      pivot.add(ring);
      group.add(pivot);
      return { id: d.id, leaves: [{ pivot, base: 0, sign: 1, flat: true }], a: d.open ? 1 : 0 };
    }
    const double = d.width >= 1.7;
    const lw = double ? d.width / 2 : d.width;
    const swing = d.side === 's' || d.side === 'w' ? 1 : -1;
    const leaves = [];
    for (let k = 0; k < (double ? 2 : 1); k++) {
      const pivot = new THREE.Group();
      const far = k === 1;
      if (d.alongX) pivot.position.set(far ? d.x1 : d.x0, d.y0, d.cz);
      else pivot.position.set(d.cx, d.y0, far ? d.z1 : d.z0);
      const base = d.alongX ? (far ? Math.PI : 0) : far ? Math.PI / 2 : -Math.PI / 2;
      if (d.kind === 'bars' || d.look === 'iron') {
        // A cell's door (a stand-in until his): upright bars and three straps, seen and shot through.
        for (let u = 0.07; u < lw - 0.04; u += 0.14) {
          const bar = new THREE.Mesh(new THREE.BoxGeometry(0.03, d.height - 0.08, 0.03), iron);
          bar.position.set(u, d.height / 2, 0);
          pivot.add(bar);
        }
        for (const v of [0.1, d.height / 2, d.height - 0.1]) {
          const strap = new THREE.Mesh(new THREE.BoxGeometry(lw - 0.03, 0.05, 0.045), iron);
          strap.position.set(lw / 2, v, 0);
          pivot.add(strap);
        }
      } else if (d.secret) {
        hiddenLeaf(pivot, d, lw);
      } else {
        const g = new THREE.BoxGeometry(lw - 0.03, d.height - 0.04, 0.05);
        g.translate(lw / 2, d.height / 2, 0);
        const leaf = new THREE.Mesh(g, wood);
        leaf.castShadow = true;
        leaf.receiveShadow = true;
        pivot.add(leaf);
      }
      if (!d.secret) {
        const handle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 0.12), iron);
        handle.position.set(lw - 0.13, 1.02, 0);
        pivot.add(handle);
      }
      if (d.locked) {
        const band = new THREE.Mesh(new THREE.BoxGeometry(lw - 0.03, 0.1, 0.08), iron);
        band.position.set(lw / 2, 1.2, 0);
        pivot.add(band);
        const lock = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, 0.12), iron);
        lock.position.set(lw - 0.1, 1.2, 0);
        pivot.add(lock);
      }
      pivot.rotation.y = base;
      pivot.name = `door:${d.id}`; // a gate's leaves can be hung on it (assets/models/wells)
      group.add(pivot);
      leaves.push({ pivot, base, sign: far ? -swing : swing });
    }
    return { id: d.id, leaves, heavy: d.kind === 'gate' && d.width > 3, a: d.open ? 1 : 0 };
  });
}

function windy(material, time, strength) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = time;
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;').replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
      #ifdef USE_INSTANCING
        float ph = instanceMatrix[3].x * 0.37 + instanceMatrix[3].z * 0.29;
        float sway = (sin(uTime * 1.6 + ph) + 0.5 * sin(uTime * 3.7 + ph * 1.7)) * ${strength.toFixed(3)} * transformed.y;
        transformed.x += sway;
        transformed.z += sway * 0.6;
      #endif`,
    );
    stepped(shader);
  };
  material.customProgramCacheKey = () => `wind${strength}-steps`;
  return material;
}

/** The kinds of the level's own things that are plants. */
const GROWN = new Set(['tree', 'cactus', 'pricklypear', 'rock']);

/** The sage, the chamisa and the dry grass, thick on the plain and thin in the town. */
function buildScatter(level, lay, group, time, quality, land, sky, site = null) {
  const [bx0, bz0, bx1, bz1] = level.bounds;
  const world = level.world;
  const rng = makeRng(hash(`scatter:${level.id}`));
  const margin = 85;
  const q = quality.scatter;
  const m = new THREE.Matrix4();
  const quat = new THREE.Quaternion();
  const pos = new THREE.Vector3();
  const scl = new THREE.Vector3();
  const colour = new THREE.Color();
  const yAxis = new THREE.Vector3(0, 1, 0);
  const want = level.view.scatter ?? {};

  const places = (count, outside, clear) => {
    const out = [];
    let tries = (count + outside) * 8;
    let inLeft = count;
    let outLeft = Math.round(outside * (want.out ?? 1));
    while ((inLeft > 0 || outLeft > 0) && tries-- > 0) {
      const x = range(rng, bx0 - margin, bx1 + margin);
      const z = range(rng, bz0 - margin, bz1 + margin);
      const inside = lay.inside(x, z);
      if (site) {
        // Land that climbs says itself where a bush may stand, and how high the ground is there.
        const y = site.grow(x, z);
        if (y === null || (inside ? inLeft <= 0 : outLeft <= 0) || (inside && blockedAt(world, x, y + 0.05, z, 0.35, 0.6))) continue;
        if (inside) inLeft -= 1;
        else outLeft -= 1;
        out.push([x, y, z]);
        continue;
      }
      if (inside) {
        if (inLeft <= 0 || lay.road(x, z) > 0.25 || lay.house(x, z) < clear || blockedAt(world, x, 0, z, 0.35, 0.6)) continue;
        inLeft -= 1;
      } else {
        if (outLeft <= 0 || lay.road(x, z) > 0.4) continue;
        outLeft -= 1;
      }
      out.push([x, groundHeight(level.bounds, x, z), z]);
    }
    return out;
  };

  // Virgil, AD's plants, when they are there; what follows is the plain stand-in.
  if (land) {
    const plants = land.build(level, { places, quality, sky });
    group.add(plants.group);
    return plants;
  }

  const add = (geometry, material, spots, size, tint, cast) => {
    if (!spots.length) return;
    const mesh = new THREE.InstancedMesh(geometry, material, spots.length);
    spots.forEach((s, i) => {
      const k = range(rng, size[0], size[1]);
      quat.setFromAxisAngle(yAxis, next(rng) * Math.PI * 2);
      m.compose(pos.set(s[0], s[1] - 0.03, s[2]), quat, scl.set(k * range(rng, 0.85, 1.2), k, k * range(rng, 0.85, 1.2)));
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, tint(colour));
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    group.add(mesh);
  };

  const bushMat = () => windy(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), time, 0.02);
  const sage = Math.round((want.sage ?? 0) * q);
  if (sage) {
    add(clumpGeometry(11, BUSH.sage), bushMat(), places(sage, sage * 3, 1.2), [0.8, 1.7], (c) => c.setScalar(range(rng, 0.8, 1.2)), quality.bushShadows);
  }
  const chamisa = Math.round((want.chamisa ?? 0) * q);
  if (chamisa) {
    add(clumpGeometry(23, BUSH.chamisa), bushMat(), places(chamisa, chamisa * 3, 1.5), [0.8, 1.6], (c) => c.setRGB(range(rng, 0.9, 1.2), range(rng, 0.85, 1.1), range(rng, 0.7, 1.0)), quality.bushShadows);
  }
  const grass = Math.round((want.grass ?? 0) * q);
  if (grass) {
    const mat = windy(new THREE.MeshLambertMaterial({ map: grassTexture(), alphaTest: 0.35, side: THREE.DoubleSide, vertexColors: true }), time, 0.11);
    add(tuftGeometry(), mat, places(grass, grass * 9, 0.6), [0.7, 1.7], (c) => {
      const g = GRASS[Math.floor(next(rng) * GRASS.length)];
      const k = range(rng, 0.8, 1.15);
      return c.setRGB(g[0] * k, g[1] * k, g[2] * k);
    }, false);
  }
}

/**
 * The mesas on the horizon: flat-topped rock standing out of the haze, in a ring round the level. With `place`
 * (a train's land, src/view/train.js) each is set down where place(i, count, rng) says: [x, z, how far off].
 */
function buildMesas(level, place = null) {
  const rng = makeRng(hash(`mesas:${level.id}`));
  const [bx0, bz0, bx1, bz1] = level.bounds;
  const mx = (bx0 + bx1) / 2;
  const mz = (bz0 + bz1) / 2;
  const pos = [];
  const col = [];
  const talus = rgb('#b98a6a');
  const face = rgb('#985b4b');
  const cap = rgb('#a8705a');
  const band = rgb('#d9b08a');
  const dark = rgb('#7c4638');
  const count = 15;
  for (let i = 0; i < count; i++) {
    const ang = (i / count) * Math.PI * 2 + range(rng, -0.15, 0.15);
    let dist = range(rng, 300, 900);
    let cx = mx + Math.cos(ang) * dist;
    let cz = mz + Math.sin(ang) * dist;
    if (place) [cx, cz, dist] = place(i, count, rng);
    const rad = range(rng, 60, 200) * (dist / 600);
    const high = range(rng, 45, 120) * (dist / 600);
    const y0 = place ? -8 : groundHeight(level.bounds, cx, cz) - 12;
    const n = 10;
    const stretch = range(rng, 0.6, 1.5);
    // The slope of fallen rock, then the wall in its bands of red and pale stone.
    const rings = [
      { k: 1.7, y: y0, c: talus },
      { k: 1.08, y: y0 + high * 0.4, c: talus },
      { k: 1.0, y: y0 + high * 0.42, c: face },
      { k: 0.98, y: y0 + high * 0.6, c: face },
      { k: 0.975, y: y0 + high * 0.62, c: band },
      { k: 0.965, y: y0 + high * 0.7, c: band },
      { k: 0.96, y: y0 + high * 0.72, c: dark },
      { k: 0.94, y: y0 + high * 0.9, c: face },
      { k: 0.935, y: y0 + high * 0.92, c: band },
      { k: 0.92, y: y0 + high, c: band },
    ];
    const wob = Array.from({ length: n }, () => range(rng, 0.72, 1.18));
    const at = (r, j) => {
      const a = (j / n) * Math.PI * 2;
      return [cx + Math.cos(a) * rad * r.k * wob[j % n] * stretch, r.y, cz + Math.sin(a) * rad * r.k * wob[j % n]];
    };
    for (let r = 0; r < rings.length - 1; r++) {
      for (let j = 0; j < n; j++) {
        const a = at(rings[r], j);
        const b = at(rings[r], j + 1);
        const c = at(rings[r + 1], j);
        const d = at(rings[r + 1], j + 1);
        pos.push(...a, ...c, ...b, ...b, ...c, ...d);
        const lo = rings[r].c;
        const hi = rings[r + 1].c;
        col.push(...lo, ...hi, ...lo, ...lo, ...hi, ...hi);
      }
    }
    const last = rings[rings.length - 1];
    for (let j = 0; j < n; j++) {
      pos.push(cx, last.y, cz, ...at(last, j + 1), ...at(last, j));
      col.push(...cap, ...cap, ...cap);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  const mesh = new THREE.Mesh(g, stepLit(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide })));
  mesh.name = 'mesas';
  return carveMesas(mesh, SKIES[level.sky]); // their shape and paint are Virgil, AD's
}

/** A house's own metres to the world's, as src/sim/level.js turns it. */
function turned(h) {
  const a = ((h.deg ?? 0) * Math.PI) / 180;
  const [c, s] = [Math.round(Math.cos(a)), Math.round(Math.sin(a))];
  return (x, z) => [h.at[0] + x * c + z * s, h.at[1] - x * s + z * c];
}

/** Builds the whole picture of a level. `dark`: the lamps out of doors are lit. */
export function buildWorld(level, paint, quality, dark, painted = () => false, land = null, own = null) {
  const group = new THREE.Group();
  group.name = `level:${level.id}`;
  const time = { value: 0 };
  const mats = makeMaterials(paint);
  if (level.snow) chill(mats.rock);
  const probe = makeSkyProbe(level.world);
  const batch = new Batch(probe);
  const lay = layout(level);
  const signs = [];

  // A train's level has no ground of its own: the land runs past it, with the track (src/view/train.js).
  const train = level.train ? buildTrain(level, (place) => buildMesas(level, place)) : null;
  // Land that climbs (src/data/land.js) has its own picture too: the mountain, the canyon, the far rims.
  const souls = level.land?.built ? buildSouls(level, mats, batch, probe, drawTrim, BARE, dress, own, !!quality.lean) : null; // rooms of cut stone under a graveyard
  const mountain = souls ?? (!train && level.land ? buildMountain(level, mats, batch, probe, drawTrim, BARE, lay, time) : null);
  group.add(train ? train.group : mountain ? mountain.group : buildGround(level, lay, mats, probe));

  // The boxes the level's door made: walls, floors, roofs, posts, stairs.
  for (const b of level.world.boxes) {
    if (!b.draw || b.tide) continue; // (what is there only for a while: src/view/flood.js)
    if (level.queen && mine(b)) continue; // Virgil, AD's bridge
    if (souls?.mine(b)) continue; // and his fence, his bank and his gate
    const y1 = souls ? souls.top(b) : b.y1; // a tower of stone goes no higher than his wooden one hides it
    if (y1 <= b.y0) continue;
    const k = b.even ? 1 : 0.9 + 0.2 * h2(b.i * 7, 13); // a plan that is "even" has every board alike
    const coats = b.building ? (train ? carCoat(level, b.building, BARE) : mountain ? landCoat(level, b.building, BARE) : coatOf(level.id, b.building, BARE)) : null;
    const coat = coats && (b.mat === 'planks' ? coats.wall : b.mat === 'post' ? coats.trim : null);
    const clad = level.snow && coat && b.mat === 'planks'; // painted siding
    const scale = clad || b.mat === 'roof' ? 1.6 : b.mat === 'adobe' ? 3 : 2;
    const tint = b.tint ? b.tint.map((v) => v * k) : coat ? coat.map((v) => v * k) : [k, k, k];
    batch.box(clad ? 'siding' : coat && b.mat === 'post' ? 'cream' : mats[b.mat] ? b.mat : 'planks', b.x0, b.y0, b.z0, b.x1, y1, b.z1, { tint, scale });
  }
  // On level ground nobody else draws what a plan has for the eye alone (the land and the trains do it themselves).
  if (!train && !mountain) {
    for (const h of level.view.houses ?? []) {
      const plan = PLANS[h.plan];
      if (plan?.dug && !plan.drawn) digOut(batch, plan.dug, turned(h), h.y ?? 0, plan.dug.tint);
      if (plan && !plan.drawn && plan.trim) drawTrim(batch, plan, h.at[0], h.at[1], coatOf(level.id, h.id, BARE), h.y ?? 0, (h.deg ?? 0) / 90);
      if (plan?.rough) for (const b of level.world.boxes) if (b.rail && b.building === h.id) railing(batch, b, 1, false); // a piece by the way
    }
  }
  for (const b of level.view.buildings) dressBuilding(batch, b, group, signs, painted, coatOf(level.id, b.id, BARE));
  buildCliffs(batch, level); // Virgil, AD's walls of rock, one for every `cliff` among the props
  const loose = { sage: [], chamisa: [], grass: [] };
  for (const p of level.view.props) if (!YARD.has(p.kind) && !(land && GROWN.has(p.kind)) && p.kind !== 'cliff' && !buildProp(batch, p) && loose[p.kind]) loose[p.kind].push(p);

  // The lamps and fires: a fitting for each, and the list the lights are dealt from.
  const lit = new THREE.MeshBasicMaterial({ color: souls ? new THREE.Color(2.7, 2.5, 1.15) : new THREE.Color(3.2, 2.0, 0.85) }); // in the green fog a lamp is pale and a little green
  const unlit = stepLit(new THREE.MeshLambertMaterial({ color: '#57503c' }));
  const lamps = level.view.lights.map((l, i) => {
    // Under the rock it is always dark: a lamp in a cave burns by day too (Virgil, AD).
    const on = l.kind === 'fire' || dark || !!l.inside || (!!level.snow && probe(l.x, l.y, l.z) < 0.1);
    let glass = null;
    if (l.kind === 'lamp' && !l.drawn && !l.own) {
      glass = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.22, 0.13), on ? lit : unlit);
      glass.position.set(l.x, l.y, l.z);
      group.add(glass);
      if (l.inside) {
        batch.box('iron', l.x - 0.012, l.y + 0.11, l.z - 0.012, l.x + 0.012, l.y + 0.62, l.z + 0.012, { sky: 0.4 });
        batch.box('iron', l.x - 0.09, l.y + 0.11, l.z - 0.09, l.x + 0.09, l.y + 0.14, l.z + 0.09, { sky: 0.4 });
        batch.box('iron', l.x - 0.08, l.y - 0.14, l.z - 0.08, l.x + 0.08, l.y - 0.11, l.z + 0.08, { sky: 0.4 });
      }
    }
    // A plan's own lamp is on a wall or close under a ceiling, and a real light that close burns a white spot
    // into the boards: its light stands off from whatever is within reach, and its glow is small.
    const at = [l.x, l.y, l.z];
    if (l.own) {
      for (const [dx, dy, dz] of [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0]]) {
        const hit = raycast(level.world, l.x, l.y, l.z, dx, dy, dz, 0.9);
        if (!hit) continue;
        at[0] -= dx * (0.9 - hit.t);
        at[1] -= dy * (0.9 - hit.t);
        at[2] -= dz * (0.9 - hit.t);
      }
    }
    // A fire out in the morning sun is pale: at its night's strength it made the white snow beside it glare.
    const pale = l.kind === 'fire' && !!level.snow && !dark && !l.inside && probe(l.x, l.y + 0.5, l.z) > 0.4;
    return { x: l.x, y: l.y, z: l.z, at, small: !!l.own, kind: l.kind, on, pale, phase: i * 1.7, house: l.drawn ? l.inside : null, glass, bare: !l.drawn, out: false };
  });

  // A ladder nobody has drawn yet (a stand-in until Virgil, AD's): two rails and its rungs.
  for (const l of level.ladders ?? []) {
    if (l.drawn) continue;
    const half = l.w / 2;
    const wood = mats.post ? 'post' : 'planks';
    for (const s of [-1, 1]) {
      const rx = l.x - l.nz * half * s;
      const rz = l.z + l.nx * half * s;
      batch.box(wood, rx - 0.03, l.y0, rz - 0.03, rx + 0.03, l.y1, rz + 0.03, {});
    }
    for (let y = l.y0 + 0.3; y < l.y1 - 0.05; y += 0.3) {
      if (l.nx) batch.box(wood, l.x - 0.02, y - 0.02, l.z - half, l.x + 0.02, y + 0.02, l.z + half, {});
      else batch.box(wood, l.x - half, y - 0.02, l.z - 0.02, l.x + half, y + 0.02, l.z + 0.02, {});
    }
  }
  if (level.snow) buildSnowStill(level, batch);
  if (souls) {
    // Virgil, AD's stone for the two dungeons, and what is on it: every face of a room under the crypts changes its material here.
    faceDepths(batch, mats, level.land, { files: { wall: depthWall, floor: depthFloor, rough: depthRough, mud: depthMud, marks: depthMarks }, data: DEPTH_MARKS, dress: skyLit, lamps });
    souls.finish(batch.build(mats), lamps);
  }
  else for (const mesh of batch.build(mats)) group.add(mesh);
  const snow = level.snow ? makeSnow(level, mats, probe) : null;
  if (snow) group.add(snow.group);
  if (snow) lamps.push(...snow.lamps);
  const doors = buildDoors(level, group, paint);
  const levers = buildLevers(level, group);
  const wheels = level.lake ? [] : buildWheels(level, group, paint); // Virgil, AD's own wheel turns there
  const plants = train ? null : buildScatter(level, lay, group, time, quality, land, probe, mountain?.site ?? null);
  if (!train && !mountain) group.add(buildMesas(level));

  return {
    group,
    plants,
    /** A town in the snow: the cloud, the carts, the flakes (src/view/snow.js), or null. */
    snow,
    lamps,
    time,
    mats,
    /** A train's speed, where its smoke comes from and how low its land lies (src/view/train.js), or null. */
    train: train?.info ?? null,
    /** How high the ground stands at a place, as it is drawn. */
    ground: mountain ? mountain.shape.height : (x, z) => groundHeight(level.bounds, x, z),
    souls,
    /** A lamp goes out (shot), or burns again at a new start: its glass is gone, or there. */
    lampOut(lamp, out) {
      lamp.out = out;
      if (lamp.glass) lamp.glass.visible = !out;
    },
    /** Swings the doors towards what the game says, lets the wind blow, and runs a train's land past. */
    update(g, dt, t, alpha = 1) {
      time.value = t;
      train?.update(g, t, alpha);
      for (const w of wheels) w.spin.rotation.z = t * w.turn;
      for (const l of levers) {
        l.a += ((g?.pulls.find((q) => q.id === l.id)?.done ? 1 : 0) - l.a) * Math.min(1, dt * 9);
        l.arm.rotation.x = 0.35 + l.a * 1.9;
      }
      for (let i = 0; i < doors.length; i++) {
        const d = doors[i];
        const target = g && g.doors[i].open && g.t >= (g.doors[i].from ?? 0) ? 1 : 0;
        if (d.heap) {
          d.heap.visible = !target;
          // Dug into, a drift sinks (src/sim/snow.js).
          const low = g?.doors[i].dug ? Math.max(0.12, (g.doors[i].y1 - g.doors[i].y0) / g.doors[i].height) : 1;
          d.sunk = (d.sunk ?? 1) + (low - (d.sunk ?? 1)) * Math.min(1, dt * 12);
          d.heap.scale.y = d.sunk;
          d.heap.position.y = d.foot * (1 - d.sunk);
        }
        // A gate's two heavy leaves take 1.8 s to open and 1 s to shut, as they are heard (Hank, SD's gate_open, gate_close).
        if (d.lift) {
          d.a += target > d.a ? Math.min(dt / 1.6, target - d.a) : Math.max(-dt / 0.28, target - d.a); // it is wound up, and it drops
          d.lift.position.y = d.foot + d.a * d.high;
          continue;
        }
        if (d.heavy) d.a += Math.max(-dt, Math.min(dt / 1.8, target - d.a));
        else d.a += (target - d.a) * Math.min(1, dt * 7);
        for (const leaf of d.leaves) {
          if (leaf.flat) leaf.pivot.rotation.z = d.a * 1.75;
          else leaf.pivot.rotation.y = leaf.base + leaf.sign * d.a * 1.75;
        }
      }
    },
    dispose() {
      plants?.dispose();
      mountain?.dispose();
      snow?.dispose();
      group.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
      });
      for (const t of signs) t.dispose();
      for (const m of Object.values(mats)) m.dispose();
    },
  };
}
