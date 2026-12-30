// What the outlaws say (Robin, 2026-12-30: "Create some speech lines for the enemies to say. Like "I've been shot", "He's around here
// somehere", "I see you" and so on"). The words and the four men are Hank, SD's (assets/sound/wave-22-voices); who speaks, when and how often
// is decided here. A man keeps his voice. One man speaks at a time, and after a line there is quiet; nobody says the same thing twice
// running; the warning of a blast may break in on anybody; a man who dies stops in the middle of the word. The pauses are Hank, SD's advice.
//
// Nothing here makes a sound itself or reads the clock: `say` is given in (src/audio/sound.js), and the time is the game's.

import { clearLine } from '../sim/collide.js';

const VOICES = ['a', 'b', 'c', 'd'];
const REST = 3; // seconds of quiet after a line
const SOON = [0.4, 1.4]; // but what happens in a fight (rank 2) waits only so long: after a line of little weight, and after one of its own
const AGAIN = 8; // seconds before the same man speaks again
const AGAIN_FIGHT = 4; // and in a fight
const REACH = 26; // metres past which nobody's words are said at all: farther off they are not heard, and only take another man's turn
const SEEK = 11; // seconds between two men who ask where he went (without it two lines in three were that one: node work/talk.mjs)
const IDLE = [18, 36]; // seconds between two things said by men who stand about
const NEAR = 1.5; // a ball that passed this close to a man just missed him
const LOST = 2.6; // seconds he has not seen the player when he begins to ask where he went
/** For each thing said: how long after what it is about (seconds), how often it is said at all, and whether it is worth breaking in for. */
const KINDS = {
  see: { at: 0.25, chance: 1, rank: 2 },
  hear: { at: 0.1, chance: 0.9, rank: 1 },
  seek: { at: 0, chance: 0.8, rank: 1 },
  hit: { at: 0.32, chance: 0.8, rank: 2 },
  down: { at: 0.6, chance: 0.75, rank: 2 },
  load: { at: 0.15, chance: 0.75, rank: 2 },
  near: { at: 0.5, chance: 0.35, rank: 1 },
  boom: { at: 0.12, chance: 0.95, rank: 3 },
  won: { at: 0.5, chance: 0.35, rank: 1 },
  idle: { at: 0, chance: 1, rank: 0 },
};
/** Of the four things said about a blast: a stick that lies there, `Run!`, fire, and after it went off. */
const BOOM = { stick: [0, 1], fire: [2], over: [3] };

/**
 * say(name, { index, at, e }) → { length } in seconds with stop(), or null when there is no such sound (yet).
 * count(name): how many lines there are of it.
 */
