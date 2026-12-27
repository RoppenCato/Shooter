# Bitter Wells, the title and the first level, candidate A: "The whistler" (Hank, SD, 2026-12-22; mine).
# name: bitter-wells-a
# bpm: 100
# bars: 24
# beats: 4
# stems: full
#
# D Dorian (D E F G A B C), 100, 24 bars = 57.6 s. What makes it A: a whistled tune over a guitar's boom-chick,
# boots on 1 and 3, hands on 2 and 4. Lonesome, walking: a stranger comes down the street.
#   bars  1- 8  A    the hook, whistled, said twice with a new ending: D A A | G F E D | B A G | A F D
#                    (its cell: long, short, long; its leap: the fifth up, D to A; its colour: the B natural)
#   bars  9-16  B    a guitar picks a running tune in eighths; the fiddle holds long notes under it
#   bars 17-24  A'   the hook back, the fiddle under it in long notes, the tambourine in
# Energy: 100; the lead 3 to 8 notes a bar; the guitar 6 strokes a bar; boots and hands in every bar from bar 1.
# One mix. The boots, hands and tambourine are part_perc alone, so they can be lifted out as a second file.

eval File.read('C:\dev\Shooter\Sound Director\music\_lib.rb')

STEM = :full
PASSES = 1
SEED = 2100
MASTER = 0.6
# each part's gain from a bar on, set by measurement (tools/balance.js, music/_roles.json)
DESK = { part_lead: [[1, 1.23], [9, 3.809], [17, 1.173]],
         part_fiddle: [[1, 4.204], [17, 2.982]],
         part_guitar: [[1, 3.587], [9, 2.849], [17, 3.587]],
         part_bass: [[1, 1.518], [9, 1.703], [17, 1.518]],
         part_pad: [[1, 1.129], [9, 1.594], [17, 1.129]],
         part_perc: [[1, 3.402]] }

use_bpm 100
set_sched_ahead_time! 1
BARS = 24
TOTAL = BARS * 4

CHORDS = %w[Dm Dm G Dm  Dm F C Dm   F C Dm Dm  F C Am Am   Dm Dm G Dm  Dm F C Dm]
CH = CHORDS.map { |s| sym_chord(s) }

define :section do |b|
  if b <= 8 then :a
  elsif b <= 16 then :b
  else :a2
  end
end

# ---- the written lines (eight bars to a string) ---------------------------------------------------------
R8 = "r:w | " * 8
HOOK = "D5:q. A5:e A5:h | G5:q. F5:e E5:q D5:q | B5:q. A5:e G5:h | A5:q. F5:e D5:h | " +
       "D5:q. A5:e A5:h | C6:q. A5:e F5:q A5:q | G5:q. E5:e G5:q E5:q | D5:h. r:q | "
PICKED = "F4:e A4:e C5:e A4:e D5:q C5:q | G4:e C5:e E5:e C5:e D5:q C5:q | D4:e F4:e A4:e F4:e D5:q A4:q | F4:e E4:e D4:h r:q | " +
         "F4:e A4:e C5:e A4:e F5:q C5:q | G4:e C5:e E5:e C5:e G5:q E5:q | A4:e C5:e E5:e C5:e A5:q E5:q | E5:e D5:e C5:e B4:e A4:q r:q | "
HELD = "A3:w | G3:w | A3:w | A3:w | C4:w | C4:w | C4:w | E4:h. r:q | "          # the fiddle under B: chord notes
UNDER = "F4:w | D4:w | D4:w | F4:w | F4:w | A4:w | G4:w | F4:h. r:q | "        # the fiddle under A': thirds and sixths

define :written do |str, bars, inst, amp, aj = 0.08, tj = 0.012|
  beats = parse_notes(str).map { |e| e[1] }.sum
  puts "LINE LENGTH #{beats} beats, wanted #{bars * 4}: #{str[0, 40]}" if (beats - bars * 4).abs > 0.001
  play_line str, inst, amp, aj, tj
end

WHISTLE_UP = lambda { |n, d, a| WHISTLE.call(n + 12, d, a) }      # a whistle sits an octave over the written line

