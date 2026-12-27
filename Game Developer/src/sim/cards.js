// The cards that move by the rules: a shooting gallery's targets on their rails, men of card who snap up when the
// player comes near, big pieces of scenery that slide to and fro. Card hides a man and stops no ball: a ball goes
// through it, and a target it goes through falls. Nobody is hurt by a card. A pure step, as the rest of the game.
//
// A card in a level (level.cards): { id, kind (src/data/paper.js), x, y, z, face, size,
//   run: { x, z, every, phase, round } | null   it goes x and z metres from its place and back again in `every`
//                                               seconds; `round`: only there, and begins again (a gallery's ducks)
//   pop: { near, wait } | null                  it lies flat until he is this near, then snaps up after `wait` s
//   set: the name of the row it belongs to | null }
// level.sets: [{ id, opens: a door's id | null, text }]: when every card of the set lies, the door springs open.
//
// Events pushed: cardUp { id, kind, x, y, z }, cardDown { id, kind, x, y, z, left }, setDone { id, text, x, y, z }.

import { PAPER } from '../data/paper.js';

const RISE = 0.16; // seconds a card takes to snap up
const FALL = 0.22; // and to fall
const HALF = 0.05; // how deep the rules hold a card to be, either way of its middle

export function makeCards(level) {
  return (level.cards ?? []).map((c, i) => {
    const s = { i, id: c.id, kind: c.kind, x: c.x, y: c.y, z: c.z, px: c.x, pz: c.z, face: c.face, size: c.size ?? 1, run: c.run ?? null, pop: c.pop ?? null, set: c.set ?? null, up: c.pop ? 0 : 1, pup: c.pop ? 0 : 1, upT: 9, down: false, flip: false, waitT: 0, called: !c.pop };
    move(s, 0);
    s.px = s.x;
    s.pz = s.z;
    s.homeX = c.x;
    s.homeZ = c.z;
    return s;
  });
}

function move(s, t) {
  if (!s.run || s.down) return;
  const { every, phase = 0, round = false } = s.run;
  const k = (((t / every + phase) % 1) + 1) % 1;
  // To and fro with a rest at each end, as a chain and a cam would have it; or round and round.
  const at = round ? k : k < 0.5 ? ease(k * 2) : ease(2 - k * 2);
  const [x, z] = [s.homeX ?? s.x, s.homeZ ?? s.z];
  s.x = x + s.run.x * at;
  s.z = z + s.run.z * at;
  s.flip = !round && k >= 0.5;
}

const ease = (k) => k * k * (3 - 2 * k);

/** Is it up, so that it can be shot and hides what is behind it? */
export const standing = (s) => !s.down && s.up > 0.5;

export function stepCards(g, dt, events) {
  const p = g.player;
  for (const s of g.cards) {
    s.px = s.x;
    s.pz = s.z;
    s.pup = s.up;
    s.upT += dt;
    move(s, g.t);
    // One that begins again at the other end is not drawn flying back.
    if (s.run?.round && Math.hypot(s.x - s.px, s.z - s.pz) > 1) {
      s.px = s.x;
      s.pz = s.z;
    }
    if (s.pop && !s.called && p.alive && Math.hypot(p.x - s.x, p.z - s.z) < s.pop.near && Math.abs(p.y - s.y) < 3) {
      s.waitT += dt;
      if (s.waitT >= (s.pop.wait ?? 0)) {
        s.called = true;
        s.upT = 0;
        events.push({ type: 'cardUp', id: s.id, kind: s.kind, x: s.x, y: s.y + 1, z: s.z });
      }
    }
    const want = s.down || !s.called ? 0 : 1;
    if (s.up < want) s.up = Math.min(want, s.up + dt / RISE);
    else if (s.up > want) s.up = Math.max(want, s.up - dt / FALL);
  }
}

/**
 * A ball flies from (ox, oy, oz) along the unit (dx, dy, dz) for maxT metres: every card it goes through falls.
 * `by`: 'shot' the player's, 'outlaw' an outlaw's. Returns how many fell.
 */
export function strikeCards(g, ox, oy, oz, dx, dy, dz, maxT, events, by = 'shot') {
  let n = 0;
  for (const s of g.cards) {
    if (!standing(s) || (s.set && by !== 'shot')) continue; // a row of targets is the player's to win
    const t = meets(s, ox, oy, oz, dx, dy, dz, maxT, 'hit');
    if (t === null) continue;
    n += 1;
    s.down = true;
    s.upT = 0;
    const left = s.set ? g.cards.filter((o) => o.set === s.set && !o.down).length : 0;
    events.push({ type: 'cardDown', id: s.id, kind: s.kind, x: ox + dx * t, y: oy + dy * t, z: oz + dz * t, floor: s.y, left, set: s.set, by });
    if (s.set && left === 0) won(g, s.set, events);
  }
  return n;
}

/** The whole row is down: its door springs open. */
function won(g, id, events) {
  const set = (g.level.sets ?? []).find((o) => o.id === id);
  if (!set) return;
  const d = set.opens ? g.doors.find((o) => o.id === set.opens) : null;
  if (d && !d.open) {
    d.locked = null;
    d.found = true;
    d.open = true;
    d.solid = false;
    for (const c of d.cells) g.nav.blocked[c] = 0;
    events.push({ type: 'door', id: d.id, open: true, by: 'clockwork', kind: d.kind });
  }
  events.push({ type: 'setDone', id, text: set.text ?? 'Every target is down.', x: d ? d.cx : g.player.x, y: d ? d.y0 + 1 : g.player.y + 1, z: d ? d.cz : g.player.z });
}

/** Where the ray meets the card's `hit` or `hide` places, or null. */
function meets(s, ox, oy, oz, dx, dy, dz, maxT, what) {
  const rects = PAPER[s.kind]?.[what];
  if (!rects) return null;
  const a = (s.face * Math.PI) / 180;
  const [nx, nz] = [-Math.sin(a), -Math.cos(a)];
  const along = dx * nx + dz * nz;
  if (Math.abs(along) < 0.01) return null;
  const t = ((s.x - ox) * nx + (s.z - oz) * nz) / along;
  if (t < 0 || t > maxT) return null;
  const u = ((ox + dx * t - s.x) * nz + (oz + dz * t - s.z) * -nx) / s.size;
  const v = (oy + dy * t - s.y) / s.size / Math.max(0.5, s.up);
  const pad = what === 'hit' ? HALF : 0;
  for (const [x0, y0, x1, y1] of rects) if (u > x0 - pad && u < x1 + pad && v > y0 - pad && v < y1 + pad) return t;
  return null;
}

/** Does a sliding card stand between two points? (What stands still is a box of the level: src/sim/level.js.) */
export function cardBetween(cards, ax, ay, az, bx, by, bz) {
  if (!cards?.length) return false;
  const [dx, dy, dz] = [bx - ax, by - ay, bz - az];
  const len = Math.hypot(dx, dy, dz);
  if (len < 1e-6) return false;
  for (const s of cards) {
    if (!s.run || !standing(s) || !PAPER[s.kind]?.hide) continue;
    if (meets(s, ax, ay, az, dx / len, dy / len, dz / len, len, 'hide') !== null) return true;
  }
  return false;
}
