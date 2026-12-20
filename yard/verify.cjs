'use strict'
require('./freeze.cjs')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const {grade}=require('./score.cjs')
const {hash,control}=require('./controls.cjs')
const P=require('./prompt.cjs')
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8').replace(/\r\n/g,'\n')
const data=f=>JSON.parse(read(f))
const source=f=>data('records/release-'+f+'.json')
const codes=rev=>source(rev).reply.trim().replace(/^\x60\x60\x60(?:javascript|js|node)?\s*/i,'').replace(/\s*\x60\x60\x60$/,'')
function verify(write=false){
 require('./sentinels.cjs').check()
 control()
 const locked=data('reviewed.json'),scores=[],answers=[],aggregate=[]
 for(const rev of [1,2]){
   const r=source(rev)
   assert.equal(r.model,'gpt-6.3-astra')
   assert.equal(r.requestedModel,r.model)
   assert.equal(r.id,String(rev))
   assert.equal(r.mode,'release')
   assert.equal(hash(r.reply),locked[rev-1])
   assert.equal(r.prompt,rev===1?P.first():P.second(source(1).reply))
   assert(r.observedAdditionalEvents.filter(v=>v==='command_execution').length<=12)
   assert(Date.parse(r.finished)>=Date.parse(r.started))
   if(rev===2)assert(Date.parse(r.started)>=Date.parse(source(1).finished))
   const run=[]
   for(let i=1;i<=5;i++){
     const t=data('measurements/r'+rev+'-'+i+'.json')
     assert.equal(t.level,i);assert.equal(t.revision,rev)
     const s=grade(t)
     run.push(s)
     scores.push(s)
   }
   const sum=k=>run.reduce((v,s)=>v+Number(s[k]),0)
   const total={rev,gameplay:sum('gameplay'),mapped:sum('mapped'),both:sum('pass'),correct:sum('correct'),transitions:sum('transitions'),migrations:sum('migrations'),saves:sum('saves'),visuals:sum('visuals'),frames:sum('frames')}
   aggregate.push(total)
   answers.push(codes(rev))
 }
 const columns=Object.keys(scores[0]).filter(t=>!t.startsWith('first'))
 const output={'scores.json':JSON.stringify({aggregate,scores},null,2)+'\n','results.csv':[columns,...scores.map(k=>columns.map(v=>k[v]))].map(r=>r.join(',')).join('\n')+'\n'}
 for(const [name,body] of Object.entries(output)){
   if(write)fs.writeFileSync(path.join(__dirname,name),body)
   else assert.equal(hash(read(name)),hash(body),name+' changed')
 }
 console.table(aggregate)
 return {aggregate,scores,answers}
}
if(require.main===module)verify(process.argv.includes('--write'))
module.exports={verify,codes}
