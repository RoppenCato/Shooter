# Bitter Wells, the first level: "The whistler", written out (Hank, SD, 2026-12-27; Robin picked it that day:
# "I like this one Bitter Wells and the title, A: The whistler."). The one-minute version he heard is bitter-wells-a.rb
# and stays as it is: it is the title's. Its 24 bars open this one, note for note.
# name: bitter-wells
# bpm: 100
# bars: 64
# beats: 4
# stems: full
#
# D Dorian (D E F G A B C), 100, 64 bars = 153.6 s. A whistled tune over a guitar's boom-chick, boots on 1 and 3, hands on
# 2 and 4. The hook comes four times, each in another colour, with something new between:
#   bars  1- 8  A     the hook, whistled
#   bars  9-16  B     a guitar picks a running tune in eighths; the fiddle holds long notes under it
#   bars 17-24  A2    the hook whistled, the fiddle under it, the tambourine in
#   bars 25-32  C     new: the fiddle climbs a broad tune, long and short, a sixth up at its top; the guitar rolls in eighths
#   bars 33-40  D     new: the whistle calls, the guitar answers, two bars each; the beat leans 3 + 3 + 2
#   bars 41-48  A3    the hook low on the fiddle, warm; the whistle hangs long notes over it
#   bars 49-56  B2    the guitar's running tune, the fiddle singing C's cell high over it
#   bars 57-64  A4    the hook by two whistles, a third and a sixth apart, the fiddle under them, one big drum now and then
# Energy: 100 all through; boots and hands in every bar; the guitar 5 to 8 strokes a bar; no bar is emptied.
# One mix. The boots, hands, tambourine and drum are part_perc alone, so they can be lifted out as a second file.

eval File.read('C:\dev\Shooter\Sound Director\music\_lib.rb')

STEM = :full
PASSES = 1
SEED = 2100
MASTER = 0.6
# each part's gain from a bar on, set by measurement (tools/balance.js, music/_roles.json)
DESK = { part_lead: [[1, 1.18], [9, 3.829], [17, 1.123], [33, 1.188], [35, 3.07], [37, 0.97], [39, 2.901], [41, 0.627], [49, 4.217], [57, 1.133]],
         part_second: [[1, 0.902]],
         part_fiddle: [[1, 4.03], [17, 2.855], [25, 6.1], [33, 2.565], [35, 2.67], [37, 2.508], [39, 2.987], [41, 6.299], [49, 4.801], [57, 2.851]],
         part_guitar: [[1, 3.285], [9, 2.61], [17, 3.285], [25, 3.686], [33, 3.285], [35, 3.686], [37, 3.285], [39, 3.686], [41, 2.928], [49, 2.61], [57, 3.285]],
         part_bass: [[1, 1.441], [9, 1.617], [17, 1.441], [35, 1.617], [37, 1.441], [39, 1.617], [41, 1.441], [49, 1.617], [57, 1.441]],
         part_pad: [[1, 1.077], [9, 1.522], [17, 1.077], [25, 1.209], [35, 1.356], [37, 1.209], [39, 1.356], [49, 1.522], [57, 1.077]],
         part_perc: [[1, 3.132], [35, 3.514], [37, 3.132], [39, 3.514], [41, 3.132], [57, 3.514]] }

# where each part stands, -1 left to 1 right (mine: Robin's four example songs are all wide, 2026-12-27)
PLACES = { part_guitar: -0.75, part_fiddle: 0.65, part_second: 0.6, part_pad: -0.4, part_perc: 0.15 }

use_bpm 100
set_sched_ahead_time! 1
BARS = 64
TOTAL = BARS * 4

TUNE = %w[Dm Dm G Dm  Dm F C Dm]                         # under the hook, always
RUN = %w[F C Dm Dm  F C Am Am]                           # under the guitar's running tune
CLIMB = %w[F G Am Am  F G Dm Dm]
CALLS = %w[Am Am Dm Dm  Am Am G G]
CHORDS = TUNE + RUN + TUNE + CLIMB + CALLS + TUNE + RUN + TUNE
CH = CHORDS.map { |s| sym_chord(s) }

define :section do |b|
  [:a, :b, :a2, :c, :d, :low, :b2, :a3][(b - 1) / 8]
end

