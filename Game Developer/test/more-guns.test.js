// Robin, 2026-12-24 (in Virgil, AD's chat): "add more guns, like shotgun, sawn off shotgun, rifle, sniper (aim with
// right click), knife (throw with right click)". The coach gun and the repeater have their tests in
// weapons.test.js; here: the sawn-off, the scoped rifle and the bowie knife.

import { describe, expect, it } from 'vitest';
import { WEAPONS, WEAPON_ORDER, KNIFE, AMBUSH, falloff, scopeIn } from '../src/data/weapons.js';
import { ENEMIES } from '../src/data/enemies.js';
import { PICKUPS } from '../src/data/pickups.js';
import { giveWeapon } from '../src/sim/weapons.js';
import { startKeys } from '../src/game/keys.js';
import { yard, game, run, keys, walkTo, fmt } from './helpers.js';

const FAR = { id: 'far', type: 'gunman', at: [-35, -35], face: 0 }; // so the place is never cleared in a test
/** A bare yard, the player in the middle looking north, one outlaw `dist` metres in front with his back turned. */
const place = (type, dist, extra = {}) => yard({ boxes: [], spawn: { at: [0, 0], yaw: 0 }, enemies: [{ id: 'dummy', type, at: [0, -dist], face: 0 }, FAR], ...extra });
const chest = (dist) => Math.atan2(1.0 - 1.65, dist);
const of = (events, type) => events.filter((e) => e.type === type);
/**
 * Creeps north (Ctrl) until he is 1.8 m behind a man who stands at z = -dist. A man feels somebody that close
 * within about a second even with his back turned, so the cut has to come soon.
 */
const creep = (g, dist) => {
  for (let i = 0; i < 1200 && g.player.z > -dist + 1.8; i++) run(g, 1 / 60, keys({ fwd: 1, crouch: true }));
};
/** Takes a gun in the hand and waits until it is up. */
const take = (g, id) => {
  run(g, 1, (i) => keys({ weapon: i === 0 ? id : null }));
  expect(g.weapons.current).toBe(id);
};

describe('the sawn-off', () => {
  it('takes the coach gun\'s shells, fires its second barrel sooner, and Mouse 2 fires both', () => {
    const g = game(place('boss', 8));
    giveWeapon(g.weapons, 'shotgun');
    giveWeapon(g.weapons, 'sawnoff');
    const shells = WEAPONS.shotgun.startReserve + WEAPONS.sawnoff.startReserve;
    expect(g.weapons.reserve.shells).toBe(shells);
    take(g, 'sawnoff');
    const t = [];
    run(g, 0.5, keys({ fire: true, firePressed: true, pitch: chest(8) }), (ev) => {
      if (ev.some((e) => e.type === 'shot')) t.push(g.t);
    });
    expect(t.length).toBe(2);
    expect(t[1] - t[0]).toBeLessThan(WEAPONS.shotgun.primary.interval);
    expect(g.weapons.mag.sawnoff).toBe(0);
    // It clicks, opens by itself and takes two of the shared shells.
    run(g, 2.2, keys({ fire: true, firePressed: true, pitch: 1.2 }));
    run(g, 1.5, keys({ pitch: 1.2 }));
    const left = g.weapons.reserve.shells;
    expect(g.weapons.reload).toBe(null);
    const both = of(run(g, 0.1, keys({ alt: true, altPressed: true, pitch: chest(8) })), 'shot')[0];
    console.log(`sawn-off: the second barrel ${fmt(t[1] - t[0])} s after the first (coach gun ${WEAPONS.shotgun.primary.interval}); Mouse 2 sends ${both.hits.length} pellets with a kick of ${both.kick}°; a reload takes ${WEAPONS.sawnoff.reload.time} s; ${left} shells left of ${shells}, shared with the coach gun`);
    expect(both.hits.length).toBe(24);
    expect(left).toBeLessThan(shells);
    expect((shells - left) % 2).toBe(0);
  });

  it('is wide and no use past ten metres', () => {
    const count = (id, dist) => {
      let sum = 0;
      let on = 0;
      for (let seed = 1; seed <= 12; seed++) {
        const g = game(place('boss', dist), { seed });
        giveWeapon(g.weapons, id);
        take(g, id);
        g.enemies[0].state = 'combat'; // no ambush, so the sums are the gun's own
        g.enemies[0].wasUnaware = false;
        const s = of(run(g, 0.05, keys({ fire: true, firePressed: true, pitch: chest(dist) })), 'shot')[0];
        for (const h of s.hits) {
          if (h.kind !== 'enemy' && h.kind !== 'head') continue;
          on += 1;
          sum += h.damage;
        }
      }
      return [on / 12, sum / 12];
    };
    const rows = [];
    const at = {};
    for (const d of [3, 6, 12]) {
      const [sOn, sDmg] = count('sawnoff', d);
      const [cOn, cDmg] = count('shotgun', d);
      at[d] = { sDmg, cDmg };
      rows.push(`  at ${String(d).padStart(2)} m: sawn-off ${fmt(sOn, 1)} of 12 pellets on him, ${fmt(sDmg, 0)} damage; coach gun ${fmt(cOn, 1)} of 9, ${fmt(cDmg, 0)}`);
    }
    console.log(`one barrel at a man, the mean of 12 shots:\n${rows.join('\n')}`);
    expect(falloff(WEAPONS.sawnoff, 12)).toBeCloseTo(0.1, 5);
    expect(at[12].sDmg).toBeLessThan(at[12].cDmg / 4);
    expect(at[3].sDmg).toBeGreaterThan(ENEMIES.gunman.health * 0.7);
  });
});

