// Virgil, AD's weapons in the hands (assets/models/rifle, shotgun, sawnoff, longrifle, knife of 2026-12-24; heavy, pair,
// derringer, dynamite, lasso, axe of 2026-12-27; oil of 2026-12-28): each model with its own clips, and when each clip plays. They are painted
// as the six-shooter is (his steppaint.js). A file is fetched when its weapon is on the belt or lies in the level; until
// it is in, Wade, GD's block gun holds its place. The pair, the dynamite, the oil, the lasso and the axe have hands of their own (tricks.js).
//
// As with the six-shooter (src/view/sixgun.js): the rules say when a thing happens, each clip has the moment that
// goes with it (his data files, read in src/data/arms.js), and a clip is started, or played a little faster or
// slower, so that its moment lands on the rules' moment. Hank, SD's sounds are laid by the same numbers.

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { ARMS, breakMoments } from '../data/arms.js';
import { landsOn } from '../sim/weapons.js';
import { WEAPONS } from '../data/weapons.js';
import { makeActs, makeLayer, takeOut } from './clips.js';
import { dress } from './sixgun.js';
import { makeAxe, makeDynamite, makeLasso, makeOil, makePair, ROPE_HOME } from './tricks.js';
import rifleFile from '../../assets/models/rifle/rifle.glb?url';
import shotgunFile from '../../assets/models/shotgun/shotgun.glb?url';
import sawnoffFile from '../../assets/models/sawnoff/sawnoff.glb?url';
import longrifleFile from '../../assets/models/longrifle/longrifle.glb?url';
import knifeFile from '../../assets/models/knife/knife.glb?url';
import heavyFile from '../../assets/models/heavy/heavy.glb?url';
import pairFile from '../../assets/models/pair/pair.glb?url';
import derringerFile from '../../assets/models/derringer/derringer.glb?url';
import dynamiteFile from '../../assets/models/dynamite/dynamite.glb?url';
import lassoFile from '../../assets/models/lasso/lasso.glb?url';
import axeFile from '../../assets/models/axe/axe.glb?url';
import oilFile from '../../assets/models/oil/oil.glb?url';
import harpoonFile from '../../assets/models/harpoon/harpoon.glb?url';
import quickFile from '../../assets/models/quick/quick.glb?url';
import marshalFile from '../../assets/models/marshal/marshal.glb?url';
import nineFile from '../../assets/models/nine/nine.glb?url';
import thirtyFile from '../../assets/models/thirty/thirty.glb?url';
import broomFile from '../../assets/models/broom/broom.glb?url';
import hayforkFile from '../../assets/models/hayfork/hayfork.glb?url';
import hookFile from '../../assets/models/hook/hook.glb?url';
import anchorFile from '../../assets/models/anchor/anchor.glb?url';
import rocketFile from '../../assets/models/rocket/rocket.glb?url';
import thrownFile from '../../assets/models/knife/knife-thrown.glb?url';

