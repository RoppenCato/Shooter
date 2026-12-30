// Three of Virgil, AD's weapons of 2026-12-27 whose hands do more than fire and load: two six-shooters (each hand its own
// clips, so both may go at once), dynamite (lit at a cigar, burning, thrown or laid down), lamp oil (the same, of 2026-12-28) and the lasso. As with his
// other guns (src/view/arms.js) the rules say when a thing happens and each clip has the moment that goes with it.

import * as THREE from 'three';
import { ARMS } from '../data/arms.js';
import { WEAPONS } from '../data/weapons.js';
import { makeActs, makeLayer } from './clips.js';
import { makeRagFire } from '../../assets/models/oil/ragfire.js';

const FADE = 0.1; // back into the hold
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** Two six-shooters. A clip that ends in R or L moves that hand alone; the draw and the reload move both. */
export function makePair(root, clips) {
  const A = ARMS.pair;
  const loops = (name) => !!A.clips[name]?.loops;
  const { mixer, acts } = makeActs(root, clips, loops);
  const only = (names) => Object.fromEntries(names.filter((n) => acts[n]).map((n) => [n, acts[n]]));
  const one = { R: makeLayer(only(['idleR', 'fireR', 'dryR']), loops), L: makeLayer(only(['idleL', 'fireL', 'dryL']), loops) };
  const both = makeLayer(only(['draw', 'reload']), loops);
  const layers = [one.R, one.L, both];

  /** One hand's clip. If both were busy with one move, that move is over and the other hand goes to its hold. */
  function hand(H, name, fade) {
    const broke = both.now !== null;
    if (broke) {
      const f = Math.max(fade, 0.03);
      both.out(f);
      for (const o of ['R', 'L']) one[o].play(o === H ? name + o : 'idle' + o, { fade: f, rise: true });
    } else one[H].play(name + H, { fade });
  }
  function together(name, opts) {
    one.R.out(opts.fade);
    one.L.out(opts.fade);
    both.play(name, { ...opts, rise: true });
  }

  return {
    draw() {
      together('draw', { fade: 0 });
    },
    stop() {
      mixer.stopAllAction();
      for (const l of layers) l.stop();
    },
    event(ev, g) {
      if (ev.type === 'shot') hand(ev.alt ? 'L' : 'R', 'fire', 0);
      else if (ev.type === 'dry') hand(ev.alt ? 'L' : 'R', 'dry', 0);
      else if (ev.type === 'reloadStart') together('reload', { fade: 0.06, speed: A.clips.reload.seconds / (g.weapons.reload?.t ?? A.clips.reload.seconds) });
    },
    update(g, dt) {
      const w = g.weapons;
      const r = w.current === 'pair' && !w.swap ? w.reload : null;
      // A reload dropped without a word (the guns were put away): no pose is left hanging.
      if (!r && both.now === 'reload' && both.back > 0.3) both.back = 0;
      const fresh = layers.some((l) => l.fresh);
      for (const l of layers) l.count(dt);
      if (both.now && both.back <= 0) {
        both.out(FADE);
        for (const H of ['R', 'L']) one[H].play('idle' + H, { fade: FADE, rise: true });
      }
      for (const H of ['R', 'L']) if (one[H].now && one[H].back <= 0) one[H].play('idle' + H, { fade: FADE });
      mixer.update(fresh ? 0 : dt);
      for (const l of layers) l.fresh = false;
    },
  };
}

/** The fire on the fuse, as in Virgil, AD's film: three stars one in the other, another shape 24 times a second. */
export function makeSpark() {
  const g = new THREE.Group();
  for (const [colour, r] of [['#ff9a1f', 0.026], ['#ffd23c', 0.018], ['#fff6da', 0.0095]]) {
    const s = new THREE.Shape();
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const k = i % 2 ? 0.42 : 1;
      s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r * k, Math.sin(a) * r * k);
    }
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color: colour, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }));
    m.renderOrder = g.children.length + 1;
    m.position.z = 0.002 * g.children.length;
    g.add(m);
  }
  g.visible = false;
  return g;
}

