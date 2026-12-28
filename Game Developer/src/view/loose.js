// The things of a level that can be handled, as they are seen: the crates, barrels and chairs, the bottles and
// glasses, the carts, the glass in the windows, and the pieces a broken thing leaves. They move, so they are not in
// the level's one still mesh: each shape is drawn many times. The shapes, their paint and the window glass are
// Virgil, AD's (assets/models/things, 2026-12-23); until his files are in, Wade, GD's stand-ins hold their place.
// It reads the game and writes nothing back.

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Batch, skyLit } from './batch.js';
import { buildKind, GLASS } from './props.js';
import { holdAt } from '../sim/things.js';
import { raycast } from '../sim/collide.js';
import { THINGS } from '../data/things.js';
import KIT from '../../assets/models/things/things.json';
import kitFile from '../../assets/models/things/things.glb?url';
import panesFile from '../../assets/models/things/panes.webp?url';
import { glassy } from '../../assets/models/things/glass.js';
import { worn } from '../../assets/models/houses/wear.js';

// The furniture and the small things of a room (2026-12-24): plain boxes of their own size until Virgil, AD's
// pictures of them land; they keep the turn the plan gives them.
const ROOM = ['table', 'roundtable', 'sidetable', 'dresser', 'wardrobe', 'washstand', 'bench', 'trunk', 'screen', 'stool', 'lamp', 'jug', 'plate', 'mirror', 'bag', 'case', 'hatbox', 'basket', 'bedroll', 'hat', 'sack', 'bucket', 'spittoon', 'pot'];
/** The large furniture, which is his to draw in his own houses (a thing there has `fixed`). */
export const BIG = ['seat', 'sofa', 'armchair', 'desk', 'flatdesk', 'worktable', 'bookcase', 'hutch', 'piano', 'billiard', 'stack', 'sacks', 'firewood', 'gunrack', 'sink', 'clock', 'palm'];
export const KINDS = ['crate', 'barrel', 'chair', 'cart', 'bottle', 'glass', ...ROOM];
const QUARTER = Math.PI / 2;
const TAU = Math.PI * 2;
/** After how much of a turn a tumbling thing stands in its box again: there it comes to rest, the short way. */
const SAME = { crate: QUARTER, barrel: Math.PI, chair: TAU, cart: TAU, bottle: TAU, glass: TAU };
const TUMBLE = { crate: 2.6, barrel: 2.2, chair: 6, bottle: 13, glass: 13, cart: 0, stool: 7, lamp: 9, jug: 9, plate: 12, bag: 5, case: 5, hatbox: 7, basket: 6, bedroll: 6, hat: 9, sack: 2, bucket: 7, spittoon: 8, pot: 8, sidetable: 3, trunk: 2 };
/** The cloth that flies out of a thing, where it is not the cream ticking of the pieces' own picture. */
const CLOTH = { seat: [0.42, 0.86, 1.7], sofa: [0.42, 0.86, 1.7], armchair: [0.62, 0.95, 1.0], 'bit-cloth': [0.8, 0.95, 1.5], billiard: [0.4, 0.85, 1.0], bag: [0.8, 0.75, 0.9], hat: [0.8, 0.78, 0.95], case: [0.75, 0.65, 0.8] };
/** What people carry is of many colours: which one, by its seed. */
const DYES = { bag: ['#ffffff', '#b9d8e4', '#ffe0a8', '#c8d8a4'], case: ['#ffffff', '#ffe6c0', '#b8b4b4'], hatbox: ['#ffffff', '#b8dce0', '#f0d8a0'], hat: ['#ffffff', '#f7e2b4', '#8c8684', '#d8b88c'], bedroll: ['#ffffff', '#cfe4e4', '#f4dcA8'], sack: ['#ffffff', '#ece0c4'] };
/** How many of each broken piece can lie about at once (three broken things of a kind), and for how long. */
const POOL = { 'piece-plank': 24, 'piece-frame': 12, 'piece-stave': 21, 'piece-hoop': 6, 'piece-leg': 9, 'piece-slat': 9, 'piece-neck': 24 };
const HOUSE_POOL = { 'piece-top': 24, 'piece-board': 40, 'piece-field': 9, 'piece-drawer': 9, 'piece-turned': 16, 'piece-cloth': 18, 'piece-shard': 32, 'piece-blue': 14, 'piece-mirror': 24, 'piece-brass': 10 };
const BOXES = 48; // the stand-in's planks
const LIES = 9;
/** Which colour of glass a bottle is: the names as often as Virgil, AD's list says. */
const OFTEN = Object.entries(KIT.bottles.often).flatMap(([name, n]) => Array(n).fill(name));

const M = new THREE.Matrix4();
const M2 = new THREE.Matrix4();
const P = new THREE.Vector3();
const Q = new THREE.Quaternion();
const Q2 = new THREE.Quaternion();
const Q3 = new THREE.Quaternion();
const QI = new THREE.Quaternion();
const S = new THREE.Vector3();
const ONE = new THREE.Vector3(1, 1, 1);
const AXIS = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);
const ZED = new THREE.Vector3(0, 0, 1);
const E = new THREE.Euler();
const C = new THREE.Color();
const RO = new THREE.Vector3();
const RD = new THREE.Vector3();
const RN = new THREE.Vector3();
const MI = new THREE.Matrix4();
const AXES = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
const GRAIN = KIT.marks.grain ?? {};
const CANVAS = KIT.marks.canvas ?? null;
const EDGES = KIT.marks.edges ?? {}; // where the wood ends, in the shape's own axes: a wood mark is cut there
const XYZ = ['x', 'y', 'z'];
// Too narrow for the wood mark (his `marks.small`): a barrel's rim on top, this far from its middle; and what of
// a cart lies outside its boards: the bar and its arms, the legs.
const RIM = 0.24;
const OUTSIDE = 0.02;

/** A shape as plain triangles, nine numbers each, made once: what a ball's line is sent against. */
const soups = new WeakMap();
function soup(geometry) {
  let s = soups.get(geometry);
  if (!s) {
    const p = geometry.attributes.position;
    const ix = geometry.index;
    const n = ix ? ix.count : p.count;
    s = new Float32Array(n * 3);
    for (let k = 0; k < n; k++) {
      const v = ix ? ix.getX(k) : k;
      s[k * 3] = p.getX(v);
      s[k * 3 + 1] = p.getY(v);
      s[k * 3 + 2] = p.getZ(v);
    }
    soups.set(geometry, s);
  }
  return s;
}

/**
 * Where a line first meets a shape's triangles: from (ox, oy, oz) along (dx, dy, dz), no nearer than `near` and
 * no farther than `far`. Writes the triangle's own normal into `out` and returns the distance, or -1.
 */