const FILES = {
  rifle: rifleFile, shotgun: shotgunFile, sawnoff: sawnoffFile, longrifle: longrifleFile, knife: knifeFile,
  heavy: heavyFile, pair: pairFile, derringer: derringerFile, dynamite: dynamiteFile, lasso: lassoFile, axe: axeFile, oil: oilFile,
  harpoon: harpoonFile, quick: quickFile, marshal: marshalFile, nine: nineFile, thirty: thirtyFile,
  broom: broomFile, hayfork: hayforkFile, hook: hookFile, anchor: anchorFile, rocket: rocketFile,
};
const HANDS = { pair: makePair, dynamite: makeDynamite, lasso: makeLasso, axe: makeAxe, oil: makeOil, rocket: (root, clips) => makeDynamite(root, clips, 'rocket') };
const LOOSE = { dynamite: ['stick', 'burning', 'spark'], oil: ['bottle', 'char', 'spark'], rocket: ['stick', 'burning', 'spark'] }; // what leaves the hand and lies in the world: the part, and what of it stays behind
const TICK = 1 / 60; // one step of the game (STEP in src/sim/game.js)
const FADE = 0.1; // back into the hold
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** The clips of one gun and when they play. `root` is the model, `group` what holds it (turned as the gun is held). */
function makeHands(id, root, clips, group) {
  const A = ARMS[id];
  const isHold = (name) => !!A.clips[name]?.loops;
  const { mixer, acts } = makeActs(root, clips, isHold);
  const L = makeLayer(acts, isHold);
  const play = L.play;
  const len = (name) => acts[name]?.getClip().duration ?? 0;
  const at = (clip, moment, or = 0) => A.moments[clip]?.[moment] ?? or;
  const turn = A.hold.turn;
  const aimTurn = A.hold.aim?.turn ?? turn;
  let rounds = 0; // rounds put in since this reload began (the repeater, the heavy revolver)
  let behind = 0; // how far the lady's pistol was behind his back a frame ago (w.hide)
  let hide = 0; // how many of the empties do not fall in this reload (the heavy revolver)
  let whole = null; // the reload done in one clip that plays now (breakMoments)
  const laid = { round: false, end: false };
  const drum = id === 'harpoon' ? makeDrum(root) : null; // the harpoon gun's line, and what it does to the hands
  const cases = acts.reloadLast ? [0, 1, 2, 3, 4].map((i) => root.getObjectByName('case' + i)).filter(Boolean) : [];

  /** The hold to breathe in. The two shotguns and the lady's pistol show their shots: a fired hammer stays down. */
  const hold = (g) => {
    if (acts.hidden && g.weapons.hide > 0 && (L.now === 'hide' || L.now === 'hidden')) return 'hidden';
    return A.holds ? (A.holds[clamp(g.weapons.mag[id], 0, 2)] ?? 'idle') : 'idle';
  };

  /** Seconds from now until a count of the rules with `t` left runs out (on the beat: until its small step). */
  const until = (g, t) => (landsOn(g.weapons, g.step, t, TICK) - g.step) * TICK;
  /** The rounds go in by two clips in turn, so no two in a row look the same; the heavy revolver has one for the last. */
  const round = (last) => (rounds++, last && acts.reloadLast ? 'reloadLast' : rounds % 2 === 0 && acts.reloadRoundB ? 'reloadRoundB' : 'reloadRound');

  /** The harpoon gun after a shot with the line on it: drawn along for as long as the iron holds, then home as the line is in. */
  const onLine = (rope) => {
    const out = rope?.mode === 'out' || rope?.mode === 'post';
    if (L.now === 'pull') {
      if (!out && !(rope && rope.t < ROPE_HOME - A.moments.home.caught)) play('home', { fade: 0.05 });
      return true;
    }
    if (L.now !== 'alt' || L.back > 0) return false;
    play(out ? 'pull' : 'home', { fade: 0.06 });
    return true;
  };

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
      L.stop();
      laid.round = false;
      laid.end = false;
      rounds = 0;
      behind = 0;
      hide = 0;
    },
    /** What the rules said this step about this gun. */
    event(ev, g) {
      const w = g.weapons;
      if (ev.type === 'shot') {
        if (A.holds) {
          // The right barrel first, then the left; or both at once. A quick second barrel cuts into the first.
          const before = w.mag[id] + (ev.shells ?? 1);
          play(ev.shells === 2 ? 'alt' : before >= 2 || !acts.fireB ? 'fire' : 'fireB', { fade: L.now === 'fire' ? 0.03 : 0 });
        } else play(ev.alt && acts.alt ? 'alt' : 'fire'); // (the nine-shooter's lower barrel)
      } else if (ev.type === 'dry') play('dry');
      else if (ev.type === 'swing') {
        // The knife: a slash and a backhand in turn, or the throw. After a throw the next knife is drawn.
        // The heavy revolver: the blow with its barrel. The harpoon gun: the shot with the line on it.
        play(ev.throw || ev.blow ? 'alt' : ev.back ? 'fireB' : 'fire', { fade: L.now === 'fire' || L.now === 'fireB' ? 0.04 : 0 });
      } else if (ev.type === 'reloadStart') {
        laid.round = false;
        laid.end = false;
        rounds = 0;
        // As many empties fall as were fired; one always does, the one that sticks.
        hide = Math.min(cases.length - 1, Math.max(0, cases.length - (ev.empties ?? cases.length)));
        if (ev.style === 'break') {
          // One clip for the whole reload, as long as the rules' reload.
          const m = (whole = breakMoments(id, ev.missing, w.reload?.t ?? len('reload')));
          play(m.clip, { fade: 0.05, speed: m.speed });
        } else {
          // Rolled over so the gate faces him; the hand is ready with a round as the rules' first count runs out.
          const ready = at('reloadStart', 'ready', len('reloadStart'));
          play('reloadStart', { fade: 0.05, speed: clamp(ready / Math.max(0.05, w.reload?.t ?? ready), 0.7, 1.4), rest: Infinity });
        }
      } else if (ev.type === 'reloadRound' && w.reload?.phase === 'break') {
        // He let go before all were in, or needed only a few: the hand hurries on to shut it when the rules do. Where most
        // of the clip is passed over (the two six-shooters), the guns come straight up instead.
        const a = acts[whole?.clip];
        if (ev.cut && a && L.now === whole.clip) {
          const left = w.reload.t - (whole.time - whole.shut); // until it is shut
          if (ev.skip > 0.3 || left < 0.05) play(hold(g), { fade: 0.35 });
          else {
            a.setEffectiveTimeScale((whole.shut * whole.speed - a.time) / left);
            L.back = w.reload.t;
          }
        }
      } else if (ev.type === 'reloadRound') {
        // Its clip was started a moment before, to seat the round now. If it was not (a long frame), from the seat.
        if (!laid.round) play(round(w.reload?.phase === 'end'), { at: at('reloadRound', 'seat'), rest: Infinity });
        laid.round = false;
      } else if (ev.type === 'reloadEnd') {
        if (acts.reloadEnd && L.now !== 'reloadEnd') {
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
          play(round(r.last), { at: seat - ahead, rest: Infinity });
          laid.round = true;
        }
      } else if (r && r.phase === 'end' && !laid.end && acts.reloadEnd) {
        // The reload is over as the hand is home.
        const home = at('reloadEnd', 'home', len('reloadEnd'));
        const ahead = until(g, r.t);
        if (ahead <= home) {
          // The heavy revolver's hand is still on its way from the last round: the one move runs into the other.
          play('reloadEnd', { at: home - ahead, fade: L.now === 'reloadLast' ? 0.08 : 0 });
          laid.end = true;
        }
      }
      // Mouse 2 on the lady's pistol: behind his back, and out again. A shot from there needs no way back: it is up.
      if (acts.hide && w.current === id && !w.swap) {
        if (w.hide > behind && L.now !== 'hide' && L.now !== 'hidden') play('hide', { fade: 0.04, at: len('hide') * behind, speed: len('hide') / WEAPONS[id].alt.time });
        else if (w.hide < behind && (L.now === 'hide' || L.now === 'hidden')) play('show', { fade: 0.03, at: len('show') * (1 - behind) });
        behind = w.hide;
      }
      // A reload dropped without a word (the gun was put away): no pose is left hanging.
      if (!r && (L.now === 'reloadStart' || L.now === 'reloadRound' || L.now === 'reloadRoundB' || L.now === 'reloadLast')) L.back = 0;
      L.count(dt);
      const rope = drum && g.rope?.by === id ? g.rope : null;
      if (drum && onLine(rope)) {
        // The line has the gun; `onLine` said what the hands do.
      } else if (L.back <= 0 && !isHold(L.now)) {
        // After a throw the hand is empty and out of the picture: the next knife comes up, if there is one.
        if (id === 'knife' && L.now === 'alt') {
          if (w.mag.knife > 0) play('draw');
          else L.back = Infinity;
        } else play(hold(g), { fade: FADE });
      } else if (isHold(L.now) && L.now !== hold(g)) play(hold(g), { fade: FADE }); // a shell more or less than the hold shows
      mixer.update(L.fresh ? 0 : dt);
      L.fresh = false;
      drum?.(rope, dt);
      if (hide && L.now === 'reloadStart') for (let i = 0; i < hide; i++) cases[i].scale.setScalar(0.001);
    },
  };
}

