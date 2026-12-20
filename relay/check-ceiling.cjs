'use strict'
// A second certificate for the sharp upper bound. Use the original
// readout function, a graph built from two-visit counts, and no
// per-class bound or branch-and-bound search from ceiling.cjs.
const assert=require('node:assert/strict')
const {worlds,trace,fixed}=require('./bench.cjs')
const {catalogue}=require('./fixed.cjs')
const witness=['ABxyAxy','xAxyBxy','BxBxBxy']
function independent(){
  const a=catalogue(),N=worlds.length
  function count(path){
    return new Set(worlds.map(w=>path.map(q=>trace(w,q)).join('/'))).size
  }
  const target=count(witness)
  assert.equal(N,576)
  assert.equal(target,544)
  assert.equal(count(fixed),576)
  assert.equal(a.length,3245)
  const max=Math.max(...a.map(x=>x.n))
  assert.equal(max,16)
  assert.ok(max*max<target)
  // A visit must have at least three classes even with two 16-way
  // partners. Every pair must have at least 35 distinct transcripts.
  const n=a.filter(s=>s.n*max*max>target).length
  const edges=Array.from({length:n},()=>new Uint16Array(n)), touched=new Uint32Array(4096)
  let tag=0
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
    const x=a[i].ids,y=a[j].ids
    if(a[i].n*a[j].n*max<=target)continue
    tag++
    let c=0
    for(let t=0;t<N;t++){
      const h=x[t]+16*y[t]
      if(touched[h]!==tag){touched[h]=tag;c++}
    }
    edges[i][j]=c
  }
  let triples=0
  const both=new Uint16Array(N)
  for(let i=0;i<n;i++){
    if(a[i].n**3<=target)break
    for(let j=i+1;j<n;j++){
      if(edges[i][j]*a[j].n<=target)continue
      const x=a[i].ids,y=a[j].ids
      for(let t=0;t<N;t++)both[t]=x[t]+16*y[t]
      next:for(let k=j+1;k<n;k++){
        if(edges[i][j]*a[k].n<=target)break
        if(edges[i][k]*a[j].n<=target||edges[j][k]*a[i].n<=target)continue
        const z=a[k].ids
        tag++;triples++
        // As soon as the triple produces 32 repeated rows it cannot beat 544.
        let duplicates=0
        for(let t=0;t<N;t++){
          const h=both[t]+256*z[t]
          if(touched[h]===tag){
            if(++duplicates>=N-target)continue next
          }else touched[h]=tag
        }
        throw Error('Found a better sequence '+[i,j,k].map(d=>a[d].word).join('/'))
      }
    }
  }
  assert(tag<2**32)
  return {target,witness,triples}
}
if(require.main===module)console.log(independent())
module.exports={independent,witness}
