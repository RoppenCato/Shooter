// The windows' glass as it breaks (Robin, 2026-12-29: "One shot should make a crack and hole. Second shot should blow it
// out with just some pieces left", "There should also be a satisfying crash and glass flying"). A whole sheet is one of the
// many in src/view/loose.js. At its first ball it becomes a mesh of its own, cut into the pieces between its cracks
// (src/view/shatter.js), with an open hole where the ball went. At the second those same pieces fly, most of them the way
// the ball went, turn, land, break once more and lie there; some teeth stay in the frame. The paint is Virgil, AD's whole
// sheet (panes.webp), and his line: a pale stroke with a slate one beside it. The rest is Wade, GD's (mine).

import * as THREE from 'three';
import { area, middle, shatter } from './shatter.js';
import { near, soup as trisOf } from './struck.js';

const PULL = 13; // m/s² on glass
const HEAPS = 36; // so many windows' glass lies about at once; then the oldest goes
const BACK = 0.27; // so much of it bursts back at the shooter
const SILL = 0.42; // metres clear of the sheet, at the least, where a piece lands
const LETS_GO = [0.18, 0.75]; // a last piece holds on for so long

const rng = (seed) => {
  let s = Math.imul(seed | 0, 2654435761) >>> 0;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0), s / 4294967296);
};
const lerp = (a, b, k) => a + (b - a) * k;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/**
 * A triangle for each side of a piece, from its middle. `aRim` is the way in from that side, metres: the line of the
 * crack is drawn there, never thinner than a dot of the screen. `aWide` its width, `aTone`: how bright the sheet is, how
 * white, how thick to the eye, and the line pale (1) or slate (0).
 */
class Soup {
  constructor() {
    Object.assign(this, { pos: [], uv: [], rim: [], wide: [], tone: [] });
  }
  /** `at(p)` gives a corner's place [x, y, z]; `uv(p)` its place on the painted sheet; `line` 0: every stroke is slate. */
  piece(cell, at, uv, bright, white, thick, line = 1) {
    const m = middle(cell.poly);
    cell.poly.forEach((p, i) => {
      const q = cell.poly[(i + 1) % cell.poly.length];
      const [ex, ey] = [q[0] - p[0], q[1] - p[1]];
      const l = Math.hypot(ex, ey) || 1e-6;
      const deep = Math.abs(ex * (m[1] - p[1]) - ey * (m[0] - p[0])) / l;
      // The light stands high on the left: an edge that looks that way is pale, the other side of the crack is slate.
      const pale = ey * -0.55 - ex * 0.83 > 0 ? line : 0;
      for (const [v, rim, w] of [[p, 0, cell.edges[i][0]], [q, 0, cell.edges[i][1]], [m, deep, (cell.edges[i][0] + cell.edges[i][1]) / 2]]) {
        this.pos.push(...at(v));
        this.uv.push(...uv(v));
        this.rim.push(rim);
        this.wide.push(w);
        this.tone.push(bright, white, thick, pale);
      }
    });
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    for (const [name, list, n] of [['position', this.pos, 3], ['uv', this.uv, 2], ['aRim', this.rim, 1], ['aWide', this.wide, 1], ['aTone', this.tone, 4]]) g.setAttribute(name, new THREE.Float32BufferAttribute(list, n));
    return g;
  }
}

