# The Noon Train (level 3), candidate B: "The iron road" (Hank, SD, 2026-12-26; mine).
# name: noon-train-b
# bpm: 100
# bars: 24
# beats: 4
# stems: full
#
# D minor with its hard fifth chord (D E F G A Bb C, and C# over A7), 100, 24 bars = 57.6 s. What makes it B: a
# trumpet's broad call in long notes over a guitar that gallops on every beat (an eighth and two sixteenths:
# dum-da-da), one big drum on 1 and 3 and an army snare on 2 and 4. A man riding to a fight, not running from one.
# The train's own sound keeps this time (out\wave-3-train): a rail joint on every beat, clack-clack a sixteenth apart.
#   bars  1- 8  A    the hook on the trumpet, said twice with a new ending: D A - a g f | A - -   (a leap of a
#                    fifth, held, then down by step). Its cell: short, long, three short.
#   bars  9-16  B    the fiddle answers in running eighths over G minor, up the chord and round; the A7 at the end
#                    climbs back to the call
#   bars 17-24  A'   the call back on the trumpet, the snare on every eighth, the tambourine with it
# Energy: 100; the guitar 12 strokes a bar in every bar; the big drum from bar 1; the tune 3 to 8 notes a bar.
# One mix. The drums and the tambourine are part_perc alone, so they can be lifted out as a second file.

eval File.read('C:\dev\Shooter\Sound Director\music\_lib.rb')

STEM = :full
PASSES = 1
SEED = 3200
MASTER = 0.6
# each part's gain from a bar on, set by measurement (tools/balance.js, music/_roles.json)
DESK = { part_trumpet: [[1, 1.532], [17, 1.432]],
         part_fiddle: [[1, 3.181]],
         part_guitar: [[1, 2.665]],
         part_bass: [[1, 1.289]],
         part_perc: [[1, 1.641]] }

use_bpm 100
set_sched_ahead_time! 1
BARS = 24
TOTAL = BARS * 4

CHORDS = %w[Dm Dm C Dm  Dm Dm A7 Dm   Gm Gm Dm Dm  Gm Gm A7 A7   Dm Dm C Dm  Dm Dm A7 Dm]
CH = CHORDS.map { |s| sym_chord(s) }

define :section do |b|
  if b <= 8 then :a
  elsif b <= 16 then :b
  else :a2
  end
end

# ---- the written lines (eight bars to a string) ---------------------------------------------------------
R8 = "r:w | " * 8
CALL = "D5:q A5:q. A5:e G5:e F5:e | A5:h. r:e A5:e | G5:q E5:q. E5:e G5:e E5:e | D5:h. r:q | " +
       "D5:q A5:q. A5:e G5:e F5:e | A5:h D6:q. C6:e | A5:q C#6:q. E6:e C#6:e A5:e | D6:h. r:q | "
ANSWER = "G5:e Bb5:e D6:e Bb5:e G5:e Bb5:e A5:e G5:e | Bb5:q. A5:e G5:h | F5:e A5:e D6:e A5:e F5:e A5:e G5:e F5:e | A5:q. G5:e F5:q D5:q | " +
         "G5:e Bb5:e D6:e Bb5:e G5:e Bb5:e D6:e G6:e | F6:q. D6:e Bb5:h | E6:q C#6:q A5:q E5:q | A5:e C#6:e E6:e C#6:e A5:q A5:e C#6:e | "

define :written do |str, bars, inst, amp, aj = 0.08, tj = 0.012|
  beats = parse_notes(str).map { |e| e[1] }.sum
  puts "LINE LENGTH #{beats} beats, wanted #{bars * 4}: #{str[0, 40]}" if (beats - bars * 4).abs > 0.001
  play_line str, inst, amp, aj, tj
end

