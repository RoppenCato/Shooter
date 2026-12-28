// The paper figures as the game draws them: every figure of a kind in one draw, its cards moved in the shader, a shade from
// each card on the one behind it, its small glass lamps, the holes a ball leaves and the bits that fly. The pictures lie on one
// sheet (prints.webp), the cuts and the pins in prints.bin; both are written by the studio's stage\circus-export.html.
//   const cast = await readCast({ cuts, sheet, half });
//   const a = cast.many('ringmaster', [{ phase }, ..], { layers, self, tone, moving });  a.set(i, matrix); scene.add(a.group)
// Virgil, AD, 2026-12-27.
import * as THREE from 'three';
import { light, LAMPS } from './light.js';
const TAU = Math.PI * 2, time = { value: 0 };
const MOVE = `
vec2 about(vec2 p, vec2 pin, float a) { float c = cos(a), s = sin(a); p -= pin; return vec2(c * p.x - s * p.y, s * p.x + c * p.y) + pin; }
/* own, on: the pin, how far, when; rate, onr: how often a second, whole turns a second */
vec2 moved(vec2 p, vec4 own, vec2 rate, vec3 slide, vec4 on, vec2 onr, float t) {
  p = about(p, own.xy, own.z * sin(6.2831853 * (t * rate.x + own.w)) + 6.2831853 * fract(t * rate.y));
  p += slide.xy * vec2(sin(6.2831853 * t * slide.z), sin(6.2831853 * t * slide.z + 1.0));
  return about(p, on.xy, on.z * sin(6.2831853 * (t * onr.x + on.w)) + 6.2831853 * fract(t * onr.y));
}`;
const VERT = `attribute vec4 own, rate, slide, on, onr; attribute float iLate; uniform float uTime; varying vec3 vW, vN; varying vec2 vT, vK; varying float vFlip; ${MOVE}
void main() { vec3 p = position; p.xy = moved(p.xy, own, rate.xy, vec3(slide.xy, rate.z), on, onr.xy, uTime + iLate); mat4 M = modelMatrix * instanceMatrix; vec4 w = M * vec4(p, 1.0); vW = w.xyz; vN = normalize(mat3(M) * normal); vFlip = sign(determinant(mat3(M))); vT = uv; vK = vec2(onr.z, rate.w); gl_Position = projectionMatrix * viewMatrix * w; }`;
const FRAG = `precision highp float; varying vec3 vW, vN; varying vec2 vT, vK; varying float vFlip; uniform sampler2D uSheet; uniform vec3 uMoonDir, uMoon, uSky, uLow, uHaze, uTone; uniform vec3 uLampAt[${LAMPS}], uLampOf[${LAMPS}], uFlashAt, uFlash; uniform float uReach, uThick, uSelf; uniform int uCount;
void main() {
  vec3 N = normalize(vN) * (gl_FrontFacing ? vFlip : -vFlip), t = texture2D(uSheet, vT).rgb, c = mix(t, vec3(0.62, 0.5, 0.33), vK.x * 0.85), L = mix(uLow, uSky, N.y * 0.5 + 0.5) + uMoon * max(dot(N, uMoonDir), 0.0), W = vec3(0.0);
  for (int i = 0; i < ${LAMPS}; i++) { if (i >= uCount) break; vec3 d = uLampAt[i] - vW; float r = length(d); W += uLampOf[i] * smoothstep(19.0, 3.0, r) / (1.0 + r * r / (uReach * uReach)) * (0.35 + 0.65 * max(dot(N, d / r), 0.0)); }
  { vec3 d = uFlashAt - vW; float r = length(d); W += uFlash * smoothstep(16.0, 2.0, r) / (1.0 + r * r / 12.0) * (0.35 + 0.65 * max(dot(N, d / r), 0.0)); }
  c *= (L + W + uSelf) * uTone; c = mix(c, t * 1.35, vK.y); float far = length(cameraPosition - vW); c = mix(uHaze, c, exp(-uThick * uThick * far * far)); gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
// The shade: the same cards a little lower and behind, only where a lower card is there to take it (uMask knows).
const SHADE = `attribute vec4 own, rate, slide, on, onr; attribute float iLate; uniform float uTime, uBack; uniform vec4 uMask; varying vec2 vM; varying float vR; ${MOVE}
void main() { vec3 p = position; p.xy = moved(p.xy, own, rate.xy, vec3(slide.xy, rate.z), on, onr.xy, uTime + iLate) + vec2(0.6, -0.75) * slide.z; p.z -= uBack; vM = (p.xy - uMask.xy) * uMask.zw; vR = slide.w; gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(p, 1.0); }`;
const SHADE_F = `precision highp float; uniform sampler2D uRank; uniform vec4 uInk, uPart; varying vec2 vM; varying float vR; void main() { if (min(vM.x, vM.y) < 0.0 || max(vM.x, vM.y) > 1.0) discard; float low = texture2D(uRank, uPart.xy + vM * uPart.zw).r * 63.75; if (low < 0.6 || low > vR - 0.4) discard; gl_FragColor = uInk; }`;
const ink = { value: new THREE.Vector4(0.018, 0.012, 0.06, 0.58) };

// ---- small glass lamps: a bright drop and the light round it, one after the other brighter
const BULB = `attribute vec4 iAt, iCol; varying vec2 vU; varying float vB; varying vec3 vC; uniform float uTime, uRun;
#ifdef MOVES
attribute vec4 own, rate, slide, on, onr; ${MOVE}
#endif
void main() { vU = position.xy; vC = iCol.rgb; vB = 0.72 + 0.4 * pow(0.5 + 0.5 * cos(6.2832 * fract(iCol.a / uRun - uTime * 0.9)), 2.0); vec3 p = iAt.xyz;
#ifdef MOVES
p.xy = moved(p.xy, own, rate.xy, vec3(slide.xy, rate.z), on, onr.xy, uTime);
#endif
vec4 q = modelViewMatrix * vec4(p, 1.0); float k = length(modelMatrix[0].xyz); q.xy += position.xy * iAt.w * 4.0 * k; q.z += 0.05 * k; gl_Position = projectionMatrix * q; }`;
const BULB_F = `varying vec2 vU; varying float vB; varying vec3 vC; void main() { float r = length(vU) * 4.0, w = fwidth(r), core = 1.0 - smoothstep(1.0 - w, 1.0 + w, r), rim = core * smoothstep(0.62, 0.95, r), hot = 1.0 - smoothstep(0.15, 0.75, length(vU * 4.0 - vec2(-0.2, 0.25))), halo = pow(max(0.0, 1.0 - r / 4.0), 2.4); vec3 c = vC * core * vB * (1.7 - 1.0 * rim) + vec3(1.0, 0.92, 0.7) * hot * core * vB * 1.1 + vC * halo * 0.55 * vB * (1.0 - core); gl_FragColor = vec4(c, core);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
const bulbMat = (run, moves) => new THREE.ShaderMaterial({ defines: moves ? { MOVES: 1 } : {}, uniforms: { uTime: time, uRun: { value: run } }, vertexShader: BULB, fragmentShader: BULB_F, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
/** list: [[x, y, z, colour, radius, moves?], ..]. dead: which are out. */
export function bulbs(list, run = 5) {
  const g = new THREE.InstancedBufferGeometry(), at = new Float32Array(list.length * 4), col = new Float32Array(list.length * 4), c = new THREE.Color(), moving = list.some((b) => b[5]); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  list.forEach(([x, y, z, color, r], i) => { at.set([x, y, z, r], i * 4); c.set(color ?? '#ffc25e'); col.set([c.r, c.g, c.b, i], i * 4); }); g.setAttribute('iAt', new THREE.InstancedBufferAttribute(at, 4)); g.setAttribute('iCol', new THREE.InstancedBufferAttribute(col, 4)); g.instanceCount = list.length;
  if (moving) for (const [k, n] of [['own', 0], ['rate', 1], ['slide', 2], ['on', 3], ['onr', 4]]) g.setAttribute(k, new THREE.InstancedBufferAttribute(Float32Array.from(list.flatMap((b) => b[5][n])), 4));
  const m = new THREE.Mesh(g, bulbMat(run, moving)); m.frustumCulled = false; m.renderOrder = 4; m.name = 'circus:bulbs'; m.userData.put = (i, on) => { at[i * 4 + 3] = on ? list[i][4] : 0; g.attributes.iAt.needsUpdate = true; }; return m;
}

const HEAD = async (url) => { const z = await (await fetch(url)).arrayBuffer(), raw = new Uint8Array(z)[0] === 0x1f ? await new Response(new Response(z).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : z, n = new DataView(raw).getUint32(0, true); return [JSON.parse(new TextDecoder().decode(new Uint8Array(raw, 4, n))), raw, 4 + n + ((4 - (n % 4)) % 4)]; };
export { HEAD as readPacked };
const inside = (l, x, y) => { let c = false; for (let i = 0, j = l.length - 1; i < l.length; j = i++) if (l[i][1] > y !== l[j][1] > y && x < ((l[j][0] - l[i][0]) * (y - l[i][1])) / (l[j][1] - l[i][1]) + l[i][0]) c = !c; return c; };
const back = (x, y, [px, py, deg, phase, rate, spin], t) => { if (!deg && !spin) return [x, y]; const a = -(deg * Math.sin(TAU * (t * rate + phase)) + TAU * t * spin), c = Math.cos(a), s = Math.sin(a); return [px + c * (x - px) - s * (y - py), py + s * (x - px) + c * (y - py)]; };

export async function readCast({ cuts, sheet, half = false }) {
  const sheetTex = { value: null }, maskTex = { value: null }, picture = fetch(sheet).then((r) => r.blob()), [head, raw, at] = await HEAD(cuts), img = await createImageBitmap(await picture, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none', ...(half ? { resizeWidth: head.sheet[0] / 2, resizeHeight: head.sheet[1] / 2, resizeQuality: 'high' } : {}) });
  sheetTex.value = Object.assign(new THREE.Texture(img), { colorSpace: THREE.SRGBColorSpace, flipY: false, anisotropy: 8, needsUpdate: true });
  const pts = new Int16Array(raw, at, head.points * 2), tri = new Uint16Array(raw, at + head.points * 4, head.tris * 3), P = head.prints; let p = 0, t = 0;
  for (const q of Object.values(P)) for (const c of q.cards) { const take = (n) => Array.from({ length: n }, () => { const e = [pts[p * 2] / 1000, pts[p * 2 + 1] / 1000]; p++; return e; }); c.L = c.l.map(take); c.H = c.h.map(take); c.T = tri.subarray(t * 3, (t + c.t) * 3); t += c.t; }
  // which card lies lowest at every place of every figure, small and rough: for the shades
  const names = Object.keys(P), M = 128, wide = Math.ceil(Math.sqrt(names.length)), cv = Object.assign(document.createElement('canvas'), { width: wide * M, height: wide * M }), g = cv.getContext('2d', { willReadFrequently: true });
  names.forEach((n, i) => { const q = P[n], X = (i % wide) * M, Y = Math.floor(i / wide) * M; let B = [1e9, 1e9, -1e9, -1e9]; for (const c of q.cards) for (const l of c.L) for (const [x, y] of l) B = [Math.min(B[0], x), Math.min(B[1], y), Math.max(B[2], x), Math.max(B[3], y)]; const w = B[2] - B[0], h = B[3] - B[1]; q.box = B; q.mask = [B[0], B[1], 1 / w, 1 / h]; q.part = [X / cv.width, Y / cv.height, M / cv.width, M / cv.height]; q.zs = [...new Set(q.cards.map((c) => c.z))].sort((a, b) => a - b);
    const order = q.cards.map((c) => [c, q.zs.indexOf(c.z) + 1]).sort((a, b) => b[1] - a[1]); for (const [c, r] of order) { g.fillStyle = `rgb(${r * 4},0,0)`; g.beginPath(); for (const l of [...c.L, ...c.H]) { l.forEach(([x, y], k) => g[k ? 'lineTo' : 'moveTo'](X + ((x - B[0]) / w) * M, Y + ((y - B[1]) / h) * M)); g.closePath(); } g.fill(); } });
  { const d = g.getImageData(0, 0, cv.width, cv.height).data, r = new Uint8Array(cv.width * cv.height); for (let i = 0; i < r.length; i++) r[i] = d[i * 4]; maskTex.value = Object.assign(new THREE.DataTexture(r, cv.width, cv.height, THREE.RedFormat), { magFilter: THREE.NearestFilter, minFilter: THREE.NearestFilter, unpackAlignment: 1, needsUpdate: true }); }

  const made = new Map();
  function shapeOf(name, layers, shadow) {
    const key = `${name}|${layers}|${shadow}`; if (made.has(key)) return made.get(key); const q = P[name], big = Math.max(q.w, q.h), a = { position: [], normal: [], uv: [], own: [], rate: [], slide: [], on: [], onr: [] }, idx = [], dark = [];
    for (const c of q.cards) {
      const r = q.zs.indexOf(c.z), below = q.zs[r - 1], d = shadow && below !== undefined ? Math.min(0.02 * big ** 0.9, (c.z - below) * layers) * shadow + 0.006 * big ** 0.6 : 0, [o, n, s] = [c.m.slice(0, 6), c.m.slice(6, 12), c.m.slice(12, 15)];
      const put = (x, y, z, nx, ny, nz, e) => { a.position.push(x, y, z); a.normal.push(nx, ny, nz); a.uv.push(c.uv[0] + x * c.uv[1], c.uv[2] + y * c.uv[3]); a.own.push(o[0], o[1], o[2], o[3]); a.rate.push(o[4], o[5], s[2], c.g ?? 0); a.slide.push(s[0], s[1], d, r + 1); a.on.push(n[0], n[1], n[2], n[3]); a.onr.push(n[4], n[5], e, 0); return a.position.length / 3 - 1; };
      const v0 = a.position.length / 3; for (const l of [...c.L, ...c.H]) for (const [x, y] of l) put(x, y, c.z, 0, 0, 1, 0); for (const i of c.T) idx.push(v0 + i); if (d) dark.push([c.z, Array.from(c.T, (i) => v0 + i)]);
      if (q.thick) for (const l of [...c.L, ...c.H]) for (let j = 0; j < l.length; j++) { const e = l[j], f = l[(j + 1) % l.length], w = Math.hypot(f[0] - e[0], f[1] - e[1]) || 1, nx = (f[1] - e[1]) / w, ny = -(f[0] - e[0]) / w, i = put(e[0], e[1], c.z, nx, ny, 0, 1); put(e[0], e[1], c.z - q.thick, nx, ny, 0, 1); put(f[0], f[1], c.z, nx, ny, 0, 1); put(f[0], f[1], c.z - q.thick, nx, ny, 0, 1); idx.push(i, i + 1, i + 2, i + 2, i + 1, i + 3); }
    }
    const attrs = Object.fromEntries(Object.entries(a).map(([k, v]) => [k, new THREE.Float32BufferAttribute(v, v.length / (a.position.length / 3))])), geo = (list) => { const G = new THREE.BufferGeometry(); for (const [k, v] of Object.entries(attrs)) G.setAttribute(k, v); G.setIndex(list); return G; };
    const o = { q, card: geo(idx), dark: dark.length ? geo(dark.sort((x, y) => y[0] - x[0]).flatMap((e) => e[1])) : null, tris: idx.length / 3 }; made.set(key, o); return o;
  }

  /** One draw for many figures of a kind. places: [{ phase }]. */
  function many(name, places, o = {}) {
    const S = shapeOf(name, o.layers ?? 1, o.shadow ?? 0.6), q = S.q, group = new THREE.Group(), n = places.length, late = new THREE.InstancedBufferAttribute(Float32Array.from(places, (e) => e.phase ?? 0), 1), reach = Math.hypot(Math.max(-q.box[0], q.box[2]), Math.max(-q.box[1], q.box[3]));
    const mats = [new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, uniforms: { ...light, uTime: time, uSheet: sheetTex, uSelf: { value: o.self ?? 0 }, uTone: { value: new THREE.Color(o.tone ?? '#ffffff') } } }), S.dark && new THREE.ShaderMaterial({ vertexShader: SHADE, fragmentShader: SHADE_F, side: THREE.DoubleSide, transparent: true, uniforms: { uTime: time, uRank: maskTex, uInk: ink, uBack: { value: q.thick + 0.004 }, uMask: { value: new THREE.Vector4(...q.mask) }, uPart: { value: new THREE.Vector4(...q.part) } } })];
    const meshes = [S.card, S.dark].map((g, k) => { if (!g) return null; const own = new THREE.BufferGeometry(); for (const [e, v] of Object.entries(g.attributes)) own.setAttribute(e, v); own.setIndex(g.index); own.setAttribute('iLate', late); const m = new THREE.InstancedMesh(own, mats[k], n); m.renderOrder = k ? 2 : 0; m.name = `circus:${name}${k ? ':shade' : ''}`; m.frustumCulled = !o.moving; group.add(m); return m; }).filter(Boolean);
    return { name, q, group, meshes, tris: S.tris * n, reach, set(i, m) { for (const e of meshes) { e.setMatrixAt(i, m); e.instanceMatrix.needsUpdate = true; } }, done() { const v = new THREE.Vector3(), M4 = new THREE.Matrix4(), box = new THREE.Box3(); for (let i = 0; i < n; i++) { meshes[0].getMatrixAt(i, M4); const k = M4.getMaxScaleOnAxis(), c = v.setFromMatrixPosition(M4); box.expandByPoint(c.clone().addScalar(reach * k)); box.expandByPoint(c.clone().addScalar(-reach * k)); } const s = box.getBoundingSphere(new THREE.Sphere()); for (const e of meshes) e.boundingSphere = s; }, dispose() { for (const e of meshes) { e.dispose(); e.material.dispose(); } } };
  }
  /** The lamps on a figure's cards, for one figure: give the mesh the figure's matrix. */
  function lampsOf(name, r = 0.07, color) { const q = P[name], list = []; for (const c of q.cards) for (const [x, y, z, col] of c.lamps ?? []) list.push([x, y, z ?? c.z + 0.03, col ?? color ?? '#ffc25e', r, [c.m.slice(0, 4), [c.m[4], c.m[5], c.m[14], 0], [c.m[12], c.m[13], 0, 0], c.m.slice(6, 10), [c.m[10], c.m[11], 0, 0]]]); return list.length ? Object.assign(bulbs(list, 3), { matrixAutoUpdate: false }) : null; }
  /** The nearest card a ball goes through: M the figure's matrix, from and dir in the world. */
  const inv = new THREE.Matrix4(), O = new THREE.Vector3(), D = new THREE.Vector3();
  function hit(name, M4, from, dir, far, late, now) {
    const q = P[name]; inv.copy(M4).invert(); O.set(...from).applyMatrix4(inv); D.set(from[0] + dir[0], from[1] + dir[1], from[2] + dir[2]).applyMatrix4(inv).sub(O); if (Math.abs(D.z) < 1e-4) return null; let best = null;
    for (const c of q.cards) { const t = (c.z - O.z) / D.z; if (t < 0 || t > far || (best && t > best.t)) continue; const x = O.x + D.x * t, y = O.y + D.y * t, T = now + late; let [u, v] = back(x, y, c.m.slice(6, 12), T); if (c.m[14]) { u -= c.m[12] * Math.sin(TAU * T * c.m[14]); v -= c.m[13] * Math.sin(TAU * T * c.m[14] + 1); } [u, v] = back(u, v, c.m.slice(0, 6), T); if (!c.L.some((l) => inside(l, u, v)) || c.H.some((l) => inside(l, u, v))) continue; best = { t, x, y, z: c.z, front: D.z < 0, still: !(c.m[2] || c.m[5] || c.m[8] || c.m[11] || c.m[14]), color: c.c }; }
    return best;
  }
  return { many, lampsOf, hit, has: (n) => !!P[n], size: (n) => [P[n].w, P[n].h], prints: P, time, sheet: sheetTex, head, rest: raw.slice(at + head.points * 4 + head.tris * 6), dispose() { sheetTex.value.dispose(); maskTex.value.dispose(); } };
}