# ---- the written lines (eight bars to a string) ---------------------------------------------------------
R8 = "r:w | " * 8
HOOK = "D5:q. A5:e A5:h | G5:q. F5:e E5:q D5:q | B5:q. A5:e G5:h | A5:q. F5:e D5:h | " +
       "D5:q. A5:e A5:h | C6:q. A5:e F5:q A5:q | G5:q. E5:e G5:q E5:q | D5:h. r:q | "
PICKED = "F4:e A4:e C5:e A4:e D5:q C5:q | G4:e C5:e E5:e C5:e D5:q C5:q | D4:e F4:e A4:e F4:e D5:q A4:q | F4:e E4:e D4:h r:q | " +
         "F4:e A4:e C5:e A4:e F5:q C5:q | G4:e C5:e E5:e C5:e G5:q E5:q | A4:e C5:e E5:e C5:e A5:q E5:q | E5:e D5:e C5:e B4:e A4:q r:q | "
HELD = "A3:w | G3:w | A3:w | A3:w | C4:w | C4:w | C4:w | E4:h. r:q | "          # the fiddle under B: chord notes
UNDER = "F4:w | D4:w | D4:w | F4:w | F4:w | A4:w | G4:w | F4:h. r:q | "        # the fiddle under A': thirds and sixths

CLIMBING = "F5:h. A5:q | B5:h. G5:q | E6:h. C6:q | A5:h. r:q | C6:h. A5:q | G5:h B5:h | A5:h. F5:q | D5:h. r:q | "
CALLING = "E5:q. A5:q. G5:q | E5:h. r:q | "                                       # the whistle, twice, the second time higher
CALLING2 = "E5:q. A5:q. B5:q | C6:q. B5:q. A5:q | "
ANSWER = "D5:e F5:e A5:q. F5:q. | F5:q. D5:q. A4:q | "                              # the guitar
ANSWER2 = "B4:e D5:e G5:q. D5:q. | B5:q. A5:q. G5:q | "
HANGING = "A5:w | A5:w | D6:w | A5:h. r:q | A5:w | C6:w | G5:w | F5:h. r:q | "      # the whistle over the low hook
CALM = "C4:w | E4:w | F4:w | D4:w | C4:w | E4:w | D4:w | B3:h. r:q | "              # the fiddle under the calls
OVER = "C6:h. A5:q | G5:w | D6:h. A5:q | F5:h. r:q | C6:h. A5:q | E6:h. C6:q | C6:h. B5:q | A5:h. r:q | "   # the fiddle over B2
SECOND = "A4:q. F5:e F5:h | E5:q. D5:e C5:q A4:q | G5:q. F5:e D5:h | F5:q. D5:e A4:h | " +
         "A4:q. F5:e F5:h | A5:q. F5:e C5:q F5:q | E5:q. C5:e E5:q C5:q | A4:h. r:q | "    # the second whistle, under the hook

define :written do |str, bars, inst, amp, aj = 0.08, tj = 0.012|
  beats = parse_notes(str).map { |e| e[1] }.sum
  puts "LINE LENGTH #{beats} beats, wanted #{bars * 4}: #{str[0, 40]}" if (beats - bars * 4).abs > 0.001
  play_line str, inst, amp, aj, tj
end

FIDDLE_LOW = lambda { |n, d, a| FIDDLE.call(n - 12, d, a) }        # the hook on its two low strings
WHISTLE_UP = lambda { |n, d, a| WHISTLE.call(n + 12, d, a) }      # a whistle sits an octave over the written line

# ---- the parts ------------------------------------------------------------------------------------------
define :part_lead do
  a = stem_on?(:tune) ? MASTER : 0
  written HOOK, 8, WHISTLE_UP, a * 1.0, 0.06, 0.015
  written PICKED, 8, GUITAR, a * 1.3, 0.08, 0.01
  written HOOK, 8, WHISTLE_UP, a * 1.05, 0.06, 0.015
  written R8, 8, WHISTLE_UP, 0
  written CALLING, 2, WHISTLE_UP, a * 1.0, 0.06, 0.015
  written ANSWER, 2, GUITAR, a * 2.4, 0.08, 0.01
  written CALLING2, 2, WHISTLE_UP, a * 1.0, 0.06, 0.015
  written ANSWER2, 2, GUITAR, a * 2.4, 0.08, 0.01
  written HANGING, 8, WHISTLE_UP, a * 0.6, 0.04, 0.01
  written PICKED, 8, GUITAR, a * 1.3, 0.08, 0.01
  written HOOK, 8, WHISTLE_UP, a * 1.05, 0.06, 0.015
end

