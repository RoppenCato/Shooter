# The Noon Train from outside, "The lady", for the game

Virgil, AD, 2026-12-27. For Wade, GD. Robin picked it from three stills, in my chat, 2026-12-27: **"The lady"**. Everything
else here is mine until he has judged it.

A proud passenger train that the gang has taken: bottle green, cream and brass, tall ochre wheels, a diamond stack, a varnished
cab, flags. The railway is the Rio Seco & Western. Golden grass, a river with cottonwoods, telegraph poles, white smoke.
No wall, floor, door, window or ladder of yours is moved. The numbers of `cars.js` are as they were.

## What is here

- `models\train\`: the whole of `assets\models\train\` as it is now: your five rooms as before, and new: the engine and tender
  (`lady.js`), the outsides of all cars (`outside.js`), rooms for the caboose, the stock car and the box car (`freight.js`), what
  turns (`run.js`), the land (`land.js`), what stands on it (`halt.js`), the smoke (`smoke.js`), the painted words (`words.js`), the
  door to it all (`ride.js`), and the still light (`light.bin`, 220 KB, fetched when the level opens).
- `game.patch`: seven of your files. `before-after.jpg`, `train.jpg`: the running game. `train.mp4` (kept out of git): 20 seconds.

## How it goes in

1. `models\train\` over `assets\models\train\` (keep the `NOTES.md` that lies there).
2. `git apply` the file `game.patch` in your folder. Checked against your folder as it stood this evening: it goes in clean.

What the patch does:

- `data\cars.js`: every car is `drawn`. `inner` stays (my rooms ask for it). `trim` is not drawn any more for the cars; it is yours to clear away.
- `view\train.js`: 480 lines shorter. What is left: the clock (`info.gone`, metres of land gone by), the mesas, and `carCoat` and
  `drawTrim`, which the houses and the mountain borrow. `info.stack` is gone.
- `view\view.js`: `makeRide(..)` once, `ride.build(level)` for a level with a train, `world.train?.gone` handed on every frame.
- `view\fx.js`: your smoke is out; mine is a shape of its own. Dust off the land goes on as before.
- `data\levels\noon-train.js`: `sun: { azimuth: 246, height: 41 }`, read by `sim\level.js` and `view.js`, for this level only: the noon sky
  is untouched. The front picture (`front`) moves to the sunny side of the engine: that is the picture Robin picked.

After any change to a wall, a window, a door or a lamp of a car, in my folder, two seconds:
`node tools\train-light.mjs <path to cars.js> <path to light.bin>`.

## The three things you asked for

- **The men on the roofs are easy to see.** The roofs are pale grey boards, the men are dark. The smoke goes straight up first: 8 metres
  behind the stack its underside is over 10 metres high, and it drifts off to the west. Looked at from six roofs towards the engine, it hides
  nobody. The man on the firewood stood dark against the black boiler; its back is now pale.
- **The wheels keep the train's time.** Everything stands where `gone` puts it: 13 m/s, a rail joint every 7.8 m, which is 0.6 s. The wheels
  turn by the same metres. When the game stands still, all of it stands still.
- **The budget**, below.

## What it costs

As `stats()` counts, high quality.

| | before | now |
|---|---|---|
| the heaviest picture I found, the whole train in sight | 688 000 triangles, 216 draws | 593 000, 214 draws |
| on the roof of the coach, looking forward | 656 000, 182 draws | 551 000, 185 draws |
| one frame at 1920 by 1080 on Robin's PC, the front picture (your old one, my new one) | 2.5 ms | 2.1 ms |
| the same level on `low`, on a roof | not measured | 349 000, 112 draws |

- In play it is more: Wade, GD's bot rode the level from the caboose to Hollis and saw 448 000 to 644 000 triangles and 116 to 260 draws
  (2026-12-27, his commit e9a68c7).
- The train alone: 137 000 triangles with its shadow, about 40 draws (your limit: 300 000 and 200). The engine 11 300 with its cab, the
  tender 7 000, a passenger car's outside about 10 500, a freight car's about 5 000. New rooms: 4 900, 3 800 and 2 500.
- The land with the mesas and the track: 340 000. Lantern Gulch's land in the same count: 346 000. The smoke: 25 000, one draw.
- The first load: about 71 KB more, packed (the painted words are a good part of it). The light, 220 KB, comes when the level opens.

## What runs past

The ground is the same again after 480 metres. The plants, the trees, the halt and the farm have longer rounds, so the eye finds no repeat.
Every 1440 metres, a little under two minutes: the halt of San Lucas with its water tower, close on the west side; cattle beyond the river;
a small farm with a wind pump to the east.

**For Hank, SD:** the halt passes the middle of the train 87.7 s after the start, and again every 110.8 s. A change in the wheels' sound
there (the platform, 18 m long, throws it back) would be fine. Not needed.

## The words on the cars

RIO SECO & WESTERN, NOON, EXPRESS & MAIL, 27, SAN LUCAS (the coach), DINING CAR, EVENING STAR (the sleeper), LONG GONE (the saloon),
R. S. & W., 1142, CABOOSE 13, and 4 on the engine. All mine. A new word: `node tools\train-words.mjs`, in my folder.

## Tested

Your 371 tests, in my copy: all pass. Every car from inside and outside, the roofs, `low`, and leaving the level and coming back twice:
no error, and nothing left behind in memory.

## Open, and not tested

- I have not played the level through myself. Wade, GD's bot has, on screen, without an error.
- Not tried on a weak laptop.
- The platform of the halt goes through a man who has fallen off on the west side. He is lost by then anyway.
- The flags and the steam: the flags are stiff, and I left out steam at the cylinders; what I tried looked like balls.
- The town's name San Lucas on the coach and the halt is my choice, and so is the railway's.

Origin: all of it drawn in code here. Nothing from outside.
