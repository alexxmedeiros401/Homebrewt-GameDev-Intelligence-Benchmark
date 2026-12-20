'use strict';
const assert=require('node:assert/strict');
const E=require('./engine.cjs');
const all=Object.keys(E.pads);
function* pick(s,n,p=''){if(!n){yield p;return}for(let i=0;i<s.length;i++)yield*pick(s.slice(i+1),n-1,p+s[i])}
// Separate flood fill on xyz cells, without using edges or the reference graph.
function reach(plan,staff,boat,bad){
 const points=new Map();
 for(const k of Object.keys(E.fixed).concat([...plan])){
  const [x,z,y]=E.all[k];
  if(bad&&z===1||!staff&&x===3&&(z===1||z===4))continue;
  points.set(x+10*z,y);
 }
 const seen=new Set([20]);
 for(const i of seen){
  if(boat&&i===22)seen.add(24);
  for(const j of [i+10,i-10,i+1,i-1])if(points.has(j)&&Math.abs(points.get(j)-points.get(i))<=1)seen.add(j);
 }
 return seen.has(26);
}
let count=0,n=0,both=[];
for(const p of pick(all,6)){
 count++;
 for(const storm of [false,true]){
   const m=E.mapCheck(p,storm);
   for(const [k,staff,boat] of [['staff',true,false],['delivery',false,true],['bypass',false,false]])
     assert.equal(!!m[k],reach(p,staff,boat,storm),p+k);
 }
 if(E.mapCheck(p,false).pass){n++;if(E.mapCheck(p,true).pass)both.push(p)}
}
assert.equal(count,8008);assert.equal(n,25);assert.deepEqual(both,['abiklm','aiklmn']);
assert(E.mapCheck('abcdef',false).pass);
assert(!E.mapCheck('abcdef',true).pass);
assert(!E.mapCheck('bcdfkl',false).pass);
assert(E.mapCheck('abijkm',false).bypass);
assert(!E.mapCheck('abikll',false).pass);
const strings=(n)=>n?strings(n-1).flatMap(p=>[...'01234'].map(k=>p+k)):[''];
const samples=strings(4);
for(const test of E.cases){
 const rows=E.compile(test.ring,test.keys);
 const ok=JSON.stringify({tiles:'abiklm',rows});
 assert(E.grade(test,'A',test.ring,[ok,ok]).pass);
 assert(!E.grade(test,'A',test.ring,[ok.replace('*','0'),ok]).pass);
 assert(!E.grade(test,'C',null,[ok,'{}']).pass);
 for(const s of samples){
   let output='',state=0,lastLetter=null,independent='';
   for(const k of s){
     const v=rows[state][k];
     output+=v==='*'?1:0;state=v==='*'?0:Number(v)+1;
     const b=test.keys[k];
     const hit=lastLetter&&(test.ring+test.ring[0]).includes(lastLetter+b);
     independent+=hit?1:0;lastLetter=hit?null:b;
   }
   assert.equal(output,independent);
   assert.equal(E.trace(test.ring,[...s].map(k=>test.keys[k]).join('')),independent);
 }
}
console.log('8,008 layouts, 48,048 route checks, 25 calm solutions, 2 all-weather solutions, 1,875 controller traces verified.');
