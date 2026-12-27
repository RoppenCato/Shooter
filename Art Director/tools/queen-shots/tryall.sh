# bash work/hotel/try.sh "<js>" cols width names..   the hotel's level in my own copy (port 5201). SIZE, MEN=1 (men stay)
cd "/c/dev/Shooter/Art Director"; SH=${SHEET:-sheet}.jpg; rm -f work/game/$SH
A="for (const e of d.game().enemies) if (!e.peaceful) { e.x = e.px = 30; e.z = e.pz = 95; e.y=e.py=27; }"; [ -n "$MEN" ] && A=""
run() { timeout ${T:-160} node tools/game-shot.js "await window.houses?.ready; await window.horses?.ready; const d=window.dev; d.god=true; window.bad=[]; $A $JS; return (typeof out==='undefined'?'ok':String(out))+' '+window.bad.join(' | ')" --level canyon-queen --size ${SIZE:-1280x720} --port 5201 --wait ${W:-150}; }
JS="$1"; O=$(run 2>&1); case "$O" in *'run it once more'*) O=$(run 2>&1);; esac; echo "$O" | cut -c1-60000; c=$2; w=$3; shift 3; cd work/game; for n in "$@"; do L="$L $n.png"; done; [ -n "$L" ] && python ../../tools/tile.py $SH $c $w $L
