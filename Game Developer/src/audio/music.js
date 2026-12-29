// The songs: one for each level, his ranch and the title (Hank, SD's set `songs`; Robin, 2026-12-28: "Use the new songs
// ... Add them to the game"). A level names its own (`song`), or one for each of its places (`songs`: Robin, 2026-12-29: "Can we use
// them in differebt places"). How they start, fade and dip is Hank, SD's word in the set's
// NOTES.md, but where it says "mine" here (Wade, GD).
//
// Told once a frame which song belongs to the moment and how it is played:
//   wait    the place is not ready: the song is fetched, and not begun
//   play    as it is
//   pause   lower, and it goes on
//   dead    lower still; it does not begin again as he stands up, or a hard fight would have only its first seconds
//   end     the level is won: down to nothing, so that the end's own strings stand alone
// Only the song of the place is ever fetched. Unpacked one is about 50 MB: in a level with several, two are kept at most.

import { SAMPLES } from './samples.js';

export const LOUD = { wait: 1, play: 1, pause: 0.4, dead: 1 / 3 };
const DOWN = 0.3; // seconds down as he dies; into a pause and out of it the same (mine)
const UP = 1; // back up as he stands again
const END = 0.7; // down as the level is won
const AWAY = 0.8; // down as he goes to another place; the next song begins after it
const KEPT = 2; // songs kept unpacked, where a level has several
const LIFT = 4; // the slider was moved in a pause: the song at its full for so long, to be judged (mine)

// Two tunes in two keys are never heard together (Hank, SD, 2026-12-28): `d` metres from something that plays its own
// (the carousel's organ), how much is left of the song, and how much of the other tune where a song is on. Between the
// two lies a quiet ring, some 15 to 20 m out, with only the machines in it: that is meant.
export const beside = (d) => Math.max(0, Math.min(1, (d - 17) / 12));
export const givesWay = (d) => Math.max(0, Math.min(1, (20 - d) / 11));

/** At which rate the stars' strings ring in the song's key, `at` seconds into it. `stars`: [[from second, rate], ...]. */
export function inKey(stars, at) {
  let rate = 1;
  for (const [from, r] of stars ?? []) if (at >= from) rate = r;
  return rate;
}

/**
 * `out`: where it is heard; `loud`: the player's own setting; `first`: a promise, the game's first load (a song waits
 * for it); `heard`: for a test, what is begun and ended, by name.
 */