/** The paint of broken glass: `whole` is the material of the whole sheets, whose picture and colour it shares. */
function paint(whole) {
  const m = new THREE.MeshBasicMaterial({ map: whole.map, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  m.color = whole.color;
  m.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aRim;\nattribute float aWide;\nattribute vec4 aTone;\nvarying vec2 vRim;\nvarying vec4 vTone;')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\n  vMapUv.x = clamp( vMapUv.x, 0.005, 0.995 ) / 3.0;\n  vRim = vec2( aRim, aWide );\n  vTone = aTone;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vRim;\nvarying vec4 vTone;')
      .replace(
        '#include <map_fragment>',
        `vec4 sheet = texture2D( map, vMapUv );
  vec3 own = mix( sheet.rgb * vTone.x, vec3( 0.90, 0.97, 0.97 ), vTone.y );
  float thick = clamp( sheet.a * vTone.z + vTone.y * 0.42, 0.0, vTone.z > 50.0 ? 1.0 : 0.94 );
  float dot1 = fwidth( vRim.x );
  float wide = max( vRim.y, dot1 * 0.8 );
  float edge = vRim.y > 0.0 ? ( 1.0 - smoothstep( wide - dot1 * 0.5, wide + dot1 * 0.5, vRim.x ) ) * clamp( vRim.y / ( dot1 * 0.5 ), 0.3, 1.0 ) : 0.0;
  vec4 stroke = mix( vec4( 0.20, 0.29, 0.33, 0.72 ), vec4( 0.95, 1.0, 0.99, 0.92 ), vTone.w );
  diffuseColor = vec4( diffuse * mix( own, stroke.rgb, edge ), mix( thick, stroke.a, edge ) );`,
      );
  };
  m.customProgramCacheKey = () => 'broken pane';
  return m;
}

// A window with a light behind it has a sheet of its own there, in the house's picture (a lit blind, oiled paper): it would
// hide the hole, and a window shot out would look whole. Every triangle of that sheet: flat along the glass, inside its frame,
// up to 20 cm behind or before it. The dark blinds of houses far away (`:far`) are left: they stand for the dark within.
const C = new THREE.Vector3();
const CORNER = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
const INV = new THREE.Matrix4();
function sheetBehind(scene, t) {
  const w = t.alongX ? t.w : t.d;
  const mid = [t.x, t.y + t.h / 2, t.z];
  const [a, d] = t.alongX ? [0, 2] : [2, 0];
  const found = [1, -1].map((side) => ({ side, tris: [], lo: Infinity, hi: 0, area: 0 })); // on either side of the glass
  scene.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || !o.geometry?.attributes?.position || /:far\d/.test(o.name) || [o.material].flat().some((m) => m.transparent || m.colorWrite === false)) return;
    const g = o.geometry;
    if (!g.boundingSphere) g.computeBoundingSphere();
    C.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld);
    const size = o.matrixWorld.getMaxScaleOnAxis();
    const r = Math.max(w, t.h) / 2 + 0.2;
    if (Math.hypot(C.x - mid[0], C.y - mid[1], C.z - mid[2]) > g.boundingSphere.radius * size + r * 1.8) return;
    C.set(...mid).applyMatrix4(INV.copy(o.matrixWorld).invert());
    const some = near(trisOf(g), C.x, C.y, C.z, r / size);
    for (let n = 0; n < some.of.length; n++) {
      let ok = true;
      for (let j = 0; j < 3 && ok; j++) {
        const p = CORNER[j].fromArray(some, n * 9 + j * 3).applyMatrix4(o.matrixWorld);
        const off = Math.abs(p.getComponent(d) - mid[d]);
        ok = off > 0.008 && off < 0.2 && Math.abs(p.getComponent(a) - mid[a]) < w / 2 + 0.02 && Math.abs(p.y - mid[1]) < t.h / 2 + 0.02 && Math.abs(p.getComponent(d) - CORNER[0].getComponent(d)) < 0.012;
      }
      if (!ok) continue;
      const [p, q, s] = CORNER;
      const off = p.getComponent(d) - mid[d];
      const f = found[off > 0 ? 0 : 1];
      const big = Math.abs((q.getComponent(a) - p.getComponent(a)) * (s.y - p.y) - (s.getComponent(a) - p.getComponent(a)) * (q.y - p.y)) / 2;
      if (Math.abs(off) < 0.06 && big < w * t.h * 0.12) continue; // the window's own bars, which stay
      f.area += big;
      f.lo = Math.min(f.lo, Math.abs(off));
      f.hi = Math.max(f.hi, Math.abs(off));
      f.tris.push([g, some.of[n] * 3]);
    }
  });
  const lit = found.filter((f) => f.area > w * t.h * 0.7);
  return lit.length ? lit : null;
}
/** Takes those triangles out of the picture, each made as small as nothing; gives what puts them back. */
function takeOut(tris) {
  const was = tris.map(([g, n]) => {
    const at = g.index ?? g.attributes.position;
    const own = g.index ? [at.getX(n), at.getX(n + 1), at.getX(n + 2)] : Array.from(at.array.slice(n * at.itemSize, (n + 3) * at.itemSize));
    for (const j of [1, 2]) {
      if (g.index) at.setX(n + j, own[0]);
      else for (let k = 0; k < at.itemSize; k++) at.array[(n + j) * at.itemSize + k] = own[k];
    }
    at.needsUpdate = true;
    return own;
  });
  return () => tris.forEach(([g, n], i) => {
    const at = g.index ?? g.attributes.position;
    if (g.index) was[i].forEach((v, j) => at.setX(n + j, v));
    else at.array.set(was[i], n * at.itemSize);
    at.needsUpdate = true;
  });
}

