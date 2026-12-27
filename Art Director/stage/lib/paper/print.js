// The old prints stood up in the scene: every card a sheet of paper cut to its outline, its picture from the figure's engraved
// sheet (engrave.js), lit by the moon and the lamps like the other papers (card.js), with small glass lamps along its edges.
// Virgil, AD, 2026-12-27.
import * as THREE from 'three';
import { light, dark, motion, LAMPS } from './card.js';
import { engrave } from './engrave.js';
import { area, lean } from './scissors.js';
import { CAST } from './prints.js';
const VERT = `varying vec3 vW, vN, vP; varying float vEdge; varying vec2 vT; attribute float edge; void main() { vP = position; vEdge = edge; vT = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
const FRAG = `precision highp float; varying vec3 vW, vN, vP; varying float vEdge; varying vec2 vT; uniform sampler2D uSheet; uniform vec3 uMoonDir, uMoon, uSky, uLow, uHaze, uTone; uniform vec3 uLampAt[${LAMPS}], uLampOf[${LAMPS}]; uniform float uReach, uThick, uGlow, uSelf;
void main() {
  vec3 N = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0), t = texture2D(uSheet, vT).rgb, c = mix(t, vec3(0.62, 0.5, 0.33), vEdge * 0.85), L = mix(uLow, uSky, N.y * 0.5 + 0.5) + uMoon * max(dot(N, uMoonDir), 0.0), W = vec3(0.0);
  for (int i = 0; i < ${LAMPS}; i++) { vec3 d = uLampAt[i] - vW; float r = length(d); W += uLampOf[i] * smoothstep(19.0, 3.0, r) / (1.0 + r * r / (uReach * uReach)) * (0.35 + 0.65 * max(dot(N, d / r), 0.0)); }
  c *= (L + W + uSelf) * uTone; c = mix(c, t * 1.35, uGlow); float far = length(cameraPosition - vW); c = mix(uHaze, c, exp(-uThick * uThick * far * far)); gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const kept = new Map();
