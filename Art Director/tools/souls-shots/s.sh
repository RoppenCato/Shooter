# bash tools/souls-shots/s.sh "gothic mission timber" hill|hall "x,y,z,yaw,pitch,fov;.." OUT      a look of All Souls in my copy of the game (port 5207), pictures into work/game/<look>-<part>-<n>.png
# The copy needs two small changes in its view.js: window.houses, and window.eye (the free eye: work/cloud/pg2/eye.txt).   Virgil, AD, 2026-12-28.
cd "/c/dev/Shooter/Art Director"; KS=$1; PART=$2; V=$3; OUT=${4:-souls}; mkdir -p work/souls
one() { K=$1; JS="const d=window.dev; d.god=true; await window.houses?.ready; const S=await import(g.HOME+'stage/lib/${LIB:-souls}/show.js?'+Date.now()); const c=await S.open('$K','$PART'); let out=''; const V='$V'.split(';'); for (let i=0;i<V.length;i++) { window.eye=V[i].split(',').map(Number); await g.shot('$K-$PART-'+i,[0,30,0,0]); out+=JSON.stringify(d.view.stats?.())+' '; } return '$K '+c+' '+out"
for t in 1 2 3; do O=$(timeout ${T:-150} node tools/game-shot.js "$JS" --level bitter-wells --size ${SIZE:-1280x720} --port 5207 --wait 140 ${Q:+--q $Q} 2>&1 | cut -c1-1800); case "$O" in *'run it once more'*|*destroyed*) continue;; esac; break; done; echo "$O"; }
for K in $KS; do one $K & done; wait
L=""; n=$(echo "$V" | tr ';' '\n' | wc -l); for K in $KS; do for i in $(seq 0 $((n-1))); do [ -f work/game/$K-$PART-$i.png ] && L="$L work/game/$K-$PART-$i.png"; done; done; python tools/tile.py work/souls/$OUT.jpg ${COLS:-1} ${WIDE:-1280} $L
