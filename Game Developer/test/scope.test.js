// The scope's glass can be looked through. From 2026-12-27 to 28 it could not: the HUD's rule for a key's cream sign (`#hud b`)
// also met the glass, which was a `b`, and no test of the rules saw it: the rifle still hit what it was pointed at.

import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../src/ui/ui.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const hud = readFileSync(new URL('../src/ui/hud.js', import.meta.url), 'utf8');

describe('the scope', () => {
  const scope = page.match(/<div id="scope">(.*?)<\/div>/)[1];
  const parts = [...scope.matchAll(/<(\w+)[\s>]/g)].map((m) => m[1]);
  const glass = hud.match(/\$\('#scope (\w+)'\)\.style\.backgroundImage/)[1];

  it('has its picture on a part that is in the page, with a dark side to the left and right', () => {
    expect(parts).toEqual(['i', glass, 'i']);
  });

  it('gets no colour from a rule meant for something else in the HUD', () => {
    const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => [m[1].split(',').map((q) => q.trim()), m[2]]);
    const broad = rules.filter(([who, what]) => /background/.test(what) && who.some((q) => new RegExp(`^(#hud\\s+)?${glass}$`).test(q)));
    expect(broad.map(([who]) => who.join(', '))).toEqual([]);
  });
});
