# Bitter Wells, the title and the first level, candidate C: "Sundown" (Hank, SD, 2026-12-22; mine).
# name: bitter-wells-c
# bpm: 100
# bars: 24
# beats: 4
# stems: full
#
# E, the Spanish way (E F G# A B C D: the flat second and the raised third), 100, 24 bars = 57.6 s. What makes it
# C: a trumpet far off (the border is near) over a guitar in the habanera's rhythm (long, short, long, long), one big
# drum, an army snare, a bell. Proud and fateful, not happy: two men and the sun going down.
#   bars  1- 8  A    the hook, on the trumpet, said twice with a new ending: B B E G# B | C B A G# F E
#                    (its cell: a dotted call up the chord, then down through the F, the flat second, to home)
#   bars  9-16  B    the fiddle, low and broad, over A minor: A - C E | E - D C; the trumpet rests
#   bars 17-24  A'   the hook back, the fiddle holding under it, the snare playing the guitar's rhythm, the bell
# Energy: 100; the guitar 8 strokes a bar in every bar; the big drum on 1 and 3 from bar 1; the snare from bar 1.
# One mix. The drum, the snare and the bell are part_perc alone, so they can be lifted out as a second file.

eval File.read('C:\dev\Shooter\Sound Director\music\_lib.rb')

STEM = :full
PASSES = 1
SEED = 2300
MASTER = 0.6
# each part's gain from a bar on, set by measurement (tools/balance.js, music/_roles.json)
DESK = { part_lead: [[1, 1.572], [17, 1.484]],
         part_fiddle: [[1, 2.831], [17, 4.457]],
         part_guitar: [[1, 2.918], [9, 3.274], [17, 2.918]],
         part_bass: [[1, 1.225]],
         part_pad: [[1, 1.006], [9, 1.266], [17, 1.006]],
         part_perc: [[1, 1.694]] }

use_bpm 100
set_sched_ahead_time! 1
BARS = 24
TOTAL = BARS * 4

CHORDS = %w[E E F E  E F Dm E   Am Am G F  Am Am F E   E E F E  E F Dm E]
CH = CHORDS.map { |s| sym_chord(s) }

define :section do |b|
  if b <= 8 then :a
  elsif b <= 16 then :b
  else :a2
  end
end

# ---- the written lines (eight bars to a string) ---------------------------------------------------------
R8 = "r:w | " * 8
HOOK = "B4:e. B4:s E5:e G#5:e B5:h | C6:e. B5:s A5:e G#5:e F5:q E5:q | A4:e. A4:s C5:e F5:e A5:h | G#5:e. F5:s E5:e D5:e E5:h | " +
       "B4:e. B4:s E5:e G#5:e B5:h | C6:e. B5:s A5:e F5:e A5:q C6:q | D6:e. C6:s A5:e F5:e D5:q F5:q | E5:h. r:q | "
SECOND = "A4:h C5:q E5:q | E5:h. D5:e C5:e | D5:h B4:q D5:q | C5:h. A4:q | A4:h C5:q E5:q | A5:h. G5:e F5:e | F5:h C5:q D5:q | E5:h. r:q | "
UNDER = "G#4:w | B4:w | A4:w | G#4:w | G#4:w | A4:w | A4:w | G#4:h. r:q | "

define :written do |str, bars, inst, amp, aj = 0.08, tj = 0.012|
  beats = parse_notes(str).map { |e| e[1] }.sum
  puts "LINE LENGTH #{beats} beats, wanted #{bars * 4}: #{str[0, 40]}" if (beats - bars * 4).abs > 0.001
  play_line str, inst, amp, aj, tj
end

# ---- the parts ------------------------------------------------------------------------------------------
define :part_lead do
  a = stem_on?(:tune) ? MASTER : 0
  written HOOK, 8, TRUMPET, a * 1.5, 0.05, 0.01
  written R8, 8, TRUMPET, 0
  written HOOK, 8, TRUMPET, a * 1.6, 0.05, 0.01
end

define :part_fiddle do
  a = stem_on?(:tune) ? MASTER : 0
  written R8, 8, FIDDLE, 0
  written SECOND, 8, FIDDLE, a * 1.5, 0.05, 0.012
  written UNDER, 8, FIDDLE, a * 0.55, 0.04, 0
end

# the guitar in the habanera's rhythm, twice a bar: a bass string, a light up-stroke, two strums
define :part_guitar do
  a = stem_on?(:band) ? MASTER * 0.85 : 0
  (1..BARS).each do |b|
    g = gtr_shape(CH[b - 1])
    2.times do |h|
      [[0.75, :bass], [0.25, :up], [0.5, :down], [0.5, :soft]].each do |d, what|
        m, dt = hum(0.08, 0.006)
        time_warp(dt) do
          GUITAR.call(g[h], 1, a * m) if what == :bass
          strum(g[2..4], 0.5, a * m * 0.45, true) if what == :up
          strum(g[2..4], 0.5, a * m * 0.75) if what == :down
          strum(g[2..4], 0.5, a * m * 0.55) if what == :soft
        end
        sleep d
      end
    end
  end
end

define :part_bass do
  a = stem_on?(:band) ? MASTER * 0.8 : 0
  (1..BARS).each do |b|
    r = CH[b - 1][:bass] - 12
    r += 12 if r < 28
    puts "bar #{b} #{CHORDS[b - 1]} (#{section(b)})"
    [[1.5, r, 1.0], [0.5, r + 7, 0.75], [1, r, 0.9], [1, r + 7, 0.8]].each do |d, n, v|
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

# the big drum on 1 and, softer, on 3; the snare answers at the end of each half bar (in A' it plays the guitar's
# whole rhythm); a ruff of four into every fourth bar's end; the bell on the first bar of A and of A'
define :part_perc do
  a = stem_on?(:drums) ? MASTER : 0
  (1..BARS).each do |b|
    churchbell(a * 0.8) if b == 1 || b == 17
    16.times do |i|
      m, dt = hum(0.06, 0.003)
      time_warp(dt) do
        bigdrum(a * m * (i == 0 ? 1.0 : 0.6)) if i == 0 || i == 8
        snare(a * m * 0.5) if i == 6 || i == 14
        snare(a * m * 0.35) if section(b) == :a2 && (i == 3 || i == 4 || i == 11 || i == 12)
        snare(a * m * (0.25 + 0.1 * (i - 12))) if b % 4 == 0 && i >= 12
      end
      sleep 0.25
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
