// The audience of the great tent: every one who sits there is a body, a head and two cards before it, put together on the graphics
// card out of one small table of cut parts. A whole block of seats is one draw, 60 triangles for each of them.
//   const crowd = openCrowd(show);                               show: what readShow (show.js) gives
//   const block = crowd.seat([{ x, y, z, yaw }, ..], { seed });  yaw in degrees, 0 looks to +z; y the bench they sit on
//   A place may have lit: [r, g, b], the lamps' light where it stands, and lit2, the same when the show has begun; crowd.light(0..1) goes
//   from the one to the other.
//   crowd.cheer(0..1); crowd.duck(0..1);                         how loud they are; how deep they crouch behind the bench
//   block.hit(from, dir, far) -> { t, i } or null; block.knock(i);   he snaps over like a target, and comes up again
// Virgil, AD, 2026-12-28.
import * as THREE from 'three';
import { light, LAMPS } from './light.js';
const D = Math.PI / 180;
/** Corners a slot may have: body, head, the two cards before them. The studio cuts every part to fit. */
export const SLOTS = [42, 66, 36, 36], CORNERS = 180;
const VERT = `precision highp sampler2D; attribute vec4 iAt, iWho, iHow; attribute vec3 iDye, iHat, iLit, iLit2; attribute float iKnock;
uniform sampler2D uParts; uniform float uTime, uCheer, uDuck, uShow; uniform vec2 uNeck; uniform vec3 uMoonDir, uMoon, uSky, uLow; uniform vec3 uLampAt[${LAMPS}], uLampOf[${LAMPS}], uFlashAt, uFlash; uniform float uReach; uniform int uCount;
varying vec2 vT; varying vec3 vL, vW, vDye;
vec2 about(vec2 p, vec2 q, float a) { float c = cos(a), s = sin(a); p -= q; return vec2(c * p.x - s * p.y, s * p.x + c * p.y) + q; }
void main() {
  float slot = position.y, who = slot < 0.5 ? iWho.x : slot < 1.5 ? iWho.y : slot < 2.5 ? iWho.z : iWho.w; if (who == 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  int row = int(abs(who)) - 1; vec4 m = texelFetch(uParts, ivec2(0, row), 0), v = texelFetch(uParts, ivec2(1 + int(position.x), row), 0); vec2 p = v.xy; vT = v.zw;
  float k = iHow.x, when = iHow.y, pace = iHow.z, seed = iHow.w, T = uTime * pace + when, own = 0.7 * smoothstep(0.5, 0.75, sin(uTime * 0.19 * pace + when * 3.1)), loud = max(uCheer * (0.75 + 0.25 * seed), own), a = 0.0;
  if (slot > 1.5) {
    if (m.z < 0.5) a = m.w * sin(T * 1.6 + slot); else if (m.z < 1.5) a = -m.w * mix(0.22, abs(sin(T * 10.0)), loud); else if (m.z < 2.5) a = m.w * sin(T * mix(5.0, 11.0, uCheer)); else if (m.z < 3.5) a = -m.w * (1.0 - smoothstep(0.55, 0.9, sin(T * 1.3)));
    else { float up = smoothstep(0.25, 0.7, uCheer); a = up * 0.16 * sin(T * 8.0); p.y -= 0.62 * (1.0 - up); }
    p = about(p, m.xy, a); if (who < 0.0) p.x = -p.x;
  }
  float yaw = iAt.w; vec3 eye = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz; vec2 to = eye.xz - iAt.xz; float turn = atan(to.x, to.y) - yaw; turn = atan(sin(turn), cos(turn)); float back = smoothstep(2.6, 1.9, abs(turn)), look = clamp(turn, -0.6, 0.6) * back;
  float shade = slot < 0.5 ? mix(0.55, 1.0, smoothstep(0.0, 0.32, v.y)) * mix(1.0, 0.66, smoothstep(0.38, 0.54, v.y)) : slot < 1.5 ? 1.0 : mix(0.6, 1.0, smoothstep(0.0, 0.25, v.y));
  if (slot > 0.5 && slot < 1.5) { p = about(p, vec2(0.0), m.w + 0.05 * sin(T * 0.9 + seed * 9.0) + 0.06 * loud * sin(T * 5.0) * step(m.w, 0.01)); p.x = p.x * (1.0 - 0.14 * abs(look)) + 0.035 * look; p += uNeck; }
  p = about(p, vec2(0.0), 0.035 * sin(T * 0.7 + seed * 5.0) + 0.05 * uCheer * sin(T * 4.0)); p.y += 0.07 * uCheer * abs(sin(T * 5.0)) + 0.2 * smoothstep(0.55, 0.9, uCheer) * step(0.62, seed); p *= k; p.y -= smoothstep(0.0, 1.0, uDuck * 1.6 - seed * 0.6) * 0.55 * k;
  float gone = uTime - iKnock, over = gone < 0.0 || gone > 2.6 ? 0.0 : gone < 0.12 ? gone / 0.12 : gone < 2.1 ? 1.0 : (2.6 - gone) / 0.5; float z = slot * 0.016 * k, b = 1.45 * over; vec2 zy = vec2(z * cos(b) - p.y * sin(b), p.y * cos(b) + z * sin(b));
  yaw += look * 0.8; float c = cos(yaw), s = sin(yaw); vec4 w = modelMatrix * vec4(iAt.x + p.x * c + zy.x * s, iAt.y + zy.y, iAt.z - p.x * s + zy.x * c, 1.0); vW = w.xyz;
  vec3 N = normalize(mat3(modelMatrix) * vec3(s, 0.0, c)), L = mix(uLow, uSky, 0.5) + uMoon * max(dot(N, uMoonDir), 0.0) + mix(iLit, iLit2, uShow);
  for (int i = 0; i < ${LAMPS}; i++) { if (i >= uCount) break; vec3 d = uLampAt[i] - vW; float r = length(d); L += uLampOf[i] * smoothstep(19.0, 3.0, r) / (1.0 + r * r / (uReach * uReach)) * (0.35 + 0.65 * max(dot(N, d / r), 0.0)); }
  { vec3 d = uFlashAt - vW; float r = length(d); L += uFlash * smoothstep(16.0, 2.0, r) / (1.0 + r * r / 12.0) * (0.35 + 0.65 * max(dot(N, d / r), 0.0)); }
  vL = L * shade; vDye = slot > 0.5 && slot < 1.5 ? iHat : iDye; gl_Position = projectionMatrix * viewMatrix * w;
}`;
const FRAG = `precision highp float; uniform sampler2D uSheet; uniform vec3 uHaze, uTone; uniform float uThick; varying vec2 vT; varying vec3 vL, vW, vDye;
void main() { vec4 t = texture2D(uSheet, vT); vec3 c = t.rgb * mix(vec3(1.0), vDye, smoothstep(0.97, 0.82, t.a)); if (!gl_FrontFacing) c = vec3(0.33, 0.25, 0.16) * (0.8 + 0.4 * t.g);
  c *= vL * uTone; float far = length(cameraPosition - vW); c = mix(uHaze, c, exp(-uThick * uThick * far * far)); gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const rnd = (n) => { let t = (n + 0x6d2b79f5) | 0; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

export function openCrowd(show) {
  const C = show.crowd, row = (n) => { const back = n[0] === 'L' && !(n in C.rows), i = C.rows[back ? n.slice(1) : n]; return back ? -(i + 1) : i + 1; };
  const parts = Object.assign(new THREE.DataTexture(C.table, C.wide, C.high, THREE.RGBAFormat, THREE.FloatType), { needsUpdate: true }), mood = { uCheer: { value: 0 }, uDuck: { value: 0 }, uShow: { value: 0 } }, dyes = C.dyes.map((h) => { const c = new THREE.Color(h); return [c.r * 2.1, c.g * 2.1, c.b * 2.1]; });
  const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, uniforms: { ...light, ...mood, uTime: show.time, uSheet: show.sheet, uParts: { value: parts }, uNeck: { value: new THREE.Vector2(...C.neck) }, uTone: { value: new THREE.Color('#c9c2d6') } } });
  const at = new Float32Array(CORNERS * 3); SLOTS.reduce((v, n, s) => { for (let i = 0; i < n; i++) at.set([i, s, 0], (v + i) * 3); return v + n; }, 0); const corners = new THREE.BufferAttribute(at, 3);
  /** How high one reaches over his bench just now, as he is drawn: k his size, seed his own number. */
  const soft = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, tall = (k, seed) => k * (0.9 + (seed >= 0.62 ? 0.2 * soft(0.55, 0.9, mood.uCheer.value) : 0) - 0.55 * soft(0, 1, mood.uDuck.value * 1.6 - seed * 0.6));
  /** places: [{ x, y, z, yaw, lit?: [r, g, b] }]. o.seed; o.full: how many of the seats are taken, 0 to 1. */
  function seat(places, o = {}) {
    const seed = o.seed ?? 1, sit = places.filter((_, i) => rnd(seed * 977 + i * 13) < (o.full ?? 1)), n = sit.length, a = { iAt: 4, iWho: 4, iHow: 4, iDye: 3, iHat: 3, iLit: 3, iLit2: 3, iKnock: 1 }, buf = Object.fromEntries(Object.entries(a).map(([k, s]) => [k, new Float32Array(n * s)])), last = []; let lastDye = -1;
    sit.forEach((q, i) => {
      let w, j = 0; do w = Math.floor(rnd(seed * 31 + i * 7 + j * 1013) * C.people.length); while (last.includes(w) && ++j < 9); last.push(w); if (last.length > 7) last.shift(); const [b, h, holds, k = 1] = C.people[w]; let d; j = 0; do d = Math.floor(rnd(seed * 53 + i * 17 + j * 911) * dyes.length); while (d === lastDye && ++j < 9); lastDye = d;
      buf.iAt.set([q.x + (rnd(i + seed * 3) - 0.5) * 0.05, q.y, q.z, (q.yaw ?? 0) * D], i * 4); buf.iWho.set([row(b), row(h), holds[0] ? row(holds[0]) : 0, holds[1] ? row(holds[1]) : 0], i * 4); buf.iHow.set([k * (0.95 + 0.12 * rnd(i * 5 + seed)), rnd(i * 11 + seed) * 6.28, 0.82 + 0.36 * rnd(i * 3 + seed * 7), rnd(i * 19 + seed * 5)], i * 4);
      buf.iDye.set(dyes[d], i * 3); buf.iHat.set(dyes[(d + 3 + Math.floor(rnd(i * 23) * 5)) % dyes.length], i * 3); buf.iLit.set(q.lit ?? o.lit ?? [0, 0, 0], i * 3); buf.iLit2.set(q.lit2 ?? q.lit ?? o.lit ?? [0, 0, 0], i * 3); buf.iKnock[i] = -99;
    });
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', corners); for (const [k, s] of Object.entries(a)) g.setAttribute(k, new THREE.InstancedBufferAttribute(buf[k], s)); g.instanceCount = n;
    const box = new THREE.Box3(); for (const q of sit) box.expandByPoint(new THREE.Vector3(q.x, q.y + 0.5, q.z)); g.boundingSphere = box.getBoundingSphere(new THREE.Sphere()); g.boundingSphere.radius += 1;
    const m = new THREE.Mesh(g, mat); m.name = 'show:crowd'; const inv = new THREE.Matrix4(), O = new THREE.Vector3(), V = new THREE.Vector3();
    return Object.assign(m, { people: sit, tris: n * 60, knock(i) { buf.iKnock[i] = show.time.value; g.attributes.iKnock.needsUpdate = true; },
      hit(from, dir, far = 200) { m.updateWorldMatrix(true, false); inv.copy(m.matrixWorld).invert(); O.set(...from).applyMatrix4(inv); V.set(from[0] + dir[0], from[1] + dir[1], from[2] + dir[2]).applyMatrix4(inv).sub(O); let best = null; for (let i = 0; i < n; i++) { if (show.time.value - buf.iKnock[i] < 2.4) continue; const x = buf.iAt[i * 4] - O.x, z = buf.iAt[i * 4 + 2] - O.z, l = V.x * V.x + V.z * V.z; if (l < 1e-6) continue; const t = (x * V.x + z * V.z) / l; if (t < 0 || t > far || (best && t > best.t)) continue; if (Math.hypot(O.x + V.x * t - buf.iAt[i * 4], O.z + V.z * t - buf.iAt[i * 4 + 2]) > 0.24) continue; const y = O.y + V.y * t - buf.iAt[i * 4 + 1]; if (y > 0 && y < tall(buf.iHow[i * 4], buf.iHow[i * 4 + 3])) best = { t, i }; } return best; } });
  }
  return { seat, mat, cheer(v) { mood.uCheer.value = v; }, duck(v) { mood.uDuck.value = v; }, light(v) { mood.uShow.value = v; }, dispose() { mat.dispose(); parts.dispose(); } };
}
