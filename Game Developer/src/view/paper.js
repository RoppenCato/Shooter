// The papercut figures, as they are seen (src/data/paper.js has them as data). Every figure of one kind is one draw:
// its pieces of card lie in one mesh, and the pieces swing, turn and slide in the shader, each about its own pin and
// then with the piece it hangs on. A piece has a front, a bare back, a pale cut edge as thick as card, and a soft
// dark shadow just behind it: that is what makes the layers read.
//
// Also here, because they are made of the same stuff: the striped tents, the lit screens with the shadows of the men
// behind them, the carousel's ring, the bits of card that fly when a ball goes through, and the holes it leaves.

import * as THREE from 'three';
import { skyLit, rgb } from './batch.js';
import { PAPER } from '../data/paper.js';
import { loops, onCard } from '../data/card.js';
import { sideOf, tentRing } from '../data/tents.js';

const PAD = 0.035; // how thick the card is, metres (a big figure's is thicker)
const BITS = 220;
const HOLES = 240;
const TREMBLE = 1.1; // seconds a figure shakes after a ball

const still = { m1: [0, 0, 0, 0], m2: [0, 0, 0, 0] };

/** A part's own move as eight numbers: its pin, how far it swings, when; how fast, how fast it turns, how it slides. */
function moveOf(p) {
  if (!p || !(p.swing || p.turn || p.slide)) return still;
  const every = p.swing?.every ?? p.slide?.every ?? 1;
  return {
    m1: [p.pin?.[0] ?? 0, p.pin?.[1] ?? 0, ((p.swing?.deg ?? 0) * Math.PI) / 180, p.swing?.phase ?? p.slide?.phase ?? 0],
    m2: [(2 * Math.PI) / every, p.turn ? (2 * Math.PI) / p.turn.every : 0, p.slide?.x ?? 0, p.slide?.y ?? 0],
  };
}

const ccw = (l) => {
  let a = 0;
  for (let i = 0; i < l.length; i++) {
    const [p, q] = [l[i], l[(i + 1) % l.length]];
    a += p[0] * q[1] - q[0] * p[1];
  }
  return a > 0;
};

/** Triangles of a flat piece: [[x, y] × 3, …]. */
function flat(outline, cuts) {
  const o = ccw(outline) ? outline : [...outline].reverse();
  const h = cuts.map((l) => (ccw(l) ? [...l].reverse() : l));
  const all = [...o, ...h.flat()];
  const v = (l) => l.map(([x, y]) => new THREE.Vector2(x, y));
  return THREE.ShapeUtils.triangulateShape(v(o), h.map(v)).map((t) => t.map((i) => all[i]));
}

const LAYOUT = [['position', 3], ['normal', 3], ['color', 3], ['aGlow', 1], ['aM1', 4], ['aM2', 4], ['aN1', 4], ['aN2', 4]];

function sheet() {
  const a = Object.fromEntries(LAYOUT.map(([n]) => [n, []]));
  return {
    a,
    put(x, y, z, n, c, glow, own, on) {
      a.position.push(x, y, z);
      a.normal.push(n[0], n[1], n[2]);
      a.color.push(c[0], c[1], c[2]);
      a.aGlow.push(glow);
      a.aM1.push(...own.m1);
      a.aM2.push(...own.m2);
      a.aN1.push(...on.m1);
      a.aN2.push(...on.m2);
    },
    geometry() {
      const g = new THREE.BufferGeometry();
      for (const [n, size] of LAYOUT) g.setAttribute(n, new THREE.Float32BufferAttribute(a[n], size));
      return g;
    },
  };
}