/** Dynamite: the stick in his right hand, a cigar in his left. */
export function makeDynamite(root, clips, id = 'dynamite') {
  const A = ARMS[id];
  const P = WEAPONS[id].primary;
  const burns = P.fuse ?? P.at; // seconds from the cigar until it goes off, or goes
  const loops = (name) => !!A.clips[name]?.loops;
  const { mixer, acts } = makeActs(root, clips, loops);
  const L = makeLayer(acts, loops);
  const mark = root.getObjectByName('spark');
  const spark = makeSpark();
  root.add(spark); // it turns to the eye, so it does not hang on the mark itself
  const q = new THREE.Quaternion();
  let t = 0;
  const hold = (g) => (g.weapons.mag[id] > 0 ? 'idle' : 'empty');

  return {
    draw() {
      L.play('draw');
    },
    stop() {
      mixer.stopAllAction();
      L.stop();
      spark.visible = false;
    },
    event(ev) {
      if (ev.type === 'lit') L.play('light', { fade: 0.03 });
      else if (ev.type === 'thrown') L.play('throw', { fade: 0.03 });
      else if (ev.type === 'stickLaid') L.play('lay', { fade: 0.04 });
    },
    update(g, dt) {
      const w = g.weapons;
      L.count(dt);
      const lit = w.lit !== null && w.current === id;
      if (L.back <= 0) {
        // Lit, it burns until the fuse is gone, as long as the rules' own; a stick gone from the hand, the next comes up.
        // (The rocket is not held burning: it is pointed at somebody, and goes.)
        if (L.now === 'light' && lit) {
          if (A.clips.burn) L.play('burn', { speed: A.clips.burn.seconds / Math.max(0.1, P.fuse - w.lit), rest: Infinity });
        } else if (L.now === 'throw' || L.now === 'lay') L.play(w.mag[id] > 0 ? 'draw' : 'empty');
        else if (!loops(L.now)) L.play(hold(g), { fade: FADE });
      }
      // It went off in his hand.
      if (!lit && (L.now === 'burn' || L.now === 'light')) L.play(w.mag[id] > 0 ? 'draw' : 'empty');
      else if (loops(L.now) && L.now !== hold(g)) L.play(L.now === 'empty' ? 'draw' : 'empty', { fade: FADE });
      mixer.update(L.fresh ? 0 : dt);
      L.fresh = false;
      t += dt;
      spark.visible = lit && w.lit >= A.moments.light.lit;
      if (!spark.visible) return;
      root.updateWorldMatrix(true, true);
      root.worldToLocal(mark.getWorldPosition(spark.position));
      spark.quaternion.copy(root.getWorldQuaternion(q).invert()); // the gun's own camera looks along -z: flat to it
      const n = Math.floor(t * 24);
      spark.children.forEach((m, i) => {
        m.rotation.z = n * 2.4 + i;
        m.scale.setScalar((0.75 + 0.5 * Math.abs(Math.sin(n * 12.9 + i * 4.1))) * (1 + 0.5 * clamp(w.lit / burns, 0, 1)));
      });
    },
  };
}

const LEAN = 19 * (Math.PI / 180); // how far the oil may lie off the square before it would reach the shoulder of the bottle

/**
 * Lamp oil: the bottle in his right hand, the dynamite's cigar in his left. The rag burns as long as he holds it, in Virgil, AD's own
 * painted flame, which stands up in the world and streams out behind when he runs, turns or throws. The oil lies level however he
 * looks and swings when he moves: the ring where it ends is a part of its own (`level`).
 */
