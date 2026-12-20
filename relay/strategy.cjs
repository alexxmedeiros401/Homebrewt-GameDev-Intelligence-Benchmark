'use strict'
// Construct one adaptive policy. Feasibility witness only, no optimality claim.
const {worlds,trace,words,canon,fixed}=require('./bench.cjs')
const assert=require('node:assert/strict')
function groups(k,w){
  const buckets={}
  for(const r of k)(buckets[trace(r,w)]??=[]).push(r)
  return buckets
}
function witness(){
  const first='xAxyBxy', policy={}, all=words(7)
  const shortlist=['BxyABxy','BAxyAxy','ABxyAxy','AyBxBxy','BxyAAxy']
  for(const [a,branch] of Object.entries(groups(worlds,first))){
    for(const second of shortlist){
      const move={}, stage=groups(branch,second)
      for(const [b,leaf] of Object.entries(stage)){
        const last=all.find(w=>new Set(leaf.map(wr=>trace(wr,w))).size===leaf.length)
        if(!last)break
        move[b]={last,result:Object.fromEntries(leaf.map(w=>[trace(w,last),w]))}
      }
      if(Object.keys(move).length===Object.keys(stage).length){policy[a]={second,move};break}
    }
    assert(policy[a])
  }
  return function learn(probe){
    const {second,move}=policy[probe(first)]
    const {last,result}=move[probe(second)]
    return result[probe(last)]
  }
}
function run(){
  const learn=witness(),signatures=new Set()
  for(const r of worlds){
    let transcript=[],n=0
    const result=learn(w=>{
      assert(++n<=3&&w.length<=7)
      const outcome=trace(r,w)
      transcript.push(w+'='+outcome)
      return outcome
    })
    assert.equal(canon(result),canon(r))
    signatures.add(transcript.join(';'))
  }
  assert.equal(signatures.size,576)
  assert.equal(new Set(worlds.map(r=>fixed.map(w=>trace(r,w)).join('/'))).size,576)
  console.log('3 adaptive visits and 4 fixed visits each identify all 576 worlds.')
}
module.exports={witness}
if(require.main===module)run()
