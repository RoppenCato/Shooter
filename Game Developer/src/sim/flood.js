// Water that rises (Robin, 2026-12-28: "Your Town under the dam"). A level is played dry, then the dam breaks and the same
// streets are played again over the roofs. Pure, as the rest of the rules; the form and the numbers are Wade, GD's ("mine").
//
// A level says "water": { y } (where it stands as he comes) and "flood": {
//   pull       the thing he does that begins it (level.pulls), and `after`: seconds from there till the dam breaks
//   lag, time  seconds from the break till the water comes to the houses, and how long it takes to rise
//   y          [first, second, ...]: where it stands after the break, and after each sluice more that is opened
//   rise       seconds each of those takes
//   then       a pull that brings the second time without any water (`y` says the same height twice): a bridge comes down
//   ashore     [x, z, y]: where he sets foot after it: from there everything must be reached
// }
// A box or a house of the level may say "tide": [from, to] (0: before the flood, 1: after it, 2: after the first sluice ...): it
// is there only then. An outlaw may say "comes": "flood" (or "then"): nobody sees him or strikes him before that.
//
// Events pushed: flood { what: 'cracks' | 'breaks' | 'comes' | 'stands' | 'then' | 'sluice' | 'ebbs', y }, drowned { id, x, y, z }.

import { mark } from './nav.js';
import { settle } from './things.js';

/** An outlaw goes no deeper than this (src/sim/nav.js has the same), and in water over his chest he is swept away. */
const WADE = 0.3;
const CHEST = 1.2;
const EBB = 9; // seconds the last of it takes to run off

export function makeFlood(level) {
  if (!level.flood) return null;
  return { stage: 0, fuse: null, wait: 0, t: 0, len: 0, from: level.water.y, to: null, wet: level.water.y - WADE, stands: false };
}

/** A new game's way-finding: the places on what comes later are shut until it is there. */
export function shutLater(g) {
  for (const s of g.level.flood?.places ?? []) if (s.from > 0) for (const j of s.nodes) g.nav.blocked[j] = 1;
}

function toStage(g, n) {
  const f = g.flood;
  const F = g.level.flood;
  f.stage = n;
  g.world.tide = n;
  f.from = g.water.y;
  f.to = F.y[n - 1];
  f.t = 0;
  f.stands = false;
  for (const s of F.places) {
    const now = n >= s.from && n <= s.to;
    for (const j of s.nodes) g.nav.blocked[j] = now && g.nav.y[j] >= f.to - WADE ? 0 : 1;
  }
}

/** The men who waited for this. */
function comeOut(g, what) {
  for (const e of g.enemies) if (e.later === what) {
    e.later = null;
    e.hid = false;
  }
}

/** What went with the dam: who and what stood on it goes down with it. */
function falls(g, events, api) {
  for (const b of g.world.boxes) {
    if (!b.tide || b.tide[1] !== 0 || b.mat === 'edge') continue;
    const on = (o) => o.x > b.x0 && o.x < b.x1 && o.z > b.z0 && o.z < b.z1 && Math.abs(o.y - b.y1) < 1.5;
    for (const e of g.enemies) if (!e.hid && !e.fight && on(e)) {
      if (e.alive) {
        events.push({ type: 'drowned', id: e.id, x: e.x, y: g.water.y, z: e.z });
        api.hurtEnemy(e, 1e6);
      }
      e.hid = true; // nobody sees him again
    }
    for (const t of g.things) if (t.alive && !t.held && !t.star && on(t)) {
      t.alive = false;
      t.washed = true;
      t.solid = false;
      t.cells.length = 0;
    }
    for (const p of g.pickups) if (!p.taken && p.kind !== 'star' && on(p)) p.taken = p.washed = true;
  }
}

function breaks(g, events, api) {
  const F = g.level.flood;
  const f = g.flood;
  f.fuse = null;
  falls(g, events, api);
  toStage(g, 1);
  f.wait = F.lag;
  f.len = F.time;
  comeOut(g, 'flood');
  for (const p of g.pickups) if (p.comes) p.hidden = false;
  events.push({ type: 'flood', what: 'breaks', y: f.to });
}

/** One sluice more: the water climbs to its next height. False when there is none left. */
export function openSluice(g, events) {
  const F = g.level.flood;
  const f = g.flood;
  if (!f || f.stage < (F.then ? 2 : 1) || f.stage >= F.y.length) return false;
  toStage(g, f.stage + 1);
  f.wait = 0;
  f.len = F.rise;
  events.push({ type: 'flood', what: 'sluice', y: f.to });
  return true;
}

