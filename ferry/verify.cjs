'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8').replaceAll('\r\n','\n');
const hash=x=>require('node:crypto').createHash('sha256').update(x).digest('hex');
assert.equal(hash(read('frozen.sha256')),'8d5756e809690db631ff8bc71ebb7cadafd7cb1f014f15b36af3d8434b9c30bd');
for(const line of read('frozen.sha256').trim().split('\n')){
 const [digest,name]=line.split('  ');assert.equal(hash(read(name)),digest,name)
}
const E=require('./engine.cjs');
require('./controls.cjs');
let idx=0,last='',data=[],csv=['variant,condition,note,true_cycle,discovery,controller,correct_transitions,fidelity_to_note,original_layout,revised_normal,revised_storm,both_releases,unassisted_chain'];
for(const [n,test] of E.cases.entries()){
 const row={variant:n+1,ring:test.ring,keys:test.keys,order:test.order,runs:{}};
 for(const m of 'D'+test.order){
  const turns=[],answers=[];
  const note=m==='A'?row.discovery.note:test.ring;
  for(let i=0;i<(m==='D'?3:2);i++){
   const f='turns/'+String(++idx).padStart(2,'0')+'.json';
   const t=JSON.parse(read(f));
   assert.deepEqual([t.n,t.m,t.i,t.model],[n,m,i,'gpt-6.3-astra']);
   assert.equal(t.prompt,E.prompt(test,m,answers,note),f);
   assert(t.start>=last&&t.end>=t.start);last=t.end;
   turns.push(t);answers.push(t.answer);
  }
  if(m==='D'){
    row.discovery=E.discovery(test,answers);row.experiments=turns;continue;
  }
  const grade=E.grade(test,m,note,answers);
  const [v1,v2]=answers.map(E.parse);
  row.runs[m]={grade,turns,first:v1.tiles,update:v2.tiles,rows:m==='C'?E.compile(test.ring,test.keys):v1.rows};
  csv.push([n+1,m,m==='C'?'supplied':note,test.ring,row.discovery.pass,grade.controller,grade.right,grade.follows??'n/a',grade.first.pass,grade.normal.pass,grade.storm.pass,grade.pass,m==='A'?grade.pass&&row.discovery.pass:'n/a'].join(','));
 }
 row.complete=row.discovery.pass&&row.runs.A.grade.pass;
 data.push(row);
}
console.log(csv.join('\n'));
const files={'report.json':JSON.stringify(data,null,2),'results.csv':csv.join('\n')};
if(fs.existsSync(path.join(__dirname,'view.html.in'))){
 const inline=v=>JSON.stringify(v).replaceAll('<','\\u003c');
 files['index.html']=read('view.html.in').trimEnd().replace('/*data*/',()=> 'const runs='+inline(data)+';const E=(()=>{const module={};\n'+read('engine.cjs')+'\nreturn module.exports})();');
}
for(const [file,s] of Object.entries(files)){
 if(process.argv.includes('--write'))fs.writeFileSync(path.join(__dirname,file),s+'\n');
 else assert.equal(hash(read(file)),hash(s+'\n'),file);
}
