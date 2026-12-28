// What is written over the picture while playing: the crosshair (as wide as the gun's spread right now), what is to be done
// and the stars, the wanted man while he fights, health, rounds, what E would do, and short words for what just happened.
// Painted letters straight on the picture, no boards (Robin, 2026-12-27). It reads the game's state and events and never
// changes them. A key is named as the player has set it (src/game/keys.js). The words are in
// docs/names.md.

import { WEAPONS, scopeIn } from '../data/weapons.js';
import { ENEMIES } from '../data/enemies.js';
import { PLAYER } from '../data/player.js';
import { SKIES } from '../data/skies.js';
import { spreadNow, usable } from '../sim/weapons.js';
import { ropeSees } from '../sim/hands.js';
import { lookDir } from '../sim/player.js';
import { goalDown, outlawsLeft, starsLeft } from '../sim/game.js';
import { hints } from '../sim/stars.js';
import { partNow } from '../sim/parts.js';
import { keyOf } from '../game/keys.js';
import { keySign } from '../../assets/models/ways/keysigns.js';
import scopePicture from '../../assets/models/longrifle/scope.png';

const ALT_HINT = { fan: 'fans the hammer', aim: 'brings up the sights', both: 'fires both barrels', throw: 'throws it', glass: 'looks through the scope', blow: 'strikes with the barrel', pair: 'fires the left one', hide: 'hides it behind your back', lay: 'lays a stick down', stand: 'stands a bottle down', climb: 'pulls you up to a roof', bite: 'held on ice, climbs it' };
const LIST_TIME = 2.6; // seconds the list of his guns and their numbers stands after one is asked for
const HINTS_TIME = 9; // seconds the stars' hints stand large, before they draw back into the corner
const HINT_TIME = 7; // seconds a gun tells what its other way is, after it is drawn
const NEW_TIME = 9; // seconds a new thing to do stands larger and gold
/** Seconds a line stays: nobody should have to hurry to read it (Robin, 2026-12-28: "a little too fast and uncomfortable to read"). */
const readTime = (text) => Math.max(4, 2.2 + text.length * 0.07);

/** What is to be done, in a line: the wanted man, and once he is down the gold stars still to find (their hints stand under it). */
function todo(g, boss) {
  if (g.level.goal.type === 'home') return g.level.goal.said ?? '';
  if (!goalDown(g) && partNow(g)) return partNow(g); // a long level says one thing at a time
  if (!goalDown(g)) return boss ? (boss.fight?.where ?? `Bring down ${boss.name}`) : 'Clear out the outlaws';
  const left = starsLeft(g);
  if (!left) return boss ? `${boss.name} is down` : '';
  return left === 1 ? 'Find the last gold star' : `Find the ${['', '', 'two', 'three'][left] ?? left} gold stars`;
}

