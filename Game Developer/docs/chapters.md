# Chapters: the game built one part at a time, each ending in something playable

Robin, 2026-11-04 (the template): chapters from the start, even when there is only one; a chapter is a piece of the
game that matters (move your character and fight), not a piece of story; finish one before spreading out. A chapter is
done when every line of its "done when" is true on Robin's device, not before; the next starts when the one before is
done, except art and sound, which may run one chapter ahead. The checklist of the current chapter is
`plan-chapter-N.md`; the art per chapter is `art-demands.md`, the sound `sound-demands.md`; what is open is `idea-bank.md`.

## Chapter 1: The gunfight. _One level that feels right._ **Alpha 1**

(Wade, GD, mine, until Robin says otherwise; from his "levels you clear", 2026-12-22): walk into Bitter Wells, a
town held by a gang, and clear it: find the key, open the freight office, bring down the wanted man. With the look
Robin picked and sounds that are real.

**Game** (what exists is marked "exists")
- exists: running, sprinting, crouching, jumping; the six-shooter, the repeater and the coach gun, each with its
  Mouse 2; outlaws that see, hear, shout, aim and shoot; doors, keys, pickups, a secret; three difficulties; the
  bounty card; the save; the settings; the title and the level list; a bot that plays every level in the tests.
- exists as a first try, to be played and judged by Robin: every felt number (`src/data`), the level's layout, the
  balance (the bot clears Bitter Wells 6/6 on Greenhorn, 2/6 on Gunslinger, 1/6 on Desperado).
- **To build**: the feel after Robin's first round (mouse, walk, guns, how deadly); the studios' drops copied in as
  they land; a way to tell friends where to play (when he wants one).

**Art** (wave 1, `art-demands.md`): the direction and the look (three stills, Robin picks); ground and wall paint;
the six-shooter in hand; the outlaw (three concepts); the street kit; plants; the UI kit.

**Sound** (wave 1, `sound-demands.md`): the six-shooter, steps on dirt and planks, the outlaws' shots near and far,
doors, pickups; three one-minute pieces for the town, Robin picks.

**Done when**: Robin opens the link on his PC, plays Bitter Wells from the stable to "Level cleared" with the real
look and sound of it and no stand-in in sight; it holds 60 frames a second on his weakest computer; his keys feel
right; he wants to play it again.

## Chapter 2: The quiet way. _Lantern Gulch at night, finished._

Creeping up (crouched) that is worth it: the dark, the lamps, what an outlaw hears and sees shown to the player; the repeater and
the coach gun with their real art and sound; music. Planned when chapter 1 closes.

## Chapter 3 and on: _headlines_ (mine; Robin's to change)

- **Built ahead of its chapter, because Robin ordered it** (2026-12-26: "Build a train level."): The Noon Train,
  the third level, with stand-in art and sound. It closes with chapter 3, not before; chapter 1 is still first.
  The same for The Canyon Queen, the fourth level (2026-12-26: "Now i want you to make a level, which is a massive
  hotel in the mountains."): built, with stand-in art and sound; it closes with chapter 3.
  And for Amber Lake, the fifth level (2026-12-27: "create a new map. And get creative!... cozy big village by a
  big lake"): built, with stand-in art and Hank, SD's sound; it closes with chapter 3.
  And for The Paper Circus, the sixth level (2026-12-27: "Oh do the circus. I want it to have lots of those
  "papercut figures" style"): built, in Virgil, AD's engraved paper with his crooked house and mirror house, and Hank, SD's sound; it
  closes with chapter 3.

  And bosses, gold stars, a page of statistics and the free choice of level in all six (2026-12-27: "add a boss to each
  level", "add three golden stars", "for now we can just have that you choose level, no order"): built, with stand-in
  star and pages.

- The campaign: more levels, each its own place and time of day, and what carries over between them.
- The people: the gang, the wanted men, a line of story between the levels (a Lore Director only if it grows).
- Friends: an alpha on a link, and whether it is ever played together (open question 2).

## How a chapter runs

1. The chapter's art and sound lists go to the studios at the chapter's start; drops land piece by piece and replace
   the stand-ins.
2. The game's pieces are built one at a time, each with its tests, committed; anything that needs the screen is
   checked in the browser pane at the judging size and on Robin's device.
3. The alpha is a build on the link friends can open; what they say goes into the idea bank and the next chapter's
   list, or into a fix before the chapter closes.
4. A chapter closes with its "done when" true, `docs\state\` current, and a tag on main (`alpha-1`, …). The next
   chapter's plan is written then (the skill `chapter-plan`), not before.
