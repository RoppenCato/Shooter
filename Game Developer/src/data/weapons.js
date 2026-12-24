// The guns, as numbers. Mouse 1 is `primary`, Mouse 2 is `alt`: each gun's second way of shooting does something
// the first does not (Robin, 2026-12-22). Angles in degrees, distances in metres, times in seconds.
// The names and every number are Wade, GD's first guess ("mine") until Robin has played them.
//
// Robin, 2026-12-24 (in Virgil, AD's chat): "add more guns, like shotgun, sawn off shotgun, rifle, sniper (aim with
// right click), knife (throw with right click)". The coach gun is his shotgun and the repeater his rifle. New:
// the sawn-off, the buffalo rifle with a telescope (his sniper) and the bowie knife.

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
    // One round at a time; a shot breaks it off. After the last round the cylinder is spun, then the gate and the
    // hammer (Robin, 2026-12-24, in Virgil, AD's chat: "2 like you said"): the end is 0.44 s, where it was 0.28
    // (the 0.16 s more of Virgil, AD's film; 27 steps of the game. Not 0.45: a count of a whole number of steps
    // can run out a step late, and the picture and the sound tell that step ahead).
    reload: { style: 'rounds', start: 0.45, round: 0.32, end: 0.44 },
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
  // The coach gun cut short: in one hand, quick to come up, quick to load, wide, and no use past ten metres.
  // It takes the coach gun's shells.
  sawnoff: {
    id: 'sawnoff',
    name: 'Sawn-off',
    slot: 4,
    ammo: 'shotgun',
    mag: 2,
    startReserve: 6,
    maxReserve: 30,
    // Mouse 1: one barrel; the second follows faster than the coach gun's.
    primary: { interval: 0.2, pellets: 9, damage: 11, spread: 8.5, bloom: 0, kick: 6.5 },
    // Mouse 2: both barrels at once.
    alt: { mode: 'both', interval: 0.45, pellets: 9, damage: 11, spread: 11, bloom: 0, kick: 12 },
    moveSpread: 0.4,
    bloomRecover: 8,
    reload: { style: 'break', time: 1.2 },
    head: 1.5,
    falloff: [4, 12, 0.1], // full to 4 m, a tenth at 12 m
    range: 30,
    noise: 55,
    draw: 0.3,
  },
  // His sniper: a single-shot buffalo rifle with a brass telescope along its barrel (Virgil, AD: true to 1880).
  // One round in the gun; every shot is followed by its own reload, by itself or on R.
  longrifle: {
    id: 'longrifle',
    name: 'Buffalo rifle',
    slot: 5,
    ammo: 'longrifle',
    mag: 1,
    startReserve: 7,
    maxReserve: 20,
    // Mouse 1: the shot. From the hip it goes anywhere; through the glass, where the wires cross.
    primary: { interval: 0.45, pellets: 1, damage: 150, spread: 3.5, aimedSpread: 0, bloom: 0, kick: 8 },
    // Mouse 2 held: look through the glass (Robin: "aim with right click"). `zoom` 0.22 makes things 4.5 times
    // bigger; `scope`: the picture is the round glass, the gun itself is not seen.
    alt: { mode: 'aim', time: 0.3, zoom: 0.22, moveFactor: 0.3, scope: true },
    moveSpread: 3,
    bloomRecover: 5,
    reload: { style: 'break', time: 1.5, auto: true }, // the block down, the case out, a round in, the block up
    head: 2,
    falloff: [150, 300, 0.8],
    range: 400,
    noise: 80,
    draw: 0.6,
  },
  // The bowie knife. `mag` is how many he carries. Silent. It rewards a sneak: a cut on a man who has not noticed
  // does `ambush` times as much, which is the end of any outlaw but the wanted man.
  knife: {
    id: 'knife',
    name: 'Bowie knife',
    slot: 6,
    ammo: 'knife',
    mag: 3,
    startReserve: 0,
    maxReserve: 0,
    melee: true,
    // Mouse 1: a cut, forehand then backhand in turn. It lands `at` seconds after the press (the blade passing),
    // on the man within `reach` of the eye and within `arc` degrees of where he looks. `things`: what it does to
    // a crate or a pane of glass.
    primary: { interval: 0.4, at: 0.12, pellets: 1, damage: 55, reach: 1.9, arc: 32, ambush: 4, things: 30, spread: 0, bloom: 0, kick: 0 },
    // Mouse 2: throw it (Robin: "throw with right click"). It leaves the hand `at` seconds after the press.
    alt: { mode: 'throw', interval: 0.75, at: 0.15, damage: 70, spread: 0, bloom: 0, kick: 0 },
    moveSpread: 0,
    bloomRecover: 8,
    reload: { style: 'none' },
    head: 1.5,
    falloff: [2, 3, 1],
    range: 1.9,
    noise: 0,
    draw: 0.3,
  },
};

