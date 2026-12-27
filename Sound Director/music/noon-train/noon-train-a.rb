# The Noon Train (level 3), candidate A: "Full steam" (Hank, SD, 2026-12-26; mine).
# name: noon-train-a
# bpm: 100
# bars: 24
# beats: 4
# stems: full
#
# E Dorian (E F# G A B C# D), 100, 24 bars = 57.6 s. What makes it A: a fiddle sawing a chase tune in running
# sixteenths over a snare that plays the train (every sixteenth, the accent on the "and"), a banjo chopping the
# off-beats, a bass on 1 and 3. Headlong: the train will not stop and neither does the tune.
# The train's own sound keeps this time (out\wave-3-train): a rail joint on every beat, clack-clack a sixteenth apart.
#   bars  1- 8  A    the hook, said twice with a new ending: B E G E | f# g a g f# e  (up the chord in eighths, then
#                    a turn in sixteenths). Its cell: four eighths, four sixteenths, two eighths.
#   bars  9-16  B    a broad tune in dotted notes over the Dorian's bright fourth chord (C# - B A E), then a run on D
#                    that climbs back to the hook
#   bars 17-24  A'   the hook back, the tambourine on every eighth, boots on all four beats
# Energy: 100; the fiddle 8 to 12 notes a bar; the snare 16 strokes a bar in every bar; boots from bar 1.
# One mix. The snare, boots and tambourine are part_perc alone, so they can be lifted out as a second file.

eval File.read('C:\dev\Shooter\Sound Director\music\_lib.rb')

STEM = :full
PASSES = 1
SEED = 3100
MASTER = 0.6
# each part's gain from a bar on, set by measurement (tools/balance.js, music/_roles.json)
DESK = { part_lead: [[1, 2.677], [9, 3.156], [17, 2.455]],
         part_banjo: [[1, 4.908], [9, 5.507], [17, 4.908]],
         part_bass: [[1, 1.331]],
         part_perc: [[1, 4.737]] }

use_bpm 100
set_sched_ahead_time! 1
BARS = 24
TOTAL = BARS * 4

CHORDS = %w[Em D Em Em  Em D Em Em   A A Em Em  A A D D   Em D Em Em  Em D Em Em]
CH = CHORDS.map { |s| sym_chord(s) }

define :section do |b|
  if b <= 8 then :a
  elsif b <= 16 then :b
  else :a2
  end
end

# ---- the written lines (eight bars to a string) ---------------------------------------------------------
HOOK = "B4:e E5:e G5:e E5:e F#5:s G5:s A5:s G5:s F#5:e E5:e | D5:e F#5:e A5:e F#5:e G5:s F#5:s E5:s D5:s E5:q | " +
       "B4:e E5:e G5:e E5:e F#5:s G5:s A5:s B5:s A5:e G5:e | F#5:s E5:s D5:s F#5:s E5:q r:e B4:e E5:q | " +
       "B4:e E5:e G5:e E5:e F#5:s G5:s A5:s G5:s F#5:e E5:e | D5:e F#5:e A5:e F#5:e G5:s F#5:s E5:s D5:s E5:q | " +
       "B5:e A5:e G5:e F#5:e G5:s A5:s B5:s D6:s B5:e A5:e | G5:s F#5:s E5:s D5:s E5:h. | "
BROAD = "C#6:q. B5:e A5:q E5:q | A5:q. B5:e C#6:h | B5:q. A5:e G5:q E5:q | G5:q F#5:e E5:e B4:h | " +
        "C#6:q. B5:e A5:q C#6:q | E6:q. D6:e C#6:q A5:q | F#5:e A5:e D6:e A5:e F#5:e A5:e D6:q | C#6:e A5:e F#5:e A5:e D5:e F#5:e A5:e D6:e | "

define :written do |str, bars, inst, amp, aj = 0.08, tj = 0.012|
  beats = parse_notes(str).map { |e| e[1] }.sum
  puts "LINE LENGTH #{beats} beats, wanted #{bars * 4}: #{str[0, 40]}" if (beats - bars * 4).abs > 0.001
  play_line str, inst, amp, aj, tj
end

# ---- the parts ------------------------------------------------------------------------------------------
define :part_lead do
  a = stem_on?(:tune) ? MASTER : 0
  written HOOK, 8, FIDDLE, a * 1.6, 0.06, 0.006
  written BROAD, 8, FIDDLE, a * 1.5, 0.05, 0.01
  written HOOK, 8, FIDDLE, a * 1.7, 0.06, 0.006
end

# the banjo chops the off-beats: two strings on every "and", the high string after it in B and A'
define :part_banjo do
  a = stem_on?(:band) ? MASTER * 0.75 : 0
  (1..BARS).each do |b|
    ns = CH[b - 1][:notes]
    4.times do
      sleep 0.5
      m, dt = hum(0.08, 0.005)
      time_warp(dt) { BANJO.call(ns[1] + 12, 0.25, a * m * 0.7); BANJO.call(ns[2], 0.25, a * m * 0.7) }
      sleep 0.25
      m, dt = hum(0.08, 0.005)
      time_warp(dt) { BANJO.call(ns[0] + 12, 0.25, a * m * 0.5) } unless section(b) == :a
      sleep 0.25
    end
  end
end

# the bass: the root on 1, the fifth on 3, a step up into the next bar on the last eighth
define :part_bass do
  a = stem_on?(:band) ? MASTER * 0.8 : 0
  (1..BARS).each do |b|
    r = CH[b - 1][:bass] - 12
    r += 12 if r < 28
    puts "bar #{b} #{CHORDS[b - 1]} (#{section(b)})"
    [[2, r, 1.0], [1.5, r + 7, 0.85], [0.5, r + 5, 0.7]].each do |d, n, v|
      m, dt = hum(0.05, 0.004)
      time_warp(dt) { BASS.call(n, d, a * m * v) }
      sleep d
    end
  end
end

# the snare plays the train: every sixteenth, the accent on the "and" of each beat. Boots on 1 and 3 (on all four
# in A'); the tambourine on every eighth in A'.
define :part_perc do
  a = stem_on?(:drums) ? MASTER : 0
  (1..BARS).each do |b|
    16.times do |i|
      m, dt = hum(0.1, 0.003)
      time_warp(dt) do
        snare(a * m * [0.4, 0.28, 0.85, 0.32][i % 4])
        stomp(a * m * 0.8, i == 0 ? 1 : 2) if i == 0 || i == 8 || (section(b) == :a2 && i % 4 == 0)
        tamb(a * m * 0.45) if section(b) == :a2 && i.even?
      end
      sleep 0.25
    end
  end
end

# ---- the piece ------------------------------------------------------------------------------------------
marker

in_thread(name: :room) do
  with_fx :reverb, mix: 0.3, room: 0.65, damp: 0.5 do
    in_thread { use_random_seed SEED + 1; desk(:part_lead) { part_lead } }
    in_thread { use_random_seed SEED + 2; desk(:part_banjo) { part_banjo } }
    sleep PASSES * TOTAL + 8
  end
end

in_thread(name: :close) do
  with_fx :reverb, mix: 0.14, room: 0.4, damp: 0.6 do
    in_thread { use_random_seed SEED + 5; desk(:part_perc) { part_perc } }
    sleep PASSES * TOTAL + 8
  end
end

in_thread(name: :dry) do
  in_thread { use_random_seed SEED + 6; desk(:part_bass) { part_bass } }
end
