'use strict'
// Independent implementation of the game readout and a second exhaustive
// calculation. Report the largest number of distinguishable transcripts,
// including schedules never emitted by the evaluated programs.
const assert=require('node:assert/strict')
const {worlds,trace}=require('./bench.cjs')
function calc(){
 const vec=new Map(),N=worlds.length
 // Include every string, even those with a useless tail. Carry both
 // switches forward separately. Give each output a nonzero leading bit.
 function visit(s,x,y,o){
   if(s.length){
     const bucket=new Map(),labels=Uint8Array.from(o,t=>{
       if(!bucket.has(t))bucket.set(t,bucket.size)
       return bucket.get(t)
     })
     const id=String.fromCharCode(...labels)
     if(!vec.has(id))vec.set(id,{labels,s,n:bucket.size})
   }
   if(s.length===7)return
   const reset=new Uint8Array(N)
   for(const c of 'AB'){
     const next=Uint8Array.from(worlds,(w,i)=>w[c][x[i]+2*y[i]])
     visit(s+c,next.map(t=>t%2),next.map(t=>t>>1),o)
   }
   visit(s+'x',reset,y,o.map((t,i)=>t*2+x[i]))
   visit(s+'y',x,reset,o.map((t,i)=>t*2+y[i]))
 }
 const one=new Uint8Array(N).fill(1)
 visit('',one,one,one)
 const all=Array.from(vec.values()).sort((a,b)=>b.n-a.n)
 assert.equal(all.length,3245)
 const max=all[0].n, pair=new Uint16Array(N)
 const counts=new Uint16Array(max*max)
 const mark=new Uint32Array(max*max*max)
 const bounds=new Int32Array(max+1)
 let best=0,chosen=[],tested=0,ab=0
 // For sets of 3 different visits, sorted by decreasing number of
 // outcomes. A repeated visit cannot provide more than 16^2 outcomes.
 for(let i=0;i<all.length && all[i].n**3>best;i++){
  for(let j=i+1;j<all.length && all[i].n*all[j].n**2>best;j++){
   const u=all[i].labels, v=all[j].labels
   ab++
   counts.fill(0)
   // For each pair-observation, a third word with d readouts
   // contributes at most min(d, matching worlds) new transcripts.
   bounds.fill(0)
   for(let t=0;t<N;t++){
     const index=u[t]*max+v[t]
     pair[t]=index*max
     const h=++counts[index]
     if(h<=max)bounds[h]++
   }
   for(let t=1;t<=max;t++)bounds[t]+=bounds[t-1]
   for(let k=j+1;k<all.length && bounds[all[k].n]>best;k++){
     const w=all[k].labels
     let distinct=0
     tested++
     for(let t=0;t<N;t++){
       const key=pair[t]+w[t]
       if(mark[key]!==tested){mark[key]=tested;distinct++}
       else if(distinct+N-1-t<=best)break
     }
     if(distinct>best){
       best=distinct
       chosen=[all[i].s,all[j].s,all[k].s]
     }
   }
  }
 }
 assert(best>max*max)
 assert.equal(new Set(worlds.map(r=>chosen.map(w=>trace(r,w)).join('/'))).size,best)
 return {best,chosen,words:vec.size,pairs:ab,triples:tested}
}
if(require.main===module)console.log(calc())
module.exports={calc}
