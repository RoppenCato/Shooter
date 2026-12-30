// Robin, 2026-12-27: "Do dynamite, lasso, six-shooters and a small pistol (like a lady would use). I also want a heavy
// revolver." and "there needs to be different ammo, but also some sharing ammo so its not bothersome to use weapons."

import { describe, expect, it } from 'vitest';
import { AMMO, CARRY, DOWN_HURT, WEAPONS } from '../src/data/weapons.js';
import { FLYING } from '../src/data/bosses.js';
import { LEVELS, weaponsIn, weaponsBefore } from '../src/data/levels/index.js';
import { ofUse } from '../src/sim/weapons.js';
import { ropeSees } from '../src/sim/hands.js';
import { lookDir } from '../src/sim/player.js';
import { yard, game, run, keys, walkTo, fmt } from './helpers.js';

const FAR = { id: 'far', type: 'gunman', at: [-35, -35], face: 0 };
const man = (dist, extra = {}) => ({ id: 'dummy', type: 'gunman', at: [0, -dist], face: 0, ...extra });
const place = (enemies, extra = {}) => yard({ boxes: [], stairs: [], spawn: { at: [0, 0], yaw: 0 }, enemies: [...enemies, FAR], ...extra });
const at = (dist, h = 1.0) => Math.atan2(h - 1.65, dist);
const of = (events, type) => events.filter((e) => e.type === type);
const arm = (level, id, opts) => {
  const g = game(level, { carry: ['knife', id, 'revolver'], ...opts });
  run(g, 0.6, keys());
  expect(g.weapons.current).toBe(id);
  return g;
};

describe('the ammunition', () => {
  it('is of five kinds, and two or more guns share a kind; the irons are the harpoon gun’s alone', () => {
    const by = {};
    for (const W of Object.values(WEAPONS)) if (W.ammo && AMMO[W.ammo].max) (by[W.ammo] ??= []).push(W.id);
    console.log(`what takes what: ${Object.entries(by).map(([k, v]) => `${AMMO[k].name}: ${v.join(', ')}`).join(' · ')}`);
    expect(Object.keys(by).sort()).toEqual(['big', 'harpoons', 'rounds', 'shells']);
    for (const [kind, guns] of Object.entries(by)) if (kind !== 'harpoons') expect(guns.length, kind).toBeGreaterThan(1);
  });

  it('a box none of his guns take is worth rounds for the gun he has', () => {
    const g = game(place([], { pickups: [{ kind: 'ammo-longrifle', at: [0, -4] }, { kind: 'ammo-shotgun', at: [0, -8] }] }), { carry: ['knife', 'revolver', 'shotgun'] });
    const { rounds, shells, big } = g.weapons.reserve;
    walkTo(g, 0, -5);
    expect(g.weapons.reserve).toMatchObject({ rounds: rounds + 5, shells, big });
    walkTo(g, 0, -9);
    expect(g.weapons.reserve).toMatchObject({ rounds: rounds + 5, shells: shells + 6, big });
    expect(ofUse(game(place([]), { carry: ['knife', 'sawnoff'] }).weapons, 'rounds', 12)[0]).toBe('shells');
  });

  it('one to three weapons lie on every map, each in one place only, and all of them can be found', () => {
    const all = LEVELS.map(weaponsIn);
    console.log(LEVELS.map((l, i) => `${l.name}: ${all[i].map((id) => WEAPONS[id].name).join(', ')}`).join('\n'));
    for (const [i, list] of all.entries()) expect(list.length >= 1 && list.length <= 3, LEVELS[i].id).toBe(true);
    expect(all.flat().sort()).toEqual(Object.keys(WEAPONS).filter((id) => id !== 'knife' && id !== 'revolver').sort());
    expect(weaponsBefore(LEVELS[0].id)).toEqual([]);
    expect(CARRY).toBe(9);
  });
});

