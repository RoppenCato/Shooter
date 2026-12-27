# The Noon Train (level 3), candidate C: "Hollis's train" (Hank, SD, 2026-12-26; mine).
# name: noon-train-c
# bpm: 100
# bars: 24
# beats: 4
# stems: full
#
# G minor the blues way (G Bb C Db D F, the Db its sore note), 100 in half time, 24 bars = 57.6 s: two rounds of a
# twelve-bar blues. What makes it C: no tune on top at first, a riff below. A guitar's low riff that starts, stops
# and bites (two bars, the hook), one big drum on 1 and boots and hands together on 3, a saloon piano stabbing the
# off-beats; in the second round the piano takes a tune over the same riff. It swaggers: the train is his.
# The train's own sound keeps this time (out\wave-3-train): a rail joint on every beat, clack-clack a sixteenth
# apart, so the wheels play the fast notes this piece leaves out.
#   bars  1-12  round 1   the riff on the guitar: G . Bb G . C Db-D | G . Bb G F G .   (on C minor for bars 5 and 6;
#                         the turn in bars 9 to 12: D7, C minor, the riff, D7). The piano stabs chords off the beat.
#   bars 13-24  round 2   the same riff; the piano's right hand plays the tune (it waits a beat, then D F G - f |
#                         d db c bb G), the banjo takes the off-beats, the tambourine on every eighth
# Energy: 100 in half time; the riff 6 to 8 notes a bar, the tambourine or the piano on every eighth; the big drum
# from bar 1. Never empty: what the half time leaves open, the riff and the off-beats fill.
# One mix. The drum, boots, hands and tambourine are part_perc alone, so they can be lifted out as a second file.

eval File.read('C:\dev\Shooter\Sound Director\music\_lib.rb')

STEM = :full
PASSES = 1
SEED = 3300
MASTER = 0.6
# each part's gain from a bar on, set by measurement (tools/balance.js, music/_roles.json)
DESK = { part_riff: [[1, 4.17], [13, 2.314]],
         part_tune: [[1, 0.191]],
         part_stabs: [[1, 1.563], [13, 1.393]],
         part_bass: [[1, 1.523]],
         part_perc: [[1, 1.831]] }

use_bpm 100
set_sched_ahead_time! 1
BARS = 24
TOTAL = BARS * 4

ROUND = %w[Gm Gm Gm Gm  Cm Cm Gm Gm  D7 Cm Gm D7]
CHORDS = ROUND + ROUND
CH = CHORDS.map { |s| sym_chord(s) }

define :section do |b|
  b <= 12 ? :one : :two
end

# ---- the written lines (twelve bars to a string) --------------------------------------------------------
R12 = "r:w | " * 12
RG = "G3:e r:e Bb3:e G3:e r:e C4:e Db4:s D4:s r:e | G3:e r:e Bb3:e G3:e F3:e G3:e r:q | "
RC = "C4:e r:e Eb4:e C4:e r:e F4:e Gb4:s G4:s r:e | C4:e r:e Eb4:e C4:e Bb3:e C4:e r:q | "
TURN = "D4:e r:e F#4:e D4:e r:e A4:e C5:e A4:e | C4:e r:e Eb4:e C4:e r:e G4:e Eb4:e C4:e | " +
       "G3:e r:e Bb3:e G3:e r:e C4:e Db4:s D4:s r:e | D4:q F#4:q A4:e C5:e D5:q | "
RIFF = RG + RG + RC + RG + TURN
TUNE = "r:q D5:e F5:e G5:q. F5:e | D5:e Db5:e C5:e Bb4:e G4:h | r:q D5:e F5:e G5:q. Bb5:e | A5:e G5:e F5:e D5:e G5:h | " +
       "r:q Eb5:e G5:e C6:q. Bb5:e | G5:e Gb5:e F5:e Eb5:e C5:h | r:q D5:e F5:e G5:q. F5:e | D5:e Db5:e C5:e Bb4:e G4:q r:q | " +
       "F#5:q A5:q C6:q. A5:e | Eb5:q G5:q C6:q. G5:e | Bb5:e G5:e F5:e D5:e F5:e D5:e Bb4:e G4:e | D5:q F#5:q A5:h | "

