// A seeded random stream (mulberry32) kept as plain data, so a game's state holds its own luck and the same
// seed with the same inputs always plays the same game. Nothing in src/sim or src/data may use the browser's own random numbers.

export function makeRng(seed) {
  return { a: seed >>> 0 };
}

/** The next number in [0, 1). */
export function next(rng) {
  rng.a = (rng.a + 0x6d2b79f5) >>> 0;
  let t = rng.a;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function range(rng, a, b) {
  return a + (b - a) * next(rng);
}

/** A 32-bit hash of a string or a number (FNV-1a), with a finishing mix so near keys give far numbers. */
export function hash(s) {
  const str = String(s);
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

/** A number in [0, 1) that depends only on the key. */
export function mixed(key) {
  return hash(key) / 4294967296;
}
