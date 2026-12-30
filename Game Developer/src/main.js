// The page's own start: it reads the levels, opens the picture, the HUD, the menu, the sound and the input, and
// runs the loop. The game itself is src/sim (pure): here it is stepped sixty times a second with what the player
// means, and the picture is drawn between two steps so it is smooth on any screen.
//
// For testing (docs/tests.md): ?mute=1 no sound · ?level=<id> straight into a level · ?drive=1 no mouse lock, the
// game is driven from window.dev · ?bot=1 the test bot plays in the real picture · ?q=low|medium|high · ?fps=1
// · ?seed=<n> the same luck every time.

import { LEVELS, TRIALS } from './data/levels/index.js';
import RANCH from './data/ranch.js';
import { SKIES } from './data/skies.js';
import { HOLD_AGAIN } from './data/feel.js';
import { readLevel, PLANS } from './sim/level.js';
import { HOUSES } from './data/houses.js';
import { createGame, stepGame, goalDown, outlawsLeft, starsLeft, STEP } from './sim/game.js';
import { hints } from './sim/stars.js';
import { fromPlace, keepPlace } from './sim/parts.js';
import { WEAPONS, WEAPON_ORDER } from './data/weapons.js';
import { DIFFICULTY } from './data/enemies.js';
import { makeBot, botInput } from './sim/bot.js';
import { makeWeapons } from './sim/weapons.js';
import { carried, newSave, recordClear, recordFound, recordTry, setBelt } from './sim/progress.js';
import { createView, QUALITY } from './view/view.js';
import { makeInput } from './game/input.js';
import { loadSettings, saveSettings } from './game/settings.js';
import { readLayout } from './game/keys.js';
import { loadSave, storeSave } from './game/storage.js';
import { makeHud } from './ui/hud.js';
import { makeWaymark } from './ui/waymark.js';
import { makeMenu } from './ui/menu.js';
import { makeSound } from './audio/sound.js';

const TITLE = 'Long Gone'; // Robin, 2026-12-27 (docs/names.md)

const params = new URLSearchParams(location.search);
const driving = params.get('drive') === '1';
const botPlays = params.get('bot') === '1';
const free = driving || botPlays; // the game runs without holding the mouse

// What goes wrong is written on the page, so a screenshot from any device shows it.
const logEl = document.getElementById('log');
function report(text) {
  logEl.hidden = false;
  logEl.textContent += `${text}\n`;
}
window.addEventListener('error', (e) => report(`${e.message}  (${(e.filename ?? '').split('/').pop()}:${e.lineno})`));
window.addEventListener('unhandledrejection', (e) => report(`${e.reason?.stack ?? e.reason}`));

const levels = [];
for (const data of LEVELS) {
  const r = readLevel(data);
  if (r.ok) levels.push(r.level);
  else report(`The level "${data.id}" cannot be read:\n  ${r.errors.join('\n  ')}`);
}
// A trial comes in only when the link names it, after the levels.
for (const data of TRIALS) {
  if (data.id !== params.get('level')) continue;
  const r = readLevel(data);
  if (r.ok) levels.push(r.level);
  else report(`The trial "${data.id}" cannot be read:\n  ${r.errors.join('\n  ')}`);
}
const order = levels.map((l) => l.id);
// His ranch, where he is between the levels (Robin, 2026-12-27). It is no level: it is in no list and nothing is won there.
let ranch = null;
{
  const r = readLevel(RANCH);
  if (r.ok) ranch = r.level;
  else report(`The ranch cannot be read:\n  ${r.errors.join('\n  ')}`);
}
/** `?guns=1`: every weapon there is, the newest on the keys and the rest on the wheel. */
const ALL_GUNS = [...new Set(['knife', 'revolver', 'quick', 'marshal', 'nine', 'thirty', 'hayfork', 'anchor', 'rocket', 'broom', 'hook', ...WEAPON_ORDER])];

const settings = loadSettings();
let save = loadSave();
const writeSave = (s) => params.get('drive') !== '1' && storeSave(s); // an AI's test never writes over what he has won in this browser
const qualityNow = QUALITY[params.get('q')] ? params.get('q') : settings.quality;

