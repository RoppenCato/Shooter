/**
 * What a hit does to the game beside the paint, so that it is seen and felt (Robin, 2026-12-24, in Virgil, AD's
 * chat: "Also add more blood if its a headshot, and give an extra effect that you can really see and feel the
 * impact").
 *
 * The numbers are Virgil, AD's, in assets/effects/effects.json ("feel", the same as FEEL in his thrownpaint.js),
 * one set each for a hit, a kill and a hit on the head:
 *   hold   seconds the whole game holds still. With the guns on the beat only the struck man holds: the drum
 *          never stumbles
 *   punch  degrees the picture closes in, kept through the hold; `back` says how fast it lets go
 *   shake  degrees, quick and small
 *   dark   seconds the struck man is one dark flat shape
 * Robin has not felt any of them.
 */
import EFFECTS from '../../assets/effects/effects.json';

export const FEEL = EFFECTS.feel;
/** The colour of the struck man while he is one dark shape (Virgil, AD). */
export const DARK = '#1d1210';
/** No second hold of the game sooner than this after one began: a fanned gun must not slow the game down (mine). */
export const HOLD_AGAIN = 0.25;

/**
 * Which men a shot struck in the head, by their ids. `hits` as the game's events have them
 * ({ kind: 'enemy' | 'head', enemy, killed }). One stray ball of a scattergun in the hat is no headshot: it is one
 * when half of the balls in him struck there, or when a ball in the head killed him. The same count as `struck`
 * in Virgil, AD's thrownpaint.js, so the paint, the sound and the hold agree.
 */
export function headshots(hits) {
  const men = new Map();
  for (const h of hits) {
    if (h.kind !== 'enemy' && h.kind !== 'head') continue;
    const m = men.get(h.enemy) ?? { n: 0, heads: 0, sure: false };
    m.n += 1;
    if (h.kind === 'head') {
      m.heads += 1;
      if (h.killed) m.sure = true;
    }
    men.set(h.enemy, m);
  }
  const out = [];
  for (const [id, m] of men) if (m.heads && (m.sure || m.heads * 2 >= m.n)) out.push(id);
  return out;
}