/** One figure as two meshes' worth of corners: the card, and the shadows between its layers. */
export function buildFigure(fig) {
  const card = sheet();
  const dark = sheet();
  const byId = new Map(fig.parts.filter((p) => p.id).map((p) => [p.id, p]));
  const thick = Math.max(PAD, fig.h * 0.007);
  const drop = Math.max(0.03, fig.h * 0.011);
  const lift = thick * 0.18;
  const low = fig.hang ? -fig.h / 2 : 0;
  const unit = fig.fine ?? Math.max(fig.w, fig.h) * 0.03;
  const parts = [];
  for (const p of fig.parts) {
    const own = moveOf(p);
    const on = moveOf(byId.get(p.in));
    const c = rgb(p.color);
    const pale = c.map((v) => v + (0.86 - v) * 0.42);
    const bare = [0.3, 0.22, 0.14].map((v, k) => v * 0.7 + c[k] * 0.3);
    // The lamps stand at a figure's foot: what is low glows more than what is high.
    const glow = (y) => (p.glow ?? 0.2) * (1.12 - 0.42 * Math.min(1, Math.max(0, (y - low) / fig.h)));
    const all = loops(p.d, unit);
    const pieces = p.solid ? all.map((l) => [l, []]) : [[all[0], all.slice(1)]];
    parts.push({ z: p.z + thick, loops: all, solid: !!p.solid, still: own === still && on === still, color: p.color });
    for (const [outline, cuts] of pieces) {
      for (const t of flat(outline, cuts)) {
        for (const [x, y] of t) card.put(x, y, p.z + thick, [0, 0, 1], c, glow(y), own, on);
        if (!fig.flat) for (const [x, y] of [t[2], t[1], t[0]]) card.put(x, y, p.z, [0, 0, -1], bare, glow(y) * 0.35, own, on);
        if (p.z > 0 && !fig.shadow) for (const [x, y] of t) dark.put(x + drop * 0.35, y - drop, p.z - 0.006, [0, 0, 1], c, 0, own, on);
      }
      for (const l of fig.thin ? [outline] : [outline, ...cuts]) {
        // The way out of the card is to the right of an outline that runs against the clock, and into a hole.
        const out = ccw(l) === (l === outline) ? 1 : -1;
        for (let i = 0; i < l.length; i++) {
          const [a, b] = [l[i], l[(i + 1) % l.length]];
          const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
          const n = [((b[1] - a[1]) / len) * out, (-(b[0] - a[0]) / len) * out, 0];
          const [z0, z1] = [p.z, p.z + thick];
          const quad = [[a, z0], [b, z0], [b, z1], [a, z0], [b, z1], [a, z1]];
          for (const [q, z] of out > 0 ? quad : [...quad].reverse()) card.put(q[0], q[1], z, n, pale, glow(q[1]) * 0.8, own, on);
        }
      }
    }
    for (const [i, [d, color]] of (p.ink ?? []).entries()) {
      const [outline, ...cuts] = loops(d, unit);
      const k = rgb(color);
      for (const t of flat(outline, cuts)) for (const [x, y] of t) card.put(x, y, p.z + thick + lift * (1 + i * 0.6), [0, 0, 1], k, glow(y), own, on);
    }
  }
  return { card: card.geometry(), dark: dark.geometry(), parts, tall: fig.h, wide: fig.w, corners: card.a.aGlow.length };
}

const MOVE_PARS = /* glsl */ `
  attribute vec4 aM1, aM2, aN1, aN2;
  attribute float iPhase;
  uniform float uPaper;
  vec2 cardMove(vec2 p, vec4 a, vec4 b, float t) {
    // A cam, not a pendulum: it rests a moment at each end.
    float s = clamp(1.35 * sin(b.x * t + a.w), -1.0, 1.0);
    float w = a.z * s + b.y * t;
    float c = cos(w), n = sin(w);
    vec2 q = p - a.xy;
    return vec2(c * q.x - n * q.y, n * q.x + c * q.y) + a.xy + b.zw * s;
  }
`;
const MOVE = /* glsl */ `#include <begin_vertex>
  float cardT = uPaper + iPhase;
  transformed.xy = cardMove(transformed.xy, aM1, aM2, cardT);
  transformed.xy = cardMove(transformed.xy, aN1, aN2, cardT);
`;