const canvas = document.getElementById('view');
const view = createView(canvas, { quality: qualityNow, fov: settings.fov, bright: settings.bright, sharp: settings.sharp, shake: settings.shake });
const hud = makeHud(document.getElementById('hud'), settings);
hud.size();
const waymark = makeWaymark(document.getElementById('hud'), settings);
for (const face of ['Fork', 'Slab', 'Slab Thin']) document.fonts?.load(`16px 'Shooter ${face}'`); // so no word is first seen in other letters
readLayout();
// ?vol=0: the sound runs and nothing is heard (the AI's check that the sound's own code holds; docs/tests.md).
// With ?drive=1 every file the sound starts is written down by name in `dev.heard`, with when it starts.
const heard = params.get('drive') === '1' ? [] : null;
// ?hold=0: a hit of the player's own ball sounds at once, as it did before Hank, SD's 0.15 s (to compare by ear).
const sound = makeSound({ muted: params.get('mute') === '1', volume: params.has('vol') ? Number(params.get('vol')) || 0 : settings.volume, music: settings.music, place: settings.place, heard, hold: params.has('hold') ? Number(params.get('hold')) : undefined });

let mode = 'menu'; // menu · building (a level is being made) · playing · paused · over

// The beat test (Robin, 2026-12-22: "yes build it as a switch so i can feel it"): 0 off, 1 in time, 2 locked.
// The B key steps through them while playing; Settings has the same switch; ?beat=0|1|2 sets it for a test.
const BEATS = ['off', 'in time', 'locked to the drum'];
let beat = /^[012]$/.test(params.get('beat') ?? '') ? Number(params.get('beat')) : settings.beat;
function setBeat(n, { tell = true, keep = true } = {}) {
  beat = n;
  if (keep) {
    settings.beat = n;
    saveSettings(settings);
  }
  sound.setBeat(n);
  hud.beat(`Guns on the beat: ${BEATS[n]}`, n > 0);
  if (tell && g && mode === 'playing') hud.note(`Guns on the beat: ${BEATS[n]}`);
}
let g = null;
let levelIndex = 0;
let bot = null;
let acc = 0;
let held = 0; // seconds the game still holds still: a kill, a hit on the head (src/data/feel.js)
let heldAgo = 9; // seconds since such a hold began
// The outlaws' file is read: until then nobody would be drawn, so no step of a level runs. If it cannot be read the
// game runs on without them rather than stand still for ever, and says so.
let menIn = false;
const cloth = document.getElementById('wait');
const goOn = document.getElementById('go');
view.ready.then(
  () => {
    menIn = true;
  },
  (err) => {
    menIn = true;
    console.error('The outlaws could not be read:', err);
  },
);
view.onLand = (what, at, speed, id) => {
  if (g && !(landedT > 0 && what !== 'step')) sound.land(g, what, at, speed, id);
};
view.onHorse = (what, at, strength, id) => {
  if (g) sound.horse(g, what, at, strength, id);
};
view.onSign = (what, at, strength) => {
  if (g) sound.sign(g, what, at, strength);
};
view.onSmall = (what, at, strength, by) => {
  if (g) sound.small(g, what, at, strength, by);
};
let place = null; // the game as it stood when the last part of a long level ended: he gets up there (src/sim/parts.js)
let parked = null; // { level, place }: a level he left for the main menu, to go on with (kept while the page is open)
let landedT = 0; // seconds after he got up in which the fall of men long dead is not heard
let ending = null; // { kind, t, data }: the level is won or lost and its card is on the way
let heldFor = 0; // seconds he has held the mouse since the game went on
let lastInput = null;

const dev = { paused: false, god: false, yaw: 0, pitch: 0, held: { fwd: 0, strafe: 0, crouch: false, sprint: false, fire: false, alt: false, reload: false }, once: {} };

const input = makeInput(canvas, settings, {
  onLock(locked) {
    // Esc gives the mouse back: he wants to stop. (Not in the first moment, when going to the full screen can shake it loose.)
    if (locked || mode !== 'playing' || ending || free) return;
    if (heldFor > 1) pause();
    else input.lock(false);
  },
});

