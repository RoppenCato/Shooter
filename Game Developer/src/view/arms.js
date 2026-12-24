// Virgil, AD's five guns in the hands (assets/models/rifle, shotgun, sawnoff, longrifle, knife; 2026-12-24): each
// model with its own clips, and when each clip plays. They are painted as the six-shooter is (his steppaint.js) and
// take the place of Wade, GD's block guns one by one as their files come in.
//
// As with the six-shooter (src/view/sixgun.js): the rules say when a thing happens, each clip has the moment that
// goes with it (his data files, read in src/data/arms.js), and a clip is started, or played a little faster or
// slower, so that its moment lands on the rules' moment. Hank, SD's sounds are laid by the same numbers.

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { ARMS, breakMoments } from '../data/arms.js';
import { landsOn } from '../sim/weapons.js';
import { dress } from './sixgun.js';
import rifleFile from '../../assets/models/rifle/rifle.glb?url';
import shotgunFile from '../../assets/models/shotgun/shotgun.glb?url';
import sawnoffFile from '../../assets/models/sawnoff/sawnoff.glb?url';
import longrifleFile from '../../assets/models/longrifle/longrifle.glb?url';
import knifeFile from '../../assets/models/knife/knife.glb?url';
import thrownFile from '../../assets/models/knife/knife-thrown.glb?url';