/** Adds the clockwork (and the lamplight through the card) to a material's shader. */
function driven(material, time, glow = null) {
  const before = material.onBeforeCompile;
  const key = material.customProgramCacheKey?.call(material) ?? '';
  material.onBeforeCompile = (shader, renderer) => {
    before?.call(material, shader, renderer);
    shader.uniforms.uPaper = time;
    shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>\n${MOVE_PARS}`).replace('#include <begin_vertex>', MOVE);
    if (glow) {
      shader.uniforms.uGlow = glow;
      shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute float aGlow;\nvarying float vGlow;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = aGlow;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vGlow;\nuniform vec3 uGlow;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor.rgb * uGlow * vGlow;');
    }
  };
  material.customProgramCacheKey = () => `paper${glow ? '-glow' : ''}-${key}`;
  return material;
}

/** The same light through a tent's canvas and a lit screen, which do not move. */
function lit(material, glow) {
  const before = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    before?.call(material, shader, renderer);
    shader.uniforms.uGlow = glow;
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute float aGlow;\nvarying float vGlow;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = aGlow;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vGlow;\nuniform vec3 uGlow;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor.rgb * uGlow * vGlow;');
  };
  // From within, the canvas is seen by the lamps alone: dim, and warm where the light comes through it.
  const outer = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    outer.call(material, shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', 'if (!gl_FrontFacing) outgoingLight = outgoingLight * vec3(0.5, 0.4, 0.32) + vColor.rgb * vec3(0.05, 0.036, 0.024);\n#include <opaque_fragment>');
  };
  material.customProgramCacheKey = () => 'canvas-glow';
  return material;
}

/** The same figure looking the other way: its corners, its pins and its turns mirrored. */
function mirrored(g) {
  const out = g.clone();
  const each = (name, fn) => {
    const a = out.attributes[name];
    for (let i = 0; i < a.count; i++) fn(a, i);
  };
  const minus = (a, i, k) => a.setComponent(i, k, -a.getComponent(i, k));
  each('position', (a, i) => minus(a, i, 0));
  each('normal', (a, i) => minus(a, i, 0));
  for (const n of ['aM1', 'aN1']) each(n, (a, i) => {
    minus(a, i, 0);
    minus(a, i, 2);
  });
  for (const n of ['aM2', 'aN2']) each(n, (a, i) => {
    minus(a, i, 1);
    minus(a, i, 2);
  });
  // And every three corners the other way round, so that its front stays its front.
  for (const a of Object.values(out.attributes)) {
    for (let i = 0; i + 2 < a.count; i += 3) {
      for (let k = 0; k < a.itemSize; k++) {
        const v = a.getComponent(i + 1, k);
        a.setComponent(i + 1, k, a.getComponent(i + 2, k));
        a.setComponent(i + 2, k, v);
      }
    }
  }
  return out;
}

const cache = new Map();
/** The corners of a kind of figure (`flip`: looking the other way), worked out once. */
export function figureOf(kind, flip = false) {
  const key = flip ? `${kind}|f` : kind;
  if (!cache.has(key)) {
    const f = flip ? figureOf(kind) : buildFigure(PAPER[kind]);
    cache.set(key, flip ? { ...f, card: mirrored(f.card), dark: mirrored(f.dark) } : f);
  }
  return cache.get(key);
}

// What hangs high, lies flat on a wall or is a shadow itself throws none: nobody would see it, and each costs its
// corners twice.
const NO_SHADOW = new Set(['sun', 'moon', 'star', 'cloud', 'shade', 'valance', 'lantern', 'kerb', 'gears', 'rim', 'bird', 'finger', 'hill-front', 'hill-back', 'sea-back', 'sea-mid', 'sea-front', 'duck', 'hare', 'buffalo', 'bullseye']);

export function makePaper() {
  const time = { value: 0 };
  const glow = { value: new THREE.Color(1.05, 0.8, 0.56) };
  const face = driven(skyLit(new THREE.MeshLambertMaterial({ vertexColors: true })), time, glow);
  const shadow = driven(new THREE.MeshBasicMaterial({ color: '#05080d', transparent: true, opacity: 0.42, depthWrite: false }), time);
  const depth = driven(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), time);
  const canvas = lit(skyLit(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })), glow);
  const screenMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const bitMat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
  const holeMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });

  const M = new THREE.Matrix4();
  const T = new THREE.Matrix4();
  const NONE = new THREE.Matrix4();
  const Q = new THREE.Quaternion();
  const V = new THREE.Vector3();
  const S = new THREE.Vector3();
  const E = new THREE.Euler();
  const C = new THREE.Color();

  /** One draw for many figures of a kind. `moving`: their places change every frame. */
  function many(kind, places, moving = false, flip = false) {
    const f = figureOf(kind, flip);
    const n = places.length;
    const phase = new THREE.InstancedBufferAttribute(new Float32Array(n), 1);
    const sky = new THREE.InstancedBufferAttribute(new Float32Array(n), 1);
    places.forEach((p, i) => {
      phase.setX(i, p.phase ?? 0);
      sky.setX(i, p.sky ?? 1);
    });
    const group = new THREE.Group();
    const meshes = [[f.card, face], [f.dark, shadow]].filter(([g]) => g.attributes.position.count).map(([g, m], k) => {
      const own = new THREE.BufferGeometry();
      for (const [name, a] of Object.entries(g.attributes)) own.setAttribute(name, a);
      own.setAttribute('iPhase', phase);
      own.setAttribute('skyVis', sky);
      const mesh = new THREE.InstancedMesh(own, m, n);
      mesh.castShadow = k === 0 && !NO_SHADOW.has(kind);
      mesh.receiveShadow = k === 0;
      mesh.customDepthMaterial = depth;
      mesh.renderOrder = k;
      if (moving) mesh.frustumCulled = false;
      mesh.name = `paper:${kind}`;
      group.add(mesh);
      return mesh;
    });
    const set = (i, m) => {
      for (const mesh of meshes) {
        mesh.setMatrixAt(i, m);
        mesh.instanceMatrix.needsUpdate = true;
      }
    };
    return { kind, f, group, meshes, set, done: () => meshes.forEach((m) => {
      m.computeBoundingSphere();
      m.boundingSphere.radius += f.tall * 0.4;
    }) };
  }

  /** Where a figure stands: its foot, the way it looks (degrees: 0 north, 90 west), its size, how it leans. */
  function stand(x, y, z, face0, size = 1, lean = 0, roll = 0) {
    E.set(0, (face0 * Math.PI) / 180 + Math.PI, 0);
    M.compose(V.set(x, y, z), Q.setFromEuler(E), S.set(size, size, size));
    if (lean || roll) {
      E.set(lean, 0, roll);
      M.multiply(T.makeRotationFromEuler(E));
    }
    return M;
  }

  function build(level, { probe = () => 1 } = {}) {
    const group = new THREE.Group();
    group.name = 'paper';
    const data = level.view.paper ?? {};
    const shown = data.figures ?? [];
    const own = [];
    const by = {};

    // ---- What stands still in its place (its parts move): one draw a kind, and one for those that look the other way.
    const sets = new Map();
    shown.forEach((p) => {
      const key = `${p.kind}${p.flip ? '|f' : ''}`;
      if (!sets.has(key)) sets.set(key, []);
      sets.get(key).push(p);
    });
    const placed = [];
    for (const [key, list] of sets) {
      const [kind, flip] = key.split('|');
      const m = many(kind, list.map((p, i) => ({ phase: p.phase ?? i * 1.7, sky: probe(p.x, p.y + 1, p.z) })), false, !!flip);
      list.forEach((p, i) => {
        m.set(i, stand(p.x, p.y, p.z, p.face, p.size));
        placed.push({ p, m, i, shake: 0, f: m.f, sin: Math.sin((p.face * Math.PI) / 180), cos: Math.cos((p.face * Math.PI) / 180) });
      });
      m.done();
      group.add(m.group);
      own.push(m);
    }

    // ---- What the rules move (level.cards, src/sim/cards.js): the gallery's targets, the men who snap up.
    const cards = level.cards ?? [];
    const kinds = [...new Set(cards.map((c) => c.kind))];
    const movers = kinds.map((kind) => {
      const list = cards.map((c, i) => [c, i]).filter(([c]) => c.kind === kind);
      const places = list.map(([c, i]) => ({ phase: i * 0.9, sky: probe(c.x, c.y + 1, c.z) }));
      const m = many(kind, places, true);
      // Those that go to and fro turn round at each end: they need the mirrored figure too.
      const back = list.some(([c]) => c.run && !c.run.round) ? many(kind, places, true, true) : null;
      for (const o of [m, back]) {
        if (!o) continue;
        group.add(o.group);
        own.push(o);
      }
      return { m, back, list };
    });

    // ---- The rings that go round: a carousel's horses.
    const rounds = (data.rounds ?? []).map((r) => {
      const per = r.kinds.map((kind, k) => {
        const at = Array.from({ length: r.n }, (_, i) => i).filter((i) => i % r.kinds.length === k);
        const m = many(kind, at.map((i) => ({ phase: i * 1.3, sky: 0.45 })), true);
        group.add(m.group);
        own.push(m);
        return { m, at };
      });
      return { r, per };
    });

    // ---- The shadows on the lit screens: one for every man who may stand behind one.
    const screens = data.screens ?? [];
    const shades = screens.length ? [false, true].map((flip) => many('shade', Array.from({ length: 8 }, (_, i) => ({ phase: i * 1.1, sky: 0 })), true, flip)) : null;
    for (const m of shades ?? []) {
      group.add(m.group);
      own.push(m);
    }

    // ---- The tents, and the screens' own paper.
    const cloth = sheet();
    const put = (p, n, c, g) => cloth.put(p[0], p[1], p[2], n, c, g, still, still);
    const three = [];
    const corner = (p, n, c, g) => {
      three.push([p, n, c, g]);
      if (three.length < 3) return;
      const [a, b, d] = three.map((q) => q[0]);
      const [u, v] = [[b[0] - a[0], b[1] - a[1], b[2] - a[2]], [d[0] - a[0], d[1] - a[1], d[2] - a[2]]];
      const out = (u[1] * v[2] - u[2] * v[1]) * n[0] + (u[2] * v[0] - u[0] * v[2]) * n[1] + (u[0] * v[1] - u[1] * v[0]) * n[2];
      for (const q of out < 0 ? [three[0], three[2], three[1]] : three) put(...q);
      three.length = 0;
    };
    const walls = [];
    for (const t of data.tents ?? []) buildTent(t, corner, walls);
    if (cloth.a.aGlow.length) {
      const g = cloth.geometry();
      for (const n of ['aM1', 'aM2', 'aN1', 'aN2']) g.deleteAttribute(n);
      const sky = new Float32Array(cloth.a.aGlow.length).fill(0.8);
      g.setAttribute('skyVis', new THREE.BufferAttribute(sky, 1));
      const mesh = new THREE.Mesh(g, canvas);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.name = 'paper:tents';
      group.add(mesh);
      by.tents = mesh;
    }
    if (screens.length) {
      const pos = [];
      const col = [];
      const [hot, cool] = [[1.5, 1.12, 0.62], [0.92, 0.5, 0.2]];
      for (const s of screens) {
        const [ux, uz] = sideOf(s.face);
        // Bright where the lamp hangs behind it, darker to its edges: four pieces round a middle.
        const p = (u, v) => [s.x + ux * u * (s.w / 2), s.y + v * s.h, s.z + uz * u * (s.w / 2)];
        const ring = [[-1, 0], [0, 0], [1, 0], [1, 0.55], [1, 1], [0, 1], [-1, 1], [-1, 0.55]];
        ring.forEach((a, i) => {
          const b = ring[(i + 1) % ring.length];
          pos.push(...p(0, 0.55), ...p(...a), ...p(...b));
          col.push(...hot, ...cool, ...cool);
        });
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      const mesh = new THREE.Mesh(g, screenMat);
      mesh.name = 'paper:screens';
      group.add(mesh);
      by.screens = mesh;
    }

    // ---- The bits that fly and the holes that stay.
    const bits = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.07, 0.05), bitMat, BITS);
    bits.frustumCulled = false;
    const bit = Array.from({ length: BITS }, () => ({ t: 9, x: 0, y: -99, z: 0, vx: 0, vy: 0, vz: 0, a: 0, b: 0, floor: 0 }));
    M.makeScale(0, 0, 0);
    for (let i = 0; i < BITS; i++) {
      bits.setMatrixAt(i, M);
      bits.setColorAt(i, C.set('#ffffff'));
    }
    let bitN = 0;
    const holes = new THREE.InstancedMesh(holeShape(), holeMat, HOLES);
    holes.frustumCulled = false;
    for (let i = 0; i < HOLES; i++) holes.setMatrixAt(i, M);
    let holeN = 0;
    group.add(bits, holes);

    let seed = 7;
    const luck = () => {
      seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff;
      return seed / 0x7fffffff;
    };
    const burst = (x, y, z, dir, color, n, floor) => {
      for (let k = 0; k < n; k++) {
        const b = bit[bitN % BITS];
        const push = 1.2 + luck() * 2.6;
        Object.assign(b, { t: 0, x, y, z, vx: dir[0] * push + (luck() - 0.5) * 2.2, vy: 0.6 + luck() * 2.2, vz: dir[2] * push + (luck() - 0.5) * 2.2, a: luck() * 6, b: 4 + luck() * 9, floor });
        bits.setColorAt(bitN % BITS, C.set(k % 3 === 2 ? '#f4e4c1' : color));
        bitN += 1;
      }
      if (bits.instanceColor) bits.instanceColor.needsUpdate = true;
    };
    const holeAt = (x, y, z, nx, nz) => {
      E.set(0, Math.atan2(nx, nz), luck() * 6);
      M.compose(V.set(x + nx * 0.012, y, z + nz * 0.012), Q.setFromEuler(E), S.setScalar(0.8 + luck() * 0.5));
      holes.setMatrixAt(holeN++ % HOLES, M);
      holes.instanceMatrix.needsUpdate = true;
    };

    const api = {
      group,
      /** `fn(what, at, strength)`: a ball went through card ('card') or canvas ('canvas') at [x, y, z]. For the sound. */
      on: null,
      stats: () => ({ kinds: own.length, figures: placed.length, corners: own.reduce((n, m) => n + m.f.corners * m.meshes[0].count, 0) }),
      /** A ball flew from here, this way (a unit), this far: what card and canvas it went through. */
      struck(from, dir, far) {
        for (const q of placed) {
          const { p, f, sin, cos } = q;
          // The way the card looks is (-sin, 0, -cos); its own x runs to the right of one who looks at it.
          const [nx, nz] = [-sin, -cos];
          const along = dir[0] * nx + dir[2] * nz;
          if (Math.abs(along) < 0.02) continue;
          let best = null;
          for (const part of f.parts) {
            const off = part.z * p.size;
            const t = ((p.x + nx * off - from[0]) * nx + (p.z + nz * off - from[2]) * nz) / along;
            if (t < 0 || t > far) continue;
            const [hx, hy, hz] = [from[0] + dir[0] * t, from[1] + dir[1] * t, from[2] + dir[2] * t];
            const u = (((hx - p.x) * -cos + (hz - p.z) * sin) / p.size) * (p.flip ? -1 : 1);
            const v = (hy - p.y) / p.size;
            if (Math.abs(u) > f.wide || v < -f.tall || v > f.tall) continue;
            if (!(part.solid ? part.loops.some((l) => onCard([l], u, v)) : onCard(part.loops, u, v))) continue;
            if (!best || t < best.t) best = { t, hx, hy, hz, part };
          }
          if (!best) continue;
          q.shake = 1;
          burst(best.hx, best.hy, best.hz, dir, best.part.color, 7, p.y);
          if (best.part.still) holeAt(best.hx, best.hy, best.hz, along > 0 ? -nx : nx, along > 0 ? -nz : nz);
          api.on?.('card', [best.hx, best.hy, best.hz], 1);
        }
        for (const w of walls) {
          const along = dir[0] * w.nx + dir[2] * w.nz;
          if (Math.abs(along) < 0.02) continue;
          const t = ((w.ax - from[0]) * w.nx + (w.az - from[2]) * w.nz) / along;
          if (t < 0 || t > far) continue;
          const [hx, hy, hz] = [from[0] + dir[0] * t, from[1] + dir[1] * t, from[2] + dir[2] * t];
          const u = (hx - w.ax) * w.ux + (hz - w.az) * w.uz;
          if (u < 0 || u > w.len || hy < w.y0 || hy > w.y1) continue;
          const s = along > 0 ? -1 : 1;
          holeAt(hx, hy, hz, w.nx * s, w.nz * s);
          burst(hx, hy, hz, dir, w.color, 3, w.y0);
          api.on?.('canvas', [hx, hy, hz], 1);
        }
        for (const w of screens) {
          const [ux, uz] = sideOf(w.face);
          const [nx, nz] = [-uz, ux];
          const along = dir[0] * nx + dir[2] * nz;
          if (Math.abs(along) < 0.02) continue;
          const t = ((w.x - from[0]) * nx + (w.z - from[2]) * nz) / along;
          if (t < 0 || t > far) continue;
          const [hx, hy, hz] = [from[0] + dir[0] * t, from[1] + dir[1] * t, from[2] + dir[2] * t];
          if (Math.abs((hx - w.x) * ux + (hz - w.z) * uz) > w.w / 2 || hy < w.y || hy > w.y + w.h) continue;
          const s = along > 0 ? -1 : 1;
          holeAt(hx, hy, hz, nx * s, nz * s);
          burst(hx, hy, hz, dir, '#f4e4c1', 5, w.y);
          api.on?.('card', [hx, hy, hz], 0.8);
        }
      },
      /** What the rules tell: a card is shot down (its bits fly), or snaps up. */
      onEvent(ev, dir = [0, 0, 1]) {
        if (ev.type === 'cardDown') burst(ev.x, ev.y, ev.z, dir, PAPER[ev.kind]?.parts.at(-1)?.color ?? '#bd3527', 10, ev.floor ?? ev.y - 1);
      },
      reset() {
        M.makeScale(0, 0, 0);
        for (let i = 0; i < HOLES; i++) holes.setMatrixAt(i, M);
        holes.instanceMatrix.needsUpdate = true;
        for (const b of bit) b.t = 9;
      },
      update(g, alpha, dt, t) {
        time.value = t % 7200;
        for (const q of placed) {
          if (q.shake <= 0) continue;
          q.shake = Math.max(0, q.shake - dt / TREMBLE);
          const k = q.shake * q.shake * 0.09;
          q.m.set(q.i, stand(q.p.x, q.p.y, q.p.z, q.p.face, q.p.size, Math.sin(t * 31) * k, Math.sin(t * 23) * k * 0.4));
        }
        NONE.makeScale(0, 0, 0);
        for (const { m, back, list } of movers) {
          list.forEach(([c, i], k) => {
            const s = g?.cards?.[i] ?? null;
            const x = s ? s.px + (s.x - s.px) * alpha : c.x;
            const z = s ? s.pz + (s.z - s.pz) * alpha : c.z;
            const up = s ? s.pup + (s.up - s.pup) * alpha : c.pop ? 0 : 1;
            // Down it lies on its back; coming up it goes a little too far and comes back.
            const over = s && s.up > 0.98 ? Math.sin(Math.min(1, s.upT * 2.2) * Math.PI * 3) * 0.12 * Math.max(0, 1 - s.upT * 2.2) : 0;
            const at = stand(x, c.y + (1 - up) * 0.03, z, c.face, c.size ?? 1, -(1 - up) * (Math.PI / 2 - 0.06) + over);
            const turned = !!back && !!s?.flip;
            m.set(k, turned ? NONE : at);
            back?.set(k, turned ? at : NONE);
          });
        }
        for (const { r, per } of rounds) {
          for (const { m, at } of per) {
            at.forEach((i, k) => {
              const a = (i / r.n) * Math.PI * 2 - (t / r.every) * Math.PI * 2;
              const bob = r.bob * Math.sin((t / 3.1) * Math.PI * 2 + i * 1.9);
              // They run along the ring: the card's own right hand is the way it goes, its face looks out.
              m.set(k, stand(r.x + Math.cos(a) * r.r, r.y + bob, r.z + Math.sin(a) * r.r, 270 - (a * 180) / Math.PI, r.size));
            });
          }
        }
        if (shades) {
          const n = [0, 0];
          for (const e of g?.enemies ?? []) {
            if (!e.alive) continue;
            for (const s of screens) {
              const [ux, uz] = sideOf(s.face);
              const ex = e.px + (e.x - e.px) * alpha - s.x;
              const ez = e.pz + (e.z - e.pz) * alpha - s.z;
              const u = ex * ux + ez * uz;
              const deep = ex * uz - ez * ux; // how far behind the paper, seen from its face
              if (deep < 0.1 || deep > s.deep || Math.abs(u) > s.w / 2 - 0.1 || Math.abs(e.y - s.y) > 1.2) continue;
              const [nx, nz] = [-uz, ux];
              // His gun points the way he looks, as one sees it from before the screen.
              const k = -Math.sin(e.yaw) * ux - Math.cos(e.yaw) * uz < 0 ? 1 : 0;
              if (n[k] < 8) shades[k].set(n[k]++, stand(s.x + ux * u + nx * 0.03, s.y, s.z + uz * u + nz * 0.03, s.face, Math.min(1.2, 1 + deep * 0.05)));
            }
          }
          // Only those in use are drawn.
          for (const k of [0, 1]) for (const mesh of shades[k].meshes) mesh.count = n[k];
        }
        let live = false;
        for (let i = 0; i < BITS; i++) {
          const b = bit[i];
          if (b.t > 4.2) continue;
          live = true;
          b.t += dt;
          b.vy = Math.max(-1.1 - 0.4 * Math.sin(b.t * b.b), b.vy - 7 * dt);
          const drag = Math.exp(-dt * 2.6);
          b.vx *= drag;
          b.vz *= drag;
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.z += b.vz * dt;
          const down = b.y <= b.floor + 0.02;
          if (down) {
            b.y = b.floor + 0.02;
            b.vx = 0;
            b.vz = 0;
          }
          E.set(down ? Math.PI / 2 : b.a + b.t * b.b, b.a, down ? b.a : b.t * b.b * 0.7);
          M.compose(V.set(b.x, b.y, b.z), Q.setFromEuler(E), S.setScalar(b.t > 4.2 ? 0 : 1));
          bits.setMatrixAt(i, M);
        }
        if (live) bits.instanceMatrix.needsUpdate = true;
      },
      dispose() {
        for (const m of own) for (const mesh of m.meshes) mesh.dispose();
        for (const mesh of [by.tents, by.screens]) mesh?.geometry.dispose();
        bits.dispose();
        holes.dispose();
      },
    };
    return api;
  }

  return { build, many, stand, time };
}

/** A torn hole: a dark star with a pale lip. */
function holeShape() {
  const pos = [];
  const col = [];
  const n = 7;
  const at = (i, r) => [Math.cos((i / (n * 2)) * Math.PI * 2) * r, Math.sin((i / (n * 2)) * Math.PI * 2) * r];
  for (let i = 0; i < n * 2; i++) {
    const [r0, r1] = i % 2 ? [0.028, 0.045] : [0.045, 0.028];
    pos.push(0, 0, 0.004, ...at(i, r0), 0.004, ...at(i + 1, r1), 0.004);
    col.push(0.01, 0.012, 0.02, 0.02, 0.018, 0.02, 0.02, 0.018, 0.02);
    pos.push(0, 0, 0, ...at(i, r0 * 1.7), 0, ...at(i + 1, r1 * 1.7), 0);
    for (let k = 0; k < 3; k++) col.push(0.72, 0.6, 0.42);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}

/**
 * A striped tent (src/data/tents.js has the form): its wall in bands, its roof hanging in a soft curve from its
 * poles, and two rows of card teeth along the eaves, one before the other.
 */
function buildTent(t, corner, walls) {
  const ring = tentRing(t);
  const n = ring.length;
  const tints = t.colors.map((c) => rgb(c));
  const trim = rgb(t.trim ?? '#e3a42f');
  const ridge = (x, z) => {
    const [a, b] = [t.peaks[0], t.peaks[t.peaks.length - 1]];
    const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
    const l2 = dx * dx + dz * dz;
    const k = l2 ? Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / l2)) : 0;
    // Between two poles the canvas sags.
    return [a[0] + dx * k, a[1] + dz * k, t.y + t.peak - (l2 ? 4 * k * (1 - k) * t.peak * 0.1 : 0)];
  };
  const quad = (a, b, c, d, normal, tint, g) => {
    for (const [p, q] of [[a, g[0]], [b, g[0]], [c, g[1]], [a, g[0]], [c, g[1]], [d, g[1]]]) corner(p, normal, tint, q);
  };
  const eave = t.y + t.eave;
  const rows = 7;
  for (let i = 0; i < n; i++) {
    const [a, b] = [ring[i], ring[(i + 1) % n]];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [ux, uz] = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
    const out = [uz, 0, -ux]; // the ring runs with the clock seen from above, so this looks out
    const s = out[0] * (a[0] - t.at[0]) + out[2] * (a[1] - t.at[1]) < 0 ? -1 : 1;
    out[0] *= s;
    out[2] *= s;
    const tint = tints[i % tints.length];
    if (!a[2]) {
      quad([a[0], t.y, a[1]], [b[0], t.y, b[1]], [b[0], eave, b[1]], [a[0], eave, a[1]], out, tint, [0.34, 0.2]);
      // A dark hem at the foot, and pegs' worth of shade.
      quad([a[0] + out[0] * 0.03, t.y, a[1] + out[2] * 0.03], [b[0] + out[0] * 0.03, t.y, b[1] + out[2] * 0.03], [b[0] + out[0] * 0.03, t.y + 0.35, b[1] + out[2] * 0.03], [a[0] + out[0] * 0.03, t.y + 0.35, a[1] + out[2] * 0.03], out, tints[0].map((v) => v * 0.35), [0.1, 0.1]);
      walls.push({ ax: a[0], az: a[1], ux, uz, len, nx: out[0], nz: out[2], y0: t.y, y1: eave, color: t.colors[i % tints.length] });
    }
    // The roof.
    const [ra, rb] = [ridge(a[0], a[1]), ridge(b[0], b[1])];
    const at = (p, r, k) => {
      const over = k === 0 ? 1.03 : 1;
      const lift = 0.58 * k + 0.42 * k * k * k;
      return [r[0] + (p[0] - r[0]) * (1 - k) * over, eave + (r[2] - eave) * lift, r[1] + (p[1] - r[1]) * (1 - k) * over];
    };
    for (let k = 0; k < rows; k++) {
      const [k0, k1] = [k / rows, (k + 1) / rows];
      const [p, q, u, v] = [at(a, ra, k0), at(b, rb, k0), at(b, rb, k1), at(a, ra, k1)];
      const e1 = [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
      const e2 = [v[0] - p[0], v[1] - p[1], v[2] - p[2]];
      const nn = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
      const nl = (Math.hypot(...nn) || 1) * (nn[1] < 0 ? -1 : 1);
      quad(p, q, u, v, nn.map((w) => w / nl), tint, [0.3 - k * 0.02, 0.28 - k * 0.02]);
    }
    // The teeth along the eaves: the back row gold, the front row the other stripe, half a tooth on.
    for (const [row, c, off, drop, half] of [[0.12, trim, 0, 0.95, 0.5], [0.24, tints[(i + 1) % tints.length], 0, 0.62, 0]]) {
      const w = [out[0] * row, out[2] * row];
      const teeth = Math.max(1, Math.round(len / 0.7));
      for (let k = 0; k < teeth; k++) {
        const [u0, u1] = [((k + half * 0) / teeth) * len, ((k + 1) / teeth) * len];
        const P = (u, y) => [a[0] + ux * u + w[0], y, a[1] + uz * u + w[1]];
        const top = eave + 0.12 - off;
        for (const [p, g] of [[P(u0, top), 0.5], [P(u1, top), 0.5], [P(u1, top - drop * 0.55), 0.62]]) corner(p, out, c, g);
        for (const [p, g] of [[P(u0, top), 0.5], [P(u1, top - drop * 0.55), 0.62], [P(u0, top - drop * 0.55), 0.62]]) corner(p, out, c, g);
        for (const [p, g] of [[P(u0, top - drop * 0.55), 0.62], [P(u1, top - drop * 0.55), 0.62], [P((u0 + u1) / 2, top - drop), 0.75]]) corner(p, out, c, g);
      }
    }
  }
}
