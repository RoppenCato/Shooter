// The snow over a town on a cliff, and what lies in it. A slide: a bell or a blast lets the snow go high up, and it comes
// down over the streets under it, over the edge and away. Who stands under a roof is safe. And bear traps: iron jaws in
// the snow that hold who steps in them. Pure, as the rest of the rules; the numbers are Wade, GD's ("mine").
//
// A level says "slides": [{ id, x: [west, east], way: [[north, south, height], ...] (the ledges it comes over, from the top
// down), text }] and "traps": [{ at: [x, z], y }]. In the game: g.slides[i] = { state: 'still' | 'coming' | 'running' |
// 'over', t, front (how far south it has come) }, g.traps[i] = { x, y, z, set }.
// Events pushed: slide { id, what: 'crack' | 'run' | 'over', x, y, z, text }, trap { x, y, z, by: 'player' | 'shot' }.

import { raycast, moveBody } from './collide.js';
import { springOpen } from './doors.js';
import { DIFFICULTY } from '../data/enemies.js';
import { DRIFT, SLIDE, TRAP } from '../data/snow.js';

export const makeSlides = (level) => level.slides.map((s) => ({ ...s, state: 'still', t: 0, front: s.way[0][0], met: [] }));
export const makeTraps = (level) => level.traps.map((t, i) => ({ id: `t${i}`, x: t.x, y: t.y, z: t.z, set: true, t: 0 }));

/** The height of the ledge the slide is on at `z`. */
export function slideFloor(s, z) {
  for (const [z0, z1, y] of s.way) if (z >= z0 && z < z1) return y;
  return s.way[s.way.length - 1][2];
}

/** The snow lets go, if it still lies there. */
export function letGo(g, id, events) {
  const s = g.slides.find((o) => o.id === id);
  if (!s || s.state !== 'still') return false;
  s.state = 'coming';
  s.t = 0;
  events.push({ type: 'slide', id, what: 'crack', x: (s.x[0] + s.x[1]) / 2, y: s.way[0][2] + 14, z: s.way[0][0], text: s.text });
  return true;
}

export function stepSlides(g, dt, events, api) {
  for (const s of g.slides) {
    if (s.state === 'still') {
      // A blast close under it lets it go too.
      for (const ev of events) if (ev.type === 'blast' && ev.x > s.x[0] && ev.x < s.x[1] && ev.z > s.way[0][0] - 2 && ev.z < s.way[0][1] && Math.abs(ev.y - s.way[0][2]) < 8) { letGo(g, s.id, events); break; }
      continue;
    }
    if (s.state === 'over') continue;
    s.t += dt;
    const mid = (s.x[0] + s.x[1]) / 2;
    if (s.state === 'coming') {
      if (s.t < SLIDE.wait) continue;
      s.state = 'running';
      s.t = 0;
      events.push({ type: 'slide', id: s.id, what: 'run', x: mid, y: s.way[0][2], z: s.front });
    }
    s.front += SLIDE.speed * dt;
    const end = s.way[s.way.length - 1][1];
    // What the wind has blown together before a door (a level's gate with `fall: 'snow'`) goes along with it.
    for (const d of g.doors) if (d.fall === 'snow' && !d.open && d.cx > s.x[0] && d.cx < s.x[1] && s.front > d.cz) springOpen(g, d.id, s.id, events);
    const hit = (b) => {
      if (b.x < s.x[0] || b.x > s.x[1] || b.z > s.front || b.z < s.front - SLIDE.deep) return false;
      const y = slideFloor(s, b.z);
      if (b.y < y - 1 || b.y > y + SLIDE.high) return false;
      // Under a roof he is safe.
      return !raycast(g.world, b.x, b.y + 1, b.z, 0, 1, 0, 14, true);
    };
    const p = g.player;
    if (p.alive && g.status === 'playing' && hit(p)) {
      // It takes him along while he is in it.
      moveBody(g.world, p, 0, 0, SLIDE.push * dt, 0.4, false);
      if (!s.met.includes('player')) {
        s.met.push('player');
        api.hurtPlayer(Math.round(SLIDE.hurt * (DIFFICULTY[g.difficulty] ?? DIFFICULTY.normal).damage), p.x, p.z - 2);
      }
    }
    for (const e of g.enemies) {
      if (!e.alive || s.met.includes(e.id) || !hit(e)) continue;
      s.met.push(e.id);
      api.hurtEnemy(e, e.fight ? e.max * SLIDE.boss : 1e4);
    }
    if (s.front - SLIDE.deep > end) {
      s.state = 'over';
      events.push({ type: 'slide', id: s.id, what: 'over', x: mid, y: s.way[s.way.length - 1][2], z: end });
    }
  }
}

/**
 * A blow of the ice axe into a drift that lies over a way (Robin, 2026-12-28: "I also didnt figure out how to get rid of those piles
 * of snow."): it sinks with every one, and after the last the way is open. Event: dug { id, left (blows), point }.
 */
export function dig(g, d, events, point) {
  d.dug = (d.dug ?? 0) + 1;
  const left = Math.max(0, DRIFT.blows - d.dug);
  d.y1 = d.y0 + d.height * Math.max(0.1, left / DRIFT.blows);
  events.push({ type: 'dug', id: d.id, left, point });
  if (!left) springOpen(g, d.id, 'axe', events);
}

/** One more trap, where the trapper stood. */
export function layTrap(g, x, y, z) {
  g.traps.push({ id: `t${g.traps.length}`, x, y, z, set: true, t: 0 });
}

function snap(t, by, events) {
  t.set = false;
  t.t = 0;
  events.push({ type: 'trap', id: t.id, x: t.x, y: t.y, z: t.z, by });
}

/** A ball that strikes near one sets it off. */
export function shootTraps(g, x, y, z, events) {
  for (const t of g.traps) if (t.set && Math.hypot(t.x - x, t.y - y, t.z - z) < TRAP.struck) snap(t, 'shot', events);
}

export function stepTraps(g, dt, events, api) {
  const p = g.player;
  p.snared = Math.max(0, (p.snared ?? 0) - dt);
  for (const t of g.traps) {
    t.t += dt;
    if (!t.set || !p.alive || !p.onGround || Math.abs(p.y - t.y) > 0.4 || Math.hypot(p.x - t.x, p.z - t.z) > TRAP.r) continue;
    snap(t, 'player', events);
    p.snared = TRAP.hold;
    p.vx = 0;
    p.vz = 0;
    api.hurtPlayer(Math.round(TRAP.hurt * (DIFFICULTY[g.difficulty] ?? DIFFICULTY.normal).damage), t.x, t.z);
  }
}
