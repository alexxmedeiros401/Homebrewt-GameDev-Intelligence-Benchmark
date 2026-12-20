'use strict'
const assert=require('node:assert/strict')
const {worlds,trace,build}=require('../bench.cjs')
const {witness}=require('../check-ceiling.cjs')
const {board,choices}=require('../polar.js')
const {crosscheck}=require('../alt.cjs')
const {randomBoard}=require('../../frostline/maps.cjs')
const seeds=[304497,24751,20246,347138,1074221,375045,237045,870879,1187792,947658,896025,950358,1168680,861972,895578,351877,325581,914872,1535161,248974,361302,1877331,273817,1777964,803940,891909,20747,1765984,944779,815868,235838,274739]
function inputs(){
  const groups=new Map()
  for(const [id,w] of worlds.entries()){
    const k=witness.map(q=>trace(w,q)).join('/')
    if(!groups.has(k))groups.set(k,[])
    groups.get(k).push(id)
  }
  assert.equal(groups.size,544)
  const groups2=[...groups.values()].filter(r=>r.length>1)
  assert.equal(groups2.length,32)
  return groups2.map((ids,k)=>{
    const seed=seeds[k],size=6+seed%3
    assert.equal(ids.length,2)
    return {ids,id:size+'-'+seed,...randomBoard(size,seed)}
  })
}
function study(){
  const levels=inputs()
  assert.equal(new Set(levels.map(l=>l.grid.join(''))).size,32)
  return levels.map(level=>{
    const {grid,edges,ids}=level
    const old=board(grid,edges),p=old.old()
    assert(p.saves.length>=10&&p.graph.can(old.initial))
    const result=ids.map(w=>{
      const program=build(worlds[w]),b=board(grid,edges,program)
      const alt=crosscheck(grid,edges,program)
      assert.deepEqual(alt.saves,p.saves.map(b.key).sort())
      const safe=[]
      for(const pair of choices){
        const {fresh,lost}=b.assess(pair,p)
        assert.deepEqual(alt.results[pair],{fresh,lost:lost.map(b.key).sort()})
        if(fresh&&!lost.length)safe.push(pair)
      }
      assert(safe.length)
      return {safe,other:alt.results}
    })
    for(const i of [0,1]){
      for(const c of result[i].safe){
        const r=result[1-i].other[c]
        assert(r.fresh&&r.lost.length>0,level.id+' '+c)
      }
    }
    return {...level,saves:p.saves.length,safe:result.map(s=>s.safe)}
  })
}
function audit(rows){
 const sets=new Map()
 for(const {map,ok} of rows){
   const k=map.id
   if(!sets.has(k))sets.set(k,choices)
   sets.set(k,sets.get(k).filter(c=>ok.includes(c)))
 }
 return {levels:sets.size,universal:[...sets.values()].filter(s=>s.length).length}
}
module.exports={study,inputs,audit}
if(require.main===module){
 const levels=study()
 console.log('Matched levels',levels.length,'safe choices',levels.flatMap(x=>x.safe.flat()).length,
    'unique old saves',levels.reduce((s,x)=>s+x.saves,0))
 console.log('Every safe choice completes a new game and strands at least one old save under its paired rule.')
 if(process.argv.includes('--audit'))console.log('Original map-only shortcut',audit(require('../worlds.cjs').plan()))
}
