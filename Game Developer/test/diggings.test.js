import { describe, expect, it } from 'vitest';
import { readLevel } from '../src/sim/level.js';
import { YARD, game, keys, run, yard } from './helpers.js';

// Robin, 2026-12-28: "Make the other levels longer. THis was a great change." What the longer levels needed: a lever that
// opens a door, a pull that wants something first, and rock that has come down and takes dynamite.

const FALL = { id: 'fall', at: [0, 20], width: 3, height: 2.8, along: 'x', fall: true, charge: 2, hint: 'It takes the charge' };
const PULLS = [
  { id: 'cord', at: [0, 28.4], y: 1.2, text: 'Take the fuse cord' },
  { id: 'charge', at: [0, 22], y: 0.5, text: 'Light the fuse', needs: 'cord', without: 'It has no fuse', stick: [0, 0.4, 21.9] },
];
const use = (g, yaw, pitch) => {
  run(g, 0.1, keys({ yaw, pitch }));
  const said = g.prompt && { text: g.prompt.text, can: g.prompt.can };
  const events = run(g, 0.2, (i) => keys({ yaw, pitch, use: i === 1 }));
  return { said, events };
};
const put = (g, x, z) => Object.assign(g.player, { x, z, px: x, pz: z });

describe('rock that has come down', () => {
  it('no key opens it; the charge wants its fuse first, burns six seconds, and the way is open', () => {
    const g = game(yard({ gates: [FALL], pulls: PULLS }));
    const fall = g.doors.find((d) => d.id === 'fall');
    expect(fall.locked).toBe('blast');
    put(g, 0, 23.4);
    let r = use(g, 0, -0.7);
    expect(r.said).toEqual({ text: 'It has no fuse', can: false });
    expect(r.events.some((e) => e.type === 'pulled')).toBe(false);
    put(g, 0, 30);
    expect(use(g, 0, -0.2).events.some((e) => e.type === 'pulled' && e.id === 'cord')).toBe(true);
    put(g, 0, 23.4);
    r = use(g, 0, -0.7);
    expect(r.said).toEqual({ text: 'Light the fuse', can: true });
    expect(r.events.some((e) => e.type === 'pulled' && e.id === 'charge')).toBe(true);
    put(g, 0, 34);
    expect(run(g, 5, keys()).some((e) => e.type === 'blast')).toBe(false);
    expect(fall.open).toBe(false);
    expect(run(g, 1.5, keys()).some((e) => e.type === 'blast')).toBe(true);
    expect(fall.open).toBe(true);
    expect(g.player.health).toBe(100);
  });

  it('a stick of his own clears it too', () => {
    const g = game(yard({ gates: [FALL] }));
    g.flying.push({ id: 'mine', kind: 'stick', by: 'player', x: 0, y: 0.3, z: 21.5, px: 0, py: 0.3, pz: 21.5, vx: 0, vy: 0, vz: 0, t: 0, fuse: 0.2, lies: true });
    run(g, 0.5, keys());
    expect(g.doors.find((d) => d.id === 'fall').open).toBe(true);
  });
});

describe('a lever', () => {
  const gate = { id: 'gate', at: [0, 20], width: 3, along: 'x', locked: 'gate' };
  it('opens the door it says, and a door only a lever opens needs no key in the level', () => {
    const g = game(yard({ gates: [gate], pulls: [{ id: 'lever', at: [4, 28.4], y: 1.2, text: 'Throw the lever', opens: ['gate'] }] }));
    put(g, 4, 30);
    use(g, 0, -0.2);
    expect(g.doors.find((d) => d.id === 'gate').open).toBe(true);
  });

  it('a gate slow to begin stands in the way until it moves', () => {
    const slow = { ...gate, locked: 'lever', after: 2 };
    const g = game(yard({ gates: [slow], pulls: [{ id: 'lever', at: [4, 28.4], y: 1.2, text: 'Throw the lever', opens: ['gate'] }] }));
    const d = g.doors.find((q) => q.id === 'gate');
    put(g, 4, 30);
    expect(use(g, 0, -0.2).events.find((e) => e.type === 'door')).toMatchObject({ id: 'gate', open: true, wait: 2 });
    expect([d.open, d.solid]).toEqual([true, true]);
    run(g, 1.5, keys());
    expect(d.solid).toBe(true);
    run(g, 0.6, keys());
    expect(d.solid).toBe(false);
  });

  it('a gate’s leaves wait for the key to go round, and once unlocked they wait no more', () => {
    const g = game(yard({ gates: [{ ...gate, y: 0, height: 3 }], pickups: [{ kind: 'key-gate', at: [6, 30] }] }));
    const d = g.doors.find((q) => q.id === 'gate');
    g.keys.gate = true;
    put(g, 0, 21.6);
    expect(use(g, 0, -0.1).events.find((e) => e.type === 'door')).toMatchObject({ open: true, wait: 0.5 });
    expect(d.solid).toBe(true);
    run(g, 0.6, keys());
    expect(d.solid).toBe(false);
    use(g, 0, -0.1);
    expect([d.open, d.solid]).toEqual([false, true]);
    expect(use(g, 0, -0.1).events.find((e) => e.type === 'door')).toMatchObject({ open: true, wait: 0 });
    expect([d.open, d.solid]).toEqual([true, false]);
  });

  it('the level’s door says what is wrong: a door or a first pull it does not have', () => {
    const wrong = readLevel({ ...YARD, pulls: [{ id: 'lever', at: [4, 28], text: 'Throw', opens: ['nothing'], needs: 'nobody' }] });
    expect(wrong.ok).toBe(false);
    expect(wrong.errors.join(' ')).toMatch(/opens the door "nothing"/);
    expect(wrong.errors.join(' ')).toMatch(/needs the pull "nobody"/);
  });
});
