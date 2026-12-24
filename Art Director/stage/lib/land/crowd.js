// Many small things of many shapes in one draw. Every shape's corners lie in one picture; a thing is a few slices of it, each
// with its place, its tint and how much of the sky it sees. Used by the plants (land.js) and the town's things (dress.js).
// Virgil, AD, 2026-12-24.
import * as THREE from 'three';

const MOVE = `
        mat3 turned = mat3(instanceMatrix); float s2 = max(dot(turned[0], turned[0]), 1e-4), tall = max(0.0, transformed.y) * sqrt(s2); vec3 root = instanceMatrix[3].xyz; float ph = root.x * 0.37 + root.z * 0.29;
        float gust = 0.55 + 0.45 * sin(uT * 0.31 + root.x * 0.05 + root.z * 0.04); vec3 go = vec3(1.0, 0.0, 0.55) * (sin(uT * 1.6 + ph) + 0.45 * sin(uT * 4.1 + ph * 1.7 + transformed.x * 5.0)) * 0.05 * gust * tall;
        vec3 spot = root + turned * vec3(transformed.x, 0.0, transformed.z); vec2 off = spot.xz - uFeet.xz; float len = length(off), push = (1.0 - smoothstep(0.15, 0.75, len)) * step(abs(root.y - uFeet.y), 1.2) * min(tall, 0.8); go.xz += off / max(len, 0.05) * push * 0.75; go.y -= push * 0.35;
        float since = uT - uHit.w; if (since < 1.4) { float k = (1.0 - smoothstep(0.5, 1.3, distance(root.xz, uHit.xz))) * exp(-since * 3.4); go += vec3(sin(since * 34.0 + transformed.y * 9.0), 0.0, cos(since * 29.0 + transformed.x * 9.0)) * k * 0.10 * tall; }
        if (wayOf >= 0.0) transformed += transpose(turned) * go * wayOf / s2;
        else { float w = -wayOf, puff = 0.35 + 0.65 * gust, near = since < 1.6 ? (1.0 - smoothstep(0.6, 2.2, distance(root.xz, uHit.xz))) * exp(-since * 2.6) : 0.0; transformed.z += w * ((0.5 + 0.5 * sin(uT * 1.3 + ph)) * 0.22 * puff + 0.07 * puff * sin(uT * 3.1 + transformed.x * 4.0 + transformed.y * 2.2 + ph) + near * 0.3 * sin(since * 16.0 + transformed.y * 3.0)); transformed.x += w * 0.03 * sin(uT * 2.3 + transformed.y * 3.0); }`;
/** The one paint of all plants: flat colours in steps of light, both sides of a leaf the same, moved by the wind.
 *  `material` paints a shape of its own; near, far and shade read their shapes out of one picture (see Drawn below). */
