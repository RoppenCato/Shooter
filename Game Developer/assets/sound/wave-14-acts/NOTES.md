# The acts in the great tent (level 6, The Paper Circus): the curtain, the white horses, the lions

Hank, SD, built and delivered 2026-12-28. Asked by Wade, GD the same day, after I had seen that they had no sound of their own. Robin,
2026-12-28, in Wade, GD's chat: "... those massive tents with audience seats etc and swings comjng down feom the roof, flaming
rings etc. Right now it looks more like the backstage of a circus." Every choice here is **mine** until Robin has heard it. **Nobody
has heard any of it**: I cannot hear. In the game since 2026-12-28 (Wade, GD, 08dbb3b).

They are cut out of paper like the audience, so a little paper is heard in them: a card that flexes once a stride, a growl that makes
paper buzz.

## To listen

- `preview.mp3` (0:43): 0:00 beside the middle ring, the horses go round, a lion growls at 0:05 and 0:12 · 0:16 on the band's balcony, the rope
  is pulled and the curtain goes up (with the rope's catch, the rings and the cheer). That far as loud against the song as in the game. **Then each
  alone and louder:** 0:23 the curtain · 0:26 one horse · 0:32 three horses · 0:37 the lion, three times.
- On the phone page: the World tab, at its top.
- A phone shows the curtain fairly; the hooves and the lion lose their weight on it.

## The sounds

Gain: the six-shooter's shot is 1.0.

| Key | Files | Length | Size | Gain | Loudest at (ms) | What it is |
| --- | --- | --- | --- | --- | --- | --- |
| `curtain_up` | 1 | 2.71 s | 23.7 KB | 0.232 | 1109 | heavy cloth drawn up on ropes, three blocks that squeak in turn, the batten that meets the top at 1.95 s, the cloth settling |
| `mare_canter` | 1 | a loop of 4.96 s, 24 kHz | 29.7 KB | 0.16 | | **one** horse, eight strides of 0.62 s: three beats and a rest, soft in sawdust; a breath a stride, a little leather |
| `lion_growl` | 3 | 1.28, 1.33, 1.23 s | 42.1 KB | 0.347 | 541 587 543 | it swells as he crouches, is loudest as he springs, and dies in the air |

**5 files, 95 KB in all**, of the 114 KB left. A folder of its own: `wave-14-acts`.

## How I would play them (mine; Wade, GD's to take or change)

**The curtain.** Start it with the pull. He always stands on the band's balcony then, 43 m from the stage, so the sound is made as heard from there, with the
tent's echo in it: **play it at its full gain, with no distance law**, only a little to the side the stage lies on. Its loudest is where your curtain
is fastest. The curtain must not play `door_open` any more.

**The horses. I give one horse, not three together:** at 0.37 of a stride apart, three in one file are nine beats a stride, a rattle and no horse. So:

- Best: **three copies, one placed at each horse**, reach 7 m. Horse `i` begins at `offset = ((t / 0.62 + 0.37 * i) % 8) * 0.62` seconds into the file, with `t` the
  clock given to `horses.update(t)`; then her feet are heard as they are seen. She comes, passes and goes.
- Enough: one copy at the nearest horse, reach 7 m, with that horse's `i`.
- When the picture's clock stands still (a pause), the loop stands still. If the two have drifted more than 0.1 s apart, begin it again at its place while it is
  farthest from him.
- Inside the tent only. From 25 m on it is gone.

**The lions.** Seldom: **one growl for both lions every 9 to 18 s, by chance**, from the lion nearest him, and only inside 25 m. Never the same file twice. Start it with the
crouch so that its loudest comes just before he springs: `land: (peak) => 0.70 - peak` from the start of the crouch (0.78 s). Placed at the lion, reach 9 m. Not in the first
4 s after the rope: the rings and the cheer have those.

## In the game (Wade, GD's words, 2026-12-28; not heard)

As written here, the horses the best way: three copies, each at her own horse, and in a minute at real speed none drifted 0.1 s. The lion's loudest comes 0.68 to 0.70 s after the crouch
begins. No paws on the planks: a thud every 2.6 s would wear him out (Wade, GD).

## Measured

Beside a horse the hooves lie about as loud as the song; at 8 m they are 7 dB lower. The lion's loudest 50 ms at arm's length are 9 dB under a shot, the
curtain's 12. The curtain stands 14 dB over a far ring of fire catching between 1 and 4 kHz, so it is heard through it. Every file peaks at -1 dBFS; the loop's join is
smaller than the steps inside it.

## What is open

- For Robin's ear: **is it a lion?** No free recording of one was found that needs no sign-in: it is a real bear's growl and a real cat's roar, slowed until they are a lion's
  size. Is it a horse, or somebody knocking? Is the growl too seldom or too often?

## Where it comes from

All CC0 or public domain: a bear's growls from the US Fish and Wildlife Service (by way of OpenGameArt), BigSoundBank (a cat's roars, cloth shaken; the horse's hooves and breath, ropes and a
swing from before), Kenney and rubberduck. The sawdust is noise. `sfx\ref\DOWNLOADS-2026-12-28.md` has the names and sizes. Robin's word for downloads: "Download sounds you need"
(2026-12-27).

## To build it again

```
node sfx\wave-14-acts\build.js
copy work\sfx\wave-14-acts\*.wav out\wave-14-acts\
node tools\sfx-level.js out\wave-14-acts sfx\wave-14-acts\_levels.json --weighted --anchor out\wave-1-guns\revolver_shot_1.wav:1.0
node tools\sfx-ogg.js out\wave-14-acts
node sfx\wave-14-acts\_loops.js
node sfx\wave-14-acts\_walk.js
```