describe('the sawn-off in a room', () => {
  // Robin, 2026-12-28: "go through the different weapons and see what you can improve there". It was the coach gun's lesser at every
  // distance; now both barrels throw back whoever is near.
  const blast = (alt, dist, types = ['boss', 'boss']) => {
    const g = game(yard({ boxes: [], spawn: { at: [0, 0], yaw: 0 }, enemies: types.map((type, i) => ({ id: `m${i}`, type, at: [(i - (types.length - 1) / 2) * 1.0, -dist], face: 0 })) }));
    for (const e of g.enemies) e.health = 1000; // he lives, whatever hits him
    giveWeapon(g.weapons, 'sawnoff');
    take(g, 'sawnoff');
    const at = g.enemies.map((e) => e.z);
    const ev = run(g, 0.6, (i) => keys({ fire: !alt && i === 0, firePressed: !alt && i === 0, alt: alt && i === 0, altPressed: alt && i === 0, pitch: chest(dist) }));
    return { down: ev.filter((e) => e.type === 'enemyDown').length, back: g.enemies.map((e, i) => at[i] - e.z), lies: g.enemies.map((e) => e.down > 0) };
  };
  it('both barrels throw every man near him off his feet, and back; one barrel does not, nor from far off', () => {
    const near = blast(true, 3);
    console.log(`sawn-off, both barrels at two men 3 m away: ${near.down} fall, thrown back ${near.back.map((d) => fmt(d, 1)).join(' and ')} m`);
    expect(near.down).toBe(2);
    expect(near.lies).toEqual([true, true]);
    for (const d of near.back) expect(d).toBeGreaterThan(1.2);
    expect(blast(false, 3).down).toBe(0);
    expect(blast(true, WEAPONS.sawnoff.alt.near + 1.5).down).toBe(0);
  });
  it('is the better of the two shotguns up close, and the coach gun from six metres on', () => {
    const one = (id, dist) => {
      let sum = 0;
      for (let seed = 1; seed <= 12; seed++) {
        const g = game(place('boss', dist), { seed });
        giveWeapon(g.weapons, id);
        take(g, id);
        g.enemies[0].state = 'combat';
        g.enemies[0].wasUnaware = false;
        for (const h of of(run(g, 0.05, keys({ fire: true, firePressed: true, pitch: chest(dist) })), 'shot')[0].hits) sum += h.damage ?? 0;
      }
      return sum / 12;
    };
    const rows = [1.5, 2.5, 6, 9].map((d) => [d, one('sawnoff', d), one('shotgun', d)]);
    console.log(rows.map(([d, s, c]) => `  ${d} m: sawn-off ${fmt(s, 0)}, coach gun ${fmt(c, 0)}`).join('\n'));
    expect(rows[0][1]).toBeGreaterThan(rows[0][2]);
    expect(rows[1][1]).toBeGreaterThan(rows[1][2] * 1.15);
    expect(rows[2][1]).toBeLessThan(rows[2][2]);
    expect(rows[3][1]).toBeLessThan(rows[3][2]);
  });
});

