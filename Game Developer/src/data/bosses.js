// The six wanted men, each with a fight of his own (Robin, 2026-12-27: "Make the bosses have something special to
// them that makes them feel different. Like the one in the circus can be a clown qnd mid fight he runs into "crazy
// house" and you fight him there."). The clown and his flight are Robin's; the other five, and every number here, are
// Wade, GD's ("mine"). Metres, seconds, and parts of his health (0.5 is half). A level gives a man his fight by its
// name, and the places it uses: `fight: { kind: 'clown', posts: [...] }`. The rules are in src/sim/bosses.js.
//
//   phases  when his health comes down to these parts he does what is his. No single ball takes him past the next
//           one, so nobody misses it.
//   health  his own, so a coach gun does not end him before he has shown what he can. All of them 30% up since Robin,
//           2026-12-28 ("The bosses needs qbout 30% more hp"); before: 400, 360, 400, 500, 560, 500, 440.
//   keep    while he does it and runs to his next place he loses no more than this much below that part.
//   open    a hit while he is open (loading, out of breath) does this many times its harm.
//   says    the line on the screen when he does a thing; %s is his name, %to where his level sends him (docs/names.md).

export const FIGHTS = {
  // Josiah Crane: the fast gun. He lets you draw first. Three shots in a row, and after six he must
  // load: that is the moment. From half his health he empties the whole gun at once.
  duel: {
    health: 520,
    phases: [0.5],
    open: 1.5,
    near: 24, // he waits for the draw only this near
    wait: 3, // seconds he waits for you
    draw: 0.35, // his aim when he draws
    rounds: 6,
    burst: 3,
    gap: 0.26, // between the shots of a row
    follow: 0.5, // the chance of the second and third shot against the first's
    reload: 2.4,
    late: { burst: 6, gap: 0.2 },
    says: { duel: '%s waits for you to draw.', reload: '%s is loading!', angry: '%s empties his gun!' },
  },
  // Silas Varn: dynamite, thrown to drive you out of cover; hit him as he throws and it falls at his
  // own feet. At half his health he puts out every lamp in the cabin, and only the candle on his hat is left.
  dynamite: {
    health: 470,
    phases: [0.5],
    keep: 0.1,
    open: 1,
    first: 1.6, // seconds into the fight before the first stick
    every: [4, 6],
    near: 3.4,
    far: 24,
    throw: 0.7,
    snuff: 0.6,
    dark: 11, // metres round him in which the lamps go out
    run: 4.6,
    lost: 7,
    leash: 6,
    says: { snuff: '%s puts out the lamps. Look for his candle.', drops: '%s drops the dynamite!' },
  },
  // Slim Hollis, on the train: steam. Twice he pulls the valve, the cab fills with steam that burns and hides him,
  // and he is gone along the boiler to the engine's front, and back again.
  steam: {
    health: 520,
    phases: [0.67, 0.34],
    keep: 0.08,
    open: 1,
    valve: 0.6,
    run: 5.4,
    lost: 9,
    leash: 5,
    says: { valve: '%s opens the valve. The steam burns!' },
  },
  // Colonel Rook, in the grand hotel: the officer. He runs at you with his sabre, straight; step aside and he is out of
  // breath. Twice his bugle calls his guards, and two of those still alive come.
  sabre: {
    health: 650,
    phases: [0.7, 0.4],
    keep: 0.08,
    open: 1.75,
    first: 2,
    every: [3.6, 5.6],
    near: 2.2,
    far: 11,
    raise: 0.8, // the warning
    charge: 1.4,
    speed: 8,
    reach: 1.05,
    damage: 26,
    push: 1.6,
    spent: 1.8,
    whistle: 0.8,
    guards: 2,
    call: 42, // metres his whistle is heard
    says: { whistle: '%s calls his guards!', alone: '%s calls his guards. Nobody comes.' },
  },
  // Ezra Shrike, in the brewhouse: the strong man. He throws full barrels (shoot one in the air and it bursts) and brings
  // his mallet down on the boards when you come close: jump, and it does nothing. From half his health he throws two.
  casks: {
    health: 730,
    phases: [0.5],
    open: 1,
    first: 1.2,
    every: [3.6, 5.2],
    near: 3.6,
    far: 20,
    lift: 1,
    again: 0.55,
    slam: { near: 2.9, raise: 0.65, r: 3.2, damage: 24, every: 2.6 },
    says: { angry: '%s throws with both hands!' },
  },
  // Ambrose Quill: the clown (Robin). At half his health he laughs, and runs for the house his level names (`to`);
  // on the way he cannot be brought down. In there he fights from room to room, and his laugh tells where he is.
  clown: {
    health: 650,
    phases: [0.5],
    keep: 0.1,
    open: 1,
    laugh: 0.8,
    run: 7.4, // faster than the player (5.4)
    lost: 16, // seconds after which he is put in his room if nobody sees him
    leash: 3,
    part: 0.11, // he leaves a room when he has lost this much of his health in it
    stay: 7, // or has been in sight this long
    close: 2.6, // or you come this close
    last: 0.12, // with less than this he runs no more
    again: 6.5, // seconds between his laughs while you look for him
    says: { flees: '%s runs for %to!' },
    chase: '%s runs for %to. After him!',
    goal: '%s is in %to. Follow his laugh',
  },
  // The trapper in white fur, in the town on the cliff: a man you do not see. One slow, hard shot, then he must load: that is
  // the moment. He throws up the snow, and when it falls he is somewhere else; where he stood lies a trap.
  snow: {
    health: 570,
    phases: [0.67, 0.34],
    keep: 0.08,
    open: 1.6,
    first: 5,
    every: [9, 13], // seconds between two of his flights
    close: 4, // nearer than this he does not wait for that
    rest: 3.5, // but never sooner than this after the last one
    whirl: 0.55,
    cloud: { r: 3.4, time: 4.2 },
    traps: 7, // no more than this many of his own lie about
    run: 6,
    lost: 7,
    leash: 2,
    shot: { aim: 0.95, damage: 26, weapon: 'rifle' }, // his warning is long and his ball is hard
    reload: 1.7,
    says: { whirl: '%s is gone in the snow. Mind his traps!' },
  },
  // Lazarus Pell, the undertaker, among his coffins (Robin, 2026-12-28: "Very dark and creepy"). He steps into one and the
  // lid shuts; a way runs behind them all. A lid creaks and light shows under it: there he comes out, with a coach gun. Struck
  // as he steps out, or while he loads, it costs him more. At half his health the lights go out.
  coffins: {
    health: 620,
    phases: [0.5],
    open: 1.6,
    first: 5,
    every: [3.8, 5.6], // seconds he stays outside: one shot, or two
    enter: 0.5,
    gone: [1.6, 2.8], // seconds nobody knows where he is
    creak: 1.25, // the warning
    step: 0.55,
    draw: 0.35, // his aim when he is out
    run: 4.8,
    lost: 6,
    leash: 5,
    dark: 60, // metres round him in which the lights go out
    snuff: 2.6, // and his guest's lantern, for so long
    shot: { aim: 0.8, damage: 24, weapon: 'shotgun' },
    reload: 1.8,
    says: { enter: '%s shuts the lid. Watch for the light under the others.', dark: '%s puts out the lights!' },
  },
  // Enoch Tarr, who had the dam blown, over the drowned town: the diver. He shoots his harpoon gun from a roof, leaps into the
  // water and only his bubbles show; he comes up on another roof, and while the water runs out of his gun he can do nothing.
  // Twice he whistles to the dam, and the water climbs. His bubbles can be shot, with the one gun that shoots under water.
  diver: {
    health: 780,
    phases: [0.67, 0.34],
    open: 1.4,
    bite: 110, // so much harm in one go, and he is off into the water
    most: 170, // and more than this nobody does him before he is
    swims: true, // his places need no way on foot between them; each has an `edge`: [x, z] in the water beside it
    near: 19, // metres: so near before he begins
    first: 4,
    every: [5.5, 7.5], // seconds he stays up: two shots
    rest: 3,
    close: 4,
    crouch: 0.35, // the warning
    dive: 0.6,
    deep: 1.7,
    swim: 6.4,
    gone: [1.4, 2.4],
    rise: 0.65,
    drip: 1.4,
    draw: 0.4,
    whistle: 1.2,
    leash: 1.5,
    cut: { r: 1.5, damage: 14, every: 2 },
    shot: { aim: 0.9, damage: 25, weapon: 'harpoon' },
    reload: 1.5,
    says: { dive: '%s is under water. Watch for his bubbles.', sluice: '%s whistles to the dam. The water is rising!' },
  },
};

