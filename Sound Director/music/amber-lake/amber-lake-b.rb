# Amber Lake (level 5, the village by the lake), candidate B: "The brewer's polka" (Hank, SD, 2026-12-27; mine).
# name: amber-lake-b
# bpm: 104
# bars: 26
# beats: 4
# stems: full
#
# F major (F G A Bb C D E), a polka at 104, 26 bars = 60 s. What makes it B: it is the village band on the island's
# bandstand, the brewery's own people (Brandt is a German name, and a brewer's dance is a polka). A clarinet has the
# tune, a trumpet the middle part, a banjo the off-beats over a bass that goes root, fifth, root, fifth. Jolly but
# not loud: a band playing to itself on a quiet morning.
#   bars  1- 8  A     the hook on the clarinet, said twice with a new ending: A C F - f e d | c d c A -
#                     (its cell: short, short, long; up the chord and down by step)
#   bars  9-16  trio  the second idea, as a polka's trio in B flat: the trumpet in long notes (D - F . D | Bb),
#                     the clarinet answering in its gaps; the last bar turns back to F
#   bars 17-24  A'    the hook back on the clarinet, the trumpet holding under it; the tambourine in
#   bars 25-26  tag   two bars to close the round: C7, F
# Energy: 104; the bass on every beat and the banjo on every off-beat from bar 1; the lead 4 to 7 notes a bar.
# One mix. The drum, the snare and the tambourine are part_perc alone, so they can be lifted out.

eval File.read('C:\dev\Shooter\Sound Director\music\_lib.rb')

STEM = :full
PASSES = 1
SEED = 5200
MASTER = 0.6
# each part's gain from a bar on, set by measurement (tools/balance.js, music/_roles.json)
DESK = { part_clarinet: [[1, 1.041], [9, 0.935], [17, 1.037], [25, 1.022]],
         part_trumpet: [[1, 2.088], [17, 1.451]],
         part_banjo: [[1, 4.659]],
         part_bass: [[1, 1.574]],
         part_pad: [[1, 0.601], [9, 0.675], [17, 0.601]],
         part_perc: [[1, 2.255]] }

use_bpm 104
set_sched_ahead_time! 1
BARS = 26
BEATS = 4
TOTAL = BARS * BEATS

HOOK_CH = %w[F F C7 F  F Bb C7 F]
CHORDS = HOOK_CH + %w[Bb Bb F7 Bb  Bb Eb F7 C7] + HOOK_CH + %w[C7 F]
CH = CHORDS.map { |s| sym_chord(s) }

define :section do |b|
  b <= 8 ? :a : (b <= 16 ? :trio : (b <= 24 ? :back : :tag))
end

# ---- the written lines ------------------------------------------------------------------------------------
R8 = "r:w | " * 8
R2 = "r:w | " * 2
HOOK = "A4:e C5:e F5:q F5:e E5:e D5:q | C5:e D5:e C5:q A4:h | G4:e Bb4:e E5:q E5:e D5:e C5:q | A4:e C5:e A4:q F4:h | " +
       "A4:e C5:e F5:q F5:e E5:e D5:q | D5:e F5:e Bb5:q A5:e G5:e F5:q | E5:e G5:e E5:q D5:e C5:e Bb4:q | A4:q C5:q F5:h | "
TRIO = "D5:h F5:q. D5:e | Bb4:h. r:q | C5:h Eb5:q. C5:e | D5:h. r:q | D5:h F5:q. D5:e | G5:h Eb5:q. G5:e | F5:q Eb5:q C5:q A4:q | G4:q Bb4:q C5:q E5:q | "
ANSWER = "r:w | r:h D5:e F5:e Bb5:q | r:w | r:h F5:e D5:e Bb4:q | r:w | r:w | r:w | r:w | "       # the clarinet in the trumpet's gaps
HOLD = "F4:w | F4:w | E4:w | F4:w | F4:w | F4:h. D4:q | E4:w | F4:w | "                          # the trumpet under the hook (bars 17-24)
TAG = "E5:e G5:e Bb5:q A5:e G5:e E5:q | F5:q C5:q F5:h | "

