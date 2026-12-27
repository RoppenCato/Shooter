// Everything that is read when the game is not running: the title, the wanted men, how to play, the settings, the pause,
// and the two sheets a level ends in. Plain HTML; the game hands it what to show and what to do on a click. How it looks
// is ui.css. The words are in docs/names.md.
//
// The keyboard works everywhere: the arrows go from one thing to the next, Enter presses it, Esc goes back.

import { WEAPONS } from '../data/weapons.js';
import { DIFFICULTY, ENEMIES } from '../data/enemies.js';
import { ACTIONS, bind, keyless, keyName, keysOf, mayBind, sameKey, startKeys } from '../game/keys.js';
import { DEFAULTS, RANGE } from '../game/settings.js';
import { HOW_HARD, PAGES } from './settings-pages.js';

function clock(seconds) {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
const money = (n) => `$${Math.round(n).toLocaleString('en-US')}`;
const NUMBER = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
const number = (n) => NUMBER[n] ?? String(n);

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
 * ctx: { title, levels, save(), settings, qualityNow, skyName(level), now(), start(index), resume(), restart(),
 *        leave(), set(key, value), act(name), click(), again() }
 */
export function makeMenu(root, ctx) {
  let screen = null;
  let back = 'title'; // where the settings and how to play go back to
  let data = null; // what the last sheet (cleared, dead) was told
  let page = 'mouse';
  let picked = null; // which level is looked at in the list
  let waiting = null; // { id, place }: a key is about to be pressed for this
  let said = ''; // a line under the keys: what the last change took away

  const press = (fn) => () => (ctx.click?.(), fn());
  const word = (text, fn, cls = '') => h('button', { class: `word ${cls}`, onclick: press(fn) }, text);
  const stars = (n, of, cls = '') => h('span', { class: `stars ${cls}`, 'aria-label': `${n} of ${of} gold stars` }, Array.from({ length: of }, (_, i) => h('i', { class: `star${i < n ? ' on' : ''}` })));
  const boss = (level) => level.enemies.find((e) => e.id === level.goal.enemy) ?? null;
  const worth = (man) => man.bounty ?? ENEMIES[man.type].bounty;
  const next = () => Math.max(0, ctx.levels.findIndex((l) => !ctx.save().levels[l.id]?.cleared));
  const allDone = () => ctx.levels.every((l) => ctx.save().levels[l.id]?.cleared);
  /** A line of a ledger: a name, dots, a number. */
  const entry = (a, b, cls = '') => h('div', { class: `entry ${cls}` }, h('span', {}, a), h('i'), h('b', {}, b));

  // One row of a settings page
  function row(r) {
    const s = ctx.settings;
    const label = h('label', { for: `set-${r.key ?? r.act}` }, r.name, r.hint ? h('small', {}, r.hint) : null);
    if (r.act) {
      let sure = false;
      const b = h('button', { class: 'chip', id: `set-${r.act}` }, r.word);
      b.addEventListener('click', () => {
        ctx.click?.();
        if (r.sure && !sure) {
          sure = true;
          b.textContent = r.sure;
          b.classList.add('hot');
          return;
        }
        ctx.act(r.act);
        if (r.sure) {
          sure = false;
          b.classList.remove('hot');
          b.textContent = 'Forgotten';
          b.disabled = true;
        }
      });
      return h('div', { class: 'row' }, label, h('div', { class: 'ctl' }, b));
    }
    if (r.slide) {
      const [min, max] = RANGE[r.key];
      const val = h('b', { class: 'val' }, r.say(s[r.key]));
      const input = h('input', { type: 'range', id: `set-${r.key}`, min, max, step: r.slide, value: s[r.key] });
      const fill = () => input.style.setProperty('--at', `${(100 * (s[r.key] - min)) / (max - min)}%`);
      fill();
      input.addEventListener('input', () => {
        ctx.set(r.key, Number(input.value));
        val.textContent = r.say(s[r.key]);
        fill();
      });
      return h('div', { class: 'row' }, label, h('div', { class: 'ctl' }, input, val));
    }
    const choices = r.on ? [[false, r.on[0]], [true, r.on[1]]] : r.pick;
    const note = r.note ? h('small', { class: 'note' }, r.note(s[r.key])) : null;
    const again = r.late ? h('small', { class: 'note' }) : null;
    const late = () => {
      if (!again) return;
      const wait = ctx.qualityNow !== s[r.key];
      again.replaceChildren(...(wait ? ['Takes hold when the game is opened again. ', h('button', { class: 'link', onclick: press(ctx.again) }, 'Do it now')] : []));
    };
    late();
    const chips = choices.map(([v, text]) =>
      h('button', { class: `chip${s[r.key] === v ? ' on' : ''}`, onclick: () => {
        ctx.click?.();
        ctx.set(r.key, v);
        chips.forEach((c, i) => c.classList.toggle('on', choices[i][0] === v));
        if (note) note.textContent = r.note(v);
        late();
      } }, text),
    );
    chips[0].id = `set-${r.key}`;
    return h('div', { class: 'row' }, label, h('div', { class: 'ctl' }, h('div', { class: 'chips' }, chips), note, again));
  }

  // The keys: two places for each thing you can do
  function keyRows() {
    const s = ctx.settings;
    const heads = [...new Set(ACTIONS.map((a) => a[3]))];
    const cap = (id, place) => {
      const on = waiting?.id === id && waiting.place === place;
      const code = s.keys[id][place];
      return h('button', { class: `cap${on ? ' on' : ''}${code ? '' : ' none'}`, 'data-key': `${id}:${place}`, onclick: () => {
        ctx.click?.();
        waiting = { id, place };
        said = '';
        show('settings');
      } }, on ? 'Press a key' : code ? keyName(code) : '–');
    };
    const lost = keyless(s.keys);
    const bare = lost.length ? `No key for: ${lost.map((id) => ACTIONS.find((a) => a[0] === id)[1].toLowerCase()).join(', ')}.` : '';
    return [
      h('div', { class: 'keycols' }, heads.map((head) => h('div', {}, h('h3', {}, head), ACTIONS.filter((a) => a[3] === head).map(([id, name]) => h('div', { class: `row key${lost.includes(id) ? ' lost' : ''}` }, h('label', {}, name), h('div', { class: 'ctl' }, cap(id, 0), cap(id, 1))))))),
      h('p', { class: 'note' }, waiting ? 'Press the key or the mouse button. Backspace leaves it empty, Esc lets it be.' : said || bare || 'Press a field, then the key you want there.'),
    ];
  }
  function give(code) {
    const { id, place } = waiting;
    waiting = null;
    if (code !== undefined) {
      const { keys, from } = bind(ctx.settings.keys, id, place, code);
      ctx.set('keys', keys);
      said = from ? `${keyName(code)} was taken from "${ACTIONS.find((a) => a[0] === from)[1].toLowerCase()}".` : '';
    }
    show('settings');
    root.querySelector(`[data-key="${id}:${place}"]`)?.focus({ focusVisible: true });
  }

  const SCREENS = {
    title: () => {
      const i = next();
      const level = ctx.levels[i];
      const any = Object.keys(ctx.save().levels).length > 0;
      const man = boss(level);
      return h('div', { class: 'front' },
        h('h1', {}, ctx.title),
        h('nav', {},
          word(`${allDone() || !any ? 'Ride into' : 'Ride on to'} ${level.name}`, () => ctx.start(i), 'first'),
          man ? h('p', { class: 'under' }, `Wanted there: ${man.name}, ${money(worth(man))}`) : null,
          word('The wanted men', () => show('levels')),
          word('Settings', () => show('settings', 'title')),
          word('How to play', () => show('how', 'title'))));
    },

    levels: () => {
      const save = ctx.save();
      picked ??= next();
      if (!ctx.levels[picked]) picked = 0;
      const list = ctx.levels.map((level, i) => {
        const best = save.levels[level.id];
        return h('button', { class: `job${i === picked ? ' on' : ''}${best?.cleared ? ' done' : ''}`, onclick: press(() => (picked === i ? ctx.start(i) : ((picked = i), show('levels'), root.querySelectorAll('.job')[i].focus()))) },
          h('b', {}, level.name), h('span', {}, boss(level)?.name ?? ''), stars(best?.stars ?? 0, level.goal.stars));
      });
      const level = ctx.levels[picked];
      const man = boss(level);
      const best = save.levels[level.id];
      const easy = h('p', { class: 'note' }, HOW_HARD[ctx.settings.difficulty]);
      const how = Object.entries(DIFFICULTY).map(([id, d]) => h('button', { class: `chip${ctx.settings.difficulty === id ? ' on' : ''}`, onclick: () => {
        ctx.click?.();
        ctx.set('difficulty', id);
        how.forEach((c, k) => c.classList.toggle('on', Object.keys(DIFFICULTY)[k] === id));
        easy.textContent = HOW_HARD[id];
      } }, d.name));
      return h('div', { class: 'jobs' },
        h('div', { class: 'list' }, h('h2', {}, 'The wanted men'), h('div', { class: 'shelf' }, list), word('Back', () => show('title'), 'small')),
        h('article', { class: 'bill', 'data-level': level.id },
          h('div', { class: 'wanted' }, best?.cleared ? 'Paid' : 'Wanted'),
          man ? h('h2', {}, man.name) : h('h2', {}, level.name),
          man ? h('div', { class: 'reward' }, money(worth(man))) : null,
          h('p', { class: 'where' }, h('b', {}, level.name), `. ${ctx.skyName(level)}.`),
          h('p', {}, level.brief),
          level.goal.said ? h('p', { class: 'said' }, level.goal.said) : null,
          h('div', { class: 'ledger' },
            entry('Gold stars', stars(best?.stars ?? 0, level.goal.stars)),
            entry('Best time', best?.bestTime ? clock(best.bestTime) : 'none yet'),
            entry('Most money', best?.bestBounty ? money(best.bestBounty) : 'none yet'),
            best?.on ? entry('Hardest', DIFFICULTY[best.on].name) : null),
          h('div', { class: 'chips' }, how),
          easy,
          word('Ride out', () => ctx.start(picked), 'go')));
    },

    how: () => {
      const k = ctx.settings.keys;
      const keys = (...ids) => ids.flatMap((id) => keysOf(k, id)).map((n) => h('kbd', {}, n));
      const line = (ids, text) => h('div', { class: 'line' }, h('div', {}, keys(...ids)), h('p', {}, text));
      return h('div', { class: 'paper how' },
        h('h2', {}, 'How to play'),
        h('div', { class: 'cols' },
          h('div', {},
            h('p', { class: 'big' }, 'Every place has one wanted man and three gold stars. Bring him down, find the stars, and the job is paid. The order is yours.'),
            h('p', {}, 'A man who has not seen you is hurt half as much again. The head counts for more than the chest.'),
            h('p', {}, 'They hear you run and they hear you shoot. They do not hear you sneak.'),
            h('p', {}, 'Boards and stone stop a ball. Canvas and paper do not. Push a cart and it goes with you.'),
            h('p', {}, 'Rounds lie about, and the men you bring down leave theirs. Walk over them.')),
          h('div', {},
            h('div', { class: 'line' }, h('div', {}, keys('fwd', 'left', 'back', 'right').filter((_, i) => i % 2 === 0)), h('p', {}, 'Walk')),
            line(['fire'], 'Shoot. With a thing in your arms: throw it'),
            line(['alt'], "The gun's other way: fan the hammer, bring up the sights, fire both barrels, throw the knife"),
            line(['reload'], 'Load'),
            line(['use'], 'Open and shut. Pick a thing up, put it down'),
            line(['jump'], 'Jump'),
            line(['sneak'], 'Sneak: slow, and not heard'),
            line(['crouch'], 'Crouch: low, steady, and small'),
            line(['revolver', 'rifle', 'shotgun', 'sawnoff', 'longrifle', 'knife'], 'Your guns, and the wheel goes through them'),
            line(['last'], 'The gun you had before'),
            h('div', { class: 'line' }, h('div', {}, h('kbd', {}, 'Esc')), h('p', {}, 'Stop a while. It also gives the mouse back')))),
        word('Back', () => show(back), 'small'));
    },

    settings: () => {
      const p = PAGES.find((o) => o.id === page);
      const put = p.keys ? () => (ctx.set('keys', startKeys()), (said = ''), show('settings')) : () => {
        for (const r of p.rows) if (r.key) ctx.set(r.key, DEFAULTS[r.key]);
        show('settings');
      };
      return h('div', { class: `paper set${p.keys ? ' wide' : ''}` },
        h('h2', {}, 'Settings'),
        h('div', { class: 'tabs', role: 'tablist' }, PAGES.map((o) => h('button', { class: `tab${o.id === page ? ' on' : ''}`, role: 'tab', 'aria-selected': String(o.id === page), onclick: press(() => ((page = o.id), (waiting = null), (said = ''), show('settings'), root.querySelector('.tab.on').focus())) }, o.name))),
        h('div', { class: 'rows' }, p.keys ? keyRows() : p.rows.map(row)),
        h('div', { class: 'foot' }, word('Back', () => show(back), 'small'), word('Put this page back as it was', put, 'small quiet')));
    },

    pause: () => {
      const now = ctx.now();
      return h('div', { class: 'front pause' },
        h('h2', {}, now.name),
        h('nav', {},
          word('Back to it', () => ctx.resume(), 'first'),
          word('Start again', () => ctx.restart()),
          word('Settings', () => show('settings', 'pause')),
          word('How to play', () => show('how', 'pause')),
          word('Leave', () => ctx.leave())),
        h('aside', { class: 'slip' },
          h('p', { class: 'big' }, now.goal),
          h('div', { class: 'ledger' },
            now.stars ? entry('Gold stars', stars(now.found, now.stars)) : null,
            entry('Outlaws left', String(now.left)),
            entry('Time', clock(now.time)),
            entry('The outlaws', now.hard))));
    },

    cleared: () => {
      const s = data.stats;
      const acc = s.shots ? Math.round((100 * s.hits) / s.shots) : 0;
      const [gun, men] = Object.entries(s.guns).sort((a, b) => b[1] - a[1])[0] ?? [];
      const after = ctx.levels.findIndex((l) => l.name === data.name) + 1;
      return h('div', { class: 'paper paid' },
        h('h2', {}, 'Paid in full'),
        h('p', { class: 'big' }, data.boss ? `For ${data.boss}, of ${data.name.replace(/^The /, 'the ')}, and ${data.outlaws > 1 ? 'the men with him' : 'no one else'}` : data.name),
        h('div', { class: 'sum' }, money(s.bounty), stars(s.stars, data.stars)),
        data.best ? h('p', { class: 'best' }, 'More than you ever got here') : null,
        h('div', { class: 'ledger' },
          entry('Time', clock(s.time), s.time <= data.par ? 'good' : ''),
          entry('A quick man needs', clock(data.par)),
          data.boss && s.bossAt !== null ? entry(`${data.boss} fell at`, clock(s.bossAt)) : null,
          entry('Outlaws down', `${s.kills} of ${data.outlaws}`),
          entry('Shots fired', String(s.shots)),
          entry('Shots that hit', `${acc}%`),
          entry('Hits to the head', String(s.headshots)),
          s.longest ? entry('Longest shot', `${Math.round(s.longest)} m`) : null,
          gun ? entry('Busiest gun', `${WEAPONS[gun].name}, ${men} ${men === 1 ? 'man' : 'men'}`) : null,
          entry('Things broken', String(s.smashed)),
          data.secrets ? entry('Hidden places', `${s.secrets} of ${data.secrets}`) : null,
          entry('Health lost', String(Math.round(s.damageTaken)))),
        h('div', { class: 'foot' },
          ctx.levels[after] ? word(`Ride on to ${ctx.levels[after].name}`, () => ctx.start(after), 'go') : word('The wanted men', () => ctx.leave(), 'go'),
          word('Do it again', () => ctx.restart(), 'small'),
          ctx.levels[after] ? word('The wanted men', () => ctx.leave(), 'small quiet') : null));
    },

    dead: () =>
      h('div', { class: 'front grave' },
        h('h2', {}, data.fell ? 'Left behind' : 'Here lies a stranger'),
        h('p', { class: 'big' }, data.fell ? 'The train went on without you.' : `${data.name}, after ${clock(data.time)}.`),
        h('p', {}, `${number(data.left)} ${data.left === 1 ? 'outlaw' : 'outlaws'} still standing.`),
        data.stars ? h('p', { class: 'found' }, stars(data.found, data.stars)) : null,
        h('nav', {}, word('Get up and try again', () => ctx.restart(), 'first'), word('The wanted men', () => ctx.leave()))),
  };

  function show(name, from) {
    if (from) back = from;
    if (name !== 'settings') waiting = null;
    const same = screen === name;
    const at = same ? root.querySelector('.rows')?.scrollTop : 0;
    screen = name;
    root.className = `on-${name}`;
    root.replaceChildren(SCREENS[name]());
    root.hidden = false;
    document.body.classList.add('still'); // the words of the game itself make room
    if (same && at) root.querySelector('.rows').scrollTop = at;
  }

  // A key for the Keys page is caught before anything else hears it.
  window.addEventListener('keydown', (e) => {
    if (!waiting || root.hidden) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (e.code === 'Escape') give();
    else if (e.code === 'Backspace' || e.code === 'Delete') give(null);
    else if (mayBind(sameKey(e.code))) give(sameKey(e.code));
  }, true);
  window.addEventListener('mousedown', (e) => {
    if (!waiting || root.hidden) return;
    // The first button also presses what is on the page: on another field it means that field.
    if (e.button === 0 && e.target.closest?.('button')) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    give(`Mouse${e.button}`);
  }, true);

  window.addEventListener('keydown', (e) => {
    if (root.hidden) return;
    if (e.code === 'Escape') {
      if (screen === 'how' || screen === 'settings') show(back);
      else if (screen === 'levels') show('title');
      return;
    }
    const step = { ArrowDown: 1, ArrowUp: -1, ArrowRight: 1, ArrowLeft: -1 }[e.code];
    const on = document.activeElement;
    if (!step || (on?.type === 'range' && (e.code === 'ArrowLeft' || e.code === 'ArrowRight'))) return;
    const all = [...root.querySelectorAll('button:not(:disabled), input')];
    if (!all.length) return;
    e.preventDefault();
    const i = all.indexOf(on);
    all[i < 0 ? 0 : (i + step + all.length) % all.length].focus({ focusVisible: true });
  });

  return {
    get screen() {
      return root.hidden ? null : screen;
    },
    show(name, d = null) {
      if (name !== 'levels') data = d ?? data;
      if (name === 'levels') picked = d;
      show(name);
    },
    hide() {
      waiting = null;
      root.hidden = true;
      document.body.classList.remove('still');
      screen = null;
    },
  };
}
