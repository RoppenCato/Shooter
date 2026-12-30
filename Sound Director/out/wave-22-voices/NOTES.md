# What the outlaws say

Hank, SD, built and delivered 2026-12-30. Asked by Wade, GD the same day. Robin, 2026-12-30, in Wade, GD's chat: "I think the soundbox allows for text to speech. Create some speech lines for the enemies to say. Like "I've been shot", "He's around here somehere", "I see you" and so on".
Which lines, and the four men: **mine**, until Robin has heard them. **Nobody has heard any of it**: I cannot hear. **Wired in the game the same day** (Wade, GD, by these names).

**128 lines, 32 a man, 1221 KB in all** (your limit is 2.5 MB), each under 60 KB; one file is one line.

## To listen

`preview.mp3` (0:52): 0:00 the old rasp · 0:06 the young nervous one · 0:12 the deep slow one · 0:20 the hard one (each says the same four things, louder than in the game) · **0:26 a fight, as loud as in the game**: they stand about, hear him, look for him, see him. On the phone page: the Hits tab, with a row for each man. A phone is fair here.

## The four men

- **a, the old rasp**: a dry, worn voice, a little hoarse.
- **b, the young nervous one**: higher, quicker, his voice shakes.
- **c, the deep slow one**: low, in no hurry; he hardly ever shouts.
- **d, the hard one**: hoarse and sharp; he gives the orders.

All four are the computer's own voice: a free speech model, Kokoro 82M, that was on this PC already. **No voice is copied from a real person**: each man is a mix of two of the model's own made-up voices, then made older, younger, deeper or hoarser here. Robin's three lines are the first of `hit`, `seek` and `see` for all four.

## What they say

| | the old rasp | the young nervous one | the deep slow one | the hard one |
| --- | --- | --- | --- | --- |
| **`see`**: he has spotted you | I see you! / There he is! / He's over there! / That's him! | I see you! / There he is! There! / Over there! / It's him! It's him! | I see you. / There he is. / Over there! / That's him. | I see you! / There he is! / Over there! / That's him! Get him! |
| **`hear`**: he heard something and does not know what | Who's there? / You hear that? / Something's out there. | Who's there? / Did you hear that? / Something moved. | Who's there? / You hear that? / Something moved. | Who's there? / You hear that? / Something moved. |
| **`seek`**: he looks for you, or has lost you | He's around here somewhere. / Where did he go? / Come on out! / He can't have gone far. | He's around here somewhere. / Where'd he go? / Come on out! / He can't have gone far. | He's around here somewhere. / Where'd he go? / Come on out. / He can't have gone far. | He's around here somewhere! / Where'd he go? / Come out and die! / He can't have gone far! |
| **`hit`**: shot, and lives | I've been shot! / I'm hit! / He got my leg! / You'll pay for that! | I've been shot! / I'm hit! I'm hit! / Ow! My leg! / He shot me! | I've been shot. / I'm hit! / My arm. / You'll pay for that. | I've been shot! / I'm hit! / He got my arm! / You'll pay for that! |
| **`down`**: a friend falls near him | He got one of us! / He's killing us! / He's dead! | He got one of us! / He's killing us! / No! No! | He got one of us! / He's killing us. / No! | He got one of us! / He's killing us! / No! |
| **`load`**: he loads | Cover me, I'm loading! / I'm out! | Cover me, I'm loading! / I'm out! I'm out! | Cover me. I'm loading. / I'm out! | Cover me! I'm loading! / I'm out! |
| **`near`**: your ball just missed him | You missed me, son! / Is that all you got? | He missed me! / That was close! | Not even close. / Is that all you got? | You missed me! / Is that all you got? |
| **`boom`**: dynamite, a barrel, fire near him | Dynamite! / Run! / Fire! Fire! / Get down! | Dynamite! / Run for it! / Fire! Fire! / Get down! | Dynamite! / Run! / Fire! Fire! / Get down! | Dynamite! / Get out of there! / Fire! Fire! / Get down! |
| **`won`**: he hit you | Got him! / He's bleeding! | I got him! / He's bleeding! | I got him. / He's hurt bad. | Got him! / He's bleeding! Finish him! |
| **`idle`**: he stands about and nothing has happened | Too quiet. / I could use a drink. / Boss says keep your eyes open. / My feet hurt. | It's too quiet. / I could use a drink. / The boss says keep your eyes open. / My feet are killing me. | It's quiet. Too quiet. / I could use a drink. / Boss says keep your eyes open. / My feet hurt. | Too quiet. / I could use a drink. / The boss says keep your eyes open. / These boots are killing me. |

## For Wade, GD

- **The files**: `voice_<a|b|c|d>_<name>_<n>.ogg`, in one folder, and `game\wave-22-voices.json` with one key for each man and name (`voice_a_see`), its files, their lengths, and `words`: what each file says, if you ever want to write it on the screen.
- **One gain for all: 0.6.** How loud a line is lies in the file: a shout about as loud as the yells we have, a call 3 dB under it, what he says to himself 7 dB under. Placed at the man, reach 14 m; `idle` is meant to be overheard at 10 m or less.
- **When** (mine): `see`, 0.25 s after he spots you, in place of `outlaw_spotted`; `hit` 0.3 s after the ball, after his grunt and not in place of it; `near` and `down` 0.4 to 0.8 s after what they are about; `load` as he begins to load; `won` 0.5 s after you are hit. `boom` at once, that one is a warning.
- **In memory**: the files are 24 kHz, one channel, but the browser opens them at its own rate (48 kHz): 127 s in all, about 24 MB for the four men, 6 MB a man. If that is ever too much, open only the men who are in the level.
- **How often** (mine): nobody for 3 s after a line; the same man not for 8 s; `idle` once in 20 to 40 s and only when no one has seen you; `boom` may break in on anybody.
- **A man who dies stops in the middle of the word** (0.03 s). That is worth more than any line.
- Dry: they have no room in them. In the crypts and the mine your `step_vault` answer is for steps; a short echo on the voice there would need a file from me, ask if you want one.
- **The same names whatever voice is behind them**: if Robin says yes to a better voice, I make the set again with the same names and lines, and nothing changes in the game.

## What was not tested

I had the computer listen to every line and write down what it heard (Whisper): 124 of the 128 lines came back word for word, and the other four nearly ("You miss me" for "You missed me!"). Sixteen that it misheard at first were given new words or made again. That says they can be understood, not that they sound like men in a fight. **The weak side, I believe: this voice reads, it does not act.** The shouts are made from a speaking voice pushed up and driven, so they may sound like a loud reader. The calm lines should be the best.
There are better free voices that are told how to say a line; one would have to be downloaded, and that is Robin's to say.

## Where it comes from

Kokoro 82M (hexgrad), **Apache 2.0**: free for any use. The model is not in the game or the repository, only what it said. Rebuild: `python sfx\wave-22-voices\speak.py`, then `node sfx\wave-22-voices\pack.js`; the lines are in `sfx\wave-22-voices\lines.json`.