describe('the scoped rifle', () => {
  it('holds one round and reloads by itself after every shot', () => {
    const g = game(place('boss', 35));
    giveWeapon(g.weapons, 'longrifle');
    take(g, 'longrifle');
    const spare = g.weapons.reserve.big;
    expect(g.weapons.mag.longrifle).toBe(1);
    const t0 = g.t;
    const ev = run(g, 0.05, keys({ fire: true, firePressed: true, pitch: 1.2 }));
    expect(of(ev, 'shot').length).toBe(1);
    let began = 0;
    let ready = 0;
    run(g, 3, keys({ pitch: 1.2 }), (e) => {
      if (!began && e.some((x) => x.type === 'reloadStart')) began = g.t - t0;
      if (!ready && g.weapons.mag.longrifle === 1 && !g.weapons.reload && g.weapons.cool === 0) ready = g.t - t0;
    });
    console.log(`scoped rifle: its reload begins ${fmt(began)} s after the shot by itself; the next shot is ready after ${fmt(ready)} s; ${g.weapons.reserve.big} spare of ${spare}`);
    expect(began).toBeGreaterThan(0.4);
    expect(began).toBeLessThan(0.55);
    expect(ready).toBeGreaterThan(1.9);
    expect(ready).toBeLessThan(2.3);
    expect(g.weapons.reserve.big).toBe(spare - 1);
  });

  it('Mouse 2 held looks through the glass: slow on the feet, and the ball goes where the wires cross', () => {
    const W = WEAPONS.longrifle;
    // From the hip, twelve shots at a man 38 m off; then twelve through the glass.
    let hip = 0;
    let glass = 0;
    for (let seed = 1; seed <= 12; seed++) {
      const a = game(place('boss', 38), { seed });
      giveWeapon(a.weapons, 'longrifle');
      take(a, 'longrifle');
      const s = of(run(a, 0.05, keys({ fire: true, firePressed: true, pitch: chest(38) })), 'shot')[0];
      if (s.hits[0].kind === 'enemy') hip += 1;
      const b = game(place('boss', 38), { seed });
      giveWeapon(b.weapons, 'longrifle');
      take(b, 'longrifle');
      run(b, 0.5, keys({ alt: true, pitch: chest(38) }));
      expect(b.weapons.aim).toBe(1);
      const z = of(run(b, 0.05, keys({ alt: true, fire: true, firePressed: true, pitch: chest(38) })), 'shot')[0];
      if (z.hits[0].kind === 'enemy') glass += 1;
    }
    // Walking with the eye at the glass.
    const g = game(place('boss', 38));
    giveWeapon(g.weapons, 'longrifle');
    take(g, 'longrifle');
    run(g, 0.6, keys({ alt: true, fwd: 1, yaw: Math.PI / 2 }));
    const x0 = g.player.x;
    run(g, 1, keys({ alt: true, fwd: 1, yaw: Math.PI / 2 }));
    const speed = x0 - g.player.x;
    console.log(`scoped rifle at a man 38 m off: ${hip} of 12 from the hip, ${glass} of 12 through the glass (${fmt(1 / W.alt.zoom, 1)} times bigger, up in ${W.alt.time} s); walking at ${fmt(speed)} m/s with the eye at it`);
    expect(glass).toBe(12);
    expect(hip).toBeLessThan(6);
    expect(speed).toBeLessThan(2);
    expect(scopeIn(W, 0.5)).toBe(0);
    expect(scopeIn(W, 1)).toBe(1);
    expect(scopeIn(WEAPONS.rifle, 1)).toBe(0); // the repeater has plain sights
  });

  it('one ball brings down any outlaw but the wanted man, who takes three (two to the head)', () => {
    const W = WEAPONS.longrifle;
    const rows = Object.entries(ENEMIES).map(([type, T]) => `  ${type.padEnd(10)} (${String(T.health).padStart(3)} hp): ${Math.ceil(T.health / W.primary.damage)} to the body, ${Math.ceil(T.health / (W.primary.damage * W.head))} to the head`);
    console.log(`scoped rifle, ${W.primary.damage} a ball:\n${rows.join('\n')}`);
    for (const [type, T] of Object.entries(ENEMIES)) expect(Math.ceil(T.health / W.primary.damage), type).toBe(type === 'boss' ? 3 : 1);
    expect(2 * W.primary.damage * W.head).toBeGreaterThan(ENEMIES.boss.health); // 310 since 2026-12-28 (Robin: "30% more hp")
  });
});

