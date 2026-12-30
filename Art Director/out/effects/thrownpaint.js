// Blood and gunfire as thrown paint (Robin's pick, 2026-12-24): the fire, the powder smoke, the paint off a man who is
// hit, and the headshot, which is more of everything and an effect of its own (Robin: "more blood if its a headshot, and
// give an extra effect that you can really see and feel the impact").
//
// Everything in the air is a flat card facing the eye, all of them in ONE draw from one sheet of pictures (paint.webp).
// Everything that stays (splashes on the ground, a splash with drips on a wall, the pool) is a second draw. Standalone:
// the game may take the file as it is.
//
//   const paint = makeThrownPaint(scene, { map, cells, ray, light, dress });
//     map     the sheet as a texture (sRGB). cells: `cells` of effects.json
//     ray     (from, dir, far) => { point, normal } or null: the still world only (ground, walls), arrays of three numbers
//     light   (x, y, z) => [r, g, b]: how bright a pale thing is there (1 is full sun)
//     dress   (material) => material: the game's own way to light a surface, for the marks (optional)
//   paint.shot({ from, dir, to, right, up, gap, big, thin })   the gun: from its mouth. big: 1 for the six-shooter
//   paint.struck(hits, dir, eye)      the men a shot struck: hits as the game's events have them ({ kind: 'enemy' | 'head',
//                                     point, enemy, killed }); balls in the same man count as one, harder. Returns the FEEL
//                                     of the hardest of them, for the game to hold the world and move the picture
//   paint.fell(x, y, z)               a dead man has come to lie here: the pool grows, dust rises
//   paint.update(dt, camera)          dt in real time: the paint flies on while the world is held
//   paint.clear()
// Virgil, AD, 2026-12-24.
import * as THREE from 'three';

/**
 * What the game does at a hit, beside the paint (all mine, Robin's to feel). hold: the world stands still, seconds.
 * punch: the picture closes in by this many degrees and comes back within `back` seconds. shake: degrees. dark: the man
 * is one dark shape for this long, so he stands out against the burst.
 */
export const FEEL = {
  hit: { hold: 0, punch: 0.25, back: 0.12, shake: 0, dark: 0 },
  kill: { hold: 0.035, punch: 0.8, back: 0.16, shake: 0.25, dark: 0 },
  headHit: { hold: 0.05, punch: 1.7, back: 0.22, shake: 0.5, dark: 0.055 }, // in the head and still up: a wanted man takes more than one
  head: { hold: 0.07, punch: 2.4, back: 0.26, shake: 0.7, dark: 0.07 },
};
/** How much paint. burst: metres across; strokes, drops, mist: how many; reach: how hard they are thrown; wall: the splash behind him, metres high. */
export const MUCH = {
  hit: { burst: 0.72, strokes: 4, drops: 12, mist: 2, reach: 0.8, wall: 0.75, marks: 6 },
  kill: { burst: 1.25, strokes: 8, drops: 20, mist: 3, reach: 1, wall: 1.25, marks: 11 },
  headHit: { burst: 1.9, strokes: 13, drops: 28, mist: 1, reach: 1.3, wall: 1.5, marks: 14 }, // little mist: he must be seen for the next shot
  head: { burst: 3.3, strokes: 22, drops: 46, mist: 6, reach: 1.5, wall: 2.8, marks: 24 },
};

