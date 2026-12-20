'use strict'
// Controls for the scoring code. The synthetic pixel counts are NOT
// measured model frames and do not enter any benchmark result.
const assert=require('node:assert/strict'),Y=require('./engine.js'),P=require('./test-plan.js'),levels=require('./levels.js')
const {grade}=require('./score.cjs')
function valid(level,slot){
  const t=P.task(levels[level-1],slot)
  return {level,revision:t.game.revision,chosen:slot,tested:slot,start:Y.encode(t.game.start),
    migrations:t.migrants.map(Y.encode),
    actions:t.scan.moves.map(row=>row.map(q=>Y.encode(t.scan.states[q]))),
    frames:t.frames.map(id=>[id,P.targets(t.rows,Y.decode(id,t.game.revision)).flatMap((list,j)=>list.map(i=>j*1000000+i*10000+48))])}
}
function check(){
 const v=valid(1,10)
 assert(grade(v).pass&&grade(valid(1,null)).pass&&grade(valid(1,11)).pass)
 assert(!grade(valid(1,47)).pass)
 assert(!grade(valid(1,14)).pass)
 const faults=[x=>{x.start=-1},x=>{x.actions[0][0]=-1},x=>{x.migrations[0]=-1},x=>{x.frames[0][1][0]--},x=>{x.frames[0][1].push(5)}]
 for(const inject of faults){const trial=structuredClone(v);inject(trial);assert(!grade(trial).pass)}
 const pixels=new Uint8ClampedArray(576*448*4)
 for(let i=0;i<48;i++)pixels.set([112,231,255,255],4*(i+64))
 assert.equal(P.measure(pixels)[0][1],48)
 console.log('Reference state records, alternative, seven faults and pixel decoder pass.')
}
if(require.main===module)check()
module.exports={check}
