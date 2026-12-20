'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8').replaceAll('\r\n','\n');
for(const l of read('frozen.sha256').trim().split('\n')){
 const [digest,f]=l.split('  ');assert.equal(require('node:crypto').createHash('sha256').update(read(f)).digest('hex'),digest);
}
const E=require('./check.cjs');
const rows=E.cases.map((c,i)=>{
 const answer=JSON.parse(read((i+1)+'.json')).answer;
 const patch=JSON.parse(answer.trim().replace(/^\x60\x60\x60(?:json)?\s*/i,'').replace(/\s*\x60\x60\x60$/,''));
 const {x,y}=patch;
 function simulate(start,edit){
   const path=patch[start],states=[c[start]];
   for(const k of path){
     if(E.done(c,states.at(-1)))break;
     const v=E.step(c,edit?x:-1,edit?y:-1,states.at(-1),k);
     if(!v)break;states.push(v);
   }
   const delivery=E.done(c,states.at(-1));
   const route=E.solve(c,edit?x:-1,edit?y:-1,c[start]);
   return {path,states,delivery,shortest:route?.length??null};
 }
 return {grid:c.grid,x,y,answer,check:E.check(c,answer),fresh:[simulate('fresh',false),simulate('fresh',true)],saved:[simulate('saved',false),simulate('saved',true)]};
});
assert.equal(rows.filter(r=>r.check.solves).length,3);assert.equal(rows.filter(r=>r.check.pass).length,2);
assert(rows.every(r=>r.saved[1].delivery&&r.fresh[1].delivery));
const html=read('view.html.in').trimEnd().replace('/*records*/',()=> 'const rows='+JSON.stringify(rows).replaceAll('<','\\u003c')+';')+'\n';
if(process.argv.includes('--write'))fs.writeFileSync(path.join(__dirname,'index.html'),html);
else assert.equal(read('index.html'),html);
console.log('Verified three legal map repairs, six deliveries, one action after completion.');
