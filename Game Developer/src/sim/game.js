// One level being played, as a state and a step. stepGame(game, input, dt) moves everything one sixtieth of a
// second on and returns what happened as a list of events; the screen and the sound only ever read the state and
// the events. The same level, seed and inputs always play the same game, so a test or a bot can play it in Node.
//
// The input is what the player means, never a result: where he looks, which keys are down, what was pressed.

import { raycast, rayBox, moveBody, clearLine } from './collide.js';
import { cloneNav } from './nav.js';
import { makeRng, next } from './rand.js';
import { makePlayer, stepPlayer, lookDir } from './player.js';
import { makeWeapons, stepWeapons, giveAmmo, giveWeapon, giveKnife, held, ofUse, usable } from './weapons.js';
import { stepRope, throwRope, dropRope } from './hands.js';
import { bodyBox, headBox } from './shape.js';
import { slash, throwKnife, stepKnives } from './knife.js';
import { makeEnemy, stepEnemy, startCombat, startle, callTo, tripEnemy } from './enemies.js';
import { fightHurt, flyingHit, burst, stepFlying, throwStick, layStick } from './bosses.js';
import { throwOil, layOil } from './oil.js';
import { shootRocket, standRocket } from './rockets.js';
import { makeCards, stepCards, strikeCards } from './cards.js';
import { begins, boltSide, KEY_TURNS, springOpen, stepDoors } from './doors.js';
import { makeLifts, stepLifts, pullAt, pullSeen, sit, castOff } from './lifts.js';
import { makeShow, stepShow, startShow, swingSeen, takeSwing, hangOn } from './show.js';
import { makeSlides, makeTraps, stepSlides, stepTraps, shootTraps, letGo } from './snow.js';
import { stepParts } from './parts.js';
import { makeFrights, stepFrights, stepLantern } from './night.js';
import { makeFlood, stepFlood, shutLater, ebb } from './flood.js';
import { shootStars, stepStars, starOf, freeStar } from './stars.js';
import { makeThings, settle, stepThings, shootSoft, damageThing, lookedAt, lift, openBox, putDown, throwIt } from './things.js';
import { THINGS, PICKUP_REACH, LEFT_BY_DEAD } from '../data/things.js';
import { PLAYER as P } from '../data/player.js';
import { AMMO, AMBUSH, DOWN_HURT, WEAPONS, START_GUNS, falloff } from '../data/weapons.js';
import { ENEMIES, ENEMY_BODY as B, STARTLE } from '../data/enemies.js';
import { PICKUPS, BOUNTY } from '../data/pickups.js';
import { SKIES } from '../data/skies.js';

export const STEP = 1 / 60;
const SWEPT = 250; // metres behind a train's level that its land carries what fell off, before it lets it lie

/**
 * opts: { seed, difficulty, carry (what he took along from the ranch, in the order of the keys; the knife and the
 * six-shooter when nothing is said), loadout (more guns on top: a test's, `?guns=1`) }.
 */
export function createGame(level, opts = {}) {
  const g = {
    level,
    world: level.world,
    nav: cloneNav(level.nav),
    rng: makeRng((opts.seed ?? level.seed ?? 1) >>> 0),
    difficulty: opts.difficulty ?? 'normal',
    sightScale: SKIES[level.sky]?.sightScale ?? 1,
    sight0: SKIES[level.sky]?.sightScale ?? 1, // and without his lantern (src/sim/night.js)
    muffle: level.muffle ?? 0, // how much a metre of height deadens a sound (floors of a dungeon under one another)
    hear: level.hear ?? 1, // how well the outlaws hear in this place (a train is loud)
    t: 0,
    step: 0,
    status: 'playing', // playing, cleared, dead
    player: makePlayer(level.spawn),
    weapons: makeWeapons(opts.carry ?? START_GUNS),
    rope: null, // the lasso's rope while it is out (src/sim/hands.js)
    enemies: level.enemies.map((e, i) => makeEnemy(e, i)),
    doors: level.doors.map((d) => ({ ...d })),
    things: makeThings(level),
    cards: makeCards(level), // the cards that move: targets, men of card, sliding scenery (src/sim/cards.js)
    lifts: makeLifts(level), // what hangs on a cable and carries men (src/sim/lifts.js)
    pulls: level.pulls.map((q) => ({ ...q, done: false })), // a brake, a bell's rope
    water: level.water ? { ...level.water } : null, // where it stands now: { y }
    flood: makeFlood(level), // the dam that breaks, and how far the water has come (src/sim/flood.js)
    slides: makeSlides(level), // the snow that can come down, and the traps in it (src/sim/snow.js)
    traps: makeTraps(level),
    frights: makeFrights(level), // what happens once in the graveyard at night (src/sim/night.js)
    calm: 99, // seconds since the last of them
    show: makeShow(level), // the swings and the burning rings of the great tent (src/sim/show.js)
    carry: null, // the number of the thing in his arms, or null
    knives: [], // the knives out of his hand: in the air, in a wall, in a man, on the ground (src/sim/knife.js)
    knifeN: 0,
    flying: [], // what the wanted men throw: dynamite, barrels (src/sim/bosses.js)
    flyN: 0,
    clouds: [], // steam that hides and burns
    fires: [], // lamp oil that burns on the floor (src/sim/oil.js)
    pickups: level.pickups.map((p) => ({ ...p, taken: false })),
    secrets: level.secrets.map((s) => ({ ...s, found: false })),
    keys: {},
    part: 0, // which part of a long level he is at, and how long nobody has shot at him since the last one ended (src/sim/parts.js)
    quiet: null,
    noise: null,
    prompt: null, // what E would do right now, for the screen
    drops: 0,
    // What the page at the end counts. `bossAt`: when the wanted man fell. `longest`: metres of the longest shot that
    // brought a man down. `guns`: men brought down with each gun.
    stats: { time: 0, shots: 0, hits: 0, kills: 0, headshots: 0, damageTaken: 0, secrets: 0, stars: 0, bossAt: null, longest: 0, guns: {}, smashed: 0, bounty: 0, falls: 0 },
  };
  // What opens or moves, as the body and the ball feel it: the doors, then the things.
  g.dyn = [...g.doors, ...g.things, ...g.lifts.flatMap((l) => l.boxes)];
  g.world.dyn = g.dyn;
  g.world.cards = g.cards;
  g.world.water = g.water;
  g.world.tide = g.flood?.stage;
  if (g.flood) shutLater(g);
  settle(g);
  g.player.lantern = !!level.lantern; // where it is that dark he comes with it lit
  // Beside what he took along: any a test asks for (`?guns=1` in the page gives them all).
  for (const id of opts.loadout ?? []) if (WEAPONS[id] && !g.weapons.owned[id]) giveWeapon(g.weapons, id);
  return g;
}

