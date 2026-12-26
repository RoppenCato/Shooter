# bash work/hotel/q.sh kind part "x,z,yaw,pitch,y;..." names..   one look in the running copy
cd "/c/dev/Shooter/Art Director"; K=$1; P=$2; V=$3; shift 3; N="$*"
bash work/hotel/try.sh "const Q=await import('http://localhost:'+new URL(g.HOME).port+'/stage/lib/queen/show.js'); const q=await Q.open('$K',{base:g.HOME,part:'$P'}); ${X:-} ; const V='$V'.split(';').map(v=>v.split(',').map(Number)), N='$N'.split(' '); for (let i=0;i<V.length;i++) await g.shot(N[i],V[i]); var out=JSON.stringify(d.view.stats())+JSON.stringify(window.queen.count);" ${COLS:-2} ${WIDE:-900} $N
