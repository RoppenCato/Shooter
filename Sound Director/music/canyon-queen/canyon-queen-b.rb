# The Canyon Queen (level 4, the grand hotel on the mesa), candidate B: "Colonel Rook" (Hank, SD, 2026-12-27; mine).
# name: canyon-queen-b
# bpm: 84
# bars: 20
# beats: 4
# stems: full
#
# C minor (C D Eb F G Ab Bb, the B natural only in the G chord that turns it home), a slow march at 84, 20 bars =
# 57.1 s. What makes it B: it is the man who holds the house, not the house. A low clarinet says a soldier's tune
# gone sour over an army snare that never stops and one big drum on 1 and 3; when the tune comes back a trumpet has
# it, an octave up. Slow, heavy, sure of itself: an officer who lost a war and kept the manner.
#   bars  1- 8  A    the hook on the clarinet, said twice with a new ending: C . C Eb G | Ab - G . F
#                    (its cell: long, short, then two even steps, a drum's rhythm; its leap: up the minor chord)
#   bars  9-12  B    the second idea: it climbs by step to Bb and falls back to the G chord
#   bars 13-20  A'   the hook back on the trumpet; the clarinet walks under it in long notes; a drum roll into the end
# Energy: 84; the snare 8 strokes a bar and a roll every fourth bar; the big drum on 1 and 3; the guitar on 2 and 4;
# the lead 2 to 5 notes a bar. All from bar 1.
# One mix. The snare and the big drum are part_perc alone, so they can be lifted out as a second file.

eval File.read('C:\dev\Shooter\Sound Director\music\_lib.rb')

STEM = :full
PASSES = 1
SEED = 4200
MASTER = 0.6
# each part's gain from a bar on, set by measurement (tools/balance.js, music/_roles.json)
DESK = { part_clarinet: [[1, 1.131], [9, 1.045], [13, 0.694]],
         part_trumpet: [[1, 1.921]],
         part_guitar: [[1, 2.231]],
         part_bass: [[1, 1.347]],
         part_pad: [[1, 0.709], [9, 0.796], [13, 0.709]],
         part_perc: [[1, 1.97]] }

use_bpm 84
set_sched_ahead_time! 1
BARS = 20
BEATS = 4
TOTAL = BARS * BEATS

HOOK_CH = %w[Cm Fm Cm G  Cm Ab G7 Cm]
CHORDS = HOOK_CH + %w[Ab Eb Fm G7] + HOOK_CH
CH = CHORDS.map { |s| sym_chord(s) }

define :section do |b|
  b <= 8 ? :a : (b <= 12 ? :b : :back)
end

# ---- the written lines ------------------------------------------------------------------------------------
HOOK = "C4:q. C4:e Eb4:q G4:q | Ab4:h G4:q. F4:e | Eb4:q. Eb4:e F4:q G4:q | D4:h. r:q | " +
       "C4:q. C4:e Eb4:q G4:q | C5:h Bb4:q. Ab4:e | G4:q. F4:e Eb4:q D4:q | C4:h. r:q | "
SECOND = "Eb4:e F4:e G4:q Ab4:q. G4:e | Bb4:h G4:h | Ab4:e G4:e F4:q Ab4:q. F4:e | G4:h. B4:q | "
HOOK_UP = "C5:q. C5:e Eb5:q G5:q | Ab5:h G5:q. F5:e | Eb5:q. Eb5:e F5:q G5:q | D5:h. r:q | " +
          "C5:q. C5:e Eb5:q G5:q | C6:h Bb5:q. Ab5:e | G5:q. F5:e Eb5:q D5:q | C5:h. r:q | "
WALK = "G3:h C4:h | Ab3:h C4:h | G3:h Eb4:h | D4:h B3:h | G3:h C4:h | Ab3:h Eb4:h | D4:h B3:h | C4:w | "
R12 = "r:w | " * 12

define :written do |str, bars, inst, amp, aj = 0.08, tj = 0.012|
  beats = parse_notes(str).map { |e| e[1] }.sum
  puts "LINE LENGTH #{beats} beats, wanted #{bars * BEATS}: #{str[0, 40]}" if (beats - bars * BEATS).abs > 0.001
  play_line str, inst, amp, aj, tj
