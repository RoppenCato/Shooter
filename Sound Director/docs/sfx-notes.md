# Sound effects: the method, the measures, the rules learnt

The general part of what two studios learnt making sound effects for Robin (2026-10-15 onward), after his verdicts on
the first sets ("missing the mark on all of them; look online for tips on how it can be done nicely in Sonic Pi"). The
rules in `docs\rules.md` hold; these are more specific. The exact commands are in `docs\pipeline.md`.

## 1. An impact is four or five layers, each in its own slot and with its own job

| Layer | Job | Where it sits | How long |
| --- | --- | --- | --- |
| transient | the first millisecond: tells the ear *that* something hit | broadband, bright | 1 to 10 ms |
| body | *what* was hit: wood, stone, skin; the identity | low mid to mid (150 Hz to 1.5 kHz) | 50 to 200 ms |
| sub (weight) | *how heavy*; felt more than heard | below 100 Hz | 50 to 150 ms |
| detail | *what flew off*: chips, grit, splinters | high (2 to 8 kHz) | 10 to 60 ms, may arrive late |
| tail | the place: room, distance | spread | for a game sound, almost none |

1. **Set the body first.** It is the anchor and usually the loudest layer; the others are fitted to it.
2. **One layer owns the low end.** Roll the lows off the body and the detail, or the bottom turns to mud.
3. **Line the transients up to the same millisecond.** Layers that are not aligned read as two hits. The detail may
   land a few milliseconds late, for texture; the tail may run past the rest.
4. **Detail is a flavour, not a lead.** The commonest mistake is a high layer that dominates.
5. **Contrast makes weight.** A hit sounds heavy against silence before it, not by being loud; a short tail leaves
   that silence for the next hit (gameplay strikes come fast).
6. **Variation.** Several takes with small changes of pitch, timing and balance; the game picks one at random.
7. **Listen in context, against a reference.** The studio cannot listen; each set ships with a note of which lever to
   pull if it reads wrong.

## 2. What the first sets did wrong

- **Tonal bodies.** The body (the identity layer) was a synth: sines, bells, then plucked strings. A pluck at 73 Hz is
  a bass note with a pitch; real wood and stone have no pitch the ear can name. That is the "cyber" and the "missing
  the mark" in one.
- **No weight layer of its own**: a brown-noise burst inside the same low-pass as everything else, so the low end was
  shared and muddy.
- **Transients spread on purpose** ("blade, then haft") over 6 to 12 ms: the ear heard a flam, not one strike.
- **Detail too present and too tonal** (pink-noise grains at the level of the body; a triangle "snap").

## 3. The method: recorded samples and noise only

No oscillator anywhere in a strike (a sine or triangle only in the sub layer, where it is pitch-free to the ear, and
even there a slowed drum sample is preferred). The layers are defined in `sfx\_kit.rb`.

| Layer | Material | Treatment |
| --- | --- | --- |
| transient | a skin slap (`:tabla_tas1`), `:perc_snap2`, `:elec_tick`, at rate 1.3 to 2.5 | `sustain: 0.005..0.01, release: 0.02..0.03`; it must not ring |
| body | wood: `:perc_door` at rate 1.0 to 1.8; stone: `:perc_impact2` at 1.2 to 1.6; skin and earth: the toms; a recording from the library | `finish` and `release` cut it to 80 to 160 ms; the sample's own room is cut with it |
| sub | `:bd_boom` at rate 0.6 to 0.8, `:drum_tom_lo_hard` at 0.7 | under `with_fx :lpf, cutoff: 55..65`, 60 to 120 ms, quiet |
| detail | `:perc_snap` at rate 1.5 to 2.5 for chips and grit; `:pnoise` grains through a band-pass for dust | 15 to 30 ms after the strike, 20 to 35 percent of the body's level, two or three grains falling away |
| tail | none; the game's room can add its reverb | everything under one plain `with_fx :lpf, cutoff: 108..115` so nothing is glassy |

