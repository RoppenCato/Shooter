// Everything that is read when the game is not running: the title, the levels, how to play, the settings, the pause, and
// the two pages a level ends in. All of it hangs as painted boards on two chains, in the style of the town's own signs
// (Robin, 2026-12-27: "Do something more clean. Wooden, western."). Plain HTML; the game hands it what to show and what to
// do on a click. The boards are pictures (assets/menu/signs, painted by tools/boards), the words on them live letters;
// how it looks is ui.css. The words are in docs/names.md.
//
// The way through it (Robin, 2026-12-28: "Its like theres 2 menus overlapping somehow. You need to streamline it."; the answer is
// "mine"): one main menu. Its first board plays, and says which level; the ranch is a place one can go to, by its own name, and no second
// menu: there are its board and its rack, and Esc offers what it offers in any level. Every way out says where it goes.
//
// The keyboard works everywhere: the arrows go from one thing to the next, Enter presses it, Esc goes back.

import { AMMO, CARRY, WEAPONS } from '../data/weapons.js';
import { owned } from '../sim/progress.js';
import { WORDS } from './weapon-words.js';
import { DIFFICULTY, ENEMIES } from '../data/enemies.js';
import { ACTIONS, bind, keyless, keyName, keyOf, keysOf, mayBind, sameKey, startKeys } from '../game/keys.js';
import { DEFAULTS, RANGE } from '../game/settings.js';
import { HOW_HARD, PAGES } from './settings-pages.js';
import titleBoard from '../../assets/menu/title/long-gone.webp';

// Every board is fetched and unpacked as the game opens, so no page is ever seen with its words and not its wood. They are
// kept in a list because a browser throws away a picture nobody holds.
const BOARDS = Object.values(import.meta.glob('../../assets/menu/signs/*.webp', { eager: true, import: 'default', query: '?url' })).map((src) => {
  const img = Object.assign(new Image(), { src });
  img.decode().catch(() => {}); // a board that will not come is only not there
  return img;
});

// The wanted men engraved, one picture each (Virgil, AD); a man whose picture is not there yet is only named.
const MEN = Object.fromEntries(Object.entries(import.meta.glob('../../assets/menu/men/*.webp', { eager: true, import: 'default', query: '?url' })).map(([p, url]) => [p.match(/([^/]+)\.webp$/)[1], url]));
const picture = (man) => (man ? (MEN[man.id === 'boss' ? 'crane' : man.id] ?? null) : null);
const hat = (man) => man.type === 'quill' || ['quill', 'pell', 'tarr'].includes(man.id); // their pictures go up to the top; in the others there is air over the hat