describe('the heavy revolver', () => {
  it('ends a gunman with one ball, and the ball goes on into the man behind him', () => {
    const g = arm(place([man(8), man(11, { id: 'behind' })]), 'heavy');
    const shot = of(run(g, 0.05, keys({ fire: true, firePressed: true, pitch: at(8) })), 'shot')[0];
    expect(shot.hits.filter((h) => h.enemy).map((h) => h.enemy)).toEqual(['dummy', 'behind']);
    expect(g.enemies[0].alive).toBe(false);
    expect(g.enemies[1].health).toBeLessThan(g.enemies[1].max);
    expect(shot.hits[1].damage).toBeLessThan(shot.hits[0].damage);
    // The six-shooter's ball stops in the first.
    const h = arm(place([man(8), man(11, { id: 'behind' })]), 'revolver');
    const one = of(run(h, 0.05, keys({ fire: true, firePressed: true, pitch: at(8) })), 'shot')[0];
    expect(one.hits.length).toBe(1);
  });

  it('Mouse 2 is a blow that knocks him down, without a sound', () => {
    const g = arm(place([man(1.6, { type: 'shotgunner', face: 180 })]), 'heavy');
    const ev = run(g, 0.3, (i) => keys({ alt: i === 0, altPressed: i === 0 }));
    expect(of(ev, 'slash')[0]).toMatchObject({ blow: true, hit: { kind: 'enemy' } });
    expect(of(ev, 'shot').length).toBe(0);
    expect(g.weapons.mag.heavy).toBe(WEAPONS.heavy.mag);
    const e = g.enemies[0];
    if (e.alive) expect(e.down).toBeGreaterThan(0);
  });
});

describe('two six-shooters', () => {
  it('both hands shoot at once: twice as many balls as with one, from the same twelve', () => {
    const count = (input) => {
      const g = arm(place([]), 'pair');
      return of(run(g, 1.5, keys({ pitch: 1.2, ...input })), 'shot');
    };
    const one = count({ fire: true, firePressed: true });
    const both = count({ fire: true, firePressed: true, alt: true, altPressed: true });
    expect(both.length).toBeGreaterThanOrEqual(one.length * 2 - 1);
    expect(new Set(both.map((e) => e.alt)).size).toBe(2);
    const g = arm(place([]), 'pair');
    run(g, 2.2, keys({ pitch: 1.2, fire: true, alt: true, firePressed: true }));
    expect(g.weapons.mag.pair).toBe(0);
    const spare = g.weapons.reserve.rounds;
    run(g, 4, keys({ pitch: 1.2, reload: true })); // R held: the right one filled, then the left
    expect(g.weapons.mag.pair).toBe(12);
    expect(g.weapons.reserve.rounds).toBe(spare - 12);
  });
});

describe("the lady's pistol", () => {
  it('held behind his back, a man who looks at him takes far longer to see what he is', () => {
    const seen = (alt) => {
      const g = arm(place([man(8, { face: 180 })]), 'derringer');
      const t0 = g.t;
      for (let i = 0; i < 900 && g.enemies[0].state !== 'combat'; i++) run(g, 1 / 60, keys({ alt }));
      return g.t - t0;
    };
    const [open, hidden] = [seen(false), seen(true)];
    console.log(`eight metres off he is known after ${fmt(open)} s with the pistol out, ${fmt(hidden)} s with it hidden`);
    expect(hidden).toBeGreaterThan(open * 2);
  });

  it('is up in a blink, is hardly heard, and one ball from behind his back ends a man close by', () => {
    for (const [id, W] of Object.entries(WEAPONS)) if (id !== 'derringer') expect(W.draw).toBeGreaterThan(WEAPONS.derringer.draw);
    const g = arm(place([man(4, { type: 'shotgunner' }), man(24, { id: 'friend', at: [6, -20], face: 0 })]), 'derringer');
    run(g, 0.4, keys({ alt: true }));
    run(g, 0.05, keys({ alt: true, fire: true, firePressed: true, pitch: at(4) }));
    expect(g.enemies[0].alive).toBe(false);
    run(g, 1, keys());
    expect(g.enemies[1].state).toBe('idle');
    // Far off it is a toy.
    const far = arm(place([man(20)]), 'derringer');
    const hit = of(run(far, 0.05, keys({ fire: true, firePressed: true, pitch: at(20) })), 'shot')[0].hits[0];
    if (hit.enemy) expect(hit.damage).toBeLessThan(25);
  });
});

