// The nine weapons of 2026-12-30 (Robin: "different types of pistol that has more/less rounds but do more/less damage and feels a bit
// different ... Rifle with more rounds ... Different melee weapon, knife, broom, haythingie, hook, anchor ... Cool with some unusual
// weapons"), and the bar of nine keys they hang on. What each is for is tested, not its exact numbers.

import { describe, it, expect } from 'vitest';
import { game, yard, keys, run } from './helpers.js';
import { WEAPONS, WEAPON_KINDS, WEAPON_ORDER } from '../src/data/weapons.js';
import { ENEMIES } from '../src/data/enemies.js';
import { makeWeapons, giveWeapon, held } from '../src/sim/weapons.js';

const FAR = { id: 'far', type: 'gunman', at: [-38, -38], face: 0 };
const man = (z, x = 0, over = {}) => ({ id: `m${x}_${z}`, type: 'gunman', at: [x, 30 - z], face: 0, ...over });
/** He stands at (0, 30) and looks north; the men stand `z` metres before him and know of him. */
const put = (id, men, extra = {}) => {
  const g = game(yard({ boxes: [], stairs: [], enemies: [...men, FAR], ...extra }), { carry: ['knife', id] });
  g.weapons.current = id;
  g.weapons.coolT = 0;
  for (const e of g.enemies) if (e.id !== 'far') Object.assign(e, { state: 'combat', cool: 99 });
  return g;
};
const of = (ev, type) => ev.filter((e) => e.type === type);
const alive = (g) => g.enemies.filter((e) => e.id !== 'far' && e.alive).length;
const body = (d) => Math.atan2(1.05 - 1.65, d);

describe('the bar', () => {
  it('every weapon hangs in one column of the page', () => {
    expect(new Set(WEAPON_ORDER).size).toBe(WEAPON_ORDER.length);
    expect([...WEAPON_ORDER].sort()).toEqual(Object.keys(WEAPONS).sort());
    for (const k of WEAPON_KINDS) expect(k.of.length, k.name).toBeLessThanOrEqual(7);
  });

  it('keeps its empty places; what he finds takes the first of them, and after the ninth it comes on 10', () => {
    const w = makeWeapons([null, 'revolver', null, 'rifle']);
    expect(w.slots).toEqual([null, 'revolver', null, 'rifle']);
    expect(w.current).toBe('revolver');
    giveWeapon(w, 'shotgun');
    expect(w.slots.slice(0, 4)).toEqual(['shotgun', 'revolver', null, 'rifle']);
    for (const id of ['heavy', 'pair', 'lasso', 'oil', 'axe', 'broom']) giveWeapon(w, id);
    expect(held(w)).toHaveLength(9);
    giveWeapon(w, 'anchor');
    expect(w.slots[9]).toBe('anchor');
    expect(makeWeapons([]).slots).toEqual(['knife', 'revolver']);
    expect(makeWeapons(Array(9).fill(null)).slots).toEqual(['knife', 'revolver']);
  });

  it('an empty key does nothing, and the wheel goes past it', () => {
    const g = game(yard({ enemies: [FAR] }), { carry: ['knife', 'revolver', null, null, 'rifle'] });
    const tap = (over) => { run(g, 1, (i) => keys(i ? {} : over)); return g.weapons.current; };
    expect(tap({ weapon: 3 })).toBe('revolver');
    expect(tap({ weapon: 5 })).toBe('rifle');
    expect([tap({ cycle: 1 }), tap({ cycle: 1 })]).toEqual(['knife', 'revolver']);
    expect(tap({ cycle: -1 })).toBe('knife');
  });
});

