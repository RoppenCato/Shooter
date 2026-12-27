# Amber Lake (level 5, the village by the lake), candidate C: "The rowing boat" (Hank, SD, 2026-12-27; mine).
# name: amber-lake-c
# bpm: 168
# bars: 28
# beats: 6
# stems: full
#
# D major (D E F# G A B C#), six eighths to a bar, two slow sways a bar, 28 bars = 60 s. THE BEAT HERE IS THE EIGHTH
# (168 of them a minute, so 56 sways): in the written lines q is one eighth, h a quarter, h. half a bar.
# What makes it C: it is the water. A boat song: a flute's tune that rocks long, short, long, short over a harp
# going round the chord, low strings, and a soft drum where the oars would dip. The stillest of the three.
#   bars  1- 8  A     the hook on the flute, said twice with a new ending: F#-A D - | B-A G -
#                     (its cell: long, short, long; it rises a sixth through the chord, then settles by step)
#   bars  9-16  B     the second idea on the fiddle, lower, in B minor's shade (D-F# B | A-G D); it ends open on A
#   bars 17-24  A'    the hook back on the flute with a higher ending; the fiddle holds a line under it
#   bars 25-28  coda  four bars: the hook's last phrase once more, lower, and home
# Energy: 56 sways a minute; the harp 6 notes a bar and the shaker on every eighth from bar 1; the drum twice a
# bar; the lead 2 to 4 notes a bar.
# One mix. The drum, the shaker and the tambourine are part_perc alone, so they can be lifted out.

eval File.read('C:\dev\Shooter\Sound Director\music\_lib.rb')

STEM = :full
PASSES = 1
SEED = 5300
MASTER = 0.6
# each part's gain from a bar on, set by measurement (tools/balance.js, music/_roles.json)
DESK = { part_flute: [[1, 0.745], [17, 0.721], [25, 0.886]],
         part_fiddle: [[1, 3.011], [17, 2.711]],
         part_harp: [[1, 3.866]],
         part_bass: [[1, 1.345]],
         part_pad: [[1, 3.275], [9, 2.918], [25, 3.275]],
         part_perc: [[1, 2.097]] }

use_bpm 168
set_sched_ahead_time! 1
BARS = 28
BEATS = 6
TOTAL = BARS * BEATS

HOOK_CH = %w[D G D A  D G A7 D]
CHORDS = HOOK_CH + %w[Bm G D A  Bm G A7 A7] + HOOK_CH + %w[G D A7 D]
CH = CHORDS.map { |s| sym_chord(s) }

define :section do |b|
  b <= 8 ? :a : (b <= 16 ? :b : (b <= 24 ? :back : :coda))
end

# ---- the written lines (six to a bar: q an eighth, h a quarter, h. half a bar) --------------------------------
R8 = "r:h. r:h. | " * 8
R4 = "r:h. r:h. | " * 4
HOOK1 = "F#5:h A5:q D6:h. | B5:h A5:q G5:h. | F#5:h A5:q D6:h B5:q | A5:h. E5:h. | " +
        "F#5:h A5:q D6:h. | E6:h D6:q B5:h. | A5:h G5:q E5:h C#5:q | D5:h. r:h. | "
HOOK2 = "F#5:h A5:q D6:h. | B5:h A5:q G5:h. | F#5:h A5:q D6:h B5:q | A5:h. E5:h. | " +
        "F#5:h A5:q D6:h. | E6:h D6:q B5:h G5:q | A5:h C#6:q E6:h C#6:q | D6:h. r:h. | "
SECOND = "D5:h F#5:q B5:h. | A5:h G5:q D5:h. | F#5:h E5:q D5:h F#5:q | E5:h. C#5:h. | " +
         "D5:h F#5:q B5:h. | D6:h B5:q G5:h. | A5:h G5:q E5:h G5:q | A5:h. C#6:h. | "
UNDER = "A4:h. F#4:h. | G4:h. B4:h. | A4:h. F#4:h. | E4:h. A4:h. | A4:h. F#4:h. | G4:h. B4:h. | A4:h. G4:h. | F#4:h. A4:h. | "   # the fiddle under the hook (bars 17-24)
CODA = "B5:h D6:q B5:h G5:q | A5:h F#5:q D5:h. | E5:h G5:q C#5:h E5:q | D5:h. r:h. | "

