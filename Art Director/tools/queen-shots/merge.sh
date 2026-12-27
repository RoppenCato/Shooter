# bash tools/queen-shots/merge.sh <the commit my game copy stands on> <the commit wanted, or HEAD, or WORK for his folder as it is>
# brings Wade, GD's changes into my copy of the game (work/hotel/game), my own lines kept; says where the two clash.
cd "/c/dev/Shooter"; A=$1; B=$2; S=${TMPDIR:-/c/Users/Robin/AppData/Local/Temp/claude/s/276879770850/scratchpad}/m; mkdir -p "$S"; C="Art Director/work/hotel/game"
if [ "$B" = WORK ]; then L=$(git diff --name-only $A -- "Game Developer"); else L=$(git diff --name-only $A $B -- "Game Developer"); fi
echo "$L" | grep -E "^Game Developer/(src|test|tools)/|^Game Developer/[^/]*$" | while read -r f; do p=${f#Game Developer/}; mkdir -p "$(dirname "$C/$p")"; git show "$A:$f" 2>/dev/null | tr -d '\r' > "$S/a"; if [ "$B" = WORK ]; then tr -d '\r' < "$f" > "$S/b"; else git show "$B:$f" 2>/dev/null | tr -d '\r' > "$S/b"; fi
  if [ ! -f "$C/$p" ]; then cp "$S/b" "$C/$p"; echo "new $p"; continue; fi; tr -d '\r' < "$C/$p" > "$S/c"; git merge-file -q "$S/c" "$S/a" "$S/b"; n=$?; cp "$S/c" "$C/$p"; echo "$p clashes $n"; done
