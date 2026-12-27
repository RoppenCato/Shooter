// The engine's smoke: rolled clouds with firm edges, a lit and a shadow side, that come apart in clean holes at the end. Round
// shapes, not see-through pictures: nothing to sort, no layers to blend. It goes straight up first, so that over the cars it is higher than any man's head, then
// off to the west.                                                                                                          Virgil, AD, 2026-12-27.
import * as T from 'three';
import { h2 } from './run.js';
const { PI, sin, cos, max, min, exp, floor } = Math, TAU = PI * 2;
/** every: seconds between two puffs; life: how long one lasts; balls: how many make one; up, over, off: its way. */
export const SMOKE = { every: 0.115, life: 5.4, balls: 3, up: 6.4, lift: 1.2, over: 2.6, fat: 2.3, lit: '#fff8ea', dark: '#a9b8c2', glow: 0.2 };
/** Where a puff of this age (seconds) is, from the stack's mouth, with the train at so many metres a second: [x, y, z, size]. */
export function way(a, speed, o = SMOKE) { const q = 1 - exp(-1.5 * a); return [-o.over * a ** 1.35 * 0.62, o.up * q + o.lift * a, speed * (a - (1 - exp(-3.2 * a)) / 3.2), 0.46 + o.fat * (a / o.life) ** 0.66]; }
export function makeSmoke({ dress, stack, speed, lean = false }) {
  const O = SMOKE, N = Math.ceil(O.life / O.every), B = lean ? 3 : O.balls, count = N * B, base = new T.IcosahedronGeometry(1, lean ? 1 : 2), g = new T.InstancedBufferGeometry(); const p = base.attributes.position; g.setAttribute('position', p); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(p.array), 3)); g.setAttribute('skyVis', new T.BufferAttribute(new Float32Array(p.count).fill(1), 1));
  const at = new T.InstancedBufferAttribute(new Float32Array(count * 4), 4), how = new T.InstancedBufferAttribute(new Float32Array(count * 4), 4); at.setUsage(T.DynamicDrawUsage); how.setUsage(T.DynamicDrawUsage); g.setAttribute('at', at); g.setAttribute('how', how); g.instanceCount = count;
  const m = dress(new T.MeshLambertMaterial({ color: O.lit })), prev = m.onBeforeCompile, key = m.customProgramCacheKey?.() ?? '', dark = { value: new T.Color(O.dark) }, glow = { value: O.glow };
  m.onBeforeCompile = (s, r) => {
    prev?.call(m, s, r); s.uniforms.smokeDark = dark; s.uniforms.smokeGlow = glow;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 at; attribute vec4 how; varying vec3 vBall; varying vec4 vHow; varying float vUp;')
      .replace('#include <begin_vertex>', `float turn = how.y * 0.9 + how.x * 6.0, co = cos( turn ), si = sin( turn );
vec3 q = position * ( 1.0 + 0.10 * sin( position.x * 3.1 + how.x * 40.0 ) * sin( position.y * 3.7 + how.x * 17.0 ) ); vBall = vec3( position.x, position.y * co - position.z * si, position.y * si + position.z * co ) + how.x * 13.0; vHow = how; vUp = position.y;
vec3 transformed = at.xyz + q * at.w; vSkyVis = skyVis; vSnowAt = transformed;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vBall; varying vec4 vHow; varying float vUp; uniform vec3 smokeDark; uniform float smokeGlow;
float rag( vec3 p ) { return ( sin( p.x * 2.3 + 1.7 * sin( p.y * 2.1 ) ) * sin( p.y * 2.7 + 1.3 * sin( p.z * 2.7 ) ) * sin( p.z * 2.4 + 1.9 * sin( p.x * 1.9 ) ) + 0.25 * sin( p.x * 6.1 + p.z * 3.0 ) * sin( p.y * 7.3 + p.x * 2.0 ) ) * 0.42 + 0.5; }`)
      .replace('#include <map_fragment>', `if ( vHow.z > 0.0 && rag( vBall ) < vHow.z ) discard;
diffuseColor.rgb = mix( smokeDark, diffuseColor.rgb, smoothstep( -0.5, -0.38, vUp ) * 0.5 + smoothstep( 0.05, 0.17, vUp ) * 0.5 );`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * smokeGlow;');
  };
  m.customProgramCacheKey = () => `${key}-trainsmoke`; const mesh = new T.Mesh(g, m); mesh.frustumCulled = false; mesh.name = 'train:smoke'; mesh.castShadow = false; mesh.receiveShadow = false;
  const A = at.array, H = how.array, put = (i, x, y, z, r, seed, age, gone) => { A[i * 4] = x; A[i * 4 + 1] = y; A[i * 4 + 2] = z; A[i * 4 + 3] = r; H[i * 4] = seed; H[i * 4 + 1] = age; H[i * 4 + 2] = gone; };
  function update(gone) {
    const t = gone / speed, k = t / O.every, whole = floor(k), part = k - whole; let i = 0;
    for (let n = 0; n < N; n++) { const id = whole - n, a = (n + part) * O.every, f = a / O.life, w = way(a, speed), r = w[3] * (0.86 + 0.28 * h2(id, 4)), wob = min(1, a * 1.4), x = stack[0] + w[0] + (h2(id, 1) - 0.5) * r * 0.5 * wob, y = stack[1] + w[1] + (h2(id, 2) - 0.5) * r * 0.5 * wob, z = stack[2] + w[2], out = max(0, (f - 0.6) / 0.4) ** 1.2 * 0.34, less = 1 - max(0, (f - 0.55) / 0.45) ** 1.7; for (let b = 0; b < B; b++) { const R = (q) => h2(id * 5 + b, q * 11 + 3), an = R(1) * TAU, el = R(2) * 1.9 - 0.75, d = b ? r * 0.74 * less : 0, s = b ? 0.42 + R(3) * 0.3 : 0.86; put(i++, x + cos(an) * d * 0.9, y + sin(el) * d * 0.8, z + sin(an) * d, max(0.001, r * s * less), h2(id, b + 20), a, f > 0.6 ? out : 0); } }
    at.needsUpdate = how.needsUpdate = true;
  }
  update(0); return { mesh, update, dispose() { g.dispose(); base.dispose(); m.dispose(); } };
}
void PI;
