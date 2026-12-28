// The picture of water that rises (src/sim/flood.js): the dam of logs and the lake behind it, the middle that goes, the water
// that falls through the gap and runs down the valley, what floats and what is let down, the storm that comes with it, the boat,
// and the bubbles of a man who swims under. Wade, GD's stand-in, after the second of Virgil, AD's three looks of the town under
// the dam, until Robin has picked one.
//
// A level's "land" says where its dam is: dam { x: [from, to], gap: [from, to], face, back, north, top, foot, lake (how high the
// water stands behind it), props: [x, ...] (leaning trunks), leaks: [[x, y], ...] }. A box with `tide` is drawn here and not by
// src/view/world.js, and is seen only while it is there.

import * as THREE from 'three';
import { Batch } from './batch.js';
import { waterMaterial } from './mountain.js';
import { SKIES } from '../data/skies.js';

const fract = (v) => v - Math.floor(v);
const luck = (a, b = 0) => fract(Math.sin(a * 127.1 + b * 311.7) * 43758.5453);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };

const LOG = 0.27; // half as thick as a log of the dam's face
const ROW = LOG * 1.86;
const DRAIN = 30; // seconds the lake takes to run out
const START = 1.0; // seconds from the break till the water is down in the valley
const RUN = 19; // metres a second the wave runs
const STROKES = 900;
const ROOM = [22, 15, 22];
const BUBBLES = 90;
const WAKE = 60; // patches of white water behind him
const DRIFT = 54;

const X = new THREE.Vector3(1, 0, 0);
const UP = new THREE.Vector3(0, 1, 0);
const M = new THREE.Matrix4();
const V = new THREE.Vector3();
const S = new THREE.Vector3();
const E = new THREE.Euler();
const Q = new THREE.Quaternion();
/** A full sack: a ball pressed towards a box. */
const SACK = (() => {
  const g = new THREE.SphereGeometry(1, 10, 7);
  const p = g.attributes.position;
  const press = (v, k) => Math.sign(v) * Math.abs(v) ** k;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, press(p.getX(i), 0.62), press(p.getY(i), 0.8), press(p.getZ(i), 0.62));
  g.computeVertexNormals();
  return g;
})();

/** A log from a to b into a batch. */
function log(batch, a, b, r, o = {}) {
  V.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const long = V.length();
  Q.setFromUnitVectors(X, V.normalize());
  M.compose(new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), Q, S.set(1, 1, 1));
  const g = new THREE.CylinderGeometry(r, r * (o.thin ?? 1), long, o.sides ?? 8).rotateZ(-Math.PI / 2);
  batch.add(o.mat ?? 'wood', g, M, { scale: 1.6, tint: o.tint, sky: o.sky ?? 0.9 });
  g.dispose();
}

const WOOD = (k) => [k * 1.5, k * 1.32, k * 1.12];

const VERT = /* glsl */ `
attribute float along;
varying vec3 vAt;
varying float vK;
void main() {
  vK = along;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vAt = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const NOISE = /* glsl */ `
float hash21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x), mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y);
}
float rough(vec2 p) { return noise(p) * 0.55 + noise(p * 2.3 + 7.0) * 0.3 + noise(p * 5.1 + 3.0) * 0.15; }`;

/** Water that falls: streaks of foam that run along it. `uMuch`: how much of it there is, 0 to 1. */
function falls(sun) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: { uT: { value: 0 }, uMuch: { value: 1 }, uFoam: { value: new THREE.Color('#cfd2c6').lerp(new THREE.Color(sun), 0.2) }, uMud: { value: new THREE.Color('#3c4236') } },
    vertexShader: VERT,
    fragmentShader: /* glsl */ `
precision highp float;
uniform float uT, uMuch;
uniform vec3 uFoam, uMud;
varying vec3 vAt;
varying float vK;
${NOISE}
void main() {
  float run = vK - uT * 13.0;
  float n = rough(vec2(vAt.x * 1.5, run * 0.32)) * 0.65 + rough(vec2(vAt.x * 4.3, run * 0.55)) * 0.35;
  float w = smoothstep(0.36, 0.62, n);
  gl_FragColor = vec4(mix(uMud, uFoam, w), uMuch * mix(0.82, 0.97, w));
}`,
  });
}

/** The wave in the valley: a front that stands steep and white, and brown water behind it. */
function wave(sun, z0, z1) {
  return new THREE.ShaderMaterial({
    transparent: true,
    side: THREE.DoubleSide,
    uniforms: { uT: { value: 0 }, uFront: { value: z0 }, uBase: { value: 0 }, uMuch: { value: 1 }, uEnd: { value: z1 }, uFoam: { value: new THREE.Color('#d8dacb').lerp(new THREE.Color(sun), 0.25) }, uMud: { value: new THREE.Color('#33392f') }, uLit: { value: new THREE.Color('#6d705c') } },
    vertexShader: /* glsl */ `
