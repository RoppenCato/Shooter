// The gold star: three of them hide in every level (Robin, 2026-12-27: "add three golden stars to be found on each level").
// A cast star of 1880 as a badge maker would do it: five cut points with a ball on each, a second star raised on the first,
// a twisted ring and a stone in the middle. Its light is its own, in four steps of gold by the way each facet looks, so it is
// the same gold in a black cellar, in full sun and right beside a lamp; a dark edge holds it against bright sand.
//   const star = makeStar();  scene.add(star.root)          0.6 m across; root stands in its middle
//   star.update(t, dt, eye)     each frame: t the clock, eye the camera's place; it turns its face to him, rocks and glints
//   star.take()                 it is found: up, round, and gone in sparks. star.gone is true when that is over
//   star.reset()                there again, for a new start.   Shapes and paints are shared by all stars: nothing to let go
// Virgil, AD, 2026-12-27. Only three.js is needed.
import * as THREE from 'three';

const TAU = Math.PI * 2, R = 0.262, r = 0.112, SPARKS = 9;
let made = null;

function shapes() {
  const pos = [], tri = (a, b, c) => pos.push(...a, ...b, ...c), P = (a, d, z) => [Math.sin(a) * d, Math.cos(a) * d, z], rim = (k, s) => Array.from({ length: 10 }, (_, i) => [(i * TAU) / 10, (i % 2 ? r : R) * k * s]);
  const star = (k, base, apex, side) => { const e = rim(k, 1); for (let i = 0; i < 10; i++) { const [a, d] = e[i], [b, f] = e[(i + 1) % 10]; for (const s of side) { const A = P(a, d, s * base), B = P(b, f, s * base), C = [0, 0, s * apex]; s > 0 ? tri(C, B, A) : tri(C, A, B); } } };
  const band = (k, z0, z1) => { const e = rim(k, 1); for (let i = 0; i < 10; i++) { const [a, d] = e[i], [b, f] = e[(i + 1) % 10], A = P(a, d, z0), B = P(b, f, z0), C = P(b, f, z1), D = P(a, d, z1); tri(A, B, C); tri(A, C, D); } };
  star(1, 0.013, 0.050, [1, -1]); band(1, -0.013, 0.013);
  for (const s of [1, -1]) { star(0.66, 0.040, 0.084, [s]); band(0.66, s > 0 ? 0.012 : -0.040, s > 0 ? 0.040 : -0.012); }
  const put = (g, x, y, z, flip) => { const a = g.toNonIndexed().attributes.position; for (let i = 0; i < a.count; i++) pos.push(a.getX(i) + x, a.getY(i) + y, (flip ? -1 : 1) * a.getZ(i) + z); };
  for (let i = 0; i < 5; i++) { const a = (i * TAU) / 5; put(new THREE.SphereGeometry(0.037, 6, 3), Math.sin(a) * (R + 0.012), Math.cos(a) * (R + 0.012), 0); }
  const ring = new THREE.TorusGeometry(0.056, 0.0115, 4, 11), dome = new THREE.CylinderGeometry(0.020, 0.040, 0.020, 6).rotateX(Math.PI / 2);
  for (const s of [1, -1]) { put(ring.clone().rotateZ(s * 0.2), 0, 0, s * 0.070); put(s > 0 ? dome : dome.clone().rotateY(Math.PI), 0, 0, s * 0.082); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); g.computeBoundingSphere();
  const edge = []; { const e = Array.from({ length: 10 }, (_, i) => [(i * TAU) / 10, i % 2 ? r + 0.020 : R + 0.062]); for (let i = 0; i < 10; i++) for (const s of [1, -1]) { const [a, d] = e[i], [b, f] = e[(i + 1) % 10], A = P(a, d, 0), B = P(b, f, 0), C = [0, 0, s * 0.03]; edge.push(...(s > 0 ? [C, B, A] : [C, A, B]).flat()); } for (let i = 0; i < 5; i++) { const a = (i * TAU) / 5, o = new THREE.SphereGeometry(0.054, 6, 3).toNonIndexed().attributes.position; for (let k = 0; k < o.count; k++) edge.push(o.getX(k) + Math.sin(a) * (R + 0.012), o.getY(k) + Math.cos(a) * (R + 0.012), o.getZ(k)); } }
  const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute(edge, 3));
  return { g, h };
}
const GOLD = `
uniform float uT, uFlash; varying vec3 vN, vV, vP;
vec3 step4(float k) { vec3 deep = vec3(0.30, 0.115, 0.022), low = vec3(0.60, 0.26, 0.030), gold = vec3(1.00, 0.52, 0.055), pale = vec3(1.32, 0.98, 0.30); float w = fwidth(k) * 0.7 + 0.004;
  return mix(mix(mix(deep, low, smoothstep(0.10 - w, 0.10 + w, k)), gold, smoothstep(0.47 - w, 0.47 + w, k)), pale, smoothstep(0.90 - w, 0.90 + w, k)); }
void main() { vec3 n = normalize(vN), v = normalize(vV), key = normalize(vec3(-0.42, 0.72, 0.62)), h = normalize(key + v); float k = 0.62 * dot(n, key) + 0.42 * max(0.0, dot(n, h)) - 0.06; vec3 c = step4(k);
  float run = fract(uT * 0.27) * 3.4 - 1.2, q = (vP.x + vP.y * 0.55) * 2.6; c = mix(c, vec3(1.45, 1.26, 0.70), step(abs(q - run), 0.085) * step(0.0, k)); c = mix(c, vec3(1.5, 1.32, 0.8), uFlash); gl_FragColor = vec4(c, 1.0);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
function build() {
  const { g, h } = shapes(), U = { uT: { value: 0 } };
  const paint = () => new THREE.ShaderMaterial({ name: 'gold star', uniforms: { uT: U.uT, uFlash: { value: 0 } }, vertexShader: 'varying vec3 vN, vV, vP; void main() { vec4 q = modelViewMatrix * vec4(position, 1.0); vN = normalMatrix * normal; vV = -q.xyz; vP = position; gl_Position = projectionMatrix * q; }', fragmentShader: GOLD });
  const dark = new THREE.ShaderMaterial({ name: 'gold star edge', side: THREE.BackSide, vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'void main() { gl_FragColor = vec4(0.060, 0.016, 0.010, 1.0);\n#include <colorspace_fragment>\n}' });
  // its glow: a soft round and thin rays of their own lengths, all in one square that always looks at him
  const quad = new THREE.PlaneGeometry(1, 1), glow = () => new THREE.ShaderMaterial({ name: 'gold star glow', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: U.uT, uK: { value: 1 } },
    vertexShader: 'varying vec2 vU; uniform float uK; void main() { vU = uv * 2.0 - 1.0; vec4 c = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); c.xy += position.xy * 2.2 * (0.7 + 0.3 * uK); c.z -= 0.30; gl_Position = projectionMatrix * c; }',
    fragmentShader: `uniform float uT, uK; varying vec2 vU; float hash(float n) { return fract(sin(n * 91.7) * 4375.5); }