The envelope of the whole strike: the peak inside the first 5 ms, most of the energy gone by 120 ms, silence by 250 ms.
Variation: three seeds per sound; the body's rate moves 5 percent, the detail's timing 10 ms, the transient's level
15 percent: different enough not to sound like a machine gun, the same enough to be one tool.

## 4. Swings

- **A swing is a build to one moment, the contact.** The game lands the blow some 100 to 400 ms into the windup, so a
  swing is timed so its loudest 10 ms falls on contact and is cut at the hit. A swing loud from its first 10 ms and
  flat for 170 ms is a burst of hiss, not a blade passing: start 20 dB or more under the peak.
- **No resonant filter on noise.** A band-pass with a high res sweeping over noise is a pitched, synthetic wind: the
  "cyber" colour again. Recorded whooshes (`:perc_swoosh`, `:ambi_swoosh`), trimmed so their own peak lands on the mark,
  or noise under plain low- and high-pass filters.
- **The mirrored pass:** a recorded whoosh played backwards swells into its own attack, so backwards-then-forwards
  (approach a little higher, going away a little lower) is a blade passing by construction.
- **Robin's own swings, measured (2026-10-15):** a low-mid "whoom" centred at 300 to 400 Hz, rising from 38 dB under to
  its peak in about 50 ms and down 28 dB 40 ms later; nothing above 1 kHz. Every studio swing was a hiss centred at 2.8
  to 5.7 kHz, or a rumble at 121 Hz. For other weapons: recorded material in his manner, the weight setting how low and
  long (the playback rate), measured against his before he hears them.

## 5. Hits