/** The drum the harpoon gun's line runs off, and back on as it draws him; the snap at the line's end is gone while it is out. */
function makeDrum(root) {
  const drum = root.getObjectByName('drum');
  const hook = root.getObjectByName('hook');
  let turned = 0;
  return (rope, dt) => {
    const mode = rope?.mode;
    turned = (turned + dt * (mode === 'out' ? 75 : mode === 'post' ? -34 : mode === 'home' && rope.t < ROPE_HOME ? -60 : 0)) % (Math.PI * 2);
    drum.rotation.set(turned, 0, 0);
    if (mode === 'out' || mode === 'post') hook.scale.setScalar(0.001);
  };
}

/**
 * The weapons' files. want(ids) asks for some of them; they come one after another, each handed over as it is in, in the
 * shape the gun scene keeps its guns in: done(id, { group, muzzle, rest, turn, aim, barrel, reloadPos, reloadRot, hands,
 * loose }). Nothing is fetched before begin(): the hand's picture they borrow is the six-shooter's. A weapon whose file
 * fails keeps its stand-in.
 */
export function loadArms(done) {
  const loader = new GLTFLoader();
  const asked = new Set();
  const queue = [];
  let ready = false;
  let busy = false;
  function next() {
    if (!ready || busy || !queue.length) return;
    busy = true;
    const id = queue.shift();
    loader.load(
      FILES[id],
      (gltf) => {
        done(id, weaponOf(id, gltf));
        busy = false;
        next();
      },
      undefined,
      (err) => {
        console.warn(`The ${id} did not load; the stand-in stays.`, err);
        busy = false;
        next();
      },
    );
  }
  return {
    want(ids) {
      for (const id of ids) {
        if (!FILES[id] || asked.has(id)) continue;
        asked.add(id);
        queue.push(id);
      }
      next();
    },
    begin() {
      ready = true;
      next();
    },
  };
}

