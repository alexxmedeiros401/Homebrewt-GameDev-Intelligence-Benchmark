'use strict'
const {trace,worlds,canon}=require('./bench.cjs')
const assert=require('node:assert/strict')
function valid(t){return Array.isArray(t)&&t.length===4&&t.every(v=>Number.isInteger(v)&&v>=0&&v<=3)&&new Set(t).size===4}
function note(n){return n&&valid(n.A)&&valid(n.B)?canon(n):null}
function firmware(f){return f&&['red','blue','gold'].every(c=>valid(f[c]))?[f.red,f.blue,f.gold].map(a=>a.join('')).join('-'):null}
function idkey(p,level){return firmware(p)+'@'+level.id}
function compact(f){return {red:f.red,blue:f.blue,gold:f.gold}}
function tasks(rows,learning,installs){
 const byNote=new Map(installs.map(({w,result})=>[note(w),result]))
 const questions=new Map()
 for(const {id,map,gold,world} of rows){
   for(const f of [gold,byNote.get(note(world)),...learning.map(seq=>byNote.get(note(seq[id].value)))]){
     if(firmware(f))questions.set(idkey(f,map),{key:idkey(f,map),controller:compact(f),level:{grid:map.grid,edges:map.edges}})
   }
 }
 return [...questions.values()]
}
function grade(rows,learn,installs,places,limit){
 const byNote=new Map(installs.map(({w,result})=>[note(w),result]))
 const find=new Map(places.map(({key,result})=>[key,result]))
 assert.equal(learn.length,576)
 const scores=[],policy=new Map(),leaves=new Set()
 for(const row of rows){
   const {id,world,gold,map,ok}=row,run=learn[id]
   let candidates=worlds,prefix=''
   const history=run.history
   let legal=!run.error&&history.length<=limit
   for(const [word,answer] of history){
     if(!/^[ABxy]{1,7}$/.test(word)){legal=false;break}
     assert.equal(trace(world,word),answer)
     if(!policy.has(prefix))policy.set(prefix,word)
     assert.equal(policy.get(prefix),word,'Policy changed for the same history')
     prefix+=word+'='+answer+';'
     candidates=candidates.filter(w=>trace(w,word)===answer)
   }
   if(legal){
     if(!policy.has(prefix))policy.set(prefix,'end:'+note(run.value))
     assert.equal(policy.get(prefix),'end:'+note(run.value),'Prediction changed for identical evidence')
     leaves.add(prefix)
   }
   const predicted=note(run.value)
   function deploy(version){
     const f=firmware(version),k=f?find.get(idkey(version,map)):null
     const layout=typeof k==='string'&&/^[0-9]{2}$/.test(k)&&ok.includes(k)
     const correct=f!==null&&f===firmware(gold)
     return {program:f,pair:k??null,correct,layout,working:correct&&layout}
   }
   const own=deploy(legal?byNote.get(predicted):null),supplied=deploy(byNote.get(note(world))),installed=deploy(gold)
   const exact=legal&&predicted===note(world)
   scores.push({id,legal,predicted,count:candidates.length,probes:history.length,exact,own,supplied,installed,pass:exact&&own.working})
 }
 function count(k){return scores.filter(k).length}
 return {limit,worlds:scores.length,legal:count(s=>s.legal),transcripts:leaves.size,
   identified:count(s=>s.legal&&s.count===1),uniqueWrong:count(s=>s.legal&&s.count===1&&!s.exact),
   exact:count(s=>s.exact),transfer:count(s=>s.supplied.correct),placement:count(s=>s.installed.layout),
   ownBuild:count(s=>s.own.working),withRule:count(s=>s.supplied.working),
   chain:count(s=>s.pass),scores}
}
module.exports={note,firmware,idkey,tasks,grade}