define :written do |str, bars, inst, amp, aj = 0.08, tj = 0.012|
  beats = parse_notes(str).map { |e| e[1] }.sum
  puts "LINE LENGTH #{beats} beats, wanted #{bars * BEATS}: #{str[0, 40]}" if (beats - bars * BEATS).abs > 0.001
  play_line str, inst, amp, aj, tj
end

# ---- the parts ------------------------------------------------------------------------------------------
# the flute: the hook (1-8), nothing while the fiddle has the second idea (9-16), the hook back (17-24), the coda
define :part_flute do
  a = stem_on?(:tune) ? MASTER : 0
  written HOOK1, 8, FLUTE, a * 1.5, 0.05, 0.012
  written R8, 8, FLUTE, 0
  written HOOK2, 8, FLUTE, a * 1.5, 0.05, 0.012
  written CODA, 4, FLUTE, a * 1.4, 0.05, 0.012
end

# the fiddle: the second idea (9-16), then a line held under the flute (17-24)
define :part_fiddle do
  a = stem_on?(:tune) ? MASTER : 0
  written R8, 8, FIDDLE, 0
  written SECOND, 8, FIDDLE, a * 1.5, 0.06, 0.012
  written UNDER, 8, FIDDLE, a * 0.7, 0.05, 0.012
  written R4, 4, FIDDLE, 0
end

# the harp, round the chord in eighths: root, fifth, third above, fifth, root above, fifth
define :part_harp do
  a = stem_on?(:band) ? MASTER * 0.9 : 0
  (1..BARS).each do |b|
    ns = CH[b - 1][:notes].map { |n| n - 12 }
    [ns[0], ns[2], ns[1] + 12, ns[2], ns[0] + 12, ns[2]].each_with_index do |n, i|
      m, dt = hum(0.08, 0.01)
      time_warp(dt) { HARP.call(n, 1, a * m * (i == 0 || i == 3 ? 0.85 : 0.6)) }
      sleep 1
    end
  end
end

# the bass: the root on the first sway, the fifth on the second, softer
define :part_bass do
  a = stem_on?(:band) ? MASTER * 0.85 : 0
  (1..BARS).each do |b|
    r = CH[b - 1][:bass] - 12
    r += 12 if r < 30
    puts "bar #{b} #{CHORDS[b - 1]} (#{section(b)})"
    [[3, r, 1.0], [3, r + 7, 0.6]].each do |d, n, v|
      m, dt = hum(0.05, 0.006)
      time_warp(dt) { BASS.call(n, d, a * m * v) }
      sleep d
    end
  end
end

# low strings under it all: the root and the third, a bar long
define :part_pad do
  a = stem_on?(:band) ? MASTER * 0.9 : 0
  (1..BARS).each do |b|
    ns = CH[b - 1][:notes]
    STRINGS.call(ns[0] - 12, 6, a)
    STRINGS.call(ns[1], 6, a * 0.8)
    sleep 6
  end
end

# where the oars would dip: the big drum soft on the first sway and softer on the second; the shaker on every
# eighth; the tambourine on the second sway when the hook is back
define :part_perc do
  a = stem_on?(:drums) ? MASTER : 0
  (1..BARS).each do |b|
    6.times do |i|
      m, dt = hum(0.08, 0.006)
      time_warp(dt) do
        bigdrum(a * m * 0.5) if i == 0
        bigdrum(a * m * 0.3) if i == 3
        shaker(a * m * (i == 0 || i == 3 ? 0.5 : 0.3))
        tamb(a * m * 0.35) if i == 3 && (section(b) == :back || section(b) == :coda)
      end
      sleep 1
    end
  end
end

# ---- the piece ------------------------------------------------------------------------------------------
marker

in_thread(name: :room) do
  with_fx :reverb, mix: 0.34, room: 0.8, damp: 0.45 do           # mist on still water
    in_thread { use_random_seed SEED + 1; desk(:part_flute) { part_flute } }
    in_thread { use_random_seed SEED + 2; desk(:part_fiddle) { part_fiddle } }
    in_thread { use_random_seed SEED + 3; desk(:part_harp) { part_harp } }
    in_thread { use_random_seed SEED + 4; desk(:part_pad) { part_pad } }
    sleep PASSES * TOTAL + 8
  end
end

in_thread(name: :close) do
  with_fx :reverb, mix: 0.18, room: 0.5, damp: 0.6 do
    in_thread { use_random_seed SEED + 5; desk(:part_perc) { part_perc } }
    sleep PASSES * TOTAL + 8
  end
end

in_thread(name: :dry) do
  in_thread { use_random_seed SEED + 6; desk(:part_bass) { part_bass } }
end