export function makeVoices({ say, count, random = Math.random }) {
  let now = null; // { e, line, until, rank }
  let quiet = 0; // the game's time before which nobody begins
  let over = -99; // when the last line ended
  let weight = 0; // and its rank
  let sought = -99; // when somebody last asked where he went
  let idleAt = null;
  let look = 0;
  const men = new Map(); // id → { last: when he spoke last, lost: he has asked already where the player went, was }
  const last = {}; // the line of each kind said last, whoever said it
  const him = (e) => {
    let m = men.get(e.id);
    if (!m) men.set(e.id, (m = { last: -99, lost: false }));
    return m;
  };
  /** Wanted men have their own way of speaking (their laughs, their whistles); a prisoner keeps quiet. */
  const speaks = (e) => !!e && e.alive && e.type !== 'boss' && !e.peaceful && !e.later && !e.hid;
  const voice = (e) => VOICES[(e.i ?? 0) % VOICES.length];
  const away = (g, e) => Math.hypot(e.x - g.player.x, (e.y - g.player.y) * Math.max(1, g.muffle ?? 1), e.z - g.player.z);

  function speak(g, e, kind, only = null, at = KINDS[kind].at) {
    const K = KINDS[kind];
    if (!speaks(e) || away(g, e) > REACH || g.level.goal.type === 'home') return false;
    const m = him(e);
    if (now && g.t < now.until) {
      if (K.rank < 3 || now.rank >= 3) return false;
    } else if (K.rank === 2) {
      if (g.t < Math.min(quiet, over + SOON[weight < 2 ? 0 : 1]) || g.t - m.last < AGAIN_FIGHT) return false;
    } else if (K.rank < 2 && (g.t < quiet || g.t - m.last < AGAIN)) return false;
    if (kind === 'seek' && g.t - sought < SEEK) return false;
    if (random() > K.chance) return false;
    const name = `voice_${voice(e)}_${kind}`;
    const n = count(name);
    let from = (only ?? Array.from({ length: n }, (_, i) => i)).filter((i) => i < n);
    if (from.length > 1) from = from.filter((i) => i !== last[kind]);
    if (!from.length) return false;
    const index = from[Math.floor(random() * from.length) % from.length];
    const line = say(name, { index, at, e });
    if (!line) return false;
    now?.line.stop();
    last[kind] = index;
    m.last = g.t;
    now = { e, line, until: g.t + at + line.length, rank: K.rank };
    over = now.until;
    weight = K.rank;
    quiet = over + REST;
    if (kind === 'seek') sought = g.t;
    return true;
  }
  /** The nearest of them to a place, within `far` metres, that `fit` takes. */
  function nearest(g, x, y, z, far, fit = () => true) {
    let best = null;
    let d = far;
    for (const e of g.enemies) {
      if (!speaks(e)) continue;
      const l = Math.hypot(e.x - x, e.y - y, e.z - z);
      if (l < d && fit(e)) {
        d = l;
        best = e;
      }
    }
    return best;
  }

  const ON = {
    enemyHurt: (g, ev) => speak(g, g.enemies.find((e) => e.id === ev.id), 'hit'),
    enemyLoad: (g, ev) => speak(g, g.enemies.find((e) => e.id === ev.id), 'load'),
    enemyDied(g, ev) {
      if (now?.e.id === ev.id) {
        now.line.stop();
        now = null;
        over = g.t;
        quiet = Math.min(quiet, g.t + 0.5);
      }
      const dead = g.enemies.find((e) => e.id === ev.id);
      if (dead && !ev.unseen && !ev.peaceful) speak(g, nearest(g, dead.x, dead.y, dead.z, 14, (e) => e.state !== 'idle' && clearLine(g.world, e.x, e.y + 1.5, e.z, dead.x, dead.y + 1, dead.z)), 'down');
    },
    /** A ball that struck nobody: who it passed close by. */
    shot(g, ev) {
      if (!ev.origin || !ev.dir || ev.hits?.some((h) => h.kind === 'enemy' || h.kind === 'head')) return;
      const [ox, oy, oz] = ev.origin;
      const end = ev.hits?.[0]?.point;
      const far = end ? Math.hypot(end[0] - ox, end[1] - oy, end[2] - oz) : 60;
      for (const e of g.enemies) {
        if (!speaks(e) || e.state !== 'combat' || !e.hasLos) continue;
        const [x, y, z] = [e.x - ox, e.y + 1.3 - oy, e.z - oz];
        const t = x * ev.dir[0] + y * ev.dir[1] + z * ev.dir[2];
        if (t < 3 || t > far + 1.5) continue;
        if (Math.hypot(x - ev.dir[0] * t, y - ev.dir[1] * t, z - ev.dir[2] * t) < NEAR) return void speak(g, e, 'near');
      }
    },
    enemyShot(g, ev) {
      if (ev.hit) speak(g, g.enemies.find((e) => e.id === ev.id), 'won');
    },
    thrown(g, ev) {
      if (ev.kind === 'stick') speak(g, nearest(g, ev.x, ev.y, ev.z, 16, (e) => e.state !== 'idle' && e.hasLos), 'boom', BOOM.stick);
    },
    stickLaid(g, ev) {
      if (!ev.kind) speak(g, nearest(g, ev.x, ev.y, ev.z, 9, (e) => e.state !== 'idle'), 'boom', BOOM.stick);
    },
    spill: (g, ev) => speak(g, nearest(g, ev.x, ev.y, ev.z, 9), 'boom', BOOM.fire),
    // (The great firework high over the place: "You hear that?", a second after it. Hank, SD's joke.)
    blast: (g, ev) => (ev.up ? speak(g, nearest(g, ev.x, g.player.y, ev.z, 30, (e) => e.state !== 'combat'), 'hear', null, 1.2) : speak(g, nearest(g, ev.x, ev.y, ev.z, 16), 'boom', BOOM.over)),
  };

  return {
    /** What one step of the game brought. */
    onEvents(g, events) {
      for (const ev of events) ON[ev.type]?.(g, ev);
    },
    /** He has seen the player, or heard something: true when he said so in words (his shout, or his "huh", is then not needed). */
    spotted: (g, e) => speak(g, e, 'see'),
    alert: (g, e) => speak(g, e, 'hear'),
    /** Once a frame: who looks for the player, and who stands about. */
    update(g) {
      if (now && g.t >= now.until) now = null;
      if (idleAt === null || g.t < look - 1) {
        idleAt = g.t + 6 + random() * 10;
        look = g.t;
      }
      if (g.t < look || !g.player.alive || g.status !== 'playing') return;
      look = g.t + 0.4;
      let fight = false;
      for (const e of g.enemies) {
        if (!speaks(e)) continue;
        const m = him(e);
        if (e.state === 'combat') {
          fight ||= e.hasLos;
          if (e.hasLos) m.lost = false;
          else if (e.lostT > LOST && !m.lost && speak(g, e, 'seek')) m.lost = true;
        } else if (e.state === 'alert' && !m.lost && !e.hasLos && g.t - m.last > AGAIN && speak(g, e, 'seek')) m.lost = true;
        else if (e.state === 'idle') m.lost = false;
      }
      if (fight) idleAt = Math.max(idleAt, g.t + 8);
      if (g.t < idleAt) return;
      const who = nearest(g, g.player.x, g.player.y, g.player.z, 13, (e) => e.state === 'idle' && !e.hasLos);
      idleAt = g.t + (who && speak(g, who, 'idle') ? IDLE[0] + random() * (IDLE[1] - IDLE[0]) : 2);
    },
    /** Who speaks now, to keep his words where he is. */
    speaking: () => now,
    clear() {
      now?.line.stop();
      now = null;
      quiet = 0;
      over = sought = -99;
      weight = 0;
      idleAt = null;
      look = 0;
      men.clear();
    },
  };
}