export function makeOil(root, clips) {
  const A = ARMS.oil;
  const loops = (name) => !!A.clips[name]?.loops;
  const { mixer, acts } = makeActs(root, clips, loops);
  const L = makeLayer(acts, loops);
  const mark = root.getObjectByName('spark');
  const level = root.getObjectByName('level');
  const bottle = root.getObjectByName('bottle');
  const fire = makeRagFire(5);
  fire.mesh.matrixWorldAutoUpdate = false; // it is told where in the gun's own scene, not in the bottle's space
  root.add(fire.mesh);
  let glass = null; // the oil glows in the light of its own flame
  root.traverse((o) => {
    if (o.isMesh && o.material.name === 'glass') glass = o.material;
  });
  if (glass) {
    glass.emissive.set(0);
    glass.emissiveMap = glass.map;
  }
  const up = new THREE.Vector3();
  const at = new THREE.Vector3();
  const after = new THREE.Vector3(); // it follows the rag a little late: the flame leans that way
  const wind = new THREE.Vector3();
  const pull = new THREE.Vector3();
  const v = new THREE.Vector3();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const lie = { a: 0, b: 0, va: 0, vb: 0 }; // how the oil lies, about x and about z, and how fast that changes
  const drops = [];
  const last = { yaw: null, x: 0, z: 0, turn: 0 };
  let t = 0;
  let glow = 0;
  let away = 0; // seconds since he began to throw: the rag burns on until it is out of the hand
  let next = 0.3;
  const hold = (g) => (g.weapons.mag.oil > 0 ? 'idle' : 'empty');

  /** The oil in the bottle: a weight on a spring that wants to lie level, pushed by how he moves and turns. */
  function swing(dt) {
    up.applyQuaternion(bottle.getWorldQuaternion(q).invert());
    const y = Math.max(0.25, up.y);
    const a = Math.atan2(up.z, y);
    const b = -Math.atan2(up.x, y);
    for (let left = Math.min(dt, 0.1); left > 0; left -= 1 / 120) {
      const h = Math.min(left, 1 / 120);
      lie.va += ((a - lie.a) * 330 - lie.va * 5.5) * h;
      lie.vb += ((b - lie.b) * 330 - lie.vb * 5.5) * h;
      lie.a = clamp(lie.a + lie.va * h, -LEAN, LEAN);
      lie.b = clamp(lie.b + lie.vb * h, -LEAN, LEAN);
    }
    level.quaternion.setFromEuler(e.set(lie.a, 0, lie.b));
    level.scale.set(1 / Math.cos(lie.b), 1, 1 / Math.cos(lie.a));
  }

  return {
    draw() {
      L.play('draw');
      lie.va = 3;
      lie.vb = -4;
    },
    stop() {
      mixer.stopAllAction();
      L.stop();
      fire.set([]);
      drops.length = 0;
      glow = 0;
      if (glass) glass.emissive.set(0);
    },
    event(ev) {
      if (ev.type === 'lit') L.play('light', { fade: 0.03 });
      else if (ev.type === 'thrown') {
        L.play('throw', { fade: 0.03 });
        away = 0;
      }
      else if (ev.type === 'stickLaid') L.play('lay', { fade: 0.04 });
    },
    update(g, dt) {
      const w = g.weapons;
      const p = g.player;
      L.count(dt);
      const lit = w.lit !== null && w.current === 'oil';
      if (L.back <= 0) {
        // Lit, it burns as long as he holds it; the bottle gone from the hand, the next comes up.
        if (L.now === 'light' && lit) L.play('burn', { fade: 0.05 });
        else if (L.now === 'throw' || L.now === 'lay') L.play(w.mag.oil > 0 ? 'draw' : 'empty');
        else if (!loops(L.now)) L.play(hold(g), { fade: FADE });
      }
      if (!lit && (L.now === 'burn' || L.now === 'light')) L.play(w.mag.oil > 0 ? 'draw' : 'empty');
      else if (loops(L.now) && L.now !== 'burn' && L.now !== hold(g)) L.play(L.now === 'empty' ? 'draw' : 'empty', { fade: FADE });
      mixer.update(L.fresh ? 0 : dt);
      L.fresh = false;
      if (dt <= 0) return;
      t += dt;
      away += dt;
      root.updateWorldMatrix(true, true);

      // How he moves, as the gun's own camera sees it (it looks along -z): the air goes the other way.
      const [s, c] = [Math.sin(p.yaw), Math.cos(p.yaw)];
      const x = p.vx * c - p.vz * s;
      const z = p.vx * s + p.vz * c;
      let turn = last.yaw === null ? 0 : p.yaw - last.yaw;
      turn = clamp(Math.atan2(Math.sin(turn), Math.cos(turn)) / dt, -9, 9);
      const push = (now, was) => clamp((now - was) / dt, -14, 14) * Math.min(1, dt * 30);
      pull.set(push(x, last.x) - push(turn, last.turn) * 0.4, 0, push(z, last.z));
      Object.assign(last, { yaw: p.yaw, x, z, turn });
      up.set(0, Math.cos(p.pitch), -Math.sin(p.pitch)).addScaledVector(pull, 0.09).normalize();
      swing(dt);

      const k = L.now === 'throw' && away < A.moments.throw.gone + 0.02 ? 1 : lit ? clamp((w.lit - A.moments.light.lit) / 0.2, 0, 1) : 0;
      glow += (k - glow) * Math.min(1, dt * (k > glow ? 14 : 5));
      if (glass) glass.emissive.set('#ff8a24').multiplyScalar(glow * (0.13 + 0.03 * Math.sin(t * 31) * Math.sin(t * 13)));
      mark.getWorldPosition(at);
      if (k <= 0) after.copy(at);
      else after.lerp(at, 1 - Math.exp(-dt * 11));
      wind.lerp(v.set(-x * 0.011 + turn * 0.012, 0, -z * 0.011), Math.min(1, dt * 9));
      // Burning drops fall from the rag.
      next -= dt;
      if (k >= 1 && next <= 0) {
        next = 0.35 + 0.5 * Math.abs(Math.sin(t * 91.7));
        drops.push({ at: at.clone().add(v.set(0.006 * Math.sin(t * 57), -0.008, 0.006)), vy: 0, t: 0 });
      }
      for (const d of drops) {
        d.t += dt;
        d.vy -= 2.6 * dt;
        d.at.addScaledVector(up, d.vy * dt).addScaledVector(wind, dt * 6);
      }
      while (drops.length && drops[0].t > 0.5) drops.shift();
      up.set(0, Math.cos(p.pitch), -Math.sin(p.pitch));
      const list = drops.map((d, i) => ({ at: d.at, up, tall: 0.03 * (1 - d.t), wide: 0.013 * (1 - d.t), k: 1, seed: 0.2 + i * 0.3 }));
      if (k > 0) list.push({ at, up, tall: A.fire.tall, wide: A.fire.wide, bend: v.subVectors(after, at).multiplyScalar(2.4).clampLength(0, 0.16).add(wind), k, seed: 0.11 });
      fire.set(list);
      fire.update(t);
    },
  };
}