- **The slap or crack in the 1 to 4 kHz octaves is the loudest moment** (Robin, 2026-10-16: a hit all body reads as "a
  bump"; the reference "a sharp fleshy slap"). Targets: attack under 5 ms; centre 800 to 1600 Hz; a third or more of the
  energy from 1 to 4 kHz, under a fifth below 250 Hz; 150 to 250 ms, 30 dB down by about 120 ms.
- Sonic Pi has recorded slaps: the tabla strokes are a hand on skin (`tas1` to `tas3` at 650 to 750 Hz, `na` at about
  900); `perc_snap` is a crack (89 % between 2 and 8 kHz). Real flesh: a recorded hand slap on skin (2.7 to 6 kHz,
  attacks of 1 to 2 ms) over a recorded punch high-passed at 185 Hz, the low end small.
- Keep the low body small and short under a high-pass; start a sample past its own build-up when its peak comes late; a
  plain low-pass near 6 kHz keeps a hit sharp without hiss. In a layered sound, measure the attack as the time to within
  3 dB of the peak.

## 6. Building from recordings

- **Sonic Pi plays WAV, FLAC and OGG** as samples, so a pack is layered straight from its folder; **not MP3** here. To
  measure a FLAC or an OGG, play the files one by one in a small decode file and let `render-sfx.js` split them.
- **Look at the head of every file.** Some start with 20 to 70 ms of silence: layered at once with one that does not,
  the knock lands after the thump and the blow is soft. The split's trim times give the lead; `start:` skips it.
- **Do not use Sonic Pi's `onset:` to pick a hit**: on some files slice 0 is a near-silent sliver. Cut each hit out of a
  decode render instead (the split trims at the sound's start) into `ref\cut\`, peak-normalised.
- **Recorded levels differ by 30 dB and more between packs.** Layer from peak-normalised pieces, or the quiet one
  vanishes.
- **The attack measure follows the biggest sample**, and a low wave's samples are big: a blow whose knock is 10 to 20 dB
  under its thump reads as slow even when the knock is at 1 ms. The knock must be the loudest moment.
- **A recording's loudest moment is not its peak sample.** Timing to the game (a crash landing at 0.95 s) uses the
  loudest 10 ms. **A splat that peaks late makes a flam**: only a quick one works under a slap.
- **A pack may hold a copy** (two files with correlation 0.999); **a recorded yell may start with a long silence**: cut
  past the head.
- **A decode's slot must be longer than its lead-in**, or label the pieces by number: with short slots the labeller
  named every piece two recordings off and three renders were built on the wrong knock. Slots of 3 s or more, and
  check one piece by ear or by its length.
- **Heavy impacts in free packs are low thumps** (98 to 133 Hz, all under 250 Hz, a 15 ms swell): under a knock they add
  weight; louder than the knock they set the attack and the sound turns dull. A small hard object (a die, a chip) is a
  bright knock at 2.5 to 3.5 kHz with an attack under 3 ms; few packs have one.

## 7. Levelling

- **Level by a hearing-weighted loudness, not plain RMS.** Plain RMS over-counts low thumps (they measure loud and sound
  quiet): `tools\sfx-level.js --weighted` high-passes at 100 Hz and adds a 4 dB shelf above 1.5 kHz over the loudest
  50 ms. A normalised file can measure louder than a heavier one: set the ladder from the printed loudness, and check
  that no gain has hit the ceiling of 1.0.
- **Targets in a spec are dB against the anchor as the ear measures it.** When a sound must match one the game plays,
  level it against that sound itself (its file and its gain as the anchor, target 0), then write the equivalent target
  against the anchor into the spec. "As loud as the dash" or "heavier than the swing" are measured, not guessed.
- **The anchor moves with the archive.** When the anchor sound is replaced in the game, keep levelling against its file
  where it now lies, so a new sound sits where the game's mix already is; `docs\pipeline.md` names the path.

## 8. The phone

- **Measure the band shares before a sound ships for a phone.** Sounds with 95 to 100 % of their energy under 250 Hz
  (a hurt, a stagger, a slam, a thunder) nearly vanish on a phone speaker. Use them only under a sound that lives in
  the mids (a wooden knock, a club's hit, a recorded breath); or swap the recording.
- **Recorded roars and groans are mostly under 250 Hz**: high-pass them at 330 Hz (`:hpf, cutoff: 64`) before anything
  else; some recordings stay low whatever is done, and are swapped.
- **A lightning that is a rumble** on a phone becomes a recorded whip's crack with the rumble under it.

## 9. What Robin picks

- **The plain recording over the layered version**, nine times of nine (2026-10-24). Lead with the best single
  recording, cut at its sound; a layered version is worth offering only where no one recording does what the moment
  needs (a gathering storm, a sound the game times to the frame).
- **Candidates by letter** (A, B, C) with a preview that plays them in the game's order; his pick becomes the game's,
  the rest are archived.
- **Repeated sounds** (a tap, a line of talk) sit a few dB under what he first liked, or they wear; a sound heard a
  hundred times an hour is dull on purpose.
- **Free recordings first**, with the licence and the origin written at delivery (CC0 or "free for any use": Kenney,
  OpenGameArt, BigSoundBank, qubodup, rubberduck, HaelDB; the itch.io packs that allow use in games). Every download is
  listed for Robin (name, source, licence, size) and waits for his yes; the studio never downloads from a site that
  needs a sign-in or a terms click. **BigSoundBank**: **never fetch its audio by script or tool: its `robots.txt` and `ai.txt` ask AI assistants not to, not even one file** (read 2026-12-28). Reading and searching its pages is welcome; give Robin the pages (`bigsoundbank.com/s<number>.html`, a button on each; a search's page has one zip of all its results).
  **OpenGameArt**: the same, and its pages too: its `robots.txt` shuts out AI tools by name, Claude's among them (read 2026-12-28). What is there Robin fetches. **The Internet Archive** lets everybody in (`archive.org/details/<item>`; look for CC0): its "Red Library" items are an old film sound library, some hiss, real things; Wikimedia Commons lets its pages and files be read, not its search.
  **Read a site's `robots.txt` (and `ai.txt`) before the first file from it.**

## 10. Sources

Morphic, "How to layer sound effects" (the four-layer table, body first, align transients, detail may arrive late); the
IRPR sound design guide, "How to add weight to impacts" (booms, cracks and tails; contrast and headroom); the Sonic Pi
forum's kick drum threads (a click, a pop and a body layered); general game-audio practice (short tails, several
variations played at random, the player's ear tires of a single file within minutes).

## 11. Free recordings of black powder guns, found 2026-12-22

Robin, 2026-12-22: "Yeah try to find good free gun sounds for black powder guns". Searched the same day. A file from
a site that wants a sign-in is his to fetch. **Downloaded 2026-12-24 (Robin, 2026-12-24: "Yeah download both"): the
Park Service's three and BigSoundBank's fifteen**, 2.5 MB, into `sfx\ref\guns\` (its row in `sfx\ref\README.md`).
What the measure says of them is under the table. The rest of the table is not downloaded.

| What | Where | Licence | Size | Sign-in | What I think (mine) |
| --- | --- | --- | --- | --- | --- |
| `44_black_powder.wav`, by Jon285: six shots from a Rogers & Spencer .44 cap-and-ball revolver, the hammer cocked before each, a ball hitting wood after each | Freesound, sound 34708 (`freesound.org/s/34708`) | CC0 | 22 s, 48 kHz 16-bit stereo, 4.0 MB | yes, to download | the best find: the right kind of gun, with its own hammer. The shots would become the six-shooter; the cocks the hammer |
| Musket fire (Minute Man park), a cannon, a battle re-enactment | US National Park Service sound gallery, `nps.gov/subjects/sound/gallery.htm`; files `nri-MusketFireMIMA.mp3`, `nri-cannon.mp3`, `nri-battlesounds.mp3` under `nps.gov/nps-audiovideo/legacy/mp3/nri/avElement/` | public domain (the gallery says so; credit NPS asked for) | 5 s, 95 KB; 2 s, 14 KB; 5 s, 88 KB (MP3) | no | real black powder; short and MP3. The musket for the powder's boom and hiss; the cannon under the coach gun |
| Shotgun over open land with the echo: 2853, 2854 (one shot each), 0532 (five skeet shots); 0397 a Winchester shotgun; 0438 a .357 revolver | BigSoundBank (Joseph Sardin), `bigsoundbank.com`, by hand from the sound's page only (section 9) | CC0 | 2 to 6 s each; 2853 is 168 KB as WAV, 0532 is 558 KB; 0438 only as MP3 (73 KB) | no | modern powder, but real guns outdoors with a real echo: the body and the roll of a shot, and the coach gun |
| A hammer cocked (1992, 1993) and let down (1994, 1995); brass cases falling on concrete (1355 to 1360) | BigSoundBank, as above | CC0 | about 1 s each; 1992 is 40 KB as WAV, 1355 is 133 KB | no | a real hammer and real brass, to replace the built ones |
| The Free Firearm Sound Library (Still North Media: Ben Jaszczak, Brian Nelson, Kevin Heras, Matthew Nanney; Kickstarter 2013): `Prepared SFX Library.7z` | OpenGameArt, `opengameart.org/content/the-free-firearm-sound-library` | CC0, in the makers' own words | 194 MB, one archive | no | real guns outdoors from several distances with loading and cocking; modern guns as far as I know (its list could not be read). Big; only if the others fall short |
| `Black Powder.wav` in "Gunshots", by kurt | OpenGameArt, `opengameart.org/content/gunshots` | marked CC0 | 1.5 MB | no | not for a public game: the uploader writes that he found the files on his computer and the guns were not his |

**What came, by measure (2026-12-24; nobody has heard them yet).** `sfx\ref\guns\_sheet.mp3` lays them plain on one
timeline for Robin (50 s): 0:00 the game's six-shooter, 0:03 the musket, 0:09 the cannon, 0:12 the battle, 0:19 the
game's coach gun, 0:21 the Winchester shotgun, 0:24 and 0:25.5 the shotgun over open land, 0:27 the skeet shots,
0:34 the .357, 0:37 the hammers, 0:41.5 the brass.

- **None is a black powder revolver or rifle, close.** The only black powder is the musket, the cannon and the
  battle, and none of the three can be a shot as it is.
- The musket: three shots, the third the nearest. Thin: 1 % of its energy under 250 Hz, most of it from 1 kHz up; a
  slow front (60 ms: a flintlock's pan before the charge, or the distance); a long hiss and roll, 1.7 s to fall
  30 dB. An MP3. Its use is the powder's tail under a built shot, not the shot.
- The cannon: a real boom (70 % under 250 Hz), but a 16 kHz file, clipped. Under the coach gun's both barrels, if at all.
- The battle: many guns at once, never quiet. A far fight for an ambience, no single shot.
- The Winchester shotgun (0397): the fullest shot of the lot (32, 31, 25, 12 % in the four bands, 0.6 s to fall
  30 dB), close to my built coach gun's shape, clipped for two thousandths of a second at its front. Modern powder.
  **The one recording that could be a gun in the game as it is.**
- The shotgun over open land (2853, 2854): a thump with no crack (three quarters under 250 Hz), clipped. A body to
  put under a shot.
- The skeet shots (0532): clean, far and thin (half the energy at 1 to 4 kHz), each gone in 0.05 s with a faint echo.
  A far shot's front.
- The .357 (0438): boomy, clipped, an MP3. Nothing the others lack.
- The hammers (1992 to 1995) and the brass (1355 to 1360): clean, short, real. The hammers are bright (two thirds
  over 4 kHz); the brass is all over 4 kHz. They can replace the built hammer and the built case as they are.

Not found: a free recording of a lever-action rifle or of a double-barrel shotgun with black powder. Wikimedia
Commons' search was down that day; Freesound's searches for musket, Winchester and double barrel were refused (too
many requests) and are worth another try.

## 12. A loop, and things that break (learnt 2026-12-23, the handled things)

- **A loop is folded, then left alone.** Build it a little longer than its length, cross-fade the extra under its
  first half second, and do every filter BEFORE the fold: a filter starts from nothing, so one run after the fold
  pulls the first samples toward zero and leaves a step at the seam (measured: four times a usual step; gone with the
  filter first). In `_levels.json` a loop says `"loop": true`, so the levelling never cuts or fades it. Check the
  OGG: it must decode to the same count of samples, and the step from its last sample to its first must be no larger
  than any other.
- **A knock slowed too far is lost on a laptop.** Kenney's wood impacts at 0.6 to 0.7 of their speed put 85 % of
  their energy under 250 Hz. At 0.85 to 1.0, with a wood hit on top, 60 to 70 % is down there and the knock still
  reads as heavy.
- **Things that break are a break and then pieces landing**: the break at the file's start (a shot lands on it), the
  pieces 0.25 to 0.6 s after, each quieter. A crate's boards, a barrel's staves and a hoop, a chair's sticks.
- **Glass from one recording** was the first cut: slower for thicker glass, the pieces short slices of the same
  break's tail. It was still one glass ball. A real bottle and a real pane were the answer (below).
- **Glass from real recordings (2026-12-23, later).** A long recording of many throws (bottles into a bin) holds
  breaks and whole bottles that only ring. Without an ear, tell them apart by measure: a break is **noise-like**
  (spectral flatness between 1 and 10 kHz of 0.15 or more through its first 125 ms), keeps a level for half a second while
  pieces fall, and has several small clicks after it; a whole bottle ringing is a few narrow modes (flatness under
  0.08) around 2 to 3.7 kHz. `tools\sfx-events.js` lists a recording's events, `tools\sfx-detail.js` gives flatness,
  clicks and modes, `tools\sfx-shape.js` the level over time. It is still a guess: say so and let Robin's ear swap one.
- **Cut plain.** One event from its first sound, its last third faded: that is the sound. Bottle glass sits at 1 to
  4 kHz (54 to 68 % of it); a drinking glass and a thin ball above 4 kHz (74 to 82 %); a recording too bright can
  be slowed to 0.7 before it stops being glass.
- **A recording that goes on scattering is not a break's shape.** A glass bursting on a floor holds its level for
  0.3 s; cut for a shot glass it measured as a hiss. Give it a break's fall (`K.shape(x, 0, 70, 420)`).
- **A loop from a recording**: a recording of rolling is knocks, 25 dB over its own average; in a short loop each
  knock is heard coming round. Pull the loudest down (`squash` in the things' build: over a threshold, by a ratio),
  mix by average level and not by peak, make the loop longer (4.8 s still encodes to 42 KB), and check that every
  0.4 s of it is within 3 dB of every other. A wheel does come round, so one squeak a round is in character.
- **`"even": true`** in `_levels.json` brings a sound's files to the loudness of its quietest one. Without it two
  versions of one sound were up to 4 dB apart, because each file's peak is set, not its loudness.

## 13. A family of guns from one recipe (learnt 2026-12-24, the five new weapons)

- **What to turn so two built guns are two guns**: how high the blast barks (290 Hz the buffalo rifle, 350 the coach
  gun, 455 the sawn-off, 520 the six-shooter, 760 the repeater), how long the blast lasts (78 to 210 ms), how much
  thump, how hard it is pushed, and above all **the echo**: how soon the first return, how many, how long the roll.
  Two guns can measure alike in colour and still be told apart by length (the coach gun is within 20 dB of its peak
  for 0.34 s, the buffalo rifle for 1.18 s).
- **A gain cannot pass 1.0, so a louder gun is a denser one.** Every file peaks at -1 dBFS; a gun that must sit
  above the anchor needs more level under the same peak: the blast nearer the crack, pushed harder.
- **Noise is luck.** The same shot from four rolls of noise differs by 2 dB in loudness. Build four, keep the
  fullest, and set the variations to the same loudness (`"even": true`).
- **Two barrels at once are two shots a hundredth of a second apart**, the second crack 4 dB under the first so the
  front stays one.
- **Handling: one file a moment.** A lever down and a lever home, a shell, a snap shut, the hammers: each its own
  file with its loudest moment in `peak_ms`. The picture's moments move; the files do not have to.
- **A sound of cloth and a soft thump is all low** (94 % under 250 Hz with the thump on top): let the cloth lead
  and high-pass the thump, or a laptop plays nothing.
- **The library covered a whole weapon**: a knife from a seax's swish, a thrown axe, an axe on wood and a slap,
  each played a little faster for a lighter blade.

## Under the player's own shot (learnt on the signs, 2026-12-24)

The six-shooter at the ear is at -18 dBFS RMS for its first 0.1 s, -29 at 0.2 to 0.3 s, -40 at 0.3 to 0.4 s, and
above 1 kHz -36 and -44. A hit told at the shot (a ball into a sign, a bottle, a board) starts 20 to 100 ms later
at 12 to 16 dB under the shot's level, so **its knock is under the gun, whatever it is made of**. What the player
hears of it is what is left 0.3 s after the shot. A short knock (a bullet in wood, 0.13 s) is heard only from an
outlaw's gun or far off. A sound that must be heard after the player's own shot needs something that lasts: a
ring, pieces falling, a creak that follows. Measure it with the shot beside it: `node tools\under-shot.js out\<set>
[names] --metres 8` lays each file beside the six-shooter as the game plays it and prints when it is first heard
and for how long.

What it found on 2026-12-24, at 8 m: a ball into wood, stone, the ground (heard for 0.025 s of 0.12 to 0.23 s)
and cloth (nothing) are lost out to about 40 m; a cracked pane, a glass and a head he lives through nearly; what
has pieces falling, a voice or a ring is heard. Held back to 0.15 s after the shot, all of them are heard for most
of their length; 0.2 s gains nothing more. The rifle covers for 0.7 s, the buffalo rifle for 1.2 s. An outlaw's
ball beside the player has no gun at the ear and needs none of this.

## A two-sided file reads 3 dB high in the kit (found 2026-12-24)

`sfxkit.js` loads every file through ffmpeg as one channel of floats. For a file with two sides ffmpeg then adds
the sides at 0.707 each and does not bring the sum back down, so the same signal on both sides comes out 3 dB
louder than it is. A mono file is read right, and every master and every file of the game is mono: no gain, no
level and no `under-shot` number is touched. What it did touch: the peaks I wrote for the first three films with
sound (the horses, the signs, the town), each 3 dB too high; their notes are put right. The films themselves are
alike, with the shot at about -4.5 dBFS.

- **To measure a film or a preview, decode it first** with ffmpeg to 16-bit mono (`-ac 1 -c:a pcm_s16le`), or take
  one side (`-af "pan=mono|c0=c0"`), and measure that file.
- The kit's `load` is left as it is (mine): a recording with two sides that a build uses without `norm` would
  come out 3 dB lower after a fix, and the balance inside sounds already in the game would move on their next
  build. A source's own level does not matter where the build brings it to full scale, which nearly all do.
- **A small sound against the bed:** the street's bed at the game's gain (0.048) sits at about -56 dBFS between 250
  and 1000 Hz and -62 between 1 and 4 kHz (one ear, a fifth of a second at a time). A small sound whose loudest
  fifth of a second is not above that is not heard. The mill in a weak wind at 24 m is 2 to 4 dB over it: the
  quietest thing in the set that is still there.

## Measure the single recordings before layering (learnt 2026-12-27, what takes a ball)

Three takes built from three different recordings came out as three different sounds: one all crack, one all thump.
The recordings of one family are not alike, and a name does not say what is in a file. Before layering, cut each
candidate as the build will (`hit(file, ms, rate)`), save it to `work\tmp` and run `tools\sfx-measure.js` on it.
What that showed here, for the next sound:

- `rubberduck\wood_hit_05` and `07` are the hollow "tock" (81 and 98 in 100 between 250 Hz and 1 kHz); `03` is the
  hard knock (92 in 100 between 1 and 4 kHz); `08` and `09` are low thumps; `01`, `02`, `06` are bright.
- `rubberduck\wood_cracking_01` to `04` are nearly all above 4 kHz (76 to 97 in 100): a tick, not a body.
- `kenney\impactWood_heavy` is all under 250 Hz (its centre at 100 Hz): no small speaker shows it unless it is
  played at about twice its speed or has a note lifted in it.
- `rubberduck\metal_falling_01` and `02` are a small tin thing (centre at 6 kHz): half speed makes it brass.
- `kenney\bookPlace1` to `3` start soft and peak 40 to 80 ms in: cut from just before the peak when the sound
  must come at once.
- `tools\sfx-measure.js` reads WAV only: a FLAC or an OGG is loaded with the kit and saved first.

## Making a made sound again from a recording (2026-12-27)

- **Fit the recording to what the game counts on**, not the game to it: find the beat (the steam engine came round every
  705 ms) and play it so much faster that it falls on the clock (600 ms); find the note (the whistle, 1154 Hz) and play it so
  much slower that it is the old one (612 Hz). Then the code and the song need no change.
- **A hoof is two touches**, about 40 to 60 ms apart, the second the louder. The kit's `knock` cuts at the loudest moment, so it
  gets the second alone: right for one short clop. For the pair, cut from the first.
- **A recording is less bright than noise.** After the swap look at the 1 to 4 kHz share again: the real hoof had almost none
  and got the top of a step on dirt over it.
- **Two builds of one set in one day:** `tools\sfx-level.js --only a,b` keeps the other gains, but `tools\sfx-ogg.js` writes every file
  of the set again. Put the untouched ones back (`git checkout -- <the files>`) so the game sees only what changed.
- **BigSoundBank's files** come through Robin's hands, never a script (section 9). Cut them with the kit, not with ffmpeg's `-ss`
  (its cuts in these OGGs are not exact).

## Crowds, fire and closed loops (learnt 2026-12-28, the show in the great tent)

- **A limiter is not a waveshaper.** To take the peaks off a flapping canvas, a `tanh` on the samples made square waves of it (steps of 0.39). A
  gain that looks a few milliseconds ahead and comes down over the peak keeps the wave (`tame` in `sfx\wave-12-show\build.js`).
- **Everything done to a loop after it is closed is done to the loop with itself before and after it** (`round`), then the middle is kept: a filter, a limiter or a
  resampling that begins at the loop's first sample leaves a step at the join. Measure the join on the packed file too, against the steps inside.
- **A crowd that says one thing** ("oooh") is not to be had free. One voice at twenty-two pitches, each with its own start and its own slope, over a real crowd's shout with the
  top taken off, measures as one. Whether it sounds as one is for Robin's ear.
- **No word can be made out** when two crowds lie over each other at two speeds, low-passed; one crowd alone still says words.
- **A petrol fire in a ring** has its whoomp and its burning in one file (BigSoundBank 1343); the whoomp is under 250 Hz, so a phone shows it as a breath.
- **A sound that must come where a body weighs most** (a creak on a swing) is a sound a pass, not part of a loop whose speed is bent.
- **Iron is told from a slammed box by its ring over 1 kHz**, not by its first instant: measure 70 to 180 ms after the strike, at the game's gain, against wood and stone. A clang at half its speed on top of the plate does it.
- **A packed loop can tick where its master does not.** Vorbis at quality 0 leaves a step at a file's ends; quality 1 was cleaner and no larger every time. Check with `node tools\loop-joins.js`: the step must be no
  larger than the bends beside it. Where it is, begin the loop at another place (a rotation) or go up one quality.
- **Rock coming down is a slide with stones in it, not stones in a row**: a barrow of limestone tipped out, at 0.42 and 0.55 of its speed, with single stones at 0.4 on top, and its last second nearly empty so that each
  last stone is heard.
- **A start that runs into a loop** is made at the loop's own scale, of the loop's own strokes, and ends to the sample where the next stroke is the loop's first. The gain follows from the loop's; it is never levelled
  by ear or by the set. Check it with the packed files and their gains (`work\enginejoin.js`).
- **The packing cuts about 10 ms off the end of a short file at 24 kHz.** Give it 20 ms of nothing to cut (`apad` in `_small.js`).

## Fear, without a jab (learnt 2026-12-28, All Souls)

- **A fright is a thing, not a noise.** Iron, stone, wings, a sheet, a breath. Name what it is, and build that; the stillness before it does the rest.
- **A sound that must say WHERE** needs 0.5 to 4 kHz and many small starts, not one tone: a creak with the ticks of the wood in it. A low groan says nothing about its place.
- **A breath at the ear** is one file a side, the far side 9 dB lower, duller, and half a millisecond late. In mono it is only a noise.
- **A kettle drum's strongest tone is not its note.** The pitch finder took the second or third tone; read the spectrum: tones at 1, 1.5 and 2 times.
- **`tools\sfx-small.js <set>`** packs any set from its `_pack.json`, so a set no longer needs a `_small.js` of its own.
- **Stone against wood** (wave 20): a hard shoe on a tiled floor rings at 500 to 630 Hz, just where a boot on boards does. Cut that by 9 to 11 dB and lift what is over 1.5 kHz, or stone reads as wood. Stone's own clack lies at 1.25 to 2 kHz.
- **The room as a sound of its own** (wave 20): steps dry, and what the room gives back in a second file without the step in it, started together. One step then serves a crypt, a cathedral and a yard. Measure it BETWEEN two steps against the place's air: 5 dB over it is a room, level with it is nothing.