const VERT = /* glsl */ `
attribute vec4 at;
attribute vec4 size;
attribute vec4 cell;
attribute vec4 tint;
attribute vec3 way;
varying vec2 vUv;
varying vec4 vTint;
varying vec2 vKind;
varying float vDepth;
void main() {
  vec4 mv = viewMatrix * vec4(at.xyz, 1.0);
  vec2 s = size.xy;
  float turn = at.w;
  float speed = length(way);
  if (speed > 0.0) { // a stroke lies along the way it flies, shorter when it comes at the eye
    vec3 w = (viewMatrix * vec4(way, 0.0)).xyz;
    vec3 e = normalize(mv.xyz);
    w -= e * dot(w, e);
    turn = atan(w.y, w.x);
    s.x = mix(min(s.x, s.y * 1.2), s.x, clamp(length(w) / speed, 0.0, 1.0));
  }
  vec2 c = position.xy * s;
  float cs = cos(turn), sn = sin(turn);
  mv.xy += vec2(c.x * cs - c.y * sn, c.x * sn + c.y * cs);
  gl_Position = projectionMatrix * mv;
  vUv = cell.xy + (position.xy + 0.5) * cell.zw;
  vTint = tint;
  vKind = size.zw;
  vDepth = -mv.z;
}
`;
const FRAG = /* glsl */ `
uniform sampler2D uMap;
uniform vec3 uFog;
uniform float uDensity;
varying vec2 vUv;
varying vec4 vTint;
varying vec2 vKind; // x: where the relief is cut (0: a soft picture), y: 1 adds light
varying float vDepth;
void main() {
  vec4 t = texture2D(uMap, vUv);
  float a = t.a;
  if (vKind.x > 0.0) { float e = max(fwidth(t.a) * 0.75, 0.004); a = smoothstep(vKind.x - e, vKind.x + e, t.a); }
  a *= vTint.a;
  if (a < 0.004) discard;
  float f = 1.0 - exp(-uDensity * uDensity * vDepth * vDepth);
  vec3 c = mix(t.rgb * vTint.rgb, uFog, f * (1.0 - vKind.y));
  gl_FragColor = vec4(c, a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor = vec4(gl_FragColor.rgb * a, a * (1.0 - vKind.y));
}
`;

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const vec = (a) => (Array.isArray(a) ? V(a[0], a[1], a[2]) : a.clone());
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const UP = V(0, 1, 0);

