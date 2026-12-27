// What the wanted men's own fights throw into the picture (src/sim/bosses.js): the dynamite with its spark, the
// barrel in the air, the blast, the steam. The shapes are Virgil, AD's (assets/models/outlaws/gang-things.js); what a
// man still has in his hands is drawn with him (figures.js). Nothing here changes the game.

import * as THREE from 'three';
import { stepLit } from './batch.js';
import { plainThing, TIP } from '../../assets/models/outlaws/gang-things.js';

const SHAPE = { dynamite: 'dynamite', stick: 'dynamite', cask: 'cask' }; // what flies, and which of his shapes it is: the player's own sticks are the same

export function makeBossView(scene, fx, figures) {
  const group = new THREE.Group();
  group.name = 'boss fights';
  scene.add(group);
  // The sticks give a little light of their own: they are seen in a cabin with its lamps out.
  const lam = (glow) => stepLit(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, emissive: glow }));
  const M = { dynamite: lam('#4a1408'), cask: lam('#000000') };
  // A handful of each, made once: nothing is built in the middle of a fight.
  const pool = { dynamite: [], cask: [] };
  for (let i = 0; i < 9; i++) {
    for (const kind of ['dynamite', 'cask']) {
      if (kind === 'cask' && i > 3) continue;
      const m = new THREE.Mesh(plainThing(kind), M[kind]);
      m.castShadow = true;
      m.visible = false;
      pool[kind].push(m);
      group.add(m);
    }
  }
  const tip = new THREE.Vector3();
  const turnTo = new THREE.Quaternion();
  let glintT = 0;
  const left = new Map(); // where a thing was in his hand last: it flies from there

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
        tip.copy(TIP.dynamite).applyMatrix4(m.matrixWorld);
        fx.fuse(tip.x, tip.y, tip.z, dt, k);
      };
      for (const o of g.flying) {
        const m = show(SHAPE[o.kind], o.px + (o.x - o.px) * alpha, o.py + (o.y - o.py) * alpha, o.pz + (o.z - o.pz) * alpha);
        if (!m) continue;
        const turn = o.lies ? 0 : o.t * (o.kind === 'cask' ? 5 : 11);
        if (o.lies) m.rotation.set(Math.PI / 2, 0, o.x * 7);
        else m.rotation.set(turn, Math.atan2(o.vx, o.vz), 0, 'YXZ');
        const k = o.t < 0.14 ? o.t / 0.14 : 1;
        if (k < 1) for (const h of left.values()) if (h.kind === o.kind && t - h.t < 0.4 && h.at.distanceTo(m.position) < 2) {
          m.position.lerpVectors(h.at, tip.copy(m.position), k);
          m.quaternion.slerpQuaternions(h.q, turnTo.copy(m.quaternion), k);
        }
        if (SHAPE[o.kind] === 'dynamite' && !o.laid) spark(m, 1 + (o.t / o.fuse) * 1.5); // it burns harder the nearer it is
      }
      for (const e of g.enemies) {
        if (!e.act || !e.alive) continue;
        const has = figures.held(e.id);
        const end = has && figures.tip(e.id);
        if (!has) continue;
        left.set(e.id, { ...has, t });
        if (dt <= 0 || !end) continue;
        if (has.kind === 'dynamite') fx.fuse(end.x, end.y, end.z, dt, 1);
        else if (e.act === 'raise' || e.act === 'charge') {
          // The light runs along the blade: the warning.
          glintT -= dt;
          if (glintT <= 0) {
            glintT = e.act === 'raise' ? 0.05 : 0.03;
            const along = Math.random();
            fx.glint(has.at.x + (end.x - has.at.x) * along, has.at.y + (end.y - has.at.y) * along, has.at.z + (end.z - has.at.z) * along);
          }
        }
      }
      for (const kind of ['dynamite', 'cask']) for (let i = used[kind]; i < pool[kind].length; i++) pool[kind][i].visible = false;
      if (dt > 0) for (const c of g.clouds) fx.steam(c, dt);
    },
  };
}
