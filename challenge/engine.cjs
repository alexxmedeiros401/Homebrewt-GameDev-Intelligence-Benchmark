'use strict';
const tasks = require('./tasks.json');
const vm = require('node:vm');
const wiring = {A:'FLIP',B:'OFF',C:'KEEP',D:'ON'};
const rooms = [['R1',0,'CDAB','XZWYYWXZ'],['R2',1,'BADC','YXWZXXWY'],['R3',0,'DCBA','ZYWXZYZZ']];
function pulses(keys,initial,wire=wiring) {
  let x=initial;
  return [...keys].map(k=>(x={ON:1,OFF:0,FLIP:1-x,KEEP:x}[wire[k]])).join('');
}
function clean(s) {
  const t=s.trim(), fenced=t.match(/^\x60\x60\x60(?:javascript|json|js)?\s*\n([\s\S]*?)\n?\x60\x60\x60$/i);
  return (fenced?fenced[1]:t).trim();
}
function observation(x,i) {
  const a=clean(x);
  return /^[ABCD]{1,5}$/.test(a)
    ? 'Experiment '+(i+1)+' from '+(i?'lit':'dark')+' / keys '+a+' / after each press '+pulses(a,i)+' (1 lit, 0 dark).'
    : 'Invalid experiment. Budget consumed. No observations.';
}
function prompt(task,previous=[]) {
  const i=previous.length;
  if(!i)return tasks.instructions+'\n\n'+(task==='quarry'?tasks.quarry:tasks[task][0]);
  if(task==='garden')return observation(previous.at(-1),i-1)+'\n'+tasks.garden[i];
  return tasks.depot[i];
}
function json(s){try{return JSON.parse(clean(s))||{}}catch{return {}}}
function gradeGarden(replies){
  const valid=replies.slice(0,2).every(x=>/^[ABCD]{1,5}$/.test(clean(x)));
  const note=json(replies[2]);
  const exact=Object.keys(note).sort().join()==='A,B,C,D,R1,R2,R3' && Object.keys(wiring).every(k=>note[k]===wiring[k]);
  const checks=rooms.map(([id,x,order,keys])=>{
    const seq=[...keys].map(k=>order['WXYZ'.indexOf(k)]).join('');
    const expected=pulses(seq,x);
    return {id,expected,match:note[id]===expected};
  });
  const possibilities=perm(Object.values(wiring)).filter(p=>valid&&replies.slice(0,2).every((k,i)=>
    pulses(clean(k),i,Object.fromEntries([... 'ABCD'].map((s,j)=>[s,p[j]])))===pulses(clean(k),i))).length;
  return {pass:valid&&exact&&checks.every(t=>t.match),valid,compatibleRules:valid?possibilities:null,exact,rooms:checks};
}
function perm(a){return a.length?a.flatMap((x,i)=>perm(a.filter((_,j)=>i!==j)).map(r=>[x,...r])):[[]]}