export function makeThrownPaint(scene, { map, cells, ray, light = () => [1, 1, 1], dress = null, max = 420, marks: MARKS = 160, seed = 1 } = {}) {
  let s = seed >>> 0;
  const rnd = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const r2 = (a, b) => a + (b - a) * rnd(), turn = () => rnd() * Math.PI * 2;
  const SHEET = cells.size, uv = (name, i = Math.floor(rnd() * cells.at[name].length)) => { const [x, y, w, h] = cells.at[name][i % cells.at[name].length], k = 1; return [(x + k) / SHEET[0], 1 - (y + h - k) / SHEET[1], (w - 2 * k) / SHEET[0], (h - 2 * k) / SHEET[1]]; };

  // ---- the cards in the air
  const geo = new THREE.InstancedBufferGeometry(), quad = new THREE.PlaneGeometry(1, 1);
  geo.index = quad.index; geo.setAttribute('position', quad.attributes.position);
  const attr = (name, n) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * n), n).setUsage(THREE.DynamicDrawUsage); geo.setAttribute(name, a); return a; };
  const A = { at: attr('at', 4), size: attr('size', 4), cell: attr('cell', 4), tint: attr('tint', 4), way: attr('way', 3) };
  geo.instanceCount = 0;
  const uniforms = { uMap: { value: map }, uFog: { value: new THREE.Color() }, uDensity: { value: 0 } };
  const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, side: THREE.DoubleSide }));
  mesh.frustumCulled = false; mesh.renderOrder = 8; mesh.name = 'thrown paint'; scene.add(mesh);
  let cards = [], peak = 0;
  /**
   * o: cell, p, v, g (falls), drag, life, delay, w, h (metres), grow: (u) => scale, cut: (u) => 0.5..1 (relief) or alpha: (u)
   * => 0..1 (soft), add, tint [r, g, b], roll, spin, fly (lies along its way), layer (higher is drawn later), land: (card) => {}, follow: () => point
   */
  const card = (o) => { if (cards.length >= max) { const i = cards.findIndex((c) => !c.keep); if (i < 0) return null; cards.splice(i, 1); } const c = { age: -(o.delay ?? 0), roll: 0, spin: 0, g: 0, drag: 0, layer: 5, add: 0, tint: [1, 1, 1], ...o, p: o.p.clone(), v: o.v ? o.v.clone() : V(), uv: uv(o.cell, o.i) }; cards.push(c); return c; };

  // ---- the marks that stay
  const mPos = new Float32Array(MARKS * 18), mNor = new Float32Array(MARKS * 18), mUv = new Float32Array(MARKS * 12), mSky = new Float32Array(MARKS * 6).fill(1), mGeo = new THREE.BufferGeometry();
  for (const [n, a, k] of [['position', mPos, 3], ['normal', mNor, 3], ['uv', mUv, 2], ['skyVis', mSky, 1]]) mGeo.setAttribute(n, new THREE.BufferAttribute(a, k).setUsage(THREE.DynamicDrawUsage));
  let mMat = new THREE.MeshLambertMaterial({ map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 });
  if (dress) mMat = dress(mMat) ?? mMat;
  { const was = mMat.onBeforeCompile, key = mMat.customProgramCacheKey?.() ?? ''; // the edge of the paint, cut sharp from the relief
    mMat.onBeforeCompile = (sh, r) => { was?.call(mMat, sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <alphatest_fragment>', 'float cutE = max(fwidth(diffuseColor.a) * 0.75, 0.004);\ndiffuseColor.a = smoothstep(0.5 - cutE, 0.5 + cutE, diffuseColor.a);\nif (diffuseColor.a < 0.01) discard;'); };
    mMat.customProgramCacheKey = () => key + 'thrown-paint'; }
  const mMesh = new THREE.Mesh(mGeo, mMat); mMesh.frustumCulled = false; mMesh.receiveShadow = true; mMesh.renderOrder = 3; mMesh.name = 'thrown paint, marks'; scene.add(mMesh);
  let mHead = 0, growing = [], probe = null;
  /** Lays a mark. `along`: the way the picture's right (or up, for a wall) shall lie. grow: (u) => [kx, ky], over `dur` seconds. */
  function mark(cell, point, normal, w, h, o = {}) {
    const n = normal.clone().normalize(), a = (o.along ?? V(r2(-1, 1), r2(-1, 1), r2(-1, 1))).clone(); a.addScaledVector(n, -a.dot(n)); if (a.lengthSq() < 1e-6) a.set(n.y, n.z, n.x).cross(n); a.normalize();
    const U = o.up ? a.clone().cross(n).normalize() : a, W = n.clone().cross(U).normalize();
    // where the wall or the ground ends sooner than the mark, the mark is cut there
    const reach = (d, far) => { if (far < 0.17 || !ray) return far; for (const k of [1, 0.78, 0.56, 0.36, 0.2]) { const q = point.clone().addScaledVector(n, 0.12).addScaledVector(d, far * k), hit = ray(q.toArray(), [-n.x, -n.y, -n.z], 0.26); if (hit && vec(hit.normal).dot(n) > 0.9) return far * k; } return far * 0.12; };
    const box = [-reach(U.clone().negate(), w / 2), reach(U, w / 2), -reach(W.clone().negate(), h * (o.up ? 0.73 : 0.5)), reach(W, h * (o.up ? 0.27 : 0.5))];
    const m = { slot: mHead, p: point.clone().addScaledVector(n, 0.012 + (mHead % 8) * 0.0009), n, U, W, w, h, box, up: !!o.up, uv: uv(cell, o.i), grow: o.grow ?? null, dur: o.dur ?? 0.001, age: -(o.delay ?? 0) };
    growing = growing.filter((g) => g.slot !== mHead); mHead = (mHead + 1) % MARKS; growing.push(m);
    const sky = probe ? probe(point.x + n.x * 0.25, point.y + n.y * 0.25, point.z + n.z * 0.25) : 1; for (let k = 0; k < 6; k++) { mSky[m.slot * 6 + k] = sky; mNor.set([n.x, n.y, n.z], m.slot * 18 + k * 3); }
    mPos.fill(0, m.slot * 18, m.slot * 18 + 18); for (const k of ['position', 'normal', 'skyVis']) mGeo.attributes[k].needsUpdate = true;
  }
  function lay(m, u) {
    const [kx, ky] = m.grow ? m.grow(u) : [1, 1], [a0, a1, b0, b1] = m.box, top = m.up ? 0.27 : 0.5, X0 = Math.max(a0, (-m.w / 2) * kx), X1 = Math.min(a1, (m.w / 2) * kx), Y0 = Math.max(b0, -m.h * (1 - top) * ky), Y1 = Math.min(b1, m.h * top * (m.up ? kx : ky));
    const s = (x) => m.uv[0] + (x / (m.w * kx) + 0.5) * m.uv[2], t = (y) => m.uv[1] + (y / (m.h * (m.up && y > 0 ? kx : ky)) + 1 - top) * m.uv[3];
    const at = (x, y) => [m.p.x + m.U.x * x + m.W.x * y, m.p.y + m.U.y * x + m.W.y * y, m.p.z + m.U.z * x + m.W.z * y], q = [[X0, Y0], [X1, Y0], [X1, Y1], [X0, Y1]], i = [0, 1, 2, 0, 2, 3];
    i.forEach((k, j) => { mPos.set(at(...q[k]), m.slot * 18 + j * 3); mUv.set([s(q[k][0]), t(q[k][1])], m.slot * 12 + j * 2); });
  }
  const floorAt = (p) => { const h = ray?.([p.x, p.y + 0.5, p.z], [0, -1, 0], 6); return h ? { point: vec(h.point), normal: vec(h.normal) } : null; };

  // ---- small helpers for the ways things grow and go
  const pop = (peakAt, over, end) => (u) => (u < peakAt ? 0.3 + (over - 0.3) * Math.sin((u / peakAt) * Math.PI * 0.5) : over + (end - over) * ((u - peakAt) / (1 - peakAt)));
  const swell = (a, b) => (u) => a + (b - a) * (1 - (1 - u) ** 2);
  const thin = (from, a = 0.5, b = 0.985) => (u) => (u < from ? a : a + (b - a) * ((u - from) / (1 - from)) ** 1.25); // the paint thins, tears into threads and is gone
  const dim = (l, k) => [l[0] * k, l[1] * k, l[2] * k];
  const around = (d, spread, speed) => V(r2(-1, 1), r2(-1, 1), r2(-1, 1)).normalize().multiplyScalar(spread).add(d).normalize().multiplyScalar(speed);

  function shot({ from, dir, right, up = UP, gap = null, big = 1, thin: wisp = false, to = null, follow = null }) {
    const m = vec(from), d = vec(dir).normalize(), rt = right ? vec(right) : V(-d.z, 0, d.x).normalize(), u3 = vec(up), day = light(m.x, m.y, m.z), l = day.map((c) => c * 0.35 + ((day[0] + day[1] + day[2]) / 3) * 0.65), at = follow ? () => vec(follow()) : () => m;
    if (!wisp) {
      card({ cell: 'tongue', p: m.clone().addScaledVector(d, 0.42 * big), v: d.clone().multiplyScalar(1.5), fly: true, w: 0.85 * big, h: 0.13 * big, life: 0.09, grow: (u) => 1 - 0.35 * u, alpha: (u) => 1 - u ** 2, add: 1, tint: [1.5, 1.25, 1], layer: 9 });
      card({ cell: 'flash', p: m.clone().addScaledVector(d, 0.1), w: 0.25 * big, h: 0.25 * big, roll: turn(), life: 0.075, follow: () => at().clone().addScaledVector(d, 0.1), grow: pop(0.3, 1.15, 0.8), alpha: (u) => (u < 0.35 ? 1 : 1 - (u - 0.35) / 0.65), add: 1, tint: [1.5, 1.3, 1], layer: 10 });
      card({ cell: 'glow', p: m, w: 0.7 * big, h: 0.7 * big, life: 0.13, alpha: (u) => 0.22 * (1 - u), add: 1, layer: 8 });
      if (gap) for (const sg of [-1, 1]) card({ cell: 'glow', p: vec(gap).addScaledVector(rt, sg * 0.05), v: rt.clone().multiplyScalar(sg * 1.6).addScaledVector(u3, 0.5), w: 0.22, h: 0.22, life: 0.1, alpha: (u) => 0.9 * (1 - u), add: 1, tint: [1.6, 1.3, 1], layer: 10 });
      for (let i = 0; i < Math.round(11 * Math.min(1.6, big)); i++) { const q = r2(0.007, 0.014); card({ cell: 'ember', p: m.clone().addScaledVector(d, 0.35), v: around(d, 0.26, r2(5, 15)), g: 3.5, drag: 3.4, fly: true, w: q * 5, h: q, life: r2(0.28, 0.7), alpha: (u) => 1 - u * u, add: 1, tint: [1.8, 1.2, 0.6], layer: 9 }); }
    }
    // the smoke leaves the line of the shot at once, up and to the gun's side, so the man shot at is seen by the next beat
    const n = wisp ? 2 : Math.round(6 * Math.min(1.7, big));
    for (let i = 0; i < n; i++) { const w = r2(0.3, 0.5) * (wisp ? 0.3 : Math.min(big, 1.5)); card({ cell: 'smoke', p: m.clone().addScaledVector(d, 0.2 + i * 0.13), v: d.clone().multiplyScalar(r2(0.8, 4.2) * Math.sqrt(big)).addScaledVector(rt, r2(0.45, 1.3)).addScaledVector(u3, r2(0.35, 1.1)), wind: rt.clone().multiplyScalar(r2(0.16, 0.36)).add(V(0, r2(0.18, 0.34), 0)), drag: 2.3, w, h: w, roll: turn(), spin: r2(-0.5, 0.5), life: r2(1.5, 2.3), grow: swell(0.4, 3), alpha: (u) => 0.6 * clamp(u * 16) * (1 - u) ** 1.25, tint: dim(l, r2(0.78, 0.9)), layer: 4 }); }
    if (to) { const e = vec(to), len = e.distanceTo(m); if (len > 1.5) card({ cell: 'streak', p: m.clone().lerp(e, 0.5), v: d.clone().multiplyScalar(0.01), fly: true, w: len * 0.9, h: 0.045, life: 0.09, alpha: (u) => 1 - u, add: 1, tint: [1.7, 1.5, 1.2], layer: 3 }); }
  }

  /** One man struck. kind: 'hit', 'kill' or 'head'. `hard`: 1, more for several balls at once. */
  function blood(kind, point, dir, eye, hard = 1) {
    const K = MUCH[kind], head = kind === 'head' || kind === 'headHit', up1 = kind === 'headHit', p = vec(point), d = vec(dir).normalize(), flat = d.clone().setY(0).normalize(), e = vec(eye), seen = clamp(Math.max(...light(p.x, p.y, p.z)), 0.72, 1.15), l = [seen, seen * 0.98, seen * 0.95], dist = p.distanceTo(e); // blood is the one red: it is read in the dark too
    const far = clamp(dist / 15, 1, head ? 2 : 1.6), much = clamp(hard, 1, 1.7), side = rnd() < 0.5 ? -1 : 1, across = V(-flat.z, 0, flat.x).multiplyScalar(side), lift = (k) => dim(l, k); // seen as well across the street as across a room
    // the paint leaves across the shooter's eye, to one side and up, never straight away where the man hides it
    const out = flat.clone().multiplyScalar(0.38).addScaledVector(across, 0.85).add(V(0, head ? 0.62 : 0.3, 0)).normalize(), from = p.clone().addScaledVector(out, head ? 0.06 : 0.16);
    const S = K.burst * far * Math.sqrt(much);
    if (head) {
      // the very frame: a white star where the ball struck, a burst of paint behind him, a ring swept round it
      card({ cell: 'star', p: p.clone().addScaledVector(d, -0.22), w: 1.5 * far, h: 1.5 * far, roll: r2(-0.4, 0.4), life: 0.085, grow: pop(0.3, 1.1, 0.7), alpha: (u) => (u < 0.5 ? 1 : 2 - 2 * u), add: 1, tint: [2.6, 2.4, 2], layer: 12, keep: true });
      card({ cell: 'burst', p: p.clone().addScaledVector(d, 0.3).add(V(0, 0.06, 0)), v: V(0, 0.5, 0), g: 2.2, w: S * side, h: S, roll: r2(-0.25, 0.25), life: 0.24, grow: pop(0.1, 1.06, 1.24), cut: thin(0.34), tint: lift(1.12), layer: 2, keep: true });
      card({ cell: 'burst', p: p.clone().addScaledVector(d, 0.34).addScaledVector(across, 0.18), v: V(0, 0.8, 0), g: 3, w: S * 0.72 * -side, h: S * 0.72, roll: turn(), life: 0.28, delay: 0.035, grow: pop(0.2, 1.2, 1.5), cut: thin(0.18), tint: lift(0.92), layer: 1.5, keep: true });
      card({ cell: 'ring', p: p.clone().addScaledVector(d, 0.25), w: 3.5 * far, h: 3.5 * far, roll: turn(), spin: 1.4, life: 0.24, delay: 0.012, grow: (u) => 0.2 + 0.86 * (1 - (1 - u) ** 3), cut: thin(0.3), tint: [1.25, 1.2, 1.1], layer: 1, keep: true });
    } else {
      card({ cell: 'star', p: p.clone().addScaledVector(d, -0.18), w: 0.5 * far, h: 0.5 * far, roll: turn(), life: 0.05, alpha: () => 0.9, add: 1, tint: [1.6, 1.3, 1], layer: 12 });
      card({ cell: kind === 'kill' ? 'burst' : 'blot', p: from.clone().addScaledVector(out, S * 0.16), v: out.clone().multiplyScalar(1.4), g: 3, w: S * side, h: S, roll: r2(-0.5, 0.5), life: kind === 'kill' ? 0.32 : 0.24, grow: pop(0.16, 1.04, 1.2), cut: thin(0.22), tint: lift(1.05), layer: 6 });
    }
    for (let i = 0; i < K.mist; i++) { const w = r2(0.45, 0.75) * (head ? 1.25 : 0.85) * Math.sqrt(far); card({ cell: 'mist', p: from.clone().addScaledVector(out, r2(0, 0.25)), v: out.clone().multiplyScalar(r2(0.7, 2.4) * K.reach).add(V(r2(-0.3, 0.3), r2(0.05, 0.6), r2(-0.3, 0.3))), drag: 3.2, g: 0.35, w, h: w, roll: turn(), spin: r2(-0.6, 0.6), life: r2(0.55, 1) * (up1 ? 0.5 : head ? 1.3 : 1), grow: swell(0.45, up1 ? 1.4 : head ? 2.5 : 1.9), alpha: (u) => 0.72 * clamp(u * 14) * (1 - u) ** 1.2, tint: lift(1), layer: 3 }); }
    // long strokes flung off a brush; where one comes down it leaves a splash that reaches on the way it flew
    let left = Math.round(K.marks * much); const ground = floorAt(p)?.point.y ?? p.y - 1.4;
    const land = (size, chance) => (c) => { if (left <= 0 || rnd() > chance) return; const f = floorAt(c.p); if (!f || Math.abs(f.point.y - c.p.y) > 0.45) return; left--; mark(rnd() < 0.75 ? 'splat' : 'blot', f.point, f.normal, size, size, { along: V(c.v.x, 0, c.v.z), grow: (u) => [0.45 + 0.55 * u ** 0.5, 0.6 + 0.4 * u ** 0.5], dur: 0.13 }); };
    for (let i = 0; i < Math.round(K.strokes * much); i++) {
      const all = head && i % 3 === 0, w = r2(0.6, 1.3) * (head ? 1.12 : 0.85) * Math.sqrt(far), v = all ? around(V(0, 0.7, 0), 1.1, r2(3.4, 6.4)) : around(out, 0.62, r2(3.6, 7.6) * K.reach).add(V(0, r2(0.6, 2.4), 0));
      card({ cell: 'stroke', p: from.clone(), v, g: 14, drag: 0.9, fly: true, w, h: w * r2(0.12, 0.18), life: 1.25, delay: head ? r2(0, 0.05) : 0, grow: (u) => Math.min(1.12, 0.35 + u * 11), cut: thin(0.3, 0.5, 0.97), tint: lift(r2(0.9, 1.12)), layer: 6, floor: ground, land: land(w * r2(0.65, 0.95), 1) });
    }
    for (let i = 0; i < Math.round(K.drops * much); i++) { const h = r2(0.022, 0.06) * Math.sqrt(far) * (head ? 1.15 : 1); card({ cell: 'drop', p: from.clone(), v: around(head && i % 2 ? V(0, 0.8, 0) : out, 0.9, r2(2, 7.2) * K.reach).add(V(0, r2(0.8, 3.4), 0)), g: 13, drag: 0.5, fly: true, w: h * r2(2, 3.4), h, life: 1.4, cut: () => 0.5, tint: lift(r2(0.85, 1.12)), layer: 7, floor: ground, land: land(h * r2(4, 7), 0.4) }); }
    // what is behind him: if a wall is near, the paint reaches it a moment later and runs down
    const wall = ray?.(p.toArray(), d.toArray(), head ? 6 : 3.6);
    if (wall && Math.abs(vec(wall.normal).y) < 0.5) { const at = vec(wall.point), gone = at.distanceTo(p), h = K.wall * Math.sqrt(much) * (1 - 0.35 * (gone / 6)); mark('wall', at, vec(wall.normal), h * 0.62, h, { along: UP, up: true, delay: 0.02 + gone / 16, dur: head ? 2.6 : 1.8, grow: (u) => [0.55 + 0.45 * clamp(u * 26), 0.34 + 0.66 * (1 - (1 - clamp(u)) ** 2.2)] });
      for (let i = 0; i < (head ? 5 : 2); i++) { const q = at.clone().addScaledVector(across, r2(-0.9, 0.9) * h * 0.6).add(V(0, r2(-0.4, 0.5) * h, 0)), w2 = ray(q.clone().addScaledVector(vec(wall.normal), 0.4).toArray(), vec(wall.normal).negate().toArray(), 0.6); if (w2) { const z = h * r2(0.14, 0.34); mark('blot', vec(w2.point), vec(w2.normal), z, z, { delay: 0.03 + gone / 14 + i * 0.012, dur: 0.1, grow: (u) => [0.5 + 0.5 * u, 0.5 + 0.5 * u] }); } } }
    else if (head) { const f = floorAt(p.clone().addScaledVector(flat, 1.5)); if (f) mark('splat', f.point, f.normal, 1.7, 1.7, { along: flat, delay: 0.3, dur: 0.18, grow: (u) => [0.4 + 0.6 * u ** 0.5, 0.6 + 0.4 * u] }); }
    return side; // which side of him the paint was thrown to: the wound goes on bleeding to that side
  }

  const RANK = { hit: 0, kill: 1, headHit: 2, head: 3 };
  function struck(hits, dir, eye) {
    const men = new Map(); let top = null;
    for (const h of hits) { if (h.kind !== 'enemy' && h.kind !== 'head') continue; const m = men.get(h.enemy) ?? { n: 0, heads: 0, kind: 'hit', point: h.point }; m.n++; if (h.kind === 'head') { m.heads++; m.head = h.point; m.sure ||= h.killed; } if (h.killed) m.kind = 'kill'; men.set(h.enemy, m); }
    // one stray ball of a scattergun in the hat is no headshot: it is when half of them struck there, or when that ball killed him
    for (const m of men.values()) if (m.heads && (m.sure || m.heads * 2 >= m.n)) { m.kind = m.kind === 'kill' ? 'head' : 'headHit'; m.point = m.head; }
    for (const m of men.values()) { m.side = blood(m.kind, m.point, dir, eye, 1 + (m.n - 1) * 0.12); if (!top || RANK[m.kind] > RANK[top]) top = m.kind; }
    return top ? { kind: top, men, ...FEEL[top] } : null; // men: who was struck, how and where (Wade, GD, 2026-12-30)
  }

  function dust(point, n = 5, size = 0.45) { const p = vec(point), l = light(p.x, p.y + 0.3, p.z); for (let i = 0; i < n; i++) { const w = size * r2(0.8, 1.2); card({ cell: 'smoke', p: p.clone().add(V(r2(-0.45, 0.45), 0.08, r2(-0.45, 0.45))), v: V(r2(-1.2, 1.2), r2(0.2, 0.9), r2(-1.2, 1.2)), drag: 3, w, h: w, roll: turn(), life: r2(1, 1.7), grow: swell(0.5, 2.3), alpha: (u) => 0.5 * clamp(u * 12) * (1 - u) ** 1.3, tint: [l[0] * 0.86, l[1] * 0.68, l[2] * 0.44], layer: 4 }); } }
  function fell(x, y, z, big = 1) { const f = floorAt(V(x, y + 0.2, z)); if (!f) return; mark('pool', f.point, f.normal, 1.45 * big, 1.25 * big, { delay: 0.12, dur: 2.4, grow: (u) => { const k = 0.2 + 0.8 * (1 - (1 - u) ** 2.4); return [k, k]; } }); dust([x, f.point.y, z], 6, 0.5); }

  const eyeP = V(), tmp = V();
  function update(dt, camera) {
    camera.getWorldPosition(eyeP);
    const next = [];
    for (const c of cards) {
      c.age += dt; if (c.age < 0) { next.push(c); continue; } if (c.age >= c.life) continue;
      if (c.follow) c.p.copy(c.follow()); else { c.v.y -= c.g * dt; if (c.drag) c.v.multiplyScalar(Math.exp(-c.drag * dt)); c.p.addScaledVector(c.v, dt); if (c.wind) c.p.addScaledVector(c.wind, dt); }
      if (c.land && c.v.y < 0 && c.p.y <= c.floor + 0.03) { c.land(c); continue; }
      next.push(c);
    }
    cards = next; peak = Math.max(peak, cards.length);
    const show = cards.filter((c) => c.age >= 0); for (const c of show) c.z = tmp.copy(c.p).sub(eyeP).lengthSq();
    show.sort((a, b) => (Math.floor(a.layer) - Math.floor(b.layer)) || a.layer - b.layer || b.z - a.z);
    show.forEach((c, i) => {
      const u = c.age / c.life, k = c.grow ? c.grow(u) : 1;
      A.at.setXYZW(i, c.p.x, c.p.y, c.p.z, c.roll + c.spin * c.age); A.size.setXYZW(i, c.w * k, c.h * k, c.cut ? c.cut(u) : 0, c.add);
      A.cell.setXYZW(i, ...c.uv); A.tint.setXYZW(i, c.tint[0], c.tint[1], c.tint[2], c.alpha ? c.alpha(u) : 1); if (c.fly) A.way.setXYZ(i, c.v.x, c.v.y, c.v.z); else A.way.setXYZ(i, 0, 0, 0);
    });
    geo.instanceCount = show.length; mesh.visible = show.length > 0; for (const a of Object.values(A)) a.needsUpdate = true;
    if (growing.length) { growing = growing.filter((m) => { m.age += dt; if (m.age < 0) return true; const u = clamp(m.age / m.dur); lay(m, u); return u < 1; }); mGeo.attributes.position.needsUpdate = true; mGeo.attributes.uv.needsUpdate = true; }
  }
  return {
    shot, struck, blood, fell, dust, update,
    card, mark, floorAt, light, // for the blood that goes on out of the wound (Wade, GD, 2026-12-30: src/view/bleed.js)
    /** The level's haze, for the paint in the air, and how much sky a spot sees, for the marks. */
    setAir(colour, density, sky = null) { uniforms.uFog.value.set(colour); uniforms.uDensity.value = density; probe = sky; },
    clear() { cards = []; growing = []; mPos.fill(0); mGeo.attributes.position.needsUpdate = true; geo.instanceCount = 0; mesh.visible = false; },
    count: () => ({ cards: cards.length, peak, marks: mHead }), mesh, marks: mMesh,
  };
}