function clock(seconds) {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
const money = (n) => `$${Math.round(n).toLocaleString('en-US')}`;
const NUMBER = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
const number = (n) => NUMBER[n] ?? String(n);
const FELL = { train: ['Left behind', 'The train went on without you.'], edge: ['Over the edge', 'It was a long way down.'] }; // who fell out of the level, and off what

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
 * ctx: { title, levels, save(), settings, qualityNow, skyName(level), now(), start(index), home() (to the ranch), atHome(),
 *        resume(), restart(), leave() (to the main menu), parked() (the level he left), goOn() (with it), setBelt(ids), set(key, value), act(name), click(), knock(), again() }
 */
export function makeMenu(root, ctx) {
  root.boards = BOARDS;
  let screen = null;
  let back = 'title'; // where the settings and how to play go back to
  let data = null; // what the last sheet (cleared, dead) was told
  let page = 'mouse';
  let picked = null; // which level is looked at in the list
  let gun = null; // which weapon is looked at on the belt's page
  let cameFrom = 'levels'; // the page the belt goes back to
  let going = null; // the level he is on his way to: the belt's page rides out to it; null when he only looks at his rack
  let waiting = null; // { id, place }: a key is about to be pressed for this
  let said = ''; // a line under the keys: what the last change took away

  const press = (fn) => () => (ctx.click?.(), fn());
  /** Turns a board to its painted side, blue and gold. A board that is `held` keeps it. */
  const point = (b) => {
    if (!b.classList.contains('pick')) return;
    for (const o of root.querySelectorAll('.pick.at')) if (!o.classList.contains('held')) o.classList.remove('at');
    b.classList.add('at');
  };
  /**
   * A board that can be pressed. One of them is painted: the one the mouse or the arrow keys stand on, and Enter presses it.
   * `under`: a small line beneath the word.
   */
  const pick = (text, fn, cls = '', under = null) => {
    const b = h('button', { class: `pick ${cls}${under && !cls.includes('first') ? ' two' : ''}`, onclick: press(fn) }, h('span', {}, text), under ? h('small', {}, under) : null);
    b.addEventListener('mouseenter', () => {
      b.focus({ preventScroll: true }); // the mouse and the keys move the same mark
      point(b);
    });
    b.addEventListener('focus', () => point(b));
    return b;
  };
  /** Boards under each other on two chains that come down from over the screen. */
  const hang = (cls, ...kids) => h('div', { class: `hang ${cls}` }, h('i', { class: 'chain' }), h('i', { class: 'chain' }), ...kids);
  const head = (text) => h('h2', { class: 'head' }, text);
  const word = (text, fn, cls = '') => h('button', { class: `word ${cls}`, onclick: press(fn) }, text);
  const stars = (n, of, cls = '') => h('span', { class: `stars ${cls}`, 'aria-label': `${n} of ${of} gold stars` }, Array.from({ length: of }, (_, i) => h('i', { class: `star${i < n ? ' on' : ''}` })));
  /** Off to a level: by way of the belt, when there is something to choose. */
  const ride = (i) => {
    if (owned(ctx.save()).length < 2) return ctx.start(i);
    cameFrom = screen;
    going = i;
    gun = null;
    show('belt');
  };
  const boss = (level) => level.enemies.find((e) => e.id === level.goal.enemy) ?? null;
  const worth = (man) => man.bounty ?? ENEMIES[man.type].bounty;
  const next = () => Math.max(0, ctx.levels.findIndex((l) => !ctx.save().levels[l.id]?.cleared));
  const allDone = () => ctx.levels.every((l) => ctx.save().levels[l.id]?.cleared);
  /** A line of a ledger: a name, dots, a number. */
  const entry = (a, b, cls = '') => h('div', { class: `entry ${cls}` }, h('span', {}, a), h('i'), h('b', {}, b));
  const portrait = (man) => {
    const src = picture(man);
    return src ? h('img', { src, alt: '', class: hat(man) ? 'hat' : false }) : null;
  };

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
      const left = ctx.parked();
      const i = next();
      const level = ctx.levels[i];
      const man = boss(level);
      const to = (l, m) => `${l.name}${m ? `: ${m.name}, ${money(worth(m))}` : ''}`;
      return hang('front',
        h('h1', {}, h('img', { src: titleBoard, alt: ctx.title })),
        left ? pick('Go on', () => ctx.goOn(), 'first at', `${left.name}, where you left it`)
          : allDone() ? pick('Play', () => show('levels'), 'first at', 'Every one of them is paid. Pick any') : pick('Play', () => ride(i), 'first at', to(level, man)),
        pick('Levels', () => show('levels')),
        ctx.hasHome ? pick('Your ranch', () => ctx.home()) : null,
        pick('Settings', () => show('settings', 'title')),
        pick('How to play', () => show('how', 'title')));
    },

    levels: () => {
      const save = ctx.save();
      picked ??= next();
      if (!ctx.levels[picked]) picked = 0;
      const list = ctx.levels.map((level, i) => h('button', { class: `job${i === picked ? ' on' : ''}`, 'aria-pressed': String(i === picked), onclick: () => {
        if (picked === i) {
          ctx.click?.();
          return ride(i);
        }
        (ctx.knock ?? ctx.click)?.(); // his knuckle on the board
        picked = i;
        show('levels');
        root.querySelectorAll('.job')[i].focus();
      } },
        h('span', {}, level.name), stars(save.levels[level.id]?.stars ?? 0, level.goal.stars)));
      const level = ctx.levels[picked];
      const man = boss(level);
      const best = save.levels[level.id];
      const mine = owned(save);
      const lies = Object.keys(WORDS).filter((id) => !mine.includes(id) && level.pickups?.some((p) => p.kind === `weapon-${id}`)).map((id) => WEAPONS[id].name);
      const easy = h('p', { class: 'note' }, HOW_HARD[ctx.settings.difficulty]);
      const how = Object.entries(DIFFICULTY).map(([id, d]) => h('button', { class: `chip${ctx.settings.difficulty === id ? ' on' : ''}`, onclick: () => {
        ctx.click?.();
        ctx.set('difficulty', id);
        how.forEach((c, k) => c.classList.toggle('on', Object.keys(DIFFICULTY)[k] === id));
        easy.textContent = HOW_HARD[id];
      } }, d.name));
      return h('div', { class: 'pair' },
        hang('jobs', head('Levels'), list, pick('Back', () => (ctx.atHome() ? ctx.resume() : ctx.leave()), 'small')),
        hang('wanted', h('article', { class: 'card' },
          h('h3', {}, best?.cleared ? 'Paid' : 'Wanted'),
          h('div', { class: 'man' }, portrait(man), h('div', {}, h('b', {}, man?.name ?? level.name), man ? h('em', {}, money(worth(man))) : null, h('span', {}, level.name), h('span', {}, ctx.skyName(level)))),
          h('p', {}, level.brief),
          level.goal.said ? h('p', { class: 'said' }, level.goal.said) : null,
          lies.length ? h('p', { class: 'lies' }, 'To be found there: ', h('b', {}, lies.join(', '))) : null, // the weapons of this level he does not have yet
          best?.cleared ? h('div', { class: 'ledger two' },
            entry('Best time', best.bestTime ? clock(best.bestTime) : 'none'),
            entry('Most money', best.bestBounty ? money(best.bestBounty) : 'none')) : null,
          h('div', { class: 'hard' }, h('div', { class: 'chips' }, how), easy)),
        pick('Ride out', () => ride(picked), 'at held')));
    },

    // What goes along (Robin, 2026-12-27: "before each level you would choose a loadout"). The knife is always on 1; a
    // weapon he presses takes the next free number, and pressed again it stays at home.
    belt: () => {
      const save = ctx.save();
      const belt = save.belt;
      const all = owned(save);
      gun ??= belt[0] ?? all[0];
      const cap = (n) => h('kbd', {}, keyOf(ctx.settings.keys, `slot${n}`));
      const full = belt.length >= CARRY;
      const rows = all.map((id) => {
        const n = belt.indexOf(id);
        const b = h('button', { class: `job gun${n >= 0 ? ' on' : ''}${n < 0 && full ? ' none' : ''}`, 'data-gun': id, 'aria-pressed': String(n >= 0), onclick: press(() => {
          if (n < 0 && full) return;
          ctx.setBelt(n >= 0 ? belt.filter((o) => o !== id) : [...belt, id]);
          gun = id;
          show('belt');
          root.querySelector(`[data-gun="${id}"]`).focus({ preventScroll: true });
        }) }, h('span', {}, WEAPONS[id].name), n >= 0 ? cap(n + 2) : null);
        const look = () => {
          if (gun === id) return;
          gun = id;
          root.querySelector('.told-gun').replaceWith(told());
        };
        b.addEventListener('mouseenter', look);
        b.addEventListener('focus', look);
        return b;
      });
      const told = () => {
        const W = WEAPONS[gun];
        const [what, one, two] = WORDS[gun];
        const kind = AMMO[W.ammo];
        const too = all.filter((id) => id !== gun && WEAPONS[id].ammo === W.ammo).map((id) => WEAPONS[id].name.toLowerCase());
        return h('article', { class: 'card told-gun' },
          h('h3', {}, W.name),
          h('p', { class: 'what' }, what),
          h('div', { class: 'ways' }, h('kbd', {}, keyOf(ctx.settings.keys, 'fire')), h('p', {}, one), h('kbd', {}, keyOf(ctx.settings.keys, 'alt')), h('p', {}, two)),
          kind?.max ? h('p', { class: 'takes' }, h('b', {}, kind.name), too.length ? ` It shares them with the ${too.length > 1 ? `${too.slice(0, -1).join(', the ')} and the ${too[too.length - 1]}` : too[0]}.` : ' No other gun of yours takes them.') : null);
      };
      const level = going === null ? null : ctx.levels[going];
      return h('div', { class: 'pair' },
        hang('belt', head('Your belt'),
          h('div', { class: `guns${all.length > 5 ? ' two' : ''}` },
            h('div', { class: 'job gun on fixed' }, h('span', {}, WEAPONS.knife.name), cap(1)),
            rows),
          h('p', { class: 'room' }, full ? `The knife and ${number(CARRY).toLowerCase()} more is all you can carry. Press one to leave it at home.` : `Room for ${number(CARRY - belt.length).toLowerCase()} more.`),
          pick('Back', () => (level ? show(cameFrom) : ctx.resume()), 'small')),
        hang('wanted', told(), level ? pick('Ride out', () => ctx.start(going), 'first at held', `To ${level.name.replace(/^The /, 'the ')}`) : pick('That will do', () => ctx.resume(), 'at held')));
    },

    how: () => {
      const k = ctx.settings.keys;
      const keys = (...ids) => ids.flatMap((id) => keysOf(k, id)).map((n) => h('kbd', {}, n));
      const said = (ids, text) => h('div', { class: 'told' }, h('div', {}, keys(...ids)), h('p', {}, text));
      return hang('sheet how', head('How to play'),
        h('div', { class: 'panel cols' },
          h('div', {},
            h('p', { class: 'big' }, 'Every place has one wanted man and three gold stars. Bring him down, find the stars, and the job is paid. The order is yours.'),
            h('p', {}, 'A man who has not seen you is hurt half as much again. The head counts for more than the chest.'),
            h('p', {}, 'They hear you run, a sprint from further off, and they hear you shoot. They do not hear you crouched.'),
            h('p', {}, 'Boards and stone stop a ball. Canvas and paper do not. Push a cart and it goes with you.'),
            h('p', {}, 'Rounds lie about, and the men you bring down leave theirs. Walk over them. Guns that take the same rounds share them.'),
            h('p', {}, 'A weapon you find is yours for good. Before each job you choose what goes along.')),
          h('div', {},
            h('div', { class: 'told' }, h('div', {}, keys('fwd', 'left', 'back', 'right').filter((_, i) => i % 2 === 0)), h('p', {}, 'Walk')),
            said(['fire'], 'Shoot. With a thing in your arms: throw it'),
            said(['alt'], "The gun's other way: fan the hammer, bring up the sights, fire both barrels, throw the knife"),
            said(['reload'], 'Load. Hold it: the rounds go in one by one until you let go. A shot breaks it off'),
            said(['use'], 'Open and shut. Pick a thing up, put it down'),
            said(['jump'], 'Jump'),
            said(['sprint'], 'Hold to sprint'),
            said(['crouch'], 'Crouch: low, steady, and not heard'),
            said(['slot1', 'slot2', 'slot3', 'slot4', 'slot5'], 'What hangs in your belt. The knife is on the first. The wheel goes through them all'),
            said(['last'], 'The gun you had before, and back again'),
            h('div', { class: 'told' }, h('div', {}, h('kbd', {}, 'Esc')), h('p', {}, 'Stop a while. It also gives the mouse back')))),
        pick('Back', () => show(back), 'small at'));
    },

    settings: () => {
      const p = PAGES.find((o) => o.id === page);
      const put = p.keys ? () => (ctx.set('keys', startKeys()), (said = ''), show('settings')) : () => {
        for (const r of p.rows) if (r.key) ctx.set(r.key, DEFAULTS[r.key]);
        show('settings');
      };
      return hang(`sheet set${p.keys ? ' keys' : ''}`, head('Settings'),
        h('div', { class: 'panel' },
          h('div', { class: 'tabs', role: 'tablist' }, PAGES.map((o) => h('button', { class: `tab${o.id === page ? ' on' : ''}`, role: 'tab', 'aria-selected': String(o.id === page), onclick: press(() => ((page = o.id), (waiting = null), (said = ''), show('settings'), root.querySelector('.tab.on').focus())) }, o.name))),
          h('div', { class: 'rows' }, p.keys ? keyRows() : p.rows.map(row)),
          word('Put this page back as it was', put)),
        pick('Back', () => show(back), 'small at'));
    },

    pause: () => {
      const now = ctx.now();
      if (ctx.atHome()) {
        return hang('pause', head('Your ranch'),
          pick('Stay here', () => ctx.resume(), 'at'),
          pick('Settings', () => show('settings', 'pause')),
          pick('How to play', () => show('how', 'pause')),
          pick('Main menu', () => ctx.leave()));
      }
      return h('div', { class: 'pair' },
        hang('pause', head('Paused'),
          pick('Keep playing', () => ctx.resume(), 'at'),
          pick('Start again', () => ctx.restart()),
          pick('Settings', () => show('settings', 'pause')),
          pick('How to play', () => show('how', 'pause')),
          pick('Main menu', () => ctx.leave())),
        h('aside', { class: 'card so-far' },
          h('h3', {}, now.name),
          h('p', { class: 'goal' }, now.goal),
          now.hints?.length ? h('ul', { class: 'hints' }, now.hints.map((q) => h('li', { class: q.found ? 'found' : '' }, q.hint))) : null,
          h('div', { class: 'ledger' },
            now.stars ? entry('Gold stars', stars(now.found, now.stars)) : null,
            entry('Outlaws left', String(now.left)),
            entry('Time', clock(now.time)),
            entry('A quick man needs', clock(now.par)),
            entry('The outlaws', now.hard))));
    },

    cleared: () => {
      const s = data.stats;
      const acc = s.shots ? Math.round((100 * s.hits) / s.shots) : 0;
      const [busy, men] = Object.entries(s.guns).sort((a, b) => b[1] - a[1])[0] ?? [];
      const after = ctx.levels.findIndex((l) => l.name === data.name) + 1;
      const man = ctx.levels[after - 1] ? boss(ctx.levels[after - 1]) : null;
      const face = portrait(man);
      return hang('sheet paid', head('Paid in full'),
        h('article', { class: 'card' },
          h('div', { class: 'man' },
            h('div', {},
              h('b', {}, data.boss ?? data.name),
              h('em', {}, money(s.bounty)),
              stars(s.stars, data.stars),
              data.best ? h('span', {}, 'More than you ever got here') : null),
            face ? h('div', { class: 'face' }, face, h('strong', {}, 'Paid')) : null),
          h('div', { class: 'ledger two' },
            entry('Time', clock(s.time), s.time <= data.par ? 'good' : ''),
            entry('A quick man needs', clock(data.par)),
            data.boss && s.bossAt !== null ? entry('He fell at', clock(s.bossAt)) : null,
            entry('Outlaws down', `${s.kills} of ${data.outlaws}`),
            entry('Shots fired', String(s.shots)),
            entry('Shots that hit', `${acc}%`),
            entry('Hits to the head', String(s.headshots)),
            s.longest ? entry('Longest shot', `${Math.round(s.longest)} m`) : null,
            busy ? entry('Busiest gun', `${WEAPONS[busy].name}, ${men} ${men === 1 ? 'man' : 'men'}`) : null,
            entry('Things broken', String(s.smashed)),
            data.secrets ? entry('Hidden places', `${s.secrets} of ${data.secrets}`) : null,
            entry('Health lost', String(Math.round(s.damageTaken))),
            s.falls ? entry('Got up again', s.falls === 1 ? 'once' : `${s.falls} times`) : null)),
        pick('Home to the ranch', () => ctx.home(), 'at'),
        h('div', { class: 'side' },
          ctx.levels[after] ? pick('Next level', () => ride(after), 'small') : pick('Play it again', () => ctx.restart(), 'small'),
          pick('Main menu', () => ctx.leave(), 'small')));
    },

    dead: () =>
      hang('grave',
        h('div', { class: 'panel' },
          h('h2', {}, data.fell ? FELL[data.fell][0] : 'Here lies a\u00a0stranger'),
          h('p', { class: 'big' }, data.fell ? FELL[data.fell][1] : `${data.name}, after ${clock(data.time)}`),
          h('p', {}, `${number(data.left)} ${data.left === 1 ? 'outlaw' : 'outlaws'} still standing`),
          data.stars ? stars(data.found, data.stars) : null),
        data.place ? pick('Get up', () => ctx.getUp(), 'at', 'where you last stood safe') : pick('Get up', () => ctx.restart(), 'at'),
        data.place ? pick('From the start', () => ctx.restart()) : null,
        pick('Main menu', () => ctx.leave())),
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
      else if (screen === 'levels') ctx.atHome() ? ctx.resume() : ctx.leave();
      else if (screen === 'belt') going === null ? ctx.resume() : show(cameFrom);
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
    /** What hangs on the board at his ranch, one bill for each level. */
    work: () => ctx.levels.map((l) => {
      const man = boss(l);
      return { name: man?.name ?? l.name, worth: man ? worth(man) : 0, place: l.name, picture: man ? picture(man) : null, tall: !!man && !!hat(man), paid: !!ctx.save().levels[l.id]?.cleared };
    }),
    /** The wall in his house: every weapon there is, whether he has it, whether it hangs in his belt, and where it is said to be. */
    rack: () => {
      const save = ctx.save();
      const mine = owned(save);
      return Object.keys(WORDS).map((id) => ({ id, name: WEAPONS[id].name, have: id === 'knife' || mine.includes(id), belt: id !== 'knife' && save.belt.includes(id), where: ctx.levels.find((l) => l.pickups?.some((p) => p.kind === `weapon-${id}`))?.name ?? null }));
    },
    get screen() {
      return root.hidden ? null : screen;
    },
    show(name, d = null) {
      if (name !== 'levels') data = d ?? data;
      if (name === 'levels') picked = d;
      if (name === 'belt') {
        going = null;
        gun = null;
      }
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