uniform float uT, uFront, uBase, uMuch;
varying vec3 vAt;
varying float vD, vUp;
${NOISE}
float high(vec2 p) {
  float bend = (noise(vec2(p.x * 0.14, uT * 0.5)) - 0.5) * 7.0 - abs(p.x) * 0.12;
  float d = uFront + bend - p.y;
  float up = smoothstep(-0.4, 2.6, d) * mix(5.0, 1.6, smoothstep(2.0, 34.0, d));
  return up * (0.8 + 0.5 * rough(vec2(p.x * 0.5, p.y * 0.4 - uT * 3.0)));
}
void main() {
  vec2 p = position.xz;
  float bend = (noise(vec2(p.x * 0.14, uT * 0.5)) - 0.5) * 7.0 - abs(p.x) * 0.12;
  vD = uFront + bend - p.y;
  vUp = high(p) * uMuch;
  vAt = vec3(p.x, uBase - 0.25 + vUp, p.y);
  gl_Position = projectionMatrix * viewMatrix * vec4(vAt, 1.0);
}`,
    fragmentShader: /* glsl */ `
precision highp float;
uniform float uT, uMuch;
uniform vec3 uFoam, uMud, uLit;
varying vec3 vAt;
varying float vD, vUp;
${NOISE}
void main() {
  if (vD < 0.05 || vUp < 0.3) discard;
  float n = rough(vec2(vAt.x * 0.8, vAt.z * 0.8 - uT * 9.0));
  // The steep front, brown with what it carries, in streaks as it falls over itself; white along the crest and at its foot.
  float front = 1.0 - smoothstep(2.2, 3.4, vD);
  float s = rough(vec2(vAt.x * 1.5 + n, vUp * 0.7 + uT * 2.6));
  float crest = smoothstep(1.7, 2.5, vD) * (1.0 - smoothstep(2.9, 4.4 + n * 5.0, vD));
  float foot = 1.0 - smoothstep(0.25, 0.9 + n * 1.3, vD);
  float white = max(max(crest * smoothstep(0.3, 0.52, n + 0.12), foot), max(front * smoothstep(0.54, 0.62, s) * 0.75, smoothstep(0.6, 0.7, n) * 0.55 * (1.0 - front)));
  float lit = floor((0.25 + 0.75 * s) * (0.45 + 0.13 * vUp) * 4.0) / 4.0;
  vec3 col = mix(mix(uMud * 0.8, uLit, lit), uFoam * 0.9, white);
  gl_FragColor = vec4(col, smoothstep(0.3, 0.9, vUp) * mix(0.9, 1.0, white) * smoothstep(0.0, 0.4, uMuch));
}`,
  });
}

/** A strip of falling water: rows of [z, y] at a number of x; `along`: metres it has run. */
function sheet(material, x0, x1, nx, nz) {
  const g = new THREE.BufferGeometry();
  const n = (nx + 1) * (nz + 1);
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  g.setAttribute('along', new THREE.BufferAttribute(new Float32Array(n), 1));
  const index = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const a = j * (nx + 1) + i;
    index.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2);
  }
  g.setIndex(index);
  const mesh = new THREE.Mesh(g, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 3;
  return {
    mesh,
    /** row(k, i): [z, y] at k (0 to 1 down it), for the i-th strand. */
    lay(row) {
      const p = g.attributes.position.array;
      const l = g.attributes.along.array;
      for (let i = 0; i <= nx; i++) {
        let s = 0;
        let last = null;
        for (let j = 0; j <= nz; j++) {
          const [z, y, wide = 1] = row(j / nz, i / nx);
          if (last) s += Math.hypot(z - last[0], y - last[1]);
          last = [z, y];
          const k = j * (nx + 1) + i;
          p[k * 3] = (x0 + x1) / 2 + ((x1 - x0) * (i / nx - 0.5)) * wide;
          p[k * 3 + 1] = y;
          p[k * 3 + 2] = z;
          l[k] = s;
        }
      }
      g.attributes.position.needsUpdate = true;
      g.attributes.along.needsUpdate = true;
    },
  };
}

/** A shape for many: with the colour and the share of the sky that the world's own paint asks for. */
function many(geometry, material, n, tint = [1, 1, 1], sky = 0.9) {
  const g = geometry.index ? geometry.toNonIndexed() : geometry;
  const c = g.attributes.position.count;
  g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: c * 3 }, (_, i) => tint[i % 3]), 3));
  g.setAttribute('skyVis', new THREE.Float32BufferAttribute(new Float32Array(c).fill(sky), 1));
  const m = new THREE.InstancedMesh(g, material, n);
  m.frustumCulled = false;
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function buildScow(mats, probe, sizes) {
  const [w, l] = sizes;
  const b = new Batch(probe);
  const o = (k) => ({ tint: WOOD(k), sky: 0.92, scale: 1.4 });
  for (let i = 0; i < 6; i++) b.box('planks', -w + (i * w) / 3 + 0.01, -0.2, -l, -w + ((i + 1) * w) / 3 - 0.01, 0, l, o(0.62 + 0.14 * luck(i)));
  // Her ends rise out of the water; her sides are two boards high, with a rail along them.
  for (const s of [-1, 1]) {
    const g = new THREE.BoxGeometry(w * 2, 0.07, 0.95);
    M.compose(V.set(0, 0.16, s * (l + 0.36)), Q.setFromAxisAngle(X, -s * 0.62), S.set(1, 1, 1));
    b.add('planks', g, M, o(0.6));
    g.dispose();
    for (const [y0, y1, k] of [[-0.3, 0.32, 0.5], [0.33, 0.88, 0.62]]) b.box('planks', s * w - (s > 0 ? 0.08 : 0), y0, -l, s * w + (s > 0 ? 0 : 0.08), y1, l, o(k));
    b.box('wood', s * w - 0.09, 0.88, -l - 0.05, s * w + 0.09, 0.95, l + 0.05, o(0.85));
    for (const z of [-l + 0.3, -0.9, 0.9, l - 0.3]) b.box('wood', s * (w - 0.12) - 0.04, 0, z - 0.05, s * (w - 0.12) + 0.04, 0.88, z + 0.05, o(0.75));
  }
  b.box('planks', -w, -0.2, -l, w, 0.95, -l + 0.09, o(0.56));
  b.box('planks', -w, -0.2, l - 0.09, w, 0.6, l, o(0.56));
  // The two crates that stand in her, corded.
  for (const [x0, y0, z0, x1, y1, z1] of [[-w + 0.12, 0, -l + 0.12, -0.22, 0.93, -l + 0.88], [0.32, 0, 0.82, w - 0.14, 0.93, 1.58]]) {
    b.box('planks', x0, y0, z0, x1, y1, z1, { tint: [1.35, 1.12, 0.82], sky: 0.9, scale: 1.1 });
    for (const y of [0.06, 0.8]) b.box('wood', x0 - 0.02, y, z0 - 0.02, x1 + 0.02, y + 0.08, z1 + 0.02, o(0.7));
  }
  log(b, [-w + 0.2, 0.98, -l + 0.6], [-w + 0.05, 1.02, l + 1.2], 0.028, { tint: WOOD(1.0), sides: 6 }); // her pole, laid along the side
  const g = new THREE.Group();
  for (const m of b.build(mats)) g.add(m);
  return g;
}

export function makeFloodView(level, world, def, probe) {
  const F = level.flood;
  const D = level.land.dam;
  const mats = world.mats;
  const group = new THREE.Group();
  group.name = 'flood';
  const at = (b, more) => { for (const m of b.build(mats)) more.add(m); return more; };
  const [gx0, gx1] = D.gap;
  const mid = (gx0 + gx1) / 2;
  const river = world.group.getObjectByName('land-lake');

  // ---- The dam that stays: a face of logs, the walk on top of it, trunks that lean against it.
  const still = new Batch(probe);
  const rows = Math.floor((D.top - D.foot) / ROW);
  const faceZ = D.face - LOG * 0.62;
  const rowY = (r) => D.foot + LOG + r * ROW;
  for (const [a, b] of [[D.x[0], gx0], [gx1, D.x[1]]]) {
    still.box('darkWood', a, D.foot - 2, D.north, b, D.top - 0.06, D.face - 0.3, { tint: WOOD(0.34), scale: 3 });
    for (let r = 0; r < rows; r++) {
      let x = a - 2 * luck(r, a);
      while (x < b) {
        const to = Math.min(b, x + 5 + 5 * luck(r, x));
        const k = 0.42 + 0.3 * luck(r * 3.1, x);
        log(still, [Math.max(a, x), rowY(r), faceZ], [to - 0.03, rowY(r), faceZ], LOG * (0.9 + 0.16 * luck(x, r)), { tint: WOOD(k) });
        x = to;
      }
    }
    for (let x = a; x < b - 0.01; x += 1.25) still.box('planks', x + 0.01, D.top - 0.08, D.back, Math.min(b, x + 1.24), D.top, D.face, { tint: WOOD(0.62 + 0.2 * luck(x)), scale: 1.7 });
    for (let i = 0; i < 4; i++) for (const y of i % 2 ? [0.32] : [0.3, 0.74]) log(still, [a, D.top + y, D.north + 0.35 + i * 0.6], [b, D.top + y, D.north + 0.35 + i * 0.6], 0.33, { tint: WOOD(0.5 + 0.12 * luck(i, y)) });
    // Posts up the face, every fifth metre, with an iron strap at the top.
    for (let x = Math.ceil(a / 5) * 5; x <= b; x += 5) if (x > a && x < b) still.box('wood', x - 0.17, D.foot, D.face, x + 0.17, D.top - 0.3, D.face + 0.14, { tint: WOOD(0.46) });
  }
  const lean = (x) => [[x, D.foot + 0.9, D.face + 6.4], [x + 0.2, D.top - 3.6, D.face]];
  const props = D.props ?? [];
  for (const x of props) if (x < gx0 || x > gx1) {
    log(still, ...lean(x), 0.3, { tint: WOOD(0.72), thin: 1.2, sides: 10 });
    log(still, [x, D.foot + 0.9, D.face + 3.4], [x + 0.1, D.top - 9.5, D.face], 0.22, { tint: WOOD(0.62), sides: 8 });
  }
  // Clay in sacks, heaped up to stand behind.
  const sacks = (batch, q) => {
    const [w, h, d] = [q.x1 - q.x0, q.y1 - q.y0, q.z1 - q.z0];
    const m = new THREE.Matrix4();
    for (let r = 0; r < 4; r++) {
      const nx = Math.max(2, Math.round(w / 0.8)) + (r % 2);
      for (let i = 0; i < nx; i++) for (let j = 0; j < 2; j++) {
        const s = luck(q.x0 + i * 3.1 + r, j * 2.3 + r);
        const k = 0.46 + 0.2 * s;
        V.set(q.x0 + w * ((i + 0.5) / nx) + 0.05 * (s - 0.5), q.y0 + (h / 4) * (r + 0.5), q.z0 + d * (0.26 + 0.48 * j));
        m.compose(V, Q.setFromEuler(E.set(0, (s - 0.5) * 0.24, (s - 0.5) * 0.12)), S.set((w / nx) * 0.53, h / 8 + 0.03, d * 0.26));
        batch.add('cloth', SACK, m, { tint: [k * 0.8, k * 0.72, k * 0.6] });
      }
    }
  };
  const heaps = level.world.boxes.filter((q) => q.mat === 'cloth' && Math.abs(q.y0 - D.top) < 0.01);
  for (const q of heaps) if (!q.tide) sacks(still, q);
  at(still, group);

  // ---- The raw ends on both sides of the gap: seen when the middle has gone.
  const torn = new THREE.Group();
  {
    const b = new Batch(probe);
    for (const [x, s] of [[gx0, 1], [gx1, -1]]) for (let r = 0; r < rows; r += 1) for (let i = 0; i < 9; i++) {
      const z = D.face - 0.35 - i * 0.82;
      const far = 0.15 + 1.5 * luck(r + x, i) ** 3 * (i ? 1 : 1.5);
      log(b, [x - s * 0.1, rowY(r), z], [x + s * far, rowY(r) - far * 0.1 * luck(i, r), z], LOG * 1.35, { tint: WOOD(0.5 + 0.5 * luck(r, i + x)), sides: 6, sky: 0.7 });
    }
    at(b, torn);
    group.add(torn);
  }

  // ---- What is there only for a while.
  const dry = new THREE.Group();
  const late = new THREE.Group();
  {
    const b = new Batch(probe);
    const c = new Batch(probe);
    let end = -Infinity;
    const boxes = level.world.boxes.filter((q) => q.tide);
    for (const q of boxes) if (q.tide[0] > 1) end = Math.max(end, q.x1);
    for (const q of boxes) {
      const k = 0.62 + 0.16 * luck(q.x0, q.z0);
      const o = { tint: q.mat === 'cloth' ? [0.9, 0.8, 0.62] : WOOD(k), scale: 1.7 };
      if (q.tide[1] === 0 && heaps.includes(q)) sacks(b, q);
      else if (q.tide[1] === 0 && q.y0 >= D.top - 0.01 && q.mat !== 'edge' && !(q.z1 < D.back + 0.01)) b.box(q.mat, q.x0, q.y0, q.z0, q.x1, q.y1, q.z1, o);
      if (q.tide[0] > 1) c.box(q.mat, q.x0 - end, q.y0 - D.span, q.z0, q.x1 - end, q.y1 - D.span, q.z1, { ...o, sky: 0.95 });
    }
    b.box('darkWood', gx0, D.foot - 2, D.north, gx1, D.top - 0.12, D.face - 0.3, { tint: WOOD(0.3), scale: 3 });
    at(b, dry);
    at(c, late);
    late.position.set(end, D.span, 0);
    group.add(dry, late);
  }

  // ---- The middle: every log of it by itself, so that it can go.
  const pieces = [];
  const add = (x, y, z, long, r, turn, tint, delay, flatness = 1) => pieces.push({ x, y, z, long, r, turn, thick: r * flatness, tint, delay, at: [x, y, z], v: [0, 0, 0], q: turn.clone(), spin: null, state: 0 });
  const flat = new THREE.Quaternion();
  const wait = (x, y) => 0.1 + 0.5 * Math.abs(x - mid) / (gx1 - mid) + 0.35 * Math.abs((y - D.foot) / (D.top - D.foot) - 0.45);
  for (let r = 0; r < rows; r++) {
    let x = gx0;
    while (x < gx1 - 0.2) {
      let to = x + 3.6 + 4 * luck(r, x + 50);
      if (gx1 - to < 2) to = gx1;
      add((x + to) / 2, rowY(r), faceZ, to - x - 0.03, LOG * (0.9 + 0.16 * luck(x, r)), flat, 0.42 + 0.3 * luck(r * 3.1, x), wait((x + to) / 2, rowY(r)));
      x = to;
    }
  }
  for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) add(gx0 + 5 + j * 10, D.top - 0.075, D.back + 0.28 + i * 0.567, 9.98, 0.31, flat, 0.62 + 0.2 * luck(i, j), 0.35 + 0.3 * luck(j, i), 0.26);
  const up = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2);
  for (const x of [gx0 + 5, mid, gx1 - 5]) add(x, (D.foot + D.top - 0.3) / 2, D.face + 0.02, D.top - 0.3 - D.foot, 0.18, up, 0.46, 0.08);
  for (let i = 0; i < 4; i++) for (const y of i % 2 ? [0.32] : [0.3, 0.74]) for (let j = 0; j < 2; j++) add(gx0 + 5 + j * 10, D.top + y, D.north + 0.35 + i * 0.6, 9.98, 0.33, flat, 0.5 + 0.12 * luck(i, y), 0.5 + 0.3 * luck(j, i));
  for (const x of props) if (x > gx0 && x < gx1) {
    const [a, b] = lean(x);
    V.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const long = V.length();
    add((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, long, 0.3, new THREE.Quaternion().setFromUnitVectors(X, V.normalize()), 0.72, 0.05 + 0.1 * luck(x));
  }
  const logs = many(new THREE.CylinderGeometry(1, 1, 1, 8).rotateZ(-Math.PI / 2), mats.wood, pieces.length);
  const colour = new THREE.Color();
  pieces.forEach((p, i) => logs.setColorAt(i, colour.setRGB(...WOOD(p.tint))));
  logs.name = 'dam-middle';
  group.add(logs);
  const layLogs = () => {
    pieces.forEach((p, i) => logs.setMatrixAt(i, M.compose(V.fromArray(p.at), p.q, S.set(p.long, p.thick, p.r))));
    logs.instanceMatrix.needsUpdate = true;
  };
  const spin = new THREE.Quaternion();
  /** The logs on their way: they hang, they are thrown out and down, and the water carries them off. */
  function throwLogs(dt, water) {
    pieces.forEach((p, i) => {
      if (p.state === 3) return;
      if (age < p.delay) {
        p.at[2] = p.z + 0.5 * Math.min(1, age / p.delay) ** 2; // it bellies out before it lets go
        return;
      }
      if (p.state === 0) {
        p.state = 1;
        p.v = [(luck(i, 1) - 0.5) * 6, 1 + 4 * luck(i, 2), 9 + 9 * luck(i, 3)];
        p.spin = [luck(i, 4) - 0.5, (luck(i, 5) - 0.5) * 1.6, luck(i, 6) - 0.5].map((v) => v * 4);
      }
      const top = Math.max(water, waveAt(p.at[2]));
      const floats = p.at[1] < top + 0.1 && p.v[1] <= 0;
      if (floats) {
        p.state = 2;
        p.at[1] += (top - 0.05 - p.at[1]) * Math.min(1, dt * 6);
        p.v[1] = 0;
        p.v[2] += (6 - p.v[2]) * Math.min(1, dt * 0.7);
        p.v[0] *= 1 - Math.min(1, dt * 0.5);
        for (let k = 0; k < 3; k++) p.spin[k] *= 1 - Math.min(1, dt * (k === 1 ? 0.6 : 2.4));
      } else p.v[1] -= 9.8 * dt;
      for (let k = 0; k < 3; k++) p.at[k] += p.v[k] * dt;
      E.set(p.spin[0] * dt, p.spin[1] * dt, p.spin[2] * dt);
      p.q.premultiply(spin.setFromEuler(E));
      if (age > 13) p.at[1] -= dt * (age - 12);
      if (age > 19) { p.state = 3; p.at[1] = -50; }
    });
    layLogs();
  }

  // ---- The water: the lake behind, what falls through the gap, the wave, thin leaks before it goes.
  const paint = waterMaterial(def, world.time);
  const lake = new THREE.Mesh(new THREE.PlaneGeometry(420, 2400).rotateX(-Math.PI / 2), paint);
  lake.position.set(0, D.lake, D.back - 0.4 - 1200);
  lake.renderOrder = 2;
  group.add(lake);
  const pour = falls(def.sun.color);
  const fall = sheet(pour, gx0 + 0.1, gx1 - 0.1, 10, 26);
  group.add(fall.mesh);
  const seep = falls(def.sun.color);
  const leaks = (D.leaks ?? []).map(([x, y], i) => {
    const s = sheet(seep, x - 0.18 - 0.2 * luck(i), x + 0.2 + 0.2 * luck(i, 2), 2, 12);
    s.lay((k) => [D.face + 0.15 + 1.1 * Math.sqrt(k) * (0.6 + luck(i, 3)), y - (y - D.foot) * k * k, 0.5 + 1.1 * k]);
    group.add(s.mesh);
    return s.mesh;
  });
  const [, , wx1, wz1] = level.bounds;
  const front = wave(def.sun.color, D.face, wz1);
  const bore = new THREE.Mesh(new THREE.PlaneGeometry(wx1 * 2, wz1 - D.face, 44, 150).rotateX(-Math.PI / 2).translate(0, 0, (wz1 + D.face) / 2), front);
  bore.frustumCulled = false;
  bore.renderOrder = 3;
  group.add(bore);

  // ---- What floats, and stays by a house: logs lashed together, a barn's side.
  const rafts = level.world.boxes.filter((b) => b.tide && b.tide[0] === 1).map((q, i) => {
    const b = new Batch(probe);
    const alongZ = q.z1 - q.z0 > q.x1 - q.x0;
    const [w, l] = alongZ ? [q.x1 - q.x0, q.z1 - q.z0] : [q.z1 - q.z0, q.x1 - q.x0];
    const put = (u, y, v) => (alongZ ? [u, y, v] : [v, y, u]);
    if (i % 2) {
      // A barn's side: boards with the paint half gone, and the battens under them.
      const n = Math.max(4, Math.round(w / 0.3));
      for (let k = 0; k < n; k++) {
        const e = 0.25 * luck(k, i);
        const [a, c] = [put(-w / 2 + (k * w) / n + 0.01, -0.07, -l / 2 + e), put(-w / 2 + ((k + 1) * w) / n - 0.01, 0, l / 2 - 0.25 * luck(i, k))];
        const f = 0.7 + 0.35 * luck(k * 2, i);
        b.box('planks', Math.min(a[0], c[0]), a[1], Math.min(a[2], c[2]), Math.max(a[0], c[0]), c[1], Math.max(a[2], c[2]), { tint: i % 3 ? [f * 1.25, f * 0.72, f * 0.56] : WOOD(f), sky: 0.92, scale: 1.4 });
      }
      for (const v of [-l * 0.36, 0, l * 0.36]) log(b, put(-w / 2, -0.17, v), put(w / 2, -0.17, v), 0.1, { tint: WOOD(0.5), sides: 6 });
    } else {
      const n = Math.max(3, Math.round(w / 0.44));
      const r = w / n / 2;
      for (let k = 0; k < n; k++) log(b, put(-w / 2 + r + k * 2 * r, -r, -l / 2 + 0.5 * luck(k, i)), put(-w / 2 + r + k * 2 * r, -r, l / 2 - 0.5 * luck(i, k + 9)), r, { tint: WOOD(0.55 + 0.35 * luck(k, i + 3)) });
      for (const v of [-l * 0.33, l * 0.33]) log(b, put(-w / 2 - 0.1, 0.03, v), put(w / 2 + 0.1, 0.03, v), 0.05, { tint: [1.5, 1.25, 0.85], sides: 6 });
    }
    const g = at(b, new THREE.Group());
    g.position.set((q.x0 + q.x1) / 2, q.y1, (q.z0 + q.z1) / 2);
    g.userData = { y: q.y1, i };
    group.add(g);
    return g;
  });

  // Small things that go by in the street: a board, a keg, a chair's back. Nobody can stand on them.
  const drift = many(new THREE.BoxGeometry(1, 1, 1), mats.planks, DRIFT, WOOD(0.8));
  drift.castShadow = false;
  group.add(drift);
  for (let i = 0; i < DRIFT; i++) drift.setColorAt(i, colour.setScalar(0.6 + 0.6 * luck(i, 8)));

  // ---- The boat.
  const boats = level.lifts.map((l) => {
    if (l.look !== 'scow') return null;
    const g = buildScow(mats, probe, [Math.max(...l.boxes.map((b) => b.x1)), Math.max(...l.boxes.map((b) => b.z1))]);
    group.add(g);
    return g;
  });

  // ---- The rain: strokes in a room of air that goes with the eye.
  const strokes = new Float32Array(STROKES * 6);
  const ends = new Float32Array(STROKES * 2);
  for (let i = 0; i < STROKES; i++) {
    for (let k = 0; k < 3; k++) strokes[i * 6 + k] = strokes[i * 6 + 3 + k] = luck(i, k + 20) * ROOM[k];
    ends[i * 2 + 1] = 1;
  }
  const rg = new THREE.BufferGeometry();
  rg.setAttribute('position', new THREE.BufferAttribute(strokes, 3));
  rg.setAttribute('end', new THREE.BufferAttribute(ends, 1));
  const rain = new THREE.LineSegments(rg, new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uEye: { value: new THREE.Vector3() }, uT: { value: 0 }, uMuch: { value: 0 }, uNear: { value: 0.8 } },
    vertexShader: `attribute float end; uniform vec3 uEye; uniform float uT; uniform float uNear; varying float vK;
