// The guns, as numbers. Mouse 1 is `primary`, Mouse 2 is `alt`: each gun's second way of shooting does something
// the first does not (Robin, 2026-12-22). Angles in degrees, distances in metres, times in seconds.
// The names and every number are Wade, GD's first guess ("mine") until Robin has played them.
//
// Robin, 2026-12-24 (in Virgil, AD's chat): "add more guns, like shotgun, sawn off shotgun, rifle, sniper (aim with
// right click), knife (throw with right click)". The coach gun is his shotgun and the repeater his rifle. New:
// the sawn-off, the scoped rifle with a telescope (his sniper) and the bowie knife.
//
// Robin, 2026-12-27: "Do dynamite, lasso, six-shooters and a small pistol (like a lady would use). I also want a heavy
// revolver. Maybe instead, you would start with knife on 1, six shooter on 2. Then before each level you would choose
// a loadout. And 1-2 new weapons on each map." A gun has no number of its own: its key is its place in his belt
// (`slots` in src/sim/weapons.js). And: "there needs to be different ammo, but also some sharing ammo so its not
// bothersome to use weapons": the four kinds are in AMMO below; which gun takes which is its `ammo`.

/** What the guns are loaded with. `max`: the most spare ones he can carry of the kind. */
export const AMMO = {
  rounds: { name: 'Rounds', max: 96 }, // the six-shooter, the pair, the lady's pistol and the repeater: one round for all, as many carried it in 1880
  shells: { name: 'Shells', max: 30 }, // both shotguns
  big: { name: 'Heavy rounds', max: 24 }, // the scoped rifle and the heavy revolver
  sticks: { name: 'Dynamite', max: 0 }, // each stick is in his hand or his belt: there are no spare ones beside `mag`
  oil: { name: 'Lamp oil', max: 0 }, // as the sticks: every bottle hangs on his belt
  harpoons: { name: 'Harpoons', max: 14 }, // the boatmen's gun
  knife: { name: 'Bowie knife', max: 0 },
};

/** What everybody starts with, and always has: the knife on 1 and the six-shooter on 2 (Robin, 2026-12-27). */
export const START_GUNS = ['knife', 'revolver'];
/** How many he takes along from the ranch beside the knife ("mine"). What he finds in the level comes on top. */
export const CARRY = 4;

