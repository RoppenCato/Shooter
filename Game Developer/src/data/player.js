// The player's felt numbers, all in one table: balancing is editing these, not the code. Metres and seconds.
// Every number here is Wade, GD's first guess ("mine") until Robin has played it; his words go in docs/lessons.md.

export const PLAYER = {
  health: 100,
  radius: 0.3,
  standHeight: 1.8,
  standEye: 1.65,
  crouchHeight: 1.1,
  crouchEye: 0.95,
  crouchTime: 0.16, // seconds from standing to crouched
  runSpeed: 5.4,
  sprintSpeed: 7.4, // Shift, forward (Robin, 2026-12-27: "Holding shift should be sprinting, not sneaking"); it never tires him ("mine")
  crouchSpeed: 2.6, // Ctrl: low, silent, steadier
  accel: 55, // how fast the speed follows the keys on the ground, m/s²
  airAccel: 14,
  jumpSpeed: 6.5, // with the gravity below: a jump of about 1.05 m, enough for a crate or a barrel
  gravity: 20,
  maxFall: 28,
  stepHeight: 0.4, // a porch or a stair is walked up, not jumped
  climbSpeed: 2.4, // up and down a ladder, m/s
  ladderOff: 0.4, // seconds a ladder is let alone after Space lets go of it
  jumpBuffer: 0.12, // Space pressed this long before landing still jumps
  coyote: 0.1, // and this long after walking off an edge
  fallHurtSpeed: 12.5, // landing faster than this hurts (a fall of about 4 m)
  fallHurtPerSpeed: 6,
  // How far away an outlaw hears the player, in metres
  noiseRun: 10, // (13 until Robin's first round, 2026-12-24: a run brought too many of them)
  noiseSprint: 15,
  noiseCrouch: 0, // the quiet way, since Shift is the sprint (it was 4, and Shift the silent sneak, until 2026-12-27; "mine")
  noiseLand: 9,
  // How far the player reaches with E
  useReach: 2.4,
  // Water (a level with a lake; Robin, 2026-12-27: "cozy big village by a big lake"). The rule is mine: he
  // wades where it is shallow and swims where it is deep, slowly and with no gun in his hand.
  wadeSlow: 0.5, // at the deepest he can still stand in he walks at half his speed
  wadeCrouch: 0.6, // deeper than this he does not crouch (his head would be under)
  swimDepth: 1.3, // feet deeper than this under the surface: he swims
  swimSpeed: 2.3,
  swimAccel: 9, // the water is slow to take him and slow to let him go
  swimRise: 1.6, // how fast the water lifts him, m/s
  swimStroke: 1.7, // metres between two strokes heard
  noiseSwim: 3,
  swimHeight: 1.5, // a swimmer lies low in the water: he goes under a bridge, a jetty
  swimEye: 1.42, // and his eyes are a hand over its surface
};
