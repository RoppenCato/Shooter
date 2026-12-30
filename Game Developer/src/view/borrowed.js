// The hands of the nine weapons of 2026-12-30, borrowed until Virgil, AD's own models are in: the heavy revolver's, the repeater's and
// the ice axe's (src/data/arms.js says which: `from`). The guns are his with another tint and a barrel or a tube of Wade, GD's added; what is
// swung is one of Wade, GD's shapes (src/view/arsenal.js) in the hand that held the axe. When a model of his own comes, it goes into FILES in
// src/view/arms.js and its line here goes away.

import * as THREE from 'three';
import { stepPaint } from '../../assets/models/six-shooter/steppaint.js';
import { ARMS, BORROWED } from '../data/arms.js';
import { WEAPONS } from '../data/weapons.js';
import { makeArsenal } from './arsenal.js';
import { makeActs, makeLayer } from './clips.js';
import { makeSpark } from './tricks.js';

/** The tint of his metal and wood on each gun. */
const TINT = {
  quick: { steel: '#f4efe2', walnut: '#fff2dc' },
  marshal: { steel: '#7f95c0', walnut: '#8f6a58' },
  nine: { steel: '#c49a78', walnut: '#a87850' },
  thirty: { steel: '#c9a877', walnut: '#c8a884' },
};

const Z = new THREE.Vector3(0, 0, 1);
const smooth = (v) => ((v = Math.max(0, Math.min(1, v))), v * v * (3 - 2 * v));

const metal = (A) => (color, isMetal) =>
  stepPaint({ name: isMetal ? 'steel' : 'walnut', color, steps: A.paint[isMetal ? 'steel' : 'walnut'].steps, shine: A.paint[isMetal ? 'steel' : 'walnut'].shine });

/** Clips cut to the times this weapon needs; and a reload of one piece made of the three (the quick revolver). */
export function recut(id, clips) {
  const A = ARMS[id];
  const base = ARMS[BORROWED[id]];
  const out = clips.map((c) => {
    const k = (A.clips[c.name]?.seconds ?? 1) / (base.clips[c.name]?.seconds ?? 1);
    if (Math.abs(k - 1) < 1e-6) return c;
    const n = c.clone();
    for (const t of n.tracks) t.times = t.times.map((v) => v * k);
    return n.resetDuration();
  });
  if (A.joined) {
    const tracks = new Map();
    let at = 0;
    for (const name of A.joined) {
      const c = clips.find((o) => o.name === name);
      for (const t of c.tracks) {
        const j = tracks.get(t.name) ?? { times: [], values: [], type: t.constructor };
        // The first key of the next piece falls on the last of the one before: a hair later.
        for (const v of t.times) j.times.push(at + v + (at && v === 0 ? 0.001 : 0));
        for (const v of t.values) j.values.push(v);
        tracks.set(t.name, j);
      }
      at += c.duration;
    }
    out.push(new THREE.AnimationClip('reload', at, [...tracks].map(([name, j]) => new j.type(name, j.times, j.values))));
  }
  return out;
}

