// What a gunfight throws into the air: black-powder smoke, the streak of a shot, dust and splinters where it lands,
// the marks it leaves (Robin, 2026-12-23: "shooting at things and walls should leave marks"), the shards of a
// bottle, the fire of a camp, the glow of a lamp, and the motes that drift in the light. All of it is drawn from
// the game's events; none of it changes the game.

import * as THREE from 'three';
import { dabTexture } from './paint.js';
import { PALETTE } from '../data/skies.js';

const P_VERT = /* glsl */ `
attribute float size;
attribute vec4 tint;
uniform float uScale;
varying vec4 vTint;
varying float vDepth;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = size * uScale / max(0.05, -mv.z);
  vTint = tint;
  vDepth = -mv.z;
}
`;
const P_FRAG = /* glsl */ `
uniform sampler2D uMap;
uniform vec3 uFog;
uniform float uDensity;
uniform float uAdd;
varying vec4 vTint;
varying float vDepth;
void main() {
  float a = texture2D(uMap, gl_PointCoord).a * vTint.a;
  if (a < 0.004) discard;
  float f = 1.0 - exp(-uDensity * uDensity * vDepth * vDepth);
  vec3 c = mix(vTint.rgb, uFog, f * (1.0 - uAdd));
  gl_FragColor = vec4(c * mix(1.0, a * (1.0 - f), uAdd), mix(a, 1.0, uAdd));
}
`;

/** A pool of soft dabs that are born, drift, swell and fade. */
class Puffs {
  constructor(max, additive, map) {
    this.max = max;
    this.head = 0;
    this.d = new Float32Array(max * 16); // x y z vx vy vz age life s0 s1 r g b a drag grav
    for (let i = 0; i < max; i++) this.d[i * 16 + 7] = 0;
    this.pos = new Float32Array(max * 3);
    this.size = new Float32Array(max);
    this.tint = new Float32Array(max * 4);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('size', new THREE.BufferAttribute(this.size, 1).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('tint', new THREE.BufferAttribute(this.tint, 4).setUsage(THREE.DynamicDrawUsage));
    this.uniforms = { uMap: { value: map }, uScale: { value: 800 }, uFog: { value: new THREE.Color() }, uDensity: { value: 0.004 }, uAdd: { value: additive ? 1 : 0 } };
    const material = new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      vertexShader: P_VERT,
      fragmentShader: P_FRAG,
      transparent: true,
      depthWrite: false,
      blending: additive ? THREE.CustomBlending : THREE.NormalBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
    });
    this.points = new THREE.Points(g, material);
    this.points.frustumCulled = false;
    this.points.renderOrder = additive ? 6 : 5;
  }

  spawn(x, y, z, vx, vy, vz, life, s0, s1, r, g, b, a, drag = 1.5, grav = 0) {
    const i = this.head * 16;
    this.head = (this.head + 1) % this.max;
    const d = this.d;
    d[i] = x;
    d[i + 1] = y;
    d[i + 2] = z;
    d[i + 3] = vx;
    d[i + 4] = vy;
    d[i + 5] = vz;
    d[i + 6] = 0;
    d[i + 7] = life;
    d[i + 8] = s0;
    d[i + 9] = s1;
    d[i + 10] = r;
    d[i + 11] = g;
    d[i + 12] = b;
    d[i + 13] = a;
    d[i + 14] = drag;
    d[i + 15] = grav;
  }

  update(dt) {
    const d = this.d;
    for (let n = 0; n < this.max; n++) {
      const i = n * 16;
      if (d[i + 6] >= d[i + 7]) {
        this.size[n] = 0;
        this.tint[n * 4 + 3] = 0;
        continue;
      }
      d[i + 6] += dt;
      const k = Math.min(1, d[i + 6] / d[i + 7]);
      const slow = Math.exp(-d[i + 14] * dt);
      d[i + 3] *= slow;
      d[i + 5] *= slow;
      d[i + 4] = d[i + 4] * slow - d[i + 15] * dt;
      d[i] += d[i + 3] * dt;
      d[i + 1] += d[i + 4] * dt;
      d[i + 2] += d[i + 5] * dt;
      this.pos[n * 3] = d[i];
      this.pos[n * 3 + 1] = d[i + 1];
      this.pos[n * 3 + 2] = d[i + 2];
      const grow = 1 - (1 - k) * (1 - k);
      this.size[n] = d[i + 8] + (d[i + 9] - d[i + 8]) * grow;
      this.tint[n * 4] = d[i + 10];
      this.tint[n * 4 + 1] = d[i + 11];
      this.tint[n * 4 + 2] = d[i + 12];
      this.tint[n * 4 + 3] = d[i + 13] * Math.min(1, k * 12) * (1 - k) * (1 - k * 0.5);
    }
    const a = this.points.geometry.attributes;
    a.position.needsUpdate = true;
    a.size.needsUpdate = true;
    a.tint.needsUpdate = true;
  }
}

