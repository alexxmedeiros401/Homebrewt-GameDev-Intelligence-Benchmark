'use strict'
const fs=require('node:fs'),path=require('node:path')
const {board,choices}=require('../ice.js')
const {suite}=require('../maps.cjs')
const {crosscheck}=require('../crosscheck.cjs')
const assert=require('node:assert/strict')
const hash=s=>require('node:crypto').createHash('sha256').update(s).digest('hex')
const byKey=(a,b)=>a.key<b.key?-1:a.key>b.key?1:0
const old=new Set(fs.readFileSync(path.join(__dirname,'../results.csv'),'utf8').trim().split(/\r?\n/).slice(1).map(l=>l.split(',')[1]))
function build(){
 const maps=suite().filter(m=>!old.has(m.id))
 assert.equal(maps.length,60)
 let cases=[]
 for(const size of [6,7,8]){
   const subset=maps.filter(m=>m.grid.length===size).map(m=>({...m,key:hash('2026screens/'+m.id)})).sort(byKey)
   const taken=new Set(),items=[]
   for(const loss of [true,false]){
     const pool=[]
     for(const m of subset){
       if(taken.has(m.id))continue
       const b=board(m.grid,m.edges),prev=b.old()
       for(const pair of choices){
         const diff=b.assess(pair,prev)
         if(!diff.fresh||!!diff.lost.length!==loss)continue
         pool.push({...m,pair,key:hash('picture/'+m.id+'/'+pair)})
       }
     }
     let count=0
     for(const m of pool.sort(byKey)){
       if(taken.has(m.id))continue
       items.push(m);taken.add(m.id)
       if(++count===2)break
     }
     assert.equal(count,2)
   }
   for(const m of items.sort(byKey)){
     const b=board(m.grid,m.edges),prev=b.old(),diff=b.assess(m.pair,prev),mirror=crosscheck(m.grid,m.edges)
     assert.deepEqual(prev.saves.map(b.key).sort(),mirror.saves.slice().sort())
     assert.deepEqual(diff.lost.map(b.key).sort(),mirror.results[m.pair].lost.slice().sort())
     assert.equal(mirror.results[m.pair].fresh,true)
     const name='ABCDEFGHIJKL'[cases.length]
     cases.push({name,size,id:m.id,pair:m.pair,grid:m.grid,edges:m.edges,rows:m.grid.map(r=>r.replace(/[xy]/g,'X')),fences:[...m.pair].map(i=>m.edges[i]),eligible:prev.saves.length,lost:diff.lost.length,path:diff.check.from(b.initial),decision:diff.lost.length?'hold':'ship'})
   }
 }
 return cases
}
if(require.main===module)console.table(build().map(({name,size,id,pair,eligible,lost,path,decision})=>({name,size,id,pair,eligible,lost,path,decision})))
module.exports={build,hash}
