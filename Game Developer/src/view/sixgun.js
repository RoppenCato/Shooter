// Virgil, AD's six-shooter in two hands (assets/models/six-shooter; made anew 2026-12-23): the model, its paints,
// its clips, and when each clip plays. The file is loaded once; until it is in, Wade, GD's block gun holds its place.
//
// The rules say when a thing happens: the shot, the round counted, the gun ready. Each clip has the moment that
// goes with it, written down by Virgil, AD: the hammer's click, the round's seat. A clip is started, and now and
// then played a little faster or slower, so that its moment lands on the rules' moment. Hank, SD's sounds are laid
// the same way (src/audio/sound.js), so the eye and the ear agree.

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { BEAT, WEAPONS, WEAPONS_BEAT } from '../data/weapons.js';
import { landsOn } from '../sim/weapons.js';
import file from '../../assets/models/six-shooter/six-shooter.glb?url';
import data from '../../assets/models/six-shooter/six-shooter.json';
import { stepPaint } from '../../assets/models/six-shooter/steppaint.js';

const TICK = 1 / 60; // one step of the game (STEP in src/sim/game.js)

// The moments inside the clips, in seconds from a clip's start (Virgil, AD's NOTES.md).
const AT = {
  cock: 0.3, // fire: the thumb has the hammer back
  drawn: 0.2, // draw: the same
  seat: 0.108, // reloadRound: the round is in
  shut: 0.06, // reloadEnd: the gate knocked shut
  ready: 0.22, // reloadEnd: the hammer drawn to full
};
// How one clip runs into the next, in seconds (his film's own): none where no number stands.
// Into the first fanned shot 0.03 (his, 2026-12-23: the left hand is at the hammer sooner; it was 0.06).
const FADE = { alt: 0.03, reloadStart: 0.05, idle: 0.1 };
// A round going in: two clips turn about (the gun leans one way, then the other), and one for the last round.
// `reloadLast` spins the cylinder after it (Robin, 2026-12-24, in Virgil, AD's chat, of two films: "2 like you
// said"). It needs SPIN_ROOM seconds or more between the last seat and the start of `reloadEnd`, and the rules
// give that now. `reloadLastQuick`, without the spin, is kept for rules that give less.
const SPIN_ROOM = 0.19;
const ROUNDS = new Set(['reloadRound', 'reloadRoundB', 'reloadLast', 'reloadLastQuick']);
const CHAMBERS = 6;
// Hank, SD's sound of the draw has its cock this far in; off the beat the draw is played to meet it.
const DRAW_HEARD = 0.234;
// Virgil, AD's numbers, read from his data file where it has them, so a new cut of the gun brings its own; else the
// first cut's. `hold`: where the gun is held in the game's own gun camera (54 degrees), `at` in metres, and how it
// is turned, `turn`. `paint`: for each paint its steps of light as colours (the shade on skin is plum, on steel
// blue) and the metals' one glint, for his own `stepPaint` (steppaint.js, beside the model). A file without `paint`
// is read the older way, `light`: for each paint that takes the light in steps, its steps from the dark to the
// light as numbers; a paint not named there keeps the file's own paint, with its shine.
const REST = data.hold?.at ?? [0.15, -0.172, -0.453];
const TURN = data.hold?.turn ?? [0.04, 0.1, 0];
const HAND = [0, 0, 0, 0, 0.16, 0.4, 0.72, 1];
const LIGHT = data.light ?? { skin: HAND, cuff: HAND, sleeve: HAND };
const PAINT = data.paint ?? {};

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function ramp(steps) {
  const t = new THREE.DataTexture(new Uint8Array(steps.map((s) => Math.round(s * 255))), steps.length, 1, THREE.RedFormat);
  t.minFilter = THREE.NearestFilter;
  t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
}

