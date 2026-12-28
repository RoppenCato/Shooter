// Builds every look of Low Water in Node: triangles, broken numbers, lamps.   Virgil, AD, 2026-12-28.
import * as K from '../../stage/lib/souls/kit.js'; import { look } from '../../stage/lib/lowwater/looks.js';
for (const k of ['scaffold','mills','ships']) for (const w of [false,true]){const m=new K.Mesh(),c={m,lamps:[],halos:[],shelters:[],names:[],signs:[],smoke:[]};look(k,w).build(c);let bad=0;for(const v of m.pos)if(!isFinite(v))bad++;console.log(k,w?'flood':'dry',m.idx.length/3,'bad',bad,'lamps',c.lamps.length,'smoke',c.smoke.length)}