describe('dynamite', () => {
  /** Lights a stick, holds it for `hold` seconds, throws, and waits until it has gone off. */
  const toss = (g, hold, look = {}) => {
    const all = run(g, hold, (i) => keys({ fire: true, firePressed: i === 0, ...look }));
    return [...all, ...run(g, 4, keys(look))];
  };

  it('is lit by the press and thrown by letting go; held longer, it goes off sooner after the throw', () => {
    const fuse = (hold) => {
      const g = arm(place([]), 'dynamite');
      let thrown = 0;
      let blast = 0;
      const see = (ev) => {
        if (of(ev, 'thrown').length) thrown = g.t;
        if (of(ev, 'blast').length) blast = g.t;
      };
      run(g, hold, (i) => keys({ fire: true, firePressed: i === 0 }), see);
      run(g, 4, keys(), see);
      expect(g.weapons.mag.dynamite).toBe(WEAPONS.dynamite.start - 1);
      return blast - thrown;
    };
    const [short, long] = [fuse(0.1), fuse(1.6)];
    console.log(`a stick thrown at once goes off ${fmt(short)} s after the throw, one held for 1.6 s after ${fmt(long)} s`);
    expect(short).toBeGreaterThan(2.2);
    expect(long).toBeLessThan(1.1);
  });

  it('held too long it goes off in his hand', () => {
    const g = arm(place([]), 'dynamite');
    const ev = run(g, 3, (i) => keys({ fire: true, firePressed: i === 0 }));
    expect(of(ev, 'blast').length).toBe(1);
    expect(g.player.health).toBeLessThanOrEqual(100 - FLYING.stick.damage * 0.8);
    expect(g.weapons.lit).toBe(null);
  });

  it('ends the men it lands among, and counts for him; a man who sees it lie by him runs', () => {
    // Four seconds of men who cannot see him: they stand with their backs to it, and it comes down between them.
    const g = arm(place([man(13), man(14, { id: 'b', at: [1.5, -13] })]), 'dynamite');
    const ev = toss(g, 1.4, { pitch: 0.12 });
    const blast = of(ev, 'blast')[0];
    console.log(`thrown at 7° up it went off ${fmt(-blast.z)} m away; ended: ${blast.killed.join(', ') || 'nobody'}; the player's own hurt ${100 - g.player.health}`);
    expect(blast.killed.length).toBeGreaterThan(0);
    expect(g.stats.guns.dynamite).toBe(blast.killed.length);
    expect(g.player.health).toBe(100);
    const h = arm(place([man(12, { type: 'shotgunner' })]), 'dynamite');
    const e = h.enemies[0];
    toss(h, 0.1, { pitch: 0.1 });
    const ran = Math.hypot(e.x, e.z + 12);
    expect(ran).toBeGreaterThan(2);
  });

  it('laid down it waits; a ball sets it off, and the next one with it', () => {
    const g = arm(place([]), 'dynamite');
    run(g, 0.8, (i) => keys({ alt: i === 0, altPressed: i === 0 }));
    walkTo(g, 0, 2);
    run(g, 0.8, (i) => keys({ alt: i === 0, altPressed: i === 0 }));
    expect(g.flying.length).toBe(2);
    expect(g.weapons.mag.dynamite).toBe(WEAPONS.dynamite.start - 2);
    walkTo(g, 0, 14);
    run(g, 3, keys());
    expect(g.flying.length).toBe(2);
    run(g, 1, (i) => keys({ weapon: i === 0 ? 'revolver' : null }));
    const s = g.flying[1];
    let n = 0;
    for (let k = 0; k < 12 && g.flying.length === 2; k++) {
      run(g, 0.6, (i) => keys({ fire: i === 0, firePressed: i === 0, yaw: Math.atan2(-(s.x - g.player.x), -(s.z - g.player.z)), pitch: Math.atan2(s.y - g.player.y - g.player.eye, Math.hypot(s.x - g.player.x, s.z - g.player.z)), crouch: true }));
      n += 1;
    }
    run(g, 0.4, keys());
    console.log(`a stick laid 13 m off went up at ball ${n}, and the other with it`);
    expect(g.flying.length).toBe(0);
    expect(g.player.health).toBe(100);
  });

  it('with the last one gone he holds the gun he had before', () => {
    const g = arm(place([]), 'dynamite');
    for (let k = 0; k < 3; k++) run(g, 1.2, (i) => keys({ alt: i === 0, altPressed: i === 0 }));
    expect(g.weapons.mag.dynamite).toBe(0);
    expect(g.weapons.current).not.toBe('dynamite');
  });
});