void main() { float d = length(vU); if (d > 1.0) discard; float a = atan(vU.x, vU.y) / ${TAU.toFixed(5)} * 11.0 + uT * 0.10, i = floor(a), f = abs(fract(a) - 0.5) * 2.0, len = 0.55 + 0.45 * hash(i) * (0.8 + 0.2 * sin(uT * 1.7 + i * 2.1)), ray = smoothstep(0.55 * (1.0 - d / len), 0.0, f) * step(d, len);
  float s = exp(-d * d * 9.0) * 0.26 + ray * 0.17 * (1.0 - d); gl_FragColor = vec4(vec3(1.0, 0.62, 0.17) * s * uK, 1.0);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
  // sparks: small four-pointed glints that come and go round it; when it is found they fly
  const s = new THREE.BufferGeometry(), at = [], who = [], idx = []; for (let i = 0; i < SPARKS; i++) { for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { at.push(x, y, 0); who.push(i); } idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); } s.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); s.setAttribute('who', new THREE.Float32BufferAttribute(who, 1)); s.setIndex(idx);
  const spark = () => new THREE.ShaderMaterial({ name: 'gold star sparks', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: U.uT, uOut: { value: 0 } },
    vertexShader: `attribute float who; varying vec2 vU; varying float vK; uniform float uT, uOut; float hash(float n) { return fract(sin(n * 78.23) * 9371.3); }
void main() { float life = uT * 0.55 + hash(who), n = floor(life), f = fract(life), a = hash(who + n * 3.1) * 6.283, b = hash(who * 2.7 + n) * 2.0 - 1.0; vec3 way = normalize(vec3(cos(a), b, sin(a))), c = way * (0.30 + 0.22 * hash(who + n * 7.7)) + vec3(0.0, 0.10 * f, 0.0); vK = sin(f * 3.1416);
  if (uOut > 0.0) { a = who / ${SPARKS}.0 * 6.283; way = vec3(cos(a), 0.45 + 0.8 * hash(who), sin(a)); float o = 1.0 - pow(1.0 - uOut, 2.4); c = way * (0.2 + 1.05 * o) - vec3(0.0, 0.9 * uOut * uOut, 0.0); vK = 1.35 * (1.0 - uOut * uOut); }
  vU = position.xy; vec4 q = modelViewMatrix * vec4(c, 1.0); q.xy += position.xy * 0.075 * vK; gl_Position = projectionMatrix * q; }`,
    fragmentShader: `varying vec2 vU; varying float vK; void main() { vec2 q = abs(vU); float s = 0.055 / (q.x * q.y * 9.0 + 0.05) * max(0.0, 1.0 - length(q)); gl_FragColor = vec4(vec3(1.3, 0.95, 0.42) * min(1.0, s) * clamp(vK, 0.0, 1.0), 1.0);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
  return { g, h, U, paint, dark, quad, glow, s, spark };
}

export function makeStar() {
  const M = (made ??= build()), root = new THREE.Group(), turn = new THREE.Group(), face = new THREE.Mesh(M.g, M.paint()), edge = new THREE.Mesh(M.h, M.dark), glow = new THREE.Mesh(M.quad, M.glow()), sparks = new THREE.Mesh(M.s, M.spark()), phase = Math.random() * 6;
  root.name = 'gold star'; for (const m of [glow, sparks]) { m.frustumCulled = false; m.renderOrder = 6; } face.castShadow = true; turn.add(face, edge); root.add(turn, glow, sparks); let took = -1; const at = new THREE.Vector3();
  return {
    root, triangles: (M.g.attributes.position.count + M.h.attributes.position.count) / 3,
    get gone() { return took >= 0.9; },
    take() { if (took < 0) took = 0; },
    reset() { took = -1; root.visible = true; turn.scale.setScalar(1); },
    update(t, dt, eye) {
      M.U.uT.value = t; root.getWorldPosition(at); const to = Math.atan2(eye.x - at.x, eye.z - at.z), far = Math.hypot(eye.x - at.x, eye.y - at.y, eye.z - at.z); sparks.visible = far < 45 || took >= 0; face.castShadow = far < 16;
      if (took < 0) { turn.position.y = Math.sin(t * 2 + phase) * 0.045; turn.rotation.set(0, to + Math.sin(t * 1.5 + phase) * 0.72, Math.sin(t * 1.1 + phase) * 0.06); glow.material.uniforms.uK.value = 0.92 + 0.08 * Math.sin(t * 2.6 + phase); glow.position.y = turn.position.y; face.material.uniforms.uFlash.value = 0; sparks.material.uniforms.uOut.value = 0; return true; }
      took += dt; const k = Math.min(1, took / 0.55), up = 1 - (1 - k) ** 3; // found: a whirl upwards, a flash, and only the sparks are left
      turn.position.y = 0.55 * up; turn.rotation.y += dt * (26 - 14 * k); turn.scale.setScalar(k < 0.25 ? 1 + k * 1.1 : Math.max(0.001, 1.275 * (1 - ((k - 0.25) / 0.75) ** 2))); face.material.uniforms.uFlash.value = Math.max(0, 1 - Math.abs(k - 0.12) * 5); glow.position.y = turn.position.y; glow.material.uniforms.uK.value = took < 0.12 ? 1 + took * 12 : Math.max(0, 2.4 * (1 - (took - 0.12) / 0.5)); sparks.material.uniforms.uOut.value = Math.min(1, took / 0.9);
      root.visible = took < 0.9; return took < 0.9;
    },
  };
}
