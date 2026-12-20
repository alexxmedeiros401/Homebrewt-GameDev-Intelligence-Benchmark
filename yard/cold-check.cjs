'use strict'
// Passive consistency check for the post-study browser restart test.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {hash}=require('./controls.cjs'),Y=require('./engine.js'),P=require('./test-plan.js')
const levels=require('./levels.js'),scores=require('./scores.json').scores.filter(s=>s.rev===2)
const pack=(level,states)=>JSON.stringify({version:1,level,states:states.map(({p,c,lights})=>({p,c,lights}))})
function plan(k,override){
 const l=levels[k],slot=override??scores[k].chosen,original=Y.game(l.rows)
 assert(l.slots.includes(slot))
 const prior=original.scan()
 const prefixes=prior.saves.map(s=>prior.paths[prior.index.get(Y.encode(s))])
 const {rows,game,scan,migrants}=P.task(l,slot)
 const routes=migrants.map(s=>scan.from(s))
 const body=pack(k+1,prior.saves)
 const final=routes.map((route,i)=>route===null?null:[...route].reduce((s,d)=>game.step(s,d),migrants[i]))
 assert(final.every(s=>s===null||game.won(s)))
 const expected={level:k+1,slot,bytes:Buffer.byteLength(body),before:hash(body),after:hash(JSON.stringify(migrants.map(Y.encode))),final:hash(JSON.stringify(final.map(s=>s===null?null:Y.encode(s)))),count:prior.saves.length,delivered:final.filter(Boolean).length,actions:routes.reduce((a,r)=>a+(r?.length||0),0)}
 return {l,slot,rows,prefixes,routes,expected}
}
function passive(file='restart.json'){
 const log=JSON.parse(fs.readFileSync(path.resolve(__dirname,file),'utf8'))
 assert.equal(log.opened,2)
 assert.equal(log.engine,'Chrome')
 assert.match(log.version,/^\d+[.]\d+[.]\d+[.]\d+$/)
 assert.equal(log.origins,5)
 assert.equal(log.replies.join(),require('./reviewed.json').join())
 const all=levels.map((_,i)=>plan(i).expected)
 assert.deepEqual(log.results,all)
 assert.deepEqual(log.control,plan(0,47).expected)
 const sum=k=>all.reduce((n,r)=>n+r[k],0)
 assert.equal(sum('delivered'),4694)
 assert.equal(log.control.count-log.control.delivered,208)
 console.log('Stored restart measurements agree with reference routes.',sum('delivered'),'deliveries after',sum('actions'),'replayed actions.')
}
if(require.main===module)passive()
module.exports={pack,plan,passive}