define :written do |str, bars, inst, amp, aj = 0.08, tj = 0.012|
  beats = parse_notes(str).map { |e| e[1] }.sum
  puts "LINE LENGTH #{beats} beats, wanted #{bars * 4}: #{str[0, 40]}" if (beats - bars * 4).abs > 0.001
  play_line str, inst, amp, aj, tj
end

# ---- the parts ------------------------------------------------------------------------------------------
# the hook: the guitar's low riff, both rounds
define :part_riff do
  a = stem_on?(:tune) ? MASTER : 0
  written RIFF, 12, GUITAR, a * 1.7, 0.07, 0.008
  written RIFF, 12, GUITAR, a * 1.7, 0.07, 0.008
end

# the piano's right hand: the tune, in the second round only
define :part_tune do
  a = stem_on?(:tune) ? MASTER : 0
  written R12, 12, PIANO, 0
  written TUNE, 12, PIANO, a * 1.5, 0.07, 0.01
end

# the off-beats: the piano's chords in round 1 (on the "and" of 2 and of 4, and a low one on the "and" of 1); the
# banjo takes them in round 2, when the piano has the tune
define :part_stabs do
  a = stem_on?(:band) ? MASTER * 0.75 : 0
  (1..BARS).each do |b|
    ns = CH[b - 1][:notes]
    8.times do |i|
      m, dt = hum(0.08, 0.006)
      time_warp(dt) do
        if section(b) == :one
          ns[0..2].each { |n| PIANO.call(n + 12, 0.5, a * m * 0.6) } if i == 3 || i == 7
          PIANO.call(ns[0], 0.5, a * m * 0.5) if i == 1 || i == 5
        elsif i.odd?
          BANJO.call(ns[1] + 12, 0.25, a * m * 0.65)
          BANJO.call(ns[2], 0.25, a * m * 0.65)
        end
      end
      sleep 0.5
    end
  end
end

# the bass: the root held for two beats, and again; down a step into the next bar on the last eighth
define :part_bass do
  a = stem_on?(:band) ? MASTER * 0.85 : 0
  (1..BARS).each do |b|
    r = CH[b - 1][:bass] - 12
    r += 12 if r < 28
    puts "bar #{b} #{CHORDS[b - 1]} (#{section(b)})"
    [[2, r, 1.0], [1.5, r, 0.85], [0.5, r - 2, 0.7]].each do |d, n, v|
      m, dt = hum(0.05, 0.004)
      time_warp(dt) { BASS.call(n, d, a * m * v) }
      sleep d
    end
  end
end

# half time: one big drum on 1, boots and hands together on 3, a boot on the "and" of 4; the tambourine on 2 and 4
# in round 1, on every eighth in round 2
define :part_perc do
  a = stem_on?(:drums) ? MASTER : 0
  (1..BARS).each do |b|
    8.times do |i|
      m, dt = hum(0.08, 0.004)
      time_warp(dt) do
        bigdrum(a * m) if i == 0
        if i == 4
          stomp(a * m * 0.9, 1)
          clap(a * m * 0.85)
        end
        stomp(a * m * 0.5, 2) if i == 7
        tamb(a * m * 0.5) if section(b) == :two || i == 2 || i == 6
      end
      sleep 0.5
    end
  end
end

# ---- the piece ------------------------------------------------------------------------------------------
marker

in_thread(name: :room) do
  with_fx :reverb, mix: 0.28, room: 0.6, damp: 0.5 do
    in_thread { use_random_seed SEED + 1; desk(:part_riff) { part_riff } }
    in_thread { use_random_seed SEED + 2; desk(:part_tune) { part_tune } }
    in_thread { use_random_seed SEED + 3; desk(:part_stabs) { part_stabs } }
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
