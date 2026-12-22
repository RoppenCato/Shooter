// The guns, as numbers. Mouse 1 is `primary`, Mouse 2 is `alt`: each gun's second way of shooting does something
// the first does not (Robin, 2026-12-22). Angles in degrees, distances in metres, times in seconds.
// The names and every number are Wade, GD's first guess ("mine") until Robin has played them.

export const WEAPONS = {
  revolver: {
    id: 'revolver',
    name: 'Six-shooter',
    slot: 1,
    ammo: 'revolver',
    mag: 6,
    startReserve: 30,
    maxReserve: 72,
    // Mouse 1: cock and fire, one careful shot. Held, it keeps shooting at this pace.
    primary: { interval: 0.4, pellets: 1, damage: 34, spread: 0.7, bloom: 0.8, kick: 2.2 },
    // Mouse 2: fan the hammer. Three times as fast, and it goes where it likes.
    alt: { mode: 'fan', interval: 0.13, pellets: 1, damage: 34, spread: 4.2, bloom: 1.3, kick: 3.0 },
    moveSpread: 1.4, // added at a full run
    bloomRecover: 6, // degrees a second
    reload: { style: 'rounds', start: 0.45, round: 0.32, end: 0.28 }, // one round at a time; a shot breaks it off
    head: 2.5,
    falloff: [22, 60, 0.5], // full damage to 22 m, down to half at 60 m
    range: 140,
    noise: 45, // how far away the shot is heard, in metres
    draw: 0.3,
  },
  rifle: {
    id: 'rifle',
    name: 'Repeater',
    slot: 2,
    ammo: 'rifle',
    mag: 12,
    startReserve: 12,
    maxReserve: 60,
    // Mouse 1: a shot, then the lever.
    primary: { interval: 0.62, pellets: 1, damage: 58, spread: 1.6, aimedSpread: 0.1, bloom: 0.5, kick: 3.0 },
    // Mouse 2 held: shoulder the rifle and look down the sights. Steady and far, but slow on the feet.
    alt: { mode: 'aim', time: 0.16, zoom: 0.52, moveFactor: 0.5 },
    moveSpread: 2.2,
    bloomRecover: 5,
    reload: { style: 'rounds', start: 0.5, round: 0.38, end: 0.32 },
    head: 2.2,
    falloff: [70, 160, 0.6],
    range: 220,
    noise: 55,
    draw: 0.42,
  },
  shotgun: {
    id: 'shotgun',
    name: 'Coach gun',
    slot: 3,
    ammo: 'shotgun',
    mag: 2,
    startReserve: 8,
    maxReserve: 30,
    // Mouse 1: one barrel.
    primary: { interval: 0.3, pellets: 9, damage: 11, spread: 4.6, bloom: 0, kick: 5.0 },
    // Mouse 2: both barrels at once. Twice the shot, wider, and a kick like a mule.
    alt: { mode: 'both', interval: 0.55, pellets: 9, damage: 11, spread: 6.8, bloom: 0, kick: 10.0 },
    moveSpread: 0.8,
    bloomRecover: 8,
    reload: { style: 'break', time: 1.55 }, // break it open, both shells in, snap it shut
    head: 1.5,
    falloff: [7, 24, 0.2],
    range: 60,
    noise: 50,
    draw: 0.4,
  },
};

export const WEAPON_ORDER = ['revolver', 'rifle', 'shotgun'];

/** A shot at an outlaw who has not noticed the player does this much more (the reward for sneaking). */
export const AMBUSH = 1.5;

/** How much of its damage a shot still does at a distance. */
export function falloff(weapon, dist) {
  const [near, far, least] = weapon.falloff;
  if (dist <= near) return 1;
  if (dist >= far) return least;
  return 1 + ((least - 1) * (dist - near)) / (far - near);
}
