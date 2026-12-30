// The sound. Hank, SD's files play where they are in (the six-shooter, the feet, the hits, the outlaws' voices, the
// doors and the pickups, so far: src/audio/samples.js); everything
// else is a stand-in made from noise and tones in the browser by Wade, GD, so the game can be heard from the first
// day. The real sounds replace the stand-ins one by one (docs/sound-demands.md has the list, by the same event
// names); a file that has not loaded yet falls back to its stand-in. Off altogether with ?mute=1 (how the AI tests).

import { riding } from '../sim/lifts.js';
import { ARMS, breakMoments } from '../data/arms.js';
import { PLAYER } from '../data/player.js';
import { BEAT, WEAPONS } from '../data/weapons.js';
import { headshots } from '../data/feel.js';
import { ACTS, lionAt, mareAt } from '../data/show.js';
import { STEP as TICK } from '../sim/game.js';
import { raycast, clearLine } from '../sim/collide.js';
import { LEVELS } from '../data/levels/index.js';
import RANCH from '../data/ranch.js';
import { landsOn } from '../sim/weapons.js';
import { SAMPLES } from './samples.js';
import { givesWay, makeMusic } from './music.js';
import { makeVoices } from './voices.js';
import { CAR, CARS, ENGINE } from '../data/cars.js';
import { FIGHTS } from '../data/bosses.js';

const WOOD = new Set(['floor', 'planks', 'roof', 'post']);
// What a bullet strikes (Hank, SD, 2026-12-22). Anything not named is ground: the least wrong for hay and plants.
const BULLET_WOOD = new Set(['wood', 'darkWood', 'planks', 'floor', 'roof', 'post', 'door']);
const BULLET_STONE = new Set(['rock', 'stone']);
// The unseen wall round a level ('edge') is struck in silence.
const bulletInto = (mat) => (mat === 'edge' ? null : mat === 'water' ? 'ball_water' : BULLET_WOOD.has(mat) ? 'bullet_wood' : BULLET_STONE.has(mat) ? 'bullet_stone' : mat === 'iron' ? 'bullet_iron' : mat === 'cloth' || mat === 'horse' ? 'bullet_cloth' : 'bullet_ground');
/**
 * What a ball meets, for the ear: what Virgil, AD painted there, where the rules know the wall as something else (`made`, from the
 * picture: fx.js). So brick over boards rings like stone. Plaster, and the pane in a door, sound like the wall and the door behind them. (Wade, GD)
 */
const HEARD = new Set(['wood', 'planks', 'roof', 'stone', 'iron']);
const heard = (h) => (HEARD.has(h.made) ? h.made : h.mat);
// What a thing is made of, for the ear, where its stuff in the rules says something else (Hank, SD's wave-6-things).
const STUFFED = new Set(['seat', 'sofa', 'armchair', 'stack']); // cloth over a frame, and a heap of bags
/** The iron of the harpoon gun: it stands in wood, and rings off stone. */
const ironInto = (mat) => (mat === 'edge' ? null : mat === 'water' ? 'ball_water' : BULLET_WOOD.has(mat) ? 'harpoon_wood' : BULLET_STONE.has(mat) && SAMPLES.axe_stone ? 'axe_stone' : bulletInto(mat));
const RINGS = new Set(['spittoon', 'pot']); // a landing of metal (the bucket is drawn of boards)
const CASES = new Set(['case', 'trunk', 'hatbox']); // leather over board, packed
/** What a ball sounds like in a thing that takes it and stands; null: as the wall it might have been. */
const wornInto = (ev) => (ev.kind === 'cart' || ev.kind === 'pane' ? null : ev.mat === 'cloth' || STUFFED.has(ev.kind) ? 'worn_cloth' : ev.mat === 'wood' ? 'worn_wood' : null);
/** Which of Hank, SD's sounds a thing picked up makes; a drink has none yet (the stand-in plays). */
const pickupSound = (kind = '') => (kind.startsWith('key-') ? 'pickup_key' : kind.startsWith('ammo-') ? 'pickup_rounds' : kind === 'knife' ? 'pickup_knife' : kind.startsWith('weapon-') ? 'pickup_gun' : null);
// Hank, SD's names for the guns' sounds (wave-2-guns, 2026-12-24): the game's `longrifle` is his `sniper`.
const GUN = {
  revolver: 'revolver', rifle: 'rifle', shotgun: 'shotgun', sawnoff: 'sawnoff', longrifle: 'sniper', knife: 'knife',
  heavy: 'heavy', pair: 'pair', derringer: 'derringer', dynamite: 'dynamite', lasso: 'lasso', axe: 'axe', oil: 'dynamite', harpoon: 'harpoon',
  quick: 'quick', marshal: 'marshal', nine: 'nine', thirty: 'thirty', rocket: 'rocket', broom: 'broom', hayfork: 'hayfork', hook: 'hook', anchor: 'anchor', // (wave-23-weapons)
};
/**
 * The sounds that go with a weapon (wave-10-weapons), as the starts of their names: fetched when it is on his belt or lies
 * in the level he plays, so that the first load does not carry them.
 */
const WITH = {
  heavy: ['wave-10-weapons/heavy_', 'wave-10-weapons/outlaw_'],
  pair: ['wave-10-weapons/pair_'],
  derringer: ['wave-10-weapons/derringer_'],
  dynamite: ['wave-10-weapons/dynamite_', 'wave-9-bosses/boss_fuse', 'wave-9-bosses/boss_blast'],
  lasso: ['wave-10-weapons/lasso_', 'wave-10-weapons/outlaw_'],
  axe: ['wave-11-snow/axe_', 'wave-10-weapons/outlaw_'],
  harpoon: ['harpoon_', 'wave-11-snow/axe_stone'],
  oil: ['oil_', 'wave-10-weapons/dynamite_'], // (a name alone: whichever set it is in)
  quick: ['quick_'],
  marshal: ['marshal_'],
  nine: ['nine_'],
  thirty: ['thirty_'],
  rocket: ['rocket_', 'wave-10-weapons/dynamite_fuse'],
  broom: ['broom_', 'wave-10-weapons/outlaw_'],
  hayfork: ['hayfork_', 'wave-10-weapons/outlaw_'],
  hook: ['hook_', 'wave-10-weapons/heavy_stone', 'wave-10-weapons/outlaw_'],
  anchor: ['anchor_', 'wave-10-weapons/outlaw_'],
};
/** A gun loaded round by round, its hammer the last thing heard. */
const BY_ROUND = new Set(['revolver', 'heavy', 'marshal', 'nine']);
/** A rifle loaded through its side: its rounds are too many to count by ear, and at the end the hand comes home on the wood. */
const TUBE = new Set(['rifle', 'thirty']);
/** The clubs of 2026-12-30 (Hank, SD's wave-23-weapons): the stroke, the second stroke, and what it sounds like in what it meets; `reach` in metres. */
const CLUB = {
  broom: { one: 'broom_swing', two: 'broom_sweep', man: 'broom_hit', wood: 'broom_wall', stone: 'broom_wall', reach: 8 },
  hayfork: { one: 'hayfork_stab', two: 'hayfork_charge', man: 'hayfork_hit', wood: 'hayfork_wood', stone: 'hayfork_stone', reach: 8 },
  hook: { one: 'hook_swing', two: 'hook_swing', man: 'hook_hit', caught: 'hook_drag', wood: 'hook_wood', stone: 'heavy_stone', soft: 0.5, reach: 8 },
  anchor: { one: 'anchor_swing', two: 'anchor_lift', man: 'anchor_hit', wood: 'anchor_slam', stone: 'anchor_stone', reach: 13 },
};
const RISE = 0.95; // a man off his feet is heard getting up this long before he stands (Hank, SD)
/**
 * A gun that loads in one move (the coach gun, the sawn-off, the scoped rifle): the sounds of its reload. Where
 * each one's loudest moment belongs is read from Virgil, AD's clip of that reload (`breakMoments` in
 * src/data/arms.js): open, the shells or the round in, shut, the hammers back. The picture plays that same clip.
 */
const BREAK = {
  shotgun: { open: 'shotgun_open', shell: 'shotgun_shell', shut: 'shotgun_shut', cock: 'shotgun_cock' },
  sawnoff: { open: 'sawnoff_open', shell: 'shotgun_shell', shut: 'sawnoff_shut', cock: 'shotgun_cock' },
  longrifle: { open: 'sniper_open', shell: 'sniper_round', shut: 'sniper_shut', cock: 'sniper_cock' },
};
/** What shuts a gun that breaks open when he stops loading before it is full. The two six-shooters borrow the one's. */
const CLOSE = { ...BREAK, derringer: { shut: 'derringer_shut' }, pair: { shut: 'revolver_gate', cock: 'revolver_cock' } };
// The heavy revolver: its hammer after a shot, the gate shut and the hammer at the reload's end (his clips).
const HEAVY = ARMS.heavy.moments;
// The repeater's lever after a shot: at the bottom of its swing, and home (his clip `fire`: 0.165 and 0.315 s).
const LEVER = ARMS.rifle.moments.fire;
const KNIFE_WOOD = new Set(['wood', 'planks', 'floor', 'roof', 'post', 'door', 'darkWood', 'plant']);
const KNIFE_SOFT = new Set(['ground', 'hay', 'cloth', 'horse', 'snow']);
// An empty click on a rifle (Virgil, AD's clips `dry`): the lever is let a third of the way down to look, and shut
// again. One file for both moves (Hank, SD), its loudest moment on the shut.
const DRY = { rifle: ARMS.rifle.moments.dry.shut, longrifle: ARMS.longrifle.moments.dry.shut };
// The knife out of its leather: the loudest moment of its sound as the blade comes out (the clip's `draw.out`).
// After a throw the next one is drawn when the throw's clip is over.
const KNIFE_OUT = ARMS.knife.moments.draw.out;
const KNIFE_NEXT = ARMS.knife.clips.alt.seconds - ARMS.knife.moments.alt.gone + KNIFE_OUT;
const PASS = 2; // an outlaw's miss that comes this near the player's head is heard going by, in metres (Hank, SD's guess; mine to set)
// A hit is heard a moment after the shot, so the ear gets the boom and then the hit: the distance at 250 m a second
// (Hank, SD: 0.07 s for a man at 15 m in his film), never more than 0.4 s.
const hitDelay = (d) => Math.min(0.4, d / 250);
// What the player's own ball causes is covered by his gun if it starts with it: laid beside the six-shooter, a
// ball into wood, stone, the ground or cloth at 8 m was heard for 0.025 s of its 0.2 s or not at all (Hank, SD,
// measured 2026-12-24 with his tools\under-shot.js). So everything his own ball causes starts no sooner than
// this after the shot: one rule for all of it, so the sounds keep their order. Only his own shots: an outlaw's
// ball has no gun at the ear. Under the rifles the gun covers for longer and a near hit stays lost. Hank, SD's
// number; Robin judges it by ear, and ?hold=0 plays it as it was.
const HOLD = 0.15;
const FALL = 0.45; // about when a shot man is down: a knife that was in him comes loose then
const STEP = BEAT.step;
const PER = Math.round(STEP / TICK); // steps of the game in one small step of the music
const LAG = 0.012; // the drum sits this far behind the game's clock, so that a sound the game makes on a step lands round the drum's hit, not after it