/** The lake behind the dam has run out: what the sluices let in runs off again, down to where the flood left it. */
export function ebb(g, events) {
  const f = g.flood;
  if (!f || f.stage < 2 || f.to <= g.level.flood.y[0]) return;
  f.from = g.water.y;
  f.to = g.level.flood.y[0];
  f.t = 0;
  f.wait = 0;
  f.len = EBB;
  f.stands = false;
  events.push({ type: 'flood', what: 'ebbs', y: f.to });
}

/** Where the water will stand when it has done rising. */
export const waterTo = (g) => (g.flood?.to ?? g.water?.y ?? -Infinity);

export function stepFlood(g, dt, events, api) {
  const f = g.flood;
  const F = g.level.flood;
  if (f.stage === 0) {
    if (f.fuse === null && g.pulls.find((q) => q.id === F.pull)?.done) {
      f.fuse = F.after;
      events.push({ type: 'flood', what: 'cracks', y: g.water.y });
    }
    if (f.fuse === null) return;
    f.fuse -= dt;
    if (f.fuse <= 0) breaks(g, events, api);
    return;
  }
  if (f.stands) {
    if (!F.then || f.stage !== 1 || !g.pulls.find((q) => q.id === F.then)?.done) return;
    toStage(g, 2);
    f.stands = true;
    comeOut(g, 'then');
    events.push({ type: 'flood', what: 'then', y: f.to });
    return;
  }
  if (f.wait > 0) {
    f.wait -= dt;
    if (f.wait <= 0) events.push({ type: 'flood', what: 'comes', y: g.water.y });
    return;
  }
  f.t = Math.min(f.len, f.t + dt);
  const k = f.t / f.len;
  g.water.y = f.from + (f.to - f.from) * k * (2 - k); // fast at first, then it creeps
  sweep(g, events, api);
  if (k < 1) return;
  g.water.y = f.to;
  f.stands = true;
  if (f.to < f.from) dry(g);
  else wet(g, true);
  events.push({ type: 'flood', what: 'stands', y: f.to });
}

/** Shuts the places that have gone under since the last look: ten centimetres of water at a time. */
function wet(g, now) {
  const f = g.flood;
  const lim = g.water.y - WADE;
  if (!now && lim < f.wet + 0.1) return;
  const { y, blocked } = g.nav;
  for (let j = 0; j < y.length; j++) if (y[j] < lim && y[j] >= f.wet - 0.001) blocked[j] = 1;
  f.wet = lim;
  // What stood there is washed away, glass and all; what lay there to be picked up is gone.
  for (const t of g.things) {
    if (!t.alive || t.held || t.star || t.y > lim) continue;
    t.alive = false;
    t.washed = true;
    t.solid = false;
    t.cells.length = 0;
  }
  for (const p of g.pickups) if (!p.taken && p.y < lim - 0.2 && p.kind !== 'star') p.taken = p.washed = true;
}

/** The places that have come up out of it again. */
function dry(g) {
  const f = g.flood;
  const lim = g.water.y - WADE;
  const { y, blocked } = g.nav;
  for (let j = 0; j < y.length; j++) if (y[j] >= lim && y[j] < f.wet) blocked[j] = 0;
  f.wet = lim;
  settle(g); // what still stands there stands in the way again
}

function sweep(g, events, api) {
  if (g.flood.to > g.flood.from) wet(g, false);
  for (const e of g.enemies) {
    if (!e.alive || e.hid || e.fight || e.y > g.water.y - CHEST) continue;
    events.push({ type: 'drowned', id: e.id, x: e.x, y: g.water.y, z: e.z });
    api.hurtEnemy(e, 1e6);
  }
}

/**
 * For the level's reading: which standing places lie on a box that is there only for a while, each list once for every span.
 * [{ from, to, nodes }]
 */
export function tidePlaces(nav, boxes) {
  const spans = new Map();
  for (const b of boxes) {
    if (!b.tide) continue;
    const key = b.tide.join();
    if (!spans.has(key)) spans.set(key, { from: b.tide[0], to: b.tide[1], nodes: [] });
    const list = [];
    mark(nav, b.x0 - 0.3, b.z0 - 0.3, b.x1 + 0.3, b.z1 + 0.3, 1, list, b.y1 - 0.02, b.y1 + 0.02);
    for (const j of list) {
      nav.blocked[j] = 0;
      // One that stands with its middle on it; beside it the floor that stays holds him.
      if (nav.px[j] > b.x0 - 0.02 && nav.px[j] < b.x1 + 0.02 && nav.pz[j] > b.z0 - 0.02 && nav.pz[j] < b.z1 + 0.02) spans.get(key).nodes.push(j);
    }
  }
  return [...spans.values()].map((s) => ({ ...s, nodes: [...new Set(s.nodes)] }));
}
