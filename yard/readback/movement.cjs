'use strict'
// Exploratory after seeing the first misread maps. No change to the locked grade.
// Search the product of the true and reconstructed game for the shortest
// input string that would put a player or crate at different coordinates.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {solve}=require('./grade.cjs'),Y=require('../engine.js')
const same=(a,b)=>a.p===b.p&&a.c===b.c
function canon(m){
 const g=solve(m?.map,m?.p,m?.c)
 if(!g)return null
 const rows=g.game.tiles.match(/.{9}/g)
 return {rows,s:{...g.s,badge:g.s.badge??true}}
}
function witness(x,y){
 const a=canon(x),b=canon(y)
 if(!a||!b)return {status:'invalid'}
 const U=Y.game(a.rows),V=Y.game(b.rows),queue=[[a.s,b.s,'']],seen=new Set()
 const k=(u,v)=>Y.encode(u)*65536+Y.encode(v)
 seen.add(k(a.s,b.s))
 for(let i=0;i<queue.length;i++){
   const [u,v,actions]=queue[i]
   if(!same(u,v)){
     const left=[a.s],right=[b.s]
     for(const d of actions){
       left.push(U.step(left.at(-1),d))
       right.push(V.step(right.at(-1),d))
     }
     const traces=[left,right].map(part=>part.map(s=>({...s,badge:s.badge??true})))
     return {status:actions.length?'diverge':'different start',actions,positions:[u.p,v.p],crates:[u.c,v.c],rows:[a.rows,b.rows],traces}
   }
   if(i>400000)return {status:'unresolved'}
   for(const d of 'URDL'){
     const p=U.step(u,d),q=V.step(v,d),j=k(p,q)
     if(!seen.has(j)){seen.add(j);queue.push([p,q,actions+d])}
   }
 }
 return {status:'no movement difference',pairs:queue.length}
}
function run(partial=false){
 const {build}=require('./cases.cjs'),all=build(),notes=[]
 const {plan}=require('./brief.cjs')
 for(const {mode,id} of plan()){
   const loc=path.join(__dirname,'records',mode+'-'+id+'.json')
   if(partial&&!fs.existsSync(loc))break
   const a=JSON.parse(fs.readFileSync(loc,'utf8'))
   let data
   try{data=JSON.parse(a.reply.trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,''))}catch{}
   for(const name of [...id]){
     const x=all.find(c=>c.label===name).expected,y=data?.[name]
     if(x.p===y?.p&&x.c===y?.c&&JSON.stringify(x.map)===JSON.stringify(y?.map))continue
     notes.push({mode,label:name,...witness(x,y)})
   }
 }
 if(!partial){
   const raw=JSON.stringify(notes,null,2)+'\n',code="'use strict'\nconst REPLAYS="+JSON.stringify(notes)+'\n'
   for(const [name,s] of [['movement.json',raw],['movement.js',code]]){
    if(process.argv.includes('--build'))fs.writeFileSync(path.join(__dirname,name),s)
    else assert.ok(fs.readFileSync(path.join(__dirname,name),'utf8').replace(/\r\n/g,'\n')===s,'Replay mismatch')
   }
 }
 return notes
}
if(require.main===module){
 for(const {mode,label,status,actions,positions} of run(process.argv.includes('--partial')))console.log(mode,label,status,actions,positions)
}
module.exports={canon,witness,run}
