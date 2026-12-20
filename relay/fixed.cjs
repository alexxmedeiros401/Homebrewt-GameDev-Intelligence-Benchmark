'use strict'
// Follow-up analysis, added after all submissions. Search for a fixed
// three-visit schedule with a different transcript in every world.
const {worlds, trace, words, fixed}=require('./bench.cjs')
const assert=require('node:assert/strict')
function catalogue(){
  const partitions=new Map()
  // Suffixes after the last read do not affect the transcript. A visit
  // without any read gives the same partition as 'x' (constant).
  for(let len=1;len<=7;len++)for(const word of words(len)){
    const classes=new Map()
    const ids=worlds.map(world=>{
      const out=trace(world,word)
      if(!classes.has(out))classes.set(out,classes.size)
      return classes.get(out)
    })
    const key=String.fromCharCode(...ids)
    if(!partitions.has(key))partitions.set(key,{word,n:classes.size,ids:Uint8Array.from(ids)})
  }
  return [...partitions.values()].sort((a,b)=>b.n-a.n)
}
function find(){
  const a=catalogue(),N=worlds.length,top=a[0].n
  const stats={partitions:a.length,maximumOutcomes:top,pairs:0,survivingPairs:0,triples:0}
  const seen=new Int32Array(top*top),size=new Int32Array(top*top)
  const left=new Uint16Array(N),right=new Uint16Array(N)
  // Order of fixed visits is irrelevant. A repeat cannot improve separation.
  // A tuple can yield no more transcripts than the product of the class counts.
  for(let i=0;i<a.length&&a[i].n**3>=N;i++){
    second:for(let j=i+1;j<a.length&&a[i].n*a[j].n**2>=N;j++){
      stats.pairs++
      const m=a[j].n,u=a[i].ids,v=a[j].ids
      let largest=0,k=0
      size.fill(0)
      for(let w=0;w<N;w++){
        const g=u[w]*m+v[w]
        largest=Math.max(largest,++size[g])
        // No third visit can split a larger class into singletons.
        if(largest>m)continue second
        if(size[g]>1){
          left[k]=seen[g];right[k++]=w
        }
        seen[g]=w
      }
      if((N-k)*m<N)continue
      stats.survivingPairs++
      third:for(let t=j+1;t<a.length&&a[t].n>=largest;t++){
        stats.triples++
        const z=a[t].ids
        // Cheap rejection using some colliding pairs. Check all pairs
        // in each class before accepting a possible solution.
        for(let q=0;q<k;q++)if(z[left[q]]===z[right[q]])continue third
        for(let q=0;q<N;q++)for(let r=0;r<q;r++){
          if(u[q]===u[r]&&v[q]===v[r]&&z[q]===z[r])continue third
        }
        return {stats,schedule:[a[i].word,a[j].word,a[t].word]}
      }
    }
  }
  return {stats,schedule:null}
}
if(require.main===module){
  const out=find()
  console.log(out)
  const schedule=out.schedule||fixed
  assert.equal(new Set(worlds.map(w=>schedule.map(s=>trace(w,s)).join('/'))).size,576)
}
module.exports={catalogue,find}