/**
 * `scene`: where the houses are. `whole`: the whole sheets' material. `floorAt(x, y, z)`: the height of the floor under a place; `freeTo(from, way, far)`:
 * how many metres are free that way.
 */
export function makePanes(scene, whole, { floorAt, freeTo, landed = null }) {
  const group = new THREE.Group();
  group.name = 'things:broken panes';
  const glass = paint(whole);
  const own = new Map(); // by thing: { cut, frame: mesh, gone, lit: the sheet behind it, back: puts that sheet back }
  let heaps = []; // what flies and what lies: { mesh, bits, pos, age, flies }
  const X = new THREE.Vector3();
  const V = new THREE.Vector3();
  const AX = new THREE.Vector3();
  const Q = new THREE.Quaternion();

  const mesh = (soup, x, y, z) => {
    const m = new THREE.Mesh(soup.geometry(), glass);
    m.position.set(x, y, z);
    m.renderOrder = 3;
    group.add(m);
    return m;
  };
  const drop = (m) => {
    group.remove(m);
    m.geometry.dispose();
  };

  /** The sheet's own measure: u to the right along it, v up. `flip`: the painted sheet is turned round, as the whole one was. */
  function frameOf(t, flip) {
    const w = t.alongX ? t.w : t.d;
    const dir = t.alongX ? [1, 0] : [0, 1];
    // As the whole sheet lay (src/view/loose.js): x of the picture runs along +x or -z, or the other way round.
    const turned = t.alongX ? flip : !flip;
    return { w, h: t.h, dir, turned, at: ([u, v], off = 0) => [dir[0] * (u - w / 2) + dir[1] * off, v - t.h / 2, dir[1] * (u - w / 2) + dir[0] * off] };
  }
  const sheetUv = (f, sx = 0, sy = 0) => ([u, v]) => [(f.turned ? 1 - u / f.w : u / f.w) + sx, v / f.h + sy];

  function cut(t, hit, seed) {
    const f = frameOf(t, false);
    const u = hit ? (hit[0] - t.x) * f.dir[0] + (hit[2] - t.z) * f.dir[1] + f.w / 2 : f.w * 0.46;
    const v = hit ? hit[1] - t.y : f.h * 0.54;
    return shatter(f.w, f.h, clamp(u, 0, f.w), clamp(v, 0, f.h), rng(seed + Math.round(u * 971) * 31 + Math.round(v * 977)));
  }

  /** The first ball: the sheet stands, cut, with a hole. */
  function crack(i, t, flip) {
    if (own.has(i)) return;
    const o = { cut: cut(t, t.hit, t.seed), flip, frame: null, gone: false, lit: sheetBehind(scene, t), back: null };
    const f = frameOf(t, flip);
    const holes = [{ poly: o.cut.rim, edges: o.cut.rim.map(() => [0, 0]) }];
    const r = rng(t.seed + 77);
    const soup = new Soup();
    const luck = new Map();
    for (const c of o.cut.cells) {
      // Next to the hole a splinter or two is out as well, so no hole is a neat ring, and the rest there is crushed white.
      if (c.ring === 0 && r() < (o.lit ? 0.6 : 0.3)) { // (against a light a small hole is lost)
        holes.push({ poly: c.poly, edges: c.poly.map(() => [0, 0]) });
        continue;
      }
      if (!luck.has(c.tone)) luck.set(c.tone, [(r() - 0.5) * 0.16, (r() - 0.5) * 0.1]);
      const [sx, sy] = luck.get(c.tone);
      const white = c.ring === 0 ? 0.55 + r() * 0.3 : c.ring === 1 ? r() * 0.34 : c.tone > 0.86 ? 0.2 : 0;
      soup.piece(c, f.at, sheetUv(f, sx, sy), lerp(0.88, 1.1, c.tone), white, lerp(0.75, 1.35, c.tone));
    }
    if (o.lit) {
      // The lit sheet behind it is torn as well: dark where the ball went, on both its sides, and the cracks on the one the glass is not on.
      for (const { lo, hi, side } of o.lit) {
        for (const off of [side * (lo - 0.005), side * (hi + 0.005)]) for (const c of holes) soup.piece(c, (p) => f.at(p, off), sheetUv(f), 0.04, 0, 99);
        for (const c of o.cut.cells) soup.piece({ poly: c.poly, edges: c.edges.map((e) => [e[0] * 1.2, e[1] * 1.2]) }, (p) => f.at(p, side * (hi + 0.004)), sheetUv(f), 1, 0, 0, 0);
      }
    }
    o.frame = mesh(soup, t.x, t.y + t.h / 2, t.z);
    own.set(i, o);
  }

  /** What stays in the frame when the rest is out. */
  function teeth(o, t) {
    if (o.frame) drop(o.frame);
    const f = frameOf(t, o.flip);
    const soup = new Soup();
    for (const c of o.cut.left) soup.piece(c, f.at, sheetUv(f, (c.tone - 0.5) * 0.3), lerp(0.9, 1.1, c.tone), 0.14 + c.tone * 0.2, 1.5);
    o.frame = o.cut.left.length ? mesh(soup, t.x, t.y + t.h / 2, t.z) : null;
    o.back ??= o.lit ? takeOut(o.lit.flatMap((f) => f.tris)) : null;
    o.gone = true;
  }

  /**
   * The glass goes out. `at`: where the ball that did it went through, or null; `dir`: the way it flew, or null (something
   * thrown, a blast: `push` says how hard).
   */
  function blow(i, t, flip, { at = null, dir = null, push = 1, quiet = false } = {}) {
    let o = own.get(i);
    if (o?.gone) return;
    if (!o) {
      o = { cut: cut(t, at, t.seed), flip, frame: null, gone: false, lit: sheetBehind(scene, t), back: null };
      own.set(i, o);
    }
    teeth(o, t);
    if (quiet) return;
    const f = frameOf(t, flip);
    const r = rng(t.seed * 13 + 5 + (at ? Math.round(at[1] * 991) : 0));
    const [nx, nz] = [f.dir[1], f.dir[0]]; // straight through the sheet
    const side = dir ? Math.sign(dir[0] * nx + dir[2] * nz) || 1 : r() < 0.5 ? 1 : -1;
    const mid = [t.x, t.y + t.h / 2, t.z];
    const room = (s) => Math.max(0.12, freeTo(mid, [nx * s, 0, nz * s], 6) - 0.12);
    const free = { 1: room(1), [-1]: room(-1) };
    const hu = at ? (at[0] - t.x) * f.dir[0] + (at[2] - t.z) * f.dir[1] + f.w / 2 : f.w / 2;
    const hv = at ? at[1] - t.y : f.h / 2;
    const soup = new Soup();
    const bits = [];
    const floors = new Map();
    for (const c of o.cut.cells) {
      const m = middle(c.poly);
      const far = Math.hypot(m[0] - hu, m[1] - hv);
      const near = Math.exp(-((far / 0.45) ** 2)) * push;
      const from = soup.rim.length;
      soup.piece({ poly: c.poly.map((p) => [lerp(m[0], p[0], c.frame ? 0.8 : 0.97), lerp(m[1], p[1], c.frame ? 0.8 : 0.97)]), edges: c.edges.map(() => [0.0022, 0.0022]) }, f.at, sheetUv(f, (c.tone - 0.5) * 0.3), lerp(0.92, 1.12, c.tone), 0.12 + c.tone * 0.24, 1.6);
      // Most of it the way the ball went; some bursts back at the shooter. What it struck flies, the rest drops.
      const s = r() < BACK ? -side : side;
      const out = (s === side ? 0.8 + r() * 1.7 + near * (1.8 + r() * 3.8) : 0.7 + r() * 1.1 + near * (0.6 + r() * 1.6)) * push ** 0.5;
      const aside = (0.5 + near * 2.2) * push ** 0.5;
      const last = far > 0.35 && r() < (m[1] > f.h * 0.55 ? 0.13 : 0.05);
      const p0 = f.at(m);
      const b = {
        from, to: soup.rim.length, m: p0,
        wait: last ? lerp(...LETS_GO, r()) : far / 26,
        p: [...p0], v: [nx * s * out + f.dir[0] * (((m[0] - hu) / (far + 0.2)) * aside + (r() - 0.5) * 0.7), last ? 0 : near * (0.4 + r() * 1.9) + (r() - 0.35) * 0.9 + ((m[1] - hv) / (far + 0.2)) * near, nz * s * out + f.dir[1] * (((m[0] - hu) / (far + 0.2)) * aside + (r() - 0.5) * 0.7)],
        ax: new THREE.Vector3(r() - 0.5, (r() - 0.5) * 0.7, r() - 0.5).normalize(),
        spin: (3 + r() * 13) * (r() < 0.5 ? -1 : 1) * (area(c.poly) > 0.02 ? 0.55 : 1), a: 0, last, yaw: r() * 6.283, floor: 0, lies: -1, luck: r(),
      };
      if (last) {
        b.v[0] *= 0.35;
        b.v[2] *= 0.35;
      }
      // Where it comes down: a wall opposite stops it, and the floor there is asked for once for each square of 40 cm.
      const fall = (Math.max(0, b.v[1]) + Math.sqrt(Math.max(0, b.v[1]) ** 2 + 2 * PULL * Math.max(0.3, m[1] + 0.7))) / PULL;
      // Never on the sill: the wall is thicker than it looks, and glass that slid over its edge would hang in the air.
      const least = (SILL + r() * 0.25) / fall;
      const thru = b.v[0] * nx + b.v[2] * nz;
      if (Math.abs(thru) < least) {
        b.v[0] += nx * (s * least - thru);
        b.v[2] += nz * (s * least - thru);
      }
      const way = Math.abs(b.v[0] * nx + b.v[2] * nz) * fall;
      if (way > free[s]) {
        const k = free[s] / way;
        b.v[0] -= nx * (b.v[0] * nx + b.v[2] * nz) * (1 - k);
        b.v[2] -= nz * (b.v[0] * nx + b.v[2] * nz) * (1 - k);
      }
      const [lx, lz] = [t.x + p0[0] + b.v[0] * fall, t.z + p0[2] + b.v[2] * fall];
      const key = `${Math.round(lx / 0.4)} ${Math.round(lz / 0.4)}`;
      if (!floors.has(key)) floors.set(key, floorAt(lx, mid[1], lz));
      b.floor = floors.get(key) === null ? null : floors.get(key) - mid[1];
      bits.push(b);
    }
    const all = mesh(soup, ...mid);
    all.frustumCulled = false; // while it flies
    all.geometry.attributes.position.setUsage(THREE.DynamicDrawUsage);
    heaps.push({ mesh: all, bits, was: Float32Array.from(soup.pos), pos: all.geometry.attributes.position, i, flies: true });
    if (heaps.length > HEAPS) drop(heaps.shift().mesh);
  }

  /** One frame of all that flies. */
  function step(dt) {
    for (const h of heaps) {
      if (!h.flies) continue;
      let busy = false;
      const A = h.pos.array;
      for (const b of h.bits) {
        if (b.lies >= 1) continue;
        busy = true;
        if (b.wait > 0) {
          b.wait -= dt;
          continue;
        }
        if (b.lies < 0) {
          b.v[1] -= PULL * dt;
          for (let j = 0; j < 3; j++) b.p[j] += b.v[j] * dt;
          b.a += b.spin * dt;
          if (b.floor === null ? b.p[1] < -12 : b.p[1] <= b.floor + 0.03) {
            b.lies = b.floor === null ? 1 : 0;
            if (b.last && b.floor !== null) landed?.([h.mesh.position.x + b.p[0], h.mesh.position.y + b.floor, h.mesh.position.z + b.p[2]]);
            b.p[1] = b.floor === null ? -900 : b.floor + 0.006 + b.luck * 0.006;
          }
        } else {
          // It lands, breaks once more along its middle, and its splinters slide out flat.
          b.lies = Math.min(1, b.lies + dt / 0.16);
          for (const j of [0, 2]) b.p[j] += b.v[j] * dt * 0.35 * (1 - b.lies);
        }
        Q.setFromAxisAngle(AX.copy(b.ax), b.a);
        const flat = b.lies < 0 ? 0 : b.lies;
        const slide = flat * (2 - flat);
        for (let n = b.from; n < b.to; n++) {
          V.set(h.was[n * 3] - b.m[0], h.was[n * 3 + 1] - b.m[1], h.was[n * 3 + 2] - b.m[2]);
          X.copy(V).applyQuaternion(Q);
          if (flat > 0) {
            const k = Math.floor((n - b.from) / 3);
            const turn = b.yaw + ((k * 0.618 + b.luck) % 1) * 1.1 * slide;
            const u = V.x + V.z; // along the sheet: one of the two is nothing
            const out = 0.03 + ((k * 0.37 + b.luck) % 1) * 0.09;
            const go = b.yaw + ((k + 0.5) / ((b.to - b.from) / 3)) * 6.283;
            X.x = lerp(X.x, Math.cos(turn) * u - Math.sin(turn) * V.y + Math.cos(go) * out, slide);
            X.y = lerp(X.y, 0, slide);
            X.z = lerp(X.z, Math.sin(turn) * u + Math.cos(turn) * V.y + Math.sin(go) * out, slide);
          }
          A[n * 3] = b.p[0] + X.x;
          A[n * 3 + 1] = b.p[1] + X.y;
          A[n * 3 + 2] = b.p[2] + X.z;
        }
      }
      h.pos.needsUpdate = true;
      if (!busy) {
        h.flies = false;
        h.mesh.geometry.computeBoundingSphere();
        h.mesh.frustumCulled = true;
      }
    }
  }

  return {
    group,
    crack,
    blow,
    step,
    has: (i) => own.has(i),
    gone: (i) => !!own.get(i)?.gone,
    /** Under water no glass is seen. */
    show(i, on) {
      const o = own.get(i);
      if (o?.frame) o.frame.visible = on;
      for (const h of heaps) if (h.i === i) h.mesh.visible = on;
    },
    /** Whole again. */
    mend(i) {
      const o = own.get(i);
      if (o?.frame) drop(o.frame);
      o?.back?.();
      own.delete(i);
      for (const h of heaps) if (h.i === i) drop(h.mesh);
      heaps = heaps.filter((h) => h.i !== i);
    },
    /** His picture came in. */
    repaint() {
      glass.map = whole.map;
      glass.needsUpdate = true;
    },
    clear() {
      for (const o of own.values()) {
        if (o.frame) drop(o.frame);
        o.back?.();
      }
      for (const h of heaps) drop(h.mesh);
      own.clear();
      heaps = [];
    },
    /** For a test: how many windows are cracked or out, and how many heaps fly or lie. */
    count: () => ({ own: own.size, heaps: heaps.length, fly: heaps.filter((h) => h.flies).length }),
  };
}