const MOTE_VERT = /* glsl */ `
attribute vec3 seed;
uniform vec3 uCam;
uniform float uTime;
uniform float uScale;
varying float vAlpha;
void main() {
  vec3 box = vec3(26.0, 11.0, 26.0);
  vec3 p = seed * box + vec3(uTime * 0.22, sin(uTime * 0.3 + seed.x * 40.0) * 0.25 - uTime * 0.015, uTime * 0.1);
  p = mod(p - uCam, box) - box * 0.5 + uCam;
  vec4 mv = viewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float d = -mv.z;
  gl_PointSize = max(1.0, (0.004 + seed.y * 0.008) * uScale / max(d, 0.3));
  vAlpha = smoothstep(10.0, 3.0, d) * smoothstep(0.4, 1.4, d) * (0.1 + 0.3 * seed.z);
}
`;
const MOTE_FRAG = /* glsl */ `
uniform vec3 uColor;
varying float vAlpha;
void main() {
  float a = smoothstep(0.5, 0.1, length(gl_PointCoord - 0.5)) * vAlpha;
  gl_FragColor = vec4(uColor * a, 1.0);
}
`;

const DUST = new THREE.Color(PALETTE.dirt[0]);
const SPLINTER = new THREE.Color(PALETTE.planks[2]);
const MAT_DUST = { adobe: new THREE.Color(PALETTE.adobe[0]), stone: new THREE.Color(PALETTE.stone[0]), rock: new THREE.Color(PALETTE.rock[2]), hay: new THREE.Color(PALETTE.hay[0]), cloth: new THREE.Color(PALETTE.cloth[0]) };
const WOODEN = new Set(['planks', 'floor', 'roof', 'post', 'door', 'wood', 'darkWood', 'plant']);
const FRESH = new THREE.Color('#d9b98a'); // wood under its weathered face
const HOLE = new THREE.Color('#120c08');
const SCUFF = new THREE.Color('#4a3524'); // turned earth
const BARE = new THREE.Color('#b9b4a8'); // iron struck bright
const SHARD = new THREE.Color('#cfe4e2');

