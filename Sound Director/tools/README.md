# The tools

One line and the command for each. `tools\paths.json` says where Sonic Pi and ffmpeg are on this PC and which port the viewer uses; the `.cmd` files carry the Sonic Pi folder in a line at their top. Everything else is relative to the studio folder. `docs\pipeline.md` says how they fit together.

| Tool | What it does | Command |
| --- | --- | --- |
| `sonicpi-play.cmd` (+ `.rb`) | plays a Sonic Pi file through a headless engine, audibly, for N seconds; prints every log and error line; exit 1 on an error. `--silent` to check for errors without sound. | `tools\sonicpi-play.cmd FILE.rb [SECONDS] [--silent]`, `-e "play 60"`, `-` for stdin |
| `sonicpi-gui.cmd` (+ `.rb`) | sends code into Robin's open Sonic Pi app (ports and token from its `gui.log`); use it while his app is open, since two engines fight over the sound device | `tools\sonicpi-gui.cmd FILE.rb`, `-e CODE`, `--stop` |
| `sonicpi-record.cmd` | records a file to a 48 kHz 24-bit WAV in real time through `record.rb` | `tools\sonicpi-record.cmd OUT.wav SECONDS FILE.rb [SEED]` |
| `record.rb` | the studio's recorder: asks the spider to record the way the app's Rec button does (Sonic Pi's own `headless-record.rb` writes nothing); `--silent` mutes the engine's audio session while it records | `ruby.exe tools\record.rb -o OUT.wav -d SECONDS -f FILE.rb [-s SEED] [--silent]` |
| `appmute.ps1` | mutes or unmutes one program's Windows audio session (the per-app volume), nothing else | `powershell -ExecutionPolicy Bypass -File tools\appmute.ps1 mute\|unmute\|list "Sonic Pi - SuperSonic"` |
| `unmute.cmd` | unmutes the engine after a silent run that died before unmuting (an engine must be running) | `tools\unmute.cmd` |
| `render-track.js` | the track renderer: records two passes, cuts the seamless loop at the marker, measures, prints the loudness of every bar, writes `manifest.json`; `--quick` one pass, no seam; `--deliver` copies to `out\music\<name>\` | `node tools\render-track.js music\<place>\<name>.rb [--quick] [--deliver] [--out DIR] [--audible]` |
| `render-many.js` | several tracks recorded side by side, each by its own muted engine; prints for each if it ran, any error, the LUFS, the peak and every bar | `node tools\render-many.js [--quick] [--at-once 12] FILE.rb ...` |
| `render-parts.js` | every part of a track recorded alone, so the balance can be measured | `node tools\render-parts.js FILE.rb ...` |
| `balance.js` | sets a track's `DESK` (each part's gain, section by section) from those recordings and `music\_roles.json`; prints the mix it will make | `node tools\balance.js [--write] [--lufs -18.5] FILE.rb ...` |
| `render-sfx.js` | records a sound source once, splits it at the silences into its variations, trims and normalises each, writes a manifest; `--deliver` copies to `out\sfx\<category>\` | `node tools\render-sfx.js sfx\<category>\<name>.rb [--deliver]` |
| `wavtool.js` | the measurements and cuts: info, onset, loopcut, cut, seam, bars, trim, split, diff, sum (run it bare for the list) | `node tools\wavtool.js info FILE.wav` |
| `sfx-level.js` | levels a set against itself: mono, held to length, peak -1 dBFS, a gain per sound from a spec of targets; `--weighted` as the ear hears, `--anchor FILE:GAIN` against a sound the game already plays; in the spec `"loop": true` (a loop: never cut or faded) and `"even": true` (a sound's files as loud as its quietest) | `node tools\sfx-level.js out\sfx\<set> sfx\<set>\_levels.json --weighted --anchor out\sfx\<first>\<name>_1.wav:1.0` |
| `sfx-measure.js` | the numbers a strike is judged by: length, attack, decay, centre, the four band shares, weighted loudness | `node tools\sfx-measure.js work\sfx\<set>\<name>_*.wav` |
| `under-shot.js` | is a sound heard under the player's own shot: laid beside the six-shooter as the game plays it, measured against it in short windows and three bands; prints when each file is first heard and for how long | `node tools\under-shot.js out\wave-1-hits bullet_wood --metres 8` (`--reach`, `--floor` or `--times` for the game's gain; `--wait S` to hold it back; `--shot FILE` for another gun) |
| `sfxkit.js` | the offline kit a set's `build.js` uses to layer a sound from recordings and noise (filters, shapes, echo, measuring); needs no audio device. On its own it prints a recording's loudness in 10 ms steps and its separate sounds | `node tools\sfxkit.js env FILE...`; a set: `node sfx\<set>\build.js [name ...]` |
| `sfx-ogg.js` | a levelled set as the game's files: one mono OGG a sound in `out\<set>\game\` with `<set>.json` (files, gain, lengths, event, `loop` for a loop); says if a file is over 60 KB | `node tools\sfx-ogg.js out\<set>` |
| `sfx-small.js` | after `sfx-ogg.js`: the set's files at the rate and quality its `sfx\<set>\_pack.json` names, loops joined with themselves, `twice` and `pair` marked | `node tools\sfx-small.js wave-19-all-souls` |
| `loop-joins.js` | the joins of every loop the game has, read in the packed files: the step at the join against what lies beside it (`!!` over 1.5 times) | `node tools\loop-joins.js [set ...]` |
| `sfx-preview.js` | lays a set's sounds on a timeline at their gains, for listening | `node tools\sfx-preview.js out\sfx\<set> out\sfx\<set>\preview.wav sfx\<set>\_tour.json` |
| `mp3.js` | WAV to MP3 for listening (ffmpeg when lamejs is not installed) | `node tools\mp3.js IN.wav [OUT.mp3] [KBPS=160]` |
| `clip-moments.js` | reads the moments a sound must land on out of Virgil, AD's model: when a cylinder passes each sixth of a turn, a hammer or a gate is home, an empty case is first seen | `node tools\clip-moments.js "..\Art Director\out\six-shooter\six-shooter.glb"` |
| `sprite.js` | packs a wave's levelled sounds into one OGG audio sprite with a spritemap JSON, plus every sound as a loose OGG | `node tools\sprite.js sfx\<set>\_sprite.json out\sfx\<set>\game` |
| `serve.js`, `viewer.cmd` | the local viewer on http://localhost:<port>/ (serves `viewer\index.html` and `out\`) | `tools\viewer.cmd` or `node tools\serve.js [PORT]` |
| `song-map.js` | a finished recording every ten seconds: loudness, bands, drums against held notes, strikes a second, width, speed (under a second) | `node tools\song-map.js "examples\<file>.mp3" [--step 10]` |
| `transcribe.js` | an inspiration track to notes (Basic Pitch on the CPU, about 40 s a minute of music; nothing to install, see `study_modules` in `paths.json`) | `node tools\transcribe.js "examples\<file>.mp3" --out work\study\<slug>` |
| `song-keys.js` | the key, the mode and a chord a bar for each stretch of a transcribed song | `node tools\song-keys.js work\study\<slug> 0-60@112 60-120@97/3` |
| `study.js` | the notes to the piece's structure: tempo, key, chords, bass, lead, phrases, as Sonic Pi code and a report | `node tools\study.js work\study\<slug> [--bpm N]` |
| `recreate.js` | a study's notes played with the studio's own voices, to hear a transcription | `node tools\recreate.js work\study\<slug>` |
| `transcribe-all.cmd` | transcribes and studies every track in `Inspiration\` not yet done | `tools\transcribe-all.cmd` |
| `test-hello.rb` | four bell notes: the smallest test that the engine works | `tools\sonicpi-play.cmd tools\test-hello.rb 3` |
| `sfx-events.js` | lists the events in a long recording (many throws, many clinks): where each starts, its peak, how long it rings, where its energy is | `node tools\sfx-events.js FILE [dB under the peak=22] [least gap ms=90]` |
| `sfx-detail.js` | a closer look at chosen events: noise-like (a break) or a few ringing modes (a clank), the clicks after it, its level over 0.8 s | `node tools\sfx-detail.js FILE t1 t2 ...` (seconds) |
| `sfx-shape.js`, `sfx-profile.js` | the level of an event in steps from a time; the level and the band shares of a whole recording in steps (is there a steady stretch to loop?) | `node tools\sfx-shape.js FILE STEP_MS LEN_MS t1 ...`; `node tools\sfx-profile.js FILE [STEP_MS=250]` |
| `sfx-seam.js` | a loop's seam in the game's own OGG: the decoded length, the jump from the last sample to the first against a typical step | `node tools\sfx-seam.js out\<set>\game\<loop>.ogg` |
| `film-check.js` | is every sound in a film where it was laid, and how loud did it come out: finds each sound's own wave in the film's sound (ms early or late, how sure), the film's peak and clipped samples | `node tools\film-check.js FILM.mp4 --set out\<set>\game LIST.json [LIST.json ...]` (a list: `{ seconds, sounds: [{ t, name, k }] }`, Virgil, AD's `work\fx\arms-<gun>\sounds.json`) |
| `fetch-common-sounds.mjs` | fetches sounds from the common library (`library\INDEX.md`); written by Clive, GD | see its header |

Several renders at once: `render-many.js` (`docs\pipeline.md`). The old `work\queue.sh`, one after another, is not needed any more.