define :part_second do
  a = stem_on?(:tune) ? MASTER : 0
  7.times { written R8, 8, WHISTLE_UP, 0 }
  written SECOND, 8, WHISTLE_UP, a * 0.8, 0.06, 0.02
end

define :part_fiddle do
  a = stem_on?(:tune) ? MASTER : 0
  written R8, 8, FIDDLE, 0
  written HELD, 8, FIDDLE, a * 0.5, 0.04, 0
  written UNDER, 8, FIDDLE, a * 0.55, 0.04, 0
  written CLIMBING, 8, FIDDLE, a * 0.8, 0.05, 0.01
  written CALM, 8, FIDDLE, a * 0.5, 0.04, 0
  written HOOK, 8, FIDDLE_LOW, a * 0.8, 0.06, 0.012
  written OVER, 8, FIDDLE, a * 0.6, 0.05, 0.01
  written UNDER, 8, FIDDLE, a * 0.55, 0.04, 0
end

# the guitar's boom-chick: bass string, strum down, strum up, the other bass string, down, up
BOOM = [[0, nil], [nil, :rest], [nil, :down], [nil, :up], [1, nil], [nil, :rest], [nil, :down], [nil, :up]]
ROLL = [[0, nil], [2, nil], [3, nil], [4, nil], [1, nil], [4, nil], [3, nil], [2, nil]]             # C: one string at a time
LEAN = [[0, nil], [nil, :up], [nil, :rest], [1, nil], [nil, :up], [nil, :rest], [nil, :down], [nil, :up]]   # D: 3 + 3 + 2
define :part_guitar do
  a = stem_on?(:band) ? MASTER * 0.8 : 0
  (1..BARS).each do |b|
    g = gtr_shape(CH[b - 1])
    k = [:b, :b2].include?(section(b)) ? 0.75 : 1.0      # under the picked tune it steps back
    { c: ROLL, d: LEAN }.fetch(section(b), BOOM).each do |str, st|
      m, dt = hum(0.08, 0.008)
      time_warp(dt) do
        GUITAR.call(g[str], 1, a * m * k) if str
        strum(g[2..4], 0.5, a * m * k * 0.7) if st == :down
        strum(g[2..4], 0.5, a * m * k * 0.5, true) if st == :up
      end
      sleep 0.5
    end
  end
end

define :part_bass do
  a = stem_on?(:band) ? MASTER * 0.8 : 0
  (1..BARS).each do |b|
    r = CH[b - 1][:bass] - 12
    r += 12 if r < 28                                    # not under E1
    nx = CH[b % BARS][:bass] - 12
    nx += 12 if nx < 28
    puts "bar #{b} #{CHORDS[b - 1]} (#{section(b)})"
    to = nx > r ? nx - 2 : (nx < r ? nx + 2 : r + 7)       # a step that leads into the next bar
    third = r + CH[b - 1][:notes][1] - CH[b - 1][:notes][0]
    steps = case section(b)
            when :c then [[1, r, 1.0], [1, third, 0.8], [1, r + 7, 0.85], [1, to, 0.8]]       # it walks
            when :d then [[1.5, r, 1.0], [1.5, r + 7, 0.85], [1, to, 0.8]]                    # it leans with the guitar
            else [[2, r, 1.0], [1, r + 7, 0.85], [1, to, 0.75]]
            end
    steps.each do |d, n, v|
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

# boots on 1 and 3, hands on 2 and 4. The tambourine: off the beat in B, C and B2, every eighth in A2 and A4.
# In D the second boot comes early (3 + 3 + 2); the hands stay where they are, so the pulse does. One big drum in A4.
define :part_perc do
  a = stem_on?(:drums) ? MASTER : 0
  (1..BARS).each do |b|
    sec = section(b)
    early = sec == :d ? 3 : 4
    8.times do |i|
      m, dt = hum(0.08, 0.004)
      time_warp(dt) do
        stomp(a * m * 0.8, i == 0 ? 1 : 2) if i == 0 || i == early
        clap(a * m * 0.7) if i == 2 || i == 6
        tamb(a * m * (i.odd? ? 0.6 : 0.4)) if ([:b, :c, :b2].include?(sec) && i.odd?) || [:a2, :a3].include?(sec)
        bigdrum(a * m * 0.35) if sec == :a3 && i == 0 && b.odd?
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
    in_thread { use_random_seed SEED + 2; desk(:part_fiddle) { part_fiddle } }
    in_thread { use_random_seed SEED + 7; desk(:part_second) { part_second } }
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