void main() {
  vec3 room = vec3(${ROOM.map((v) => v.toFixed(1)).join(', ')});
  float s = fract(position.x * 7.13 + position.z * 3.7);
  vec3 way = vec3(1.6, -17.0 - 5.0 * s, 2.4);
  vec3 p = mod(position + way * uT - uEye + room * 0.5, room) - room * 0.5;
  p += way * end * 0.03;
  float d = length(p);
  vK = smoothstep(uNear, uNear + 1.6, d) * (1.0 - smoothstep(7.0, 10.5, d));
  gl_Position = projectionMatrix * viewMatrix * vec4(p + uEye, 1.0);
}`,
    fragmentShader: `uniform float uMuch; varying float vK;
void main() { gl_FragColor = vec4(0.72, 0.78, 0.82, vK * uMuch * 0.34); }`,
  }));
  rain.frustumCulled = false;
  rain.renderOrder = 6;
  group.add(rain);

  // ---- Bubbles, where one swims under.
  const bubbles = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#dfe9e4', transparent: true, opacity: 0.8 }), BUBBLES);
  bubbles.frustumCulled = false;
  bubbles.renderOrder = 4;
  group.add(bubbles);
  const foam = Array.from({ length: BUBBLES }, () => ({ x: 0, z: 0, t: 9, long: 1, r: 0 }));
  let nextFoam = 0;
  // Under them the water boils white, and the white stays a while where he has been: that is what one sees from a roof.
  const wake = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 9).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#b9c9c4', transparent: true, opacity: 0.5, depthWrite: false }), WAKE);
  wake.frustumCulled = false;
  wake.renderOrder = 3;
  group.add(wake);
  const white = Array.from({ length: WAKE }, () => ({ x: 0, z: 0, t: 9, long: 1, r: 0, turn: 0, flat: 1 }));
  let nextWhite = 0;
  let owingWhite = 0;
  let owing = 0;

  let age = -1; // seconds since the dam went, or -1
  let storm = 0;
  let drop = 0; // how far down the bridge is
  let near = 1;
  const calm = { deep: river?.material.uniforms.uDeep.value.clone(), sun: river?.material.uniforms.uSun.value.clone(), sky: ['uTop', 'uMid', 'uLow', 'uHorizon', 'uGlow'].map((n) => [n, river?.material.uniforms[n].value.clone()]) };
  const mud = new THREE.Color('#2a3027');
  const pale = new THREE.Color('#4c585a');

  const waveFront = () => D.face - 2 + RUN * Math.max(0, age - START);
  function waveAt(z) {
    if (age < START || age > 14) return -Infinity;
    const d = waveFront() - z;
    return d < 0 ? -Infinity : (river?.position.y ?? 0) + 1.2 + 2 * Math.exp(-d / 20) * (1 - smooth(8, 14, age));
  }

  function reset() {
    age = -1;
    drop = 0;
    for (const p of pieces) { p.state = 0; p.at = [p.x, p.y, p.z]; p.q.copy(p.turn); }
    layLogs();
    logs.visible = true;
  }
  reset();
  const SKY = SKIES[level.sky] ?? def;

  return {
    group,
    get storm() { return storm; },
    /** The colour and the thickness of the storm's air, for src/view/view.js. */
    air: { color: new THREE.Color(SKY.after?.haze ?? '#39454a'), density: SKY.after?.density ?? 0.0085, sun: SKY.after?.sun ?? 0.3, fill: SKY.after?.fill ?? 0.85 },
    update(g, alpha, dt, t, camera, open) {
      const f = g?.flood;
      const water = g?.water?.y ?? level.water.y;
      const stage = f?.stage ?? 0;
      if (stage === 0 && age >= 0) reset();
      if (stage > 0) {
        if (age < 0) age = f.stands || stage > 1 ? 60 : 0;
        age += dt;
      }
      storm = age < 0 ? 0 : smooth(0.5, 20, age);
      if (river) {
        river.position.y = water;
        const u = river.material.uniforms;
        const k = age < 0 ? 0 : smooth(1, 9, age);
        u.uDeep.value.copy(calm.deep).lerp(mud, k * 0.85);
        u.uSun.value.copy(calm.sun).multiplyScalar(1 - 0.85 * storm);
        for (const [n, c] of calm.sky) u[n].value.copy(c).lerp(n === 'uGlow' ? mud : pale, storm * (n === 'uGlow' ? 0.9 : 0.55));
      }
      // The dam
      const gone = age >= 0;
      dry.visible = !gone;
      torn.visible = gone;
      logs.visible = age < 20;
      if (gone && age < 20 && dt > 0) throwLogs(Math.min(dt, 0.05), water);
      // The lake runs out through the gap
      const down = gone ? 1 - (1 - clamp(age / DRAIN)) ** 2 : 0;
      const level2 = D.lake + (Math.min(D.lake, water) - D.lake) * down;
      lake.position.y = level2;
      lake.visible = level2 > water + 0.03;
      const runs = gone && level2 > water + 0.25;
      fall.mesh.visible = runs;
      if (runs) {
        const high = level2 - water;
        const out = 5 + high * 0.95;
        pour.uniforms.uT.value = t;
        pour.uniforms.uMuch.value = smooth(0.15, 0.6, age) * smooth(0.25, 1.2, high);
        fall.lay((k, i) => {
          const q = Math.min(1, k * 1.5);
          const edge = 1 - 0.25 * (2 * i - 1) ** 2;
          const y = level2 - 0.35 * k - high * Math.min(1, Math.max(0, (k - 0.25) / 0.5) ** 1.7) * smooth(0.05, 1.3, age) + 0.5 * Math.sin(k * 21 - t * 9 + i * 7) * smooth(0.5, 0.8, k) * Math.min(1, high / 4);
          return [D.north - 1.5 + (7 + out * edge) * k * smooth(-0.4, 0.9, age), y + 0.12, 1 + 0.7 * smooth(0.45, 1, q * k)];
        });
      }
      // The wave
      const wavy = age >= START && age < 17;
      bore.visible = wavy;
      if (wavy) {
        const u = front.uniforms;
        u.uT.value = t;
        u.uFront.value = waveFront();
        u.uBase.value = water;
        u.uMuch.value = 1 - smooth(8.5, 16.5, age);
      }
      // The leaks: a few while it stands, all of them when it cracks.
      seep.uniforms.uT.value = t * 0.55;
      const cracks = f?.fuse !== null && f?.fuse !== undefined;
      leaks.forEach((m, i) => { m.visible = !gone && (cracks || i % 2 === 0); });
      // What floats
      const wet = stage > 0 ? water - F.y[0] : -9;
      for (const r of rafts) {
        r.visible = stage > 0 && wet > -2.6;
        const low = Math.min(0, wet);
        r.position.y = r.userData.y + low + (low < -0.05 ? 0.06 * Math.sin(t * 1.7 + r.userData.i * 2) : 0);
        r.rotation.set(low < -0.05 ? 0.03 * Math.sin(t * 1.3 + r.userData.i) : 0, 0, low < -0.05 ? 0.04 * Math.sin(t * 1.1 + r.userData.i * 3) : 0);
      }
      drift.visible = stage > 0 && wet > -2.2;
      if (drift.visible) {
        const long = 118;
        for (let i = 0; i < DRIFT; i++) {
          const s = i % 2 ? 1 : -1;
          const z = fract(luck(i, 11) + (t * (0.25 + 0.3 * luck(i, 12))) / long) * long - 46;
          const x = s * (2.3 + 2.9 * luck(i, 13)) + 0.35 * Math.sin(t * 0.21 + i);
          E.set(0.07 * Math.sin(t * 1.4 + i), t * 0.05 * (luck(i, 14) - 0.5) + i, 0.09 * Math.sin(t * 1.2 + i * 2));
          const keg = i % 6 === 0;
          S.set(keg ? 0.5 : 0.14 + 0.16 * luck(i, 15), keg ? 0.42 : 0.05, keg ? 0.6 : 0.8 + 1.5 * luck(i, 16));
          drift.setMatrixAt(i, M.compose(V.set(x, water + (keg ? 0.02 : 0.01) + 0.03 * Math.sin(t * 1.5 + i), z), Q.setFromEuler(E), S));
        }
        drift.instanceMatrix.needsUpdate = true;
      }
      // The bridge that is let down: it hangs up along its end till then.
      if (stage < 2) drop = 0;
      else drop = f && age > 90 && drop === 0 && dt === 0 ? 1 : Math.min(1, drop + dt / 2.2);
      const k = drop < 1 ? drop * drop : 1;
      late.rotation.z = -(1 - k) * 1.42 + (drop >= 1 ? 0 : 0);
      // The boat
      boats.forEach((b, i) => {
        if (!b) return;
        const l = g?.lifts[i];
        const p = level.lifts[i].wayOf.points[0];
        if (l) b.position.set(l.px + (l.x - l.px) * alpha, l.py + (l.y - l.py) * alpha, l.pz + (l.z - l.pz) * alpha);
        else b.position.set(p.x, p.y, p.z);
      });
      // The rain
      near += ((open > 0.3 ? 0.8 : 7) - near) * Math.min(1, dt * 4);
      const u = rain.material.uniforms;
      u.uEye.value.copy(camera.position);
      u.uT.value = t % 1000;
      u.uNear.value = near;
      u.uMuch.value = camera.position.y < water ? 0 : smooth(3, 14, age);
      rain.visible = u.uMuch.value > 0.01;
      // Bubbles
      const who = g?.enemies.find((e) => e.under && e.alive);
      if (who && dt > 0) {
        owing += dt * 40;
        while (owing > 1) {
          owing -= 1;
          const b = foam[nextFoam = (nextFoam + 1) % BUBBLES];
          const a = Math.random() * 6.28;
          const far = 0.75 * Math.sqrt(Math.random());
          Object.assign(b, { x: who.x + Math.cos(a) * far, z: who.z + Math.sin(a) * far, t: 0, long: 0.7 + 1.5 * Math.random(), r: 0.08 + 0.2 * Math.random() ** 2 });
        }
        owingWhite += dt * 18;
        while (owingWhite > 1) {
          owingWhite -= 1;
          const b = white[nextWhite = (nextWhite + 1) % WAKE];
          const a = Math.random() * 6.28;
          const far = 0.6 * Math.sqrt(Math.random());
          Object.assign(b, { x: who.x + Math.cos(a) * far, z: who.z + Math.sin(a) * far, t: 0, long: 1.6 + 1.6 * Math.random(), r: 0.3 + 0.5 * Math.random(), turn: a, flat: 0.45 + 0.5 * Math.random() });
        }
      }
      let any = false;
      for (let i = 0; i < BUBBLES; i++) {
        const b = foam[i];
        b.t += dt;
        const on = b.t < b.long ? Math.sin((b.t / b.long) * Math.PI) ** 0.5 : 0;
        if (on > 0) any = true;
        bubbles.setMatrixAt(i, M.compose(V.set(b.x, water + 0.01, b.z), Q.identity(), S.setScalar(Math.max(0.0001, b.r * on))));
      }
      bubbles.visible = any;
      if (any) bubbles.instanceMatrix.needsUpdate = true;
      let still = false;
      for (let i = 0; i < WAKE; i++) {
        const b = white[i];
        b.t += dt;
        const k = b.t / b.long;
        const on = k < 1 ? Math.min(1, k * 7) * (1 - k * k) : 0;
        if (on > 0) still = true;
        wake.setMatrixAt(i, M.compose(V.set(b.x, water + 0.012, b.z), Q.setFromAxisAngle(UP, b.turn), S.set(Math.max(0.0001, b.r * on), 1, Math.max(0.0001, b.r * on * b.flat))));
      }
      wake.visible = still;
      if (still) wake.instanceMatrix.needsUpdate = true;
    },
    dispose() {
      group.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
      });
      for (const m of [paint, pour, seep, front, rain.material, bubbles.material, wake.material]) m.dispose();
    },
  };
}