const menu = makeMenu(document.getElementById('menu'), {
  title: TITLE,
  levels,
  settings,
  qualityNow,
  save: () => save,
  skyName: (level) => SKIES[level.sky]?.name ?? '',
  /** The game as it stands, for the pause. */
  now: () => ({ name: g.level.name, goal: hud.goal(g), stars: g.level.goal.stars, found: g.level.goal.stars - starsLeft(g), left: outlawsLeft(g), time: g.t, par: g.level.par, hard: DIFFICULTY[g.difficulty].name, hints: goalDown(g) && starsLeft(g) ? hints(g) : [] }),
  start,
  home,
  hasHome: !!ranch,
  atHome: () => !!g && g.level === ranch,
  resume,
  restart: () => (keepTry(), begin(g?.level ?? levels[levelIndex])),
  getUp: () => (keepTry(), begin(g?.level ?? levels[levelIndex], place)),
  leave,
  /** The level he left for the main menu, or null; and going on with it. */
  parked: () => parked?.level ?? null,
  goOn: () => begin(parked.level, parked.place),
  setBelt(ids) {
    save = setBelt(save, ids);
    writeSave(save);
    view.setRack(menu.rack());
  },
  set(key, value) {
    settings[key] = value;
    saveSettings(settings);
    if (key === 'volume') {
      if (!params.has('vol')) sound.setVolume(value);
    } else if (key === 'music') sound.setMusic(value);
    else if (key === 'place') sound.setPlace(value);
    else if (key === 'bright' || key === 'sharp' || key === 'shake') view.setOwn(key, value);
    else if (key === 'words' || key === 'crossSize') hud.size();
    else if (key === 'fps') hud.fps(null);
    else if (key === 'fov') view.setFovSetting(value);
    else if (key === 'beat') setBeat(value, { tell: false });
  },
  /** The things a settings page can do rather than set. */
  act(name) {
    if (name === 'try') sound.test();
    else if (name === 'forget') {
      save = newSave();
      writeSave(save);
      view.setWork(menu.work()); // no man on his board is paid any more
      view.setRack(menu.rack());
    }
  },
  again: () => location.reload(),
  click() {
    sound.unlock();
    sound.click();
  },
  knock() {
    sound.unlock();
    sound.knock();
  },
});

function start(i) {
  if (!levels[i]) return;
  keepTry();
  levelIndex = i;
  begin(levels[i]);
}

/** To his ranch. */
function home() {
  if (!ranch) return leave();
  view.setWork(menu.work());
  view.setRack(menu.rack());
  keepTry();
  begin(ranch);
}

/**
 * A level begins, and nothing stands between (Robin, 2026-12-30: "When you choose a level it should just start, it shouldnt go to a
 * menu."). Until then the mouse was asked for after the place was built, seconds after his click; the browser had by then forgotten
 * the click and refused, and the pause came up. Now it is asked for in the click itself, a dark cloth goes up, and then the place is
 * built. `from`: a place kept in this level, to go on from; without it the level begins at its start.
 */
function begin(level, from = null) {
  sound.song(level.song, 'wait'); // the last place's song goes down, and this one's is fetched, while the place is built
  sound.unlock();
  if (free) return build(level, from); // a test drives on in the same breath
  input.lock(settings.fullscreen);
  mode = 'building';
  menu.hide();
  hud.show(false);
  cloth.firstElementChild.textContent = level.circus ? 'Lighting the lamps' : 'Saddling up';
  cloth.classList.add('on');
  // Two frames, so the cloth is on the screen before the page is busy.
  requestAnimationFrame(() => requestAnimationFrame(() => mode === 'building' && build(level, from)));
}

function build(level, from) {
  const seed = Number(params.get('seed')) || (Date.now() & 0x7fffffff);
  // The seed deals the gang too: other men each time a level starts, the same men with `?seed=`.
  if (view.level !== level) view.setLevel(level, seed);
  else view.restart(seed);
  if (from?.id !== level.id) from = null;
  parked = null;
  g = from ? fromPlace(level, from) : createGame(level, { seed, difficulty: settings.difficulty, carry: params.get('guns') === '1' ? ALL_GUNS : carried(save) });
  place = from;
  landedT = from ? 2.5 : 0;
  bot = botPlays ? makeBot() : null;
  acc = 0;
  held = 0;
  heldAgo = 9;
  ending = null;
  heldFor = 0;
  lastInput = null;
  const yaw = from ? g.player.yaw : level.spawn.yaw;
  dev.yaw = yaw;
  dev.pitch = 0;
  dev.once = {};
  input.setLook(yaw, 0);
  cloth.firstElementChild.textContent = level.circus ? 'Lighting the lamps' : 'Saddling up'; // while something of it is still fetched
  hud.start(g);
  waymark.start(from ? 0 : 5);
  hud.show(true);
  menu.hide();
  mode = 'playing';
  sound.ambience(level.sky, level.train ?? level.air ?? level.water ?? level.yard);
}

function pause() {
  if (mode !== 'playing') return;
  mode = 'paused';
  menu.show('pause');
}