/** The lasso: the loop in his right hand, the coil in his left. The rope in the air is src/view/rope.js. */
export function makeLasso(root, clips) {
  const A = ARMS.lasso;
  const loops = (name) => !!A.clips[name]?.loops;
  const { mixer, acts } = makeActs(root, clips, loops);
  const L = makeLayer(acts, loops);

  return {
    draw() {
      L.play('draw');
    },
    stop() {
      mixer.stopAllAction();
      L.stop();
    },
    event(ev) {
      if (ev.type !== 'swing') return;
      // The loop leaves the hand as the rules let it go: sooner when he means to climb.
      const at = (ev.climb ? WEAPONS.lasso.alt : WEAPONS.lasso.primary).at;
      L.play('throw', { fade: 0.04, speed: A.moments.throw.gone / at, rest: Infinity });
    },
    update(g, dt) {
      const r = g.weapons.current === 'lasso' ? g.rope : null;
      const mode = r?.mode;
      L.count(dt);
      if (mode === 'man' || mode === 'thing' || mode === 'load' || mode === 'post') {
        if (L.now !== 'pull') L.play('pull', { fade: 0.06 });
      } else if ((L.now === 'throw' || L.now === 'pull') && (!r || (mode === 'home' && r.t >= ROPE_HOME - A.moments.home.caught))) L.play('home', { fade: 0.05 });
      else if (L.back <= 0 && !loops(L.now)) L.play('idle', { fade: FADE });
      mixer.update(L.fresh ? 0 : dt);
      L.fresh = false;
    },
  };
}