export const WEAPONS = {
  revolver: {
    id: 'revolver',
    name: 'Six-shooter',
    ammo: 'rounds',
    mag: 6,
    startReserve: 30,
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
    ammo: 'rounds',
    mag: 12,
    startReserve: 12,
    // Mouse 1: a shot, then the lever. One in the body fells a gunman (60): it was 58 till 2026-12-28, two short of it.
    primary: { interval: 0.62, pellets: 1, damage: 62, spread: 1.6, aimedSpread: 0.1, bloom: 0.5, kick: 3.0 },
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
    ammo: 'shells',
    mag: 2,
    startReserve: 8,
    // Mouse 1: one barrel.
    primary: { interval: 0.3, pellets: 9, damage: 11, spread: 4.6, bloom: 0, kick: 5.0 },
    // Mouse 2: both barrels at once. Twice the shot, a little wider, and a kick like a mule. (It was 6.8 wide till 2026-12-28:
    // at twelve metres two barrels did less than one.)
    alt: { mode: 'both', interval: 0.55, pellets: 9, damage: 11, spread: 5.4, bloom: 0, kick: 10.0 },
    moveSpread: 0.8,
    bloomRecover: 8,
    // Break it open, a shell in, the other in, snap it shut. `in`: when each goes in, as a part of the whole time, from
    // Virgil, AD's clip (test/weapons.test.js holds the two together); `late`: one alone goes in where the last would.
    reload: { style: 'break', time: 1.55, in: [0.4, 0.5], late: true },
    head: 1.5,
    falloff: [7, 24, 0.2],
    range: 60,
    noise: 50,
    draw: 0.4,
  },
  // The coach gun cut short: in one hand, quick to come up, quick to load, wide, and no use past ten metres.
  // It takes the coach gun's shells. Till 2026-12-28 it was the coach gun's lesser at every distance (tools/guns.mjs); now it
  // throws a third more shot, and both barrels at once throw whoever they hit near him off his feet: the gun for a room.
  sawnoff: {
    id: 'sawnoff',
    name: 'Sawn-off',
    ammo: 'shells',
    mag: 2,
    startReserve: 6,
    // Mouse 1: one barrel; the second follows faster than the coach gun's.
    primary: { interval: 0.2, pellets: 12, damage: 11, spread: 8.5, bloom: 0, kick: 6.5 },
    // Mouse 2: both barrels at once. Whom it hits within `near` metres, and does not kill, it throws back at `shove` metres a
    // second, and he lies for `down` seconds.
    alt: { mode: 'both', interval: 0.45, pellets: 12, damage: 11, spread: 11, bloom: 0, kick: 12, down: 2, near: 5.5, shove: 6 },
    moveSpread: 0.4,
    bloomRecover: 8,
    reload: { style: 'break', time: 1.2, in: [0.375, 0.5], late: true },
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
    name: 'Scoped rifle', // it was "Buffalo rifle" till Robin asked for "a rifle with a scope, like a sniper" (2026-12-28): he had it and could not know
    ammo: 'big',
    mag: 1,
    startReserve: 7,
    // Mouse 1: the shot. From the hip it goes anywhere; through the glass, where the wires cross.
    primary: { interval: 0.45, pellets: 1, damage: 150, spread: 3.5, aimedSpread: 0, bloom: 0, kick: 8 },
    // Mouse 2 held: look through the glass (Robin: "aim with right click"). `zoom` 0.22 makes things 4.5 times
    // bigger; `scope`: the picture is the round glass, the gun itself is not seen.
    alt: { mode: 'aim', time: 0.3, zoom: 0.22, moveFactor: 0.3, scope: true },
    moveSpread: 3,
    bloomRecover: 5,
    reload: { style: 'break', time: 1.5, auto: true, in: [0.5] }, // the block down, the case out, a round in, the block up
    head: 2,
    falloff: [150, 300, 0.8],
    range: 400,
    noise: 80,
    draw: 0.6,
  },
  // The bowie knife. `mag` is how many he carries. Silent. It rewards creeping up: a cut on a man who has not noticed
  // does `ambush` times as much, which is the end of any outlaw but the wanted man.
  knife: {
    id: 'knife',
    name: 'Bowie knife',
    ammo: 'knife',
    mag: 3,
    startReserve: 0,
    melee: true,
    // Mouse 1: a cut, forehand then backhand in turn. It lands `at` seconds after the press (the blade passing),
    // on the man within `reach` of the eye and within `arc` degrees of where he looks. `things`: what it does to
    // a crate or a pane of glass.
    primary: { interval: 0.4, at: 0.12, pellets: 1, damage: 55, reach: 1.9, arc: 32, ambush: 4, things: 80, spread: 0, bloom: 0, kick: 0 },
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
  // Heavy: five rounds, slow, a kick like a mule, and the ball goes through a man into what is behind him. For the street, not
  // for the far side of it: till 2026-12-28 it felled a man with one ball at fifty metres from the hip, better than both rifles.
  heavy: {
    id: 'heavy',
    name: 'Heavy revolver',
    ammo: 'big',
    mag: 5,
    startReserve: 10,
    primary: { interval: 0.72, pellets: 1, damage: 92, spread: 1, bloom: 1.4, kick: 7 },
    pierce: 0.7, // the part of its strength left when it has gone through a man
    // Mouse 2: a blow with the barrel. Quiet, and it knocks a man off his feet for `down` seconds.
    alt: { mode: 'blow', interval: 0.7, at: 0.15, damage: 30, reach: 1.9, arc: 34, ambush: 3, things: 70, down: 2.2, spread: 0, bloom: 0, kick: 0 },
    moveSpread: 1.8,
    bloomRecover: 5,
    reload: { style: 'rounds', start: 0.5, round: 0.36, end: 0.44 },
    head: 2.2,
    falloff: [18, 55, 0.5],
    range: 160,
    noise: 60,
    draw: 0.42,
  },
  // Two six-shooters: Mouse 1 is the right hand, Mouse 2 the left, and both may go at once. Twelve rounds and no careful aim.
  pair: {
    id: 'pair',
    name: 'Two six-shooters',
    ammo: 'rounds',
    mag: 12,
    startReserve: 24,
    primary: { interval: 0.3, pellets: 1, damage: 34, spread: 1.9, bloom: 0.7, kick: 1.8 },
    alt: { mode: 'pair', interval: 0.3, pellets: 1, damage: 34, spread: 1.9, bloom: 0.7, kick: 1.8 },
    moveSpread: 1.2,
    bloomRecover: 6,
    // The right one filled, then the left, a round at a time.
    reload: { style: 'break', time: 3.2, in: [1.03, 1.13, 1.23, 1.33, 1.43, 1.53, 2.09, 2.19, 2.29, 2.39, 2.49, 2.59].map((t) => t / 3.2) },
    head: 2.2,
    falloff: [18, 50, 0.45],
    range: 120,
    noise: 48,
    draw: 0.4,
  },
  // The lady's pistol: two barrels, hardly heard, up in a blink, no use past ten metres.
  derringer: {
    id: 'derringer',
    name: "Lady's pistol",
    ammo: 'rounds',
    mag: 2,
    startReserve: 8,
    primary: { interval: 0.24, pellets: 1, damage: 48, spread: 1.4, bloom: 1, kick: 2 },
    // Mouse 2 held: it is hidden behind his back. A man who has not made up his mind takes `slow` times as long over it,
    // and the first ball from there does `ambush` times as much to one who has noticed nothing.
    alt: { mode: 'hide', time: 0.22, slow: 3.5, ambush: 3 },
    moveSpread: 0.6,
    bloomRecover: 7,
    reload: { style: 'break', time: 1.1, in: [0.5, 0.5], late: true }, // both with one move of the hand
    head: 2.2,
    falloff: [6, 16, 0.25],
    range: 40,
    noise: 14,
    draw: 0.12,
  },
  // Dynamite: `mag` is how many sticks he has. Mouse 1 lights one: held it burns, let go it is thrown; too long, and it
  // goes off in his hand. Mouse 2 lays one down that is not lit: a ball, or another blast, sets it off.
  dynamite: {
    id: 'dynamite',
    name: 'Dynamite',
    ammo: 'sticks',
    mag: 5,
    start: 3, // how many he starts a level with
    startReserve: 0,
    hand: 'dynamite', // no gun: its own rules in src/sim/hands.js
    primary: { interval: 0.6, pellets: 1, damage: 0, spread: 0, bloom: 0, kick: 0, at: 0.16, fuse: 2.6, speed: 14, up: 2.2 },
    alt: { mode: 'lay', interval: 0.6, damage: 0, spread: 0, bloom: 0, kick: 0 },
    moveSpread: 0,
    bloomRecover: 8,
    reload: { style: 'none' },
    head: 1,
    falloff: [2, 3, 1],
    range: 30,
    noise: 0,
    draw: 0.35,
  },
  // The lasso: Mouse 1 throws the loop. A man is pulled off his feet towards him, or off a roof; a bottle, a barrel or a
  // box of rounds comes to his hand. Mouse 2 catches a post, a beam or the edge of a roof and pulls him up to it.
  lasso: {
    id: 'lasso',
    name: 'Lasso',
    ammo: null,
    mag: 1,
    startReserve: 0,
    hand: 'lasso',
    primary: { interval: 0.55, damage: 8, spread: 0, bloom: 0, kick: 0, at: 0.18, speed: 26, reach: 13, wide: 0.62, down: 2.4, drag: 8, near: 2.2 },
    alt: { mode: 'climb', interval: 0.5, spread: 0, bloom: 0, kick: 0, at: 0.12, speed: 34, reach: 14, pull: 9 },
    moveSpread: 0,
    bloomRecover: 8,
    reload: { style: 'none' },
    head: 1,
    falloff: [2, 3, 1],
    range: 13,
    noise: 0,
    draw: 0.35,
  },
  // The miner's ice axe, from the town on the cliff in the snow ("mine"). Mouse 1 chops, slow and hard; it breaks what the
  // knife only scratches.
  // Mouse 2 bites: held before ice it holds there, and he climbs (`ice` in a level, src/sim/player.js); with no ice before
  // him it hooks a man off his feet.
  axe: {
    id: 'axe',
    name: 'Ice axe',
    ammo: null,
    mag: 1,
    startReserve: 0,
    hand: 'axe',
    primary: { interval: 0.62, at: 0.2, pellets: 1, damage: 82, reach: 2.1, arc: 30, ambush: 4, things: 150, digs: true, spread: 0, bloom: 0, kick: 0 },
    alt: { mode: 'bite', interval: 0.8, at: 0.2, damage: 22, reach: 2.3, arc: 32, ambush: 1.5, things: 60, down: 2, digs: true, spread: 0, bloom: 0, kick: 0 },
    moveSpread: 0,
    bloomRecover: 8,
    reload: { style: 'none' },
    head: 1.5,
    falloff: [2, 3, 1],
    range: 2.1,
    noise: 0,
    draw: 0.38,
  },
  // Lamp oil ("mine", 2026-12-28): a bottle with a rag in its neck. Mouse 1 lights the rag, let go it is thrown: it breaks where
  // it lands and burns there (FIRE below), and the dark is lit up. Mouse 2 stands one on the floor: a ball breaks it.
  oil: {
    id: 'oil',
    name: 'Lamp oil',
    ammo: 'oil',
    mag: 5,
    start: 3,
    startReserve: 0,
    hand: 'oil', // src/sim/oil.js
    primary: { interval: 0.7, pellets: 1, damage: 0, spread: 0, bloom: 0, kick: 0, at: 0.16, speed: 13, up: 2.4 },
    alt: { mode: 'stand', interval: 0.6, damage: 0, spread: 0, bloom: 0, kick: 0 },
    moveSpread: 0,
    bloomRecover: 8,
    reload: { style: 'none' },
    head: 1,
    falloff: [2, 3, 1],
    range: 26,
    noise: 0,
    draw: 0.35,
  },
  // The harpoon gun ("mine", 2026-12-28), from the town under the dam: one iron at a time, very hard, and the only gun that
  // works in the water. Mouse 2 shoots it with a line on it: it sticks in wood and draws him there, out of the water too.
  harpoon: {
    id: 'harpoon',
    name: 'Harpoon gun',
    ammo: 'harpoons',
    mag: 1,
    startReserve: 6,
    wet: true, // it is held and shot while he swims, and its iron goes on under the water
    primary: { interval: 0.5, pellets: 1, damage: 180, spread: 0.25, bloom: 0, kick: 3.4 },
    alt: { mode: 'line', interval: 0.7, spread: 0.25, bloom: 0, kick: 2.4, at: 0.02, speed: 44, reach: 21, pull: 10 },
    moveSpread: 1,
    bloomRecover: 6,
    reload: { style: 'break', time: 1.5, in: [0.62], auto: true },
    head: 1.8,
    falloff: [30, 70, 0.7],
    range: 90,
    noise: 24,
    pierce: 0.6,
    draw: 0.4,
  },
};

/**
 * Oil that burns on the floor ("mine"): how wide, how long; what it costs a man it breaks on (`first`) and one who stands in it,
 * each `every` seconds; the player; the things. A gunman who stays in it is down in about a second and a half.
 */
export const FIRE = { r: 1.9, time: 7, every: 0.25, first: 40, men: 14, damage: 3, things: 14, noise: 16 };

/** What the loop of the lasso slides off when he means to climb: earth, rock, cloth, glass, paper. Everything else holds it. */
export const ROPE_SLIDES = ['ground', 'edge', 'rock', 'cloth', 'glass', 'water', 'plant', 'hay', 'paper'];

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
    // scoped rifle: 3 steps after the shot its reload begins, 10 steps; to the eye in 2 steps; up in 4
    longrifle: { primary: 0.45, aim: 0.3, draw: 0.6, reload: { time: 1.5 } },
    // knife: a cut every 3 steps (0.40); after a throw the next knife is in the hand 5 steps on
    knife: { primary: 0.45, alt: 0.75, draw: 0.3 },
    heavy: { primary: 0.75, alt: 0.75, draw: 0.45, reload: { start: 0.45, round: 0.3, end: 0.45 } },
    pair: { primary: 0.3, alt: 0.3, draw: 0.45, reload: { time: 3.15 } },
    derringer: { primary: 0.3, aim: 0.15, draw: 0.15, reload: { time: 1.05 } },
    dynamite: { primary: 0.6, alt: 0.6, draw: 0.3 },
    lasso: { primary: 0.6, alt: 0.45, draw: 0.3 },
    axe: { primary: 0.6, alt: 0.75, draw: 0.45 },
    oil: { primary: 0.75, alt: 0.6, draw: 0.3 },
    harpoon: { primary: 0.45, alt: 0.75, draw: 0.45, reload: { time: 1.5 } },
  },
};

