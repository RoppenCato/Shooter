import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { existsSync } from 'node:fs';
import { LEVELS } from '../src/data/levels/index.js';
import RANCH from '../src/data/ranch.js';
import { readLevel } from '../src/sim/level.js';
import { SAMPLES } from '../src/audio/samples.js';
import { beside, givesWay, inKey, makeMusic } from '../src/audio/music.js';

// A sound card of paper: a clock turned by hand, and knobs that go where they are told.
function card() {
  const ctx = { currentTime: 0, started: [], decodeAudioData: async () => ({ duration: 999 }) };
  const knob = () => {
    let from = { v: 1, t: 0 };
    let to = null;
    return {
      get value() {
        if (!to) return from.v;
        const k = Math.max(0, Math.min(1, (ctx.currentTime - from.t) / (to.t - from.t)));
        return from.v + (to.v - from.v) * k;
      },
      set value(v) {
        [from, to] = [{ v, t: ctx.currentTime }, null];
      },
      cancelScheduledValues() {},
      setValueAtTime(v, t) {
        [from, to] = [{ v, t }, null];
      },
      linearRampToValueAtTime(v, t) {
        to = { v, t };
      },
      setTargetAtTime(v) {
        this.value = v;
      },
    };
  };
  const node = (more = {}) => ({ connect: (o) => o, ...more });
  ctx.createGain = () => node({ gain: knob() });
  ctx.createBufferSource = () => {
    const src = node({ start: (t, offset = 0) => ((src.at = t), (src.offset = offset), ctx.started.push(src)), stop: (t) => (src.end = t) });
    return src;
  };
  return ctx;
}