# ---- the parts ------------------------------------------------------------------------------------------
define :part_trumpet do
  a = stem_on?(:tune) ? MASTER : 0
  written CALL, 8, TRUMPET, a * 1.5, 0.05, 0.01
  written R8, 8, TRUMPET, 0
  written CALL, 8, TRUMPET, a * 1.6, 0.05, 0.01
end

define :part_fiddle do
  a = stem_on?(:tune) ? MASTER : 0
  written R8, 8, FIDDLE, 0
  written ANSWER, 8, FIDDLE, a * 1.5, 0.06, 0.008
  written R8, 8, FIDDLE, 0
end

# the guitar gallops: on every beat a full strum down, then two light ones (down, up) on the last two sixteenths
define :part_guitar do
  a = stem_on?(:band) ? MASTER * 0.75 : 0
  (1..BARS).each do |b|
    g = gtr_shape(CH[b - 1])
    4.times do |i|
      m, dt = hum(0.08, 0.005)
      time_warp(dt) { strum(g[1..4], 0.5, a * m * (i.even? ? 1.0 : 0.85)) }
      sleep 0.5
      m, dt = hum(0.08, 0.004)
      time_warp(dt) { strum(g[2..4], 0.25, a * m * 0.5) }
      sleep 0.25
      m, dt = hum(0.08, 0.004)
      time_warp(dt) { strum(g[2..4], 0.25, a * m * 0.45, true) }
      sleep 0.25
    end
  end
end

# the bass walks the chord: root, root, fifth, and a note that leads into the next bar
define :part_bass do
  a = stem_on?(:band) ? MASTER * 0.8 : 0
  (1..BARS).each do |b|
    r = CH[b - 1][:bass] - 12
    r += 12 if r < 28
    puts "bar #{b} #{CHORDS[b - 1]} (#{section(b)})"
    [[1, r, 1.0], [1, r, 0.8], [1, r + 7, 0.9], [1, r + (CHORDS[b - 1] == "A7" ? 4 : 3), 0.75]].each do |d, n, v|
      m, dt = hum(0.05, 0.004)
      time_warp(dt) { BASS.call(n, d, a * m * v) }
      sleep d
    end
  end
end

# one big drum on 1 and 3, an army snare on 2 and 4 with a grace before it; in A' the snare and the tambourine on
# every eighth
define :part_perc do
  a = stem_on?(:drums) ? MASTER : 0
  (1..BARS).each do |b|
    16.times do |i|
      m, dt = hum(0.08, 0.004)
      time_warp(dt) do
        bigdrum(a * m * (i == 0 ? 1.0 : 0.85)) if i == 0 || i == 8
        snare(a * m * 0.9) if i == 4 || i == 12
        snare(a * m * 0.35) if i == 3 || i == 11
        snare(a * m * 0.45) if section(b) == :a2 && i.even? && i % 4 != 0
        tamb(a * m * 0.45) if section(b) == :a2 && i.even?
        stomp(a * m * 0.6, 2) if section(b) == :b && (i == 4 || i == 12)
      end
      sleep 0.25
    end
  end
end

# ---- the piece ------------------------------------------------------------------------------------------
marker

in_thread(name: :room) do
  with_fx :reverb, mix: 0.34, room: 0.75, damp: 0.5 do
    in_thread { use_random_seed SEED + 1; desk(:part_trumpet) { part_trumpet } }
    in_thread { use_random_seed SEED + 2; desk(:part_fiddle) { part_fiddle } }
    sleep PASSES * TOTAL + 8
  end
end

in_thread(name: :close) do
  with_fx :reverb, mix: 0.16, room: 0.45, damp: 0.6 do
    in_thread { use_random_seed SEED + 3; desk(:part_guitar) { part_guitar } }
    in_thread { use_random_seed SEED + 5; desk(:part_perc) { part_perc } }
    sleep PASSES * TOTAL + 8
  end
end

in_thread(name: :dry) do
  in_thread { use_random_seed SEED + 6; desk(:part_bass) { part_bass } }
end
