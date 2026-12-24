// tour.js: the preview's timeline for the five weapons, laid on Virgil, AD's final moments, as the game would play
// his clips. Run it after tools\sfx-ogg.js (it reads each sound's loudest moment from the set's json):
//
//   node sfx/wave-2-guns/tour.js          writes sfx/wave-2-guns/_tour.json for tools\sfx-preview.js
//
// The moments are read from Virgil, AD's own files (Art Director\out\<gun>\<gun>.json, `moments` and `clips`), never
// copied here, so the tour follows them if they move. A handling sound is laid with its loudest moment ON the
// picture's moment; a shot, a hit or a click starts at its moment. Hank, SD, 2026-12-24.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..'), AD = path.join(ROOT, '..', 'Art Director', 'out');
const S = JSON.parse(fs.readFileSync(path.join(ROOT, 'out', 'wave-2-guns', 'game', 'wave-2-guns.json'), 'utf8')).sounds;
const art = (g) => { const j = JSON.parse(fs.readFileSync(path.join(AD, g, g + '.json'), 'utf8')); const len = {};
  for (const c of (Array.isArray(j.clips) ? j.clips : Object.entries(j.clips).map(([name, c]) => ({ name, ...c })))) len[c.name] = c.duration || c.seconds || c.length;
  return { m: j.moments, len }; };
const FALL = JSON.parse(fs.readFileSync(path.join(ROOT, 'out', 'wave-1-hits', 'game', 'wave-1-hits.json'), 'utf8')).sounds.outlaw_fall.gain;   // the body's fall, at its own gain
const ev = [], r3 = (x) => Math.round(x * 1000) / 1000;
const pk = (name, v) => { const d = S[name]; if (!d) throw new Error('no sound ' + name); return (Array.isArray(d.peak_ms) ? d.peak_ms[v - 1] : d.peak_ms || 0) / 1000; };
const lay = (t, name, v, g) => { const s = r3(t - pk(name, v)); if (s < 0) throw new Error(name + ' would start before the tour'); ev.push([s, name, v, g || 1]); };   // its loudest moment on t
const at = (t, name, v, g) => { if (!S[name]) throw new Error('no sound ' + name); ev.push([r3(t), name, v, g || 1]); };                                              // its start on t

// ---- the repeater, from 0.5 s --------------------------------------------------------------------------------
const R = art('rifle');
lay(0.5 + R.m.draw.home, 'rifle_draw', 1);                                   // drawn: the lever worked as it comes up
const fire = (T, v, lv) => { at(T, 'rifle_shot', v); lay(T + R.m.fire.lever, 'rifle_lever_down', lv || v); lay(T + R.m.fire.home, 'rifle_lever_up', lv || v); };
fire(1.4, 1); fire(2.02, 2); fire(2.64, 3);                                  // three shots, 0.62 s apart (the game's beat)
at(4.0, 'rifle_dry', 1);                                                     // empty: the click, and the lever tried once
lay(4.0 + R.m.dry.shut - (R.m.fire.home - R.m.fire.lever), 'rifle_lever_down', 2, 0.8); lay(4.0 + R.m.dry.shut, 'rifle_lever_up', 2, 0.8);
{ const T = 4.7; lay(T + R.m.reloadStart.ready, 'rifle_start', 1);            // the reload: rolled over, four rounds, the hand home
  const first = T + R.len.reloadStart; for (let i = 0; i < 4; i++) lay(first + i * R.len.reloadRound + R.m.reloadRound.seat, 'rifle_round', i + 1);
  lay(first + 4 * R.len.reloadRound + R.m.reloadEnd.home, 'rifle_end', 1); }
at(7.7, 'rifle_aim', 1); fire(8.2, 2, 3);                                    // to the shoulder, and a shot from there
at(9.6, 'rifle_near', 1); at(10.3, 'rifle_near', 2); at(11.2, 'rifle_far', 1); at(12.8, 'rifle_far', 3);

// ---- the coach gun, from 15 s --------------------------------------------------------------------------------
const G = art('shotgun');
lay(15.0 + G.m.draw.cocked, 'shotgun_draw', 1);
const breakOpen = (T, m, gun, two, v) => {                                    // a reload of one of the two shotguns
  lay(T + m.open, gun + '_open', two ? 2 : 1);
  if (two) { lay(T + m.in, 'shotgun_shell', 1); lay(T + m.in2, 'shotgun_shell', 2); } else lay(T + m.in, 'shotgun_shell', 1);
  lay(T + m.shut, gun + '_shut', v); lay(T + m.cocked, 'shotgun_cock', v); };
at(15.9, 'shotgun_shot', 1); breakOpen(16.5, G.m.reloadOne, 'shotgun', false, 2);     // one barrel, and one shell put back
at(18.3, 'shotgun_shot', 2); at(18.6, 'shotgun_shot', 3); at(19.2, 'shotgun_dry', 1); // right, left, and a click on nothing
breakOpen(19.8, G.m.reload, 'shotgun', true, 1);                                      // both shells
at(21.7, 'shotgun_both', 1);                                                          // both barrels at once
at(23.4, 'shotgun_near', 1); at(24.0, 'shotgun_near', 2); at(24.9, 'shotgun_far', 1); at(26.4, 'shotgun_far', 2);

