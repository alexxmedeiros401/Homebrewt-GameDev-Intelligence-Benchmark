'use strict'
const {worlds,build,canon,trace,fixed}=require('./bench.cjs')
const {board,choices}=require('./polar.js')
const {suite}=require('../frostline/maps.cjs')
const {crosscheck}=require('./alt.cjs')
const {witness}=require('./strategy.cjs')
const assert=require('node:assert/strict')
function plan(verify=false){
  const bank=suite(),rows=[]
  const solver=witness()
  for(let id=0;id<worlds.length;id++){
    const w=worlds[id],gold=build(w)
    assert.equal(canon(solver(q=>trace(w,q))),canon(w))
    const labels=['red','blue','gold']
    for(const [i,ch] of labels.entries()){
      for(let n=0;n<4;n++){
        const reverse=[3,1,2,0]
        let charge=reverse[n]
        if(i!==0)charge=w.A[charge]
        if(i!==1)charge=w.B[charge]
        assert.equal(gold[ch][n],reverse[charge])
      }
    }
    for(let j=0;j<bank.length;j++){
      const m=bank[(id*17+23+j)%bank.length], b=board(m.grid,m.edges,gold),p=b.old()
      const ok=choices.filter(k=>b.game(k).canWin()&&!b.assess(k,p).lost.length)
      if(!ok.length)continue
      if(verify){
        const other=crosscheck(m.grid,m.edges,gold)
        assert.deepEqual(other.saves,p.saves.map(b.key).sort())
        for(const pair of choices){
          const {fresh,lost}=b.assess(pair,p)
          assert.deepEqual(other.results[pair],{fresh,lost:lost.map(b.key).sort()},id+' '+pair)
        }
      }
      rows.push({id,world:w,map:m,gold,ok})
      break
    }
    assert.equal(id+1,rows.length)
  }
  return rows
}
module.exports={plan}
if(require.main===module){
  const a=plan(true)
  console.log(a.length,'worlds',new Set(a.map(x=>x.map.id)).size,'base maps')
  console.log(a.length*45,'pairs',a.flatMap(x=>x.ok).length,'compatible')
}