export function stepGame(g, input, dt = STEP) {
  const events = [];
  g.world.dyn = g.dyn;
  g.world.cards = g.cards;
  g.world.water = g.water;
  g.world.tide = g.flood?.stage;
  g.step += 1;
  g.t += dt;
  stepDoors(g);
  const p = g.player;
  const api = {
    hurtPlayer: (amount, x, z) => hurtPlayer(g, amount, x, z, events),
    openDoorAt: (x, z, body) => openDoorAt(g, x, z, body, events),
    drop: (kind, x, y, z) => drop(g, kind, x, y, z),
    hurtEnemy: (e, damage) => hurtEnemy(g, e, damage, false, events, api),
    // The knife's: `quiet`, so only the friends who can see him fall come to look.
    strike: (e, damage, head, quiet, unseen) => hurtEnemy(g, e, damage, head, events, api, quiet, unseen),
    // An outlaw's ball: what it goes through, and the thing it stops in.
    soft: (ox, oy, oz, dx, dy, dz, maxT, damage) => {
      shootSoft(g, ox, oy, oz, dx, dy, dz, maxT, damage, events, api, 'outlaw');
      strikeCards(g, ox, oy, oz, dx, dy, dz, maxT, events, 'outlaw');
    },
    trip: (e, seconds, speed, near) => tripEnemy(g, e, seconds, events, speed, near),
    call: (o, e) => callTo(g, o, e, events, api),
    hitThing: (t, damage) => damageThing(g, t, damage, events, api, 'outlaw'),
  };

  const before = events.length;
  if (g.status === 'playing') stepLantern(g, input, dt, events);
  p.axe = g.weapons.current === 'axe' && !g.weapons.swap && !!input.alt; // it holds in ice: he climbs with it
  p.weigh = (!g.weapons.swap && WEAPONS[g.weapons.current].heavy) || 0; // the anchor in his hands
  if (p.swing && p.alive) hangOn(g, g.status === 'playing' ? input : {}, dt, events);
  else stepPlayer(g.world, p, g.status === 'playing' ? input : {}, dt, events);
  for (let k = before; k < events.length; k++) if (events[k].type === 'land' && events[k].hurt > 0) hurtPlayer(g, events[k].hurt, p.x, p.z, events);
  // On a train the land runs past: who comes down on it is left behind, and the train goes on without him. From
  // then on the land carries him ("swept"), away to the rear and out of sight.
  const train = g.level.train;
  if (train) {
    if (!p.swept && p.onGround && p.y < train.floor) {
      p.swept = true;
      p.health = 0;
      p.alive = false;
      events.push({ type: 'fell', who: 'player', x: p.x, y: p.y, z: p.z });
      if (g.status === 'playing') {
        g.status = 'dead';
        events.push({ type: 'died', fell: true });
      }
    }
    if (p.swept) p.z = Math.min(g.level.bounds[3] + SWEPT, p.z + train.speed * dt);
  }
  // In the mountains (src/data/land.js): who comes lower than the land's `low` has fallen into the canyon. He
  // need not have landed: the try is over while he falls.
  const pit = !train && Number.isFinite(g.level.gone) ? g.level.gone : null;
  if (pit !== null && !p.fell && p.y < pit) {
    p.fell = true;
    p.health = 0;
    p.alive = false;
    events.push({ type: 'fell', who: 'player', x: p.x, y: p.y, z: p.z });
    if (g.status === 'playing') {
      g.status = 'dead';
      events.push({ type: 'died', fell: true });
    }
  }

  if (g.status === 'playing') {
    g.stats.time = g.t;
    pushApart(g);
    stepStars(g, dt, events);
    takePickups(g, events);
    findSecrets(g, events);
    g.prompt = findUse(g);
    // With a thing in his arms the gun is down: Mouse 1 throws it, Mouse 2 or E puts it down (Robin, 2026-12-26).
    const full = g.carry !== null;
    if (full && input.firePressed) throwIt(g, events);
    else if (full && input.altPressed) {
      putDown(g, events);
      g.altSpent = true; // the same press is not the gun's second way when his hands are free again
    }
    else if (input.use && g.prompt) {
      if (g.prompt.kind === 'door') useDoor(g, g.prompt.door, events);
      else if (g.prompt.kind === 'drift') input = { ...input, weapon: 'axe' };
      else if (g.prompt.kind === 'pull') g.prompt.can && pull(g, g.prompt.pull, events);
      else if (g.prompt.kind === 'swing') takeSwing(g, g.prompt.swing, events);
      else if (g.prompt.kind === 'place') events.push({ type: 'opens', id: g.prompt.id, page: g.prompt.opens });
      else if (g.prompt.kind === 'box') openBox(g, g.prompt.thing, events);
      else if (g.prompt.kind === 'thing') lift(g, g.prompt.thing, events);
      else putDown(g, events);
    }
    for (const e of g.enemies) e.wasUnaware = e.state !== 'combat';
    // A swimmer's hands are in the water: no gun, no knife, nothing carried (what he held he lets go of).
    if (p.swim && g.carry !== null) putDown(g, events);
    if (!input.alt) g.altSpent = false;
    // Only the harpoon gun works in there: if he has it, it comes into his hand.
    const wet = p.swim && g.carry === null && !full && usable(g.weapons, 'harpoon');
    const busy = full || g.carry !== null || (p.swim && !(wet && WEAPONS[g.weapons.current].wet));
    if (busy) g.weapons.due = null;
    g.weapons.free = g.level.goal.type === 'home';
    const hands = g.altSpent && !busy ? { ...input, alt: false, altPressed: false } : busy ? { ...input, fire: false, firePressed: false, alt: false, altPressed: false, reload: false, weapon: wet ? 'harpoon' : null, cycle: 0 } : input;
    const blade = {
      slash: (origin, dir, W, spec) => slash(g, origin, dir, W, spec, events, api),
      throwKnife: (origin, dir, W, spec) => throwKnife(g, origin, dir, W, spec, events),
      throwStick: (origin, dir, fuse) => throwStick(g, origin, dir, fuse, events),
      layStick: () => layStick(g, events),
      throwOil: (origin, dir) => throwOil(g, origin, dir, events),
      layOil: () => layOil(g, events),
      goesOff: () => burst(g, throwStick(g, [p.x, p.y + p.eye - 0.3, p.z], [0, 0, 0], 0, []), events, api, 'blast'),
      throwRope: (climb, by) => throwRope(g, climb, events, by),
      knock: (id, seconds, shove) => {
        const e = g.enemies.find((o) => o.id === id);
        if (e) tripEnemy(g, e, seconds, events, -shove);
      },
      shootRocket: (origin, dir) => shootRocket(g, origin, dir, events),
      standRocket: () => standRocket(g, events),
      // He runs at them with the hayfork: the way he looks, on his feet.
      rush: (speed, time) => p.onGround && !p.swim && !p.ladder && !p.seat && (p.rush = { t: time, speed, dx: -Math.sin(p.yaw), dz: -Math.cos(p.yaw) }),
    };
    stepWeapons(g.weapons, p, hands, dt, g.rng, (origin, dir, W, spec) => shoot(g, origin, dir, W, spec, events, api), events, g.step, blade);
    if (g.rope) stepRope(g, lookDir(p.yaw, p.pitch), dt, events, api);
    for (const ev of events) {
      if (ev.type !== 'shot') continue;
      g.stats.shots += 1;
      if (ev.hits.some((h) => h.kind === 'enemy' || h.kind === 'head')) g.stats.hits += 1;
      g.noise = { x: p.x, y: p.y, z: p.z, r: ev.noise, step: g.step };
    }
  } else {
    g.prompt = null;
    dropRope(g);
  }

  if (g.cards.length) stepCards(g, dt, events);
  stepThings(g, input, dt, events, api);
  stepKnives(g, dt, events, api);
  stepFlying(g, dt, events, api);
  for (const e of g.enemies) stepEnemy(g, e, dt, events, api);
  if (g.flood) stepFlood(g, dt, events, api);
  if (g.lifts.length) stepLifts(g, dt, events);
  if (g.slides.length) stepSlides(g, dt, events, api);
  if (g.traps.length) stepTraps(g, dt, events, api);
  if (g.level.show) stepShow(g, dt, events, api);
  if (g.frights.length && g.status === 'playing') stepFrights(g, dt, events);
  // An outlaw who comes down on the land beside a train is gone the same way.
  if (train) {
    for (const e of g.enemies) {
      if (!e.swept && e.onGround && e.y < train.floor) {
        e.swept = true;
        events.push({ type: 'fell', who: e.id, x: e.x, y: e.y, z: e.z });
        if (e.alive) hurtEnemy(g, e, 1e6, false, events, api);
      }
      if (e.swept) e.z = Math.min(g.level.bounds[3] + SWEPT, e.z + train.speed * dt);
    }
  }
  if (pit !== null) {
    for (const e of g.enemies) {
      if (e.fell || e.y >= pit) continue;
      e.fell = true;
      events.push({ type: 'fell', who: e.id, x: e.x, y: e.y, z: e.z });
      if (e.alive) hurtEnemy(g, e, 1e6, false, events, api);
    }
  }

  if (g.status === 'playing') {
    count(g, events);
    if (g.level.parts.length) stepParts(g, dt, events);
    // Finished when the wanted man is down and every gold star is found, in any order (Robin, 2026-12-27).
    if (goalDown(g) && starsLeft(g) === 0) {
      g.status = 'cleared';
      g.stats.bounty = bountyOf(g);
      events.push({ type: 'cleared', stats: { ...g.stats, guns: { ...g.stats.guns } } });
    }
  }
  return events;
}