export function crowdPaint({ stepped = null, skyLit = null } = {}) {
  const u = { uT: { value: 0 }, uFeet: { value: new THREE.Vector3(0, -99, 0) }, uEye: { value: new THREE.Vector3() }, uHit: { value: new THREE.Vector4(0, -99, 0, -99) }, uNear: { value: 30 }, uShapes: { value: null }, uGlow: { value: 0 } };
  const flat = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize( vNormal );\nvec3 nonPerturbedNormal = normal;'); };
  const pull = (s, kind) => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec2 shape; varying float vGlow; uniform highp sampler2D uShapes; uniform float uT, uNear; uniform vec3 uFeet, uEye; uniform vec4 uHit;
      vec4 cut(int k) { int i = int(shape.x + 0.5) + gl_VertexID; return texelFetch(uShapes, ivec2(i % ${WIDE}, (i / ${WIDE}) * 2 + k), 0); }`)
    .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = cut(1).xyz;')
    .replace('#include <color_vertex>', 'float ink = cut(0).w; vColor.rgb = vec3(mod(ink, 256.0), mod(floor(ink / 256.0), 256.0), floor(ink / 65536.0)) / 255.0; vColor.rgb *= vColor.rgb;\n#ifdef USE_INSTANCING_COLOR\n vColor.rgb *= instanceColor.rgb;\n#endif')
    .replace('#include <begin_vertex>', `#include <begin_vertex>\n transformed = cut(0).xyz; float wayOf = cut(1).w; vGlow = step(4.0, wayOf); wayOf *= 1.0 - vGlow; ${MOVE}
      if (float(gl_VertexID) > shape.y - 0.5${kind === 'far' ? ' || distance(root.xz, uEye.xz) < uNear' : ''}) transformed = vec3(0.0);`); };
  const shaded = skyLit ? skyLit(new THREE.MeshLambertMaterial()).onBeforeCompile : null;
  const make = (kind) => { const light = (s) => (shaded && kind !== 'alone' ? shaded(s) : stepped?.(s)); const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); m.name = `plants:${kind}`; m.onBeforeCompile = (s) => { if (kind === 'alone') s.vertexShader = s.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\n vColor.rgb = color.rgb * color.rgb;'); else { pull(s, kind); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGlow; uniform float uGlow;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vColor.rgb * vGlow * uGlow;'); } flat(s); light(s); }; m.customProgramCacheKey = () => `plants-${kind}-${skyLit && kind !== 'alone' ? 'sky' : stepped ? 'steps' : 'smooth'}`; return m; };
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); depth.onBeforeCompile = (s) => pull(s, 'shade'); depth.customProgramCacheKey = () => 'plants-shade';
  return { u, material: make('alone'), near: make('near'), far: make('far'), depth };
}
const WIDE = 2048;
/** A corner's `way`: 0 stands still, up to 1 how much the wind moves it, under 0 a cloth hanging from its top, 9 a light (uGlow: how strong). */
/** Every shape's corners in one picture, so plants of all kinds are drawn together: a plant says where its shape begins and
 *  how many corners it has. Two dots a corner: the place and the colour; the light's way and how much the wind moves it. */
export class Shapes {
  constructor() { this.parts = []; this.n = 0; }
  add(p, core = false) { const n = (core ? p.core.length : p.pos.length) / 3, at = this.n; this.parts.push({ p, core, at, n }); this.n += n; return [at, n]; }
  texture() { const rows = Math.ceil(this.n / WIDE) * 2, d = new Float32Array(WIDE * rows * 4), b = (v) => Math.round(Math.sqrt(Math.min(1, Math.max(0, v))) * 255); for (const { p, core, at, n } of this.parts) for (let i = 0; i < n; i++) { const k = at + i, a = (Math.floor(k / WIDE) * 2 * WIDE + (k % WIDE)) * 4, e = a + WIDE * 4, A = core ? p.core : p.pos; d[a] = A[i * 3]; d[a + 1] = A[i * 3 + 1]; d[a + 2] = A[i * 3 + 2]; if (core) { d[e + 1] = 1; d[e + 3] = 0.5; continue; } d[a + 3] = b(p.col[i * 3]) + b(p.col[i * 3 + 1]) * 256 + b(p.col[i * 3 + 2]) * 65536; d[e] = p.nor[i * 3]; d[e + 1] = p.nor[i * 3 + 1]; d[e + 2] = p.nor[i * 3 + 2]; d[e + 3] = p.way[i]; } const t = new THREE.DataTexture(d, WIDE, rows, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return t; }
}
/** A draw of up to `cap` plants with up to `corners` corners each. */
export function drawn(material, corners, cap, name) { const g = new THREE.InstancedBufferGeometry(); for (const n of ['position', 'normal', 'color']) g.setAttribute(n, new THREE.BufferAttribute(new Uint8Array(corners * 4), 4)); /* not read, but three.js looks whether they are there */ const m = new THREE.InstancedMesh(g, material, cap); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3); g.setAttribute('shape', new THREE.InstancedBufferAttribute(new Float32Array(cap * 2), 2)); g.setAttribute('skyVis', new THREE.InstancedBufferAttribute(new Float32Array(cap).fill(1), 1)); m.frustumCulled = false; m.name = name; m.count = 0; return m; }

/** Things drawn together. room: how many slices it can hold; size: corners in a slice. */
export class Crowd {
  constructor(material, size, room, name) { this.size = size; this.mesh = drawn(material, size, room, name); this.room = room; }
  static slices(shape, size) { return Math.ceil(shape[1] / size); }
  /** Puts one in: m its place (16 numbers), c its tint, sky what it sees of the sky. Gives the first of its slices, or -1 when full. */
  put(shape, m, c, sky = 1) { const [from, n] = shape, first = this.mesh.count; if (first + Math.ceil(n / this.size) > this.room) return -1; for (let o = 0; o < n; o += this.size) this.set(this.mesh.count++, from + o, Math.min(this.size, n - o), m, c, sky); return first; }
  set(i, from, n, m, c, sky) { const M = this.mesh, H = M.geometry.attributes; M.instanceMatrix.array.set(m, i * 16); if (c) M.instanceColor.array.set(c, i * 3); H.shape.array[i * 2] = from; H.shape.array[i * 2 + 1] = n; if (sky !== undefined) H.skyVis.array[i] = sky; }
  /** Takes one away again. */
  drop(first, shape) { for (let k = 0; k < Math.ceil(shape[1] / this.size); k++) this.mesh.geometry.attributes.shape.array[(first + k) * 2 + 1] = 0; this.sent(first, Math.ceil(shape[1] / this.size)); }
  sent(first = 0, n = this.mesh.count - first) { const M = this.mesh; for (const a of [M.instanceMatrix, M.instanceColor, M.geometry.attributes.shape, M.geometry.attributes.skyVis]) { a.addUpdateRange(first * a.itemSize, n * a.itemSize); a.needsUpdate = true; } }
  dispose() { this.mesh.geometry.dispose(); this.mesh.dispose(); }
}