/** A figure's picture and its cut cards, made once. coarse: how much wider its lines are cut, for a thing seen from afar. */
export function print(name, { s = 180, coarse = 1, args = [], thick = 0.02, key = name } = {}) {
  if (kept.has(key)) return kept.get(key); const f = CAST[name](...args), c = coarse, w = (v, e) => (v === undefined ? undefined : v * c ** e), cards = f.cards.map((q) => ({ ...q, pitch: w(q.pitch ?? f.pitch, 1), border: w(q.border ?? f.border, 0.5), line: w(q.line ?? f.line, 0.7), rim: w(q.rim ?? f.rim, 0.7), pieces: q.pieces.map((e) => ({ ...e, pitch: w(e.pitch, e.pitch < f.pitch * 0.62 ? 0.4 : 1), line: w(e.line, 0.7) })) }));
  const A = engrave(cards, { s }), map = new THREE.CanvasTexture(A.canvas); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const geos = cards.map((q, i) => { const tris = [], pos = [], nor = [], edge = [], uv = [], put = (x, y, z, n, e, U) => { pos.push(x, y, z); nor.push(...n); edge.push(e); uv.push(...U); }, L = q.cut.map((l) => { const m = lean(area(l) > 0 ? l : [...l].reverse(), 0.0035 * Math.max(f.w, f.h) ** 0.6); return m; }), H = (q.holes ?? []).map((l) => (area(l) > 0 ? [...l].reverse() : l)), v2 = (l) => l.map((e) => new THREE.Vector2(e[0], e[1]));
    L.forEach((l, k) => { const h = k ? [] : H, all = [l, ...h].flat(); let from = 0; for (let e = 0; e < k; e++) from += L[e].length; for (const t of THREE.ShapeUtils.triangulateShape(v2(l), h.map(v2))) for (const j of t) tris.push(j < l.length ? from + j : j - l.length + L.reduce((n, e) => n + e.length, 0)), put(all[j][0], all[j][1], q.z, [0, 0, 1], 0, A.uv(i, all[j][0], all[j][1])); });
    if (thick) for (const l of [...L, ...H]) for (let j = 0; j < l.length; j++) { const a = l[j], b = l[(j + 1) % l.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [(b[1] - a[1]) / d, -(b[0] - a[0]) / d, 0], ua = A.uv(i, ...a), ub = A.uv(i, ...b); for (const [e, z, U] of [[a, q.z, ua], [a, q.z - thick, ua], [b, q.z, ub], [b, q.z, ub], [a, q.z - thick, ua], [b, q.z - thick, ub]]) put(e[0], e[1], z, n, 1, U); }
    const g = new THREE.BufferGeometry(); for (const [n, a, k] of [['position', pos, 3], ['normal', nor, 3], ['edge', edge, 1], ['uv', uv, 2]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); g.userData = { L, H, tris }; return g; });
  const o = { f, cards, map, geos, size: [A.W, A.H], canvas: A.canvas, uv: A.uv, rect: A.rect, thick }; kept.set(key, o); return o;
}
const glass = new Map();
/** Small glass lamps: a bright drop and the light round it, one after the other brighter. */
export function lampRow(at, z, r, color = '#ffc25e', o = {}) {
  const pos = [], uv = [], ph = [], own = [], col = new THREE.Color(); at.forEach(([x, y, zz = z, c = color], i) => { col.set(c); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { pos.push(x, y, zz); uv.push(a, b); ph.push(i); own.push(col.r, col.g, col.b); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('ph', new THREE.Float32BufferAttribute(ph, 1)); g.setAttribute('own', new THREE.Float32BufferAttribute(own, 3)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
  const m = new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 }, uR: { value: r }, uRun: { value: o.run ?? 3 } }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: 'attribute float ph; attribute vec3 own; varying vec2 vU; varying float vB; varying vec3 vC; uniform float uT, uR, uRun; void main() { vU = uv; vC = own; vB = 0.72 + 0.4 * pow(0.5 + 0.5 * cos(6.2832 * (ph / uRun - uT * 0.9)), 2.0); vec4 q = modelViewMatrix * vec4(position, 1.0); float k = length(modelMatrix[0].xyz); q.xy += uv * uR * 4.0 * k; q.z += 0.05 * k; gl_Position = projectionMatrix * q; }',
    fragmentShader: 'varying vec2 vU; varying float vB; varying vec3 vC; void main() { float r = length(vU) * 4.0, w = fwidth(r), core = 1.0 - smoothstep(1.0 - w, 1.0 + w, r), rim = core * smoothstep(0.62, 0.95, r), hot = 1.0 - smoothstep(0.15, 0.75, length(vU * 4.0 - vec2(-0.2, 0.25))), halo = pow(max(0.0, 1.0 - r / 4.0), 2.4); vec3 c = vC * core * vB * (1.7 - 1.0 * rim) + vec3(1.0, 0.92, 0.7) * hot * core * vB * 1.1 + vC * halo * 0.55 * vB * (1.0 - core); gl_FragColor = vec4(c, core); \n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n }' });
  const q = new THREE.Mesh(g, m); q.renderOrder = 4; q.frustumCulled = false; q.userData.uT = m.uniforms.uT; return q;
}
/** A print in the scene. o: k size, late seconds, layers (how far apart its cards stand), self (light of its own), tone (a colour over it) */
export function standPrint(name, o = {}) {
  const { k = 1, late = 0, layers = 1, shadow = 0.6, way = [0.6, -0.75], thick = 0.02 } = o, P = print(name, o), root = new THREE.Group(), body = new THREE.Group(), movers = [], blink = []; root.add(body); body.scale.set(k, k, k * layers); root.name = 'paper ' + name; let tris = 0;
  const mats = new Map(), mat = (glow) => { const g = glow ?? 0; if (!mats.has(g)) mats.set(g, Object.assign(new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, uniforms: { ...light, uSheet: { value: P.map }, uGlow: { value: g }, uSelf: { value: o.self ?? 0 }, uTone: { value: new THREE.Color(o.tone ?? '#ffffff') } } }), { stencilWrite: true, stencilRef: 1, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp })); return mats.get(g); };
  const zs = [...new Set(P.cards.map((c) => c.z))].sort((a, b) => a - b), big = Math.max(P.f.w, P.f.h);
  P.cards.forEach((c, i) => { const m = new THREE.Mesh(P.geos[i], mat(c.glow)); m.matrixAutoUpdate = false; m.castShadow = true; body.add(m); tris += P.geos[i].attributes.position.count / 3; let s = null; const below = zs[zs.indexOf(c.z) - 1];
    if (shadow && below !== undefined) { const d = Math.min(0.02 * big ** 0.9, (c.z - below) * layers) * shadow + 0.006 * big ** 0.6; s = new THREE.Mesh(P.geos[i], dark); s.userData.by = [way[0] * d, way[1] * d, -(thick + 0.004)]; s.matrixAutoUpdate = false; s.renderOrder = 2; body.add(s); }
    let l = null; if (c.lamps) { l = lampRow(c.lamps, c.z + 0.03, o.lampR ?? 0.07, o.lampC); l.matrixAutoUpdate = false; body.add(l); blink.push(l); } movers.push({ c, m, s, l }); });
  root.update = (time) => { for (const { c, m, s, l } of movers) { motion(c, time + late, m.matrix); if (s) s.matrix.makeTranslation(...s.userData.by).multiply(m.matrix); if (l) l.matrix.copy(m.matrix); } for (const b of blink) b.userData.uT.value = time; };
  root.update(0); root.tris = tris; root.sheetSize = P.size; return root;
}
