// The rings of fire: a ring wound with cloth, and round it tongues of cut paper in three layers, deep behind, gold, and nearly white
// in front. They jump from shape to shape eleven times a second, as a paper theatre's flames would. Every tongue stands on the ring
// and turns its broad side to whoever looks, so the ring burns from the side too. Dark until lit; then the fire runs from the
// bottom up both sides and meets at the top.
//   const fire = openFire(show);  const r = fire.rings([{ stand: 'stand' | 'hang' | 'none', floor: y of a ground its light ends at, tall: 1 (how high it burns) }, ..]);  scene.add(r.group);
//   r.set(i, matrix); r.lit(i, 0..1);  r.lamps: two for each ring, to be laid among the place's lamps ([{ x, y, z, power, color }])
// The matrix puts the ring's middle; its opening looks along z and is 2.4 m wide.  Virgil, AD, 2026-12-28.
import * as THREE from 'three';
import { light } from './light.js';
const TAU = Math.PI * 2, R = 1.28;
const VERT = `attribute vec4 aFire; attribute vec2 uvIn; uniform float uTime, uLit, uTall; varying vec2 vT; varying float vHot; varying vec3 vW;
float hash(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
void main() {
  float ang = aFire.x, seed = aFire.y, size = aFire.z, kind = aFire.w, T = floor(uTime * 11.0 + seed * 3.0), n0 = hash(seed * 7.1 + T), n1 = hash(seed * 3.7 + T * 1.7 + 4.0);
  float from = abs(atan(cos(ang), -sin(ang))) / 3.14159265, on = smoothstep(from * 0.72, from * 0.72 + 0.28, uLit), low = smoothstep(0.55, -0.9, sin(ang)); vec2 out2 = vec2(cos(ang), sin(ang)); vec3 w; float k = length(modelMatrix[0].xyz);
  if (kind > 2.5) { float age = fract(uTime * (0.35 + 0.3 * seed) + seed * 17.0), s = on * (1.0 - age) * 0.05 * step(0.5, uLit); vec2 b = out2 * ${R} + vec2(0.22 * sin(uTime * 2.0 + seed * 40.0) * age, age * (1.4 + seed)), c = (position.xy - vec2(0.0, 0.5)) * s * vec2(2.0, 1.6) * k; w = (modelMatrix * vec4(b, 0.2 * sin(uTime * 1.3 + seed * 60.0) * age, 1.0)).xyz + vec3(viewMatrix[0].x, viewMatrix[1].x, viewMatrix[2].x) * c.x + vec3(0.0, c.y, 0.0); }
  else { w = (modelMatrix * vec4(out2 * ${R}, 0.0, 1.0)).xyz; vec3 eye = normalize(cameraPosition - w), way = normalize(mat3(modelMatrix) * vec3(out2 * 0.6 + vec2(0.0, 0.8), 0.0)), side = cross(way, eye); float broad = length(side); side = broad > 0.04 ? side / broad : normalize(modelMatrix[0].xyz); if (n1 < 0.5) side = -side; float L = size * (0.72 + 0.5 * n0) * mix(1.0, 0.42, low) * on * (1.0 + 0.7 * on * (1.0 - smoothstep(from * 0.72 + 0.28, from * 0.72 + 0.75, uLit))), W = size * (0.92 + 0.3 * n1) * mix(1.0, 0.75, low) * smoothstep(0.0, 0.4, on); float y = position.y; w += k * (side * (position.x * W * mix(0.55, 1.0, uTall) + (n0 - 0.5) * 0.24 * y * y * L) + way * (y - 0.07) * L * uTall + eye * position.z); }
  vT = uvIn; vHot = kind; vW = w; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`;
