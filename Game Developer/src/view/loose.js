// The things of a level that can be handled, as they are seen: the crates, barrels and chairs, the bottles and
// glasses, the carts, the glass in the windows, and the planks a broken thing leaves. They move, so they are not in
// the level's one still mesh: each kind is one shape drawn many times. Shapes and paint are Wade, GD's stand-ins
// until Virgil, AD delivers. It reads the game and writes nothing back.

import * as THREE from 'three';
import { Batch } from './batch.js';
import { buildKind, GLASS } from './props.js';
import { holdAt } from '../sim/things.js';

const KINDS = ['crate', 'barrel', 'chair', 'cart', 'bottle', 'glass'];
/** After how much of a turn a tumbling thing looks the same again, so it can come to rest the short way. */
const SAME = { crate: Math.PI / 2, barrel: Math.PI, chair: Math.PI * 2, cart: Math.PI * 2, bottle: Math.PI * 2, glass: Math.PI * 2 };
const TUMBLE = { crate: 2.6, barrel: 2.2, chair: 6, bottle: 13, glass: 13, cart: 0 };
const PIECES = 48;

const M = new THREE.Matrix4();
const P = new THREE.Vector3();
const Q = new THREE.Quaternion();
const Q2 = new THREE.Quaternion();
const S = new THREE.Vector3();
const ONE = new THREE.Vector3(1, 1, 1);
const AXIS = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);
const E = new THREE.Euler();
const C = new THREE.Color();
const H3 = [0, 0, 0];
const HIDE = new THREE.Matrix4().makeScale(0, 0, 0);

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

