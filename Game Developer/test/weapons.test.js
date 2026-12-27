import { describe, expect, it } from 'vitest';
import { WEAPONS, WEAPONS_BEAT, BEAT, falloff, AMBUSH, isHeld } from '../src/data/weapons.js';
import { ENEMIES } from '../src/data/enemies.js';
import { giveWeapon, landsOn } from '../src/sim/weapons.js';
import { yard, game, run, keys, fmt } from './helpers.js';

// A yard with one outlaw standing 8 m north of the player, back turned, so shots at him can be counted.
const range = (extra = {}) => yard({ boxes: [], spawn: { at: [0, 0], yaw: 0 }, enemies: [{ id: 'dummy', type: 'boss', at: [0, -8], face: 0 }, ...(extra.enemies ?? [])], ...extra });
const BODY_PITCH = Math.atan2(1.0 - 1.65, 8); // at his chest from the player's eye

describe('the guns', () => {
  it('Mouse 1 on the six-shooter: careful shots at the pace in the table; Mouse 2 fans it three times as fast and far wider', () => {
    const g = game(range());
    const shots = run(g, 3, keys({ fire: true, firePressed: true, pitch: BODY_PITCH })).filter((e) => e.type === 'shot');
    const h = game(range());
    const t = [];
    run(h, 3, keys({ alt: true, altPressed: true, pitch: BODY_PITCH }), (ev) => {
      if (ev.some((e) => e.type === 'shot')) t.push(h.t);
    });
    const fanTime = t[5] - t[0];
    console.log(`six-shooter: Mouse 1 fires ${shots.length} in 3 s (six, then a reload); Mouse 2 empties all six in ${fmt(fanTime)} s; spread ${WEAPONS.revolver.primary.spread}° against ${WEAPONS.revolver.alt.spread}°`);
    expect(shots.slice(0, 6).every((s) => !s.alt)).toBe(true);
    expect(t.length).toBeGreaterThanOrEqual(6);
    expect(fanTime).toBeLessThan(0.8);
    expect(fanTime).toBeGreaterThan(0.5);
  });

  it('an empty gun clicks and reloads by itself; R (or Mouse 4) reloads; a shot breaks a reload off', () => {
    const g = game(range());
    run(g, 2.3, keys({ fire: true, firePressed: true, pitch: 1.2 })); // six into the sky
    expect(g.weapons.mag.revolver).toBe(0);
    const ev = run(g, 0.3, keys({ fire: true, firePressed: true, pitch: 1.2 }));
    expect(ev.some((e) => e.type === 'dry')).toBe(true);
    expect(g.weapons.reload).not.toBe(null);
    let tFull = 0;
    run(g, 4, keys({ pitch: 1.2 }), () => {
      if (!tFull && !g.weapons.reload) tFull = g.t;
    });
    const R = WEAPONS.revolver.reload;
    console.log(`six-shooter: a full reload takes ${fmt(R.start + 6 * R.round + R.end)} s by the table; ${g.weapons.mag.revolver} in, ${g.weapons.reserve.rounds} spare`);
    expect(g.weapons.mag.revolver).toBe(6);
    expect(g.weapons.reserve.rounds).toBe(WEAPONS.revolver.startReserve - 6);
    // Break it off: fire three, start a reload, shoot after two rounds are in.
    run(g, 1.3, keys({ fire: true, firePressed: true, pitch: 1.2 }));
    const left = g.weapons.mag.revolver;
    run(g, 0.02, keys({ reload: true, pitch: 1.2 }));
    run(g, R.start + R.round * 2 + 0.05, keys({ pitch: 1.2 }));
    const during = g.weapons.mag.revolver;
    const cut = run(g, 0.5, (i) => keys({ fire: true, firePressed: i === 0, pitch: 1.2 }));
    console.log(`six-shooter: ${left} in, reload started, ${during} in after two rounds, then a shot broke it off: ${cut.some((e) => e.type === 'shot') ? 'fired' : 'did not fire'}`);
    expect(during).toBe(left + 2);
    expect(cut.some((e) => e.type === 'reloadEnd' && e.broken)).toBe(true);
    expect(cut.some((e) => e.type === 'shot')).toBe(true);
  });

  it('a reload says how many fired cases leave the gun: the shots since the last one', () => {
    const g = game(range());
    const starts = [];
    const note = (ev) => starts.push(...ev.filter((e) => e.type === 'reloadStart'));
    // Two careful shots into the sky, then R: two empties.
    run(g, 0.6, keys({ fire: true, firePressed: true, pitch: 1.2 }), note);
    expect(g.weapons.mag.revolver).toBe(4);
    run(g, 0.05, keys({ reload: true, pitch: 1.2 }), note);
    expect(starts.map((e) => e.empties)).toEqual([2]);
    // One round in, a shot breaks the reload off, and R again: only that one case is in the gun.
    run(g, 0.9, keys({ pitch: 1.2 }), note);
    expect(g.weapons.mag.revolver).toBe(5);
    run(g, 0.3, keys({ fire: true, firePressed: true, pitch: 1.2 }), note);
    expect(g.weapons.reload).toBe(null);
    expect(g.weapons.mag.revolver).toBe(4);
    run(g, 0.5, keys({ pitch: 1.2 }), note);
    run(g, 0.05, keys({ reload: true, pitch: 1.2 }), note);
    expect(starts.map((e) => e.empties)).toEqual([2, 1]);
    // All six fired: six, never more.
    const h = game(range());
    const all = [];
    run(h, 4, keys({ fire: true, firePressed: true, pitch: 1.2 }), (ev) => all.push(...ev.filter((e) => e.type === 'reloadStart')));
    expect(all[0].empties).toBe(6);
  });

  it('Mouse 2 on the repeater shoulders it: slower on the feet, far steadier', () => {
    const level = range();
    const g = game(level);
    giveWeapon(g.weapons, 'rifle');
    run(g, 0.6, keys({ weapon: 'rifle' }));
    expect(g.weapons.current).toBe('rifle');
    run(g, 0.5, keys({ alt: true, fwd: 1, yaw: Math.PI / 2 }));
    const x0 = g.player.x;
    run(g, 1, keys({ alt: true, fwd: 1, yaw: Math.PI / 2 }));
    const aimed = x0 - g.player.x;
    console.log(`repeater: sights up after ${WEAPONS.rifle.alt.time} s; walking at ${fmt(aimed)} m/s with them up; spread ${WEAPONS.rifle.primary.aimedSpread}° aimed against ${WEAPONS.rifle.primary.spread}° from the hip`);
    expect(g.weapons.aim).toBe(1);
    expect(aimed).toBeLessThan(3);
    expect(aimed).toBeGreaterThan(2);
  });

  it('Mouse 1 on the coach gun fires one barrel, Mouse 2 both at once', () => {
    const g = game(range());
    giveWeapon(g.weapons, 'shotgun');
    run(g, 0.7, keys({ weapon: 'shotgun' }));
    const one = run(g, 0.1, keys({ fire: true, firePressed: true, pitch: BODY_PITCH })).find((e) => e.type === 'shot');
    expect(one.hits.length).toBe(9);
    expect(g.weapons.mag.shotgun).toBe(1);
    run(g, 3, keys({ reload: true }));
    expect(g.weapons.mag.shotgun).toBe(2);
    const both = run(g, 0.1, keys({ alt: true, altPressed: true, pitch: BODY_PITCH })).find((e) => e.type === 'shot');
    console.log(`coach gun: Mouse 1 sends ${one.hits.length} pellets (kick ${one.kick}°), Mouse 2 sends ${both.hits.length} (kick ${both.kick}°); a reload takes ${WEAPONS.shotgun.reload.time} s`);
    expect(both.hits.length).toBe(18);
    expect(g.weapons.mag.shotgun).toBe(0);
  });

  it('prints what each gun does to each outlaw (shots to bring him down)', () => {
    const rows = [];
    const guns = Object.values(WEAPONS).filter((W) => !W.melee && !W.hand); // the knife, the dynamite and the lasso have their own tests
    for (const W of guns) {
      for (const [type, T] of Object.entries(ENEMIES)) {
        const per = W.primary.damage * W.primary.pellets;
        const near = Math.ceil(T.health / per);
        const head = Math.ceil(T.health / (W.primary.damage * W.head * (W.primary.pellets > 1 ? 3 : 1)));
        const far = Math.ceil(T.health / (per * falloff(W, 40)));
        rows.push(`  ${W.name.padEnd(12)} on a ${type.padEnd(10)} (${String(T.health).padStart(3)} hp): ${near} to the body up close, ${head} to the head, ${far} to the body at 40 m, ${Math.ceil(T.health / (per * AMBUSH))} from ambush`);
      }
    }
    console.log(`shots to bring an outlaw down:\n${rows.join('\n')}`);
    expect(rows.length).toBe(guns.length * Object.keys(ENEMIES).length);
  });

  it('a head shot does more, an ambush does more, and a far shot does less', () => {
    const shot = (pitch, turned) => {
      const g = game(range({ enemies: [{ id: 'dummy', type: 'boss', at: [0, -8], face: turned ? 180 : 0 }] }));
      if (turned) g.enemies[0].state = 'combat';
      const s = run(g, 0.05, keys({ fire: true, firePressed: true, pitch })).find((e) => e.type === 'shot');
      return s.hits[0];
    };
    const body = shot(BODY_PITCH, true);
    const head = shot(Math.atan2(1.6 - 1.65, 8), true);
    const ambush = shot(BODY_PITCH, false);
    console.log(`damage at 8 m with the six-shooter: body ${fmt(body.damage, 0)}, head ${fmt(head.damage, 0)}, body from ambush ${fmt(ambush.damage, 0)}`);
    expect(body.kind).toBe('enemy');
    expect(head.kind).toBe('head');
    expect(head.damage).toBeCloseTo(body.damage * WEAPONS.revolver.head, 5);
    expect(ambush.damage).toBeCloseTo(body.damage * AMBUSH, 5);
    expect(falloff(WEAPONS.revolver, 100)).toBe(0.5);
  });
});

