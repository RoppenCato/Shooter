# The town's small things, the film with sound (Hank, SD, 2026-12-24)

`town.mp4` (24.3 s, not in git: 9.8 MB) is Virgil, AD's `Art Director\out\land\town.mp4` with my sounds laid on
it from his list of moments (`film-moments.json`: four shots, two pots, one flap, the hens, one pumpkin, each with
its second, its strength and its metres from the ear). The picture is his, untouched. Everything about the sound
is mine. Nobody has heard it.

**It is at the game's own loudness.** Most of the film is silent: the street, the windmill and Boot Hill have no
sound of their own here, and the street's wind is not in it.

| In the film | At | Sound |
| --- | --- | --- |
| a shot breaks a clay pot (3 m) | 3.633 s; the pot heard from 3.78 s | the six-shooter's shot, at the ear; `smash_pot` |
| a shot breaks another (3 m) | 8.3 s; the pot from 8.45 s | the shot; `smash_pot` |
| a sheet snaps on its line (4 m) | 12.5 s | `washing_flap` |
| a shot scatters the hens (4 m) | 15.333 s | the shot; **the hens are silent: not made** |
| a shot bursts a pumpkin (2 m) | 18.033 s; the pumpkin from 18.18 s | the shot; `smash_pumpkin` |

**Played as I ask for them** (the game does not play these yet; `out\wave-1-land\NOTES.md`): a pot and a pumpkin
faded as the other things that break, the pot's gain times its strength, and no sooner than 0.15 s after the
player's own shot; the washing's gain times (0.3 + 0.7 × strength), faded as a small sound.

## Made again

`node sfx\wave-1-land\_film-land.js` (writes `_tour-film.json` from his list), then
`node tools\sfx-preview.js out\wave-1-land work\film-land\sound.wav sfx\wave-1-land\_tour-film.json` and

    ffmpeg -i "..\Art Director\out\land\town.mp4" -i work\film-land\sound.wav -map 0:v -map 1:a -c:v copy
      -af "volume=-3.5dB,apad" -c:a aac -b:a 192k -shortest -movflags +faststart out\land-film\town.mp4

Checked by measure: the shots peak at -1.4 dBFS; the first pot's pieces peak at -11 dBFS after the gun, the sheet
at -18, the pumpkin's at -20.