describe('the lasso', () => {
  const cast = (g, look, alt = false, t = 2) => run(g, t, (i) => keys({ fire: !alt && i === 0, firePressed: !alt && i === 0, alt: alt && i === 0, altPressed: alt && i === 0, ...look }));

  it('pulls a man off his feet to him, and nobody hears it', () => {
    const g = arm(place([man(9), { id: 'friend', type: 'gunman', at: [4, -9], face: 0 }]), 'lasso');
    const e = g.enemies[0];
    const ev = cast(g, { pitch: at(9) }, false, 1.4);
    expect(of(ev, 'rope').map((r) => r.what)).toEqual(['throw', 'man']);
    expect(e.down).toBeGreaterThan(0);
    const d = Math.hypot(e.x - g.player.x, e.z - g.player.z);
    console.log(`a man 9 m off lies ${fmt(d)} m before him; ${fmt(e.down)} s until he is up`);
    expect(d).toBeLessThan(3.4);
    expect(g.enemies[1].state).toBe('idle');
    // A ball in a man who lies does more, and he gets up again if nobody ends him.
    expect(DOWN_HURT).toBeGreaterThan(1);
    const up = run(g, 2.5, keys());
    expect(of(up, 'enemyUp').length).toBe(1);
    expect(e.down).toBe(0);
    expect(e.state).toBe('combat');
  });

  it('pulls a man off a roof, and the fall is the end of him', () => {
    const g = arm(place([man(8, { y: 3.4, at: [0, -8] })], { boxes: [{ at: [0, -9], size: [5, 0.4, 4], y: 3, mat: 'roof' }] }), 'lasso');
    const e = g.enemies[0];
    expect(e.y).toBeGreaterThan(3);
    cast(g, { pitch: at(8, 4.5) }, false, 2);
    console.log(`pulled off a roof 3.4 m up: ${e.alive ? `${e.health} left of ${e.max}` : 'dead'}`);
    expect(e.alive).toBe(false);
  });

  it('leaves a wanted man on his feet', () => {
    const g = arm(place([man(7, { type: 'boss' , fight: { kind: 'duel' } })]), 'lasso');
    cast(g, { pitch: at(7) }, false, 1);
    expect(g.enemies[0].down).toBe(0);
    expect(g.enemies[0].health).toBeLessThan(g.enemies[0].max);
  });

  it('brings a bottle to his hand and a box of rounds to his feet', () => {
    const g = arm(place([], { props: [{ kind: 'bottle', at: [0, -7] }], pickups: [{ kind: 'ammo-revolver', at: [8, 0] }] }), 'lasso');
    cast(g, { pitch: at(7, 0.15) }, false, 1);
    expect(g.carry).not.toBe(null);
    const h = arm(place([], { pickups: [{ kind: 'ammo-revolver', at: [0, -8] }] }), 'lasso');
    const before = h.weapons.reserve.rounds;
    cast(h, { pitch: at(8, 0.2) }, false, 1.5);
    expect(h.weapons.reserve.rounds).toBe(before + 12);
  });

  it('Mouse 2 pulls him up onto a roof he throws at, and off rock it slides', () => {
    const house = (mat) => place([], { boxes: [{ at: [0, -8], size: [8, 4, 6], mat }] });
    const g = arm(house('adobe'), 'lasso');
    cast(g, { pitch: at(5, 3.8) }, true, 2.5);
    console.log(`up on a roof 4 m high: he stands at ${fmt(g.player.y)} m, ${fmt(-g.player.z)} m north`);
    expect(g.player.y).toBeCloseTo(4, 1);
    expect(g.player.onGround).toBe(true);
    expect(g.player.pull).toBe(null);
    expect(g.player.health).toBe(100);
    const r = arm(house('rock'), 'lasso');
    const ev = cast(r, { pitch: at(5, 3.8) }, true, 2.5);
    expect(r.player.y).toBeLessThan(0.1);
    expect(of(ev, 'rope').map((x) => x.what)).toContain('miss');
  });

  it('Space lets go of the rope, and a miss comes home and can be thrown again', () => {
    const g = arm(place([], { boxes: [{ at: [0, -8], size: [8, 4, 6], mat: 'adobe' }] }), 'lasso');
    cast(g, { pitch: at(5, 3.8) }, true, 0.45);
    expect(g.player.pull).not.toBe(null);
    run(g, 1.5, (i) => keys({ jump: i === 0 }));
    expect(g.player.pull).toBe(null);
    expect(g.rope).toBe(null);
    expect(g.player.y).toBeLessThan(0.1);
    const n = of(cast(g, { yaw: Math.PI }, false, 1.6), 'rope').map((x) => x.what);
    expect(n).toEqual(['throw', 'miss']);
    expect(g.rope).toBe(null);
  });
});

