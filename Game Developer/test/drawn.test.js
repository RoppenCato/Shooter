// Nothing stands in a level that no picture draws (Wade, GD, 2026-12-28: a gun rack and two desks stood unseen under the graveyard, and
// a new town's sofas and clocks with them).
import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/data/levels/index.js';
import { readLevel } from '../src/sim/level.js';
import { BIG, KINDS } from '../src/view/loose.js';

describe('every thing of a level is drawn', () => {
  for (const def of Object.values(LEVELS)) {
    it(def.id, () => {
      const read = readLevel(def);
      const things = (read.level ?? read).things;
      const unseen = things.filter((t) => !t.fixed && t.kind !== 'pane' && !KINDS.includes(t.kind) && !BIG.includes(t.kind));
      expect([...new Set(unseen.map((t) => t.kind))]).toEqual([]);
    });
  }
});
