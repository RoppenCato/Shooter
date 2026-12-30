// What a gunfight throws into the air: black-powder smoke, the streak of a shot, dust and splinters where it lands,
// the marks it leaves (Robin, 2026-12-23: "shooting at things and walls should leave marks"), the shards of a
// bottle, the fire of a camp, the glow of a lamp, and the motes that drift in the light. All of it is drawn from
// the game's events; none of it changes the game.

import * as THREE from 'three';
import { dabTexture } from './paint.js';
import { skyLit } from './batch.js';
import { PALETTE } from '../data/skies.js';
import KIT from '../../assets/models/things/things.json';
import marksFile from '../../assets/models/things/marks.webp?url';
import shardsFile from '../../assets/models/things/shards.webp?url';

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

// A fleck is a small painted shape that turns as it flies: a shard of glass, a splinter, a crumb of wall. The picture
// (Virgil, AD's shards.webp) has four of them side by side, white, for the game to colour.
const F_VERT = /* glsl */ `
attribute float size;
attribute vec4 tint;
attribute float cell;
attribute float turn;
uniform float uScale;
varying vec4 vTint;
varying float vDepth;
varying float vCell;
varying vec2 vTurn;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = size * 1.42 * uScale / max(0.05, -mv.z);
  vTint = tint;
  vDepth = -mv.z;
  vCell = cell;
  vTurn = vec2(cos(turn), sin(turn));
}
`;
const F_FRAG = /* glsl */ `
uniform sampler2D uMap;
uniform vec3 uFog;
uniform float uDensity;
varying vec4 vTint;
varying float vDepth;
varying float vCell;
varying vec2 vTurn;
void main() {
  vec2 p = (gl_PointCoord - 0.5) * 1.42;
  p = vec2(p.x * vTurn.x - p.y * vTurn.y, p.x * vTurn.y + p.y * vTurn.x) + 0.5;
  if (p.x < 0.0 || p.x > 1.0 || p.y < 0.0 || p.y > 1.0) discard;
  vec4 t = texture2D(uMap, vec2((clamp(p.x, 0.03, 0.97) + vCell) * 0.25, 1.0 - p.y));
  float a = t.a * vTint.a;
  if (a < 0.02) discard;
  float f = 1.0 - exp(-uDensity * uDensity * vDepth * vDepth);
  gl_FragColor = vec4(mix(t.rgb * vTint.rgb, uFog, f), a);
}
`;
const SHARD_CELL = 0; // then the long shard
const SPLINTER_CELL = 2;
const CRUMB_CELL = 3;