# ---- the parts ------------------------------------------------------------------------------------------
define :part_lead do
  a = stem_on?(:tune) ? MASTER : 0
  written HOOK, 8, WHISTLE_UP, a * 1.0, 0.06, 0.015
  written PICKED, 8, GUITAR, a * 1.3, 0.08, 0.01
  written HOOK, 8, WHISTLE_UP, a * 1.05, 0.06, 0.015
end

define :part_fiddle do
  a = stem_on?(:tune) ? MASTER : 0
  written R8, 8, FIDDLE, 0
  written HELD, 8, FIDDLE, a * 0.5, 0.04, 0
  written UNDER, 8, FIDDLE, a * 0.55, 0.04, 0
end

# the guitar's boom-chick: bass string, strum down, strum up, the other bass string, down, up
define :part_guitar do
  a = stem_on?(:band) ? MASTER * 0.8 : 0
  (1..BARS).each do |b|
    g = gtr_shape(CH[b - 1])
    k = section(b) == :b ? 0.75 : 1.0                    # under the picked tune it steps back
    [[g[0], nil], [nil, :rest], [nil, :down], [nil, :up], [g[1], nil], [nil, :rest], [nil, :down], [nil, :up]].each do |bassn, st|
      m, dt = hum(0.08, 0.008)
      time_warp(dt) do
        GUITAR.call(bassn, 1, a * m * k) if bassn
        strum(g[2..4], 0.5, a * m * k * 0.7) if st == :down
        strum(g[2..4], 0.5, a * m * k * 0.5, true) if st == :up
      end
      sleep 0.5
    end
  end
end

define :part_bass do
  a = stem_on?(:band) ? MASTER * 0.8 : 0
  (1..BARS).each do |b|
    r = CH[b - 1][:bass] - 12
    r += 12 if r < 28                                    # not under E1
    nx = CH[b % BARS][:bass] - 12
    nx += 12 if nx < 28
    puts "bar #{b} #{CHORDS[b - 1]} (#{section(b)})"
    [[2, r, 1.0], [1, r + 7, 0.85], [1, nx > r ? nx - 2 : (nx < r ? nx + 2 : r + 7), 0.75]].each do |d, n, v|
      m, dt = hum(0.05, 0.004)
      time_warp(dt) { BASS.call(n, d, a * m * v) }
      sleep d
    end
  end
end

define :part_pad do
  a = stem_on?(:band) ? MASTER * 0.6 : 0
  (1..BARS).each do |b|
    c = CH[b - 1]
    m, dt = hum(0.04, 0.0)
    [c[:notes][0] - 12, c[:notes][2] - 12].each { |n| ORGAN.call(n, 4, a * m) }
    sleep 4
  end
end

# boots on 1 and 3, hands on 2 and 4; the tambourine on the off-beats in B and on every eighth in A'
define :part_perc do
  a = stem_on?(:drums) ? MASTER : 0
  (1..BARS).each do |b|
    8.times do |i|
      m, dt = hum(0.08, 0.004)
      time_warp(dt) do
        stomp(a * m * 0.8, i == 0 ? 1 : 2) if i == 0 || i == 4
        clap(a * m * 0.7) if i == 2 || i == 6
        tamb(a * m * (i.odd? ? 0.6 : 0.4)) if (section(b) == :b && i.odd?) || section(b) == :a2
      end
      sleep 0.5
    end
  end
end

# ---- the piece ------------------------------------------------------------------------------------------
marker

in_thread(name: :room) do
  with_fx :reverb, mix: 0.32, room: 0.7, damp: 0.5 do
    in_thread { use_random_seed SEED + 1; desk(:part_lead) { part_lead } }
    in_thread { use_random_seed SEED + 2; desk(:part_fiddle) { part_fiddle } }
    sleep PASSES * TOTAL + 8
  end
end

in_thread(name: :close) do
  with_fx :reverb, mix: 0.16, room: 0.45, damp: 0.6 do
    in_thread { use_random_seed SEED + 3; desk(:part_guitar) { part_guitar } }
    in_thread { use_random_seed SEED + 4; desk(:part_pad) { part_pad } }
    in_thread { use_random_seed SEED + 5; desk(:part_perc) { part_perc } }
    sleep PASSES * TOTAL + 8
  end
end

in_thread(name: :dry) do
  in_thread { use_random_seed SEED + 6; desk(:part_bass) { part_bass } }
end