/** How often the axe or the spike has bitten into the ice, and was it the axe, in his right: his frozen falls look at it (snow.js). */
export const BITES = { n: 0, right: true };

/**
 * The ice axe: two chops turn about, the hook, and up the ice hand over hand, the axe in his right and a spike in his left.
 * Hand by hand goes by how far he has climbed, not by the clock: he stops, and he hangs where he is.
 */
export function makeAxe(root, clips) {
  const A = ARMS.axe;
  const loops = (name) => !!A.clips[name]?.loops;
  const { mixer, acts } = makeActs(root, clips, loops);
  const L = makeLayer(acts, loops);
  let chops = 0;
  let since = 9; // seconds since the last chop
  let high = null; // which hand is high in the ice: the axe's (R) or the spike's (L); null: he does not climb
  let y = 0;
  let due = Infinity; // seconds until the point is in

  return {
    draw() {
      L.play('draw');
      high = null;
      due = Infinity;
    },
    stop() {
      mixer.stopAllAction();
      L.stop();
      high = null;
    },
    event(ev) {
      if (ev.type !== 'swing') return;
      if (ev.blow) L.play('alt', { fade: 0.03, speed: A.moments.alt.hook / WEAPONS.axe.alt.at });
      else {
        // After a pause it begins with the right shoulder again.
        if (since > 1.1) chops = 0;
        L.play(chops++ % 2 ? 'fireB' : 'fire', { fade: 0.04, speed: A.moments.fire.chop / WEAPONS.axe.primary.at });
        since = 0;
      }
    },
    update(g, dt) {
      const p = g.player;
      const holds = g.weapons.current === 'axe' && p.bite;
      since += dt;
      L.count(dt);
      if (holds) {
        if (!high) {
          L.play('bite', { fade: 0.03 });
          high = 'R';
          y = p.y;
          due = A.moments.bite.bite;
        } else if (L.back <= 0 || loops(L.now)) {
          // Moved on since the last hold: the lower hand reaches up. On the way down the same move goes backwards.
          const up = p.y - y;
          y = p.y;
          const next = high === 'R' ? 'L' : 'R';
          if (up > 0.002) {
            L.play('step' + next, { fade: 0.03 });
            due = A.moments.stepL.bite;
          } else if (up < -0.002) L.play('step' + high, { fade: 0.03, at: A.clips.stepR.seconds, speed: -1, rest: A.clips.stepR.seconds });
          else if (!loops(L.now)) L.play(high === 'R' ? 'hangA' : 'hangB', { fade: 0.08 });
          if (Math.abs(up) > 0.002) high = next;
        }
        due -= dt;
        if (due <= 0) {
          due = Infinity;
          BITES.n++;
          BITES.right = high === 'R';
        }
      } else if (high) {
        L.play('off', { fade: 0.06 });
        high = null;
        due = Infinity;
      } else if (L.back <= 0 && !loops(L.now)) L.play('idle', { fade: FADE });
      mixer.update(L.fresh ? 0 : dt);
      L.fresh = false;
    },
  };
}

/** Seconds the rope takes home: then the loop is in his hand again (the clip `home`, its moment `caught`). */
export const ROPE_HOME = 0.22;
