# bash work/hotel/v.sh cols width "name,x,z,yaw,pitch,y" ...   pictures in the hotel at its own metres
cd "/c/dev/Shooter/Art Director"; c=$1; w=$2; shift 2; L=""; N=""; for s in "$@"; do IFS=, read n x z a p y <<< "$s"; L="$L['$n',$x,$z,$a,$p,$y],"; N="$N $n"; done
bash work/hotel/try.sh "d.paused=false; d.frames(30); d.paused=true; ${PRE:-} for (const [n,x,z,yaw,p,y] of [$L]) { d.place(x,z-43,yaw,p,y+20); d.frames(2,0); await g.shot(n,[x,z-43,yaw,p,y+20]).catch(()=>{}); }" $c $w $N