/**
 * The thrown knife ("mine"). It flies where he looks at `speed`, with a little `lift` so that it keeps to the
 * crosshair out to ten metres, and drops by `drop` (m/s²): 0.35 m low at 15 m, 0.9 m at 20 m. After `flat`
 * seconds it falls as a stone does (`fall`), so one thrown at the sky comes down inside the town. It sticks in
 * `sticks` (wood, dirt); stone, adobe and iron throw it back and it falls. It can be taken back `wait` seconds
 * after it has landed, from as high as `high` over his feet. `soft`: what it does to glass in its way.
 */
export const KNIFE = {
  speed: 24,
  lift: 1,
  drop: 5,
  flat: 0.9,
  fall: 20,
  life: 8,
  wait: 0.35,
  high: 2.3,
  soft: 40,
  sticks: ['wood', 'planks', 'floor', 'roof', 'post', 'door', 'darkWood', 'plant', 'ground', 'hay', 'cloth'],
  noiseWood: 5, // how far away it is heard to land: an outlaw who hears it comes to look
  noiseHard: 9,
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
    // the end of the reload is three small steps: the cylinder spun, the gate, the hammer
    revolver: { primary: 0.45, alt: 0.15, draw: 0.3, reload: { start: 0.45, round: 0.3, end: 0.45 } },
    // repeater: a shot and the lever is one whole beat (0.62); to the shoulder in a step (0.16); a round every 2 steps (0.38)
    rifle: { primary: 0.6, aim: 0.15, draw: 0.45, reload: { start: 0.45, round: 0.3, end: 0.3 } },
    // coach gun: the second barrel 2 steps after the first (0.30); after both, a whole beat (0.55); the reload 10 steps (1.55)
    shotgun: { primary: 0.3, alt: 0.6, draw: 0.45, reload: { time: 1.5 } },
    // sawn-off: the second barrel one step after the first (0.20); after both, 3 steps; the reload 8 steps
    sawnoff: { primary: 0.15, alt: 0.45, draw: 0.3, reload: { time: 1.2 } },
    // buffalo rifle: 3 steps after the shot its reload begins, 10 steps; to the eye in 2 steps; up in 4
    longrifle: { primary: 0.45, aim: 0.3, draw: 0.6, reload: { time: 1.5 } },
    // knife: a cut every 3 steps (0.40); after a throw the next knife is in the hand 5 steps on
    knife: { primary: 0.45, alt: 0.75, draw: 0.3 },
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

export const WEAPON_ORDER = ['revolver', 'rifle', 'shotgun', 'sawnoff', 'longrifle', 'knife'];

/** The most spare rounds of each kind he can carry. Two guns may take the same kind (the coach gun and the sawn-off). */
export const AMMO_MAX = {};
for (const W of Object.values(WEAPONS)) AMMO_MAX[W.ammo] = Math.max(AMMO_MAX[W.ammo] ?? 0, W.maxReserve);

/** How far the eye is at the glass, 0 to 1, for a gun with a telescope (`aim` is 0 at the hip to 1 at the eye). */
export function scopeIn(weapon, aim) {
  if (!weapon.alt.scope) return 0;
  const t = Math.min(1, Math.max(0, (aim - 0.6) / 0.4));
  return t * t * (3 - 2 * t);
}

/** A shot at an outlaw who has not noticed the player does this much more (the reward for sneaking). */
export const AMBUSH = 1.5;

/** How much of its damage a shot still does at a distance. */
export function falloff(weapon, dist) {
  const [near, far, least] = weapon.falloff;
  if (dist <= near) return 1;
  if (dist >= far) return least;
  return 1 + ((least - 1) * (dist - near)) / (far - near);
}