/** One file made into a weapon in the hands. */
function weaponOf(id, gltf) {
  const A = ARMS[id];
  const model = gltf.scene;
  dress(model, A.paint ?? {}, A.light ?? {});
  const clips = gltf.animations;
  const loose = LOOSE[id] ? takeOut(model, LOOSE[id][0], LOOSE[id].slice(1)) : null; // the stick, the bottle, for the air and the ground
  // The model points at +z and the eye looks along -z.
  model.rotation.y = Math.PI;
  const group = new THREE.Group();
  group.rotation.set(A.hold.turn[0], A.hold.turn[1], A.hold.turn[2]);
  group.add(model);
  const part = (name) => model.getObjectByName(name);
  // Where the fire leaves; of the dynamite, the oil and the lasso, where the fuse and the rag burn and the rope begins.
  const muzzle = part('muzzle') ?? part('muzzleR') ?? part('tip') ?? part('spark') ?? part('rope') ?? group;
  return {
    group,
    muzzle,
    rest: A.hold.at,
    turn: [0, 0, 0],
    aim: A.hold.aim?.at,
    barrel: barrelOf(id, part, muzzle),
    reloadPos: [0, 0, 0],
    reloadRot: [0, 0, 0],
    hands: (HANDS[id] ?? ((root, acts) => makeHands(id, root, acts, group)))(model, clips),
    loose,
  };
}

/** Which muzzle a shot leaves by, for a weapon with more than one: (ev, g) => the mark. */
function barrelOf(id, part, muzzle) {
  // The coach gun and the sawn-off: the right barrel first, then the left, the middle for both.
  const [a, b] = [part('muzzle0'), part('muzzle1')];
  if (a && b) return (ev, g) => (ev.shells === 2 ? muzzle : g.weapons.mag[id] + 1 >= 2 ? a : b);
  // The lady's pistol: the upper, then the lower. Two six-shooters: the hand that shot.
  if (part('muzzleB')) return (ev, g) => (g.weapons.mag[id] + 1 >= 2 ? muzzle : part('muzzleB'));
  if (part('muzzleL')) return (ev) => (ev.alt ? part('muzzleL') : muzzle);
  return null;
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
