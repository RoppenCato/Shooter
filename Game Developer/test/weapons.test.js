import { describe, expect, it } from 'vitest';
import { WEAPONS, falloff, AMBUSH } from '../src/data/weapons.js';
import { ENEMIES } from '../src/data/enemies.js';
import { giveWeapon } from '../src/sim/weapons.js';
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
    console.log(`six-shooter: a full reload takes ${fmt(R.start + 6 * R.round + R.end)} s by the table; ${g.weapons.mag.revolver} in, ${g.weapons.reserve.revolver} spare`);
    expect(g.weapons.mag.revolver).toBe(6);
    expect(g.weapons.reserve.revolver).toBe(WEAPONS.revolver.startReserve - 6);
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
    for (const W of Object.values(WEAPONS)) {
      for (const [type, T] of Object.entries(ENEMIES)) {
        const per = W.primary.damage * W.primary.pellets;
        const near = Math.ceil(T.health / per);
        const head = Math.ceil(T.health / (W.primary.damage * W.head * (W.primary.pellets > 1 ? 3 : 1)));
        const far = Math.ceil(T.health / (per * falloff(W, 40)));
        rows.push(`  ${W.name.padEnd(12)} on a ${type.padEnd(10)} (${String(T.health).padStart(3)} hp): ${near} to the body up close, ${head} to the head, ${far} to the body at 40 m, ${Math.ceil(T.health / (per * AMBUSH))} from ambush`);
      }
    }
    console.log(`shots to bring an outlaw down:\n${rows.join('\n')}`);
    expect(rows.length).toBe(12);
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