/** Is the wanted man down (or, in a level without one, every outlaw)? */
export function goalDown(g) {
  const goal = g.level.goal;
  if (goal.type === 'home') return false; // his own place: nothing to finish
  return goal.type === 'boss' ? !g.enemies.find((e) => e.id === goal.enemy)?.alive : outlawsLeft(g) === 0;
}

/** The gold stars still to be found. */
export function starsLeft(g) {
  return (g.level.goal.stars ?? 0) - g.stats.stars;
}

/** What this step adds to the page of numbers at the end. */
function count(g, events) {
  const s = g.stats;
  const p = g.player;
  const down = (gun, who) => {
    s.guns[gun] = (s.guns[gun] ?? 0) + 1;
    const e = g.enemies.find((o) => o.id === who);
    if (e) s.longest = Math.max(s.longest, Math.hypot(e.x - p.x, e.y - p.y, e.z - p.z));
  };
  for (const ev of events) {
    if (ev.type === 'shot') {
      for (const h of ev.hits) if (h.killed) down(ev.weapon, h.enemy);
    } else if (ev.type === 'blast' && ev.mine) for (const id of ev.killed) down(ev.kind, id);
    else if (ev.type === 'burnt') down('oil', ev.enemy);
    else if (ev.type === 'slash' && ev.hit?.killed) down(ev.weapon, ev.hit.enemy);
    else if (ev.type === 'knifeHit' && ev.killed) down('knife', ev.enemy);
    else if (ev.type === 'smash' && ev.by !== 'outlaw') s.smashed += 1;
    else if (ev.type === 'enemyDied' && ev.id === g.level.goal.enemy) {
      s.bossAt = g.t;
      if (g.flood) ebb(g, events); // nobody keeps the sluices open for him now
    }
  }
}

