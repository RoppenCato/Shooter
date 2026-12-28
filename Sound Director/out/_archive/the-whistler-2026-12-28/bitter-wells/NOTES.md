# Bitter Wells: The whistler, the long one

Hank, SD, 2026-12-27. For level 1. **Robin's pick of three, written out**: "I like this one Bitter Wells and the title, A: The whistler. The others not so much." (Robin, 2026-12-27, in my chat)
**Nobody has heard the long version yet**: Robin has heard its first 58 seconds; I cannot hear.

D dorian, 4/4 at 100, 64 bars, 153.6 s (2:34), a seamless loop. The tune comes four times, each time in another colour, with
something new between. The beat never stops and no stretch is made by taking parts away.

| Time | Bars | What |
| --- | --- | --- |
| 0:00 | 1-8 | the tune, whistled |
| 0:19 | 9-16 | the guitar's running tune, a fiddle under it |
| 0:38 | 17-24 | the tune whistled, the fiddle under it, a tambourine |
| 0:58 | 25-32 | **new**: the fiddle climbs a broad tune; the guitar rolls, one string at a time; the bass walks |
| 1:17 | 33-40 | **new**: the whistle calls, the guitar answers, twice; the beat leans 3 + 3 + 2 |
| 1:36 | 41-48 | the tune low on the fiddle; the whistle hangs long notes over it |
| 1:55 | 49-56 | the guitar's running tune, the fiddle high over it |
| 2:14 | 57-64 | the tune by two whistles, the fiddle under them, one big drum now and then |

- **The first 24 bars are the version he picked**, the same notes played by the same instruments; only wider, and set by the same numbers.
- **It is wider than the short one (mine):** the guitar stands left, the fiddle right, the whistle in the middle. The short one has
  everything in one point; all four songs Robin gave as examples are wide.
- **Who plays:** Sonic Pi, as in the version he liked. The boots, hands, tambourine and drum are recordings; the rest is made.
- **For Robin's ear:** is it still his tune after 0:58; is the fiddle at 0:58 too sweet for the place; does 2:34 get dull in a long
  level. A part that does not please him comes out; the tune stays.

## For the game (Wade, GD)

`game\bitter-wells.ogg`: stereo, 48 kHz, 2248 KB (the budget is 2.5 MB), 7,372,800 samples, whole bars: loop it end to start, no fade. A
start for its gain: **0.28**, mine: that puts it about 15 dB
under the six-shooter's shot and never closer than 13 (measured the way the effects are), so the guns stay the loudest. For Robin's ear. The beat: 0.6 s; bar one is at the first sample, so the gun's sixteenth of
0.15 s can lie on it. One mix (Robin, 2026-10-14). The boots, hands, tambourine and drum are one part in the source, so the drums alone
for the beat test can be made when asked for.

## Measured

-18.6 LUFS, true peak -2.3 dBFS, no limiter at work. By section (LUFS): -18.6 · -20.6 · -18.2 · -18.0 · -19.1 · -18.1 · -19.5 · -17.2.
The step over the loop point is 0.86 % of full scale, smaller than nine in ten of the steps in the music round it; no dropouts.
Every part was recorded alone and set against the tune by measurement (`tools\balance.js`; the table is `DESK` in the source).

Source: `music\bitter-wells\bitter-wells.rb`. To build it again: `node tools\render-many.js music\bitter-wells\bitter-wells.rb`.
