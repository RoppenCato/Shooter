import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

// The simulation (src/sim) and the data (src/data) are pure functions of their inputs: no screen, no Three.js, no
// clock, no Math.random, no network. This test reads the source and refuses the things that would break that.
const SRC = join(import.meta.dirname, '..', 'src');
const FORBIDDEN = [/Math\.random/, /Date\.now/, /new Date\b/, /performance\.now/, /\bsetTimeout\b/, /\bsetInterval\b/, /\bwindow\s*[.[]/, /\bdocument\s*[.[]/, /\bnavigator\s*[.[]/, /\blocalStorage\b/, /\bfetch\(/, /\bconsole\./, /\bprocess\./, /\brequire\(/, /from 'three/];

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : p.endsWith('.js') ? [p] : [];
  });
}
const files = ['sim', 'data'].flatMap((d) => walk(join(SRC, d)));

describe('the simulation stays pure', () => {
  it('has files to check', () => {
    console.log(`purity: ${files.length} files in src/sim and src/data`);
    expect(files.length).toBeGreaterThan(10);
  });
  for (const file of files) {
    const name = relative(SRC, file).replace(/\\/g, '/');
    const text = readFileSync(file, 'utf8');
    it(`${name} touches no screen, clock, network or Math.random`, () => {
      for (const pattern of FORBIDDEN) expect(text, `${name} matches ${pattern}`).not.toMatch(pattern);
    });
    // A studio's delivery read in as plain numbers (assets/**/*.json) is data too: it can hold no code.
    it(`${name} imports only the pure folders`, () => {
      for (const m of text.matchAll(/from\s+'([^']+)'/g)) expect(/^\.\/|^\.\.\/(sim|data)\/|^\.\.\/[a-z-]+\.js$|^\.\.\/\.\.\/assets\/[\w/-]+\.json$/.test(m[1]), `${name} imports ${m[1]}`).toBe(true);
    });
  }
});
