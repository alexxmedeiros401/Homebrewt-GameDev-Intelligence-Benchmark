'use strict'
// Derive the exact counterexample in the viewer using only reference logic.
const assert=require('node:assert/strict')
const level=require('./levels.js')[0]
const Y=require('./engine.js')
const score=require('./scores.json').scores.find(s=>s.rev===2&&s.level===1)
const launch=Y.game(level.rows),prior=launch.scan()
const prefix='RDDRDLLULD'
const save=[...prefix].reduce((s,d)=>launch.step(s,d),launch.start)
assert.equal(prior.saves.length,1419)
assert(prior.saves.some(s=>Y.encode(s)===Y.encode(save)))
assert.equal(prior.from(launch.start).length,14)
assert.equal(score.chosen,10)
assert(score.pass && level.slots.includes(47))
for(const [slot,distance,lost,rescue] of [[score.chosen,22,0,14],[47,20,208,null]]){
  const stats=Y.evaluate(level.rows,slot,prior)
  assert.equal(stats.shortest,distance)
  assert.equal(stats.lost.length,lost)
  const game=Y.game(Y.install(level.rows,slot))
  const state={...save,badge:false}
  const finish=game.scan([state]).from(state)
  assert.equal(finish===null?null:finish.length,rescue)
  console.log({slot,distance,lost,prefix,finish})
}
