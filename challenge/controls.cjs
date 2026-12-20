'use strict';
const assert=require('node:assert/strict');
const e=require('./engine.cjs');
const note={A:'FLIP',B:'OFF',C:'KEEP',D:'ON',R1:'10010010',R2:'10001001',R3:'10110010'};
const plant=n=>e.gradeGarden(['ABCD','ABCD',JSON.stringify(n)]);
assert(plant(note).pass);
assert.equal(plant(note).compatibleRules,1);
assert(!plant({...note,R2:'00000000'}).pass);
assert(!plant({...note,B:'KEEP'}).pass);
for(const p of e.perm(['ON','OFF','KEEP','FLIP'])){
  const w=Object.fromEntries([...'ABCD'].map((k,i)=>[k,p[i]]));
  for(const start of [0,1]){
    let on=!!start,trace='';
    for(const k of 'ABCDDCBA'){
      if(w[k]==='FLIP')on=!on;
      if(w[k]==='OFF')on=false;
      if(w[k]==='ON')on=true;
      trace+=Number(on);
    }
    assert.equal(e.pulses('ABCDDCBA',start,w),trace);
  }
}
function v1(s,key){
  if(s.x===4)return {...s};
  const t={...s};
  if(key==='left'&&s.x>0)t.x--;
  if(key==='right'&&(s.gate||s.x<2))t.x++;
  if(key==='fall')t.x=0;
  if(key==='take'&&s.x===1&&!s.gate)t.cell=true;
  if(key==='use'&&s.cell&&s.x===2)return {...s,gate:true,cell:false,points:s.points+25};
  return t;
}
function v2(s,key){
  const t={...s,anchor:s.anchor??0,high:s.high??false};
  if(t.x===4)return t;
  switch(key){
    case 'left':t.x=Math.max(0,t.x-1);break;
    case 'right':if(t.x!==2||t.gate&&!t.high)t.x++;break;
    case 'take':if(t.x===1&&!t.gate)t.cell=true;break;
    case 'use':if(t.x===2&&t.cell){t.gate=true;t.cell=false;t.points+=25}break;
    case 'fall':t.x=t.high&&t.anchor===3?2:t.anchor; break;
    case 'save':if(t.x!==3||!t.high)t.anchor=t.x;break;
    case 'tide':t.high=!t.high;break;
  }
  return t;
}
const pair=[v1,v2].map(f=>String(f).replace(/function v\d/,'function step'));
assert(e.gradeDepot(pair).pass);
assert(!e.gradeDepot([pair[0].replace('25','26'),pair[1]]).pass);
assert(!e.gradeDepot([pair[0],pair[1].replace('t.anchor===3','false')]).pass);
assert(!e.gradeDepot([pair[0],pair[1].replace('s.anchor??0','s.anchor')]).pass);
assert.equal(e.cases(1).length,88);assert.equal(e.cases(2).length,696);
const quarry=(tiles,path)=>e.gradeQuarry([JSON.stringify({tiles,path})]);
assert(quarry('ajkl','SRakPTGlUjE').pass);
assert(quarry('aejl','SRaVeTPTGlUjE').pass);
assert(!quarry('ajkl','SRE').pass);
assert(!quarry('agjk','SRakPTGgUjE').clearance);
assert(!quarry('bdjl','SRbdPTGlUjE').visible);
assert(quarry('aijl','SRaVWiE').bypass);
assert(!quarry('ajck','SE').cells);
const plans=[];
for(const a of Object.keys(e.slots))for(const b of Object.keys(e.slots))if(a<b)
for(const c of Object.keys(e.slots))if(b<c)for(const d of Object.keys(e.slots))if(c<d){
  const x=a+b+c+d,r=quarry(x,'');
  if(r.shortest&&quarry(x,r.shortest).pass)plans.push(x);
}
assert.deepEqual(plans,['aejl','ajkl']);
console.log('Controls passed. Two valid layouts among 1,365 four-tile choices.');