/** Is Mouse 2 of this gun a thing that is held (the sights, the pistol behind his back) and not a shot? */
export function isHeld(W) {
  return W.alt.mode === 'aim' || W.alt.mode === 'hide';
}

/** Every weapon, in the order the lists of the game show them. */
export const WEAPON_ORDER = ['knife', 'revolver', 'pair', 'heavy', 'derringer', 'rifle', 'longrifle', 'shotgun', 'sawnoff', 'dynamite', 'oil', 'lasso', 'axe', 'harpoon'];

/** The same guns with their times on the beat. Nothing but the times differs. */
export const WEAPONS_BEAT = Object.fromEntries(
  Object.entries(WEAPONS).map(([id, W]) => {
    const T = BEAT.times[id];
    const alt = isHeld(W) ? { ...W.alt, time: T.aim } : { ...W.alt, interval: T.alt };
    return [id, { ...W, primary: { ...W.primary, interval: T.primary }, alt, reload: { ...W.reload, ...T.reload }, draw: T.draw }];
  }),
);

/** How far the eye is at the glass, 0 to 1, for a gun with a telescope (`aim` is 0 at the hip to 1 at the eye). */
export function scopeIn(weapon, aim) {
  if (!weapon.alt.scope) return 0;
  const t = Math.min(1, Math.max(0, (aim - 0.6) / 0.4));
  return t * t * (3 - 2 * t);
}

/** A shot at an outlaw who has not noticed the player does this much more (the reward for creeping up on him). */
export const AMBUSH = 1.5;

/** What strikes a man who lies on the ground does this much more; a cut there is as good as one from behind. */
export const DOWN_HURT = 1.5;

/** How much of its damage a shot still does at a distance. */
export function falloff(weapon, dist) {
  const [near, far, least] = weapon.falloff;
  if (dist <= near) return 1;
  if (dist >= far) return least;
  return 1 + ((least - 1) * (dist - near)) / (far - near);
}