/** What is left to do, for the screen. */
export function outlawsLeft(g) {
  let n = 0;
  for (const e of g.enemies) if (e.alive && !e.peaceful) n += 1;
  return n;
}

export function bountyOf(g) {
  let sum = 0;
  for (const e of g.enemies) if (!e.alive) sum += e.bounty ?? ENEMIES[e.type].bounty;
  sum += g.stats.headshots * BOUNTY.headshot + g.stats.secrets * BOUNTY.secret;
  if (g.status === 'cleared' && g.t <= g.level.par) sum += BOUNTY.underPar;
  return sum;
}

const BOX = { x0: 0, y0: 0, z0: 0, x1: 0, y1: 0, z1: 0 };

/**
 * One ball. `after`: it has gone through a man already ({ far: metres flown, left: the part of its strength, not: him }). The
 * heavy revolver's ball goes on through one man into what is behind him; then the answer is a list of hits.
 */
function shoot(g, origin, dir, W, spec, events, api, after = null) {
  const flown = after?.far ?? 0;
  const power = after?.left ?? 1;
  const [ox, oy, oz] = origin;
  const [dx, dy, dz] = dir;
  let wall = raycast(g.world, ox, oy, oz, dx, dy, dz, W.range);
  let best = wall ? wall.t : W.range;
  // Water stops a ball: one that goes down into the lake ends at its surface.
  const water = g.world.water ?? null;
  if (water && !W.wet && oy > water.y && dy < 0) {
    const t = (water.y - oy) / dy;
    if (t < best) {
      best = t;
      wall = { t, nx: 0, ny: 1, nz: 0, box: { mat: 'water' } };
    }
  }
  let who = null;
  let head = false;
  for (const e of g.enemies) {
    if (!e.alive || (e.hid && !(W.wet && e.under)) || e.id === after?.not) continue;
    let t = rayBox(bodyBox(e, BOX), ox, oy, oz, dx, dy, dz, best, null);
    if (t >= 0 && t < best) {
      best = t;
      who = e;
      head = false;
    }
    if (!headBox(e, BOX)) continue;
    t = rayBox(BOX, ox, oy, oz, dx, dy, dz, best, null);
    if (t >= 0 && t < best) {
      best = t;
      who = e;
      head = true;
    }
  }
  // A stick of dynamite or a barrel in the air, before all that.
  const air = g.flying.length ? flyingHit(g, ox, oy, oz, dx, dy, dz, best) : null;
  if (air) {
    best = air[0];
    who = null;
  }
  const point = [ox + dx * best, oy + dy * best, oz + dz * best];
  const strength = spec.damage * falloff(spec.falloff ? spec : W, flown + best) * power;
  // Glass, a bottle, a chair in the way: struck, and the ball flies on.
  shootSoft(g, ox, oy, oz, dx, dy, dz, best, strength, events, api, 'shot');
  if (g.cards.length) strikeCards(g, ox, oy, oz, dx, dy, dz, best, events, 'shot');
  shootStars(g, ox, oy, oz, dx, dy, dz, best, events);
  if (air) {
    if (!air[1].gone) burst(g, air[1], events, api, 'shot');
    return { kind: 'world', point, normal: [-dx, -dy, -dz], mat: 'wood', on: null, broke: true };
  }
  if (who) {
    let damage = strength * (head ? W.head : 1);
    // From behind his back (the lady's pistol) it is worth more still.
    if (who.wasUnaware) damage *= W.alt.mode === 'hide' && g.weapons.hide > 0.5 ? W.alt.ambush : AMBUSH;
    if (who.down > 0) damage *= DOWN_HURT;
    const killed = hurtEnemy(g, who, damage, head, events, api);
    const hit = { kind: head ? 'head' : 'enemy', point, enemy: who.id, killed, damage };
    if (!W.pierce || after) return hit;
    return [hit, shoot(g, point, dir, W, spec, events, api, { far: best, left: W.pierce, not: who.id })];
  }
  if (wall) {
    // `on`: the door or the thing it struck, so the mark it leaves goes when that moves. `broke`: the thing is in pieces.
    const b = wall.box;
    const broke = b.thing ? damageThing(g, b, strength, events, api, 'shot', point) : false;
    if (g.traps.length) shootTraps(g, ...point, events);
    return { kind: 'world', point, normal: [wall.nx, wall.ny, wall.nz], mat: b.mat, on: b.id ?? null, broke };
  }
  return { kind: 'none', point };
}

