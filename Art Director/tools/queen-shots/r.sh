# bash work/hotel/r.sh "x,z,yaw,pitch,y;..." names..   the rooms in the running copy (plan metres; y = the floor he stands on: -3.2, 0.6, 5, 8.6)
cd "/c/dev/Shooter/Art Director"; V=$1; shift; N="$*"
bash work/hotel/try.sh "const R=[], V='$V'.split(';').map(v=>v.split(',').map(Number)), N='$N'.split(' '); ${X:-} ; for (let i=0;i<V.length;i++) { await g.shot(N[i],[V[i][0],V[i][1]-43,V[i][2],V[i][3],V[i][4]+20]); const q=d.view.stats(); R.push(N[i]+' '+Math.round(q.triangles/1000)+'k/'+q.calls); } var out=R.join('  ');" ${COLS:-3} ${WIDE:-760} $N
