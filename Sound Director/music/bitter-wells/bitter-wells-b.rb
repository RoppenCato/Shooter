# Bitter Wells, the title and the first level, candidate B: "The reel" (Hank, SD, 2026-12-22; mine).
# name: bitter-wells-b
# bpm: 100
# bars: 24
# beats: 4
# stems: full
#
# A Mixolydian (A B C# D E F# G), 100, 24 bars = 57.6 s. What makes it B: a fiddle's dance tune over a banjo that
# never stops (bum-ditty: a note, a brush, the high string), a guitar on the off-beats, boots and hands. Cocky, a
# dance: "an artistic dance of music and violence" (Robin, 2026-12-22).
#   bars  1- 8  A    the hook, on the fiddle, said twice with a new ending: A C# C# E A | G E   (up the chord, then
#                    the drop to G, the flat seventh: the tune's colour). Its cell: long short-short long long.
#   bars  9-16  B    a broad tune in long notes on the fiddle (F# - E | D - A D) while the banjo runs under it
#   bars 17-24  A'   the hook back, the tambourine on every eighth, the guitar strumming all four beats
# Energy: 100; the fiddle up to 8 notes a bar; the banjo 12 strokes a bar in every bar; boots and hands from bar 1.
# One mix. The boots, hands and tambourine are part_perc alone, so they can be lifted out as a second file.

eval File.read('C:\dev\Shooter\Sound Director\music\_lib.rb')

STEM = :full
PASSES = 1
SEED = 2200
MASTER = 0.6
# each part's gain from a bar on, set by measurement (tools/balance.js, music/_roles.json)
DESK = { part_lead: [[1, 2.731], [9, 2.399], [17, 2.557]],
         part_banjo: [[1, 3.869], [9, 4.341], [17, 3.869]],
         part_guitar: [[1, 2.083]],
         part_bass: [[1, 1.214]],
         part_perc: [[1, 2.914]] }

use_bpm 100
set_sched_ahead_time! 1
BARS = 24
TOTAL = BARS * 4

CHORDS = %w[A A G A  A A G A   D D A A  D D G G   A A G A  A A G A]
CH = CHORDS.map { |s| sym_chord(s) }

define :section do |b|
  if b <= 8 then :a
  elsif b <= 16 then :b
  else :a2
  end
end

# ---- the written lines (eight bars to a string) ---------------------------------------------------------
R8 = "r:w | " * 8
HOOK = "A4:e C#5:s C#5:s E5:e A5:e G5:q E5:q | F#5:e E5:e C#5:e E5:e A4:h | B4:e D5:s D5:s G5:e B5:e A5:q G5:q | E5:e C#5:e A4:e C#5:e A4:h | " +
       "A4:e C#5:s C#5:s E5:e A5:e G5:q E5:q | F#5:e E5:e C#5:e E5:e A5:q E5:q | G5:e B4:e D5:e G5:e E5:e D5:e B4:e D5:e | E5:e C#5:e B4:e C#5:e A4:h | "
BROAD = "F#5:h. E5:q | D5:h A4:q D5:q | E5:h. C#5:q | A4:h r:q E5:q | F#5:h. A5:q | F#5:h D5:q F#5:q | G5:h. B5:q | A5:q G5:q E5:q G5:q | "

define :written do |str, bars, inst, amp, aj = 0.08, tj = 0.012|
  beats = parse_notes(str).map { |e| e[1] }.sum
  puts "LINE LENGTH #{beats} beats, wanted #{bars * 4}: #{str[0, 40]}" if (beats - bars * 4).abs > 0.001
  play_line str, inst, amp, aj, tj
end

# ---- the parts ------------------------------------------------------------------------------------------
define :part_lead do
  a = stem_on?(:tune) ? MASTER : 0
  written HOOK, 8, FIDDLE, a * 1.6, 0.06, 0.008
  written BROAD, 8, FIDDLE, a * 1.5, 0.05, 0.01
  written HOOK, 8, FIDDLE, a * 1.7, 0.06, 0.008
end

# the banjo, clawhammer: on every beat a note of the chord, a brush of two strings, the high string
define :part_banjo do
  a = stem_on?(:band) ? MASTER * 0.8 : 0
  (1..BARS).each do |b|
    ns = CH[b - 1][:notes]
    high = CHORDS[b - 1] == "G" ? 79 : 81
    [ns[0], ns[2], ns[1], ns[2]].each do |n|
      m, dt = hum(0.08, 0.005)
      time_warp(dt) { BANJO.call(n, 0.5, a * m) }
      sleep 0.5
      m, dt = hum(0.08, 0.005)
      time_warp(dt) { BANJO.call(ns[1] + 12, 0.25, a * m * 0.55); BANJO.call(ns[2], 0.25, a * m * 0.55) }
      sleep 0.25
      m, dt = hum(0.08, 0.005)
      time_warp(dt) { BANJO.call(high, 0.25, a * m * 0.7) }
      sleep 0.25
    end
  end
end

# the guitar: a strum on 2 and 4; in A' a low string on 1 and 3 as well
define :part_guitar do
  a = stem_on?(:band) ? MASTER * 0.7 : 0
  (1..BARS).each do |b|
    g = gtr_shape(CH[b - 1])
    4.times do |i|
      m, dt = hum(0.08, 0.006)
      time_warp(dt) do
        strum(g[1..4], 0.5, a * m) if i.odd?
        GUITAR.call(g[0], 1, a * m * 0.9) if i.even? && section(b) == :a2
      end
      sleep 1
    end
  end
end

define :part_bass do
  a = stem_on?(:band) ? MASTER * 0.8 : 0
  (1..BARS).each do |b|
    r = CH[b - 1][:bass] - 12
    r += 12 if r < 28
    puts "bar #{b} #{CHORDS[b - 1]} (#{section(b)})"
    [[2, r, 1.0], [2, r + 7, 0.85]].each do |d, n, v|
      m, dt = hum(0.05, 0.004)
      time_warp(dt) { BASS.call(n, d, a * m * v) }
      sleep d
    end
  end
end

# boots on 1 and 3, hands on 2 and 4; the tambourine with the hands in B, on every eighth in A'
define :part_perc do
  a = stem_on?(:drums) ? MASTER : 0
  (1..BARS).each do |b|
    8.times do |i|
      m, dt = hum(0.08, 0.004)
      time_warp(dt) do
        stomp(a * m * 0.8, i == 0 ? 1 : 2) if i == 0 || i == 4
        clap(a * m * 0.75) if i == 2 || i == 6
        tamb(a * m * 0.5) if (section(b) == :b && (i == 2 || i == 6)) || section(b) == :a2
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
    in_thread { use_random_seed SEED + 2; desk(:part_banjo) { part_banjo } }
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