export function makeLoose(scene) {
  const group = new THREE.Group();
  group.name = 'things';
  scene.add(group);
  const glassTex = glassTexture();
  const glassMat = new THREE.MeshBasicMaterial({ map: glassTex, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  glassMat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float paneCell;')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\n#ifdef USE_MAP\n  vMapUv.x = ( vMapUv.x + paneCell ) / 3.0;\n#endif');
  };
  glassMat.customProgramCacheKey = () => 'pane';

  let sets = []; // one per kind: { kind, list (things' numbers), meshes, sky }
  let where = []; // for each thing: { set, n } or null
  let panes = null;
  let pieces = null;
  let probe = null;
  let st = null; // per thing: what was last drawn
  const tints = [];

  function clear() {
    for (const o of [...group.children]) {
      group.remove(o);
      o.geometry.dispose();
    }
    sets = [];
    where = [];
    panes = null;
    pieces = null;
  }

  function place(i, x, y, z, yaw, spin, ax, az) {
    const w = where[i];
    if (!w) return;
    Q.setFromAxisAngle(UP, yaw);
    P.set(x, y, z);
    if (spin) {
      // It turns about its own middle, not about its foot.
      const half = w.set.half;
      Q2.setFromAxisAngle(AXIS.set(ax, 0, az), spin);
      S.set(0, -half, 0).applyQuaternion(Q2);
      P.set(x + S.x, y + half + S.y, z + S.z);
      Q.premultiply(Q2);
    }
    M.compose(P, Q, ONE);
    for (const m of w.set.meshes) {
      m.setMatrixAt(w.n, M);
      m.instanceMatrix.needsUpdate = true;
    }
  }

  function hide(i) {
    const w = where[i];
    if (!w) return;
    for (const m of w.set.meshes) {
      m.setMatrixAt(w.n, HIDE);
      m.instanceMatrix.needsUpdate = true;
    }
  }

  function light(i, x, y, z) {
    const w = where[i];
    if (!w || !probe) return;
    w.set.sky.setX(w.n, probe(x, y + 0.2, z));
    w.set.sky.needsUpdate = true;
  }

  return {
    /** Builds the things of a level. `mats`: the level's own paints. `light`: the colour of the day on glass. */
    set(level, mats, skyProbe, light3) {
      clear();
      probe = skyProbe;
      const things = level.things ?? [];
      st = things.map((t) => ({ x: NaN, y: 0, z: 0, spin: 0, ax: 1, az: 0, yaw: t.kind === 'cart' ? (t.axis === 'z' ? Math.PI / 2 : 0) : t.kind === 'chair' ? ((t.rot ?? 0) * Math.PI) / 180 : 0, yaw0: 0, moving: false, shown: true, cell: -1 }));
      for (const s of st) s.yaw0 = s.yaw;
      tints.length = 0;
      glassMat.color.copy(light3);
      for (const kind of KINDS) {
        const list = [];
        things.forEach((t, i) => {
          if (t.kind === kind) list.push(i);
        });
        if (!list.length) continue;
        const batch = new Batch(() => 1);
        buildKind(batch, kind);
        const sky = new THREE.InstancedBufferAttribute(new Float32Array(list.length).fill(1), 1);
        sky.setUsage(THREE.DynamicDrawUsage);
        const set = { kind, list, meshes: [], sky, half: things[list[0]].h / 2 };
        const small = kind === 'bottle' || kind === 'glass';
        for (const [mat, p] of batch.parts) {
          const g = new THREE.BufferGeometry();
          g.setAttribute('position', new THREE.Float32BufferAttribute(p.pos, 3));
          g.setAttribute('normal', new THREE.Float32BufferAttribute(p.nor, 3));
          g.setAttribute('uv', new THREE.Float32BufferAttribute(p.uv, 2));
          g.setAttribute('color', new THREE.Float32BufferAttribute(p.col, 3));
          g.setAttribute('skyVis', sky);
          const mesh = new THREE.InstancedMesh(g, mats[mat] ?? mats.planks, list.length);
          mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
          mesh.castShadow = !small;
          mesh.receiveShadow = true;
          mesh.frustumCulled = false;
          mesh.name = `things:${kind}:${mat}`;
          list.forEach((i, n) => {
            const t = things[i];
            // Each has its own shade; a bottle its own colour of glass.
            const k = 0.86 + 0.26 * (((t.seed * 2654435761) >>> 0) / 4294967296);
            if (kind === 'bottle') {
              const c = GLASS[((Math.imul(t.seed + 11, 2654435761) >>> 0) >>> 9) % 4];
              C.setRGB(c[0] * 1.5, c[1] * 1.5, c[2] * 1.5);
              tints[i] = [C.r, C.g, C.b];
            } else if (kind === 'glass') {
              C.setRGB(GLASS[4][0], GLASS[4][1], GLASS[4][2]);
              tints[i] = [C.r, C.g, C.b];
            } else C.setRGB(k, k, k);
            mesh.setColorAt(n, C);
          });
          mesh.instanceColor.needsUpdate = true;
          group.add(mesh);
          set.meshes.push(mesh);
        }
        list.forEach((i, n) => {
          where[i] = { set, n };
        });
        sets.push(set);
      }

      // The glass in the windows: one flat sheet each.
      const list = [];
      things.forEach((t, i) => {
        if (t.kind === 'pane') list.push(i);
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
          Q.setFromAxisAngle(UP, t.alongX ? 0 : Math.PI / 2);
          M.compose(P.set(t.x, t.y + t.h / 2, t.z), Q, S.set(t.alongX ? t.w : t.d, t.h, 1));
          mesh.setMatrixAt(n, M);
        });
        group.add(mesh);
        panes = { mesh, list, cell };
      }

      // The planks a broken thing leaves.
      const pg = new THREE.BoxGeometry(1, 1, 1);
      const psky = new THREE.InstancedBufferAttribute(new Float32Array(PIECES).fill(1), 1);
      psky.setUsage(THREE.DynamicDrawUsage);
      pg.setAttribute('skyVis', psky);
      pg.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(pg.attributes.position.count * 3).fill(1), 3));
      const pm = new THREE.InstancedMesh(pg, mats.planks, PIECES);
      pm.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      pm.castShadow = true;
      pm.receiveShadow = true;
      pm.frustumCulled = false;
      pm.name = 'things:pieces';
      for (let n = 0; n < PIECES; n++) {
        pm.setMatrixAt(n, HIDE);
        pm.setColorAt(n, C.setRGB(1, 1, 1));
      }
      group.add(pm);
      pieces = { mesh: pm, sky: psky, head: 0, live: 0, d: Array.from({ length: PIECES }, () => ({ on: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, rx: 0, ry: 0, rz: 0, wx: 0, wy: 0, wz: 0, w: 0, h: 0, d: 0, age: 0, floor: 0, still: false })) };
    },

    /** The same level from the start: everything stands whole again. */
    reset() {
      if (!st) return;
      for (const s of st) Object.assign(s, { x: NaN, spin: 0, yaw: s.yaw0, moving: false, shown: true, cell: -1 });
      if (pieces) {
        for (let n = 0; n < PIECES; n++) {
          pieces.d[n].on = false;
          pieces.mesh.setMatrixAt(n, HIDE);
        }
        pieces.mesh.instanceMatrix.needsUpdate = true;
        pieces.live = 0;
      }
    },

    /** The colour of a bottle or a glass, for its shards. */
    tint(id) {
      return tints[Number(String(id).slice(1))] ?? null;
    },

    /** A thing broke: wood leaves planks that fly, fall and lie a while. */
    smash(ev, rnd) {
      if (!pieces || ev.mat !== 'wood') return;
      const count = ev.kind === 'chair' ? 5 : 10;
      const dark = ev.kind === 'barrel' ? 0.55 : ev.kind === 'chair' ? 0.75 : 1;
      const sky = probe ? probe(ev.x, ev.y + ev.h + 0.2, ev.z) : 1;
      for (let k = 0; k < count; k++) {
        const n = pieces.head;
        pieces.head = (pieces.head + 1) % PIECES;
        const p = pieces.d[n];
        const a = rnd() * Math.PI * 2;
        const sp = 1 + rnd() * 2.6;
        const long = ev.kind === 'barrel' ? ev.h * (0.5 + rnd() * 0.4) : Math.max(ev.w, ev.d) * (0.45 + rnd() * 0.5);
        Object.assign(p, {
          on: true,
          still: false,
          age: 0,
          x: ev.x + (rnd() - 0.5) * ev.w * 0.7,
          y: ev.y + ev.h * (0.2 + rnd() * 0.7),
          z: ev.z + (rnd() - 0.5) * ev.d * 0.7,
          vx: Math.cos(a) * sp,
          vy: 1.5 + rnd() * 3.2,
          vz: Math.sin(a) * sp,
          rx: rnd() * 6,
          ry: rnd() * 6,
          rz: rnd() * 6,
          wx: (rnd() - 0.5) * 14,
          wy: (rnd() - 0.5) * 8,
          wz: (rnd() - 0.5) * 14,
          w: long,
          h: 0.02 + rnd() * 0.015,
          d: 0.07 + rnd() * 0.07,
          floor: ev.y,
        });
        const c = dark * (0.8 + rnd() * 0.35);
        pieces.mesh.setColorAt(n, C.setRGB(c, c, c));
        pieces.sky.setX(n, sky);
      }
      pieces.mesh.instanceColor.needsUpdate = true;
      pieces.sky.needsUpdate = true;
      pieces.live = PIECES;
    },

    /**
     * One frame. (fx, fy, fz): the player's feet now; `eye` how high his eye is; `look` where he looks.
     * `forget(id)`: called when a thing moves, so the marks on it go.
     */
    sync(g, alpha, dt, look, fx, fy, fz, eye, forget) {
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
          s.yaw = look.yaw; // carried square to him
        } else {
          if (t.kind === 'crate' && s.yaw) {
            // Set down, a crate stands square to the world: it turns the short way home.
            s.yaw -= Math.round(s.yaw / (Math.PI / 2)) * (Math.PI / 2);
            s.yaw *= Math.exp(-dt * 20);
            if (Math.abs(s.yaw) < 0.004) s.yaw = 0;
          }
          x = t.px + (t.x - t.px) * alpha;
          y = t.py + (t.y - t.py) * alpha;
          z = t.pz + (t.z - t.pz) * alpha;
        }
        const flying = !t.held && !t.rest && !t.onGround;
        if (flying) {
          const sp = Math.hypot(t.vx, t.vz);
          if (sp > 0.6) {
            s.ax = t.vz / sp;
            s.az = -t.vx / sp;
            s.spin += dt * TUMBLE[t.kind] * Math.min(1.5, sp / 5);
          }
        } else if (s.spin) {
          // Home the short way to how it stands.
          const same = SAME[t.kind];
          s.spin -= Math.round(s.spin / same) * same;
          s.spin *= Math.exp(-dt * 22);
          if (Math.abs(s.spin) < 0.004) s.spin = 0;
        }
        const moved = !s.shown || !(Math.abs(x - s.x) + Math.abs(y - s.y) + Math.abs(z - s.z) < 1e-5) || s.spin !== s.lastSpin || s.yaw !== s.lastYaw;
        if (!moved) {
          if (s.moving) {
            s.moving = false;
            light(i, x, y + t.h, z);
          }
          continue;
        }
        const first = Number.isNaN(s.x);
        if (!s.moving && !first) forget(t.id);
        s.moving = !first;
        s.shown = true;
        s.x = x;
        s.y = y;
        s.z = z;
        s.lastSpin = s.spin;
        s.lastYaw = s.yaw;
        place(i, x, y, z, s.yaw, s.spin, s.ax, s.az);
        if (first) light(i, x, y + t.h, z);
      }

      if (panes) {
        let changed = false;
        panes.list.forEach((i, n) => {
          const t = things[i];
          const cell = !t.alive ? 2 : t.cracked ? 1 : 0;
          if (st[i].cell === cell) return;
          st[i].cell = cell;
          panes.cell.setX(n, cell);
          changed = true;
        });
        if (changed) panes.cell.needsUpdate = true;
      }

      if (pieces && pieces.live > 0) {
        let live = 0;
        for (let n = 0; n < PIECES; n++) {
          const p = pieces.d[n];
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
            const low = p.floor + 0.03;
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
                p.rx = 0;
                p.rz = 0;
              }
            }
          }
          const k = p.age > 9 ? Math.max(0, 1 - (p.age - 9) / 0.8) : 1;
          if (k <= 0) {
            p.on = false;
            pieces.mesh.setMatrixAt(n, HIDE);
            continue;
          }
          M.compose(P.set(p.x, p.y, p.z), Q.setFromEuler(E.set(p.rx, p.ry, p.rz)), S.set(p.w * k, p.h, p.d * k));
          pieces.mesh.setMatrixAt(n, M);
        }
        pieces.live = live;
        pieces.mesh.instanceMatrix.needsUpdate = true;
      }
    },
  };
}