// The beat test (Robin, 2026-12-22: "yes build it as a switch so i can feel it"). input.beat: 0 off, 1 in time, 2 locked.
describe('the guns on the beat', () => {
  const STEPS = Math.round(BEAT.step * 60); // steps of the game in one small step of the music
  const whole = (t) => Math.abs(t / BEAT.step - Math.round(t / BEAT.step)) < 1e-9;
  /** The step of the game on which each event of one kind fell. */
  const when = (g, seconds, input, type) => {
    const at = [];
    run(g, seconds, input, (ev) => {
      if (ev.some((e) => e.type === type)) at.push(g.step);
    });
    return at;
  };
  const gaps = (at) => at.slice(1).map((s, i) => s - at[i]);

  it('every time of every gun is a whole count of small steps, and nothing but the times differs', () => {
    expect(BEAT.step).toBeCloseTo(60 / BEAT.bpm / 4, 9);
    for (const k of ['holster', 'afterDry', 'afterBrokenReload', 'afterBreakShut']) expect(whole(BEAT[k]), k).toBe(true);
    for (const [id, W] of Object.entries(WEAPONS_BEAT)) {
      const times = [W.primary.interval, W.draw, isHeld(W) ? W.alt.time : W.alt.interval, ...Object.values(W.reload).filter((v) => typeof v === 'number')];
      for (const t of times) expect(whole(t), `${id} ${t}`).toBe(true);
      const strip = (X) => JSON.stringify({ ...X, draw: 0, primary: { ...X.primary, interval: 0 }, alt: { ...X.alt, interval: 0, time: 0 }, reload: { style: X.reload.style } });
      expect(strip(W)).toBe(strip(WEAPONS[id]));
    }
  });

  it('in time: held, the six-shooter fires every 3 small steps and fans every 1; off, it is as it was', () => {
    const fire = keys({ fire: true, firePressed: true, pitch: 1.2 });
    const off = gaps(when(game(range()), 2.2, fire, 'shot'));
    const on = gaps(when(game(range()), 2.4, { ...fire, beat: 1 }, 'shot'));
    const fan = gaps(when(game(range()), 1.2, keys({ alt: true, altPressed: true, pitch: 1.2, beat: 1 }), 'shot'));
    console.log(`six-shooter held: off the beat a shot every ${off[0]} steps of the game (${fmt(off[0] / 60)} s); in time every ${on[0]} (${fmt(on[0] / 60)} s); fanned every ${fan[0]} (${fmt(fan[0] / 60)} s)`);
    expect(off).toEqual([25, 25, 25, 25, 25]);
    expect(on).toEqual([3 * STEPS, 3 * STEPS, 3 * STEPS, 3 * STEPS, 3 * STEPS]);
    expect(fan).toEqual([STEPS, STEPS, STEPS, STEPS, STEPS]);
  });

  it('in time: a reload of the six-shooter is 3 small steps, then a round every 2, then 2 more', () => {
    const g = game(range());
    run(g, 2.4, keys({ fire: true, firePressed: true, pitch: 1.2, beat: 1 })); // six into the sky
    expect(g.weapons.mag.revolver).toBe(0);
    const start = g.step + 1; // R on the next step
    const rounds = when(g, 4, (i) => keys({ pitch: 1.2, beat: 1, reload: i === 0 }), 'reloadRound');
    expect(rounds.length).toBe(6);
    expect(rounds[0] - start).toBe(3 * STEPS + 2 * STEPS);
    expect(gaps(rounds)).toEqual([2 * STEPS, 2 * STEPS, 2 * STEPS, 2 * STEPS, 2 * STEPS]);
    expect(g.weapons.reload).toBe(null);
  });

  it('a press a moment too early is remembered on the beat, and lost off it', () => {
    const tap = (beat) => {
      const g = game(range());
      // A shot, then a second click 0.1 s before the gun is ready, and nothing held.
      const early = Math.round(((beat ? 0.45 : 0.4) - 0.1) * 60);
      return run(g, 1, (i) => keys({ pitch: 1.2, beat, fire: i === 0 || i === early, firePressed: i === 0 || i === early })).filter((e) => e.type === 'shot').length;
    };
    expect(tap(0)).toBe(1);
    expect(tap(1)).toBe(2);
  });

  it('locked: the first shot leaves at once, wherever the music is; every shot after it lands on a small step', () => {
    for (const lead of [1, 4, 5, 8]) {
      const g = game(range());
      run(g, lead / 60, keys({ pitch: 1.2, beat: 2 }));
      const at = when(g, 2.6, keys({ fire: true, firePressed: true, pitch: 1.2, beat: 2 }), 'shot');
      expect(at[0]).toBe(lead + 1);
      expect(at.length).toBe(6);
      expect(at.slice(1).every((s) => s % STEPS === 0), `lead ${lead}: ${at}`).toBe(true);
      // The first gap bends to the nearest step: never more than half a step shorter or longer than its 3.
      expect(Math.abs(at[1] - at[0] - 3 * STEPS)).toBeLessThanOrEqual(Math.floor(STEPS / 2));
      expect(gaps(at).slice(1)).toEqual([3 * STEPS, 3 * STEPS, 3 * STEPS, 3 * STEPS]);
    }
  });

  it('locked: every round of a reload and its end land on a small step, for all three guns', () => {
    for (const id of ['revolver', 'rifle', 'shotgun']) {
      const g = game(range());
      giveWeapon(g.weapons, id);
      g.weapons.current = id;
      g.weapons.mag[id] = 0;
      g.weapons.reserve[WEAPONS[id].ammo] = 40;
      run(g, 5 / 60, keys({ pitch: 1.2, beat: 2 }));
      const all = [];
      run(g, 6, (i) => keys({ pitch: 1.2, beat: 2, reload: i === 0 }), (ev) => {
        for (const e of ev) if (e.type === 'reloadRound' || e.type === 'reloadEnd') all.push(g.step);
      });
      expect(all.length, id).toBe(id === 'shotgun' ? 1 : WEAPONS[id].mag + 1);
      expect(all.every((s) => s % STEPS === 0), `${id}: ${all}`).toBe(true);
      expect(g.weapons.mag[id]).toBe(WEAPONS[id].mag);
    }
  });

  it('the picture and the sound can tell ahead on which step a round is counted and a reload is over', () => {
    // They start a move of the hand and its sound a moment early, so that the round's seat lands on the count.
    for (const beat of [0, 1, 2]) {
      const g = game(range());
      g.weapons.mag.revolver = 0;
      run(g, 5 / 60, keys({ pitch: 1.2, beat }));
      let said = []; // what was told, step by step, since the last count
      let checked = 0;
      let worst = 0;
      run(g, 4, (i) => keys({ pitch: 1.2, beat, reload: i === 0 }), (ev) => {
        if (ev.some((e) => e.type === 'reloadRound' || e.type === 'reloadEnd')) {
          for (const s of said) worst = Math.max(worst, Math.abs(s - g.step));
          checked += said.length;
          said = [];
        }
        const r = g.weapons.reload;
        if (r && (r.phase === 'round' || r.phase === 'end')) said.push(landsOn(g.weapons, g.step, r.t, 1 / 60));
      });
      expect(g.weapons.mag.revolver).toBe(6);
      expect(checked, `beat ${beat}`).toBeGreaterThan(100);
      // Off the beat and locked it is the very step. In time the sound is laid on the music's small step nearest
      // to it, at most half a small step away.
      expect(worst, `beat ${beat}`).toBeLessThanOrEqual(beat === 1 ? Math.floor(STEPS / 2) : 0);
    }
  });
});