const FILES = { rifle: rifleFile, shotgun: shotgunFile, sawnoff: sawnoffFile, longrifle: longrifleFile, knife: knifeFile };
const TICK = 1 / 60; // one step of the game (STEP in src/sim/game.js)
// The fire of a shot at the muzzle, against the six-shooter's 0.3 (Virgil, AD, 2026-12-24: one barrel of the coach
// gun 1.5 times it, the sawn-off 1.65, both barrels a third more again). The two rifles' are mine.
const FLASH = { rifle: 0.34, shotgun: 0.45, sawnoff: 0.5, longrifle: 0.5, knife: 0.1 };
const BOTH = 1.33;
const FADE = 0.1; // back into the hold
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** The clips of one gun and when they play. `root` is the model, `group` what holds it (turned as the gun is held). */
function makeHands(id, root, clips, group) {
  const A = ARMS[id];
  const mixer = new THREE.AnimationMixer(root);
  const acts = {};
  for (const c of clips) {
    const a = mixer.clipAction(c);
    a.clampWhenFinished = true;
    if (!A.clips[c.name]?.loops) a.setLoop(THREE.LoopOnce, 1);
    acts[c.name] = a;
  }
  const len = (name) => acts[name]?.getClip().duration ?? 0;
  const at = (clip, moment, or = 0) => A.moments[clip]?.[moment] ?? or;
  const turn = A.hold.turn;
  const aimTurn = A.hold.aim?.turn ?? turn;
  let now = null; // the clip that plays
  let back = Infinity; // seconds until the hold comes back
  let fresh = false; // a clip was started this frame: it is shown from where it was started
  let rounds = 0; // rounds put in since this reload began (the repeater)
  const laid = { round: false, end: false };

  /** The hold to breathe in. The two shotguns show their shots: a fired hammer stays down. */
  const hold = (g) => (A.holds && g ? (A.holds[clamp(g.weapons.mag[id], 0, 2)] ?? 'idle') : 'idle');
  const isHold = (name) => !!A.clips[name]?.loops;

  /**
   * Starts a clip. fade: seconds to run in from the clip before (0: at once); speed: 1 is its own; at: where in the
   * clip to start, in its own seconds; rest: how long its last pose is held before the hold comes back.
   */
  function play(name, { fade = 0, speed = 1, at: from = 0, rest = 0 } = {}) {
    const a = acts[name];
    if (!a) return;
    const prev = now && acts[now] !== a ? acts[now] : null;
    for (const o of Object.values(acts)) if (o !== a && o !== prev) o.stop();
    a.reset();
    a.setEffectiveTimeScale(speed);
    a.setEffectiveWeight(1);
    a.time = clamp(from, 0, a.getClip().duration);
    a.play();
    if (prev) {
      if (fade > 0) a.crossFadeFrom(prev, fade, false);
      else prev.stop();
    }
    now = name;
    back = isHold(name) ? Infinity : (a.getClip().duration - a.time) / speed + rest;
    fresh = true;
  }

  /** Seconds from now until a count of the rules with `t` left runs out (on the beat: until its small step). */
  const until = (g, t) => (landsOn(g.weapons, g.step, t, TICK) - g.step) * TICK;
  /** The repeater's rounds go in by two clips in turn, so no two in a row look the same. */
  const round = () => (rounds++ % 2 && acts.reloadRoundB ? 'reloadRoundB' : 'reloadRound');

  return {
    /** The gun comes up. */
    draw() {
      laid.round = false;
      laid.end = false;
      rounds = 0;
      play('draw');
    },
    stop() {
      mixer.stopAllAction();
      now = null;
      back = Infinity;
      laid.round = false;
      laid.end = false;
      rounds = 0;
    },
    /** What the rules said this step about this gun. */
    event(ev, g) {
      const w = g.weapons;
      if (ev.type === 'shot') {
        if (A.holds) {
          // The right barrel first, then the left; or both at once. A quick second barrel cuts into the first.
          const before = w.mag[id] + (ev.shells ?? 1);
          play(ev.shells === 2 ? 'alt' : before >= 2 ? 'fire' : 'fireB', { fade: now === 'fire' ? 0.03 : 0 });
        } else play('fire');
      } else if (ev.type === 'dry') play('dry');
      else if (ev.type === 'swing') {
        // The knife: a slash and a backhand in turn, or the throw. After a throw the next knife is drawn.
        play(ev.throw ? 'alt' : ev.back ? 'fireB' : 'fire', { fade: now === 'fire' || now === 'fireB' ? 0.04 : 0 });
      } else if (ev.type === 'reloadStart') {
        laid.round = false;
        laid.end = false;
        rounds = 0;
        if (ev.style === 'break') {
          // One clip for the whole reload, as long as the rules' reload.
          const m = breakMoments(id, ev.empties, w.reload?.t ?? len('reload'));
          play(m.clip, { fade: 0.05, speed: m.speed });
        } else {
          // Rolled over so the gate faces him; the hand is ready with a round as the rules' first count runs out.
          const ready = at('reloadStart', 'ready', len('reloadStart'));
          play('reloadStart', { fade: 0.05, speed: clamp(ready / Math.max(0.05, w.reload?.t ?? ready), 0.7, 1.4), rest: Infinity });
        }
      } else if (ev.type === 'reloadRound') {
        // Its clip was started a moment before, to seat the round now. If it was not (a long frame), from the seat.
        if (!laid.round) play(round(), { at: at('reloadRound', 'seat'), rest: Infinity });
        laid.round = false;
      } else if (ev.type === 'reloadEnd') {
        if (acts.reloadEnd && now !== 'reloadEnd') {
          // A shot broke the reload off, or a long frame: the hand comes home from where it is.
          play('reloadEnd', { at: ev.broken ? 0 : at('reloadEnd', 'home'), speed: ev.broken ? 1.6 : 1 });
        }
        laid.round = false;
        laid.end = false;
      }
    },
    /** One frame. `aim`: 0 at the hip to 1 at the eye (a rifle). Starts what is due a moment from now. */
    update(g, dt, aim = 0) {
      const w = g.weapons;
      // To the shoulder, to the eye: the gun is turned as his `hold.aim` says.
      group.rotation.set(turn[0] + (aimTurn[0] - turn[0]) * aim, turn[1] + (aimTurn[1] - turn[1]) * aim, turn[2] + (aimTurn[2] - turn[2]) * aim);
      const r = w.current === id && !w.swap ? w.reload : null;
      if (r && r.phase === 'round' && !laid.round) {
        // The round is counted when this count runs out: the clip starts so that it seats then.
        const seat = at('reloadRound', 'seat');
        const ahead = until(g, r.t);
        if (ahead <= seat) {
          play(round(), { at: seat - ahead, rest: Infinity });
          laid.round = true;
        }
      } else if (r && r.phase === 'end' && !laid.end && acts.reloadEnd) {
        // The reload is over as the hand is home.
        const home = at('reloadEnd', 'home', len('reloadEnd'));
        const ahead = until(g, r.t);
        if (ahead <= home) {
          play('reloadEnd', { at: home - ahead });
          laid.end = true;
        }
      }
      // A reload dropped without a word (the gun was put away): no pose is left hanging.
      if (!r && (now === 'reloadStart' || now === 'reloadRound' || now === 'reloadRoundB')) back = 0;
      if (!fresh) back -= dt;
      if (back <= 0 && !isHold(now)) {
        // After a throw the hand is empty and out of the picture: the next knife comes up, if there is one.
        if (id === 'knife' && now === 'alt') {
          if (w.mag.knife > 0) play('draw');
          else back = Infinity;
        } else play(hold(g), { fade: FADE });
      } else if (isHold(now) && now !== hold(g)) play(hold(g), { fade: FADE }); // a shell more or less than the hold shows
      mixer.update(fresh ? 0 : dt);
      fresh = false;
    },
  };
}

