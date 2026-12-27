# bash tools/cliff-shots/c.sh kind "x,z,yaw,pitch,y;.." names..   a town on the cliff in my copy of the game (port 5207). SIZE=1920x1080 before it for a full still.
# The copy needs three small changes in its own files: window.houses in view.js, a wider shadow round window.cliffMid, window.CLIFF in index.html.   Virgil, AD, 2026-12-27.
cd "/c/dev/Shooter/Art Director"; K=$1; V=$2; shift 2; N="$*"
JS="const d=window.dev; d.god=true; await window.houses?.ready; const S=await import(g.HOME+'stage/lib/cliff/show.js?'+Date.now()); const c=await S.open('$K'); let out=''; const V='$V'.split(';'), N='$N'.split(' '); for (let i=0;i<V.length;i++) { const v=V[i].split(',').map(Number); await g.shot(N[i],[v[0],v[1],v[2],v[3],v[4]??0]); out+=N[i]+' '+JSON.stringify(d.view.stats())+'\n'; } return out+c"
timeout ${T:-110} node tools/game-shot.js "$JS" --level "bitter-wells&cliff=1" --size ${SIZE:-1280x720} --port 5207 --wait 100 2>&1 | cut -c1-1500