export function makeMusic({ ctx, out, loud = 1, first = Promise.resolve(), heard = null }) {
  const bus = ctx.createGain();
  bus.gain.value = loud;
  bus.connect(out);
  let kept = []; // { name, buf }: the songs that are unpacked, the last asked for first
  const left = new Map(); // where he left each of this level's songs, in seconds, at the bar
  let cur = null; // the one that plays
  let clear = 0; // when the last one has gone down
  let lift = 0;

  function slide(node, to, seconds) {
    const now = ctx.currentTime;
    const v = node.gain.value;
    node.gain.cancelScheduledValues(now);
    node.gain.setValueAtTime(v, now);
    node.gain.linearRampToValueAtTime(to, now + seconds);
  }

  const have = (name) => kept.find((o) => o.name === name) ?? null;

  function bring(name) {
    const own = { name, buf: null };
    kept = [own, ...kept.filter((o) => o.name === cur?.name), ...kept.filter((o) => o.name !== cur?.name)].slice(0, KEPT);
    first
      .then(() => (kept.includes(own) ? fetch(SAMPLES[name].files[0].url).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b)) : null))
      .then((buf) => {
        own.buf = buf;
      })
      .catch(() => {}); // no song: the game goes on without it
  }

  function begin(name, how, part, wheels, at) {
    const s = SAMPLES[name];
    const { buf } = have(name);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    // Whole bars, end to start, to the sample; at its own speed always.
    src.loop = true;
    if (s.length) src.loopEnd = Math.min(buf.duration, s.length);
    const gn = ctx.createGain();
    gn.gain.value = s.gain * LOUD[how];
    const near = ctx.createGain();
    near.gain.value = part;
    src.connect(gn).connect(near).connect(bus);
    let from = ctx.currentTime + 0.05;
    // On a train that keeps this song's time it begins as a wheel meets a joint of the rail, and from then on the
    // wheels go by the song (src/audio/sound.js, `rails`).
    const kept = wheels && Math.abs(wheels.every - s.beat) < 0.001;
    if (kept) from = wheels.zero + Math.ceil((from - wheels.zero) / wheels.every) * wheels.every;
    src.start(from, at);
    // `from`: when its first bar would have been.
    cur = { name, src, gn, near, from: from - at, how, to: LOUD[how], gain: s.gain, length: src.loopEnd || buf.duration, bar: 4 * s.beat, stars: s.stars, wheels: kept ? wheels.zero : null };
    heard?.push(at ? `${name} from ${at.toFixed(1)}` : `${name} from its start`);
  }

  function away(seconds) {
    const { name, src, gn, from, length, bar } = cur;
    left.set(name, Math.floor((Math.max(0, ctx.currentTime - from) % length) / bar + 1e-6) * bar);
    slide(gn, 0, seconds);
    src.stop(ctx.currentTime + seconds + 0.05);
    clear = ctx.currentTime + seconds;
    cur = null;
    heard?.push(`${name} away in ${seconds}`);
  }

  return {
    /**
     * Once a frame. `d`: metres to something that plays its own tune; `back`: how much of the song steps back (inside a hill), 0 to 1;
     * `wheels`: { every, zero }, a train's joints. In a level with songs for its places: `all`, their names (one he comes back to goes
     * on at the bar where he left it); `soon`, the one to have ready; `at`: the second this one begins at, whatever went before.
     */
    tick(name, how, { d = Infinity, wheels = null, back = 0, all = null, soon = null, at = null } = {}) {
      const want = loud > 0 && SAMPLES[name] ? name : null;
      if (cur && (cur.name !== want || how === 'end')) away(how === 'end' ? END : AWAY);
      // Another place, the level won or begun again: every song from its start.
      if (how === 'end' || how === 'wait') left.clear();
      for (const n of left.keys()) if (!all?.includes(n)) left.delete(n);
      if (loud <= 0 || kept.some((o) => o.name !== want && !all?.includes(o.name))) kept = kept.filter((o) => loud > 0 && (o.name === want || all?.includes(o.name)));
      if (how === 'end') return;
      if (want && !have(want)) bring(want);
      else if (soon && loud > 0 && SAMPLES[soon] && !have(soon) && (!want || have(want).buf)) bring(soon);
      if (!want) return;
      const now = ctx.currentTime;
      if (!cur) {
        // In a pause only if the slider was just pulled up from nothing: he wants to hear it.
        const may = how === 'play' || (how === 'pause' && now < lift);
        if (may && have(want).buf && now >= clear) begin(want, how, beside(d) * (1 - back), wheels, at ?? left.get(want) ?? 0);
        return;
      }
      const to = how === 'pause' && now < lift ? 1 : LOUD[how];
      if (to !== cur.to) {
        slide(cur.gn, cur.gain * to, cur.how === 'dead' ? UP : DOWN);
        cur.to = to;
      }
      cur.how = how;
      cur.near.gain.setTargetAtTime(beside(d) * (1 - back), now, back ? 0.4 : 0.1);
    },
    /** The player's own setting: 0 is no song at all, and none is fetched. */
    setLoud(v) {
      loud = v;
      bus.gain.setTargetAtTime(v, ctx.currentTime, 0.05);
      lift = ctx.currentTime + LIFT;
    },
    /** The rate at which a star's strings ring in the song's key now. */
    key: () => (cur ? inKey(cur.stars, Math.max(0, ctx.currentTime - cur.from) % cur.length) : 1),
    /** Where the wheels of a train that keeps the song's time have their zero on the sound's clock, or null. */
    wheels: () => cur?.wheels ?? null,
    /** For a test: what plays, how far into it, and how loud. */
    now: () => (cur ? { name: cur.name, at: +Math.max(0, ctx.currentTime - cur.from).toFixed(2), from: cur.from, gain: +(cur.gn.gain.value * cur.near.gain.value * bus.gain.value).toFixed(3) } : null),
  };
}
