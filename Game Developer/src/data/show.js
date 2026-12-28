// The show in the great tent (Robin, 2026-12-28: "massive tents with audience seats etc and swings comjng down feom the
// roof, flaming rings etc"). What there is to it, and every number here, is Wade, GD's ("mine"). The rules: src/sim/show.js.

export const SHOW = {
  down: 3.4, // seconds the swings take to come down from the roof when the show begins
  high: 6.4, // metres they hang over their place until then
  hang: 2.15, // from the bar down to his feet
  reach: 2.3, // how far from his hands the bar may be when he takes it with E
  catch: 1.25, // and when it comes by in the air: then he takes it by himself
  off: 0.5, // seconds after letting go before he can take hold again
  take: 0.28, // seconds until he hangs straight under it
  light: 0.7, // how hard he is pulled down while he flies from it, against any other fall
  hop: 2.6, // what Space gives him upward as he lets go, m/s
  aside: 0.95, // metres in from the platform's edge he sets his feet down at the end of a swing
  step: 0.3, // seconds that takes
  fire: { hurt: 8, every: 0.45, thick: 0.36 }, // how near the burning hoop burns him, how much and how often
  first: 0.65, // seconds from the rope to the first ring catching fire: the catch in the rope's sound is what sets it off (Hank, SD)
  spread: 0.3, // and from one ring to the next
  early: 0.56, // seconds ahead it is told that he will pass the lowest point, so that the creak lands on it (Hank, SD)
  net: { give: 0.42, most: 7.5, least: 6 }, // it throws him up again with this part of his fall; slower than `least` it holds him
};

/**
 * The acts that go on by themselves, by the picture's own clock: the picture (src/view/bigshow.js, with Virgil, AD's show.js)
 * and the ear (src/audio/sound.js) both read them here, so that a hoof is heard as it is seen.
 */
export const ACTS = {
  // White horses round the middle ring: how far out, seconds a round, seconds a stride, how much of a stride each is
  // ahead of the one before, and where on the round each one is.
  mares: { r: 8.1, every: 9.6, stride: 0.62, apart: 0.37, late: [0.2, 0.42, 0.72] },
  // A lion through each side ring, there and back: how far to the side the ring is, half the way he leaps, how high he
  // stands, seconds there and back, how much of a leap he crouches first.
  lions: { aside: 21.7, half: 3.7, y: 1.05, every: 5.2, crouch: 0.3, late: [0, 0.35] },
};
/** Where horse `i` is at `t`, from the middle of the tent: [x, z]. */
export function mareAt(i, t) {
  const A = ACTS.mares;
  const b = (t / A.every + A.late[i]) * Math.PI * 2;
  return [Math.cos(b) * A.r, Math.sin(b) * A.r];
}
/** Where lion `i` is at `t` (west 0, east 1), from the middle of the tent, and how long ago he began to crouch: [x, since]. */
export function lionAt(i, t) {
  const A = ACTS.lions;
  const w = ((((t / A.every + A.late[i]) % 1) + 1) % 1) * 2;
  const v = Math.min(1, Math.max(0, ((w % 1) - A.crouch) / 0.4));
  return [(i ? 1 : -1) * A.aside + A.half * (1 - 2 * v) * (w < 1 ? 1 : -1), ((w % 1) * A.every) / 2];
}
