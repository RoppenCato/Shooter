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
import { hand, handRoom, line, standing, star, wall } from './print.js';

// The wanted men engraved, one picture each (Virgil, AD); a man whose picture is not there yet is only named.
const MEN = Object.fromEntries(Object.entries(import.meta.glob('../../assets/menu/men/*.webp', { eager: true, import: 'default', query: '?url' })).map(([p, url]) => [p.match(/([^/]+)\.webp$/)[1], url]));
const picture = (man) => (man ? (MEN[man.id === 'boss' ? 'crane' : man.id] ?? null) : null);
const hat = (man) => man.type === 'quill' || man.id === 'quill'; // his picture goes up to the top; in the others there is air over the hat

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
  /** A drawn thing as an element. */
  const art = (svg, cls = '') => {
    const t = document.createElement('template');
    t.innerHTML = svg;
    if (cls) t.content.firstChild.classList.add(...cls.split(' '));
    return t.content.firstChild;
  };
  const read = (text) => h('span', { class: 'sr' }, text); // the words for who reads the page and not the picture
  const head = (text, look, tag = 'h2') => h(tag, { class: 'head' }, read(text), art(line(text, look)));
  const rule = (w, two = true) => h('i', { class: two ? 'rule two' : 'rule', style: `width:${w / 16}em` });
  /** Moves the hand to a line. A line that is `held` keeps a hand of its own. */
  const point = (b) => {
    if (!b.classList.contains('pick')) return;
    for (const o of root.querySelectorAll('.pick.at')) if (!o.classList.contains('held')) o.classList.remove('at');
    b.classList.add('at');
  };
  /**
   * A line of a bill that can be pressed. The hand points at one of them: the line stands back to make room for it, in blue.
   * It goes where the mouse or the arrow keys go, and Enter presses the line it points at.
   */
  const pick = (text, look, fn, cls = '') => {
    const b = h('button', { class: `pick ${cls}`, style: `height:${look.cap / 16}em`, onclick: press(fn) }, read(text), art(line(text, look), 'off'), h('span', { class: 'on', style: `gap:${(look.cap * 0.2 + 6) / 16}em` }, art(hand(look.cap)), art(line(text, { ...look, fit: look.fit ? look.fit - handRoom(look.cap) : 0 }))));
    b.addEventListener('mouseenter', () => {
      b.focus({ preventScroll: true }); // the mouse and the keys move the same hand
      point(b);
    });
    b.addEventListener('focus', () => point(b));
    return b;
  };
  /** A bill on the wall, torn off from `top` to `foot`; what is printed on it is `w` wide. */
  const bill = (cls, [top, foot, w], tear, ...kids) => h('div', { class: `posted ${cls}` }, art(wall(top, foot, tear)), h('div', { class: 'print', style: `width:${w / 16}em` }, kids));
  const card = (cls, ...kids) => h('aside', { class: `card ${cls}` }, h('i', { class: 'nail' }), kids);
  const word = (text, fn, cls = '') => h('button', { class: `word ${cls}`, onclick: press(fn) }, text);
  const stars = (n, of, cls = '') => h('span', { class: `stars ${cls}`, 'aria-label': `${n} of ${of} gold stars` }, Array.from({ length: of }, (_, i) => art(star(i < n))));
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

  const TAB = { mouse: 'slab', keys: 'fork', sound: 'block', picture: 'wedge', game: 'slab' }; // each heading in letters of its own

  const SCREENS = {
    title: () => {
      const i = next();
      const level = ctx.levels[i];
      const any = Object.keys(ctx.save().levels).length > 0;
      const man = boss(level);
      const src = picture(man);
      const wide = src ? 400 : 560; // he stands beside the lines; without him they are a little wider
      const where = `${level.name}, ${ctx.skyName(level)}`;
      const small = { face: 'slabThin', cap: 25, fit: wide };
      return bill('front', [1064, 846, 800], { man: src && standing(src, hat(man)) },
        h('p', { class: 'top' }, read(''), art(line(`${number(ctx.levels.length)} places, ${number(ctx.levels.filter(boss).length)} wanted men, one six-shooter`, { ...small, fit: 800 }))),
        head(ctx.title, { face: 'tall', cap: 300, fit: 800 }, 'h1'),
        rule(800),
        h('nav', {},
          pick(any && !allDone() ? 'Continue' : 'Ride out', { face: 'wide', cap: 92, fit: 800 }, () => ctx.start(i), 'at'),
          h('p', { class: 'under' }, read(where), art(line(where.length > 30 ? level.name : where, small))),
          man ? h('p', { class: 'under' }, read(`${man.name}, ${money(worth(man))}`), art(line(`${man.name}, ${money(worth(man))}`, small))) : null,
          rule(wide, false),
          pick('Levels', { face: 'tall', cap: 104, fit: wide }, () => show('levels')),
          pick('Settings', { face: 'fork', cap: 74, fit: wide }, () => show('settings', 'title')),
          pick('How to play', { face: 'block', cap: 66, fit: wide }, () => show('how', 'title'))),
        rule(wide),
        h('p', { class: 'foot-line' }, art(line(`Printed in ${ctx.levels[0].name}`, { ...small, cap: 19 }))));
    },

    levels: () => {
      const save = ctx.save();
      picked ??= next();
      if (!ctx.levels[picked]) picked = 0;
      const faces = ['fork', 'slab', 'block', 'tall', 'wedge', 'blockThin'];
      const list = ctx.levels.map((level, i) => {
        const best = save.levels[level.id];
        const look = { face: faces[i % faces.length], cap: 50, fit: 500 };
        return h('button', { class: `job${i === picked ? ' on' : ''}${best?.cleared ? ' done' : ''}`, 'aria-pressed': String(i === picked), onclick: press(() => (picked === i ? ctx.start(i) : ((picked = i), show('levels'), root.querySelectorAll('.job')[i].focus()))) },
          read(level.name),
          h('span', { class: 'name' }, i === picked ? [art(hand(50)), art(line(level.name, { ...look, fit: 500 - handRoom(50) }))] : art(line(level.name, look))),
          h('span', { class: 'who' }, h('b', {}, boss(level)?.name ?? ''), stars(best?.stars ?? 0, level.goal.stars)));
      });
      const level = ctx.levels[picked];
      const man = boss(level);
      const src = picture(man);
      const best = save.levels[level.id];
      const easy = h('p', { class: 'note' }, HOW_HARD[ctx.settings.difficulty]);
      const how = Object.entries(DIFFICULTY).map(([id, d]) => h('button', { class: `chip${ctx.settings.difficulty === id ? ' on' : ''}`, onclick: () => {
        ctx.click?.();
        ctx.set('difficulty', id);
        how.forEach((c, k) => c.classList.toggle('on', Object.keys(DIFFICULTY)[k] === id));
        easy.textContent = HOW_HARD[id];
      } }, d.name));
      const who = man?.name ?? level.name;
      const W = 640;
      const sum = man ? money(worth(man)) : '';
      const page = bill('jobs', [1000, 900, 790], { seed: 22, bow: -26, wave: 14 },
        head(`${number(ctx.levels.length)} wanted men`, { face: 'tall', cap: 140, fit: 790 }),
        rule(790),
        h('div', { class: 'shelf' }, list),
        rule(790),
        pick('Back', { face: 'block', cap: 40 }, () => show('title')));
      page.append(card('wanted',
        head(best?.cleared ? 'Paid' : 'Wanted', { face: best?.cleared ? 'wide' : 'fork', cap: 118, fit: W }, 'div'),
        rule(W),
        src
          ? h('div', { class: 'man' }, h('img', { src, alt: '', class: hat(man) ? 'hat' : false }), h('div', {}, read(who), who.split(' ').map((w) => art(line(w, { face: 'slab', cap: 56, fit: 330 }))), art(line(sum, { face: 'tall', cap: 118, fit: 330 }), 'sum')))
          : h('div', { class: 'man alone' }, read(who), art(line(who, { face: 'slab', cap: 62, fit: W })), sum ? art(line(sum, { face: 'tall', cap: 120, fit: W * 0.62 }), 'sum') : null),
        h('p', { class: 'where' }, `${level.name}. ${ctx.skyName(level)}`),
        h('p', {}, level.brief),
        level.goal.said ? h('p', { class: 'said' }, level.goal.said) : null,
        h('div', { class: 'ledger two' },
          entry('Gold stars', stars(best?.stars ?? 0, level.goal.stars)),
          entry('Best time', best?.bestTime ? clock(best.bestTime) : 'none'),
          entry('Hardest', best?.on ? DIFFICULTY[best.on].name : 'none'),
          entry('Most money', best?.bestBounty ? money(best.bestBounty) : 'none')),
        h('div', { class: 'hard' }, h('div', { class: 'chips' }, how), easy),
        pick('Ride out', { face: 'wide', cap: 66, fit: W }, () => ctx.start(picked), 'at held')));
      return page;
    },

    how: () => {
      const k = ctx.settings.keys;
      const keys = (...ids) => ids.flatMap((id) => keysOf(k, id)).map((n) => h('kbd', {}, n));
      const said = (ids, text) => h('div', { class: 'told' }, h('div', {}, keys(...ids)), h('p', {}, text));
      return bill('sheet how', [1590, 1500, 1390], { seed: 32, bow: 20 },
        head('How to play', { face: 'tall', cap: 130, fit: 760 }),
        rule(1390),
        h('div', { class: 'cols' },
          h('div', {},
            h('p', { class: 'big' }, 'Every place has one wanted man and three gold stars. Bring him down, find the stars, and the job is paid. The order is yours.'),
            h('p', {}, 'A man who has not seen you is hurt half as much again. The head counts for more than the chest.'),
            h('p', {}, 'They hear you run and they hear you shoot. They do not hear you sneak.'),
            h('p', {}, 'Boards and stone stop a ball. Canvas and paper do not. Push a cart and it goes with you.'),
            h('p', {}, 'Rounds lie about, and the men you bring down leave theirs. Walk over them.')),
          h('div', {},
            h('div', { class: 'told' }, h('div', {}, keys('fwd', 'left', 'back', 'right').filter((_, i) => i % 2 === 0)), h('p', {}, 'Walk')),
            said(['fire'], 'Shoot. With a thing in your arms: throw it'),
            said(['alt'], "The gun's other way: fan the hammer, bring up the sights, fire both barrels, throw the knife"),
            said(['reload'], 'Load'),
            said(['use'], 'Open and shut. Pick a thing up, put it down'),
            said(['jump'], 'Jump'),
            said(['sneak'], 'Sneak: slow, and not heard'),
            said(['crouch'], 'Crouch: low, steady, and small'),
            said(['revolver', 'rifle', 'shotgun', 'sawnoff', 'longrifle', 'knife'], 'Your guns, and the wheel goes through them'),
            said(['last'], 'The gun you had before'),
            h('div', { class: 'told' }, h('div', {}, h('kbd', {}, 'Esc')), h('p', {}, 'Stop a while. It also gives the mouse back')))),
        pick('Back', { face: 'block', cap: 40 }, () => show(back), 'at'));
    },

    settings: () => {
      const p = PAGES.find((o) => o.id === page);
      const put = p.keys ? () => (ctx.set('keys', startKeys()), (said = ''), show('settings')) : () => {
        for (const r of p.rows) if (r.key) ctx.set(r.key, DEFAULTS[r.key]);
        show('settings');
      };
      const W = p.keys ? 1390 : 880;
      return bill(`sheet set${p.keys ? ' keys' : ''}`, p.keys ? [1590, 1500, W] : [1090, 990, W], { seed: 12, bow: 20 },
        head('Settings', { face: 'tall', cap: 130, fit: 620 }),
        h('div', { class: 'tabs', role: 'tablist' }, PAGES.map((o) => h('button', { class: `tab${o.id === page ? ' on' : ''}`, role: 'tab', 'aria-selected': String(o.id === page), onclick: press(() => ((page = o.id), (waiting = null), (said = ''), show('settings'), root.querySelector('.tab.on').focus())) }, read(o.name), art(line(o.name, { face: TAB[o.id], cap: 34 }))))),
        h('div', { class: 'rows' }, p.keys ? keyRows() : p.rows.map(row)),
        h('div', { class: 'foot' }, pick('Back', { face: 'block', cap: 40 }, () => show(back), 'at'), word('Put this page back as it was', put)));
    },

    pause: () => {
      const now = ctx.now();
      const page = bill('pause', [856, 700, 640], { seed: 22, bow: -30, wave: 14 },
        head('Paused', { face: 'tall', cap: 250, fit: 640 }),
        rule(640),
        h('nav', {},
          pick('Back to it', { face: 'wide', cap: 84, fit: 640 }, () => ctx.resume(), 'at'),
          rule(560, false),
          pick('Start again', { face: 'fork', cap: 78, fit: 560 }, () => ctx.restart()),
          pick('Settings', { face: 'tall', cap: 98, fit: 560 }, () => show('settings', 'pause')),
          pick('How to play', { face: 'block', cap: 72, fit: 560 }, () => show('how', 'pause')),
          pick('Leave', { face: 'wide', cap: 80, fit: 560 }, () => ctx.leave())),
        rule(560));
      page.append(card('ticket',
        head(now.name, { face: now.name.length > 13 ? 'tall' : 'fork', cap: 54, fit: 456 }),
        h('p', { class: 'goal' }, now.goal),
        rule(456),
        h('div', { class: 'so-far' },
          h('div', {}, read(clock(now.time)), art(line(clock(now.time), { face: 'tall', cap: 100 })), h('p', {}, `A quick man needs ${clock(now.par)}`)),
          h('div', {}, now.stars ? stars(now.found, now.stars) : null, h('p', {}, `${number(now.left)} ${now.left === 1 ? 'outlaw' : 'outlaws'} left`), h('p', {}, now.hard)))));
      return page;
    },

    cleared: () => {
      const s = data.stats;
      const acc = s.shots ? Math.round((100 * s.hits) / s.shots) : 0;
      const [gun, men] = Object.entries(s.guns).sort((a, b) => b[1] - a[1])[0] ?? [];
      const after = ctx.levels.findIndex((l) => l.name === data.name) + 1;
      const page = bill('sheet paid', [900, 800, 700], { seed: 22, bow: 20 },
        head('Paid in full', { face: 'tall', cap: 150, fit: 700 }),
        rule(700),
        h('p', { class: 'big' }, data.boss ? `For ${data.boss}, of ${data.name.replace(/^The /, 'the ')}, and ${data.outlaws > 1 ? 'the men with him' : 'no one else'}` : data.name),
        h('div', { class: 'sum' }, read(money(s.bounty)), art(line(money(s.bounty), { face: 'wide', cap: 96, fit: 420 })), stars(s.stars, data.stars)),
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
        rule(700),
        ctx.levels[after] ? pick(`On to ${ctx.levels[after].name}`, { face: 'slabThin', cap: 62, fit: 700 }, () => ctx.start(after), 'at') : pick('Levels', { face: 'wide', cap: 66, fit: 700 }, () => ctx.leave(), 'at'),
        h('div', { class: 'foot' },
          pick('Do it again', { face: 'block', cap: 40 }, () => ctx.restart()),
          ctx.levels[after] ? pick('Levels', { face: 'slab', cap: 40 }, () => ctx.leave()) : null));
      const man = ctx.levels[after - 1] ? boss(ctx.levels[after - 1]) : null;
      const src = picture(man);
      if (src) page.append(card('receipt', h('img', { src, alt: '', class: hat(man) ? 'hat' : false }), h('b', { class: 'stamp' }, art(line('Paid', { face: 'block', cap: 90 })))));
      return page;
    },

    dead: () => {
      const [a, b] = data.fell ? ['Left', 'behind'] : ['Here lies', 'a stranger'];
      return bill('grave', [1000, 830, 760], { seed: 12 },
        head(a, { face: 'slabThin', cap: 84, fit: 760 }),
        head(b, { face: 'tall', cap: 250, fit: 760 }, 'div'),
        rule(760),
        h('p', { class: 'big' }, data.fell ? 'The train went on without you.' : `${data.name}, after ${clock(data.time)}.`),
        h('p', { class: 'big' }, `${number(data.left)} ${data.left === 1 ? 'outlaw' : 'outlaws'} still standing.`),
        data.stars ? h('p', { class: 'found' }, stars(data.found, data.stars)) : null,
        rule(760, false),
        h('nav', {},
          pick('Get up', { face: 'wide', cap: 110, fit: 760 }, () => ctx.restart(), 'at'),
          pick('Levels', { face: 'fork', cap: 78, fit: 560 }, () => ctx.leave())),
        rule(560));
    },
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
    if (e.code === 'Enter' && !root.contains(on)) {
      e.preventDefault();
      root.querySelector('.pick.at')?.click();
      return;
    }
    if (!step || (on?.type === 'range' && (e.code === 'ArrowLeft' || e.code === 'ArrowRight'))) return;
    const all = [...root.querySelectorAll('button:not(:disabled), input')];
    if (!all.length) return;
    e.preventDefault();
    // From where the focus is, or else from the line the hand points at.
    const i = all.indexOf(root.contains(on) ? on : root.querySelector('.pick.at'));
    const to = all[i < 0 ? 0 : (i + step + all.length) % all.length];
    to.focus({ focusVisible: true });
    point(to);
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