end

# ---- the parts ------------------------------------------------------------------------------------------
# the clarinet, low: the hook twice, the second idea, then long notes walking under the trumpet
define :part_clarinet do
  a = stem_on?(:tune) ? MASTER : 0
  written HOOK, 8, CLARINET, a * 1.7, 0.06, 0.012
  written SECOND, 4, CLARINET, a * 1.7, 0.06, 0.012
  written WALK, 8, CLARINET, a * 1.0, 0.05, 0.012
end

# the trumpet: only when the hook comes back, an octave over where the clarinet had it
define :part_trumpet do
  a = stem_on?(:tune) ? MASTER : 0
  written R12, 12, TRUMPET, 0
  written HOOK_UP, 8, TRUMPET, a * 1.3, 0.06, 0.012
end

# the guitar: the chord struck down on 2 and on 4
define :part_guitar do
  a = stem_on?(:band) ? MASTER * 0.85 : 0
  (1..BARS).each do |b|
    sh = gtr_shape(CH[b - 1])
    4.times do |i|
      m, dt = hum(0.08, 0.008)
      time_warp(dt) { strum(sh, 0.9, a * m * (i == 1 ? 0.8 : 0.7)) } if i.odd?
      sleep 1
    end
  end
end

# the bass: the root on 1, the fifth below on 3; in every fourth bar a step up into the next on the last eighth
define :part_bass do
  a = stem_on?(:band) ? MASTER * 0.9 : 0
  (1..BARS).each do |b|
    r = CH[b - 1][:bass] - 12
    r += 12 if r < 29
    puts "bar #{b} #{CHORDS[b - 1]} (#{section(b)})"
    [[2, r, 1.0], [1.5, r - 5, 0.85], [0.5, b % 4 == 0 ? r - 1 : r - 5, b % 4 == 0 ? 0.75 : 0]].each do |d, n, v|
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

# the march: the army snare in sixteenths (1, the "a" of 1, 2, the "and" of 2, 3, the "a" of 3, 4, the "and" of 4),
# the beats loud and the rest half as loud; in every fourth bar the last beat is a roll that grows; one big drum on
# 1 and on 3
define :part_perc do
  a = stem_on?(:drums) ? MASTER : 0
  loud = { 0 => 1.0, 4 => 0.9, 8 => 1.0, 12 => 0.9 }
  soft = { 3 => 0.5, 6 => 0.45, 11 => 0.5, 14 => 0.45 }
  (1..BARS).each do |b|
    16.times do |i|
      m, dt = hum(0.08, 0.003)
      roll = b % 4 == 0 && i >= 12
      time_warp(dt) do
        bigdrum(a * m * (i == 0 ? 0.9 : 0.7)) if i == 0 || i == 8
        if roll
          snare(a * m * (0.45 + 0.15 * (i - 12)))
          time_warp(0.125) { snare(a * m * (0.5 + 0.15 * (i - 12))) }
        else
          snare(a * m * loud[i]) if loud[i]
          snare(a * m * soft[i]) if soft[i]
        end
      end
      sleep 0.25
    end
  end
end

# ---- the piece ------------------------------------------------------------------------------------------
marker

in_thread(name: :room) do
  with_fx :reverb, mix: 0.3, room: 0.7, damp: 0.5 do             # a great hall
    in_thread { use_random_seed SEED + 1; desk(:part_clarinet) { part_clarinet } }
    in_thread { use_random_seed SEED + 2; desk(:part_trumpet) { part_trumpet } }
    in_thread { use_random_seed SEED + 3; desk(:part_guitar) { part_guitar } }
    in_thread { use_random_seed SEED + 4; desk(:part_pad) { part_pad } }
    sleep PASSES * TOTAL + 8
  end
end

in_thread(name: :close) do
  with_fx :reverb, mix: 0.2, room: 0.55, damp: 0.6 do
    in_thread { use_random_seed SEED + 5; desk(:part_perc) { part_perc } }
    sleep PASSES * TOTAL + 8
  end
end

in_thread(name: :dry) do
  in_thread { use_random_seed SEED + 6; desk(:part_bass) { part_bass } }
end