function meet(tri, ox, oy, oz, dx, dy, dz, near, far, out) {
  let best = -1;
  for (let i = 0; i < tri.length; i += 9) {
    const e1x = tri[i + 3] - tri[i];
    const e1y = tri[i + 4] - tri[i + 1];
    const e1z = tri[i + 5] - tri[i + 2];
    const e2x = tri[i + 6] - tri[i];
    const e2y = tri[i + 7] - tri[i + 1];
    const e2z = tri[i + 8] - tri[i + 2];
    const px = dy * e2z - dz * e2y;
    const py = dz * e2x - dx * e2z;
    const pz = dx * e2y - dy * e2x;
    const det = e1x * px + e1y * py + e1z * pz;
    if (det > -1e-9 && det < 1e-9) continue;
    const inv = 1 / det;
    const tx = ox - tri[i];
    const ty = oy - tri[i + 1];
    const tz = oz - tri[i + 2];
    const u = (tx * px + ty * py + tz * pz) * inv;
    if (u < 0 || u > 1) continue;
    const qx = ty * e1z - tz * e1y;
    const qy = tz * e1x - tx * e1z;
    const qz = tx * e1y - ty * e1x;
    const v = (dx * qx + dy * qy + dz * qz) * inv;
    if (v < 0 || u + v > 1) continue;
    const t = (e2x * qx + e2y * qy + e2z * qz) * inv;
    if (t < near || t > far || (best >= 0 && t >= best)) continue;
    best = t;
    out.set(e1y * e2z - e1z * e2y, e1z * e2x - e1x * e2z, e1x * e2y - e1y * e2x);
  }
  return best;
}
const H3 = [0, 0, 0];
const HIDE = new THREE.Matrix4().makeScale(0, 0, 0);

/** A thing's own luck from its seed, 0 to 1: `k` picks which (its turn, its colour, its shape). */
const luck = (seed, k) => (Math.imul((seed | 0) * 7 + k, 2654435761) >>> 0) / 4294967296;
const rad = (deg) => ((deg ?? 0) * Math.PI) / 180;

/** Virgil, AD's shapes by name and his two paints, lit as the level's own paints are. */
function loadKit(done) {
  new GLTFLoader().load(
    kitFile,
    (gltf) => {
      const shapes = {};
      const maps = {};
      gltf.scene.traverse((o) => {
        if (!o.isMesh) return;
        shapes[o.userData.name ?? o.name] = o.geometry;
        maps[o.material.name] = o.material.map;
      });
      if (!shapes.crate || !maps.things || !maps.glass) {
        console.warn('The things file is not as its notes say; the stand-ins stay.');
        return;
      }
      const things = worn(skyLit(new THREE.MeshLambertMaterial({ map: maps.things, vertexColors: true })));
      // Glass: the same paint, then his own few lines last (how a bottle takes the light). Solid, nothing to sort.
      const glass = skyLit(new THREE.MeshLambertMaterial({ map: maps.glass, vertexColors: true }));
      const lay = glass.onBeforeCompile;
      glass.onBeforeCompile = (shader, renderer) => {
        lay(shader, renderer);
        if (!glassy(shader, KIT.glassLight)) console.warn('The glass could not be lit his way; it is plain paint.');
      };
      glass.customProgramCacheKey = () => 'roof-corner-steps-glass';
      done({ shapes, things, glass });
    },
    undefined,
    (err) => console.warn('The things did not load; the stand-ins stay.', err),
  );
}