/** The board or the rack at his ranch: the page he opened there, over the place itself, which stands still meanwhile. */
function opens(page) {
  if (mode !== 'playing' || bot) return;
  mode = 'paused';
  input.unlock();
  menu.show(page);
}

function resume() {
  if (mode !== 'paused') return;
  // At home he hangs in his belt what he chose, loaded.
  if (g.level === ranch && params.get('guns') !== '1') g.weapons = makeWeapons(carried(save));
  menu.hide();
  mode = 'playing';
  heldFor = 0;
  input.lock(settings.fullscreen);
}

/** What a try brought though it did not end well: the stars found. */
function keepTry() {
  if (!g || g.status === 'cleared' || g.level === ranch) return;
  const next = recordTry(save, g.level.id, g.stats.stars);
  if (next === save) return;
  save = next;
  writeSave(save);
}

/** To the main menu. A level he is in the middle of is kept there, to go on with from the last safe place. */
function leave() {
  keepTry();
  if (g && g.level !== ranch && g.status !== 'cleared' && place?.id === g.level.id) parked = { level: g.level, place };
  mode = 'menu';
  g = null;
  ending = null;
  hud.show(false);
  sound.hush();
  input.unlock();
  view.restart();
  menu.show('title');
}

function devInput() {
  const o = dev.once;
  dev.once = {};
  const h = dev.held;
  return { fwd: h.fwd, strafe: h.strafe, yaw: dev.yaw, pitch: dev.pitch, jump: !!o.jump, lantern: !!o.lantern, crouch: h.crouch, sprint: h.sprint, fire: h.fire || !!o.fire, firePressed: !!o.fire, alt: h.alt || !!o.alt, altPressed: !!o.alt, reload: h.reload || !!o.reload, use: !!o.use, weapon: o.weapon ?? null, cycle: o.cycle ?? 0 };
}

function step() {
  const inp = bot ? botInput(g, bot, STEP) : driving ? devInput() : input.take();
  lastInput = inp;
  if (inp.toggleBeat) setBeat((beat + 1) % 3);
  inp.beat = beat;
  if (dev.god) g.player.health = 100;
  const events = stepGame(g, inp, STEP);
  if (!events.length) return;
  // A kill, and most of all a hit on the head, holds the whole game still for a blink. Not with the guns on the
  // beat: the drum goes by the game's steps and would stumble, so there only the struck man holds (the picture
  // does that).
  const hold = view.onEvents(events, g);
  if (hold > 0 && !beat && heldAgo >= HOLD_AGAIN) {
    held = hold;
    heldAgo = 0;
  }
  hud.onEvents(g, events);
  waymark.onEvents(events);
  sound.onEvents(g, events);
  for (const ev of events) {
    if (ev.type === 'rest') place = keepPlace(g);
    else if (ev.type === 'opens') opens(ev.page);
    else if (ev.type === 'turned') {
      // The cart he sits in goes round a bend, and his look with it.
      input.setLook(input.yaw + ev.by, input.pitch);
      dev.yaw += ev.by;
    }
    else if (ev.type === 'pickup' && ev.weapon) {
      // Found is his for good, whatever becomes of him here ("mine", Wade, GD).
      const next = recordFound(save, ev.weapon);
      if (next !== save) writeSave((save = next));
    } else if (ev.type === 'cleared') {
      const level = g.level;
      const before = save.levels[level.id]?.bestBounty ?? null;
      save = recordClear(save, level.id, ev.stats, g.difficulty);
      writeSave(save);
      ending = { kind: 'cleared', t: 2.4, data: { name: level.name, stats: ev.stats, par: level.par, outlaws: g.enemies.filter((e) => !e.peaceful).length, secrets: g.secrets.length, stars: level.goal.stars, boss: g.enemies.find((e) => e.id === level.goal.enemy)?.name, best: before !== null && ev.stats.bounty > before } };
    } else if (ev.type === 'died') {
      keepTry();
      ending = { kind: 'dead', t: ev.fell ? 3 : 2.2, data: { name: g.level.name, left: outlawsLeft(g), time: g.t, fell: ev.fell ? (g.level.train ? 'train' : 'edge') : null, stars: g.level.goal.stars, found: g.stats.stars, place: !!place } };
    }
  }
}

// The loop
let last = performance.now();
let t = 0;
const meter = { frames: 0, time: 0, slow: 0, shown: 0 };

function loop(now) {
  requestAnimationFrame(loop);
  const real = (now - last) / 1000;
  last = now;
  frame(real);
}