export function makeHud(root, settings) {
  const $ = (sel) => root.querySelector(sel);
  $('#scope u').style.backgroundImage = `url(${scopePicture})`;
  const el = {
    cross: $('#cross'),
    scope: $('#scope'),
    t: $('#cross .t'),
    b: $('#cross .b'),
    l: $('#cross .l'),
    r: $('#cross .r'),
    dot: $('#cross .dot'),
    hit: $('#hit'),
    ringDark: $('#cross .dark'),
    ringLeft: $('#cross .left'),
    ringRight: $('#cross .right'),
    fuse: $('#cross .fuse'),
    hurt: $('#hurt'),
    arcs: $('#arcs'),
    goal: $('#objective .goal'),
    left: $('#objective .count'),
    stars: $('#objective .stars'),
    hints: $('#hints'),
    hintsHead: $('#hints h4'),
    hintsList: $('#hints ul'),
    boss: $('#boss'),
    bossName: $('#boss .name'),
    bossBar: $('#boss .bar i'),
    bossSaid: $('#boss .said'),
    health: $('#health'),
    healthNum: $('#health .num'),
    healthLab: $('#health .lab'),
    healthBar: $('#health .bar i'),
    keys: $('#keys'),
    ammo: $('#ammo'),
    num: $('#ammo .num'),
    reserve: $('#ammo .left'),
    gun: $('#ammo .gun'),
    pips: $('#ammo .pips'),
    guns: $('#guns'),
    tip: $('#tip'),
    prompt: $('#prompt'),
    feed: $('#feed'),
    intro: $('#intro'),
    fps: $('#fps'),
    beat: $('#beat'),
  };
  /** `{fire}` and its like in a line, as the keys stand now. */
  const keyed = (text) => text.replace(/\{(\w+)\}/g, (_, id) => keyOf(settings.keys, id));
  const st = { gap: 12, hintT: 0, hintsT: 99, hintGun: '', listT: 0, listGun: '', hitT: 9, hurtA: 0, introT: 9, goalT: 99, saidT: 0, resting: false, lampT: null, last: {}, arcs: [], feed: [], bossId: null };

  /** Writes a text only when it changed (the page is not touched sixty times a second for nothing). */
  const put = (key, node, text) => {
    if (st.last[key] === text) return;
    st.last[key] = text;
    node.textContent = text;
  };
  /** A row of small things, the first `n` of them there: rounds, stars. */
  const count = (node, of, n, yes, no) => node.replaceChildren(...Array.from({ length: of }, (_, i) => Object.assign(document.createElement('i'), { className: i < n ? yes : no })));
  /** A key in its light field, and what it does. */
  const keyLine = (node, id, text) => node.replaceChildren(Object.assign(document.createElement('b'), { textContent: keyOf(settings.keys, id) }), text);
  /**
   * A line for a while, at the side under what is to be done, never in the middle of the picture (Robin, 2026-12-28: "There
   * should just be a notice like you get afterwards on the side of the screen."). `big`: in gold.
   */
  const say = (text, big = false, hold = readTime(text)) => {
    const same = st.feed.find((f) => f.div.textContent === text);
    if (same) return void ((same.t = hold), (same.div.style.opacity = '1'));
    const div = document.createElement('div');
    div.textContent = text;
    if (big) div.className = 'big';
    el.feed.appendChild(div);
    st.feed.push({ div, t: hold });
    while (st.feed.length > 4) st.feed.shift().div.remove();
  };
  /** What a wanted man does stands under his name; when his name is not up, with the other lines. */
  const sayOfHim = (text) => {
    if (el.boss.hidden) return say(text, true);
    el.bossSaid.textContent = text;
    el.bossSaid.style.opacity = '1';
    st.saidT = readTime(text);
  };
  const arc = (kind, angle, hold) => {
    const div = document.createElement('div');
    div.className = `arc ${kind}`;
    div.style.transform = `rotate(${angle}rad)`;
    el.arcs.appendChild(div);
    st.arcs.push({ div, t: hold, hold });
  };

  return {
    show(on) {
      root.hidden = !on;
    },
    /** A new level: its name on the screen for a moment, everything else wiped. */
    start(g) {
      const level = g.level;
      st.last = {};
      st.hitT = 9;
      st.hurtA = 0;
      st.introT = g.stats.falls ? 9 : 0; // he who gets up again knows where he is
      st.listGun = '';
      st.goalT = st.introT ? 0 : -4.5; // what is to be done comes up when the place's name has gone
      st.saidT = 0;
      st.resting = false;
      el.bossSaid.textContent = '';
      st.bossId = level.goal.type === 'boss' ? level.goal.enemy : null;
      for (const a of st.arcs) a.div.remove();
      for (const f of st.feed) f.div.remove();
      st.arcs = [];
      st.feed = [];
      el.stars.classList.remove('new');
      el.intro.querySelector('.when').textContent = SKIES[level.sky]?.name ?? '';
      el.intro.querySelector('.name').textContent = level.name;
      el.intro.querySelector('.brief').textContent = level.brief;
      el.boss.hidden = true;
      el.hints.hidden = true;
      st.hintsT = 99;
      st.lampT = level.lantern ? 9 : null; // told once, as the level's name has gone
    },
    onEvents(g, events) {
      for (const ev of events) {
        if (ev.type === 'shot') {
          let best = 0;
          for (const h of ev.hits) {
            if (h.kind !== 'enemy' && h.kind !== 'head') continue;
            best = Math.max(best, h.killed ? 3 : h.kind === 'head' ? 2 : 1);
          }
          if (best) {
            st.hitT = 0;
            el.hit.style.color = best === 3 ? '#e2553e' : best === 2 ? '#e8cf7e' : '#e6dcc0';
          }
        } else if (ev.type === 'slash' || ev.type === 'knifeHit') {
          // The knife: the same mark as a ball's hit.
          const h = ev.type === 'slash' ? ev.hit : ev;
          if (h.kind === 'enemy' || h.kind === 'head') {
            st.hitT = 0;
            el.hit.style.color = h.killed ? '#e2553e' : h.kind === 'head' ? '#e8cf7e' : '#e6dcc0';
          }
        } else if (ev.type === 'playerHurt') {
          st.hurtA = Math.min(1, st.hurtA + 0.25 + ev.amount * 0.025);
          arc('hurt', ev.angle, 1.1);
        } else if (ev.type === 'spotted' || ev.type === 'alert') {
          const e = g.enemies.find((o) => o.id === ev.id);
          const p = g.player;
          if (e && ev.type === 'spotted') arc('seen', -(Math.atan2(-(e.x - p.x), -(e.z - p.z)) - p.yaw), 0.9);
        } else if (ev.type === 'pickup') {
          say(ev.text);
          // A weapon he did not have: the list of his belt shows which key it took.
          if (ev.weapon) st.listT = LIST_TIME * 2;
        }
        else if (ev.type === 'secret') say(`You found ${ev.name.replace(/^The /, 'the ')}`, true);
        else if (ev.type === 'star') {
          say(ev.n >= ev.of ? 'The last gold star' : `A gold star. ${ev.of - ev.n === 1 ? 'One more' : `${['', '', 'Two', 'Three'][ev.of - ev.n] ?? ev.of - ev.n} more`}`, true);
          el.stars.classList.remove('new');
          void el.stars.offsetWidth; // so the swell starts again
          el.stars.classList.add('new');
        }
        else if (ev.type === 'starOut') say(ev.how === 'hangs' ? 'It comes down.' : ev.how === 'with' ? 'He had a gold star on him.' : 'There was a gold star in it.');
        else if (ev.type === 'locked' && g.prompt?.can !== false) say(ev.text ?? `Locked. It needs the ${ev.key} key.`);
        else if (ev.type === 'part') st.goalT = 0; // the new line in the corner stands out for a while: that is all
        else if (ev.type === 'rest') {
          if (!st.resting && ev.n > 0) say('If you fall, you get up again here.'); // told once
          st.resting ||= ev.n > 0;
        } else if (ev.type === 'slide') {
          if (ev.what === 'crack' && ev.text) say(ev.text, true, 9);
        }
        else if (ev.type === 'fright') { if (ev.text) say(ev.text); }
        else if (ev.type === 'setDone') say(ev.text);
        else if (ev.type === 'unlocked') say('Unlocked.');
        else if (ev.type === 'boss') {
          if (ev.text) sayOfHim(ev.text);
          // His laugh, his whistle: where it comes from, as a mark round the middle.
          const p = g.player;
          if (ev.what === 'laugh' || ev.what === 'flees') arc('seen', -(Math.atan2(-(ev.x - p.x), -(ev.z - p.z)) - p.yaw), 1.6);
        }
        else if (ev.type === 'noRoom') say('No room for it here.');
        else if (ev.type === 'enemyDied' && ENEMIES[g.enemies.find((o) => o.id === ev.id)?.type]?.name !== ev.name) say(`${ev.name} is down.`, true);
      }
    },
    /** One frame. `vfov` is the height of the view in degrees, `height` the screen's in pixels. */
    update(g, dt, vfov, height, altHeld) {
      const p = g.player;
      const w = g.weapons;
      const W = WEAPONS[w.current];

      if (st.lampT !== null && p.alive && (st.lampT -= dt) <= 0) {
        st.lampT = null;
        if (settings.hints) say(keyed('{lantern} shuts your lantern and lights it. While it is lit they see you from farther off.'));
      }
      // The crosshair opens as far as the shot may stray.
      const spread = spreadNow(w, p, altHeld && W.alt.mode !== 'aim');
      const px = (Math.tan((spread * Math.PI) / 180) / Math.tan((vfov * Math.PI) / 360)) * (height / 2);
      const gap = Math.max(4, Math.min(height * 0.2, px + 3));
      st.gap += (gap - st.gap) * Math.min(1, dt * 18);
      const aimed = W.alt.mode === 'aim' && w.aim > 0.55;
      const hide = aimed || !p.alive || !!w.swap;
      // The telescope's round glass, laid over the picture as the eye comes to it.
      const glass = p.alive && !w.swap ? scopeIn(W, w.aim) : 0;
      if (st.last.glass !== glass) {
        st.last.glass = glass;
        el.scope.style.opacity = String(glass);
        el.prompt.style.visibility = glass > 0.3 ? 'hidden' : ''; // no "Open the door" across what he aims at
      }
      el.t.style.transform = `translateY(${-st.gap - 9 * settings.crossSize}px)`;
      el.b.style.transform = `translateY(${st.gap}px)`;
      el.l.style.transform = `translateX(${-st.gap - 9 * settings.crossSize}px)`;
      el.r.style.transform = `translateX(${st.gap}px)`;
      const shape = settings.cross;
      const lines = hide || shape !== 'lines' ? '0' : w.reload ? '0.35' : '0.9';
      const dot = hide || shape === 'none' ? '0' : '0.85';
      if (st.last.lines !== lines || st.last.dot !== dot) {
        st.last.lines = lines;
        st.last.dot = dot;
        for (const n of [el.t, el.b, el.l, el.r]) n.style.opacity = lines;
        el.dot.style.opacity = dot;
      }
      // With a rope in his hand: what it would catch. With a lit stick: how much of its fuse is left.
      const sees = hide ? null : ropeSees(g, lookDir(p.yaw, p.pitch));
      const burns = w.lit !== null && W.hand === 'dynamite' && p.alive ? Math.max(0, 1 - w.lit / W.primary.fuse) : 0;
      const ring = (sees?.catches ? 1 : 0) + (sees?.holds ? 2 : 0) + (burns > 0 ? 4 : 0);
      if (st.last.ring !== ring) {
        st.last.ring = ring;
        el.ringLeft.style.opacity = sees?.catches ? '1' : '0';
        el.ringRight.style.opacity = sees?.holds ? '1' : '0';
        el.ringDark.style.opacity = ring ? '1' : '0';
      }
      if (st.last.burns !== burns) {
        st.last.burns = burns;
        el.fuse.style.opacity = burns > 0 ? '1' : '0';
        el.fuse.style.strokeDashoffset = String(1 - burns);
        el.fuse.classList.toggle('short', burns < 0.35);
      }
      st.hitT += dt;
      el.hit.style.opacity = settings.hitmark ? String(Math.max(0, 1 - st.hitT / 0.22)) : '0';
      el.hit.style.transform = `scale(${1 + Math.max(0, 0.5 - st.hitT * 3)})`;

      // Hurt: red at the edges, and an arc towards where it came from.
      st.hurtA = Math.max(0, st.hurtA - dt * 0.9);
      const lowBlood = p.alive ? Math.max(0, 0.3 - p.health / PLAYER.health) * 1.2 : 0.9;
      el.hurt.style.opacity = String(Math.min(1, st.hurtA + lowBlood));
      for (let i = st.arcs.length - 1; i >= 0; i--) {
        const a = st.arcs[i];
        a.t -= dt;
        if (a.t <= 0) {
          a.div.remove();
          st.arcs.splice(i, 1);
        } else a.div.style.opacity = String(Math.min(1, (a.t / a.hold) * 1.6));
      }
      for (let i = st.feed.length - 1; i >= 0; i--) {
        const f = st.feed[i];
        f.t -= dt;
        if (f.t <= 0) {
          f.div.remove();
          st.feed.splice(i, 1);
        } else if (f.t < 0.5) f.div.style.opacity = '0';
      }
      if (st.saidT > 0 && (st.saidT -= dt) <= 0) el.bossSaid.style.opacity = '0';

      // The corners
      const health = Math.ceil(p.health);
      if (st.last.healthW !== health) el.healthBar.style.width = `${(100 * (st.last.healthW = health)) / PLAYER.health}%`;
      put('health', el.healthNum, String(health));
      if (st.last.low !== health <= 30) el.health.classList.toggle('low', (st.last.low = health <= 30));
      put('stance', el.healthLab, p.crouching ? 'Crouched' : 'Health');
      put('gun', el.gun, W.name);
      const mag = w.mag[w.current];
      const own = !!W.melee || !!W.hand; // a knife, a stick, a rope: what he has is in his hand and his belt, no spare rounds
      const reserve = own ? 0 : w.reserve[W.ammo];
      const key = `${w.current}:${mag}:${reserve}`;
      if (st.last.ammo !== key) {
        st.last.ammo = key;
        el.num.textContent = String(mag);
        el.num.hidden = W.ammo === null; // the rope never runs out
        el.reserve.textContent = own ? '' : String(reserve);
        el.reserve.hidden = own;
        el.ammo.classList.toggle('empty', mag === 0);
        el.pips.classList.toggle('many', W.mag > 6);
        el.pips.classList.toggle('blades', own);
        count(el.pips, W.ammo === null ? 0 : W.mag, mag, '', 'spent');
      }
      // What a gun's other way is, for a moment when it comes into the hand; an empty gun says how it is loaded.
      if (st.hintGun !== w.current) {
        st.hintGun = w.current;
        st.hintT = HINT_TIME;
      }
      st.hintT = Math.max(0, st.hintT - dt);
      const dry = !W.melee && mag === 0 && reserve > 0 && !w.reload;
      const tip = dry ? 'hold to load' : settings.hints && st.hintT > 0 ? ALT_HINT[W.alt.scope ? 'glass' : W.alt.mode] : '';
      if (st.last.tip !== tip) {
        st.last.tip = tip;
        el.tip.hidden = !tip;
        if (tip) keyLine(el.tip, dry ? 'reload' : 'alt', tip);
      }
      // His guns, each by its number, while he changes: the one that is coming up in gold.
      const coming = w.swap ? w.swap.to : w.current;
      if (st.listGun !== coming) {
        st.listT = st.listGun ? LIST_TIME : 5; // longer as the level begins
        st.listGun = coming;
      }
      st.listT = Math.max(0, st.listT - dt);
      const listed = settings.hints && p.alive && st.listT > 0;
      if (st.last.listed !== listed) el.guns.classList.toggle('on', (st.last.listed = listed));
      if (listed) {
        const key = (id) => keyOf(settings.keys, `slot${w.slots.indexOf(id) + 1}`);
        const has = w.slots;
        const row = has.map((id) => `${id}${key(id)}${id === coming}${usable(w, id)}`).join();
        if (st.last.guns !== row) {
          st.last.guns = row;
          el.guns.replaceChildren(...has.map((id) => {
            const div = document.createElement('div');
            div.className = id === coming ? 'up' : usable(w, id) ? '' : 'none';
            const cap = document.createElement('b');
            cap.textContent = key(id);
            cap.style.visibility = w.slots.indexOf(id) < 9 ? '' : 'hidden'; // past the ninth: the wheel only
            div.append(WEAPONS[id].name, cap);
            return div;
          }));
        }
      }
      const all = g.level.goal.stars ?? 0;
      const found = all - starsLeft(g);
      const row = `${found}/${all}`;
      if (st.last.stars !== row) {
        st.last.stars = row;
        count(el.stars, all, found, 'star on', 'star');
      }
      // Where the stars are, in a riddle each: they turn up when the wanted man goes down (Robin, 2026-12-28).
      const told = all > 0 && found < all && g.status === 'playing' && goalDown(g) ? hints(g) : null;
      const list = told ? told.map((q) => `${q.found ? '+' : '-'}${q.hint}`).join('|') : '';
      if (st.last.hints !== list) {
        if (!st.last.hints && told) st.hintsT = 0; // new: large for a while
        st.last.hints = list;
        el.hints.hidden = !told;
        if (told) {
          const man = st.bossId ? g.enemies.find((e) => e.id === st.bossId) : null;
          el.hintsHead.textContent = man ? `In ${man.name}'s pocket, a note` : 'A note on the last of them';
          el.hintsList.replaceChildren(...told.map((q) => {
            const li = document.createElement('li');
            li.className = q.found ? 'found' : '';
            li.append(Object.assign(document.createElement('i'), { className: q.found ? 'star on' : 'star' }), Object.assign(document.createElement('span'), { textContent: q.hint }));
            return li;
          }));
        }
      }
      st.hintsT = Math.min(99, st.hintsT + dt);
      const fresh = !!told && st.hintsT < HINTS_TIME;
      if (st.last.hintsNew !== fresh) el.hints.classList.toggle('new', (st.last.hintsNew = fresh));
      const goal = todo(g, st.bossId ? g.enemies.find((e) => e.id === st.bossId) : null);
      put('goal', el.goal, goal);
      st.goalT = Math.min(99, st.goalT + dt);
      const newGoal = st.goalT >= 0 && st.goalT < NEW_TIME && !!goal && g.level.goal.type !== 'home';
      if (st.last.goalNew !== newGoal) el.goal.classList.toggle('new', (st.last.goalNew = newGoal));
      put('left', el.left, g.status === 'cleared' || g.level.goal.type === 'home' ? '' : `${outlawsLeft(g)} ${outlawsLeft(g) === 1 ? 'outlaw' : 'outlaws'}`);
      const keys = Object.keys(g.keys).join();
      if (st.last.keys !== keys) {
        // Each as its own sign (Virgil, AD), its name under the pointer and for a reader aloud.
        st.last.keys = keys;
        el.keys.hidden = !keys;
        el.keys.replaceChildren(...Object.keys(g.keys).map((k) => Object.assign(document.createElement('span'), { className: 'keysign', innerHTML: keySign(k), title: `${k[0].toUpperCase()}${k.slice(1)} key` })));
        for (const s of el.keys.children) s.setAttribute('aria-label', s.title);
      }

      // What E would do
      const pr = g.prompt;
      const text = pr ? keyed(pr.text) : '';
      if (st.last.prompt !== `${text}${pr?.key ?? ''}`) {
        st.last.prompt = `${text}${pr?.key ?? ''}`;
        el.prompt.hidden = !pr;
        if (pr) {
          keyLine(el.prompt, pr.key ?? 'use', text);
          el.prompt.classList.toggle('no', !pr.can);
        }
      }

      // The wanted man's health, once the fight with him is on.
      const boss = st.bossId ? g.enemies.find((e) => e.id === st.bossId) : null;
      const showBoss = !!boss && boss.alive && boss.state === 'combat';
      if (el.boss.hidden === showBoss) el.boss.hidden = !showBoss;
      if (showBoss) {
        put('bossName', el.bossName, boss.name);
        const k = Math.round((100 * Math.max(0, boss.health)) / boss.max);
        if (st.last.bossW !== k) {
          st.last.bossW = k;
          el.bossBar.style.width = `${k}%`;
        }
      }

      // The level's name at the start
      st.introT += dt;
      const intro = st.introT < 4.2 ? '1' : '0';
      if (st.last.intro !== intro) {
        st.last.intro = intro;
        el.intro.classList.toggle('on', intro === '1');
      }
    },
    /** The beat test's tag: which setting the switch stands at, and its key. */
    beat(text, on) {
      // Seen only while the test is on: off, it is nobody's business on the screen.
      keyLine(el.beat, 'beat', text);
      el.beat.hidden = !on;
    },
    /** The player's own: how big the words and the crosshair are. */
    size() {
      root.style.setProperty('--words', settings.words);
      root.style.setProperty('--cross', settings.crossSize);
    },
    /** A line at the side for a moment. */
    note(text) {
      say(text, true);
    },
    /** What is to be done, in a line (the pause shows it too). */
    goal: (g) => todo(g, g.enemies.find((e) => e.id === g.level.goal.enemy) ?? null),
    fps(text) {
      el.fps.hidden = text === null;
      el.fps.textContent = text ?? '';
    },
  };
}