export function makeSound(opts = {}) {
  const silent = { unlock() {}, setVolume() {}, setPlace() {}, setQuiet() {}, test() {}, onEvents() {}, ambience() {}, hush() {}, click() {}, knock() {}, setBeat() {}, clock() {}, song() {}, setMusic() {}, joint: () => 0, playing: () => null, land() {}, horse() {}, sign() {}, small() {} };
  if (opts.muted || typeof AudioContext === 'undefined') return silent;
  let ctx = null;
  let master = null;
  let around = null; // the place around you (wind, water, the train's own sound): its loudness is a setting of its own
  let quiet = false; // another window is in front, and the player wants no sound then
  let noiseBuf = null;
  let music = null; // the songs (src/audio/music.js)
  let sung = false; // a song belongs to this place and is not turned off: another tune gives way to it
  let wheels = null; // a train whose song has begun: where the wheels' zero is on the sound's clock, for as long as they run
  let wind = null;
  let air = null; // the time of day whose air is wanted now, or null
  let volume = opts.volume ?? 0.8;

  function ready() {
    if (ctx) return ctx.state === 'running';
    try {
      ctx = new AudioContext({ latencyHint: 'interactive' });
    } catch {
      return false;
    }
    master = ctx.createGain();
    master.gain.value = quiet ? 0 : volume;
    around = ctx.createGain();
    around.gain.value = opts.place ?? 1;
    around.connect(master);
    // The last guard against clipping. Hank, SD's shots peak at -1 dBFS, so it sits high and works lightly, or the
    // shot's own echo would swell back up after it (his warning, 2026-12-22). Mine; for Robin's ear.
    const squash = ctx.createDynamicsCompressor();
    squash.threshold.value = -8;
    squash.ratio.value = 4;
    squash.attack.value = 0.003;
    squash.release.value = 0.1;
    master.connect(squash).connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    let s = 12345;
    for (let i = 0; i < d.length; i++) {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      d[i] = s / 2147483648 - 1;
    }
    music = makeMusic({ ctx, out: master, loud: opts.music ?? 1, first: load(), heard: opts.heard });
    return ctx.state === 'running';
  }

  // Hank, SD's files, fetched and unpacked once the sound may start. Until a file is in, its stand-in plays.
  const bank = {};
  let seenG = null; // the game as it was last heard
  const lastPick = {};
  // A level's own sounds (its `sounds`: the names of his sets, or one sound of a set as "set/sound") are fetched
  // when that level starts: the first load stays under its budget (docs/platform.md) however many places the
  // game gets.
  const LATE = new Set([...LEVELS, RANCH].flatMap((l) => l.sounds ?? []));
  const GUNS_OWN = Object.values(WITH).flat();
  const SPOKEN = 'wave-22-voices'; // what the outlaws say, and
  const BLOOD = 'wave-24-blood'; // what a wound sounds like: with the first level, not with the first load
  const levelsOwn = (name, s) => !!s.place || LATE.has(s.set) || LATE.has(`${s.set}/${name}`) || s.set === 'wave-10-weapons' || s.set === SPOKEN || s.set === BLOOD || GUNS_OWN.some((n) => `${s.set}/${name}`.startsWith(n));
  const fetched = new Set();
  const asked = new Set(); // every sound once, whoever asks for it first
  function fetchSound(name, s) {
    if (asked.has(name)) return null;
    asked.add(name);
    return s.files.map((f, i) => {
      if (!f.url) return null;
      return fetch(f.url)
        .then((r) => r.arrayBuffer())
        .then((b) => ctx.decodeAudioData(b))
        .then((buf) => {
          bank[name][i] = buf;
          // The air of the place came in after the level began: it takes the stand-in wind's place.
          if (air && name === `street_${air}`) api.ambience(air);
        })
        .catch(() => {});
    });
  }
  /** The first load. Resolves when all of it is in, or after ten seconds: what can wait for it then begins. */
  function load() {
    const all = [];
    for (const [name, s] of Object.entries(SAMPLES)) {
      bank[name] = s.files.map(() => null);
      if (!levelsOwn(name, s)) all.push(...fetchSound(name, s));
    }
    return Promise.race([Promise.all(all), new Promise((done) => setTimeout(done, 10000))]);
  }
  function loadSet(set) {
    if (fetched.has(set)) return;
    fetched.add(set);
    opts.heard?.push(`set ${set}`);
    for (const [name, s] of Object.entries(SAMPLES)) if (s.set === set || `${s.set}/${name}` === set) fetchSound(name, s);
  }

  // What the outlaws say (Robin, 2026-12-30; Hank, SD's voices): who and when is in src/audio/voices.js. A line is said from where the
  // man stands and goes with him; what a man says to himself is heard close by only.
  const REACH = 14; // metres
  const voices = makeVoices({
    count: (name) => bank[name]?.filter(Boolean).length ?? 0,
    say(name, { index, at, e }) {
      if (!ready() || !seenG) return null;
      const w = place(seenG, e.x, e.z, REACH);
      const src = sample(name, { index, at, gain: loudOf(w.d), pan: w.pan, via: true });
      if (!src) return null;
      src.p.pan.value = w.pan;
      return {
        length: src.buffer.duration,
        src,
        base: SAMPLES[name].gain,
        stop() {
          src.g.gain.setTargetAtTime(0, ctx.currentTime, 0.012);
          src.stop(ctx.currentTime + 0.06);
        },
      };
    },
  });
  const loudOf = (d) => 1 / (1 + (d / REACH) ** 2);

  function loadStart(start) {
    if (fetched.has(start)) return;
    fetched.add(start);
    for (const [name, s] of Object.entries(SAMPLES)) if (`${s.set}/${name}`.startsWith(start) || name.startsWith(start)) fetchSound(name, s);
  }

  /**
   * Plays one of a sound's files at its own gain: one at random (never the same twice running), or file `index`.
   * `at` is seconds from now; or `land(peak)` gives it, told where the file's loudest moment is.
   * Returns what is playing, or null when the file is not in yet (the caller plays the stand-in).
   */
  function sample(name, { at = 0, land, gain = 1, pan = 0, index, via = false, rate = 1 } = {}) {
    const s = SAMPLES[name];
    const bufs = bank[name];
    if (!s || !bufs) return null;
    let i = index;
    if (i === undefined) {
      // Any file but the one played last.
      const last = lastPick[name] ?? -1;
      i = Math.floor(Math.random() * (last < 0 ? bufs.length : Math.max(1, bufs.length - 1)));
      if (last >= 0 && bufs.length > 1 && i >= last) i += 1;
    }
    i = Math.max(0, Math.min(bufs.length - 1, i));
    if (!bufs[i]) return null;
    lastPick[name] = i;
    const src = ctx.createBufferSource();
    src.buffer = bufs[i];
    if (rate !== 1) src.playbackRate.value = rate;
    const g = ctx.createGain();
    g.gain.value = s.gain * gain;
    src.g = g;
    if (via) {
      src.p = ctx.createStereoPanner();
      src.connect(g).connect(src.p).connect(master);
    } else src.connect(g).connect(out(pan));
    const wait = land ? land(s.files[i].peak) : at;
    src.start(ctx.currentTime + wait);
    src.from = ctx.currentTime + wait; // when it is first heard
    // For a test (?drive=1): what was started, which of its files, and how long from now its loudest moment is.
    opts.heard?.push(`${name} ${i + 1} +${(wait + s.files[i].peak).toFixed(2)}`);
    return src;
  }

  // Two windows may come down over each other; a third takes the place of the first (Hank, SD, 2026-12-29).
  let falling = [];
  function crashes(src) {
    const now = ctx.currentTime;
    falling = falling.filter((s) => s.from + s.buffer.duration > now);
    if (falling.length > 1) {
      const first = falling.shift();
      first.g.gain.setTargetAtTime(0, now, 0.04);
      first.stop(now + 0.25);
    }
    falling.push(src);
  }

  // A sound that goes with something that moves: a laugh with the man who laughs, a fuse with the stick that flies.
  // `at(g)` gives [x, y, z] and how loud, or null when it is over. Heard fainter with distance; walls change nothing.
  const carried = [];
  function carry(g, name, reach, at, gain = 1, wait = 0) {
    const src = sample(name, { via: true, at: wait });
    if (!src) return false;
    const s = SAMPLES[name];
    src.loop = s.loop;
    carried.push({ src, reach, at, gain: s.gain * gain });
    follow(g, true);
    return true;
  }
  function follow(g, now = false) {
    for (let i = carried.length - 1; i >= 0; i--) {
      const c = carried[i];
      const p = c.at(g);
      if (!p || c.done) {
        if (!p) breakOff(c.src);
        carried.splice(i, 1);
        continue;
      }
      const w = placed(g, p, c.reach);
      const k = c.gain * (0.12 + 0.88 * w.k);
      if (now && !c.on) {
        c.on = true;
        c.src.g.gain.value = k;
        c.src.p.pan.value = Math.max(-1, Math.min(1, w.pan));
        c.src.onended = () => (c.done = true);
      }
      c.src.g.gain.setTargetAtTime(k, ctx.currentTime, 0.05);
      c.src.p.pan.setTargetAtTime(Math.max(-1, Math.min(1, w.pan)), ctx.currentTime, 0.05);
    }
  }
  function carryStop() {
    for (const c of carried.splice(0)) c.src.stop();
    if (wick) wick.stop();
    wick = null;
    ropeRun = null;
    downs.clear();
  }
  /** Breaks a sound off without a click, in about `t` seconds. What has not begun yet never does. */
  function breakOff(src, t = 0.05) {
    if (!src) return;
    src.g.gain.setTargetAtTime(0, ctx.currentTime, t / 4);
    src.stop(ctx.currentTime + t);
  }

  // The new weapons (Hank, SD's wave-10-weapons, 2026-12-27) and the men they take off their feet, once a frame: the wick
  // of the stick in his hand, a man dragged and getting up.
  let wick = null;
  let spits = null; // the fuse of the rocket in his hand
  let ropeRun = null; // the rope running out
  const downs = new Map(); // who lies: has he been heard getting up
  let armed = '';
  function weaponsOwn(g) {
    const w = g.weapons;
    const now = `${g.level.id} ${w.slots}`;
    if (now !== armed) {
      armed = now;
      const near = g.pickups.filter((k) => k.kind.startsWith('weapon-')).map((k) => k.kind.slice(7));
      for (const id of [...w.slots, ...near]) for (const start of WITH[id] ?? []) loadStart(start);
      if (near.length) loadStart('wave-10-weapons/weapon_found');
      // Hay under him sounds the same in every level that has some (Hank, SD's, 38 KB).
      if (g.world.boxes.some((b) => b.mat === 'hay')) for (const n of ['land_hay', 'step_hay']) loadStart(`wave-11-ranch/${n}`);
      // Water, the same: he wades, swims and shoots into it in more places than by the lake (Hank, SD's wave-5-lake).
      if (g.level.water) for (const n of ['step_water', 'step_bridge', 'splash_in', 'swim_stroke', 'ball_water']) loadStart(`wave-5-lake/${n}`);
      // Stone under him, the same (124 KB): the floor of a church, a cellar, a crypt.
      if (g.level.air?.stone || g.level.land?.caves?.length || g.world.boxes.some((b) => b.mat === 'stone')) loadStart('wave-20-stone');
    }
    // The wick: from a quarter of a second after the match until he lets go of it, or it goes off.
    const burns = w.lit !== null && w.lit !== undefined && w.lit > 0.25 && w.current !== 'oil' && w.current !== 'rocket';
    if (burns && !wick) {
      wick = sample('dynamite_fuse');
      if (wick) wick.loop = true;
    } else if (!burns && wick) {
      breakOff(wick);
      wick = null;
    }
    for (const e of g.enemies) {
      if (!(e.alive && e.down > 0)) {
        if (downs.size) downs.delete(e.id);
        continue;
      }
      if (e.down > RISE) {
        if (!downs.has(e.id)) downs.set(e.id, false);
      } else if (downs.get(e.id) === false) {
        downs.set(e.id, true);
        const at = place(g, e.x, e.z, 8);
        sample('outlaw_rise', { gain: 0.25 + 0.75 * at.k, pan: at.pan });
      }
    }
  }

  // The ranch (Hank, SD's wave-11-ranch, 2026-12-27): the wind in the grass all the time, the hens now and then where
  // they are: the coop, or one of the places where they walk. In the barn the wind is far off, and there is what lives there:
  // a beam that gives, the owl, the cat asleep. The horses are heard as everywhere (`horse`, below).
  let yard = null;
  function yardStop() {
    if (!yard) return;
    const air = yard.air;
    yard = null;
    if (!air) return;
    air.gn.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
    setTimeout(() => {
      try {
        for (const s of air.srcs) s.stop();
      } catch {
        // already stopped
      }
    }, 1200);
  }
  function ranch(g, now) {
    const { hens, barn } = g.level.yard;
    const p = g.player;
    if (!yard) yard = { air: null, hens: now + 3 + Math.random() * 4, inside: null, beam: 0, owl: 0, cat: false };
    if (!yard.air) {
      yard.air = airLoop('ranch_air', now + 0.03, false);
      yard.inside = null;
    }
    const inside = !!barn && p.x > barn.box[0] && p.x < barn.box[2] && p.z > barn.box[1] && p.z < barn.box[3];
    if (inside !== yard.inside) {
      yard.air?.gn.gain.setTargetAtTime(SAMPLES.ranch_air.gain * (inside ? 0.35 : 1), now, yard.inside === null ? 0.5 : 0.17);
      yard.inside = inside;
      yard.beam = now + 4 + 8 * Math.random();
      yard.owl = now + 12 + 20 * Math.random();
    }
    if (inside) {
      if (now >= yard.beam) {
        creak(g);
        yard.beam = now + 15 + 25 * Math.random();
        yard.owl = Math.max(yard.owl, now + 3); // never two at once
      }
      if (now >= yard.owl) {
        const w = placed(g, barn.owl, 8);
        sample('barn_owl', { gain: w.k, pan: w.pan });
        yard.owl = now + 40 + 50 * Math.random();
      }
      const near = (h) => Math.hypot(barn.cat[0] - h.player.x, barn.cat[1] - h.player.y, barn.cat[2] - h.player.z) < 5;
      if (!yard.cat && near(g)) {
        yard.cat = carry(g, 'barn_cat', 1.5, (h) => {
          if (h.level === g.level && yard?.inside && near(h)) return barn.cat;
          if (yard) yard.cat = false;
          return null;
        });
      }
    }
    if (now >= yard.hens) {
      const w = placed(g, hens[Math.floor(Math.random() * hens.length)], 8);
      sample('ranch_hens', { gain: w.k, pan: w.pan });
      yard.hens = now + 5 + 9 * Math.random();
    }
  }

  /** A beam of the barn gives, somewhere up in the roof. */
  function creak(g, at = 0) {
    const [x0, z0, x1, z1] = g.level.yard.barn.box;
    const w = placed(g, [x0 + (x1 - x0) * Math.random(), 5.2, z0 + (z1 - z0) * Math.random()], 10);
    sample('barn_creak', { at, gain: w.k, pan: w.pan });
  }

  function out(pan) {
    if (!pan) return master;
    const p = ctx.createStereoPanner();
    p.pan.value = Math.max(-1, Math.min(1, pan));
    p.connect(master);
    return p;
  }

  /** A burst of noise through a filter that may sweep. */
  function noise({ at = 0, when, dur = 0.2, gain = 0.5, type = 'lowpass', from = 2000, to = from, q = 0.8, attack = 0.002, pan = 0 }) {
    const t = when ?? ctx.currentTime + at;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    src.loopStart = 0;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.Q.value = q;
    f.frequency.setValueAtTime(from, t);
    f.frequency.exponentialRampToValueAtTime(Math.max(30, to), t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(out(pan));
    src.start(t, (t * 7.13) % 1.5);
    src.stop(t + dur + 0.05);
  }

  /** A tone that may slide. */
  function tone({ at = 0, when, dur = 0.2, gain = 0.3, type = 'sine', from = 440, to = from, attack = 0.004, pan = 0 }) {
    const t = when ?? ctx.currentTime + at;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(out(pan));
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  const click = (at = 0, gain = 0.25, f = 3200, pan = 0) => noise({ at, dur: 0.03, gain, type: 'bandpass', from: f, q: 2.5, pan });

  // The beat test (Robin, 2026-12-22: "yes build it as a switch so i can feel it"). A plain drum stands in for the
  // music, at BEAT.bpm. It runs on the game's own clock, so a pause holds the drum too, and a step of the game is
  // a step of the drum. Hank, SD's music takes its place.
  const drum = { level: 0, zero: null, next: 0, seen: -9 };

  /** One small step of the drum: a low drum on beats 1 and 3, a rim on 2 and 4, a soft tick on every step. */
  function hit(k, when) {
    const s = ((k % 16) + 16) % 16;
    if (s % 8 === 0) {
      tone({ when, dur: 0.17, gain: 0.45, from: 118, to: 46 });
      noise({ when, dur: 0.03, gain: 0.07, from: 900, to: 300 });
    } else if (s % 8 === 4) {
      noise({ when, dur: 0.07, gain: 0.2, type: 'bandpass', from: 1700, q: 1.2 });
      tone({ when, dur: 0.05, gain: 0.1, from: 330, to: 240, type: 'triangle' });
    }
    noise({ when, dur: 0.03, gain: s % 2 === 0 ? 0.05 : 0.022, type: 'highpass', from: 7000 });
  }

  /**
   * The game's clock, once a frame while it runs: lays the drum's next hits a little ahead on the sound's clock. `seenT` is
   * the picture's own clock, for what moves by that one.
   */
  function clock(gameT, g, seenT = gameT) {
    if (!ready()) return;
    horses();
    // Where the game's own clock stands on the sound's clock. Kept with the drum off too: the reload is laid by it.
    const now = ctx.currentTime;
    const zero = now - gameT + LAG;
    if (drum.zero === null || Math.abs(zero - drum.zero) > 0.04) {
      // A start, or the game stood still a while (a pause, a long frame): pick the drum up on its next step.
      drum.zero = zero;
      drum.next = Math.ceil((now + 0.03 - zero) / STEP);
    } else drum.zero += (zero - drum.zero) * 0.02;
    drum.seen = now;
    ahead(g);
    carts(g);
    if (carried.length) follow(g);
    weaponsOwn(g);
    if (g.level.yard) ranch(g, now);
    else if (yard) yardStop();
    // The wheels keep the song's time where there is one, not the game's own, which falls behind at every kill. The
    // drum of the beat test goes by the game's: with it on, so do they.
    if (drum.level) wheels = null;
    else wheels = music.wheels() ?? wheels;
    if (g.level.train) rails(g, now, wheels ?? drum.zero);
    else if (rail) railStop();
    if (g.level.air) peaks(g, now);
    else if (peak) peakStop();
    if (g.level.sounds) for (const set of g.level.sounds) loadSet(set);
    seenG = g;
    if (g.level.goal.type !== 'home') {
      loadSet(SPOKEN);
      loadSet(BLOOD);
    }
    voices.update(g);
    const who = voices.speaking();
    if (who) {
      const w = place(g, who.e.x, who.e.z, REACH);
      who.line.src.p.pan.setTargetAtTime(w.pan, ctx.currentTime, 0.05);
      who.line.src.g.gain.setTargetAtTime(who.line.base * loudOf(w.d), ctx.currentTime, 0.05);
    }
    if (g.level.water && !g.level.ear?.graves && !g.level.flood) waters(g, now);
    else if (lake) lakeStop();
    if (g.level.ear?.carousel) fairground(g, now);
    else if (fair) fairStop();
    if (g.level.show && g.level.ear?.grand) bigTent(g, now, seenT);
    else if (tent) tentStop();
    if (g.level.ear?.church) wells(g, now);
    else if (mission) missionStop();
    if (g.level.ear?.graves) graves(g, now);
    else if (dead) deadStop();
    if (g.level.ear?.dam) valley(g, now);
    else if (vale) valeStop();
    if (g.level.ear?.mine) mine(g, now);
    else if (hill) hillStop();
    if (g.level.snow) cliff(g, now);
    else if (snow) snowStop();
    if (!drum.level) return;
    for (; drum.zero + drum.next * STEP < now + 0.14; drum.next += 1) {
      const when = drum.zero + drum.next * STEP;
      if (when > now) hit(drum.next, when);
    }
  }

  /**
   * When a small sound starts (a hammer, a lever, a round going in), in seconds from now. Off the beat: at its
   * `usual` time. On the beat: so that its loudest moment (`peak` seconds into it) lands on the drum's step
   * nearest to `steps` small steps from now: never more than half a step sooner or later, and never before now.
   * Counted in the game's own steps, the same way the rules count when the switch is locked, so the two agree to
   * the step. A shot, an empty click and what the hand starts are never moved.
   */
  function small(g, steps, usual = 0, peak = 0) {
    if (!drum.level) return usual;
    if (drum.zero === null || ctx.currentTime - drum.seen > 0.25) return Math.max(0, steps * STEP - peak);
    const tick = Math.round((g.step + steps * PER) / PER) * PER;
    return Math.max(0, drum.zero + tick * TICK - peak - ctx.currentTime);
  }

  // The six-shooter's reload is laid a moment ahead, from the rules' own count, so that what is heard lands with
  // what is seen (src/view/sixgun.js starts Virgil, AD's clips by the same count):
  //   a round's seat (the file's loudest moment, 0.11 s in) as the round is counted;
  //   the gate as the hand knocks it shut, 0.16 s before the reload is over (on the beat: one small step before);
  //   the hammer's click as the gun is ready.
  // On the beat each lands on the music's small step. If the reload stops first, the round's sound is taken back.
  const SHUT = 0.16;
  // The cylinder spun after the last round of the six-shooter (Virgil, AD's clip `reloadLast`): six clicks, the
  // last and loudest as it comes to rest, this long after the round's seat (Hank, SD's number).
  const SPIN = 0.176;
  let spinning = null;
  function unspin() {
    if (!spinning) return;
    try {
      spinning.stop();
    } catch {
      // it never started
    }
    spinning = null;
  }
  let queued = null; // the round laid ahead
  let ending = null; // the gate and the hammer laid ahead
  // A reload in one move is laid whole when it starts (BREAK, above). If the gun is put away first, what has not
  // sounded yet is taken back.
  let laid = [];
  function unlay() {
    for (const s of laid) {
      try {
        breakOff(s);
      } catch {
        // it never started
      }
    }
    laid = [];
  }
  /** Lays a sound so that its loudest moment comes `t` seconds from now (on the beat: on the step nearest to that). */
  const land = (g, t) => (peak) => small(g, Math.round(t / STEP), Math.max(0, t - peak), peak);
  let aimWas = 0;

  function ahead(g) {
    const w = g.weapons;
    if (laid.length && w.swap) unlay();
    // Mouse 2 on a rifle: to the shoulder, to the eye (quiet: it is pressed often).
    const aimed = w.swap ? 0 : w.aim;
    if (aimed > 0 && aimWas === 0 && !w.reload && WEAPONS[w.current].alt.mode === 'aim') sample(`${GUN[w.current]}_aim`);
    aimWas = aimed;
    const id = w.current;
    const r = (BY_ROUND.has(id) || TUBE.has(id)) && !w.swap ? w.reload : null;
    if (!r) {
      if (queued) unqueue(); // the gun was put away in the middle of a reload
      if (w.swap) unspin();
      ending = null;
      return;
    }
    if (r.phase !== 'round' && r.phase !== 'end') return;
    // Seconds from now until the count runs out.
    const left = drum.zero + landsOn(w, g.step, r.t, TICK) * TICK - ctx.currentTime;
    if (r.phase === 'round' && !queued && left <= 0.18) {
      // Six files in order: file n for the n-th round in the cylinder, each seating a little higher (Hank, SD).
      // The repeater's twelve are too many to count by ear: any of its four.
      const src = sample(`${id}_round`, { index: BY_ROUND.has(id) ? w.mag[id] : undefined, land: (peak) => Math.max(0, left - peak) });
      if (src) queued = { src };
    } else if (r.phase === 'end' && !ending && TUBE.has(id)) {
      // The hand home on the wood (no lever: Virgil, AD's clip does not work it), as the rifle is ready.
      const one = sample(`${id}_end`, { land: (peak) => Math.max(0, left - peak) });
      if (one) ending = [one];
    } else if (r.phase === 'end' && !ending) {
      const gap = w.beat ? STEP : id === 'heavy' ? HEAVY.reloadEnd.cocked - HEAVY.reloadEnd.shut : id === 'marshal' ? 0.15 : SHUT;
      const laid = [sample(`${id}_gate`, { land: (peak) => Math.max(0, left - gap - peak) }), sample(`${id}_cock`, { land: (peak) => Math.max(0, left - peak) })];
      if (laid[0] || laid[1]) ending = laid;
    }
  }
  // The hammer's click laid after a careful shot or an empty click. If the hand does something else before it
  // (a reload, another gun), the picture never shows the hammer drawn, so the click is taken back.
  let cocking = null;
  function cock(land, name = 'revolver_cock') {
    const src = sample(name, { land });
    if (src) cocking = src;
    return src;
  }
  function uncock() {
    if (!cocking) return;
    try {
      cocking.stop();
    } catch {
      // it never started
    }
    cocking = null;
  }
  function unqueue() {
    if (!queued) return;
    try {
      queued.src.stop();
    } catch {
      // it never started
    }
    queued = null;
  }

  /**
   * A ball to the head, to be felt (Robin, 2026-12-24; Hank, SD's sounds of the same day). Two beats in one file:
   * the hard hit, and 0.07 s on the burst, as the picture moves again after its hold (src/data/feel.js; the sound
   * runs on while the picture holds). All of it goes by the picture's clock, with no wait for the distance: it is
   * the one hit that is meant to be felt (Hank, SD). Never under half its gain however far the man is: a head hit
   * across the street is the one he is proudest of (Hank, SD).
   * Then Virgil, AD's thrown paint coming down: on a wall within 6 m behind him one wet slap as the paint reaches
   * it, heard from the wall; and in the dust round him, the loudest moment of that file laid where most of the
   * paint lands (0.85 s after the hit; the first drop at 0.42).
   * `head`: { point, dir } of the ball that struck him.
   */
  const RAIN = 0.85;
  const RAIN_LIVES = 0.83; // the same after a head hit he lives through, and how much quieter its rain and wall are
  const LIVES = 0.6;
  // The outlaws' boots (Hank, SD): how many walking men are heard at once (the nearest), and the gain of a walk
  // (1.4 m a second) beside a run (3 and more).
  const STEPS_HEARD = 4;
  const STEP_WALK = 0.75;
  // The outlaws' small sounds die away fully (Hank, SD, 2026-12-24): as a bullet's hit out to 14 m, then on down
  // to nothing: a boot at 25 m ("a boot heard from 60 m would tell the player a man is near when none is"), a gun
  // and a hat landing at 30 m, the reach of the fall.
  const HARD_LEAST = 0.7; // a hard landing from the lowest drop, beside one from a roof
  const SMALL_NEAR = 14;
  let lowered = 0; // down the ice, in steps of 0.32 m: every other one is a reach, the axe and the spike in turn
  const STEP_END = 25;
  const LAND_END = 30;
  /** `w`: from `place(g, x, z, SMALL_NEAR)`. The gain of a small sound there, 0 past `end` metres. */
  function smallGain(w, end) {
    if (w.d >= end) return 0;
    if (w.d <= SMALL_NEAR) return 0.25 + 0.75 * w.k;
    return (0.625 * (end - w.d)) / (end - SMALL_NEAR);
  }
  /**
   * The blood that shoots out of him (Robin, 2026-12-30; Hank, SD's wave-24-blood): under the hit, near things only. From a body a wet
   * push and then its drops; from a head a fountain of four beats, the picture's own (src/view/bleed.js).
   */
  let fountainAt = -9;
  function bleeds(g, ev, at) {
    const e = batch.cut.has(ev.id) && g.enemies.find((o) => o.id === ev.id);
    if (!e || batch.head.has(ev.id)) return;
    const w = place(g, e.x, e.z, 6);
    if (w.d > 12) return;
    const less = batch.cut.get(ev.id);
    if (sample('blood_spurt', { at, gain: less * (0.3 + 0.7 * w.k), pan: w.pan }) && !batch.dripped) {
      batch.dripped = true;
      sample('blood_patter', { at: at + 0.35, gain: less * (0.2 + 0.8 * w.k), pan: w.pan });
    }
  }
  function headHit(g, w, head, lives = false, at = 0) {
    const near = 0.45 + 0.55 * w.k;
    // A ball to the head he lives through (a wanted man takes more than one) has its own smaller hit, as it has a
    // smaller paint; the big burst is for the kill alone. Its rain and its wall are quieter too (Hank, SD).
    const less = lives ? LIVES : 1;
    const hit =
      (lives && sample('outlaw_head_hurt', { at, gain: Math.max(0.5, near), pan: w.pan })) ||
      sample('outlaw_head_burst', { at, gain: Math.max(0.5, near) * less, pan: w.pan }) ||
      sample('outlaw_head', { at, gain: near, pan: w.pan });
    // His blood goes up like a fountain; it has its own drops, so the rain is half as loud then (Hank, SD).
    let rain = less;
    if (!lives && bank.blood_fountain?.[0]) {
      const again = ctx.currentTime - fountainAt < 1 ? 0.5 : 1;
      fountainAt = ctx.currentTime;
      const k = 1 / (1 + (w.d / 9) ** 2);
      if (sample('blood_fountain', { at: at + 0.12, gain: again * (0.2 + 0.8 * k), pan: w.pan })) rain *= 0.5;
    }
    // The rain keeps its own landing, counted from the hit's start.
    sample('outlaw_head_rain', { land: (peak) => Math.max(0, at + (lives ? RAIN_LIVES : RAIN) - peak), gain: (0.3 + 0.7 * w.k) * rain, pan: w.pan });
    if (head) {
      // The same question the paint asks (thrownpaint.js, `blood`): a standing wall, only of what never moves.
      const [x, y, z] = head.point;
      const l = Math.hypot(head.dir[0], head.dir[1], head.dir[2]) || 1;
      const dx = head.dir[0] / l;
      const dy = head.dir[1] / l;
      const dz = head.dir[2] / l;
      const wall = raycast(g.world, x, y, z, dx, dy, dz, 6, true);
      if (wall && wall.box.mat !== 'edge' && Math.abs(wall.ny) < 0.5) {
        const s = place(g, x + dx * wall.t, z + dz * wall.t, 14);
        sample('outlaw_head_wall', { at: at + 0.02 + wall.t / 16, gain: (0.25 + 0.75 * s.k) * less, pan: s.pan });
      }
    }
    return hit;
  }

  function gunshot(weapon, k = 1, pan = 0, far = 0, both = false) {
    // `far` 0 (in the hand) to 1 (across the valley): duller and thinner with the distance.
    const dull = 1 - 0.75 * far;
    if (weapon === 'shotgun') {
      noise({ dur: both ? 0.6 : 0.45, gain: (both ? 1.1 : 0.9) * k, from: 1700 * dull, to: 180, pan });
      tone({ dur: 0.28, gain: 0.9 * k * (1 - far), from: 110, to: 34, pan });
    } else if (weapon === 'sawnoff') {
      // Shorter barrels: a sharper, harder bark than the coach gun's.
      noise({ dur: both ? 0.5 : 0.36, gain: (both ? 1.15 : 0.95) * k, from: 2400 * dull, to: 260, pan });
      tone({ dur: 0.2, gain: 0.85 * k * (1 - far), from: 135, to: 42, pan });
    } else if (weapon === 'heavy') {
      noise({ dur: 0.5, gain: 0.95 * k, from: 1900 * dull, to: 200, pan });
      tone({ dur: 0.3, gain: 0.95 * k * (1 - far), from: 120, to: 34, pan });
    } else if (weapon === 'derringer') {
      noise({ dur: 0.1, gain: 0.5 * k, type: 'highpass', from: 1400, pan });
      return;
    } else if (weapon === 'longrifle') {
      // The big one: a deep boom that rolls on.
      noise({ dur: 0.5, gain: 1.0 * k, type: 'bandpass', from: 1700 * dull, to: 320, q: 0.5, pan });
      noise({ dur: 0.9, gain: 0.5 * k, from: 700 * dull, to: 110, pan });
      tone({ dur: 0.34, gain: 0.95 * k * (1 - far), from: 95, to: 30, pan });
      noise({ at: 0.24, dur: 1.4, gain: 0.16 * k, from: 600, to: 150, attack: 0.14, pan: -pan * 0.5 });
    } else if (weapon === 'rifle') {
      noise({ dur: 0.34, gain: 0.85 * k, type: 'bandpass', from: 2400 * dull, to: 500, q: 0.6, pan });
      noise({ dur: 0.5, gain: 0.35 * k, from: 900 * dull, to: 150, pan });
      tone({ dur: 0.16, gain: 0.7 * k * (1 - far), from: 140, to: 42, pan });
    } else {
      noise({ dur: 0.24, gain: 0.8 * k, from: 2600 * dull, to: 320, pan });
      tone({ dur: 0.12, gain: 0.65 * k * (1 - far), from: 170, to: 50, pan });
    }
    // The shot comes back off the hills.
    noise({ at: 0.11, dur: 0.7, gain: 0.1 * k, from: 700, to: 200, attack: 0.08, pan: -pan * 0.5 });
  }

  /** Where a thing is heard from: left or right, and how loud at that distance. */
  function place(g, x, z, reach) {
    const p = g.player;
    const dx = x - p.x;
    const dz = z - p.z;
    const d = Math.hypot(dx, dz);
    const a = Math.atan2(-dx, -dz) - p.yaw;
    return { d, pan: -Math.sin(a) * Math.min(1, d / 4), k: 1 / (1 + (d / reach) * (d / reach)), far: Math.min(1, d / 70) };
  }

  /** The harpoon gun goes off in his hands, over the water or under it. */
  function harpoon(g) {
    const p = g.player;
    if (!sample(g.water && p.y + p.eye < g.water.y ? 'harpoon_under' : 'harpoon_shot')) gunshot('shotgun', 0.8);
  }
  /** A bullet into the world, heard from where it struck: one sound a kind of surface a shot, however many balls. */
  function impacts(g, ev) {
    const done = {};
    for (const h of ev.hits) {
      if (h.kind !== 'world') continue;
      // The saloon car's piano: its case and its wires (Hank, SD: at the piano, heard to 16 m, once in 0.2 s).
      const pn = rail?.piano;
      if (pn && bank.piano_hit?.[0] && h.point[0] > pn[0] - 0.05 && h.point[0] < pn[3] + 0.05 && h.point[1] > pn[1] - 0.05 && h.point[1] < pn[4] + 0.05 && h.point[2] > pn[2] - 0.05 && h.point[2] < pn[5] + 0.05) {
        if (ctx.currentTime - rail.rang > 0.2) {
          rail.rang = ctx.currentTime;
          const w = place(g, (pn[0] + pn[3]) / 2, (pn[2] + pn[5]) / 2, 16);
          sample('piano_hit', { at: late(w.d), gain: 0.25 + 0.75 * w.k, pan: w.pan });
        }
        continue;
      }
      if (h.on && batch.worn.has(h.on)) continue; // a thing that stands has its own hit (`worn`)
      const name = (ev.weapon === 'harpoon' ? ironInto : bulletInto)(heard(h));
      if (!name || done[name]) continue;
      done[name] = true;
      const w = place(g, h.point[0], h.point[2], 14);
      sample(name, { at: late(w.d), gain: 0.25 + 0.75 * w.k, pan: w.pan });
      if (onTable(g, h.point)) balls(g, h.point, late(w.d) + 0.02);
    }
  }
  // The billiard table: its balls knock when it takes a ball or something lands on it (Hank, SD's wave-4-hotel). In the
  // hotel it is a part of the house (the level's `air.billiard`, a box); elsewhere a thing that can be broken.
  const onTable = (g, at) => {
    const b = g.level.air?.billiard;
    return !!b && at[0] > b[0] - 0.05 && at[0] < b[3] + 0.05 && at[1] > b[1] - 0.05 && at[1] < b[4] + 0.12 && at[2] > b[2] - 0.05 && at[2] < b[5] + 0.05;
  };
  function balls(g, at, wait, loud = 1) {
    const w = place(g, at[0], at[2], 12);
    sample('billiard_balls', { at: wait, gain: (0.25 + 0.75 * w.k) * loud, pan: w.pan });
  }

  // What one step of the game brought, for the sounds that must not pile up: a man hit by nine balls is heard once,
  // and the shot that drops him has its own sound instead.
  const stepLast = new Map(); // which file of his step an outlaw had last, by his id
  // The horses' own moments, from Virgil, AD's herd: a forefoot stamped or pawing, a hoof set down, a snort,
  // the rope and the rail taking his weight, a bout of chewing at the hay or drinking at the trough. How they
  // are played is Hank, SD's (assets/sound/wave-1-horses): each from the horse's own place, faded as an
  // outlaw's step; a hoof and pawing to nothing at 25 m, a stamp, the rope and a snort at 35 m. One shot
  // frightens the whole street, so his limits: the feet of the three horses nearest the player only; the
  // rope and the snort of the nearest two only (for the rope the two nearest tied ones), and the same horse
  // not again within 5 s ("a horse that pulls at every shot of a fight is a rattle"). At most four of a kind
  // in one frame is mine, on top. Each moment is told when it is seen, so none is made to wait. Chewing and
  // drinking are quiet and near (12 m, mine). A horse on
  // boards (a car of the train, a wooden floor) sets his hoof down, stamps and paws with the _wood files
  // (Hank, SD, 2026-12-26: "a hoof on boards is not a hoof on dirt"); all else as on the ground.
  const HORSE = {
    step: { file: () => 'horse_step', end: 25, nearest: 3, gain: (k) => 0.5 + 0.5 * k },
    stamp: { file: (k) => (k > 0.75 ? 'horse_stamp' : 'horse_paw'), end: (k) => (k > 0.75 ? 35 : 25), nearest: 3, gain: () => 1 },
    pull: { file: () => 'horse_pull', end: 35, nearest: 2, tied: true, again: 5, gain: (k) => k },
    snort: { file: () => 'horse_snort', end: 35, nearest: 2, again: 5, gain: (k) => k },
    rear: { file: () => 'horse_cry', end: 35, nearest: 2, again: 5, gain: (k) => k },
    chew: { file: () => 'horse_chew', end: 12, gain: (k) => k },
    drink: { file: () => 'horse_drink', end: 12, gain: (k) => k },
  };
  const HORSE_MOST = 4;

  // The town's small things (Virgil, AD's, assets/models/land) tell their moments: a clay pot breaks, a pumpkin
  // bursts, a can goes over, a sheet snaps in the wind, the hens scatter. Hank, SD's files (assets/sound/
  // wave-1-land) and how each is played are his: a pot and a pumpkin as the other things that break (all of it
  // near, a quarter far off), the pot's gain by its size kept between 0.6 and 1.2; the washing as a small sound to
  // nothing at 20 m, by the snap's strength, from the nearest two lines only. Under each is my stand-in, made in
  // code, heard only while his file is not in. The water jar breaks as a pot does, at a big pot's strength; a
  // bush a ball or he goes through is a small sound to nothing at 25 m, and not twice within a fifth of a second
  // (that limit is mine: the picture never tells two closer than 0.22 s, so a run through a thicket is a row); the windmill's turn is one to nothing at 35 m, started at the moment. The hens have no
  // file yet: they stay silent without one (a made-up hen is worse than none), and they are not told twice
  // within a second and a half (mine).
  const SMALL = {
    // Up the ice hand over hand, each on the frame it is seen to bite (view.js, BITES): the axe in his right, and the spike in
    // his left, higher and thinner. Hank, SD's axe_ice and spike_ice, both at the gain he gave for a grip.
    iceAxe: { file: 'axe_ice', gain: () => 0.7, end: 14, standIn: (at, loud, pan) => click(at, 0.2 * loud, 3200, pan) },
    iceSpike: { file: 'spike_ice', gain: () => 0.7, end: 14, standIn: (at, loud, pan) => click(at, 0.14 * loud, 4200, pan) },
    // The last piece out of a window's frame, as it breaks on the floor (Hank, SD's wave-21-glass).
    paneLast: { file: 'pane_last', gain: () => 1, end: 16, standIn: (at, loud, pan) => click(at, 0.1 * loud, 4600, pan) },
    pot: {
      file: 'smash_pot', breaks: true, gain: (k) => Math.max(0.6, Math.min(1.2, k)),
      standIn: (at, loud, pan) => {
        noise({ at, dur: 0.07, gain: 0.32 * loud, type: 'bandpass', from: 1500, to: 900, q: 1.1, pan });
        tone({ at, dur: 0.06, gain: 0.12 * loud, from: 240, to: 150, pan });
        // The pieces coming to lie.
        for (let i = 0; i < 4; i++) click(at + 0.05 + rnd() * 0.28, (0.04 + rnd() * 0.06) * loud, 1700 + rnd() * 1500, pan);
      },
    },
    pumpkin: {
      file: 'smash_pumpkin', breaks: true, gain: () => 1,
      standIn: (at, loud, pan) => {
        noise({ at, dur: 0.13, gain: 0.34 * loud, type: 'bandpass', from: 420, to: 150, q: 0.8, pan });
        tone({ at, dur: 0.1, gain: 0.2 * loud, from: 115, to: 55, pan });
      },
    },
    tin: {
      file: 'tin_over', breaks: true, gain: () => 0.7,
      standIn: (at, loud, pan) => {
        click(at, 0.16 * loud, 2600, pan);
        click(at + 0.09, 0.08 * loud, 3100, pan);
      },
    },
    flap: {
      file: 'washing_flap', end: 20, lines: 2, gain: (k) => 0.3 + 0.7 * Math.min(1, k),
      standIn: (at, loud, pan) => noise({ at, dur: 0.09, gain: 0.09 * loud, type: 'bandpass', from: 900, to: 380, q: 0.7, pan }),
    },
    hens: { file: 'hens_scatter', end: 30, again: 1.5, gain: (k) => 0.4 + 0.6 * Math.min(1, k) },
    jar: { file: 'smash_jar', or: 'pot', breaks: true, gain: () => 1.2 },
    // A lamp, a glass, a picture on the wall of a room (Virgil, AD's houses and train); the picture has Hank, SD's chair until he gives it its own.
    lamp: { file: 'smash_lamp', or: 'glass', breaks: true, gain: () => 1 },
    glass: { file: 'smash_glass', breaks: true, gain: () => 1 },
    wood: { file: 'smash_chair', breaks: true, gain: () => 0.55 },
    bush: {
      file: 'bush_shake', end: 25, again: 0.2, gain: (k) => 0.3 + 0.7 * Math.min(1, k),
      standIn: (at, loud, pan) => noise({ at, dur: 0.14, gain: 0.07 * loud, type: 'bandpass', from: 2600, to: 1300, q: 0.6, attack: 0.02, pan }),
    },
    mill: { file: 'mill_creak', end: 35, gain: (k) => 0.3 + 0.7 * Math.min(1, k) },
    // A ball through stiff card, and through canvas (Hank, SD's wave-7-circus): soft, and at most one a moment,
    // because one ball goes through three layers.
    card: {
      file: 'paper_hit', end: 30, again: 0.03, gain: (k) => 0.6 + 0.4 * Math.min(1, k),
      standIn: (at, loud, pan) => noise({ at, dur: 0.05, gain: 0.2 * loud, type: 'bandpass', from: 1500, to: 700, q: 0.9, pan }),
    },
    canvas: { file: 'paper_hit', or: 'card', end: 25, again: 0.03, gain: () => 0.5 },
  };
  const smallLast = {};
  const horseLast = new Map(); // when a horse last pulled, snorted or cried, by "what:id", on the game's clock
  let horseWait = [];
  function horses() {
    if (!horseWait.length) return;
    const all = horseWait.sort((a, b) => a.w.d - b.w.d);
    horseWait = [];
    const played = {};
    for (const h of all) {
      const H = HORSE[h.what];
      played[h.what] = (played[h.what] ?? 0) + 1;
      if (played[h.what] > HORSE_MOST) continue;
      const name = H.file(h.k);
      if (h.wood && SAMPLES[`${name}_wood`] && sample(`${name}_wood`, { gain: h.loud * H.gain(h.k), pan: h.w.pan })) continue;
      if (sample(name, { gain: h.loud * H.gain(h.k), pan: h.w.pan })) continue;
      // Without his file (while they load): a hoof is a low thud, the
      // rest is silent.
      if (h.what !== 'stamp' && h.what !== 'step') continue;
      noise({ dur: 0.07, gain: 0.22 * h.loud * H.gain(h.k), from: 260, to: 70, pan: h.w.pan });
      opts.heard?.push(`horse_${h.what} stand-in`);
    }
  }
  const batch = { worn: new Map(), wornAs: new Set(), dead: new Set(), hurt: new Set(), head: new Map(), cut: new Map(), dripped: false, died: false, struck: false, rang: false, shot: false, key: 1 };
  // What the player's own ball causes: never sooner than the hold after his shot (HOLD, above).
  const hold = Number.isFinite(opts.hold) ? Math.max(0, opts.hold) : HOLD;
  const late = (d) => Math.max(hold, hitDelay(d));

  /** Where a door is heard from: at the ear when the player works it himself, else from the doorway. */
  function atDoor(g, ev) {
    const d = ev.by === undefined ? null : g.doors?.find((o) => o.id === ev.id);
    if (!d) return { gain: 1, pan: 0 };
    const w = place(g, (d.x0 + d.x1) / 2, (d.z0 + d.z1) / 2, 12);
    return { gain: 0.3 + 0.7 * w.k, pan: w.pan };
  }

  // The view's own cheap luck for the stand-in sounds below: it decides nothing in the game.
  let luck = 5;
  const rnd = () => {
    luck = (Math.imul(luck, 1664525) + 1013904223) >>> 0;
    return luck / 4294967296;
  };

  // A cart that rolls: Hank, SD's wheels on the street (`cart_roll`, one file that runs end to start), louder and
  // higher the faster it goes, and the knock of a wheel each 0.85 m. It starts when a cart moves and stops when none
  // does, fading over a tenth of a second both ways. Until his file is in: a low rumble of noise (Wade, GD).
  // A train under way (level 3). Hank, SD's files since 2026-12-26 (assets/sound/wave-3-train): the bed (the
  // car's rumble with the wheels on the rail joints), the wind where a man stands in the open, the engine working
  // up ahead, the whistle, the iron plate between two cars; and for the train of eleven cars the glasses on the
  // dining car's tables and behind the saloon car's bar, a plate breaking (the usual "smash"), a ball into the
  // piano (in "impacts"). Until his files are in, and for any that is missing, my stand-ins of noise and tones
  // play (the glasses and the piano have none). How loud each is where: his numbers, taken as he gave them.
  let rail = null;
  const RAIL_FILES = ['train_bed', 'train_wind', 'train_engine'];
  /** Whether his three loops of the train are in (until then the stand-ins play). */
  const railFiles = () => RAIL_FILES.every((n) => !!bank[n]?.[0]);
  // One of his loops, started where it would be now had it run since the level began (`zero`: where the game's
  // clock stands on the sound's): so the bed, the engine and the glasses are in step with each other, with the
  // drum of the beat test and with the knock the picture gives at a rail joint.
  function railLoop(name, placed, when, zero) {
    const src = ctx.createBufferSource();
    src.buffer = bank[name][0];
    src.loop = true;
    const gn = ctx.createGain();
    gn.gain.value = 0;
    const pan = placed ? ctx.createStereoPanner() : null;
    if (pan) src.connect(gn).connect(pan).connect(around);
    else src.connect(gn).connect(around);
    const len = src.buffer.duration;
    const from = (((when - zero) % len) + len) % len;
    src.start(when, from);
    opts.heard?.push(`${name} loop from ${from.toFixed(2)}`);
    return { src, gn, pan };
  }
  function railStart(g, now, zero) {
    const real = railFiles();
    const when = now + 0.03;
    const noiseLoop = (type, freq, q) => {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      src.loop = true;
      const f = ctx.createBiquadFilter();
      f.type = type;
      f.frequency.value = freq;
      f.Q.value = q;
      const gn = ctx.createGain();
      gn.gain.value = 0;
      src.connect(f).connect(gn).connect(around);
      src.start(when, (freq * 0.0131) % 1.5);
      return { src, gn, pan: null };
    };
    // His loops keep the time of the game's own clock (a rail joint on every beat of the music, 0.6 s): each
    // starts where it would be now had it run since the level began. So the bed and the engine start on the
    // same moment and stay in step with each other, with the drum of the beat test and with the knock the
    // picture gives at a joint. When the game's clock slips against the sound's (it holds a moment at a kill),
    // the wheels and the engine run up to 3 in 100 slower or faster until they are in step again: `rails`.
    const fileLoop = (name, placed) => railLoop(name, placed, when, zero);
    const cars = [...g.level.view.houses].sort((m, n) => m.at[1] - n.at[1]);
    const engine = cars.find((h) => h.plan === 'car-engine') ?? cars[0];
    // The middle of each gap between two cars, where the iron plate lies.
    const gaps = cars.slice(1).map((h, i) => (cars[i].at[1] + (CARS[cars[i].plan]?.len ?? 0) / 2 + h.at[1] - (CARS[h.plan]?.len ?? 0) / 2) / 2);
    // Where the glasses rattle (the laid tables, the bar) and where the piano stands, from the cars' plans.
    const tables = [];
    let piano = null;
    for (const h of cars) {
      const c = CARS[h.plan];
      for (const q of c?.rattle ?? []) tables.push([h.at[0] + q[0], h.at[1] + q[1]]);
      if (c?.piano) piano = [h.at[0] + c.piano[0], c.piano[1], h.at[1] + c.piano[2], h.at[0] + c.piano[3], c.piano[4], h.at[1] + c.piano[5]];
    }
    rail = real
      ? { real, bed: fileLoop('train_bed'), wind: fileLoop('train_wind'), chuff: fileLoop('train_engine', true), rattle: bank.car_rattle?.[0] && tables.length ? fileLoop('car_rattle', true) : null }
      : { real, bed: noiseLoop('lowpass', 150, 0.6), wind: noiseLoop('bandpass', 620, 0.45), chuff: noiseLoop('bandpass', 230, 1.1) };
    Object.assign(rail, { pos: when - zero, seen: when, born: when, rate: 1, k: -1, whistle: g.t + 1.5, blown: false, plate: -9, open: 0, engine: [engine.at[0], engine.at[1] + ENGINE.stack.z], rearZ: cars[cars.length - 1].at[1] + 4, gaps, tables, piano, rang: -9 });
    if (!real) {
      // The stand-in engine's beat, riding on its hiss.
      rail.lfo = ctx.createOscillator();
      rail.lfo.type = 'sawtooth';
      rail.lfo.frequency.value = 10;
      rail.depth = ctx.createGain();
      rail.depth.gain.value = 0;
      rail.lfo.connect(rail.depth).connect(rail.chuff.gn.gain);
      rail.lfo.start();
    }
  }
  function railStop() {
    if (!rail) return;
    const r = rail;
    rail = null;
    const loops = [r.bed, r.wind, r.chuff, r.rattle].filter(Boolean);
    for (const l of loops) l.gn.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
    r.depth?.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
    setTimeout(() => {
      try {
        for (const l of loops) l.src.stop();
        r.lfo?.stop();
      } catch {
        // already stopped
      }
    }, 1200);
  }
  // ---- A place in the mountains (Hank, SD's wave-4-hotel, 2026-12-27): every part of it has its own air, so the
  // ear knows where it is. Four beds run all the while and only their loudness moves: the mountain wind, the same
  // wind squeezed to a moan in the cleft and the slot (gone at the ledge, where the hotel is first seen), the hush
  // under a roof, the close air of the tunnels. Each bed has one side and is short, so two copies play at once:
  // one to the left at its own speed, one to the right started half the loop in and 6 in 100 slower (his rule:
  // the two do not meet the same way twice in minutes). Where the air changes is the level's `air`.
  const BEDS = ['wind_mountain', 'wind_slot', 'hotel_hush', 'tunnel_air'];
  // How much of each bed where he stands (his table), in the order of BEDS.
  const AIR_OF = { open: [1, 0, 0, 0], slot: [0.4, 1, 0, 0], bridge: [1.4, 0, 0, 0], roof: [0.06, 0, 1, 0], cellar: [0, 0, 0.6, 0], tunnel: [0, 0, 0, 1] };
  let peak = null;
  const inRect = (r, x, z) => x >= r[0] && x <= r[2] && z >= r[1] && z <= r[3];
  function airLoop(name, when, twice, start = 0, loop = true) {
    const buf = bank[name]?.[0];
    if (!buf) return null;
    const gn = ctx.createGain();
    gn.gain.value = 0;
    const pan = twice ? null : ctx.createStereoPanner();
    if (pan) gn.connect(pan).connect(around);
    else gn.connect(around);
    const srcs = [];
    for (const [side, rate, from] of twice ? [[-1, 1, 0], [1, 0.94, buf.duration / 2]] : [[0, 1, start]]) {
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = loop;
      src.playbackRate.value = rate;
      if (side) {
        const sp = ctx.createStereoPanner();
        sp.pan.value = side;
        src.connect(sp).connect(gn);
      } else src.connect(gn);
      src.start(when, from);
      srcs.push(src);
    }
    opts.heard?.push(`${name}${loop ? ' loop' : ''}${when > ctx.currentTime + 0.1 ? ` +${(when - ctx.currentTime).toFixed(2)}` : ''}${twice ? ' twice' : ''}${start ? ` from ${start.toFixed(2)}` : ''}`);
    return { srcs, gn, pan };
  }
  function peakStop() {
    if (!peak) return;
    const all = [...Object.values(peak.beds), peak.fountain, peak.clock, peak.engine, peak.pond, peak.hearth].filter(Boolean);
    peak = null;
    for (const l of all) l.gn.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
    setTimeout(() => {
      try {
        for (const l of all) for (const s of l.srcs) s.stop();
      } catch {
        // already stopped
      }
    }, 1200);
  }
  /** Which air he stands in: 'cellar', 'tunnel', 'roof' (under one, above the ground), 'slot', 'bridge' or 'open'. */
  function airAt(g, a) {
    const p = g.player;
    if (a.under && p.y < a.under.below && inRect(a.under.rect, p.x, p.z)) return a.cellar && inRect(a.cellar, p.x, p.z) ? 'cellar' : 'tunnel';
    // As on the train: a ray up from the eye finds a roof or does not (16 m: the lobby is three floors high).
    const roof = raycast(g.world, p.x, p.y + p.eye, p.z, 0, 1, 0, 16);
    if (roof && roof.box.mat !== 'edge') return 'roof';
    if (a.slot?.some((r) => inRect(r, p.x, p.z))) return 'slot';
    if (a.bridge?.some((r) => inRect(r, p.x, p.z))) return 'bridge';
    return 'open';
  }
  /** A thing with a place in such a level: left or right, and how loud at that distance (its height counts). */
  function placed(g, at, reach) {
    const w = place(g, at[0], at[2], reach);
    const d = Math.hypot(w.d, at[1] - (g.player.y + g.player.eye));
    return { pan: w.pan, k: 1 / (1 + (d / reach) * (d / reach)), d2: w.d };
  }
  /** Once a frame in the mountains. */
  function peaks(g, now) {
    const a = g.level.air;
    const p = g.player;
    if (!peak) peak = { beds: {}, fountain: null, clock: null, gust: now + 2 + Math.random() * 4, falling: false, where: null };
    // His files may come in after the level began: each loop starts by itself when its file is in.
    const when = now + 0.03;
    for (const n of BEDS) if (!peak.beds[n]) peak.beds[n] = airLoop(n, when, true);
    if (!peak.fountain && a.fountain) peak.fountain = airLoop('fountain', when, false);
    if (!peak.clock && a.clock) peak.clock = airLoop('clock_tick', when, false);
    if (!peak.engine && a.engine) peak.engine = airLoop('hotel_engine', when, false);
    if (!peak.pond && a.pond) peak.pond = airLoop('garden_pond', when, false);
    if (!peak.hearth && a.hearths?.length) peak.hearth = airLoop('hearth_fire', when, false);
    const where = airAt(g, a);
    if (where !== peak.where) {
      peak.where = where;
      opts.heard?.push(`air ${where}`);
    }
    const mix = AIR_OF[where].slice();
    // At the window in the cliff, the north tunnel's end: the mountain's wind comes in.
    if (where === 'tunnel' && a.window) {
      const k = Math.max(0, 1 - Math.hypot(a.window[0] - p.x, a.window[1] - p.z) / 6);
      mix[0] = 0.5 * k;
      mix[3] = 1 - 0.4 * k;
    }
    // Every change glides over about a second and a half.
    BEDS.forEach((n, i) => peak.beds[n]?.gn.gain.setTargetAtTime(SAMPLES[n].gain * mix[i], now, 0.5));
    const under = where === 'cellar' || where === 'tunnel';
    if (peak.fountain) {
      // The water: at its rim at its own gain, a seventh at 12 m (his reach of 5 m); through a wall a quarter of
      // that (mine), under the ground nothing.
      const w = placed(g, a.fountain, 5);
      peak.fountain.gn.gain.setTargetAtTime(SAMPLES.fountain.gain * w.k * (under ? 0 : where === 'roof' ? 0.25 : 1), now, 0.2);
      peak.fountain.pan.pan.setTargetAtTime(Math.max(-1, Math.min(1, w.pan * 0.8)), now, 0.1);
    }
    if (peak.clock) {
      // The clock: only under the hotel's own roof, growing as he crosses the lobby (his reach of 7 m).
      const w = placed(g, a.clock, 7);
      const inside = where === 'roof' && (!a.house || inRect(a.house, p.x, p.z));
      peak.clock.gn.gain.setTargetAtTime(SAMPLES.clock_tick.gain * w.k * (inside ? 1 : 0), now, 0.2);
      peak.clock.pan.pan.setTargetAtTime(Math.max(-1, Math.min(1, w.pan * 0.8)), now, 0.1);
    }
    // The works of the house (Hank, SD's wave-4-hotel): the engine in the cellar, the winter garden's pond, and one fire at
    // the hearth nearest to him. Each is lower with a wall or a floor between, looked for twice a second.
    if (now >= (peak.look ?? 0)) {
      peak.look = now + 0.5;
      const eye = p.y + p.eye;
      const sees = (at) => clearLine(g.world, p.x, eye, p.z, at[0], at[1], at[2]);
      const off = (at) => Math.hypot(at[0] - p.x, at[1] - eye, at[2] - p.z);
      if (a.engine) peak.engineWall = sees(a.engine) ? 1 : 1 / 3;
      if (a.pond) peak.pondWall = sees(a.pond) ? 1 : 1 / 4;
      if (a.hearths?.length) {
        peak.fire = a.hearths.reduce((best, h) => (off(h) < off(best) ? h : best));
        peak.fireWall = sees(peak.fire) ? 1 : 1 / 4;
      }
    }
    for (const [l, name, at, reach, wall] of [
      [peak.engine, 'hotel_engine', a.engine, 4, peak.engineWall], [peak.pond, 'garden_pond', a.pond, 2.5, peak.pondWall], [peak.hearth, 'hearth_fire', peak.fire, 2.5, peak.fireWall],
    ]) {
      if (!l) continue;
      const w = placed(g, at, reach);
      l.gn.gain.setTargetAtTime(SAMPLES[name].gain * w.k * wall, now, 0.2);
      l.pan.pan.setTargetAtTime(Math.max(-1, Math.min(1, w.pan * 0.8)), now, 0.1);
    }
    // A gust on the bridge and within 5 m of a rim: one every 5 to 11 s, from one side, at 0.6 to 1.0.
    const gusty = where === 'bridge' || (where === 'open' && !a.calm?.some((r) => inRect(r, p.x, p.z)));
    if (!gusty) peak.gust = Math.max(peak.gust, now + 1.5);
    else if (now >= peak.gust) {
      sample('wind_gust', { gain: 0.6 + 0.4 * Math.random(), pan: (Math.random() < 0.5 ? -1 : 1) * 0.67 });
      peak.gust = now + 5 + 6 * Math.random();
    }
    // He has left the edge with nothing under him down to where the canyon takes him: his own fall is heard
    // from here (1.3 s of air going past, built to end with the screen: from the mesa the fall lasts as long).
    if (p.onGround) peak.falling = false;
    else if (!peak.falling && p.alive && p.vy < -4 && Number.isFinite(g.level.gone) && !raycast(g.world, p.x, p.y + 0.2, p.z, 0, -1, 0, p.y - g.level.gone + 1)) {
      peak.falling = true;
      sample('fell_canyon_own');
    }
  }

  // ---- A place by the water (Hank, SD's wave-5-lake, 2026-12-27). The still lake is one bed, as the hotel's: two
  // copies, one to each side. It is loudest within about ten metres of the water and on a bridge, 0.6 of that
  // further inland, 0.15 under a roof. A bird of the morning now and then. The works have places (the level's
  // `ear`): the wheel, the engine (a third of it through a wall), the coppers, the steam let off.
  let lake = null;
  function lakeStop() {
    if (!lake) return;
    const all = [lake.bed, lake.wheel, lake.engine, lake.start, lake.copper].filter(Boolean);
    lake = null;
    for (const l of all) l.gn.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
    setTimeout(() => {
      try {
        for (const l of all) for (const s of l.srcs) s.stop();
      } catch {
        // already stopped
      }
    }, 1200);
  }
  /**
   * The lever of a level's engine (`ear.starts`) is thrown: it gets going for five seconds, and to the sample where that ends
   * its own loop begins, on the next stroke (Hank, SD's wave-16-ways). Both through the same knob, so the place's
   * loudness, the wall and the way he walks bear on both alike.
   */
  function engineOn(g) {
    if (!lake?.cold) return;
    lake.cold = false;
    const now = ctx.currentTime;
    const at = g.level.ear.engine;
    lake.start = airLoop('engine_start', now, false, 0, false);
    if (!lake.start) return; // its file is not in: the loop alone, by itself (waters)
    lake.start.gn.gain.value = SAMPLES.engine_start.gain * placed(g, at, 6).k;
    lake.engine = airLoop('steam_engine', now + 5, false);
  }
  /** Once a frame by the water. */
  function waters(g, now) {
    const p = g.player;
    const e = g.level.ear ?? {};
    if (!lake) lake = { bed: null, wheel: null, engine: null, start: null, cold: !!e.starts && !g.pulls.find((q) => q.id === e.starts)?.done, copper: null, bird: now + 3 + Math.random() * 5, steam: now + 6 + Math.random() * 8, look: 0, near: true, roof: false, wall: 1 };
    // His files come in after the level began: each loop starts by itself when its file is in.
    const when = now + 0.03;
    if (!lake.bed) lake.bed = airLoop('lake_bed', when, true);
    if (!lake.wheel && e.wheel) lake.wheel = airLoop('water_wheel', when, false);
    if (!lake.engine && e.engine && !lake.cold) lake.engine = airLoop('steam_engine', when, false);
    if (!lake.copper && e.coppers?.length) lake.copper = airLoop('copper_boil', when, false);
    const eye = p.y + p.eye;
    // Where he stands, looked at twice a second: under a roof, by the water, with the engine in sight.
    if (now >= lake.look) {
      lake.look = now + 0.5;
      const roof = raycast(g.world, p.x, eye, p.z, 0, 1, 0, 16);
      lake.roof = !!roof && roof.box.mat !== 'edge';
      const wy = g.level.water.y;
      let near = p.wet > 0;
      // Open water within nine metres: a look down at eight places round him finds nothing over the lake.
      for (let k = 0; k < 8 && !near; k++) if (!raycast(g.world, p.x + Math.sin((k * Math.PI) / 4) * 9, wy + 8, p.z + Math.cos((k * Math.PI) / 4) * 9, 0, -1, 0, 8.3)) near = true;
      lake.near = near;
      if (e.engine) lake.wall = clearLine(g.world, p.x, eye, p.z, e.engine[0], e.engine[1], e.engine[2]) ? 1 : 1 / 3;
    }
    if (lake.bed) lake.bed.gn.gain.setTargetAtTime(SAMPLES.lake_bed.gain * (lake.roof ? 0.15 : lake.near ? 1 : 0.6), now, 0.5);
    const loopAt = (l, name, at, reach, k = 1) => {
      if (!l) return;
      const w = placed(g, at, reach);
      l.gn.gain.setTargetAtTime(SAMPLES[name].gain * w.k * k, now, 0.2);
      l.pan.pan.setTargetAtTime(Math.max(-1, Math.min(1, w.pan * 0.8)), now, 0.1);
    };
    loopAt(lake.wheel, 'water_wheel', e.wheel, 6);
    loopAt(lake.engine, 'steam_engine', e.engine, 6, lake.wall);
    loopAt(lake.start, 'engine_start', e.engine, 6, lake.wall);
    if (lake.copper) {
      // One boil, at the copper nearest to him.
      let best = e.coppers[0];
      for (const c of e.coppers) if (Math.hypot(c[0] - p.x, c[1] - eye, c[2] - p.z) < Math.hypot(best[0] - p.x, best[1] - eye, best[2] - p.z)) best = c;
      loopAt(lake.copper, 'copper_boil', best, 4);
    }
    if (now >= lake.bird) {
      sample('lake_bird', { gain: (0.5 + 0.5 * Math.random()) * (lake.roof ? 0.3 : 1), pan: (Math.random() < 0.5 ? -1 : 1) * 0.67 });
      lake.bird = now + 6 + 8 * Math.random();
    }
    if (e.steam && now >= lake.steam) {
      const w = placed(g, e.steam, 12);
      sample('steam_off', { gain: w.k, pan: w.pan });
      lake.steam = now + 9 + 11 * Math.random();
    }
  }
  // ---- A fair (Hank, SD's wave-7-circus, 2026-12-27): the carousel, the big wheel and the clockwork each turn where
  // they stand (the level's `ear`), and in the big tent the canvas breathes round him. The carousel's organ plays The card
  // parade (Robin's pick of three, 2026-12-27): full beside it, faint and dull from anywhere else on the grounds.
  const ORGAN = { reach: 20, least: 0.12, near: 8000, far: 2500, away: 60, indoors: 0.5 }; // Hank, SD's numbers; `indoors` is mine
  let fair = null;
  function fairStop() {
    if (!fair) return;
    const all = [fair.carousel, fair.organ, fair.creak, fair.clocks, fair.canvas].filter(Boolean);
    fair = null;
    for (const l of all) l.gn.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
    setTimeout(() => {
      try {
        for (const l of all) for (const s of l.srcs) s.stop();
      } catch {
        // already stopped
      }
    }, 1200);
  }
  /** Once a frame at the fair. */
  function fairground(g, now) {
    const p = g.player;
    const e = g.level.ear;
    if (!fair) fair = { carousel: null, organ: null, dull: null, look: 0, roof: false, creak: null, clocks: null, canvas: null };
    // His files come in after the level began: each loop starts by itself when its file is in.
    const when = now + 0.03;
    if (!fair.carousel && e.carousel) fair.carousel = airLoop('carousel', when, false);
    if (!fair.organ && e.carousel) {
      fair.organ = airLoop('circus_organ', when, false);
      if (fair.organ) {
        fair.dull = ctx.createBiquadFilter();
        fair.dull.type = 'lowpass';
        fair.dull.frequency.value = ORGAN.far;
        fair.organ.gn.disconnect();
        fair.organ.gn.connect(fair.dull).connect(fair.organ.pan);
      }
    }
    if (!fair.creak && e.bigwheel) fair.creak = airLoop('wheel_creak', when, false);
    if (!fair.clocks && e.clocks?.length) fair.clocks = airLoop('clockwork', when, false);
    if (!fair.canvas && e.tent) fair.canvas = airLoop('canvas', when, true);
    const at = (l, name, spot, reach) => {
      if (!l) return;
      const w = placed(g, spot, reach);
      l.gn.gain.setTargetAtTime(SAMPLES[name].gain * w.k, now, 0.2);
      l.pan.pan.setTargetAtTime(Math.max(-1, Math.min(1, w.pan * 0.8)), now, 0.1);
    };
    at(fair.carousel, 'carousel', e.carousel, 7);
    if (fair.organ) {
      const d = Math.hypot(e.carousel[0] - p.x, e.carousel[2] - p.z);
      // Under another roof than the carousel's own it comes through the wall. Looked at twice a second.
      if (now >= fair.look) {
        fair.look = now + 0.5;
        fair.roof = d > 9 && (covered(g) || !!e.indoors?.some((r) => inRect(r, p.x, p.z)));
      }
      const w = placed(g, e.carousel, ORGAN.reach);
      const in_ = fair.roof ? ORGAN.indoors : 1;
      fair.organ.gn.gain.setTargetAtTime(SAMPLES.circus_organ.gain * Math.max(ORGAN.least, w.k) * in_ * (sung ? givesWay(d) : 1), now, 0.3);
      fair.organ.pan.pan.setTargetAtTime(Math.max(-1, Math.min(1, w.pan * 0.8)), now, 0.1);
      fair.dull.frequency.setTargetAtTime(ORGAN.near * (ORGAN.far / ORGAN.near) ** Math.min(1, d / ORGAN.away) * in_, now, 0.3);
    }
    at(fair.creak, 'wheel_creak', e.bigwheel, 9);
    if (fair.clocks) {
      // One machine is heard: the nearest.
      const far = (c) => Math.hypot(c[0] - p.x, c[1] - p.y - p.eye, c[2] - p.z);
      at(fair.clocks, 'clockwork', e.clocks.reduce((a, b) => (far(b) < far(a) ? b : a)), 5);
    }
    if (fair.canvas) fair.canvas.gn.gain.setTargetAtTime(inRect(e.tent, p.x, p.z) ? SAMPLES.canvas.gain : 0, now, 0.5);
  }
  // ---- The show in a great tent (Hank, SD's wave-12-show, 2026-12-28; how each plays: its NOTES.md): the tent's own air
  // and the audience's murmur while he is in it, the rings that burn, the winch while the swings come down, the air
  // going by on a swing. What happens once is in PLAY below (show, lit, swing, burn, land).
  let tent = null;
  const GASP = 5; // metres a second downward before the audience draws its breath
  function tentStop() {
    if (!tent) return;
    const all = [tent.air, tent.bed, tent.winch, tent.wind, ...tent.fires, ...tent.mares.map((m) => m?.l)].filter(Boolean);
    tent = null;
    for (const l of all) l.gn.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
    setTimeout(() => {
      try {
        for (const l of all) for (const s of l.srcs) s.stop();
      } catch {
        // already stopped
      }
    }, 1200);
  }
  const inTent = (g) => !!g.level.ear?.grand && inRect(g.level.ear.grand, g.player.x, g.player.z);
  /** The audience is heard best when it is a show: not while anybody has him in sight. */
  const quietHouse = (g) => inTent(g) && !g.enemies.some((e) => e.alive && e.state === 'combat' && Math.hypot(e.x - g.player.x, e.z - g.player.z) < 45);
  /**
   * The horses and the lions (Hank, SD's wave-14-acts): they go by the picture's clock `t`, so each hoof falls as it is seen.
   * One loop for each horse, begun where her stride is; one growl now and then, from the lion nearest to him.
   */
  function theActs(g, now, t, inside, cx, cz) {
    const p = g.player;
    const M = ACTS.mares;
    for (let i = 0; i < M.late.length; i++) {
      let m = tent.mares[i];
      if (!m && !inside) continue;
      const [x, z] = mareAt(i, t);
      const w = placed(g, [cx + x, 0.9, cz + z], 7);
      const far = Math.hypot(cx + x - p.x, cz + z - p.z);
      const long = bank.mare_canter?.[0]?.duration;
      if (!long) return;
      const strides = Math.round(long / M.stride);
      const want = (at) => ((((at / M.stride + M.apart * i) % strides) + strides) % strides) * M.stride;
      if (m) {
        // How far the loop is from where her feet are; begun again when that shows, while she is far off or a round later.
        const off = want(t) - ((m.from + now - m.at) % long);
        const apart = Math.abs(off - long * Math.round(off / long));
        if (apart < 0.1) m.since = now;
        else if (now - m.at > 2 && (w.k < 0.3 || now - m.since > M.every)) {
          m.l.gn.gain.setTargetAtTime(0, now, 0.03);
          for (const s of m.l.srcs) s.stop(now + 0.2);
          m = null;
        }
      }
      if (!m) {
        const from = want(t + 0.03);
        const l = airLoop('mare_canter', now + 0.03, false, from);
        if (!l) return;
        m = tent.mares[i] = { l, from, at: now + 0.03, since: now };
      }
      m.l.gn.gain.setTargetAtTime(inside ? SAMPLES.mare_canter.gain * w.k * Math.min(1, Math.max(0, (25 - far) / 5)) : 0, now, 0.1);
      m.l.pan.pan.setTargetAtTime(Math.max(-1, Math.min(1, w.pan * 0.8)), now, 0.06);
    }
    if (!inside || now < tent.growl) return;
    // The lion nearest to him, as he begins to crouch: loudest just before he springs.
    let best = null;
    for (const i of [0, 1]) {
      const [x, since] = lionAt(i, t);
      const d = Math.hypot(cx + x - p.x, cz - p.z);
      if (!best || d < best.d) best = { d, since, at: [cx + x, ACTS.lions.y + 0.6, cz] };
    }
    if (best.d > 25 || best.since > 0.1) return;
    const w = placed(g, best.at, 9);
    if (sample('lion_growl', { land: (peak) => Math.max(0, 0.7 - best.since - peak), gain: w.k, pan: w.pan })) tent.growl = now + 9 + 9 * Math.random();
  }
  function bigTent(g, now, t) {
    const p = g.player;
    if (!tent) tent = { air: null, bed: null, dull: null, winch: null, wind: null, fires: [null, null], loud: 0, moving: false, side: 0, ooh: 0, seen: new Set(), gasped: false, mares: [], growl: now + 3 + 6 * Math.random() };
    const when = now + 0.03;
    if (!tent.air) tent.air = airLoop('tent_air', when, true);
    if (!tent.bed) {
      tent.bed = airLoop('crowd_bed', when, true);
      if (tent.bed) {
        tent.dull = ctx.createBiquadFilter();
        tent.dull.type = 'lowpass';
        tent.dull.frequency.value = 900;
        tent.bed.gn.disconnect();
        tent.bed.gn.connect(tent.dull).connect(around);
      }
    }
    const e = g.level.ear.grand;
    const inside = inTent(g);
    // Outside, from about 20 m, a fifth of the murmur comes through the canvas.
    const away = Math.hypot(Math.max(e[0] - p.x, 0, p.x - e[2]), Math.max(e[1] - p.z, 0, p.z - e[3]));
    if (tent.air) tent.air.gn.gain.setTargetAtTime(inside ? SAMPLES.tent_air.gain : 0, now, 0.5);
    if (tent.bed) {
      tent.bed.gn.gain.setTargetAtTime(SAMPLES.crowd_bed.gain * (inside ? 1 : 0.2 * Math.max(0, 1 - away / 20)) * (now < tent.loud ? 0.33 : 1), now, now < tent.loud ? 0.2 : 1);
      tent.dull.frequency.setTargetAtTime(inside ? 18000 : 900, now, 0.4);
    }
    theActs(g, now, t, inside, (e[0] + e[2]) / 2, (e[1] + e[3]) / 2);
    // The two rings that burn nearest.
    const lit = [];
    g.show.fires.forEach((f, i) => {
      if (!f.lit) return;
      const d = g.level.show.fires[i];
      lit.push([Math.hypot(d.x - p.x, d.y - p.y - p.eye, d.z - p.z), d]);
    });
    lit.sort((a, b) => a[0] - b[0]);
    for (const n of [0, 1]) {
      if (!tent.fires[n] && lit[n]) tent.fires[n] = airLoop('ring_fire', when + n * 0.4, false);
      const l = tent.fires[n];
      if (!l) continue;
      const w = lit[n] ? placed(g, [lit[n][1].x, lit[n][1].y, lit[n][1].z], 6) : { k: 0, pan: 0 };
      l.gn.gain.setTargetAtTime(SAMPLES.ring_fire.gain * w.k, now, 0.2);
      l.pan.pan.setTargetAtTime(Math.max(-1, Math.min(1, w.pan * 0.8)), now, 0.1);
    }
    // The winch, for as long as the swings come down.
    const moving = g.show.on && g.show.swings.some((s) => s.up > 0);
    if (moving && !tent.winch) tent.winch = airLoop('winch', when, false);
    const top = place(g, (e[0] + e[2]) / 2, (e[1] + e[3]) / 2, 30);
    if (tent.winch) {
      tent.winch.gn.gain.setTargetAtTime(moving ? SAMPLES.winch.gain * top.k : 0, now, 0.05);
      tent.winch.pan.pan.setTargetAtTime(top.pan * 0.6, now, 0.1);
    }
    if (tent.moving && !moving && g.show.on) sample('winch_stop', { gain: top.k, pan: top.pan * 0.6 });
    tent.moving = moving;
    // The air going by: v is his speed against the most he reaches on it.
    const on = p.swing ? g.level.show.swings[p.swing.i] : null;
    if (on && !tent.wind) tent.wind = airLoop('swing_air', when, false);
    if (tent.wind) {
      const v = on ? Math.min(1, Math.abs(g.show.swings[p.swing.i].w) / Math.sqrt((2 * PLAYER.gravity * (1 - Math.cos(on.wide))) / on.rope)) : 0;
      tent.wind.gn.gain.setTargetAtTime(SAMPLES.swing_air.gain * v * v, now, on ? 0.1 : 0.27);
      if (on) for (const s of tent.wind.srcs) s.playbackRate.setTargetAtTime(0.75 + 0.5 * v, now, 0.1);
    }
    // He falls: they draw breath, once.
    if (p.onGround || p.swing) tent.gasped = false;
    else if (!tent.gasped && inside && g.show.on && p.leap && p.vy < -GASP) {
      tent.gasped = true;
      sample('crowd_gasp');
    }
  }

  // ---- An old mission with its wells (Hank, SD's wave-13-wells, 2026-12-28): the church's air, the court's, a drop in the well.
  let mission = null;
  function missionStop() {
    if (!mission) return;
    const all = [mission.church, mission.court].filter(Boolean);
    mission = null;
    for (const l of all) l.gn.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
    setTimeout(() => {
      try {
        for (const l of all) for (const s of l.srcs) s.stop();
      } catch {
        // already stopped
      }
    }, 1200);
  }
  function wells(g, now) {
    const p = g.player;
    const e = g.level.ear;
    if (!mission) mission = { church: null, court: null, drop: now + 6 };
    for (const n of ['church', 'court']) {
      if (!mission[n]) mission[n] = airLoop(`${n}_air`, now + 0.03, true);
      mission[n]?.gn.gain.setTargetAtTime(inRect(e[n], p.x, p.z) ? SAMPLES[`${n}_air`].gain : 0, now, 0.4);
    }
    if (now < mission.drop) return;
    mission.drop = now + 5 + Math.random() * 7;
    const near = e.wells.reduce((a, b) => (Math.hypot(b[0] - p.x, b[2] - p.z) < Math.hypot(a[0] - p.x, a[2] - p.z) ? b : a));
    const w = placed(g, near, 4);
    if (w.k > 0.06) sample('well_drop', { gain: w.k, pan: w.pan });
  }

  // ---- Inside a hill (Hank, SD's wave-15-mine, 2026-12-28): a draught through the tunnels and the timber's ticks. The
  // level's `ear.mine` is [west, north, east, south]; it is open to the south and the north. From nothing at the mouth to
  // all of it DEEP metres in, and the night outside the other way; the song steps back to half in there.
  const DEEP = 8;
  let hill = null;
  function hillStop() {
    if (!hill) return;
    const l = hill.air;
    hill = null;
    wind?.g.gain.setTargetAtTime(SAMPLES[`street_${air}`]?.gain ?? 0.035, ctx.currentTime, 0.12);
    if (!l) return;
    l.gn.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
    setTimeout(() => {
      try {
        for (const s of l.srcs) s.stop();
      } catch {
        // already stopped
      }
    }, 1200);
  }
  /** How far into the hill he is: 0 out of doors to 1. */
  const inHill = (g) => {
    const e = g?.level.ear?.mine;
    const p = g?.player;
    if (!e || p.x < e[0] || p.x > e[2]) return 0;
    return Math.max(0, Math.min(1, Math.min(p.z - e[1], e[3] - p.z) / DEEP));
  };
  function mine(g, now) {
    if (!hill) hill = { air: null, k: -1 };
    if (!hill.air) {
      hill.air = airLoop('mine_air', now + 0.03, true);
      if (hill.air) hill.k = -1;
    }
    const k = inHill(g);
    if (Math.abs(k - hill.k) < 0.01) return;
    hill.k = k;
    hill.air?.gn.gain.setTargetAtTime(SAMPLES.mine_air.gain * k, now, 0.25);
    wind?.g.gain.setTargetAtTime((SAMPLES[`street_${air}`]?.gain ?? 0.035) * (1 - k), now, 0.25);
  }

  // ---- A graveyard, its crypts, the dungeon under it and the church (Hank, SD's wave-19, 2026-12-28; how each plays:
  // its NOTES.md): an air of its own for each, an organist until he falls, and now and then a small thing far off.
  // The level's `ear.graves`: { face (the hill's face, z), church [w, n, e, s], floor (the church's, m), vault (z: behind it lies the
  // hall under the altar), low (m: under it the lower dungeon), shuts (the gate
  // that falls shut behind him), stair [z, y] (the foot of the one up to the terrace), organ [x, y, z], organist, turnkey (two men's ids), gates: [[x, y, z]] }.
  // The hall under the altar has the crypts' air: a creak there must be a lid (Hank, SD, 2026-12-29).
  const AIRS = { hill: 'graves_air', crypt: 'cata_air', low: 'deep_air', hall: 'cata_air', nave: 'nave_air' };
  let dead = null;
  function deadStop() {
    if (!dead) return;
    const all = [...Object.values(dead.airs), dead.organ].filter(Boolean);
    dead = null;
    around?.gain.setTargetAtTime(opts.place ?? 1, ctx.currentTime, 0.1);
    for (const l of all) l.gn.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
    setTimeout(() => {
      try {
        for (const l of all) for (const s of l.srcs) s.stop();
      } catch {
        // already stopped
      }
    }, 1200);
  }
  /** Which of its places he is in. */
  const ward = (g, p = g.player) => {
    const e = g.level.ear.graves;
    if (p.y < e.low) return 'low';
    if (p.y > e.floor - 1.5 && inRect(e.church, p.x, p.z)) return 'nave';
    if (p.z < e.vault && p.y < e.floor - 1.5) return 'hall';
    return p.y < e.floor - 10 || (p.z < e.face && caveAt(g, p)) ? 'crypt' : 'hill';
  };
  const gateShut = (g) => !g.doors.find((d) => d.id === g.level.ear.graves.shuts)?.open;
  const playing = (g) => !!g.enemies.find((o) => o.id === g.level.ear.graves.organist)?.alive;
  const longStair = (p) => Math.abs(p.x) < 4 && p.z < 20 && p.z > -18 && p.y > 5; // from the lower dungeon up into the church
  /** How far he is up from height `lo` to height `hi` (m) on the great stair to the terrace: 0 to 1. */
  const upHill = (e, p, lo, hi) => (p.z < e.stair[0] ? Math.max(0, Math.min(1, (p.y - e.stair[1] - lo) / (hi - lo))) : 0);
  /**
   * How loud the organist is where he stands (of his file's gain), and how thin: 0 to 1. Never where a song plays: the two are in
   * different keys (Hank, SD, 2026-12-29: the table in the songs' NOTES.md).
   */
  function organAt(g, where) {
    const e = g.level.ear.graves;
    const p = g.player;
    const w = placed(g, e.organ, 30);
    if (where === 'nave') return { k: Math.max(0.25, w.k), pan: w.pan, thin: 0 };
    if (where === 'hill') return { k: gateShut(g) ? upHill(e, p, 3.5, 5.5) * (0.12 + 0.18 * Math.max(0, 1 - Math.max(0, w.d2 - 14) / 60)) : 0.3, pan: w.pan, thin: 1 };
    // Under the ground only the long stair up lets it down to him.
    const up = Math.max(0, Math.min(1, (p.y - 6) / 14));
    return where === 'crypt' && longStair(p) && dead.up !== null && ctx.currentTime - dead.up > 1 ? { k: 0.2 + 0.4 * up, pan: 0, thin: 1 - up } : { k: 0, pan: 0, thin: 1 };
  }
  function graves(g, now) {
    const e = g.level.ear.graves;
    const p = g.player;
    if (!dead) dead = { airs: {}, organ: null, low: null, fell: null, thing: now + 9, far: now + 14, keys: 0, rose: -9, breath: -9, up: null, played: false };
    const when = now + 0.03;
    const where = ward(g);
    dead.where = where;
    for (const file of new Set(Object.values(AIRS))) {
      const on = AIRS[where] === file;
      if (!dead.airs[file] && on) dead.airs[file] = airLoop(file, when, true);
      dead.airs[file]?.gn.gain.setTargetAtTime(on ? SAMPLES[file].gain : 0, now, 0.7);
    }
    dead.up = where === 'crypt' && longStair(p) ? dead.up ?? now : null;
    // The breath behind him: all else half as loud while it lasts.
    around.gain.setTargetAtTime((opts.place ?? 1) * (now - dead.breath < 2.6 ? 0.45 : 1), now, 0.12);
    // The organist.
    const plays = playing(g);
    dead.played ||= plays;
    if (plays && !dead.organ && bank.organ_loft?.[0]) {
      dead.organ = airLoop('organ_loft', when, false);
      // Through the walls only its low half comes: a filter before the place's own knob.
      dead.low = ctx.createBiquadFilter();
      dead.low.type = 'lowpass';
      dead.low.frequency.value = 700;
      dead.organ.pan.disconnect();
      dead.organ.pan.connect(dead.low).connect(master);
    }
    const o = plays ? organAt(g, where) : { k: 0, pan: 0, thin: 0 };
    if (dead.organ) {
      dead.organ.gn.gain.setTargetAtTime(SAMPLES.organ_loft.gain * o.k, now, plays ? 0.35 : 0.03);
      dead.organ.pan.pan.setTargetAtTime(o.pan * 0.8, now, 0.1);
      dead.low.frequency.setTargetAtTime(o.thin > 0.5 ? 700 : 9000, now, 0.5);
    }
    if (dead.played && !plays && dead.fell === null) {
      dead.fell = now;
      const w = placed(g, e.organ, 40);
      if (where === 'nave' && p.y > e.floor - 2) sample('organ_stop', { gain: Math.max(0.4, w.k), pan: w.pan });
    }
    // The turnkey's ring of keys: he is heard before he is seen.
    const keys = g.enemies.find((q) => q.id === e.turnkey);
    if (keys?.alive && keys.state !== 'combat' && Math.hypot(keys.x - keys.px, keys.z - keys.pz) > 0.002 && now > dead.keys) {
      dead.keys = now + 1.05;
      const w = placed(g, [keys.x, keys.y + 1, keys.z], 12);
      if (w.k > 0.08 && Math.abs(keys.y - p.y) < 4) sample('keys_ring', { gain: w.k, pan: w.pan });
    }
    // The small things far off. Never in a fight, and no stone moves just after a man got up: it must stay a stone.
    if (g.enemies.some((q) => q.alive && q.state === 'combat' && q.hasLos)) return;
    const round = (near, far) => {
      const a = p.yaw + Math.PI + (Math.random() - 0.5) * 2.4 + (Math.random() < 0.3 ? Math.PI : 0);
      const d = near + Math.random() * (far - near);
      return [p.x - Math.sin(a) * d, p.y + 1 + Math.random() * 2, p.z - Math.cos(a) * d];
    };
    const far = (name, at, reach) => {
      const w = placed(g, at, reach);
      sample(name, { gain: w.k, pan: w.pan });
    };
    if (now > dead.thing) {
      if (where === 'hill') {
        dead.thing = now + 20 + Math.random() * 30;
        const at = round(20, 34);
        far('crow_far', [at[0], at[1] + 5, at[2]], 25);
      } else if (where === 'crypt' && now - dead.rose > 5) {
        dead.thing = now + 25 + Math.random() * 25;
        far('stone_shift', round(6, 12), 12);
      } else if (where === 'low') {
        dead.thing = now + 20 + Math.random() * 25;
        far('chain_far', round(10, 20), 14);
      }
    }
    if (now > dead.far && where === 'hill') {
      dead.far = now + 15 + Math.random() * 20;
      far('gate_far', e.gates[Math.floor(Math.random() * e.gates.length)], 40);
    }
  }
  /**
   * Which of the level's songs goes with where he is (`songs`, by the names of `ward`), and how much of it steps back. None on the road till the
   * gates have shut behind him; none in the church while the organist plays, nor for six seconds after he fell; gone on the stairs up to where
   * he is heard; low while the undertaker lies in a coffin, for one must hear the lid (Hank, SD, 2026-12-29).
   */
  function songHere(g) {
    const S = g.level.songs;
    const e = g.level.ear.graves;
    const p = g.player;
    const now = ctx.currentTime;
    const where = ward(g);
    const plays = playing(g);
    const all = [...new Set(Object.values(S))];
    if ((where === 'hill' && !gateShut(g)) || (where === 'nave' && (plays || (dead?.fell && now - dead.fell < 6)))) return { name: null, soon: S[where], all, back: 0 };
    const pell = g.enemies.find((q) => q.fight?.kind === 'coffins');
    const back = plays && where === 'hill' ? upHill(e, p, 1, 3.5) : plays && where === 'crypt' && longStair(p) ? 1 : pell?.alive && pell.hid ? 0.67 : dead && now - dead.breath < 2.6 ? 0.5 : 0;
    return { name: S[where], soon: null, all, back };
  }
  // He must have been three seconds in a new place before its song takes the other's place (Hank, SD).
  const STAYS = 3;
  let chosen = { on: null, next: null, since: 0 };
  function settled(name) {
    const now = ctx.currentTime;
    if (!name || !chosen.on || name === chosen.on) chosen = { on: name, next: null, since: 0 };
    else if (chosen.next !== name) chosen = { on: chosen.on, next: name, since: now };
    else if (now - chosen.since >= STAYS) chosen = { on: name, next: null, since: 0 };
    return chosen.on;
  }
  /** A sound whose place must be told by the ear alone, front from back too: one of the undertaker's lids. */
  function around3(g, name, at, gain) {
    const bufs = bank[name];
    if (!bufs?.length) return false;
    const i = Math.floor(Math.random() * bufs.length);
    if (!bufs[i]) return false;
    const p = g.player;
    const [dx, dy, dz] = [at[0] - p.x, at[1] - p.y - p.eye, at[2] - p.z];
    const src = ctx.createBufferSource();
    src.buffer = bufs[i];
    const gn = ctx.createGain();
    gn.gain.value = SAMPLES[name].gain * gain;
    const pn = ctx.createPanner();
    pn.panningModel = 'HRTF';
    pn.rolloffFactor = 0;
    const [c, s] = [Math.cos(p.yaw), Math.sin(p.yaw)];
    const l = Math.hypot(dx, dy, dz) || 1;
    pn.positionX.value = (dx * c - dz * s) / l;
    pn.positionY.value = dy / l;
    pn.positionZ.value = (dx * s + dz * c) / l;
    src.connect(gn).connect(pn).connect(master);
    src.start();
    opts.heard?.push(`${name} ${i + 1} round him`);
    return true;
  }

  // ---- A town under a dam, dry and then drowned (Hank, SD's wave-18, 2026-12-28; how each plays: its NOTES.md): the air of the
  // valley, the dam that leaks and cracks, thunder a long way off; the dam breaks; the flood's own air, the church bell the water
  // moves, the scow, and the diver's bubbles. The level's `ear.dam`: { foot (z), top (m), across (half its width), y (its foot),
  // crack [y0, y1], belfry [x, y, z], sluice [x, y, z] }.
  let vale = null;
  const BREAKS = 2; // seconds into dam_break where it lets go
  function valeStop() {
    if (!vale) return;
    const v = vale;
    vale = null;
    for (const s of v.gone) breakOff(s, 0.4);
    const all = Object.values(v.air).filter(Boolean);
    for (const l of all) l.gn.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
    setTimeout(() => {
      try {
        for (const l of all) for (const s of l.srcs) s.stop();
      } catch {
        // already stopped
      }
    }, 1200);
  }
  function valley(g, now) {
    const D = g.level.ear.dam;
    const p = g.player;
    const f = g.flood;
    if (!vale) vale = { air: {}, gone: [], look: 0, roof: false, crack: now + 5, thunder: now + 25 + Math.random() * 30, bell: now + 8, pole: 0, broke: f.stage ? -99 : null, scow: 0, back: 0, lost: false };
    const v = vale;
    const dry = f.stage === 0;
    if (now >= v.look) {
      v.look = now + 0.4;
      v.roof = covered(g);
    }
    /** One of its loops at this loudness (0: not wanted; it starts by itself when its file is in). */
    const bed = (name, k, { twice = false, pan = 0, slow = 0.5 } = {}) => {
      if (!v.air[name] && k > 0) v.air[name] = airLoop(name, now + 0.03, twice);
      const l = v.air[name];
      if (!l) return;
      l.gn.gain.setTargetAtTime(SAMPLES[name].gain * k, now, slow);
      l.pan?.pan.setTargetAtTime(Math.max(-1, Math.min(1, pan * 0.8)), now, 0.1);
    };
    const under = g.water && p.y + p.eye < g.water.y;
    bed('valley_air', v.broke !== null || f.fuse !== null ? 0 : v.roof ? 0.25 : 1, { twice: true, slow: 0.7 });
    const up = v.broke === null ? 0 : Math.max(0, Math.min(1, (now - v.broke - 5) / 3)); // it is a river seven seconds and a half into the file
    bed('flood_air', up * (under ? 0.4 : v.roof ? 0.6 : 1), { twice: true });
    // The dam: water through it, timber under its load.
    const face = [Math.max(-D.across, Math.min(D.across, p.x)), D.y, D.foot];
    const w = placed(g, face, 14);
    bed('dam_air', !dry ? 0 : p.y > D.top - 3 && p.z < D.foot + 4 ? 1 / 3 : w.k > 0.02 ? w.k : 0, { pan: w.pan, slow: 0.2 });
    if (dry && now >= v.crack) {
      v.crack = now + (f.fuse !== null ? 0.9 + Math.random() * 0.9 : 7 + Math.random() * 11);
      const at = placed(g, [(Math.random() * 2 - 1) * D.across * 0.5, D.crack[0] + Math.random() * (D.crack[1] - D.crack[0]), D.foot], 20);
      if (at.k > 0.06) sample('dam_crack', { gain: at.k, pan: at.pan });
    }
    if (dry && f.fuse === null && now >= v.thunder) {
      v.thunder = now + 40 + Math.random() * 50;
      sample('thunder_far', { gain: v.roof ? 0.5 : 1, pan: Math.random() * 1.2 - 0.6 });
    }
    if (!dry && f.stands && now >= v.bell) {
      v.bell = now + 6 + Math.random() * 9;
      const at = placed(g, D.belfry, 30);
      if (at.k > 0.05) sample('bell_drown', { gain: at.k, pan: at.pan });
    }
    // The scow: the water along her side by her speed, and a push of the pole every three or four seconds.
    const boat = g.lifts.find((l) => l.def.look === 'scow');
    const go = boat?.moving ? Math.min(1, boat.v / boat.def.speed) : 0;
    const mine = go > 0 && riding(g) === boat;
    const at = boat && !mine ? placed(g, [boat.x, boat.y, boat.z], 14) : { k: 1, pan: 0 };
    bed('scow_drift', go * at.k, { pan: at.pan, slow: 0.25 });
    if (go > 0.3 && now >= v.pole) {
      v.pole = now + 3 + Math.random();
      sample('scow_pole', { gain: at.k, pan: at.pan });
    }
    v.scow = go;
    // The man under water: it is how one follows him. Out a moment before he comes up.
    const him = g.enemies.find((e) => e.alive && e.under);
    const q = him && him.fight?.posts[him.fight.at]?.edge;
    const near = him && him.fight.gone < 0.3 && Math.hypot(q[0] - him.x, q[1] - him.z) < 2;
    const b = him ? placed(g, [him.x, g.water.y, him.z], 18) : null;
    bed('tarr_bubbles', him && !near ? Math.max(0.25, b.k) : 0, { pan: b?.pan ?? 0, slow: him ? 0.06 : 0.03 });
    // No song from the fuse on; it comes back with the scow. Lower while he is under, so that the bubbles are heard.
    const lost = f.fuse !== null || (!dry && f.stage === 1 && boat && boat.k === 0 && !boat.moving && !g.pulls.find((o) => o.id === g.level.flood.then)?.done);
    v.lost = !!lost;
    v.back = him ? 0.5 : 0;
  }

  // ---- A town on a cliff in the snow (Hank, SD's wave-11-snow, 2026-12-27): the thick of the cloud below, the wind over it,
  // the rope's hum while he rides the cable cart, the ore cart's wheels on their irons, and the air in the great hall.
  let snow = null;
  function snowStop() {
    if (!snow) return;
    const all = [snow.cloud, snow.wind, snow.cable, snow.hall, snow.ore, snow.rock].filter(Boolean);
    grind(0);
    snow = null;
    for (const l of all) l.gn.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
    setTimeout(() => {
      try {
        for (const l of all) for (const s of l.srcs) s.stop();
      } catch {
        // already stopped
      }
    }, 1200);
  }
  /** Is there anything but sky over his head? */
  const covered = (g) => {
    const p = g.player;
    const h = raycast(g.world, p.x, p.y + p.eye, p.z, 0, 1, 0, 40);
    return !!h && h.box.mat !== 'edge';
  };
  /** Which cave he is in: null out of doors, 1 between the rock walls of a tunnel, 2 in a hall, where they stand far off. */
  const caveAt = (g, p = g.player) => {
    let in_ = null;
    for (const c of g.level.land?.caves ?? []) {
      if (!inRect(c.rect, p.x, p.z) || p.y < c.y - 0.5 || p.y > c.top) continue;
      if (c.hall) return 2;
      in_ = 1;
    }
    return in_;
  };
  /**
   * What the place he (or a man `p`: x, y, z) stands in gives back to a step on stone (Hank, SD's wave-20-stone): a vault's short answer
   * in a crypt, a dungeon, a cellar or a tunnel, a long one in a hall in the rock, a warm one in a church of timber, nothing under the sky.
   */
  const roomOf = (g, p = g.player) => {
    if (g.level.ear?.graves) {
      const at = ward(g, p);
      return at === 'hill' ? null : at === 'nave' ? 'step_church' : 'step_vault';
    }
    const cave = caveAt(g, p);
    if (cave) return cave === 2 ? 'step_nave' : 'step_vault';
    const u = g.level.air?.under;
    return u && inRect(u.rect, p.x, p.z) && p.y < u.below ? 'step_vault' : null;
  };
  /** Is the stone wet under him: the lower dungeon, where the floor is not under water. */
  const wetStone = (g, p = g.player) => !!g.level.ear?.graves && ward(g, p) === 'low';
  /**
   * Does a boot come down on stone here? A thing of stone, the rock of a cave or a dungeon cut into the land, or ground
   * the level says is paved (`air.stone`: rings [x, z, r] and squares [x0, z0, x1, z1]). Bare rock out of doors is not: it lies under dust.
   */
  const onStone = (g, mat, x, y, z) => {
    if (mat === 'stone') return true;
    if (mat === 'rock') return (g.level.land?.caves ?? []).some((c) => inRect(c.rect, x, z) && y > c.y - 0.5 && y < c.top);
    if (mat !== 'ground') return false;
    return (g.level.air?.stone ?? []).some((s) => (s.length === 3 ? Math.hypot(x - s[0], z - s[1]) < s[2] : inRect(s, x, z)));
  };
  // The brake on the ore cart's wheels: it grinds until the cart stands, and is let go in 0.05 s.
  let grinds = null;
  function grind(on) {
    if (on && !grinds) grinds = sample('ore_brake');
    else if (!on && grinds) {
      grinds.g.gain.setTargetAtTime(0, ctx.currentTime, 0.017);
      grinds = null;
    }
  }
  /** Once a frame in the snow. */
  function cliff(g, now) {
    const p = g.player;
    if (!snow) snow = { cloud: null, wind: null, cable: null, hall: null, ore: null, rock: null, look: 0, roof: false, cave: null, joint: 0 };
    const when = now + 0.03;
    if (!snow.cloud) snow.cloud = airLoop('cloud_wind', when, false);
    if (!snow.wind) snow.wind = airLoop('cliff_wind', when, false);
    if (now >= snow.look) {
      snow.look = now + 0.4;
      snow.roof = covered(g);
    }
    snow.cave = caveAt(g);
    const inCloud = p.y < g.level.snow.cloud - 1;
    const k = snow.cave ? 0.12 : snow.roof ? 0.3 : 1;
    if (snow.cave && !snow.hall) snow.hall = airLoop('hall_bed', when, false);
    if (snow.hall) snow.hall.gn.gain.setTargetAtTime(snow.cave ? SAMPLES.hall_bed.gain * (snow.cave === 2 ? 1 : 0.4) : 0, now, 0.4);
    if (snow.cloud) snow.cloud.gn.gain.setTargetAtTime(inCloud ? SAMPLES.cloud_wind.gain * k : 0, now, 1);
    if (snow.wind) snow.wind.gn.gain.setTargetAtTime(inCloud ? 0 : SAMPLES.cliff_wind.gain * k, now, 1);
    const l = riding(g);
    const hangs = l && !l.def.rail && l.moving;
    if (hangs && !snow.cable) snow.cable = airLoop('cable_bed', when, false);
    if (snow.cable) {
      snow.cable.gn.gain.setTargetAtTime(hangs ? SAMPLES.cable_bed.gain : 0, now, hangs ? 0.3 : 0.12);
      for (const s of snow.cable.srcs) s.playbackRate.setTargetAtTime(l?.quick ? 1.35 : 1, now, 0.5);
    }
    // The ore cart: at the ear when he sits in it. The same wheels twice over, in the open and between rock walls, always at one
    // rate, so that the one can be faded into the other anywhere (Hank, SD).
    const ore = l?.def.rail && l.moving ? l : null;
    if (ore && !snow.ore) {
      snow.ore = airLoop('ore_bed', when, false);
      snow.rock = airLoop('ore_rock', when, false);
      snow.joint = 0;
    }
    if (snow.ore && snow.rock) {
      const v = ore ? ore.v : 0;
      const loud = !ore ? 0 : v < 4 ? (v / 4) ** 0.8 : 1 + 0.06 * (v - 4);
      const rock = snow.cave === 1;
      snow.ore.gn.gain.setTargetAtTime(rock ? 0 : SAMPLES.ore_bed.gain * loud, now, 0.12);
      snow.rock.gn.gain.setTargetAtTime(rock ? SAMPLES.ore_rock.gain * loud : 0, now, 0.12);
      for (const o of [snow.ore, snow.rock]) for (const s of o.srcs) s.playbackRate.setTargetAtTime(0.72 + 0.07 * v, now, 0.05);
      if (ore && ore.k - snow.joint > 4) {
        snow.joint = ore.k;
        const hit = (0.65 + 0.35 * Math.max(0, Math.min(1, (v - 2.4) / 5.6))) * (rock ? 1.25 : 1);
        sample('ore_joint', { gain: hit });
        sample('ore_joint', { at: 1.2 / Math.max(2, v), gain: hit * 0.75 });
      }
    }
    if (ore && ore.v * ore.v >= 5.2 * (ore.def.wayOf.length - ore.k)) grind(1);
    else if (!ore) grind(0);
  }
  /** Boards with air and water under them (a wooden bridge, a jetty): nothing under his feet down to the lake. */
  function overWater(g) {
    const p = g.player;
    if (!g.world.water) return false;
    const under = raycast(g.world, p.x, p.y - 0.6, p.z, 0, -1, 0, 8);
    return !under || p.y - 0.6 - under.t < g.world.water.y;
  }

  /** Once a frame on a train. `zero`: where the game's clock stands on the sound's clock. */
  function rails(g, now, zero) {
    // Where his loops are in the game's time, and how far that is from where the game is.
    let off = 0;
    if (rail && now > rail.seen) {
      rail.pos += (now - rail.seen) * rail.rate;
      rail.seen = now;
      off = now - zero - rail.pos;
    }
    // His files came in after the level began, or the game stood still a long while (a pause) and the wheels are
    // far off the beat: the loops are started again in step, but never twice within two seconds (a computer that
    // cannot keep up hears the train run on, out of step). What was counted so far is kept.
    if (rail && (rail.real !== railFiles() || (rail.real && Math.abs(off) > 0.5 && now - rail.born > 2))) {
      const { whistle, blown, plate, open, k, rang } = rail;
      railStop();
      railStart(g, now, zero);
      Object.assign(rail, { whistle, blown, plate, open, k, rang });
    }
    if (!rail) railStart(g, now, zero);
    const p = g.player;
    // Left behind: the train's sound goes off up the line with it.
    const far = p.swept ? 1 / (1 + Math.max(0, p.z - rail.rearZ) / 9) : 1;
    const roof = raycast(g.world, p.x, p.y + p.eye, p.z, 0, 1, 0, 5);
    rail.open += ((roof && roof.box.mat !== 'edge' ? 0 : 1) - rail.open) * 0.08;
    const eng = place(g, rail.engine[0], rail.engine[1], 36); // Hank, SD, 2026-12-26: 36 m for the train of eleven cars (18 for the first, of seven)
    if (rail.real) {
      rail.bed.gn.gain.setTargetAtTime(SAMPLES.train_bed.gain * far, now, 0.08);
      rail.wind.gn.gain.setTargetAtTime(SAMPLES.train_wind.gain * (0.08 + 0.92 * rail.open) * far, now, 0.08);
      rail.chuff.gn.gain.setTargetAtTime(SAMPLES.train_engine.gain * eng.k * (0.6 + 0.4 * rail.open) * far, now, 0.08);
      rail.chuff.pan.pan.setTargetAtTime(Math.max(-1, Math.min(1, eng.pan * 0.7)), now, 0.08);
      const rate = Math.abs(off) < 0.004 ? 1 : 1 + Math.max(-0.03, Math.min(0.03, off * 0.6));
      if (rate !== rail.rate) {
        rail.rate = rate;
        rail.bed.src.playbackRate.setValueAtTime(rate, now);
        rail.chuff.src.playbackRate.setValueAtTime(rate, now);
        rail.rattle?.src.playbackRate.setValueAtTime(rate, now);
      }
      // The glasses: one loop, heard from the nearest laid table or the bar, to 4 m, under a roof only. Its
      // file may come in after the train's three: it then starts by itself, in step.
      if (!rail.rattle && bank.car_rattle?.[0] && rail.tables.length) rail.rattle = railLoop('car_rattle', true, now + 0.03, zero);
      if (rail.rattle) {
        let near = null;
        let nd = Infinity;
        for (const q of rail.tables) {
          const d = Math.hypot(q[0] - p.x, q[1] - p.z);
          if (d < nd) [nd, near] = [d, q];
        }
        const w = place(g, near[0], near[1], 4);
        rail.rattle.gn.gain.setTargetAtTime(SAMPLES.car_rattle.gain * w.k * (1 - rail.open) * far, now, 0.08);
        rail.rattle.pan.pan.setTargetAtTime(Math.max(-1, Math.min(1, w.pan * 0.7)), now, 0.08);
      }
    } else {
      const hiss = (0.015 + 0.15 * eng.k) * far;
      rail.bed.gn.gain.setTargetAtTime((0.2 - 0.07 * rail.open) * far, now, 0.08);
      rail.wind.gn.gain.setTargetAtTime((0.012 + 0.1 * rail.open) * far, now, 0.08);
      rail.chuff.gn.gain.setTargetAtTime(hiss, now, 0.08);
      rail.depth.gain.setTargetAtTime(hiss * 0.6, now, 0.08);
      // The joints of the rail, by the game's own clock: a truck's two axles, then the truck at the car's other end.
      const every = g.level.train.rail / g.level.train.speed;
      const k = Math.floor((g.t + 0.12) / every);
      if (k > rail.k) {
        rail.k = k;
        const at = Math.max(now, zero + k * every);
        for (const [d, soft] of [[0, 1], [0.15, 1], [0.3, 0.5], [0.45, 0.5]]) {
          tone({ when: at + d, dur: 0.06, gain: 0.15 * far * soft, from: 110, to: 58 });
          noise({ when: at + d, dur: 0.035, gain: 0.06 * far * soft, type: 'bandpass', from: 1500, q: 1.2 });
        }
      }
    }
    // The whistle, heard from the engine: one long blast as the level starts, then one of the others now and then.
    if (g.t >= rail.whistle && !p.swept) {
      const from = place(g, rail.engine[0], rail.engine[1], 60);
      const index = rail.blown ? 1 + Math.floor(rnd() * 2) : 0;
      rail.blown = true;
      rail.whistle = g.t + 40 + rnd() * 30;
      if (!sample('train_whistle', { index, gain: Math.max(0.3, from.k), pan: from.pan * 0.6 })) {
        for (const [d, dur] of index === 0 ? [[0.05, 1.6]] : [[0.05, 0.5], [0.8, index === 1 ? 0.5 : 1.3]]) {
          for (const f of [306, 612, 918]) tone({ when: now + d, dur, gain: 0.05 * Math.max(0.3, from.k), from: f, to: f * 0.98, type: 'triangle', attack: 0.06 });
          noise({ when: now + d, dur, gain: 0.03 * Math.max(0.3, from.k), type: 'bandpass', from: 2400, q: 0.7, attack: 0.05 });
        }
      }
    }
    // His boot on the iron plate between two cars: once a crossing.
    if (p.onGround && !p.swept && Math.abs(p.y - CAR.floor) < 0.3 && g.t - rail.plate > 1.5 && rail.gaps.some((z) => Math.abs(p.z - z) < 0.3)) {
      rail.plate = g.t;
      if (!sample('coupling')) {
        noise({ dur: 0.05, gain: 0.12, type: 'bandpass', from: 900, q: 2 });
        tone({ dur: 0.08, gain: 0.1, from: 240, to: 180, type: 'triangle' });
      }
    }
  }

  let rumble = null;
  let knocked = 0;
  function carts(g) {
    let cart = null;
    for (const t of g.things ?? []) if (t.kind === 'cart' && (!cart || Math.abs(t.v) > Math.abs(cart.v))) cart = t;
    const v = cart ? Math.abs(cart.v) : 0;
    const now = ctx.currentTime;
    if (!rumble) {
      if (v < 0.05) return;
      const roll = bank.cart_roll?.[0] ?? null;
      const src = ctx.createBufferSource();
      src.buffer = roll ?? noiseBuf;
      src.loop = true;
      const gn = ctx.createGain();
      gn.gain.value = 0;
      const pn = ctx.createStereoPanner();
      let f = null;
      if (roll) src.connect(gn).connect(pn).connect(master);
      else {
        f = ctx.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.value = 170;
        src.connect(f).connect(gn).connect(pn).connect(master);
      }
      src.start();
      rumble = { src, f, gn, pn, real: !!roll, quiet: 0 };
    }
    const w = cart ? place(g, cart.x, cart.z, 10) : { k: 0, pan: 0 };
    const k = Math.min(1, v / 2.6);
    if (rumble.real) {
      rumble.gn.gain.setTargetAtTime(SAMPLES.cart_roll.gain * k * (0.3 + 0.7 * w.k), now, 0.033);
      rumble.src.playbackRate.setTargetAtTime(0.8 + 0.35 * k, now, 0.08);
    } else {
      rumble.gn.gain.setTargetAtTime(0.5 * k * w.k, now, 0.06);
      rumble.f.frequency.setTargetAtTime(120 + 90 * k, now, 0.1);
    }
    rumble.pn.pan.setTargetAtTime(w.pan, now, 0.05);
    if (cart && v > 0.2 && Math.abs(cart.rolled - knocked) > 0.85) {
      knocked = cart.rolled;
      if (!sample('cart_knock', { gain: 0.3 + 0.7 * w.k, pan: w.pan })) noise({ dur: 0.05, gain: 0.16 * w.k, type: 'bandpass', from: 380 + rnd() * 160, q: 1.4, pan: w.pan });
    }
    // No cart has moved for half a second: the loop is stopped, and the next roll starts a new one.
    if (v < 0.05) {
      if (!rumble.quiet) rumble.quiet = now;
      else if (now - rumble.quiet > 0.5) {
        rumble.src.stop();
        rumble.pn.disconnect();
        rumble = null;
      }
    } else rumble.quiet = 0;
  }

  const PLAY = {
    flood: (g, ev) => {
      const F = g.level.flood;
      if (ev.what === 'cracks') {
        // It lets go two seconds into his file: laid so that this is when the rules let it.
        const at = Math.max(0, F.after - BREAKS);
        const both = [0, 1].map((i) => sample('dam_break', { index: i, pan: i ? 1 : -1, at })).filter(Boolean);
        if (vale) {
          vale.gone = both;
          vale.crack = ctx.currentTime + 0.35;
        }
        if (!both.length) noise({ at: F.after, dur: 6, gain: 0.8, from: 900, to: 90, attack: 0.3 });
      } else if (ev.what === 'breaks') {
        if (vale) vale.broke = ctx.currentTime;
      } else if (ev.what === 'sluice') {
        const w = placed(g, g.level.ear.dam.sluice, 40);
        if (!sample('sluice_open', { gain: Math.max(0.4, w.k), pan: w.pan })) noise({ dur: 2.5, gain: 0.3, from: 500, to: 120, attack: 0.4 });
      } else if (ev.what === 'then') {
        // The bridge comes down onto the church's roof: the drum and the ropes at his hands, the blow from over the street when the
        // picture has it down (2.2 s, src/view/flood.js; Hank, SD cut both to that).
        const { winch, lands } = g.level.ear.dam.bridge;
        const w = placed(g, winch, 14);
        const l = placed(g, lands, 40);
        sample('bridge_rope', { gain: Math.max(0.3, w.k), pan: w.pan });
        if (!sample('bridge_land', { at: 2.2, gain: Math.max(0.4, l.k), pan: l.pan })) sample('scow_bump', { at: 2.1, gain: 0.8 });
      }
    },
    drowned: (g, ev) => {
      const w = place(g, ev.x, ev.z, 14);
      if (w.k > 0.06) sample('splash_in', { gain: 0.7 * w.k, pan: w.pan });
    },
    // The carts of a town in the snow, the bell and what it brings down, the traps (Hank, SD's wave-11-snow).
    ride: (g, ev) => {
      const l = g.lifts.find((o) => o.id === ev.id);
      const mine = l && riding(g) === l || ev.what === 'stop' && Math.hypot(ev.x - g.player.x, ev.z - g.player.z) < 2;
      const w = mine ? { k: 1, pan: 0 } : place(g, ev.x, ev.z, 14);
      if (l?.def.look === 'scow') {
        if (ev.what === 'go' || ev.what === 'stop') sample('scow_bump', { gain: w.k * (ev.what === 'stop' ? 0.8 : 0.4), pan: w.pan });
        return;
      }
      if (l?.def.rail) {
        const name = { in: 'ore_start', stop: 'ore_stop' }[ev.what];
        if (name) sample(name, { gain: w.k, pan: w.pan });
        return;
      }
      if (sample({ go: 'cable_start', stop: 'cable_stop', tower: 'cable_tower', fast: 'cable_fast' }[ev.what], { gain: w.k, pan: w.pan })) return;
      noise({ dur: 0.25, gain: 0.25 * w.k, type: 'bandpass', from: 700, to: 300, q: 2, pan: w.pan });
    },
    // The show (wave-12-show). The rope, then the audience; his rings and the clown's laugh come by themselves after it.
    show: (g, ev) => {
      // They cheer, they fall quiet, and one man laughs (Hank, SD): until he is done no murmur, no "ooh" and no lion.
      if (tent) {
        const now = ctx.currentTime;
        tent.loud = now + 7.6;
        tent.ooh = Math.max(tent.ooh, now + 7.6);
        tent.growl = Math.max(tent.growl, now + 8);
      }
      sample('crowd_cheer', { at: 2.2, gain: inTent(g) ? 1 : 0.3 }) || noise({ at: 2.2, dur: 2.6, gain: 0.2, type: 'bandpass', from: 700, to: 1200, q: 0.6, attack: 0.5 });
      const man = g.enemies.find((e) => e.fight && e.alive);
      if (man) sample('boss_laugh', { at: 5.2, gain: 0.7, pan: place(g, man.x, man.z, 34).pan });
    },
    hoop: (g, ev) => {
      const lit = Math.max(0, g.show.fires.filter((f, i) => f.lit && !g.level.show.fires[i].lit).length - 1);
      const w = placed(g, [ev.x, ev.y, ev.z], 14);
      // The three files climb: in the order the rings light.
      if (sample('ring_light', { index: lit % 3, gain: 0.25 + 0.75 * w.k, pan: w.pan })) return;
      noise({ dur: 0.9, gain: 0.3 * w.k, type: 'lowpass', from: 200, to: 900, attack: 0.15, pan: w.pan });
    },
    trapeze: (g, ev) => {
      if (ev.what === 'take') {
        if (tent) tent.side = 0; // a new swing begins on the way out
        sample('swing_take') || noise({ dur: 0.1, gain: 0.15, from: 700, to: 300 });
      } else if (ev.what === 'low') {
        // Files 1 and 3 on the way out, 2 and 4 on the way back.
        if (tent) tent.side += 1;
        sample('swing_creak', { index: (tent?.side ?? 1) - 1 & 3, land: (peak) => Math.max(0, ev.in - peak), gain: 0.6 + 0.4 * Math.min(1, ev.speed / 9) });
        const now = ctx.currentTime;
        if (tent && now > tent.ooh && quietHouse(g)) {
          tent.ooh = now + 4;
          sample('crowd_ooh', { at: ev.in + 0.24 });
        }
      } else if (ev.what === 'off' || ev.what === 'bump') sample('swing_let');
      else if (ev.what === 'step') {
        // Over: the drum, and the clapping on it. The second time over the same way they only clap, at half.
        const way = `${ev.id} ${Math.round(ev.x)} ${Math.round(ev.z)}`;
        const again = tent?.seen.has(way);
        tent?.seen.add(way);
        if (again) sample('crowd_clap', { gain: 0.5 });
        else {
          sample('act_drum');
          sample('crowd_clap', { at: 1.2 });
          if (tent) tent.loud = Math.max(tent.loud, ctx.currentTime + 3.6);
        }
      }
    },
    burn: () => {
      sample('ring_burn') || noise({ dur: 0.3, gain: 0.3, type: 'bandpass', from: 1500, to: 600, q: 0.8 });
    },
    // A part of the level is done, a moment after what ended it; a star shot off its string, and where it lands (wave-13-wells).
    part: () => {
      sample('part_done', { at: 0.4, rate: music.key() });
    },
    starOut: (g, ev) => {
      if (ev.how !== 'hangs') return;
      const w = placed(g, [ev.x, ev.y, ev.z], 20);
      sample('star_shot', { gain: 0.3 + 0.7 * w.k, pan: w.pan, rate: music.key() });
    },
    starDown: (g, ev) => {
      const w = placed(g, [ev.x, ev.y, ev.z], 12);
      sample('star_land', { gain: w.k, pan: w.pan, rate: music.key() });
    },
    pulled: (g, ev) => {
      if (g.level.ear?.starts === ev.id) engineOn(g);
      if (ev.sound === 'rope') return void (sample('show_rope') || noise({ at: 0.5, dur: 0.2, gain: 0.25, from: 500, to: 160 }));
      // A match on a box and the fuse taking it; a lever of iron thrown over; a thing taken off a table.
      if (ev.sound === 'match') return void (sample('dynamite_match') || noise({ dur: 0.4, gain: 0.14, type: 'bandpass', from: 2600, to: 4200, q: 0.8, attack: 0.02 }));
      if (ev.sound === 'bolt' && sample('bolt_draw')) return;
      if (ev.sound === 'lever' || ev.sound === 'bolt') return void (sample('lever_throw') || (sample('heavy_gate', { rate: 0.6 }), sample('cart_knock', { at: 0.12, gain: 0.8 })));
      if (ev.sound === 'page') return void (sample('page_turn') || (noise({ dur: 0.16, gain: 0.1, type: 'bandpass', from: 1800, to: 3600, q: 0.7, attack: 0.03 }), noise({ at: 0.2, dur: 0.1, gain: 0.07, type: 'bandpass', from: 3200, to: 1500, q: 0.7, attack: 0.01 })));
      if (ev.sound === 'take') return void sample('pickup_rounds');
      if (ev.sound !== 'bell') return;
      const w = place(g, ev.x, ev.z, 40);
      if (!sample('bell_snow', { gain: w.k, pan: w.pan })) tone({ dur: 2.5, gain: 0.3 * w.k, from: 330, to: 326, type: 'triangle', pan: w.pan });
    },
    slide: (g, ev) => {
      if (ev.what === 'crack') {
        sample('slide_crack', { at: 0.5 });
        if (!sample('slide_run', { at: 0.5 })) noise({ at: 0.5, dur: 6, gain: 0.5, type: 'lowpass', from: 160, to: 420, attack: 2.6 });
      } else if (ev.what === 'over') sample('slide_after');
    },
    trap: (g, ev) => {
      const w = ev.by === 'player' ? { k: 1, pan: 0 } : place(g, ev.x, ev.z, 14);
      if (sample(ev.by === 'shot' ? 'trap_shot' : 'trap_snap', { gain: w.k, pan: w.pan })) return;
      click(0, 0.4 * w.k, 1900, w.pan);
    },
    // The targets of a gallery fall with a small bell in them; a man of card falls with the ball's own sound (the
    // picture tells that one). He snaps up on a spring. And all of them down: the gallery's own chime.
    cardDown: (g, ev) => {
      if (!ev.set) return;
      const w = place(g, ev.x, ev.z, 14);
      const at = late(w.d);
      const gain = 0.35 + 0.65 * w.k;
      if (sample('target_down', { at, gain, pan: w.pan })) return;
      click(at, 0.2 * gain, 2300, w.pan);
      opts.heard?.push('target_down stand-in');
    },
    cardUp: (g, ev) => {
      const w = place(g, ev.x, ev.z, 10);
      const gain = 0.4 + 0.6 * w.k;
      if (sample('card_up', { gain, pan: w.pan })) return;
      noise({ dur: 0.08, gain: 0.16 * gain, type: 'bandpass', from: 700, to: 1700, q: 1, pan: w.pan });
      opts.heard?.push('card_up stand-in');
    },
    setDone: (g, ev) => {
      const w = place(g, ev.x, ev.z, 20);
      const gain = 0.35 + 0.65 * w.k;
      if (sample('gallery_won', { at: 0.35, gain, pan: w.pan })) return;
      opts.heard?.push('gallery_won stand-in');
      for (const [i, f] of [660, 880, 1320].entries()) tone({ at: 0.35 + i * 0.11, dur: 0.35, gain: 0.1 * gain, from: f, to: f, type: 'triangle', pan: w.pan });
    },
    // The place can be handled (Robin, 2026-12-23). Hank, SD's sounds (assets/sound/wave-1-things): breaking glass
    // and wood, a window cracking, a thing lifted, set down, thrown, landing, the cart. Under each is the stand-in
    // made in code (Wade, GD), heard only while his file is not in.
    smash: (g, ev) => {
      if (ev.cask) return; // a full barrel thrown: its "blast" is heard (Hank, SD's boss_cask)
      // A shop's window, or a hotel's: more glass, lower, and heard farther (Hank, SD's wave-21-glass).
      const big = ev.kind === 'pane' && Math.max(ev.w, ev.d) * ev.h > 2;
      const w = place(g, ev.x, ev.z, big ? 22 : 16);
      const at = ev.by === 'shot' ? late(w.d) : 0;
      const k = 0.25 + 0.75 * w.k;
      if (ev.kind === 'pane') {
        const src = (big && sample('smash_pane_big', { at, gain: k, pan: w.pan })) || sample('smash_pane', { at, gain: k, pan: w.pan });
        if (src) return crashes(src);
      }
      // A bottle, a glass, a pane, a crate, a barrel, a chair: each its own (the pieces landing are in the file).
      if (ev.kind === 'billiard') balls(g, [ev.x, ev.y, ev.z], at + 0.05);
      if (sample(`smash_${ev.kind}`, { at, gain: k, pan: w.pan })) return;
      if (ev.mat === 'glass') {
        const big = ev.kind === 'pane';
        noise({ at, dur: big ? 0.16 : 0.08, gain: (big ? 0.5 : 0.36) * k, type: 'highpass', from: 3200, pan: w.pan });
        noise({ at, dur: 0.05, gain: 0.3 * k, type: 'bandpass', from: 1700, q: 1.2, pan: w.pan });
        // The pieces falling.
        for (let i = 0; i < (big ? 12 : 5); i++) click(at + 0.04 + rnd() * (big ? 0.6 : 0.3), (0.05 + rnd() * 0.1) * k, 4200 + rnd() * 5200, w.pan);
      } else {
        sample('bullet_wood', { at, gain: k, pan: w.pan });
        noise({ at, dur: 0.2, gain: 0.5 * k, type: 'bandpass', from: 1100, to: 260, q: 0.8, pan: w.pan });
        tone({ at, dur: 0.13, gain: 0.3 * k, from: 130, to: 50, pan: w.pan });
        // The planks landing.
        for (let i = 0; i < 5; i++) noise({ at: at + 0.3 + rnd() * 0.5, dur: 0.04, gain: (0.08 + rnd() * 0.1) * k, type: 'bandpass', from: 500 + rnd() * 900, q: 1.6, pan: w.pan });
      }
    },
    worn: (g, ev) => {
      const name = batch.worn.get(ev.id);
      if (!name) return;
      const w = place(g, ev.x, ev.z, 14);
      const at = ev.by === 'shot' ? late(w.d) : hitDelay(w.d);
      if (ev.kind === 'billiard') balls(g, [ev.x, ev.y, ev.z], at + 0.02);
      if (batch.wornAs.has(name)) return;
      batch.wornAs.add(name);
      sample(name, { at, gain: 0.25 + 0.75 * w.k, pan: w.pan });
    },
    crack: (g, ev) => {
      const w = place(g, ev.x, ev.z, 16);
      const at = ev.by === 'shot' ? late(w.d) : 0;
      const k = 0.25 + 0.75 * w.k;
      if (sample('crack_pane', { at, gain: k, pan: w.pan })) return;
      noise({ at, dur: 0.04, gain: 0.34 * k, type: 'highpass', from: 4200, pan: w.pan });
      for (let i = 0; i < 4; i++) click(at + 0.01 + rnd() * 0.12, (0.08 + rnd() * 0.1) * k, 5200 + rnd() * 3800, w.pan);
    },
    // The trunk or the barrel a gold star was in: its lid (the star's own sound comes with `starOut`).
    boxOpen: (g, ev) => sample(CASES.has(ev.kind) ? 'thud_case' : 'lift_wood', { gain: 0.8 }),
    lift: (g, ev) => {
      // Two of the three files for wood have the man's grunt; the third has none, so it is not there every time.
      if (sample(ev.kind === 'bottle' || ev.kind === 'glass' ? 'lift_bottle' : 'lift_wood')) return;
      if (ev.kind === 'bottle' || ev.kind === 'glass') click(0, 0.1, 3000);
      else {
        noise({ dur: 0.1, gain: 0.14, type: 'bandpass', from: 380, to: 760, q: 0.8, attack: 0.03 });
        noise({ at: 0.02, dur: 0.04, gain: 0.1, type: 'bandpass', from: 900, q: 1.5 });
      }
    },
    putDown: (g, ev) => {
      // It lands a moment after the key, as the hands come down.
      if (sample(ev.kind === 'bottle' || ev.kind === 'glass' ? 'putdown_bottle' : 'putdown_wood', { land: (peak) => Math.max(0, 0.06 - peak) })) return;
      if (ev.kind === 'bottle' || ev.kind === 'glass') return click(0.05, 0.14, 2600);
      tone({ at: 0.06, dur: 0.1, gain: 0.3, from: 120, to: 55 });
      noise({ at: 0.06, dur: 0.06, gain: 0.2, type: 'bandpass', from: 700, to: 250, q: 0.9 });
    },
    throw: () => {
      if (!sample('throw')) noise({ dur: 0.24, gain: 0.16, type: 'bandpass', from: 420, to: 1500, q: 0.9, attack: 0.07 });
    },
    noRoom: () => {
      if (sample('no_room')) return;
      click(0, 0.12, 520);
      click(0.09, 0.1, 440);
    },
    thud: (g, ev) => {
      const w = place(g, ev.x, ev.z, 14);
      const k = (0.2 + 0.8 * w.k) * Math.min(1, 0.35 + ev.speed / 9);
      // The cart stopping against something (at its full weight whatever its speed); a thing striking a man; a
      // bottle landing whole; a thing of wood landing on the street, or on boards and walls.
      const soft = ev.on === 'ground' || ev.on === 'rock' || ev.on === 'stone' || ev.on === 'hay';
      const name = ev.kind === 'cart' ? 'cart_stop' : ev.on === 'outlaw' ? 'thud_man' : ev.mat === 'glass' ? 'thud_glass' : soft ? 'thud_dirt' : 'thud_boards';
      if (onTable(g, [ev.x, ev.y, ev.z])) balls(g, [ev.x, ev.y, ev.z], 0.03, Math.min(1, 0.35 + ev.speed / 9));
      // A spittoon, a pan; a suitcase, a trunk: by what they are made of, whatever they land on (not on a man).
      const own = ev.on === 'outlaw' ? null : RINGS.has(ev.kind) ? 'thud_metal' : CASES.has(ev.kind) ? 'thud_case' : null;
      if (own && sample(own, { gain: k, pan: w.pan })) return;
      if (sample(name, { gain: ev.kind === 'cart' ? 0.2 + 0.8 * w.k : k, pan: w.pan })) return;
      tone({ dur: 0.13, gain: 0.42 * k, from: ev.kind === 'cart' ? 90 : 115, to: 45, pan: w.pan });
      noise({ dur: 0.08, gain: 0.3 * k, type: 'bandpass', from: ev.on === 'outlaw' ? 420 : 800, to: 200, q: 0.8, pan: w.pan });
      if (ev.mat === 'glass') click(0, 0.12 * k, 3400, w.pan);
    },
    cartStart: (g, ev) => {
      // The axle's creak as it takes the weight.
      const t = g.things?.find((o) => o.id === ev.id);
      const w = t ? place(g, t.x, t.z, 10) : { k: 1, pan: 0 };
      if (sample('cart_start', { gain: 0.3 + 0.7 * w.k, pan: w.pan })) return;
      tone({ dur: 0.22, gain: 0.05 * w.k, from: 190, to: 260, type: 'sawtooth', attack: 0.05, pan: w.pan });
    },
    shot: (g, ev) => {
      impacts(g, ev);
      // Hank, SD's shots for the other guns: at the ear, flat, the echo in the file. Both barrels are a file of
      // their own, instead of the one barrel's, not on top of it.
      if (ev.weapon !== 'revolver') {
        const name = GUN[ev.weapon];
        const both = ev.shells === 2;
        if (ev.weapon === 'harpoon') {
          harpoon(g);
          const man = ev.hits.find((h) => h.enemy);
          if (man) {
            const w = place(g, man.point[0], man.point[2], 14);
            sample('harpoon_man', { at: late(w.d), gain: 0.25 + 0.75 * w.k, pan: w.pan });
          }
          return;
        }
        if (ev.weapon === 'pair') {
          // The right hand's gun is his six-shooter, the left one a shade lower, each a little to its side (Hank, SD).
          if (!sample(ev.alt ? 'pair_left' : 'revolver_shot', { pan: ev.alt ? -0.25 : 0.25 })) gunshot('revolver', 1, ev.alt ? -0.25 : 0.25);
          return;
        }
        if (ev.weapon === 'nine' && ev.alt) {
          // The barrel of shot under it; then, while he shoots on, his thumb puts the next shell in, if he has one.
          if (!sample('nine_under')) gunshot('sawnoff', 0.9);
          unlay();
          if (g.weapons.reserve.shells > 1 || g.weapons.free) laid = [sample('nine_shell', { at: WEAPONS.nine.alt.again - 0.45 })].filter(Boolean);
          return;
        }
        if (!((both && sample(`${name}_both`)) || sample(`${name}_shot`))) gunshot(ev.weapon, 1, 0, 0, both);
        if (ev.weapon === 'marshal') cock((peak) => small(g, 4, Math.max(0, 0.39 - peak), peak), 'marshal_cock');
        if (ev.weapon === 'thirty') sample('thirty_lever', { at: 0.07 }); // both ways in one file, home before the next shot
        // The heavy revolver's hammer, thumbed back as the clip shows it.
        if (ev.weapon === 'heavy') cock((peak) => small(g, 4, Math.max(0, HEAVY.fire.cocked - peak), peak), 'heavy_cock');
        if (ev.weapon === 'rifle') {
          // The lever after every shot, on the clip's own two moments (on the beat: the first and second small step).
          if (!sample('rifle_lever_down', { land: (peak) => small(g, 1, Math.max(0, LEVER.lever - peak), peak) })) click(small(g, 1, 0.2), 0.2, 1900);
          if (!sample('rifle_lever_up', { land: (peak) => small(g, 2, Math.max(0, LEVER.home - peak), peak) })) click(small(g, 2, 0.34), 0.24, 2600);
        }
        return;
      }
      if (ev.weapon === 'revolver') {
        // The player's gun is at the ear: flat, not placed. Its echo is in the file (Hank, SD).
        if (!sample(ev.alt ? 'revolver_fan' : 'revolver_shot')) gunshot('revolver');
        // The hammer thumbed back after a careful shot: 0.2 s after it, or on the beat its click two steps after
        // the shot (Hank, SD, 2026-12-22). Not after a fanned shot: the fan is the hammer.
        if (!ev.alt && !cock((peak) => small(g, 2, 0.2, peak))) click(small(g, 2, 0.2), 0.12, 2800);
        // The fanning hand: its fingers have the hammer back 0.126 s after a fanned shot (Hank, SD, 2026-12-23).
        // Between shots it is a small tick; after the last it says the gun is cocked. Never moved to the beat.
        if (ev.alt) sample('revolver_slap', { land: (peak) => Math.max(0, 0.126 - peak) });
        return;
      }
      gunshot(ev.weapon, 1, 0, 0, ev.shells === 2);
      if (ev.weapon === 'rifle') {
        click(small(g, 1, 0.2), 0.2, 1900);
        click(small(g, 2, 0.34), 0.24, 2600);
      }
    },
    enemyShot: (g, ev) => {
      const w = place(g, ev.from[0], ev.from[2], 26);
      let real = false;
      const his = GUN[ev.weapon];
      if (his && SAMPLES[`${his}_near`]) {
        // Hank, SD's two files a gun: the near one to 20 m, the far one from 60 m, one fading into the other between.
        const t = Math.max(0, Math.min(1, (w.d - 20) / 40));
        if (t < 1) real = !!sample(`${his}_near`, { gain: Math.cos((t * Math.PI) / 2) * (0.4 + 0.6 * w.k), pan: w.pan }) || real;
        if (t > 0) real = !!sample(`${his}_far`, { gain: Math.sin((t * Math.PI) / 2) / (1 + (Math.max(0, w.d - 60) / 120) ** 2), pan: w.pan }) || real;
      }
      if (his === 'harpoon') real = !!sample('harpoon_shot', { gain: 0.35 + 0.65 * w.k, pan: w.pan });
      if (!real) gunshot(ev.weapon, 0.25 + 0.6 * w.k, w.pan, w.far);
      if (ev.hit) return void (his === 'harpoon' && sample('harpoon_man', { at: hitDelay(w.d), gain: 0.8 }));
      // A miss. Where the ball came nearest the player's head on its way, and whether it went by him at all (cover
      // may have stopped it first).
      const p = g.player;
      const s = [ev.to[0] - ev.from[0], ev.to[1] - ev.from[1], ev.to[2] - ev.from[2]];
      const len = Math.hypot(s[0], s[1], s[2]) || 1;
      const u = ((p.x - ev.from[0]) * s[0] + (p.y + p.eye - ev.from[1]) * s[1] + (p.z - ev.from[2]) * s[2]) / (len * len);
      if (u > 0 && u < 1) {
        const c = [ev.from[0] + s[0] * u, ev.from[1] + s[1] * u, ev.from[2] + s[2] * u];
        const near = Math.hypot(c[0] - p.x, c[1] - p.y - p.eye, c[2] - p.z);
        if (near <= PASS) {
          // At the ear, to the side it passes; the file's loudest moment is the ball beside him (Hank, SD).
          const side = place(g, c[0], c[2], 1);
          const pan = (side.pan < 0 ? -1 : 1) * Math.min(1, 0.3 + side.d / 1.5);
          const beside = hitDelay(len * u);
          if (!sample('bullet_pass', { land: (peak) => Math.max(0, beside - peak), gain: 1 - 0.35 * (near / PASS), pan })) noise({ at: 0.03, dur: 0.12, gain: 0.12, type: 'bandpass', from: 5200, to: 1800, q: 3, pan });
        }
      }
      // And into whatever it struck, heard from there.
      const into = ev.mat && !(ev.on && batch.worn.has(ev.on)) ? (his === 'harpoon' ? ironInto : bulletInto)(heard(ev)) : null;
      if (into) {
        const at = place(g, ev.to[0], ev.to[2], 14);
        sample(into, { at: hitDelay(len), gain: 0.25 + 0.75 * at.k, pan: at.pan });
      }
    },
    dry: (g, ev) => {
      if (ev.weapon === 'dynamite' || ev.weapon === 'lasso') return;
      if (ev.weapon === 'pair') return void (sample('revolver_dry') || click(0, 0.3, 2200));
      if (ev.weapon === 'nine' && ev.alt && sample('nine_under_dry')) return;
      if (ev.weapon === 'revolver' && sample('revolver_dry')) {
        // In Virgil, AD's clip the gun is looked at and the hammer drawn back again 0.30 s after the empty click:
        // that click is the hammer's own (Hank, SD, 2026-12-23).
        uncock();
        cock((peak) => Math.max(0, 0.3 - peak));
        return;
      }
      // The sawn-off's empty click is the coach gun's (Hank, SD).
      if (sample(ev.weapon === 'sawnoff' ? 'shotgun_dry' : `${GUN[ev.weapon]}_dry`)) {
        // What the hand does after it, as the clip shows it. Taken back if a reload starts first.
        const shut = DRY[ev.weapon];
        if (!shut) return;
        unlay();
        laid = [sample(`${GUN[ev.weapon]}_dry_lever`, { land: (peak) => Math.max(0, shut - peak) })].filter(Boolean);
        return;
      }
      click(0, 0.3, 2200);
    },
    reloadStart: (g, ev) => {
      const id = ev.weapon;
      ending = null;
      unlay(); // what an empty click laid ahead
      uncock();
      // The gate (0.17 s in, as in the picture), then the empty cases knocked out: six files by count, file k for
      // k cases (Hank, SD, 2026-12-23). The rules say how many (`empties`); one always falls, the one that sticks,
      // as in the picture. The rounds, the gate shut and the hammer are laid from the game's clock (ahead, above).
      if (id === 'revolver' && sample('revolver_open', { index: Math.max(1, Math.min(6, ev.empties ?? 6)) - 1 })) return;
      if ((id === 'heavy' || id === 'marshal' || id === 'nine') && sample(`${id}_open`)) return; // half cock, the gate, the empties out: its own 0.4 s
      if (id === 'pair' && SAMPLES.pair_reload) {
        // Both loaded in one move: one file for all of it, taken back if he puts them away.
        laid = [sample('pair_reload')].filter(Boolean);
        if (laid.length) return;
      }
      if (id === 'harpoon' && bank.harpoon_load?.[0]) {
        // One file for all of it; its last click falls when it can fire.
        laid = [sample('harpoon_load', { land: land(g, g.weapons.reload?.t ?? WEAPONS.harpoon.reload.time) })].filter(Boolean);
        return;
      }
      if (id === 'derringer' && bank.derringer_open?.[0]) {
        const m = breakMoments(id, ev.missing, g.weapons.reload?.t ?? WEAPONS.derringer.reload.time);
        const two = ev.missing > 1;
        laid = [
          sample('derringer_open', { land: land(g, m.open) }),
          sample('derringer_round', { index: 0, land: land(g, m.in[0]) }),
          two && sample('derringer_round', { index: 1, land: (peak) => land(g, m.in[0])(peak) + 0.07 }), // both go in with one move of the hand
          sample('derringer_shut', { land: land(g, m.shut) }),
        ].filter(Boolean);
        return;
      }
      // The repeater rolled over in the hands; its rounds and its lever are laid from the game's clock (ahead).
      if (TUBE.has(id) && sample(`${id}_start`)) return;
      if (id === 'quick' && bank.quick_open?.[0]) {
        // It breaks open and throws them all out; the ring puts seven in with one push; shut.
        const all = WEAPONS.quick.reload.time;
        laid = [sample('quick_open'), sample('quick_ring', { land: land(g, all * WEAPONS.quick.reload.in[0]) }), sample('quick_shut', { land: land(g, all - 0.15) })].filter(Boolean);
        return;
      }
      const B = BREAK[id];
      if (B && SAMPLES[B.open]) {
        // Open (file k for k empty cases), the shells or the round in, shut, the hammers: each on its moment.
        unlay();
        const w = g.weapons;
        const m = breakMoments(id, ev.missing, w.reload?.t ?? WEAPONS[id].reload.time);
        const take = ev.missing;
        const put = (src) => {
          if (src) laid.push(src);
        };
        put(sample(B.open, { index: Math.max(1, Math.min(2, ev.empties || 1)) - 1, land: land(g, m.open) }));
        // The shotguns' shells are two files in order, the second a little higher; the long round is any of its own.
        put(sample(B.shell, { index: id === 'longrifle' ? undefined : 0, land: land(g, m.in[0]) }));
        if (m.in.length > 1 && take >= 2) put(sample(B.shell, { index: 1, land: land(g, m.in[1]) }));
        put(sample(B.shut, { land: land(g, m.shut) }));
        put(sample(B.cock, { land: land(g, m.cocked) }));
        return;
      }
      click(0, 0.2, 1500);
      if (ev.style === 'break') {
        // Open, a shell, a shell. On the beat: steps 1, 3 and 5 of the ten; the snap shut is the tenth.
        // The scoped rifle takes one round, the sawn-off is quicker with its two.
        const quick = id === 'sawnoff' ? 0.78 : 1;
        click(small(g, 1, 0.16), 0.3, 900);
        tone({ at: small(g, 3, 0.5 * quick), dur: 0.05, gain: 0.12, from: 620, to: 500 });
        if (WEAPONS[id].mag > 1) tone({ at: small(g, 5, 0.72 * quick), dur: 0.05, gain: 0.12, from: 640, to: 520 });
      }
    },
    reloadRound: (g, ev) => {
      const id = ev.weapon;
      if (g.weapons.reload?.phase === 'break') {
        // Its sounds were laid whole at the start. Let go early, or full early: what has not sounded yet is taken back, and
        // it is shut, and cocked, when the rules shut it.
        if (!ev.cut || !laid.length || !ARMS[id]) return;
        const all = WEAPONS[id].reload.time;
        const m = breakMoments(id, 2, all);
        const left = g.weapons.reload.t;
        const close = CLOSE[id];
        laid = laid.filter((s) => {
          if (id !== 'pair' && s.from <= ctx.currentTime + 0.02) return true;
          breakOff(s);
          return false;
        });
        const at = (t) => land(g, Math.max(0.03, left - (all - t)));
        const put = (src) => src && laid.push(src);
        if (close) put(sample(close.shut, { land: at(m.shut) }));
        if (close?.cock) put(sample(close.cock, { land: at(m.cocked) }));
        return;
      }
      if (BY_ROUND.has(id) || TUBE.has(id)) {
        // Laid a moment ago, to seat now. If it was not (its file came in late, a long frame), it plays from here.
        const was = !!queued;
        queued = null;
        // The last round in: the thumb sends the cylinder once round (on the beat it comes to rest on the next
        // small step). Taken back if a shot breaks the reload off or the gun is put away.
        if (id === 'revolver' && g.weapons.reload?.phase === 'end') {
          unspin();
          spinning = sample('revolver_spin', { land: land(g, SPIN) }) || null;
        }
        if (was || sample(`${id}_round`, { index: BY_ROUND.has(id) ? g.weapons.mag[id] - 1 : undefined })) return;
      }
      const at = small(g, 0);
      click(at, 0.22, 2600);
      tone({ at, dur: 0.04, gain: 0.07, from: 1500, to: 1100, type: 'triangle' });
    },
    reloadEnd: (g, ev) => {
      unqueue();
      if (ev.broken) unspin();
      spinning = null;
      const was = ending;
      ending = null;
      // The gate snapped shut and the hammer drawn back were laid ahead (above). A shot that breaks the reload off
      // before that knocks the gate shut at once (Hank, SD).
      if (BY_ROUND.has(ev.weapon) && (was || sample(`${ev.weapon}_gate`, { land: (peak) => (ev.broken ? 0 : small(g, 0, 0, peak)) }))) return;
      // The repeater's hand coming home was laid ahead; a reload in one move was laid whole at its start and has
      // sounded.
      if (TUBE.has(ev.weapon) && (was || ev.broken || sample(`${ev.weapon}_end`))) return;
      if (laid.length) {
        laid = [];
        return;
      }
      if (ev.broken) return;
      const at = small(g, 0);
      click(at, 0.3, 1200);
      click(at + 0.07, 0.22, 2400);
    },
    weapon: (g, ev) => {
      uncock();
      // The six-shooter drawn and cocked: the cock lands as the gun is ready (0.23 s in; on the beat, two steps on).
      if (ev.weapon === 'revolver' && sample('revolver_hammer', { land: (peak) => small(g, 2, 0, peak) })) return;
      // The other guns out of their leather (Hank, SD): started as the gun comes up, their hammers in the file.
      // The knife's a moment later, so its loudest moment is the blade coming out.
      if (ev.weapon === 'knife' && sample('knife_draw', { land: (peak) => Math.max(0, KNIFE_OUT - peak) })) return;
      if (ev.weapon !== 'revolver' && sample(`${GUN[ev.weapon]}_draw`)) return;
      noise({ at: small(g, 0), dur: 0.14, gain: 0.12, type: 'bandpass', from: 700, to: 1800, q: 0.7, attack: 0.04 });
    },
    // The knife (Hank, SD's, wave-2-guns): the blade through the air, into a man, on a wall, thrown into wood, into
    // the dirt, off stone.
    swing: (g, ev) => {
      // Hank, SD's: the loudest moment where the blade passes (0.12 s after the press), or where the knife leaves
      // the hand (0.15 s); the knife turning away is in the throw's file.
      if (ev.weapon === 'lasso') {
        if (!sample('lasso_whirl')) noise({ dur: 0.18, gain: 0.08, type: 'bandpass', from: 500, to: 1300, q: 1, attack: 0.06 });
        return;
      }
      if (ev.weapon === 'axe' && sample('axe_swing')) return;
      const C = CLUB[ev.weapon];
      if (C && sample(ev.blow ? C.two : C.one)) return;
      if (ev.blow && sample('heavy_swing')) return;
      const K = WEAPONS.knife;
      if (sample(ev.throw ? 'knife_throw' : 'knife_slash', { land: (peak) => Math.max(0, (ev.throw ? K.alt.at : K.primary.at) - peak) })) return;
      if (ev.throw) noise({ at: 0.1, dur: 0.16, gain: 0.11, type: 'bandpass', from: 900, to: 2600, q: 1.2, attack: 0.05 });
      else noise({ at: 0.05, dur: 0.13, gain: 0.12, type: 'bandpass', from: ev.back ? 1700 : 1400, to: 520, q: 1.2, attack: 0.04, pan: ev.back ? -0.3 : 0.3 });
    },
    knifeThrown: (g) => {
      // The next knife out of its leather, if he has one. Taken back if he puts the knife away first.
      if (g.weapons.mag.knife < 1) return;
      unlay();
      laid = [sample('knife_draw', { land: (peak) => Math.max(0, KNIFE_NEXT - peak) })].filter(Boolean);
    },
    slash: (g, ev) => {
      const C = CLUB[ev.weapon];
      if (C && bank[C.man]?.[0]) {
        const p = g.player;
        const down = ev.weapon === 'anchor' && ev.blow;
        if (down && !ev.extra) {
          // Over his head and into the ground before him, whoever stood there.
          const w = place(g, p.x - Math.sin(p.yaw) * 1.6, p.z - Math.cos(p.yaw) * 1.6, 16);
          sample('anchor_slam', { gain: w.k, pan: w.pan });
        }
        if (ev.hit.kind === 'none' || ev.hit.mat === 'edge' || !ev.hit.point) return;
        const w = place(g, ev.hit.point[0], ev.hit.point[2], C.reach);
        const at = { gain: 0.4 + 0.6 * w.k, pan: w.pan };
        if (ev.hit.kind === 'enemy' || ev.hit.kind === 'head') {
          if (ev.extra || down) at.gain *= 0.6;
          return void sample((ev.blow && C.caught) || C.man, at);
        }
        if (down) return;
        const into = KNIFE_SOFT.has(ev.hit.mat) ? 'thud_dirt' : KNIFE_WOOD.has(ev.hit.mat) ? C.wood : C.stone;
        if (into === 'anchor_slam') at.gain *= 0.7;
        if (into === 'heavy_stone') at.gain *= C.soft;
        return void sample(into, at);
      }
      if (ev.weapon === 'axe' && ev.hit.kind !== 'none' && ev.hit.mat !== 'edge' && ev.hit.point) {
        const w = place(g, ev.hit.point[0], ev.hit.point[2], 8);
        const man = ev.hit.kind === 'enemy' || ev.hit.kind === 'head';
        const name = man ? 'axe_flesh' : ev.hit.mat === 'ice' ? 'axe_ice' : ev.hit.mat === 'snow' ? 'dug' : KNIFE_SOFT.has(ev.hit.mat) ? 'thud_dirt' : KNIFE_WOOD.has(ev.hit.mat) ? 'axe_wood' : 'axe_stone';
        if (sample(name, { gain: 0.4 + 0.6 * w.k, pan: w.pan })) return;
      }
      if (ev.blow) {
        // The barrel: into a man, or against what stands there.
        if (ev.hit.kind === 'none' || ev.hit.mat === 'edge' || !ev.hit.point) return;
        const w = place(g, ev.hit.point[0], ev.hit.point[2], 8);
        const man = ev.hit.kind === 'enemy' || ev.hit.kind === 'head';
        const name = man ? 'heavy_hit' : KNIFE_SOFT.has(ev.hit.mat) ? 'thud_dirt' : KNIFE_WOOD.has(ev.hit.mat) ? 'thud_boards' : 'heavy_stone';
        sample(name, { gain: (name.startsWith('heavy') ? 1 : 0.7) * (0.5 + 0.5 * w.k), pan: w.pan });
        return;
      }
      // Into a man: the cut, with his own hurt or his end on top (enemyHurt, enemyDied), as Hank, SD has it.
      if (ev.hit.kind === 'enemy' || ev.hit.kind === 'head') {
        const w = place(g, ev.hit.point[0], ev.hit.point[2], 12);
        sample('knife_cut', { gain: 0.5 + 0.5 * w.k, pan: w.pan });
        return;
      }
      if (ev.hit.kind !== 'world' || ev.hit.mat === 'edge') return;
      // On a wall, placed at the hit (Hank, SD): wood; stone, rock, adobe and iron; the dirt takes the blade softly.
      const w = place(g, ev.hit.point[0], ev.hit.point[2], 12);
      const wood = KNIFE_WOOD.has(ev.hit.mat);
      const name = wood ? 'knife_wall_wood' : KNIFE_SOFT.has(ev.hit.mat) ? 'knife_stuck_dirt' : 'knife_wall_stone';
      if (sample(name, { gain: (name === 'knife_stuck_dirt' ? 0.6 : 1) * (0.5 + 0.5 * w.k), pan: w.pan })) return;
      if (wood) tone({ dur: 0.07, gain: 0.22, from: 200, to: 110 });
      else click(0, 0.22, 2600);
    },
    knifeHit: (g, ev) => {
      const w = place(g, ev.point[0], ev.point[2], 12);
      if (ev.kind !== 'world') {
        sample('knife_stuck_man', { gain: 0.4 + 0.6 * w.k, pan: w.pan });
        return;
      }
      // Hank, SD's: into wood the blade shakes itself still; into the dirt, hay or cloth a soft bite; onto stone,
      // adobe or iron it rings.
      if (ev.stuck && sample(KNIFE_WOOD.has(ev.mat) ? 'knife_stuck_wood' : 'knife_stuck_dirt', { gain: 0.3 + 0.7 * w.k, pan: w.pan })) return;
      if (!ev.stuck) {
        batch.rang = true;
        if (sample('knife_clatter', { gain: 0.3 + 0.7 * w.k, pan: w.pan })) return;
      }
      if (ev.stuck) {
        // The thunk of it standing in wood, and the handle's short hum.
        tone({ dur: 0.1, gain: 0.1 + 0.35 * w.k, from: 190, to: 85, pan: w.pan });
        click(0, 0.08 + 0.2 * w.k, 1100, w.pan);
        tone({ at: 0.03, dur: 0.22, gain: 0.05 * w.k, from: 430, to: 400, type: 'triangle', pan: w.pan });
      } else {
        // It rings off stone.
        tone({ dur: 0.3, gain: 0.04 + 0.12 * w.k, from: 3100, to: 2700, type: 'triangle', pan: w.pan });
        click(0, 0.08 + 0.2 * w.k, 3800, w.pan);
      }
    },
    knifeFell: (g, ev) => {
      // Off a stone wall its ring was the sound (knifeHit, this same step). Dropped from a man or from what it
      // stood in: the same files, softer.
      if (batch.rang) return;
      const w = place(g, ev.x, ev.z, 10);
      // Out of a man who goes down this step: it comes to lie as his body lands.
      if (sample('knife_clatter', { at: batch.dead.size ? FALL : 0, gain: 0.5 * (0.3 + 0.7 * w.k), pan: w.pan })) return;
      click(0.12, 0.05 + 0.12 * w.k, 2300, w.pan);
      click(0.2, 0.03 + 0.08 * w.k, 2700, w.pan);
    },
    footstep: (g, ev) => {
      // The player's feet are at the ear: flat, not placed. A crouched step is the same file at a quarter (Hank, SD).
      const k = ev.quiet ? 0.25 : 1;
      const wood = WOOD.has(ev.mat);
      // Wading: the water's own step. On a wooden bridge or a jetty: boards with air and water under them.
      if (ev.mat === 'water') {
        if (!sample('step_water', { gain: k })) noise({ dur: 0.16, gain: 0.14 * k, from: 1600, to: 500 });
        return;
      }
      if (ev.mat === 'hay' && sample('step_hay', { gain: k })) return;
      if (g.level.snow && !riding(g) && !covered(g) && sample('step_snow', { gain: k })) return;
      if (wood && overWater(g) && sample('step_bridge', { gain: k })) return;
      // Stone (Hank, SD's wave-20-stone), wet in the lower dungeon; and what the vault over him gives back, at the same instant.
      if (onStone(g, ev.mat, g.player.x, g.player.y, g.player.z) && sample(wetStone(g) ? 'step_stone_wet' : 'step_stone', { gain: k })) {
        const room = roomOf(g);
        if (room) sample(room, { gain: k });
        return;
      }
      if (sample(wood ? 'step_planks' : 'step_dirt', { gain: k })) {
        if (wood && roomOf(g) === 'step_church') sample('step_church', { gain: k });
        return;
      }
      noise({ dur: 0.07, gain: 0.16 * k, from: wood ? 900 : 520, to: 200 });
      if (wood) tone({ dur: 0.07, gain: 0.14 * k, from: 150, to: 80 });
    },
    // He heaves himself over a rail (Hank, SD's wave-17-dig-climb): done before he lands.
    over: () => sample('over'),
    jump: () => {
      if (!sample('jump')) noise({ dur: 0.08, gain: 0.08, from: 700, to: 300 });
    },
    // Into deep water from a jump or a fall: one splash at the ear, 0.5 to 1 by his speed (Hank, SD).
    splash: (g, ev) => {
      const k = Math.max(0.5, Math.min(1, ev.speed / 8));
      if (!sample('splash_in', { gain: k })) noise({ dur: 0.35, gain: 0.3 * k, from: 2400, to: 300 });
    },
    stroke: () => {
      if (!sample('swim_stroke')) noise({ dur: 0.3, gain: 0.1, from: 1200, to: 400, attack: 0.08 });
    },
    land: (g, ev) => {
      const k = Math.min(1, ev.speed / 10);
      // Into the hay: it rustles and takes him (Hank, SD). Where his file is not read, the bush over a soft landing (mine).
      if (ev.mat === 'net') return void (sample('net_catch', { gain: 0.5 + 0.5 * k }) || tone({ dur: 0.3, gain: 0.3 * k, from: 70, to: 120, type: 'triangle' }));
      if (ev.mat === 'hay' && sample('land_hay', { gain: 0.5 + 0.5 * k })) return;
      if (ev.mat === 'hay' && sample('bush_shake', { gain: 0.5 + 0.5 * k })) return void sample('land', { gain: 0.4 * k });
      if (yard?.inside && g.player.y > 2.5) creak(g, 0.3); // a loft gives a little under him
      if (g.level.snow && !covered(g) && sample('land_snow', { gain: k })) return;
      if (onStone(g, ev.mat, g.player.x, g.player.y, g.player.z) && sample('land_stone', { gain: k })) {
        const room = roomOf(g);
        if (room) sample(room, { gain: 2.2 * k });
        return;
      }
      if (sample('land', { gain: k })) return;
      noise({ dur: 0.12, gain: 0.3 * k, from: 600, to: 120 });
      tone({ dur: 0.12, gain: 0.35 * k, from: 110, to: 45 });
    },
    playerHurt: () => {
      // At the ear, once a step of the game however many balls; the shot that kills has its own sound (died).
      if (batch.died || batch.struck) return;
      batch.struck = true;
      if (sample('player_hurt')) return;
      tone({ dur: 0.2, gain: 0.5, from: 190, to: 60, type: 'triangle' });
      noise({ dur: 0.1, gain: 0.25, from: 1200, to: 300 });
    },
    // A man came off a train onto the land: the hit, a roll in the gravel, gone to the rear (Hank, SD's
    // fell_off). The player's at the ear; an outlaw's from where he came down, as a thing that breaks is heard.
    fell: (g, ev) => {
      const mine = ev.who === 'player';
      // Into a canyon nothing lands (Hank, SD's fell_canyon): his own fall has been in the ear since he left the
      // edge; an outlaw's is one cry from where he went over, heard to 30 m and never under 0.3.
      if (g.level.air) {
        if (mine) {
          if (!peak?.falling) sample('fell_canyon_own');
          return;
        }
        const w = place(g, ev.x, ev.z, 30);
        if (sample('fell_canyon', { gain: Math.max(0.3, w.k), pan: w.pan })) return;
      }
      const at = mine ? { k: 1, pan: 0 } : place(g, ev.x, ev.z, 16);
      const k = mine ? 1 : 0.25 + 0.75 * at.k;
      if (sample('fell_off', { gain: k, pan: at.pan })) return;
      tone({ dur: 0.22, gain: 0.5 * k, from: 85, to: 38, pan: at.pan });
      noise({ dur: 0.5, gain: 0.28 * k, type: 'bandpass', from: 1100, to: 500, q: 0.7, pan: at.pan });
    },
    died: (g, ev) => {
      // Gone into a canyon: no body comes down.
      if (ev.fell && g.level.air) return;
      // The hit, the breath going out, the body down at about a second (Hank, SD).
      if (!sample('player_died')) tone({ dur: 1.4, gain: 0.4, from: 220, to: 40, type: 'triangle', attack: 0.05 });
    },
    enemyHurt: (g, ev) => {
      if (batch.dead.has(ev.id) || batch.hurt.has(ev.id)) return;
      batch.hurt.add(ev.id);
      const e = g.enemies.find((o) => o.id === ev.id);
      const w = e ? place(g, e.x, e.z, 30) : { d: 0, pan: 0, k: 0.5 };
      const at = batch.shot ? late(w.d) : hitDelay(w.d);
      bleeds(g, ev, at);
      // A bullet into a man and his grunt, from where he stands (Hank, SD). Loud on purpose: it says "you hit him".
      if (!sample('outlaw_hurt', { at, gain: 0.45 + 0.55 * w.k, pan: w.pan })) noise({ at, dur: 0.08, gain: 0.3 * w.k + 0.05, type: 'bandpass', from: 900, to: 300, q: 1, pan: w.pan });
      // A ball to the head: on top of the hurt, started with it at the same place, not lined up by their peaks
      // (Hank, SD: its crack sits just after the hit's own slap, so the two never add up).
      if (batch.head.has(ev.id) && !headHit(g, w, batch.head.get(ev.id), true, at)) tone({ at, dur: 0.09, gain: 0.2, from: 1300, to: 700, type: 'triangle' });
    },
    enemyDied: (g, ev) => {
      const e = g.enemies.find((o) => o.id === ev.id);
      const w = e ? place(g, e.x, e.z, 30) : { d: 0, pan: 0, k: 0.5 };
      // The bullet that drops him and his cry, instead of the hurt, not on top of it (Hank, SD). A man the knife
      // ended before he noticed has no cry: a grunt stopped short and his breath going out.
      // The head's sounds start with the death's own (Hank, SD: its crack sits just after the slap).
      const at = batch.shot ? late(w.d) : hitDelay(w.d);
      bleeds(g, ev, at);
      const quiet = ev.unseen && sample('outlaw_died_quiet', { gain: 0.45 + 0.55 * w.k, pan: w.pan });
      if (!quiet) sample('outlaw_died', { at, gain: 0.45 + 0.55 * w.k, pan: w.pan });
      if (batch.head.has(ev.id)) headHit(g, w, batch.head.get(ev.id), false, quiet ? 0 : at);
      // His body landing is heard when the picture says he is down (`land`, below).
    },
    spotted: (g, ev) => {
      const e = g.enemies.find((o) => o.id === ev.id);
      const w = e ? place(g, e.x, e.z, 30) : { pan: 0, k: 0.5 };
      if (e && voices.spotted(g, e)) return;
      // His shout, from where he stands.
      if (sample('outlaw_spotted', { gain: 0.4 + 0.6 * w.k, pan: w.pan })) return;
      tone({ dur: 0.09, gain: 0.16, from: 520, to: 560, type: 'sawtooth', pan: w.pan });
      tone({ at: 0.1, dur: 0.16, gain: 0.16, from: 700, to: 660, type: 'sawtooth', pan: w.pan });
    },
    alert: (g, ev) => {
      const e = g.enemies.find((o) => o.id === ev.id);
      const w = e ? place(g, e.x, e.z, 30) : { pan: 0, k: 0.5 };
      if (e && voices.alert(g, e)) return;
      // A short "huh", quiet, from where he stands.
      if (sample('outlaw_alert', { gain: 0.4 + 0.6 * w.k, pan: w.pan })) return;
      tone({ dur: 0.16, gain: 0.08, from: 420, to: 470, type: 'triangle', pan: w.pan });
    },
    door: (g, ev) => {
      // The great curtain (wave-14-acts): made as heard from the band's balcony; since 2026-12-30 the rope hangs beside it, and he stands three metres off.
      if (ev.open && g.level.show && /-curtain$/.test(ev.id)) {
        const d = g.doors?.find((o) => o.id === ev.id);
        if (sample('curtain_up', { pan: d ? place(g, d.cx, d.cz, 30).pan * 0.4 : 0 })) return;
      }
      // After the key has gone round and the bolt is drawn (about half a second: Hank, SD), when it was locked.
      // A gate that a lever opens may begin later still (its `after`): the rules say when (src/sim/doors.js).
      const wait = ev.wait ?? 0;
      const w = atDoor(g, ev);
      // A cell's door of iron bars and a hatch in a roof have Hank, SD's sounds of their own (cell_open,
      // cell_close, hatch_open, hatch_close: assets/sound/wave-1-houses); without them they sound as a door.
      // A hidden door (Hank, SD's secret_stone and secret_wood, the same sound both ways): a block dragged over
      // stone, or loaded furniture on a hinge nobody oils, by the door's look.
      if (ev.kind === 'secret') {
        const look = g.doors?.find((o) => o.id === ev.id)?.look;
        if (sample(look === 'stone' ? 'secret_stone' : 'secret_wood', { at: wait, gain: w.gain, pan: w.pan })) return;
      }
      // Two heavy leaves across a road (wave-13-wells): from the middle of the way. Rock that a blast brings down begins
      // under the blast itself (wave-15-mine's rock_fall); a drift that a slide takes has its drift_go.
      if (ev.kind === 'gate') {
        const d = g.doors?.find((o) => o.id === ev.id);
        if (d?.fall) {
          const r = place(g, d.cx, d.cz, 25);
          sample(d.fall === 'snow' ? 'drift_go' : 'rock_fall', { gain: 0.35 + 0.65 * r.k, pan: r.pan });
          return;
        }
        // One with a sound of its own (`sound`): followed, for he may walk while a gate is slow to begin.
        if (ev.open && d?.sound && carry(g, d.sound, d.sound === 'gate_chains' ? 25 : 20, () => [d.cx, d.y0 + 1.5, d.cz], 1, wait)) return;
        const q = d ? place(g, d.cx, d.cz, 20) : { k: w.gain, pan: w.pan };
        if (sample(ev.open ? 'gate_open' : 'gate_close', { at: wait, gain: q.k, pan: q.pan })) return;
      }
      const own = ev.kind === 'bars' ? 'cell' : ev.kind === 'hatch' ? 'hatch' : null;
      if (own && sample(ev.open ? `${own}_open` : `${own}_close`, { at: wait, gain: w.gain, pan: w.pan })) return;
      if (sample(ev.open ? 'door_open' : 'door_close', { at: wait, gain: w.gain, pan: w.pan })) return;
      tone({ at: wait, dur: 0.34, gain: 0.07, from: 95, to: 150, type: 'sawtooth', attack: 0.05 });
      noise({ at: wait + 0.28, dur: 0.07, gain: 0.2, from: 700, to: 150 });
    },
    // A hand and a boot on a ladder's rung, every 0.32 m climbed: Hank, SD's ladder_rung, 0.6 on top of its own
    // gain (7 dB under a step on boards, his measure). The knock is the stand-in while his file has not loaded.
    rung: (g) => {
      if (g.player.bite) {
        // On ice there are no rungs. Up, each hand is heard as it bites (SMALL, iceAxe); down, a soft one for every reach.
        if (g.player.vy < 0 && ++lowered % 2) sample(lowered % 4 === 1 ? 'axe_ice' : 'spike_ice', { gain: 0.36, rate: 0.9 });
        return;
      }
      if (sample('ladder_rung', { gain: 0.6 })) return;
      noise({ dur: 0.05, gain: 0.1, from: 520, to: 170 });
    },
    locked: (g, ev) => {
      // A locked cell rattles as iron (Hank, SD's cell_locked, assets/sound/wave-1-houses); without it as a door.
      if (ev?.kind === 'bars' && sample('cell_locked')) return;
      if (sample('door_locked')) return;
      click(0, 0.25, 1300);
      click(0.08, 0.2, 1100);
      click(0.16, 0.25, 1300);
    },
    unlocked: () => {
      if (sample('door_unlocked')) return;
      click(0, 0.3, 1800);
      tone({ at: 0.05, dur: 0.12, gain: 0.12, from: 900, to: 1200, type: 'triangle' });
    },
    pickup: (g, ev) => {
      if (ev.weapon && sample('weapon_found')) return; // his for good
      const name = pickupSound(ev.kind);
      if (name && sample(name)) return;
      tone({ dur: 0.08, gain: 0.14, from: 660, type: 'triangle' });
      tone({ at: 0.07, dur: 0.14, gain: 0.14, from: 880, type: 'triangle' });
    },
    // ---- The graveyard (src/sim/night.js, Hank, SD's wave-19).
    lantern: (g, ev) => {
      sample(ev.on ? 'lantern_on' : 'lantern_off') || click(0, 0.2, ev.on ? 2100 : 900);
    },
    /** One who lay among the dead gets up: it is the warning, so it is never faint. */
    rises: (g, ev) => {
      if (dead) dead.rose = ctx.currentTime;
      const w = placed(g, [ev.x, ev.y + 0.5, ev.z], 14);
      const under = g.level.ear?.graves ? ward(g) !== 'hill' : false;
      sample('grave_rise', { index: (under ? 2 : 0) + Math.floor(Math.random() * 2), gain: Math.max(0.35, w.k), pan: w.pan }) || noise({ dur: 1.2, gain: 0.16, from: 380, to: 120, attack: 0.2, pan: w.pan });
    },
    fright: (g, ev) => {
      const at = [ev.x, ev.y, ev.z];
      const near = (reach, least = 0) => {
        const w = placed(g, at, reach);
        return { gain: Math.max(least, w.k), pan: w.pan };
      };
      if (ev.what === 'breath') {
        if (dead) dead.breath = ctx.currentTime;
        sample('fright_breath', { index: 0, pan: -1 });
        sample('fright_breath', { index: 1, pan: 1 });
      } else if (ev.what === 'candles') sample('fright_candles');
      else if (ev.what === 'ghost' && ev.from && ev.to) {
        const from = g.t;
        carry(g, 'fright_ghost', 12, (now) => {
          const k = (now.t - from) / ev.time;
          return k > 1 ? null : [0, 1, 2].map((i) => ev.from[i] + (ev.to[i] - ev.from[i]) * k + (i === 1 ? 1 : 0));
        });
      } else if (ev.what === 'bell') sample('fright_bell', dead && dead.where !== 'hill' && dead.where !== 'nave' ? { gain: 0.4 } : near(60));
      else sample(`fright_${ev.what}`, near(...({ slam: [25, 0.6], crows: [25], lid: [18, 0.5], knock: [12, 0.35] }[ev.what] ?? [16])));
    },
    // The wanted men's own fights (src/sim/bosses.js). Hank, SD's sounds by the names asked for (boss_laugh, boss_fuse
    // and so on: docs/sound-demands.md); under each a stand-in from his library or made in code, until his is in.
    boss: (g, ev) => {
      const w = place(g, ev.x, ev.z, ev.what === 'laugh' || ev.what === 'flees' ? 34 : 24);
      if (g.enemies.find((e) => e.id === ev.id)?.fight?.kind === 'coffins') {
        // The undertaker: a lid falls to, another opens somewhere, he throws it back; his coach gun; the lights go.
        const q = place(g, ev.x, ev.z, 18);
        if (ev.what === 'enter') return void sample('coffin_slam', { gain: Math.max(0.3, q.k), pan: q.pan });
        if (ev.what === 'creak') return void (around3(g, 'coffin_open', [ev.x, ev.y + 1.2, ev.z], Math.max(0.6, place(g, ev.x, ev.z, 20).k)) || noise({ dur: 1.2, gain: 0.2, type: 'bandpass', from: 700, to: 1500, q: 6, pan: q.pan }));
        if (ev.what === 'step') return void sample('pell_step', { gain: Math.max(0.5, q.k), pan: q.pan });
        if (ev.what === 'dark') return void sample('pell_dark');
        if (ev.what === 'load') {
          for (const [name, t] of [['shotgun_open', 0.15], ['shotgun_shell', 0.7], ['shotgun_shell', 1.1], ['shotgun_shut', 1.6]]) sample(name, { gain: Math.max(0.3, q.k), pan: q.pan, land: (peak) => Math.max(0, t - peak) });
          return;
        }
      }
      if (g.enemies.find((e) => e.id === ev.id)?.fight?.kind === 'diver') {
        const q = place(g, ev.x, ev.z, 20);
        if (ev.what === 'leap') return void sample('tarr_dive', { gain: Math.max(0.3, q.k), pan: q.pan, at: Math.max(0, FIGHTS.diver.dive - 0.21) });
        if (ev.what === 'dive') return;
        if (ev.what === 'up') return void sample('tarr_up', { gain: Math.max(0.35, q.k), pan: q.pan });
        if (ev.what === 'sluice') return void (sample('boss_whistle', { gain: Math.max(0.4, q.k), pan: q.pan }) || tone({ dur: 0.7, gain: 0.2 * Math.max(0.4, q.k), from: 1900, to: 2300, type: 'square', pan: q.pan }));
        if (ev.what === 'load') return void sample('harpoon_load', { gain: 0.8 * q.k, pan: q.pan });
        if (ev.what === 'cut') return void sample('knife_cut', { gain: 0.8 });
      }
      const gain = 0.3 + 0.7 * w.k;
      const pan = w.pan;
      if (ev.what === 'laugh' || ev.what === 'flees') {
        // His laugh goes with him while he runs; waiting in his room it is lower (Hank, SD).
        const man = g.enemies.find((e) => e.id === ev.id);
        if (man && carry(g, 'boss_laugh', 30, () => (man.alive ? [man.x, man.y + 1.6, man.z] : null), ev.what === 'flees' ? 1 : 0.8)) return;
      }
      const play = { whistle: 'boss_whistle', alone: 'boss_whistle', raise: 'boss_sabre', cut: 'boss_cut', miss: 'boss_cut', snuff: 'boss_snuff' }[ev.what];
      if (play && sample(play, { gain, pan, at: ev.what === 'snuff' ? 0.3 : 0 })) return;
      if (ev.what === 'laugh' || ev.what === 'flees') {
        // A cracked music-hall laugh, five falling notes: only to be found by.
        for (let i = 0; i < 6; i++) tone({ at: i * 0.13, dur: 0.1, gain: 0.2 * gain, from: 640 - i * 38, to: 470 - i * 34, type: 'sawtooth', pan });
      } else if (ev.what === 'whistle' || ev.what === 'alone') {
        for (const [i, d] of [[0, 0.16], [0.24, 0.16], [0.48, 0.4]]) tone({ at: i, dur: d, gain: 0.2 * gain, from: 2150, to: 2250, type: 'square', pan });
      } else if (ev.what === 'raise') {
        sample('knife_draw', { gain, pan });
        noise({ dur: 0.35, gain: 0.12 * gain, type: 'bandpass', from: 2600, to: 6200, q: 5, pan });
      } else if (ev.what === 'charge') sample('outlaw_spotted', { gain, pan });
      else if (ev.what === 'cut') sample('knife_cut', { gain, pan });
      else if (ev.what === 'reload') {
        // His gun open, the empties out, and round by round full again: the time you have.
        sample('revolver_open', { gain, pan }) || click(0, 0.2 * gain, 1500);
        for (let i = 0; i < 5; i++) sample('revolver_round', { at: 0.5 + i * 0.3, gain, pan }) || click(0.5 + i * 0.3, 0.16 * gain, 1900, pan);
        sample('revolver_slap', { at: 2.1, gain, pan });
      } else if (ev.what === 'load') {
        // The trapper's one-shot rifle, on the three moments of his own move (Virgil, AD: gang-acts.js, `load`): the lever down, the round in, shut.
        for (const [name, t, pitch] of [['rifle_lever_down', 0.29, 1500], ['rifle_round', 1.05, 1900], ['rifle_lever_up', 1.36, 2400]]) {
          sample(name, { gain, pan, land: (peak) => Math.max(0, t - peak) }) || click(t, 0.18 * gain, pitch, pan);
        }
      } else if (ev.what === 'valve') noise({ dur: 0.5, gain: 0.2 * gain, type: 'bandpass', from: 900, to: 2600, q: 1.2, pan });
      else if (ev.what === 'snuff') noise({ dur: 0.45, gain: 0.3 * gain, type: 'lowpass', from: 900, to: 160, pan });
      else if (ev.what === 'lift') sample('lift_wood', { gain, pan });
      else if (ev.what === 'slam') sample('lift_wood', { gain: gain * 0.7, pan });
      else if (ev.what === 'knock') sample('thud_boards', { gain: gain * 0.35, pan });
      else if (ev.what === 'duel' || ev.what === 'angry') sample('outlaw_alert', { gain, pan });
    },
    /** It leaves his hand: the fuse burns until it goes off. */
    thrown: (g, ev) => {
      if (ev.kind === 'rocket') {
        // Off with a hiss and a whistle going away, or up into the sky; it stops when it bursts.
        breakOff(spits, 0.04);
        spits = null;
        const there = (now) => {
          const o = now.flying.find((f) => f.id === ev.id);
          return o ? [o.x, o.y, o.z] : null;
        };
        if (carry(g, ev.up ? 'rocket_rise' : 'rocket_go', ev.up ? 30 : 20, there)) return;
      }
      if (ev.kind === 'oil' && sample('oil_throw')) return;
      const w = place(g, ev.x, ev.z, 16);
      // His own stick (`stick`) leaves his hand at the ear; a wanted man's from where he stands.
      if (ev.kind !== 'stick' || !sample('dynamite_throw')) sample('throw', { gain: 0.3 + 0.7 * w.k, pan: w.pan });
      if (ev.kind !== 'dynamite' && ev.kind !== 'stick') return;
      if (carry(g, 'boss_fuse', 14, (now) => {
        const o = now.flying.find((f) => f.id === ev.id);
        return o ? [o.x, o.y, o.z] : null;
      })) return;
      noise({ dur: 2.2, gain: 0.1 * (0.4 + 0.6 * w.k), type: 'highpass', from: 3600, pan: w.pan });
      for (let i = 0; i < 14; i++) click(rnd() * 2.2, (0.03 + rnd() * 0.05) * (0.4 + 0.6 * w.k), 3000 + rnd() * 4000, w.pan);
    },
    lit: (g, ev) => {
      if (ev.weapon === 'rocket' && (spits = sample('rocket_lit'))) return;
      if (!sample('dynamite_match')) noise({ dur: 0.4, gain: 0.14, type: 'bandpass', from: 2600, to: 4200, q: 0.8, attack: 0.02 });
    },
    // Lamp oil (src/sim/oil.js): it breaks, burns where it lies, and goes out.
    spill: (g, ev) => {
      const w = placed(g, [ev.x, ev.y, ev.z], 18);
      sample('oil_break', { gain: w.k, pan: w.pan }) || sample('bottle_break', { gain: w.k, pan: w.pan });
      if (ev.r) carry(g, 'oil_burn', 12, (now) => (now.fires.some((f) => f.id === ev.id && f.time - f.t > 0.5) ? [ev.x, ev.y, ev.z] : null), 1, 0.4);
    },
    burntOut: (g, ev) => {
      const w = placed(g, [ev.x, ev.y, ev.z], 10);
      sample('oil_out', { gain: w.k, pan: w.pan });
    },
    stickLaid: (g, ev) => {
      if (ev.kind === 'rocket' && sample('rocket_stand')) {
        // Its stick in the ground, the fuse caught, and it burns till it goes up.
        sample('rocket_lit', { at: 0.28 });
        carry(g, 'dynamite_fuse', 12, (now) => {
          const o = now.flying.find((f) => f.id === ev.id);
          return o && !o.up ? [o.x, o.y, o.z] : null;
        }, 0.7, 0.5);
        return;
      }
      if (!sample('dynamite_lay')) sample('putdown_wood', { gain: 0.6 });
    },
    // The rope of the lasso: let go, round a man, round a post, on nothing.
    rope: (g, ev) => {
      if (ev.by === 'harpoon') {
        if (ev.what === 'throw') return void harpoon(g);
        const w = place(g, ev.x, ev.z, 14);
        if (ev.what !== 'miss') sample('harpoon_wood', { gain: 0.35 + 0.65 * w.k, pan: w.pan });
        return;
      }
      if (ev.what === 'throw') {
        sample('lasso_throw');
        ropeRun = sample('lasso_run');
        return;
      }
      breakOff(ropeRun);
      ropeRun = null;
      const w = place(g, ev.x, ev.z, ev.what === 'miss' ? 10 : 14);
      const name = ev.what === 'man' ? 'lasso_man' : ev.what === 'miss' ? 'lasso_miss' : 'lasso_wood';
      const half = ev.what === 'thing' || ev.what === 'load' ? 0.5 : 1;
      if (!sample(name, { gain: half * (0.35 + 0.65 * w.k), pan: w.pan })) sample('thud_dirt', { gain: 0.3 * half, pan: w.pan });
      if (ev.what === 'man' || ev.what === 'post') sample('lasso_pull', { at: ev.what === 'man' ? 0.05 : 0 });
    },
    // A man taken off his feet: the breath knocked out of him, then his body on the ground, and the ground under him while
    // the rope drags him. That he gets up is heard before he stands (weaponsOwn, above).
    enemyDown: (g, ev) => {
      const w = place(g, ev.x, ev.z, 10);
      sample('outlaw_pulled', { gain: 0.35 + 0.65 * w.k, pan: w.pan });
      const under = raycast(g.world, ev.x, ev.y + 0.4, ev.z, 0, -1, 0, 3, true);
      const fall = { at: 0.2, gain: 0.7 * (0.35 + 0.65 * w.k), pan: w.pan };
      if (!(under && BULLET_WOOD.has(under.box.mat) && sample('outlaw_fall_wood', fall))) sample('outlaw_fall', fall);
      const man = ev.rope && g.enemies.find((e) => e.id === ev.id);
      if (man) carry(g, 'outlaw_dragged', 8, () => (man.alive && man.drag > 0 ? [man.x, man.y + 0.3, man.z] : null));
    },
    blast: (g, ev) => {
      if (ev.kind === 'rocket') {
        const far = placed(g, [ev.x, ev.y, ev.z], ev.up ? 60 : 30);
        if (sample(ev.up ? 'rocket_sky' : 'rocket_burst', { gain: 0.3 + 0.7 * far.k, pan: far.pan })) return;
      }
      const w = place(g, ev.x, ev.z, ev.kind === 'cask' ? 14 : 25);
      const gain = 0.35 + 0.65 * w.k;
      if (ev.kind === 'cask') return void (sample('boss_cask', { gain, pan: w.pan }) || sample('smash_barrel', { gain, pan: w.pan }));
      if (sample('boss_blast', { gain, pan: w.pan })) return;
      noise({ dur: 0.09, gain: 0.7 * gain, type: 'lowpass', from: 6000, to: 900, pan: w.pan });
      noise({ dur: 1.5, gain: 0.6 * gain, type: 'lowpass', from: 700, to: 60, pan: w.pan });
      tone({ dur: 0.7, gain: 0.6 * gain, from: 95, to: 28, pan: w.pan });
    },
    steam: (g, ev) => {
      const w = place(g, ev.x, ev.z, 20);
      const gain = 0.3 + 0.7 * w.k;
      if (ev.snow && sample('snow_whirl', { gain, pan: w.pan })) return;
      if (sample('boss_steam', { gain, pan: w.pan })) return;
      if (sample('steam_off', { gain, pan: w.pan })) return;
      noise({ dur: 4.5, gain: 0.3 * gain, type: 'highpass', from: 2200, to: 3800, pan: w.pan });
    },
    slam: (g, ev) => {
      const w = place(g, ev.x, ev.z, 20);
      const gain = 0.35 + 0.65 * w.k;
      if (sample('boss_slam', { gain, pan: w.pan })) return;
      sample('thud_boards', { gain, pan: w.pan });
      tone({ dur: 0.3, gain: 0.5 * gain, from: 90, to: 34, pan: w.pan });
    },
    // A gold star found: the first and the second each a step higher, and the last one comes home (Hank, SD).
    star: (g, ev) => {
      // In the key of the song that plays; and if it ends the level, the end's strings with it (mine).
      batch.key = music.key();
      if (sample(ev.n >= ev.of ? 'star_last' : 'star', { index: ev.n - 1, rate: batch.key })) return;
      [784, 988, 1175, 1568].forEach((f, i) => tone({ at: i * 0.07, dur: i === 3 ? 0.7 : 0.18, gain: 0.13, from: f * (1 + 0.06 * (ev.n - 1)), type: 'triangle' }));
    },
    // A hidden place found: kin to a star, lower and more curious (Hank, SD).
    secret: () => {
      if (sample('secret', { rate: music.key() })) return;
      [523, 659, 784, 1047].forEach((f, i) => tone({ at: i * 0.09, dur: 0.22, gain: 0.13, from: f, type: 'triangle' }));
    },
    // One beat after the last star's last string, so the two are one piece of music (Hank, SD).
    cleared: () => {
      if (sample('cleared', { at: 0.75, rate: batch.key })) return;
      [392, 523, 659, 784, 1047].forEach((f, i) => tone({ at: 0.5 + i * 0.16, dur: i === 4 ? 0.9 : 0.24, gain: 0.16, from: f, type: 'triangle' }));
    },
  };

  const api = {
    /** A browser only lets sound start from a click or a key. */
    unlock() {
      ready();
      if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {});
    },
    setVolume(v) {
      volume = v;
      if (master && !quiet) master.gain.setTargetAtTime(v, ctx.currentTime, 0.05);
    },
    /** The place around you against the rest: 0 to 1. */
    setPlace(v) {
      opts.place = v;
      if (around) around.gain.setTargetAtTime(v, ctx.currentTime, 0.05);
    },
    /** The songs against the rest: 0 is none. */
    setMusic(v) {
      opts.music = v;
      music?.setLoud(v);
    },
    /**
     * Once a frame: which song belongs to this moment (its name in SAMPLES, or null) and how it is played
     * (src/audio/music.js). Never starts the sound itself: that takes a click or a key. While the beat test's drum
     * plays there is no song: only the train's goes at the drum's speed.
     */
    song(name, how, g = null) {
      if (!ctx || ctx.state !== 'running') return;
      const organ = g?.level.ear?.carousel;
      const d = organ ? Math.hypot(organ[0] - g.player.x, organ[2] - g.player.z) : Infinity;
      const train = g?.level.train;
      // A song for each of its places; or one that is gone while the flood comes, and comes back in the middle.
      const S = g?.level.songs ? songHere(g) : g?.flood ? { name: vale && !vale.lost ? name : null, soon: name, all: [name], back: vale?.back ?? 0, at: g.flood.stage ? SAMPLES[name]?.again : null } : { name, back: 0.5 * inHill(g) };
      if (!g?.level.songs) chosen = { on: null, next: null, since: 0 };
      const own = g?.level.songs ? settled(S.name) : S.name;
      if (own !== S.name) S.soon = S.name; // where he is now is fetched while he makes up his mind
      // Still so when the level is won and the song has gone: the organ must not come up under the end's strings.
      sung = !drum.level && !!SAMPLES[own] && (opts.music ?? 1) > 0;
      music.tick(drum.level ? null : own, how, { ...S, d, wheels: train && rail ? { every: train.rail / train.speed, zero: rail.seen - rail.pos } : null });
    },
    /** Seconds the train's wheels are ahead of the game's own clock, so the picture knocks when they do. */
    joint: () => (rail && wheels !== null && drum.zero !== null ? drum.zero - wheels : 0),
    /** For a test: the song that plays, how far into it and how loud; on a train, how far its wheels run ahead of it. */
    playing() {
      const s = music?.now() ?? null;
      if (fair?.organ) return { ...s, organ: +fair.organ.gn.gain.value.toFixed(4) };
      return s && rail ? { ...s, wheels: +(rail.pos + s.from - rail.seen).toFixed(3) } : s;
    },
    /** Another window came in front (or went): silence, for as long as it is there. */
    setQuiet(on) {
      if (quiet === on) return;
      quiet = on;
      if (master) master.gain.setTargetAtTime(on ? 0 : volume, ctx.currentTime, 0.08);
    },
    click() {
      if (ready()) click(0, 0.12, 1800);
    },
    /** His knuckle on the board, as he picks a job (Hank, SD); away from the ranch the menu's own click. */
    knock() {
      if (ready() && !sample('board_pick')) click(0, 0.12, 1800);
    },
    /** The six-shooter once, to hear how loud the game is set. */
    test() {
      if (ready() && !sample('revolver_shot')) click(0, 0.6, 900);
    },
    /** The beat test: 0 no drum; 1 or 2 the drum plays while the game runs. */
    setBeat(level) {
      drum.level = level;
      drum.zero = null;
    },
    clock,
    /**
     * An outlaw ('down'), his hat ('hat') or his gun ('gun') meets the ground at `at` [x, y, z]: the picture
     * tells the true moment (Virgil, AD's men fall each in his own way and time), so the sound starts then, and
     * its loudest moment comes 0.03 to 0.06 s after the touch (the gun's knock is at the file's start). On boards
     * the body, the gun and the boots sound of boards; stone and all else count as dirt for now (Hank, SD).
     * After a fall over an edge 'down' comes with the `speed` he lands at, and has a harder sound.
     * A boot coming down ('step', with the man's `speed` in metres a second and his `id`): a heavier boot than
     * the player's, with a spur. Only the nearest few walking men are heard, a walk quieter than a run, and never
     * one file twice in a row for one man.
     */
    /**
     * A moment of a horse's own (Virgil, AD's herd.on): 'stamp', 'step', 'snort', 'pull', 'rear', 'chew' or
     * 'drink' at [x, y, z], how strong (0 to 1), and which horse.
     */
    horse(g, what, at, strength = 1, id = null) {
      const H = HORSE[what];
      if (!ready() || !H || horseWait.length >= 48) return;
      const k = Math.max(0, Math.min(1, strength));
      const w = place(g, at[0], at[2], SMALL_NEAR);
      const loud = smallGain(w, typeof H.end === 'function' ? H.end(k) : H.end);
      if (loud <= 0) return;
      if (H.nearest) {
        // Only for the horses nearest the player: how many others of the level stand nearer than this one.
        let nearer = 0;
        for (const o of g.level.view.horses ?? []) {
          if (o.id === id || (H.tied && !o.tied)) continue;
          if (Math.hypot(o.x - g.player.x, o.z - g.player.z) < w.d - 0.01) nearer += 1;
        }
        if (nearer >= H.nearest) return;
      }
      if (H.again) {
        const key = `${what}:${id}`;
        const last = horseLast.get(key);
        if (last !== undefined && g.t >= last && g.t - last < H.again) return;
        horseLast.set(key, g.t);
      }
      // What his hoof comes down on: a car of the train is boards; elsewhere, what lies under him.
      let wood = false;
      if (what === 'step' || what === 'stamp') {
        const below = g.level.train && at[1] >= g.level.train.floor ? null : raycast(g.world, at[0], at[1] + 0.4, at[2], 0, -1, 0, 3, true);
        wood = below ? BULLET_WOOD.has(below.box.mat) : !!g.level.train && at[1] >= g.level.train.floor;
      }
      horseWait.push({ what, w, loud, k, wood });
    },
    /**
     * A hanging sign of Virgil, AD's (his boards.on): 'creak' (the wind, or its swing after a hit; he tells it only
     * within 9 m and at most once in 1.6 s a sign) or 'clang' (the player's ball strikes it), at [x, y, z], how
     * hard (0 to 1). Hank, SD's sign_creak and sign_clang (assets/sound/wave-1-signs). How far they are heard
     * is mine; his: the clang a moment after the shot, as a bullet's hit, since the gun covers it at the shot
     * itself; the creak never under 0.3 of its gain, or the wind's lightest is lost in the wind's bed.
     */
    sign(g, what, at, strength = 1) {
      if (!ready() || (what !== 'creak' && what !== 'clang')) return;
      const k = Math.max(0, Math.min(1, strength));
      const w = place(g, at[0], at[2], SMALL_NEAR);
      if (what === 'clang') {
        const loud = smallGain(w, 45) * (0.4 + 0.6 * k);
        if (loud <= 0) return;
        const at = late(w.d);
        if (sample('sign_clang', { at, gain: loud, pan: w.pan })) return;
        // The stand-in while his file has not loaded: a short ring of thin iron.
        tone({ at, dur: 0.32, gain: 0.07 * loud, from: 1750, to: 1690, type: 'triangle', attack: 0.002, pan: w.pan });
        tone({ at, dur: 0.2, gain: 0.04 * loud, from: 2630, to: 2580, type: 'sine', attack: 0.002, pan: w.pan });
        opts.heard?.push('sign_clang stand-in');
        return;
      }
      const loud = smallGain(w, 14) * (0.3 + 0.7 * k);
      if (loud <= 0) return;
      if (sample('sign_creak', { gain: loud, pan: w.pan })) return;
      // The stand-in while his file has not loaded: a dry hinge, short and quiet.
      tone({ dur: 0.26, gain: 0.03 * loud, from: 410, to: 520, type: 'sawtooth', attack: 0.06, pan: w.pan });
      opts.heard?.push('sign_creak stand-in');
    },
    /**
     * A small thing of the town tells a moment (view.onSmall): 'pot', 'pumpkin', 'tin', 'flap', 'hens', at
     * [x, y, z], how hard. `by` 'shot': the player's own ball did it, so it waits clear of his gun as every hit.
     */
    small(g, what, at, strength = 1, by = null) {
      const S = SMALL[what];
      if (!ready() || !S) return;
      if (S.again && smallLast[what] !== undefined && g.t >= smallLast[what] && g.t - smallLast[what] < S.again) return;
      const k = Math.max(0, strength);
      // A thing that breaks is heard as the other things that break; the rest are small sounds that fade to nothing.
      const w = place(g, at[0], at[2], S.breaks ? 16 : SMALL_NEAR);
      const loud = (S.breaks ? 0.25 + 0.75 * w.k : smallGain(w, S.end)) * S.gain(k);
      if (loud <= 0) return;
      if (S.lines) {
        // The washing: only the lines nearest him are heard. The lines are the level's own ("dressing"); the sheet
        // hangs on the one nearest to it.
        const p = g.player;
        const lines = (g.level.view.dressing ?? []).filter((o) => o.kind === 'washing');
        let own = null;
        let best = Infinity;
        for (const o of lines) {
          const d = Math.hypot(o.x - at[0], o.z - at[2]);
          if (d < best) [best, own] = [d, o];
        }
        if (own) {
          const mine = Math.hypot(own.x - p.x, own.z - p.z);
          let nearer = 0;
          for (const o of lines) if (o !== own && Math.hypot(o.x - p.x, o.z - p.z) < mine) nearer++;
          if (nearer >= S.lines) return;
        }
      }
      smallLast[what] = g.t;
      // His own ball: held clear of his gun, as every hit. Run into, or an outlaw's ball: at once (Hank, SD).
      const start = by === 'shot' ? late(w.d) : 0;
      if (sample(S.file, { at: start, gain: loud, pan: w.pan, rate: S.rate })) return;
      // A thing without its own file yet may sound as another does (the jar as a pot).
      const as = S.or ? SMALL[S.or] : null;
      if (as && sample(as.file, { at: start, gain: loud, pan: w.pan })) return;
      (S.standIn ?? as?.standIn)?.(start, loud, w.pan);
      opts.heard?.push(`${S.file} stand-in`);
    },
    land(g, what, at, speed = 0, id = null) {
      if (!ready()) return;
      if (what !== 'down' && what !== 'gun' && what !== 'hat' && what !== 'step') return;
      if (what === 'step') {
        const w = place(g, at[0], at[2], SMALL_NEAR);
        // Rock between two floors: a metre up or down counts for as many as it does for the men's own ears (`muffle`).
        const deep = Math.abs(at[1] - g.player.y) * g.level.muffle;
        if (deep > 0) {
          w.d = Math.hypot(w.d, deep);
          w.k = 1 / (1 + (w.d / SMALL_NEAR) * (w.d / SMALL_NEAR));
        }
        const loud = smallGain(w, STEP_END);
        if (loud <= 0) return;
        let nearer = 0;
        for (const o of g.enemies) {
          if (!o.alive || o.id === id || (o.x - o.px) ** 2 + (o.z - o.pz) ** 2 < 2e-5) continue;
          if (Math.hypot(o.x - g.player.x, o.z - g.player.z) < w.d) nearer += 1;
        }
        if (nearer >= STEPS_HEARD) return;
        const below = raycast(g.world, at[0], at[1] + 0.4, at[2], 0, -1, 0, 3, true);
        const mat = below?.box.mat;
        const man = { x: at[0], y: at[1], z: at[2] };
        const stone = !!bank.outlaw_step_stone && onStone(g, mat, man.x, man.y, man.z);
        const name = BULLET_WOOD.has(mat) && SAMPLES.outlaw_step_wood ? 'outlaw_step_wood'
          : stone ? (wetStone(g, man) ? 'outlaw_step_stone_wet' : 'outlaw_step_stone') : 'outlaw_step';
        const n = SAMPLES[name]?.files.length ?? 0;
        if (!n) return;
        const last = stepLast.get(id) ?? -1;
        let index = Math.floor(Math.random() * (last < 0 ? n : Math.max(1, n - 1)));
        if (last >= 0 && n > 1 && index >= last) index += 1;
        stepLast.set(id, index);
        const pace = Math.max(0.6, Math.min(1, STEP_WALK + ((1 - STEP_WALK) * (speed - 1.4)) / 1.6));
        sample(name, { index, gain: loud * pace, pan: w.pan });
        // In a vault with him, his echo carries further than his boots, and says less of where he is. The nearest two only (Hank, SD).
        const room = stone && nearer < 2 ? roomOf(g, man) : null;
        if (room && room === roomOf(g)) sample(room, { gain: Math.sqrt(loud * pace), pan: w.pan / 3 });
        return;
      }
      const under = raycast(g.world, at[0], at[1] + 0.4, at[2], 0, -1, 0, 3, true);
      const wood = !!under && BULLET_WOOD.has(under.box.mat);
      if (what === 'down') {
        const w = place(g, at[0], at[2], 30);
        const gain = 0.35 + 0.65 * w.k;
        // A man who went over an edge and down (the picture then gives how fast he lands): a hard slap of his
        // own instead of the fall, all of it at 7.7 m a second and more, 0.7 of it at 4.8 (a drop of 1.2 m, the
        // least his men fall). On boards the boards sound under it (Hank, SD).
        if (speed > 0) {
          const hard = Math.max(HARD_LEAST, Math.min(1, HARD_LEAST + ((1 - HARD_LEAST) * (speed - 4.8)) / 2.9));
          if (sample('outlaw_fall_hard', { gain: gain * hard, pan: w.pan })) {
            if (wood) sample('outlaw_fall_wood', { gain, pan: w.pan });
            return;
          }
        }
        if ((wood && sample('outlaw_fall_wood', { gain, pan: w.pan })) || sample('outlaw_fall', { gain, pan: w.pan })) return;
        tone({ dur: 0.18, gain: 0.4 * w.k + 0.05, from: 120, to: 40, pan: w.pan });
        noise({ dur: 0.14, gain: 0.25 * w.k, from: 500, to: 100, pan: w.pan });
        return;
      }
      // The small things: from where they land, faded as a bullet's hit is, and to nothing past the fall's reach.
      const w = place(g, at[0], at[2], SMALL_NEAR);
      const gain = smallGain(w, LAND_END);
      if (gain <= 0) return;
      if (what === 'hat') sample('outlaw_hat_land', { gain, pan: w.pan });
      else if (!(wood && sample('outlaw_gun_land_wood', { gain, pan: w.pan }))) sample('outlaw_gun_land', { gain, pan: w.pan });
    },
    onEvents(g, events) {
      if (!events.length || !ready()) return;
      batch.hurt.clear();
      batch.worn.clear();
      batch.wornAs.clear();
      batch.dead.clear();
      batch.head.clear();
      batch.died = false;
      batch.struck = false;
      batch.rang = false;
      batch.shot = false;
      batch.cut.clear();
      batch.dripped = false;
      batch.key = 1;
      for (const ev of events) {
        if (ev.type === 'enemyDied') batch.dead.add(ev.id);
        // A thing that took a ball and stands: heard instead of the wall's hit, each kind of hit once.
        if (ev.type === 'worn' && (ev.by === 'shot' || ev.by === 'outlaw')) {
          const name = wornInto(ev);
          if (name && bank[name]?.[0]) batch.worn.set(ev.id, name);
        }
        if (ev.type === 'shot') batch.shot = true; // the player's own gun went off: what it hit is held clear of it
        // Who took it in the head, counted as the paint counts it (src/data/feel.js).
        const hits = ev.type === 'shot' ? ev.hits : ev.type === 'slash' ? [ev.hit] : ev.type === 'knifeHit' ? [ev] : null;
        // Who bleeds: not from a broom; from a blade a little less than from a ball.
        if (hits && ev.weapon !== 'broom') for (const h of hits) if (h.enemy) batch.cut.set(h.enemy, ev.type === 'shot' ? 1 : 0.7);
        if (hits) for (const id of headshots(hits)) batch.head.set(id, { point: hits.find((h) => h.enemy === id && h.kind === 'head').point, dir: ev.dir });
        if (ev.type === 'died') batch.died = true;
      }
      seenG = g;
      for (const ev of events) PLAY[ev.type]?.(g, ev);
      voices.onEvents(g, events);
    },
    /**
     * The air of the place. Hank, SD's bed for the time of day where there is one (`street_golden`: one file,
     * stereo, played flat and looped end to start with no fade, under everything); else my wind, lower at night.
     * `train`: the level is a train under way, or a place with airs of its own (a level's `air`); its own sound
     * is made a frame at a time (`rails`, `peaks`), and no street's.
     */
    ambience(sky, train = null) {
      if (train) air = null;
      if (!ready()) return;
      this.hush();
      if (train) return;
      air = sky;
      const bed = SAMPLES[`street_${sky}`];
      const buf = bed ? bank[`street_${sky}`]?.[0] : null;
      if (buf) {
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        const g = ctx.createGain();
        g.gain.value = 0;
        g.gain.setTargetAtTime(bed.gain, ctx.currentTime, 0.5);
        src.connect(g).connect(around);
        src.start();
        wind = { src, lfo: null, g };
        return;
      }
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      src.loop = true;
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = sky === 'night' ? 260 : 420;
      f.Q.value = 0.5;
      const g = ctx.createGain();
      g.gain.value = 0;
      g.gain.setTargetAtTime(sky === 'night' ? 0.035 : 0.05, ctx.currentTime, 1.5);
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.09;
      const depth = ctx.createGain();
      depth.gain.value = 140;
      lfo.connect(depth).connect(f.frequency);
      src.connect(f).connect(g).connect(around);
      src.start();
      lfo.start();
      wind = { src, lfo, g };
    },
    hush() {
      voices.clear();
      air = null;
      wheels = null;
      carryStop();
      railStop();
      peakStop();
      lakeStop();
      hillStop();
      fairStop();
      tentStop();
      missionStop();
      deadStop();
      valeStop();
      snowStop();
      yardStop();
      horseWait = [];
      if (rumble) rumble.gn.gain.setTargetAtTime(0, ctx.currentTime, 0.033);
      if (!wind) return;
      const w = wind;
      wind = null;
      w.g.gain.setTargetAtTime(0, ctx.currentTime, 0.3);
      setTimeout(() => {
        try {
          w.src.stop();
          w.lfo?.stop();
        } catch {
          // already stopped
        }
      }, 1500);
    },
  };
  return api;
}
