// The land that runs past the Noon Train, "The lady" (Robin's pick, 2026-12-27): golden grass in flat fields of colour, a river with cottonwoods to the west,
// sage, rabbit brush, yucca and pear, low swells out to the mesas. It is the same again after 480 metres; the plants over it each have a length of their
// own after which they come round, and come round where nobody sees it, so the eye finds no repeat.                          Virgil, AD, 2026-12-27.
import * as T from 'three';
import { grow } from '../land/plants.js';
import { Plant } from '../land/leaf.js';
import { h2, wrap } from './run.js';
const { PI, sin, cos, abs, min, max, floor, hypot } = Math, P = 480, TAU = PI * 2, sm = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Smooth noise, 0 to 1, the same again after nx, nz whole steps. */
const pn = (x, z, nx, nz) => { const xi = floor(x), zi = floor(z), fx = x - xi, fz = z - zi, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz), m = (a, n) => ((a % n) + n) % n, x0 = m(xi, nx), x1 = m(xi + 1, nx), z0 = m(zi, nz), z1 = m(zi + 1, nz), a = h2(x0, z0), b = h2(x1, z0), c = h2(x0, z1), d = h2(x1, z1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
/** Where the river runs, and how wide half of it is. */
export const river = (z) => -37 + sin((z / P) * TAU) * 9 + sin((z / P) * TAU * 3 + 1) * 4, wide = (z) => 4.6 + sin((z / P) * TAU * 2 + 0.6) * 1.1 + sin((z / P) * TAU * 7) * 0.5;
const WATER = -1.15;
/** How high the land lies: flat beside the track (the rules have their ground there), low swells beyond it, the river's bed. */
export function height(x, z) {
  const ax = abs(x), bank = ax <= 2.0 ? 0.07 : ax < 3.2 ? 0.07 * (1 - (ax - 2.0) / 1.2) : 0; if (ax < 13) return bank;
  const swell = (pn(x / 60 + 40, z / 60, 4096, P / 60) - 0.42) * 4.2 + (pn(x / 20 + 90, z / 20, 4096, P / 20) - 0.5) * 0.9, hills = sm(140, 700, ax) * (pn(x / 160 + 9, z / 120, 4096, P / 120) * 26 - 3), y = sm(13, 60, ax) * swell + hills, d = abs(x - river(z)), w = wide(z);
  return d < w + 13 ? max(WATER, y * sm(w + 3, w + 13, d) + (WATER - 0.7) * (1 - sm(w - 1.6, w + 5.5, d))) : y;
}

/** Two sheets of noise in one small picture, for the ground's fields of colour; it runs round both ways. */
function fields() { const N = 512, d = new Uint8Array(N * N * 4); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i / N, z = j / N, o = (j * N + i) * 4, f = (a, b, k) => pn(x * a + k * 17, z * b + k * 31, a, b); const v = f(22, 10, 1) * 0.62 + f(48, 24, 2) * 0.25 + f(120, 60, 3) * 0.13; d[o] = 255 * min(1, max(0, (v - 0.5) * 1.75 + 0.5)); d[o + 1] = 255 * (f(64, 40, 4) * 0.6 + f(160, 120, 5) * 0.4); d[o + 2] = 255 * f(34, 8, 6); d[o + 3] = 255; } const t = new T.DataTexture(d, N, N, T.RGBAFormat); Object.assign(t, { wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, magFilter: T.LinearFilter, minFilter: T.LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 4, needsUpdate: true }); return t; }
const lin = (h) => { const c = new T.Color(h); return `vec3( ${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)} )`; };
/** The colours of the land. */
export const LAND = { grass: ['#b0873f', '#c0994a', '#cba653', '#b88f45', '#d8b866'], dirt: ['#bd9660', '#caa56c', '#d6b47e'], gravel: ['#a58c66', '#b89c72', '#94795a'], bank: '#a58452', green: ['#8f8f49', '#a59a4e', '#7c8648'], water: ['#3f8a99', '#5aa6ad', '#8cc6c2'], tie: '#7a6450' };
function groundMat(dress, field, time) {
  const m = dress(new T.MeshLambertMaterial()), prev = m.onBeforeCompile, key = m.customProgramCacheKey?.() ?? '';
  m.onBeforeCompile = (s, r) => {
    prev?.call(m, s, r); s.uniforms.landField = { value: field }; s.uniforms.landTime = time;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 bank; varying vec3 vLand; varying vec2 vBank;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLand = position; vBank = bank;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
uniform sampler2D landField; uniform float landTime; varying vec3 vLand; varying vec2 vBank;
float edgeOf( float at, float v ) { float w = max( fwidth( v ), 0.0005 ); return smoothstep( at - w, at + w, v ); }
vec3 five( vec3 a, vec3 b, vec3 c, vec3 d, vec3 e, float v ) { vec3 q = mix( a, b, edgeOf( 0.26, v ) ); q = mix( q, c, edgeOf( 0.42, v ) ); q = mix( q, d, edgeOf( 0.58, v ) ); return mix( q, e, edgeOf( 0.74, v ) ); }
vec3 three( vec3 a, vec3 b, vec3 c, float v ) { return mix( mix( a, b, edgeOf( 0.4, v ) ), c, edgeOf( 0.6, v ) ); }`).replace('#include <map_fragment>', `
{
  vec2 g = vLand.xz / ${P.toFixed(1)}; vec4 a = texture2D( landField, g ), b = texture2D( landField, g * 6.0 + 0.37 ), c = texture2D( landField, g * 23.0 + 0.11 ); float ax = abs( vLand.x ), far = length( vLand.xz - cameraPosition.xz );
  vec3 land = five( ${LAND.grass.map(lin).join(', ')}, a.r * 0.8 + b.r * 0.2 );
  land = mix( land, land * vec3( 1.1, 1.08, 1.0 ), edgeOf( 0.62, b.r ) * 0.7 );
  float bare = 4.1 + ( a.g - 0.5 ) * 5.0 + ( b.g - 0.5 ) * 2.2 + ( c.g - 0.5 ) * 0.7;
  land = mix( land, three( ${LAND.dirt.map(lin).join(', ')}, b.r * 0.6 + c.r * 0.4 ), max( 1.0 - edgeOf( 0.0, ax - bare ), edgeOf( 0.80, a.b * 0.7 + b.g * 0.3 ) * ( 1.0 - edgeOf( 0.0, 14.0 - vBank.x ) ) * step( 9.0, ax ) ) );
  float stones = 2.35 + ( b.g - 0.5 ) * 0.7 + ( c.g - 0.5 ) * 0.5; land = mix( land, three( ${LAND.gravel.map(lin).join(', ')}, c.r * 0.5 + texture2D( landField, g * 90.0 ).r * 0.5 ), 1.0 - edgeOf( 0.0, ax - stones ) );
  land = mix( land, ${lin(LAND.tie)}, ( 1.0 - edgeOf( 1.5, ax ) ) * smoothstep( 60.0, 110.0, abs( vLand.z - cameraPosition.z ) ) * 0.55 );
  float d = vBank.x - vBank.y; // so far from the water's edge
  land = mix( land, three( ${LAND.green.map(lin).join(', ')}, b.r * 0.5 + c.r * 0.5 ), 1.0 - edgeOf( 0.0, d - 5.5 - ( b.g - 0.5 ) * 7.0 ) );
  land = mix( land, ${lin(LAND.bank)}, 1.0 - edgeOf( 0.0, d - 1.3 - ( c.g - 0.5 ) * 1.6 ) );
  float wet = 1.0 - edgeOf( 0.0, d - ( c.g - 0.5 ) * 0.5 ), flow = texture2D( landField, vec2( vLand.x / 40.0 + 0.02 * sin( landTime * 0.7 + vLand.z * 0.2 ), vLand.z / 230.0 - landTime * 0.012 ) ).r;
  land = mix( land, three( ${LAND.water.map(lin).join(', ')}, flow * 0.85 + 0.12 * edgeOf( -1.1, d ) ), wet );
  diffuseColor.rgb = land;
}`);
  };
  m.customProgramCacheKey = () => `${key}-trainland`; return m;
}
/** One length of ground: fine by the track and the river, wide squares far off. */
function ground(reach) {
  const xs = [-0, 2.0, 3.2, 5, 8, 13, 17, 21, 25, 29, 33, 37, 41, 45, 49, 53, 57, 61, 65, 70, 76, 84, 94, 108, 126, 150, 180, 220, 270, 330, 400, 480, 580, 700, 820, reach], X = [...xs.slice(1).map((v) => -v).reverse(), ...xs].filter((v) => v < 0 || v < 34 || xs.indexOf(v) % 2 === 1 || v > 80), Z = 96, dz = P / Z, nx = X.length, nz = Z + 1, pos = new Float32Array(nx * nz * 3), nor = new Float32Array(nx * nz * 3), bank = new Float32Array(nx * nz * 2), sky = new Float32Array(nx * nz).fill(1);
  for (let j = 0, i = 0; j < nz; j++) for (let k = 0; k < nx; k++, i++) { const x = X[k], z = j * dz, e = x > -100 && x < 100 ? 1.2 : 8, h = (a, b) => height(a, b), a = (h(x + e, z) - h(x - e, z)) / (2 * e), b = (h(x, z + e) - h(x, z - e)) / (2 * e), l = hypot(a, 1, b), flat = abs(x) < 13; pos.set([x, h(x, z), z], i * 3); nor.set(flat ? [0, 1, 0] : [-a / l, 1 / l, -b / l], i * 3); bank.set([abs(x - river(z)), wide(z)], i * 2); }
  const ix = new Uint16Array((nx - 1) * Z * 6); let t = 0; for (let j = 0; j < Z; j++) for (let k = 0; k < nx - 1; k++) { const a = j * nx + k, b = a + 1, c = a + nx, d = c + 1; ix.set((j + k) % 2 ? [a, c, b, b, c, d] : [a, c, d, a, d, b], t); t += 6; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('bank', new T.BufferAttribute(bank, 2)); g.setAttribute('skyVis', new T.BufferAttribute(sky, 1)); g.setIndex(new T.BufferAttribute(ix, 1)); g.computeBoundingSphere(); return g;
}

// ---- what grows on it
const ink = (h) => { const c = new T.Color(h); return [c.r, c.g, c.b]; };
/** A cottonwood of few triangles: a forked trunk under heaps of leaf, taller than wide, each heap a rough ball with points standing out of it. */
function cottonwood(seed) {
  const p = new Plant(), R = (k) => h2(seed * 97 + k, 31), bark = ink('#7a6248'), bark1 = ink('#a08763'), dark = ink('#4d6a35'), lit = ink('#a3b257'), mid = ink('#7a9145'); p.w = 0; p.stem([[0, -0.3, 0], [0.15, 1.3, 0.05], [0.0, 2.6, 0]], 0.34, 0.24, bark, bark1, 6); for (const [a, l, h] of [[R(1) * 6, 1.3, 4.6], [R(1) * 6 + 2.3, 1.5, 5.2], [R(1) * 6 + 4.2, 1.0, 5.6]]) p.stem([[0, 2.1, 0], [cos(a) * l * 0.5, 3.3, sin(a) * l * 0.5], [cos(a) * l, h, sin(a) * l]], 0.18, 0.07, bark, bark1, 4); p.w = 0.35; let n = 0; const rnd = () => R(++n + 50);
  const L = [[0.1, 8.0, 0, 1.35], [0, 6.3, 0, 1.8]]; for (let i = 0; i < 3; i++) { const a = i * 2.09 + R(9) * 6, q = 1.3 + rnd() * 0.4; L.push([cos(a) * q, 6.4 + rnd() * 0.9, sin(a) * q, 1.2 + rnd() * 0.35]); } for (let i = 0; i < 4; i++) { const a = i * 1.57 + R(11) * 6, q = 1.75 + rnd() * 0.6; L.push([cos(a) * q, 4.0 + rnd() * 1.0, sin(a) * q, 1.15 + rnd() * 0.4]); } for (const [x, y, z, r] of L) p.lump([x, y, z], r, [1.05, 0.92, 1.05], dark, { detail: 1, rough: 0.26, rnd, soft: true, top: lit });
  for (const [x, y, z, r] of L) for (let i = 0; i < 6; i++) { const a = i * 2.4 + rnd(), e = -0.45 + rnd() * 1.6, d = [cos(a) * cos(e), sin(e), sin(a) * cos(e)], b = [x + d[0] * r * 0.96, y + d[1] * r * 0.86, z + d[2] * r * 0.96]; p.leaf(b, d, r * 0.42, r * 0.34, mid, d[1] > 0.2 ? lit : mid, [d[0], d[1] + 0.4, d[2]], [d[2], 0.3, -d[0]], 0.45); } return p;
}
/** Grass: a patch r metres wide of so many tufts, five blades to each, leaning out of it; the foot has the ground's own colour, so it grows out of it, the tips are pale straw. */
function clump(seed, tufts, r, h, wide, foot = '#b58c42', tips = ['#f3dfa0', '#ead084', '#dfbf6a', '#cfb468'], n = 5) {
  const p = new Plant(); p.w = 1; for (let k = 0; k < tufts; k++) { const Q = (q) => h2(k * 11 + q, seed * 57 + 5), a0 = Q(1) * TAU, q = Math.sqrt((k + Q(2)) / tufts) * r, x = cos(a0 * 1 + k * 2.4) * q, z = sin(a0 * 1 + k * 2.4) * q, big = 0.7 + 0.5 * Q(3), c = tips[floor(Q(4) * tips.length)];
    for (let i = 0; i < n; i++) { const R = (e) => h2(i * 9 + e, k * 31 + seed * 7), e = (i / n) * TAU + Q(5) * 6 + (R(1) - 0.5) * 0.7, mid = i === 0 ? 0.3 : 1, tall = h * big * (i === 0 ? 1.15 : 0.62 + 0.4 * R(2)), lean = tall * (0.3 + 0.4 * R(3)) * mid, w = wide * (0.8 + 0.5 * R(4)), fx = x + cos(e) * wide * 0.9 * mid, fz = z + sin(e) * wide * 0.9 * mid, sx = -sin(e) * w, sz = cos(e) * w; p.tri([fx - sx, 0, fz - sz], [fx + sx, 0, fz + sz], [fx + cos(e) * lean, tall, fz + sin(e) * lean], ink(foot), ink(foot), ink(c), [cos(e) * 0.45, 1, sin(e) * 0.45]); } } return p;
}
/** A shape seen from far: eight pointed leaves, foot and tip in two colours. */
const speck = (foot, tip, r, h) => { const p = new Plant(); p.w = 0.4; for (let i = 0; i < 8; i++) { const a = i * 2.4, e = 0.25 + ((i * 3) % 8) / 7 * 1.0, d = [cos(a) * cos(e), sin(e), sin(a) * cos(e)], w = r * 0.34, s = [-sin(a) * w, w * 0.15, cos(a) * w], f = [cos(a) * r * 0.15, 0.02, sin(a) * r * 0.15]; p.tri([f[0] - s[0], f[1], f[2] - s[2]], [f[0] + s[0], f[1] + s[1], f[2] + s[2]], [d[0] * r, d[1] * h, d[2] * r], ink(foot), ink(foot), ink(tip), [d[0] * 0.7, d[1] + 0.5, d[2] * 0.7]); } return p; };
const VERT = `attribute vec4 at; attribute vec4 how; attribute float way; uniform vec4 rideU; uniform vec2 reachU; uniform float rideTime;`;
/** Many of one plant. at: x, y, z along its own length, size; how: turn (cos, sin), shade, height. The land's run and the eye put each where it is seen. */
function plantMat(dress, shared, reach) {
  const m = dress(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })), prev = m.onBeforeCompile, key = m.customProgramCacheKey?.() ?? '';
  m.onBeforeCompile = (s, r) => {
    prev?.call(m, s, r); Object.assign(s.uniforms, shared, { reachU: { value: reach } });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${VERT}`).replace('#include <color_vertex>', '#include <color_vertex>\nvColor.rgb *= how.z;').replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3( how.x * normal.x + how.y * normal.z, normal.y, - how.y * normal.x + how.x * normal.z );').replace('#include <begin_vertex>', `
float runZ = mod( at.z + rideU.x - rideU.y + reachU.x, reachU.x * 2.0 ) - reachU.x + rideU.y;
float gap = abs( runZ - rideU.y ), big = at.w * ( 1.0 - smoothstep( reachU.y * 0.8, reachU.y, gap ) );
vec3 q = position * big; q.y *= how.w; vec3 transformed = vec3( how.x * q.x + how.y * q.z + at.x, q.y + at.y, - how.y * q.x + how.x * q.z + runZ );
float gust = sin( rideTime * 2.3 + at.x * 0.31 + runZ * 0.17 ) * 0.5 + sin( rideTime * 5.1 + at.z ) * 0.22, close = ( 1.0 - smoothstep( 4.0, 9.0, abs( at.x ) ) ) * step( abs( runZ ), 86.0 );
transformed.x += way * position.y * big * ( 0.12 * gust + 0.1 ); transformed.z -= way * position.y * big * close * ( 0.45 + 0.35 * gust );
vSkyVis = skyVis; vSnowAt = transformed;`);
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0')); // a blade is as light from behind as from the front
  };
  m.customProgramCacheKey = () => `${key}-trainplant`; return m;
}
function geo(p, list) { for (let i = 0; i < p.core.length; i++) if (p.core[i]) for (let k = 0; k < 3; k++) p.col[i * 3 + k] = Math.min(1, p.col[i * 3 + k] * 1.9 + 0.03); /* the dark heart of a bush is not black in this sun */ const g = new T.InstancedBufferGeometry(), n = p.pos.length / 3; g.setAttribute('position', new T.BufferAttribute(new Float32Array(p.pos), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(p.nor), 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(p.col), 3)); g.setAttribute('way', new T.BufferAttribute(new Float32Array(p.way), 1)); g.setAttribute('skyVis', new T.BufferAttribute(new Float32Array(n).fill(1), 1)); const A = new Float32Array(list.length * 4), B = new Float32Array(list.length * 4); list.forEach((q, i) => { A.set([q.x, q.y, q.z, q.s], i * 4); B.set([cos(q.a), sin(q.a), q.t, q.h ?? 1], i * 4); }); g.setAttribute('at', new T.InstancedBufferAttribute(A, 4)); g.setAttribute('how', new T.InstancedBufferAttribute(B, 4)); g.instanceCount = list.length; return g; }

/** Gives { group, update(gone, t, eye), dispose() }. dress: the game's rule for the fill light (skyLit). */
export function makeLand({ dress, reach = 960, lean = false }) {
  const group = new T.Group(), own = [], time = { value: 0 }, shared = { rideU: { value: new T.Vector4() }, rideTime: time }, field = fields(), G = ground(reach), mat = groundMat(dress, field, time), tiles = []; own.push(field, G, mat); group.name = 'train:land';
  for (let k = -3; k <= 1; k++) { const o = new T.Mesh(G, mat); o.receiveShadow = true; o.name = 'train:ground'; o.userData.k = k; tiles.push(o); group.add(o); }
  let seed = 1; const k = lean ? 0.45 : 1; const strew = (n, lo, hi, long, size, { shade = 0.16, clear = 1.5, thin = 1, side = 0, patch = 0 } = {}) => { const out = [], id = seed++; for (let i = 0; i < n * k; i++) { const R = (q) => h2(i * 13 + q, id * 101), sgn = side || (R(1) < 0.5 ? -1 : 1), x = sgn * (lo + (hi - lo) * R(2) ** thin), z = R(3) * long, d = abs(x - river(z)); if (d < wide(z) + clear || abs(x - 8.4) < 0.4) continue; if (patch && pn(x / 24 + 50, z / 24, 4096, long / 24) < patch) continue; const v = 1 - shade / 2 + R(4) * shade; out.push({ x, y: height(x, z % P) - 0.03, z, s: size[0] + (size[1] - size[0]) * R(5), a: R(6) * TAU, t: v, h: 0.85 + R(7) * 0.35 }); } return out; };
  const add = (name, p, list, long, far, shadow = false) => { const g = geo(p, list), m = plantMat(dress, shared, new T.Vector2(long / 2, Math.min(far, long / 2))), o = new T.Mesh(g, m); o.frustumCulled = false; o.receiveShadow = shadow; o.name = `train:${name}`; own.push(g, m); group.add(o); return o; };
  // the grass: thick by the track, thinner and larger farther out; nothing on the gravel
  add('grass', clump(1, 4, 0.85, 0.52, 0.055), strew(2300, 3.4, 27, 240, [0.75, 1.35], { thin: 1.1 }), 240, 118, true); add('grass2', clump(2, 3, 0.8, 0.44, 0.05), strew(2000, 3.6, 40, 240, [0.8, 1.5], { thin: 1.15 }), 240, 118, true); add('bunch', grow('bunch', 2, true), strew(360, 3.9, 50, 240, [0.8, 1.5], { thin: 1.3 }), 240, 118, true);
  add('grass3', clump(3, 3, 1.6, 0.66, 0.14, undefined, undefined, 3), strew(3600, 24, 125, 480, [0.9, 1.7], { thin: 1.15, shade: 0.24 }), 480, 235);
  // brush
  add('sage', grow('sage', 2, true), strew(210, 5, 85, 480, [0.8, 1.7], { thin: 1.3 }), 480, 235); add('chamisa', grow('chamisa', 4, true), strew(170, 5, 80, 480, [0.75, 1.5], { thin: 1.25 }), 480, 235); add('yucca', grow('yucca', 5, true), strew(230, 4.8, 75, 480, [0.9, 1.9], { thin: 1.2 }), 480, 235); add('pear', grow('pricklypear', 3, true), strew(60, 5.5, 46, 480, [0.9, 1.6]), 480, 235);
  add('stones', grow('stones', 2, true), strew(300, 2.3, 9, 240, [0.35, 1.1], { thin: 1.5, shade: 0.4 }), 240, 100, true);
  // far off, points of colour
  add('dots', speck('#56604a', '#8fa08a', 1.0, 0.95), strew(1100, 70, 360, 960, [1.0, 2.3], { thin: 1.3, shade: 0.3 }), 960, 470); add('dots2', speck('#8a7438', '#e2bf58', 0.9, 0.85), strew(800, 60, 330, 960, [0.9, 2.0], { thin: 1.3, shade: 0.24 }), 960, 470);
  // trees: along the water, a few alone on the swells
  const L = 1440, trees = (id, n) => { const out = []; for (let i = 0; i < n; i++) { const R = (q) => h2(i * 7 + q, id * 53), z = ((i + 0.15 + R(1) * 0.7) / n) * L, s = R(2) < 0.5 ? -1 : 1, x = river(z % P) + s * (wide(z % P) + 3.5 + R(3) * 8); out.push({ x, y: height(x, z % P) - 0.1, z, s: 0.8 + R(4) * 0.65, a: R(5) * TAU, t: 0.86 + R(6) * 0.26, h: 0.9 + R(7) * 0.3 }); } return out; };
  add('trees', cottonwood(1), trees(1, 26), L, 700); add('trees2', cottonwood(2), trees(2, 24), L, 700); add('junipers', grow('juniper', 2, true), strew(110, 60, 420, L, [1.0, 1.9], { thin: 1.2, shade: 0.24 }), L, 700);
  return { group, height, update(gone, t, eye) { time.value = t % 3600; const s = ((gone % P) + P) % P; for (const o of tiles) { o.position.z = s + o.userData.k * P; const a = o.position.z - eye.z; o.visible = a < reach && a + P > -reach; } shared.rideU.value.set(((gone % (P * 6)) + P * 6) % (P * 6), eye.z, 0, 0); }, dispose() { for (const o of own) o.dispose(); } };
}
void wrap;