/** Which song belongs to this moment, and how it is played (src/audio/music.js). */
function song(waiting) {
  if (!g) return sound.song('song_title', 'play');
  // At the board and the rack at his ranch he is still at home: only a true pause turns the song down (mine).
  const stopped = mode === 'paused' && !(g.level === ranch && (menu.screen === 'levels' || menu.screen === 'belt'));
  sound.song(g.level.song, g.status === 'cleared' ? 'end' : g.status === 'dead' ? 'dead' : stopped ? 'pause' : waiting ? 'wait' : 'play', g);
}

function frame(real) {
  const dt = Math.min(0.1, Math.max(0, real));
  t += dt;
  if (mode === 'building') return; // behind the cloth

  if (!g) {
    song();
    view.renderMenu(dt, t);
    return;
  }
  const waiting = !menIn || view.waiting;
  // Without the mouse nothing moves: he clicks, and it goes on.
  const loose = mode === 'playing' && !free && !ending && !input.locked;
  heldFor = loose ? 0 : heldFor + dt;
  const running = (mode === 'playing' || mode === 'over') && !waiting && !loose;
  if (goOn.hidden === (loose && !waiting)) goOn.hidden = !(loose && !waiting);
  // What a level still fetches is not looked at half built: a dark cloth, its name and a word ("mine", Wade, GD).
  cloth.classList.toggle('on', waiting && mode === 'playing');
  if (running && !dev.paused) {
    // While the game holds, its steps wait; the picture's own things (the paint in the air, the gun in the hand)
    // go on.
    heldAgo += dt;
    landedT -= dt;
    acc += Math.max(0, dt - held);
    held = Math.max(0, held - dt);
    let n = 0;
    while (acc >= STEP && n < 8 && held <= 0) {
      step();
      acc -= STEP;
      n += 1;
    }
    if (n === 8) acc = 0;
    sound.clock(g.t + acc, g, t);
    if (g.level.train) view.setJoint(sound.joint());
  }
  song(waiting);
  if (ending && mode === 'playing' && !dev.paused) {
    ending.t -= dt;
    if (ending.t <= 0) {
      mode = 'over';
      input.unlock();
      menu.show(ending.kind, ending.data);
    }
  }
  const p = g.player;
  const mine = !bot && p.alive && g.status === 'playing';
  const look = !mine ? p : driving ? dev : input;
  // Held still for a test (dev.paused), the picture's own clocks stand still too: a pose can be looked at.
  view.render(g, running && !dev.paused ? Math.min(1, acc / STEP) : 1, running && !dev.paused ? dt : 0, t, look);
  input.setZoom(view.zoom);
  input.setSights(WEAPONS[g.weapons.current].alt.mode === 'aim');
  hud.update(g, running ? dt : 0, view.camera.fov, canvas.clientHeight, !!lastInput?.alt);
  waymark.update(g, running ? dt : 0, view.camera, canvas.clientWidth, canvas.clientHeight);

  // How the picture runs. One step down in sharpness, once, when this computer cannot keep up ("mine").
  meter.frames += 1;
  meter.time += real;
  if (meter.time >= 1) {
    const fps = meter.frames / meter.time;
    if (settings.fps || params.get('fps') === '1') {
      const s = view.stats();
      hud.fps(`${fps.toFixed(0)} fps\n${s.calls} calls\n${(s.triangles / 1000).toFixed(0)}k triangles\nsharpness ${view.scale}`);
    }
    const watching = mode === 'playing' && document.hasFocus() && !document.hidden && !free;
    meter.slow = watching && fps < 42 ? meter.slow + 1 : 0;
    if (meter.slow >= 4 && view.scale === 1) view.setScale(0.75);
    meter.frames = 0;
    meter.time = 0;
  }
}

// Another window came in front: silence there, when the player wants it so.
const hush = () => sound.setQuiet(settings.quiet && !free && (document.hidden || !document.hasFocus()));
window.addEventListener('blur', hush);
window.addEventListener('focus', hush);
document.addEventListener('visibilitychange', hush);

// "Click to play": any click or key takes the mouse; Esc is the pause.
for (const what of ['mousedown', 'keydown']) {
  document.addEventListener(what, (e) => {
    if (mode !== 'playing' || free || ending || input.locked) return;
    if (e.code === 'Escape') pause();
    else if (!e.ctrlKey && !e.altKey && !/^F\d+$/.test(e.code ?? '')) input.lock(settings.fullscreen);
  });
}

