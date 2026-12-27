// The sheets of paper over the picture: the title, the list of levels, how to play, the settings, the pause, and
// the two cards a level ends in. Plain HTML; the game hands it what to show and what to do on a click.
// Every word here is a stand-in until Robin names it (docs/names.md).

import { DIFFICULTY } from '../data/enemies.js';
import { WEAPONS } from '../data/weapons.js';

const KEYS = [
  ['W A S D', 'Walk'],
  ['Mouse', 'Look'],
  ['Mouse 1', 'Fire. With a thing in your arms: throw it'],
  ['Mouse 2', "The gun's second way: fan the hammer, aim the rifle, both barrels, look through the glass, throw the knife. With a thing in your arms: put it down"],
  ['R / Mouse 4', 'Reload'],
  ['E', 'Use: doors. Pick a thing up, put it down: a crate, a chair, a bottle, a lamp, a bag, a hat'],
  ['W into a cart', 'Push it: it rolls along its length and stops a ball'],
  ['Space', 'Jump'],
  ['Shift', 'Sneak: slow and silent'],
  ['Ctrl / C', 'Crouch: low, quiet and steady'],
  ['1 to 6 / Wheel', 'Six-shooter, repeater, coach gun, sawn-off, buffalo rifle, knife'],
  ['Q', 'The gun you held before'],
  ['B', 'A test: the guns on the beat of a drum. Off, in time, locked'],
  ['Esc', 'Pause'],
];

function clock(seconds) {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (v !== false && v !== null && v !== undefined) el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) if (kid !== null && kid !== undefined && kid !== false) el.append(kid);
  return el;
}

/**
 * ctx: { title, levels, save(), settings, canResume(), start(index), resume(), restart(), leave(),
 *        set(key, value), click() }
 */
