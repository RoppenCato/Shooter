// What the outlaws say (Robin, 2026-12-30): one man at a time, never the same words twice running, and a dead man says nothing more.
import { describe, expect, it } from 'vitest';
import { makeVoices } from '../src/audio/voices.js';

const KIND = { see: 4, hear: 3, seek: 4, hit: 4, down: 3, load: 2, near: 2, boom: 4, won: 2, idle: 4 };
function stage(men = 3, { chance = 0 } = {}) {
  const said = [];
  const g = {
    t: 0,
    status: 'playing',
    muffle: 1,
    level: { goal: { type: 'boss' } },
    world: { boxes: [], grid: null },
    player: { x: 0, y: 0, z: 0, alive: true },
    enemies: Array.from({ length: men }, (_, i) => ({ id: `m${i}`, i, type: 'gunman', alive: true, state: 'combat', hasLos: true, lostT: 0, x: i * 2, y: 0, z: -8 })),
  };
  let n = 0;
  const voices = makeVoices({
    count: (name) => KIND[name.split('_')[2]] ?? 0,
    say: (name, { index, at, e }) => {
      const line = { name, index, at, who: e.id, from: g.t, length: 1.5, stopped: null, stop: () => (line.stopped = g.t) };
      said.push(line);
      return line;
    },
    random: () => (chance ? ((n = (n * 16807 + 11) % 2147483647), (n % 1000) / 1000) : 0),
  });
  return { g, voices, said };
}

describe('what the outlaws say', () => {
  it('one man speaks at a time, and then it is quiet for a while', () => {
    const { g, voices, said } = stage();
    expect(voices.spotted(g, g.enemies[0])).toBe(true);
    expect(voices.spotted(g, g.enemies[1])).toBe(false);
    g.t = 2.5; // his words are out, the quiet after them is not
    voices.onEvents(g, [{ type: 'enemyHurt', id: 'm1' }]);
    expect(said.length).toBe(1);
    g.t = 5;
    voices.onEvents(g, [{ type: 'enemyHurt', id: 'm1' }]);
    expect(said.map((l) => l.name)).toEqual(['voice_a_see', 'voice_b_hit']);
  });
  it('nobody says the same thing twice running, and a man keeps his voice', () => {
    const { g, voices, said } = stage(6, { chance: 1 });
    for (let k = 0; k < 900; k++) {
      g.t += 1;
      voices.onEvents(g, [{ type: 'enemyHurt', id: `m${k % 6}` }]);
    }
    expect(said.length).toBeGreaterThan(60);
    said.forEach((l, k) => k && expect(l.index).not.toBe(said[k - 1].index));
    for (const e of g.enemies) expect(new Set(said.filter((l) => l.who === e.id).map((l) => l.name)).size).toBe(1);
  });
  it('a man who dies stops in the middle of the word', () => {
    const { g, voices, said } = stage(1);
    voices.spotted(g, g.enemies[0]);
    g.t = 0.6;
    g.enemies[0].alive = false;
    voices.onEvents(g, [{ type: 'enemyDied', id: 'm0' }]);
    expect(said[0].stopped).toBe(0.6);
    expect(voices.speaking()).toBe(null);
  });
  it('the warning of dynamite breaks in on what another says, and names what it is', () => {
    const { g, voices, said } = stage();
    voices.spotted(g, g.enemies[2]);
    g.t = 0.5;
    voices.onEvents(g, [{ type: 'thrown', kind: 'stick', x: 0, y: 0, z: -6 }]);
    expect(said[0].stopped).toBe(0.5);
    expect(said[1].name).toMatch(/_boom$/);
    expect([0, 1]).toContain(said[1].index);
  });
  it('they do not all ask where he went, and who is shot need not wait for the quiet after such a line', () => {
    const { g, voices, said } = stage(3);
    for (const e of g.enemies) Object.assign(e, { hasLos: false, lostT: 4 });
    for (; g.t < 9; g.t += 0.1) voices.update(g);
    expect(said.map((l) => l.name)).toEqual(['voice_a_seek']);
    for (; g.t < 40; g.t += 0.1) voices.update(g);
    expect(said.length).toBe(3);
    const last = said[2];
    g.t = last.from + last.at + last.length + 0.6;
    g.enemies[0].x = 1;
    voices.onEvents(g, [{ type: 'enemyHurt', id: 'm0' }]);
    expect(said[3]?.name).toBe('voice_a_hit');
  });
  it('he asks once where the player went, and speaks to himself only while nobody fights', () => {
    const { g, voices, said } = stage(1);
    const [e] = g.enemies;
    Object.assign(e, { hasLos: false, lostT: 4 });
    for (; g.t < 40; g.t += 0.1) voices.update(g);
    expect(said.map((l) => l.name)).toEqual(['voice_a_seek']);
    Object.assign(e, { state: 'idle' });
    for (; g.t < 100; g.t += 0.1) voices.update(g);
    const idle = said.filter((l) => /idle/.test(l.name));
    expect(idle.length).toBeGreaterThan(1);
    expect(idle.length).toBeLessThan(5);
  });
  it('wanted men, prisoners and the ranch are quiet, and so is he who is far off', () => {
    const { g, voices, said } = stage(3);
    g.enemies[0].type = 'boss';
    g.enemies[1].peaceful = true;
    g.enemies[2].z = -60;
    for (const e of g.enemies) voices.spotted(g, e);
    expect(said.length).toBe(0);
    g.enemies[2].z = -6;
    g.level.goal.type = 'home';
    voices.spotted(g, g.enemies[2]);
    expect(said.length).toBe(0);
  });
});
