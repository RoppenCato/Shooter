# The blood that shoots out

Hank, SD, built and delivered 2026-12-30. Wade, GD left it to me whether it is right to have it. Robin, 2026-12-30, in Wade, GD's chat: "The blood should shoot out from the body where it was hit. If it was a headshot it should be more like a "fountain shot" from the head."

**My answer: yes, but small.** What one sees for a second and a half and does not hear looks like paint. So: a wet push for a body, a fountain of four heartbeats for a head, and drops. They lie **under** the hits we have and never over them: the hit is what tells you that you hit. If it is too much, `blood_patter` goes first, then `blood_spurt`; keep the fountain.
**Nobody has heard it**: I cannot hear. **Wired in the game the same day** (Wade, GD), the rain at half under the fountain, no blood from the broom. 9 files, 85 KB.

## To listen

`preview.mp3` (0:38): 0:00 three balls into bodies as the game has them today, 0:05 the same three with the blood · 0:11 a ball to the head today, 0:14, 0:18 and 0:21 the same with the fountain · 0:25 each alone and louder. A phone is fair here. On the phone page: the Hits tab.

## The sounds, and where the game plays them

Gain: the six-shooter's shot is 1.0.

| Key | Files | Length | Gain | Loudest at (ms) | When |
| --- | --- | --- | --- | --- | --- |
| `blood_spurt` | 3 | 0.23 to 0.25 s | 0.263 | 19, 30, 20 | a ball into a body: the blood shoots out. With the hit (outlaw_hit, outlaw_hurt), at him, reach 6 m: near things only |
| `blood_fountain` | 3 | 1.46 to 1.52 s | 0.299 | 73, 20, 56 | a ball to the head, if the fountain is drawn: started 0.12 s after outlaw_head_burst, at his head, reach 9 m. It has its own drops, so outlaw_head_rain then goes at half its gain or not at all |
| `blood_patter` | 3 | 0.29 to 0.49 s | 0.157 | 52, 61, 37 | the drops of a body's spurt on the floor, 0.35 s after it. At him, reach 5 m. One man at a time |

## For Wade, GD

- The fountain's four beats are at 0, 0.35, 0.70 and 1.05 s (a hair more or less by file), each weaker: 1, 0.7, 0.45, 0.25. If the picture pulses, pulse it there. It ends at 1.5 s.
- `outlaw_head_rain` with a fountain: at half its gain, or not at all; the fountain has its own drops.
- One fountain at a time is enough; a second one within a second at half its gain. No spurt for a ball that only wounds a man far off: beyond 12 m leave spurt and patter out.
- For blows (the hook, the hayfork) `blood_spurt` at 0.7 with the hit; none for the broom.

## Where it comes from

"Blood Sucking", "Animal Drinks Dripping Water Close Up" (Red Library) and "Garden sprinkler; Rainbird" (SSE Library), Internet Archive, **CC0**, fetched 2026-12-30 (`sfx\ref\DOWNLOADS-2026-12-30.md`); wet hits and dripping blood from the libraries already here. Rebuild: `node sfx\wave-24-blood\build.js`, then `bash work/pack.sh wave-24-blood`.