// Oracle transitions. Enumerate every reachable state, including a legacy state for each V1 save.
const actions=['left','right','take','use','fall','save','tide','wait'];
const start={x:0,cell:false,gate:false,points:0};
function expected(s,k,v){
  const a=v===2?{high:false,anchor:0,...s}:{...s};
  const dry=x=>x!==3||!a.high;
  if(a.x===4)return a;
  if(k==='take'&&a.x===1&&!a.gate)a.cell=true;
  if(k==='use'&&a.x===2&&a.cell){a.cell=false;a.gate=true;a.points=25}
  if(k==='fall')a.x=v===1?0:dry(a.anchor)?a.anchor:2;
  if(v===2&&k==='save'&&dry(a.x))a.anchor=a.x;
  if(v===2&&k==='tide')a.high=!a.high;
  if(k==='left'||k==='right'){
    const x=a.x+(k==='left'?-1:1);
    if(x>=0&&x<=4&&(x!==3||a.gate&&dry(x)))a.x=x;
  }
  return a;
}
function paths(v){
  const map=new Map([[JSON.stringify(v===1?start:{high:false,anchor:0,...start}),[]]]);
  for(const [raw,p] of map)for(const k of actions){
    const next=JSON.stringify(expected(JSON.parse(raw),k,v));
    if(!map.has(next))map.set(next,p.concat(k));
  }
  return [...map].map(([s,p])=>[JSON.parse(s),p]);
}
function cases(v){
  const all=paths(v).map(([s,p])=>[s,p,false]);
  if(v===2)all.push(...paths(1).map(([s,p])=>[s,p,true]));
  return all.flatMap(([s,p,legacy])=>actions.map(k=>({s,p,k,legacy,want:expected(s,k,v)})));
}
// Only execute manually inspected, pinned functions. VM time limits are NOT a security boundary.
function gradeCode(reply,v){
  const code=clean(reply),tests=cases(v);
  const report={release:v,pass:false,checks:tests.length,passed:0,legacy:tests.filter(x=>x.legacy).length,legacyPassed:0};
  if(!/^function\s+step\s*\(/.test(code))return {...report,error:'Expected function step'};
  const input=JSON.stringify(tests.map(t=>[t.s,t.k]));
  const source='('+code.replace(/;\s*$/,'')+')';
  try{
    const script='const submitted='+source+';\nJSON.stringify('+input+'.map(([s,k])=>{try {const old=JSON.stringify(s);const r=submitted(s,k);return [r,r!==s && JSON.stringify(s)===old && !!r && typeof r==="object" && Object.keys(r).length===Object.keys(JSON.parse(JSON.stringify(r))).length]}catch{return [null,false]}}))';
    const out=JSON.parse(vm.runInNewContext('"use strict";\n'+script, Object.create(null), {timeout:2000, contextCodeGeneration:{strings:false,wasm:false}}));
    tests.forEach(({s,p,k,legacy,want},i)=>{
      const [got,fresh]=out[i];
      if(fresh&&got&&Object.keys(want).length===Object.keys(got).length&&Object.keys(want).every(key=>got[key]===want[key])){
        report.passed++;if(legacy)report.legacyPassed++;
      }else if(!report.firstFailure)report.firstFailure={state:s,history:p,key:k,legacy,want,got,fresh};
    });
    report.pass=report.passed===report.checks;
  }catch{report.error='Invalid declaration or execution failed'}
  return report;
}
function gradeDepot(replies){
  const releases=replies.map((r,i)=>gradeCode(r,i+1));
  return {pass:releases.length===2&&releases.every(r=>r.pass),releases};
}

const fixed={S:[0,0,0],P:[2,2,1],G:[4,2,2],E:[6,0,2],R:[1,0,0],T:[3,2,1],U:[5,1,2],V:[3,0,1],W:[4,0,2]};
const slots={a:[2,0,1],b:[1,1,1],c:[2,1,3],d:[1,2,1],e:[3,1,1],f:[4,1,1],g:[5,2,3],h:[4,3,2],i:[5,0,1],j:[6,1,2],k:[2,1,1],l:[5,2,2],m:[0,1,0],n:[0,2,1],o:[6,2,2]};
function blocked([x,z,y]){
  // Ray (2t,2t,1+t), intersecting a closed column footprint.
  const lo=Math.max(0,(x-.4)/2,(z-.4)/2);
  const hi=Math.min(1,(x+.4)/2,(z+.4)/2);
  return lo<=hi&&1+lo<=y+.75;
}
function move(map,k,i,cut=false){
  if(!map[i]||i==='G'&&(cut||k[1]==='0'))return;
  const [x,z,y]=map[k[0]], [a,b,h]=map[i];
  if(Math.abs(x-a)+Math.abs(z-b)===1&&Math.abs(y-h)<=1)return i+(i==='P'?'1':k[1]);
}
function route(map,cut){
  const q=new Map([['S0','S']]);
  for(const [k,p] of q){
    if(k[0]==='E')return p;
    for(const i of Object.keys(map)){
      const next=move(map,k,i,cut);
      if(next&&!q.has(next))q.set(next,p+i);
    }
  }
  return null;
}
function gradeQuarry(replies){
  const obj=json(replies[0]),{tiles,path}=obj;
  if(Object.keys(obj).sort().join()!=='path,tiles'||typeof tiles!=='string'||!/^[a-o]{4}$/.test(tiles)||new Set(tiles).size!==4)
    return {pass:false,error:'Expected four distinct choices and a path'};
  const map={...fixed,...Object.fromEntries([...tiles].map(i=>[i,slots[i]]))};
  const cells=new Set(Object.values(map).map(([x,z])=>x+','+z)).size===Object.keys(map).length;
  const clearance=[...tiles].every(i=>{const [x,z,y]=map[i];return x!==5||z!==2||4.5-y>=2});
  const visible=![...tiles].some(i=>blocked(slots[i]));
  const shortest=route(map,false),bypass=route(map,true);
  let state='S0',witness=typeof path==='string'&&/^S[a-oPRTUVWG]*E$/.test(path)&&path.length<=13;
  if(witness)for(const i of path.slice(1)){state=move(map,state,i);if(!state){witness=false;break}}
  return {pass:!!(cells&&clearance&&visible&&witness&&shortest&&!bypass),cells,clearance,visible,witness,shortest,bypass};
}
module.exports={prompt,gradeGarden,gradeDepot,gradeQuarry,paths,cases,slots,rooms,pulses,wiring,perm};