// ---- the sawn-off, from 29 s ---------------------------------------------------------------------------------
const W = art('sawnoff');
lay(29.0 + W.m.draw.cocked, 'sawnoff_draw', 1);
at(29.8, 'sawnoff_shot', 1); at(30.0, 'sawnoff_shot', 3);                             // the two barrels 0.2 s apart
breakOpen(31.0, W.m.reload, 'sawnoff', true, 1);
at(32.7, 'sawnoff_both', 1);
breakOpen(33.8, W.m.reload, 'sawnoff', true, 2);
at(35.4, 'sawnoff_shot', 2);
at(36.4, 'sawnoff_near', 1); at(37.0, 'sawnoff_near', 3); at(37.8, 'sawnoff_far', 2); at(39.1, 'sawnoff_far', 3);

// ---- the buffalo rifle, from 41.5 s --------------------------------------------------------------------------
const B = art('longrifle');
lay(41.5 + B.m.draw.cocked, 'sniper_draw', 1);
const load = (T, v) => { lay(T + B.m.reload.lever, 'sniper_open', 1); lay(T + B.m.reload.in, 'sniper_round', v); lay(T + B.m.reload.home, 'sniper_shut', v); lay(T + B.m.reload.cocked, 'sniper_cock', v); };
at(42.4, 'sniper_aim', 1); at(42.65, 'sniper_breath', 1); at(43.8, 'sniper_shot', 1); load(46.3, 1);
at(48.4, 'sniper_aim', 1); at(48.65, 'sniper_breath', 2); at(49.8, 'sniper_shot', 2); load(52.3, 2);
at(54.2, 'sniper_shot', 3);
at(56.8, 'sniper_dry', 1); lay(56.8 + B.m.dry.shut, 'sniper_cock', 1);                // empty: the click, the hammer drawn again
at(57.7, 'sniper_near', 1); at(59.3, 'sniper_far', 1); at(62.5, 'sniper_far', 2);

// ---- the knife, from 66.5 s ----------------------------------------------------------------------------------
const N = art('knife'), OUT = 0.12;                                                   // the blade is out of its leather 0.12 s into `draw` (Virgil, AD's film)
lay(66.5 + OUT, 'knife_draw', 1);
const slash = (T, v, hit) => { lay(T + N.m.fire.slash, 'knife_slash', v); if (hit) at(T + N.m.fire.slash + 0.01, 'knife_cut', v); };
slash(67.3, 1); slash(67.8, 3); slash(68.7, 2, true); slash(69.4, 1, true);           // two in the air, two that cut
const fly = (T, v, flight, land, lv) => { lay(T + N.m.alt.gone, 'knife_throw', v); at(T + N.m.alt.gone + flight, land, lv); lay(T + N.len.alt + OUT, 'knife_draw', 1); };
fly(70.5, 1, 0.43, 'knife_stuck_wood', 1); fly(72.1, 2, 0.40, 'knife_stuck_man', 1);  // thrown: 21 m a second, so 9 m is 0.43 s
fly(73.7, 3, 0.51, 'knife_clatter', 1); fly(75.3, 1, 0.33, 'knife_stuck_wood', 3);
slash(76.7, 3, true);
// what the knife meets besides a man (asked for by Wade, GD): a wall of wood, a wall of stone, the dirt, taken back,
// and a man cut from behind who never saw it: the cut, his quiet end in place of the cry, and his body landing
// (the game's own outlaw_fall, from the first hits, 0.6 s after).
const wall = (T, v, name) => { lay(T + N.m.fire.slash, 'knife_slash', v); at(T + N.m.fire.slash + 0.01, name, v); };
wall(77.7, 1, 'knife_wall_wood'); wall(78.3, 2, 'knife_wall_wood'); wall(79.1, 1, 'knife_wall_stone'); wall(79.7, 3, 'knife_wall_stone');
lay(80.5 + N.m.alt.gone, 'knife_throw', 2); at(80.5 + N.m.alt.gone + 0.38, 'knife_stuck_dirt', 1); at(81.9, 'pickup_knife', 1);
lay(82.5 + N.m.alt.gone, 'knife_throw', 3); at(82.5 + N.m.alt.gone + 0.45, 'knife_stuck_dirt', 3); at(83.9, 'pickup_knife', 2);
{ const T = 84.8; slash(T, 2, true); at(T + N.m.fire.slash + 0.05, 'outlaw_died_quiet', 1); ev.push([r3(T + N.m.fire.slash + 0.6), 'out/wave-1-hits/outlaw_fall_1.wav', 1, FALL]); }
{ const T = 86.6; slash(T, 1, true); at(T + N.m.fire.slash + 0.05, 'outlaw_died_quiet', 2); ev.push([r3(T + N.m.fire.slash + 0.6), 'out/wave-1-hits/outlaw_fall_2.wav', 1, FALL]); }

ev.sort((a, b) => a[0] - b[0]);
fs.writeFileSync(path.join(__dirname, '_tour.json'), '[' + ev.map((e) => JSON.stringify(e)).join(',\n ') + ']\n');
const end = (e) => e[0] + (S[e[1]] ? S[e[1]].seconds[e[2] - 1] : 0.5);
for (const [name, from, to] of [['the repeater', 0, 14.8], ['the coach gun', 14.8, 28.8], ['the sawn-off', 28.8, 41.3], ['the buffalo rifle', 41.3, 66.3], ['the knife', 66.3, 99]]) {
  const mine = ev.filter((e) => e[0] >= from && e[0] < to); const last = Math.max(...mine.map(end));
  console.log(`${name.padEnd(18)} ${mine.length} sounds, ${mine[0][0].toFixed(2)} to ${last.toFixed(2)} s${last > to && to < 99 ? '   RUNS INTO THE NEXT' : ''}`);
}
console.log(ev.length + ' sounds in the tour');
