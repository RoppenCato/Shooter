// The material of everything one can walk into at the circus: the ink sheet (ink.js) on a mesh of the houses' kind
// (houses/mesh.js), a pale cut edge with a line of ink inside it round every board and wall (as the paper figures have), the
// moon, the lamps near by, and the still light of the lamps within, worked out before (bake below).
// It takes the same `light` as the paper figures (paper/card.js), so the two stand in one light.  Virgil, AD, 2026-12-27.
import * as THREE from 'three';
import { light, LAMPS } from '../paper/light.js';
import { SHEET, ACROSS } from './sheet.js';
const VERT = `attribute vec4 paint, edge, still; attribute vec2 air; varying vec3 vW, vN, vTint, vLit; varying vec4 vEdge; varying vec3 vAir; varying vec2 vT; varying float vLayer;
#ifdef COVER
attribute float skyVis; attribute vec2 wear; attribute vec3 lit; uniform vec3 uDyes[4];
#endif
void main() { vTint = pow(paint.rgb / 255.0, vec3(2.2)); vLayer = paint.a; vEdge = edge / 4096.0; vLit = pow(still.rgb / 255.0, vec3(2.0)) * 4.0; vAir = vec3(air / 255.0, still.a / 255.0); vT = uv; mat4 at = modelMatrix;
#ifdef COVER
  if (air.x > 128.0) vTint *= uDyes[int(floor(fract(wear.y * 7.13) * 3.999))]; vTint *= mix(1.0, 0.55, clamp(wear.x, 0.0, 1.0)); vLit = lit; vAir.x = skyVis;
  #ifdef USE_INSTANCING
  at = modelMatrix * instanceMatrix;
  #endif
#endif
  vec4 w = at * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(at) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
const FRAG = `precision highp float; precision highp sampler2DArray; varying vec3 vW, vN, vTint, vLit; varying vec4 vEdge; varying vec3 vAir; varying vec2 vT; varying float vLayer;
uniform sampler2DArray uInk; uniform vec3 uMoonDir, uMoon, uSky, uLow, uHaze; uniform vec3 uLampAt[${LAMPS}], uLampOf[${LAMPS}]; uniform float uReach, uThick, uOut; uniform vec3 uFlashAt, uFlash;
void main() {
  vec3 N = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0), t = texture(uInk, vec3(vT, floor(vLayer + 0.5))).rgb * vTint; float own = vAir.z;
  // the cut edge: pale paper, and a line of ink within it; a small board has a small edge
  vec2 size = vec2(min(vEdge.x + vEdge.y, 15.0), min(vEdge.z + vEdge.w, 15.0)); float wide = clamp(0.05 * min(size.x, size.y), 0.004, 0.022), e = min(min(vEdge.x, vEdge.y), min(vEdge.z, vEdge.w)), w = max(fwidth(e), 1e-4), see = clamp(wide * 2.4 / w, 0.0, 1.0);
  float ink = smoothstep(wide * 1.75 + w, wide * 1.75, e), pale = smoothstep(wide + w * 0.7, wide - w * 0.3, e); vec3 card = vec3(0.72, 0.6, 0.41);
  t = mix(t, vec3(0.012, 0.011, 0.028), ink * see * 0.9); t = mix(t, card, pale * see * 0.92);
  float corner = mix(0.42, 1.0, vAir.y), sky = vAir.x; vec3 L = (mix(uLow, uSky, N.y * 0.5 + 0.5) + uMoon * max(dot(N, uMoonDir), 0.0) * smoothstep(0.1, 0.5, sky)) * mix(0.16, 1.0, sky) * corner, W = vLit * mix(0.7, 1.0, corner);
  if (uOut > 0.0) for (int i = 0; i < ${LAMPS}; i++) { vec3 d = uLampAt[i] - vW; float r = length(d); W += uOut * uLampOf[i] * smoothstep(19.0, 3.0, r) / (1.0 + r * r / (uReach * uReach)) * (0.35 + 0.65 * max(dot(N, d / r), 0.0)) * corner; }
  { vec3 d = uFlashAt - vW; float r = length(d); W += uFlash * smoothstep(16.0, 2.0, r) / (1.0 + r * r / 12.0) * (0.35 + 0.65 * max(dot(N, d / r), 0.0)) * corner; }
  vec3 c = t * (L + W); c += t * own * 3.4 * step(0.02, own); float far = length(cameraPosition - vW); c = mix(uHaze, c, exp(-uThick * uThick * far * far)); gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