/** A pool of soft dabs that are born, drift, swell and fade. With `cells`: flecks from a picture, turning. */
class Puffs {
  constructor(max, additive, map, cells = false) {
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
    if (cells) {
      this.cell = new Float32Array(max);
      this.turn = new Float32Array(max);
      this.spin = new Float32Array(max);
      g.setAttribute('cell', new THREE.BufferAttribute(this.cell, 1).setUsage(THREE.DynamicDrawUsage));
      g.setAttribute('turn', new THREE.BufferAttribute(this.turn, 1).setUsage(THREE.DynamicDrawUsage));
    }
    this.uniforms = { uMap: { value: map }, uScale: { value: 800 }, uFog: { value: new THREE.Color() }, uDensity: { value: 0.004 }, uAdd: { value: additive ? 1 : 0 } };
    const material = new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      vertexShader: cells ? F_VERT : P_VERT,
      fragmentShader: cells ? F_FRAG : P_FRAG,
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

  /** A fleck: which square of the picture, and how fast it turns. The rest as `spawn`. */
  fleck(cell, spin, ...rest) {
    this.cell[this.head] = cell;
    this.turn[this.head] = spin * 3.7;
    this.spin[this.head] = spin;
    this.spawn(...rest);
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
      if (this.turn) this.turn[n] += this.spin[n] * dt;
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
    if (this.turn) {
      a.turn.needsUpdate = true;
      a.cell.needsUpdate = true;
    }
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
const SPRAY = new THREE.Color(0.86, 0.92, 0.94); // water thrown up by a ball
const UP = [0, 1, 0];
const MAT_DUST = { adobe: new THREE.Color(PALETTE.adobe[0]), stone: new THREE.Color(PALETTE.stone[0]), rock: new THREE.Color(PALETTE.rock[2]), hay: new THREE.Color(PALETTE.hay[0]), cloth: new THREE.Color(PALETTE.cloth[0]), snow: new THREE.Color('#eef3fb') };
const WOODEN = new Set(['planks', 'floor', 'roof', 'post', 'door', 'wood', 'darkWood', 'plant']);
/** Wood whose boards have no one way (shingles, a cactus): a mark on it may lie at any turn. */
const NO_GRAIN = new Set(['roof', 'plant']);
const SHARD = new THREE.Color('#cfe4e2');
const GLASS_DUST = new THREE.Color('#dfeceb');
const WHITE = new THREE.Color(1, 1, 1);
const MARKS = KIT.marks;
/**
 * Rock by the level (its sky's name, or `snow`; the rest is red): the dust and crumbs that fly off it, and the colour
 * of a fresh break in it (over 1 where the rock itself is dark). `dirt`: what the furrow in the ground is tinted with. (Virgil, AD)
 */
const ROCKS = {
  red: { dust: new THREE.Color('#c07a56'), mark: new THREE.Color('#ffb48c').multiplyScalar(1.35), dirt: WHITE },
  snow: { dust: new THREE.Color('#a79fb4'), mark: new THREE.Color('#d9d0ea'), dirt: new THREE.Color('#b9c0f4') },
  lake: { dust: new THREE.Color('#8f90a0'), mark: new THREE.Color('#ebdfd0').multiplyScalar(2), dirt: WHITE },
  mansion: { dust: new THREE.Color('#a8745c'), mark: new THREE.Color('#b98f86'), dirt: WHITE }, // under the lamps of the tunnels the red of the others glowed like embers (Wade, GD)
  souls: { dust: new THREE.Color('#918b7a'), mark: new THREE.Color('#c9c3ac'), dirt: WHITE },
};
const CUT_STONE = new THREE.Color('#e8c393'); // a break in the stone of a wall

export function makeFx(scene, quality) {
  const soft = dabTexture(0);
  const hard = dabTexture(0.45);
  const smoke = new Puffs(420, false, soft);
  const plume = new Puffs(300, false, soft); // a works' chimneys, in a pool of their own: a gunfight's smoke keeps its own
  const bits = new Puffs(460, false, hard);
  const glow = new Puffs(520, true, soft); // (fireworks want many at once)
  // What flies: Virgil, AD's shards, splinters and crumbs (nothing shows until his picture is in).
  const shardMap = new THREE.TextureLoader().load(shardsFile);
  shardMap.colorSpace = THREE.SRGBColorSpace;
  shardMap.generateMipmaps = false;
  shardMap.minFilter = THREE.LinearFilter;
  const flecks = new Puffs(360, false, shardMap, true);
  scene.add(smoke.points, plume.points, bits.points, flecks.points, glow.points);
  const lit = new THREE.Color(1, 1, 1);
  const shard = new THREE.Color();
  let probe = null; // how much sky a spot sees, for the light on a mark under a roof
  let strike = null; // where a ball's line meets a thing's own shape (loose.js), not the rules' box
  let drawn = null; // and where it meets what is drawn in place of a box that never moves (view.js)
  let seed = 1;
  const rnd = () => {
    // The view's own cheap luck: it decides nothing in the game.
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const r2 = (a, b) => a + (b - a) * rnd();

  // The marks shots leave: the newest 640 of them, each one dab of Virgil, AD's picture (marks.webp: the hole and
  // what is round it in one square), laid flat on whatever was hit and lit as that is: by the sun, the shade and the
  // lamps. A mark knows what it is on (a door, a crate), so it goes when that swings, is carried off or breaks.
  const D = 640;
  const dPos = new Float32Array(D * 18);
  const dNor = new Float32Array(D * 18);
  const dUv = new Float32Array(D * 12);
  const dCol = new Float32Array(D * 24);
  const dSky = new Float32Array(D * 6).fill(1);
  const dOwner = new Array(D).fill(null);
  const dGeo = new THREE.BufferGeometry();
  dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3).setUsage(THREE.DynamicDrawUsage));
  dGeo.setAttribute('normal', new THREE.BufferAttribute(dNor, 3).setUsage(THREE.DynamicDrawUsage));
  dGeo.setAttribute('uv', new THREE.BufferAttribute(dUv, 2).setUsage(THREE.DynamicDrawUsage));
  dGeo.setAttribute('color', new THREE.BufferAttribute(dCol, 4).setUsage(THREE.DynamicDrawUsage));
  dGeo.setAttribute('skyVis', new THREE.BufferAttribute(dSky, 1).setUsage(THREE.DynamicDrawUsage));
  const markMap = new THREE.TextureLoader().load(marksFile);
  markMap.colorSpace = THREE.SRGBColorSpace;
  const decals = new THREE.Mesh(dGeo, skyLit(new THREE.MeshLambertMaterial({ map: markMap, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })));
  decals.frustumCulled = false;
  decals.receiveShadow = true;
  decals.renderOrder = 2;
  scene.add(decals);
  let dHead = 0;
  const n = new THREE.Vector3();
  const u = new THREE.Vector3();
  const w = new THREE.Vector3();
  /**
   * One dab. `square`: which of the picture's squares. `size`: half its side in metres. `turn`: its angle, or
   * `along`: the way (x, y, z) the picture's up shall lie on the surface. `out`: how far off the surface.
   */
  const dab = (p, normal, size, c, a, owner, out = 0.012, long = 1, turn = 0, square = 0, along = null, room = null) => {
    n.fromArray(normal);
    u.set(Math.abs(n.y) > 0.9 ? 1 : 0, Math.abs(n.y) > 0.9 ? 0 : 1, 0).cross(n).normalize();
    w.crossVectors(n, u).normalize();
    if (along) {
      const au = along[0] * u.x + along[1] * u.y + along[2] * u.z;
      const aw = along[0] * w.x + along[1] * w.y + along[2] * w.z;
      if (Math.abs(au) + Math.abs(aw) > 1e-4) turn = Math.atan2(-au, aw);
    }
    if (turn) {
      const cs = Math.cos(turn);
      const sn = Math.sin(turn);
      const ux = u.x * cs + w.x * sn;
      const uy = u.y * cs + w.y * sn;
      const uz = u.z * cs + w.z * sn;
      w.set(w.x * cs - u.x * sn, w.y * cs - u.y * sn, w.z * cs - u.z * sn);
      u.set(ux, uy, uz);
    }
    // How far it reaches from its middle: left, right, down, up. Where the wood ends sooner (`room`, on a crate,
    // a barrel, a cart), it is cut there, and so is its piece of the picture; nothing is turned or squeezed.
    const hu = size * long;
    let a0 = -hu;
    let a1 = hu;
    let b0 = -size;
    let b1 = size;
    if (room) {
      a0 = Math.max(a0, -room(-u.x, -u.y, -u.z));
      a1 = Math.min(a1, room(u.x, u.y, u.z));
      b0 = Math.max(b0, -room(-w.x, -w.y, -w.z));
      b1 = Math.min(b1, room(w.x, w.y, w.z));
      if (a1 - a0 < 0.01 || b1 - b0 < 0.01) return; // nothing of it is on the wood
    }
    const cx = p[0] + n.x * out;
    const cy = p[1] + n.y * out;
    const cz = p[2] + n.z * out;
    const at = (s, t) => [cx + u.x * s + w.x * t, cy + u.y * s + w.y * t, cz + u.z * s + w.z * t];
    const q = [at(a0, b0), at(a1, b0), at(a1, b1), at(a0, b1)];
    dPos.set([...q[0], ...q[1], ...q[2], ...q[0], ...q[2], ...q[3]], dHead * 18);
    // Its square of the picture: the squares run left to right, the first row on top.
    const left = (square % MARKS.columns) / MARKS.columns;
    const low = 1 - Math.floor(square / MARKS.columns) / MARKS.rows - 1 / MARKS.rows;
    const u0 = left + ((a0 + hu) / (2 * hu)) / MARKS.columns;
    const u1 = left + ((a1 + hu) / (2 * hu)) / MARKS.columns;
    const v0 = low + ((b0 + size) / (2 * size)) / MARKS.rows;
    const v1 = low + ((b1 + size) / (2 * size)) / MARKS.rows;
    dUv.set([u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1], dHead * 12);
    const sky = probe ? probe(p[0] + n.x * 0.25, p[1] + n.y * 0.25, p[2] + n.z * 0.25) : 1;
    for (let v = 0; v < 6; v++) {
      dNor.set([n.x, n.y, n.z], dHead * 18 + v * 3);
      dCol.set([c.r, c.g, c.b, a], dHead * 24 + v * 4);
      dSky[dHead * 6 + v] = sky;
    }
    dOwner[dHead] = owner ?? null;
    dHead = (dHead + 1) % D;
    for (const name of ['position', 'normal', 'uv', 'color', 'skyVis']) dGeo.attributes[name].needsUpdate = true;
  };
  let rock = ROCKS.red; // this level's (setRock)
  /** The mark of a ball on wood, a wall, rock, the ground or iron. `fly`: the way the ball flew. */
  const mark = (kind, mat, p, nrm, owner, fly, small = false) => {
    if (small) { // on what is round, narrow or cloth: a hole, and nothing that sticks out past it
      const half = (MARKS.metres.iron / 2) * r2(MARKS.varies[0], MARKS.varies[1]);
      dab(p, nrm, half, WHITE, 1, owner, 0.006, 1, r2(0, Math.PI * 2), MARKS.squares.iron[rnd() < 0.5 ? 0 : 1]);
      return;
    }
    const size = (MARKS.metres[kind] / 2) * r2(MARKS.varies[0], MARKS.varies[1]);
    const square = MARKS.squares[kind][rnd() < 0.5 ? 0 : 1];
    const flat = Math.abs(nrm[1]) > 0.9;
    let turn = r2(0, Math.PI * 2);
    let along = null;
    if (kind === 'wood' && !NO_GRAIN.has(mat)) {
      // Up in the picture lies along the grain, or half a turn from it. Clapboard lies across a wall; the other
      // boards stand up it. On a floor the same paints run along x and along z.
      const across = mat === 'planks';
      turn = (across !== flat ? Math.PI / 2 : 0) + (rnd() < 0.5 ? Math.PI : 0) + r2(-0.05, 0.05);
    } else if (kind === 'ground' && fly) along = fly; // in the dirt, up is the way the ball flew
    else if (kind === 'rock' && !flat) turn = r2(-0.45, 0.45); // its upper lip is in the shade
    dab(p, nrm, size, kind === 'rock' ? (mat === 'rock' ? rock.mark : CUT_STONE) : kind === 'ground' ? rock.dirt : WHITE, 1, owner, 0.012, 1, turn, square, along);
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
  let stacks = [];
  let train = null; // a train's level: its speed, how low the land lies (src/view/train.js)

  // Dust off the land that runs past a train: it is gone to the rear with the land.
  const swept = (p, c, count, size) => {
    for (let i = 0; i < count; i++) {
      smoke.spawn(p[0], p[1], p[2], r2(-0.6, 0.6), r2(0.4, 1.4), train.speed * r2(0.75, 1), r2(0.4, 0.8), size * 0.3, size * r2(1, 1.8), c.r * lit.r, c.g * lit.g, c.b * lit.b, 0.5, 0.15, -0.15);
    }
  };
  const dust = (p, nrm, c, count, speed, size) => {
    if (train && p[1] < train.floor) return swept(p, c, count, size);
    for (let i = 0; i < count; i++) {
      smoke.spawn(p[0], p[1], p[2], nrm[0] * speed * r2(0.3, 1) + r2(-0.5, 0.5), nrm[1] * speed * r2(0.3, 1) + r2(0.1, 0.7), nrm[2] * speed * r2(0.3, 1) + r2(-0.5, 0.5), r2(0.5, 1.1), size * 0.3, size * r2(0.8, 1.5), c.r * lit.r, c.g * lit.g, c.b * lit.b, 0.5, 2.6, -0.15);
    }
  };
  const chips = (p, nrm, c, count, cell = CRUMB_CELL) => {
    for (let i = 0; i < count; i++) {
      const k = r2(0.6, 1);
      const s = cell === SPLINTER_CELL ? r2(0.05, 0.1) : r2(0.025, 0.05);
      flecks.fleck(cell, r2(-16, 16), p[0], p[1], p[2], nrm[0] * r2(1, 3.5) + r2(-1.4, 1.4), nrm[1] * r2(1, 3.5) + r2(0.5, 2.6), nrm[2] * r2(1, 3.5) + r2(-1.4, 1.4), r2(0.4, 0.8), s, s * 0.7, c.r * k * lit.r, c.g * k * lit.g, c.b * k * lit.b, 1, 0.6, 9.8);
    }
  };

  const asked = new WeakMap();
  /**
   * What of all that is drawn a ball met, asked once for each: `shaped`, a thing that goes; `met`, what stands. Null: it went into a
   * gap. Where that is painted as another stuff than the rules', the hit says so (`made`), for the ear (src/audio/sound.js, heard).
   */
  function ask(h, from) {
    let a = asked.get(h);
    if (!a) {
      const asks = from && !h.broke;
      const shaped = h.on && strike && asks ? strike(h.on, from, h.point, h.mat) : undefined;
      const met = shaped?.plain ? shaped : !h.on && drawn && asks ? drawn(from, h.point, h.mat) : undefined;
      if (met?.made) h.made = met.made;
      asked.set(h, (a = { shaped, met }));
    }
    return a;
  }
  /**
   * Where a shot lands: what flies off, and the mark that stays (none on a thing the shot broke). `fly`: its way.
   * `from`: where the ball came from, so a hit on a crate, a barrel or a cart is laid on the thing itself.
   */
  function impact(h, fly = null, from = null) {
    if (h.kind === 'world') {
      if (h.mat === 'edge') return; // the unseen wall round a level: no hole in the sky
      let nrm = h.normal;
      let p = h.point;
      const stays = !h.broke;
      const { shaped, met } = ask(h, from);
      if (shaped === null || met === null) return; // the ball went between its parts: nothing to see
      const small = !!met && (!met.wide || h.mat === 'cloth');
      const mat = met?.made ?? h.mat; // what is drawn there, where that is another stuff than the rules' (struck.js, madeOf)
      if (met) {
        p = met.point;
        nrm = met.normal;
      } else if (shaped) {
        p = shaped.point;
        nrm = shaped.normal;
        if (shaped.cloth) dust(p, nrm, MAT_DUST.cloth, 2, 0.8, 0.25);
        else {
          dust(p, nrm, SPLINTER, 2, 1.0, 0.3);
          chips(p, nrm, SPLINTER, 5, SPLINTER_CELL);
        }
        // On wood along the grain of that side of the thing, or half a turn from it; the small mark at any turn.
        const size = (MARKS.metres[shaped.square] / 2) * r2(MARKS.varies[0], MARKS.varies[1]);
        const along = shaped.along && rnd() < 0.5 ? [-shaped.along[0], -shaped.along[1], -shaped.along[2]] : shaped.along;
        dab(p, nrm, size, WHITE, 1, h.on, 0.012, 1, r2(0, Math.PI * 2), MARKS.squares[shaped.square][rnd() < 0.5 ? 0 : 1], along, along ? shaped.room : null);
        return;
      }
      if (h.mat === 'water') {
        // A ball into the lake: a white spurt straight up and its drops, and no mark.
        dust(p, UP, SPRAY, 5, 2.4, 0.5);
        chips(p, UP, SPRAY, 7);
        return;
      }
      if (h.mat === 'horse') {
        // A horse: a puff of the dust in its coat, no mark, no blood (whether it can be hurt is Robin's to say).
        dust(p, nrm, DUST, 3, 1.0, 0.3);
        return;
      }
      if (h.mat === 'snow') {
        // Deep snow: it flies up and closes again, no mark (and what is dug away would leave one in the air).
        dust(p, nrm, MAT_DUST.snow, 7, 1.6, 0.5);
        chips(p, nrm, MAT_DUST.snow, 5, SPLINTER_CELL);
        return;
      }
      if (mat === 'ground') {
        dust(p, nrm, DUST, 4, 1.4, 0.5);
        if (train) return; // no mark stays on land that runs past
        chips(p, nrm, DUST, 3);
        // A scoop out of the dirt, thrown on the way the ball went.
        if (stays) mark('ground', h.mat, p, nrm, h.on, fly);
      } else if (WOODEN.has(mat)) {
        dust(p, nrm, SPLINTER, 2, 1.0, 0.3);
        chips(p, nrm, SPLINTER, 5, SPLINTER_CELL);
        // Splintered wood, pale and long with the grain, round a dark hole.
        if (stays) mark('wood', mat, p, nrm, h.on, fly, small);
      } else if (mat === 'glass' && met) {
        // The pane in a door: a small hole, and a few shards out of it. The door's boards behind the rules hold.
        shards(p[0], p[1], p[2], [0.08, 0.08, 0.08], SHARD, 6, 1.4, 0.7);
        if (stays) mark('iron', mat, p, nrm, h.on, fly, small);
      } else {
        const c = mat === 'rock' ? rock.dust : MAT_DUST[mat] ?? MAT_DUST.stone;
        dust(p, nrm, c, 4, 1.6, 0.45);
        chips(p, nrm, c, 3);
        const hardStuff = mat === 'stone' || mat === 'iron' || mat === 'rock';
        if (hardStuff) {
          for (let i = 0; i < 4; i++) glow.spawn(p[0], p[1], p[2], nrm[0] * r2(1, 5) + r2(-2, 2), nrm[1] * r2(1, 5) + r2(0, 3), nrm[2] * r2(1, 5) + r2(-2, 2), r2(0.08, 0.2), 0.035, 0.01, 3, 2, 0.8, 1, 0.5, 6);
        }
        // Iron struck bright; a bite out of a wall, the pale stuff under its face round the dark of the hole.
        if (stays && mat === 'iron') mark('iron', mat, p, nrm, h.on, fly, small);
        else if (stays && mat !== 'glass') mark(mat === 'rock' || mat === 'stone' ? 'rock' : 'wall', mat, p, nrm, h.on, fly, small);
      }
    }
    // A hit on a man is Virgil, AD's thrown paint (view.js).
  }

  /**
   * Glass in pieces: shards that turn as they fall, and a glint as they go. `box`: [w, h, d] they come from, about
   * (x, y, z) at its foot. `fly`: the way the ball went, and `push` how hard that carries them. `up`: how much they
   * leap (a bottle bursts; a window's sheet drops).
   */
  function shards(x, y, z, box, c, count, speed, big = 1, fly = null, push = 0, up = 1) {
    for (let i = 0; i < count; i++) {
      const k = r2(0.75, 1.25);
      const s = r2(0.05, 0.1) * big;
      const f = fly ? push * r2(0.3, 1.2) : 0;
      flecks.fleck(SHARD_CELL + (rnd() < 0.4 ? 1 : 0), r2(-14, 14), x + r2(-0.5, 0.5) * box[0], y + rnd() * box[1], z + r2(-0.5, 0.5) * box[2], r2(-1, 1) * speed + (fly ? fly[0] * f : 0), (r2(-0.2, 1.3) * up + (up - 1) * 0.4) * speed, r2(-1, 1) * speed + (fly ? fly[2] * f : 0), r2(0.55, 1.05), s, s * 0.8, c.r * k * lit.r, c.g * k * lit.g, c.b * k * lit.b, 0.95, 0.5, 9.8);
    }
    for (let i = 0; i < Math.ceil(count / 4); i++) {
      glow.spawn(x + r2(-0.5, 0.5) * box[0], y + rnd() * box[1], z + r2(-0.5, 0.5) * box[2], r2(-1, 1) * speed, r2(0, 1.5) * speed, r2(-1, 1) * speed, r2(0.12, 0.3), 0.05, 0.012, 1.6 * lit.r, 1.6 * lit.g, 1.5 * lit.b, 1, 0.6, 7);
    }
  }

  return {
    /** The colour of the day on smoke, dust and glass. */
    get light() {
      return lit;
    },
    /** The level's light: what colour smoke and dust are in it, and where the fires and lamps are. `skyProbe`: its shade. */
    setLight(def, lamps, skyProbe = probe, thin = 1) {
      probe = skyProbe;
      const sun = new THREE.Color(def.sun.color).multiplyScalar(def.sun.power / Math.PI);
      const fill = new THREE.Color(def.fill.sky).multiplyScalar(def.fill.power / Math.PI);
      lit.copy(sun).multiplyScalar(0.55).add(fill);
      const top = Math.max(lit.r, lit.g, lit.b);
      if (top > 1.5) lit.multiplyScalar(1.5 / top);
      for (const p of [smoke, plume, bits, flecks, glow]) {
        p.uniforms.uFog.value.set(def.haze.color);
        p.uniforms.uDensity.value = def.haze.density * thin;
        p.d.fill(0);
      }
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
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, color: l.kind === 'fire' ? new THREE.Color(1.5, 0.6, 0.16) : new THREE.Color(...(def.halo ?? [1.5, 0.95, 0.4])), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: l.kind === 'fire' ? 0.24 : 0.55 }));
        s.position.set(l.x, l.y + (l.kind === 'fire' ? 0.1 : 0), l.z);
        s.scale.setScalar(l.kind === 'fire' ? 3.4 : l.small ? 0.62 : 1.15);
        if (l.small) s.material.opacity = 0.4;
        s.userData.lamp = l;
        halos.add(s);
        if (l.kind === 'fire') fires.push(l);
      }
    },
    /**
     * Which lamps' glows are drawn: a lamp in a house with rooms glows only while the eye is in that house (its
     * walls would not hide the glow, and a hotel has fifty of them), any other within 60 m.
     */
    glows(eye, house) {
      for (const s of halos.children) {
        const l = s.userData.lamp;
        if (l.kind === 'lamp') s.position.set(l.x, l.y, l.z); // one may hang on a cart that goes
        s.visible = l.out ? false : l.house ? l.house === house && Math.abs(l.y - eye.y) < 4.6 : Math.hypot(l.x - eye.x, l.z - eye.z) < 60;
      }
    },
    /**
     * The player's shot, where its balls landed in wood, dirt and stone: what flies off, and the mark that
     * stays. Its fire, smoke and streak, and the paint off a man, are Virgil, AD's thrown paint (view.js).
     */
    shot(ev) {
      for (const h of ev.hits) impact(h, ev.dir, ev.origin);
    },
    /** One hit that is no hit of the rules': what a ball goes through and marks on its way. */
    struck: impact,
    /** The same shot the moment it falls, before its sound: the mark waits for the muzzle to be drawn, the ear does not (view.js). */
    asks(ev) {
      for (const h of ev.hits) if (h.kind === 'world' && h.mat !== 'edge') ask(h, ev.origin);
    },
    /** An outlaw's shot, where it landed. His fire, smoke and streak are thrown paint (view.js). */
    enemyShot(ev) {
      const dx = ev.to[0] - ev.from[0];
      const dy = ev.to[1] - ev.from[1];
      const dz = ev.to[2] - ev.from[2];
      const l = Math.hypot(dx, dy, dz) || 1;
      // His miss marks the place as the player's shots do.
      if (!ev.hit && ev.mat && ev.normal) {
        const h = { kind: 'world', point: ev.to, normal: ev.normal, mat: ev.mat, on: ev.on };
        impact(h, [dx / l, dy / l, dz / l], ev.from);
        if (h.made) ev.made = h.made;
      } else if (!ev.hit && l < 139) dust(ev.to, [-dx / l, 0.4, -dz / l], DUST, 3, 1.2, 0.4);
    },
    /** He went into deep water from a jump or a fall: the water thrown up round him. */
    splash(ev) {
      const k = Math.max(0.5, Math.min(1, ev.speed / 8));
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const p = [ev.x + Math.cos(a) * 0.45, ev.y + 0.02, ev.z + Math.sin(a) * 0.45];
        dust(p, [Math.cos(a) * 0.5, 1, Math.sin(a) * 0.5], SPRAY, 2, 2.2 * k, 0.5);
        chips(p, [Math.cos(a) * 0.6, 1, Math.sin(a) * 0.6], SPRAY, 3);
      }
    },
    forget,
    /** A train's level (world.train), or null: the land beside it keeps no dust and no mark. */
    setTrain(info) {
      train = info ?? null;
    },
    /** What the rock of this level is: a name in ROCKS, or red. */
    setRock(name) {
      rock = ROCKS[name] ?? ROCKS.red;
    },
    /** A level's chimneys and vents: [{ at: [x, y, z], kind: 'smoke' | 'steam', size, pale }] (the level's "stacks"). */
    setStacks(list) {
      stacks = list ?? [];
      plume.d.fill(0);
    },
    /** Gives the marks a way to find a thing's own shape: `fn(id, from, to)` (loose.js `strike`). */
    setStrike(fn) {
      strike = fn;
    },
    /** The same for what stands fast: `fn(from, to, mat)` gives { point, normal, wide }, null for no mark, undefined for the box. */
    setDrawn(fn) {
      drawn = fn;
    },
    /** A thing broke. `tint`: the colour of a bottle's glass. `fly`: the way the ball went, if a ball did it. */
    smash(ev, tint, fly = null) {
      forget(ev.id);
      const mid = [ev.x, ev.y + ev.h / 2, ev.z];
      if (ev.mat === 'glass') {
        // The sheet itself flies in its own pieces (src/view/panes.js). This is the small stuff: crumbs and sparks from
        // where the ball went through, both ways, and a breath of glass dust.
        if (ev.kind === 'pane') {
          const at = ev.hit ?? mid;
          const way = ev.way ?? fly;
          shards(at[0], at[1] - 0.12, at[2], [0.25, 0.25, 0.25], SHARD, 20, 2.2, 0.55, way, 3.2, 0.9);
          shards(at[0], at[1] - 0.12, at[2], [0.25, 0.25, 0.25], SHARD, 10, 1.6, 0.5, way ? [-way[0], way[1], -way[2]] : null, 1.6, 0.9);
          shards(ev.x, ev.y, ev.z, [ev.w, ev.h, ev.d], SHARD, 14, 0.9, 0.6, way, 1.2, 0.45);
          dust(at, way ?? [0, 0.4, 0], GLASS_DUST, 5, 1.3, 0.35);
        }
        else {
          shard.setRGB(tint ? tint[0] : SHARD.r, tint ? tint[1] : SHARD.g, tint ? tint[2] : SHARD.b).lerp(SHARD, 0.35);
          shards(ev.x, ev.y, ev.z, [ev.w, ev.h, ev.d], shard, ev.kind === 'bottle' ? 14 : 8, 2.2, 0.8, fly, 1.6);
          // One glint as big as a hand, for a blink.
          glow.spawn(mid[0], mid[1], mid[2], 0, 0, 0, 0.06, 0.2, 0.22, 1.7 * lit.r, 1.7 * lit.g, 1.6 * lit.b, 1, 0, 0);
          // What was in it: drops in the bottle's own colour, thrown the way the ball went.
          if (ev.kind === 'bottle') {
            const c = tint ?? [0.5, 0.36, 0.2];
            for (let i = 0; i < 8; i++) {
              const f = fly ? r2(1.5, 4.5) : 0;
              bits.spawn(mid[0], mid[1], mid[2], r2(-0.9, 0.9) + (fly ? fly[0] * f : 0), r2(0.2, 1.8), r2(-0.9, 0.9) + (fly ? fly[2] * f : 0), r2(0.35, 0.6), r2(0.03, 0.05), 0.016, c[0] * 1.2 * lit.r, c[1] * 1.2 * lit.g, c[2] * 1.2 * lit.b, 0.9, 0.7, 9.8);
            }
          }
        }
      } else {
        dust(mid, [0, 0.5, 0], SPLINTER, 7, 1.6, ev.w * 0.9);
        for (let i = 0; i < 4; i++) chips([ev.x + r2(-0.4, 0.4) * ev.w, ev.y + rnd() * ev.h, ev.z + r2(-0.4, 0.4) * ev.d], [r2(-0.6, 0.6), 0.6, r2(-0.6, 0.6)], SPLINTER, 5, SPLINTER_CELL);
      }
    },
    /** A window took its first ball: it cracks and stays, and a few shards leave it. */
    crack(ev) {
      const way = ev.way ?? null;
      shards(ev.x, ev.y - 0.03, ev.z, [0.06, 0.06, 0.06], SHARD, 9, 1.3, 0.55, way, 2.6);
      shards(ev.x, ev.y - 0.03, ev.z, [0.06, 0.06, 0.06], SHARD, 5, 1.1, 0.5, way ? [-way[0], way[1], -way[2]] : null, 1.4);
      dust([ev.x, ev.y, ev.z], way ?? [0, 0.4, 0], GLASS_DUST, 2, 1.1, 0.16);
    },
    /**
     * The knife, cut or thrown: `h` has kind, point, normal and mat as a ball's hit has. In the world a nick: a
     * little dust and a chip, a spark off stone and iron, and no hole (the knife itself stands there). In a man:
     * Virgil, AD's thrown paint (view.js).
     */
    blade(h) {
      if (h.kind !== 'world' || !h.normal) return;
      const p = h.point;
      const nrm = h.normal;
      if (WOODEN.has(h.mat)) {
        dust(p, nrm, SPLINTER, 1, 0.8, 0.2);
        chips(p, nrm, SPLINTER, 3, SPLINTER_CELL);
      } else if (h.mat === 'snow') {
        dust(p, nrm, MAT_DUST.snow, 9, 1.5, 0.5);
        chips(p, nrm, MAT_DUST.snow, 7, SPLINTER_CELL);
      } else if (h.mat === 'ground' || h.mat === 'hay' || h.mat === 'cloth' || h.mat === 'horse') dust(p, nrm, MAT_DUST[h.mat] ?? DUST, 2, 1.0, 0.3);
      else {
        dust(p, nrm, MAT_DUST[h.mat] ?? MAT_DUST.stone, 2, 1.1, 0.3);
        for (let i = 0; i < 5; i++) glow.spawn(p[0], p[1], p[2], nrm[0] * r2(1, 4) + r2(-2, 2), nrm[1] * r2(1, 4) + r2(0, 3), nrm[2] * r2(1, 4) + r2(-2, 2), r2(0.08, 0.2), 0.035, 0.01, 3, 2.2, 1, 1, 0.5, 6);
      }
    },
    /** Something heavy came down, or struck. */
    thud(ev) {
      if (ev.on === 'outlaw') return;
      const k = Math.min(1, ev.speed / 9);
      dust([ev.x, ev.y + 0.04, ev.z], [0, 0.3, 0], DUST, Math.round(2 + k * 5), 0.9, 0.35 + k * 0.3);
    },
    /** A fuse that burns: a hot point and the sparks it spits. `k` 1, more as it comes to its end. */
    fuse(x, y, z, dt, k = 1) {
      glow.spawn(x, y, z, 0, 0, 0, 0.05, 0.2 * k, 0.12, 2.6, 1.5, 0.5, 1, 0, 0);
      for (let i = rnd() < (dt * 60 * k) % 1 ? 1 + Math.floor(dt * 60 * k) : Math.floor(dt * 60 * k); i > 0; i--) glow.spawn(x, y, z, r2(-1.3, 1.3), r2(0.3, 2.2), r2(-1.3, 1.3), r2(0.12, 0.3), 0.035, 0.01, 3, 1.9, 0.6, 1, 0.6, 6);
      if (rnd() < dt * 14) smoke.spawn(x, y + 0.05, z, r2(-0.1, 0.1), r2(0.3, 0.6), r2(-0.1, 0.1), r2(0.6, 1), 0.06, 0.3, 0.5 * lit.r, 0.5 * lit.g, 0.5 * lit.b, 0.3, 0.4, -0.05);
    },
    /** A flash of light on steel. */
    glint(x, y, z) {
      glow.spawn(x + r2(-0.06, 0.06), y + r2(-0.15, 0.15), z + r2(-0.06, 0.06), 0, 0, 0, 0.09, 0.22, 0.04, 2.2, 2.1, 1.7, 1, 0, 0);
    },
    /** Dynamite: a white heart, a ball of fire, dirt and splinters thrown up, and black smoke that hangs. */
    blast(ev) {
      const { x, y, z } = ev;
      glow.spawn(x, y + 0.5, z, 0, 0, 0, 0.12, ev.r * 1.5, ev.r * 2.2, 5, 3.6, 1.9, 1, 0, 0);
      for (let i = 0; i < 26; i++) {
        const a = rnd() * Math.PI * 2;
        const up = r2(0.1, 1);
        const v = r2(2, 7);
        glow.spawn(x, y + 0.3, z, Math.cos(a) * v, up * v, Math.sin(a) * v, r2(0.18, 0.42), r2(0.9, 1.7), 0.3, 4, r2(1.4, 2.4), 0.4, 1, 3.2, 0);
      }
      for (let i = 0; i < 30; i++) glow.spawn(x, y + 0.2, z, r2(-9, 9), r2(2, 10), r2(-9, 9), r2(0.4, 1), 0.07, 0.015, 3, 1.5, 0.4, 1, 0.8, 9.8);
      for (let i = 0; i < 16; i++) {
        const a = rnd() * Math.PI * 2;
        const k = r2(0.1, 0.24);
        smoke.spawn(x + Math.cos(a) * 0.4, y + r2(0.2, 1), z + Math.sin(a) * 0.4, Math.cos(a) * r2(0.6, 2.6), r2(0.8, 2.6), Math.sin(a) * r2(0.6, 2.6), r2(1.6, 3), 0.8, r2(2, 3.2), k * lit.r, k * lit.g, k * lit.b, 0.6, 1.4, -0.12);
      }
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        dust([x, y + 0.1, z], [Math.cos(a), 0.7, Math.sin(a)], DUST, 4, 3.4, 0.8);
        chips([x, y + 0.2, z], [Math.cos(a) * 0.8, 1, Math.sin(a) * 0.8], SPLINTER, 6, SPLINTER_CELL);
      }
    },
    /** A bottle of oil breaks: the fire leaps up, and bits of glass. */
    /** The sparks and the smoke a rocket leaves behind it. */
    trail(x, y, z, vx, vy, vz, dt) {
      const n = Math.min(9, Math.round(dt * 420 * (0.6 + rnd() * 0.8)));
      for (let i = 0; i < n; i++) {
        const k = rnd() * dt;
        const c = rnd();
        glow.spawn(x - vx * k, y - vy * k, z - vz * k, -vx * 0.12 + r2(-1, 1), -vy * 0.12 + r2(-1, 1), -vz * 0.12 + r2(-1, 1), r2(0.18, 0.5), 0.09, 0.02, 1, 0.55 + 0.4 * c, 0.15 + 0.4 * c, 1, 2.5, 5);
      }
      if (rnd() < dt * 55) smoke.spawn(x, y, z, r2(-0.3, 0.3), r2(0, 0.4), r2(-0.3, 0.3), r2(0.7, 1.4), 0.12, 0.6, 0.86 * lit.r, 0.82 * lit.g, 0.76 * lit.b, 0.4, 2, -0.2);
    },
    /**
     * Fireworks: a ball of stars in two colours that hang, fall and go out, a white heart, and smoke. `up`: high over the place
     * it is as wide as a house; among men it is as wide as it hurts.
     */
    stars(ev) {
      const COLOURS = [[1, 0.24, 0.12], [1, 0.72, 0.18], [0.35, 0.72, 1], [0.45, 1, 0.4], [1, 0.42, 0.75]];
      const a = COLOURS[Math.floor(rnd() * COLOURS.length)];
      let b = COLOURS[Math.floor(rnd() * COLOURS.length)];
      if (b === a) b = [1, 0.95, 0.8];
      const wide = ev.up ? 27 : 8.5;
      const size = ev.up ? 0.62 : 0.17;
      const y = ev.y + (ev.up ? 0 : 0.15);
      glow.spawn(ev.x, y, ev.z, 0, 0, 0, 0.2, ev.up ? 3 : 1.8, ev.up ? 9 : 4.5, 1, 0.94, 0.8, 1, 0, 0);
      const n = ev.up ? 110 : 84;
      for (let i = 0; i < n; i++) {
        // Spread evenly over a ball; an inner one of the other colour.
        const h = 1 - (2 * (i + 0.5)) / n;
        const r = Math.sqrt(1 - h * h);
        const t = i * 2.39996;
        const inner = i % 3 === 0;
        const v = wide * (inner ? 0.5 : 1) * r2(0.88, 1.08);
        const c = inner ? b : a;
        const go = [Math.cos(t) * r * v, h * v + 0.8, Math.sin(t) * r * v];
        const life = r2(0.9, 1.5) * (ev.up ? 1.5 : 1);
        // Painted stars, so they keep their colour before a bright sky, each with its own light.
        bits.spawn(ev.x, y, ev.z, ...go, life, size, size * 0.6, c[0], c[1], c[2], 1.6, 2.6, ev.up ? 2.2 : 3.4);
        glow.spawn(ev.x, y, ev.z, ...go, life * 0.8, size * 1.7, size * 0.7, c[0] * 0.9, c[1] * 0.9, c[2] * 0.9, 1, 2.6, ev.up ? 2.2 : 3.4);
      }
      for (let i = 0; i < 14; i++) smoke.spawn(ev.x + r2(-0.4, 0.4), y + r2(-0.3, 0.5), ev.z + r2(-0.4, 0.4), r2(-2.4, 2.4), r2(-0.4, 2), r2(-2.4, 2.4), r2(1.2, 2.4), 0.5, ev.up ? 3 : 1.7, 0.8 * lit.r, 0.76 * lit.g, 0.72 * lit.b, 0.42, 2.4, -0.15);
    },
    spill(ev) {
      if (!ev.r) return dust([ev.x, ev.y + 0.05, ev.z], [0, 0.6, 0], MAT_DUST.stone, 3, 1, 0.4);
      glow.spawn(ev.x, ev.y + 0.5, ev.z, 0, 0, 0, 0.14, ev.r, ev.r * 1.8, 3.4, 2, 0.8, 1, 0, 0);
      for (let i = 0; i < 22; i++) {
        const a = rnd() * Math.PI * 2;
        glow.spawn(ev.x, ev.y + 0.15, ev.z, Math.cos(a) * r2(1, 5), r2(0.6, 3.4), Math.sin(a) * r2(1, 5), r2(0.25, 0.55), r2(0.35, 0.8), 0.12, 2.8, r2(1, 1.7), 0.3, 1, 3, 0);
      }
    },
    /** What goes up from oil that burns on the floor, sparks and a dark smoke (its flames: view.js, `burning`). `f`: { x, y, z, r, t, time }. */
    burns(f, dt) {
      const left = Math.min(1, (f.time - f.t) / 1.6);
      const wide = f.r * Math.min(1, 0.45 + f.t * 2.4) * (0.55 + 0.45 * left);
      if (rnd() < dt * 12 * left) glow.spawn(f.x + r2(-wide, wide) * 0.6, f.y + 0.3, f.z + r2(-wide, wide) * 0.6, r2(-0.4, 0.4), r2(1.4, 2.8), r2(-0.4, 0.4), r2(0.6, 1.3), 0.03, 0.012, 3, 1.5, 0.4, 1, 0.3, 0);
      if (rnd() < dt * 9) smoke.spawn(f.x + r2(-0.5, 0.5), f.y + 0.9, f.z + r2(-0.5, 0.5), r2(-0.2, 0.2), r2(0.8, 1.4), r2(-0.2, 0.2), r2(1.4, 2.4), 0.3, r2(0.9, 1.6), 0.16 * lit.r, 0.16 * lit.g, 0.16 * lit.b, 0.3, 0.3, -0.05);
    },
    /** The engine's steam: thick at first, thinning as it goes. `c`: { x, y, z, r, t, time }. */
    steam(c, dt) {
      const left = 1 - c.t / c.time;
      const n = dt * (c.t < 0.7 ? 130 : 42) * Math.max(0, left - 0.12);
      for (let i = rnd() < n % 1 ? Math.ceil(n) : Math.floor(n); i > 0; i--) {
        const a = rnd() * Math.PI * 2;
        const d = Math.sqrt(rnd()) * c.r * 0.7;
        const k = r2(0.86, 1.02);
        smoke.spawn(c.x + Math.cos(a) * d * 0.6, c.y + r2(-0.9, 0.9), c.z + Math.sin(a) * d * 0.6, Math.cos(a) * r2(0.4, 2), r2(0, 0.7), Math.sin(a) * r2(0.4, 2), r2(1.1, 1.9), 0.9, r2(2, 3), k * lit.r, k * lit.g, k * lit.b, 0.5 * Math.min(1, left * 1.6), 1.3, -0.05);
      }
    },
    /** A mallet on the boards: the dust leaps out of them in a ring. */
    slam(ev) {
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        dust([ev.x + Math.cos(a) * 0.7, ev.y + 0.05, ev.z + Math.sin(a) * 0.7], [Math.cos(a), 0.22, Math.sin(a)], DUST, 2, ev.r * 1.5, 0.45);
      }
      for (let i = 0; i < 4; i++) chips([ev.x + r2(-0.5, 0.5), ev.y + 0.1, ev.z + r2(-0.5, 0.5)], [r2(-0.5, 0.5), 1, r2(-0.5, 0.5)], SPLINTER, 5, SPLINTER_CELL);
    },
    /** The view's own cheap luck, for the pieces a broken thing leaves. */
    rnd,
    /** Dust from a landing. */
    thump(x, y, z, k) {
      dust([x, y + 0.05, z], [0, 0.3, 0], DUST, Math.round(3 + k * 5), 0.8, 0.5);
    },
    update(dt, t, camera, heightPx) {
      const scale = heightPx / (2 * Math.tan((camera.fov * Math.PI) / 360));
      for (const p of [smoke, plume, bits, flecks, glow]) {
        p.uniforms.uScale.value = scale;
        p.update(dt);
      }
      // A works' chimneys and vents: coal smoke, a kiln's pale smoke, the coppers' steam. Up, then off on the
      // morning's air, thinning as it goes.
      if (dt > 0) {
        for (const s of stacks) {
          const steam = s.kind === 'steam';
          const size = s.size ?? 1;
          const n = dt * (steam ? 7 : 5.5);
          for (let i = rnd() < n % 1 ? Math.ceil(n) : Math.floor(n); i > 0; i--) {
            const k = steam ? r2(0.92, 1.08) : (s.pale ?? 0.3) * r2(0.8, 1.2);
            plume.spawn(s.at[0] + r2(-0.18, 0.18) * size, s.at[1], s.at[2] + r2(-0.18, 0.18) * size, r2(0.5, 1.1), steam ? r2(1.6, 2.4) : r2(2.4, 3.4), r2(-0.25, 0.25), steam ? r2(2.6, 4) : r2(7, 10), 0.7 * size, (steam ? r2(2.6, 3.8) : r2(5, 8)) * size, k * lit.r, k * lit.g, k * lit.b, steam ? 0.2 : 0.27, 0.22, -0.12);
          }
        }
      }
      for (const f of fires) {
        if (f.house && rnd() < dt * 34) glow.spawn(f.x + r2(-0.18, 0.18), f.y - 0.42, f.z + r2(-0.18, 0.18), r2(-0.15, 0.15), r2(0.9, 1.7), r2(-0.15, 0.15), r2(0.35, 0.6), 0.42, 0.05, 2.6, r2(0.9, 1.4), 0.25, 0.9, 0.6, 0);
        if (rnd() < dt * 5) glow.spawn(f.x + r2(-0.1, 0.1), f.y - 0.2, f.z + r2(-0.1, 0.1), r2(-0.5, 0.5), r2(1.4, 2.6), r2(-0.5, 0.5), r2(0.6, 1.3), 0.03, 0.012, 3, 1.5, 0.4, 1, 0.3, -0.4);
        if (rnd() < dt * 7) smoke.spawn(f.x, f.y + 0.3, f.z, r2(-0.2, 0.2), r2(0.8, 1.3), r2(-0.2, 0.2), r2(2, 3.4), 0.3, r2(1.2, 2), 0.2 * lit.r, 0.2 * lit.g, 0.2 * lit.b, 0.3, 0.3, -0.1);
      }
      if (motes) {
        moteU.uCam.value.copy(camera.position);
        moteU.uTime.value = t;
        moteU.uScale.value = scale;
      }
    },
  };
}