/** The clips and when they play. `root` is the model; every part a clip moves is found under it by name. */
function makeHands(root, clips) {
  const mixer = new THREE.AnimationMixer(root);
  const acts = {};
  for (const c of clips) {
    const a = mixer.clipAction(c);
    a.clampWhenFinished = true;
    if (c.name !== 'idle') a.setLoop(THREE.LoopOnce, 1);
    acts[c.name] = a;
  }
  let now = null; // the clip that plays
  let back = Infinity; // seconds until the hold (idle) comes back
  let fresh = false; // a clip was started this frame: it is shown from where it was started
  const laid = { round: false, end: false };
  let rounds = 0; // rounds put in since this reload began
  let hide = 0; // how many of the six empties do not fall in this reload
  // The six empties of `reloadStart`. The lowest numbers are left out first; the last one sticks and is flicked out.
  const cases = Array.from({ length: CHAMBERS }, (_, i) => root.getObjectByName('case' + i)).filter(Boolean);

  /**
   * The clip of the round that goes in next. `last`: it fills the cylinder, or it is the last one he has.
   * `beat`: the guns are on the music's beat (its own table of times).
   */
  function round(last, beat) {
    const spin = (beat ? WEAPONS_BEAT : WEAPONS).revolver.reload.end - AT.ready >= SPIN_ROOM;
    const name = last && spin && acts.reloadLast ? 'reloadLast' : last && acts.reloadLastQuick ? 'reloadLastQuick' : rounds % 2 && acts.reloadRoundB ? 'reloadRoundB' : 'reloadRound';
    rounds++;
    return name;
  }

  /**
   * Starts a clip. fade: seconds to run in from the clip before (0: at once); speed: 1 is its own;
   * at: where in the clip to start, in the clip's own seconds; rest: how long its last pose is held before the
   * hold comes back (Infinity: until another clip is started).
   */
  function play(name, { fade = 0, speed = 1, at = 0, rest = 0 } = {}) {
    const a = acts[name];
    if (!a) return;
    const prev = now && acts[now] !== a ? acts[now] : null;
    for (const o of Object.values(acts)) if (o !== a && o !== prev) o.stop();
    a.reset();
    a.setEffectiveTimeScale(speed);
    a.setEffectiveWeight(1);
    a.time = clamp(at, 0, a.getClip().duration);
    a.play();
    if (prev) {
      if (fade > 0) a.crossFadeFrom(prev, fade, false);
      else prev.stop();
    }
    now = name;
    back = name === 'idle' ? Infinity : (a.getClip().duration - a.time) / speed + rest;
    fresh = true;
  }

  /** Seconds from now until a count of the rules with `t` left runs out (on the beat: until its small step). */
  const until = (g, t) => (landsOn(g.weapons, g.step, t, TICK) - g.step) * TICK;

  return {
    /** The gun comes up. `heard`: the game said so (a `weapon` event), so the sound of the draw plays with it. */
    draw(g, heard) {
      laid.round = false;
      laid.end = false;
      // The click of the hammer lands where it is heard: 0.23 s in; on the beat, on the second small step.
      const click = !heard || !g ? AT.drawn : g.weapons.beat ? until(g, 2 * BEAT.step) : DRAW_HEARD;
      play('draw', { speed: clamp(AT.drawn / click, 0.6, 1.4) });
    },
    stop() {
      mixer.stopAllAction();
      now = null;
      back = Infinity;
      laid.round = false;
      laid.end = false;
      rounds = 0;
      hide = 0;
    },
    /** What the rules said this step about the six-shooter. */
    event(ev, g) {
      const w = g.weapons;
      if (ev.type === 'shot') {
        if (ev.alt) play('alt', { fade: now === 'alt' ? 0 : FADE.alt, rest: 0.12 });
        else {
          // The hammer's click is 0.3 s after the shot; on the beat it is heard on the small step nearest to that.
          const click = w.beat ? until(g, 2 * BEAT.step) : AT.cock;
          const speed = clamp(AT.cock / click, 0.75, 1.35);
          const pace = (w.beat ? WEAPONS_BEAT : WEAPONS).revolver.primary.interval;
          play('fire', { speed, rest: Math.max(0, pace - acts.fire.getClip().duration / speed) });
        }
      } else if (ev.type === 'dry') play('dry');
      else if (ev.type === 'reloadStart') {
        laid.round = false;
        laid.end = false;
        rounds = 0;
        // As many empties fall as the rules say were fired (`empties`); one always does, the one that sticks.
        hide = Math.min(cases.length - 1, Math.max(0, CHAMBERS - (ev.empties ?? CHAMBERS)));
        play('reloadStart', { fade: FADE.reloadStart, rest: Infinity });
      } else if (ev.type === 'reloadRound') {
        // Its clip was started a moment before, to seat the round now. If it was not (a long frame), from the seat.
        // The rules have counted it: if it was the last, they are at the reload's end already.
        if (!laid.round) play(round(w.reload?.phase === 'end', w.beat), { at: AT.seat, rest: Infinity });
        laid.round = false;
      } else if (ev.type === 'reloadEnd') {
        if (now !== 'reloadEnd') {
          // A shot broke the reload off: the gate is knocked shut and the gun is back in the time the rules give.
          const pause = w.beat ? BEAT.afterBrokenReload : 0.18;
          if (ev.broken) play('reloadEnd', { speed: acts.reloadEnd.getClip().duration / pause });
          else play('reloadEnd', { at: AT.ready });
        }
        laid.round = false;
        laid.end = false;
      }
    },
    /** One frame. Starts what the rules' own count says is due a moment from now, and moves the parts. */
    update(g, dt) {
      const w = g.weapons;
      const r = w.current === 'revolver' && !w.swap ? w.reload : null;
      if (r && r.phase === 'round' && !laid.round) {
        // The round is counted when this count runs out: the clip starts so that it seats then.
        const ahead = until(g, r.t);
        if (ahead <= AT.seat) {
          // The last one: the gun is full with it, he has no more, or he has let go of the key.
          play(round(r.last, w.beat), { at: AT.seat - ahead, rest: Infinity });
          laid.round = true;
        }
      } else if (r && r.phase === 'end' && !laid.end) {
        // The reload is over at the hammer's click. On the beat the gate is shut one small step before it.
        const speed = w.beat ? (AT.ready - AT.shut) / BEAT.step : 1;
        const ahead = until(g, r.t);
        if (ahead <= AT.ready / speed) {
          play('reloadEnd', { at: AT.ready - ahead * speed, speed });
          laid.end = true;
        }
      }
      // A reload dropped without a word (the gun was put away): no pose is left hanging.
      if (!r && (now === 'reloadStart' || ROUNDS.has(now))) back = 0;
      if (!fresh) back -= dt;
      if (back <= 0 && now !== 'idle') play('idle', { fade: FADE.idle });
      mixer.update(fresh ? 0 : dt);
      fresh = false;
      // The clip throws all six; the ones that were never fired are made too small to see, after the clip has
      // placed them (his way, in his notes).
      if (hide && now === 'reloadStart') for (let i = 0; i < hide; i++) cases[i].scale.setScalar(0.001);
    },
  };
}

