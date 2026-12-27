# Amber Lake (level 5, the village by the lake), candidate A: "First light" (Hank, SD, 2026-12-27; mine).
# name: amber-lake-a
# bpm: 88
# bars: 22
# beats: 4
# stems: full
#
# G major (G A B C D E F#), 88, 22 bars = 60 s. The first major key in the game: the place is cozy and the morning is
# kind. What makes it A: a fiddle's plain tune over a guitar picked in running eighths, as a man might play on his
# porch before the village is up. Boots soft on 1 and 3.
#   bars  1- 8  A    the hook on the fiddle, said twice with a new ending: B D G - | E . D C -
#                    (its cell: short, short, long; its leap: up the chord to G, then it steps down)
#   bars  9-14  B    the second idea on the flute, in E minor's shade: it runs up in eighths and holds (six bars);
#                    the fiddle holds long notes under it
#   bars 15-22  A'   the hook back on the fiddle with a higher ending; the flute holds a line over it; tambourine in
# Energy: 88; the guitar 8 notes a bar and the shaker on every eighth from bar 1; the lead 3 to 5 notes a bar.
# One mix. The boots, the shaker and the tambourine are part_perc alone, so they can be lifted out.

eval File.read('C:\dev\Shooter\Sound Director\music\_lib.rb')

STEM = :full
PASSES = 1
SEED = 5100
MASTER = 0.6
# each part's gain from a bar on, set by measurement (tools/balance.js, music/_roles.json)
DESK = { part_fiddle: [[1, 2.753], [9, 2.115], [15, 2.744]],
         part_flute: [[1, 0.746], [15, 0.69]],
         part_guitar: [[1, 3.254]],
         part_bass: [[1, 1.234]],
         part_pad: [[1, 0.693]],
         part_perc: [[1, 3.761]] }

use_bpm 88
set_sched_ahead_time! 1
BARS = 22
BEATS = 4
TOTAL = BARS * BEATS

HOOK_CH = %w[G C G D  G C D7 G]
CHORDS = HOOK_CH + %w[Em C G D Em C] + HOOK_CH
CH = CHORDS.map { |s| sym_chord(s) }

define :section do |b|
  b <= 8 ? :a : (b <= 14 ? :b : :back)
end

# ---- the written lines ------------------------------------------------------------------------------------
R8 = "r:w | " * 8
HOOK1 = "B4:q D5:q G5:h | E5:q. D5:e C5:h | B4:q D5:q G5:q. A5:e | F#5:h. r:q | B4:q D5:q G5:h | E5:q. G5:e E5:q C5:q | D5:q. C5:e A4:q F#4:q | G4:h. r:q | "
HOOK2 = "B4:q D5:q G5:h | E5:q. D5:e C5:h | B4:q D5:q G5:q. A5:e | F#5:h. r:q | B4:q D5:q G5:h | E5:q. G5:e C6:h | B5:q A5:q F#5:q A5:q | G5:h. r:q | "
SECOND = "E5:e F#5:e G5:q B5:h | A5:e G5:e E5:q G5:h | D5:e E5:e G5:q B5:q. A5:e | A5:h F#5:h | E5:e F#5:e G5:q B5:q. G5:e | E5:q G5:q E5:q D5:q | "
UNDER = "G4:w | E4:w | D4:w | D4:h F#4:h | G4:w | E4:h G4:h | "                    # the fiddle under the flute (bars 9-14)
ABOVE = "D6:w | E6:w | D6:w | D6:h. r:q | D6:w | E6:h G6:h | F#6:h D6:h | B5:h. r:q | "  # the flute over the hook (bars 15-22)

define :written do |str, bars, inst, amp, aj = 0.08, tj = 0.012|
  beats = parse_notes(str).map { |e| e[1] }.sum
  puts "LINE LENGTH #{beats} beats, wanted #{bars * BEATS}: #{str[0, 40]}" if (beats - bars * BEATS).abs > 0.001
  play_line str, inst, amp, aj, tj
end

