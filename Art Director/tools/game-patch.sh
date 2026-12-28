# What my copy of the game changes in Wade, GD's files, as one patch (lines marked "only in this copy" left out), and a try of it on a clean copy.
#   bash tools/game-patch.sh out/<name>/game.patch src/view/view.js test/things.test.js ..     Virgil, AD, 2026-12-26
#   LIVE=work/circus/live: another copy than work/houses/game; U=2: less round each change, when he has changed lines near it
cd "/c/dev/Shooter/Art Director"; OUT="$PWD/$1"; shift; W=$(mktemp -d); mkdir -p "$W/a" "$W/b" "$W/try"
for f in "$@"; do mkdir -p "$W/a/$(dirname $f)" "$W/b/$(dirname $f)" "$W/try/$(dirname $f)"; tr -d '\r' < "${BASE:-../Game Developer}/$f" | grep -v "only in this copy" > "$W/a/$f"; tr -d '\r' < "${LIVE:-work/houses/game}/$f" | grep -v "only in this copy" > "$W/b/$f"; cp "$W/a/$f" "$W/try/$f"; done
cd "$W"; git diff --no-index --no-color -U${U:-3} a b | sed -e 's#a/a/#a/#g' -e 's#b/b/#b/#g' > "$OUT"; cd try && git init -q . && git -c core.autocrlf=false apply --check "$OUT" && git -c core.autocrlf=false apply "$OUT" && diff -r --exclude=.git . ../b && echo "applies to a clean copy: $(grep -c '^diff' "$OUT") files, $(grep -c '^+[^+]' "$OUT") lines in, $(grep -c '^-[^-]' "$OUT") out"
