import { afterEach, describe, expect, it, vi } from 'vitest';
import { makeInput } from '../src/game/input.js';
import { bind } from '../src/game/keys.js';
import { readSettings } from '../src/game/settings.js';

// The mouse and the keys on a page that is only pretended: what a press, a hold and a letting go come out as.
function page() {
  const on = {};
  const add = (type, f) => (on[type] ??= []).push(f);
  const canvas = { addEventListener: add };
  vi.stubGlobal('document', { addEventListener: add, pointerLockElement: canvas });
  vi.stubGlobal('window', { addEventListener: add });
  const refused = [];
  const send = (type, e) => {
    for (const f of on[type] ?? []) f({ preventDefault: () => refused.push(type), ...e });
  };
  return { canvas, send, refused };
}
afterEach(() => vi.unstubAllGlobals());

describe('the mouse and the keys', () => {
  it('R and both side buttons load for as long as they are held, and the browser does not go back', () => {
    for (const [down, up, e] of [['keydown', 'keyup', { code: 'KeyR' }], ['mousedown', 'mouseup', { button: 3 }], ['mousedown', 'mouseup', { button: 4 }]]) {
      const { canvas, send, refused } = page();
      const input = makeInput(canvas, readSettings(null));
      send('pointerlockchange', {});
      expect(input.take().reload).toBe(false);
      send(down, e);
      for (let i = 0; i < 5; i++) expect(input.take().reload, JSON.stringify(e)).toBe(true);
      send(up, e);
      expect(input.take().reload).toBe(false);
      if (e.button) expect([...new Set(refused)]).toEqual(['mousedown', 'mouseup']);
      // Pressed and let go between two steps of the game: it still counts, once.
      send(down, e);
      send(up, e);
      expect(input.take().reload).toBe(true);
      expect(input.take().reload).toBe(false);
    }
  });

  it('Shift is the sprint while it is held, or until it is pressed again', () => {
    const { canvas, send } = page();
    const settings = readSettings(null);
    const input = makeInput(canvas, settings);
    send('pointerlockchange', {});
    send('keydown', { code: 'ShiftLeft' });
    expect(input.take().sprint).toBe(true);
    send('keyup', { code: 'ShiftLeft' });
    expect(input.take().sprint).toBe(false);
    settings.sprintToggle = true;
    send('keydown', { code: 'ShiftLeft' });
    send('keyup', { code: 'ShiftLeft' });
    expect(input.take().sprint).toBe(true);
    send('keydown', { code: 'ShiftLeft' });
    send('keyup', { code: 'ShiftLeft' });
    expect(input.take().sprint).toBe(false);
  });

  it('a side button that was given something else does that and does not load', () => {
    const { canvas, send } = page();
    const settings = readSettings(null);
    settings.keys = bind(settings.keys, 'jump', 1, 'Mouse4').keys;
    const input = makeInput(canvas, settings);
    send('pointerlockchange', {});
    send('mousedown', { button: 4 });
    expect(input.take()).toMatchObject({ jump: true, reload: false });
  });
});
