---
name: study-song
description: Take an inspiration track (an MP3 Robin drops into C:\dev\Shooter\Sound Director\Inspiration) apart to learn how it is built: transcribe it with Basic Pitch, analyse tempo, key, chords, bass, lead and phrases into Sonic Pi code and a report, and write what it teaches. Use when Robin says "study X", "convert X to Sonic Pi", "how is X built", "listen to this and learn from it", or names a track in the Inspiration folder. Never for the game.
---

# Study a song

Never put any of it in the game: these are other people's pieces, taken apart to learn from. Robin drops them in `examples\` (or
`Inspiration\`); git ignores both: check that before any commit. Nothing needs installing (`study_modules` in `tools\paths.json`).

0. `node tools\song-map.js "examples\<file>.mp3"`: the loudness, the fullness, the width and the speed every ten seconds. Read it first: the
   sections and the changes of speed are there. After step 1, `node tools\song-keys.js work\study\<slug> FROM-TO@BPM ...` gives the key,
   the mode and a chord a bar for each section. What can be trusted: `docs\pipeline.md`, "Robin's own songs".
1. `node tools\transcribe.js "examples\<file>.mp3" --out work\study\<slug>` (about two minutes on the CPU; no Sonic Pi engine needed; not
   beside a render), then `node tools\study.js work\study\<slug>`. Read the printed tempo and key; if the tempo is a half
   or double of what the track plainly is, rerun with `--bpm`.
2. Read `STUDY.md` and the lines in `<slug>.rb`: where the bass enters, the chord loop and what degree bar one sits on,
   the lead's rhythm and range, the density arc, which phrases return and when, what the cadences do. The model hears
   pitches, not instruments: the voicing is a guess, the tune, chords and form are trustworthy.
3. Write **What it teaches** under the report: five or six numbered points, each a thing the piece does and what it
   means for this game's themes. Say what is a guess (instruments always are).
4. Write the report as `docs\studies\<name>\STUDY.md` (a line in `docs\studies\README.md`, a line in `docs\log.md`): **only what was learnt, in
   words and numbers. The transcription itself (`notes.json`, `.mid`, `.rb`) stays in `work\`**: the repo is public and a tune written out
   note for note is still the other man's tune. A rule that holds across studies goes into `docs\direction.md` as a proposal for Robin.
5. If Robin wants to hear the transcription: `tools\sonicpi-play.cmd` the `.rb` (audible), or
   `node tools\recreate.js work\study\<slug>` for a version with the studio's own voices, recorded with
   `tools\record.rb --silent`, encoded with `tools\mp3.js` and sent into the chat.
