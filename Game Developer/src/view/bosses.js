// What the wanted men's own fights throw into the picture (src/sim/bosses.js): the dynamite with its spark, the
// barrel in the air, the blast, the steam. The shapes are Virgil, AD's (assets/models/outlaws/gang-things.js); what a
// man still has in his hands is drawn with him (figures.js). Nothing here changes the game.

import * as THREE from 'three';
import { stepLit } from './batch.js';
import { ARMS } from '../data/arms.js';
import { FLYING } from '../data/bosses.js';
import { makeArsenal } from './arsenal.js';
import { bottleOfOil } from './standins.js';
import { makeRagFire } from '../../assets/models/oil/ragfire.js';
import { plainThing, TIP } from '../../assets/models/outlaws/gang-things.js';

const SHAPE = { dynamite: 'dynamite', stick: 'dynamite', cask: 'cask', oil: 'oil', rocket: 'rocket' }; // what flies, and which of his shapes it is: the player's own sticks are the same

const STICK = 1.5; // his own stick in the world is this much bigger than in his hand: a hand's length is lost on the ground (mine)
const THROWN = 0.05; // and until one he throws is: before that it would fill the picture
const BOTTLE = 1.6; // and his bottle of oil
const ROCKET = 1.4; // and his rocket
const LAID = 0.15; // seconds until a stick he lays down is out of his hand (Virgil, AD's clip `lay`: on the ground at 0.16)

