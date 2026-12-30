// The page where he chooses his weapons, after the level and before it begins (Robin, 2026-12-30: "when you pick a level, you should
// pick which weapons you want to bring. It should be clear and obvious. You could have a big bar at the bottom with numbers 1-9 where
// you can add weapons, and then you would have the weapons as cards above with descriptions on what they do/are. Then you drag the
// cards down to the bar to use them. ... they should be sorted after type of weapon in columns so you see what kinds you have.").
//
// The rest is "mine": a click on a card puts it on the first free place and a second click takes it off; from the bar a card can be
// dragged to another place (the two change) or off it; a number pressed while the hand is on a card puts it on that number. What is
// not found yet stands dark, with the level it lies in. The line over the bar tells of the card the hand is on.

import { AMMO, CARRY, WEAPONS, WEAPON_KINDS } from '../data/weapons.js';
import { owned } from '../sim/progress.js';
import { actionFor, keyOf } from '../game/keys.js';
import { strengths, weaponPicture } from './weapon-cards.js';
import { WORDS } from './weapon-words.js';

const COLUMNS = [['hands'], ['pistols'], ['rifles', 'shotguns'], ['odd']]; // which kinds stand under each other

/** `t`: { h, head, pick } the menu's own ways to make its boards; `ctx` as the menu has it; `again()` draws the page anew. */
export function makeWeaponPage(root, ctx, t, again) {
  const { h, head, pick } = t;
  let on = 'revolver'; // the weapon that is told of
  let drag = null; // { id, from (the place it came from, or -1), x, y, ghost }
  let note = ''; // a word when something could not be done

  const bar = () => ctx.save().belt;
  const has = (id) => owned(ctx.save()).includes(id);
  const cap = (n) => keyOf(ctx.settings.keys, `slot${n + 1}`);

  function put(id, place) {
    const b = [...bar()];
    const from = b.indexOf(id);
    if (from === place) return;
    if (from >= 0) b[from] = b[place]; // the two change places
    b[place] = id;
    note = '';
    on = id;
    ctx.setBelt(b);
    ctx.knock?.();
    again();
  }
  function takeOff(id) {
    note = '';
    ctx.setBelt(bar().map((o) => (o === id ? null : o)));
    ctx.click?.();
    again();
  }
  function toggle(id) {
    if (!has(id)) return;
    if (bar().includes(id)) return takeOff(id);
    const free = bar().indexOf(null);
    if (free >= 0) return put(id, free);
    on = id;
    note = 'All nine places are taken. Drag it onto the one it should replace.';
    ctx.click?.();
    again();
  }

  const placeAt = (x, y) => {
    const el = document.elementFromPoint(x, y)?.closest('[data-place]');
    return el ? Number(el.dataset.place) : -1;
  };
  const mark = (n) => root.querySelectorAll('.place').forEach((el, i) => el.classList.toggle('over', i === n));

  function grab(e, id, from) {
    if (e.button !== 0 || !has(id)) return;
    drag = { id, from, x: e.clientX, y: e.clientY, ghost: null };
    e.preventDefault(); // no text is marked and no picture dragged by the browser itself
  }
  window.addEventListener('pointermove', (e) => {
    if (!drag) return;
    if (!drag.ghost) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
      drag.ghost = h('div', { class: 'gcard ghost' }, weaponPicture(drag.id), h('b', {}, WEAPONS[drag.id].name));
      root.append(drag.ghost);
      root.classList.add('dragging');
      root.querySelectorAll(`[data-gun="${drag.id}"]`).forEach((el) => el.classList.add('gone'));
      tell(drag.id);
    }
    drag.ghost.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%) rotate(-2deg)`;
    mark(placeAt(e.clientX, e.clientY));
  });
  const drop = (e) => {
    if (!drag) return;
    const d = drag;
    drag = null;
    root.classList.remove('dragging');
    if (!d.ghost) {
      if (e.type === 'pointerup') toggle(d.id);
      return;
    }
    d.ghost.remove();
    const place = e.type === 'pointerup' ? placeAt(e.clientX, e.clientY) : -1;
    if (place >= 0 && place !== d.from) put(d.id, place);
    else if (place < 0 && d.from >= 0 && e.type === 'pointerup') takeOff(d.id);
    else again();
  };
  window.addEventListener('pointerup', drop);
  window.addEventListener('pointercancel', drop);

  /** What makes a card or a place answer to the hand and to the keys. */
  const live = (el, id, from) => {
    el.addEventListener('pointerdown', (e) => grab(e, id, from));
    el.addEventListener('click', (e) => {
      if (e.detail !== 0) return; // the mouse is heard above; this is Enter on it
      toggle(id);
      root.querySelector(`.gcard[data-gun="${id}"]`)?.focus({ focusVisible: true });
    });
    for (const what of ['mouseenter', 'focus']) el.addEventListener(what, () => !drag && tell(id));
    return el;
  };

  const lies = (id) => ctx.levels.find((l) => l.pickups?.some((p) => p.kind === `weapon-${id}`)) ?? null;

  function card(id, level) {
    const W = WEAPONS[id];
    if (!has(id)) {
      const where = lies(id);
      const here = !!level && where === level;
      const el = h('div', { class: `gcard dark${here ? ' here' : ''}` }, weaponPicture(id), h('div', {}, h('b', {}, W.name), h('span', {}, here ? 'It lies in this level' : where ? `Found in ${where.name.replace(/^The /, 'the ')}` : 'Not found yet')));
      el.addEventListener('mouseenter', () => !drag && tell(id));
      return el;
    }
    const n = bar().indexOf(id);
    return live(h('button', { class: `gcard${n >= 0 ? ' on' : ''}`, 'data-gun': id, 'aria-pressed': String(n >= 0) },
      weaponPicture(id), h('div', {}, h('b', {}, W.name), h('span', {}, WORDS[id][0])), n >= 0 ? h('kbd', {}, cap(n)) : null), id, -1);
  }

  const pips = (n) => h('i', { class: 'pips5' }, Array.from({ length: 5 }, (_, i) => h('i', { class: i < n ? 'on' : '' })));
  /** The line over the bar: what the card under the hand does. */
  function telling() {
    const W = WEAPONS[on];
    const [, one, two] = WORDS[on];
    const s = strengths(on);
    const kind = AMMO[W.ammo];
    const many = !W.ammo || W.ammo === 'knife' ? null : kind?.max ? `${W.mag} ${kind.name.toLowerCase()} in it` : `${W.mag} at the most`;
    return h('div', { class: 'tells' },
      h('div', { class: 'who' }, h('b', {}, W.name), h('span', {}, note || many || '\u00a0')),
      h('div', { class: 'does' }, h('kbd', {}, keyOf(ctx.settings.keys, 'fire')), h('span', {}, one)),
      h('div', { class: 'does' }, h('kbd', {}, keyOf(ctx.settings.keys, 'alt')), h('span', {}, two)),
      h('div', { class: 'strong' }, h('span', {}, 'Harm'), pips(s.harm), h('span', {}, 'Speed'), pips(s.speed), h('span', {}, 'Reach'), pips(s.reach)));
  }
  function tell(id) {
    if (on === id && !note) return;
    on = id;
    note = '';
    root.querySelector('.tells')?.replaceWith(telling());
  }

  /** `level`: the one he is on his way to, or null (he looks at his rack at home). `back()`, `go()`. */
  function page(level, back, go) {
    if (!has(on)) on = bar().find(Boolean) ?? 'revolver';
    const kind = Object.fromEntries(WEAPON_KINDS.map((k) => [k.id, k]));
    const places = bar().map((id, i) => {
      const el = h(id ? 'button' : 'div', { class: `place${id ? ' full' : ''}`, 'data-place': i, ...(id ? { 'data-gun': id, 'aria-label': `${WEAPONS[id].name}, on ${cap(i)}` } : {}) },
        h('kbd', {}, cap(i)), id ? weaponPicture(id) : null, h('b', {}, id ? WEAPONS[id].name : ''));
      return id ? live(el, id, i) : el;
    });
    return h('div', { class: 'arms' },
      h('header', {}, pick('Back', back, 'small'), head('Choose your weapons'), h('p', {}, level ? h('b', {}, level.name) : null, 'Drag a card to a number below, or click it.')),
      h('div', { class: 'panel wall' }, COLUMNS.map((ids) => h('section', {}, ids.flatMap((k) => [h('h3', {}, kind[k].name), ...kind[k].of.map((id) => card(id, level))])))),
      telling(),
      h('footer', { class: 'panel' }, h('div', { class: 'places' }, places), pick(level ? 'Start' : 'Done', go, 'first at held')));
  }

  return {
    page,
    /** A key while the page is up. True when it was for this page: a number puts the card under the hand on that place. */
    key(e) {
      const slot = /^slot([1-9])$/.exec(actionFor(ctx.settings.keys, e.code) ?? '');
      if (slot && Number(slot[1]) <= CARRY && has(on)) {
        const typed = root.contains(document.activeElement) && document.activeElement.dataset.gun;
        put(on, Number(slot[1]) - 1);
        if (typed) root.querySelector(`.gcard[data-gun="${on}"]`)?.focus({ focusVisible: true });
        return true;
      }
      if ((e.code === 'Delete' || e.code === 'Backspace') && bar().includes(on)) {
        takeOff(on);
        return true;
      }
      return false;
    },
  };
}