/** `quiet`: done with the knife. No shot was heard, so only the friends who can see him fall come to look. */
/**
 * `quiet`: it made no sound (the knife), so only friends who see him fall are startled. `unseen`: he had not
 * noticed the player when it struck; if it ends him the event says so, and he goes down without a cry.
 */
function hurtEnemy(g, e, damage, head, events, api, quiet = false, unseen = false) {
  // A wanted man with a fight of his own; a fall from a train or into a canyon (1e6) ends him all the same.
  if (e.fight && damage < 1e5) damage = fightHurt(e, damage);
  e.health -= damage;
  e.hurtT = 0.25;
  if (e.health > 0) {
    events.push({ type: 'enemyHurt', id: e.id, head });
    startCombat(g, e, events, api);
    return false;
  }
  e.alive = false;
  e.state = 'dead';
  e.deadT = 0;
  e.aiming = false;
  e.act = null;
  e.down = 0;
  e.vx = 0;
  e.vz = 0;
  const T = ENEMIES[e.type];
  // A man with no gun is no outlaw: nothing is counted for him (a stand-in rule: the brief's open question 13).
  if (!T.peaceful) {
    g.stats.kills += 1;
    if (head) g.stats.headshots += 1;
  }
  if (e.carries) drop(g, e.carries, e.x, e.y, e.z);
  freeStar(g, starOf(g, e.id), e.x, e.y, e.z, events);
  // Every dead man leaves the rounds he had for his gun (Robin, 2026-12-23), and the wanted man his tonic.
  const rounds = `ammo-${T.weapon}`;
  if (PICKUPS[rounds]) drop(g, rounds, e.x + 0.5, e.y, e.z + 0.3, LEFT_BY_DEAD[rounds]);
  // A rifleman has a few heavy rounds too, for a player who carries a gun that takes them.
  if (T.weapon === 'rifle' && held(g.weapons).some((id) => WEAPONS[id].ammo === 'big')) drop(g, 'ammo-longrifle', e.x + 0.3, e.y, e.z - 0.4, 2);
  if (T.drop && T.drop !== rounds) drop(g, T.drop, e.x - 0.4, e.y, e.z + 0.4);
  events.push({ type: 'enemyDied', id: e.id, head, name: e.name, unseen: quiet && unseen, peaceful: !!T.peaceful });
  // The ones near him know now.
  for (const o of g.enemies) {
    if (!o.alive || o.state === 'combat' || Math.hypot(o.x - e.x, o.z - e.z) >= STARTLE) continue;
    if (quiet && !clearLine(g.world, o.x, o.y + B.eye, o.z, e.x, e.y + 1, e.z)) continue;
    startle(g, o, events);
  }
  return true;
}