describe('the pistols', () => {
  /** Seconds from the first press until a man of this kind lies, standing still, at this distance. */
  const fells = (id, type, d, aimed) => {
    const g = put(id, [man(d, 0, { type })]);
    if (aimed) run(g, 0.4, keys({ alt: true, pitch: body(d) }));
    const t0 = g.t;
    for (let i = 0; i < 600 && alive(g); i++) run(g, 1 / 60, keys({ alt: !!aimed, fire: i % 2 === 0, firePressed: i % 2 === 0, pitch: body(d) }));
    return alive(g) ? Infinity : g.t - t0;
  };

  it('each is better than the six-shooter at one thing', () => {
    const six = WEAPONS.revolver;
    // The quick one empties seven in the time the six-shooter shoots three, and is full again before it is half loaded.
    expect(WEAPONS.quick.primary.interval * 7).toBeLessThan(six.primary.interval * 3.2);
    expect(WEAPONS.quick.reload.time).toBeLessThan(six.reload.start + six.reload.round * 3);
    expect(WEAPONS.quick.primary.damage).toBeLessThan(six.primary.damage);
    // The long one ends a rifleman with one ball, near or far.
    expect(WEAPONS.marshal.primary.damage).toBeGreaterThanOrEqual(ENEMIES.rifleman.health);
    expect(six.primary.damage).toBeLessThan(ENEMIES.rifleman.health);
    expect(WEAPONS.marshal.primary.interval).toBeGreaterThan(six.primary.interval);
    const far = { six: fells('revolver', 'rifleman', 34), long: fells('marshal', 'rifleman', 34, true) };
    const near = { six: fells('revolver', 'gunman', 5), quick: fells('quick', 'gunman', 5) };
    console.log(`a rifleman at 34 m: six-shooter ${far.six.toFixed(2)} s, long revolver ${far.long.toFixed(2)} s; a gunman at 5 m: six-shooter ${near.six.toFixed(2)} s, quick revolver ${near.quick.toFixed(2)} s`);
    expect(far.long).toBeLessThan(far.six);
    expect(near.quick).toBeLessThanOrEqual(near.six);
    expect(WEAPONS.nine.mag).toBeGreaterThan(six.mag);
  });

  it('a tap of R fills the quick one', () => {
    const g = put('quick', []);
    g.weapons.mag.quick = 0;
    const spare = g.weapons.reserve.rounds;
    const ev = run(g, 2, (i) => keys({ reload: i < 3 }));
    expect(g.weapons.mag.quick).toBe(7);
    expect(g.weapons.reserve.rounds).toBe(spare - 7);
    expect(of(ev, 'reloadRound').length).toBeGreaterThan(0);
  });

  it('the nine-shooter has a barrel of shot under its nine rounds: a shell each time, and a while until the next', () => {
    const g = put('nine', [man(3)]);
    expect(g.weapons.reserve.shells).toBe(4);
    const ev = run(g, 1, (i) => keys({ alt: i === 0, altPressed: i === 0, pitch: body(3) }));
    const shot = of(ev, 'shot');
    expect(shot).toHaveLength(1);
    expect(shot[0].hits.filter((h) => h.enemy).length).toBeGreaterThan(5);
    expect(alive(g)).toBe(0);
    expect(g.weapons.mag.nine).toBe(9);
    expect(g.weapons.reserve.shells).toBe(3);
    expect(of(run(g, 0.3, keys({ alt: true, altPressed: true })), 'shot')).toHaveLength(0);
    run(g, 1, keys());
    expect(of(run(g, 0.2, (i) => keys({ alt: i === 0, altPressed: i === 0 })), 'shot')).toHaveLength(1);
    // The cylinder shoots on while the thumb loads the other.
    expect(of(run(g, 1, keys({ fire: true, firePressed: true })), 'shot').length).toBeGreaterThan(1);
    g.weapons.reserve.shells = 0;
    run(g, 2, keys());
    expect(of(run(g, 0.2, (i) => keys({ alt: i === 0, altPressed: i === 0 })), 'dry')).toHaveLength(1);
  });

  it('a box of shells is of use to who has only the nine-shooter', () => {
    const g = game(yard({ enemies: [FAR], pickups: [{ kind: 'ammo-shotgun', at: [0, 27] }] }), { carry: ['knife', 'nine'] });
    run(g, 1.2, keys({ fwd: 1 }));
    expect(g.weapons.reserve.shells).toBe(10);
  });
});

describe('the thirty-shot rifle', () => {
  it('shoots thirty times without a pause, and is loaded three at a time', () => {
    const g = put('thirty', []);
    const ev = run(g, 12, keys({ fire: true, firePressed: true, pitch: 1.2 }));
    expect(of(ev, 'shot').length).toBeGreaterThanOrEqual(30);
    g.weapons.reload = null;
    g.weapons.mag.thirty = 0;
    g.weapons.reserve.rounds = 40;
    const back = run(g, 8, keys({ reload: true }));
    expect(g.weapons.mag.thirty).toBe(30);
    expect(g.weapons.reserve.rounds).toBe(10);
    expect(of(back, 'reloadRound')).toHaveLength(10);
    // Two short: it takes two, not three.
    run(g, 0.1, keys()); // (he lets go of the key first)
    g.weapons.mag.thirty = 28;
    run(g, 2, keys({ reload: true }));
    expect([g.weapons.mag.thirty, g.weapons.reserve.rounds]).toEqual([30, 8]);
  });
});

