# The Canyon Queen (level 4, the grand hotel on the mesa), candidate C: "The music box" (Hank, SD, 2026-12-27; mine).
# name: canyon-queen-c
# bpm: 180
# bars: 32
# beats: 6
# stems: full
#
# F sharp minor (F# G# A B C# D E, the E# only in the C#7 that turns it home; written F here), six eighths to a bar,
# two slow sways a bar, 32 bars = 64 s. THE BEAT HERE IS THE EIGHTH (180 of them a minute, so 60 sways): in the
# written lines q is one eighth, h a quarter, h. half a bar.
# What makes it C: the hotel's music box, left running in an empty lobby. A small bright bell tune that rocks long,
# short, long, short over a harp going round the chord, low strings, and a drum like a slow heart. Pretty, and
# nobody is there: dusk, the canyon outside the windows.
#   bars  1-16  A    the hook on the music box, said twice with a new ending: C#-B A-G# | F# . C# .
#                    (its cell: long, short, long, short, then two long; it falls a fifth by step and drops)
#   bars 17-24  B    the second idea, lower and warmer, on the fiddle: it opens to A major for two bars and is
#                    pulled back to the C#7
#   bars 25-32  A'   the hook back on the music box; the fiddle holds a line under it
# Energy: 60 sways a minute; the harp 6 notes a bar and the shaker on every eighth from bar 1; the drum twice a bar;
# the lead 2 to 4 notes a bar.
# One mix. The drum, the shaker, the tambourine and the chapel's bell are part_perc alone, so they can be lifted out.

eval File.read('C:\dev\Shooter\Sound Director\music\_lib.rb')

STEM = :full
PASSES = 1
SEED = 4300
MASTER = 0.6
# each part's gain from a bar on, set by measurement (tools/balance.js, music/_roles.json)
DESK = { part_box: [[1, 3.141], [25, 3.068]],
         part_fiddle: [[1, 3.647], [25, 3.021]],
         part_harp: [[1, 3.175]],
         part_bass: [[1, 1.487]],
         part_pad: [[1, 3.114]],
         part_perc: [[1, 1.861]] }

use_bpm 180
set_sched_ahead_time! 1
BARS = 32
BEATS = 6
TOTAL = BARS * BEATS

HOOK_CH = %w[F#m F#m D C#7  F#m D C#7 F#m]
CHORDS = HOOK_CH + HOOK_CH + %w[A E F#m C#7  Bm F#m C#7 C#7] + HOOK_CH
CH = CHORDS.map { |s| sym_chord(s) }

define :section do |b|
  b <= 16 ? :a : (b <= 24 ? :b : :back)
end

# ---- the written lines (six to a bar: q an eighth, h a quarter, h. half a bar) --------------------------------
R8 = "r:h. r:h. | " * 8
HOOK1 = "C#6:h B5:q A5:h G#5:q | F#5:h. C#5:h. | D5:h E5:q F#5:h A5:q | G#5:h. F5:h. | " +
        "C#6:h B5:q A5:h G#5:q | F#5:h. A5:h. | B5:h A5:q G#5:h F5:q | F#5:h. r:h. | "
HOOK2 = "C#6:h B5:q A5:h G#5:q | F#5:h. C#5:h. | D5:h E5:q F#5:h A5:q | G#5:h. F5:h. | " +
        "C#6:h B5:q A5:h G#5:q | A5:h. D6:h. | C#6:h B5:q G#5:h F5:q | F#5:h. C#6:h. | "
SECOND = "E5:h C#5:q A4:h C#5:q | B4:h. G#4:h. | A4:h F#4:q C#5:h A4:q | G#4:h. F4:h. | " +
         "D5:h B4:q F#4:h B4:q | C#5:h. A4:h. | B4:h G#4:q F4:h G#4:q | C#5:h. C#5:h. | "
UNDER = "A4:h. G#4:h. | F#4:h. A4:h. | F#4:h. A4:h. | G#4:h. B4:h. | A4:h. G#4:h. | F#4:h. A4:h. | G#4:h. B4:h. | A4:h. F#4:h. | "

define :written do |str, bars, inst, amp, aj = 0.08, tj = 0.012|
  beats = parse_notes(str).map { |e| e[1] }.sum
  puts "LINE LENGTH #{beats} beats, wanted #{bars * BEATS}: #{str[0, 40]}" if (beats - bars * BEATS).abs > 0.001
  play_line str, inst, amp, aj, tj
end

# ---- the parts ------------------------------------------------------------------------------------------
# the music box: the hook twice, nothing while the fiddle has the second idea, the hook back
define :part_box do
  a = stem_on?(:tune) ? MASTER : 0
  written HOOK1, 8, BELL, a * 1.5, 0.05, 0.006
  written HOOK2, 8, BELL, a * 1.5, 0.05, 0.006
  written R8, 8, BELL, 0
  written HOOK2, 8, BELL, a * 1.5, 0.05, 0.006
end

# the fiddle: the second idea, then a line held under the music box
define :part_fiddle do
  a = stem_on?(:tune) ? MASTER : 0
  written R8 + R8, 16, FIDDLE, 0
  written SECOND, 8, FIDDLE, a * 1.5, 0.06, 0.012
  written UNDER, 8, FIDDLE, a * 0.75, 0.05, 0.012
end

# the harp, round the chord in eighths: root, fifth, root above, third above, root above, fifth
define :part_harp do
  a = stem_on?(:band) ? MASTER * 0.9 : 0
  (1..BARS).each do |b|
    ns = CH[b - 1][:notes].map { |n| n - 12 }
    [ns[0], ns[2], ns[0] + 12, ns[1] + 12, ns[0] + 12, ns[2]].each_with_index do |n, i|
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

# a slow heart: the big drum on the first sway and, softer, on the second; the shaker on every eighth; the
# tambourine on the second sway when the hook is back; the chapel's bell on the one of bars 1 and 17
define :part_perc do
  a = stem_on?(:drums) ? MASTER : 0
  (1..BARS).each do |b|
    6.times do |i|
      m, dt = hum(0.08, 0.006)
      time_warp(dt) do
        bigdrum(a * m * 0.6) if i == 0
        bigdrum(a * m * 0.35) if i == 3
        shaker(a * m * (i == 0 || i == 3 ? 0.5 : 0.3))
        tamb(a * m * 0.4) if i == 3 && section(b) == :back
        churchbell(a * 0.8) if i == 0 && (b == 1 || b == 17)
      end
      sleep 1
    end
  end
end

# ---- the piece ------------------------------------------------------------------------------------------
marker

in_thread(name: :room) do
  with_fx :reverb, mix: 0.36, room: 0.8, damp: 0.4 do            # an empty lobby with a stone floor
    in_thread { use_random_seed SEED + 1; desk(:part_box) { part_box } }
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
