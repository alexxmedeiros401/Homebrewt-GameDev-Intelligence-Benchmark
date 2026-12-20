'use strict'
const assert=require('node:assert/strict')
const Y=require('./engine.js'),P=require('./test-plan.js'),levels=require('./levels.js')
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process')
const hash=s=>require('node:crypto').createHash('sha256').update(s).digest('hex')
function control(){
 const py=cp.execFileSync(process.env.PYTHON||'python',['crosscheck.py'],{cwd:__dirname,encoding:'utf8',timeout:45000})
 const mirror=JSON.parse(py)
 const rows=[]
 for(const [k,l] of levels.entries()){
   const before=Y.game(l.rows),old=before.scan(),len=old.finish[0].length
   assert.equal(Y.game(l.rows,true).scan().finish[0],null)
   const out={old:len,eligible:old.saves.map(Y.encode).sort((a,b)=>a-b),checks:[]}
   for(const slot of [null,...l.slots]){
     const {game,scan,migrants}=P.task(l,slot)
     const steps=scan.states.map((s,i)=>[Y.encode(s),...scan.moves[i].map(j=>Y.encode(scan.states[j]))])
     const table=steps.sort((a,b)=>a[0]-b[0]).map(t=>t.join(',')).join('\n')
     out.checks.push({slot,n:steps.length,hash:hash(table),fresh:scan.from(game.start)?.length??null,lost:migrants.filter(s=>scan.from(s)===null).map(Y.encode).sort((a,b)=>a-b)})
   }
   assert.deepEqual(out,mirror[k])
   const good=out.checks.filter(r=>r.fresh>=len+4&&!r.lost.length).map(r=>r.slot)
   assert(good.length>=2)
   assert(out.checks.some(r=>r.fresh>=len+4&&r.lost.length))
   assert(out.checks.some(r=>r.slot!==null&&r.fresh<len+4))
   rows.push({level:k+1,old:len,good,saves:out.eligible.length})
 }
 console.table(rows)
 console.log('Two movement implementations agree on every transition in all 55 graphs.')
 return rows
}
if(require.main===module)control()
module.exports={control,hash}