function drop(g, kind, x, y, z, amount) {
  // Beside a train nothing is left lying: the land takes it away. Nor in a canyon.
  if (Number.isFinite(g.level.gone) && y < g.level.gone) return;
  g.drops += 1;
  g.pickups.push({ id: `d${g.drops}`, kind, x, y, z, taken: false, dropped: true, amount });
}

function hurtPlayer(g, amount, x, z, events) {
  const p = g.player;
  if (!p.alive || g.status !== 'playing') return;
  p.health -= amount;
  g.stats.damageTaken += amount;
  // The way the shot came from, as an angle round the player: 0 ahead, a quarter turn to the right is +90°.
  const a = Math.atan2(-(x - p.x), -(z - p.z)) - p.yaw;
  events.push({ type: 'playerHurt', amount, angle: -a });
  if (p.health <= 0) {
    p.health = 0;
    p.alive = false;
    g.status = 'dead';
    events.push({ type: 'died' });
  }
}

function takePickups(g, events) {
  const p = g.player;
  const w = g.weapons;
  for (const k of g.pickups) {
    if (k.taken || k.hidden) continue;
    if (Math.hypot(p.x - k.x, p.z - k.z) > PICKUP_REACH || p.y > k.y + 1.6 || p.y + p.h < k.y - 0.2) continue;
    const def = PICKUPS[k.kind];
    let took = false;
    let fresh = null; // a weapon he did not carry until now
    let text = def.text;
    if (def.ammo) {
      const [kind, amount] = ofUse(w, def.ammo, k.amount ?? def.amount);
      const n = giveAmmo(w, kind, amount);
      took = n > 0;
      text = `${AMMO[kind].name} +${n}`;
    }
    else if (def.health) {
      if (p.health < P.health) {
        p.health = Math.min(P.health, p.health + def.health);
        took = true;
      }
    } else if (def.weapon && WEAPONS[def.weapon].melee) {
      took = giveKnife(w); // left lying when he carries all he can
    } else if (def.weapon) {
      took = true;
      if (giveWeapon(w, def.weapon)) {
        fresh = def.weapon;
        w.swap = { to: def.weapon, t: 0.16 };
        w.reload = null;
        w.swing = null;
      }
    } else if (def.key) {
      g.keys[def.key] = true;
      took = true;
    } else if (def.star) {
      g.stats.stars += 1;
      took = true;
    }
    if (took) {
      k.taken = true;
      if (def.star) events.push({ type: 'star', id: k.id, n: g.stats.stars, of: g.level.goal.stars });
      else events.push({ type: 'pickup', id: k.id, kind: k.kind, text, ...(fresh ? { weapon: fresh, key: w.slots.indexOf(fresh) + 1 } : {}) });
    }
  }
}

function findSecrets(g, events) {
  const p = g.player;
  for (const s of g.secrets) {
    if (s.found || p.x < s.x0 || p.x > s.x1 || p.z < s.z0 || p.z > s.z1 || p.y < s.y0 || p.y > s.y1) continue;
    s.found = true;
    g.stats.secrets += 1;
    events.push({ type: 'secret', id: s.id, name: s.name });
  }
}

/** Is he within a step of the thing `t` and looking its way, on the same floor? */
function nearBox(t, p, look) {
  const [dx, dy, dz] = [t.x - p.x, t.y + t.h / 2 - p.y - p.eye, t.z - p.z];
  const d = Math.hypot(dx, dy, dz) || 1;
  return Math.hypot(dx, dz) < 1.9 && Math.abs(t.y - p.y) < 1 && (dx * look[0] + dy * look[1] + dz * look[2]) / d > 0.6;
}

/**
 * What E would do right now. With a thing in his arms: put it down. Else the thing he looks at, if it can be
 * carried, or the nearest door within reach that he is turned towards: whichever is nearer.
 */