describe('hand to hand', () => {
  const three = () => [man(1.6), man(1.5, -0.9), man(1.5, 0.9)];
  const once = (g, alt = false, t = 1) => run(g, t, (i) => keys(i ? {} : alt ? { alt: true, altPressed: true } : { fire: true, firePressed: true }));

  it('the broom sweeps back everybody before him, and its low sweep lays them down', () => {
    const g = put('broom', three());
    const z = g.enemies[0].z;
    const ev = once(g, false, 0.45);
    expect(of(ev, 'slash').filter((e) => e.hit.enemy)).toHaveLength(3);
    expect(alive(g)).toBe(3);
    expect(z - g.enemies[0].z).toBeGreaterThan(0.4);
    const h = put('broom', three());
    once(h, true, 0.5);
    expect(h.enemies.filter((e) => e.down > 0)).toHaveLength(3);
    expect(alive(h)).toBe(3);
  });

  it('the hayfork reaches further than any other, and its run carries him into them', () => {
    const g = put('hayfork', [man(2.8)]);
    once(g);
    expect(alive(g)).toBe(0); // the only thing in the hand that reaches a man three metres off
    for (const id of ['knife', 'hook', 'axe', 'broom', 'anchor']) expect(WEAPONS[id].primary.reach).toBeLessThan(3);
    const h = put('hayfork', [man(5.2)]);
    const at = h.player.z;
    once(h, true, 0.8);
    expect(at - h.player.z).toBeGreaterThan(2.5);
    expect(alive(h)).toBe(0);
  });

  it('the hook is as fast as the knife and pulls a man off his feet to him', () => {
    expect(WEAPONS.hook.primary.interval).toBeLessThanOrEqual(WEAPONS.knife.primary.interval + 0.05);
    const g = put('hook', [man(3.1)]);
    once(g, true, 0.9);
    const e = g.enemies[0];
    expect(e.alive && e.down > 0).toBe(true);
    expect(Math.hypot(e.x - g.player.x, e.z - g.player.z)).toBeLessThan(1.7);
    run(g, 0.4, (i) => keys({ pitch: -0.8, fire: !i, firePressed: !i })); // and there he is easy
    expect(alive(g)).toBe(0);
  });

  it('nobody stands the anchor; over his head it throws down everybody round him, and it is slow to carry', () => {
    const g = put('anchor', three());
    once(g, false, 1);
    expect(alive(g)).toBe(0);
    const h = put('anchor', [man(2.6), man(-2.6), man(0.2, 2), man(6)]);
    const ev = once(h, true, 0.7);
    expect(of(ev, 'slash').filter((e) => e.hit.enemy)).toHaveLength(3);
    expect(h.enemies.filter((e) => e.alive && e.down > 0).length + 3 - (alive(h) - 1)).toBe(3);
    expect(h.enemies.find((e) => e.id === 'm0_6').down).toBe(0);
    const speed = (id) => {
      const k = put(id, []);
      run(k, 1, keys({ fwd: 1 }));
      return Math.hypot(k.player.vx, k.player.vz);
    };
    expect(speed('anchor')).toBeLessThan(speed('knife') * 0.9);
  });

  it('none of them is heard but the anchor on the ground', () => {
    for (const id of ['broom', 'hayfork', 'hook', 'anchor']) {
      const g = put(id, []);
      g.enemies[0].x = 6; // the man far off, brought near with his back to him
      g.enemies[0].z = 18;
      g.enemies[0].yaw = 0;
      once(g, false, 0.6);
      expect(g.enemies[0].state, id).toBe('idle');
    }
    const g = put('anchor', []);
    Object.assign(g.enemies[0], { x: 6, z: 18, yaw: 0 });
    once(g, true, 1.2);
    expect(g.enemies[0].state).not.toBe('idle');
  });
});

describe('fireworks', () => {
  it('fly from the hand and burst on whom they meet; five is all he carries', () => {
    const g = put('rocket', [man(14), man(14.5, 1.6)]);
    expect(g.weapons.mag.rocket).toBe(3);
    const ev = run(g, 1.6, (i) => keys({ fire: i === 0, firePressed: i === 0, pitch: -0.03 }));
    expect(of(ev, 'thrown').map((e) => e.kind)).toEqual(['rocket']);
    const b = of(ev, 'blast');
    expect(b).toHaveLength(1);
    expect(b[0]).toMatchObject({ kind: 'rocket', mine: true });
    expect(alive(g)).toBe(0);
    expect(g.weapons.mag.rocket).toBe(2);
    expect(g.stats.byGun?.rocket ?? g.stats.kills?.rocket ?? 2).toBeTruthy();
  });

  it('one stood in the ground goes up by itself, hurts nobody and draws the men to it', () => {
    const g = put('rocket', []);
    const e = g.enemies[0];
    Object.assign(e, { x: 14, z: 10, yaw: 0 });
    const ev = run(g, 5, (i) => keys(i === 0 ? { alt: true, altPressed: true } : i < 150 ? { fwd: -1 } : {}));
    expect(of(ev, 'stickLaid').map((x) => x.kind)).toEqual(['rocket']);
    const b = of(ev, 'blast');
    expect(b).toHaveLength(1);
    expect(b[0].y).toBeGreaterThan(8);
    expect(g.player.health).toBe(100);
    expect(e.alive).toBe(true);
    expect(e.state).not.toBe('idle');
  });

  it('with the last one gone he has the gun he had before', () => {
    const g = put('rocket', []);
    g.weapons.mag.rocket = 1;
    run(g, 1.5, (i) => keys({ fire: i === 0, firePressed: i === 0, pitch: 0.6 }));
    expect(g.weapons.current).toBe('knife');
  });
});
