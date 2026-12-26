# bash work/hotel/all.sh part "views" suffixes..   the three looks at the same places, side by side
cd "/c/dev/Shooter/Art Director"; P=$1; V=$2; shift 2; L=""; for k in ${KINDS:-temples peaks domes}; do n=""; for s in "$@"; do n="$n q-$k-$s"; L="$L q-$k-$s.png"; done; bash work/hotel/q.sh $k $P "$V" $n; done; cd work/game; python ../../tools/tile.py sheet.jpg ${COLS:-2} ${WIDE:-900} $L