// The first click or key anywhere wakes the sound, as the browser demands: the title's song begins with it.
for (const what of ['pointerdown', 'keydown']) window.addEventListener(what, () => sound.unlock(), true);

window.addEventListener('resize', () => view.resize());
document.addEventListener('fullscreenchange', () => view.resize());

if (!free) {
  // Mouse 4 is "back" to a browser. The page keeps one step of history under itself so a stray "back" goes nowhere.
  history.pushState(null, '', location.href);
  window.addEventListener('popstate', () => history.pushState(null, '', location.href));
  // Ctrl+W (crouch and walk) shuts a tab; in a tab the browser at least asks first.
  window.addEventListener('beforeunload', (e) => {
    if (mode !== 'playing') return;
    e.preventDefault();
    e.returnValue = '';
  });
}

if (free) {
  // The handles for a test in the browser pane (tools/dev has the ways to use them).
  window.dev = Object.assign(dev, {
    heard,
    song: () => sound.playing(),
    game: () => g,
    view,
    levels,
    start: (id) => (id === ranch?.id ? home() : start(Math.max(0, order.indexOf(id)))),
    /**
     * A level and house plans that are in no file of the game, to try them: `data` in the shape of a file in
     * src/data/levels, `plans` in the shape of houses.json's "plans" (they are laid over the game's own).
     * Returns the level's id, or the list of what is wrong with it in plain words.
     */
    play(data, plans = null) {
      const r = readLevel(data, plans ? { ...PLANS, ...plans } : PLANS);
      if (!r.ok) return r.errors;
      const at = order.indexOf(r.level.id);
      if (at >= 0) levels[at] = r.level;
      else {
        levels.push(r.level);
        order.push(r.level.id);
      }
      start(order.indexOf(r.level.id));
      return r.level.id;
    },
    plans: HOUSES,
    /** The beat test: 0 off, 1 in time, 2 locked. */
    beat: (n) => setBeat(n, { keep: false }),
    /** Stands the player somewhere, looking a way (degrees: 0 north, 90 west; up is positive). */
    place(x, z, yawDeg = 0, pitchDeg = 0, y) {
      g.player.swing = null; // off the swing, if he hung on one
      const p = g.player;
      p.x = p.px = x;
      p.z = p.pz = z;
      if (y !== undefined) p.y = p.py = y;
      p.vx = p.vy = p.vz = 0;
      dev.yaw = p.yaw = (yawDeg * Math.PI) / 180;
      dev.pitch = p.pitch = (pitchDeg * Math.PI) / 180;
    },
    press(name, value = true) {
      dev.once[name] = value;
    },
    /** Stops as Esc does, which a driven game has no use for: to look at the pause. */
    pause,
    /** The place kept last in a long level, and getting up there. */
    kept: () => place,
    getUp: () => begin(g.level, place),
    /** One of the end sheets, with the numbers it is told. */
    sheet: (kind, data) => menu.show(kind, data),
    /** What is kept, to look at or to try (`dev.keep({ found, belt })`); not written down. */
    save: () => save,
    keep(more) {
      save = { ...save, ...more };
    },
    step(n = 1) {
      for (let i = 0; i < n; i++) step();
    },
    /** Draws frames now, without waiting for the screen (a hidden pane draws almost none on its own). */
    frames(n = 1, dt = STEP) {
      for (let i = 0; i < n; i++) frame(dt);
    },
    /** The same level under another time of day, to judge the light. */
    sky(id) {
      view.setLevel({ ...levels[levelIndex], sky: id });
    },
    state() {
      if (!g) return { mode };
      const p = g.player;
      return { mode, status: g.status, t: +g.t.toFixed(2), x: +p.x.toFixed(2), y: +p.y.toFixed(2), z: +p.z.toFixed(2), health: p.health, weapon: g.weapons.current, mag: g.weapons.mag[g.weapons.current], left: outlawsLeft(g), stats: g.stats, frame: view.stats() };
    },
  });
}

view.setLevel(levels[Math.max(0, order.findIndex((id) => !save.levels[id]?.cleared))] ?? levels[0]); // behind the title: the first one not cleared
view.resize();
setBeat(beat, { tell: false, keep: false });
menu.show('title');
const wanted = params.get('level');
if (wanted && wanted === ranch?.id) home();
else if (wanted && order.includes(wanted)) start(order.indexOf(wanted));
else if (free) start(0);
requestAnimationFrame(loop);
