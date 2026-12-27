# The Canyon Queen (level 4, the grand hotel on the mesa), candidate A: "The Queen's waltz" (Hank, SD, 2026-12-27; mine).
# name: canyon-queen-a
# bpm: 144
# bars: 48
# beats: 3
# stems: full
#
# B minor (B C# D E F# G A, the A# only in the F#7 that turns it home), a waltz in three at 144, 48 bars = 60 s.
# What makes it A: the hotel's own parlour piano plays a ballroom waltz that has gone dark. Three in a bar where every
# other piece of the game has four; the guitar's oom-pah-pah; one big drum on the one. Grand, and wrong: the house was
# built for dancing and a gang holds it.
#   bars  1-16  A    the hook on the piano, said twice with a new ending: F#-B | A G F# | G-E | F#
#                    (its cell: long, short; its leap: the fourth up, F# to B; then it only falls)
#   bars 17-32  B    the second idea, stepping down from the top (B A G | A-E): the fiddle says it (17-24), the piano
#                    answers it in running notes while the fiddle holds under (25-32)
#   bars 33-48  A'   the hook back on the fiddle; the piano runs in eighths round it; the tambourine in
# Energy: 144 in three; the lead 1 to 4 notes a bar; the guitar 3 strokes a bar and the bass on every one; the big
# drum on the one of every bar from bar 1.
# One mix. The drum, the tambourine and the chapel's bell are part_perc alone, so they can be lifted out.

eval File.read('C:\dev\Shooter\Sound Director\music\_lib.rb')

STEM = :full
PASSES = 1
SEED = 4100
MASTER = 0.6
# each part's gain from a bar on, set by measurement (tools/balance.js, music/_roles.json)
DESK = { part_piano: [[1, 0.163], [25, 0.192], [33, 0.738]],
         part_fiddle: [[1, 3.415], [25, 2.212], [33, 2.535]],
         part_guitar: [[1, 3.792], [17, 3.38], [25, 3.012], [33, 2.685]],
         part_bass: [[1, 1.417], [17, 1.263], [25, 1.125]],
         part_pad: [[1, 1.07], [17, 0.85], [25, 0.757]],
         part_perc: [[1, 1.82], [17, 1.622]] }

use_bpm 144
set_sched_ahead_time! 1
BARS = 48
BEATS = 3
TOTAL = BARS * BEATS