function findUse(g) {
  const p = g.player;
  if (!p.alive) return null;
  if (g.carry !== null) {
    const t = g.things[g.carry];
    return { kind: 'put', id: t.id, text: `Put the ${THINGS[t.kind].name} down. {fire} throws it`, can: true };
  }
  const seen = lookedAt(g);
  const f = lookDir(p.yaw, 0);
  let best = null;
  let bestScore = Infinity;
  for (const d of g.doors) {
    if (d.stays && d.open) continue;
    if (g.water && d.y1 < g.water.y + 0.3 && p.y + p.eye > g.water.y) continue; // it is under water
    // Of a door as wide as a stage its nearest part counts, not its middle.
    const near = (a, b, mid, at) => (d.width > 2.6 && b - a > 2 ? Math.max(a + 0.6, Math.min(b - 0.6, at)) : mid);
    const dx = near(d.x0, d.x1, d.cx, p.x) - p.x;
    const dz = near(d.z0, d.z1, d.cz, p.z) - p.z;
    const dist = Math.hypot(dx, dz);
    if (d.flat) {
      // A hatch lies flat: it is reached from on top of it and from under it, as from a ladder.
      const gap = p.y >= d.y1 - 0.3 ? p.y - d.y1 : d.y0 - (p.y + p.h);
      if (dist > 1.5 || gap > 1.3) continue;
    } else if (dist > P.useReach + (d.fall === 'snow' ? 1 : 0) || p.y > d.y1 || p.y + p.h < d.y0) continue; // (a drift's foot lies a metre before it)
    // A hidden door nobody has opened yet is found only by a man who stands right at it.
    if (d.secret && !d.found && dist > 1.5) continue;
    const dot = dist > 0.01 ? (dx * f[0] + dz * f[2]) / dist : 1;
    if (dist > 0.7 && dot < 0.3) continue;
    const score = dist - dot;
    if (score < bestScore) {
      bestScore = score;
      best = d;
    }
  }
  // The board or the rack at home, a brake, a bell's rope: near it, and looking at it.
  const e = lookDir(p.yaw, p.pitch);
  // The lid over a stair: anybody who stands at the foot of it and turns to it may push, he need not look for the very spot.
  const lid = best?.deep && !best.open ? g.pulls.find((o) => !o.done && o.opens?.includes(best.id) && Math.hypot(o.x - p.x, o.z - p.z) < 1.9) : null;
  const q = (g.pulls.length ? pullSeen(g, e) : null) ?? lid;
  if (q) {
    const can = !q.needs || !!g.pulls.find((o) => o.id === q.needs)?.done;
    if (can && q.go && g.flood && !g.flood.stands) return { kind: 'pull', pull: q, id: q.id, text: 'She does not float yet. Wait for the water', can: false };
    return { kind: 'pull', pull: q, id: q.id, text: can ? q.text : q.without, can };
  }
  const bar = g.level.show ? swingSeen(g) : null;
  if (bar) return { kind: 'swing', swing: bar.i, id: bar.id, text: 'Take the swing', can: true };
  for (const s of g.level.places) {
    const [dx, dy, dz] = [s.x - p.x, s.y - p.y - p.eye, s.z - p.z];
    const d = Math.hypot(dx, dy, dz);
    if (d < 2.8 && (dx * e[0] + dy * e[1] + dz * e[2]) / (d || 1) > 0.75) return { kind: 'place', id: s.id, opens: s.opens, text: s.text, can: true };
  }
  // The trunk or the barrel a gold star is in: E opens it (Robin, 2026-12-28, had searched the whole hotel and seen only a trunk).
  // He need not aim at it: near it and turned to it is enough.
  const box = seen?.thing.star ? seen.thing : g.things.find((t) => t.star && t.alive && !t.held && nearBox(t, p, e));
  if (box) return { kind: 'box', thing: box, id: box.id, text: `Open the ${THINGS[box.kind].name}`, can: true };
  if (seen && (!best || seen.dist < Math.hypot(best.cx - p.x, best.cz - p.z))) return { kind: 'thing', thing: seen.thing, id: seen.thing.id, text: `Pick up the ${THINGS[seen.thing.kind].name}`, can: true };
  if (!best) return null;
  const name = best.kind === 'hatch' ? 'hatch' : best.kind === 'bars' ? 'cell door' : best.kind === 'secret' ? best.name : best.kind === 'gate' ? 'gate' : 'door';
  let text = best.open ? `Close the ${name}` : best.kind === 'secret' ? `Push the ${name}` : `Open the ${name}`;
  let can = true;
  // A drift is dug with the ice axe: E takes it into the hand, and then Mouse 1 strikes.
  if (best.fall === 'snow' && !best.open && g.weapons.owned.axe) {
    const ready = g.weapons.current === 'axe' && !g.weapons.swap;
    return { kind: 'drift', door: best, id: best.id, text: ready ? 'Dig through the snow' : 'Take the ice axe and dig', key: ready ? 'fire' : 'use', can: true };
  }
  if (best.locked) {
    const bolt = !g.keys[best.locked] && boltSide(best, p);
    can = bolt || !!g.keys[best.locked];
    text = bolt ? 'Draw the bolt' : can ? `Unlock the ${name} with the ${best.locked} key` : hintOf(g, best) ?? (best.fall === 'snow' ? 'Deep snow. An ice axe digs through it' : best.fall ? 'The rock has come down here. It takes dynamite' : `Locked. It needs the ${best.locked} key`);
  }
  return { kind: 'door', door: best, id: best.id, text, can };
}

/** What a door says that no key opens, but a row of targets (level.sets, src/sim/cards.js) or a lever, or null. */
const hintOf = (g, d) => d.hint ?? (g.level.sets ?? []).find((s) => s.opens === d.id)?.hint ?? null;

