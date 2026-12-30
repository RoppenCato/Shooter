// The little pictures of the weapons and what is counted under them, for the page where he chooses them (src/ui/weapon-page.js) and
// for the cards along the foot of the screen in play (src/ui/toolbar.js). The pictures are taken from the weapons' own models
// (tools/cards.mjs): 320 by 120, clear ground, one a weapon, named by its id.

import { WEAPONS } from '../data/weapons.js';

const PICTURES = Object.fromEntries(Object.entries(import.meta.glob('../../assets/menu/weapons/*.webp', { eager: true, import: 'default', query: '?url' })).map(([p, url]) => [p.match(/([^/]+)\.webp$/)[1], url]));

/** An <img> of a weapon, or an empty one while it has no picture. */
export function weaponPicture(id) {
  const img = document.createElement('img');
  img.alt = '';
  img.draggable = false;
  if (PICTURES[id]) img.src = PICTURES[id];
  else img.style.visibility = 'hidden';
  return img;
}

const top = (v, steps) => 1 + steps.filter((s) => v >= s).length; // 1 to 5

/** How hard, how fast and how far, each 1 to 5, from the weapon's own numbers, so a card can never say what is not so. */
export function strengths(id) {
  const W = WEAPONS[id];
  const P = W.primary;
  const harm = id === 'dynamite' ? 200 : id === 'oil' ? 90 : id === 'rocket' ? 120 : id === 'lasso' ? 0 : P.damage * P.pellets;
  const far = W.hand || W.melee ? (P.reach ? P.reach : id === 'lasso' ? 12 : 22) : W.falloff[1];
  return {
    harm: top(harm, [26, 45, 80, 130]),
    speed: top(1 / (W.reload?.auto ? P.interval + W.reload.time : P.interval), [0.7, 1.9, 2.45, 4.5]),
    reach: top(far, [2.9, 16, 45, 90]),
  };
}
