import { describe, expect, it } from 'vitest';
import { ACTIONS, actionFor, bind, keyless, keyName, keyOf, mayBind, readKeys, sameKey, startKeys } from '../src/game/keys.js';
import { DEFAULTS, ONE_OF, RANGE, readSettings } from '../src/game/settings.js';
import { PAGES } from '../src/ui/settings-pages.js';

describe('the settings', () => {
  it("a new player gets Robin's keys (2026-12-22)", () => {
    const k = startKeys();
    expect(keyOf(k, 'fire')).toBe('Mouse 1');
    expect(keyOf(k, 'alt')).toBe('Mouse 2');
    expect(k.reload.map(keyName)).toEqual(['R', 'Mouse 4']);
    expect([keyOf(k, 'use'), keyOf(k, 'jump'), keyOf(k, 'sprint'), keyOf(k, 'crouch')]).toEqual(['E', 'Space', 'Shift', 'Ctrl']);
    expect(sameKey('ShiftRight')).toBe('Shift');
    expect(sameKey('KeyA')).toBe('KeyA');
  });

  it('both buttons on the side of the mouse load the gun, until one is given something else to do', () => {
    const start = startKeys();
    for (const code of ['KeyR', 'Mouse3', 'Mouse4', 'BrowserBack', 'BrowserForward']) expect(actionFor(start, code), code).toBe('reload');
    const { keys } = bind(start, 'jump', 1, 'Mouse4');
    expect(actionFor(keys, 'Mouse4')).toBe('jump');
    expect(actionFor(keys, 'Mouse3')).toBe('reload');
    expect(actionFor(start, 'KeyP')).toBe(null);
  });

  it('what was given to the sneak before 2026-12-27 sprints now', () => {
    const { sprint, ...old } = startKeys();
    expect(sprint).toEqual(['Shift', null]);
    expect(readKeys({ ...old, sneak: ['Shift', null] })).toEqual(startKeys());
    expect(readKeys({ ...old, sneak: ['KeyX', 'Shift'] }).sprint).toEqual(['KeyX', 'Shift']);
  });

  it('a key does one thing: given to another, it is taken from the first, which may be left with none', () => {
    const start = startKeys();
    const { keys, from } = bind(start, 'jump', 0, 'KeyE');
    expect(from).toBe('use');
    expect(keys.jump).toEqual(['KeyE', null]);
    expect(keyless(keys)).toEqual(['use']);
    expect(start.use[0]).toBe('KeyE'); // the old ones are left as they were
    // The same key moved to the other place of the same thing is taken from nobody.
    const again = bind(start, 'reload', 0, 'Mouse3');
    expect(again.from).toBe(null);
    expect(again.keys.reload).toEqual(['Mouse3', null]);
    expect(bind(start, 'crouch', 1, null).keys.crouch).toEqual(['Control', null]);
    for (const code of ['Escape', 'F5', 'Meta', '']) expect(mayBind(code), code).toBe(false);
  });

  it('kept keys that make no sense give good ones, and no key is on two things', () => {
    for (const junk of [null, 7, 'x', [], { fire: 'Mouse0' }]) expect(readKeys(junk)).toEqual(startKeys());
    const k = readKeys({ fire: ['Mouse0', 'KeyR'], reload: ['KeyR', 'Escape'], jump: [5, 'Space'] });
    expect(k.fire).toEqual(['Mouse0', 'KeyR']);
    expect(k.reload).toEqual([null, null]);
    expect(k.jump).toEqual([null, 'Space']);
    const all = Object.values(k).flat().filter(Boolean);
    expect(new Set(all).size).toBe(all.length);
    expect(Object.keys(k).sort()).toEqual(ACTIONS.map((a) => a[0]).sort());
  });

  it('kept settings are held within their bounds, and what cannot be read is as usual', () => {
    const s = readSettings({ sensitivity: 99, fov: 'wide', quality: 'ultra', difficulty: 'hard', sharp: 0.1, invertY: 1, beat: 2, bright: NaN });
    expect(s).toMatchObject({ sensitivity: RANGE.sensitivity[1], fov: DEFAULTS.fov, quality: DEFAULTS.quality, difficulty: 'hard', sharp: 0.5, invertY: false, beat: 2, bright: 1 });
    // What a player had set before 2026-12-27 is kept, with the new ones as usual beside it.
    expect(readSettings({ sensitivity: 1.4, volume: 0.3, quality: 'low' })).toMatchObject({ sensitivity: 1.4, volume: 0.3, quality: 'low', place: 1, keys: startKeys() });
  });

  it('every row of the pages is a setting there is, and every setting has its row', () => {
    const rows = PAGES.flatMap((p) => p.rows);
    for (const r of rows.filter((o) => o.key)) {
      expect(DEFAULTS, r.key).toHaveProperty(r.key);
      if (r.slide) expect(RANGE, r.key).toHaveProperty(r.key);
      if (r.pick) expect(r.pick.map((o) => o[0]), r.key).toEqual(ONE_OF[r.key]);
      if (r.on) expect(typeof DEFAULTS[r.key]).toBe('boolean');
    }
    expect(rows.filter((o) => o.key).map((r) => r.key).sort()).toEqual(Object.keys(DEFAULTS).sort());
  });
});