describe('the bowie knife', () => {
  it('he starts with three; a cut lands a moment after the press and ends a man who has not noticed', () => {
    const g = game(place('shotgunner', 6));
    expect(g.weapons.mag.knife).toBe(WEAPONS.knife.mag);
    take(g, 'knife');
    creep(g, 6);
    expect(g.enemies[0].state).toBe('idle');
    const first = run(g, 0.05, keys({ crouch: true, fire: true, firePressed: true }));
    expect(of(first, 'swing').length).toBe(1);
    expect(of(first, 'slash').length).toBe(0);
    const then = run(g, 0.2, keys({ crouch: true }));
    const cut = of(then, 'slash')[0];
    console.log(`knife: the cut lands ${WEAPONS.knife.primary.at} s after the press; on a ${ENEMIES.shotgunner.health} hp man who had not noticed it did ${fmt(cut.hit.damage, 0)}`);
    expect(cut.hit.kind).toBe('enemy');
    expect(cut.hit.killed).toBe(true);
    expect(of(then, 'enemyDied')[0].unseen).toBe(true); // he never saw it: he goes down without a cry
    expect(of([...first, ...then], 'shot').length).toBe(0);
    expect(g.noise ?? null).toBe(null); // nobody heard it
    expect(g.weapons.mag.knife).toBe(3); // a cut costs nothing
  });

  it('the wanted man lives through it; a man in a fight takes two cuts; out of reach it cuts the air', () => {
    const g = game(place('boss', 6));
    take(g, 'knife');
    creep(g, 6);
    const a = of(run(g, 0.3, (i) => keys({ crouch: true, fire: i === 0, firePressed: i === 0 })), 'slash')[0];
    expect(a.hit.killed).toBe(false);
    expect(a.hit.damage).toBe(WEAPONS.knife.primary.damage * WEAPONS.knife.primary.ambush);
    expect(g.enemies[0].state).toBe('combat');
    const h = game(place('gunman', 6));
    take(h, 'knife');
    creep(h, 6);
    h.enemies[0].state = 'combat';
    // A man in a fight does not stand still: the test keeps him in reach, to count the cuts and nothing else.
    const cuts = of(run(h, 1.2, keys({ fire: true }), () => {
      h.enemies[0].x = 0;
      h.enemies[0].z = -6;
    }), 'slash');
    console.log(`knife on a gunman in a fight: ${cuts.findIndex((c) => c.hit.killed) + 1} cuts, one every ${WEAPONS.knife.primary.interval} s (${cuts.map((c) => (c.back ? 'backhand' : 'forehand')).join(', ')})`);
    expect(cuts[0].hit.killed).toBe(false);
    expect(cuts[1].hit.killed).toBe(true);
    expect(cuts[0].back).toBe(false);
    expect(cuts[1].back).toBe(true);
    const far = game(place('gunman', 3.2));
    take(far, 'knife');
    const miss = of(run(far, 0.3, (i) => keys({ crouch: true, fire: i === 0, firePressed: i === 0 })), 'slash')[0];
    expect(miss.hit.kind).toBe('none');
    expect(far.enemies[0].alive).toBe(true);
  });

  it('Mouse 2 throws it: it leaves the hand, flies, stays in the man, lies by him when he is down, and is taken back', () => {
    const g = game(place('gunman', 8));
    take(g, 'knife');
    const all = run(g, 1, (i) => keys({ alt: i < 3, altPressed: i === 0, pitch: chest(8) }));
    const thrown = of(all, 'knifeThrown');
    const hit = of(all, 'knifeHit')[0];
    expect(of(all, 'swing')[0].throw).toBe(true);
    expect(thrown.length).toBe(1);
    expect(hit.kind).toBe('enemy');
    expect(hit.damage).toBeCloseTo(WEAPONS.knife.alt.damage * AMBUSH, 5);
    expect(hit.killed).toBe(true);
    expect(g.weapons.mag.knife).toBe(2);
    expect(of(all, 'knifeFell').length).toBe(1);
    expect(g.knives[0].state).toBe('lie');
    const k = g.knives[0];
    expect(Math.hypot(k.x - g.enemies[0].x, k.z - g.enemies[0].z)).toBeLessThan(1);
    const before = g.weapons.mag.knife;
    let took = 0;
    for (let i = 0; i < 600 && !took; i++) {
      const p = g.player;
      const ev = run(g, 1 / 60, keys({ fwd: 1, yaw: Math.atan2(-(k.x - p.x), -(k.z - p.z)) }));
      if (ev.some((e) => e.type === 'pickup' && e.kind === 'knife')) took = g.t;
    }
    console.log(`knife thrown at a man 8 m off: in him after ${fmt((hit.point[2] - thrown[0].origin[2]) / -KNIFE.speed)} s, ${fmt(hit.damage, 0)} damage; taken back by walking over it`);
    expect(took).toBeGreaterThan(0);
    expect(g.weapons.mag.knife).toBe(before + 1);
    expect(g.knives.length).toBe(0);
  });

  it('in a man who lives it goes where he goes', () => {
    const g = game(place('boss', 8));
    take(g, 'knife');
    run(g, 0.7, (i) => keys({ altPressed: i === 0, alt: i === 0, pitch: chest(8) }));
    const k = g.knives[0];
    const e = g.enemies[0];
    expect(k.state).toBe('in');
    g.player.health = 1e9;
    run(g, 2, keys({ pitch: chest(8) }));
    expect(e.alive).toBe(true);
    expect(Math.hypot(k.x - e.x, k.z - e.z)).toBeLessThan(0.45);
    expect(k.y).toBeGreaterThan(e.y + 0.3);
  });

  it('sticks in wood and in the dirt, rings off stone and falls; each can be taken back', () => {
    const wall = (mat) => place('gunman', 30, { boxes: [{ at: [0, -6], size: [4, 3, 0.4], mat }] });
    const wood = game(wall('planks'));
    take(wood, 'knife');
    const a = run(wood, 0.8, (i) => keys({ altPressed: i === 0, alt: i === 0 }));
    const inWood = of(a, 'knifeHit')[0];
    expect(inWood.kind).toBe('world');
    expect(inWood.stuck).toBe(true);
    expect(wood.knives[0].state).toBe('stuck');
    expect(wood.knives[0].y).toBeGreaterThan(1.2);
    expect(of(a, 'knifeFell').length).toBe(0);
    walkTo(wood, 0, -4.9);
    expect(wood.weapons.mag.knife).toBe(3);

    const stone = game(wall('stone'));
    take(stone, 'knife');
    const b = run(stone, 0.8, (i) => keys({ altPressed: i === 0, alt: i === 0 }));
    expect(of(b, 'knifeHit')[0].stuck).toBe(false);
    expect(of(b, 'knifeFell').length).toBe(1);
    expect(stone.knives[0].state).toBe('lie');
    expect(stone.knives[0].y).toBeLessThan(0.1);
    expect(stone.noise.r).toBe(KNIFE.noiseHard);
    walkTo(stone, 0, -4.9);
    expect(stone.weapons.mag.knife).toBe(3);

    const open = game(place('gunman', 35, { enemies: [{ id: 'dummy', type: 'gunman', at: [30, -35], face: 0 }, FAR] }));
    take(open, 'knife');
    const c = run(open, 2, (i) => keys({ altPressed: i === 0, alt: i === 0 }));
    const dirt = of(c, 'knifeHit')[0];
    console.log(`knife thrown level over open ground: it comes down ${fmt(-dirt.point[2], 1)} m off, in the ${dirt.mat}, ${dirt.stuck ? 'and sticks' : 'and lies'}; in wood 6 m off it sticks ${fmt(inWood.point[1], 2)} m up (the eye is at 1.65)`);
    expect(dirt.stuck).toBe(true);
    expect(-dirt.point[2]).toBeGreaterThan(14);
    expect(-dirt.point[2]).toBeLessThan(26);
  });

  it('the last one thrown, the gun he held before comes back, and 6 and the wheel pass the knife by', () => {
    const g = game(place('gunman', 35, { enemies: [{ id: 'dummy', type: 'gunman', at: [30, -35], face: 0 }, FAR] }));
    take(g, 'knife');
    const ev = run(g, 4, (i) => keys({ alt: i % 30 === 0, altPressed: i % 30 === 0 }));
    expect(of(ev, 'knifeThrown').length).toBe(3);
    expect(g.weapons.mag.knife).toBe(0);
    expect(g.weapons.current).toBe('revolver');
    run(g, 0.6, (i) => keys({ weapon: i === 0 ? 'knife' : null }));
    expect(g.weapons.current).toBe('revolver');
    run(g, 0.6, (i) => keys({ cycle: i === 0 ? 1 : 0 }));
    expect(g.weapons.current).toBe('revolver'); // the only thing left to hold
    // A spare knife lying about is one more in the belt; with three he leaves it lying.
    expect(PICKUPS.knife.weapon).toBe('knife');
    const h = game(place('gunman', 35, { enemies: [FAR], pickups: [{ kind: 'knife', at: [0, -3] }] }));
    walkTo(h, 0, -3);
    expect(h.pickups[0].taken).toBe(false);
    take(h, 'knife');
    // One thrown away: now there is room in the belt, and the one at his feet is taken at once.
    const took = run(h, 1, (i) => keys({ alt: i === 0, altPressed: i === 0, yaw: Math.PI }));
    expect(of(took, 'knifeThrown').length).toBe(1);
    expect(h.pickups[0].taken).toBe(true);
    expect(h.weapons.mag.knife).toBe(3);
  });

  it('is quiet: a friend who cannot see the man fall stays as he was, one who can comes to look', () => {
    const friend = { id: 'friend', type: 'gunman', at: [5, -6], face: 270 }; // five metres east of him, looking away
    const open = game(place('gunman', 6, { enemies: [{ id: 'dummy', type: 'gunman', at: [0, -6], face: 0 }, friend, FAR] }));
    take(open, 'knife');
    creep(open, 6);
    run(open, 0.3, (i) => keys({ crouch: true, fire: i === 0, firePressed: i === 0 }));
    expect(open.enemies[0].alive).toBe(false);
    expect(open.enemies[1].state).not.toBe('idle');
    const walled = game(place('gunman', 6, { boxes: [{ at: [2.5, -6], size: [0.4, 3, 6], mat: 'adobe' }], enemies: [{ id: 'dummy', type: 'gunman', at: [0, -6], face: 0 }, friend, FAR] }));
    take(walled, 'knife');
    creep(walled, 6);
    run(walled, 0.3, (i) => keys({ crouch: true, fire: i === 0, firePressed: i === 0 }));
    expect(walled.enemies[0].alive).toBe(false);
    expect(walled.enemies[1].state).toBe('idle');
  });

});