/**
 * Paints a model of Virgil, AD's in his own steps of light: `paint` is his data file's (for each paint its steps as
 * colours and the metals' glint), `light` the older way (steps as numbers). His five guns of 2026-12-24 are
 * painted by the same (src/view/arms.js).
 *
 * The hand's painted picture is kept once, in the six-shooter's file (Virgil, AD, 2026-12-24): the `skin` of his
 * other guns carries none and borrows it. So the six-shooter is painted first.
 */
let handPicture = null;
let handShape = null; // and so is the hand itself: his weapons of 2026-12-30 carry three points in its place and wear this one
export function dress(model, paint = PAINT, light = LIGHT) {
  const ramps = {};
  const paints = {};
  model.traverse((o) => {
    if (!o.isMesh) return;
    // A skinned thing's own box is its rest pose's; the hands move far from it, and they are always in view.
    o.frustumCulled = false;
    const m = o.material;
    if (m.name === 'skin' && m.map) {
      handPicture ??= m.map;
      handShape ??= o.geometry;
    }
    if (m.name === 'skin' && o.geometry.attributes.position.count === 3) o.geometry = handShape;
    const map = m.map ?? (m.name === 'skin' ? handPicture : null);
    const P = paint[m.name];
    if (P) {
      // His own paint: the file's colour, its painted picture and its shades from the points, lit in his steps.
      paints[m.name] ??= stepPaint({ name: m.name, color: m.color, map, vertexColors: m.vertexColors, steps: P.steps, shine: P.shine });
      o.material = paints[m.name];
    } else if (light[m.name]) {
      // The file can only carry plain paints. A stepped paint keeps the file's colour, its painted picture if
      // it has one, and its shades from the points.
      ramps[m.name] ??= ramp(light[m.name]);
      o.material = new THREE.MeshToonMaterial({
        name: m.name,
        color: m.color,
        map,
        gradientMap: ramps[m.name],
        vertexColors: m.vertexColors,
      });
    }
  });
}

/**
 * Loads the six-shooter and hands it over in the shape the gun scene keeps its guns in:
 * { group, muzzle, rest, turn, reloadPos, reloadRot, hands }. Nothing is handed over if the file fails.
 */
export function loadSixgun(done) {
  new GLTFLoader().load(
    file,
    (gltf) => {
      const model = gltf.scene;
      dress(model);
      // The model points at +z and the eye looks along -z.
      model.rotation.y = Math.PI;
      const group = new THREE.Group();
      group.rotation.set(TURN[0], TURN[1], TURN[2]);
      group.add(model);
      const muzzle = model.getObjectByName('muzzle') ?? group;
      done({ group, muzzle, rest: REST, turn: [0, 0, 0], reloadPos: [0, 0, 0], reloadRot: [0, 0, 0], hands: makeHands(model, gltf.animations) });
    },
    undefined,
    (err) => console.warn('The six-shooter did not load; the stand-in stays.', err),
  );
}