describe('the songs', () => {
  const songs = Object.entries(SAMPLES).filter(([, s]) => s.place);

  it('every level, the ranch and the title has its own, or one for each of its places, and its file is there', () => {
    const read = new Map(); // each level is read once: it takes seconds, and twice ran out of time on a busy computer
    const of = (data) => {
      if (!read.has(data)) {
        const { level } = readLevel(data);
        read.set(data, level.songs ? [...new Set(Object.values(level.songs))] : [level.song]);
      }
      return read.get(data);
    };
    expect([...[...LEVELS, RANCH].flatMap(of), 'song_title'].sort()).toEqual(songs.map(([name]) => name).sort());
    for (const data of LEVELS) for (const name of of(data)) expect(SAMPLES[name].place, name).toBe(data.id);
    for (const [name, s] of songs) {
      expect(s.loop, name).toBe(true);
      expect(existsSync(`.${s.files[0].url}`), name).toBe(true);
      // Whole bars of four, or it would stumble as it goes round.
      expect(Math.abs(s.length / s.beat / 4 - Math.round(s.length / s.beat / 4)), name).toBeLessThan(0.001);
    }
  });

  it("the train's goes at the speed of its wheels", () => {
    const { level } = readLevel(LEVELS.find((l) => l.train));
    expect(SAMPLES[level.song].beat).toBeCloseTo(level.train.rail / level.train.speed, 6);
  });

  it('the song and the carousel\'s organ are never heard together', () => {
    expect([beside(0), beside(17), beside(23), beside(29), beside(Infinity)]).toEqual([0, 0, 0.5, 1, 1]);
    expect([givesWay(0), givesWay(9), givesWay(14.5), givesWay(20), givesWay(Infinity)]).toEqual([1, 1, 0.5, 0, 0]);
    for (let d = 0; d < 60; d += 0.25) expect(Math.min(beside(d), givesWay(d)), `${d} m`).toBeLessThan(0.15);
  });

  it('a star rings in its key', () => {
    const stars = [[0, 0.9], [47, 1], [64, 0.9]];
    expect([inKey(stars, 0), inKey(stars, 50), inKey(stars, 64), inKey(null, 9)]).toEqual([0.9, 1, 0.9, 1]);
  });

  describe('played', () => {
    const [a, b] = ['song_bitter_wells', 'song_ranch'];
    let ctx;
    let music;
    let asked;
    const settle = () => new Promise((done) => setTimeout(done, 0));
    /** Time goes by, a frame at a time. */
    const run = (seconds, ...how) => {
      for (let t = 0; t < seconds - 1e-9; t += 0.05) {
        ctx.currentTime += 0.05;
        music.tick(...how);
      }
    };
    beforeEach(() => {
      ctx = card();
      asked = [];
      vi.stubGlobal('fetch', async (url) => (asked.push(url), { arrayBuffer: async () => url }));
      music = makeMusic({ ctx, out: {} });
    });
    afterEach(() => vi.unstubAllGlobals());

    it('begins when the place does and not before, once, and only its own file is fetched', async () => {
      music.tick(a, 'wait');
      await settle();
      run(1, a, 'wait');
      expect(ctx.started).toHaveLength(0);
      run(1, a, 'play');
      expect(ctx.started).toHaveLength(1);
      expect(music.now()).toMatchObject({ name: a, gain: 0.26 });
      expect(asked).toEqual([SAMPLES[a].files[0].url]);
    });

    it('to another place: down first, then the new one; and back again it is fetched anew', async () => {
      music.tick(a, 'play');
      await settle();
      run(1, a, 'play');
      music.tick(b, 'wait');
      await settle();
      const t = ctx.currentTime;
      expect(ctx.started[0].end).toBeCloseTo(t + 0.85, 5);
      run(0.7, b, 'play');
      expect(ctx.started).toHaveLength(1);
      run(0.5, b, 'play');
      expect(ctx.started[1].at).toBeGreaterThanOrEqual(t + 0.8);
      expect(asked).toHaveLength(2);
    });

    it('goes on through a pause and a death, lower; won, it is gone before the end plays, and the next try has it from the start', async () => {
      music.tick(a, 'play');
      await settle();
      run(1, a, 'play');
      run(1, a, 'pause');
      expect(music.now().gain).toBeCloseTo(0.26 * 0.4, 3);
      run(1, a, 'play');
      run(0.35, a, 'dead');
      expect(music.now().gain).toBeCloseTo(0.26 / 3, 2);
      run(1.1, a, 'play');
      expect(music.now().gain).toBeCloseTo(0.26, 3);
      expect(ctx.started).toHaveLength(1);
      const t = ctx.currentTime;
      run(3, a, 'end');
      expect(ctx.started[0].end).toBeLessThan(t + 0.85);
      expect(music.now()).toBe(null);
      run(1, a, 'play');
      expect(ctx.started).toHaveLength(2);
      expect(asked).toHaveLength(1); // the same song again is not fetched again
    });

    it('the slider: at nothing no song is fetched; moved in a pause, the song is heard at its full for a while', async () => {
      music.setLoud(0);
      run(1, a, 'play');
      await settle();
      expect(asked).toHaveLength(0);
      music.setLoud(1);
      music.tick(a, 'play');
      await settle();
      run(5, a, 'play');
      run(1, a, 'pause');
      music.setLoud(0.5);
      run(1, a, 'pause');
      expect(music.now().gain).toBeCloseTo(0.13, 3);
      run(5, a, 'pause');
      expect(music.now().gain).toBeCloseTo(0.13 * 0.4, 3);
      // To nothing in the pause and up again: it is heard there and then.
      music.setLoud(0);
      run(1.5, a, 'pause');
      expect(music.now()).toBe(null);
      music.setLoud(1);
      music.tick(a, 'pause');
      await settle();
      run(0.5, a, 'pause');
      expect(music.now().gain).toBeCloseTo(0.26, 3);
    });

    it('in a level with songs for its places, one he comes back to goes on at the bar where he left it; two are kept, and one can be had ready', async () => {
      const all = ['song_all_souls_hill', 'song_all_souls_under', 'song_all_souls_church'];
      const [hill, under, church] = all;
      music.tick(null, 'play', { all, soon: hill });
      await settle();
      expect(asked).toEqual([SAMPLES[hill].files[0].url]);
      run(10, hill, 'play', { all, soon: under });
      await settle();
      expect(ctx.started).toHaveLength(1);
      run(10, under, 'play', { all });
      expect(ctx.started).toHaveLength(2);
      expect(asked).toHaveLength(2);
      const t = ctx.currentTime;
      run(3, hill, 'play', { all });
      const again = ctx.started[2];
      const bar = SAMPLES[hill].beat * 4;
      expect(again.offset / bar).toBeCloseTo(Math.round(again.offset / bar), 5);
      expect(again.offset).toBeGreaterThan(10 - bar - 0.2);
      expect(again.offset).toBeLessThan(10);
      expect(again.at).toBeGreaterThan(t + 0.8);
      expect(asked).toHaveLength(2);
      music.tick(church, 'play', { all });
      await settle();
      run(1.5, church, 'play', { all });
      expect(asked).toHaveLength(3);
      expect(music.now()).toMatchObject({ name: church });
      // Begun again: from the start, wherever he was.
      music.tick(null, 'wait');
      run(2, null, 'wait');
      music.tick(hill, 'play', { all });
      await settle();
      run(1, hill, 'play', { all });
      expect(ctx.started.at(-1).offset).toBe(0);
    });

    it('a song can be told where to begin, and steps back without a sound at its start', async () => {
      const low = 'song_low_water';
      music.tick(null, 'play', { all: [low], soon: low });
      await settle();
      run(0.2, low, 'play', { all: [low], at: SAMPLES[low].again, back: 1 });
      expect(ctx.started[0].offset).toBeCloseTo(46.4516, 3);
      expect(music.now().gain).toBe(0);
    });

    it('on the train it begins on a joint of the rail, and the wheels then keep to it', async () => {
      const train = 'song_noon_train';
      const wheels = { every: 0.6, zero: 0.17 };
      music.tick(train, 'wait');
      await settle();
      ctx.currentTime = 3;
      music.tick(train, 'play', { wheels });
      const n = (ctx.started[0].at - wheels.zero) / wheels.every;
      expect(n).toBeCloseTo(Math.round(n), 6);
      expect(ctx.started[0].at).toBeGreaterThan(3);
      expect(music.wheels()).toBe(wheels.zero);
    });
  });
});

describe('the sounds a level names', () => {
  // A level fetches its own sets when it starts; what its gates and levers name and it does not fetch would be silence.
  const OF = { lever: 'lever_throw', bolt: 'bolt_draw', page: 'page_turn' };
  it.each(LEVELS.map((l) => [l.id, l]))('%s fetches what its gates and levers sound like', (id, data) => {
    const gates = data.gates ?? [];
    const names = [
      ...gates.map((q) => q.sound ?? (q.fall === 'snow' ? 'drift_go' : q.fall ? 'rock_fall' : 'gate_open')),
      ...gates.filter((q) => q.fall === 'snow').map(() => 'dug'),
      ...(data.pulls ?? []).map((q) => OF[q.sound]),
      ...(data.ear?.starts ? ['engine_start', 'steam_engine'] : []),
    ].filter(Boolean);
    const late = new Set([...LEVELS, RANCH].flatMap((l) => l.sounds ?? []));
    const mine = new Set(data.sounds ?? []);
    const silent = [...new Set(names)].filter((n) => {
      const s = SAMPLES[n];
      if (!s) return true;
      const ways = [s.set, `${s.set}/${n}`];
      return ways.some((w) => late.has(w)) && !ways.some((w) => mine.has(w));
    });
    expect(silent).toEqual([]);
  });
});
