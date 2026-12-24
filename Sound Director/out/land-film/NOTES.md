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

Checked by measure: the shots peak at -4.4 dBFS; the first pot's pieces peak at -14 dBFS after the gun, the sheet
at -21, the pumpkin's at -27. (My first note said 3 dB more for each: the check had read the film's two sides
as one. The film is as it was.)

## The second film: the jar, a bush, the windmill

`jar-bush-mill.mp4` (12.5 s, not in git: 4.6 MB) is Virgil, AD's `Art Director\out\land\jar-bush-mill.mp4` (his
1d34269) with my sounds laid from his `jar-bush-mill-moments.json`. **Played as the game plays them** (Wade, GD's
44dc191 and 770596f), at the game's own loudness, and as loud as the first film.

| In the film | At | Sound |
| --- | --- | --- |
| a shot breaks the water jar (3 m) | 0.6 s; the jar heard from 0.75 s | the six-shooter's shot; `smash_jar` |
| a shot shakes a big chamisa (4 m) | 2.967 s; the bush from 3.12 s | the shot; `bush_shake` |
| he runs through that chamisa and the sage behind it | 4.6 s and 4.833 s | `bush_shake` twice, 0.233 s apart. (The first laying had one: the game then played no bush twice within a quarter second. Wade, GD made it 0.2 s, his 770596f, and the film was laid again) |
| the windmill turns in a good wind (18 m) | 6.0 s | `mill_creak`, quiet |
| the windmill again, the wind dropped (16 m) | 9.967 s | `mill_creak`, very quiet |

Checked by measure: the shots peak at -4.5 dBFS; the jar's shards after the gun at -15, its water at -24; the bush
by the ball at -15, the run's two at -20 and -22; the mill at -26 in the good wind and -33 in the weak one.

**Is the mill heard at all?** Against the street's bed at the game's gain (one ear, band by band, the mill's
loudest fifth of a second against the bed's middle): 12 to 15 dB over the bed in the good wind at 18 m, 7 to 10 dB
over it in the weak wind at 16 m, 2 to 4 dB over it in a weak wind at 24 m, which is only just. Near the mill
(5 m) 11 to 20 dB over. The film has no bed in it, so there the mill stands alone. A phone's speaker will not show
the weak turn.

Made again: `node sfx\wave-1-land\_film-land.js jar-bush-mill-moments.json _tour-film-more.json`, then the same two
commands as above with `_tour-film-more.json`, `sound-more.wav` and `jar-bush-mill.mp4`.
