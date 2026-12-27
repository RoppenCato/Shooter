// What the wanted men's own fights throw into the picture (src/sim/bosses.js): the dynamite with its spark, the
// barrel over a man's head and in the air, the blast, the steam. Shapes made in code, stand-ins until Virgil, AD's
// come. Nothing here changes the game.

import * as THREE from 'three';
import { stepLit } from './batch.js';

const lam = (c) => stepLit(new THREE.MeshLambertMaterial({ color: c }));

/** Three sticks tied together, the fuse up; its own length along y. */
function dynamite(M) {
  const g = new THREE.Group();
  const stick = new THREE.CylinderGeometry(0.026, 0.026, 0.25, 8);
  for (const [x, z] of [[-0.027, 0.015], [0.027, 0.015], [0, -0.031]]) {
    const m = new THREE.Mesh(stick, M.red);
    m.position.set(x, 0, z);
    g.add(m);
  }
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.064, 0.03, 10), M.cord);
  g.add(band);
  const fuse = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.12, 5), M.cord);
  fuse.position.set(0, 0.18, 0);
  g.add(fuse);
  return g;
}

/** A small full barrel, 0.62 high: staves and three hoops. */
function cask(M) {
  const g = new THREE.Group();
  const side = [[0.2, -0.31], [0.25, -0.16], [0.27, 0], [0.25, 0.16], [0.2, 0.31]].map(([r, y]) => new THREE.Vector2(r, y));
  g.add(new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(0, -0.29), new THREE.Vector2(0.19, -0.29), ...side, new THREE.Vector2(0.19, 0.29), new THREE.Vector2(0, 0.29)], 14), M.wood));
  for (const [y, r] of [[-0.22, 0.243], [0, 0.276], [0.22, 0.243]]) {
    const h = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.045, 14, 1, true), M.iron);
    h.position.y = y;
    g.add(h);
  }
  return g;
}

export function makeBossView(scene, fx) {
  const group = new THREE.Group();
  group.name = 'boss fights';
  scene.add(group);
  const M = { red: lam('#a83a2a'), cord: lam('#c9b48a'), wood: lam('#8a5a30'), iron: lam('#3c3a40') };
  // A handful of each, made once: nothing is built in the middle of a fight.
  const pool = { dynamite: [], cask: [] };
  for (let i = 0; i < 4; i++) {
    for (const [kind, make] of [['dynamite', dynamite], ['cask', cask]]) {
      const m = make(M);
      m.traverse((o) => {
        o.castShadow = o.isMesh;
      });
      m.visible = false;
      pool[kind].push(m);
      group.add(m);
    }
  }
  const tip = new THREE.Vector3();
  let glintT = 0;

  return {
    /** Everything in the air, and in the hands of the men who are about to throw. */
    sync(g, alpha, dt, t) {
      const used = { dynamite: 0, cask: 0 };
      const show = (kind, x, y, z) => {
        const m = pool[kind][used[kind]];
        if (!m) return null;
        used[kind] += 1;
        m.visible = true;
        m.position.set(x, y, z);
        return m;
      };
      const spark = (m, k = 1) => {
        if (dt <= 0) return;
        m.updateMatrixWorld();
        tip.set(0, 0.25, 0).applyMatrix4(m.matrixWorld);
        fx.fuse(tip.x, tip.y, tip.z, dt, k);
      };
      for (const o of g.flying) {
        const m = show(o.kind, o.px + (o.x - o.px) * alpha, o.py + (o.y - o.py) * alpha, o.pz + (o.z - o.pz) * alpha);
        if (!m) continue;
        const turn = o.lies ? 0 : o.t * (o.kind === 'cask' ? 5 : 11);
        if (o.lies) m.rotation.set(Math.PI / 2, 0, o.x * 7);
        else m.rotation.set(turn, Math.atan2(o.vx, o.vz), 0, 'YXZ');
        if (o.kind === 'dynamite') spark(m, 1 + (o.t / o.fuse) * 1.5); // it burns harder the nearer it is
      }
      for (const e of g.enemies) {
        if (!e.act || !e.alive) continue;
        const sx = Math.sin(e.yaw);
        const cz = Math.cos(e.yaw);
        if (e.act === 'lift') {
          // Up from his chest to over his head.
          const k = Math.min(1, e.actK * 1.6);
          const m = show('cask', e.x - sx * 0.5 * (1 - k * 0.7), e.y + 1 + k * 1.15, e.z - cz * 0.5 * (1 - k * 0.7));
          if (m) m.rotation.set(0, e.yaw, Math.PI / 2, 'YXZ');
        } else if (e.act === 'throw') {
          const m = show('dynamite', e.x + cz * 0.32 + sx * 0.1, e.y + 1.3 + e.actK * 0.6, e.z - sx * 0.32 + cz * 0.1);
          if (m) {
            m.rotation.set(0.5, e.yaw, 0, 'YXZ');
            spark(m);
          }
        } else if ((e.act === 'raise' || e.act === 'charge') && dt > 0) {
          // The light runs along the blade: the warning, until he has the pose for it.
          glintT -= dt;
          if (glintT <= 0) {
            glintT = e.act === 'raise' ? 0.05 : 0.03;
            fx.glint(e.x + cz * 0.3 - sx * (e.act === 'charge' ? 0.7 : 0), e.y + (e.act === 'raise' ? 1.7 + e.actK * 0.5 : 1.35), e.z - sx * 0.3 - cz * (e.act === 'charge' ? 0.7 : 0));
          }
        }
      }
      for (const kind of ['dynamite', 'cask']) for (let i = used[kind]; i < pool[kind].length; i++) pool[kind][i].visible = false;
      if (dt > 0) for (const c of g.clouds) fx.steam(c, dt);
    },
  };
}