/** What flies: how it is thrown (metres a second over the ground, the pull down), and what it does where it ends. */
export const FLYING = {
  dynamite: { speed: 9, g: 13, most: 1.3, size: 0.13, fuse: 2.3, bounce: 0.32, r: 3.7, damage: 48, men: 80, things: 130, noise: 45, push: 3 },
  // The player's own stick (Robin, 2026-12-27: "Do dynamite"): thrown by src/sim/hands.js. It reaches a little farther
  // than Silas Varn's and does more to men; it does not spare the one who threw it.
  stick: { speed: 14, g: 13, most: 1.3, size: 0.13, fuse: 2.6, bounce: 0.3, r: 4.4, damage: 60, men: 150, things: 220, noise: 45, push: 4 },
  // Lamp oil (src/sim/oil.js): no fuse, it breaks on the first thing it meets.
  oil: { speed: 13, g: 13, most: 1.3, size: 0.13, fuse: Infinity, bounce: 0, r: 1.9, damage: 0, men: 0, things: 0, noise: 16, push: 0 },
  // Fireworks (src/sim/rockets.js): nearly straight, and it bursts on what it meets or when it has burnt out. `noise`: every man
  // that far off hears where it burst.
  rocket: { speed: 30, g: 2.2, most: 1.3, size: 0.12, fuse: 1.15, bounce: 0, r: 3.6, damage: 34, men: 120, things: 120, noise: 60, push: 4 },
  cask: { speed: 13, g: 9, most: 1.4, size: 0.34, fuse: 5, bounce: 0, r: 1.5, damage: 24, men: 30, things: 60, noise: 14, push: 0 },
};

/** The steam of the engine: how far it reaches, how long it hangs, what it costs a man who stands in it. */
export const STEAM = { r: 3, time: 5.5, every: 0.5, damage: 3 };