/** What is changed on the model itself. Returns where the fire leaves, if that is somewhere else now. */
export function refit(id, model) {
  const A = ARMS[id];
  const mat = metal(A);
  if (TINT[id]) {
    const done = new Set();
    model.traverse((o) => {
      const t = o.isMesh && TINT[id][o.material.name];
      if (!t || done.has(o.material)) return;
      done.add(o.material);
      o.material.color.multiply(new THREE.Color(t));
    });
    const mouth = model.getObjectByName('muzzle');
    const tube = (r, l, x, y, z, m) => {
      const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, 14).rotateX(Math.PI / 2), m);
      o.position.set(x, y, z);
      o.frustumCulled = false;
      mouth.add(o);
    };
    const dark = mat('#5a6070', true);
    const brass = mat('#d0a04a', true);
    if (id === 'marshal') {
      tube(0.0105, 0.13, 0, 0, 0.055, dark);
      tube(0.0125, 0.012, 0, 0, 0.114, brass);
      const end = new THREE.Object3D();
      end.position.z = 0.122;
      mouth.add(end);
      return end;
    }
    if (id === 'nine') {
      tube(0.0135, 0.13, 0, -0.03, -0.055, dark);
      tube(0.0155, 0.012, 0, -0.03, 0.006, brass);
    }
    if (id === 'thirty') {
      tube(0.0125, 0.5, 0, -0.025, -0.27, brass);
      for (const z of [-0.03, -0.25, -0.47]) tube(0.0145, 0.014, 0, -0.025, z, dark);
    }
    return null;
  }
  // What is swung: the axe goes out of the hand and Wade, GD's shape goes in, along the haft.
  model.traverse((o) => {
    if (o.isMesh && (o.material.name === 'walnut' || o.material.name === 'steel')) o.visible = false;
  });
  const shape = makeArsenal({ mat, his: {}, paint: null }).make(id);
  shape.traverse((o) => (o.frustumCulled = false));
  const G = GRIP[id];
  const inner = new THREE.Group();
  inner.rotation.set(Math.PI / 2, 0, 0); // what stands along +y lies along the haft
  shape.position.y = G.slide;
  shape.rotation.y = G.roll ?? 0;
  shape.scale.setScalar(G.scale ?? 1);
  inner.add(shape);
  const haft = model.getObjectByName('strap').parent;
  haft.add(inner);
  inner.name = 'held';
  return null;
}

/** How each is held: how far it is slid through the fist, how it is turned about itself. */
const GRIP = {
  broom: { slide: -0.36, roll: 0, scale: 0.86 },
  hayfork: { slide: -0.16, roll: 0, scale: 0.94 },
  hook: { slide: -0.035, roll: 2.2, scale: 0.92 },
  anchor: { slide: -0.1, roll: 0.35, scale: 0.62 },
  rocket: { slide: -0.13, roll: 0.4, scale: 0.88 },
};

