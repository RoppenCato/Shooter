cd "/c/dev/Shooter/Art Director"; mkdir -p work/town/cmp
for P in 5204 5203; do for i in 1 2 3; do node tools/game-shot.js "await window.houses?.ready; await window.horses?.ready; const d=window.dev; d.god=true; d.paused=false; d.frames(40); d.paused=true; const G=d.game(), B=G.level.bounds; for(const e of G.enemies){ e.y-=80; e.py-=80; } const cv=d.view.renderer.domElement, c=document.createElement('canvas'); c.width=96; c.height=54; const q=c.getContext('2d',{willReadFrequently:true}); const hit=(x,z)=>G.level.world.boxes.some(b=>x>b.x0-0.4&&x<b.x1+0.4&&z>b.z0-0.4&&z<b.z1+0.4&&b.y1>G.player.y+0.5&&b.y0<G.player.y+1.6);
const Y=G.player.y, out=[]; for(let x=B[0]+5;x<B[2];x+=${STEP:-18}) for(let z=B[1]+5;z<B[3];z+=${STEP:-18}) { if(hit(x,z)) continue; for (const y of [Y,Y+${UP:-9}]) for (let k=0;k<6;k++) { d.place(x,z,k*60,y>Y?-12:0,y); d.frames(2,0); q.drawImage(cv,0,0,96,54); const D=q.getImageData(0,0,96,54).data; let t=''; for(let j=0;j<D.length;j+=4) t+=String.fromCharCode(35+Math.round((D[j]+D[j+1]*2+D[j+2])/4/3)); out.push([x,z,k*60,y>Y?1:0].join()+' '+t); } } return out.join('\n');" --level $1 --port $P --size 960x540 --wait 170 > work/town/cmp/$1-$P.txt; [ $(wc -l < work/town/cmp/$1-$P.txt) -gt 5 ] && break; done; done
python - $1 <<'P'
import sys
A,B=[open(f'work/town/cmp/{sys.argv[1]}-{p}.txt',encoding='utf8').read().split('\n') for p in ('5204','5203')]
R=[]
for a,b in zip(A,B):
    if ' ' not in a: continue
    n,x=a.split(' ',1); m,y=b.split(' ',1); assert n==m; d=[abs(ord(i)-ord(j))*3 for i,j in zip(x,y)]; R.append((sum(v>24 for v in d),sum(d)/max(1,len(d)),n))
R.sort(reverse=True); print(sys.argv[1],len(R),'views; mean difference',round(sum(r[1] for r in R)/len(R),2),'of 255; blocks of 5184 that differ by a tenth: middle',R[len(R)//2][0],'worst',R[:6])
P