HOOK_CH = %w[Bm Bm Em Bm  G D F#7 Bm]
SECOND_CH = %w[G A Bm F#7  G A F#7 Bm]
CHORDS = HOOK_CH + HOOK_CH + SECOND_CH + SECOND_CH + HOOK_CH + HOOK_CH
CH = CHORDS.map { |s| sym_chord(s) }

define :section do |b|
  b <= 16 ? :a : (b <= 32 ? :b : :back)
end

# ---- the written lines (three beats to a bar) -------------------------------------------------------------
R8 = "r:h. | " * 8
HOOK1 = "F#5:h B5:q | A5:q G5:q F#5:q | G5:h E5:q | F#5:h. | D5:h G5:q | F#5:q E5:q D5:q | E5:h C#5:q | B4:h. | "
HOOK2 = "F#5:h B5:q | A5:q G5:q F#5:q | G5:h E5:q | F#5:h. | G5:h B5:q | A5:q F#5:q D5:q | C#5:q E5:q A#5:q | B5:h. | "
SECOND = "B5:q A5:q G5:q | A5:h E5:q | F#5:q E5:q D5:q | C#5:h. | B5:q A5:q G5:q | A5:h C#6:q | D6:q C#6:q A#5:q | B5:h. | "
ANSWER = "B5:e D6:e B5:q G5:q | A5:e C#6:e A5:q E5:q | F#5:e B5:e F#5:q D5:q | C#5:q F#5:q A#5:q | " +
         "B5:e D6:e B5:q G5:q | A5:e C#6:e E6:q C#6:q | D6:q C#6:q A#5:q | B5:h. | "
UNDER = "D5:h. | C#5:h. | D5:h. | C#5:h. | D5:h. | E5:h. | F#5:h. | F#5:h. | "       # the fiddle holding under the piano's answer

define :written do |str, bars, inst, amp, aj = 0.08, tj = 0.012|
  beats = parse_notes(str).map { |e| e[1] }.sum
  puts "LINE LENGTH #{beats} beats, wanted #{bars * BEATS}: #{str[0, 40]}" if (beats - bars * BEATS).abs > 0.001
  play_line str, inst, amp, aj, tj
end

# ---- the parts ------------------------------------------------------------------------------------------
# the piano: the hook twice (1-16), nothing while the fiddle has the second idea (17-24), the answer (25-32), then
# running eighths round the fiddle's hook (33-48): the chord from its root up and back, six notes a bar
define :part_piano do
  a = stem_on?(:tune) ? MASTER : 0
  written HOOK1, 8, PIANO, a * 1.6, 0.07, 0.01
  written HOOK2, 8, PIANO, a * 1.6, 0.07, 0.01
  written R8, 8, PIANO, 0
  written ANSWER, 8, PIANO, a * 1.5, 0.07, 0.01
  (33..48).each do |b|
    ns = CH[b - 1][:notes]
    [ns[0], ns[1], ns[2], ns[0] + 12, ns[2], ns[1]].each_with_index do |n, i|
      m, dt = hum(0.08, 0.008)
      time_warp(dt) { PIANO.call(n + 12, 0.5, a * m * (i == 0 ? 0.8 : 0.6)) }
      sleep 0.5
    end
  end
end

# the fiddle: the second idea (17-24), long notes under the piano's answer (25-32), the hook back (33-48)
define :part_fiddle do
  a = stem_on?(:tune) ? MASTER : 0
  written R8 + R8, 16, FIDDLE, 0
  written SECOND, 8, FIDDLE, a * 1.4, 0.06, 0.012
  written UNDER, 8, FIDDLE, a * 0.7, 0.05, 0.012
  written HOOK1, 8, FIDDLE, a * 1.5, 0.06, 0.012
  written HOOK2, 8, FIDDLE, a * 1.5, 0.06, 0.012
end

# the guitar's oom-pah-pah: a bass string on the one (the root, the fifth in every second bar), the chord on two and three
define :part_guitar do
  a = stem_on?(:band) ? MASTER * 0.9 : 0
  (1..BARS).each do |b|
    sh = gtr_shape(CH[b - 1])
    3.times do |i|
      m, dt = hum(0.08, 0.008)
      time_warp(dt) do
        if i == 0
          GUITAR.call(b.odd? ? sh[0] : sh[1], 1, a * m)
        else
          strum(sh[2..4], 0.8, a * m * (i == 1 ? 0.6 : 0.5))
        end
      end
      sleep 1
    end
  end
end

# the bass: the root for two beats, and a step into the next bar on the three of every fourth bar
define :part_bass do
  a = stem_on?(:band) ? MASTER * 0.85 : 0
  (1..BARS).each do |b|
    r = CH[b - 1][:bass] - 12
    r += 12 if r < 30
    puts "bar #{b} #{CHORDS[b - 1]} (#{section(b)})"
    m, dt = hum(0.05, 0.004)
    time_warp(dt) { BASS.call(r, 2, a * m) }
    sleep 2
    m, dt = hum(0.05, 0.004)
    time_warp(dt) { BASS.call(r + (b % 4 == 0 ? -2 : 7), 1, a * m * (b % 4 == 0 ? 0.75 : 0.5)) }
    sleep 1
  end
end

# the pump organ under it all: the chord, low, a bar long
define :part_pad do
  a = stem_on?(:band) ? MASTER * 0.8 : 0
  (1..BARS).each do |b|
    CH[b - 1][:notes][0..2].each { |n| ORGAN.call(n - 12, 3, a) }
    sleep 3
  end
end

# one big drum on the one; the tambourine on two and three (soft, louder when the hook comes back); the chapel's
# bell on the one of bars 1, 17 and 33
define :part_perc do
  a = stem_on?(:drums) ? MASTER : 0
  (1..BARS).each do |b|
    3.times do |i|
      m, dt = hum(0.08, 0.004)
      time_warp(dt) do
        if i == 0
          bigdrum(a * m * (b.odd? ? 0.8 : 0.55))
          churchbell(a * 0.8) if b == 1 || b == 17 || b == 33
        else
          tamb(a * m * (section(b) == :back ? 0.55 : 0.3))
        end
      end
      sleep 1
    end
  end
end

# ---- the piece ------------------------------------------------------------------------------------------
marker

in_thread(name: :room) do
  with_fx :reverb, mix: 0.34, room: 0.75, damp: 0.45 do          # a ballroom with nobody in it
    in_thread { use_random_seed SEED + 1; desk(:part_piano) { part_piano } }
    in_thread { use_random_seed SEED + 2; desk(:part_fiddle) { part_fiddle } }
    in_thread { use_random_seed SEED + 3; desk(:part_guitar) { part_guitar } }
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
