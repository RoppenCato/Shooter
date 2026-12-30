// His weapons along the foot of the picture while he plays, a small card each: its key, its picture and what is in it (Robin,
// 2026-12-30: "You should see the different weapon "cards" in the bottom when playing like a toolbar, so you know what you an use.
// Also an indication of ammo."). The one in his hand stands higher and gold, one that is empty is pale with a red nought. The
// cards are those of the page where he chooses them (src/ui/weapon-page.js), and lie on the same keys.

import { SLOTS, keyOf } from '../game/keys.js';
import { WEAPONS } from '../data/weapons.js';
import { usable } from '../sim/weapons.js';
import { weaponPicture } from './weapon-cards.js';

/** What stands on a card: what is in the weapon, and what he has to put in it. A blade and a rope never run out: nothing. */
function rounds(w, id) {
  const W = WEAPONS[id];
  if (W.ammo === null) return ['', ''];
  if (W.melee || W.hand) return [String(w.mag[id]), ''];
  return [String(w.mag[id]), String(w.reserve[W.ammo]) + (W.alt.ammo ? ` · ${w.reserve[W.alt.ammo]}` : '')];
}

export function makeToolbar(node, settings) {
  let cards = []; // { id, div, mag, left, now }: one for each that is drawn
  let laid = '';
  let shown = null;
  return {
    update(g) {
      const w = g.weapons;
      const on = g.player.alive;
      if (shown !== on) node.hidden = !(shown = on);
      if (!on) return;
      const coming = w.swap ? w.swap.to : w.current;
      // Ten keys at most; what hangs past them is reached by the wheel, and only the one in his hand is shown.
      const row = w.slots.flatMap((id, i) => (id && (i < SLOTS || id === coming) ? [[id, i]] : []));
      const now = row.map(([id, i]) => `${id}${i < SLOTS ? keyOf(settings.keys, `slot${i + 1}`) : ''}`).join();
      if (now !== laid) {
        laid = now;
        cards = row.map(([id, i]) => {
          const div = document.createElement('div');
          const key = document.createElement('kbd');
          key.textContent = i < SLOTS ? keyOf(settings.keys, `slot${i + 1}`) : '';
          const line = document.createElement('p');
          const mag = document.createElement('strong');
          const left = document.createElement('span');
          line.append(mag, left);
          div.append(weaponPicture(id), key, line);
          return { id, div, mag, left, now: '' };
        });
        node.replaceChildren(...cards.map((c) => c.div));
      }
      for (const c of cards) {
        const [mag, left] = rounds(w, c.id);
        const W = WEAPONS[c.id];
        const empty = mag === '0' && !(w.reserve[W.ammo] > 0 && !W.melee && !W.hand);
        const cls = `${c.id === coming ? 'up' : ''}${empty || !usable(w, c.id) ? ' none' : mag === '0' ? ' dry' : ''}`;
        const is = `${cls}|${mag}|${left}`;
        if (is === c.now) continue;
        c.now = is;
        c.div.className = cls.trim();
        c.mag.textContent = mag;
        c.left.textContent = left;
      }
    },
  };
}
