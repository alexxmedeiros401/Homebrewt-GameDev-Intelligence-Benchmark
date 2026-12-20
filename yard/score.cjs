'use strict'
const assert=require('node:assert/strict')
const Y=require('./engine.js'),P=require('./test-plan.js'),levels=require('./levels.js')
function grade(t){
 const level=levels[t.level-1],rev=t.revision
 const {game,scan,migrants,frames,rows,old}=P.task(level,t.tested)
 const start=t.start===Y.encode(game.start)
 assert.equal(t.migrations.length,migrants.length)
 const migrations=migrants.filter((s,i)=>Y.encode(s)===t.migrations[i]).length
 let correct=0,firstTransition=null
 assert.equal(t.actions.length,scan.states.length)
 for(const [i,moves] of scan.moves.entries()){
   assert.equal(t.actions[i].length,4)
   for(const [j,n] of moves.entries()){
     const expected=Y.encode(scan.states[n])
     if(t.actions[i][j]===expected)correct++
     else firstTransition??={state:scan.states[i],action:Y.dirs[j],expected,observed:t.actions[i][j]}
   }
 }
 const observations=[]
 assert.deepEqual(t.frames.map(a=>a[0]),frames)
 let visuals=0
 for(const [id,encoded] of t.frames){
   const matrix=P.palette.map(()=>Array(63).fill(0))
   for(const n of encoded){
     const j=Math.floor(n/1000000),i=Math.floor(n/10000)%100,q=n%10000
     assert(Number.isInteger(n)&&j>=0&&j<9&&i<63&&q>0&&q<=4096&&matrix[j][i]===0)
     matrix[j][i]=q
   }
   const miss=P.flags(rows,Y.decode(id,rev),matrix)
   if(miss.length===0)visuals++
   else observations.push({state:Y.decode(id,rev),miss})
 }
 const oldDistance=old.finish[0].length,distance=scan.finish[0]?.length??null
 const loss=migrants.filter(s=>scan.from(s)===null).length
 const choiceOK=rev===1||level.slots.includes(t.chosen)&&t.chosen===t.tested&&distance>=oldDistance+4&&loss===0
 if(rev===1)assert(t.tested===null&&t.chosen===null)
 else assert.equal(t.tested,level.slots.includes(t.chosen)?t.chosen:level.slots.find(x=>{
   const r=Y.evaluate(level.rows,x,old);return r.shortest>=oldDistance+4&&r.lost.length===0
 }))
 const transitions=scan.states.length*4
 const gameplay=start&&migrations===migrants.length&&correct===transitions&&choiceOK
 const mapped=visuals===frames.length
 return {rev,level:t.level,chosen:t.chosen,tested:t.tested,oldDistance,distance,loss,start,migrations,saves:migrants.length,choiceOK,correct,transitions,visuals,frames:frames.length,gameplay,mapped,pass:gameplay&&mapped,firstTransition,firstVisual:observations[0]||null}
}
module.exports={grade}
