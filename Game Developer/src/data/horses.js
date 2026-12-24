// Horses (Robin, 2026-12-24, in Virgil, AD's chat: "Make horses that can stand a little bit of everywhere it makes
// sense, outside salons etc."). The form is Wade, GD's and Virgil, AD's together; the numbers are mine.
//
// A level says:   horses: [{ id, at: [x, z], deg, y?, tied?: [x, y, z] }]
//   deg   which way it looks, as an outlaw's `face`: 0 north (-z), 90 west; it grows counter-clockwise seen from
//         above. Any angle.
//   y     the ground under its hooves; left out, the reader finds the ground there.
//   tied  where its rope ends (a rail). The picture's only; the rules do not read it.
//
// A horse never walks. In the rules it is a body that stops men and balls: three square boxes set along its
// spine, since the world's boxes are not turned. That is 2.2 m long at any angle, within a hand's width. Its neck
// and head are seen only. A ball that strikes it says the material "horse" and `on` the horse's id, so the picture
// can make that horse start and the sound can give it a thud. Whether a horse can be hurt is Robin's to say (the
// brief's open question 14); until then a ball stops in it with dust and nothing more.

export const HORSE = {
  box: 0.7, // each box, square, in metres
  step: 0.75, // from the middle of one box to the next, along the spine
  high: 1.55, // to the top of its back
};