define :written do |str, bars, inst, amp, aj = 0.08, tj = 0.012|
  beats = parse_notes(str).map { |e| e[1] }.sum
  puts "LINE LENGTH #{beats} beats, wanted #{bars * BEATS}: #{str[0, 40]}" if (beats - bars * BEATS).abs > 0.001
  play_line str, inst, amp, aj, tj
end

# ---- the parts ------------------------------------------------------------------------------------------
# the clarinet: the hook (1-8), answers in the trio (9-16), the hook again (17-24), the tag (25-26)
define :part_clarinet do
  a = stem_on?(:tune) ? MASTER : 0
  written HOOK, 8, CLARINET, a * 1.7, 0.06, 0.01
  written ANSWER, 8, CLARINET, a * 1.4, 0.06, 0.01
  written HOOK, 8, CLARINET, a * 1.7, 0.06, 0.01
  written TAG, 2, CLARINET, a * 1.7, 0.06, 0.01
end

# the trumpet, soft: the trio's tune (9-16), then long notes under the hook (17-24)
define :part_trumpet do
  a = stem_on?(:tune) ? MASTER : 0
  written R8, 8, TRUMPET, 0
  written TRIO, 8, TRUMPET, a * 1.1, 0.06, 0.012
  written HOLD, 8, TRUMPET, a * 0.5, 0.05, 0.012
  written R2, 2, TRUMPET, 0
end

# the banjo: the chord's third and fifth on every off-beat (the "pah")
define :part_banjo do
  a = stem_on?(:band) ? MASTER * 0.8 : 0
  (1..BARS).each do |b|
    ns = CH[b - 1][:notes]
    8.times do |i|
      m, dt = hum(0.08, 0.006)
      if i.odd?
        time_warp(dt) do
          BANJO.call(ns[1], 0.25, a * m * 0.7)
          BANJO.call(ns[2], 0.25, a * m * 0.7)
        end
      end
      sleep 0.5
    end
  end
end

# the bass (the "oom"): root, fifth below, root, fifth below; a step into the next bar on the last eighth of
# every fourth bar
define :part_bass do
  a = stem_on?(:band) ? MASTER * 0.9 : 0
  (1..BARS).each do |b|
    r = CH[b - 1][:bass] - 12
    r += 12 if r < 33
    puts "bar #{b} #{CHORDS[b - 1]} (#{section(b)})"
    [[1, r, 1.0], [1, r - 5, 0.8], [1, r, 0.9], [0.5, r - 5, 0.8], [0.5, b % 4 == 0 ? r - 1 : r - 5, b % 4 == 0 ? 0.7 : 0]].each do |d, n, v|
      m, dt = hum(0.05, 0.004)
      time_warp(dt) { BASS.call(n, d, a * m * v) }
      sleep d
    end
  end
end

# the pump organ as the band's squeeze box: the chord, a bar long
define :part_pad do
  a = stem_on?(:band) ? MASTER * 0.8 : 0
  (1..BARS).each do |b|
    CH[b - 1][:notes][0..2].each { |n| ORGAN.call(n - 12, 4, a) }
    sleep 4
  end
end

# the big drum on 1 and 3, soft; the snare, softer, on every off-beat; the tambourine on the beats when the hook
# is back
define :part_perc do
  a = stem_on?(:drums) ? MASTER : 0
  (1..BARS).each do |b|
    8.times do |i|
      m, dt = hum(0.08, 0.004)
      time_warp(dt) do
        bigdrum(a * m * (i == 0 ? 0.6 : 0.45)) if i == 0 || i == 4
        snare(a * m * 0.4) if i.odd?
        tamb(a * m * 0.4) if i.even? && (section(b) == :back || section(b) == :tag)
      end
      sleep 0.5
    end
  end
end

# ---- the piece ------------------------------------------------------------------------------------------
marker

in_thread(name: :room) do
  with_fx :reverb, mix: 0.26, room: 0.6, damp: 0.5 do            # a bandstand, heard across the water
    in_thread { use_random_seed SEED + 1; desk(:part_clarinet) { part_clarinet } }
    in_thread { use_random_seed SEED + 2; desk(:part_trumpet) { part_trumpet } }
    in_thread { use_random_seed SEED + 3; desk(:part_banjo) { part_banjo } }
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