export function makeMenu(root, ctx) {
  let screen = null;
  let back = 'title';
  let data = null;

  const button = (text, fn, cls = '') => h('button', { class: cls, onclick: () => (ctx.click?.(), fn()) }, text);
  const rule = () => h('div', { class: 'rule' });
  const stars = (n, of) => Array.from({ length: of }, (_, i) => h('i', { class: `star${i < n ? ' on' : ''}` }));
  const sheet = (cls, ...kids) => h('div', { class: `sheet ${cls}` }, ...kids);

  const SCREENS = {
    title: () =>
      sheet(
        '',
        h('div', { class: 'sub' }, 'A western in levels'),
        h('h1', {}, ctx.title),
        h('div', { class: 'sub', style: 'margin-top:10px' }, 'Working title · first build'),
        rule(),
        button('Play', () => show('levels')),
        h('div', {}, button('How to play', () => show('how', 'title'), 'plain small'), button('Settings', () => show('settings', 'title'), 'plain small')),
        h('p', { class: 'note' }, 'The game takes the mouse and the whole screen while you play. Esc gives them back.'),
      ),

    levels: () => {
      const save = ctx.save();
      const cards = ctx.levels.map((level, i) => {
        const best = save.levels[level.id];
        const line = best?.cleared ? `Cleared · best time ${clock(best.bestTime)} · best bounty $${best.bestBounty}` : 'Not cleared yet';
        const boss = level.enemies?.find((e) => e.id === level.goal?.enemy)?.name;
        return h(
          'div',
          { class: 'level', onclick: () => (ctx.click?.(), ctx.start(i)) },
          h('div', { class: 'n' }, `${level.trial ? 'A trial · ' : ''}${ctx.skyName(level)}`),
          h('div', { class: 't' }, level.name),
          h('div', { class: 'b' }, level.brief),
          h('div', { class: 's' }, boss ? h('b', {}, `Wanted: ${boss} · `) : '', line),
        );
      });
      const pick = h(
        'div',
        { class: 'pick' },
        h('span', {}, 'How hard the outlaws hit and how well they shoot'),
        Object.entries(DIFFICULTY).map(([id, d]) => h('button', { class: `small plain${ctx.settings.difficulty === id ? ' on' : ''}`, onclick: () => (ctx.set('difficulty', id), show('levels')) }, d.name)),
      );
      return sheet('wide', h('h2', {}, 'Wanted'), h('div', { class: 'sub' }, 'Pick a job'), h('div', { class: 'levels' }, cards), rule(), pick, button('Back', () => show('title'), 'plain small'));
    },

    how: () =>
      sheet(
        '',
        h('h2', {}, 'How to play'),
        h('p', {}, 'Every level has a wanted man, deep inside it, and three gold stars. Bring him down and find all three, in any order, and the level is cleared.'),
        h('table', { class: 'keys' }, KEYS.map(([k, what]) => h('tr', {}, h('td', {}, k), h('td', {}, what)))),
        h('p', { class: 'note' }, 'An outlaw who has not noticed you takes half as much again from your shot. A head is worth more than a chest. Running is heard; Shift is not.'),
        button('Back', () => show(back), 'plain small'),
      ),

    settings: () => {
      const s = ctx.settings;
      const row = (label, input, val) => [h('label', {}, label), input, h('div', { class: 'val' }, val ?? '')];
      const slider = (key, min, max, step, fmt) => {
        const val = h('div', { class: 'val' }, fmt(s[key]));
        const input = h('input', { type: 'range', min, max, step, value: s[key] });
        input.addEventListener('input', () => {
          ctx.set(key, Number(input.value));
          val.textContent = fmt(s[key]);
        });
        return [input, val];
      };
      const check = (key) => {
        const input = h('input', { type: 'checkbox' });
        input.checked = s[key];
        input.addEventListener('change', () => ctx.set(key, input.checked));
        return input;
      };
      const quality = h('select', {}, ['low', 'medium', 'high'].map((q) => h('option', { value: q, selected: s.quality === q }, q[0].toUpperCase() + q.slice(1))));
      quality.addEventListener('change', () => {
        ctx.set('quality', quality.value);
        show('settings');
      });
      const beat = h('select', {}, ['Off', 'In time', 'Locked to the drum'].map((name, i) => h('option', { value: i, selected: s.beat === i }, name)));
      beat.addEventListener('change', () => ctx.set('beat', Number(beat.value)));
      const [sens, sensVal] = slider('sensitivity', 0.2, 3, 0.05, (v) => v.toFixed(2));
      const [fov, fovVal] = slider('fov', 70, 115, 1, (v) => `${v}°`);
      const [vol, volVal] = slider('volume', 0, 1, 0.05, (v) => `${Math.round(v * 100)}%`);
      return sheet(
        '',
        h('h2', {}, 'Settings'),
        h(
          'div',
          { class: 'set' },
          h('label', {}, 'Mouse speed'), sens, sensVal,
          h('label', {}, 'Width of view'), fov, fovVal,
          h('label', {}, 'Sound'), vol, volVal,
          ...row('Picture', quality, ctx.qualityNow !== s.quality ? 'next start' : ''),
          ...row('Mouse up looks down', check('invertY')),
          ...row('Whole screen while playing', check('fullscreen')),
          ...row('Guns on the beat (a test)', beat, 'key B'),
        ),
        ctx.qualityNow !== s.quality ? h('p', { class: 'note' }, 'The picture setting takes hold when the game is opened again (F5).') : null,
        button('Back', () => show(back), 'plain small'),
      );
    },

    pause: () =>
      sheet(
        '',
        h('h2', {}, 'Paused'),
        h('div', { class: 'sub' }, ctx.levelName()),
        button('Back to it', () => ctx.resume()),
        h('div', {}, button('Start the level again', () => ctx.restart(), 'plain small'), button('Leave', () => ctx.leave(), 'plain small')),
        h('div', {}, button('How to play', () => show('how', 'pause'), 'plain small'), button('Settings', () => show('settings', 'pause'), 'plain small')),
      ),

    cleared: () => {
      const s = data.stats;
      const acc = s.shots ? Math.round((100 * s.hits) / s.shots) : 0;
      const [gun, men] = Object.entries(s.guns).sort((a, b) => b[1] - a[1])[0] ?? [];
      const rows = [
        ['Time', `${clock(s.time)}${s.time <= data.par ? '  (under par)' : `  (par ${clock(data.par)})`}`],
        data.boss && s.bossAt !== null ? [`${data.boss} fell at`, clock(s.bossAt)] : null,
        ['Outlaws down', `${s.kills} of ${data.outlaws}`],
        ['Shots fired', String(s.shots)],
        ['Shots that hit', `${acc}%`],
        ['Head shots', String(s.headshots)],
        s.longest ? ['Longest shot', `${Math.round(s.longest)} m`] : null,
        gun ? ['Best gun', `${WEAPONS[gun].name}, ${men} ${men === 1 ? 'man' : 'men'}`] : null,
        ['Things broken', String(s.smashed)],
        data.secrets ? ['Hidden places', `${s.secrets} of ${data.secrets}`] : null,
        ['Health lost', String(Math.round(s.damageTaken))],
      ].filter(Boolean);
      return sheet(
        '',
        h('div', { class: 'sub' }, data.name),
        h('h2', {}, 'Level cleared'),
        data.stars ? h('div', { class: 'won' }, stars(s.stars, data.stars)) : null,
        h('div', { class: 'bounty' }, `$${s.bounty}`),
        h('div', { class: 'sub' }, data.best ? 'Your best bounty here' : 'Bounty'),
        h('div', { class: 'stats' }, rows.flatMap(([a, b]) => [h('div', {}, a), h('div', {}, b)])),
        rule(),
        button('Choose a level', () => ctx.leave()),
        h('div', {}, button('Play it again', () => ctx.restart(), 'plain small')),
      );
    },

    dead: () =>
      sheet(
        '',
        h('div', { class: 'sub' }, data.name),
        h('h2', {}, data.fell ? 'Left behind' : 'You fell'),
        h('p', {}, data.fell ? `The train went on without you, with ${data.left} ${data.left === 1 ? 'outlaw' : 'outlaws'} still on it.` : `${data.left} ${data.left === 1 ? 'outlaw' : 'outlaws'} still standing after ${clock(data.time)}.`),
        data.stars ? h('p', {}, stars(data.found, data.stars), ` ${data.found} of ${data.stars} gold stars found`) : null,
        rule(),
        button('Try again', () => ctx.restart()),
        h('div', {}, button('Levels', () => ctx.leave(), 'plain small')),
      ),
  };

  function show(name, from) {
    if (from) back = from;
    screen = name;
    root.replaceChildren(SCREENS[name]());
    root.hidden = false;
    root.classList.toggle('clear', false);
  }

  window.addEventListener('keydown', (e) => {
    if (e.code !== 'Escape' || root.hidden) return;
    if (screen === 'how' || screen === 'settings') show(back);
    else if (screen === 'levels') show('title');
  });

  return {
    get screen() {
      return root.hidden ? null : screen;
    },
    show(name, d = null) {
      data = d ?? data;
      show(name);
    },
    hide() {
      root.hidden = true;
      screen = null;
    },
  };
}