export function makeFx(scene, quality) {
  const soft = dabTexture(0);
  const hard = dabTexture(0.45);
  const smoke = new Puffs(420, false, soft);
  const bits = new Puffs(260, false, hard);
  const glow = new Puffs(220, true, soft);
  scene.add(smoke.points, bits.points, glow.points);
  const lit = new THREE.Color(1, 1, 1);
  const warm = new THREE.Color(1, 0.75, 0.4);
  const wall = new THREE.Color();
  const shard = new THREE.Color();
  const PALE = new THREE.Color('#efe6d6');
  let seed = 1;
  const rnd = () => {
    // The view's own cheap luck: it decides nothing in the game.
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const r2 = (a, b) => a + (b - a) * rnd();

  // The streak of a shot: a line that is there for a blink.
  const T = 48;
  const tPos = new Float32Array(T * 6);
  const tCol = new Float32Array(T * 6);
  const tAge = new Float32Array(T).fill(9);
  const tGeo = new THREE.BufferGeometry();
  tGeo.setAttribute('position', new THREE.BufferAttribute(tPos, 3).setUsage(THREE.DynamicDrawUsage));
  tGeo.setAttribute('color', new THREE.BufferAttribute(tCol, 3).setUsage(THREE.DynamicDrawUsage));
  const tracers = new THREE.LineSegments(tGeo, new THREE.LineBasicMaterial({ vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false }));
  tracers.frustumCulled = false;
  scene.add(tracers);
  let tHead = 0;
  const streak = (ax, ay, az, bx, by, bz) => {
    const i = tHead * 6;
    tAge[tHead] = 0;
    tHead = (tHead + 1) % T;
    tPos.set([ax, ay, az, bx, by, bz], i);
  };

  // The marks shots leave: dabs laid flat on whatever was hit, the newest 640 of them. A mark knows what it is on
  // (a door, a crate), so it goes when that swings, is carried off or breaks.
  const D = 640;
  const dPos = new Float32Array(D * 18);
  const dUv = new Float32Array(D * 12);
  const dCol = new Float32Array(D * 24);
  const dOwner = new Array(D).fill(null);
  for (let i = 0; i < D; i++) dUv.set([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], i * 12);
  const dGeo = new THREE.BufferGeometry();
  dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3).setUsage(THREE.DynamicDrawUsage));
  dGeo.setAttribute('uv', new THREE.BufferAttribute(dUv, 2));
  dGeo.setAttribute('color', new THREE.BufferAttribute(dCol, 4).setUsage(THREE.DynamicDrawUsage));
  const decals = new THREE.Mesh(dGeo, new THREE.MeshBasicMaterial({ map: hard, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
  decals.frustumCulled = false;
  decals.renderOrder = 2;
  scene.add(decals);
  let dHead = 0;
  const n = new THREE.Vector3();
  const u = new THREE.Vector3();
  const w = new THREE.Vector3();
  /** One dab: `out` how far off the surface (a later dab lies over an earlier), `a` how strong, `turn` its angle. */
  const dab = (p, normal, size, c, a, owner, out = 0.012, long = 1, turn = 0) => {
    n.fromArray(normal);
    u.set(Math.abs(n.y) > 0.9 ? 1 : 0, Math.abs(n.y) > 0.9 ? 0 : 1, 0).cross(n).normalize();
    w.crossVectors(n, u).normalize();
    if (turn) {
      const cs = Math.cos(turn);
      const sn = Math.sin(turn);
      const ux = u.x * cs + w.x * sn;
      const uy = u.y * cs + w.y * sn;
      const uz = u.z * cs + w.z * sn;
      w.set(w.x * cs - u.x * sn, w.y * cs - u.y * sn, w.z * cs - u.z * sn);
      u.set(ux, uy, uz);
    }
    u.multiplyScalar(size * long);
    w.multiplyScalar(size);
    const cx = p[0] + n.x * out;
    const cy = p[1] + n.y * out;
    const cz = p[2] + n.z * out;
    const q = [
      [cx - u.x - w.x, cy - u.y - w.y, cz - u.z - w.z],
      [cx + u.x - w.x, cy + u.y - w.y, cz + u.z - w.z],
      [cx + u.x + w.x, cy + u.y + w.y, cz + u.z + w.z],
      [cx - u.x + w.x, cy - u.y + w.y, cz - u.z + w.z],
    ];
    dPos.set([...q[0], ...q[1], ...q[2], ...q[0], ...q[2], ...q[3]], dHead * 18);
    // Lit as the day is, so a pale mark is not a lamp in a dark room.
    const k = Math.min(1, Math.max(lit.r, lit.g, lit.b));
    for (let v = 0; v < 6; v++) dCol.set([c.r * k, c.g * k, c.b * k, a], dHead * 24 + v * 4);
    dOwner[dHead] = owner ?? null;
    dHead = (dHead + 1) % D;
    dGeo.attributes.position.needsUpdate = true;
    dGeo.attributes.color.needsUpdate = true;
  };
  /** The marks on a thing go with it. */
  const forget = (id) => {
    let any = false;
    for (let i = 0; i < D; i++) {
      if (dOwner[i] !== id) continue;
      dOwner[i] = null;
      dPos.fill(0, i * 18, i * 18 + 18);
      any = true;
    }
    if (any) dGeo.attributes.position.needsUpdate = true;
  };

  // The motes that drift in the light.
  let motes = null;
  const moteU = { uCam: { value: new THREE.Vector3() }, uTime: { value: 0 }, uScale: { value: 800 }, uColor: { value: new THREE.Color() } };
  if (quality.motes > 0) {
    const seeds = new Float32Array(quality.motes * 3);
    for (let i = 0; i < seeds.length; i++) seeds[i] = rnd();
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(quality.motes * 3), 3));
    g.setAttribute('seed', new THREE.BufferAttribute(seeds, 3));
    motes = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: moteU, vertexShader: MOTE_VERT, fragmentShader: MOTE_FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    motes.frustumCulled = false;
    motes.renderOrder = 7;
    scene.add(motes);
  }

  // The glow round each lamp and fire.
  const halos = new THREE.Group();
  scene.add(halos);
  let fires = [];

  const dust = (p, nrm, c, count, speed, size) => {
    for (let i = 0; i < count; i++) {
      smoke.spawn(p[0], p[1], p[2], nrm[0] * speed * r2(0.3, 1) + r2(-0.5, 0.5), nrm[1] * speed * r2(0.3, 1) + r2(0.1, 0.7), nrm[2] * speed * r2(0.3, 1) + r2(-0.5, 0.5), r2(0.5, 1.1), size * 0.3, size * r2(0.8, 1.5), c.r * lit.r, c.g * lit.g, c.b * lit.b, 0.5, 2.6, -0.15);
    }
  };
  const chips = (p, nrm, c, count) => {
    for (let i = 0; i < count; i++) {
      const k = r2(0.5, 0.9);
      bits.spawn(p[0], p[1], p[2], nrm[0] * r2(1, 3.5) + r2(-1.4, 1.4), nrm[1] * r2(1, 3.5) + r2(0.5, 2.6), nrm[2] * r2(1, 3.5) + r2(-1.4, 1.4), r2(0.4, 0.8), r2(0.02, 0.045), 0.012, c.r * k * lit.r, c.g * k * lit.g, c.b * k * lit.b, 1, 0.6, 9.8);
    }
  };

  /** Where a shot lands: what flies off, and the mark that stays (none on a thing the shot broke). */
  function impact(h) {
    if (h.kind === 'world') {
      const nrm = h.normal;
      const p = h.point;
      const mark = !h.broke;
      if (h.mat === 'ground') {
        dust(p, nrm, DUST, 4, 1.4, 0.5);
        chips(p, nrm, DUST, 3);
        // A pock in the dirt: turned earth, and the dark of the hole.
        if (mark) {
          dab(p, nrm, r2(0.07, 0.1), SCUFF, 0.5, h.on, 0.012, r2(1, 1.5), r2(0, 3.1));
          dab(p, nrm, r2(0.022, 0.03), HOLE, 0.8, h.on, 0.016);
        }
      } else if (WOODEN.has(h.mat)) {
        dust(p, nrm, SPLINTER, 2, 1.0, 0.3);
        chips(p, nrm, SPLINTER, 6);
        // Splintered wood, pale and long with the grain, round a dark hole.
        if (mark) {
          dab(p, nrm, r2(0.035, 0.05), FRESH, 0.75, h.on, 0.012, r2(1.5, 2.3), Math.abs(nrm[1]) > 0.9 ? r2(0, 3.1) : Math.PI / 2 + r2(-0.12, 0.12));
          dab(p, nrm, r2(0.02, 0.027), HOLE, 0.95, h.on, 0.016);
        }
      } else {
        const c = MAT_DUST[h.mat] ?? MAT_DUST.stone;
        dust(p, nrm, c, 4, 1.6, 0.45);
        chips(p, nrm, c, 3);
        const hardStuff = h.mat === 'stone' || h.mat === 'iron' || h.mat === 'rock';
        if (hardStuff) {
          for (let i = 0; i < 4; i++) glow.spawn(p[0], p[1], p[2], nrm[0] * r2(1, 5) + r2(-2, 2), nrm[1] * r2(1, 5) + r2(0, 3), nrm[2] * r2(1, 5) + r2(-2, 2), r2(0.08, 0.2), 0.035, 0.01, 3, 2, 0.8, 1, 0.5, 6);
        }
        if (mark && h.mat === 'iron') dab(p, nrm, r2(0.03, 0.04), BARE, 0.85, h.on, 0.012, r2(1, 1.6), r2(0, 3.1));
        else if (mark && h.mat !== 'glass') {
          // A bite out of the wall: the pale stuff under its face, then the dark of the hole.
          wall.copy(c).lerp(PALE, 0.45);
          dab(p, nrm, r2(0.06, 0.09), wall, 0.7, h.on, 0.012, r2(1, 1.3), r2(0, 3.1));
          dab(p, nrm, r2(0.022, 0.034), HOLE, 0.85, h.on, 0.016);
        }
      }
    } else if (h.kind === 'enemy' || h.kind === 'head') {
      for (let i = 0; i < 5; i++) smoke.spawn(h.point[0], h.point[1], h.point[2], r2(-0.8, 0.8), r2(-0.2, 0.9), r2(-0.8, 0.8), r2(0.25, 0.45), 0.06, r2(0.25, 0.45), 0.32 * lit.r, 0.03 * lit.g, 0.02 * lit.b, 0.6, 3, 0.5);
      for (let i = 0; i < 5; i++) bits.spawn(h.point[0], h.point[1], h.point[2], r2(-1.5, 1.5), r2(0.2, 2.4), r2(-1.5, 1.5), r2(0.3, 0.6), 0.035, 0.015, 0.3 * lit.r, 0.02 * lit.g, 0.02 * lit.b, 1, 0.8, 9.8);
    }
  }

  /** Glass in pieces: shards that fall, and a glint as they go. `box`: [w, h, d] they come from, about (x, y, z) at its foot. */
  function shards(x, y, z, box, c, count, speed) {
    for (let i = 0; i < count; i++) {
      const k = r2(0.75, 1.25);
      bits.spawn(x + r2(-0.5, 0.5) * box[0], y + rnd() * box[1], z + r2(-0.5, 0.5) * box[2], r2(-1, 1) * speed, r2(-0.2, 1.3) * speed, r2(-1, 1) * speed, r2(0.5, 1.0), r2(0.025, 0.05), 0.014, c.r * k * lit.r, c.g * k * lit.g, c.b * k * lit.b, 0.95, 0.5, 9.8);
    }
    for (let i = 0; i < Math.ceil(count / 4); i++) {
      glow.spawn(x + r2(-0.5, 0.5) * box[0], y + rnd() * box[1], z + r2(-0.5, 0.5) * box[2], r2(-1, 1) * speed, r2(0, 1.5) * speed, r2(-1, 1) * speed, r2(0.12, 0.3), 0.05, 0.012, 1.6 * lit.r, 1.6 * lit.g, 1.5 * lit.b, 1, 0.6, 7);
    }
  }

  function powder(x, y, z, dx, dy, dz, count, big, shade = 1) {
    for (let i = 0; i < count; i++) {
      const sp = r2(0.6, 5.5) * big;
      const g = r2(0.74, 0.9) * shade;
      smoke.spawn(x + dx * 0.15, y + dy * 0.15, z + dz * 0.15, dx * sp + r2(-0.5, 0.5), dy * sp + r2(-0.1, 0.6), dz * sp + r2(-0.5, 0.5), r2(1.1, 2.4), 0.12 * big, r2(0.7, 1.3) * big, g * lit.r, g * lit.g, g * 0.98 * lit.b, 0.34, 2.8, -0.2);
    }
    glow.spawn(x, y, z, dx * 2, dy * 2, dz * 2, 0.07, 0.5 * big, 0.9 * big, 3 * warm.r, 3 * warm.g, 3 * warm.b, 1, 1, 0);
  }

  return {
    /** The colour of the day on smoke, dust and glass. */
    get light() {
      return lit;
    },
    /** The level's light: what colour smoke and dust are in it, and where the fires and lamps are. */
    setLight(def, lamps) {
      const sun = new THREE.Color(def.sun.color).multiplyScalar(def.sun.power / Math.PI);
      const fill = new THREE.Color(def.fill.sky).multiplyScalar(def.fill.power / Math.PI);
      lit.copy(sun).multiplyScalar(0.55).add(fill);
      const top = Math.max(lit.r, lit.g, lit.b);
      if (top > 1.5) lit.multiplyScalar(1.5 / top);
      for (const p of [smoke, bits, glow]) {
        p.uniforms.uFog.value.set(def.haze.color);
        p.uniforms.uDensity.value = def.haze.density;
        p.d.fill(0);
      }
      tAge.fill(9);
      dPos.fill(0);
      dOwner.fill(null);
      dGeo.attributes.position.needsUpdate = true;
      moteU.uColor.value.set(def.sun.color).multiplyScalar(def.stars ? 0.25 : 0.6);
      while (halos.children.length) {
        const s = halos.children.pop();
        s.material.dispose();
      }
      fires = [];
      for (const l of lamps) {
        if (!l.on) continue;
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, color: new THREE.Color(1.5, 0.95, 0.4), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.55 }));
        s.position.set(l.x, l.y + (l.kind === 'fire' ? 0.1 : 0), l.z);
        s.scale.setScalar(l.kind === 'fire' ? 2.4 : 1.15);
        halos.add(s);
        if (l.kind === 'fire') fires.push(l);
      }
    },
    /** The player's shot: smoke at the muzzle, a streak and a mark for each ball. */
    shot(ev, from, shade = 1) {
      const big = ev.weapon === 'shotgun' ? (ev.shells === 2 ? 1.7 : 1.3) : ev.weapon === 'rifle' ? 1.15 : 1;
      powder(from.x, from.y, from.z, ev.dir[0], ev.dir[1], ev.dir[2], ev.weapon === 'shotgun' ? 9 : 6, big, shade);
      for (const h of ev.hits) {
        streak(from.x, from.y, from.z, h.point[0], h.point[1], h.point[2]);
        impact(h);
      }
    },
    /** An outlaw's shot: the same, from where he stands. */
    enemyShot(ev) {
      const dx = ev.to[0] - ev.from[0];
      const dy = ev.to[1] - ev.from[1];
      const dz = ev.to[2] - ev.from[2];
      const l = Math.hypot(dx, dy, dz) || 1;
      powder(ev.from[0], ev.from[1], ev.from[2], dx / l, dy / l, dz / l, 4, 1);
      streak(ev.from[0], ev.from[1], ev.from[2], ev.to[0], ev.to[1], ev.to[2]);
      // His miss marks the place as the player's shots do.
      if (!ev.hit && ev.mat && ev.normal) impact({ kind: 'world', point: ev.to, normal: ev.normal, mat: ev.mat, on: ev.on });
      else if (!ev.hit && l < 139) dust(ev.to, [-dx / l, 0.4, -dz / l], DUST, 3, 1.2, 0.4);
    },
    forget,
    /** A thing broke. `tint`: the colour of a bottle's glass. */
    smash(ev, tint) {
      forget(ev.id);
      const mid = [ev.x, ev.y + ev.h / 2, ev.z];
      if (ev.mat === 'glass') {
        if (ev.kind === 'pane') shards(ev.x, ev.y, ev.z, [ev.w, ev.h, ev.d], SHARD, 34, 1.3);
        else {
          shard.setRGB(tint ? tint[0] : SHARD.r, tint ? tint[1] : SHARD.g, tint ? tint[2] : SHARD.b).lerp(SHARD, 0.35);
          shards(ev.x, ev.y, ev.z, [ev.w, ev.h, ev.d], shard, ev.kind === 'bottle' ? 14 : 8, 2.4);
          // What was in it.
          if (ev.kind === 'bottle') for (let i = 0; i < 3; i++) smoke.spawn(mid[0], mid[1], mid[2], r2(-0.8, 0.8), r2(0.2, 1.2), r2(-0.8, 0.8), r2(0.3, 0.55), 0.06, r2(0.25, 0.4), 0.5 * lit.r, 0.36 * lit.g, 0.2 * lit.b, 0.4, 3, 1.5);
        }
      } else {
        dust(mid, [0, 0.5, 0], SPLINTER, 7, 1.6, ev.w * 0.9);
        for (let i = 0; i < 4; i++) chips([ev.x + r2(-0.4, 0.4) * ev.w, ev.y + rnd() * ev.h, ev.z + r2(-0.4, 0.4) * ev.d], [r2(-0.6, 0.6), 0.6, r2(-0.6, 0.6)], SPLINTER, 6);
      }
    },
    /** A window took its first ball. */
    crack(ev) {
      shards(ev.x, ev.y, ev.z, [0.08, 0.08, 0.08], SHARD, 6, 1.6);
    },
    /** Something heavy came down, or struck. */
    thud(ev) {
      if (ev.on === 'outlaw') return;
      const k = Math.min(1, ev.speed / 9);
      dust([ev.x, ev.y + 0.04, ev.z], [0, 0.3, 0], DUST, Math.round(2 + k * 5), 0.9, 0.35 + k * 0.3);
    },
    /** The view's own cheap luck, for the pieces a broken thing leaves. */
    rnd,
    /** Dust from a landing. */
    thump(x, y, z, k) {
      dust([x, y + 0.05, z], [0, 0.3, 0], DUST, Math.round(3 + k * 5), 0.8, 0.5);
    },
    update(dt, t, camera, heightPx) {
      const scale = heightPx / (2 * Math.tan((camera.fov * Math.PI) / 360));
      for (const p of [smoke, bits, glow]) {
        p.uniforms.uScale.value = scale;
        p.update(dt);
      }
      for (const f of fires) {
        if (rnd() < dt * 34) glow.spawn(f.x + r2(-0.18, 0.18), f.y - 0.42, f.z + r2(-0.18, 0.18), r2(-0.15, 0.15), r2(0.9, 1.7), r2(-0.15, 0.15), r2(0.35, 0.6), 0.42, 0.05, 2.6, r2(0.9, 1.4), 0.25, 0.9, 0.6, 0);
        if (rnd() < dt * 5) glow.spawn(f.x + r2(-0.1, 0.1), f.y - 0.2, f.z + r2(-0.1, 0.1), r2(-0.5, 0.5), r2(1.4, 2.6), r2(-0.5, 0.5), r2(0.6, 1.3), 0.03, 0.012, 3, 1.5, 0.4, 1, 0.3, -0.4);
        if (rnd() < dt * 7) smoke.spawn(f.x, f.y + 0.3, f.z, r2(-0.2, 0.2), r2(0.8, 1.3), r2(-0.2, 0.2), r2(2, 3.4), 0.3, r2(1.2, 2), 0.2 * lit.r, 0.2 * lit.g, 0.2 * lit.b, 0.3, 0.3, -0.1);
      }
      for (let i = 0; i < T; i++) {
        tAge[i] += dt;
        const k = Math.max(0, 1 - tAge[i] / 0.085);
        const c = k * k;
        tCol.set([c * 0.5, c * 0.4, c * 0.25, c * 2.2, c * 1.7, c * 1.0], i * 6);
      }
      tGeo.attributes.position.needsUpdate = true;
      tGeo.attributes.color.needsUpdate = true;
      if (motes) {
        moteU.uCam.value.copy(camera.position);
        moteU.uTime.value = t;
        moteU.uScale.value = scale;
      }
    },
  };
}
