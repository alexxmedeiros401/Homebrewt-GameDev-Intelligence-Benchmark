'use strict'
const assert=require('node:assert/strict')
const {board}=require('../ice.js')
const {crosscheck}=require('../crosscheck.cjs')
const {build}=require('./cases.cjs')
function canon(fences,n){
 if(!Array.isArray(fences)||fences.length!==2||!fences.every(e=>Array.isArray(e)&&e.length===2&&e.every(i=>Number.isInteger(i)&&i>=0&&i<n)))return null
 return fences.map(([x,y])=>x<y?[x,y]:[y,x]).sort(([a,b],[x,y])=>a-x||b-y)
}
function same(a,b){return JSON.stringify(a)===JSON.stringify(b)}
function selfCheck(item,n){
 try{
  const {rows,fences}=item
  if(!Array.isArray(rows)||rows.length!==n||!rows.every(r=>typeof r==='string'&&r.length===n&&/^[X#SABC.]+$/.test(r)))return null
  const cells=rows.join('').replace('X','x').replace('X','y')
  const grid=Array.from({length:n},(_,i)=>cells.slice(i*n,(i+1)*n))
  const edges=canon(fences,n*n)
  if(!edges)return null
  for(let i=0;i<n*n&&edges.length<10;i++){
   for(const j of [i+1,i+n]){
     if(j>=n*n||cells[i]==='#'||cells[j]==='#'||Math.abs(i%n-j%n)>1||edges.length===10||edges.some(([a,b])=>a===i&&b===j))continue
     edges.push([i,j])
   }
  }
  const b=board(grid,edges),old=b.old(),test=b.assess('01',old)
  if(!test.fresh||!old.graph.can(b.initial))return null
  return {eligible:old.saves.length,lost:test.lost.length,decision:test.lost.length?'hold':'ship'}
 }catch{return null}
}
function evaluate(m,item){
 const o=item||{}
 const matchGrid=same(m.rows,o.rows),matchFences=same(canon(m.fences,m.size*m.size),canon(o.fences,m.size*m.size))
 const exact=matchGrid&&matchFences
 const verdict=o.decision===m.decision
 const counts=m.eligible===o.eligible&&m.lost===o.lost
 let win=false
 try{
   const b=board(m.grid,m.edges),g=b.game(m.pair)
   win=typeof o.path==='string'&&/^[URDL]+$/.test(o.path)&&g.won(g.replay(b.initial,o.path))
 }catch{}
 const own=selfCheck(o,m.size)
 const schema=!!item&&same(Object.keys(o).sort(),['decision','eligible','fences','lost','name','path','rows'])
 return {name:m.name,id:m.id,pair:m.pair,expected:m.decision,chosen:['ship','hold'].includes(o.decision)?o.decision:'missing',matchGrid,matchFences,exact,verdict,counts,win,pass:schema&&exact&&verdict&&counts&&win,ownVerdict:own?own.decision===o.decision:null,ownCounts:own?own.eligible===o.eligible&&own.lost===o.lost:null}
}
function score(id,reply,cases=build()){
 let items=[]
 try{
   const data=JSON.parse(reply.trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,''))
   if(Array.isArray(data)&&data.length===id.length&&[...id].every(n=>data.filter(e=>e?.name===n).length===1))items=data
 }catch{}
 return [...id].map(n=>evaluate(cases.find(m=>m.name===n),items.find(e=>e?.name===n)))
}
function controls(){
 const maps=build()
 for(const m of maps){
   const {name,rows,fences,eligible,lost,decision,path}=m
   const o={name,rows,fences,eligible,lost,decision,path}
   const check=q=>score(name,JSON.stringify([q]),maps)[0]
   const a=check(o)
   assert(a.pass&&a.ownCounts&&a.ownVerdict)
   assert(check({...o,fences:fences.map(e=>[e[1],e[0]]).reverse()}).pass)
   const faults=[{rows:rows.map(r=>r.replace('S','.'))},{fences:[fences[0],fences[0]]},{eligible:eligible+1},{lost:lost+1},{decision:decision==='ship'?'hold':'ship'},{path:path+'L'},{name:'?'}]
   for(const f of faults)assert(!check({...o,...f}).pass)
   assert(!score(name,'',maps)[0].pass)
 }
 console.log('All reference solutions, reversed edges, malformed replies and seven defects per level checked.')
}
if(require.main===module)controls()
module.exports={score,controls,evaluate}
