// Cut paper in the scene: a figure of { parts } becomes sheets with a thickness, a paint that takes the moon and the lamps in
// clean steps, a shadow from each sheet on the one behind it, and the motion of every part. For the stage: here every part is
// a draw of its own; the game draws a whole kind at once and moves it in the shader. Virgil, AD, 2026-12-27.
import * as THREE from 'three';
import { area } from './scissors.js';
export const LAMPS = 12; const TAU = Math.PI * 2;

export const light = { uMoonDir: { value: new THREE.Vector3(0, 1, 0) }, uMoon: { value: new THREE.Color() }, uSky: { value: new THREE.Color() }, uLow: { value: new THREE.Color() }, uLampAt: { value: Array.from({ length: LAMPS }, () => new THREE.Vector3(0, -99, 0)) }, uLampOf: { value: Array.from({ length: LAMPS }, () => new THREE.Color(0, 0, 0)) }, uReach: { value: 3.2 }, uHaze: { value: new THREE.Color() }, uThick: { value: 0.006 }, uGlowing: { value: 1.25 }, uSteps: { value: 5 } };
const VERT = `varying vec3 vW, vN, vP; varying float vEdge; attribute float edge; void main() { vP = position; vEdge = edge; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
const FRAG = `precision highp float; varying vec3 vW, vN, vP; varying float vEdge;
uniform vec3 uColor, uEdge, uBehind, uMoonDir, uMoon, uSky, uLow, uHaze; uniform vec3 uLampAt[${LAMPS}], uLampOf[${LAMPS}]; uniform float uSelf; uniform float uReach, uThick, uGlow, uGlowing, uSteps; uniform vec3 uAt;
float hash(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float soft(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float steps(float x, float n) { float s = x * n, w = min(fwidth(s) * 1.4, 0.5); return (floor(s) + smoothstep(1.0 - w, 1.0, fract(s))) / n; }
void main() {
  vec3 N = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0), c = mix(uColor, uEdge, vEdge), L = mix(uLow, uSky, N.y * 0.5 + 0.5) + uMoon * max(dot(N, uMoonDir), 0.0), W = vec3(0.0);
  for (int i = 0; i < ${LAMPS}; i++) { vec3 d = uLampAt[i] - vW; float r = length(d); W += uLampOf[i] * smoothstep(15.0, 3.0, r) / (1.0 + r * r / (uReach * uReach)) * (0.3 + 0.7 * max(dot(N, d / r), 0.0)); }
  float l = max(W.r, max(W.g, W.b)); W *= steps(l, uSteps) / max(l, 1e-4);
  float far = length(cameraPosition - vW), g = (soft(vP.xy * 190.0) * 0.6 + soft(vP.xy * vec2(26.0, 41.0)) * 0.4 - 0.5) * 0.13 * smoothstep(26.0, 6.0, far);
  if (uSelf > 0.0) W += vec3(1.0, 0.83, 0.6) * uSelf * steps(clamp(1.15 - (vW.y / 26.0), 0.3, 0.999), 6.0);
  c *= (L + W) * (1.0 + g);
  if (uGlow > 0.0) { float b = 1.0; if (uAt.z > 0.0) b = mix(1.3, 0.42, steps(clamp(distance(vP.xy, uAt.xy) / uAt.z, 0.0, 0.999), 7.0)); c = mix(c, uBehind * b * uGlowing * (1.0 + g * 1.6), uGlow); }
  c = mix(uHaze, c, exp(-uThick * uThick * far * far));
  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const kept = new Map();
export function paper(color, { glow = 0, lamp = null, edge = null, behind = null, self = 0 } = {}) {
  const key = [color, glow, lamp, edge, behind, self].join('/'); if (kept.has(key)) return kept.get(key);
  const m = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, uniforms: { ...light, uColor: { value: new THREE.Color(color) }, uEdge: { value: new THREE.Color(edge ?? color).lerp(new THREE.Color('#fff4dc'), edge ? 0 : 0.5) }, uBehind: { value: new THREE.Color(behind ?? color) }, uGlow: { value: glow }, uSelf: { value: self }, uAt: { value: new THREE.Vector3(...(lamp ?? [0, 0, 0])) } } });
  Object.assign(m, { stencilWrite: true, stencilRef: 1, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp }); kept.set(key, m); return m;
}
export const dark = new THREE.ShaderMaterial({ vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform vec4 uInk; void main() { gl_FragColor = uInk; }', uniforms: { uInk: { value: new THREE.Vector4(0.006, 0.03, 0.05, 0.5) } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.EqualStencilFunc, stencilZPass: THREE.IncrementStencilOp });
export const shadowInk = dark.uniforms.uInk.value;

const v2 = (l) => l.map((q) => new THREE.Vector2(q[0], q[1]));
/** One sheet: its face, and the strip of its cut edge going `t` back. Holes below `fine` metres get no strip: nobody sees it. */
export function sheet(cut, z, t, fineHole = 0.13) {
  const [out, ...holes] = cut.map((l, i) => (area(l) > 0 === (i === 0) ? l : [...l].reverse())), tri = THREE.ShapeUtils.triangulateShape(v2(out), holes.map(v2)), all = [out, ...holes].flat(), pos = [], nor = [], edge = [], put = (x, y, q, n, e) => { pos.push(x, y, q); nor.push(...n); edge.push(e); };
  for (const f of tri) for (const i of f) put(all[i][0], all[i][1], z, [0, 0, 1], 0); const flat = pos.length / 3;
  if (t > 0) for (const [k, l] of [out, ...holes].entries()) { if (k && Math.sqrt(Math.abs(area(l))) < fineHole) continue; for (let i = 0; i < l.length; i++) { const a = l[i], b = l[(i + 1) % l.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [(b[1] - a[1]) / d, -(b[0] - a[0]) / d, 0]; for (const [q, w] of [[a, z], [a, z - t], [b, z], [b, z], [a, z - t], [b, z - t]]) put(q[0], q[1], w, n, 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('edge', new THREE.Float32BufferAttribute(edge, 1)); g.userData.flat = flat; return g;
}
const A = new THREE.Matrix4(), B = new THREE.Matrix4();
/** Where part p is at time t, written into M. */
export function motion(p, t, M) {
  M.identity(); if (p.slide) M.makeTranslation(p.slide.x * Math.sin((TAU * t) / p.slide.every), p.slide.y * Math.sin((TAU * t) / p.slide.every + 1), 0);
  if (p.pin && (p.swing || p.turn)) { let [x, y] = p.pin, a = p.swing ? (p.swing.deg * Math.PI / 180) * Math.sin(TAU * (t / p.swing.every + p.swing.phase)) : (TAU * t) / p.turn.every; if (p.in === 'wheel') { const c = Math.cos(a), q = Math.sin(a); M.multiply(A.makeTranslation(x * c - y * q - x, x * q + y * c - y, 0)); a = 0.09 * Math.sin(t * 1.3 + x); } M.multiply(A.makeTranslation(x, y, 0)).multiply(B.makeRotationZ(a)).multiply(A.makeTranslation(-x, -y, 0)); }
  return M;
}
const built = new Map();
/** A figure in the scene. o: thick (metres of card), shadow (how far a sheet's shadow falls beside it, 0: none), way [x, y]. */
export function stand(fig, o = {}) {
  const { thick = 0.022, shadow = 0.55, way = [0.55, -0.8], k = 1, late = 0, layers = 1 } = o, root = new THREE.Group(), body = new THREE.Group(); root.name = 'paper ' + fig.name; root.add(body); body.scale.setScalar(k);
  const zs = [...new Set(fig.parts.map((p) => p.z))].sort((a, b) => a - b), movers = []; let tris = 0;
  const id = o.key ?? fig.name + '/' + fig.look; let geos = built.get(id); if (!geos) { geos = fig.parts.map((p) => sheet(p.cut, p.z * layers, p.k === 'eye' ? 0 : thick)); built.set(id, geos); }
  fig.parts.forEach((p, i) => {
    const m = new THREE.Mesh(geos[i], paper(p.color, { glow: p.glow ?? 0, lamp: p.lamp, edge: p.edge ?? o.edge, self: o.self ?? 0, behind: p.behind ?? (p.glow > 0 && p.glow < 1 ? o.behind : null) })); m.castShadow = !(p.glow >= 1) || p.k === 'frame'; m.matrixAutoUpdate = false; body.add(m); tris += geos[i].attributes.position.count / 3;
    let s = null; const below = zs[zs.indexOf(p.z) - 1]; if (shadow && below !== undefined && p.k !== 'eye' && !p.noShadow) { const d = Math.min(0.12 * Math.max(1, k * 0.8), (p.z - below) * layers) * shadow + 0.012; s = new THREE.Mesh(geos[i], dark); s.userData.by = [way[0] * d, way[1] * d, -thick - 0.004]; s.matrixAutoUpdate = false; s.renderOrder = 2; body.add(s); }
    movers.push({ p, m, s });
  });
  root.update = (time) => { for (const { p, m, s } of movers) { motion(p, time + late, m.matrix); if (s) s.matrix.makeTranslation(...s.userData.by).multiply(m.matrix); } };
  root.update(0); root.tris = tris; return root;
}
