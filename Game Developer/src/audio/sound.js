// The sound, as stand-ins: every sound here is made from noise and tones in the browser by Wade, GD, so the game
// can be heard from the first day. Hank, SD's real sounds replace them one by one (docs/sound-demands.md has the
// list, by the same event names). Off altogether with ?mute=1 (how the AI tests).

import { BEAT } from '../data/weapons.js';

const WOOD = new Set(['floor', 'planks', 'roof', 'post']);
const STEP = BEAT.step;
const NUDGE = STEP / 2; // a small sound waits at most this long for the drum's step
const LAG = 0.012; // the drum sits this far behind the game's clock, so that a sound the game makes on a step lands round the drum's hit, not after it

export function makeSound(opts = {}) {
  const silent = { unlock() {}, setVolume() {}, onEvents() {}, ambience() {}, hush() {}, click() {}, setBeat() {}, beatClock() {} };
  if (opts.muted || typeof AudioContext === 'undefined') return silent;
  let ctx = null;
  let master = null;
  let noiseBuf = null;
  let wind = null;
  let volume = opts.volume ?? 0.8;

  function ready() {
    if (ctx) return ctx.state === 'running';
    try {
      ctx = new AudioContext({ latencyHint: 'interactive' });
    } catch {
      return false;
    }
    master = ctx.createGain();
    master.gain.value = volume;
    const squash = ctx.createDynamicsCompressor();
    squash.threshold.value = -14;
    squash.ratio.value = 6;
    squash.attack.value = 0.002;
    squash.release.value = 0.18;
    master.connect(squash).connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    let s = 12345;
    for (let i = 0; i < d.length; i++) {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      d[i] = s / 2147483648 - 1;
    }
    return ctx.state === 'running';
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

  /** The game's clock, once a frame while it runs: lays the drum's next hits a little ahead on the sound's clock. */
  function beatClock(gameT) {
    if (!drum.level || !ready()) return;
    const now = ctx.currentTime;
    const zero = now - gameT + LAG;
    if (drum.zero === null || Math.abs(zero - drum.zero) > 0.04) {
      // A start, or the game stood still a while (a pause, a long frame): pick the drum up on its next step.
      drum.zero = zero;
      drum.next = Math.ceil((now + 0.03 - zero) / STEP);
    } else drum.zero += (zero - drum.zero) * 0.02;
    drum.seen = now;
    for (; drum.zero + drum.next * STEP < now + 0.14; drum.next += 1) {
      const when = drum.zero + drum.next * STEP;
      if (when > now) hit(drum.next, when);
    }
  }

  /**
   * When a small sound plays (a hammer, a lever, a round going in), in seconds from now. Off the beat: at its
   * `usual` time. On the beat: `steps` small steps from now, and if the drum's own step is less than half a step
   * further on, it waits for it. A shot itself is never moved.
   */
  function small(steps, usual = 0) {
    if (!drum.level) return usual;
    const o = steps * STEP;
    if (drum.zero === null || ctx.currentTime - drum.seen > 0.25) return o;
    const k = (ctx.currentTime + o - drum.zero) / STEP;
    const ahead = (Math.ceil(k) - k) * STEP;
    return ahead <= NUDGE ? o + ahead : o;
  }

  function gunshot(weapon, k = 1, pan = 0, far = 0, both = false) {
    // `far` 0 (in the hand) to 1 (across the valley): duller and thinner with the distance.
    const dull = 1 - 0.75 * far;
    if (weapon === 'shotgun') {
      noise({ dur: both ? 0.6 : 0.45, gain: (both ? 1.1 : 0.9) * k, from: 1700 * dull, to: 180, pan });
      tone({ dur: 0.28, gain: 0.9 * k * (1 - far), from: 110, to: 34, pan });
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
    return { pan: -Math.sin(a) * Math.min(1, d / 4), k: 1 / (1 + (d / reach) * (d / reach)), far: Math.min(1, d / 70) };
  }

  const PLAY = {
    shot: (g, ev) => {
      gunshot(ev.weapon, 1, 0, 0, ev.shells === 2);
      if (ev.weapon === 'rifle') {
        click(small(1, 0.2), 0.2, 1900);
        click(small(2, 0.34), 0.24, 2600);
      } else if (ev.weapon === 'revolver' && !ev.alt) click(small(2, 0.2), 0.12, 2800); // the hammer back, two steps after the shot (Hank, SD, 2026-12-22)
    },
    enemyShot: (g, ev) => {
      const w = place(g, ev.from[0], ev.from[2], 26);
      gunshot(ev.weapon, 0.25 + 0.6 * w.k, w.pan, w.far);
      if (!ev.hit) noise({ at: 0.03, dur: 0.12, gain: 0.12, type: 'bandpass', from: 5200, to: 1800, q: 3, pan: -w.pan });
    },
    dry: () => click(small(0), 0.3, 2200),
    reloadStart: (g, ev) => {
      click(small(0), 0.2, 1500);
      if (ev.style === 'break') {
        // Open, a shell, a shell. On the beat: steps 1, 3 and 5 of the ten; the snap shut is the tenth.
        click(small(1, 0.16), 0.3, 900);
        tone({ at: small(3, 0.5), dur: 0.05, gain: 0.12, from: 620, to: 500 });
        tone({ at: small(5, 0.72), dur: 0.05, gain: 0.12, from: 640, to: 520 });
      }
    },
    reloadRound: () => {
      const at = small(0);
      click(at, 0.22, 2600);
      tone({ at, dur: 0.04, gain: 0.07, from: 1500, to: 1100, type: 'triangle' });
    },
    reloadEnd: (g, ev) => {
      if (ev.broken) return;
      const at = small(0);
      click(at, 0.3, 1200);
      click(at + 0.07, 0.22, 2400);
    },
    weapon: () => noise({ at: small(0), dur: 0.14, gain: 0.12, type: 'bandpass', from: 700, to: 1800, q: 0.7, attack: 0.04 }),
    footstep: (g, ev) => {
      const k = ev.quiet ? 0.25 : 1;
      const wood = WOOD.has(ev.mat);
      noise({ dur: 0.07, gain: 0.16 * k, from: wood ? 900 : 520, to: 200 });
      if (wood) tone({ dur: 0.07, gain: 0.14 * k, from: 150, to: 80 });
    },
    jump: () => noise({ dur: 0.08, gain: 0.08, from: 700, to: 300 }),
    land: (g, ev) => {
      const k = Math.min(1, ev.speed / 10);
      noise({ dur: 0.12, gain: 0.3 * k, from: 600, to: 120 });
      tone({ dur: 0.12, gain: 0.35 * k, from: 110, to: 45 });
    },
    playerHurt: () => {
      tone({ dur: 0.2, gain: 0.5, from: 190, to: 60, type: 'triangle' });
      noise({ dur: 0.1, gain: 0.25, from: 1200, to: 300 });
    },
    died: () => tone({ dur: 1.4, gain: 0.4, from: 220, to: 40, type: 'triangle', attack: 0.05 }),
    enemyHurt: (g, ev) => {
      const e = g.enemies.find((o) => o.id === ev.id);
      const w = e ? place(g, e.x, e.z, 14) : { pan: 0, k: 0.5 };
      noise({ dur: 0.08, gain: 0.3 * w.k + 0.05, type: 'bandpass', from: 900, to: 300, q: 1, pan: w.pan });
      if (ev.head) tone({ dur: 0.09, gain: 0.2, from: 1300, to: 700, type: 'triangle' });
    },
    enemyDied: (g, ev) => {
      const e = g.enemies.find((o) => o.id === ev.id);
      const w = e ? place(g, e.x, e.z, 14) : { pan: 0, k: 0.5 };
      tone({ at: 0.35, dur: 0.18, gain: 0.4 * w.k + 0.05, from: 120, to: 40, pan: w.pan });
      noise({ at: 0.35, dur: 0.14, gain: 0.25 * w.k, from: 500, to: 100, pan: w.pan });
    },
    spotted: (g, ev) => {
      const e = g.enemies.find((o) => o.id === ev.id);
      const w = e ? place(g, e.x, e.z, 30) : { pan: 0 };
      tone({ dur: 0.09, gain: 0.16, from: 520, to: 560, type: 'sawtooth', pan: w.pan });
      tone({ at: 0.1, dur: 0.16, gain: 0.16, from: 700, to: 660, type: 'sawtooth', pan: w.pan });
    },
    alert: (g, ev) => {
      const e = g.enemies.find((o) => o.id === ev.id);
      const w = e ? place(g, e.x, e.z, 30) : { pan: 0 };
      tone({ dur: 0.16, gain: 0.08, from: 420, to: 470, type: 'triangle', pan: w.pan });
    },
    door: () => {
      tone({ dur: 0.34, gain: 0.07, from: 95, to: 150, type: 'sawtooth', attack: 0.05 });
      noise({ at: 0.28, dur: 0.07, gain: 0.2, from: 700, to: 150 });
    },
    locked: () => {
      click(0, 0.25, 1300);
      click(0.08, 0.2, 1100);
      click(0.16, 0.25, 1300);
    },
    unlocked: () => {
      click(0, 0.3, 1800);
      tone({ at: 0.05, dur: 0.12, gain: 0.12, from: 900, to: 1200, type: 'triangle' });
    },
    pickup: () => {
      tone({ dur: 0.08, gain: 0.14, from: 660, type: 'triangle' });
      tone({ at: 0.07, dur: 0.14, gain: 0.14, from: 880, type: 'triangle' });
    },
    secret: () => [523, 659, 784, 1047].forEach((f, i) => tone({ at: i * 0.09, dur: 0.22, gain: 0.13, from: f, type: 'triangle' })),
    cleared: () => [392, 523, 659, 784, 1047].forEach((f, i) => tone({ at: 0.5 + i * 0.16, dur: i === 4 ? 0.9 : 0.24, gain: 0.16, from: f, type: 'triangle' })),
  };

  return {
    /** A browser only lets sound start from a click or a key. */
    unlock() {
      ready();
      if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {});
    },
    setVolume(v) {
      volume = v;
      if (master) master.gain.setTargetAtTime(v, ctx.currentTime, 0.05);
    },
    click() {
      if (ready()) click(0, 0.12, 1800);
    },
    /** The beat test: 0 no drum; 1 or 2 the drum plays while the game runs. */
    setBeat(level) {
      drum.level = level;
      drum.zero = null;
    },
    beatClock,
    onEvents(g, events) {
      if (!events.length || !ready()) return;
      for (const ev of events) PLAY[ev.type]?.(g, ev);
    },
    /** The air of the place: wind, lower at night. */
    ambience(sky) {
      if (!ready()) return;
      this.hush();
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
      src.connect(f).connect(g).connect(master);
      src.start();
      lfo.start();
      wind = { src, lfo, g };
    },
    hush() {
      if (!wind) return;
      const w = wind;
      wind = null;
      w.g.gain.setTargetAtTime(0, ctx.currentTime, 0.3);
      setTimeout(() => {
        try {
          w.src.stop();
          w.lfo.stop();
        } catch {
          // already stopped
        }
      }, 1500);
    },
  };
}