// Robin, 2026-12-27: "Each weapon should be assigned to a key 1-9." and "Q should make you switch between last
// selected. So that you could go between gun and knife easily for example".
describe('the numbers and Q', () => {
  const quiet = () => game(place('gunman', 35, { enemies: [FAR] }));
  /** One press of a key, and `t` seconds to let the hand change. */
  const tap = (g, id, t = 1) => {
    run(g, t, (i) => keys({ weapon: i === 0 ? id : null }));
    return g.weapons.current;
  };

  it('the knife is on 1 and the six-shooter on 2; what he takes along and what he finds comes after, each on its own number', () => {
    expect(Object.keys(WEAPONS).sort()).toEqual([...WEAPON_ORDER].sort());
    for (let n = 1; n <= 9; n++) expect(startKeys()[`slot${n}`][0]).toBe(`Digit${n}`);
    const g = quiet();
    expect(g.weapons.slots).toEqual(['knife', 'revolver']);
    expect(g.weapons.current).toBe('revolver');
    expect([tap(g, 1), tap(g, 2), tap(g, 3)]).toEqual(['knife', 'revolver', 'revolver']); // nothing hangs on 3 yet
    giveWeapon(g.weapons, 'shotgun');
    expect(tap(g, 3)).toBe('shotgun');
    const h = game(place('gunman', 35, { enemies: [FAR] }), { carry: ['knife', 'heavy', 'lasso', 'rifle'] });
    expect(h.weapons.current).toBe('heavy');
    expect([tap(h, 4), tap(h, 3), tap(h, 2), tap(h, 1)]).toEqual(['rifle', 'lasso', 'heavy', 'knife']);
    // With all of them in the belt every one can be taken by its name (the wheel goes through all).
    for (const id of WEAPON_ORDER) if (!g.weapons.owned[id]) giveWeapon(g.weapons, id);
    for (const id of [...WEAPON_ORDER].reverse()) expect(tap(g, id)).toBe(id);
  });

  it('Q goes to the knife at the start of a level, and back, and between any two after that', () => {
    const g = quiet();
    expect([tap(g, 'last'), tap(g, 'last'), tap(g, 'last')]).toEqual(['knife', 'revolver', 'knife']);
    giveWeapon(g.weapons, 'shotgun');
    tap(g, 'shotgun');
    expect([tap(g, 'last'), tap(g, 'last')]).toEqual(['knife', 'shotgun']);
  });

  it('a second press before the hand has changed takes the first one back', () => {
    const g = quiet();
    const ev = [...run(g, 0.05, (i) => keys({ weapon: i === 0 ? 'last' : null })), ...run(g, 0.05, (i) => keys({ weapon: i === 0 ? 'last' : null }))];
    expect(of(ev, 'weapon').map((e) => e.weapon)).toEqual(['revolver']);
    run(g, 1, keys());
    expect(g.weapons.current).toBe('revolver');
    expect(tap(g, 'last')).toBe('knife');
    // The number of the gun he is leaving does the same.
    run(g, 0.05, (i) => keys({ weapon: i === 0 ? 'revolver' : null }));
    expect(tap(g, 'knife')).toBe('knife');
    expect(tap(g, 'last')).toBe('revolver');
  });

  it('with the knives thrown Q goes to the gun before that, and to the knife again when he has one', () => {
    const g = quiet();
    giveWeapon(g.weapons, 'shotgun');
    tap(g, 'shotgun');
    tap(g, 'knife');
    run(g, 4, (i) => keys({ alt: i % 30 === 0, altPressed: i % 30 === 0, pitch: 0.4 }));
    expect(g.weapons.mag.knife).toBe(0);
    expect(g.weapons.current).toBe('shotgun');
    expect(tap(g, 'last')).toBe('revolver');
    expect(tap(g, 'last')).toBe('shotgun');
    giveWeapon(g.weapons, 'knife');
    tap(g, 'knife');
    expect(tap(g, 'last')).toBe('shotgun');
  });
});