const FRAG = `precision highp float; uniform sampler2D uSheet; uniform vec3 uHaze; uniform float uThick; varying vec2 vT; varying float vHot; varying vec3 vW;
void main() { vec3 t = texture2D(uSheet, vT).rgb, c = t * t * (vHot > 1.5 ? 2.3 : vHot > 0.5 ? 1.95 : 1.5) + t * 0.25; float far = length(cameraPosition - vW); c = mix(uHaze, c, exp(-uThick * uThick * far * far * 0.5)); gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const HALO = `varying vec2 vP; varying float vY; uniform float uLit; void main() { vP = position.xy; float k = length(modelMatrix[0].xyz); vec4 q = modelViewMatrix * vec4(0.0, 0.25, 0.0, 1.0); q.xy += position.xy * k; q.z += 0.3; vY = cameraPosition.y + dot(q.xyz, viewMatrix[1].xyz); gl_Position = projectionMatrix * q; }`;
const HALO_F = `varying vec2 vP; varying float vY; uniform float uLit, uTime, uFloor; void main() { float r = length(vP), g = pow(max(0.0, 1.0 - r / 3.4), 2.2) * 0.27 + 0.2 * exp(-pow((r - 1.45) * 1.9, 2.0)); g *= smoothstep(uFloor, uFloor + 1.3, vY) * smoothstep(0.1, 1.0, uLit) * (0.92 + 0.08 * sin(floor(uTime * 11.0) * 2.7)); gl_FragColor = vec4(vec3(1.0, 0.5, 0.16) * g, 0.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function openFire(show) {
  // one net of corners for every ring: 28 deep tongues, 22 gold, 16 pale, 30 sparks
  const pos = [], uv = [], fire = [], shape = (n) => show.shapes[n], put = (n, z, a, seed, size, kind) => { for (const [x, y, u, v] of shape(n)) { pos.push(x, y, z); uv.push(u, v); fire.push(a, seed, size, kind); } }, rnd = (i) => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); }; let k = 0;
  const layer = (count, names, zs, size, kind) => { for (const z of zs) for (let i = 0; i < count; i++) { k++; put(names[i % names.length], z + 0.012 * (i % 3), ((i + 0.4 * (rnd(k) - 0.5)) / count) * TAU + kind * 0.13 + z, rnd(k * 3), size * (0.8 + 0.45 * rnd(k * 5)), kind); } };
  layer(28, ['flameA0', 'flameA1', 'flameA2'], [-0.012], 0.86, 0); layer(22, ['flameB0', 'flameB1', 'flameB2'], [0.06], 0.6, 1); layer(16, ['flameC0', 'flameC1'], [0.1], 0.38, 2); layer(30, ['flameB1'], [0], 1, 3);
  const net = new THREE.BufferGeometry(); net.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); net.setAttribute('uvIn', new THREE.Float32BufferAttribute(uv, 2)); net.setAttribute('aFire', new THREE.Float32BufferAttribute(fire, 4)); net.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.5, 0), 3.4); const card = new THREE.PlaneGeometry(6.8, 6.8); card.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 5);
  function rings(list, o = {}) {
    const group = new THREE.Group(), n = list.length, M = new THREE.Matrix4(), T = new THREE.Matrix4(), V = new THREE.Vector3(), want = { hoop: list.map((_, i) => i), hoopStand: [], hoopFoot: [], hoopHang: [] }, warm = new THREE.Color('#ff9a3c'); list.forEach((q, i) => { if (q.stand === 'stand') { want.hoopStand.push(i); want.hoopFoot.push(i); } else if (q.stand === 'hang') want.hoopHang.push(i); });
    const sets = Object.entries(want).filter(([, w]) => w.length).map(([name, w]) => { const m = show.many(name, w.map(() => ({ phase: 0 })), { moving: true, layers: 1, self: o.self ?? 0 }); group.add(m.group); return { name, w, m }; }), lamps = list.flatMap(() => [-1, 1].map((s) => ({ x: 0, y: -99, z: 0, s, power: 0, color: warm.getStyle() })));
    const flames = list.map((q) => { const uLit = { value: 0 }, uFloor = { value: q.floor ?? -999 }, m = new THREE.Mesh(net, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, uniforms: { uTime: show.time, uLit, uTall: { value: q.tall ?? 1 }, uSheet: show.sheet, uHaze: light.uHaze, uThick: light.uThick } })), h = new THREE.Mesh(card, new THREE.ShaderMaterial({ vertexShader: HALO, fragmentShader: HALO_F, uniforms: { uTime: show.time, uLit, uFloor }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor })); for (const e of [m, h]) { e.matrixAutoUpdate = false; e.visible = false; group.add(e); } m.name = 'show:fire'; h.name = 'show:fire-light'; h.renderOrder = 5; return { m, h, uLit, uFloor }; });
    return { group, lamps, count: n, tris: (pos.length / 9) * n + sets.reduce((s, e) => s + e.m.tris, 0),
      set(i, m) { for (const e of sets) { const j = e.w.indexOf(i); if (j < 0) continue; if (e.name === 'hoopFoot') e.m.set(j, T.makeRotationY(Math.PI / 2).premultiply(m)); else e.m.set(j, m); } for (const e of [flames[i].m, flames[i].h]) { e.matrix.copy(m); e.matrixWorldNeedsUpdate = true; } if (list[i].stand === 'stand') flames[i].uFloor.value = m.elements[13] - 2 * Math.hypot(m.elements[4], m.elements[5], m.elements[6]); for (const s of [0, 1]) { const l = lamps[i * 2 + s]; V.set(l.s * 0.95, 0.75, 0).applyMatrix4(M.copy(m)); l.x = V.x; l.y = V.y; l.z = V.z; } },
      lit(i, u) { const f = flames[i]; f.uLit.value = u; f.m.visible = f.h.visible = u > 0.001; for (const s of [0, 1]) lamps[i * 2 + s].power = 1.15 * u; },
      dispose() { for (const f of flames) { f.m.material.dispose(); f.h.material.dispose(); } for (const e of sets) e.m.dispose(); } };
  }
  return { rings, dispose() { net.dispose(); card.dispose(); } };
}
