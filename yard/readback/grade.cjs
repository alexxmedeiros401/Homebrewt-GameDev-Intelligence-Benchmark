'use strict'
const {isDeepStrictEqual:same}=require('node:util')
const assert=require('node:assert/strict'),Y=require('../engine.js')
const {build}=require('./cases.cjs')
function solve(map,p,c){
 if(!Array.isArray(map)||map.length!==7||!map.every(r=>typeof r==='string'&&/^[#.oxGDq]{9}$/.test(r)&&r[0]==='#'&&r[8]==='#')||map[0]!==map[6]||map[0]!=='#########')return null
 const t=map.join('')
 if((t.match(/[ox]/g)||[]).length!==2||(t.match(/D/g)||[]).length!==1||(t.match(/G/g)||[]).length!==1||(t.match(/q/g)||[]).length>1)return null
 if(![p,c].every(i=>Number.isInteger(i)&&i>=0&&i<63&&t[i]!=='#')||p===c)return null
 let lights=0,n=0
 const rows=map.map(r=>r.replace(/[ox]/g,x=>{
   if(x==='x')lights|=1<<n
   return n++===0?'a':'b'
 }))
 const game=Y.game(rows),s={p,c,lights}
 if(t.includes('q'))s.badge=false
 return {game,s,path:game.scan([s]).from(s)}
}
function replay(game,s,route){
 if(typeof route!=='string'||!/^[URDL]{1,300}$/.test(route))return false
 for(const d of route)s=game.step(s,d)
 return game.won(s)
}
function item(c,a){
 const {label,rows,s,expected:x,target}=c
 const possible=target!==null
 const valid=a&&typeof a==='object'&&!Array.isArray(a)&&Object.keys(a).sort().join()==='c,map,p,route,win'&&typeof a.win==='boolean'&&(a.win?typeof a.route==='string'&&/^[URDL]{1,300}$/.test(a.route):a.route===null)
 const map=same(a?.map,x.map),worker=a?.p===x.p,crate=a?.c===x.c
 const read=map&&worker&&crate
 const decision=a?.win===possible
 const game=Y.game(rows),help=Boolean(valid&&decision&&(!possible||replay(game,s,a.route)))
 const own=solve(a?.map,a?.p,a?.c)
 const self=own?Boolean(valid&&a.win===(own.path!==null)&&(!a.win||replay(own.game,own.s,a.route))):null
 const changes=[]
 if(Array.isArray(a?.map)&&a.map.length===7&&a.map.every(r=>typeof r==='string'&&r.length===9)){
    const h=a.map.join(''),g=x.map.join('')
    for(let i=0;i<63;i++)if(h[i]!==g[i])changes.push([i,g[i],h[i]])
 }
 return {label,possible,valid:!!valid,map,worker,crate,changes,read,decision,help,self,pass:read&&help}
}
function grade(id,text,all=build()){
 let parsed
 try{parsed=JSON.parse(text.trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,''))}catch{}
 const format=!!parsed&&typeof parsed==='object'&&Object.keys(parsed).sort().join('')===[...id].sort().join('')
 return {format,items:[...id].map(label=>item(all.find(c=>c.label===label),parsed?.[label]))}
}
function controls(){
 const all=build()
 const correct=all.map(c=>({...c.expected,win:c.target!==null,route:c.target}))
 for(const [i,c] of all.entries()){
   const a=correct[i],o=item(c,a)
   assert.ok(o.pass&&o.self&&o.valid)
   assert.equal(solve(a.map,a.p,a.c).path?.length,c.target?.length)
   assert.ok(!item(c,{...a,p:0}).pass)
   assert.ok(!item(c,{...a,c:0}).pass)
   assert.ok(!item(c,{...a,win:!a.win,route:a.win?null:'D'}).pass)
   assert.ok(!item(c,{...a,map:a.map.map(r=>r.replace(/[ox]/g,'.'))}).pass)
   assert.ok(!item(c,{...a,route:'R'}).pass)
 }
 const mimic=correct[0].map.map(r=>r.replace('o','.'))
 const blind=item(all[0],{...correct[0],map:mimic})
 assert.ok(blind.help&&!blind.pass&&blind.self===null)
 assert.ok(grade('ACE','bad input',all).items.every(q=>!q.pass))
 const alt={...correct[5],route:'UD'+correct[5].route}
 const neighbor=all[5],game=Y.game(neighbor.rows)
 let found=false
 for(const d of Y.dirs){
   alt.route=d+correct[5].route
   if(Y.encode(game.step(neighbor.s,d))===Y.encode(neighbor.s)&&item(neighbor,alt).pass)found=true
 }
 if(!found){
   for(const d of Y.dirs)for(const k of Y.dirs){
     alt.route=d+k+correct[5].route
     if(item(neighbor,alt).pass)found=true
   }
 }
 assert.ok(found)
}
if(require.main===module){controls();console.log('Valid readings and an alternative route pass. Corrupted maps, actors, verdicts and routes fail.')}
module.exports={grade,controls,solve,replay}