/**
 * Loads the five guns one after another and hands each over as it is in, in the shape the gun scene keeps its guns
 * in: done(id, { group, muzzle, rest, turn, aim, flash, both, barrel, reloadPos, reloadRot, hands }). A gun whose
 * file fails keeps its stand-in.
 */
export function loadArms(done) {
  const loader = new GLTFLoader();
  const ids = Object.keys(FILES);
  const next = (i) => {
    if (i >= ids.length) return;
    const id = ids[i];
    const A = ARMS[id];
    loader.load(
      FILES[id],
      (gltf) => {
        const model = gltf.scene;
        dress(model, A.paint ?? {}, A.light ?? {});
        // The model points at +z and the eye looks along -z.
        model.rotation.y = Math.PI;
        const group = new THREE.Group();
        group.rotation.set(A.hold.turn[0], A.hold.turn[1], A.hold.turn[2]);
        group.add(model);
        const part = (name) => model.getObjectByName(name);
        const muzzle = part('muzzle') ?? part('tip') ?? group;
        const barrels = [part('muzzle0'), part('muzzle1')];
        done(id, {
          group,
          muzzle,
          rest: A.hold.at,
          turn: [0, 0, 0],
          aim: A.hold.aim?.at,
          flash: FLASH[id] ?? 0.3,
          both: BOTH,
          /** Which muzzle a shot leaves by: the right barrel first, then the left, the middle for both. */
          barrel: barrels[0] && barrels[1] ? (ev, g) => (ev.shells === 2 ? muzzle : g.weapons.mag[id] + 1 >= 2 ? barrels[0] : barrels[1]) : null,
          reloadPos: [0, 0, 0],
          reloadRot: [0, 0, 0],
          hands: makeHands(id, model, gltf.animations, group),
        });
        next(i + 1);
      },
      undefined,
      (err) => {
        console.warn(`The ${id} did not load; the stand-in stays.`, err);
        next(i + 1);
      },
    );
  };
  next(0);
}

/**
 * The knife out of the hand (knife-thrown.glb: the blade along +z, its point at the origin), painted in the same
 * steps. done(model): a model to copy for each knife in the world.
 */
export function loadThrownKnife(done) {
  new GLTFLoader().load(
    thrownFile,
    (gltf) => {
      dress(gltf.scene, ARMS.knife.paint ?? {}, {});
      gltf.scene.traverse((o) => {
        if (!o.isMesh) return;
        o.frustumCulled = true;
        o.castShadow = true;
      });
      done(gltf.scene);
    },
    undefined,
    (err) => console.warn('The thrown knife did not load; the stand-in stays.', err),
  );
}
