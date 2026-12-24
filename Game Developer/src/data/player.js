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
  sneakSpeed: 2.2, // Shift: slow and silent
  crouchSpeed: 2.6, // Ctrl: low, quieter, steadier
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
  noiseCrouch: 4,
  noiseSneak: 0,
  noiseLand: 9,
  // How far the player reaches with E
  useReach: 2.4,
};