# ---- the parts ------------------------------------------------------------------------------------------
# the fiddle: the hook (1-8), long notes under the flute (9-14), the hook with its higher ending (15-22)
define :part_fiddle do
  a = stem_on?(:tune) ? MASTER : 0
  written HOOK1, 8, FIDDLE, a * 1.5, 0.06, 0.012
  written UNDER, 6, FIDDLE, a * 0.7, 0.05, 0.012
  written HOOK2, 8, FIDDLE, a * 1.5, 0.06, 0.012
end

# the flute: the second idea (9-14), then a line held over the hook (15-22)
define :part_flute do
  a = stem_on?(:tune) ? MASTER : 0
  written R8, 8, FLUTE, 0
  written SECOND, 6, FLUTE, a * 1.5, 0.06, 0.012
  written ABOVE, 8, FLUTE, a * 0.6, 0.05, 0.012
end

# the guitar, picked in eighths: the bass string, then the upper strings rocking (bass, third, root, third, the
# fifth below, third, the fifth above, third)
define :part_guitar do
  a = stem_on?(:band) ? MASTER * 0.95 : 0
  (1..BARS).each do |b|
    sh = gtr_shape(CH[b - 1])
    [0, 3, 2, 3, 1, 3, 4, 3].each_with_index do |k, i|
      m, dt = hum(0.08, 0.008)
      time_warp(dt) { GUITAR.call(sh[k], 0.9, a * m * (i == 0 || i == 4 ? 0.9 : 0.6)) }
      sleep 0.5
    end
  end
end

# the bass: the root on 1, the fifth on 3, softer
define :part_bass do
  a = stem_on?(:band) ? MASTER * 0.85 : 0
  (1..BARS).each do |b|
    r = CH[b - 1][:bass] - 12
    r += 12 if r < 30
    puts "bar #{b} #{CHORDS[b - 1]} (#{section(b)})"
    [[2, r, 1.0], [2, r + 7, 0.65]].each do |d, n, v|
      m, dt = hum(0.05, 0.004)
      time_warp(dt) { BASS.call(n, d, a * m * v) }
      sleep d
    end
  end
end

# the pump organ under it all: the chord, low, a bar long
define :part_pad do
  a = stem_on?(:band) ? MASTER * 0.8 : 0
  (1..BARS).each do |b|
    CH[b - 1][:notes][0..2].each { |n| ORGAN.call(n - 12, 4, a) }
    sleep 4
  end
end

# a boot soft on 1 and softer on 3; the shaker on every eighth; the tambourine on 2 and 4 when the hook is back
define :part_perc do
  a = stem_on?(:drums) ? MASTER : 0
  (1..BARS).each do |b|
    8.times do |i|
      m, dt = hum(0.08, 0.004)
      time_warp(dt) do
        stomp(a * m * 0.5, 1) if i == 0
        stomp(a * m * 0.35, 2) if i == 4
        shaker(a * m * (i.even? ? 0.45 : 0.3))
        tamb(a * m * 0.4) if section(b) == :back && (i == 2 || i == 6)
      end
      sleep 0.5
    end
  end
end

# ---- the piece ------------------------------------------------------------------------------------------
marker

in_thread(name: :room) do
  with_fx :reverb, mix: 0.3, room: 0.7, damp: 0.5 do             # open air over still water
    in_thread { use_random_seed SEED + 1; desk(:part_fiddle) { part_fiddle } }
    in_thread { use_random_seed SEED + 2; desk(:part_flute) { part_flute } }
    in_thread { use_random_seed SEED + 3; desk(:part_guitar) { part_guitar } }
    in_thread { use_random_seed SEED + 4; desk(:part_pad) { part_pad } }
    sleep PASSES * TOTAL + 8
  end
end

in_thread(name: :close) do
  with_fx :reverb, mix: 0.16, room: 0.45, damp: 0.6 do
    in_thread { use_random_seed SEED + 5; desk(:part_perc) { part_perc } }
    sleep PASSES * TOTAL + 8
  end
end

in_thread(name: :dry) do
  in_thread { use_random_seed SEED + 6; desk(:part_bass) { part_bass } }
end
