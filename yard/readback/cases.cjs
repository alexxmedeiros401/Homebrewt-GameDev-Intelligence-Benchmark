'use strict'
const A=require('../spatial/rules.js'),Y=require('../engine.js'),assert=require('node:assert/strict')
const modes=['text','flat','kit1','kit2','kit3']
const schedule=[
 ['A',1,'c','bOff',false,0],
 ['B',1,'c','gateOccupied',true,0],
 ['C',2,'c','gateOccupied',false,1],
 ['D',3,'c','stamp',false,1],
 ['E',4,'p','stamp',true,0],
 ['F',5,'c','aOn',true,1]
]
function reading(rows,s){
 const map=rows.map(r=>r.replace(/[SC]/g,'.').replace('q',s.badge?'.':'q').replace('a',(s.lights&1)?'x':'o').replace('b',(s.lights&2)?'x':'o'))
 return {map,p:s.p,c:s.c}
}
function build(){
 const all=A.cases()
 return schedule.map(([label,level,actor,cue,possible,view])=>{
  const {rows,scan,game,frames}=all[level-1]
  const key=frames.find(id=>{
    const s=Y.decode(id,2)
    return (scan.from(s)!==null)===possible&&A.features(rows,s).slice(2).some(([k,j])=>k===cue&&s[actor]===j)
  })
  assert(Number.isInteger(key))
  const s=Y.decode(key,2)
  const index=all.slice(0,level-1).reduce((n,x)=>n+x.frames.length*2,0)+2*frames.indexOf(key)+view
  const minima=['01','02','03'].map(k=>Math.min(...require('../spatial/pixels/'+k+'.json').records[index]))
  assert.ok(minima.every(x=>x>=36))
  const expected=reading(rows,s)
  const target=scan.from(s)
  assert.ok(!game.won(s))
  return {label,level,rows,key,s,view,index,actor,cue,minima,expected,target}
 })
}
module.exports={build,reading,modes}
if(require.main===module)console.log(build().map(({label,expected,minima,target})=>[label,expected,minima,target]))