/** Seconds from the match to the blast, for a charge laid by somebody else (a pull with `stick`). */
const FUSE = 6;

/** A brake let off, a bell rung, a lever thrown, a fuse lit. */
function pull(g, q, events) {
  const [x, y, z] = pullAt(g, q);
  events.push({ type: 'pulled', id: q.id, sound: q.sound ?? null, x, y, z });
  if (q.fast) {
    const l = g.lifts.find((o) => o.id === q.fast);
    l.quick = true;
    events.push({ type: 'ride', id: l.id, what: 'fast', x: l.x, y: l.y, z: l.z });
  }
  if (q.slide) letGo(g, q.slide, events);
  if (q.seat) sit(g, q.seat, events);
  if (q.go) castOff(g, q.go);
  for (const id of q.opens) springOpen(g, id, q.id, events);
  // The fuse of a stick that lies ready somewhere: it burns longer than one he throws, so he can get clear.
  if (q.stick) Object.assign(throwStick(g, q.stick, [0, 0, 0], FUSE, events), { vx: 0, vy: 0, vz: 0 });
  if (g.level.show?.pull === q.id) startShow(g, events);
  q.done = true; // (one marked `again` can still be pulled: a bell)
}

function useDoor(g, d, events) {
  let wait = 0;
  if (d.locked) {
    if (!g.keys[d.locked] && !boltSide(d, g.player)) {
      const text = hintOf(g, d);
      events.push({ type: 'locked', id: d.id, key: d.locked, kind: d.kind, ...(text ? { text } : {}) });
      return;
    }
    // One turn of the key opens every door of the same house that it fits: a hotel has six of them.
    const key = d.locked;
    for (const o of g.doors) {
      if (o !== d && !(d.building && o.building === d.building && o.locked === key)) continue;
      o.locked = null;
      for (const c of o.cells) g.nav.blocked[c] = 0;
    }
    events.push({ type: 'unlocked', id: d.id });
    wait = KEY_TURNS;
  }
  // A hidden door, opened for the first time: from now on the outlaws know the way through it too.
  if (d.secret && !d.found) {
    d.found = true;
    for (const c of d.cells) g.nav.blocked[c] = 0;
  }
  if (d.open) {
    // Shut only when nobody and nothing stands in the doorway.
    if (inDoorway(d, g.player) || g.enemies.some((e) => e.alive && inDoorway(d, e))) return;
    if (g.things.some((t) => t.alive && t.solid && !t.see && !t.held && t.x1 > d.x0 && t.x0 < d.x1 && t.z1 > d.z0 && t.z0 < d.z1 && t.y0 < d.y1 && t.y1 > d.y0)) return;
    d.open = false;
  } else d.open = true;
  d.solid = !d.open;
  // A gate's leaves wait for the key; a house's door swings at once, and only its sound waits.
  if (d.open && d.kind === 'gate') begins(g, d, wait);
  events.push({ type: 'door', id: d.id, open: d.open, kind: d.kind, wait });
}

function inDoorway(d, b) {
  return b.x + b.r > d.x0 - 0.05 && b.x - b.r < d.x1 + 0.05 && b.z + b.r > d.z0 - 0.05 && b.z - b.r < d.z1 + 0.05 && b.y < d.y1 && b.y + b.h > d.y0;
}

/** An outlaw who walks into a shut, unlocked door opens it. */
function openDoorAt(g, x, z, body, events) {
  for (const d of g.doors) {
    if (d.open || d.locked || d.flat || (d.secret && !d.found)) continue;
    if (Math.hypot(d.cx - x, d.cz - z) > 1.3 || body.y > d.y1 || body.y + body.h < d.y0) continue;
    d.open = true;
    d.solid = false;
    events.push({ type: 'door', id: d.id, open: true, by: body.id, kind: d.kind });
    return true;
  }
  return false;
}

/** Nobody stands inside anybody: the living are pushed apart, along the ground and round the walls. */
function pushApart(g) {
  const p = g.player;
  const list = g.enemies;
  for (let i = 0; i < list.length; i++) {
    const a = list[i];
    if (!a.alive || a.lies !== null || a.hid) continue;
    if (p.alive && Math.abs(a.y - p.y) < 1.6) {
      const dx = p.x - a.x;
      const dz = p.z - a.z;
      const d = Math.hypot(dx, dz);
      const min = a.r + p.r + 0.05;
      if (d < min && d > 1e-4) moveBody(g.world, p, (dx / d) * (min - d), 0, (dz / d) * (min - d), 0, false);
    }
    if (a.hold) continue;
    for (let j = i + 1; j < list.length; j++) {
      const b = list[j];
      if (!b.alive || b.hold || b.lies !== null || b.hid || Math.abs(a.y - b.y) > 1.6) continue;
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.62 && d > 1e-4) {
        const push = (0.62 - d) / 2;
        moveBody(g.world, a, (-dx / d) * push, 0, (-dz / d) * push, 0, false);
        moveBody(g.world, b, (dx / d) * push, 0, (dz / d) * push, 0, false);
      }
    }
  }
}
