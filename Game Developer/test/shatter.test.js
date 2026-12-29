import { describe, expect, it } from 'vitest';
import { area, middle, shatter } from '../src/view/shatter.js';

// How a window breaks (Robin, 2026-12-29: "One shot should make a crack and hole. Second shot should blow it out with just
// some pieces left").
const luck = (seed) => {
  let s = Math.imul(seed, 2654435761) >>> 0;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0), s / 4294967296);
};
const inside = ([x, y], poly) => poly.every((a, i) => {
  const b = poly[(i + 1) % poly.length];
  return (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]) >= -1e-6;
});

describe('a window breaks', () => {
  const windows = [];
  for (let s = 1; s <= 400; s++) {
    const r = luck(s);
    const [w, h] = [0.6 + r() * 1.6, 0.6 + r() * 1.8];
    const hit = [r() * w, r() * h];
    windows.push({ w, h, hit, cut: shatter(w, h, ...hit, r) });
  }

  it('the first ball leaves a hole where it went through, and all the rest of the sheet stands', () => {
    for (const { w, h, hit, cut } of windows) {
      expect(Math.hypot(cut.hole[0] - hit[0], cut.hole[1] - hit[1])).toBeLessThan(0.08);
      expect(cut.cells.some((c) => inside(cut.hole, c.poly))).toBe(false);
      const left = cut.cells.reduce((sum, c) => sum + area(c.poly), 0);
      expect(left / (w * h)).toBeGreaterThan(0.97);
      expect(left / (w * h)).toBeLessThan(1.02);
    }
  });

  it('every piece is a whole piece: inside the frame, the right way round, a side for each corner', () => {
    for (const { w, h, cut } of windows) {
      expect(cut.cells.length).toBeGreaterThan(20);
      expect(cut.cells.length).toBeLessThan(140);
      for (const c of [...cut.cells, ...cut.left]) {
        expect(c.edges).toHaveLength(c.poly.length);
        expect(area(c.poly)).toBeGreaterThan(0);
        for (const [x, y] of [...c.poly, middle(c.poly)]) expect(x >= -1e-6 && x <= w + 1e-6 && y >= -1e-6 && y <= h + 1e-6).toBe(true);
      }
    }
  });

  it('the second leaves some pieces in the frame and the middle open', () => {
    let most = 0;
    let bare = 0;
    for (const { w, h, cut } of windows) {
      const left = cut.left.reduce((sum, c) => sum + area(c.poly), 0) / (w * h);
      most = Math.max(most, left);
      if (cut.left.length < 3) bare += 1;
      expect(cut.left.some((c) => inside(cut.hole, c.poly))).toBe(false);
    }
    expect(most).toBeLessThan(0.45);
    expect(bare).toBeLessThan(8); // of 400
  });

  it('the same ball breaks it the same way, another in another', () => {
    expect(shatter(1.1, 1.7, 0.4, 0.9, luck(5))).toEqual(shatter(1.1, 1.7, 0.4, 0.9, luck(5)));
    expect(shatter(1.1, 1.7, 0.4, 0.9, luck(5)).cells[0]).not.toEqual(shatter(1.1, 1.7, 0.6, 0.9, luck(5)).cells[0]);
  });
});