// "Mine", 2026-12-28, in Robin's round "go through the different weapons and see what you can improve there".
describe('what the ring round the crosshair says of a rope', () => {
  const wall = (d, mat = 'planks') => ({ boxes: [{ at: [0, -d - 1], size: [8, 6, 2], mat }] });
  const sees = (g, pitch = 0) => ropeSees(g, lookDir(0, pitch));
  it('is nothing with a gun in his hand, and nothing with no man, thing or wall in reach', () => {
    expect(sees(arm(place([man(6)]), 'heavy'))).toBe(null);
    expect(sees(arm(place([]), 'lasso'))).toEqual({ catches: false, holds: false });
    expect(sees(arm(place([man(WEAPONS.lasso.primary.reach + 3)]), 'lasso'), at(16)).catches).toBe(false);
  });
  it('says what the throw then does: every time it says "catches" the loop catches, and "holds" it holds', () => {
    const cases = [
      ['a man at 9 m', place([man(9)]), at(9), 'catches', 'man', { fire: true, firePressed: true }],
      ['a box of rounds', place([], { pickups: [{ kind: 'ammo-revolver', at: [0, -8] }] }), at(8, 0.25), 'catches', 'load', { fire: true, firePressed: true }],
      ['a wooden wall', place([], wall(9)), 0.2, 'holds', 'post', { alt: true, altPressed: true }],
    ];
    for (const [name, level, pitch, key, what, press] of cases) {
      const g = arm(level, 'lasso');
      expect(sees(g, pitch)[key], name).toBe(true);
      const ev = run(g, 1, (i) => keys({ pitch, ...(i === 0 ? press : {}) }));
      expect(ev.filter((e) => e.type === 'rope').map((e) => e.what), name).toContain(what);
    }
    const rock = arm(place([], wall(9, 'rock')), 'lasso');
    expect(sees(rock, 0.2).holds).toBe(false);
  });
  it('is out while the rope is out, and with the harpoon gun until an iron is in it', () => {
    const g = arm(place([man(9)]), 'lasso');
    run(g, 0.05, keys({ pitch: at(9), fire: true, firePressed: true }));
    expect(sees(g, at(9)).catches).toBe(false);
    const h = arm(place([], wall(15)), 'harpoon');
    expect(sees(h, 0.1)).toEqual({ catches: false, holds: true });
    h.weapons.mag.harpoon = 0;
    expect(sees(h, 0.1).holds).toBe(false);
  });
});

describe('the harpoon gun and its line', () => {
  it('loads when the line has let him go, not while it draws him', () => {
    const g = arm(place([], { boxes: [{ at: [0, -20], size: [8, 4, 4], mat: 'planks' }] }), 'harpoon');
    let drawn = 0;
    let begun = null;
    run(g, 5, (i) => keys({ pitch: 0.08, alt: i === 0, altPressed: i === 0 }), (ev) => {
      if (g.player.pull) {
        drawn = g.t;
        expect(g.weapons.reload).toBe(null);
      }
      if (begun === null && ev.some((e) => e.type === 'reloadStart')) begun = g.t;
    });
    console.log(`harpoon's line: it lets him go at ${fmt(drawn)} s, he begins to load at ${fmt(begun)} s`);
    expect(drawn).toBeGreaterThan(1);
    expect(begun).toBeGreaterThan(drawn);
    expect(g.weapons.mag.harpoon).toBe(1);
  });
});

describe('both barrels', () => {
  it('do more than one, at every distance a shotgun is for', () => {
    const mean = (id, alt, dist) => {
      let sum = 0;
      for (let seed = 1; seed <= 16; seed++) {
        const g = arm(place([man(dist, { type: 'boss' })]), id, { seed });
        g.enemies[0].state = 'combat';
        g.enemies[0].wasUnaware = false;
        const press = alt ? { alt: true, altPressed: true } : { fire: true, firePressed: true };
        for (const h of of(run(g, 0.05, keys({ ...press, pitch: at(dist, 1.2) })), 'shot')[0].hits) sum += h.damage ?? 0;
      }
      return sum / 16;
    };
    for (const [id, far] of [['shotgun', [2, 6, 12, 18]], ['sawnoff', [2, 5, 8]]]) {
      const rows = far.map((d) => [d, mean(id, false, d), mean(id, true, d)]);
      console.log(`${WEAPONS[id].name}, the mean of 16 shots: ${rows.map(([d, one, two]) => `${d} m ${fmt(one, 0)} and ${fmt(two, 0)}`).join(' · ')}`);
      for (const [d, one, two] of rows) expect(two, `${id} at ${d} m`).toBeGreaterThan(one * 1.1);
    }
  });
});