let tex = null, asked = null;
/** The ink sheet as the card reads it: one picture to a surface. from: its address, or a canvas. */
export async function readInk(from, size = 512) {
  const img = typeof from === 'string' ? await createImageBitmap(await (await fetch(from)).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }) : from, Z = size, c = document.createElement('canvas'), rows = Math.ceil(SHEET.length / ACROSS); c.width = Z * ACROSS; c.height = Z * rows; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, c.width, c.height);
  const data = new Uint8Array(Z * Z * 4 * SHEET.length), row = Z * 4; SHEET.forEach((_, i) => { const d = g.getImageData((i % ACROSS) * Z, Math.floor(i / ACROSS) * Z, Z, Z).data; for (let y = 0; y < Z; y++) data.set(d.subarray(y * row, (y + 1) * row), (i * Z + Z - 1 - y) * row); });
  tex = Object.assign(new THREE.DataArrayTexture(data, Z, Z, SHEET.length), { colorSpace: THREE.SRGBColorSpace, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, magFilter: THREE.LinearFilter, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 8, needsUpdate: true }); inkTex.value = tex; return tex;
}
export const inkTex = { value: null };
/** out: how much the lamps out of doors reach it (0 in a closed room). dyes: four colours, for the things of cover.js. */
export const inkMat = (out = 1, dyes = null) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, defines: dyes ? { COVER: 1 } : {}, uniforms: { ...light, uInk: inkTex, uOut: { value: out }, ...(dyes ? { uDyes: { value: dyes.map((c) => new THREE.Color(c)) } } : {}) }, side: THREE.DoubleSide });
/** A wide shape cut in square fields of so many metres, so that what lies behind one's back is not drawn: all of them use the same corners. */
export function fields(g, size = 36) {
  const P = g.attributes.position, I = g.index.array, by = new Map(); for (let i = 0; i < I.length; i += 3) { let x = 0, z = 0; for (let k = 0; k < 3; k++) { x += P.getX(I[i + k]) / 3; z += P.getZ(I[i + k]) / 3; } const k = `${Math.floor(x / size)},${Math.floor(z / size)}`; if (!by.has(k)) by.set(k, []); by.get(k).push(I[i], I[i + 1], I[i + 2]); }
  return [...by.values()].map((l) => { const q = new THREE.BufferGeometry(), box = new THREE.Box3(), v = new THREE.Vector3(); for (const [k, a] of Object.entries(g.attributes)) q.setAttribute(k, a); q.setIndex(new THREE.BufferAttribute(Uint32Array.from(l), 1)); for (const i of new Set(l)) box.expandByPoint(v.fromBufferAttribute(P, i)); q.boundingBox = box; q.boundingSphere = box.getBoundingSphere(new THREE.Sphere()); return q; });
}
/** A mesh of the houses' kind as a shape for the card. baked: what bake() gave. */
export function shape(m, baked = null) {
  const p = m.pack(), n = m.verts, g = new THREE.BufferGeometry(), still = new Uint8Array(n * 4), air = new Uint8Array(n * 2); for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) still[i * 4 + k] = baked ? baked.lamp[i * 3 + k] : 0; still[i * 4 + 3] = m.own[i]; air[i * 2] = baked ? baked.air[i * 2] : 255; air[i * 2 + 1] = baked ? baked.air[i * 2 + 1] : 255; }
  for (const [k, a, w, norm] of [['position', p.position, 3], ['normal', p.normal, 4, true], ['uv', p.uv, 2], ['paint', p.paint, 4], ['edge', p.edge, 4], ['still', still, 4], ['air', air, 2]]) g.setAttribute(k, new THREE.BufferAttribute(a, w, norm)); g.setIndex(new THREE.BufferAttribute(p.index, 1)); g.computeBoundingSphere(); g.computeBoundingBox(); return g;
}