/** stick(): Virgil, AD's stick of dynamite as the player holds it (src/view/viewmodel.js), or null while its file is not in; bottle(): his bottle of oil, rocket(): his rocket, the same; hand(): where that hand is in the world. */
export function makeBossView(scene, fx, figures, stick = () => null, hand = null, bottle = () => null, rocket = () => null) {
  const group = new THREE.Group();
  group.name = 'boss fights';
  scene.add(group);
  // The sticks give a little light of their own: they are seen in a cabin with its lamps out.
  const lam = (glow) => stepLit(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, emissive: glow }));
  const M = { dynamite: lam('#4a1408'), cask: lam('#000000') };
  // A handful of each, made once: nothing is built in the middle of a fight.
  const pool = { dynamite: [], cask: [], stick: [], oil: [], rocket: [], sky: [] };
  // The fireworks: along the way they fly, or upright in the ground (Wade, GD's shape until Virgil, AD's is in: `sky`).
  const arsenal = makeArsenal({ mat: (color) => stepLit(new THREE.MeshLambertMaterial({ color, flatShading: true, emissive: '#1c0d04' })), his: {}, paint: null });
  const oneRocket = arsenal.make('rocket');
  for (let i = 0; i < 6; i++) {
    const m = i ? oneRocket.clone() : oneRocket;
    m.visible = false;
    pool.rocket.push(m);
    group.add(m);
  }
  let TAIL = new THREE.Vector3(0, 0.05, 0.01); // where it burns
  /** The rockets are his model too, once it is in. */
  function rockets() {
    const model = pool.sky.length ? null : rocket();
    if (model) {
      TAIL = new THREE.Vector3(0.019, 0.076, 0.016);
      for (let i = 0; i < 6; i++) {
        const m = model.clone();
        m.scale.setScalar(ROCKET);
        m.visible = false;
        pool.sky.push(m);
        group.add(m);
      }
    }
    return pool.sky.length > 0;
  }
  for (let i = 0; i < 6; i++) {
    const m = bottleOfOil((o) => stepLit(new THREE.MeshLambertMaterial({ color: o.color, flatShading: true, emissive: '#1c0d04' })));
    m.scale.setScalar(1.35);
    m.visible = false;
    pool.oil.push(m);
    group.add(m);
  }
  /** The player's own sticks, copied when the first is thrown or laid. */
  function sticks() {
    const model = pool.stick.length ? null : stick();
    if (model)
      for (let i = 0; i < 9; i++) {
        const m = model.clone();
        m.scale.setScalar(STICK);
        m.visible = false;
        pool.stick.push(m);
        group.add(m);
      }
    return pool.stick.length > 0;
  }
  /** The bottles are his model too, once it is in; until then they are the stand-ins made above. */
  let his = false;
  function bottles() {
    const model = his ? null : bottle();
    if (!model) return;
    his = true;
    pool.oil.forEach((old, i) => {
      group.remove(old);
      const m = model.clone();
      m.scale.setScalar(BOTTLE);
      m.visible = false;
      pool.oil[i] = m;
      group.add(m);
    });
    NECK.fromArray(ARMS.oil.places.spark);
    FOOT = ARMS.oil.foot;
  }
  // The rags that burn in the air: his flame, dragged out behind the bottle.
  const rags = makeRagFire(6, { front: 0.03 });
  group.add(rags.mesh);
  const alight = [];
  const END = new THREE.Vector3(ARMS.dynamite.places.spark[0], ARMS.dynamite.places.spark[1], ARMS.dynamite.places.spark[2]);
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
  const NECK = new THREE.Vector3(-0.012, 0.18, 0);
  let FOOT = 0.06; // how far its foot is under its middle
  const SKY = new THREE.Vector3(0, 1, 0);
  const turnTo = new THREE.Quaternion();
  let glintT = 0;
  const since = new Map(); // when each of his own sticks was first in the world: its own clock is the fuse's
  const left = new Map(); // where a thing was in his hand last: it flies from there

  return {
    /** Everything in the air, and in the hands of the men who are about to throw. */
    sync(g, alpha, dt, t) {
      if (!g.flying.length) since.clear();
      const used = { dynamite: 0, cask: 0, stick: 0, oil: 0, rocket: 0, sky: 0 };
      alight.length = 0;
      if (g.flying.some((o) => o.kind === 'oil')) bottles();
      const show = (kind, x, y, z) => {
        const m = pool[kind][used[kind]];
        if (!m) return null;
        used[kind] += 1;
        m.visible = true;
        m.position.set(x, y, z);
        return m;
      };
      const spark = (m, k = 1, end = TIP.dynamite) => {
        if (dt <= 0) return;
        m.updateMatrixWorld();
        tip.copy(end).applyMatrix4(m.matrixWorld);
        fx.fuse(tip.x, tip.y, tip.z, dt, k);
      };
      for (const o of g.flying) {
        let age = o.t;
        if (o.kind === 'stick') {
          if (!since.has(o.id)) since.set(o.id, t);
          age = t - since.get(o.id);
          if (age < (o.laid ? LAID : THROWN)) continue;
        }
        if (o.kind === 'oil' && his && age < (o.laid ? 0.2 : 0.06)) continue; // by its own clock: until then it is still in his hand (`throw`, `lay`)
        const shape = o.kind === 'stick' && sticks() ? 'stick' : o.kind === 'rocket' && rockets() ? 'sky' : SHAPE[o.kind];
        const m = show(shape, o.px + (o.x - o.px) * alpha, o.py + (o.y - o.py) * alpha, o.pz + (o.z - o.pz) * alpha);
        if (!m) continue;
        if (o.kind === 'rocket') {
          if (o.lies) {
            // It stands in the ground a little askew, the nearer it is to going the harder it burns.
            m.position.y += shape === 'sky' ? -0.05 : 0.05;
            m.rotation.set(0.05, o.x * 3, 0.07);
            spark(m, 0.8 + Math.min(1.6, o.t), TAIL);
          } else {
            m.quaternion.setFromUnitVectors(SKY, tip.set(o.vx, o.vy, o.vz).normalize());
            if (o.t < 0.1 && !o.up) m.position.lerpVectors(hand(), tip.copy(m.position), o.t / 0.1);
            if (dt > 0 && (o.up || o.t > 0.07)) {
              m.updateMatrixWorld();
              tip.copy(TAIL).applyMatrix4(m.matrixWorld);
              fx.trail(tip.x, tip.y, tip.z, o.vx, o.vy, o.vz, dt);
            }
          }
          continue;
        }
        const turn = o.lies ? 0 : o.t * (o.kind === 'cask' ? 5 : 11);
        if (o.lies) m.rotation.set(o.kind === 'oil' ? 0 : Math.PI / 2, o.kind === 'oil' ? o.x * 7 : 0, o.kind === 'oil' ? 0 : o.x * 7);
        else m.rotation.set(turn, Math.atan2(o.vx, o.vz), 0, 'YXZ');
        const k = age < 0.14 ? age / 0.14 : 1;
        if ((o.kind === 'stick' || o.kind === 'oil') && !o.laid && k < 1) m.position.lerpVectors(hand(), tip.copy(m.position), k);
        else if (k < 1) for (const h of left.values()) if (h.kind === o.kind && t - h.t < 0.4 && h.at.distanceTo(m.position) < 2) {
          m.position.lerpVectors(h.at, tip.copy(m.position), k);
          m.quaternion.slerpQuaternions(h.q, turnTo.copy(m.quaternion), k);
        }
        if (o.kind === 'oil' && o.lies) m.position.y += FOOT * m.scale.y - FLYING.oil.size; // it stands on its foot
        if (o.kind === 'oil' && !o.laid) {
          spark(m, 0.7, NECK);
          m.updateMatrixWorld();
          alight.push({ at: NECK.clone().applyMatrix4(m.matrixWorld), up: SKY, tall: 0.15 + 0.3 * Math.min(1, age * 4), wide: 0.09 + 0.17 * Math.min(1, age * 4), bend: new THREE.Vector3(o.vx, o.vy, o.vz).multiplyScalar(-0.045), k: 1, seed: 0.31 });
        }
        if (SHAPE[o.kind] === 'dynamite' && !o.laid) spark(m, 1 + (o.t / o.fuse) * 1.5, shape === 'stick' ? END : TIP.dynamite); // it burns harder the nearer it is
      }
      rags.set(alight);
      if (alight.length) rags.update(t);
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
      for (const kind of Object.keys(pool)) for (let i = used[kind]; i < pool[kind].length; i++) pool[kind][i].visible = false;
      if (dt > 0) for (const c of g.clouds) fx.steam(c, dt);
      if (dt > 0) for (const f of g.fires) fx.burns(f, dt);
    },
  };
}