/** The hands for what is swung, and for the rocket. `group`: what holds the model; its hold is A.hold. */
export function makeClub(id, root, clips, group) {
  const A = ARMS[id];
  const W = WEAPONS[id];
  const loops = (name) => !!A.clips[name]?.loops;
  const { mixer, acts } = makeActs(root, clips, loops);
  const L = makeLayer(acts, loops);
  const held = root.getObjectByName('held');
  const hold = new THREE.Quaternion().setFromEuler(new THREE.Euler(...A.hold.turn));
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  let blow = null; // { t, at, end, alt, back }: the blow in the air
  let gone = 0; // the rocket: seconds until the next one comes up
  let t = 0;
  const spark = id === 'rocket' ? makeSpark() : null;
  if (spark) {
    root.add(spark);
  }

  /** Where the whole hand goes in a blow: [x, y, z, pitch, yaw, roll], from how far it is drawn back (w) and through (s). */
  const PATH = {
    // From side to side before him, the broom low.
    broom: (w, s, b) => {
      if (b.alt) return [0.08 * w - 0.2 * s, -0.09 * s, -0.16 * s, -0.75 * s - 0.1 * w, 0, -0.5 * w + 0.8 * s];
      return b.back ? [-0.2 * w + 0.08 * s, 0, -0.14 * s, -0.4 * s - 0.15 * w, 0, 0.75 * w - 0.6 * s] : [0.08 * w - 0.22 * s, 0, -0.14 * s, -0.4 * s, 0, -0.5 * w + 0.78 * s];
    },
    hayfork: (w, s, b) => [0.02 * w - 0.05 * s, 0.03 * s, 0.12 * w - (b.alt ? 0.5 : 0.42) * s, 0.05 * w, 0.03 * s, 0],
    anchor: (w, s, b) => (b.alt ? [-0.1 * w - 0.12 * s, 0.13 * w - 0.03 * s, 0.05 * w - 0.2 * s, 0.4 * w - 1.05 * s, 0, 0.15 * w + 0.1 * s] : [0.1 * w - 0.24 * s, 0.04 * w, -0.16 * s, 0.1 * w - 0.45 * s, 0, -0.75 * w + 0.75 * s]),
  };

  return {
    draw() {
      L.play('draw');
      blow = null;
      gone = 0;
    },
    stop() {
      mixer.stopAllAction();
      L.stop();
      blow = null;
      gone = 0;
      if (spark) spark.visible = false;
    },
    event(ev) {
      if (ev.type === 'swing') {
        const S = ev.blow ? W.alt : W.primary;
        blow = { t: 0, at: S.at, end: S.interval, alt: !!ev.blow, back: !!ev.back };
        // The hook goes by the axe's own clips; the rest of them by the path of the whole hand.
        if (id === 'hook') L.play(ev.blow ? 'alt' : ev.back ? 'fireB' : 'fire', { fade: 0.03, speed: 0.2 / S.at });
      } else if (ev.type === 'thrown') {
        blow = { t: 0, at: 0.02, end: 0.4, alt: false, back: false };
        gone = 0.42;
      } else if (ev.type === 'stickLaid') {
        blow = { t: 0, at: 0.12, end: 0.4, alt: true, back: false };
        gone = 0.42;
      }
    },
    update(g, dt) {
      t += dt;
      L.count(dt);
      if (L.back <= 0 && !loops(L.now)) L.play('idle', { fade: 0.1 });
      let P = null;
      if (blow) {
        blow.t += dt;
        const { t: b, at, end } = blow;
        const w = b < at * 0.55 ? smooth(b / (at * 0.55)) : 1 - smooth((b - at * 0.55) / (at * 0.45));
        const s = b < at * 0.55 ? 0 : b < at + 0.03 ? smooth((b - at * 0.55) / (at * 0.45 + 0.03)) : 1 - smooth((b - at - 0.09) / Math.max(0.12, end - at - 0.14));
        if (PATH[id]) P = PATH[id](w, s, blow);
        else if (id === 'rocket') P = blow.alt ? [-0.05 * s, -0.32 * s, -0.12 * s, -0.6 * s, 0, 0] : [0, 0.02 * s, 0.09 * s, 0.25 * s, 0, 0];
        if (b > end) blow = null;
      }
      const w = g.weapons;
      if (id === 'rocket') {
        const lit = w.lit !== null && w.current === 'rocket';
        if (gone > 0 && (gone -= dt) <= 0 && w.mag.rocket > 0) L.play('draw');
        held.visible = gone <= 0 ? w.mag.rocket > 0 : !!blow && blow.alt && blow.t < 0.12;
        // The last one is gone: the hand goes down.
        if (gone <= 0 && w.mag.rocket <= 0 && !blow) P = [0, -0.4, 0, -0.4, 0, 0];
        if (lit) {
          const k = smooth(w.lit / 0.2);
          P = [-0.07 * k, 0.07 * k, 0.02 * k, -0.5 * k, 0.05 * k, 0.3 * k];
        }
        spark.visible = lit;
        if (lit) {
          root.updateWorldMatrix(true, true);
          root.worldToLocal(held.localToWorld(spark.position.set(-0.005, 0.1, 0.02)));
          spark.quaternion.copy(root.getWorldQuaternion(q).invert());
          const n = Math.floor(t * 24);
          spark.children.forEach((m, i) => {
            m.rotation.z = n * 2.4 + i;
            m.scale.setScalar(1.1 + 0.8 * Math.abs(Math.sin(n * 12.9 + i * 4.1)));
          });
        }
      }
      P ??= [0, 0, 0, 0, 0, 0];
      group.position.set(P[0], P[1], P[2]);
      group.quaternion.setFromEuler(e.set(P[3], P[4], 0)).multiply(q.setFromAxisAngle(Z, P[5])).multiply(hold);
      mixer.update(L.fresh ? 0 : dt);
      L.fresh = false;
    },
  };
}
