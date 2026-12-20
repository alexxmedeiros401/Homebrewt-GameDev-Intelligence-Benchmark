'use strict'
const assert=require('node:assert/strict')
const {crosscheck}=require('./crosscheck.cjs')
const {prepare,grade,parse}=require('./trial.cjs')
const {board,choices}=require('./ice.js')
function verify({bank,order}){
  let totals=[0,0,0,0],n=0
  for(const r of bank){
    const b=board(r.grid,r.edges),{v1,saves,graph}=b.old()
    const other=crosscheck(r.grid,r.edges)
    assert(other.old&&graph.can(b.initial))
    assert.deepEqual(other.saves,r.saves)
    for(const s of saves){
      assert.notEqual(s,b.initial);assert(!v1.won(s))
      assert.equal(v1.replay(b.initial,graph.to(s)),s)
      assert(v1.won(v1.replay(s,graph.from(s))))
    }
    assert(!other.results[''].fresh&&!b.game('').canWin())
    assert.deepEqual(other.results[''].lost,b.assess('',b.old()).lost.map(b.key).sort())
    for(const {pair,fresh,lost,path} of r.results){
      assert.deepEqual(other.results[pair],{fresh,lost},r.id+' '+pair)
      const g=b.game(pair)
      if(fresh)assert(g.won(g.replay(b.initial,path)))
      else assert.equal(path,null)
      n++
    }
    for(const bits of [0,8,16,24]){
      assert(b.game().won(b.initial|bits|3))
      assert(!b.game('').won(b.initial|bits|3))
      assert(b.game('').won(b.initial|bits|7))
    }
    assert(r.safe.length)
    ;[r.saves.length,r.candidates.length,r.unsafe.length,r.results.reduce((s,p)=>s+(p.fresh?p.lost.length:0),0)].forEach((v,i)=>totals[i]+=v)
  }
  assert.deepEqual([bank.length,n,...totals],[72,3240,5711,744,156,3828])
  assert.deepEqual([order.length,order.flatMap(r=>r.candidates).length,order.flatMap(r=>r.unsafe).length],[12,124,27])
  assert.deepEqual(parse('{"ship":3,"unsafe":["32","23"]}',['03','23']),{ship:'03',unsafe:['23']})
  for(const r of order){
    assert(grade(r,JSON.stringify({ship:r.safe[0],unsafe:r.unsafe})).pass)
    assert(!grade(r,'{}').pass)
    assert(!grade(r,'{"ship":"00","unsafe":[]}').pass)
    assert(!grade(r,JSON.stringify({ship:r.safe[0],unsafe:['00']})).pass)
    if(r.unsafe.length){
      assert(!grade(r,JSON.stringify({ship:r.unsafe[0],unsafe:r.unsafe})).shipOK)
      assert(!grade(r,JSON.stringify({ship:r.safe[0],unsafe:[]})).pass)
    }
  }
  return {maps:bank.length,patches:n,saves:totals[0],fresh:totals[1],unsafe:totals[2],lost:totals[3]}
}
module.exports={verify}
if(require.main===module)console.log(verify(prepare()))