/** Clean glass, cracked glass, and what is left in the frame: three squares side by side. */
function glassTexture() {
  const n = 256;
  const c = document.createElement('canvas');
  c.width = n * 3;
  c.height = n;
  const x = c.getContext('2d');
  let seed = 7;
  const r = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const sheet = (ox) => {
    x.fillStyle = 'rgba(176, 206, 208, 0.13)';
    x.fillRect(ox, 0, n, n);
    // The shine of the sky across it, and the dust in its corners.
    const g = x.createLinearGradient(ox, n, ox + n, 0);
    g.addColorStop(0.2, 'rgba(255,255,255,0)');
    g.addColorStop(0.34, 'rgba(255,255,255,0.2)');
    g.addColorStop(0.42, 'rgba(255,255,255,0.03)');
    g.addColorStop(0.5, 'rgba(255,255,255,0.13)');
    g.addColorStop(0.58, 'rgba(255,255,255,0)');
    x.fillStyle = g;
    x.fillRect(ox, 0, n, n);
    const e = x.createRadialGradient(ox + n / 2, n / 2, n * 0.3, ox + n / 2, n / 2, n * 0.74);
    e.addColorStop(0, 'rgba(120,100,70,0)');
    e.addColorStop(1, 'rgba(120,100,70,0.3)');
    x.fillStyle = e;
    x.fillRect(ox, 0, n, n);
  };
  sheet(0);
  sheet(n);
  // The crack: a hole, lines out from it, and rings between the lines.
  const cx = n + n * 0.46;
  const cy = n * 0.52;
  const rays = 11;
  const ends = [];
  x.lineCap = 'round';
  for (let i = 0; i < rays; i++) {
    const a = (i / rays) * Math.PI * 2 + r() * 0.4;
    const pts = [[cx, cy]];
    let d = 0;
    while (d < n) {
      d += 14 + r() * 26;
      const b = a + (r() - 0.5) * 0.16;
      pts.push([cx + Math.cos(b) * d, cy + Math.sin(b) * d]);
    }
    ends.push(pts);
    x.save();
    x.beginPath();
    x.rect(n, 0, n, n);
    x.clip();
    x.strokeStyle = 'rgba(255,255,255,0.85)';
    x.lineWidth = 1.6;
    x.beginPath();
    pts.forEach((p, k) => (k ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
    x.stroke();
    x.restore();
  }
  x.save();
  x.beginPath();
  x.rect(n, 0, n, n);
  x.clip();
  x.strokeStyle = 'rgba(255,255,255,0.6)';
  x.lineWidth = 1.1;
  for (const k of [1, 2, 3]) {
    for (let i = 0; i < rays; i++) {
      if (r() < 0.3) continue;
      const a = ends[i][k];
      const b = ends[(i + 1) % rays][k];
      if (!a || !b) continue;
      x.beginPath();
      x.moveTo(a[0], a[1]);
      x.lineTo(b[0], b[1]);
      x.stroke();
    }
  }
  x.fillStyle = 'rgba(255,255,255,0.28)';
  x.beginPath();
  x.arc(cx, cy, 22, 0, Math.PI * 2);
  x.fill();
  x.fillStyle = 'rgba(8,6,5,0.9)';
  x.beginPath();
  x.arc(cx, cy, 6, 0, Math.PI * 2);
  x.fill();
  x.restore();
  // Broken: teeth of glass left round the frame.
  const ox = n * 2;
  const tooth = (ax, ay, bx, by, tx, ty) => {
    x.fillStyle = 'rgba(186, 214, 216, 0.4)';
    x.strokeStyle = 'rgba(255,255,255,0.75)';
    x.lineWidth = 1.4;
    x.beginPath();
    x.moveTo(ox + ax, ay);
    x.lineTo(ox + tx, ty);
    x.lineTo(ox + bx, by);
    x.closePath();
    x.fill();
    x.stroke();
  };
  for (let u = 0; u < n; ) {
    const wd = 18 + r() * 44;
    const deep = 10 + r() * 52;
    const at = u + wd * (0.2 + r() * 0.6);
    tooth(u, 0, Math.min(n, u + wd), 0, at, deep);
    const deep2 = 14 + r() * 60;
    tooth(u, n, Math.min(n, u + wd), n, at, n - deep2);
    const deep3 = 8 + r() * 40;
    tooth(0, u, 0, Math.min(n, u + wd), deep3, at);
    const deep4 = 8 + r() * 40;
    tooth(n, u, n, Math.min(n, u + wd), n - deep4, at);
    u += wd;
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.generateMipmaps = false;
  t.minFilter = THREE.LinearFilter;
  return t;
}

export function makeLoose(scene, furniture = null) {
  const group = new THREE.Group();
  group.name = 'things';
  scene.add(group);
  const standIn = glassTexture();
  const glassMat = new THREE.MeshBasicMaterial({ map: standIn, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  glassMat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float paneCell;')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\n#ifdef USE_MAP\n  vMapUv.x = ( vMapUv.x + paneCell ) / 3.0;\n#endif');
  };
  glassMat.customProgramCacheKey = () => 'pane';
  // His window glass: the same three squares in the same order (whole, cracked, the teeth left in the frame).
  new THREE.TextureLoader().load(panesFile, (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    glassMat.map = tex;
    glassMat.needsUpdate = true;
  });

  let kit = null;
  let last = null; // what the level gave: its things, its paints, the sky's probe
  let sets = []; // one per shape: { name, list (things' numbers), meshes, sky, half, wheels }
  let where = []; // for each thing: { set, n } or null
  let panes = null;
  let pieces = null;
  let feet = null; // what is left standing of a bottle
  let probe = null;
  let st = null; // per thing: what was last drawn
  const tints = [];
  let culled = null; // for which picture of the houses the lists were last sorted; null: sort them again

  /**
   * Puts what can be seen first in its shape's list and draws no more than that; and of those, what stands under the
   * open sky before what stands in a room, so that only the first throw a shadow of the sun (Virgil, AD, 2026-12-27).
   */
  function sort(seen) {
    const swap = (at, a, b) => {
      const k = at.itemSize;
      const v = at.array;
      for (let j = 0; j < k; j++) [v[a * k + j], v[b * k + j]] = [v[b * k + j], v[a * k + j]];
      at.needsUpdate = true;
    };
    for (const set of sets) {
      if (set.wheels) continue;
      const own = [...set.meshes.flatMap((m) => [m.instanceMatrix, m.instanceColor]), set.sky, set.lamp, set.wear].filter(Boolean);
      const shows = (n) => {
        const s = st[set.list[n]];
        return s.shown && (s.moving || Number.isNaN(s.x) || seen(s.x, s.y + 0.1, s.z));
      };
      const open = (n) => st[set.list[n]].moving || set.sky.getX(n) > 0.35;
      const first = (test, end) => {
        let a = 0;
        let b = end - 1;
        while (a <= b) {
          if (test(a)) a += 1;
          else if (!test(b)) b -= 1;
          else {
            for (const at of own) swap(at, a, b);
            [set.list[a], set.list[b]] = [set.list[b], set.list[a]];
            where[set.list[a]].n = a;
            where[set.list[b]].n = b;
          }
        }
        return a;
      };
      const drawn = first(shows, set.list.length);
      const sunny = first(open, drawn);
      for (const m of set.meshes) {
        m.count = drawn;
        m.onBeforeShadow = () => { m.count = sunny; };
        m.onAfterShadow = () => { m.count = drawn; };
      }
    }
  }

  loadKit((k) => {
    kit = k;
    if (last) build();
  });

  function clear() {
    for (const o of [...group.children]) {
      group.remove(o);
      o.geometry.dispose();
    }
    sets = [];
    where = [];
    panes = null;
    pieces = null;
    feet = null;
  }

  /** Which shape a thing is drawn with: a look of its own if its plan gives it one (a laid table), else its kind's. */
  const shapeOf = (t) => (t.look && furniture?.shape(t.look) ? t.look : kit && t.kind === 'bottle' ? KIT.bottles.shapes[Math.floor(luck(t.seed, 3) * KIT.bottles.shapes.length)] : t.kind);

  function instanced(geometry, material, count, sky, name, shadow) {
    geometry.setAttribute('skyVis', sky);
    const mesh = new THREE.InstancedMesh(geometry, material, count);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.castShadow = shadow;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    mesh.name = name;
    for (let n = 0; n < count; n++) {
      mesh.setMatrixAt(n, HIDE);
      mesh.setColorAt(n, C.setRGB(1, 1, 1));
    }
    group.add(mesh);
    return mesh;
  }
  // Virgil, AD's furniture (assets/models/houses/houses.js) takes the lamps' light by number: walls stop it.
  const lampLight = (x, y, z) => (furniture && last ? furniture.lampAt(last.level.view.lights.filter((l) => l.drawn), x, y, z, (ox, oy, oz, dx, dy, dz, far) => !!raycast(last.level.world, ox, oy, oz, dx, dy, dz, far, true)) : 0);
  const skyOf = (count) => {
    const a = new THREE.InstancedBufferAttribute(new Float32Array(count).fill(1), 1);
    a.setUsage(THREE.DynamicDrawUsage);
    return a;
  };

  /** Builds everything of the level anew, from his shapes if they are in. What was drawn is kept (`st`). */
  function build() {
    clear();
    const { level, mats, light3 } = last;
    const things = level.things ?? [];
    tints.length = 0;
    glassMat.color.copy(light3);
    const by = new Map();
    things.forEach((t, i) => {
      // A sofa, a piano, a clock: drawn with Virgil, AD's houses where it stands in one of them, else here.
      if (!KINDS.includes(t.kind) && (t.fixed || !BIG.includes(t.kind) || !furniture?.shape(t.kind))) return;
      const name = shapeOf(t);
      if (!by.has(name)) by.set(name, []);
      by.get(name).push(i);
    });
    for (const [name, list] of by) {
      const kind = things[list[0]].kind;
      const small = kind === 'bottle' || kind === 'glass';
      const sky = skyOf(list.length);
      const set = { name, kind, list, meshes: [], sky, w: THINGS[kind].w, h: things[list[0]].h, d: THINGS[kind].d, wheels: null };
      // What a thing that stands has taken: how far gone, and a number of its own.
      if (THINGS[kind].health > 34) {
        set.wear = new THREE.InstancedBufferAttribute(new Float32Array(list.length * 2), 2);
        set.wear.setUsage(THREE.DynamicDrawUsage);
        list.forEach((i, n) => set.wear.setY(n, luck(things[i].seed, 9)));
      }
      const own = furniture?.shape(name);
      if (own) {
        const g = own.clone();
        set.lamp = skyOf(list.length);
        g.setAttribute('lampVis', set.lamp);
        if (set.wear) g.setAttribute('wear', set.wear);
        set.meshes.push(instanced(g, furniture.material, list.length, sky, `things:${name}`, false)); // indoors: its shade is in its paint
      } else if (kit && KIT.models[name]) {
        const glass = KIT.models[name].material === 'glass';
        const g = kit.shapes[name].clone();
        if (set.wear) g.setAttribute('wear', set.wear);
        set.meshes.push(instanced(g, glass ? kit.glass : kit.things, list.length, sky, `things:${name}`, !small));
        if (kind === 'cart' && kit.shapes[KIT.cart.wheel]) {
          const wsky = skyOf(list.length * 2);
          set.wheels = { mesh: instanced(kit.shapes[KIT.cart.wheel].clone(), kit.things, list.length * 2, wsky, 'things:cart-wheel', true), sky: wsky };
        }
      } else {
        const batch = new Batch(() => 1);
        const T = THINGS[kind];
        if (ROOM.includes(kind) || !buildKind(batch, kind)) batch.box('planks', -T.w / 2, 0, -T.d / 2, T.w / 2, T.h, T.d / 2, {});
        for (const [mat, p] of batch.parts) {
          const g = new THREE.BufferGeometry();
          g.setAttribute('position', new THREE.Float32BufferAttribute(p.pos, 3));
          g.setAttribute('normal', new THREE.Float32BufferAttribute(p.nor, 3));
          g.setAttribute('uv', new THREE.Float32BufferAttribute(p.uv, 2));
          g.setAttribute('color', new THREE.Float32BufferAttribute(p.col, 3));
          set.meshes.push(instanced(g, mats[mat] ?? mats.planks, list.length, sky, `things:${kind}:${mat}`, !small));
        }
      }
      list.forEach((i, n) => {
        const t = things[i];
        // A bottle has its own colour of glass; his painted things keep their paint; a stand-in its own shade.
        if (kind === 'bottle' && kit) C.set(KIT.bottles.colours[OFTEN[Math.floor(luck(t.seed, 11) * OFTEN.length)]]);
        else if (kind === 'glass' && kit) C.set(KIT.bottles.glass);
        else if (kind === 'bottle') {
          const c = GLASS[Math.floor(luck(t.seed, 11) * 4)];
          C.setRGB(c[0] * 1.5, c[1] * 1.5, c[2] * 1.5);
        } else if (kind === 'glass') C.setRGB(GLASS[4][0], GLASS[4][1], GLASS[4][2]);
        else if (DYES[kind]) C.set(DYES[kind][Math.floor(luck(t.seed, 8) * DYES[kind].length)]);
        else if (kit) C.setRGB(1, 1, 1);
        else C.setScalar(0.86 + 0.26 * luck(t.seed, 0));
        if (small) tints[i] = [C.r, C.g, C.b];
        for (const m of set.meshes) m.setColorAt(n, C);
        where[i] = { set, n };
      });
      for (const m of set.meshes) m.instanceColor.needsUpdate = true;
      sets.push(set);
    }

    // The glass in the windows: one flat sheet each. Every second one is turned round, so the crack is not always
    // on the same side.
    const list = [];
    things.forEach((t, i) => {
      if (t.kind === 'pane' && !t.mirror) list.push(i); // the mirrors are the circus' own picture
    });
    if (list.length) {
      const g = new THREE.PlaneGeometry(1, 1);
      const cell = new THREE.InstancedBufferAttribute(new Float32Array(list.length), 1);
      cell.setUsage(THREE.DynamicDrawUsage);
      g.setAttribute('paneCell', cell);
      const mesh = new THREE.InstancedMesh(g, glassMat, list.length);
      mesh.frustumCulled = false;
      mesh.renderOrder = 3;
      mesh.name = 'things:panes';
      list.forEach((i, n) => {
        const t = things[i];
        Q.setFromAxisAngle(UP, (t.alongX ? 0 : QUARTER) + (luck(t.seed, 4) < 0.5 ? Math.PI : 0));
        M.compose(P.set(t.x, t.y + t.h / 2, t.z), Q, S.set(t.alongX ? t.w : t.d, t.h, 1));
        mesh.setMatrixAt(n, M);
        if (st) st[i].cell = -1;
      });
      group.add(mesh);
      panes = { mesh, list, cell };
    }

    // What a broken thing leaves: his pieces, each kind in a pool of its own; else the stand-in's planks.
    const pools = {};
    const all = [];
    const pool = (name, geometry, material, count) => {
      const sky = skyOf(count);
      const mesh = instanced(geometry, material, count, sky, `things:${name}`, true);
      const p = { name, mesh, sky, head: 0, d: [] };
      for (let n = 0; n < count; n++) p.d.push({ pool: p, n, on: false, still: false, age: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, rx: 0, ry: 0, rz: 0, wx: 0, wy: 0, wz: 0, sx: 1, sy: 1, sz: 1, flat: 0, lift: 0.03, floor: 0 });
      all.push(...p.d);
      pools[name] = p;
    };
    if (furniture) {
      for (const [name, count] of Object.entries(furniture.pieces ? HOUSE_POOL : {})) {
        const g = furniture.shape(name).clone();
        const lamp = skyOf(count);
        g.setAttribute('lampVis', lamp);
        pool(name, g, furniture.material, count);
        pools[name].lamp = lamp;
      }
    }
    if (kit) {
      for (const [name, count] of Object.entries(POOL)) if (kit.shapes[name]) pool(name, kit.shapes[name].clone(), KIT.models[name].material === 'glass' ? kit.glass : kit.things, count);
    } else {
      const pg = new THREE.BoxGeometry(1, 1, 1);
      pg.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(pg.attributes.position.count * 3).fill(1), 3));
      pool('box', pg, mats.planks, BOXES);
    }
    pieces = { pools, all, live: 0, drawn: true };
    culled = null;

    // The jagged foot of a bottle or a glass, left standing where it stood: one for each, shown when it breaks.
    if (kit && kit.shapes['piece-foot']) {
      const small = [];
      things.forEach((t, i) => {
        if (t.kind === 'bottle' || t.kind === 'glass') small.push(i);
      });
      if (small.length) {
        const sky = skyOf(small.length);
        feet = { mesh: instanced(kit.shapes['piece-foot'].clone(), kit.glass, small.length, sky, 'things:piece-foot', false), sky, at: new Map(small.map((i, n) => [i, n])) };
        feet.mesh.visible = false; // until the first one breaks
      }
    }
    if (st) for (const s of st) Object.assign(s, { x: NaN, shown: true, moving: false });
  }

  function place(i, x, y, z, s) {
    const w = where[i];
    if (!w) return;
    Q.setFromAxisAngle(UP, s.yaw).multiply(s.base);
    if (s.spin) Q.premultiply(Q2.setFromAxisAngle(AXIS.set(s.ax, 0, s.az), s.spin));
    // It turns about its own middle, not about its foot: in the air, and as it lies afterwards. (It was the foot once
    // it lay still: a crate on its side stood half in the ground, and after two throws all of it. Robin, 2026-12-27.)
    // `up`: how high its middle is with its lowest corner on the ground, so no corner dips into it as it rolls over.
    const { w: tw, h: th, d: td } = w.set;
    S.set(0, 1, 0).applyQuaternion(QI.copy(Q).invert()); // up, in its own measure
    const up = (Math.abs(S.x) * tw + Math.abs(S.y) * th + Math.abs(S.z) * td) / 2;
    S.set(0, -th / 2, 0).applyQuaternion(Q);
    P.set(x + S.x, y + up + S.y, z + S.z);
    M.compose(P, Q, ONE);
    for (const m of w.set.meshes) {
      m.setMatrixAt(w.n, M);
      m.instanceMatrix.needsUpdate = true;
    }
    const wh = w.set.wheels;
    if (wh) {
      // The wheels turn as the cart rolls: about their own axle, by the metres rolled over their radius.
      Q2.setFromAxisAngle(ZED, -s.roll / KIT.cart.radius);
      Q3.copy(Q).multiply(Q2);
      for (let k = 0; k < 2; k++) {
        const at = KIT.cart.at[k];
        S.set(at[0], at[1], at[2]).applyQuaternion(Q).add(P);
        M2.compose(S, Q3, ONE);
        wh.mesh.setMatrixAt(w.n * 2 + k, M2);
      }
      wh.mesh.instanceMatrix.needsUpdate = true;
    }
  }

  /** A tumble is over: how it lies now (`home`, whole parts of a turn) is its own from here on. */
  function lies(s, home) {
    if (Math.abs(home % TAU) > 0.01) {
      Q.setFromAxisAngle(UP, s.yaw);
      Q2.setFromAxisAngle(AXIS.set(s.ax, 0, s.az), home);
      Q3.copy(Q).invert().multiply(Q2).multiply(Q).multiply(s.base);
      s.base.copy(Q3).normalize();
    }
    s.spin = 0;
  }

  function hide(i) {
    const w = where[i];
    if (!w) return;
    for (const m of w.set.meshes) {
      m.setMatrixAt(w.n, HIDE);
      m.instanceMatrix.needsUpdate = true;
    }
    if (w.set.wheels) {
      w.set.wheels.mesh.setMatrixAt(w.n * 2, HIDE);
      w.set.wheels.mesh.setMatrixAt(w.n * 2 + 1, HIDE);
      w.set.wheels.mesh.instanceMatrix.needsUpdate = true;
    }
  }

  function light(i, x, y, z) {
    const w = where[i];
    if (!w || !probe) return;
    const v = probe(x, y + 0.2, z);
    w.set.sky.setX(w.n, v);
    w.set.sky.needsUpdate = true;
    if (w.set.lamp) {
      w.set.lamp.setX(w.n, lampLight(x, y + w.set.h + 0.1, z));
      w.set.lamp.needsUpdate = true;
    }
    if (w.set.wheels) {
      w.set.wheels.sky.setX(w.n * 2, v);
      w.set.wheels.sky.setX(w.n * 2 + 1, v);
      w.set.wheels.sky.needsUpdate = true;
    }
  }

  /** One piece thrown out of a broken thing. `dir`: the way the ball flew, if a ball did it. */
  function toss(p, ev, rnd, dir, sky) {
    const a = rnd() * TAU;
    const sp = 1 + rnd() * 2.6;
    const push = dir ? 1.2 + rnd() * 1.2 : 0;
    Object.assign(p, {
      on: true,
      still: false,
      age: 0,
      x: ev.x + (rnd() - 0.5) * ev.w * 0.7,
      y: ev.y + ev.h * (0.2 + rnd() * 0.7),
      z: ev.z + (rnd() - 0.5) * ev.d * 0.7,
      vx: Math.cos(a) * sp + (dir ? dir[0] * push : 0),
      vy: 1.5 + rnd() * 3.2,
      vz: Math.sin(a) * sp + (dir ? dir[2] * push : 0),
      rx: rnd() * 6,
      ry: rnd() * 6,
      rz: rnd() * 6,
      wx: (rnd() - 0.5) * 14,
      wy: (rnd() - 0.5) * 8,
      wz: (rnd() - 0.5) * 14,
      floor: ev.y,
    });
    p.pool.sky.setX(p.n, sky);
    p.pool.sky.needsUpdate = true;
    if (p.pool.lamp) {
      p.pool.lamp.setX(p.n, lampLight(ev.x, ev.y + ev.h + 0.2, ev.z));
      p.pool.lamp.needsUpdate = true;
    }
    p.pool.mesh.instanceColor.needsUpdate = true;
  }

  /** How high the floor is under a place, for a chip that falls from the middle of a thing. */
  const floorUnder = (x, y, z) => {
    const hit = last ? raycast(last.level.world, x, y, z, 0, -1, 0, 12) : null;
    return hit ? y - hit.t : y - 1;
  };

  return {
    /** Builds the things of a level. `mats`: the level's own paints. `light`: the colour of the day on glass. */
    set(level, mats, skyProbe, light3) {
      probe = skyProbe;
      last = { level, mats, light3 };
      st = (level.things ?? []).map((t) => {
        const yaw =
          t.kind === 'cart' ? (t.axis === 'z' ? QUARTER : 0)
          : t.kind === 'chair' || ROOM.includes(t.kind) || BIG.includes(t.kind) ? rad(t.rot ?? 0)
          : t.kind === 'crate' ? Math.floor(luck(t.seed, 1) * 4) * QUARTER // its four sides differ: a whole quarter turn
          : t.kind === 'barrel' ? luck(t.seed, 2) * TAU
          : t.kind === 'bottle' ? (t.shelved ? rad(t.rot) + (luck(t.seed, 5) - 0.5) * 0.66 : luck(t.seed, 5) * TAU) // in a shelf its label shows, a little turned
          : t.kind === 'glass' ? luck(t.seed, 6) * TAU
          : 0;
        return { x: NaN, y: 0, z: 0, x0: t.x, z0: t.z, roll: 0, spin: 0, ax: 1, az: 0, yaw, yaw0: yaw, base: new THREE.Quaternion(), moving: false, shown: true, cell: -1 };
      });
      build();
    },

    /** The same level from the start: everything stands whole again. */
    reset() {
      if (!st) return;
      culled = null;
      for (const s of st) {
        Object.assign(s, { x: NaN, spin: 0, roll: 0, yaw: s.yaw0, moving: false, shown: true, cell: -1 });
        s.jolt = 0;
        s.base.identity();
      }
      if (pieces) {
        for (const p of pieces.all) {
          p.on = false;
          p.pool.mesh.setMatrixAt(p.n, HIDE);
          p.pool.mesh.instanceMatrix.needsUpdate = true;
        }
        pieces.live = 0;
      }
      if (feet) {
        for (const n of feet.at.values()) feet.mesh.setMatrixAt(n, HIDE);
        feet.mesh.visible = false;
        feet.mesh.instanceMatrix.needsUpdate = true;
      }
    },

    /**
     * Where a ball's line meets the thing itself, not the box the rules use for it (Virgil, AD, 2026-12-23: his
     * shapes do not fill their boxes, so a mark on the box hung in the air before a cart's boards and a barrel's
     * round side). `from`: where the ball came from; `to`: where the rules stopped it, on the box.
     * Returns undefined for a thing with no shape of his (the caller marks the box as before), null when the line
     * meets nothing of it (between a cart's legs: no mark), or { point, normal, square, along }: the place and the
     * way the surface faces, which of the marks' squares to use, and the way the grain runs there.
     */
    strike(id, from, to) {
      if (!kit || !st || !/^t\d+$/.test(String(id))) return undefined; // only a thing: a door or a horse is not one
      const i = Number(String(id).slice(1));
      const w = where[i];
      const s = st[i];
      if (!w || !s || !s.shown || Number.isNaN(s.x)) return undefined;
      const kind = w.set.kind;
      if (kind !== 'crate' && kind !== 'barrel' && kind !== 'cart' && kind !== 'chair') return undefined;
      const dx = to[0] - from[0];
      const dy = to[1] - from[1];
      const dz = to[2] - from[2];
      const len = Math.hypot(dx, dy, dz);
      if (len < 1e-6) return undefined;
      // Each part of it as it is drawn at this moment: the body, and a cart's two wheels.
      let best = -1;
      let wheel = false;
      let narrow = false;
      const at = [0, 0, 0]; // where it struck, in the shape's own measure
      const ex = [0, 0, 0, 0, 0, 0, 0, 0, 0]; // the shape's own three axes, as they point in the world
      const nrm = [0, 0, 0];
      const local = [0, 0, 0];
      const top = [0, 0, 0];
      const parts = [[w.set.meshes[0], w.n]];
      if (w.set.wheels) parts.push([w.set.wheels.mesh, w.n * 2], [w.set.wheels.mesh, w.n * 2 + 1]);
      parts.forEach(([mesh, n], k) => {
        mesh.getMatrixAt(n, M);
        MI.copy(M).invert();
        RO.set(from[0], from[1], from[2]).applyMatrix4(MI);
        RD.set(dx / len, dy / len, dz / len).transformDirection(MI);
        const t = meet(soup(mesh.geometry), RO.x, RO.y, RO.z, RD.x, RD.y, RD.z, len - 0.08, len + 4, RN);
        if (t < 0 || (best >= 0 && t >= best)) return;
        best = t;
        wheel = k > 0;
        RN.normalize();
        if (RN.dot(RD) > 0) RN.negate(); // it faces the one who shot
        local[0] = RN.x;
        local[1] = RN.y;
        local[2] = RN.z;
        top[1] = RO.y + RD.y * t; // how high on the shape, in its own measure
        at[0] = RO.x + RD.x * t;
        at[1] = top[1];
        at[2] = RO.z + RD.z * t;
        for (let j = 0; j < 9; j++) ex[j] = M.elements[j + (j > 5 ? 2 : j > 2 ? 1 : 0)];
        const lim = EDGES[kind];
        narrow =
          (kind === 'barrel' && RN.y > 0.7 && Math.hypot(at[0], at[2]) > RIM) ||
          (kind === 'cart' && !!lim && XYZ.some((a, j) => lim[a] && (at[j] < lim[a][0] - OUTSIDE || at[j] > lim[a][1] + OUTSIDE) && !(j === 1 && at[1] > lim.y[1])));
        RN.transformDirection(M);
        nrm[0] = RN.x;
        nrm[1] = RN.y;
        nrm[2] = RN.z;
        // The grain there, in the shape's own axes, turned as the thing is turned.
        const g = GRAIN[kind];
        let axis = null;
        if (g && !wheel) {
          if (kind === 'cart') axis = Math.abs(local[0]) > Math.abs(local[2]) && Math.abs(local[0]) > Math.abs(local[1]) ? g.ends : g.long;
          else axis = Math.abs(local[1]) > 0.7 ? g.top : g.sides;
        }
        const a = AXES[axis];
        if (a) {
          RN.set(a[0], a[1], a[2]).transformDirection(M);
          top[0] = 1;
          local[0] = RN.x;
          local[1] = RN.y;
          local[2] = RN.z;
        } else top[0] = 0;
      });
      if (best < 0) return null;
      // A cart's canvas and its wheels take the small mark at any turn: the wood one looks like splintered cloth.
      const cloth = kind === 'cart' && CANVAS && !wheel && top[1] > CANVAS.above;
      const small = cloth || wheel || narrow;
      const lim = EDGES[kind];
      /** How far the wood goes on from where it struck, the way (ax, ay, az) in the world. */
      const room = (ax, ay, az) => {
        if (!lim) return Infinity;
        let far = Infinity;
        for (let j = 0; j < 3; j++) {
          const range = lim[XYZ[j]];
          if (!range) continue;
          const c = ax * ex[j * 3] + ay * ex[j * 3 + 1] + az * ex[j * 3 + 2];
          if (Math.abs(c) < 0.9) continue; // the mark does not lie along this axis
          far = Math.min(far, c > 0 ? range[1] - at[j] : at[j] - range[0]);
        }
        return Math.max(0, far);
      };
      return {
        room,
        point: [from[0] + (dx / len) * best, from[1] + (dy / len) * best, from[2] + (dz / len) * best],
        normal: nrm,
        square: small ? (CANVAS?.squares ?? 'iron') : 'wood',
        along: !small && top[0] ? [local[0], local[1], local[2]] : null,
        cloth,
      };
    },

    /** The colour of a bottle or a glass, for its shards. */
    tint(id) {
      return tints[Number(String(id).slice(1))] ?? null;
    },

    /**
     * A thing took a ball and stands: holes with a pale edge open in it, it jumps a little, and a chip or two flies.
     * `ev.left`: 1 whole, 0 gone.
     */
    worn(ev, rnd, dir) {
      const i = Number(String(ev.id).slice(1));
      const w = where[i];
      if (w?.set.wear) {
        w.set.wear.setX(w.n, 1 - ev.left);
        w.set.wear.needsUpdate = true;
        st[i].jolt = 0.14;
      }
      const name = ev.mat === 'cloth' ? 'piece-cloth' : 'piece-board';
      const pl = pieces?.pools[name];
      if (!pl) return;
      const sky = probe ? probe(ev.x, ev.y + 0.2, ev.z) : 1;
      for (let k = 0; k < (rnd() < 0.5 ? 1 : 2); k++) {
        const p = pl.d[pl.head];
        pl.head = (pl.head + 1) % pl.d.length;
        p.sx = p.sy = p.sz = 0.3 + rnd() * 0.3;
        p.flat = QUARTER;
        p.lift = 0.01;
        pl.mesh.setColorAt(p.n, C.setRGB(1.25, 1.2, 1.1));
        toss(p, { x: ev.x, y: ev.y, z: ev.z, w: 0.1, h: 0.1, d: 0.1 }, rnd, dir ? [-dir[0] * 0.8, 0, -dir[2] * 0.8] : null, sky);
        p.floor = floorUnder(ev.x - (dir ? dir[0] * 0.3 : 0), ev.y, ev.z - (dir ? dir[2] * 0.3 : 0));
      }
      pieces.live = 1;
    },

    /**
     * A thing broke: its pieces fly, fall and lie a while (Virgil, AD's list says which and how many). A bottle
     * that stood still leaves its jagged foot standing. `dir`: the way the ball flew, if a ball did it.
     */
    smash(ev, rnd, dir) {
      if (!pieces) return;
      const i = Number(String(ev.id).slice(1));
      const sky = probe ? probe(ev.x, ev.y + ev.h + 0.2, ev.z) : 1;
      if (!kit) {
        // The stand-in: plain planks.
        if (ev.mat !== 'wood') return;
        const dark = ev.kind === 'barrel' ? 0.55 : ev.kind === 'chair' ? 0.75 : 1;
        for (let k = 0; k < (ev.kind === 'chair' ? 5 : 10); k++) {
          const box = pieces.pools.box;
          const p = box.d[box.head];
          box.head = (box.head + 1) % box.d.length;
          p.sx = ev.kind === 'barrel' ? ev.h * (0.5 + rnd() * 0.4) : Math.max(ev.w, ev.d) * (0.45 + rnd() * 0.5);
          p.sy = 0.02 + rnd() * 0.015;
          p.sz = 0.07 + rnd() * 0.07;
          p.flat = 0;
          p.lift = 0.03;
          box.mesh.setColorAt(p.n, C.setScalar(dark * (0.8 + rnd() * 0.35)));
          toss(p, ev, rnd, dir, sky);
        }
        pieces.live = 1;
        return;
      }
      // Furniture breaks into a crate's planks until it has pieces of its own.
      const into = KIT.breaksInto[ev.kind] ?? furniture?.breaksInto[ev.kind] ?? (ROOM.includes(ev.kind) && ev.mat === 'wood' ? KIT.breaksInto.crate : null);
      if (!into) return;
      const tint = tints[i];
      const under = ev.id === 'bit' ? floorUnder(ev.x, ev.y + ev.h / 2, ev.z) : null; // it hung on a wall: its pieces fall to the floor
      for (const [name, count] of Object.entries(into)) {
        if (name === 'piece-foot') {
          // Left where it stood, for the rest of the level: a shelf after a gunfight is a row of broken feet.
          const n = feet?.at.get(i);
          if (n === undefined || !ev.stood) continue;
          const k = ev.kind === 'glass' ? 0.85 : 1;
          M.compose(P.set(ev.x, ev.y, ev.z), Q.setFromAxisAngle(UP, st[i].yaw), S.set(k, k, k));
          feet.mesh.setMatrixAt(n, M);
          feet.mesh.visible = true;
          feet.mesh.setColorAt(n, tint ? C.setRGB(tint[0], tint[1], tint[2]) : C.set(KIT.bottles.glass));
          feet.sky.setX(n, sky);
          feet.sky.needsUpdate = true;
          feet.mesh.instanceMatrix.needsUpdate = true;
          feet.mesh.instanceColor.needsUpdate = true;
          continue;
        }
        const pl = pieces.pools[name];
        if (!pl) continue;
        const [lo, hi] = KIT.pieceSize;
        for (let k = 0; k < count; k++) {
          const p = pl.d[pl.head];
          pl.head = (pl.head + 1) % pl.d.length;
          const size = lo + (hi - lo) * rnd();
          p.sx = p.sy = p.sz = size;
          // At rest it lies on its broad side: its thin way (z in his shapes; a neck's width) is up.
          p.flat = QUARTER;
          p.lift = ((KIT.models[name] ?? { box: furniture.pieces[name] }).box[2] * size) / 2;
          pl.mesh.setColorAt(p.n, KIT.models[name]?.material === 'glass' && tint ? C.setRGB(tint[0], tint[1], tint[2]) : name === 'piece-cloth' && CLOTH[ev.kind] ? C.setRGB(...CLOTH[ev.kind]) : C.setRGB(1, 1, 1));
          toss(p, ev, rnd, dir, sky);
          if (under !== null) p.floor = under;
        }
      }
      pieces.live = 1;
    },

    /**
     * One frame. (fx, fy, fz): the player's feet now; `eye` how high his eye is; `houses`: the houses with rooms, which know what is drawn; `look` where he looks.
     * `forget(id)`: called when a thing moves, so the marks on it go.
     */
    sync(g, alpha, dt, look, fx, fy, fz, eye, forget, houses = null) {
      if (!st) return;
      const things = g.things;
      for (let i = 0; i < things.length; i++) {
        const t = things[i];
        const s = st[i];
        if (t.kind === 'pane') continue;
        if (!t.alive) {
          if (s.shown) {
            s.shown = false;
            hide(i);
          }
          continue;
        }
        let x;
        let y;
        let z;
        if (t.held) {
          holdAt(t, fx, fy, fz, eye, look.yaw, look.pitch, 1, H3);
          x = H3[0];
          y = H3[1];
          z = H3[2];
          // Taken up while it still rolled over: it lies in his arms the way it was about to.
          if (s.spin) lies(s, Math.round(s.spin / (SAME[t.kind] ?? TAU)) * (SAME[t.kind] ?? TAU));
          s.yaw = look.yaw; // carried square to him
        } else {
          x = t.px + (t.x - t.px) * alpha;
          y = t.py + (t.y - t.py) * alpha;
          z = t.pz + (t.z - t.pz) * alpha;
        }
        const flying = !t.held && !t.rest && !t.onGround;
        if (flying) {
          const sp = Math.hypot(t.vx, t.vz);
          if (sp > 0.6) {
            // It tumbles forward, about one axle for the whole flight.
            if (!s.spin) {
              s.ax = t.vz / sp;
              s.az = -t.vx / sp;
              // A crate rolls over its own side, the one nearest to the way it flies: over a slanted line it came to
              // rest on an edge (thrown while stepping aside).
              if (SAME[t.kind] === QUARTER) {
                const a = s.yaw + Math.round((Math.atan2(s.ax, s.az) - s.yaw) / QUARTER) * QUARTER;
                s.ax = Math.sin(a);
                s.az = Math.cos(a);
              }
            }
            s.spin += dt * (TUMBLE[t.kind] ?? 0) * Math.min(1.5, sp / 5);
          }
        } else if (s.spin) {
          // It comes to rest the short way, and lies as it landed: a crate may end on its side, a barrel on its head.
          const same = SAME[t.kind] ?? TAU;
          const home = Math.round(s.spin / same) * same;
          s.spin = home + (s.spin - home) * Math.exp(-dt * 22);
          if (Math.abs(s.spin - home) < 0.004) lies(s, home);
        } else if (t.kind === 'crate' && !t.held) {
          // Set down, a crate stands square to the world: it turns the short way to the nearest quarter.
          const home = Math.round(s.yaw / QUARTER) * QUARTER;
          if (s.yaw !== home) {
            s.yaw = home + (s.yaw - home) * Math.exp(-dt * 20);
            if (Math.abs(s.yaw - home) < 0.004) s.yaw = home;
          }
        }
        const moved = !s.shown || !(Math.abs(x - s.x) + Math.abs(y - s.y) + Math.abs(z - s.z) < 1e-5) || s.spin !== s.lastSpin || s.yaw !== s.lastYaw;
        if (!moved) {
          if (s.moving) {
            s.moving = false;
            light(i, x, y + t.h, z);
            culled = null; // it may have gone from a room to the open, or back
          }
          // Struck, it jumps where it stands; the marks on it stay.
          if (s.jolt > 0) {
            s.jolt -= dt;
            const k = Math.max(0, s.jolt) * 0.09;
            place(i, x + Math.sin(s.jolt * 160) * k, y, z + Math.cos(s.jolt * 130) * k, s);
          }
          continue;
        }
        const first = Number.isNaN(s.x);
        if (!s.moving && !first) forget(t.id);
        if (!s.moving && !first && where[i] && where[i].n >= (where[i].set.meshes[0]?.count ?? 0)) culled = null; // knocked about where nobody was looking: it may come into sight
        s.moving = !first;
        s.shown = true;
        s.x = x;
        s.y = y;
        s.z = z;
        s.lastSpin = s.spin;
        s.lastYaw = s.yaw;
        // How far a cart has rolled along its own length, for its wheels.
        if (t.kind === 'cart') s.roll = (x - s.x0) * Math.cos(s.yaw) - (z - s.z0) * Math.sin(s.yaw);
        place(i, x, y, z, s);
        if (first) light(i, x, y + t.h, z);
      }

      if (houses && (culled === null || culled !== houses.stamp)) {
        sort(houses.seen);
        culled = houses.stamp;
      }

      if (panes) {
        let changed = false;
        panes.list.forEach((i, n) => {
          const t = things[i];
          const cell = !t.alive ? 2 : t.cracked ? 1 : 0;
          // A window that has gone under: no glass is seen through the water.
          const deep = !!g.flood?.stage && t.y + t.h < g.water.y + 0.1;
          if (deep !== !!st[i].deep) {
            st[i].deep = deep;
            panes.mesh.getMatrixAt(n, M);
            M.elements[13] += deep ? -90 : 90;
            panes.mesh.setMatrixAt(n, M);
            panes.mesh.instanceMatrix.needsUpdate = true;
          }
          if (st[i].cell === cell) return;
          st[i].cell = cell;
          panes.cell.setX(n, cell);
          changed = true;
        });
        if (changed) panes.cell.needsUpdate = true;
      }

      if (pieces && pieces.drawn !== pieces.live > 0) {
        pieces.drawn = pieces.live > 0;
        for (const p of Object.values(pieces.pools)) p.mesh.visible = pieces.drawn;
      }
      if (pieces && pieces.live > 0) {
        let live = 0;
        for (const p of pieces.all) {
          if (!p.on) continue;
          live += 1;
          p.age += dt;
          if (!p.still) {
            p.vy -= 20 * dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.z += p.vz * dt;
            p.rx += p.wx * dt;
            p.ry += p.wy * dt;
            p.rz += p.wz * dt;
            const low = p.floor + p.lift;
            if (p.y < low) {
              p.y = low;
              if (p.vy < -2) {
                p.vy *= -0.28;
                p.vx *= 0.5;
                p.vz *= 0.5;
                p.wx *= 0.4;
                p.wy *= 0.4;
                p.wz *= 0.4;
              } else {
                // It lies flat where it stopped.
                p.still = true;
                p.rx = p.flat;
                p.rz = 0;
              }
            }
          }
          const mesh = p.pool.mesh;
          const k = p.age > LIES ? Math.max(0, 1 - (p.age - LIES) / 0.8) : 1;
          if (k <= 0) {
            p.on = false;
            mesh.setMatrixAt(p.n, HIDE);
          } else {
            M.compose(P.set(p.x, p.y, p.z), Q.setFromEuler(E.set(p.rx, p.ry, p.rz, 'YXZ')), S.set(p.sx * k, p.sy * k, p.sz * k));
            mesh.setMatrixAt(p.n, M);
          }
          mesh.instanceMatrix.needsUpdate = true;
        }
        pieces.live = live;
      }
    },
  };
}
