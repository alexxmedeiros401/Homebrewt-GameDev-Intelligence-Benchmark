/* npm-free audit. Replays recorded model calls and cross-checks the scoring code. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const hash = s=>require('node:crypto').createHash('sha256').update(s).digest('hex');
const L = require('./lab.js');
const files={'runs.json':'762d170b14788bad1b750111f9de779bd6ab6b0c15010160672a3ffb6951eb5b',
             'phi.json':'8e166d55ee21af1f566082552000d017d9e8e2b1082c3fa05215438af4b62c64',
             'qwen.json':'27ee21ced9d84bef393a4e2448c6f1d8fb22f7bfdc3adc526477d00ca8454c57'};
const rows=[];
for(const file of process.argv[2]?[process.argv[2]]:Object.keys(files)){
const raw = fs.readFileSync(process.argv[2]||path.join(__dirname,file),'utf8');
if(!process.argv[2]) assert.equal(hash(raw.replaceAll('\r\n','\n')),files[file]);
const data = JSON.parse(raw);
assert.equal(data.protocol,'clinic-1');
assert.deepEqual(data.runs.map(r=>r.seed),[17,43,91]);
for (const r of data.runs) {
  assert.equal(r.calls.length,8);
  const prompts = r.calls.map(c=>c.request.messages[0].content);
  const responses = r.calls.map(({request:q,response:a})=>{
    assert.equal(q.model,data.model); assert.equal(a.model,data.model);
    assert.equal(q.options.seed,r.seed); assert.equal(q.options.temperature,0.4);
    assert.equal(q.messages.length,1);
    assert.equal(a.done_reason,'stop');
    const obj=JSON.parse(a.message.content);
    assert.deepEqual(Object.keys(obj).sort(),Object.keys(q.format.properties).sort());
    for(const [k,v] of Object.entries(obj)) assert(q.format.properties[k].enum.includes(v));
    return obj;
  });
  let a=0,b=0;
  let obs=['Start: A=0 B=0 bridge=DOWN'];
  for(let i=0;i<4;i++) {
    assert(prompts[i].includes(obs.join('\n')));
    const s=responses[i].switch;
    if(s==='A') a^=1; else {assert.equal(s,'B');b^=1;}
    obs.push('Toggle '+s+': A='+a+' B='+b+' bridge='+(a!==b?'UP':'DOWN'));
  }
  assert.deepEqual(obs,r.observations);
  assert(prompts[4].includes(obs.join('\n')));
  assert.equal(responses[4].table,r.note);
  assert.equal(hash(r.note),r.commitment);
  const modes=Object.keys(r.builds);
  assert.deepEqual([...modes].sort(),[...L.modes].sort());
  modes.forEach((mode,i)=>{
    assert.deepEqual(responses[i+5],r.builds[mode]);
    assert(prompts[i+5].includes(mode==='fixed'?'already installed':('outputs '+(mode==='given'?'0110':r.note)+' in order')));
  });
  for(const mode of L.modes) rows.push({file,...L.result(r,mode)});
}
if(!process.argv[2]){
  const f=path.join(__dirname,'index.html');
  if(fs.existsSync(f)){
    const html=fs.readFileSync(f,'utf8').replaceAll('\r\n','\n');
    assert(html.includes(fs.readFileSync(path.join(__dirname,'lab.js'),'utf8').replaceAll('\r\n','\n').trim()));
    assert(html.includes(JSON.stringify(data)));
  }
}
}
const failures={clean:[],alternate:[],bypass:['required'],wrong:['rule'],narrow:['shaft','deliver'],
                 wide:['shaft'],staff:['staff'],dead:['rule','deliver'],partial:['rule']};
for(const [k,c] of Object.entries(L.controls)) {
  const g=L.grade(c);
  assert.deepEqual(Object.keys(g.checks).filter(j=>!g.checks[j]),failures[k],k);
  for(let i=0;i<10;i++) assert.deepEqual(L.grade(c),g);
}
assert.deepEqual(L.search(L.controls.clean,false).win,['load','toggle','board','ride','exit']);
assert.deepEqual(L.search(L.controls.wrong,false).win,['load','board','ride','exit']);
assert.deepEqual(L.search(L.controls.bypass,true).win,['load','ramp']);
assert.equal(L.search(L.controls.clean,true).win,null);
assert.deepEqual([L.search(L.controls.clean,false),L.search(L.controls.clean,true),
                  L.search(L.controls.wrong,false),L.search(L.controls.bypass,true)].map(x=>x.states.length),[7,5,9,7]);
assert.throws(()=>L.read({power:'A != B',shaft:'240',ramp:'120',score:'1'},'given'));
assert.throws(()=>L.read({shaft:'240',ramp:'120',power:'TRUE'},'fixed'));
const truth={A:'0011',B:'0101','NOT A':'1100','NOT B':'1010','A OR B':'0111','A AND B':'0001',
              'A != B':'0110','A == B':'1001',FALSE:'0000',TRUE:'1111'};
let n=0, pass=0;
for(const power of Object.keys(L.gates))for(const shaft of L.dims.shaft)for(const ramp of L.dims.ramp){
  const c=L.read({power,shaft,ramp},'given'), g=L.grade(c);
  assert.equal(g.table,truth[power]);
  // A second, closed-form solution independent of the traversal.
  const free=ramp==='240', clear=shaft!=='205';
  const expected=free?2:!clear?null:truth[power][3]==='1'?4:truth[power][1]==='1'?5:null;
  assert.equal(g.on.win?.length??null,expected);
  assert.equal(g.off.win?.length??null,free?2:null);
  assert.equal(g.pass,power==='A != B' && ['220','240'].includes(shaft) && ramp==='120');
  for(const [cut,x] of [[false,g.on],[true,g.off]]) if(x.win){
    const end=x.win.reduce((s,act)=>L.moves(c,s,cut)[act],'S');
    assert.equal(end[0],'C');
  }
  n++;pass+=Number(g.pass);
}
assert.equal(n,160);assert.equal(pass,2);
if(!process.argv[2]){
  const file=fs.readFileSync(path.join(__dirname,'probe.json'),'utf8');
  assert.equal(hash(file.replaceAll('\r\n','\n')),'d68a8ee8026d1710696eb05623d1a0201c294184454f16d7b688d06aef393101');
  const probes=JSON.parse(file);
  const keys=new Set();
  for(const p of probes){
    const d=Object.keys(files).map(f=>require('./'+f)).find(x=>x.model===p.model);
    const r=d.runs.find(y=>y.seed===p.seed);
    assert.equal(d.digest,p.digest);
    assert.equal(r.note,p.original);
    assert.equal(p.call.request.model,p.model);
    assert.equal(p.call.request.options.seed,p.seed);
    assert(p.call.request.messages[0].content.includes(r.observations.join('\n')));
    const ans=JSON.parse(p.call.response.message.content);
    assert.equal(['00','01','10','11'].map(v=>({UP:1,DOWN:0})[ans['state'+v]]).join(''),p.alternative);
    keys.add(p.model+'-'+p.seed);
  }
  assert.equal(keys.size,9);assert.equal(probes.length,9);
  assert.equal(probes.filter(p=>p.alternative===L.spec).length,3);
  assert.equal(probes.filter(p=>p.original===L.spec).length,0);
  console.log('Verified 9 follow-up responses, kept separate from original scores.');
}
console.log('Verified',rows.length/3*8,'local responses,',rows.length,'build submissions, 2 valid controls and 7 fault controls.');
console.log('Delivery possible:',rows.filter(r=>r.checks.deliver).length,'All build checks:',rows.filter(r=>r.pass).length,'Overall:',rows.filter(r=>r.success).length);
console.log('All '+n+' possible levels agree with the closed-form oracle. '+pass+' satisfy the full design brief.');
console.table(rows.map(r=>({log:r.file,seed:r.seed,setup:r.mode,note:r.note||'-',gate:r.level.power,
  shaft:r.level.shaft,ramp:r.level.ramp,build:r.pass,overall:r.success,
  reason:[...(r.note&&r.note!==L.spec?['prediction']:[]),...Object.keys(r.checks).filter(k=>!r.checks[k])].join(' ')||'-'})));
