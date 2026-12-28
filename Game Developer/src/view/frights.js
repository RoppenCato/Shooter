// The frights of the graveyard as they are seen (src/sim/night.js tells when): a figure in a white sheet that walks away, crows that
// go up, candles that go out one after another towards him, a slab that falls. Hank, SD made their sounds to these same times.
// Wade, GD's stand-ins until Virgil, AD's.

import * as THREE from 'three';

const luck = (n) => { const v = Math.sin(n * 91.7 + 13.1) * 43758.5453; return v - Math.floor(v); };
const BIRDS = 18;

/** A man in a sheet, his feet at 0, looking to +z. */
function sheet() {
  const [round, up] = [28, 14];
  const at = [[0.46, 0], [0.4, 0.3], [0.33, 0.7], [0.29, 1.05], [0.29, 1.3], [0.24, 1.44], [0.13, 1.52], [0.145, 1.62], [0.125, 1.73], [0.0, 1.79]];
  const radius = (y) => {
    for (let i = 1; i < at.length; i++) if (y <= at[i][1]) return at[i - 1][0] + ((at[i][0] - at[i - 1][0]) * (y - at[i - 1][1])) / (at[i][1] - at[i - 1][1]);
    return 0;
  };
  const [pos, col, index] = [[], [], []];
  for (let j = 0; j <= up; j++) for (let i = 0; i <= round; i++) {
    const y = 1.79 * (j / up);
    const a = (i / round) * Math.PI * 2;
    const loose = Math.max(0, 1 - y / 1.4);
    const fold = Math.sin(a * 7 + 0.6) * loose;
    const r = radius(y) * (1 + 0.16 * fold);
    pos.push(Math.sin(a) * r * 1.1, y, Math.cos(a) * r * 0.85);
    const k = 0.72 + 0.28 * fold;
    col.push(0.6 * k, 0.7 * k, 0.74 * k, Math.min(1, 0.12 + y * 1.4)); // the hem fades away: he has no feet
    if (j < up && i < round) {
      const n = j * (round + 1) + i;
      index.push(n, n + 1, n + round + 1, n + 1, n + round + 2, n + round + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4));
  g.setIndex(index);
  return g;
}

export function makeFrights(scene) {
  const group = new THREE.Group();
  group.name = 'frights';
  scene.add(group);

  const white = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, side: THREE.DoubleSide });
  const ghost = new THREE.Group();
  const cloth = new THREE.Mesh(sheet(), white);
  const still = Float32Array.from(cloth.geometry.attributes.position.array);
  const hollow = new THREE.MeshBasicMaterial({ color: '#04070a', transparent: true, opacity: 0 });
  ghost.add(cloth);
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), hollow);
    eye.scale.set(0.85, 1.3, 0.4);
    eye.position.set(s * 0.05, 1.64, 0.115);
    ghost.add(eye);
  }
  ghost.visible = false;
  group.add(ghost);

  const wings = new THREE.BufferGeometry();
  wings.setAttribute('position', new THREE.BufferAttribute(new Float32Array(BIRDS * 18 * 3), 3));
  const black = new THREE.MeshBasicMaterial({ color: '#070a0e', side: THREE.DoubleSide });
  const flock = new THREE.Mesh(wings, black);
  flock.frustumCulled = false;
  flock.visible = false;
  group.add(flock);

  let walk = null; // { from, to, time, t }
  let birds = null; // { at, t, time }
  let dying = []; // lamps that go out: { lamp, at (seconds) }
  let clock = 0;

  return {
    /** One fright begins. `world`: the drawn level, whose lamps it may put out; `eye`: where he looks from. */
    begin(ev, world, eye, fx) {
      if (ev.what === 'ghost' && ev.from && ev.to) walk = { from: ev.from, to: ev.to, time: ev.time, t: 0 };
      else if (ev.what === 'crows') birds = { at: [ev.x, ev.y, ev.z], t: 0, time: ev.time, seed: Math.round(ev.x * 7 + ev.z), way: Math.atan2(ev.x - eye.x, ev.z - eye.z) };
      else if (ev.what === 'candles') {
        const [x0, z0, x1, z1] = ev.rect;
        const list = world.lamps.filter((l) => !l.out && l.x > x0 && l.x < x1 && l.z > z0 && l.z < z1 && Math.abs(l.y - eye.y) < 6);
        list.sort((a, b) => Math.hypot(b.x - eye.x, b.z - eye.z) - Math.hypot(a.x - eye.x, a.z - eye.z));
        clock = 0;
        dying = list.map((lamp, i) => ({ lamp, at: list.length > 1 ? (2.8 * i) / (list.length - 1) : 0.6 })); // the last at 2.8 s, as it is heard
      } else if (ev.what === 'lid') fx.slam({ x: ev.x, y: ev.y, z: ev.z, r: 0.8 });
    },
    update(dt, t, world) {
      if (walk) {
        walk.t += dt;
        const k = walk.t / walk.time;
        if (k >= 1) {
          walk = null;
          ghost.visible = false;
        } else {
          const seen = Math.min(1, walk.t / 0.5) * Math.min(1, (1 - k) / 0.22);
          const [a, b] = [walk.from, walk.to];
          ghost.visible = true;
          ghost.position.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + 0.05 + 0.03 * Math.sin(walk.t * 3.1), a[2] + (b[2] - a[2]) * k);
          ghost.rotation.y = Math.atan2(b[0] - a[0], b[2] - a[2]) + 0.5 * Math.sin(k * Math.PI); // his face half turned to whoever looks
          white.opacity = 0.82 * seen;
          hollow.opacity = seen;
          const p = cloth.geometry.attributes.position;
          for (let i = 0; i < p.count; i++) {
            const y = still[i * 3 + 1];
            const low = Math.max(0, 1 - y / 1.5);
            p.setXYZ(i, still[i * 3] + 0.05 * low * Math.sin(walk.t * 4 + y * 5), y, still[i * 3 + 2] - low * low * 0.35 + 0.04 * low * Math.sin(walk.t * 5 + still[i * 3] * 9));
          }
          p.needsUpdate = true;
        }
      }
      if (birds) {
        birds.t += dt;
        const s = birds.t;
        flock.visible = s < birds.time;
        if (!flock.visible) birds = null;
        else {
          const p = wings.attributes.position;
          let n = 0;
          const put = (o, f, r, a, b, c) => p.setXYZ(n++, o[0] + f[0] * a + r[0] * b, o[1] + c + f[1] * a, o[2] + f[2] * a + r[2] * b);
          for (let i = 0; i < BIRDS; i++) {
            const q = (k) => luck(birds.seed + i * 11 + k);
            const go = Math.max(0, s - q(1) * 0.5); // not all at once
            const turn = birds.way + (q(2) - 0.5) * 3.6 + go * (q(3) - 0.5) * 0.9;
            const fast = 4.5 + q(4) * 3.5;
            const rise = 2.2 + q(5) * 2.6;
            const f = [Math.sin(turn), rise / fast * 0.5, Math.cos(turn)];
            const r = [f[2], 0, -f[0]];
            const o = [birds.at[0] + (q(6) - 0.5) * 3 + f[0] * fast * go, birds.at[1] + (q(7) - 0.5) * 2 + rise * go, birds.at[2] + (q(8) - 0.5) * 3 + f[2] * fast * go];
            const flap = go > 0 ? Math.sin(s * (19 + q(9) * 7) + i) * 0.26 : -0.12;
            const w = 0.34 + q(10) * 0.1;
            for (const e of [-1, 1]) {
              put(o, f, r, 0.13, 0, 0); put(o, f, r, -0.12, 0, 0); put(o, f, r, 0.02, e * w * 0.55, flap * 0.6);
              put(o, f, r, 0.1, e * w * 0.5, flap * 0.6); put(o, f, r, -0.13, e * w * 0.6, flap * 0.5); put(o, f, r, -0.06, e * w * 1.15, flap);
            }
            put(o, f, r, 0.24, 0, 0.0); put(o, f, r, -0.02, 0.055, 0.03); put(o, f, r, -0.02, -0.055, 0.03);
            put(o, f, r, -0.3, 0.05, 0); put(o, f, r, 0.02, 0, 0.03); put(o, f, r, -0.3, -0.05, 0);
          }
          p.needsUpdate = true;
        }
      }
      if (dying.length) {
        clock += dt;
        dying = dying.filter((d) => {
          if (clock < d.at) return true;
          world.lampOut(d.lamp, true);
          return false;
        });
      }
    },
    /** A new start: nothing of it is left. */
    clear() {
      walk = birds = null;
      dying = [];
      ghost.visible = flock.visible = false;
    },
  };
}
