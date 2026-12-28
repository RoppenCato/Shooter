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
  spread: 0.3, // seconds from one ring catching fire to the next
  net: { give: 0.42, most: 7.5, least: 6 }, // it throws him up again with this part of his fall; slower than `least` it holds him
};
