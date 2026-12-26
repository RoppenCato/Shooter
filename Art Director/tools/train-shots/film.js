const men=(list)=>{ for (const [id,x,y,z] of list){ const e=d.game().enemies.find(e=>e.id===id); if(!e) continue; e.x=e.px=x; e.y=e.py=y; e.z=e.pz=z; } };
const s=WHO; await use(s); d.god=true; const M=[['woodpile',0.95,3.1,-25.2],['lookout',-0.6,3.65,-17.6]]; men(M); await g.shot('warm',[0.45,-11.6,3,-4,3.66]);
for (let k=0;k<120;k++){ const t=k/30; const z=(t*13)-26; N.go(z, k*0.32); N.plants.update(1/30,t+3,d.view.camera.position.clone().set(0.45,5.3,-11.6-z)); men(M); await g.snap('film/'+s+String(k).padStart(4,'0'),2,'jpg'); } out=s+' '+Math.round(performance.now()-t0)+'ms';
