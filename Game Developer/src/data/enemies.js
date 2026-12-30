// The outlaws, as numbers. Distances in metres, times in seconds, angles in degrees. Wade, GD's ("mine").
// Robin, 2026-12-24, after his first round: "Enemies are too many and attack you too fast. You get swarmed
// immiedetly." Since then every one of them looks longer before he knows what he sees, aims longer, waits longer
// between shots, walks slower and follows less far; only so many aim at once (DIFFICULTY.shooters); and a shot
// brings only the men near it. The numbers before are in the brackets.

/** The shape a bullet meets: a body and a head, both boxes, measured up from the feet. */
export const ENEMY_BODY = { r: 0.3, h: 1.75, bodyHalf: 0.27, bodyTop: 1.45, headHalf: 0.15, headTop: 1.76, eye: 1.6, muzzle: 1.35 };

export const ENEMIES = {
  gunman: {
    name: 'Gunman',
    health: 60,
    weapon: 'revolver',
    speed: 3.0, // (3.3)
    sight: 42, // how far he sees in daylight
    fov: 110,
    hearing: 1, // times the player's noise distance
    react: 1.0, // seconds of looking before he knows what he sees (0.7)
    aim: 0.85, // seconds he stands and aims before each shot: the player's warning (0.6)
    interval: [1.6, 2.6], // between his shots ([1.1, 1.8])
    loads: [6, 1.6], // after so many shots he loads, and this many seconds more go by ("mine", Wade, GD, 2026-12-30): he says so, and it is the moment to go for him
    accuracy: 0.42, // the chance of a hit point-blank; it falls with distance
    range: 45,
    damage: 7,
    near: 7, // he backs off inside this
    far: 16, // and comes closer outside this
    leash: 16, // he follows the player this far from his post, no farther (28)
    bounty: 20,
    drop: 'ammo-revolver',
  },
  rifleman: {
    name: 'Rifleman',
    health: 50,
    weapon: 'rifle',
    speed: 2.8, // (3.0)
    sight: 55, // (70)
    fov: 120,
    hearing: 1,
    react: 1.2, // (0.85)
    aim: 1.3, // (1.0)
    interval: [2.8, 3.8], // ([2.2, 3.0])
    loads: [7, 1.6],
    accuracy: 0.5,
    range: 95,
    damage: 12,
    near: 14,
    far: 45,
    leash: 12,
    bounty: 30,
    drop: 'ammo-rifle',
  },
  shotgunner: {
    name: 'Shotgunner',
    health: 85,
    weapon: 'shotgun',
    speed: 3.4, // (4.0)
    sight: 36,
    fov: 110,
    hearing: 1.2,
    react: 0.8, // (0.5)
    aim: 0.7, // (0.45)
    interval: [1.8, 2.6], // ([1.3, 1.9])
    loads: [2, 0.8],
    accuracy: 0.85,
    range: 13,
    damage: 20,
    near: 3,
    far: 7,
    leash: 18, // (30)
    bounty: 35,
    drop: 'ammo-shotgun',
  },
  boss: {
    name: 'The wanted man',
    health: 310, // (240) 30% more (Robin, 2026-12-28); those with a fight of their own have theirs in src/data/bosses.js
    weapon: 'revolver',
    speed: 3.4, // (3.6)
    sight: 50,
    fov: 130,
    hearing: 1.3,
    react: 0.5, // (0.35)
    aim: 0.5, // (0.35)
    interval: [0.7, 1.2], // ([0.45, 0.8])
    accuracy: 0.55,
    range: 45,
    damage: 10,
    near: 6,
    far: 14,
    leash: 14,
    // Painted on Josiah Crane's wanted bill (assets/models/signs): tell Virgil, AD when this number changes.
    bounty: 250,
    drop: 'tonic',
  },
  // A man with no gun behind the bars (Robin, 2026-12-24: "a prison with prisoners behind bars"). He is no outlaw:
  // he never fights, he is not counted in "outlaws left" nor in the goal. He can be shot, and nothing is gained or
  // lost by it: a stand-in rule, mine, until Robin says (the brief's open question 13).
  prisoner: { name: 'Prisoner', peaceful: true, health: 50, weapon: null, speed: 0, sight: 0, fov: 0, hearing: 0, react: 1, aim: 1, interval: [1, 1], accuracy: 0, range: 0, damage: 0, near: 0, far: 0, leash: 0, bounty: 0, drop: null },
};

/**
 * How hard the outlaws hit and how well they shoot. `shooters`: how many of them may stand and aim at the same
 * moment; the others in the fight wait their turn (Robin, 2026-12-24: "You get swarmed immiedetly.").
 */
export const DIFFICULTY = {
  easy: { name: 'Greenhorn', damage: 0.5, accuracy: 0.7, shooters: 1 },
  normal: { name: 'Gunslinger', damage: 1, accuracy: 1, shooters: 2 },
  hard: { name: 'Desperado', damage: 1.5, accuracy: 1.2, shooters: 3 },
};

/** An outlaw who starts a fight is heard by his friends this far away (it was 16). */
export const SHOUT = 9;

/**
 * A shot nearer than this is gone and looked at (it was 20, and a man who saw the flash came from any distance:
 * that was the swarm). A man farther off who hears it turns to it and stays at his post, wary.
 */
export const GO_LOOK = 14;
/**
 * A man in a room of a house full of men ("keeps": true in a level): he hears no farther than this many metres past his
 * leash, a floor counting three times its height, and he never leaves his room to look. Without it the first shot in the
 * street brought the whole hotel to its windows, ten men at once (2026-12-28; Robin, 2026-12-24: "You get swarmed").
 */
export const KEEPS = 6;

/**
 * A man pulled or knocked off his feet (the lasso, a blow with the heavy revolver). A fall faster than `safe` metres a
 * second hurts him by `per` for each metre a second over it: from a porch roof that is the end of him.
 */
export const DOWN = { safe: 7, per: 16 };
/** A lit stick near him: he sees it after `see` seconds and runs, until it is `far` metres off. */
export const RUN_FROM = { near: 5, see: 0.45, far: 6.5, speed: 1.35 };

/** The men this near a friend who falls come to see (it was 10). */
export const STARTLE = 7;

/** A man who has just made the player out waits this long before he first takes aim (it was 0.15 to 0.5). */
export const FIRST_AIM = [0.6, 1.1];
