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

/**
 * The beat test (Robin, 2026-12-22: "yes build it as a switch so i can feel it"). With the switch on, every time of
 * the guns is a whole count of one small step of the music. At 100 beats a minute a small step (a quarter of a
 * beat) is 0.15 s. The switch has three settings:
 *   0  off: the guns as they were.
 *   1  in time: the times below. The gun is in the music's tempo, but starts wherever the trigger was pulled.
 *   2  locked: the same, and every time of the gun ends on the nearest small step of the music (never more than
 *      0.07 s sooner or later). The first shot still leaves the moment the trigger is pulled; the shots after it
 *      while the trigger is held, the rounds of a reload and the gun coming up all land on the drum.
 * In brackets: the time off the beat. Every number is Wade, GD's ("mine"), Robin's to feel.
 */
export const BEAT = {
  bpm: 100,
  step: 0.15,
  remember: 0.2, // a press this long before the gun is ready still fires (off the beat: not at all)
  holster: 0.15, // putting a gun away (0.16)
  afterDry: 0.15, // after an empty click (0.2)
  afterBrokenReload: 0.15, // after a shot broke a reload off (0.18)
  afterBreakShut: 0.15, // after the coach gun snaps shut (0.12)
  times: {
    // six-shooter: a shot every 3 steps (0.40), fanned every step (0.13); a round every 2 steps (0.32)
    revolver: { primary: 0.45, alt: 0.15, draw: 0.3, reload: { start: 0.45, round: 0.3, end: 0.3 } },
    // repeater: a shot and the lever is one whole beat (0.62); to the shoulder in a step (0.16); a round every 2 steps (0.38)
    rifle: { primary: 0.6, aim: 0.15, draw: 0.45, reload: { start: 0.45, round: 0.3, end: 0.3 } },
    // coach gun: the second barrel 2 steps after the first (0.30); after both, a whole beat (0.55); the reload 10 steps (1.55)
    shotgun: { primary: 0.3, alt: 0.6, draw: 0.45, reload: { time: 1.5 } },
  },
};

/** The same guns with their times on the beat. Nothing but the times differs. */
export const WEAPONS_BEAT = Object.fromEntries(
  Object.entries(WEAPONS).map(([id, W]) => {
    const T = BEAT.times[id];
    const alt = W.alt.mode === 'aim' ? { ...W.alt, time: T.aim } : { ...W.alt, interval: T.alt };
    return [id, { ...W, primary: { ...W.primary, interval: T.primary }, alt, reload: { ...W.reload, ...T.reload }, draw: T.draw }];
  }),
);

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
