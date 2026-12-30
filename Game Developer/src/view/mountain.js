// The picture of land that is not flat (src/data/land.js): the path that climbs, the mesa, the rock in its bands,
// the canyon round it all and the far rims, and what a house on such land needs drawn that its plain boxes do
// not say (its trim, its rails, its bars, the bridge's timbers, the props in the tunnels). Robin, 2026-12-26:
// "a massive hotel in the mountains... The hotel should overlook great canyons around." Every shape and colour
// here is Wade, GD's stand-in until Virgil, AD's; it knows no level by name.
//
// How the land is made: a net of lines over the level, close together where it is played and wider and wider out
// to the horizon. Each square of the net is one kind of land: walked ground (level, or a slope where the rules
// have a flight of low steps), rock that stands up, or the open: the canyon and the far country. Where two
// squares do not meet in height a wall of rock is hung between them. The rock's bands are painted by height in
// the material itself, so a far wall has them as well as a near one.

import * as THREE from 'three';
import { RISE } from '../data/land.js';
import { GRAND } from '../data/grand.js';
import { LAKE } from '../data/lake.js';
import { CLIFF } from '../data/cliff.js';
import { SKIES } from '../data/skies.js';
import { mine } from '../../assets/models/queen/queen.js';
import { buildWalls, fallen, FAR, pieces } from '../../assets/models/land/walls.js';
import { chill, skyLit, rgb } from './batch.js';
import { buildCaves } from './caves.js';
import { SOULS } from '../data/souls.js';
import { LOWWATER } from '../data/lowwater.js';
import { CAMPS } from '../data/camps.js';
import { PALETTE } from '../data/skies.js';
import { makeRng, range, next, hash } from '../sim/rand.js';

const DIRT = PALETTE.dirt.map((c) => rgb(c, 1.18));
const ROAD = PALETTE.road.map((c) => rgb(c, 1.15));
const GRASS = PALETTE.grass.map((c) => rgb(c, 1.18));
const MEADOW = PALETTE.leaves.map((c) => rgb(c, 1.3)); // by water the grass is green (a stand-in of Wade, GD's)
const MUD = [0.13, 0.2, 0.21]; // the lake's bed
/** The plans this picture knows how to dress: the mountain hotel's and the lake village's. */
const OWN = { ...GRAND, ...LAKE, ...CLIFF, ...SOULS, ...LOWWATER, ...CAMPS };

const sstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
function h2(a, b) {
  let h = (Math.imul(a, 374761393) ^ Math.imul(b, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
/** Smooth noise in [0, 1). */
function vnoise(x, z) {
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
/** A slope in benches: flat, then a wall, three times over. 0 stays 0 and 1 stays 1. */
const bench = (t) => {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const k = t * 3;
  const i = Math.floor(k);
  return (i + sstep(0.5, 1, k - i)) / 3;
};

const NEAR = 1.5; // the net's squares where the level is played, in metres
const ROW = 3; // a wall of rock has a row of corners every so many metres up
const UV = 5; // metres a square of the rock's paint covers

/** The shape of a level's land for the eye: how high it stands anywhere, and what kind of land a place is. */
export function landShape(level) {
  const land = level.land;
  const [bx0, bz0, bx1, bz1] = level.bounds;
  const FAR = 6000;
  // What reaches the level's edge runs on beyond it: the mountain, the road he came by.
  const on = (r) => [r[0] <= bx0 + 0.01 ? -FAR : r[0], r[1] <= bz0 + 0.01 ? -FAR : r[1], r[2] >= bx1 - 0.01 ? FAR : r[2], r[3] >= bz1 - 0.01 ? FAR : r[3]];
  const flats = (land.flats ?? []).map((f) => ({ ...f, rect: on(f.rect) }));
  const ramps = land.ramps ?? [];
  const rocks = (land.rock ?? []).map((k) => ({ ...k, rect: on(k.rect) }));
  const holes = [...(land.holes ?? []), ...(land.cuts ?? [])]; // `cuts`: where nothing is drawn (a tunnel comes out there)
  const deep = land.deep ?? -60;
  // A lake (the level's "water"): the open is its bed, and far off its other shore. `shore`: how far off, about.
  const lake = level.water ? { y: level.water.y, shore: land.shore ?? 170 } : null;
  const inR = (r, x, z) => x >= r[0] && x <= r[2] && z >= r[1] && z <= r[3];
  const off = (r, x, z) => Math.hypot(Math.max(r[0] - x, 0, x - r[2]), Math.max(r[1] - z, 0, z - r[3]));
  const solid = [...flats.map((f) => f.rect), ...ramps.map((r) => r.rect), ...rocks.map((k) => k.rect)];
  const toLand = (x, z) => {
    let d = Infinity;
    for (const r of solid) d = Math.min(d, off(r, x, z));
    return d;
  };
  const beyond = (x, z) => Math.hypot(Math.max(bx0 - x, 0, x - bx1), Math.max(bz0 - z, 0, z - bz1));

  // Where the rock must fall away at once: under a bridge, where a rail is gone, at a window in the cliff.
  const sheer = (land.sheer ?? []).map((s) => ({ rect: s.rect, margin: s.margin ?? 0 }));
  /** The nearest land to a place in the open: how far off, and how high it stands there (blended where two are near). */
  const edge = (x, z) => {
    let sw = 0;
    let sy = 0;
    let d = Infinity;
    const take = (r, y) => {
      const dd = off(r, x, z);
      const w = 1 / (dd + 0.6) ** 4;
      sw += w;
      sy += w * y;
      if (dd < d) d = dd;
    };
    const cx = (r) => Math.min(r[2], Math.max(r[0], x));
    const cz = (r) => Math.min(r[3], Math.max(r[1], z));
    for (const f of flats) take(f.rect, f.y);
    for (const r of ramps) take(r.rect, slope(r, cx(r.rect), cz(r.rect)));
    for (const k of rocks) {
      // A rock's rect runs under the ground cut into it: where its nearest place is walked ground, that is the land there.
      const px = cx(k.rect);
      const pz = cz(k.rect);
      if (flats.some((f) => inR(f.rect, px, pz)) || ramps.some((r) => inR(r.rect, px, pz))) continue;
      take(k.rect, rockTop(k, px, pz));
    }
    return { d, y: sy / sw };
  };
  /**
   * A lake's open: its bed, level as the rules have it (the banks stand straight, so a swimmer is stopped where
   * he sees the bank), and beyond the level the far shore: low wooded hills, and mountains behind them.
   */
  const lakeInfo = (x, z) => {
    const b = beyond(x, z);
    if (b <= 0) {
      // A bank of earth runs out from every shore: a lip of turf at the land's own height, under the water within
      // a stride, then a shelf that goes down to the bed, wide in one place and narrow in the next. So the
      // water's edge is no ruled line. (The rules' bank stands straight where the walked ground ends.)
      const e = edge(x, z);
      const wide = 1.8 + 3.6 * vnoise(x * 0.11 + 31, z * 0.11 + 7) + 5 * sstep(0.5, 0.78, vnoise(x * 0.03 + 3, z * 0.03 + 41));
      const lip = e.y - 0.06;
      const shelf = Math.min(lip, lake.y - 0.28 - 0.4 * vnoise(x * 0.23 + 5, z * 0.23 + 19));
      const y1 = lip + (shelf - lip) * sstep(0, 0.9, e.d);
      return { y: y1 * (1 - sstep(0.9, 0.9 + wide, e.d)), d: e.d, top: false };
    }
    const n1 = vnoise(x * 0.0045 + 5.3, z * 0.0045 + 9.1);
    const n2 = vnoise(x * 0.017 + 1.7, z * 0.017 + 4.2);
    const rim = lake.shore + 110 * n1 + 30 * (vnoise(x * 0.021 + 13.7, z * 0.021 + 2.9) - 0.5);
    const t = sstep(rim - 30, rim + 90, b);
    const hills = lake.y + 3 + 46 * n2 * sstep(rim, rim + 260, b) + 26 * vnoise(x * 0.0019 + 3.1, z * 0.0019 + 8.4);
    const peaks = 250 * sstep(0.45, 0.8, vnoise(x * 0.0016 + 71.3, z * 0.0016 + 30.9)) * sstep(rim + 250, rim + 800, b);
    const y = (hills + peaks) * t;
    return { y, d: toLand(x, z), top: y > lake.y + 0.4, peak: peaks * t > 30 };
  };
  /** The canyon and the far country: wherever nothing of the level stands. { y, d: how far from the land, top } */
  const openInfo = lake ? lakeInfo : (x, z) => {
    const e = edge(x, z);
    const d = e.d;
    const n1 = vnoise(x * 0.0045 + 5.3, z * 0.0045 + 9.1);
    const n2 = vnoise(x * 0.017 + 1.7, z * 0.017 + 4.2);
    const n3 = vnoise(x * 0.06 + 8, z * 0.06 + 2);
    // The canyon's floor, with the fallen rock heaped against the walls.
    const floor = deep + 8 * n2 + 2 * n3 + 30 * (1 - sstep(0, 38, d)) ** 2;
    // How far off the far rim stands: near in one place and far in the next, with headlands and bays along it.
    const rim = 125 + 120 * n1 + 34 * (vnoise(x * 0.021 + 13.7, z * 0.021 + 2.9) - 0.5);
    const t = sstep(rim - 95, rim, d);
    const top = 14 + 30 * vnoise(x * 0.0019 + 3.1, z * 0.0019 + 8.4) + 7 * n2; // the far country's top
    // Canyons cut through the far country too, and buttes stand on it.
    const r = Math.abs(vnoise(x * 0.0026 + 40.5, z * 0.0026 + 17.5) - 0.5) * 2;
    const cutK = d > rim + 30 ? sstep(0.04, 0.15, r) : 1;
    const butte = d > 320 ? 55 * sstep(0.62, 0.68, vnoise(x * 0.0021 + 71.3, z * 0.0021 + 30.9)) * sstep(320, 420, d) : 0;
    // And in the canyon itself stand towers of rock the river left: flat on top, as high as the mesa or nearly.
    const spot = vnoise(x * 0.0105 + 61.9, z * 0.0105 + 27.3);
    const tower = sstep(0.66, 0.7, spot) * sstep(48, 70, d) * (1 - sstep(rim - 150, rim - 110, d));
    const rise = bench(t) * bench(cutK);
    const wall = floor + (top + butte - floor) * rise;
    const far = Math.max(wall, floor + (top - 6 - 22 * vnoise(x * 0.004 + 3, z * 0.004 + 77) - floor) * tower);
    // The land does not end in a knife's edge: a shoulder of rough ground runs out from it, wide in one place
    // and narrow in the next, and then the rock falls away. Nobody walks there (a rail or a wall stands first).
    let m = 1.2 + 5.5 * vnoise(x * 0.09 + 31, z * 0.09 + 7) + 9 * sstep(0.5, 0.78, vnoise(x * 0.022 + 3, z * 0.022 + 41));
    let w = 4 + 7 * vnoise(x * 0.05 + 17, z * 0.05 + 23);
    for (const s of sheer) {
      const ds = off(s.rect, x, z);
      m = Math.min(m, s.margin + ds * 0.8);
      w = Math.min(w, 2.5 + s.margin + ds * 0.8);
    }
    if (level.queen) { m *= 0.4; w = Math.min(w, 5); } // the canyon beyond the shoulder is Virgil, AD's (assets/models/queen/land.js)
    const s = sstep(m, m + w, d);
    const apron = e.y - 0.15 - 1.0 * sstep(0, m + 0.5, d) + 0.7 * (n3 - 0.5) * sstep(0.4, 2.5, d);
    if (level.queen) return { y: apron + (deep - 4 - apron) * s, d, top: false };
    if (level.snow) {
      // Over the cloud far off other mountains stand, sharp, in ranks.
      const ridge = (f, o) => 1 - Math.abs(vnoise(x * f + o, z * f + o * 1.3) * 2 - 1);
      const high = 300 * ridge(0.0021, 11.3) ** 2.4 * (0.35 + 0.9 * vnoise(x * 0.0009 + 4, z * 0.0009 + 8)) + 60 * ridge(0.0075, 3.7) ** 2;
      return { y: apron + (deep + high * sstep(190, 620, d) - apron) * s, d, top: false };
    }
    return { y: apron + (far - apron) * s, d, top: rise > 0.98 };
  };
  const open = (x, z) => openInfo(x, z).y;
  const slope = (r, x, z) => {
    const [x0, z0, x1, z1] = r.rect;
    const t = r.dir === 'n' ? (z1 - z) / (z1 - z0) : r.dir === 's' ? (z - z0) / (z1 - z0) : r.dir === 'w' ? (x1 - x) / (x1 - x0) : (x - x0) / (x1 - x0);
    return Math.min(r.y1, Math.max(r.y0, r.y0 + (r.y1 - r.y0) * Math.min(1, Math.max(0, t)) + RISE / 2));
  };
  // How steeply the mountain goes on beyond the level, by how far east: [[x, metres up a metre], ...] (land.climb).
  const steps = land.climb ?? [[0, 0.85]];
  const climb = (x) => {
    if (x <= steps[0][0]) return steps[0][1];
    for (let i = 1; i < steps.length; i++) if (x <= steps[i][0]) return steps[i - 1][1] + ((steps[i][1] - steps[i - 1][1]) * (x - steps[i - 1][0])) / (steps[i][0] - steps[i - 1][0]);
    return steps[steps.length - 1][1];
  };
  // Where something has to pass free over the rock (land.clear: [[x, z, how far round, highest]]), it lies lower.
  const clear = land.clear ?? [];
  const lowered = (y, x, z) => {
    for (const [cx, cz, r, top] of clear) {
      const d = Math.hypot(x - cx, z - cz);
      if (d < r + 3 && y > top) y = Math.min(y, top + (y - top) * sstep(r, r + 3, d));
    }
    return y;
  };
  const rockTop = (k, x, z) => lowered(rockUp(k, x, z), x, z);
  const rockUp = (k, x, z) => k.top + (level.snow ? Math.max(-60, Math.min(330, climb(x) * beyond(x, z))) + 26 * sstep(20, 140, beyond(x, z)) * vnoise(x * 0.016 + 9, z * 0.016 + 4) : Math.min(80, 0.3 * beyond(x, z))) + 4.5 * vnoise(x * 0.07 + 2, z * 0.07 + 6) + 1.5 * vnoise(x * 0.23, z * 0.23);

  /** What kind of land a place is: { hole } | { flat } | { ramp } | { rock } | { open }. */
  const kind = (x, z) => {
    for (const h of holes) if (x > h[0] && x < h[2] && z > h[1] && z < h[3]) return { hole: true };
    let best = null;
    for (const f of flats) if (inR(f.rect, x, z) && (!best || f.y > best.flat.y)) best = { flat: f };
    for (const r of ramps) if (inR(r.rect, x, z)) best = { ramp: r };
    if (best) return best;
    for (const k of rocks) if (inR(k.rect, x, z) && (!best || k.top > best.rock.top)) best = { rock: k };
    return best ?? { open: true };
  };
  const heightOf = (k, x, z) => (k.flat ? k.flat.y : k.ramp ? slope(k.ramp, x, z) : k.rock ? rockTop(k.rock, x, z) : k.open ? open(x, z) : null);
  /** How high the land stands at a place, as it is drawn (under a house: the ground it stands on). */
  const height = (x, z) => {
    const k = kind(x, z);
    if (!k.hole) return heightOf(k, x, z);
    let y = 0;
    for (const f of flats) if (inR(f.rect, x, z) && f.y > y) y = f.y;
    return y;
  };
  // The roads over the walked ground: every path is one, and on the mesa the drives the level names.
  const drives = (land.drives ?? []).map((r) => ({ a: r.from, b: r.to, half: (r.width ?? 4) / 2 }));
  const road = (k, x, z) => {
    if (k.ramp || (k.flat && k.flat.under === undefined)) return 0.8;
    let v = 0;
    const wob = (vnoise(x * 0.19 + 9, z * 0.19 + 3) - 0.5) * 1.6;
    for (const r of drives) {
      const dx = r.b[0] - r.a[0];
      const dz = r.b[1] - r.a[1];
      const t = Math.min(1, Math.max(0, ((x - r.a[0]) * dx + (z - r.a[1]) * dz) / (dx * dx + dz * dz || 1)));
      const d = Math.hypot(x - r.a[0] - dx * t, z - r.a[1] - dz * t);
      v = Math.max(v, 1 - sstep(r.half - 1.0, r.half + 0.6, d + wob));
    }
    return v * 0.9;
  };
  return { land, deep, lake, kind, heightOf, height, road, open, openInfo, toLand, edgesX: solidEdges(land, 0), edgesZ: solidEdges(land, 1) };
}

/** Every line of the land's own that the net must have: the edges of its flats, slopes, rock and holes. */
function solidEdges(land, k) {
  const out = [];
  const take = (r) => out.push(r[k], r[k + 2]);
  for (const f of land.flats ?? []) take(f.rect);
  for (const r of land.ramps ?? []) take(r.rect);
  for (const r of land.rock ?? []) take(r.rect);
  for (const r of land.holes ?? []) take(r);
  for (const m of land.mouths ?? []) take(m.rect);
  for (const b of land.bridges ?? []) take(b.rect);
  return out;
}

/** The net's lines along one way: close over the level with the land's own edges among them, then wider and wider. */
function lines(lo, hi, own, far) {
  const set = [];
  for (const v of own) if (v > lo - 1 && v < hi + 1) set.push(v);
  for (let v = Math.ceil(lo / NEAR) * NEAR; v <= hi + 1e-6; v += NEAR) if (!set.some((o) => Math.abs(o - v) < 0.26)) set.push(v);
  const out = [...new Set(set.map((v) => Math.round(v * 1000) / 1000))].sort((a, b) => a - b);
  let step = NEAR;
  let a = out[0];
  let b = out[out.length - 1];
  while (b - hi < far) {
    step = Math.min(70, step * 1.14);
    a -= step;
    b += step;
    out.unshift(a);
    out.push(b);
  }
  return out;
}

/** The rock's bands, low to high: a strip of colours the material reads by height. Each is a tint over the rock's paint. */
function strataTexture(seed, calm = false, cold = false) {
  const rng = makeRng(hash(`strata:${seed}`));
  const N = 512;
  const SPAN = 200; // metres the strip covers, from -100 to 100
  // `calm`: a bank by a lake is earth and stone in a few quiet courses, not a canyon's wall.
  const tints = cold ? [[1.0, 1.0, 1.02], [0.9, 0.9, 0.96], [1.12, 1.08, 1.06], [0.82, 0.82, 0.92], [1.04, 0.98, 1.0]] : calm ? [[1.0, 1.0, 1.0], [0.92, 0.92, 0.9], [1.06, 1.04, 1.0], [0.86, 0.86, 0.88]] : [
    [1.0, 1.0, 1.0],
    [1.0, 1.0, 1.0],
    [1.28, 1.16, 0.98],
    [0.74, 0.64, 0.62],
    [1.14, 0.96, 0.8],
    [0.84, 0.76, 0.8],
    [0.9, 0.86, 0.82],
    [1.42, 1.34, 1.18],
  ];
  const data = new Uint8Array(N * 4);
  let i = 0;
  while (i < N) {
    const t = tints[Math.floor(next(rng) * tints.length)];
    const thin = t[0] > 1.4;
    const thick = Math.max(1, Math.round(((thin ? range(rng, 0.5, 1.1) : range(rng, 1.6, 6.5)) / SPAN) * N));
    const k = range(rng, 0.94, 1.06);
    for (let j = 0; j < thick && i < N; j++, i++) {
      for (let c = 0; c < 3; c++) data[i * 4 + c] = Math.min(255, Math.round(t[c] * k * 127.5));
      data[i * 4 + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, 1, N, THREE.RGBAFormat);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearFilter;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return { tex, span: SPAN };
}

/** The rock's own material: the rock's paint, and on every steep face the bands by height. */
function cliffMaterial(map, strata) {
  const m = skyLit(new THREE.MeshLambertMaterial({ map, vertexColors: true, side: THREE.DoubleSide }));
  const inner = m.onBeforeCompile;
  m.onBeforeCompile = (shader) => {
    inner(shader);
    shader.uniforms.strataMap = { value: strata.tex };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vLandPos;\nvarying vec3 vLandNor;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLandPos = position;\nvLandNor = normal;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D strataMap;\nvarying vec3 vLandPos;\nvarying vec3 vLandNor;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
{
  float steep = 1.0 - smoothstep( 0.8, 0.97, abs( normalize( vLandNor ).y ) );
  float bed = vLandPos.y + 1.6 * sin( vLandPos.x * 0.031 + vLandPos.z * 0.017 ) + 0.9 * sin( vLandPos.z * 0.043 - vLandPos.x * 0.011 );
  vec3 band = texture2D( strataMap, vec2( 0.5, bed / ${strata.span.toFixed(1)} + 0.5 ) ).rgb * 2.0;
  diffuseColor.rgb *= mix( vec3( 1.0 ), band, steep );
}`,
      );
  };
  m.customProgramCacheKey = () => 'cliff-strata';
  return m;
}

/**
 * A lake's surface: it shows the sky above it (pale and bright towards the horizon, deep where one looks down
 * into it), small waves that move, and the sun's road on it. A stand-in of Wade, GD's until Virgil, AD's water:
 * it mirrors no land and no lit window. Painted as the sky's dome is (src/view/sky.js), so the two meet far off.
 */
export function waterMaterial(def, time) {
  const col = (hex) => ({ value: new THREE.Color(hex) });
  const a = (def.sun.azimuth * Math.PI) / 180;
  const e = (def.sun.height * Math.PI) / 180;
  const uniforms = {
    uTime: time,
    uTop: col(def.sky.top),
    uMid: col(def.sky.mid),
    uLow: col(def.sky.low ?? def.sky.horizon),
    uHorizon: col(def.sky.horizon),
    uGlow: col(def.sky.glow),
    uSun: col(def.sun.color),
    uDeep: { value: new THREE.Color(def.sky.top).multiplyScalar(0.42).add(new THREE.Color('#06181a')) },
    uSunDir: { value: new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)).normalize() },
  };
  return new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide, // seen from under it too, for the moment a man goes under
    vertexShader: /* glsl */ `
varying vec3 vAt;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vAt = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`,
    fragmentShader: /* glsl */ `
precision highp float;
uniform vec3 uTop, uMid, uLow, uHorizon, uGlow, uSun, uDeep, uSunDir;
uniform float uTime;
varying vec3 vAt;
float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x), mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y);
}
float waves(vec2 p) {
  return noise(p * 0.55 + vec2(uTime * 0.22, uTime * 0.13)) + 0.5 * noise(p * 1.7 - vec2(uTime * 0.31, -uTime * 0.19)) + 0.25 * noise(p * 4.1 + vec2(-uTime * 0.4, uTime * 0.27));
}
void main() {
  vec3 to = cameraPosition - vAt;
  float dist = length(to);
  vec3 v = to / dist;
  if (to.y < 0.0) {
    // From under it: a pale sheet of the day's light, moving, darker far off.
    float w = waves(vAt.xz * 1.6) * 0.57;
    gl_FragColor = vec4(mix(mix(uDeep * 1.8, uLow, 0.25 + 0.5 * w), uDeep, smoothstep(2.0, 14.0, dist)), 0.92);
    return;
  }
  // The waves: a slope from three sizes of ripple, flatter the farther off (far water is a calm sheet).
  float e = 0.18;
  float h0 = waves(vAt.xz);
  float amp = 0.5 / (1.0 + dist * 0.035);
  vec3 n = normalize(vec3((h0 - waves(vAt.xz + vec2(e, 0.0))) * amp, e, (h0 - waves(vAt.xz + vec2(0.0, e))) * amp));
  vec3 r = reflect(-v, n);
  float h = max(r.y, 0.0);
  vec3 sky = mix(uHorizon, uLow, smoothstep(0.0, 0.156, h));
  sky = mix(sky, uMid, smoothstep(0.156, 0.47, h));
  sky = mix(sky, uTop, smoothstep(0.47, 0.94, h));
  float sd = max(dot(r, uSunDir), 0.0);
  sky += uGlow * (pow(sd, 5.0) * 0.3 + pow(sd, 40.0) * 0.5);
  // How much of the sky it shows: all of it at a low look, little straight down.
  float f = 0.08 + 0.92 * pow(1.0 - max(dot(v, n), 0.0), 3.0);
  vec3 col = mix(uDeep, sky, f);
  // The sun's road: bright flecks where a wave turns the sun to the eye.
  col += uSun * smoothstep(0.985, 0.998, sd) * 0.9;
  col = mix(col, uHorizon, smoothstep(250.0, 1700.0, dist));
  gl_FragColor = vec4(col, mix(0.8, 1.0, f));
}`,
  });
}

/** The ground of a level in the snow brings its own colour of snow: the paint over all things leaves it be. */
function trodden(ground) {
  const m = skyLit(new THREE.MeshLambertMaterial({ vertexColors: true }));
  m.defines = { ...(m.defines ?? {}), NO_SNOW: 1 };
  m.name = `${ground.name || 'ground'}-snow`;
  return m;
}

class Part {
  constructor() {
    this.pos = [];
    this.nor = [];
    this.uv = [];
    this.col = [];
    this.sky = [];
  }

  /**
   * A triangle of corners { p: [x, y, z], uv: [u, v], c: [r, g, b], s: sky, n?: its own normal }, its face turned to
   * `to` when given. Returns how far its face looks up, 0 to 1.
   */
  tri(a, b, c, to = null) {
    const ux = b.p[0] - a.p[0];
    const uy = b.p[1] - a.p[1];
    const uz = b.p[2] - a.p[2];
    const vx = c.p[0] - a.p[0];
    const vy = c.p[1] - a.p[1];
    const vz = c.p[2] - a.p[2];
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz);
    if (l < 1e-9) return 0;
    nx /= l;
    ny /= l;
    nz /= l;
    let order = [a, b, c];
    if (to && nx * to[0] + ny * to[1] + nz * to[2] < 0) {
      order = [a, c, b];
      nx = -nx;
      ny = -ny;
      nz = -nz;
    }
    for (const v of order) {
      this.pos.push(v.p[0], v.p[1], v.p[2]);
      if (v.n) this.nor.push(v.n[0], v.n[1], v.n[2]);
      else this.nor.push(nx, ny, nz);
      this.uv.push(v.uv[0], v.uv[1]);
      this.col.push(v.c[0], v.c[1], v.c[2]);
      this.sky.push(v.s);
    }
    return ny;
  }

  mesh(material, name) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute('skyVis', new THREE.Float32BufferAttribute(this.sky, 1));
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, material);
    m.name = name;
    m.frustumCulled = false;
    return m;
  }
}

/** The land itself: two meshes, the ground that is walked and seen from above, and the rock. */
function buildLand(level, shape, mats, probe, time, batch) {
  const { land, deep, lake } = shape;
  const [bx0, bz0, bx1, bz1] = level.bounds;
  const PAD = 9;
  const xs = lines(bx0 - PAD, bx1 + PAD, shape.edgesX, 1900);
  const zs = lines(bz0 - PAD, bz1 + PAD, shape.edgesZ, 1900);
  const nx = xs.length;
  const nz = zs.length;
  const inLevel = (x, z) => x > bx0 - 2 && x < bx1 + 2 && z > bz0 - 2 && z < bz1 + 2;
  const ground = new Part();
  const rock = new Part();

  // Every square: its kind and its four corners' heights.
  const cells = new Array((nx - 1) * (nz - 1));
  const openY = new Float32Array(nx * nz).fill(NaN);
  const openAt = (i, j) => {
    const k = j * nx + i;
    if (Number.isNaN(openY[k])) openY[k] = shape.open(xs[i], zs[j]);
    return openY[k];
  };
  for (let j = 0; j < nz - 1; j++) {
    for (let i = 0; i < nx - 1; i++) {
      const k = shape.kind((xs[i] + xs[i + 1]) / 2, (zs[j] + zs[j + 1]) / 2);
      const h = k.hole ? null : k.open ? [openAt(i, j), openAt(i + 1, j), openAt(i, j + 1), openAt(i + 1, j + 1)] : [shape.heightOf(k, xs[i], zs[j]), shape.heightOf(k, xs[i + 1], zs[j]), shape.heightOf(k, xs[i], zs[j + 1]), shape.heightOf(k, xs[i + 1], zs[j + 1])];
      cells[j * (nx - 1) + i] = { k, h };
    }
  }
  const cell = (i, j) => (i < 0 || j < 0 || i >= nx - 1 || j >= nz - 1 ? null : cells[j * (nx - 1) + i]);
  // The open land is shaded as one rolling thing, not square by square: each corner's own way up.
  const openN = new Map();
  const upAt = (i, j) => {
    const k = j * nx + i;
    let n = openN.get(k);
    if (n) return n;
    const x0 = xs[Math.max(0, i - 1)];
    const x1 = xs[Math.min(nx - 1, i + 1)];
    const z0 = zs[Math.max(0, j - 1)];
    const z1 = zs[Math.min(nz - 1, j + 1)];
    const gx = (openAt(Math.min(nx - 1, i + 1), j) - openAt(Math.max(0, i - 1), j)) / (x1 - x0);
    const gz = (openAt(i, Math.min(nz - 1, j + 1)) - openAt(i, Math.max(0, j - 1))) / (z1 - z0);
    const l = Math.hypot(gx, 1, gz);
    n = [-gx / l, 1 / l, -gz / l];
    openN.set(k, n);
    return n;
  };

  // The colour of the ground at a place: dust, dry grass and the road's pale track, as on the plain.
  const soil = (k, x, y, z) => {
    const n1 = vnoise(x * 0.045 + 11, z * 0.045 + 5);
    const n2 = vnoise(x * 0.19 + 9, z * 0.19 + 3);
    const n3 = vnoise(x * 0.8, z * 0.8);
    const walked = !!(k.flat || k.ramp);
    if (level.snow) {
      // Snow, blue in its hollows; where they walk it is trodden grey.
      const t = walked ? sstep(0.34, 0.62, n2 * 0.6 + n1 * 0.4 + (y > 30 ? 0.05 : -0.2)) * 0.55 : 0;
      const v = 0.94 + 0.08 * n3;
      return [(0.8 - 0.3 * t) * v, (0.86 - 0.34 * t) * v, (0.96 - 0.38 * t) * v];
    }
    const g = lake ? sstep(0.12, 0.34, n1 + (walked ? 0.22 : 0.4)) : sstep(0.36, 0.6, n1 + (walked ? 0.04 : 0.2)) * (y < deep + 30 ? 0.35 : 1);
    const wet = lake ? 1 - sstep(lake.y - 0.7, lake.y + 0.15, y) : 0;
    const r = walked ? shape.road(k, x, z) : 0;
    const shade = 0.9 + 0.2 * n3;
    const hi = sstep(0.62, 0.95, n3) * 0.5 * g;
    const out = [0, 0, 0];
    for (let c = 0; c < 3; c++) {
      const dirt = DIRT[1][c] + (DIRT[0][c] - DIRT[1][c]) * n2;
      let grass = GRASS[2][c] + (GRASS[0][c] - GRASS[2][c]) * n2;
      grass += (GRASS[3][c] - grass) * hi;
      if (lake) grass += (MEADOW[1][c] + (MEADOW[0][c] - MEADOW[1][c]) * n2 - grass) * (0.72 - 0.3 * hi);
      let v = dirt + (grass - dirt) * g;
      const rd = ROAD[1][c] + (ROAD[0][c] - ROAD[1][c]) * n3;
      v += (rd - v) * r;
      v += (MUD[c] - v) * wet;
      out[c] = v * shade;
    }
    return out;
  };
  // Down in the canyon the sky is a strip overhead: the deeper, the dimmer.
  const depthSky = lake ? () => 1 : (y) => 0.38 + 0.62 * sstep(deep + 6, 14, y);
  const stone = (x, y, z) => {
    const k = 0.9 + 0.2 * vnoise(x * 0.37 + y * 0.21 + 4, z * 0.37 - y * 0.17 + 1);
    // By a lake: a bank's stone is grey-brown and dark where it is wet; a far peak is blue with the air.
    if (lake) {
      const far = sstep(lake.y + 40, lake.y + 120, y);
      const damp = 0.62 + 0.38 * sstep(lake.y - 0.1, lake.y + 0.5, y);
      return [k * damp * (0.84 - 0.22 * far), k * damp * (0.9 - 0.1 * far), k * damp * (0.86 + 0.3 * far)];
    }
    return [k, k, k];
  };
  const cap = (x, z) => {
    const k = 0.84 + 0.22 * vnoise(x * 0.31 + 2, z * 0.31 + 9);
    const g = sstep(0.55, 0.8, vnoise(x * 0.05 + 30, z * 0.05 + 12)) * 0.25;
    return [k * (0.98 - g * 0.3), k * (0.9 + g * 0.1), k * (0.8 - g * 0.1)];
  };

  // The walls of rock between squares that do not meet. First which they are, and at every corner of the net
  // which way its walls face and where their foot is: rock leans back from its foot as it climbs and bulges on
  // the way, and its top goes back with it. Walked ground never moves, and nothing leans out low over it.
  const walls = [];
  const face = new Float32Array(nx * nz * 2);
  const still = new Uint8Array(nx * nz); // a corner that keeps its place: a tunnel opens there, or ground stands over it
  const foot = new Float32Array(nx * nz).fill(Infinity);
  const mouths = land.mouths ?? [];
  const between = (A, B, a0, a1, b0, b1, g0, g1, dir) => {
    if (!A || !B || !A.h || !B.h) return;
    if (Math.abs(a0 - b0) < 0.03 && Math.abs(a1 - b1) < 0.03) return;
    const aHigh = a0 + a1 > b0 + b1;
    const s = aHigh ? 1 : -1; // towards the lower side
    const n = dir === 'x' ? [s, 0] : [0, s];
    const high = aHigh ? A : B;
    const low = aHigh ? B : A;
    const w = { g0, g1, lo0: Math.min(a0, b0), hi0: Math.max(a0, b0), lo1: Math.min(a1, b1), hi1: Math.max(a1, b1), n, walked: !!(A.k.flat || A.k.ramp || B.k.flat || B.k.ramp), path: !!(low.k.flat || low.k.ramp), soft: !!high.k.rock, gap: null };
    const mx = (xs[g0[0]] + xs[g1[0]]) / 2;
    const mz = (zs[g0[1]] + zs[g1[1]]) / 2;
    for (const m of mouths) if (mx > m.rect[0] - 0.01 && mx < m.rect[2] + 0.01 && mz > m.rect[1] && mz < m.rect[3]) w.gap = [m.y0, m.y1];
    for (const [g, lo] of [[g0, w.lo0], [g1, w.lo1]]) {
      const k = g[1] * nx + g[0];
      face[k * 2] += n[0];
      face[k * 2 + 1] += n[1];
      if (w.gap || !w.soft) still[k] = 1;
      if (lo < foot[k]) foot[k] = lo;
    }
    walls.push(w);
  };
  // A step too low for a wall (under 3 cm, the foot of a ramp mostly) was a crack one could see the water or the sky through:
  // there the ramp's edge is laid on the ground beside it. Only what is drawn; the rules keep their numbers. (Virgil, AD, 2026-12-29)
  const sew = (A, B, a, b) => {
    if (!A?.h || !B?.h || Math.abs(A.h[a[0]] - B.h[b[0]]) >= 0.03 || Math.abs(A.h[a[1]] - B.h[b[1]]) >= 0.03) return;
    for (const q of [0, 1]) {
      const y = A.k.flat ? A.h[a[q]] : B.k.flat ? B.h[b[q]] : Math.min(A.h[a[q]], B.h[b[q]]);
      A.h[a[q]] = y;
      B.h[b[q]] = y;
    }
  };
  for (let j = 0; j < nz - 1; j++) {
    for (let i = 0; i < nx - 1; i++) {
      sew(cell(i, j), cell(i + 1, j), [1, 3], [0, 2]);
      sew(cell(i, j), cell(i, j + 1), [2, 3], [0, 1]);
    }
  }
  for (let j = 0; j < nz - 1; j++) {
    for (let i = 0; i < nx - 1; i++) {
      const A = cell(i, j);
      const E = cell(i + 1, j);
      const S = cell(i, j + 1);
      if (E) between(A, E, A.h?.[1], A.h?.[3], E.h?.[0], E.h?.[2], [i + 1, j], [i + 1, j + 1], 'x');
      if (S) between(A, S, A.h?.[2], A.h?.[3], S.h?.[0], S.h?.[1], [i, j + 1], [i + 1, j + 1], 'z');
    }
  }
  // Which wall each corner of the net goes back with, and how far from it it stands (the lean dies away into the mass).
  const REACH = 9;
  const dirx = new Float32Array(nx * nz);
  const dirz = new Float32Array(nx * nz);
  const from = new Int32Array(nx * nz).fill(-1);
  const off = new Float32Array(nx * nz).fill(Infinity);
  for (let k = 0; k < nx * nz; k++) {
    const l = Math.hypot(face[k * 2], face[k * 2 + 1]);
    if (l < 0.3 || still[k] || foot[k] === Infinity) continue;
    dirx[k] = face[k * 2] / l;
    dirz[k] = face[k * 2 + 1] / l;
    from[k] = k;
    off[k] = 0;
  }
  const relax = (k, i, j) => {
    if (i < 0 || j < 0 || i >= nx || j >= nz) return;
    const s = from[j * nx + i];
    if (s < 0) return;
    const d = Math.hypot(xs[k % nx] - xs[s % nx], zs[(k / nx) | 0] - zs[(s / nx) | 0]);
    if (d < off[k]) {
      off[k] = d;
      from[k] = s;
    }
  };
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      const k = j * nx + i;
      relax(k, i - 1, j);
      relax(k, i, j - 1);
      relax(k, i - 1, j - 1);
      relax(k, i + 1, j - 1);
    }
  }
  for (let j = nz - 1; j >= 0; j--) {
    for (let i = nx - 1; i >= 0; i--) {
      const k = j * nx + i;
      relax(k, i + 1, j);
      relax(k, i, j + 1);
      relax(k, i + 1, j + 1);
      relax(k, i - 1, j + 1);
    }
  }
  const pushAt = (k, y) => {
    const up = y - foot[k];
    if (!(up > 0.05)) return 0;
    const x = xs[k % nx];
    const z = zs[(k / nx) | 0];
    return -Math.min(5, 0.17 * up) + (vnoise(x * 0.13 + y * 0.09 + 3, z * 0.13 - y * 0.07 + 7) - 0.6) * 2.6 * sstep(0, 4, up);
  };
  /** Where a corner of the net is drawn at a height. `mass`: a rock's top (it goes back with the wall near it). */
  const moved = (i, j, y, mass) => {
    const k = j * nx + i;
    const s = from[k];
    if (s < 0 || off[k] >= REACH || (!mass && off[k] > 0)) return [xs[i], y, zs[j]];
    const pu = pushAt(s, y) * (1 - off[k] / REACH);
    return [xs[i] + dirx[s] * pu, y, zs[j] + dirz[s] * pu];
  };

  // The tops.
  for (let j = 0; j < nz - 1; j++) {
    for (let i = 0; i < nx - 1; i++) {
      const c = cells[j * (nx - 1) + i];
      if (!c.h) continue;
      const walked = !!(c.k.flat || c.k.ramp);
      const pts = [[i, j, c.h[0]], [i + 1, j, c.h[1]], [i, j + 1, c.h[2]], [i + 1, j + 1, c.h[3]]].map(([a, b, y]) => (walked ? [xs[a], y, zs[b]] : moved(a, b, y, !!c.k.rock)));
      const ups = c.k.open ? [upAt(i, j), upAt(i + 1, j), upAt(i, j + 1), upAt(i + 1, j + 1)] : null;
      const near = inLevel(xs[i], zs[j]);
      // Soil lies near the land, on the far country's top and on the canyon's floor; a ledge half way up a wall is bare rock.
      const info = c.k.open ? shape.openInfo((xs[i] + xs[i + 1]) / 2, (zs[j] + zs[j + 1]) / 2) : null;
      const soiled = !!info && (info.d < 24 || info.top);
      const asGround = (p, q) => ({ p, n: ups?.[q], uv: [p[0] / 3.2, p[2] / 3.2], c: soil(c.k, p[0], p[1], p[2]), s: walked && near ? probe(p[0], p[1] + 0.08, p[2]) : depthSky(p[1]) });
      // A steep face is painted up and down it, or the paint would be drawn out into streaks.
      const asRock = (p, q, steep = false) => ({ p, n: ups?.[q], uv: steep ? [(p[0] + p[2]) / UV, p[1] / UV] : [p[0] / UV, p[2] / UV], c: c.k.rock ? cap(p[0], p[2]) : stone(p[0], p[1], p[2]), s: c.k.rock ? 1 : depthSky(p[1]) });
      for (const [a, b, d] of [[0, 2, 1], [1, 2, 3]]) {
        if (walked) {
          ground.tri(asGround(pts[a], a), asGround(pts[b], b), asGround(pts[d], d));
          continue;
        }
        if (c.k.rock) {
          // By a lake the land behind the village is green hills, not rock.
          if (lake) ground.tri(asGround(pts[a], a), asGround(pts[b], b), asGround(pts[d], d));
          else rock.tri(asRock(pts[a], a), asRock(pts[b], b), asRock(pts[d], d));
          continue;
        }
        // The open: level ground takes the soil's colours, a slope is rock.
        const ux = pts[b][0] - pts[a][0];
        const uy = pts[b][1] - pts[a][1];
        const uz = pts[b][2] - pts[a][2];
        const vx = pts[d][0] - pts[a][0];
        const vy = pts[d][1] - pts[a][1];
        const vz = pts[d][2] - pts[a][2];
        const ny = (uz * vx - ux * vz) / (Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) || 1);
        const highest = Math.max(pts[a][1], pts[b][1], pts[d][1]);
        if (level.queen && highest < deep - 1) continue; // under the floor of the canyon that Virgil, AD draws (assets/models/queen/queen.js)
        if (lake ? !info.peak || ny > 0.8 : ny > 0.86 && (soiled || highest < deep + 14)) ground.tri(asGround(pts[a], a), asGround(pts[b], b), asGround(pts[d], d));
        else rock.tri(asRock(pts[a], a, ny < 0.6), asRock(pts[b], b, ny < 0.6), asRock(pts[d], d, ny < 0.6));
      }
    }
  }

  const column = (g, lo, hi, n, walked) => {
    const x = xs[g[0]];
    const z = zs[g[1]];
    const ys = [lo];
    if (hi - lo > 0.03) {
      for (let y = Math.ceil((lo + 0.7) / ROW) * ROW; y < hi - 0.7; y += ROW) ys.push(y);
      ys.push(hi);
    }
    const near = walked && inLevel(x, z);
    return ys.map((y, q) => {
      const p = moved(g[0], g[1], y, false);
      return { p, uv: [(p[0] + p[2]) / UV, y / UV], c: stone(x, y, z), s: near && y > 0 ? probe(x + n[0] * 0.35, y + (q === 0 ? 0.12 : 0), z + n[1] * 0.35) : depthSky(y) };
    });
  };
  const hang = (w, lo0, hi0, lo1, hi1) => {
    const A = column(w.g0, lo0, hi0, w.n, w.walked);
    const B = column(w.g1, lo1, hi1, w.n, w.walked);
    const to = [w.n[0], 0.25, w.n[1]];
    let i = 0;
    let j = 0;
    while (i < A.length - 1 || j < B.length - 1) {
      if (j >= B.length - 1 || (i < A.length - 1 && A[i + 1].p[1] <= B[j + 1].p[1])) {
        rock.tri(A[i], B[j], A[i + 1], to);
        i += 1;
      } else {
        rock.tri(A[i], B[j], B[j + 1], to);
        j += 1;
      }
    }
  };
  // `land.layers`: the walls of the level itself are Virgil, AD's, in beds of hard and soft stone (assets/models/land/walls.js).
  const inside = (w) => { const x = (xs[w.g0[0]] + xs[w.g1[0]]) / 2, z = (zs[w.g0[1]] + zs[w.g1[1]]) / 2; return x > bx0 + 0.1 && x < bx1 - 0.1 && z > bz0 + 0.1 && z < bz1 - 0.1; };
  const theirs = land.layers ? walls.filter((w) => w.soft && !w.gap && w.hi0 + w.hi1 - w.lo0 - w.lo1 > 3.2 && inside(w)) : [];
  if (theirs.length) {
    const at = (g) => [xs[g[0]], zs[g[1]]], mine = new Set(theirs);
    buildWalls(batch, { calm: land.layers.calm, sun: (SKIES[level.sky] ?? SKIES.golden).sun, seed: hash(`beds:${level.id}`) % 9973, sky: (x, y, z) => (y > 0 ? probe(x, y, z) : depthSky(y)), walls: theirs.map((w) => ({ a: at(w.g0), b: at(w.g1), n: w.n, lo: [w.lo0, w.lo1], hi: [w.hi0, w.hi1], edge: [moved(w.g0[0], w.g0[1], w.hi0, false), moved(w.g1[0], w.g1[1], w.hi1, false)], walked: w.path, on: [w.g0, w.g1].map((g) => walls.some((v) => v !== w && (!mine.has(v) || Math.abs(v.lo0 - w.lo0) > 2.2) && v.n[0] === w.n[0] && v.n[1] === w.n[1] && [v.g0, v.g1].some((q) => q[0] === g[0] && q[1] === g[1]))) })) });
    for (const w of theirs) w.theirs = true;
  }
  for (const w of walls) {
    if (w.theirs) continue;
    if (!w.gap) hang(w, w.lo0, w.hi0, w.lo1, w.hi1);
    else {
      // A tunnel opens in this wall: rock under it and rock over it.
      hang(w, w.lo0, Math.min(w.hi0, w.gap[0]), w.lo1, Math.min(w.hi1, w.gap[0]));
      hang(w, Math.max(w.lo0, w.gap[1]), w.hi0, Math.max(w.lo1, w.gap[1]), w.hi1);
    }
  }

  // Loose rock: lumps at the foot of every wall along the way, boulders on the shoulders and the tops, great
  // blocks in the heaps at the canyon's foot, and the stones the level names (one wedged in a cleft, say).
  // Seen, not felt: those by a path are small or sit back in the wall.
  const rng = makeRng(hash(`rocks:${level.id}`));
  const boulder = (x, y, z, r, sky, squash = 0.72, wedged = false) => {
    if (level.queen && y + r < deep) return; // under that floor too
    if (land.layers && x > bx0 - 30 && x < bx1 + 30 && z > bz0 - 30 && z < bz1 + 30 && y > -20) return void fallen(batch, x, y, z, r, sky, squash, wedged ? 0.5 : 0);
    const P = LUMP.attributes.position;
    const seed = x * 0.37 + z * 0.61;
    const k0 = 0.86 + 0.14 * next(rng);
    const at = (i) => {
      const ux = P.getX(i);
      const uy = P.getY(i);
      const uz = P.getZ(i);
      const k = r * (0.7 + 0.6 * vnoise(ux * 1.9 + uy * 1.3 + seed, uz * 1.9 - uy * 0.9 + seed * 0.7));
      const p = [x + ux * k, y + uy * k * squash, z + uz * k];
      return { p, uv: [(p[0] + p[2]) / UV, p[1] / UV], c: [k0, k0, k0], s: sky };
    };
    for (let i = 0; i < P.count; i += 3) rock.tri(at(i), at(i + 1), at(i + 2));
  };
  for (const w of walls) {
    if (!w.path || !w.soft || w.gap || next(rng) > 0.2) continue;
    const mx = (xs[w.g0[0]] + xs[w.g1[0]]) / 2;
    const mz = (zs[w.g0[1]] + zs[w.g1[1]]) / 2;
    if (!inLevel(mx, mz)) continue;
    const r = next(rng) < 0.7 ? range(rng, 0.3, 0.7) : range(rng, 0.8, 1.5);
    const lo = Math.min(w.lo0, w.lo1);
    const into = w.theirs ? 0.85 : 0.5; // a block that fell from a wall in beds stands well in it: he walks past, not through
    boulder(mx - w.n[0] * r * into, lo + r * 0.12, mz - w.n[1] * r * into, r, probe(mx + w.n[0] * 0.5, lo + 0.5, mz + w.n[1] * 0.5));
  }
  for (let tries = 0, made = 0; tries < 2600 && made < 300; tries++) {
    const x = range(rng, bx0 - 70, bx1 + 70);
    const z = range(rng, bz0 - 70, bz1 + 70);
    const k = shape.kind(x, z);
    if (lake && k.open) continue; // no rocks out in the water
    if (k.rock) {
      if (next(rng) < 0.5) continue;
      const r = range(rng, 0.6, 2.3);
      const h = shape.heightOf(k, x, z);
      // None on a side too steep to lie on: it hung there (a town under a dam, 2026-12-28).
      const clear = land.layers ? 5 : lake ? 1.6 : 0; // a high wall leans back so far that a rock near its rim hung before it
      if (clear && [[clear, 0], [-clear, 0], [0, clear], [0, -clear]].some(([a, b]) => { const q = shape.kind(x + a, z + b); return !q.rock || Math.abs(shape.heightOf(q, x + a, z + b) - h) > 1.5; })) continue;
      boulder(x, shape.heightOf(k, x, z) + r * 0.15, z, r, 1);
      made += 1;
    } else if (k.open) {
      const info = shape.openInfo(x, z);
      const tilt = Math.abs(shape.open(x + 1.5, z) - info.y) + Math.abs(shape.open(x, z + 1.5) - info.y);
      if (info.d > 0.8 && info.d < 18 && tilt < 1.6) {
        const r = next(rng) < 0.75 ? range(rng, 0.35, 1.0) : range(rng, 1.1, 2.4);
        boulder(x, info.y + r * 0.15, z, r, depthSky(info.y));
        made += 1;
      } else if (info.d > 10 && info.d < 60 && info.y < deep + 36 && next(rng) < 0.5) {
        const r = range(rng, 1.6, 5.5);
        boulder(x, info.y + r * 0.1, z, r, depthSky(info.y), 0.8);
        made += 1;
      }
    }
  }
  for (const s of land.stones ?? []) boulder(s.at[0], s.at[1], s.at[2], s.r, s.sky ?? 1, s.squash ?? 0.75, true);

  // The river that cut it all: water lying in the canyon's floor wherever the floor is low.
  const river = new THREE.Mesh(new THREE.PlaneGeometry(4200, 4200), lake ? waterMaterial(SKIES[level.sky] ?? SKIES.golden, time) : new THREE.MeshLambertMaterial({ color: '#5d8f96', emissive: '#3b4a52', emissiveIntensity: 0.55 }));
  river.rotation.x = -Math.PI / 2;
  river.position.set((bx0 + bx1) / 2, lake ? lake.y : deep + (land.river ?? 4.2), (bz0 + bz1) / 2);
  river.name = lake ? 'land-lake' : 'land-river';
  if (lake) river.renderOrder = 2;
  const strata = strataTexture(level.id, !!lake, !!level.snow);
  const cliff = level.snow ? chill(cliffMaterial(mats.rock.map, strata)) : cliffMaterial(shape.land.layers ? mats.bedrock.map : mats.rock.map, strata);
  if (shape.land.layers) cliff.color.setRGB(...FAR);
  const top = ground.mesh(level.snow ? trodden(mats.ground) : mats.ground, 'land');
  top.receiveShadow = true;
  const side = rock.mesh(cliff, 'land-rock');
  side.receiveShadow = true;
  side.castShadow = true;
  if (level.snow) river.visible = false; // the cloud lies over it
  return {
    meshes: [...(shape.land.layers && !level.queen ? [...pieces(THREE, top, 24), ...pieces(THREE, side, 12)] : [top, side]), river, ...(land.caves?.length ? [buildCaves(land, mats.rock.map)] : [])],
    dispose() {
      strata.tex.dispose();
      cliff.dispose();
      river.geometry.dispose();
      river.material.dispose();
    },
  };
}

/** The tint of a house's boards over the bare boards, and of its posts: the plan's own paint. */
export function landCoat(level, building, base) {
  const house = level.view.houses.find((h) => h.id === building);
  const paint = house ? OWN[house.plan]?.paint : null;
  if (!paint?.coat) return null;
  const a = rgb(paint.coat);
  const b = rgb(level.snow ? '#e4dccb' : base.planks); // the siding's own colour, or the bare boards'
  return { wall: a.map((v, i) => v / b[i]), trim: paint.post ?? [1, 1, 1] };
}

const LUMP = new THREE.IcosahedronGeometry(1, 1);
const beamGeo = new THREE.BoxGeometry(1, 1, 1);
const Z = new THREE.Vector3(0, 0, 1);
/** A timber from one point to another. */
function beam(batch, mat, a, b, w, h, o) {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(Z, d.normalize());
  const m = new THREE.Matrix4().compose(new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), q, new THREE.Vector3(w, h, len));
  batch.add(mat, beamGeo, m, { flat: true, ...o });
}

const WHITE = [1.0, 0.97, 0.9];
const POLISH = [1.15, 0.85, 0.62];
/** A hand rail: painted white out of doors on a house and polished wood within, with slim balusters; bare timber on anything else. */
export function railing(batch, b, sky, house) {
  const alongZ = b.z1 - b.z0 > b.x1 - b.x0;
  const cx = (b.x0 + b.x1) / 2;
  const cz = (b.z0 + b.z1) / 2;
  const len = alongZ ? b.z1 - b.z0 : b.x1 - b.x0;
  const mat = house ? (sky > 0.45 ? 'cream' : 'darkWood') : 'post';
  const tint = house ? (sky > 0.45 ? WHITE : POLISH) : [1.05, 0.95, 0.85];
  const o = { tint, sky: Math.max(0.25, sky) };
  const t = house ? 0.035 : 0.05;
  const high = b.y1 - b.y0;
  for (const [y, th] of [[b.y1 - 0.07, 0.07], [b.y1 - Math.min(0.55, high * 0.5), 0.045]]) {
    if (alongZ) batch.box(mat, cx - t, y, b.z0, cx + t, y + th, b.z1, o);
    else batch.box(mat, b.x0, y, cz - t, b.x1, y + th, cz + t, o);
  }
  const n = Math.max(1, Math.round(len / (house ? 1.25 : 1.9)));
  for (let k = 0; k <= n; k++) {
    const f = k / n;
    const px = alongZ ? cx : b.x0 + t + (b.x1 - b.x0 - 2 * t) * f;
    const pz = alongZ ? b.z0 + t + (b.z1 - b.z0 - 2 * t) * f : cz;
    batch.box(mat, px - t, b.y0, pz - t, px + t, b.y1 - 0.02, pz + t, o);
  }
  // Slim balusters between a house's posts.
  if (house && high < 1.3) {
    const m = Math.max(1, Math.round(len / 0.16));
    for (let k = 1; k < m; k++) {
      const f = k / m;
      const px = alongZ ? cx : b.x0 + len * f;
      const pz = alongZ ? b.z0 + len * f : cz;
      batch.box(mat, px - 0.014, b.y0 + 0.06, pz - 0.014, px + 0.014, b.y1 - 0.07, pz + 0.014, o);
    }
    if (alongZ) batch.box(mat, cx - t, b.y0 + 0.03, b.z0, cx + t, b.y0 + 0.07, b.z1, o);
    else batch.box(mat, b.x0, b.y0 + 0.03, cz - t, b.x1, b.y0 + 0.07, cz + t, o);
  }
}

/** What the plans and the level's boxes leave to the eye: trim, rails, bars, the bridge, the tunnels' timbers. */
export function dress(level, batch, probe, drawTrim, bare) {
  const theirs = new Set(level.view.houses.filter((h) => OWN[h.plan]?.drawn).map((h) => h.id));
  for (const h of level.view.houses) {
    const plan = OWN[h.plan];
    if (plan && !plan.drawn) drawTrim(batch, plan, h.at[0], h.at[1], level.snow ? { ...landCoat(level, h.id, bare), clad: true } : landCoat(level, h.id, bare), h.y ?? 0, (h.deg ?? 0) / 90);
  }
  const rough = new Set(level.view.houses.filter((h) => OWN[h.plan]?.rough).map((h) => h.id)); // pieces by the way (src/data/camps.js)
  for (const b of level.world.boxes) {
    if ((level.queen && mine(b)) || theirs.has(b.building)) continue; // Virgil, AD's bridge, and the rails and bars of a house he draws
    const alongZ = b.z1 - b.z0 > b.x1 - b.x0;
    const cx = (b.x0 + b.x1) / 2;
    const cz = (b.z0 + b.z1) / 2;
    const len = alongZ ? b.z1 - b.z0 : b.x1 - b.x0;
    if (b.bars) {
      // Iron bars a hand apart between flat bars at the foot, the hip and the top.
      const n = Math.max(1, Math.round(len / 0.13));
      const o = { tint: [0.34, 0.34, 0.36], sky: 0.3 };
      for (let k = 0; k <= n; k++) {
        const f = k / n;
        const x = alongZ ? cx : b.x0 + len * f;
        const z = alongZ ? b.z0 + len * f : cz;
        batch.box('iron', x - 0.012, b.y0, z - 0.012, x + 0.012, b.y1, z + 0.012, o);
      }
      for (const y of b.y1 - b.y0 > 1.5 ? [b.y0, b.y0 + 1.05, b.y1 - 0.06] : [b.y0, b.y1 - 0.06]) {
        if (alongZ) batch.box('iron', cx - 0.025, y, b.z0, cx + 0.025, y + 0.06, b.z1, o);
        else batch.box('iron', b.x0, y, cz - 0.025, b.x1, y + 0.06, cz + 0.025, o);
      }
      continue;
    }
    if (!b.rail || (level.land.built && b.building === 'cathedral')) continue; // (the church's are Virgil, AD's: nave.js)
    // A hand rail: a bar on posts with a second bar half way down. Painted white out of doors on a house, polished
    // wood within, bare timber on the mountain.
    const sky = probe(cx, b.y1 + 0.1, cz);
    const house = !!b.building && !rough.has(b.building);
    // Under the graveyard and in its cathedral a rail is wrought iron.
    if (level.land.built && /^(under|cathedral)$/.test(b.building ?? '')) {
      const o = { tint: [0.3, 0.31, 0.35], sky: 0.1 };
      const [m, q] = [Math.max(1, Math.round(len / 0.17)), 0.012];
      const put = (u0, y0, u1, y1, w) => (alongZ ? batch.box('iron', cx - w, y0, b.z0 + u0, cx + w, y1, b.z0 + u1, o) : batch.box('iron', b.x0 + u0, y0, cz - w, b.x0 + u1, y1, cz + w, o));
      for (let k = 0; k <= m; k++) put((len * k) / m - q, b.y0, (len * k) / m + q, b.y1 + (k % 4 ? 0 : 0.08), q);
      for (const y of [b.y0 + 0.08, b.y1 - 0.09]) put(0, y, len, y + 0.05, 0.022);
      continue;
    }
    railing(batch, b, sky, house);
  }

  const land = level.land;
  const TIMBER = { tint: [0.95, 0.8, 0.66], sky: 0.9 };
  // A bridge: two great beams under its deck, joists across, and struts down into the rock at both ends.
  for (const br of land.bridges ?? []) {
    const [x0, z0, x1, z1] = br.rect;
    const y = br.y - 0.4;
    const alongZ = z1 - z0 > x1 - x0;
    const a0 = alongZ ? z0 : x0;
    const a1 = alongZ ? z1 : x1;
    const c0 = alongZ ? x0 : z0;
    const c1 = alongZ ? x1 : z1;
    const at = (c, a, yy) => (alongZ ? [c, yy, a] : [a, yy, c]);
    const span = a1 - a0;
    for (const c of [c0 + 0.45, c1 - 0.45]) {
      beam(batch, 'darkWood', at(c, a0 - 0.6, y - 0.3), at(c, a1 + 0.6, y - 0.3), 0.42, 0.6, TIMBER);
      const reach = Math.min(span * 0.36, 9);
      for (const [from, to] of [[a0, a0 + reach], [a1, a1 - reach]]) {
        beam(batch, 'darkWood', at(c, from, y - reach * 0.85), at(c, to, y - 0.55), 0.36, 0.4, TIMBER);
        beam(batch, 'darkWood', at(c, from, y - reach * 0.45), at(c, from + (to - from) * 0.5, y - 0.55), 0.26, 0.3, TIMBER);
      }
      beam(batch, 'darkWood', at(c, a0 + reach, y - 0.85), at(c, a1 - reach, y - 0.85), 0.3, 0.34, TIMBER);
    }
    for (let a = a0 + 1; a < a1; a += 2) beam(batch, 'darkWood', at(c0 - 0.15, a, y - 0.08), at(c1 + 0.15, a, y - 0.08), 0.22, 0.16, TIMBER);
    for (const a of [a0 + Math.min(span * 0.36, 9), a1 - Math.min(span * 0.36, 9)]) beam(batch, 'darkWood', at(c0 + 0.45, a, y - 0.7), at(c1 - 0.45, a, y - 0.7), 0.3, 0.3, TIMBER);
  }
  // A tunnel: a frame of timber every few metres, as in a mine.
  const PROP = { tint: [0.9, 0.74, 0.6], sky: 0.15 };
  for (const t of land.tunnels ?? []) {
    if (t.shaft) continue;
    const [x0, z0, x1, z1] = t.rect;
    const alongZ = z1 - z0 > x1 - x0;
    const len = alongZ ? z1 - z0 : x1 - x0;
    const n = Math.max(1, Math.round(len / 3.2));
    for (let k = 0; k < n; k++) {
      const a = (alongZ ? z0 : x0) + ((k + 0.5) * len) / n;
      const top = t.y1 - 0.1;
      if (alongZ) {
        for (const x of [x0 + 0.09, x1 - 0.09]) batch.box('darkWood', x - 0.08, t.y0, a - 0.08, x + 0.08, top - 0.16, a + 0.08, PROP);
        batch.box('darkWood', x0, top - 0.16, a - 0.1, x1, top, a + 0.1, PROP);
      } else {
        for (const z of [z0 + 0.09, z1 - 0.09]) batch.box('darkWood', a - 0.08, t.y0, z - 0.08, a + 0.08, top - 0.16, z + 0.08, PROP);
        batch.box('darkWood', a - 0.1, top - 0.16, z0, a + 0.1, top, z1, PROP);
      }
    }
  }
}

/**
 * The picture of a level whose land climbs. `batch`: the level's batch of things that never move. `drawTrim`: how
 * a plan's trim is drawn (src/view/train.js). Returns { group, shape (height(x, z) and more), site (where a bush may
 * grow: for the scatter), dispose }.
 */
export function buildMountain(level, mats, batch, probe, drawTrim, bare, lay, time = { value: 0 }) {
  const group = new THREE.Group();
  group.name = 'mountain';
  const shape = landShape(level);
  const made = buildLand(level, shape, mats, probe, time, batch);
  for (const m of made.meshes) group.add(m);
  dress(level, batch, probe, drawTrim, bare);
  const [bx0, bz0, bx1, bz1] = level.bounds;
  /** Where a bush may stand: its ground's height, or null. Not on a road, by a house, on a slope or down the canyon. */
  const grow = (x, z) => {
    const k = shape.kind(x, z);
    if (k.hole || (shape.lake && k.open)) return null;
    const y = shape.heightOf(k, x, z);
    if (k.flat || k.ramp) return shape.road(k, x, z) > 0.2 || lay.house(x, z) < 1.4 ? null : y;
    if (k.rock) return x > bx0 && x < bx1 && z > bz0 && z < bz1 ? y - 0.05 : null;
    if (y < 6) return null;
    const e = 2.5;
    return Math.abs(shape.open(x + e, z) - y) + Math.abs(shape.open(x, z + e) - y) < 1.1 ? y : null;
  };
  return { group, shape, site: { grow }, dispose: made.dispose };
}
